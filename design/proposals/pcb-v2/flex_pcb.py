"""Generate single-sided FPC routing studies. Run with KiCad 10 Python.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import json
import tempfile
import uuid
from pathlib import Path
import pcbnew as pcb

from board import run, OUT
import flex_geometry as g

HERE = Path(__file__).resolve().parent


def pt(x, s):
    return f"{x:.6f} {s+70:.6f}"


def draw(dest, side):
    stem = dest / ("FPC-" + side)
    x, c = g.locations(side)
    h = g.island(side)

    def uid():
        return uuid.uuid5(uuid.NAMESPACE_URL, f"flan36/dock/{side}/{len(lines)}")

    lines = [
        """(kicad_pcb (version 20260206) (generator "pcbnew") (generator_version "10.0")
(general (thickness 0.1))
(layers (0 "F.Cu" signal) (2 "B.Cu" signal) (13 "F.Paste" user) (15 "B.Paste" user)
(5 "F.SilkS" user "F.Silkscreen") (7 "B.SilkS" user "B.Silkscreen")
(1 "F.Mask" user) (3 "B.Mask" user) (17 "Dwgs.User" user "User.Drawings")
(25 "Edge.Cuts" user) (33 "B.Fab" user))
(setup (pad_to_mask_clearance 0))"""
    ]

    def line(a, b, layer="Edge.Cuts"):
        lines.append(
            f'(gr_line (start {pt(*a)}) (end {pt(*b)}) (stroke (width 0.05) (type solid)) (layer "{layer}") (uuid "{uid()}"))'
        )

    outline = g.path(side)
    for i, a in enumerate(outline):
        b = outline[(i + 1) % len(outline)]
        if i in (6, 8):
            sign = 1 if i == 6 else -1
            mid = (c + sign * (2.95 + 0.30 / 2**0.5), g.L - 0.30 + 0.30 / 2**0.5)
            lines.append(
                f'(gr_arc (start {pt(*a)}) (mid {pt(*mid)}) (end {pt(*b)}) (stroke (width 0.05) (type solid)) (layer "Edge.Cuts") (uuid "{uid()}"))'
            )
        else:
            line(a, b)
    for y in (g.A, g.B, g.C, g.D, g.E, g.F, g.L - g.STIFF):
        line((min(x, c) - 4, y), (max(x, c) + 4, y), "Dwgs.User")

    def fp(ref, value, cx, cy, items):
        lines.append(
            f'(footprint "{ref}" (layer "B.Cu") (uuid "{uid()}") (at {pt(cx,cy)})'
        )
        for k, t in [("Reference", ref), ("Value", value)]:
            lines.append(
                f'(property "{k}" "{t}" (at 0 0 0) (layer "B.Fab") (hide yes) (uuid "{uid()}") (effects (font (size 0.4 0.4) (thickness 0.06)) (justify mirror)))'
            )
        lines.append("(attr smd)")
        for num, offset, w, ht, net in items:
            paste = ' "B.Paste"' if ref.startswith("R") else ""
            name = f'(net "{net}")' if net else ""
            lines.append(
                f'(pad "{num}" smd rect (at {offset:.6f} 0) (size {w} {ht}) (layers "B.Cu" "B.Mask"{paste}) {name} (uuid "{uid()}"))'
            )
        lines.append(")")

    fp(
        "J3",
        "U1 pads 1-5",
        x,
        1,
        [(n, n - 3, 0.40, 0.82, name) for n, (_, name) in g.SIGNALS.items()],
    )
    fp(
        "J1",
        "78127-1128",
        c,
        g.L - 1.72,
        g.fingers(),
    )
    fp(
        "R1",
        "4k7 0603",
        h,
        g.MID - 0.75,
        [(1, -1.60, 0.70, 0.90, g.AUX), (2, 0, 0.70, 0.90, g.SDA)],
    )
    fp(
        "R2",
        "4k7 0805",
        h,
        g.MID + 0.75,
        [(1, -1.60, 0.85, 1.20, g.AUX), (2, 0.80, 0.85, 1.20, g.SCL)],
    )
    for net, points in g.copper(side).items():
        for a, b in zip(points, points[1:]):
            lines.append(
                f'(segment (start {pt(*a)}) (end {pt(*b)}) (width 0.15) (layer "B.Cu") (net "{net}") (uuid "{uid()}"))'
            )
    lines.append(")")
    path = stem.with_suffix(".kicad_pcb")
    path.write_text("\n".join(lines))
    rules = {
        "board": {
            "design_settings": {
                "rules": {
                    "min_clearance": 0.12,
                    "min_track_width": 0.15,
                    "min_copper_edge_clearance": 0.12,
                }
            }
        },
        "net_settings": {
            "classes": [{"name": "Default", "clearance": 0.12, "track_width": 0.15}]
        },
    }
    stem.with_suffix(".kicad_pro").write_text(json.dumps(rules, indent=2) + "\n")
    board = pcb.LoadBoard(str(path))
    # Read back actual routing against the U1 and the sensor connector table.
    j3 = pcb.LoadBoard(str(HERE / "u1-a0/Flan-U1-A0.kicad_pcb"))
    pads = {
        (f.GetReference(), a.GetNumber()): a
        for f in board.GetFootprints()
        for a in f.Pads()
    }
    assert len(pads) == 21
    assert all(t.GetLayer() == pcb.B_Cu for t in board.GetTracks())
    assert all(
        a.IsOnLayer(pcb.B_Cu) and not a.IsOnLayer(pcb.F_Cu) for a in pads.values()
    )
    assert not any(pads["J1", str(i)].GetNetname() for i in [1, 2, 3, 5, 6, 7, 8])
    for a, b, name in [
        (1, 11, "GND"),
        (2, 12, "V_AUX"),
        (3, 10, "AUX_SDA"),
        (4, 9, "AUX_SCL"),
        (5, 4, "AUX_IRQ"),
    ]:
        u = j3.FindFootprintByReference("J3").FindPadByNumber(str(a))
        foot, tip = pads["J3", str(a)], pads["J1", str(b)]
        assert (
            foot.GetNetname() == tip.GetNetname() == u.GetNetname().lstrip("/") == name
        )
        assert abs(pcb.ToMM(foot.GetPosition().x) - (x + a - 3)) < 0.00001
        assert abs(pcb.ToMM(tip.GetPosition().x) - (c + 3.25 - 0.5 * b)) < 0.00001
    for r, n in [("R1", "AUX_SDA"), ("R2", "AUX_SCL")]:
        assert [pads[r, k].GetNetname() for k in ["1", "2"]] == ["V_AUX", n]
    report = stem.with_suffix(".json")
    run(
        "pcb",
        "drc",
        "--format",
        "json",
        "--all-track-errors",
        "--output",
        str(report),
        str(path),
    )
    obj = json.loads(report.read_text())
    issues = obj["violations"] + obj["unconnected_items"]
    for item in issues[:8]:
        print(item["description"], [o["pos"] for o in item["items"]])
    assert not issues
    print(
        side,
        len(list(board.GetTracks())),
        "B.Cu segments, 21 contacts, five signals, no open nets",
    )


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    with tempfile.TemporaryDirectory(dir=OUT) as d:
        dest = Path(d)
        for side in ["left", "right"]:
            draw(dest, side)
        target = OUT / "routing"
        target.mkdir(exist_ok=True)
        for f in dest.iterdir():
            if f.suffix in {".kicad_pcb", ".kicad_pro", ".json"}:
                f.replace(target / f.name)
