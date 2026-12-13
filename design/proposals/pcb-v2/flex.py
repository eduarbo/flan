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
        disk(x, g.CY, 20.2, 15, 12), disk(x, g.CY, g.SEAT, 23.50, 4)
    )
    bridge = block(136.9, 148, 25, 33.4, 15.7, 19)
    # Two opposed catch pockets. The reduced bridge leaves the pin accessible.
    cuts = [
        block(x + lo, x + hi, g.CY - 2.2, g.CY + 2.2, 19.25, 20.75)
        for lo, hi in [(-14, -12.45), (12.45, 14)]
    ]
    post = block(143.8, 148, 21, 39, 12.6, 19)
    # Below the IC, a stop on three sides admits only the socket end.
    # It clears the stationary terminal along the whole vertical lift.
    stop = disk(x, g.CY, 21.0, 19.60, 2.20).cut(
        block(x - 4.95, x + 4.95, g.CY + 4.15, g.CY + 11.0, 19, 23),
        disk(x, g.CY, 12.0, 19, 4),
    )
    # Intercept the three gross rotations above the FPC tip. A separate IC
    # recess preserves clearance in the intended orientation.
    fence = disk(x, g.CY, 21.0, 21.70, 0.85).cut(
        block(x - 5.55, x + 5.55, g.CY - 6.45, g.CY + 5.45, 21, 23),
        block(x - 4.95, x + 4.95, g.CY + 4.15, g.CY + 11, 21, 23),
    )
    return (
        shoe()
        .fuse(post, bridge, sleeve, stop, fence)
        .cut(block(121.3, 131.7, g.CY + 4.55, g.CY + 9.45, 15.5, 23.51), *cuts)
        .clean()
    )


def retainer(c):
    # Clip the cap to the cup, with no load applied by the rigid gauge.
    # The leading ramp is on the free end. Spread both arms to release.
    ring = disk(c, g.CY, 26.6, 24.70, 1.05).cut(disk(c, g.CY, g.APERTURE, 24, 3))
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


def anchor(dest, side, flex, model, frame, insert, carrier):
    x, _ = g.locations(side)
    j = x + 2.50
    a, b, front, back = g.LAND
    board = g.BOARD_TOP
    foot = block(j + a, j + b, front, back, board + 0.10, 11.90)
    bridge = block(j + a, j - 0.55, 23.50, 26.95, 11.20, 11.90)
    lip = block(j - 4.45, j - 0.55, 26.38, 27.10, 11.40, 13.72)
    body = output(dest, side + "-anchor", foot.fuse(bridge, lip).clean())
    base = output(
        dest, side + "-base-bond", block(j + a, j + b, front, back, board, board + 0.10)
    )
    face = output(
        dest, side + "-face-bond", block(j - 4.45, j - 0.55, 27.10, 27.25, 11.51, 13.61)
    )
    gaps = {
        "anchor_board": check_free(body, model, "landing", 0.04),
        "anchor_flex": check_free(body, flex, "first bend", 0.09),
    }
    for a, b in [(face, body), (face, flex), (base, body)]:
        assert check_free(a, b, "bond") < 0.001
    check_free(base, model, "board surface")
    # KiCad omits the outer layers in the STEP. Also check the adhesive
    # against the nominal 0.80 mm finished board at the attachment site.
    skin = block(j - 6.2, j + 4.9, 20.0, 26.3, board - 0.045, board)
    assert check_free(base, skin, "finished surface") < 0.001
    gaps["anchor_surface"] = check_free(body, skin, "anchor surface", 0.099)
    gaps["flex_surface"] = check_free(flex, skin, "bond line J3", 0.049)
    for obj in [base, face, body]:
        check_free(obj, carrier, "socket lift", 0.2)
    # The shelf remains below the frame. Project the lip and its bond down
    # so the separation holds through the entire withdrawal.
    corridor = block(j - 4.45, j - 0.55, 26.38, 27.25, 0, 14.08)
    for name, part in [("frame", frame), ("guide", insert)]:
        gaps["anchor_" + name] = min(
            check_free(corridor, part, "lip", 0.16),
            check_free(bridge.translate((0, 0, 0.354)), part, "bridge", 0.15),
            check_free(foot.translate((0, 0, 0.354)), part, "foot", 0.15),
        )
    return gaps


