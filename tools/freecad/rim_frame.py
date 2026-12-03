"""Color rim case and display frame as printed by Eduardo on the Flan36 prototype: the v21 frame (2026-11-26), the
USB-end clips of v22 (2026-11-28), the south clip of v23 (chosen 2026-11-29) raised over the H4 and H5 screw heads (v25),
and the prototype v29 case (2026-12-01): an M2 screw in all five mounts, the power switch moved through a window.

Shared by install_rim_frame.py (Flan36 native model) and build_variant_case.py (larger sizes). Everything here is in
FreeCAD coordinates of a half whose placement is the identity: x as on the board, y = -board y, z up. Numbers are for
the left half; the right half mirrors x to 160 - x. The electronics end (x 108-135) is the same in every size.

- Base: the wall runs at the rim top all round, the controller end included and joined to the native wall without a
  seam; the rim rises with the 2.3 mm plate to 7.7 mm; the three station posts end flat (nothing goes into their
  sockets); two grooves inside the north wall, one either side of the USB receptacle, take the frame's USB clips (the
  wall under the receptacle stays whole); a relief for SW1's lever inside the east wall and a window through it
  (rim_switch.py): the switch is moved with a toothpick or a fingernail. No printed knob (Eduardo, 2026-12-01: the
  printed knobs did not work).
- Plate: rests on the PCB (5.4 mm) and reaches the switch flange, 2.3 mm thick, with Ø4.6 mm holes through it over the
  two short screws' heads (H4, H5, on the PCB); it replaces the printed washers. A groove in the edge of its opening, at
  the frame's south end, takes the frame's south clip.
- Screws: any M2 screw whose head fits Ø4 x 2 mm (socket caps, DIN 912 / ISO 4762, as Eduardo's, or low heads): M2 x 6
  in H1-H3, their heads on the plate's top, and M2 x 4 in H4 and H5, their heads on the PCB under the frame's south end.
  The south clip pushes up on the plate there (about 10 N), so H4 and H5 must be screwed (prototype v29: with them
  empty the thumb end lifted).
- Frame: the published frame of each style raised so its face passes over the display glass, with the press-fit bay
  (rim_bay.py) in place of the display sled, an outer wall flush with the case wall from the rim top, a ledge and a skirt
  inside the case wall, two clips at the USB end beside the receptacle, a beam clip inside its south side, over the
  H4 and H5 screw heads, whose rigid bridge carries the tooth into the plate's opening, and a USB opening tight round
  the receptacle. Two feet, just over the west station
  and over the PCB at the south-west corner, stop it from tipping. Nothing of the frame is under the receptacle or the
  controller and nothing goes into a socket, so it goes in and out upright with the electronics in place. Each style
  keeps its colour volumes on the raised face.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import json
import math
from pathlib import Path

import Part
from FreeCAD import Vector as V
from shapely.geometry import Polygon
from shapely.ops import unary_union

import rim_bay as bay
import rim_switch

OLD_TOP = 7.6                                            # rim top in the native model
PLATE_T = 2.3                                            # plate coupon v2: 2.3 mm fitted best (Eduardo, 2026-11-24)
PLATE_BOTTOM = 5.4                                       # the plate rests on the PCB
EDGE_TOP = PLATE_BOTTOM + PLATE_T                        # rim top = plate top: the case wall ends here all round, the frame starts here
SKIRT_GAP, SKIRT_THICK, SKIRT_BOTTOM, LEDGE_TOP = 0.15, 1.0, 5.8, 13.2
SKIRT_MIN = 1.5                                          # skirt stubs shorter than this, left between cut-outs, are dropped
USB_IN = (9.6, 3.9)                                      # rounded rectangle round the receptacle (8.94 x 3.26 USB-C shell): 0.35 mm all round
# Stations: the base's three native magnet posts end flat at STATION_TOP. Nothing goes into their sockets (Eduardo,
# 2026-11-28: printed friction spigots swung between loose and jammed with ±0.05 mm of print, and one broke); the
# frame's west foot stops just over the west station.
STATIONS = [(113.0, 52.8), (122.8, 64.7), (133.0, 52.8)]
STATION_TOP = 6.15
FOOT = {'r': 1.95, 'top': 11.3}                          # the west foot: the native post made round, up into the frame
FOOT_GAP = 0.05                                          # the feet keep this off what they stop on
SW_FOOT = (111.2, 112.1, 60.8, 63.0)                     # left half, board x and y of the south-west foot (clear of the H5 head and the plate)
# USB clips (prototype v22, Eduardo 2026-11-28: the v21 beam ran under the receptacle and the controller's north edge,
# so with the electronics in place the frame could not go in or out upright). The only room beside them that is clear
# from top to bottom is the strip between the north wall (inside face at board y 12.3) and the controller's edge
# (13.6), either side of the receptacle. There each clip is an arm held only at its root in the frame's corner (0.25 mm
# off the controller's side), reaching towards the receptacle (0.4 mm off it), 0.75 mm thick (0.2 off the wall, 0.35
# off the controller's edge), 6 mm tall at the root and falling at about 48 degrees to 1.15 mm at its tooth: face down
# it prints without supports and bends along its layers. The tooth clicks into a groove inside the wall (0.85 mm of
# wall left, no opening), 45 degrees below and above; the groove's top edge sits `preload` lower than the catch, so
# seated the arms pull the USB end down onto the case, and the grooves fit the teeth end to end (chamfered ends), so
# they also hold that end sideways. Same bite (0.3) and preload (0.15) as the v20 beam; the two arms together are
# estimated at about 22 N to click and 11 N pulling down, 2.24 % strain.
CLIP = {'face': 12.5, 'thick': 0.75, 'bottom': 6.35, 'top': 7.5, 'root_top': 12.35, 'anchor': 0.4, 'anchor_top': 13.15,
        'board_gap': 0.25, 'usb_gap': 0.4, 'tooth': 1.6, 'bump': 0.5, 'preload': 0.15, 'groove': 0.45, 'end_play': 0.05,
        'end_chamfer': 0.3}
# South clip (prototype v23 «sur», chosen by Eduardo on 2026-11-29; v25: over the screw heads, approved 2026-12-01). A
# beam inside the frame, along its south side, held at the frame's south-west and south-east corners (`anchors`, the
# inner faces of their solid), 1.5 mm thick and 7.8-11.3 mm high: over the H4 and H5 heads (up to 7.4 mm) with 0.4 mm to
# spare. A rigid bridge at mid-span carries the v20 tooth down and out under the frame's south wall (0.2 mm off it) into
# the groove in the edge of the plate's opening, the groove of v23; seated it stays preloaded, so the beam pulls the
# south end down onto its feet, and H4 and H5 hold the plate under it. Face down the beam prints as a bridge between its
# corners and bends along its layers; the bridge's top falls steeper than 45 degrees. Estimated 21.5 N to click,
# 10 N pulling down, 1.39 % strain.
SOUTH = {'face': 67.0, 'anchors': (112.2, 132.55), 'y_north': 63.2, 'thick': 1.5, 'bottom': 7.8, 'top': 11.3, 'east_to': 133.75,
         'anchor': 0.5, 'carrier': 6.0, 'carrier_bottom': 6.35, 'top_under_wall': 7.5, 'slit': 0.2, 'head_gap': 0.3, 'tooth': 5.0,
         'bump': 0.5, 'gap': 0.2, 'preload': 0.15, 'groove': 0.45, 'end_play': 0.05, 'end_chamfer': 0.3}
# Screws: the envelope of any M2 screw the case takes, a head Ø4 x 2 mm on its seat (design/revI-mounts.json): the long
# ones (H1-H3) on the plate's top, the short ones (H4, H5) on the PCB.
MOUNTS = json.loads((Path(__file__).resolve().parents[2] / 'design' / 'revI-mounts.json').read_text())['left']
HEAD = {'d': 4.0, 'h': 2.0}
LIFTS = (0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 10.0)    # frame lifted straight up from seated
WALL_N = 12.3                                            # left half: board y of the inside of the case's north wall
BOARD_Z, LIFT = 12.4, 0.2                                # display underside on its header (Parameters.DisplayBottom); the frame holds it this much higher
CENTRE_X, FLEX_Y = 123.0, 16.05                          # left half, board millimetres: display centre and flex-end edge
PLA_E, PLA_MU = 3000.0, 0.3                              # PLA modulus (MPa) and friction, for the force estimates
ROLES = ('detail', 'accent', 'secondary')                # colour volumes over the body


def box(x0, x1, y0, y1, z0, z1):
    return Part.makeBox(x1 - x0, y1 - y0, z1 - z0, V(x0, y0, z0))


def prism(geom, z0, z1):
    """Board-coordinate shapely polygon(s) -> FreeCAD solid between z0 and z1."""
    polys = [g for g in (geom.geoms if hasattr(geom, 'geoms') else [geom]) if g.geom_type == 'Polygon' and g.area > 1e-3]
    wire = lambda coords: Part.makePolygon([V(x, -y, z0) for x, y in coords])
    out = None
    for g in polys:
        g = g.simplify(0.003)
        solid = Part.Face(wire(g.exterior.coords)).extrude(V(0, 0, z1 - z0))
        for h in g.interiors: solid = solid.cut(Part.Face(wire(h.coords)).extrude(V(0, 0, z1 - z0)))
        out = solid if out is None else out.fuse(solid)
    return out


def profiles(outer, inner, hood):
    """(outer, inner, hood) polygons in board coordinates from lists of [x, board y]."""
    return Polygon(outer), Polygon(inner), Polygon(hood)


def mirror_x(side):
    return (lambda x: x) if side == 'left' else (lambda x: 160 - x)


def rounded_y(x0, x1, y0, y1, z0, z1, r):
    """A block whose four edges along y are rounded."""
    b = box(x0, x1, y0, y1, z0, z1)
    return b.makeFillet(r, [e for e in b.Edges if abs(e.Vertexes[0].Point.y - e.Vertexes[1].Point.y) > 1e-6])


def usb_end(parts):
    """The USB opening in the frame: a rounded rectangle tight round the receptacle, its four corners alike and its
    bottom side on the case edge. The north wall runs from board y 11.0 (outside) to 12.3 (inside), and the receptacle's
    mouth sits in it, 0.22 mm in from the inside face. Up to the receptacle's widest point (its middle) the wall is cut
    back from inside to 0.23 mm in front of the mouth, the opening's width straight down to the case edge, so the
    opening's lower corners do not pass under the receptacle's sides when the frame goes in or out upright (prototype
    v22). From outside the opening keeps its four rounded corners."""
    rec = parts['mcu'].common(box(0, 160, -12.6, -11.0, 0, 20)).BoundBox
    cx, cz = (rec.XMin + rec.XMax) / 2, (rec.ZMin + rec.ZMax) / 2
    w, h = USB_IN
    r = h / 2 - 0.01
    opening = rounded_y(cx - w / 2, cx + w / 2, -14.0, -10.5, EDGE_TOP, cz + h / 2, r)
    relief = box(cx - w / 2, cx + w / 2, -14.0, rec.YMax + 0.23, EDGE_TOP - 0.01, cz + 0.1)
    opening = opening.fuse(relief).removeSplitter()
    info = {'receptacle_x_mm': [round(rec.XMin, 2), round(rec.XMax, 2)], 'receptacle_z_mm': [round(rec.ZMin, 2), round(rec.ZMax, 2)],
            'centre_xz_mm': [round(cx, 2), round(cz, 2)], 'opening_mm': [w, round(cz + h / 2 - EDGE_TOP, 2)], 'corner_radius_mm': round(r, 2),
            'receptacle_bottom_over_case_edge_mm': round(rec.ZMin - EDGE_TOP, 2), 'wall_in_front_of_receptacle_mm': round(-rec.YMax - 11.0, 2),
            'relief_inside_wall_mm': {'from_board_y': round(-rec.YMax - 0.23, 2), 'up_to_z': round(cz + 0.1, 2), 'wall_left_at_lower_corners': round(-rec.YMax - 0.23 - 11.0, 2)}}
    assert rec.ZMin > EDGE_TOP, ('the receptacle must start above the case edge', info)
    return opening, info


def as_built(parts):
    """The nominal parts with the USB receptacle's mouth drawn as the real shell, a stadium with fully rounded ends,
    instead of the nominal box whose square corners would cross the opening's rounded corners."""
    slab = box(0, 160, -12.6, -11.0, 0, 20)
    rec = parts['mcu'].common(slab).BoundBox
    stadium = rounded_y(rec.XMin, rec.XMax, rec.YMin, rec.YMax, rec.ZMin, rec.ZMax, rec.ZLength / 2 - 0.01)
    out = dict(parts); out['mcu'] = parts['mcu'].cut(slab).fuse(stadium)
    return out


