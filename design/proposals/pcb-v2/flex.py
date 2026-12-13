"""Pinnacle flex, revised cup and insert. No manufacturing export.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import json
import tempfile
from pathlib import Path
import cadquery as cq
from mechanical import (
    caps,
    OUTPUT,
    U1,
    block,
    step,
    disk,
    check_free,
    output,
    mirror,
    shoe,
)
from shapely.geometry import MultiPoint, Point, box
import flex_geometry as g


def bend(x, width, y, z, r, quadrant):
    # 90-degree annulus cut with exact radial faces at both tangencies.
    def shell(radius):
        return cq.Solid.makeCylinder(radius, width, (x - width / 2, -y, z), (1, 0, 0))

    outer = shell(r + g.T / 2).cut(shell(r - g.T / 2))
    low = quadrant == 1
    box = block(
        x - width,
        x + width,
        y - 2 if low else y,
        y if low else y + 2,
        z if low else z - 2,
        z + 2 if low else z,
    )
    return outer.intersect(box)


def ribbon(side):
    x, c = g.locations(side)
    half = g.T / 2
    body = block(x - 2.55, x + 2.55, g.Y0, g.Y1, g.Z0 - half, g.Z0 + half)
    # The flat middle widens and shifts without introducing twist.
    p = g.path(side)
    flat = (
        [(x - 2.55, g.Y3), (x + 2.55, g.Y3)]
        + [(a, g.Y3 + (b - g.D)) for a, b in p[2:6]]
        + [(c + 3.25, g.Y4), (c - 3.25, g.Y4)]
        + [(a, g.Y3 + (b - g.D)) for a, b in p[-4:]]
    )
    sheet = (
        cq.Workplane("XY", origin=(0, 0, g.Z1 - half))
        .polyline([(a, -b) for a, b in flat])
        .close()
        .extrude(g.T)
        .val()
    )
    return body.fuse(
        bend(x, 5.1, g.Y1, g.Z0 + g.R1, g.R1, 0),
        block(x - 2.55, x + 2.55, g.Y2 - half, g.Y2 + half, g.Z0 + g.R1, g.Z1 - g.R2),
        bend(x, 5.1, g.Y3, g.Z1 - g.R2, g.R2, 1),
        sheet,
        bend(c, 6.5, g.Y4, g.Z1 + g.R2, g.R2, 0),
        block(c - 3.25, c + 3.25, g.Y5 - half, g.Y5 + half, g.Z1 + g.R2, g.TIP),
        block(
            c - 3.25, c + 3.25, g.Y5 - g.END + half, g.Y5 - half, g.TIP - g.STIFF, g.TIP
        ),
    ).clean()


def holder():
    # Support the perimeter instead of putting the vertical socket on a solid floor.
    x = g.locations("left")[1]
    sleeve = disk(x, g.CY, 26.4, 15.70, 8.80).cut(
        disk(x, g.CY, 20.2, 15, 12), disk(x, g.CY, 24.05, 23.50, 4)
    )
    bridge = block(136.9, 148, 25, 33.4, 15.7, 19)
    # Two opposed catch pockets. The reduced bridge leaves the pin accessible.
    cuts = [
        block(x + lo, x + hi, g.CY - 2.2, g.CY + 2.2, 19.25, 20.75)
        for lo, hi in [(-14, -12.45), (12.45, 14)]
    ]
    post = block(143.8, 148, 21, 39, 12.6, 19)
    return (
        shoe()
        .fuse(post, bridge, sleeve)
        .cut(block(121.3, 131.7, g.CY + 4.55, g.CY + 9.45, 15.5, 23.51), *cuts)
        .clean()
    )


def retainer(c):
    # Clip the cap to the cup, with no load applied by the rigid gauge.
    # The leading ramp is on the free end. Spread both arms to release.
    ring = disk(c, g.CY, 26.6, 24.70, 1.05).cut(disk(c, g.CY, 21.2, 24, 3))
    arms = []
    for sign in (-1, 1):
        section = [
            (13.42, 24.7),
            (13.42, 20.50),
            (12.78, 20.50),
            (12.78, 20.05),
            (13.42, 19.55),
            (14.25, 19.55),
            (14.25, 25.75),
            (12.90, 25.75),
            (12.90, 24.70),
        ]
        outline = cq.Wire.makePolygon(
            [(c + sign * x, -g.CY - 1.8, z) for x, z in section], close=True
        )
        arms.append(cq.Solid.extrudeLinear(outline, [], (0, 3.6, 0)))
    return ring.fuse(*arms).clean(), arms


def closure(dest, side, carrier, sensor, plug, flex, frame):
    _, c = g.locations(side)
    guard = mirror(block(113.91, 131.69, 42.50, 46.70, 6, 30), side == "right")
    tooth = 141.075 if side == "left" else 18.925
    access = cq.Solid.makeCylinder(0.70, 26, (tooth, -36.05, 0.8))
    key = step(OUTPUT / f"retained/{side}-pin.step")
    assert 0 < access.translate((0, 0, -0.1)).intersect(key).Volume() < 0.16
    assert key.translate((0, 0, 0.9)).intersect(carrier).Volume() > 4
    original = disk(c, 32, 26.4, 15.70, 8.8).cut(disk(c, 32, 20.2, 15, 12))
    assert original.intersect(guard).Volume() > 1
    old_bridge = mirror(block(136.9, 148, 26, 37, 15.7, 19), side == "right")
    assert old_bridge.intersect(access).Volume() > 1
    shape, arms = retainer(c)
    lid = output(dest, side + "-bezel", shape)
    parts = (carrier, sensor, plug, lid, flex)
    distances = {
        "antenna": min(check_free(guard, a, "antenna", 0.2) for a in parts),
        "release": min(check_free(access, a, "release access", 0.2) for a in parts),
        "pin": check_free(key, carrier, "latch", 0.12),
        "cap": check_free(lid, carrier, "bezel", 0.1),
        "top": check_free(lid, sensor, "sensor", 0.1),
        "cap_frame": check_free(lid, frame, "bezel lift", 0.2),
    }
    # Hard stops in both directions. Displaced free ends only, not a spring simulation.
    assert sensor.translate((0, 0, 0.35)).intersect(lid).Volume() > 1
    for sign, arm in zip((-1, 1), arms):
        assert arm.translate((0, 0, 0.6)).intersect(carrier).Volume() > 0.1
        check_free(arm.translate((sign * 0.68, 0, 0)), carrier, "spread", 0.2)
        assert 12.78 + 0.68 > 13.2 + 0.2
    # The disk covers the whole cup. Include the spread arms in the swept outline.
    plan = (
        Point(c, -g.CY)
        .buffer(13.32)
        .union(box(c - 14.93, -g.CY - 1.8, c + 14.93, -g.CY + 1.8))
    )
    import numpy as np

    def hull(points):
        cloud = points.reshape((-1, 3))[:, :2]
        return MultiPoint(np.unique(cloud, axis=0)).convex_hull

    distances["keys"] = round(
        min(plan.distance(hull(mesh)) for _, mesh in caps(side)), 4
    )
    assert distances["keys"] >= 0.2, distances
    return distances


def model(dest, side):
    x, c = g.locations(side)
    frame = step(OUTPUT / f"clips/{side}-frame.step")
    trial = step(OUTPUT / f"port/{side}-insert.step")
    raw = ribbon(side)
    prev = raw.intersect(trial).Volume()
    assert prev > 0.1
    # The guide must move WITH the frame. A closed slot catches the flared terminal.
    h = g.island(side)
    y = (g.Y3 + g.Y4) / 2
    assert trial.intersect(frame.translate((0, 0, 1.5))).Volume() > 0.1
    a, b = (x - 3, 131) if side == "left" else (29, x + 3)
    blank = trial.cut(block(a, b, 26.45, 39.85, 12, 15)).clean()
    insert = output(dest, side + "-guide", blank)
    carrier = output(dest, side + "-cup", mirror(holder(), side == "right"))
    flex = output(dest, side + "-ribbon", raw)
    sensor = output(dest, side + "-sensor", disk(c, g.CY, 23.45, 23.50, 1.01))
    body = block(c - 4.15, c + 4.15, g.Y5 - 1.65, g.Y5 + 1.60, 19.20, 23.5)
    plug = output(
        dest,
        side + "-socket",
        body.cut(
            block(c - 3.35, c + 3.35, g.Y5 - 0.30, g.Y5 + 0.12, 19, 22.32)
        ).clean(),
    )
    # Maximum connector gauge and IC clearance. J1 position is a trial datum.
    silicon = block(c - 4.6, c + 4.6, g.CY - 5.5, g.CY + 4.5, 22.20, 23.5)
    stiff = output(
        dest,
        side + "-support",
        block(h - 2.45, h + 1.55, y - 1.57, y + 1.57, 15.40, 15.58),
    )
    pulls = []
    for i, (left, right, sy, ht) in enumerate(
        [(-2.1, 0.50, y - 0.75, 0.65), (-2.15, 1.35, y + 0.75, 0.85)]
    ):
        pulls.append(
            output(
                dest,
                side + "-pull" + str(i + 1),
                block(h + left, h + right, sy - 0.65, sy + 0.65, 15.3 - ht, 15.30),
            )
        )
    gaps = closure(dest, side, carrier, sensor, plug, flex, frame)
    for i, r in enumerate(pulls):
        for name, item in [("insert", insert), ("frame", frame)]:
            gaps[f"R{i+1}_{name}"] = check_free(r, item, "pull " + name, 0.20)
    gaps["stiff"] = check_free(stiff, carrier, "support", 0.10)
    for label, a, b, m in [
        ("frame", flex, frame, 0.2),
        ("insert", flex, insert, 0.2),
        ("cup", flex, carrier, 0.2),
        ("ic", flex, silicon, 0.2),
        ("socket", flex, plug, 0),
        ("pocket", plug, carrier, 0.2),
        ("seat", sensor, carrier, 0),
        ("insert_frame", insert, frame, 0),
        ("carrier_frame", carrier, frame, 0.2),
        ("ic_carrier", silicon, carrier, 0.20),
    ]:
        gaps[label] = check_free(a, b, label, m)
    # Remove in Z. The socket must slide off the stiffened end without moving J3.
    for z in (0.5, 1, 2, 3, 5, 9, 16):
        check_free(plug.translate((0, 0, z)), flex, "release")
        check_free(carrier.translate((0, 0, z)), flex, "lift", 0.20)
    # Check the entire lift by enclosing each stationary part in its XY
    # projection, from the lowest frame face to the top of the part.
    # Split the ribbon at each change in width so the conservative envelope
    # also works on the open side of the guide.
    keep = []
    for obj in [flex, stiff, *pulls]:
        b = obj.BoundingBox()
        keep.append(block(b.xmin, b.xmax, -b.ymax, -b.ymin, 0, b.zmax))
    # The low solder foot stays below the frame. Bound the first rise separately.
    keep[0] = block(x - 2.55, x + 2.55, 27.24, g.Y3 + 0.2, 0, g.Z1 + 0.05)
    keep.append(
        block(
            min(x - 2.55, c - 3.25),
            max(x + 2.55, c + 3.25),
            g.Y3 + 0.2,
            g.Y5 + 0.05,
            0,
            g.TIP,
        )
    )
    for label, part in [("guide_lift", insert), ("frame_lift", frame)]:
        gaps[label] = min(check_free(s, part, label, 0.18) for s in keep)
    ctrl = step(U1 / "u1.step")
    slab = max(ctrl.Solids(), key=lambda s: s.Volume()).BoundingBox()
    model = ctrl.translate((x + 2.5 - 8.89, -13.6, 9.2862 + 0.40 - slab.center.z))
    gaps["controller"] = check_free(flex, model, "U1", 0.0)
    for off in [-0.354, 0.354]:
        # Shift the complete ribbon and host together. This only bounds the
        # frame, not displacement at the fixed socket or strain in the flex.
        gaps["U1_offset_" + str(off)] = check_free(
            flex.translate((0, 0, off)), model.translate((0, 0, off)), "J3", 0.04
        )
        gaps["guide_offset_" + str(off)] = check_free(
            flex.translate((0, 0, off)), frame, "frame limit", 0
        )
    assert gaps["controller"] >= 0.04
    return {
        "gaps": gaps,
        "old_insert_collision": round(prev, 4),
        "length": round(g.L, 5),
        "tip": g.TIP,
        "bends": [
            [round(a, 4), round(b, 4)] for a, b in [(g.A, g.B), (g.C, g.D), (g.E, g.F)]
        ],
    }


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    target = OUTPUT / "flex"
    with tempfile.TemporaryDirectory(dir=OUTPUT) as td:
        src = Path(td)
        report = {}
        for side in ("left", "right"):
            report[side] = model(src, side)
            print(side, report[side], flush=True)
        (src / "fit.json").write_text(json.dumps(report, indent=2) + "\n")
        target.mkdir(exist_ok=True)
        for f in src.iterdir():
            f.replace(target / f.name)
