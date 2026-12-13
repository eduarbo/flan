"""TM023023 notch gauges for off-board registration. No production dimensions.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import json
import math
import tempfile
from pathlib import Path

import numpy as np

import flex_geometry as g
from mechanical import OUTPUT, block, disk, output, step

# GP-DS-170805 Fig. 2, component view flipped about Y to keep J1 toward the
# thumbs. Both boards have the same face up. Never mirror the keys by hand.
ANGLES = (150, 120, -45)
R = 11.60
SLOT = 1.00  # apply the single width callout to all three for this trial
FLOOR = 11.0  # assumed radial depth, not dimensioned
PEG = 0.94
INNER = FLOOR + 0.03
PLAY = (g.SEAT - g.MIN_BOARD) / 2
SLOT_Y = -(g.Y5 - g.CY) + (g.END - g.T) / 2
LIMIT_X, LIMIT_Y = 3.35, 0.21
TIP_WIDTH = 6.57


def distance(normal, tangent, size):
    # Closest material can be on the notch side, either outside corner or
    # on the circular edge. A small sensor ends BEFORE the peg centreline.
    radius = size / 2
    half = SLOT / 2
    corner = math.sqrt(radius**2 - half**2)
    t = np.abs(tangent)
    span = np.hypot(normal, tangent)
    side = np.hypot(np.maximum(0, normal - corner), half - t)
    arc = np.maximum(0, span - radius)
    outer = np.where(t * np.minimum(1, radius / span) >= half, arc, side)
    return np.minimum(normal - FLOOR, outer)


def sweep(diameter, inner=None):
    """Rigid XY/yaw screen at min OD. Assumes a centered holder and FPC."""
    positions = np.arange(-45, 46) / 100
    x, y = np.meshgrid(positions, positions)
    inside = np.hypot(x, y) <= PLAY + 1e-10
    x, y = x[inside], y[inside]
    seated = blocked = 0
    worst = [1, None]
    for angle in range(-40, 41):
        yaw = math.radians(angle / 20)
        a, b = math.cos(yaw), math.sin(yaw)
        # Fixed peg centers expressed in the moving sensor's axes.
        u, v = a * x + b * y, a * y - b * x
        valid = np.ones(x.shape, dtype=bool)
        radius = R if inner is None else inner
        for direction in ANGLES:
            d = math.radians(direction)
            rx, ry = math.cos(d), math.sin(d)
            normal = radius * a - u * rx - v * ry
            tangent = -radius * b + u * ry - v * rx
            if inner is None:
                valid &= distance(normal, tangent, g.MIN_BOARD) >= diameter / 2 - 1e-10
            else:
                # Necessary conditions only. A flat key may not place either
                # inner corner inside the PCB. This overestimates freedom.
                for t in (-diameter / 2, diameter / 2):
                    px, py = normal + b * t, tangent + a * t
                    valid &= (
                        (px >= FLOOR - 1e-10) & (np.abs(py) <= SLOT / 2 + 1e-10)
                    ) | (px * px + py * py >= (g.MIN_BOARD / 2) ** 2)
        if not valid.any():
            continue
        assert abs(angle) < 40, (diameter, angle)
        # Tight bounds of all four corners, including the lever arm to J1.
        dx = np.abs(b * SLOT_Y - u[valid]) + a * TIP_WIDTH / 2 + abs(b) * g.END / 2
        dy = (
            np.abs((a - 1) * SLOT_Y - v[valid]) + abs(b) * TIP_WIDTH / 2 + a * g.END / 2
        )
        margin = np.minimum(LIMIT_X - dx, LIMIT_Y - dy)
        seated += len(margin)
        blocked += int((margin < -1e-10).sum())
        i = int(margin.argmin())
        if margin[i] < worst[0]:
            worst = [
                float(margin[i]),
                [float(x[valid][i]), float(y[valid][i]), angle / 20],
            ]
    assert seated
    return dict(
        accepted=seated,
        interferences=blocked,
        min_gap=round(worst[0], 6),
        pose=worst[1],
    )


def check(dest, side, tests):
    c = g.locations(side)[1]

    def turn(part, deg):
        return part.rotate((c, -g.CY, 0), (c, -g.CY, 1), deg)

    plain = step(OUTPUT / f"flex/{side}-cup.step")
    socket = step(OUTPUT / f"flex/{side}-socket.step")
    gauge = block(
        c - TIP_WIDTH / 2,
        c + TIP_WIDTH / 2,
        g.Y5 - g.END + g.T / 2,
        g.Y5 + g.T / 2,
        g.TIP - g.STIFF,
        g.TIP,
    )
    # Check the limiting pose from each numeric sweep against the actual STEP slot.
    for test in tests.values():
        x, y, a = test["pose"]
        moved = turn(socket, a).translate((x, y, 0))
        if test["min_gap"] < 0:
            assert moved.intersect(gauge).Volume() > 1e-9
        else:
            assert abs(moved.distance(gauge) - test["min_gap"]) < 1e-5
    peg = block(c + INNER, c + 12.3, g.CY - PEG / 2, g.CY + PEG / 2, 23.46, 24.45)
    old = disk(c + R, g.CY, PEG, 23.46, 0.99)
    cut = block(c + FLOOR, c + 13, g.CY - SLOT / 2, g.CY + SLOT / 2, 23, 25)
    pins = [turn(peg, d) for d in ANGLES]
    cuts = [turn(cut, d) for d in ANGLES]
    body = output(dest, side + "-cup-index", plain.fuse(*pins).clean())
    assert body.Volume() - plain.Volume() > 1.5
    previous = plain.fuse(*(turn(old, d) for d in ANGLES)).clean()
    for size in (g.MIN_BOARD, g.MAX_BOARD):
        blank = disk(c, g.CY, size, 23.50, 1.01)
        sensor = blank.cut(*cuts).clean()
        if size == g.MAX_BOARD:
            sensor = output(dest, side + "-sensor-index", sensor)
        assert body.intersect(sensor).Volume() < 1e-7
        # The PCB touches its horizontal shelf at z=23.5.
        gap = body.distance(sensor.translate((0, 0, 0.1)))
        assert abs(gap - min((SLOT - PEG) / 2, INNER - FLOOR)) < 1e-5, gap
        if size == g.MIN_BOARD:
            # A real interference with the round pins must reproduce against
            # the new keys. The socket and PCB move together.
            dx, dy, deg = tests["round"]["pose"]
            shifted = turn(sensor, deg).translate((dx, dy, 0))
            assert previous.intersect(shifted).Volume() < 1e-7
            caught = body.intersect(shifted).Volume()
            assert caught > 1e-4, caught
            failures = [turn(sensor, d) for d in (90, 180, 270)]
            failures.extend(
                sensor.translate((dx, dy, 0))
                for dx, dy in ((PLAY, 0), (-PLAY, 0), (0, PLAY), (0, -PLAY))
            )
            volumes = [body.intersect(bad).Volume() for bad in failures]
            assert min(volumes) > 0.01, volumes
    # The electrical tip can engage before the pegs reach the sensor.
    lead = (g.TIP - socket.BoundingBox().zmin) - (peg.BoundingBox().zmax - 23.50)
    assert lead > 0
    return dict(
        rejected_round_offset_mm3=round(caught, 6),
        blocked=len(volumes),
        min_overlap_mm3=round(min(volumes), 5),
        unguided_mm=round(lead, 4),
    )


def main():
    tests = {
        "round": sweep(PEG),
        "flat": sweep(PEG, INNER),
        "loose": sweep(0.90, FLOOR + 0.05),
    }
    assert tests["round"]["interferences"] > 0 and tests["loose"]["interferences"] > 0
    assert not tests["flat"]["interferences"] and tests["flat"]["min_gap"] > 0.02
    print(tests, flush=True)
    report = {
        "assumptions": {
            "directions": ANGLES,
            "width": SLOT,
            "notch_floor": FLOOR,
            "peg": PEG,
            "round_radius": R,
            "flat_inner": INNER,
        },
        "sweeps": tests,
    }
    target = OUTPUT / "indexing"
    with tempfile.TemporaryDirectory(dir=OUTPUT) as td:
        src = Path(td)
        for side in ("left", "right"):
            report[side] = check(src, side, tests)
            print(side, report[side], flush=True)
        (src / "fit.json").write_text(json.dumps(report, indent=2) + "\n")
        target.mkdir(exist_ok=True)
        for path in src.iterdir():
            path.replace(target / path.name)


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    main()
