#!/usr/bin/env python3
"""Ensayo de topología con ngspice de KiCad. Modelo aproximado, sin celda real.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import ctypes as c
from pathlib import Path
import math
import os
import subprocess
import tempfile
import xml.etree.ElementTree as ET

HERE = Path(__file__).resolve().parent
KICAD = Path("/Applications/KiCad/KiCad.app/Contents")
LIB = KICAD / "PlugIns/sim/libngspice.0.dylib"


def check_schematic():
    with tempfile.TemporaryDirectory() as folder:
        out = Path(folder) / "u1.xml"
        subprocess.run([os.environ.get("KICAD_CLI", str(KICAD / "MacOS/kicad-cli")),
                        "sch", "export", "netlist", "--format", "kicadxml", "-o", str(out),
                        str(HERE / "Flan-U1-A0.kicad_sch")], check=True)
        root = ET.parse(out).getroot()
    parts = {p.get("ref"): p.findtext("value") for p in root.findall("./components/comp")}
    assert [parts[r] for r in ("Q1", "C8", "R10", "C14", "R11")] == [
        "PMDPB55XP", "2.2u", "10k", "100n", "0R82 1%"]
    pins = {p.get("ref") + "." + p.get("pin"): net.get("name").strip("/")
            for net in root.findall("./nets/net") for p in net.findall("node")}
    for net, names in [
        ("BAT_PASS", "Q1.1 Q1.4 R11.1"), ("VBAT_Q", "R11.2 U2.19 C8.1"),
        ("BAT_GATE", "Q1.5 Q1.6 Q1.7 R10.2 C14.1"),
        ("BAT_SW", "Q1.2 Q1.3 Q1.8 J1.RAW"), ("GND", "R10.1 C8.2 C14.2"),
    ]:
        assert all(pins[name] == net for name in names.split()), net


# ngspice shared library API, synchronous analysis only.
class Vector(c.Structure):
    _fields_ = [("name", c.c_char_p), ("type", c.c_int), ("flags", c.c_short),
                ("real", c.POINTER(c.c_double)), ("complex", c.c_void_p), ("size", c.c_int)]


@c.CFUNCTYPE(c.c_int, c.c_char_p, c.c_int, c.c_void_p)
def message(data, ident, context):
    if b"stderr" in data or b"ngspice-" in data:
        print(data.decode("utf8", "replace"))
    return 0


def solve(spice, source, load, prebias, threshold, detect=True, *, gate_nf=100, scale=1, c8=2.2,
          lead=.2, r11=.82, reconnect=None):
    # Q1 TR2 in series, TR1 pulls G2 toward S2 when the pack is reversed.
    # Nominal small-signal Ciss, Coss and Crss at -10 V. Constant C and a
    # Level 1 PMOS cannot predict inrush, gate charge, SOA or leakage.
    contact_node = "plug" if reconnect == "open" else "bat_sw"
    lines = ["Flan U1 Q1", ".temp 25", ".options method=gear reltol=1e-5 abstol=1e-13",
             f"Vpack cell 0 {source}", f"Rlead cell {contact_node} {lead}",
             f"R11 common vbat_q {r11}",
             f"Rload vbat_q 0 {load}", "R10 bat_gate 0 10k", f"C8 vbat_q 0 {c8}u",
             f"C14 bat_gate 0 {gate_nf}n",
             f".model p pmos(level=1 vto=-{threshold} kp=10 rd=0.035 is=1e-12)",
             ".subckt PCH d g s", "M1 d g s s p w=1u l=1u", f"Cgs g s {721*scale}p",
             f"Cgd g d {64*scale}p", f"Cds d s {16*scale}p", ".ends PCH", "Xpass bat_sw bat_gate common PCH"]
    if detect:
        lines.append("Xsense bat_gate bat_sw common PCH")
    if prebias:
        # Artificial 4.2 V source behind 200 ohms. A0 never enables charging.
        lines += ["Vtest pre 0 4.2", "Rtest pre supply 200" if reconnect else "Rtest pre vbat_q 200"]
    if reconnect:
        # Distinguish a discharged contact from a floating SW1. Disconnect
        # only the external test bias at 10 ms, without grounding VBAT_Q.
        assert prebias and reconnect in ("zero", "open")
        lines += [".model contact SW(Ron=0.01 Roff=1e13 Vt=0.5 Vh=0.01)",
                  "Vctl ctl 0 PULSE(1 0 10m 1u 1u 300m 600m)",
                  "Sbias supply vbat_q ctl 0 contact"]
        if reconnect == "open":
            lines += ["Ssw1 plug bat_sw sw1 0 contact",
                      "Vsw1 sw1 0 PULSE(0 1 1m 1u 1u 300m 600m)"]
    if source.startswith("PULSE(4.2 "):
        lines.append(".nodeset v(vbat_q)=4.2 v(bat_gate)=0")
    elif prebias and detect and source.startswith("PULSE(0 "):
        lines.append(".nodeset v(vbat_q)=4.1 v(bat_gate)=4.1")
    analysis = ".tran 10u 150m" if source.startswith("PULSE(4.2 ") else ".tran 0.2u 1m"
    lines.extend([".tran 2u 25m" if reconnect else analysis, ".end"])
    deck = (c.c_char_p * (len(lines)+1))(*(s.encode() for s in lines), None)
    if spice.ngSpice_Circ(deck) or spice.ngSpice_Command(b"run"):
        raise RuntimeError("ngspice")
    def read(name):
        vec = spice.ngGet_Vec_Info(name.encode()).contents
        assert vec.real and 0 < vec.size < 1000000
        values = vec.real[:vec.size]
        assert all(map(math.isfinite, values))
        return values
    t, raw, bat, gate, current, common = map(
        read, ("time", "bat_sw", "vbat_q", "bat_gate", "vpack#branch", "common"))
    assert t[-1] >= .0009999 and all(len(x) == len(t) for x in (raw, bat, gate, current, common))
    if source.startswith("PULSE(4.2 "):
        assert bat[0] > 4.1 and raw[0] > 4.1 and t[-1] > .149
        assert raw[-1] < -4.1
    stress = max(max(abs(a-b), abs(g-b)) for a, b, g in zip(raw, common, gate))
    energy = 0
    if source.startswith("PULSE(4.2 "):
        energy = sum((t[i] - t[i-1]) * ((common[i] - bat[i])**2 +
                     (common[i-1] - bat[i-1])**2) / (2 * r11) for i in range(1, len(t)))
    spice.ngSpice_Command(b"destroy all")
    spice.ngSpice_Command(b"remcirc")
    if reconnect:
        assert t[-1] >= .02499 and bat[0] > 4.1 and stress < 12
        assert raw[0] > 4.1 if reconnect == "open" else abs(raw[0]) < .001
        # First sample after the LAST excursion, not just a crossing.
        error = [abs(x-y) for x, y in zip(bat, raw)]
        before = max(i for i, time in enumerate(t) if time <= .010)
        last = max((i for i, diff in enumerate(error) if diff > .010), default=-1)
        assert error[-1] < .001 and last + 1 < len(t)
        return error[before], max(0., t[last+1] - .010)
    return (min(bat), max(bat), bat[-1], stress, current[-1], abs(raw[-1]-bat[-1]),
            max(map(abs, current)), energy)


def main():
    check_schematic()
    spice = c.CDLL(os.environ.get("NGSPICE_LIB", str(LIB)))
    spice.ngGet_Vec_Info.restype = c.POINTER(Vector)
    if spice.ngSpice_Init(message, None, None, None, None, None, None):
        raise RuntimeError("ngspice")
    count = 0
    worst_drop = worst_gate = 0
    for threshold in (.47, .65, .90):
        for voltage in (3.3, 4.2):
            for slope in ("1u", "100u"):
                for reverse, bias in ((False, False), (True, False), (True, True)):
                    value = -voltage if reverse else voltage
                    source = f"PULSE(0 {value} 50u {slope} 1u 300m 600m)"
                    lo, hi, final, vgs, current, drop, _, _ = solve(
                        spice, source, "1meg" if reverse else "40", bias, threshold)
                    assert lo > -.3 and hi < 5.5 and vgs < 12, (source, lo, hi, vgs)
                    if reverse:
                        assert abs(current) < 1e-6 and final > (4.0 if bias else -.01), (source, final)
                    else:
                        assert final > voltage - .14 and drop < .105, (source, final, drop)
                        worst_drop = max(drop, worst_drop)
                    worst_gate = max(worst_gate, vgs)
                    count += 1
    # Adversarial synthetic polarity ramp across a charged C8. Vary device
    # capacitance and effective MLCC values, beyond the nominal circuit.
    residual = "PULSE(4.2 -4.2 50u {}u 1u 300m 600m)"
    lowest = 5.5
    peak = energy = 0.
    for vt in (.47, .90):
        for slope in (.25, 1, 3, 10, 30, 100, 200):
            for scale, c8, gate in ((1, 2.2, 100), (4, .7, 47), (4, 2.2, 100)):
                for biased in (False, True):
                    lo, hi, _, vgs, current, _, surge, joules = solve(
                        spice, residual.format(slope), "1meg", biased, vt,
                        scale=scale, c8=c8, gate_nf=gate, lead=.001, r11=.8118)
                    assert lo > -.3 and hi < 5.5 and vgs < 12, (vt, slope, lo, hi, vgs)
                    assert abs(current) < 1e-6, (current, vt, slope, biased, lo, hi, vgs)
                    worst_gate = max(worst_gate, vgs)
                    assert surge < 14, (vt, slope, surge)
                    energy = max(energy, joules)
                    peak = max(peak, surge)
                    lowest = min(lowest, lo)
                    count += 1
    # A maintained test voltage can keep TR1 on with a valid, lower cell.
    # SW1 open and BAT_SW at zero give different initial states of TR1.
    delayed = 0
    worst_delay = worst_error = 0
    for contact in ("zero", "open"):
        for threshold in (.47, .65, .90):
            for voltage in (3.0, 3.3, 3.5, 3.7, 4.2):
                source = str(voltage) if contact == "open" else f"PULSE(0 {voltage} 1m 1u 1u 300m 600m)"
                error, delay = solve(spice, source, "1meg", True, threshold, reconnect=contact)
                if contact == "open":
                    assert error < .010, (threshold, voltage, error)
                elif threshold == .47 and voltage == 3.3:
                    assert error > .8 and delay > .001
                delayed += int(error > .010)
                worst_error = max(worst_error, error)
                worst_delay = max(worst_delay, delay)
                count += 1
    print(f"Reconexiones · {delayed}/30 fuera de 10 mV con fuente de prueba"
          f" · error hasta {worst_error:.3f} V · recuperación hasta {worst_delay*1000:.3f} ms")
    # Negative control. A single pass FET does not isolate a biased charger.
    unguarded = solve(spice, "PULSE(0 -4.2 50u 1u 1u 300m 600m)", "1meg", True, .65, False)
    assert abs(unguarded[4]) > .001
    bare = solve(spice, residual.format(10), "1meg", False, .65, gate_nf=0)
    assert bare[0] < -.3
    original = solve(spice, residual.format(.25), "1meg", False, .65, r11=.0001)
    assert original[6] > 14
    paired = solve(spice, residual.format(.25), "1meg", False, .65)
    assert paired[6] < original[6] and paired[6] < 14
    print(f"Pico a 0.25 µs y 0.2 Ω · sin R11 {original[6]:.2f} A · con R11 {paired[6]:.2f} A")
    print(f"Energía máxima en R11 en las inversiones con 1 mΩ de línea · {energy*1e6:.2f} µJ")
    print(f"Pico idealizado con R11 {peak:.2f} A · sin PCM ni inductancia")
    print(f"Inversión con C8 cargado · mínimo {lowest*1000:.3f} mV · sin C14 {bare[0]:.3f} V")
    print(f"{count} casos simulados · caída hasta {worst_drop*1000:.2f} mV con 40 Ω"
          f" · |Vgs| hasta {worst_gate:.2f} V · sin TR1 {abs(unguarded[4])*1000:.2f} mA")


if __name__ == "__main__":
    main()
