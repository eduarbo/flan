"""Fit Samtec U1 connectors to a copy of the current Flan36 source.

python3 tools/freecad/run_macos.py tools/freecad/install_u1.py SOURCE.FCStd OUTPUT.FCStd
The original and previously saved outputs are protected. Dimensions in mm.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import hashlib
import json
import os
from pathlib import Path
import sys

import FreeCAD as A
import FreeCADGui as G
import Part

ROOT = Path(__file__).resolve().parents[2]
V = A.Vector
# Catalog drawings linked in docs/parts.md. Use inch dimensions throughout.
PITCH, SL, BBL, BODY, LIP = [25.4 * x for x in (.100, .083, .070, .050, .010)]
POST, PIN_R, TAIL, TAIL_R = [25.4 * x for x in (.105, .009, .082, .0145)]
GAP = SL + BBL
METAL = (.78, .60, .26)


def post(radius, lo, hi, y):
    return Part.makeCylinder(radius, hi - lo, V(0, y, lo))


def strips():
    """One SL-19 row and one BBL-E row relative to the same main PCB datum."""
    ys = [-i * PITCH for i in range(12)]
    def carrier(top, radius):
        bar = Part.makeBox(PITCH, 12 * PITCH, BODY, V(-BODY, ys[-1] - BODY, top - BODY))
        return bar.cut([post(radius, top - BODY - .1, top + .1, y) for y in ys])

    socket = carrier(SL - LIP, .66)
    header = carrier(GAP, PIN_R)
    # The nano visual has raised ENIG pad graphics. Relieve only that artwork
    # at the carrier interface so the nominal board plane stays the datum.
    header = header.cut([post(.94, GAP - .045, GAP + .1, y) for y in ys])
    sleeves, pins = [], []
    for y in ys:
        # Model the hollow tail and insertion bore, not the spring or its force.
        shell = post(TAIL_R, -TAIL, 0, y).fuse(post(.66, 0, SL - LIP, y))
        shell = shell.fuse(post(.915, SL - LIP, SL, y))
        sleeves.append(shell.cut(post(.255, SL - 3.56, SL + .1, y)))
        pin = post(PIN_R, SL - POST, GAP + 1.30, y)  # 1 mm PCB + trimmed 0.30 mm
        pins.append(pin.fuse(post(.89, SL, GAP - BODY, y)))
    return ((socket, Part.makeCompound(sleeves)), (header, Part.makeCompound(pins)))


def install(doc, side, pads):
    prefix = side[0].upper() + '_'
    history = doc.getObject(prefix + 'Construction')
    half = doc.getObject(prefix + 'Half')
    socket = doc.getObject(prefix + 'MCUSockets')
    # The first build retired the optional printed riser. Keep its editable
    # history but exclude it from installed assemblies, as in the print kit.
    riser = doc.getObject(prefix + 'Riser')
    riser.addProperty('App::PropertyBool', 'ReferenceOnly', 'Flan36')
    riser.ReferenceOnly = True
    riser.Label = prefix + 'Legacy riser · incompatible with U1 strips'
    riser.Visibility = False
    riser.PrototypePrintable = False
    for old in socket.Links:
        old.Visibility = False
    header = doc.addObject('Part::Compound', prefix + 'MCUHeaders')
    half.addObject(header)
    for typ, key, value in [('String', 'Layer', 'mcu'), ('String', 'PartID', side + '-mcu-headers'),
                            ('Bool', 'PrototypePrintable', False), ('String', 'ModelStatus', socket.ModelStatus)]:
        header.addProperty('App::Property' + typ, key, 'Flan36')
        setattr(header, key, value)
    rows = sorted({x for x, _, _ in pads})
    assert len(rows) == 2 and abs(rows[1] - rows[0] - 6 * PITCH) < 1e-6
    geometry = strips()
    for idx, (parent, name, color) in enumerate(((socket, 'SL-19', (.20, .28, .34)),
                                                 (header, 'BBL-E', (.105, .125, .14)))):
        parent.Label = prefix + 'U1 · Samtec ' + name + ' · 2 × 12'
        parent.addProperty('App::PropertyLinkList', 'VisualParts', 'Flan36')
        children, colors = [], []
        for row, x in enumerate(rows):
            ys = sorted(y for px, y, _ in pads if px == x)
            assert len(ys) == 12 and all(abs(y - ys[0] - i * PITCH) < 1e-6 for i, y in enumerate(ys))
            for j, shape in enumerate(geometry[idx]):
                obj = doc.addObject('Part::Feature', parent.Name + ('Body' if not j else 'Contacts') + str(row))
                history.addObject(obj)
                obj.Shape = shape.copy()
                obj.Placement.Base = V(x, -ys[0], float(doc.Parameters.PCBTop))
                obj.setExpression('Placement.Base.y', f'-{ys[0] - float(doc.Parameters.MCUShiftY)} mm - Parameters.MCUShiftY')
                obj.setExpression('Placement.Base.z', 'Parameters.PCBTop' if not idx else f'U1Connector.BoardBottom - {GAP} mm')
                obj.ViewObject.ShapeColor = METAL if j else color
                obj.Visibility = False
                children.append(obj)
                colors.extend([METAL if j else color] * len(shape.Faces))
        parent.Links = children
        parent.VisualParts = children
        doc.recompute([parent])
        assert len(parent.Shape.Solids) == 26 and parent.Shape.isValid()
        parent.ViewObject.DiffuseColor = colors
        parent.Visibility = True
    doc.getObject(prefix + 'NanoV2').Visibility = True


def main(source, output):
    assert source != output and source.is_file() and not output.exists()
    G.showMainWindow()
    G.getMainWindow().hide()
    pads = json.loads((ROOT / 'design/solder-boards.json').read_text())['flan36']
    doc = A.openDocument(str(source))
    assert doc.getObject('RimFrame') and not doc.getObject('U1Connector')
    assert abs(float(doc.Parameters.MCUBottom) - 9.28) < 1e-6
    # The printed USB tools and archived riser use the prototype MCUBottom.
    # Leave that datum and the printed solids alone. Set the installed PCB
    # underside from the main PCB and the two mating connector heights.
    recipe = doc.addObject('App::FeaturePython', 'U1Connector')
    for key, value in [('SocketHeight', SL), ('HeaderHeight', BBL), ('BoardBottom', float(doc.Parameters.PCBTop) + GAP)]:
        recipe.addProperty('App::PropertyLength', key, 'U1')
        setattr(recipe, key, value)
    recipe.setExpression('BoardBottom', 'Parameters.PCBTop + SocketHeight + HeaderHeight')
    for side in ('left', 'right'):
        nano = doc.getObject(side[0].upper() + '_NanoV2')
        for child in nano.VisualParts:
            child.setExpression('Placement.Base.z', 'U1Connector.BoardBottom')
        install(doc, side, pads[side]['parts']['U1'])
    recipe.addProperty('App::PropertyString', 'RecipeJSON', 'Flan36')
    recipe.RecipeJSON = json.dumps(dict(source_sha256=hashlib.sha256(source.read_bytes()).hexdigest(),
        socket='Samtec SL-112-G-19', header='Samtec BBL-112-G-E', pitch_mm=PITCH,
        gap_mm=GAP, mating_post_mm=POST, trimmed_tail_mm=.30, physical_acceptance=False))
    doc.recompute()
    assert abs(float(recipe.BoardBottom) - float(doc.Parameters.PCBTop) - GAP) < 1e-7
    for prefix in ('L_', 'R_'):
        pcb = doc.getObject(prefix + 'NanoV2Visual0')
        assert abs(pcb.Shape.BoundBox.ZMin - float(recipe.BoardBottom)) < 1e-6
    assert not [o.Name for o in doc.Objects if 'Invalid' in o.State]
    doc.saveAs(str(output))
    A.closeDocument(doc.Name)
    print('Saved U1 candidate', output, file=sys.__stdout__, flush=True)


if __name__ == '__main__':
    main(*[Path(arg).resolve() for arg in sys.argv[-2:]])
    os._exit(0)
