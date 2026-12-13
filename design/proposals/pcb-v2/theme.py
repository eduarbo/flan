"""Exchange the color shell while the accessory, J3 and inner lock stay put.
Geometry only. The release pose bounds travel, not material behaviour.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import json
import tempfile
from pathlib import Path
import cadquery as cq
from mechanical import (
    OUTPUT,
    MECH,
    block,
    mirror,
    check_free,
    output,
    step,
    caps,
    read_stl,
)
from shapely.geometry import MultiPoint, box
from shapely import polygons, area, union_all

# X is measured on the left assembly. Use the mirror for the other hand.
SPLIT = 103.5
HINGE = 94.7
ANGLE = 6.0


def joint(front):
    sign = -1 if front else 1
    edge = 2.45 if front else 90.65

    def body(x, end, start, finish, z, top):
        y0, y1 = sorted((edge + sign * start, edge + sign * finish))
        return block(x, end, y0, y1, z, top)

    root = body(92.1, HINGE + 0.1, -1.6 if front else -6.0, 1.1, 0.4, 5.6)
    beam = body(HINGE, 110.5, 0, 1.1, 0.4, 5.6)
    grip = body(109.0, 110.5, 0.7, 2.5, 0.4, 5.6)
    boss = body(105.6, 108.6, -3.35 if front else -3.12, -0.4, 2.15, 5.60)
    # Chamfer the insertion side. The square shoulder is below the ledge.
    wire = cq.Wire.makePolygon(
        [
            (105.9, -edge - sign * y, z)
            for y, z in [
                (0.2, 0.4),
                (-0.18, 0.4),
                (-1.1, 1.32),
                (-1.1, 1.8),
                (0.2, 1.8),
            ]
        ],
        close=True,
    )
    catch = cq.Solid.extrudeLinear(wire, [], (2.4, 0, 0))
    leaf = beam.fuse(grip, catch).clean()
    axis = (HINGE, -edge - sign * 0.55, 0)
    opened = leaf.rotate(axis, (*axis[:2], 1), -sign * ANGLE)
    check_free(leaf, boss, "engaged", 0.3)
    check_free(leaf.translate((0, 0, 0.25)), boss, "lash", 0.08)
    jam = leaf.translate((0, 0, 0.65)).intersect(boss).Volume()
    assert jam > 0.4, jam
    # A post through the entire withdrawal is stricter than sampling heights.
    column = body(105.6, 108.6, -3.35 if front else -3.12, -0.4, -40, 8)
    gap = check_free(opened, column, "unhooked", 0.30)
    return root, leaf, boss, opened, {"overlap_mm3": round(jam, 4), "opened": gap}


def projection(path):
    """Project every STL face, including the undercuts, over the entire lift."""
    faces = polygons(read_stl(path)[:, :, :2])
    return union_all(faces[area(faces) > 0])


def make(dest, hand):
    right = hand == "right"

    def orient(shape):
        return mirror(shape, right)

    def part(directory, name):
        return orient(step(OUTPUT / directory / f"{hand}-{name}.step"))

    original = part("retained", "trim")
    main = original.intersect(block(-5, SPLIT - 0.35, -20, 125, -4, 8))
    end = original.intersect(block(SPLIT, 155, -20, 125, -4, 8))
    info = {}
    leaves, open_leaves, ledges = [], [], []
    for name, front in [("front", True), ("rear", False)]:
        root, leaf, ledge, opened, data = joint(front)
        main = main.fuse(root).clean()
        leaves.append(leaf)
        open_leaves.append(opened)
        ledges.append(ledge)
        end = end.fuse(ledge).clean()
        info[name] = data
    shell = main.fuse(*leaves).clean()
    release = main.fuse(*open_leaves).clean()
    for name, body in [("color", shell), ("keeper", end)]:
        output(dest, hand + "-" + name, orient(body))
    assert release.isValid() and len(release.Solids()) == 1
    orient(release).exportStl(str(dest / (hand + "-opened.stl")), 0.03, 0.15)
    info["seam"] = check_free(shell, end, "seam", 0.30)
    info["open_seam"] = check_free(release, end, "release seam", 0.25)
    # The opposite lock must actually retain the moving component.
    key = part("retained", "pin")
    outer = part("retained", "outer-pin")
    for fixed, rod in [(end, key), (shell, outer)]:
        check_free(fixed, rod, "installed pin")
        assert fixed.translate((0, 0, 1)).intersect(rod).Volume() > 1
    # Compare against the one-piece shell, before removing anything electrical.
    pad = part("flex", "cup")
    old = original.translate((0, 0, 3)).intersect(pad).Volume()
    assert old > 0.5, old
    info["old_cup_collision_mm3"] = round(old, 4)
    # Bound whole module and FPC projections by their minimum X. Any height is safe.
    keep = [
        key,
        pad,
        part("cad", "touch-carrier"),
        part("display", "extension-lcd"),
        part("retained", "blind"),
        part("port", "insert"),
    ]
    keep += [
        part("flex", n)
        for n in [
            "sensor",
            "socket",
            "bezel",
            "guide",
            "anchor",
            "ribbon",
            "pull1",
            "pull2",
            "support",
            "U1",
        ]
    ]
    info["fixed_x"] = round(
        min(x.BoundingBox().xmin for x in keep)
        - max(x.BoundingBox().xmax for x in (shell, release)),
        4,
    )
    assert info["fixed_x"] > 0.50, info
    # Original sleeve clearance still applies. Only two new regions approach the keys.
    guards = [box(92, -1, 111, 4.2), box(92, 84.6, 111, 94.5)]
    keycaps = []
    for _, arr in caps(hand):
        points = arr[:, :, :2].reshape(-1, 2) * [1, -1]
        if right:
            points[:, 0] = 160 - points[:, 0]
        keycaps.append(MultiPoint(points).convex_hull)
    assert len(keycaps) == 18
    info["keys"] = round(min(b.distance(k) for k in keycaps for b in guards), 4)
    assert info["keys"] > 0.5
    # Use the exported meshes for the whole vertical travel. This catches
    # intermediate obstructions which a few raised STEP poses could miss.
    moved, seated, keeper = [
        projection(dest / f"{hand}-{tag}.stl") for tag in ("opened", "color", "keeper")
    ]
    info["lift_keeper"] = round(moved.distance(keeper), 4)
    assert info["lift_keeper"] > 0.2
    for name, path in [
        ("base", OUTPUT / f"clips/{hand}-chassis.stl"),
        ("frame", OUTPUT / f"clips/{hand}-frame.stl"),
        ("plate", MECH / f"{hand}-case-rim-plate.stl"),
    ]:
        fixed = projection(path)
        info["lift_" + name] = round(moved.distance(fixed), 4)
        assert min(a.distance(fixed) for a in (moved, seated, keeper)) >= 0.15, name

    if not right:
        # Standalone coupons cut directly from the same two mating solids.
        for name, a, b in [("front", -2, 8), ("rear", 83, 96)]:
            region = block(91, 112, a, b, -1, 8)
            for kind, item in [("tab", shell), ("ledge", end)]:
                output(dest, f"test-{name}-{kind}", item.intersect(region).clean())
    return info


def run():
    target = OUTPUT / "theme"
    with tempfile.TemporaryDirectory(dir=OUTPUT) as folder:
        dest = Path(folder)
        report = {}
        for hand in ("left", "right"):
            report[hand] = make(dest, hand)
            print(hand, report[hand], flush=True)
        (dest / "fit.json").write_text(json.dumps(report, indent=2) + "\n")
        target.mkdir(exist_ok=True)
        for p in dest.iterdir():
            p.replace(target / p.name)


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    run()