def plug_corridor(parts):
    """Where the USB plug's shell travels to the receptacle: the receptacle's section, from its mouth out past the case.
    The overmould stays outside: the mouth is 1.08 mm behind the case's outer face."""
    rec = parts['mcu'].common(box(0, 160, -12.6, -11.0, 0, 20)).BoundBox
    return rounded_y(rec.XMin, rec.XMax, rec.YMax, -6.0, rec.ZMin, rec.ZMax, rec.ZLength / 2 - 0.01)   # the shell's section, ends rounded


def switch_geometry(parts, side):
    """Board y of the switch body centre and of the lever, from the native slider."""
    sw = parts['slider'].BoundBox
    body_c = (-sw.YMax - sw.YMin) / 2
    lever = parts['slider']
    nub = sorted(-v.Point.y for w in lever.slice(V(0, 0, 1), 6.2) if (w.BoundBox.XMax > 133.9 if side == 'left' else w.BoundBox.XMin < 26.1) for v in w.Vertexes)
    return body_c, (nub[0] + nub[-1]) / 2


# ------------------------------------------------------------------------------------------------------------ case
def rim_base(native, native_plate, side, O, I, H, parts):
    """The Color rim base from the native one. Returns (base, report)."""
    mx = mirror_x(side)
    plate = native_plate.copy(); plate.translate(V(0, 0, EDGE_TOP - plate.BoundBox.ZMax))
    foot = max((Polygon([(v.x, -v.y) for v in w.discretize(Deflection=0.02)]) for w in plate.slice(V(0, 0, 1), EDGE_TOP - 0.3)), key=lambda q: q.area)
    # The wall round the controller, up to the rim top. Where it meets the native wall the case outline is filled too,
    # clear of the plate: no slit on the outside.
    seam = O.intersection(H.buffer(1.2)).difference(H).difference(I).difference(foot.buffer(SKIRT_GAP))
    fill = prism(unary_union([O.difference(I).intersection(H), seam]), 5.0, OLD_TOP)
    opened = fill.cut(native)
    base = native.fuse(fill)
    top = Part.makeFace(base.slice(V(0, 0, 1), OLD_TOP - 0.05), 'Part::FaceMakerBullseye')   # the whole rim up to the new plate top
    base = base.fuse(top.extrude(V(0, 0, EDGE_TOP - OLD_TOP + 0.05)))
    body_c, _ = switch_geometry(parts, side)
    switch_cut, switch_info = rim_switch.cut(side, body_c)
    base = base.cut(switch_cut)
    for x, y in STATIONS:                                                    # the stations end flat, inside the case wall's line
        base = base.cut(Part.makeCylinder(1.95, 1.0, V(mx(x), -y, STATION_TOP)).common(prism(I, STATION_TOP - 0.1, STATION_TOP + 1.1)))
    base = base.cut(usb_clips(parts)[2])                                     # the grooves the USB clips click into, inside the wall
    base = base.removeSplitter()
    assert base.isValid() and len(base.Solids) == 1 and len(base.Shells) == 1, (side, 'base')
    filled = [[round(v, 2) for v in (b.BoundBox.XMin, b.BoundBox.XMax, -b.BoundBox.YMax, -b.BoundBox.YMin, b.BoundBox.ZMin, b.BoundBox.ZMax)] + [round(b.Volume, 2)] for b in opened.Solids if b.Volume > 0.05]
    return base, {'rim_top_mm': EDGE_TOP, 'filled_openings': filled, 'switch_access': switch_info, 'volume_mm3': round(base.Volume, 1)}


