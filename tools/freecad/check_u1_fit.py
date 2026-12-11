"""Check the proposed U1 stack against both Flan36 halves, without changing the CAD.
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
    reference = float(doc.Parameters.MCUBottom) - float(doc.Parameters.PCBTop)
    assert len(pads) == 24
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
    boards = json.loads((ROOT / 'design/solder-boards.json').read_text())['flan36']
    doc = App.openDocument(str(ROOT / 'mechanical/revI/Flan36.FCStd'))
    try:
        for side in ['left', 'right']:
            check(doc, side, boards[side]['parts']['U1'])
    finally:
        App.closeDocument(doc.Name)
