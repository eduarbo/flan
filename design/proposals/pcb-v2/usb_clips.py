"""Pair a swept USB grip with two load-bearing features of the V2 rim.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import json
import tempfile
from pathlib import Path

import cadquery as cq

from mechanical import MECH, OUTPUT, U1, block, check_free, output, step


def shoulder(x, h, depth):
    block1 = block(x - h, x + h, 5, 12.68 + depth, 9.2262 - 3.504, 9.2262 + 3.504)
    return block1.fillet(1.25, [e for e in block1.Edges() if e.BoundingBox().ylen > 1])


def clip(x):
    # x is the left edge of the 1.6 mm leaf. Root in the top lip, tip below the seam.
    leaf = block(x, x + 1.60, 12.50, 13.20, 6.35, 13.35)
    p = [(12.53, 6.43), (12.05, 6.91), (12.05, 7.01), (12.53, 7.49)]
    loop = cq.Wire.makePolygon([(x, -y, z) for y, z in p], close=True)
    catch = cq.Solid.extrudeLinear(loop, [], (1.6, 0, 0))
    return leaf.fuse(catch).clean()


def profile():
    plate = step(OUTPUT / "usb-trial/profile.step")
    assert len(plate.Solids()) == 1 and plate.isValid()
    box = plate.BoundingBox()
    assert abs(box.xlen - 17.78) < 0.001 and abs(box.ylen - 33.1) < 0.001
    result = {}
    for body, shift in [(6.8, 0.115), (6.2, 0.455)]:
        # 9.14 mm upper body with 0.2 mm additional width for the smaller centered cut.
        gaps = []
        for dx in (-0.075, 0.075):
            center = 8.89 + dx
            plug = block(
                center - 4.67, center + 4.67, shift - 0.92, shift - 0.92 + body, -0.1, 1
            )
            gaps.append(check_free(plate, plug, "profile", 0.005))
        for sign in (-1, 1):
            c = 8.89 + sign * 5.62
            for anchor, length in [(2.1, 1.4), (6.1, 1.0)]:
                # A 0.20 mm rectangular tab, extended in Y. Nominal STEP alone.
                cy = anchor + shift - 0.92
                tab = block(
                    c - 0.10, c + 0.10, cy - length / 2, cy + length / 2, -0.1, 1
                )
                check_free(tab, plate, "tab", 0.01)
        result[str(body)] = min(gaps)
    return result


def study(dest, side):
    x = 122.8 if side == "left" else 37.2
    frame = step(U1 / f"usb-{side[0].upper()}-frame.step")
    chassis = step(OUTPUT / f"cad/{side}-chassis.step")
    # The old cable opening clipped both teeth. Compare before and after in the
    # volume which has to reach beyond the inside wall, not by counting solids.
    original = step(MECH / f"{side}-frame-talavera-rim.step")
    grip = shoulder(x, 6.175, 0.455)
    old_interference = frame.intersect(grip).Volume()
    assert old_interference > 0.01
    # Leave the rear latch and display bay intact.
    frame2 = frame.cut(
        block(x - 9.10, x + 9.10, 12.40, 13.28, 6.25, 12.55),
        block(x - 6.525, x + 6.525, 10.8, 13.50, 5.35, 13.08),
    ).clean()
    leaves = []
    teeth = []
    for sign in (-1, 1):
        start = x + (6.95 if sign > 0 else -8.55)
        pocket = block(start - 0.15, start + 1.75, 11.85, 12.35, 6.27, 7.34)
        probe = block(
            x + sign * 6.70 - 2.05, x + sign * 6.70 + 2.05, 11.7, 12.30, 6.4, 7.5
        )
        was = original.intersect(probe).Volume()
        lost = frame.intersect(probe).Volume()
        assert was > 0.05 and lost < 0.001, (was, lost)
        leaf = clip(start)
        assert leaf.intersect(frame2).Volume() > 0.17
        # A closed joint can lift by 0.10 mm. It must then hit the lip.
        chassis = chassis.cut(pocket).clean()
        leaves.append(leaf)
        teeth.append((probe, was, lost))
    revised = output(dest, side + "-frame", frame2.fuse(*leaves).clean())
    base = output(dest, side + "-chassis", chassis)
    values = []
    for leaf, (probe, was, lost) in zip(leaves, teeth):
        catch = revised.intersect(probe)
        assert abs(catch.Volume() - 0.14) < 0.0001, catch.Volume()
        assert catch.translate((0, 0, 0.05)).intersect(base).Volume() < 0.0001
        stop = catch.translate((0, 0, 0.30)).intersect(base).Volume()
        assert stop > 0.025, stop
        # Translate only the free end as a clearance gauge. No force claim.
        end = leaf.intersect(block(x - 10, x + 10, 11, 14, 6, 8))
        flex = end.translate((0, -0.30, 0))
        assert flex.distance(base) > 0.04
        assert -flex.BoundingBox().ymin < 13.51
        values.append([round(n, 5) for n in [was, lost, catch.Volume(), stop]])
    # The retaining groove lies in the housing. Keep the working end of each
    # leaf clear of the complete projected U1 board while the frame lifts.
    controller = block(x - 8.89, x + 8.89, 13.6, 46.7, 9.03, 10.45)
    for leaf in leaves:
        check_free(leaf.translate((0, -0.30, 0)), controller, "release", 0.09)
    check_free(revised, controller, "U1", 0.05)
    check_free(grip, revised, "grip frame", 0.34)
    check_free(grip, base, "grip base", 0.34)
    for piece in [
        OUTPUT / f"retained/{side}-trim.step",
        OUTPUT / f"cad/{side}-touch-carrier.step",
        OUTPUT / f"display/{side}-extension-lcd.step",
        OUTPUT / f"pinnacle/{side}-pinnacle-carrier.step",
    ]:
        check_free(step(piece), revised, piece.name, 0.10)
    for lift in (0, 1, 3, 8, 15):
        # Exclude only the original back snap and new spring ends during lift.
        front = revised.intersect(block(x - 11, x + 11, 10, 14, 5, 16))
        fixed = front.cut(block(x - 8.8, x + 8.8, 11.6, 13.4, 6.20, 7.55))
        check_free(fixed.translate((0, 0, lift)), base, "lift")
    return {
        "old_grip_interference_mm3": round(old_interference, 5),
        "catch_mm3_original_A0_V2_engaged": values,
        "grip_mm": [round(grip.distance(part), 4) for part in (revised, base)],
    }


def run(folder):
    report = {"profile_mm": profile()}
    print(report, flush=True)
    for side in ("left", "right"):
        report[side] = study(folder, side)
        print(side, report[side], flush=True)
    (folder / "clips.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    dest = OUTPUT / "clips"
    if not __debug__ or dest.exists():
        raise SystemExit("Requires assertions and a new folder")
    with tempfile.TemporaryDirectory(dir=OUTPUT) as temp:
        run(Path(temp))
        Path(temp).rename(dest)
