"""Display bay of the Color rim frame (rim_frame.py): rigid walls that hold the display by pressure near its pins,
and a click.

The display goes in tilted, its flex end first under two fixed corner ledges, then its pin end is pressed down. Ribs
near the pin end press the board edge (PRESS a side), and on each long side a short stretch of wall near the pins
gives and closes a catch under the board edge: the click. The rest of the wall is solid. Printed and approved by
Eduardo on the Flan36 prototype (2026-11-25).

Local frame: x across from the display centre, y from its flex-end edge towards the pins, z up from the board underside.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import math

import Part
from FreeCAD import Vector as V

W, L, T = 14.1, 36.1, 1.8
SIDE, END, SEAT, GAP, LIP = 0.05, 0.05, 0.05, 0.05, 0.4
LIP_FLEX, LIP_PINS, SIDE_FILM = 4.5, 3.2, 0.2
FLOOR, WALL, THIN, SPRING_GAP = -1.05, 1.3, 0.8, 0.6      # click walls stop this far under the face, hidden by it
LEDGE = {'from_x': 5.0, 'deep': 0.7, 'gap': 0.2, 'thick': 0.75}
FLEX_ROOM = {'half': 5.0, 'deep': 0.8}
SHELF_GAP, RAMP_H, SPRING_END = 0.03, 0.5, 0.6
MODULUS = 3000.0                                          # PLA, MPa, for the force estimate
HALF, Y0, Y1 = W / 2 + SIDE, -END, L + END
TOP = SEAT + T + GAP + LIP                                # face of the frame over the glass
BLOCK = (HALF + WALL, Y0 - WALL - FLEX_ROOM['deep'], Y1 + WALL)   # half width, first y, last y of the bay


def box(x0, x1, y0, y1, z0, z1):
    return Part.makeBox(x1 - x0, y1 - y0, z1 - z0, V(x0, y0, z0))


def along_y(points, y0, y1):
    solid = Part.Face(Part.makePolygon([V(x, 0, z) for x, z in points + points[:1]])).extrude(V(0, y1 - y0, 0)); solid.translate(V(0, y0, 0)); return solid


def along_x(points, x0, x1):
    solid = Part.Face(Part.makePolygon([V(0, y, z) for y, z in points + points[:1]])).extrude(V(x1 - x0, 0, 0)); solid.translate(V(x0, 0, 0)); return solid


def module():
    """The measured display with its pin header, flat, in the local frame."""
    return box(-W / 2, W / 2, 0, L, SEAT, SEAT + T).fuse(box(-6.35, 6.35, L - 2.8, L - 0.2, SEAT - 2.0, SEAT)).fuse(box(-5.4, 5.4, L - 1.8, L - 1.2, SEAT - 7.0, SEAT - 2.0))


# Press-fit bay with a click near the pins (Eduardo, 2026-11-25).
# Rigid walls and the fixed corner ledges at the flex end: the display goes in tilted with its flex end under the ledges,
# then its pin end is pressed down. The pressure is only near the pins (ribs on the long sides 1.1 mm from the pin end,
# and on the pin end), so the flex-end half goes in freely. On each long side a 12 mm stretch of wall near the pins
# (the old floating walls were 18 mm, twice as soft) carries a 0.2 mm catch that closes under the board edge when the
# display seats: that is the click. The rest of the wall is solid. The ribs reach the lower PRESS_BAND of the module,
# the board, and lead in with a cone at the open back.
PRESS = 0.10                                              # rib interference per side: bezel coupon v9 n.2 held best
RIB_R, PRESS_BAND = 0.3, 0.8
RIBS_SIDE, RIBS_PIN = (35.0,), (-4.0, 4.0)
CLICK = {'at': 28.0, 'span': 12.0, 'catch': 0.2, 'long': 5.0}


def click_force(c=CLICK):
    """Estimated force to open one catch: wall fixed at both ends of its span, load at the catch; root strain too."""
    a = b = c['span'] / 2
    inertia = (SEAT + T + GAP - SPRING_GAP - FLOOR) * THIN ** 3 / 12
    k = 3 * MODULUS * inertia * c['span'] ** 3 / (a ** 3 * b ** 3)
    d = c['catch'] + SIDE
    return {'span_mm': c['span'], 'catch_mm': c['catch'], 'catch_from_pin_end_mm': round(L - c['at'], 1), 'stiffness_N_per_mm': round(k, 1),
            'force_to_click_one_side_N': round(k * d, 1), 'strain_pct': round(100 * 12 * d * THIN / c['span'] ** 2, 2), 'bends_along_layers': True}


def press_bay(press=PRESS, c=CLICK):
    """(volume to clear, structure, the ribs alone, the click walls alone), in the local frame."""
    bx, ya, yb = BLOCK
    roof = SEAT + T + GAP
    face = box(-bx, bx, ya, yb, roof, TOP).cut(box(-W / 2 + SIDE_FILM, W / 2 - SIDE_FILM, LIP_FLEX, L - LIP_PINS, roof - 1, TOP + 1))
    walls = box(-bx, bx, ya, yb, FLOOR, roof).cut(box(-HALF, HALF, Y0, Y1, FLOOR - 1, roof))
    walls = walls.cut(box(-FLEX_ROOM['half'], FLEX_ROOM['half'], Y0 - FLEX_ROOM['deep'], Y0 + 0.1, FLOOR - 1, roof))
    top = SEAT - LEDGE['gap']
    for s in (1, -1):                                                         # the corner ledges under the board at the flex end
        x0, x1 = sorted((s * LEDGE['from_x'], s * (HALF + 0.1)))
        walls = walls.fuse(along_x([(Y0 - 0.1, top - LEDGE['thick']), (Y0 + LEDGE['deep'], top - LEDGE['thick']), (Y0 + LEDGE['deep'], top - 0.3),
                                    (Y0 + LEDGE['deep'] - 0.3, top), (Y0 - 0.1, top)], x0, x1))
    sp0, sp1 = c['at'] - c['span'] / 2, c['at'] + c['span'] / 2
    assert LIP_FLEX + 1 <= sp0 and sp1 <= L - SPRING_END, (sp0, sp1)
    shelf, apex = SEAT - SHELF_GAP, W / 2 - c['catch']
    springs = []
    for s in (1, -1):
        x0, x1 = sorted((s * HALF, s * (bx + 0.1)))
        walls = walls.cut(box(x0, x1, sp0, sp1, FLOOR - 1, roof + 0.01))       # the stretch that gives: room behind it, air under the face
        x0, x1 = sorted((s * HALF, s * (HALF + THIN)))
        wall = box(x0, x1, sp0 - 0.1, sp1 + 0.1, FLOOR, roof - SPRING_GAP)
        wall = wall.fuse(along_y([(s * (HALF + 0.2), shelf), (s * apex, shelf), (s * HALF, shelf - RAMP_H), (s * (HALF + 0.2), shelf - RAMP_H)],
                                 c['at'] - c['long'] / 2, c['at'] + c['long'] / 2))
        springs.append(wall)
    z0, z1 = FLOOR, SEAT + PRESS_BAND

    def rib(cx, cy):
        lead = 0.5
        return Part.makeCone(0.05, RIB_R, lead, V(cx, cy, z0)).fuse(Part.makeCylinder(RIB_R, z1 - z0 - lead, V(cx, cy, z0 + lead)))
    ribs = []
    for s in (1, -1):
        for y in RIBS_SIDE: ribs.append(rib(s * (W / 2 - press + RIB_R), y))
    for x in RIBS_PIN: ribs.append(rib(x, L - press + RIB_R))
    structure = face.fuse(walls)
    for r in ribs + springs: structure = structure.fuse(r)
    return box(-bx, bx, ya, yb, FLOOR - 0.1, TOP + 1), structure.removeSplitter(), ribs, springs


def press_check(structure, soft, springs, place=lambda m: m):
    """The module going in tilted, flex end first under the ledges, then pressed down: nothing rigid touches it on the
    way (only ribs and catches); seated, the catches sit under the board (no overlap) and the ribs press it.
    `place` moves the local frame to where it is checked."""
    rigid = place(structure.cut(Part.makeCompound(soft)))
    catches = place(Part.makeCompound(springs))
    full = place(structure)
    path = []
    for tilt in (10, 8, 6, 4, 3, 2, 1, 0.5, 0.25, 0):
        m = module(); m.rotate(V(0, 0, SEAT + T), V(1, 0, 0), -tilt); m.translate(V(0, T * math.sin(math.radians(tilt)) + Y0, 0))
        m = place(m)
        path.append({'tilt_deg': tilt, 'rigid_overlap_mm3': round(rigid.common(m).Volume, 5), 'catch_overlap_mm3': round(catches.common(m).Volume, 4),
                     'rib_overlap_mm3': round(full.common(m).Volume - rigid.common(m).Volume - catches.common(m).Volume, 4)})
    assert all(p['rigid_overlap_mm3'] < 1e-4 for p in path), path
    assert path[-1]['catch_overlap_mm3'] < 1e-4 and path[-1]['rib_overlap_mm3'] > 0.01, path
    assert max(p['catch_overlap_mm3'] for p in path) > 0.01, path                      # the catches are passed on the way: the click
    held = module(); held.translate(V(0, 0, -0.3)); held = place(held)                  # pulled 0.3 mm back: ledges and catches stop it
    return path, {'ledges_mm3': round(rigid.common(held).Volume, 4), 'catches_mm3': round(catches.common(held).Volume, 4)}
