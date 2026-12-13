"""Flan36 V2: reversible external trim, pins and outboard carrier. CAD only.
Coordinate frame of revI STEP. Inputs are immutable. Units in mm.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import json
import math
import tempfile
from pathlib import Path

import cadquery as cq
import numpy as np
from shapely.geometry import MultiPoint, Polygon

ROOT = Path(__file__).resolve().parents[3]
MECH = ROOT / "mechanical/revI"
U1 = ROOT / "build/flan-u1-a0"
OUTPUT = ROOT / "build/flan-v2"
# Local X is positive outwards, Y towards thumbs, Z up. Mirror the mechanics only.
RAILS = [(135.0, 1), (18.25, -1)]
EARS = [(26.5, 31), (40, 44.5)]
DOCK = [(21.5, 25.5), (45.5, 49.5)]
GAP = 0.35
TOL = 0.25
SIDE = 2.4
AXIS = 3.5
HEIGHT = 6.0
# A common carrier and a replaceable top. The two devices are reference envelopes.
PAD = (126.5, 29, 23, 5.05)
BALL = (25, 22, 11)
SCREEN = (36.2, 14, 1.9)


def step(path):
    return cq.importers.importStep(str(path)).val()


def block(x0, x1, y0, y1, z0, z1):
    return cq.Solid.makeBox(x1 - x0, y1 - y0, z1 - z0, (x0, -y1, z0))


def rail(i, a, b, y0, y1, z0=0, z1=HEIGHT):
    x, sign = RAILS[i]
    lo, hi = sorted([x + sign * a, x + sign * b])
    return block(lo, hi, y0, y1, z0, z1)


def slot(i, gap, front, back):
    h = SIDE / 2 + gap
    return rail(i, AXIS - h, AXIS + h, front, back, HEIGHT / 2 - h, HEIGHT / 2 + h)


def pin(i):
    return slot(i, 0, 19, 51.7).fuse(rail(i, 2.1, 7.7, 15.8, 20, 0.3, 5.7)).clean()


def tabs(i):
    return [rail(i, -0.45, 6.15, a, b).cut(slot(i, TOL, 18, 53)) for a, b in EARS]


def polywire(ring):
    return cq.Wire.makePolygon(
        [(x, -y, 0) for x, y in list(ring.coords)[:-1]], close=True
    )


def collar(outline):
    # The 0.025 mm simplification comes out of the radial clearance, never the PCB.
    skin = (
        outline.buffer(2.0, join_style=1)
        .difference(outline.buffer(0.45))
        .simplify(0.025)
    )
    body = cq.Solid.extrudeLinear(
        polywire(skin.exterior), [polywire(skin.interiors[0])], (0, 0, HEIGHT)
    )
    for i in range(2):
        body = body.fuse(rail(i, 0.45, 8.4, 20, 51.9))
        pockets = [
            rail(i, -0.1, 6.15 + GAP, a - GAP, b + GAP, -1, 7) for a, b in EARS + DOCK
        ]
        body = body.cut(*pockets, slot(i, TOL, 18, 53))
    # Leave the bridge below both the USB overmould and the full switch travel.
    return body.cut(
        block(113.5, 132.5, 6, 13.5, 1.4, 7), block(134.8, 139, 52.4, 66.8, 1.4, 7)
    ).clean()


def shoe():
    # Rests on the desk, outside the shell. A pair of hooks drops over its spine.
    foot = block(143.8, 148, 21, 50, -2.75, 13.5)
    for a, b in DOCK:
        vertical = rail(0, 0.9, 6.15, a, b, 0, 8.8).cut(slot(0, TOL, 18, 53))
        bridge = rail(0, 0.9, 11, a, b, 6.4, 8.8)
        foot = foot.fuse(vertical, bridge)
    return foot.clean()


def plug(i):
    # Short filler when a carrier is absent. Same installation direction as the carrier.
    cap = rail(i, 2.35, 6.1, 21.5, 49.5, 6.4, 8.1)
    for a, b in DOCK:
        cap = cap.fuse(rail(i, 0.9, 6.15, a, b, 0, 8.1).cut(slot(i, TOL, 18, 53)))
    return cap.clean()


def disk(x, y, diameter, z, h):
    return cq.Solid.makeCylinder(diameter / 2, h, (x, -y, z))


def carriers():
    # Pocket floors are datum surfaces, not an assumption of sensor retention.
    x, y, diameter, thick = PAD
    touch = disk(x, y, diameter, 17.4, thick)
    cup = disk(x, y, 26.4, 15.6, 6.25)
    arm = block(135, 148, 23, 35, 15.6, 19)
    post = block(143.8, 148, 21, 39, 12.6, 19)
    pad = (
        shoe()
        .fuse(post, arm, cup)
        .cut(disk(x, y, diameter + 0.6, 17.4, 9), block(131, 149, 25, 33, 16.6, 24))
        .clean()
    )
    # Extension with the LCD across the top and the pointer toward the thumb.
    tray = block(144, 184, 9, 51.8, 11, 14.8)
    ribs = [block(x0, x0 + 2.4, 18, 50, -2.75, 12) for x0 in (150, 174)]
    w, h, t = BALL
    ball = block(148, 148 + w, 28, 28 + h, 13, 13 + t)
    w2, h2, t2 = SCREEN
    lcd = block(146, 146 + w2, 11, 11 + h2, 13.2, 13.2 + t2)
    ext = (
        shoe()
        .fuse(tray, *ribs)
        .cut(
            block(147.7, 148 + w + 0.3, 27.7, 28 + h + 0.3, 13, 26),
            block(145.7, 146 + w2 + 0.3, 10.7, 11 + h2 + 0.3, 13.2, 20),
            block(143, 156, 31, 39, 12.4, 20),
            block(148, 156, 16, 34, 12.4, 20),
        )
        .clean()
    )
    return {
        "touch-carrier": pad,
        "touch": touch,
        "extension": ext,
        "trackball": ball,
        "relocated": lcd,
    }


def mirror(shape, right):
    return shape.mirror("YZ", (80, 0, 0)) if right else shape


def check_free(a, b, label, floor=0.0):
    dist = a.distance(b)
    if dist < floor - 1e-4 or dist < 0.0001:
        volume = a.intersect(b).Volume()
        assert volume < 0.0001 and dist >= floor - 0.0001, (label, dist, volume, floor)
    return round(dist, 4)


def read_stl(path):
    triangles = np.fromfile(path, offset=84, dtype="(3,)f4,(3,3)f4,u2")["f1"]
    assert len(triangles) > 0 and np.isfinite(triangles).all()
    return triangles.astype("f8")


def caps(side):
    catalog = json.loads((ROOT / "keycaps/catalog.json").read_text())
    keys = json.loads((ROOT / "design/layout.json").read_text())["halves"][side]
    for key in keys:
        choice = catalog["default_configuration"]["keycaps"][side][key["ref"]]
        variant = next(v for v in catalog["variants"] if v["id"] == choice["variant"])
        points = read_stl(ROOT / variant["path"])
        a = math.radians(key["angle"] + choice["rotation_deg"])
        c, s = math.cos(a), math.sin(a)
        points = points @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]])
        yield key, points + [key["x"], -key["y"], variant["seating_z_mm"]]


def output(folder, name, solid):
    assert solid.isValid() and len(solid.Solids()) == 1, (
        name,
        solid.isValid(),
        len(solid.Solids()),
    )
    path = folder / (name + ".step")
    solid.exportStep(str(path))
    reopened = step(path)
    assert (
        len(reopened.Solids()) == 1
        and reopened.isValid()
        and abs(reopened.Volume() - solid.Volume()) < 0.02
    ), name
    reopened.exportStl(str(folder / (name + ".stl")), 0.03, 0.15)
    return reopened


def half(folder, side, common):
    right = side == "right"
    letter = side[0].upper()
    base, frame = (step(U1 / f"usb-{letter}-{name}.step") for name in ("base", "frame"))
    cover = step(U1 / f"pack-{letter}-tray.step")
    plate = step(MECH / f"{side}-case-rim-plate.step")
    panel = step(MECH / f"{side}-display-sled.step")
    outline = Polygon(
        json.loads((ROOT / "design/revI-profiles.json").read_text())[side]["outer"]
    )
    # A sleeve pulled vertically must clear the complete projection of every keycap.
    skin = outline.buffer(2).difference(outline.buffer(0.45)).simplify(0.025)
    key_shapes = [
        MultiPoint(arr[:, :, :2].reshape(-1, 2) * [1, -1]).convex_hull
        for _, arr in caps(side)
    ]
    assert len(key_shapes) == 18
    key_gap = min(skin.distance(g) for g in key_shapes)
    assert key_gap > 0.1, (side, "cap trim", key_gap)
    assembled = {label: mirror(part, right) for label, part in common.items()}
    report = {"cap_trim_xy_mm": round(key_gap, 4)}
    print(side, "imported", flush=True)
    ears = [mirror(obj, right) for i in range(2) for obj in tabs(i)]
    assembled["chassis"] = base.fuse(*ears).clean()
    # Export only new parts. Original frame, cell cover and key plate are reference solids.
    for name, shape in assembled.items():
        assembled[name] = output(folder, side + "-" + name, shape)
    print(side, "read back", flush=True)
    shell = assembled["trim"]
    for label, solid in [
        ("chassis", assembled["chassis"]),
        ("cover", cover),
        ("plate", plate),
        ("frame", frame),
    ]:
        report["trim_" + label] = check_free(shell, solid, "trim " + label, 0.15)
    fixed = [assembled["chassis"], shell]
    for name in ["touch-carrier", "extension", "blind", "outer-blind"]:
        part = assembled[name]
        report[name] = min(
            check_free(part, obj, name, 0.14) for obj in fixed + [frame, plate]
        )
    for name, obj in [
        ("touch-carrier", "touch"),
        ("extension", "trackball"),
        ("extension", "relocated"),
    ]:
        check_free(assembled[name], assembled[obj], obj)
    for name in ["touch-carrier", "touch", "extension", "trackball", "relocated"]:
        check_free(assembled[name], panel, name + " sled", 0.1)
    for i, name in enumerate(("pin", "outer-pin")):
        rod = assembled[name]
        parts = [
            assembled["chassis"],
            shell,
            frame,
            assembled["outer-blind" if i else "blind"],
        ]
        if i == 0:
            parts.extend([assembled["touch-carrier"], assembled["extension"]])
        # Whole swept volume along +Y. Head seats at the front shoulder.
        swept = mirror(
            slot(i, 0, -16, 51.7).fuse(rail(i, 2.1, 7.7, -19, 20, 0.3, 5.7)), right
        )
        for obj in parts:
            check_free(swept, obj, "pin sweep")
        report[name + "_guide"] = check_free(rod, assembled["chassis"], name, TOL)
        # It must catch the moving shell and module before one mm of vertical travel.
        engaged = rod.translate((0, 0, 0.9))
        for obj in [assembled["chassis"], shell] + (
            [] if i else [assembled["touch-carrier"], assembled["extension"]]
        ):
            assert engaged.intersect(obj).Volume() > 4, (name, "no engagement")
    # Check access to both external controls and the antenna projection.
    guards = {
        "switch": block(134.6, 190, 53, 66, 4.2, 8.5),
        "usb": block(116, 129.6, -8, 12.68, 4, 14),
        "antenna": block(113.91, 131.69, 42.5, 46.7, 6, 30),
    }
    for label, guard in guards.items():
        report[label] = min(
            check_free(mirror(guard, right), obj, name + " " + label, 0.1)
            for name, obj in assembled.items()
            if name != "chassis"
        )
    # Vertical withdrawal first removes the tongues from the open-top slots.
    for dz in (0.5, 3.0, 6.5, 12.0, 20.0):
        for name in ("extension", "touch-carrier", "blind", "outer-blind"):
            raised = assembled[name].translate((0, 0, dz))
            for obstacle in fixed + [frame]:
                check_free(raised, obstacle, name + " lift", 0.1)
        for obstacle in [assembled["chassis"], plate, frame]:
            check_free(shell.translate((0, 0, dz)), obstacle, "trim lift", 0.1)
    print(side, report, flush=True)
    return report


def main():
    if not __debug__:
        raise SystemExit("Assertions required")
    OUTPUT.mkdir(parents=True, exist_ok=True)
    dest = OUTPUT / "cad"
    if dest.exists():
        raise SystemExit("Retaining existing study. Select a new empty destination.")
    outline = Polygon(
        json.loads((ROOT / "design/revI-profiles.json").read_text())["left"]["outer"]
    )
    parts = {
        "trim": collar(outline),
        "pin": pin(0),
        "outer-pin": pin(1),
        "blind": plug(0),
        "outer-blind": plug(1),
        **carriers(),
    }
    with tempfile.TemporaryDirectory(dir=OUTPUT) as stage:
        folder = Path(stage)
        report = {s: half(folder, s, parts) for s in ("left", "right")}
        (folder / "checks.json").write_text(json.dumps(report, indent=2) + "\n")
        folder.rename(dest)


if __name__ == "__main__":
    main()