def rim_plate(native_plate, side, I, screws):
    """The Color rim plate: the native one raised to the new rim top and thickened down to the PCB, with holes through
    it over the screw heads that sit on the PCB under it (H4, H5): the Ø4 x 2 mm head of any M2 screw the case takes
    reaches 7.4 mm, so less than 0.6 mm of plate would be left over it. `screws`: {name: shape}, at their places.
    Returns (plate, report)."""
    plate = native_plate.copy(); plate.translate(V(0, 0, EDGE_TOP - plate.BoundBox.ZMax))
    z_under = plate.BoundBox.ZMin
    low = plate.copy(); low.translate(V(0, 0, PLATE_BOTTOM - z_under))
    low = low.common(prism(I.buffer(-SKIRT_GAP), PLATE_BOTTOM, z_under + 0.01))
    pockets, info = [], []
    for name, shape in sorted(screws.items()):
        bb = shape.BoundBox
        if bb.ZMax >= EDGE_TOP: continue                                     # long screws pass through the plate's own holes and sit on it
        r = HEAD['d'] / 2 + 0.3; top = PLATE_BOTTOM + HEAD['h'] + 0.2
        z1 = EDGE_TOP + 0.1 if top > EDGE_TOP - 0.6 else top                # less than 0.6 mm of plate over the head: through
        pockets.append(Part.makeCylinder(r, z1 - (PLATE_BOTTOM - 0.2), V(bb.Center.x, bb.Center.y, PLATE_BOTTOM - 0.2)))
        info.append({'part': name, 'diameter_mm': round(2 * r, 2), 'head_top_mm': round(PLATE_BOTTOM + HEAD['h'], 2), 'through': z1 > EDGE_TOP})
    thick = plate.fuse(low)
    for c in pockets: thick = thick.cut(c)
    groove, ginfo = south_groove(thick, side)
    thick = thick.cut(groove).removeSplitter()
    assert thick.isValid() and len(thick.Solids) == 1 and len(thick.Shells) == 1, (side, 'plate')
    return thick, {'from_to_mm': [round(thick.BoundBox.ZMin, 2), round(thick.BoundBox.ZMax, 2)], 'native_underside_mm': round(native_plate.BoundBox.ZMin, 2),
                   'pockets': info, 'south_groove': ginfo, 'volume_mm3': round(thick.Volume, 1)}


def common_screws(parts):
    """The screws in `parts` replaced, at their own places, by the envelope of any M2 screw the case takes: a Ø4 x 2 mm
    head on its seat and a Ø2 mm shank under it. The long ones (H1-H3, M2 x 6; their native heads over the plate) sit
    on the plate's top, the short ones (H4, H5, M2 x 4) on the PCB. Returns `parts`."""
    for n in sorted(k for k in parts if k.startswith('screw-')):
        bb = parts[n].BoundBox
        long_ = bb.ZMax > PLATE_BOTTOM + HEAD['h'] + 0.6                    # a short head on the PCB ends by 7.4 mm; a long one starts on the plate
        seat, length = (EDGE_TOP, 6.0) if long_ else (PLATE_BOTTOM, 4.0)
        x, y = bb.Center.x, bb.Center.y
        parts[n] = Part.makeCylinder(1.0, length, V(x, y, seat - length)).fuse(Part.makeCylinder(HEAD['d'] / 2, HEAD['h'], V(x, y, seat)))
    return parts


