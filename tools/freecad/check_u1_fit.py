"""Reopen the saved U1 geometry and check socket and header stacks against the display and USB opening.
Run python3 tools/freecad/run_macos.py tools/freecad/check_u1_fit.py
SPDX-License-Identifier: GPL-3.0-or-later
"""
import json
from pathlib import Path
import sys

import FreeCAD as App
import Part

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools/freecad'))
import rim_frame

# Samtec SL style 19, Mill-Max 315-003, Samtec BBL style E. Drawings in docs/parts.md.
SL, MILL_MAX, BBL = (.083 * 25.4, .095 * 25.4, .070 * 25.4)
JOINT_HEIGHT = .50
JOINT_RADIUS = .45


def check(doc, side, pads):
    prefix = side[0].upper() + '_'

    def shape(name):
        return doc.getObject(prefix + name).Shape.copy()

    # Use the same rounded mouth as the frame's USB opening check.
    nano = rim_frame.as_built({'mcu': shape('NanoV2')})['mcu']
    frame = shape('RimFrame_talavera')
    display = shape('NiceView')
    reference = shape('NanoV2Visual0').BoundBox.ZMin - float(doc.Parameters.PCBTop)
    assert len(pads) == 24
    assert abs(reference - SL - BBL) < 1e-6
    receptacles, headers = shape('MCUSockets'), shape('MCUHeaders')
    assert doc.getObject(prefix + 'Riser').ReferenceOnly
    board_top = float(doc.Parameters.PCBTop)
    assert abs(receptacles.BoundBox.ZMax - board_top - SL) < 1e-6
    assert abs(headers.BoundBox.ZMax - board_top - reference - 1.30) < 1e-6
    assert abs(headers.BoundBox.ZMin - board_top - SL + .105 * 25.4) < 1e-6
    # Verify each round pin and sleeve by location in the saved solids.
    for obj in ('MCUHeaders', 'MCUSockets'):
        part = doc.getObject(prefix + obj)
        carriers, contacts = part.VisualParts[::2], part.VisualParts[1::2]
        assert len(carriers) == 2 and all(len(row.Shape.Solids) == 1 for row in carriers)
        assert len(contacts) == 2 and all(len(row.Shape.Solids) == 12 for row in contacts)
        centers = sorted((round(s.BoundBox.Center.x, 4), round(-s.BoundBox.Center.y, 4))
                         for row in contacts for s in row.Shape.Solids)
        assert centers == sorted((x, y) for x, y, _ in pads), (side, obj, centers)
    pcb = next(o.Shape for o in doc.Objects if getattr(o,'PartID',None) == side + '-pcb')
    for a, b in [(receptacles, headers), (pcb, receptacles), (pcb, headers),
                 (headers, shape('NanoV2')), (headers, display)]:
        assert a.common(b).Volume < .001, (side, 'unexpected overlap')
    print(f'{side}: two carriers, 24 posts, 24 receptacles aligned and clear', flush=True)
    # Seller drawings give body heights. Ignoring shoulders favors the kits.
    for kit, gap in [('Chanzon B09MY3DG7J', 3.04 + 3.05),
                     ('CLDIY B081DSTL7Y', 3.00 + 3.00),
                     ('CLDIY minimum', 2.95 + 2.80)]:
        model = nano.copy()
        model.translate(App.Vector(0, 0, gap - reference))
        screen_hit = model.common(display).Volume
        frame_hit = model.common(frame).Volume
        print(f'{side} {kit}: bodies {gap:.2f} mm, overlap in mm³: '
              f'display {screen_hit:.3f}, frame {frame_hit:.3f}', flush=True)
        assert screen_hit > 0 and frame_hit > 0, (side, kit)
    # BXX print, fig. 2 and table 2: vary only X (.070 ± .010 in).
    # This is a sensitivity test, not a tolerance analysis of the whole assembly.
    for delta in (-.010 * 25.4, .010 * 25.4):
        model = nano.copy()
        model.translate(App.Vector(0, 0, delta))
        hit = model.common(frame)
        screen = model.distToShape(display)[0]
        corridor = rim_frame.plug_corridor({'mcu': model}).distToShape(frame)[0]
        print(f'{side} BBL-E X {delta:+.3f} mm: gap {reference + delta:.4f}, '
              f'display {screen:.4f}, plug {corridor:.4f}, '
              f'frame overlap {hit.Volume:.4f} mm³', flush=True)
        assert screen > 0 and corridor > 0
        if delta > 0:
            assert hit.Volume > .001 and hit.BoundBox.YMax < -13, 'check inner ledge'
        else:
            assert hit.Volume < .001
    for socket, label in [(SL, 'SL-19'), (MILL_MAX, '315-003')]:
        gap = socket + BBL
        model = nano.copy()
        model.translate(App.Vector(0, 0, gap - reference))
        clearance = model.distToShape(frame)[0]
        screen = model.distToShape(display)[0]
        print(f'{side} {label} + BBL-E, mm: gap {gap:.4f}, display {screen:.4f}, frame {clearance:.4f}', flush=True)
        if socket == MILL_MAX:
            # The old socket with a new header must not be advertised as a drop-in fix.
            assert model.common(frame).Volume > 0
            continue
        assert clearance > 0 and screen > 0
        assert rim_frame.plug_corridor({'mcu': model}).distToShape(frame)[0] > 0
        top = float(doc.Parameters.PCBTop) + gap + 1.0  # nominal nice!nano board
        joints = Part.makeCompound([
            Part.makeCylinder(JOINT_RADIUS, JOINT_HEIGHT, App.Vector(x, -y, top))
            for x, y, _ in pads
        ])
        for part in [display, frame, shape('ActiveFrame')]:
            assert joints.distToShape(part)[0] > 0, (side, 'solder clearance')


if __name__ == '__main__':
    boards = json.loads((ROOT / 'design/solder-boards.json').read_text())
    source = Path(sys.argv[-1]) if sys.argv[-1].endswith('.FCStd') else ROOT / 'mechanical/revI/Flan36.FCStd'
    doc = App.openDocument(str(source.resolve()))
    try:
        for side in ['left', 'right']:
            pads = boards['flan36'][side]['parts']['U1']
            assert all(sorted(board[side]['parts']['U1']) == sorted(pads) for board in boards.values())
            check(doc, side, pads)
    finally:
        App.closeDocument(doc.Name)
