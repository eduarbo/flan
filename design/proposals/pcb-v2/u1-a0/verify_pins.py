"""Read the eight hosts, ZMK shields and the A0 board using KiCad 10.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from collections import defaultdict
from pathlib import Path
import math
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


def check_slot_travel(slots, land_start):
    """Signed axial travel in mm with a centered shell and square-ended tabs."""
    # Same Sky p. 2. Positive displacement is toward the solder lands.
    # 0.20 mm anchor width is an envelope assumption, not the tail tolerance.
    def window(body, tail, shrink=0, dx=0, dy=0, extra_tab=0):
        low = land_start - body - tail  # zero overlap
        high = 6.70 - body             # shell touches the cut
        for center, width, length in slots:
            tab_center, tab_length = (2.10, 1.20) if center < 4 else (6.10, .80)
            radius = (width - shrink) / 2
            # Clearance at the outer corner, including the circular end cap.
            cap = math.sqrt(radius**2 - (.10 + abs(dx))**2)
            travel = (length - width - tab_length - extra_tab) / 2 + cap
            bias = center - tab_center + dy
            low, high = max(low, bias - travel), min(high, bias + travel)
        return high - low

    for body, tail, nominal, reduced in ((6.80, .80, .052843, .010),
                                          (6.20, .60, .072843, .030)):
        centered = window(body, tail)
        small = window(body, tail, .08)
        shifted = min(window(body, tail, .08, .075, y) for y in (-.075, .075))
        long_tabs = window(body, tail, extra_tab=.20)
        assert abs(centered - nominal) < .00001 and abs(small - reduced) < .00001
        assert shifted < 0 and long_tabs < 0  # still unresolved at these corners
        print(f"J6 · cuerpo {body:.2f} mm · recorrido {centered:+.3f} mm"
              f" · ranuras reducidas {small:+.3f} mm · con desfase {shifted:+.3f} mm"
              f" · patas largas en nominal {long_tabs:+.3f} mm")


def check_power(board, mcu):
    """Independently check QEAA pin order, power selectors and USB orientation."""
    assert board.FindFootprintByReference("U2").GetValue() == "nPM1304-QEAA"
    pmic = pads(board, "U2")
    pins = [
        ("VOUT1", "VSYS"), ("PVSS1", "GND"), ("SW1", "NC"), ("PVDD", "VSYS"),
        ("SW2", "LX2"), ("PVSS2", "GND"), ("GPIO0", "PM_IRQ"), ("GPIO1", "NC"),
        ("GPIO2", "NC"), ("GPIO3", "NC"), ("GPIO4", "NC"), ("VDDIO", "SYS_3V"),
        ("SDA", "PM_SDA"), ("SCL", "PM_SCL"), ("SHPHLD", "HOLD"), ("VSET2", "VSET2"),
        ("VSET1", "GND"), ("NTC", "NTC"), ("VBAT", "VBAT_Q"), ("VSYS", "VSYS"),
        ("VBUS", "USB_IN"), ("VBUSOUT", "VBUS"), ("CC1", "CC1"), ("CC2", "CC2"),
        ("LED0", "NC"), ("LED1", "NC"), ("LED2", "NC"), ("LSIN1", "SYS_3V"),
        ("LSOUT1", "SW_DISP"), ("LSIN2", "SYS_3V"), ("LSOUT2", "SW_AUX"),
        ("VOUT2", "SYS_3V"), ("AVSS", "GND"),
    ]
    assert len(pmic) == len(pins) == 33
    for i, (function, signal) in enumerate(pins, 1):
        contact = pmic[str(i)]
        assert (contact.GetPinFunction(), net(contact)) == (function, signal), i
    for ref, value, a, b in [
        ("R4", "150k 1%", "VSET2", "GND"), ("L1", "2.2 uH DFE201610P-2R2M=P2", "LX2", "SYS_3V"),
        ("R5", "10k", "SYS_3V", "PM_SCL"), ("R6", "10k", "SYS_3V", "PM_SDA"),
        ("R7", "10k", "SYS_3V", "PM_IRQ"), ("J5", "NTC de celda", "NTC", "GND"),
        ("C14", "100n", "BAT_GATE", "GND"),
        ("R11", "0R82 1%", "BAT_PASS", "VBAT_Q"),
        ("R10", "10k", "GND", "BAT_GATE"),
        ("R8", "27R", "USB_DM", "PHY_DM"), ("R9", "27R", "USB_DP", "PHY_DP"),
    ]:
        assert board.FindFootprintByReference(ref).GetValue() == value
        pair = pads(board, ref)
        assert [net(pair[str(i)]) for i in (1, 2)] == [a, b], ref
    for num, sig in enumerate(("USB_IN", "VBUS", "VSYS", "VSYS", "SYS_3V", "VBAT_Q",
                               "SW_DISP", "SW_AUX", "SYS_3V", "V_CORE", "V_CORE"), 3):
        assert {net(p) for p in pads(board, f"C{num}").values()} == {sig, "GND"}
    for ref, signal in zip(("D1", "D2", "D3", "D4"), ("USB_DM", "USB_DP", "CC1", "CC2")):
        diode = board.FindFootprintByReference(ref)
        assert diode.GetValue() == "PESD5V5C1BL"
        lands = list(pads(board, ref).values())
        assert {net(p) for p in lands} == {signal, "GND"}
        assert all(p.GetSize() == pcb.VECTOR2I_MM(.4, .7) for p in lands)
        assert abs((lands[0].GetPosition() - lands[1].GetPosition()).EuclideanNorm() - pcb.FromMM(.7)) <= 2
    # PMDPB55XP, transparent top view, Table 2 and Fig. 19. TR2 is the pass device.
    guard = board.FindFootprintByReference("Q1")
    assert guard.GetValue() == "PMDPB55XP" and guard.GetLayer() == pcb.F_Cu
    pins_q = pads(board, "Q1")
    assert len(pins_q) == 8 and guard.GetOrientationDegrees() == 0
    for i, (fn, x, y) in enumerate([
            ("S1", -.65, .875), ("G1", 0, .875), ("D2", .65, .875), ("S2", .65, -.875),
            ("G2", 0, -.875), ("D1", -.65, -.875), ("D1", -.49, 0), ("D2", .49, 0)], 1):
        land = pins_q[str(i)]
        assert land.GetPinFunction() == fn
        assert land.GetPosition() - guard.GetPosition() == pcb.VECTOR2I_MM(x, y)
        assert land.GetSize() == (pcb.VECTOR2I_MM(.35, .30) if i <= 6 else pcb.VECTOR2I_MM(.72, 1.05))
    for signal, members in {
        "BAT_SW": {"J1.RAW", "Q1.2", "Q1.3", "Q1.8"},
        "BAT_PASS": {"Q1.1", "Q1.4", "R11.1"},
        "VBAT_Q": {"R11.2", "C8.1", "U2.19"},
        "BAT_GATE": {"Q1.5", "Q1.6", "Q1.7", "R10.2", "C14.1"},
    }.items():
        actual = {f.GetReference() + "." + p.GetNumber() for f in board.GetFootprints()
                  for p in f.Pads() if net(p) == signal}
        assert actual == members, (signal, actual)
    sense = board.FindFootprintByReference("R11")
    assert sense.GetLayer() == pcb.B_Cu and sense.GetFPID().GetLibItemName() == "R_0603_1608Metric"
    tvs = board.FindFootprintByReference("D5")
    assert tvs.GetValue() == "TPD1E10B06DPYR" and tvs.GetLayer() == pcb.F_Cu
    lands = pads(board, "D5")
    for k, name, y in (("1", "USB_IN", 87.26), ("2", "GND", 87.96)):
        assert net(lands[k]) == name and lands[k].GetPosition() == pcb.VECTOR2I_MM(107.13, y)
        assert lands[k].GetSize() == pcb.VECTOR2I_MM(.3, .5)
        assert any(isinstance(t, pcb.PCB_VIA) and net(t) == name and
                   (t.GetPosition() - lands[k].GetPosition()).EuclideanNorm() <= pcb.FromMM(.50)
                   for t in board.GetTracks())
    # End points of the two sensor extensions in battery_fit.sensor_lead.
    # Unlike the host, A0 is not mirrored between hands.
    assert board.FindFootprintByReference("J5").GetLayer() == pcb.B_Cu
    for k, dx in (("1", 3.57), ("2", 5.17)):
        land = pads(board, "J5")[k]
        assert land.GetPosition() == pcb.VECTOR2I_MM(108.89 + dx, 91.1)
        assert land.GetSize() == pcb.VECTOR2I_MM(1, 1.4)
    socket = board.FindFootprintByReference("J6")
    assert socket.GetLayer() == pcb.B_Cu
    # Same Sky, pp. 2–3, projected through the PCB from the top.
    # Verify placement independently of KiCad's duplicate-pad connectivity.
    part = "UJ20-C-H-G-MSMT-3-P16-TR"
    assert socket.GetValue() == part and str(socket.GetFPID().GetLibItemName()) == "USB_" + part
    origin = pcb.VECTOR2I_MM(108.89, 79.08)
    assert socket.GetPosition() == origin
    offsets = dict(zip("A1 A4 B8 A5 B7 A6 A7 B6 A8 B5 A9 A12".split(),
                       (-3.2, -2.4, -1.75, -1.25, -.75, -.25, .25, .75, 1.25, 1.75, 2.4, 3.2)))
    tabs = {(dx, dy) for dx in (-5.62, 5.62) for dy in (2.13, 6.1)}
    slots = []
    for p in socket.Pads():
        k = p.GetNumber()
        pos = p.GetPosition() - origin
        if k == "S1":
            dx, dy = pcb.ToMM(pos.x), pcb.ToMM(pos.y)
            tabs.remove((dx, dy))
            assert p.GetDrillSize().y >= 2 * p.GetDrillSize().x, "J6 plated slot < 2:1"
            assert p.GetDrillSize() == pcb.VECTOR2I_MM(.6, 1.6 if dy == 2.13 else 1.2)
            assert p.GetSize() == pcb.VECTOR2I_MM(1, 2.0 if dy == 2.13 else 1.6)
            assert dy - pcb.ToMM(p.GetSize().y) / 2 - .92 >= .20
            slots.append((dy, pcb.ToMM(p.GetDrillSize().x), pcb.ToMM(p.GetDrillSize().y)))
        else:
            assert pos == pcb.VECTOR2I_MM(offsets[k], 7.46)
            assert p.GetSize() == pcb.VECTOR2I_MM(.6 if abs(offsets[k]) > 2 else .3, 1.1)
            assert p.IsOnLayer(pcb.B_Cu) and not p.IsOnLayer(pcb.F_Cu)
    assert not tabs
    # Routed profile relative to the mating face. Rounded corners are intentional.
    outline = [g for g in board.GetDrawings() if g.GetLayer() == pcb.Edge_Cuts]
    edges = {tuple(pt - origin) for g in outline for pt in (g.GetStart(), g.GetEnd())}
    arc_mids = {tuple(g.GetArcMid() - origin) for g in outline if g.GetShape() == pcb.SHAPE_T_ARC}
    for sign in (-1, 1):
        for dx, dy in ((4.82, .92), (4.82, 6.70), (3.82, 6.70)):
            assert tuple(pcb.VECTOR2I_MM(sign * dx, dy)) in edges
        assert tuple(pcb.VECTOR2I_MM(sign * 4.32, 7.20)) in arc_mids
    # Separate the centered width check from depth and registration. The
    # catalog's ±0.20 mm size limit does not guarantee copper registration.
    min_half_gap = (9.64 - .20 - (8.94 + .20)) / 2
    assert min_half_gap > .149
    radius = .50
    # Compare a simple fillet with the two semicircular milling reliefs at
    # the same width, centered shell and nominal depth. No tolerance claim
    # about positioning of the cut relative to the electrical contacts.
    depth = 6.70 - 6.50
    fillet = radius - math.hypot(radius - min_half_gap, radius - depth)
    assert min(min_half_gap, depth) > fillet
    # 3.20 + 0.30 is the outer edge of the last wide contact.
    assert math.hypot(4.32 - 3.50, 6.91 - 6.70) - radius > .30
    land_start = 7.46 - 1.10 / 2
    assert land_start - 6.70 >= .20
    check_slot_travel(slots, land_start)
    print(f"J6 · ancho centrado extremo {min_half_gap:.3f} mm/lado · sin alivio a fondo nominal "
          f"{fillet:.3f} mm · solape nominal {6.50 + .80 - land_start:.3f} mm")
    usb = defaultdict(list)
    for p in socket.Pads():
        usb[p.GetNumber()].append(net(p))
    assert dict(usb) == {
        "A1": ["GND"], "A12": ["GND"], "A4": ["USB_IN"], "A9": ["USB_IN"],
        "A5": ["CC1"], "B5": ["CC2"], "A8": ["NC"], "B8": ["NC"],
        "A6": ["USB_DP"], "B6": ["USB_DP"], "A7": ["USB_DM"], "B7": ["USB_DM"],
        "S1": ["GND"] * 4,
    }
    assert board.FindFootprintByReference("C13").GetValue() == "10u"
    for pin, signal in [(32, "VBUS"), (34, "PHY_DM"), (35, "PHY_DP"),
                        (16, "PM_SCL"), (19, "PM_SDA"), (3, "PM_IRQ")]:
        assert net(mcu[str(pin)]) == signal
    assert board.GetCopperLayerCount() == 4
    assert board.GetDesignSettings().GetBoardThickness() == pcb.FromMM(.8)
    layers = {pcb.F_Cu, pcb.In1_Cu, pcb.In2_Cu, pcb.B_Cu}
    assert any(layers <= set(z.GetLayerSet().Seq()) and z.GetDoNotAllowTracks()
               and z.GetDoNotAllowVias() and z.GetDoNotAllowZoneFills()
               for z in board.FindFootprintByReference("U1").Zones())
    assert any(z.GetLayer() == pcb.In2_Cu and z.GetNetname() == "/GND" for z in board.Zones())
    rf, = (z for z in board.Zones() if z.GetZoneName() == "U1 RF 3.8 mm")
    assert layers <= set(rf.GetLayerSet().Seq()) and rf.GetIsRuleArea()
    assert rf.GetDoNotAllowPads() and rf.GetDoNotAllowTracks()
    assert rf.GetDoNotAllowVias() and rf.GetDoNotAllowZoneFills()
    anchor = board.FindFootprintByReference("U1").GetPosition()
    for x in (-5.25, 5.25):
        for y in (3.95, 8.15):
            assert rf.GetBoundingBox().Contains(anchor + pcb.VECTOR2I_MM(x, y))
    assert all(isinstance(t, pcb.PCB_VIA) or t.GetLayer() != pcb.In2_Cu for t in board.GetTracks())
    print("U2 · 33/33 · VSET2, ramas, USB, capa de masa y exclusión RF correctos")


def check_usb_return(board, vias):
    """Check the filled GND regions directly beneath the D+ crossover."""
    bridge, = [t for t in board.GetTracks() if t.GetNetname() == "/USB_DP"
               and not isinstance(t, pcb.PCB_VIA) and t.GetLayer() == pcb.F_Cu]
    points = [bridge.GetStart(), bridge.GetEnd()]
    transitions = [v.GetPosition() for v in vias if v.GetNetname() == "/USB_DP"]
    assert all(pt in transitions for pt in points)
    assert bridge.GetLength() <= pcb.FromMM(1.45)
    center = pcb.VECTOR2I((points[0].x + points[1].x) // 2, (points[0].y + points[1].y) // 2)
    planes = {}
    for layer in (pcb.In1_Cu, pcb.In2_Cu):
        zone, = [z for z in board.Zones() if z.GetNetname() == "/GND" and z.GetLayer() == layer]
        assert zone.IsFilled()
        poly = zone.GetFilledPolysList(layer)
        idx, = [i for i in range(poly.OutlineCount()) if poly.Contains(center, i)]
        planes[layer] = (poly, idx)
    # The nearest via by distance alone can belong to a different island.
    ground = [v.GetPosition() for v in vias if v.GetNetname() == "/GND" and
              all(poly.Contains(v.GetPosition(), idx) for poly, idx in planes.values())]
    distances = [min((pt - v).EuclideanNorm() for v in ground) / 1e6
                 for pt in sorted(points, key=lambda pt: pt.x)]
    assert distances[0] <= 1.08 and distances[1] <= .61, distances

    # Sample trace centerlines every 10 µm, except at D+ via clearances.
    for track in board.GetTracks():
        if isinstance(track, pcb.PCB_VIA) or track.GetNetname() not in (
                "/USB_DM", "/USB_DP", "/PHY_DM", "/PHY_DP"):
            continue
        layer = pcb.In2_Cu if track.GetLayer() == pcb.B_Cu else pcb.In1_Cu
        poly, idx = planes[layer]
        start, end = track.GetStart(), track.GetEnd()
        n = max(1, math.ceil(track.GetLength() / 10000))
        for i in range(n + 1):
            pt = pcb.VECTOR2I(start.x + round((end.x - start.x) * i / n),
                              start.y + round((end.y - start.y) * i / n))
            if track.GetNetname() == "/USB_DP" and any(
                    (pt - v).EuclideanNorm() <= pcb.FromMM(.365) for v in points):
                continue
            assert poly.Contains(pt, idx), (track.GetNetname(), pt)
    print(f"USB · D+ {bridge.GetLength()/1e6:.2f} mm en F.Cu · "
          f"vías comunes de masa a {distances[0]:.3f} y {distances[1]:.3f} mm")


def check_copper(board, connector):
    # The J1 hole-to-copper rule relies on the full 0.25 mm annular ring.
    assert all(p.GetSize() == pcb.VECTOR2I_MM(1.5, 1.5) for p in connector.values())
    vias = [t for t in board.GetTracks() if isinstance(t, pcb.PCB_VIA)]
    assert vias
    for via in vias:
        assert all(via.GetWidth(layer) == pcb.FromMM(.45) for layer in (pcb.F_Cu, pcb.In1_Cu, pcb.In2_Cu, pcb.B_Cu))
        assert via.GetDrillValue() == pcb.FromMM(.20)
        for f in board.GetFootprints():
            for pad in f.Pads():
                assert not pad.HitTest(via.GetPosition(), via.GetDrillValue() // 2), (
                    f.GetReference(), pad.GetNumber(), "taladro de vía sobre pad")
    for signal, count in [("/USB_DP", 2), ("/USB_DM", 0), ("/PHY_DP", 0), ("/PHY_DM", 0)]:
        assert len([v for v in vias if v.GetNetname() == signal]) == count
        for t in board.GetTracks():
            if t.GetNetname() != signal or isinstance(t, pcb.PCB_VIA):
                continue
            assert t.GetWidth() == pcb.FromMM(.15)
            if t.GetLayer() != pcb.B_Cu:
                assert signal == "/USB_DP" and t.GetLayer() == pcb.F_Cu
                assert max(t.GetStart().y, t.GetEnd().y) <= pcb.FromMM(88)
    check_usb_return(board, vias)
    print(f"{len(vias)} vías de 0.45/0.20 mm · USB inferior salvo el cruce de D+ en J6")


def prototype():
    board = pcb.LoadBoard(str(HERE / "Flan-U1-A0.kicad_pcb"))
    connector = pads(board, "J1")
    mcu = pads(board, "U1")
    assert board.FindFootprintByReference("U1").GetLayer() == pcb.B_Cu
    assert len(mcu) == 61
    check_power(board, mcu)
    check_copper(board, connector)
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
    assert board.FindFootprintByReference("Y1").GetValue() == "Q13FC13500002"
    crystal = pads(board, "Y1")
    # Epson FC-135 drawing. The entire gap between pads must stay clear on B.Cu.
    keep, = (z for z in board.Zones() if z.GetZoneName() == "Y1 FC-135")
    assert keep.GetIsRuleArea() and keep.GetLayer() == pcb.B_Cu
    assert keep.GetDoNotAllowTracks() and keep.GetDoNotAllowVias() and keep.GetDoNotAllowZoneFills()
    for x in (105.34, 106.84):
        for y in (93.75, 95.55):
            assert keep.GetBoundingBox().Contains(pcb.VECTOR2I_MM(x, y))
    gap = pcb.BOX2I(pcb.VECTOR2I_MM(105.341, 93.75), pcb.VECTOR2I_MM(1.498, 1.8))
    assert not any(t.HitTest(gap, False, 0) for t in board.GetTracks()
                   if isinstance(t, pcb.PCB_VIA) or t.GetLayer() == pcb.B_Cu)
    assert not any(p.IsOnLayer(pcb.B_Cu) and p.HitTest(gap, False, 0)
                   for f in board.GetFootprints() for p in f.Pads())
    lengths = []
    for port, terminal, cap in (("17", "2", "C1"), ("18", "1", "C2")):
        signal = "XL1" if port == "17" else "XL2"
        assert net(mcu[port]) == signal == net(crystal[terminal])
        assert {net(p) for p in pads(board, cap).values()} == {signal, "GND"}
        assert board.FindFootprintByReference(cap).GetValue() == "8p C0G 0.1p"
        assert crystal[terminal].GetSize() == pcb.VECTOR2I_MM(1, 1.8)
        x = 104.84 if terminal == "2" else 107.34
        assert crystal[terminal].GetPosition() == pcb.VECTOR2I_MM(x, 94.65)
        segments = [t for t in board.GetTracks() if net(t) == signal]
        assert segments and all(not isinstance(t, pcb.PCB_VIA) and t.GetLayer() == pcb.B_Cu
                                for t in segments)
        lengths.append(sum(t.GetLength() for t in segments) / 1e6)
    assert max(lengths) < 5.3 and abs(lengths[0] - lengths[1]) < .01
    print(f"XL1 y XL2 · {lengths[0]:.3f} / {lengths[1]:.3f} mm con ramales · zona central libre")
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
    # Project the 10.5 x 3.8 mm antenna area onto both host copper faces.
    corner = u["D1"].GetPosition() + pcb.VECTOR2I_MM(2.37, 25.20)
    area = pcb.BOX2I(corner, pcb.VECTOR2I_MM(10.50, 3.80))
    assert not any(t.HitTest(area, False, 0) for t in board.GetTracks()), (tag, side, "RF")
    assert not any(p.HitTest(area, False, 0) for f in board.GetFootprints() for p in f.Pads())
    assert not any(z.GetBoundingBox().Intersects(area) for z in board.Zones() if not z.GetIsRuleArea())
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
    assert net(pads(board, "J1")["2"]) == "GND"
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
