"""Power-switch access of the Color rim case: a relief for SW1's lever in the inner face of the east wall, and a window
through the rest of the wall, through which the lever is moved with a toothpick or a fingernail.

The lever's tip reaches 0.33 mm into the wall (x 134.03 against the inner face at 133.7), so the relief runs from the
inner face to x 134.4, open to the rim top: the PCB, alone or with the plate and switches on it, drops straight in with
the lever sliding down the relief. The window is 6.2 mm long, along the lever's travel, and 5.3-6.95 mm high, with a
0.15 mm bevel outside; at ON and at OFF there are about 2.3 mm of window beside the lever for the tool.

This is the wall of the Flan36 prototype v28/v29 printed by Eduardo, without its knob: the printed knobs did not work
(Eduardo, 2026-12-01: «Las perillas no las pongas, fueron un fracaso»).

Heights sit on the base's layer lines (0.2 mm first layer, then 0.15): relief floor 4.85, window 5.3-6.95; the window's
top is a short bridge. Switch: C&K PCM12SMTR, 1.5 mm travel.
Coordinates: FreeCAD y is minus the board y. Numbers are for the left half; the right half mirrors x to 160 - x.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import math

import Part
from FreeCAD import Vector as V

TRAVEL = 1.5                                           # lever travel between OFF and ON
SPAN_HALF = 2.2 + TRAVEL / 2 + 0.15                    # half the window's length along the travel (3.1 mm)
WALL_IN, WALL_OUT, RIM_TOP = 133.7, 135.0, 7.7         # the east wall's faces at the switch, and the rim top
LEVER_TIP = 134.03                                     # the lever's tip, 0.33 mm into the wall
RELIEF_BACK, RELIEF_FLOOR, RELIEF_EXTRA = 134.4, 4.85, 0.1   # relief 0.7 mm deep, 0.1 mm longer each end than the window
WINDOW_Z, WINDOW_R, BEVEL = (5.3, 6.95), 0.5, 0.15     # the wall round the window stays 0.45 mm thick at the bevel


def box(x0, x1, y0, y1, z0, z1):
    return Part.makeBox(x1 - x0, y1 - y0, z1 - z0, V(x0, y0, z0))


def mirror_x(shape, side):
    return shape if side == 'left' else shape.mirror(V(80, 0, 0), V(1, 0, 0))


def rounded_x(x0, x1, y0, y1, z0, z1, r):
    """A bar along x whose cross-section (y, z) has rounded corners."""
    b = box(x0, x1, y0, y1, z0, z1)
    return b.makeFillet(r, [e for e in b.Edges if abs(e.Vertexes[0].Point.x - e.Vertexes[1].Point.x) > 1e-6])


def rrect_x(x, y0, y1, z0, z1, r):
    """Closed rounded rectangle in the plane at this x."""
    yc, zc, hy, hz = (y0 + y1) / 2, (z0 + z1) / 2, (y1 - y0) / 2, (z1 - z0) / 2
    arcs = []
    for k, (sy, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        cy, cz, a0 = yc + sy * (hy - r), zc + sz * (hz - r), 90 * k
        p = lambda deg: V(x, cy + r * math.cos(math.radians(deg)), cz + r * math.sin(math.radians(deg)))
        arcs.append(Part.Arc(p(a0), p(a0 + 45), p(a0 + 90)).toShape())
    edges = []
    for i in range(4):
        edges += [arcs[i], Part.LineSegment(arcs[i].Vertexes[-1].Point, arcs[(i + 1) % 4].Vertexes[0].Point).toShape()]
    return Part.Wire(edges)


def span(body_c, extra=0.0):
    """Board y of the window's ends for a switch body centred at board y body_c."""
    return body_c - SPAN_HALF - extra, body_c + SPAN_HALF + extra


def cut(side, body_c):
    """What to remove from the case wall: the lever's relief on the inside (open to the rim top), the window and its
    bevel. Returns (tool, report)."""
    p0, p1 = span(body_c, RELIEF_EXTRA)
    relief = box(WALL_IN - 0.01, RELIEF_BACK, -p1, -p0, RELIEF_FLOOR, RIM_TOP + 1)
    w0, w1 = span(body_c)
    window = rounded_x(RELIEF_BACK - 0.01, WALL_OUT + 1, -w1, -w0, WINDOW_Z[0], WINDOW_Z[1], WINDOW_R)
    bevel = Part.makeLoft([rrect_x(WALL_OUT - BEVEL, -w1, -w0, WINDOW_Z[0], WINDOW_Z[1], WINDOW_R),
                           rrect_x(WALL_OUT + 0.01, -w1 - BEVEL - 0.01, -w0 + BEVEL + 0.01, WINDOW_Z[0] - BEVEL - 0.01,
                                   WINDOW_Z[1] + BEVEL + 0.01, WINDOW_R + BEVEL + 0.01)], True)
    tool = relief.fuse(window).fuse(bevel).removeSplitter()
    assert tool.isValid()
    report = {'switch_body_centre_board_y_mm': round(body_c, 2), 'window_board_y_mm': [round(w0, 2), round(w1, 2)],
              'window_z_mm': list(WINDOW_Z), 'window_length_mm': round(w1 - w0, 2), 'relief_x_mm': [WALL_IN, RELIEF_BACK],
              'relief_floor_mm': RELIEF_FLOOR, 'lever_tip_x_mm': LEVER_TIP, 'operated_with': 'a toothpick or a fingernail through the window'}
    return mirror_x(tool, side), report
