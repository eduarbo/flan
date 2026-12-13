"""Test the path through the empty display bay. This gauge is not a flex design.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import json
import tempfile
from pathlib import Path

from mechanical import OUTPUT, U1, block, check_free, output, step


def evaluate(dest, side):
    x = 123 if side == "left" else 37
    j3 = 122.8 if side == "left" else 37.2
    # A removable blank takes the display's place in the three-clip frame.
    # Same nominal face as the measured rim_bay.module. Clear the four pressure ribs.
    blank = block(x - 7.05, x + 7.05, 16.05, 52.15, 12.6, 14.4)
    frame = step(OUTPUT / f"clips/{side}-frame.step")
    relief = frame.intersect(blank)
    assert 0 < relief.Volume() < 1.0, (side, relief.Volume())
    for rib in relief.Solids():
        b = rib.BoundingBox()
        assert b.ymax < -49.0
        blank = blank.cut(
            block(
                b.xmin - 0.12,
                b.xmax + 0.12,
                -b.ymax - 0.12,
                -b.ymin + 0.12,
                12.5,
                b.zmax + 0.1,
            )
        )
    blank = blank.cut(
        block(j3 - 5.6, j3 + 5.6, 24.5, 26.7, 12, 15),
        block(x - 3.5, x + 3.5, 34, 36, 12, 15),
    ).clean()
    saved = output(dest, side + "-insert", blank)
    check_free(saved, frame, "insert")
    pad = step(OUTPUT / f"cad/{side}-touch-carrier.step")
    wing = step(OUTPUT / f"display/{side}-extension-lcd.step")
    panel = step(OUTPUT / f"cad/{side}-touch.step")
    # The 10.2 wide gauge starts above the worst-case top surface, leaving the
    # termination itself undefined. J3 remains left-to-right on BOTH boards.
    gauge = block(j3 - 5.1, j3 + 5.1, 25.35, 25.85, 10.7, 15.2)
    lane = (
        block(123, 143, 24.5, 26.7, 15.1, 15.3)
        if side == "left"
        else block(17, 37, 24.5, 26.7, 15.1, 15.3)
    )
    controller = step(U1 / "u1.step")
    slab = max(controller.Solids(), key=lambda s: s.Volume()).BoundingBox()
    model = controller.translate(
        (j3 - 8.89, -13.6, 9.2862 + 0.254 + 0.1 + 0.4 - slab.center.z)
    )
    clearance = check_free(gauge, model, "controller", 0.15)
    gaps = {"above_A0": clearance}
    for label, part in [
        ("carrier", pad),
        ("extension", wing),
        ("sensor", panel),
        ("frame", frame),
        ("insert", saved),
    ]:
        gaps[label] = min(check_free(bar, part, label, 0.12) for bar in [gauge, lane])
    assert 15.3 < pad.BoundingBox().zmax
    print(side, gaps)
    return gaps


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    target = OUTPUT / "port"
    if target.exists():
        raise SystemExit("Preserving port study")
    with tempfile.TemporaryDirectory(dir=OUTPUT) as stage:
        folder = Path(stage)
        report = {side: evaluate(folder, side) for side in ("left", "right")}
        (folder / "limits.json").write_text(json.dumps(report, indent=2) + "\n")
        folder.rename(target)
