"""Generate and validate the Flan36 V2 service study from untouched routed revI.
Run with KiCad 10 Python. No manufacturing files.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import json
import math
import os
import re
import shutil
import subprocess
import tempfile
import uuid
from pathlib import Path

import pcbnew as pcb

ROOT = Path(__file__).resolve().parents[3]
BASE = ROOT / "hardware/revI"
OUT = ROOT / "build/flan-v2"
CLI = os.environ.get(
    "KICAD_CLI", "/Applications/KiCad/KiCad.app/Contents/MacOS/kicad-cli"
)


def uid(name):
    return uuid.uuid5(uuid.NAMESPACE_URL, "flan36/pcb-v2/" + name)


def text(board, label, x, y, back=False):
    side, align = ("B", "(justify mirror)") if back else ("F", "")
    board.append(
        f'(gr_text "{label}" (at {x} {y} 0) (layer "{side}.SilkS") '
        f'(uuid "{uid(label + str(x))}") '
        f"(effects (font (size 0.8 0.8) (thickness 0.14)) {align}))"
    )


def pads(board):
    return {
        (f.GetReference(), p.GetNumber()): (
            p.GetPosition().x,
            p.GetPosition().y,
            p.GetNetname(),
        )
        for f in board.GetFootprints()
        for p in f.Pads()
        if p.GetNumber()
    }


def change_left(board, sch):
    # Keep the actuator and common contact in place. Move only the outside throw.
    start = sch.index('(reference "SW1")')
    end = sch.index("(symbol ", start)
    fragment = sch[start:end]
    assert fragment.count("115.57000") == 3 and fragment.count("120.65000") == 1
    fragment = fragment.replace("115.57000", "TEMP").replace("120.65000", "115.57000")
    source = board[0]
    i = source.index('(property "Reference" "SW1"')
    j = source.index("(embedded_fonts", i)
    footprint = source[i:j]
    assert (
        footprint.count('"/BAT_PLUS"')
        == footprint.count('"unconnected-(SW1-C-Pad3)"')
        == 1
    )
    footprint = footprint.replace('"/BAT_PLUS"', '"unconnected-(SW1-A-Pad1)"')
    source = (
        source[:i]
        + footprint.replace('"unconnected-(SW1-C-Pad3)"', '"/BAT_PLUS"')
        + source[j:]
    )
    segments = [
        s
        for s in re.findall(r"\(segment\n.*?\n\t\)", source, re.DOTALL)
        if '"/BAT_PLUS"' in s
    ]
    assert len(segments) == 5 and all(
        '"F.Cu"' in s and "(width 0.2)" in s for s in segments
    )
    for segment in segments:
        source = source.replace(segment, "")
    board[0] = source
    for a, b in [("125.45 57.2", "125.65 57.4"), ("125.65 57.4", "129.47 57.4")]:
        board.append(
            f'(segment (start {a}) (end {b}) (width 0.2) (layer "F.Cu") '
            f'(net "/BAT_PLUS") (uuid "{uid(a)}"))'
        )
    return sch[:start] + fragment.replace("TEMP", "120.65000") + sch[end:]


def run(*args):
    subprocess.run([CLI, *args], check=True)


def make(folder, side):
    name = "flan36-" + side
    src, dst = BASE / name, folder / name
    shutil.copyfile(src.with_suffix(".kicad_pro"), dst.with_suffix(".kicad_pro"))
    sch = src.with_suffix(".kicad_sch").read_text()
    board = pcb.LoadBoard(str(src.with_suffix(".kicad_pcb")))
    original = pads(board)
    labels = []
    for f in board.GetFootprints():
        ref = f.GetReference()
        if ref.startswith("K"):
            labels.append((ref, *pcb.ToMM(f.Reference().GetPosition())))
        if ref.startswith("D"):
            x, y = pcb.ToMM(f.GetPosition())
            a = math.radians(f.GetOrientationDegrees())
            labels.append(
                (ref, round(x + 4 * math.cos(a), 5), round(y - 4 * math.sin(a), 5))
            )
    board = [src.with_suffix(".kicad_pcb").read_text().rstrip()[:-1]]
    left = side == "left"
    if left:
        sch = change_left(board, sch)
    board[0] = (
        board[0]
        .replace("FLAN36 revI - PROTOTYPE", "FLAN36 V2 - STUDY")
        .replace('"REV I"', '"V2"')
    )
    sch = sch.replace("revI", "V2").replace("PROTOTYPE", "V2 STUDY")
    for label, x, y in [
        ("ON", 129.25, 54.6),
        ("OFF", 127.8, 64.0),
        ("SW1", 128, 53),
        ("J1", 121, 55.4),
        ("U1", 122.8, 14),
        ("J2", 123, 53.2),
    ]:
        text(board, label, x if left else 160 - x, y)
    for label, y in [("BAT+", 57.2 if left else 59.2), ("GND", 59.2 if left else 57.2)]:
        text(board, label, 121 if left else 39, y)
    text(board, "SW2", 119 if left else 41, 63.3, True)
    for label, x, y in labels:
        text(board, label, x, y, label.startswith("D"))
    schpath = dst.with_suffix(".kicad_sch")
    pcbpath = dst.with_suffix(".kicad_pcb")
    schpath.write_text(sch)
    pcbpath.write_text("\n".join(board) + "\n)\n")
    readback = pcb.LoadBoard(str(pcbpath))
    after = pads(readback)
    assert original.keys() == after.keys()
    assert all(original[k][:2] == after[k][:2] for k in original)
    assert {k for k in after if original[k] != after[k]} == (
        {("SW1", "1"), ("SW1", "3")} if left else set()
    )
    poles = sorted((after["SW1", n] for n in ("1", "2", "3")), key=lambda p: p[1])
    assert poles[0][-1] == "/BAT_PLUS" and poles[-1][-1].startswith("unconnected-")
    assert after["SW1", "2"][-1] == after["U1", "RAW"][-1] == "/BAT_SW"
    assert after["J1", "1"][-1] == "/BAT_PLUS" and after["J1", "2"][-1] == "/GND"
    run(
        "sch",
        "erc",
        "--exit-code-violations",
        "-o",
        str(folder / (side + "-erc.txt")),
        str(schpath),
    )
    report = folder / (side + "-drc.json")
    run(
        "pcb",
        "drc",
        "--schematic-parity",
        "--refill-zones",
        "--format",
        "json",
        "-o",
        str(report),
        str(pcbpath),
    )
    data = json.loads(report.read_text())
    issues = [
        item
        for k in ("violations", "unconnected_items", "schematic_parity")
        for item in data[k]
    ]
    for item in issues[:15]:
        print(
            item["description"], [(o["description"], o["pos"]) for o in item["items"]]
        )
    if issues:
        raise ValueError(side + " PCB check failed")
    print(side, len(after), "numbered pads, USB-end ON, pinout checked")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=OUT) as stage:
        work = Path(stage)
        for name in ("models", "libraries"):
            shutil.copytree(BASE / name, work / name)
        for table in ("fp-lib-table", "sym-lib-table"):
            shutil.copyfile(BASE / table, work / table)
        for side in ("left", "right"):
            make(work, side)
            (work / f"flan36-{side}.kicad_prl").unlink(missing_ok=True)
        dest = OUT / "pcb"
        if dest.exists():
            raise SystemExit(
                "Existing PCB study retained. Choose a new empty destination."
            )
        work.rename(dest)
