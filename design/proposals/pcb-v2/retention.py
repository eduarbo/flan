"""Slide key with a releasable tooth. Static checks only, no material model.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import json
import tempfile
from pathlib import Path

import cadquery as cq
from gauges import latch

from mechanical import OUTPUT, RAILS, check_free, mirror, output, pin, rail, step


def window(i):
    # Open the window into the existing guide rather than leaving a 0.25 mm web.
    return rail(i, 4.6, 7.4, 33.6, 38.5, -1, 7)


def leaf(i):
    # Ramp towards the thumbs, square shoulder towards USB. The slot is accessible from above.
    x, sign = RAILS[i]
    profile = [(34.0, -0.5), (34.0, 0.8), (36.9, 0.8), (38.1, -0.35), (38.1, -0.5)]
    wire = cq.Wire.makePolygon(
        [(x + sign * 5.15, -y, z) for y, z in profile], close=True
    )
    tooth = cq.Solid.extrudeLinear(wire, [], (sign * 1.85, 0, 0))
    root = rail(i, 2.1, 7.7, 15.8, 20, -1.45, 1)
    spring = rail(i, 3.2, 7.3, 19, 38.5, -1.45, -0.35)
    return pin(i).fuse(root, spring, tooth).clean()


def validate(key, sleeve):
    # The installed key can move 0.4 towards USB until the shoulder meets the trim.
    check_free(key, sleeve, "seated")
    check_free(key.translate((0, 0.35, 0)), sleeve, "short travel")
    caught = key.translate((0, 0.70, 0)).intersect(sleeve).Volume()
    assert 0.40 < caught < 0.50, caught
    # Simulate clearance at the release end only. Recover the full straight-pin
    # path checked by mechanical.py. Bending force and fatigue require a coupon.
    tooth = key.intersect(sleeve.translate((0, -0.7, 0)))
    assert tooth.translate((0, 0, -1.05)).BoundingBox().zmax < -0.2
    return round(caught, 4)


def run(folder):
    results = {}
    # Same blank, add the release aperture. This can only remove material from
    # the previously checked lift path. Verify that both rails still retain the key.
    for hand in ("left", "right"):
        right = hand == "right"
        blank = step(OUTPUT / f"cad/{hand}-trim.step")
        trim = blank.cut(*(mirror(window(i), right) for i in range(2))).clean()
        sleeve = output(folder, hand + "-trim", trim)
        for i, suffix in enumerate(("pin", "outer-pin")):
            name = hand + "-" + suffix
            key = output(folder, name, mirror(leaf(i), right))
            results[name] = validate(key, sleeve)
            assert key.translate((0, 0, 0.9)).intersect(sleeve).Volume() > 4
            x, sign = RAILS[i]
            # Provide access even when the filler cap is fitted. A 1.4 mm
            # blunt probe must reach the flat of the tooth from above.
            capname = hand + ("-outer-blind" if i else "-blind")
            cover = step(OUTPUT / f"cad/{capname}.step")
            cap = output(
                folder,
                capname,
                cover.cut(
                    mirror(rail(i, 4.25, 8.0, 33.0, 39.0, 6.0, 9.0), right)
                ).clean(),
            )
            access = mirror(
                cq.Solid.makeCylinder(0.70, 26, (x + sign * 6.075, -36.05, 0.8)), right
            )
            assert 0.0 < access.translate((0, 0, -0.1)).intersect(key).Volume() < 0.16
            check_free(access, sleeve, "release opening", 0.2)
            for obj in [cap] + (
                [
                    step(OUTPUT / f"cad/{hand}-{part}.step")
                    for part in ("touch-carrier", "extension")
                ]
                if i == 0
                else []
            ):
                check_free(key, obj, "attachment", 0.12)
                check_free(access, obj, "key access", 0.2)
            # New material lies entirely outboard of the base and the bottom cable tray.
            mirrored = mirror(key, right).BoundingBox()
            assert min(sign * (v - x) for v in (mirrored.xmin, mirrored.xmax)) > 2
            assert mirrored.zmin > -2.75
    samples = latch()
    samples["lock-sleeve"] = samples["lock-sleeve"].cut(window(0)).clean()
    samples["lock-key"] = leaf(0)
    results["coupon"] = validate(samples["lock-key"], samples["lock-sleeve"])
    for name, sample in samples.items():
        b = sample.BoundingBox()
        output(folder, name, sample.translate((-b.xmin, -b.ymin, -b.zmin)))
    print(results)
    (folder / "retention.json").write_text(json.dumps(results, indent=2) + "\n")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    target = OUTPUT / "retained"
    if target.exists():
        raise SystemExit("Preserving existing parts")
    with tempfile.TemporaryDirectory(dir=OUTPUT) as stage:
        run(Path(stage))
        Path(stage).rename(target)
