"""Passive, unpowered gauges for two 12-position strips and the slide joint.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import tempfile
from pathlib import Path

import cadquery as cq

from mechanical import (
    EARS,
    GAP,
    HEIGHT,
    OUTPUT,
    TOL,
    block,
    output,
    pin,
    rail,
    slot,
    tabs,
)

PITCH = 2.54
SPAN = PITCH * 6
HEIGHTS = (0.083 * 25.4, 0.070 * 25.4)
# Dummy pad field: the lower coupon receives the socket tails. The upper one
# separates the two strips, leaving the permanent BBL carriers untouched.
ROWS = [(s * SPAN / 2, (n - 5.5) * PITCH) for s in (-1, 1) for n in range(12)]


def guide(diameter, z, height):
    body = block(-11, 11, -18, 18, z, z + height)
    holes = [
        cq.Solid.makeCylinder(diameter / 2, height + 0.4, (x, y, z - 0.2))
        for x, y in ROWS
    ]
    # The notch marks the USB end. A central opening permits inspection and removal.
    return body.cut(
        *holes,
        block(-4, 4, -12, 12, z - 1, z + height + 1),
        block(-2, 2, -18.5, -16, z - 1, z + height + 1),
    ).clean()


def connectors():
    lower = guide(1.0, -1.6, 1.6)
    upper = guide(0.8, sum(HEIGHTS), 1.0)
    bbl = sum(HEIGHTS)
    for x, y in ROWS:
        for r, h, z, obj in (
            (0.0145 * 25.4, 0.082 * 25.4, -0.082 * 25.4, lower),
            (0.009 * 25.4, 1.3, bbl, upper),
        ):
            rod = cq.Solid.makeCylinder(r, h, (x, y, z))
            assert abs(obj.distance(rod) - ((0.5 if z < 0 else 0.4) - r)) < 0.001
    assert abs(upper.distance(lower) - bbl) < 0.001
    assert 1.65 <= 0.105 * 25.4 <= 3.56 and 0.41 <= 0.018 * 25.4 <= 0.51
    return {"socket-template": lower, "header-template": upper}


def latch():
    # Same interface as the outboard wall, on two short samples instead of a half.
    base = rail(0, -6, 0, 20, 51.9).fuse(*tabs(0)).clean()
    guide = (
        rail(0, 0.45, 8.4, 20, 51.9)
        .cut(
            slot(0, TOL, 18, 53),
            *(
                rail(0, -0.1, 6.15 + GAP, a - GAP, b + GAP, -1, HEIGHT + 1)
                for a, b in EARS
            ),
        )
        .clean()
    )
    key = pin(0)
    assert abs(base.distance(guide) - GAP) < 0.001
    assert (
        key.intersect(guide).Volume() < 1e-5 and abs(key.distance(base) - TOL) < 0.001
    )
    assert key.translate((0, 0, 0.8)).intersect(guide).Volume() > 4
    return {"lock-base": base, "lock-sleeve": guide, "lock-key": key}


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    OUTPUT.mkdir(exist_ok=True, parents=True)
    target = OUTPUT / "gauges"
    if target.exists():
        raise SystemExit("Preserving existing gauges")
    with tempfile.TemporaryDirectory(dir=OUTPUT) as stage:
        for name, part in connectors().items():
            part = part.translate(
                (
                    -part.BoundingBox().xmin,
                    -part.BoundingBox().ymin,
                    -part.BoundingBox().zmin,
                )
            )
            output(Path(stage), name, part)
            print(name, round(part.Volume(), 1), "mm³")
        Path(stage).rename(target)