# ------------------------------------------------------------------------------------------------------------ frame
def mirror(shape):
    """The left half's shape for the right half and back: x -> 160 - x."""
    return shape.mirror(V(80, 0, 0), V(1, 0, 0))


def probe(shape, a, b):
    """The points (FreeCAD coordinates) where the segment a -> b crosses the shape's surface, nearest a first."""
    pts = [v.Point for v in shape.section(Part.makeLine(a, b)).Vertexes]
    return sorted(pts, key=lambda q: (q - a).Length)


def tooth_groove(u_axis, u0, u1, n_sign, face, z_hi, c):
    """A v20 tooth and its groove, board coordinates in, FreeCAD shapes out. The tooth runs u0..u1 along u_axis ('x' or
    'y') on the arm's face (board coordinate `face` across it), standing out by c['bump'] in direction n_sign towards a
    wall c['gap'] away: 45-degree lead-in below, 45-degree catch above, ends chamfered at the tip. The groove is in the
    wall, its top edge `preload` lower than the catch."""
    def P(u, n, z):
        bx, by = (u, n) if u_axis == 'x' else (n, u)
        return V(bx, -by, z)
    along = V(u1 - u0, 0, 0) if u_axis == 'x' else V(0, -(u1 - u0), 0)
    run = c['bump'] + 0.01; lo = z_hi - 2 * run - 0.05
    tip = face + n_sign * c['bump']
    prof = [(face - n_sign * 0.01, lo), (tip, lo + run), (tip, z_hi - run), (face - n_sign * 0.01, z_hi)]
    tooth = Part.Face(Part.makePolygon([P(u0, n, z) for n, z in prof + prof[:1]])).extrude(along)
    ch = c['end_chamfer']
    for ue, d in ((u0, 1), (u1, -1)):
        tri = [P(ue - d * 0.01, tip + n_sign * 0.01, lo - 0.1), P(ue + d * ch, tip + n_sign * 0.01, lo - 0.1), P(ue - d * 0.01, tip - n_sign * ch, lo - 0.1)]
        tooth = tooth.cut(Part.Face(Part.makePolygon(tri + tri[:1])).extrude(V(0, 0, z_hi - lo + 0.3)))
    wall = face + n_sign * c['gap']
    bite = c['bump'] - c['gap']
    catch_top = z_hi - run + (bite - c['preload'])
    n0, n1 = sorted((wall - n_sign * 0.05, wall + n_sign * c['groove']))
    a0, a1 = u0 - c['end_play'], u1 + c['end_play']
    groove = box(a0, a1, -n1, -n0, lo - 0.23, catch_top) if u_axis == 'x' else box(n0, n1, -a1, -a0, lo - 0.23, catch_top)
    return tooth, groove, {'tooth_mm': [round(u0, 2), round(u1, 2)], 'bite_mm': round(bite, 2), 'preload_mm': c['preload'], 'groove_z_mm': [round(lo - 0.23, 2), round(catch_top, 2)],
                           'groove_depth_mm': c['groove'], 'lift_to_pull_out_mm': round(bite - c['preload'], 2)}


def south_tooth(plate_left):
    """Left half: the south clip's tooth, its groove in the plate and their report, from the plate (with or without its
    groove): the tooth stands out from the gap there is between the frame's south face and the plate's opening."""
    c = SOUTH
    edge = -probe(plate_left, V(122.8, -(c['face'] - 0.5), 7.45), V(122.8, -(c['face'] + 3.0), 7.45))[0].y   # over the groove
    assert abs(edge - c['face'] - c['gap']) < 0.05, ('plate edge vs frame face', edge, c['face'])
    c = dict(c, gap=round(edge - c['face'], 3))
    mid = sum(c['anchors']) / 2
    tooth, groove, info = tooth_groove('x', mid - c['tooth'] / 2, mid + c['tooth'] / 2, 1, c['face'], c['top_under_wall'], c)
    return tooth, groove, {**info, 'plate_edge_y': round(edge, 2), 'frame_face_y': c['face']}


def south_groove(plate, side):
    """The south clip's groove in this half's plate, and its report."""
    if side == 'left':
        _, groove, info = south_tooth(plate)
        return groove, info
    _, groove, info = south_tooth(mirror(plate))
    return mirror(groove), {**info, 'tooth_mm': sorted(round(160 - u, 2) for u in info['tooth_mm'])}


def south_clip(frame_left, plate_left, parts_left):
    """Left half. The south clip from the frame before its clips: (clearing to cut from the frame first, beam with its
    anchors, bridge and tooth, its free part, groove, report). The frame's south face, the inside of its south wall, its
    underside there and the corners' solid are measured on it and must be the ones SOUTH was drawn for; the beam passes
    over the H4 and H5 screw heads in `parts_left`."""
    c = SOUTH
    face = -frame_left.BoundBox.YMin                                         # board y of the frame's south face
    wall_in = -probe(frame_left, V(118.0, -60.0, 10.0), V(118.0, -(face + 0.5), 10.0))[0].y   # inside face of the south wall
    roof = probe(frame_left, V(118.0, -64.0, 7.8), V(118.0, -64.0, 15.0))[0].z              # the frame's underside over the strip
    west = probe(frame_left, V(122.8, -65.2, 12.5), V(105.0, -65.2, 12.5))[0].x              # the corners' solid: inner faces
    east = probe(frame_left, V(122.8, -65.2, 12.5), V(140.0, -65.2, 12.5))[0].x
    assert abs(face - c['face']) < 0.01 and abs(west - c['anchors'][0]) < 0.01 and abs(east - c['anchors'][1]) < 0.01, ('south clip drawn for another frame', face, west, east)
    hz = max(parts_left[n].BoundBox.ZMax for n in ('screw-4', 'screw-5'))
    assert c['bottom'] >= hz + c['head_gap'] - 1e-6, ('the beam must pass over the screw heads', c['bottom'], hz)
    y0, y1 = c['y_north'], c['y_north'] + c['thick']
    clear = box(west, east, -(face + 0.05), -(y0 - 0.4), 3.0, EDGE_TOP).fuse(box(west, east, -(wall_in - 0.001), -(y0 - 0.4), EDGE_TOP - 0.01, roof))
    beam = box(west - c['anchor'], east, -y1, -y0, c['bottom'], c['top'])
    anchor = box(east - 0.01, c['east_to'], -y1, -y0, c['bottom'], roof + 0.05)   # into the roof and, over the rim, the frame's wall
    mid = (west + east) / 2; x0, x1 = mid - c['carrier'] / 2, mid + c['carrier'] / 2
    yw = wall_in - c['slit']
    prof = [(y1 - 0.5, c['carrier_bottom']), (face, c['carrier_bottom']), (face, c['top_under_wall']), (yw, c['top_under_wall']), (y1, c['top']), (y1 - 0.5, c['top'])]
    bridge = Part.Face(Part.makePolygon([V(x0, -y, z) for y, z in prof + prof[:1]])).extrude(V(x1 - x0, 0, 0))
    tooth, groove, tinfo = south_tooth(plate_left)
    clip = beam.fuse(anchor).fuse(bridge).fuse(tooth).removeSplitter()
    free = beam.common(box(west, east, -y1 - 1, -y0 + 1, 0, 20)).fuse(bridge).fuse(tooth)
    span, t, h = east - west, c['thick'], c['top'] - c['bottom']
    k = 192 * PLA_E * h * t ** 3 / 12 / span ** 3                            # fixed-fixed, load at mid-span through the rigid bridge
    bite = tinfo['bite_mm']
    info = {**tinfo, 'span_mm': round(span, 2), 'beam_mm': {'thick': t, 'y': [y0, y1], 'z': [c['bottom'], c['top']]}, 'over_screw_heads_mm': round(c['bottom'] - hz, 2),
            'wall_inside_y': round(wall_in, 2), 'roof_z': round(roof, 2), 'anchors_x': [round(west, 2), round(east, 2)],
            'stiffness_N_per_mm': round(k, 1), 'click_N': round(k * bite, 1), 'seated_pull_down_N': round(k * c['preload'], 1),
            'pull_out_N': round(k * bite * (1 + PLA_MU) / (1 - PLA_MU), 1), 'strain_pct': round(100 * 12 * bite * t / span ** 2, 2)}
    return clear, clip, free, groove, info


