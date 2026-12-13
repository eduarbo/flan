"""Alternate J6 interface. KiCad trial only, never write to U1 A0.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import itertools
import json
import math
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

import pcbnew as pcb
from usb_window import dimensions, interval

HERE = Path(__file__).resolve().parent
U = HERE / "u1-a0"
OUT = HERE.parents[2] / "build/flan-v2"
CLI = os.environ.get(
    "KICAD_CLI", "/Applications/KiCad/KiCad.app/Contents/MacOS/kicad-cli"
)
# Depth increment, front and rear centers, front and rear lengths in mm.
TRIAL = (0.28, 2.41, 6.33, 2.18, 1.86)


def geometry(source, d, a, b, l, m):
    # Pull back all four pours at the round reliefs. No rule changes.
    # Move the J2_MOSI jog in In1.Cu 50 µm away from the left rear anchor.
    for before, after in (
        ("102.64 90.25)", "102.59 90.20)"),
        ("102.64 86.25)", "102.59 86.21)"),
        ("101.24 84.85)", "101.24 84.86)"),
    ):
        if "(gr_line" in source:
            assert source.count(before) == 2
            source = source.replace(before, after)
    source = source.replace(
        "(xy 104.31 85.74) (xy 113.47 85.74)",
        "(xy 104.31 85.3) (xy 103.53 85.3) (xy 103.53 86.3) (xy 104.1 86.84) (xy 105.04 86.84) (xy 105.48 86.51) (xy 112.3 86.51) (xy 112.74 86.84) (xy 113.68 86.84) (xy 114.25 86.30) (xy 114.25 85.3) (xy 113.47 85.3)",
    )

    def pad(match):
        txt = match[0]
        if 'pad "S1"' in txt:
            front = "2.13" in txt
            y, z = (a, l) if front else (b, m)
            txt = (
                txt.replace(" 2.13", " " + str(y)).replace(" -2.13", " -" + str(y))
                if front
                else txt.replace(" 6.1", " " + str(y)).replace(" -6.1", " -" + str(y))
            )
            txt = re.sub(r"\(size 1 [0-9.]+\)", f"(size 1 {z + 0.4:.2f})", txt)
            return re.sub(
                r"\(drill oval 0.6 [0-9.]+\)", f"(drill oval 0.6 {z:.2f})", txt
            )
        assert "7.46" in txt
        return txt.replace("7.46", f"{7.46 + d / 2:.3f}").replace(
            " 1.1)", f" {1.1 - d:.3f})"
        )

    source, n = re.subn(
        r'\(pad "(?:[AB][0-9]+|S1)" (?:thru_hole oval|smd rect)\n\s*\(at [^\n]*\)\n\s*\(size [^\n]*\)(?:\n\s*\(drill oval [^\n]*\))?',
        pad,
        source,
    )
    assert n == 16, n

    # Keep both cutter centers, trim the arcs where the deeper edge now meets them.
    def edge(match):
        s = match[0]
        dx = 0.5 - (0.25 - d * d) ** 0.5
        return s.replace(
            "105.07 85.78)", f"{105.07 - dx:.6f} {85.78 + d:.3f})"
        ).replace("112.71 85.78)", f"{112.71 + dx:.6f} {85.78 + d:.3f})")

    return re.sub(
        r"\(gr_(?:line|arc)\n(?:\s*\((?:start|mid|end) [^\n]*\)\n){2,3}", edge, source
    )


def test(g, folder):
    for file in U.iterdir():
        if file.suffix in (
            ".kicad_pcb",
            ".kicad_dru",
            ".kicad_pro",
            ".kicad_sym",
            ".kicad_sch",
        ) or file.name.endswith("-lib-table"):
            if file.suffix == ".kicad_pcb":
                board = folder / file.name
                board.write_text(geometry(file.read_text(), *g))
            else:
                shutil.copy(file, folder / file.name)
    shutil.copytree(U / "Flan_A0.pretty", folder / "Flan_A0.pretty")
    (usb,) = (folder / "Flan_A0.pretty").glob("USB_*.kicad_mod")
    usb.write_text(geometry(usb.read_text(), *g))
    report = folder / "drc.json"
    subprocess.run(
        [
            CLI,
            "pcb",
            "drc",
            "--refill-zones",
            "--schematic-parity",
            "--format",
            "json",
            "-o",
            str(report),
            str(board),
        ],
        stdout=subprocess.DEVNULL,
        check=True,
    )
    r = json.loads(report.read_text())
    for k in ["violations", "unconnected_items", "schematic_parity"]:
        assert not r[k], (k, r[k][:3])
    trial = pcb.LoadBoard(str(board))
    j = trial.FindFootprintByReference("J6")
    slots, lands = [], []
    for p in j.Pads():
        _, y = pcb.ToMM(p.GetPosition() - j.GetPosition())
        _, length = pcb.ToMM(p.GetSize())
        if p.GetNumber() == "S1":
            w, h = pcb.ToMM(p.GetDrillSize())
            assert h >= 2 * w and math.isclose(length - h, 0.4)
            slots.append((y, w, h, 0.2))
        else:
            assert math.isclose(y + length / 2, 8.01)
            lands.append(y - length / 2)
    assert sorted(slots) == [(2.41, 0.6, 2.18, 0.2)] * 2 + [(6.33, 0.6, 1.86, 0.2)] * 2
    assert len(lands) == 12 and all(math.isclose(start, 7.19) for start in lands)
    (depth,) = [
        pcb.ToMM(t.GetStart().y - j.GetPosition().y)
        for t in trial.GetDrawings()
        if t.GetLayer() == pcb.Edge_Cuts
        and t.GetShape() == pcb.SHAPE_T_SEGMENT
        and t.GetStart().y == t.GetEnd().y
        and 7 < pcb.ToMM(t.GetLength()) < 8
    ]
    assert math.isclose(depth, 6.98)
    data = {
        "DRC": len(r["violations"]),
        "parity": len(r["schematic_parity"]),
        "open": len(r["unconnected_items"]),
        "slots": slots,
        "depth": depth,
        "cases": [],
    }
    old = dimensions()
    for body, tail in itertools.product([6.2, 6.8], [0.6, 1.0]):
        settings = {"shrink": 0.08, "registration": 0.075, "extra": 0.2, "gap": 0.05}
        lo, hi = interval((slots, max(lands)), body, tail, stop=depth, **settings)
        a, b = interval(old, body, tail, **settings)
        assert b < a and hi - lo > 0.025
        # Position has to depend on body length. Test two example fixture settings.
        shift = 0.455 if body == 6.2 else 0.115
        assert lo < shift < hi
        data["cases"].append(
            {
                "body": body,
                "tail": tail,
                "original": b - a,
                "min_mm": lo,
                "max_mm": hi,
                "width": hi - lo,
                "example": shift,
            }
        )
        print(
            f"{body:g} + {tail:g} mm · A0 {b - a:+.4f} · ensayo {hi - lo:+.4f} [{lo:.4f}, {hi:.4f}]"
        )
    assert max(r["min_mm"] for r in data["cases"]) > min(
        r["max_mm"] for r in data["cases"]
    )
    with tempfile.TemporaryDirectory(dir=OUT) as export:
        path = Path(export)
        subprocess.run(
            [
                CLI,
                "pcb",
                "export",
                "step",
                "--board-only",
                "--user-origin",
                "100x80mm",
                "-o",
                str(path / "profile.step"),
                str(board),
            ],
            stdout=subprocess.DEVNULL,
            check=True,
        )
        (path / "window.json").write_text(json.dumps(data, indent=2) + "\n")
        path.rename(OUT / "usb-trial")


if __name__ == "__main__":
    if not __debug__ or (OUT / "usb-trial").exists():
        raise SystemExit("Use assertions and a new output directory")
    with tempfile.TemporaryDirectory() as temp:
        test(TRIAL, Path(temp))
