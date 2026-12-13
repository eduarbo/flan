"""Read the eight hosts, ZMK shields and the A0 board using KiCad 10.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from collections import defaultdict
from pathlib import Path
import re
import pcbnew as pcb

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
# Pro Micro to nRF52840, as in docs/firmware.md. Values are Raytac package pin, GPIO.
PINS = {
    "D0": (24, "P0.08"), "D1": (22, "P0.06"), "D2": (41, "P0.17"),
    "D3": (44, "P0.20"), "D4": (46, "P0.22"), "D5": (48, "P0.24"),
    "D6": (47, "P1.00"), "D7": (27, "P0.11"), "D8": (56, "P1.04"),
    "D9": (57, "P1.06"), "D10": (52, "P0.09"), "D14": (4, "P1.11"),
    "D15": (6, "P1.13"), "D16": (54, "P0.10"), "D18": (8, "P1.15"),
    "D19": (11, "P0.02"), "D20": (10, "P0.29"), "D21": (12, "P0.31"),
    "RST": (40, "P0.18"),
}
J2 = {"D0": "SCK", "D1": "MOSI", "D14": "CS"}
POWER = {"RAW": "BAT_SW", "VCC": "VCC", "RST": "RESET", "GND1": "GND", "GND2": "GND"}


def pads(board, ref):
    fp = board.FindFootprintByReference(ref)
    entries = [p for p in fp.Pads() if p.GetNumber()]
    result = {p.GetNumber(): p for p in entries}
    assert len(result) == len(entries), ref
    return result


def net(pad):
    s = pad.GetNetname()
    return "NC" if not s or s.startswith("unconnected") else s.lstrip("/")


def positions(row):
    d1 = row["D1"].GetPosition()
    assert len(row) == 24
    assert all(p.GetDrillSize() == pcb.VECTOR2I_MM(1, 1) for p in row.values())
    return {k: tuple(p.GetPosition() - d1) for k, p in row.items()}


def prototype():
    board = pcb.LoadBoard(str(HERE / "Flan-U1-A0.kicad_pcb"))
    connector = pads(board, "J1")
    mcu = pads(board, "U1")
    assert board.FindFootprintByReference("U1").GetLayer() == pcb.B_Cu
    assert len(mcu) == 61
    coords = positions(connector)
    assert set(coords.values()) == {(x, 2540000 * i) for x in (0, 15240000) for i in range(12)}
    for label, (pin, gpio) in PINS.items():
        p = mcu[str(pin)]
        assert p.GetPinFunction() == gpio, label
        signal = "J2_" + J2[label] if label in J2 else POWER.get(label, label)
        assert net(p) == signal == net(connector[label]), label
    for k, signal in dict(POWER, GND3="GND", VCC="V_DISP").items():
        assert net(connector[k]) == signal
    for ref, pair in [("R1", ["SYS_3V", "V_CORE"]), ("R2", ["SW_DISP", "V_DISP"]),
                      ("R3", ["SW_AUX", "V_AUX"])]:
        link = pads(board, ref)
        assert [net(link[k]) for k in ("1", "2")] == pair
    assert [net(mcu[k]) for k in ("28", "30", "31")] == ["V_CORE", "V_CORE", "NC"]
    crystal = pads(board, "Y1")
    for port, terminal, cap in (("17", "2", "C1"), ("18", "1", "C2")):
        signal = "XL1" if port == "17" else "XL2"
        assert net(mcu[port]) == signal == net(crystal[terminal])
        assert {net(p) for p in pads(board, cap).values()} == {signal, "GND"}
    aux = pads(board, "J3")
    assert [net(aux[str(i)]) for i in (1, 2, 10)] == ["GND", "V_AUX", "GND"]
    for i, (pin, func) in enumerate(zip([36, 38, 39, 42, 43, 45, 49],
                                        "SDA SCL IRQ SCK MOSI MISO CS".split()), 3):
        assert net(aux[str(i)]) == net(mcu[str(pin)]) == "AUX_" + func
    return coords


def host(model, side, coords):
    tag = f"flan{model}"
    folder = ROOT / "hardware" / ("revI" if model == 36 else tag)
    board = pcb.LoadBoard(str(folder / f"{tag}-{side}.kicad_pcb"))
    u = pads(board, "U1")
    assert positions(u) == coords, (tag, side, "U1")
    signals = {k: net(p) for k, p in u.items()}
    for k, signal in POWER.items():
        assert signals[k] == signal
    assert signals["GND3"] in ("NC", "GND")
    for k, func in J2.items():
        assert signals[k] == "DISP_" + func
    display = pads(board, "J2")
    assert [net(display[str(i)]) for i in range(1, 6)] == [
        "DISP_MOSI", "DISP_SCK", "VCC", "GND", "DISP_CS"]
    base = ROOT / "firmware/config/boards/shields" / tag
    shield = (base / (tag + (".dtsi" if side == "left" else "_right.overlay"))).read_text()
    overlay = (base / f"{tag}_{side}.overlay").read_text()
    assert "flan36-display.dtsi" in overlay
    spi = (base.parent / "flan36/flan36-display.dtsi").read_text()
    assert "SPIM_SCK, 0, 8" in spi and "SPIM_MOSI, 0, 6" in spi
    assert "<&pro_micro 14 GPIO_ACTIVE_HIGH>" in spi
    for kind in ("row", "col"):
        line = next(t for t in shield.splitlines() if kind + "-gpios =" in t)
        numbers = re.findall(r"&pro_micro (\d+) ", line)
        expected = {"D" + n: kind.upper() + str(i) for i, n in enumerate(numbers)}
        assert expected and expected == {k: v for k, v in signals.items() if v.startswith(kind.upper())}
    ends = defaultdict(list)
    for fp in board.GetFootprints():
        for p in fp.Pads():
            if net(p) in ("BAT_PLUS", "BAT_SW", "VCC", "RESET"):
                ends[net(p)].append(fp.GetReference() + "." + p.GetNumber())
    assert sorted(ends["BAT_PLUS"]) == ["J1.1", "SW1.1"]
    assert set(ends["RESET"]) == {"U1.RST", "SW2.1"}
    assert sorted(ends["BAT_SW"]) == ["SW1.2", "U1.RAW"]
    assert sorted(ends["VCC"]) == ["J2.3", "U1.VCC"]
    print(tag, side, "· 24/24 · J2 y matriz OK · GND3", signals["GND3"], dict(ends))
    return {k for k in PINS if signals[k] == "NC"}


if __name__ == "__main__":
    coords = prototype()
    free = [host(m, side, coords) for m in (36, 42, 46, 54) for side in ("left", "right")]
    print("GPIO libres comunes en U1:", sorted(set.intersection(*free)))