def lift_hits(rigid, bent, obstacles, lifts=LIFTS):
    """Lift the frame straight up from seated: overlaps of its rigid part, and of the clips bent inward by their bite
    while they cross the case edge and the plate's edge, with what stays in the case."""
    out = []
    for dz in lifts:
        r = rigid.copy(); r.translate(V(0, 0, dz))
        hits = {n: round(r.common(o).Volume, 4) for n, o in obstacles.items() if o.BoundBox.intersect(r.BoundBox) and r.common(o).Volume > 1e-4}
        if dz <= 2.0:
            b = bent.copy(); b.translate(V(0, 0, dz))
            hits.update({f'{n} (clip bent)': round(b.common(o).Volume, 4) for n, o in obstacles.items() if n not in ('base', 'plate') and o.BoundBox.intersect(b.BoundBox) and b.common(o).Volume > 1e-4})
        out.append({'lift_mm': dz, 'hits_mm3': hits})
    return out


def arm_estimate(length, load_at, h_root, h_tip, thick, n=4000):
    """A PLA arm held at its root, its height falling linearly from root to tip, bent across its thickness by a load at
    load_at from the root: (stiffness N/mm at the load, strain per mm of deflection at the load)."""
    ds = load_at / n; d = 0.0; worst = 0.0
    for i in range(n):
        s = (i + 0.5) * ds; inertia = (h_root + (h_tip - h_root) * s / length) * thick ** 3 / 12
        d += (load_at - s) ** 2 / (PLA_E * inertia) * ds
        worst = max(worst, (load_at - s) * thick / 2 / inertia / PLA_E)
    return 1 / d, worst / d


def usb_clips(parts):
    """(arms with their teeth and anchors, their free parts, grooves in the base, report), placed from this half's own
    controller and receptacle."""
    c = CLIP; f, t, z = c['face'], c['thick'], c['bottom']
    board = parts['mcu'].BoundBox                                             # the board is the controller's widest part
    rec = parts['mcu'].common(box(0, 160, -12.6, -11.0, 0, 20)).BoundBox
    bite = c['bump'] - (f - WALL_N)
    hi, run = c['top'], c['bump'] + 0.01                                      # the tooth's root sinks 0.01 into the arm
    lo, tip_y = hi - 2 * run - 0.05, f - c['bump']
    catch_top = hi - run + (WALL_N - c['preload'] - tip_y)                    # the catch's height at the wall's face once pushed in by the preload
    clips, frees, grooves, arms = [], [], [], []
    for root, tip, rx in ((board.XMin - c['board_gap'], rec.XMin - c['usb_gap'], rec.XMin), (board.XMax + c['board_gap'], rec.XMax + c['usb_gap'], rec.XMax)):
        s = 1 if tip > root else -1                                           # from the root towards the receptacle
        prof = [(root, z), (tip, z), (tip, hi), (root, c['root_top'])]
        arm = Part.Face(Part.makePolygon([V(x, -f, zz) for x, zz in prof + prof[:1]])).extrude(V(0, -t, 0))
        anchor = box(min(root, root - s * c['anchor']), max(root, root - s * c['anchor']), -(f + t), -f, z, c['anchor_top'])   # sinks into the frame's corner
        b0, b1 = sorted((tip - s * c['tooth'], tip))
        tprof = [(f + 0.01, lo), (tip_y, lo + run), (tip_y, hi - run), (f + 0.01, hi)]   # 45-degree lead-in below, 45-degree catch above
        tooth = Part.Face(Part.makePolygon([V(b0, -y, zz) for y, zz in tprof + tprof[:1]])).extrude(V(b1 - b0, 0, 0))
        ch = c['end_chamfer']
        for xe, d in ((b0, 1), (b1, -1)):                                     # its ends chamfered at the tip: it centres itself
            tri = [V(xe - d * 0.01, -tip_y + 0.01, z - 0.1), V(xe + d * ch, -tip_y + 0.01, z - 0.1), V(xe - d * 0.01, -tip_y - ch, z - 0.1)]
            tooth = tooth.cut(Part.Face(Part.makePolygon(tri + tri[:1])).extrude(V(0, 0, 1.3)))
        clips.append(arm.fuse(anchor).fuse(tooth).removeSplitter())
        frees.append(arm.fuse(tooth))
        grooves.append(box(b0 - c['end_play'], b1 + c['end_play'], -(WALL_N + 0.05), -(WALL_N - c['groove']), z - 0.15, catch_top))
        arms.append({'root_x_mm': round(root, 2), 'tip_x_mm': round(tip, 2), 'tooth_x_mm': [round(b0, 2), round(b1, 2)], 'length_mm': round(abs(tip - root), 2),
                     'off_controller_side_mm': c['board_gap'], 'off_receptacle_mm': round(abs(rx - tip), 2)})
    length = min(a['length_mm'] for a in arms)
    k, strain = arm_estimate(length, length - c['tooth'] / 2, c['root_top'] - z, hi - z, t)
    info = {'arms': arms, 'arm_mm': {'thick': t, 'root_height': round(c['root_top'] - z, 2), 'tip_height': round(hi - z, 2), 'off_wall': round(f - WALL_N, 2)},
            'bite_mm': round(bite, 2), 'preload_mm': c['preload'], 'groove_z_mm': [round(z - 0.15, 2), round(catch_top, 2)], 'groove_depth_mm': c['groove'],
            'wall_left_behind_groove_mm': round(WALL_N - c['groove'] - 11.0, 2), 'groove_end_play_per_side_mm': c['end_play'], 'tooth_end_chamfer_mm': c['end_chamfer'],
            'estimate_per_arm': {'stiffness_N_per_mm': round(k, 1), 'strain_pct': round(100 * strain * bite, 2)},
            'click_both_N': round(2 * k * bite, 1), 'seated_pull_down_both_N': round(2 * k * c['preload'], 1),
            'pull_out_both_N': round(2 * k * bite * (1 + PLA_MU) / (1 - PLA_MU), 1), 'lift_to_pull_out_mm': round(bite - c['preload'], 2)}
    return Part.makeCompound(clips), Part.makeCompound(frees), Part.makeCompound(grooves), info


