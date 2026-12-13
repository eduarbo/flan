"""Compare the Gen6s pocket with the maximum bare Pinnacle envelope (no overlay).
SPDX-License-Identifier: GPL-3.0-or-later
"""

import json
import tempfile
from pathlib import Path

from mechanical import OUTPUT, PAD, check_free, disk, output, step


def compare(folder, side):
    right = side == "right"
    cx, y, d, h = PAD
    x = 160 - cx if right else cx
    assert (d, h) == (23, 5.05)
    diameter = 23.20 + 0.25
    thick = 5.04 + 0.32
    maximum = disk(x, y, diameter, 17.4, thick)
    original = step(OUTPUT / f"cad/{side}-touch-carrier.step")
    radial = (d + 0.6 - diameter) / 2
    assert abs(radial - 0.075) < 1e-6
    # The rim is open at the cable. Compare only the uninterrupted circular arc.
    assert original.intersect(disk(x, y, diameter + 0.2, 17.5, 3)).Volume() > 0
    larger = original.cut(disk(x, y, diameter + 0.6, 17.4, 9)).clean()
    assert 0 < larger.Volume() < original.Volume()
    part = output(folder, side + "-pinnacle-carrier", larger)
    envelope = output(folder, side + "-pinnacle-envelope", maximum)
    check_free(part, envelope, "sensor seated")
    assert abs(part.distance(disk(x, y, diameter, 18, 3)) - 0.3) < 0.001
    for piece in ["chassis", "trim"]:
        check_free(envelope, step(OUTPUT / f"cad/{side}-{piece}.step"), piece, 0.2)
    return {
        "old_radial_mm": round(radial, 3),
        "new_radial_mm": 0.30,
        "max_z_mm": round(17.4 + thick, 2),
    }


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    target = OUTPUT / "pinnacle"
    if target.exists():
        raise SystemExit("Preserving existing parts")
    with tempfile.TemporaryDirectory(dir=OUTPUT) as stage:
        folder = Path(stage)
        results = {hand: compare(folder, hand) for hand in ("left", "right")}
        (folder / "limits.json").write_text(json.dumps(results, indent=2) + "\n")
        folder.rename(target)
        print(results)
