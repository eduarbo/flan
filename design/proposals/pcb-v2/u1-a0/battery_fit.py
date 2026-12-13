"""Check the largest PKCELL pack in the existing assembly. No native files changed.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from pathlib import Path

import FreeCAD as App
import Part
import math
import rim_frame
from level_stack import rounded_path

V = App.Vector
OUT = Path(__file__).resolve().parents[4] / "build/flan-u1-a0"


def save(side, name, solid, count=1):
    path = OUT / f"pack-{side}-{name}.step"
    assert solid.isValid() and len(solid.Solids) == count
    solid.exportStep(str(path))
    saved = Part.read(str(path))
    assert saved.isValid() and len(saved.Solids) == count
    assert abs(saved.Volume - solid.Volume) < .001
    return saved


def harness(i, length, pos):
    # Internal guide, reflected once for the right-hand base.
    def path(turn):
        sx = [121.8, 123.8][i]
        z = -.90
        common = [(sx, 46.075, 2.7),(sx, 47.95, 2.7),(sx, 47.95, z)]
        if i == 0:
            pts = common + [(sx, 56.8, z),(turn, 56.8, z),(turn, 48.54, z),
                     (118.41, 48.54, z),(118.41, 48.54, 6.92),
                     (114.94, 48.54, 6.92),(114.94, 59.2, 7.18),(117.2, 59.2, 7.18)]
        else:
            pts = common + [(129.6, 47.95, z),(129.6, turn, z),(119.09, turn, z),
                     (119.09, 47.29, z),(119.09, 47.29, 8.57),
                     (114.94, 47.29, 8.57),(114.94, 57.2, 8.86),(117.2, 57.2, 8.86)]
        vecs = [pos(*p) for p in pts]
        spine = Part.Wire(rounded_path(vecs, 1.5))
        return spine, vecs
    ref = [88, 18][i]
    turn = ref+(path(ref)[0].Length-length)/2
    spine, points = path(turn)
    circle = Part.Wire([Part.makeCircle(.65, points[0], points[1]-points[0])])
    wire = spine.makePipeShell([circle], True, False)
    assert abs(spine.Length-length) < .0001 and wire.isValid()
    return wire


def sensor_lead(i, x, top):
    start = V(x + (-.90 if i == 0 else .90), -19.0, 6.0)
    # The module is not mirrored. The outer contact takes the longer bend.
    dx = x + (5.17 if i == 0 else 3.57)
    y = -14.91 if i == 0 else -15.81
    pts = [start, V(start.x, y, 6), V(dx, y, 6), V(dx, -24.7, 6), V(dx, -24.7, top)]
    spine = Part.Wire(rounded_path(pts, .67))
    circle = Part.Wire([Part.makeCircle(.15, start, pts[1]-start)])
    return spine.makePipeShell([circle], True, False)


def seated_display(shape, side):
    # Talavera replaces the sled. Use the measured body and spacer of rim_bay,
    # retaining the five individual posts and the rear component envelope.
    hand = 'right' if side.endswith('R') else 'left'
    measured = rim_frame.to_half(rim_frame.bay.module(), hand)
    z = rim_frame.BOARD_Z + rim_frame.LIFT
    body = measured.common(Part.makeBox(180, 80, 5, V(0, -80, z - 2)))
    detail = [s for s in shape('NiceView').Solids
              if s.BoundBox.ZMin < 8 or abs(s.BoundBox.ZMin - 11.4) < .001]
    assert len(detail) == 6
    for part in detail:
        part.translate(V(0, 0, rim_frame.LIFT))
    seated = Part.makeCompound([body] + detail)
    assert abs(shape('SlimDisplaySocket').BoundBox.ZMax - seated.BoundBox.ZMin - 3.10) < .001
    return seated


def check_bay(frame, side, display):
    hand = 'right' if side.endswith('R') else 'left'
    bay = rim_frame.bay
    _, _, ribs, springs = bay.press_bay()
    soft = Part.makeCompound([rim_frame.to_half(p, hand) for p in ribs + springs])
    rigid = frame.cut(soft)
    press = display.common(frame).Volume
    assert press > .01 and display.common(rigid).Volume < .001, (side, press)
    assert display.common(rim_frame.to_half(Part.makeCompound(springs), hand)).Volume < .001
    # Verify the measured insertion path on the actual relieved frame.
    for tilt in (10, 8, 6, 4, 3, 2, 1, .5, .25, 0):
        m = bay.module()
        m.rotate(V(0, 0, bay.SEAT + bay.T), V(1, 0, 0), -tilt)
        m.translate(V(0, bay.T * math.sin(math.radians(tilt)) + bay.Y0, 0))
        assert rigid.common(rim_frame.to_half(m, hand)).Volume < .001, (side, tilt)
    print(f"A0 {side} · inserción en marco · presión prevista en nervios {press:.4f} mm³", flush=True)


def carriers(side, shape, frame, base, display, pos, right):
    """Keep the original host. Machine only printable copies."""
    def cutout(x1, x2, y1, y2, bottom, top):
        return Part.makeBox(x2-x1, y2-y1, top-bottom, pos(x2 if right else x1, y2, bottom))

    outlet = cutout(114.05, 116.35, 46.85, 60.2, 5.6, 9.9)
    frame = frame.cut(outlet)
    # Separate the supports at the exit.
    notch = cutout(117.35, 120.45, 45.9, 49.55, 1, 8)
    riser = shape("Riser").cut(cutout(117.35, 125.2, 45.95, 49.6, 5, 7))
    # Relieve the 2.54 mm bodies of both fixed strips. Retain the end stops.
    for left in (115.18, 130.42):
        riser = riser.cut(cutout(left-1.42, left+1.42, 15.88, 46.66, 5.2, 10))
    riser = riser.cut(cutout(116.3, 129.3, 46.65, 47.0, 5.2, 7)).removeSplitter()
    riser = save(side, 'riser', riser, 2)
    for strip in (shape('MCUHeaders'), shape('MCUSockets')):
        assert riser.distToShape(strip)[0] >= .14
    # Lower raceway. Reserve 0.15 mm for removable fixing outside the channels.
    underside = max((f for f in base.Faces if f.BoundBox.ZMax < .001), key=lambda f: f.Area)
    floor = underside.extrude(V(0, 0, -2.60))
    floor.translate(V(0, 0, -.15))
    channels = [cutout(86.3, 123, 55.6, 58, -1.85, .1), cutout(86.3, 91.6, 47.3, 58, -1.85, .1),
                cutout(86.3, 120.4, 47.3, 49.7, -1.85, .1), cutout(117.2, 125.2, 45.5, 58, -1.85, .1),
                cutout(118, 120.3, 14.2, 49.7, -1.85, .1), cutout(118, 130.8, 14.2, 19.6, -1.85, .1),
                cutout(128.4, 130.8, 14.2, 49.2, -1.85, .1), cutout(122.6, 130.8, 46.7, 49.2, -1.85, .1)]
    tray = save(side, 'tray', floor.cut(channels[0].multiFuse(channels[1:])).removeSplitter())
    base = base.cut(cutout(117.2, 126, 45.4, 49.7, -.5, 3.7))
    return frame, base, tray, riser, notch


def battery_study(side, shape, model, tolerance, frame, base, display):
    """PKCELL QA.S.0228, edition A, p.5. Maximum dimensions before ageing."""
    ref = shape("Cell_adafruit_1570").BoundBox
    x, y, z = ref.Center.x, ref.Center.y - .275, ref.ZMin

    def box(w, l, h, dx, dy, dz):
        return Part.makeBox(w, l, h, V(x + dx, y + dy, z + dz))

    cell = box(12.3, 32, 4.3, -6.15, -16, 0)
    original = cell.copy()
    original.translate(V(0, .275, 0))
    clash = original.common(shape("KeeperCableExit")).Volume
    assert clash > 12
    pcb = shape("SlimPCBLeadNotch")
    cradle = shape("LevelCradleCableExit")
    # Recess the two seats to fit the longer pack. Retain the captured feet under the PCB.
    walls = []
    for dy in (-16.725, 16.125):
        cradle = cradle.cut(box(14.4, .9, 1, -7.2, dy - .15, 1.5))
        walls += [box(12.3, .6, 3.4, -6.15, dy, 1.6),
                  box(13.8, .6, .65, -6.9, dy, 1.6)]
    roof = box(12.3, 33.45, .6, -6.15, -16.725, 4.65)
    opening = box(11.1, 32.1, 1, -5.55, -16.05, 4.5)
    right = side.endswith("R")
    assert abs(x - (37.2 if right else 122.8)) < .001 and abs(y + 30.075) < .001
    def pos(px, py, pz):
        return V(160 - px if right else px, -py, pz)

    frame, base, tray, riser, notch = carriers(side, shape, frame, base, display, pos, right)
    exit_slot = box(4.4, 3.5, 3.7, -2.2, -18.2, -.3)
    keeper = roof.cut(opening).multiFuse(walls).cut(exit_slot).cut(notch).removeSplitter()
    cradle = cradle.cut(box(7.8, 3.5, 4, -2.3 if right else -5.5, -18.2, -.3)).removeSplitter()
    # 103JT-025 at the maximum package dimensions, plus 0.1 mm for fixing.
    film = box(4.1, 26, .60, -2.05, -14.925, 4.3)
    film = save(side, 'ntc', film)
    cell = save(side, 'max', cell)
    cradle = save(side, 'cradle', cradle)
    keeper = save(side, 'keeper', keeper)
    low = model.copy()
    low.translate(V(0, 0, -tolerance))
    # Drop the support ledges only by the actual stack change. Standard ledges
    # are a hard stop for short headers.
    assert riser.common(model).Volume < .001
    assert riser.common(low).Volume > 0
    bounds = riser.BoundBox
    short = riser.cut(Part.makeBox(bounds.XLength + 2, bounds.YLength + 2, 1,
                                  V(bounds.XMin - 1, bounds.YMin - 1, bounds.ZMax - tolerance)))
    short = save(side, 'riser-low', short, 2)
    assert short.common(low).Volume < .001
    old_wire = shape("ActiveBatteryLead1").common(model).Volume
    assert old_wire > 0
    obstacles = [pcb, shape("MCUSockets"), low]
    for part in (cradle, keeper, cell, film):
        for other in obstacles:
            assert part.distToShape(other)[0] > .09, (side, part.BoundBox, other.BoundBox)
    assert keeper.distToShape(riser)[0] > .12
    assert keeper.distToShape(cell)[0] > .12
    assert keeper.distToShape(cradle)[0] > .09
    assert cradle.distToShape(cell)[0] > .09
    assert film.distToShape(keeper)[0] > .09
    print(f"A0 {side} · PKCELL · invasión original {clash:.3f} mm³ · cable {old_wire:.3f} mm³"
          f" · U1 baja a celda {low.distToShape(cell)[0]:.4f} mm y NTC {low.distToShape(film)[0]:.4f} mm",
          flush=True)

    # J5, fixed relative to the controller on both hosts. Model the two
    # insulated extensions up to the copper plane (not exported by KiCad).
    header = shape('MCUHeaders')
    socket = shape('SlimDisplaySocket')
    ntc = []
    top = shape('NanoV2Visual0').BoundBox.ZMin
    for dz in (-tolerance, 0, tolerance):
        ctrl = model.copy()
        ctrl.translate(V(0, 0, dz))
        pair = []
        for i in range(2):
            sense = sensor_lead(i, x, top+dz)
            if dz == 0:
                sense = save(side, f'sense{i}', sense)
                ntc.append(sense)
            assert sense.distToShape(film)[0] < .001 and sense.common(film).Volume < .001
            assert abs(sense.distToShape(ctrl)[0] - .045) < .001
            for other in [cell, keeper, pcb, header, riser, frame] + pair:
                assert sense.distToShape(other)[0] > .09, (side, i, other.BoundBox)
            pair.append(sense)
    plug = shape("SlimJST")
    obstacles += [cradle, keeper, film, riser, header, display,
                  socket, frame, base, shape('ResetModel'), shape('SliderModel')] + ntc
    nearby = [s for s in shape('HotswapSockets').Solids
              if s.BoundBox.YMin < -40 and (s.BoundBox.XMin < 50 if right else s.BoundBox.XMax > 110)]
    if nearby:
        obstacles.append(Part.makeCompound(nearby))
    # Only the two turnarounds below the floor move with the lead length.
    for length in (105, 100):
        leads = []
        for i in range(2):
            lead = save(side, f'lead{i}-{length}', harness(i, length, pos))
            for end in (cell, plug):
                assert lead.distToShape(end)[0] < .001 and lead.common(end).Volume < .001
            checks = [tray] + leads + (obstacles if length == 105 else [])
            gaps = [lead.distToShape(other)[0] for other in checks]
            print(f"A0 {side} · cable {i} · {length} mm · mínimo {min(gaps):.4f} mm", flush=True)
            assert min(gaps) > .09, (side, i, checks[gaps.index(min(gaps))].BoundBox, gaps)
            leads.append(lead)
    return frame, base