def orientation(c, carrier, plug, lid):
    # Use the actual moving STEP solid. A reversed socket must hit before
    # the sensor can seat, even over the full radial clearance of the disk.
    worst = (g.SEAT - g.MIN_BOARD) / 2
    assert (g.APERTURE - g.ACTIVE) / 2 > worst
    assert (g.MIN_BOARD - g.APERTURE) / 2 >= 0.12
    assert (g.SEAT - g.MAX_BOARD) / 2 >= 0.19
    height = g.TIP + 0.25 - plug.BoundingBox().zmin
    for side in [-1, 1]:
        offset = side * worst
        active = disk(c + offset, g.CY, g.ACTIVE, 24.5, 2)
        check_free(active, lid, "sensitive area", 0.04)
    failures = []
    # 90, 180 and 270 degrees are the three gross orientation errors.
    for degrees in [90, 180, 270]:
        turned = plug.rotate((c, -g.CY, 0), (c, -g.CY, 1), degrees)
        for dx, dy in [(0, 0), (worst, 0), (-worst, 0), (0, worst), (0, -worst)]:
            jam = carrier.intersect(turned.translate((dx, dy, height))).Volume()
            assert jam > 0.5, (degrees, dx, dy, jam)
            failures.append(jam)
    return {
        "blocked_poses": len(failures),
        "tip_clearance": round(plug.BoundingBox().zmin + height - g.TIP, 3),
        "centered_overlap": round((g.MIN_BOARD - g.APERTURE) / 2, 3),
        "min_overlap_mm3": round(min(failures), 4),
        "active_edge": round((g.APERTURE - g.ACTIVE) / 2 - worst, 3),
    }


def alignment(c, plug, flex):
    # The slot is a gauge. Check the 6.57 mm maximum width and the nominal
    # 0.30 mm stack separately from the disk's much larger freedom in its seat.
    def terminal(y, z, width):
        return block(
            c - width / 2,
            c + width / 2,
            y - g.END + g.T / 2,
            y + g.T / 2,
            z - g.STIFF,
            z,
        )

    high = 0.354
    before = terminal(g.SOCKET_Y, 22.10 + high, 6.50)
    old = before.intersect(plug).Volume()
    assert abs(old - 0.2613) < 0.001
    lateral = (g.SEAT - g.MIN_BOARD) / 2
    blocked = [
        plug.translate((dx, dy, 0)).intersect(flex).Volume()
        for dx, dy in [(lateral, 0), (-lateral, 0), (0, lateral), (0, -lateral)]
    ]
    assert min(blocked) > 0.25
    trial = terminal(g.Y5, g.TIP, 6.57)
    margins = [
        check_free(trial.translate((dx, dy, dz)), plug, "maximum tip", 0.029)
        for dx in (-0.03, 0.03)
        for dy in (-0.03, 0.03)
        for dz in (-high, high)
    ]
    return {
        "previous_axial_collision_mm3": round(old, 5),
        "blocked_at_seat_limit": len(blocked),
        "max_width_poses": len(margins),
        "min_gap_at_0.03_xy": min(margins),
        "depth_range": [
            round(g.TIP + z - plug.BoundingBox().zmin, 3) for z in (-high, high)
        ],
    }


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
    sensor = output(dest, side + "-sensor", disk(c, g.CY, g.MAX_BOARD, 23.50, 1.01))
    body = block(c - 4.15, c + 4.15, g.SOCKET_Y - 1.65, g.SOCKET_Y + 1.60, 19.20, 23.5)
    plug = output(
        dest,
        side + "-socket",
        body.cut(
            block(c - 3.35, c + 3.35, g.SOCKET_Y - 0.30, g.SOCKET_Y + 0.12, 19, 22.32)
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
    keyed = orientation(c, carrier, plug, step(dest / (side + "-bezel.step")))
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
    # Place the U1 in keyboard coordinates so the ZIP parts open together.
    assembly = dest / (side + "-U1.step")
    model.exportStep(str(assembly))
    placed = step(assembly)
    assert len(placed.Solids()) == len(model.Solids())
    assert (model.Center() - placed.Center()).Length < 0.001
    assert abs(placed.Volume() - model.Volume()) < 0.02
    # Preview the same board and components used for collision checks.
    board, *parts = sorted(model.Solids(), key=lambda obj: obj.Volume(), reverse=True)
    assert abs(g.BOARD_TOP - board.BoundingBox().zmax - 0.045) < 0.001
    board.exportStl(str(dest / (side + "-u1.stl")), 0.03, 0.15)
    cq.Compound.makeCompound(parts).exportStl(
        str(dest / (side + "-u1-parts.stl")), 0.03, 0.15
    )
    gaps.update(anchor(dest, side, flex, model, frame, insert, carrier))
    gaps["controller"] = check_free(flex, model, "U1", 0.0)
    for off in [-0.354, 0.354]:
        # Translate the full ribbon and U1 against the fixed socket and frame.
        # Rigid poses alone cannot establish strain or electrical contact.
        gaps["socket_offset_" + str(off)] = check_free(
            flex.translate((0, 0, off)), plug, "socket depth", 0.04
        )
        gaps["U1_offset_" + str(off)] = check_free(
            flex.translate((0, 0, off)), model.translate((0, 0, off)), "J3", 0.04
        )
        gaps["guide_offset_" + str(off)] = check_free(
            flex.translate((0, 0, off)), frame, "frame limit", 0
        )
    assert gaps["controller"] >= 0.04
    return {
        "gaps": gaps,
        "orientation": keyed,
        "alignment": alignment(c, plug, flex),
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