def keepout(parts, names, margin=0.25):
    """Columns over the bounding boxes of these parts: the frame's skirt and ledge stay out of them."""
    out = None
    for n in names:
        bb = parts[n].BoundBox
        b = box(bb.XMin - margin, bb.XMax + margin, bb.YMin - margin, bb.YMax + margin, -5, 30)
        out = b if out is None else out.fuse(b)
    return out


def to_half(shape, side):
    """Local bay frame -> FreeCAD coordinates of a half, the display held LIFT over its header."""
    s = shape.copy()
    s = s.mirror(V(0, 0, 0), V(0, 1, 0))                                     # board y runs against FreeCAD y
    s.translate(V(CENTRE_X if side == 'left' else 160 - CENTRE_X, -FLEX_Y, BOARD_Z + LIFT - bay.SEAT))
    return s


def frame(old, colours, side, parts, base, plate, usb_opening, O, I, H, header_envelope=None):
    """The Color rim frame of one style from its published frame `old` and colour volumes `colours` {role: shape}.

    The published frame grows upward so its face passes over the display glass; inside, the press-fit bay replaces the
    sled; under the rim top the frame keeps off the case wall and over it its wall is flush with the case wall; a ledge
    and a skirt go inside the case wall; two feet, the two USB clips, the south clip and the USB opening complete it.
    `plate` is this half's Color rim plate, its south groove already cut (rim_plate). Each colour
    volume is raised to the new face and kept where it has material; where the new face covers what was the old
    window, the strip takes the colour that bordered the window.
    `header_envelope`: the nominal display model's male-header envelope (13.2 x 3.0 mm), larger than the measured
    header (12.7 x 2.6 mm) that the insertion check uses; it is left out of the check against the nominal display.
    Returns (frame, {role: volume}, the press-fit solids that may touch the display, report)."""
    mx = mirror_x(side)
    rise = BOARD_Z + LIFT - bay.SEAT + bay.TOP - old.BoundBox.ZMax
    outline = max(old.slice(V(0, 0, 1), old.BoundBox.ZMax - 0.05), key=lambda w: w.BoundBox.DiagonalLength)
    new = old.fuse(Part.Face(outline).extrude(V(0, 0, rise + 0.05)))       # the face rises over the glass: the printed v21 frame
    clear, structure, ribs, springs = bay.press_bay()
    new = new.cut(to_half(clear, side)).fuse(to_half(structure, side))
    # Under the rim top the frame keeps 0.15 mm off the case wall; over it the frame's wall is flush with the case wall.
    new = new.cut(prism(H.buffer(0.6).intersection(O.buffer(1.5).difference(I.buffer(-SKIRT_GAP))), -1.0, EDGE_TOP))
    new = new.fuse(prism(O.difference(I).intersection(H), EDGE_TOP, LEDGE_TOP))
    away = keepout(parts, ('mcu', 'mcu-riser', 'mcu-sockets', 'display-socket', 'jst', 'slider'))
    inner_ring = I.difference(I.buffer(-(SKIRT_GAP + SKIRT_THICK))).intersection(H)
    new = new.fuse(prism(inner_ring, EDGE_TOP, LEDGE_TOP).cut(away))
    skirt_ring = I.buffer(-SKIRT_GAP).difference(I.buffer(-(SKIRT_GAP + SKIRT_THICK))).intersection(H)
    skirt = prism(skirt_ring, SKIRT_BOTTOM, EDGE_TOP + 0.01).cut(away)
    for x, y in STATIONS:                                                    # the skirt stops short of the stations, its whole height
        skirt = skirt.cut(Part.makeCylinder(2.1, EDGE_TOP + 1 - SKIRT_BOTTOM + 1, V(mx(x), -y, SKIRT_BOTTOM - 1)))
    heads = []
    for name, shape in parts.items():                                        # and 0.3 mm off the screw heads under the rim (H4, H5): the head clearance the fasteners need
        bb = shape.BoundBox
        if not name.startswith('screw-') or bb.ZMax > EDGE_TOP: continue
        r = max(bb.XLength, bb.YLength) / 2 + 0.3
        skirt = skirt.cut(Part.makeCylinder(r, EDGE_TOP + 1 - SKIRT_BOTTOM + 1, V(bb.Center.x, bb.Center.y, SKIRT_BOTTOM - 1)))
        heads.append(name)
    stub = lambda s: max(s.BoundBox.XLength, s.BoundBox.YLength) < SKIRT_MIN
    dropped = [[round(v, 2) for v in (s.BoundBox.XMin, s.BoundBox.XMax, -s.BoundBox.YMax, -s.BoundBox.YMin)] for s in skirt.Solids if stub(s)]
    skirt = Part.makeCompound([s for s in skirt.Solids if not stub(s)])
    new = new.fuse(skirt)
    for x, y in STATIONS:                                                    # the native magnet rings over the stations go
        top = EDGE_TOP if (x, y) == STATIONS[2] else STATION_TOP + FOOT_GAP  # the east station is merged with the wall: up to the rim
        new = new.cut(Part.makeCylinder(1.97, top - 3.0, V(mx(x), -y, 3.0)))   # not 2.0: tangent to the west face
    for name, shape in parts.items():                                        # the whole frame 0.3 mm off the heads under the rim (H4, H5)
        bb = shape.BoundBox
        if not name.startswith('screw-') or bb.ZMax > EDGE_TOP: continue
        new = new.cut(Part.makeCylinder(HEAD['d'] / 2 + 0.3, bb.ZMax + 0.3 - 3.0, V(bb.Center.x, bb.Center.y, 3.0)))
    x, y = STATIONS[0]                                                       # the west foot, just over its station
    new = new.fuse(Part.makeCylinder(FOOT['r'], FOOT['top'] - STATION_TOP - FOOT_GAP, V(mx(x), -y, STATION_TOP + FOOT_GAP)))
    x0, x1 = sorted((mx(SW_FOOT[0]), mx(SW_FOOT[1])))                        # the south-west foot, just over the PCB
    new = new.fuse(box(x0, x1, -SW_FOOT[3], -SW_FOOT[2], parts['pcb'].BoundBox.ZMax + FOOT_GAP, 6.5))
    if side == 'left':                                                       # the south clip: worked out on the left half, mirrored for the right
        sclear, sclip, sfree, sgroove, sinfo = south_clip(new, plate, parts)
    else:
        sclear, sclip, sfree, sgroove, sinfo = south_clip(mirror(new), mirror(plate), {n: mirror(parts[n]) for n in ('screw-4', 'screw-5')})
        sclear, sclip, sfree, sgroove = mirror(sclear), mirror(sclip), mirror(sfree), mirror(sgroove)
        sinfo = {**sinfo, 'tooth_mm': sorted(round(160 - u, 2) for u in sinfo['tooth_mm']), 'anchors_x': sorted(round(160 - u, 2) for u in sinfo['anchors_x'])}
    assert plate.common(sgroove).Volume < 1e-6, (side, 'the plate lacks the south groove')
    new = new.cut(sclear).fuse(sclip)
    clip, free, groove, clip_info = usb_clips(parts)
    new = new.fuse(clip).cut(usb_opening)
    try:                                                                     # merges coplanar faces, on a copy: a failure leaves the valid solid untouched
        merged = new.copy().removeSplitter()
        if merged.isValid() and len(merged.Solids) == 1: new = merged
    except Part.OCCError:
        pass
    voids = []                                                               # pockets of the raised frame closed off by the new walls: filled
    for shell in sorted(new.Shells, key=lambda s: s.BoundBox.DiagonalLength)[:-1]:
        v = Part.Solid(shell)
        if v.Volume < 0: v.complement()
        b = v.BoundBox
        voids.append([round(q, 2) for q in (b.XMin, b.XMax, -b.YMax, -b.YMin, b.ZMin, b.ZMax, abs(v.Volume))])
        new = new.fuse(v)
    if voids:
        new = new.removeSplitter()
    assert new.isValid() and len(new.Solids) == 1 and len(new.Shells) == 1, (side, 'frame', new.isValid(), len(new.Solids), len(new.Shells), voids)

    # Colour volumes on the raised face.
    old_window = window_polygon(old)
    vols = {}
    for role in ROLES:
        if role not in colours: continue
        v = colours[role].copy(); v.translate(V(0, 0, rise))
        vols[role] = v.common(new)
    top = new.BoundBox.ZMax
    strip = new.common(prism(old_window, top - bay.LIP - 0.01, top + 0.1)) if old_window else None   # new face over what was the old window
    strip_role = None
    if strip is not None and strip.Volume > 1e-4:
        rim = prism(old_window.buffer(0.1).difference(old_window), top - 0.45, top + 0.1)
        touching = {r: v.common(rim).Volume for r, v in vols.items()}
        strip_role = max(touching, key=touching.get) if touching and max(touching.values()) > 1e-4 else None
        if strip_role: vols[strip_role] = vols[strip_role].fuse(strip).removeSplitter()
    vols = {r: v for r, v in vols.items() if v.Volume > 1e-4}
    body = new.cut(Part.makeCompound(list(vols.values()))) if vols else new.copy()
    assert body.isValid() and len(body.Solids) == 1, (side, 'frame body')
    total = body.Volume + sum(v.Volume for v in vols.values())
    assert abs(total - new.Volume) < 1e-3, (side, 'colour volumes must fill the frame exactly', total, new.Volume)

    # Checks: the measured display going in tilted, then pressed down; only the ribs and catches may touch it.
    press = [to_half(r, side) for r in ribs + springs]
    path, ledge_hold = bay.press_check(structure, ribs + springs, springs, place=lambda m: to_half(m, side))
    rigid = new.cut(Part.makeCompound(press))
    for step in path:
        tilt = step['tilt_deg']
        m = bay.module(); m.rotate(V(0, 0, bay.SEAT + bay.T), V(1, 0, 0), -tilt); m.translate(V(0, bay.T * math.sin(math.radians(tilt)) + bay.Y0, 0)); m = to_half(m, side)
        step['frame_rigid_overlap_mm3'] = round(rigid.common(m).Volume, 5)
    assert all(step['frame_rigid_overlap_mm3'] < 1e-4 for step in path), (side, path)
    # The fit of the display is checked above with the measured module. The nominal display model is 0.1 mm thicker
    # and 0.15 mm longer than Eduardo's display, so against the other parts it stays where the model draws it.
    replaced = ('electronics-lid', 'display-sled', 'key-plate', 'tray')     # what the frame replaces, and the active case of the model
    hits = {}
    nominal = as_built(parts)
    if header_envelope is not None: nominal['display'] = nominal['display'].cut(header_envelope)
    for name, shape in nominal.items():
        if name in replaced or name.startswith('washer-'): continue        # no printed washers with the rim plate
        if not shape.BoundBox.intersect(new.BoundBox): continue
        c = rigid.common(shape)
        if c.Volume > 1e-3: hits[name] = [round(c.Volume, 4)] + [[round(q, 2) for q in (b.BoundBox.XMin, b.BoundBox.XMax, -b.BoundBox.YMax, -b.BoundBox.YMin, b.BoundBox.ZMin, b.BoundBox.ZMax, b.Volume)] for b in c.Solids]
    assert not hits, (side, 'rigid frame touches parts', hits)
    held = bay.module(); held = to_half(held, side)
    pressed = round(new.common(held).Volume - rigid.common(held).Volume, 4)          # the measured display, held: only the ribs press it

    def moved(inward, lift=0.0):                                             # the clips' free parts bent inward (board y grows inward) and lifted
        m = free.copy(); m.translate(V(0, -inward, lift)); return m
    bent, preload = moved(clip_info['bite_mm']), clip_info['preload_mm']
    clip_base = free.common(base).Volume
    clip_check = {**clip_info, 'seated_overlap_with_base_mm3': round(clip_base, 4), 'tooth_in_groove_mm3': round(free.common(groove).Volume, 4),
                  'pushed_in_by_preload_overlap_mm3': round(moved(preload).common(base).Volume, 5),
                  'pushed_in_short_of_preload_by_0.03_overlap_mm3': round(moved(preload - 0.03).common(base).Volume, 5),
                  'lifted_0.1mm_at_preload_hits_groove_top_mm3': round(moved(preload, 0.1).common(base).Volume, 4),
                  'bent_inward_hits_mm3': {n: round(sh.common(bent).Volume, 4) for n, sh in nominal.items() if n not in replaced and sh.BoundBox.intersect(bent.BoundBox) and sh.common(bent).Volume > 1e-4},
                  'bent_inward_hits_frame_mm3': round(bent.common(new.cut(free)).Volume, 4)}
    assert clip_check['seated_overlap_with_base_mm3'] > 1e-3 and clip_check['pushed_in_by_preload_overlap_mm3'] < 1e-4, (side, clip_check)
    assert clip_check['pushed_in_short_of_preload_by_0.03_overlap_mm3'] > 1e-4 and clip_check['lifted_0.1mm_at_preload_hits_groove_top_mm3'] > 1e-3, (side, clip_check)
    assert not clip_check['bent_inward_hits_mm3'] and clip_check['bent_inward_hits_frame_mm3'] < 1e-3, (side, clip_check)
    outside = new.common(base).Volume - clip_base
    assert outside < 1e-3, (side, 'frame touches the base outside the USB clips', outside)
    def mv(f, by, lift=0.0):                                                 # the south clip's free part bent north and lifted
        q = f.copy(); q.translate(V(0, by, lift)); return q
    south_bent = mv(sfree, sinfo['bite_mm']); south_seat = sfree.common(plate).Volume
    south_check = {**sinfo, 'seated_overlap_with_plate_mm3': round(south_seat, 4), 'tooth_in_groove_mm3': round(sfree.common(sgroove).Volume, 4),
                   'pushed_in_by_preload_overlap_mm3': round(mv(sfree, sinfo['preload_mm']).common(plate).Volume, 5),
                   'pushed_in_short_of_preload_by_0.03_overlap_mm3': round(mv(sfree, sinfo['preload_mm'] - 0.03).common(plate).Volume, 5),
                   'lifted_0.1mm_at_preload_hits_groove_top_mm3': round(mv(sfree, sinfo['preload_mm'], 0.1).common(plate).Volume, 4),
                   'bent_inward_hits_mm3': {n: round(sh.common(south_bent).Volume, 4) for n, sh in nominal.items() if n not in replaced and sh.BoundBox.intersect(south_bent.BoundBox) and sh.common(south_bent).Volume > 1e-4},
                   'bent_inward_hits_frame_mm3': round(south_bent.common(new.cut(sfree)).Volume, 4)}
    assert south_check['seated_overlap_with_plate_mm3'] > 1e-3 and south_check['pushed_in_by_preload_overlap_mm3'] < 1e-4, (side, south_check)
    assert south_check['pushed_in_short_of_preload_by_0.03_overlap_mm3'] > 1e-4 and south_check['lifted_0.1mm_at_preload_hits_groove_top_mm3'] > 1e-3, (side, south_check)
    assert not south_check['bent_inward_hits_mm3'] and south_check['bent_inward_hits_frame_mm3'] < 1e-3, (side, south_check)
    plate_outside = new.common(plate).Volume - south_seat
    assert plate_outside < 1e-3, (side, 'frame touches the plate outside the south clip', plate_outside)
    # In and out upright with the electronics in place: lifted straight up from seated, against what stays in the case.
    region = box(new.BoundBox.XMin - 1, new.BoundBox.XMax + 1, new.BoundBox.YMin - 1, new.BoundBox.YMax + 1, new.BoundBox.ZMin - 0.5, 30)
    staying = {n: q for n, q in nominal.items() if n not in replaced + ('display',) and not n.startswith(('washer-', 'battery-lead'))}
    obstacles = {n: q.common(region) for n, q in {**staying, 'base': base, 'plate': plate}.items() if q.BoundBox.intersect(region.BoundBox)}
    obstacles = {n: q for n, q in obstacles.items() if q.Volume > 1e-6}
    upright = lift_hits(new.cut(Part.makeCompound([free, sfree])), Part.makeCompound([bent, south_bent]), obstacles)
    assert all(not step['hits_mm3'] for step in upright), (side, 'frame does not come out upright', [q for q in upright if q['hits_mm3']])
    info = {'rise_mm': round(rise, 3), 'top_mm': round(top, 3), 'volume_mm3': round(new.Volume, 1), 'closed_pockets_filled': voids,
            'colour_volumes_mm3': {r: round(v.Volume, 2) for r, v in vols.items()}, 'old_window_strip_mm3': round(strip.Volume, 3) if strip is not None else 0, 'old_window_strip_role': strip_role,
            'insertion_path': path, 'pulled_back_stopped_by_mm3': ledge_hold, 'display_pressed_by_ribs_mm3': pressed, 'display_press_per_side_mm': bay.PRESS,
            'display_ribs': len(ribs), 'display_click': bay.click_force(), 'skirt_volume_mm3': round(skirt.Volume, 1), 'skirt_stubs_dropped': dropped, 'skirt_clear_of_screw_heads': heads,
            'feet': {'west_over_station_mm': FOOT_GAP, 'south_west_over_pcb_mm': FOOT_GAP, 'south_west_board_xy_mm': list(SW_FOOT)},
            'usb_clips': clip_check, 'south_clip': south_check, 'base_overlap_outside_usb_clips_mm3': round(outside, 4), 'plate_overlap_outside_south_clip_mm3': round(plate_outside, 4),
            'lifted_upright_free_mm': [q['lift_mm'] for q in upright], 'lifted_upright_against': sorted(obstacles)}
    return new, {'body': body, **vols}, Part.makeCompound(press), info


def window_polygon(old):
    """The display window of a published frame, in board coordinates: the largest hole through its face."""
    z = old.BoundBox.ZMax - 0.05
    holes = []
    for w in old.slice(V(0, 0, 1), z):
        p = Polygon([(v.x, -v.y) for v in w.discretize(Deflection=0.02)])
        holes.append(p)
    holes.sort(key=lambda p: p.area, reverse=True)
    inner = [p for p in holes[1:] if holes[0].contains(p)]                   # the outline is the largest wire; the window the largest inside it
    return inner[0] if inner else None
