"""Create a standalone inspection model from the checked A0 and Flan36 parts.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from pathlib import Path
import sys

import FreeCAD as App
import Part

ROOT = Path(__file__).resolve().parents[4]
OUT = ROOT / "build/flan-u1-a0"
sys.path.insert(0, str(ROOT / "tools/freecad"))
import rim_frame  # Register the features used by the source document.
sys.path.insert(0, str(Path(__file__).resolve().parent))
from battery_fit import seated_display


def assembly(doc, base, side):
    group = doc.addObject("App::DocumentObjectGroup", "Half" + side)
    group.Label = "Izquierda" if side == "L" else "Derecha"

    def shape(name):
        return base.getObject(side + "_" + name).Shape.copy()

    def add(name, label, solid, visible=True):
        part = doc.addObject("Part::Feature", side + "_" + name)
        part.Label = f"{side} · {label}"
        part.Shape = solid
        # revI overlays both manufacturing coordinate systems in the source file.
        if side == "R":
            part.Placement = App.Placement(App.Vector(125, 0, 0), App.Rotation()).multiply(part.Placement)
        part.Visibility = visible
        group.addObject(part)

    ref = shape("NanoV2Visual0").BoundBox
    board = Part.read(str(OUT / "u1.step"))
    slab = max(board.Solids, key=lambda s: s.Volume).BoundBox
    board.translate(App.Vector(ref.XMin, ref.YMax, ref.ZMin + .40 - slab.Center.z))
    add("U1", "Controladora A0 · sin carga", board)
    for name, label in (("MCUHeaders", "Tiras"),
                        ("MCUSockets", "Zócalos"), ("SlimJST", "J1"),
                        ("SlimDisplaySocket", "J2"), ("NiceView", "Pantalla")):
        body = seated_display(shape, side) if name == "NiceView" else shape(name)
        add(name, label, body, name != "NiceView")
    for name, label in (("cradle", "Cuna"), ("keeper", "Retenedor"), ("max", "PKCELL máxima"),
                        ("lead0-105", "J1 · cable A 105 mm"), ("lead1-105", "J1 · cable B 105 mm"),
                        ("ntc", "NTC · película y fijación"),
                        ("sense0", "J5.2 · masa NTC"), ("sense1", "J5.1 · señal NTC"),
                        ("riser", "Apoyos nominales"),
                        ("tray", "Tapa inferior · 2.75 mm con fijación")):
        add(name.replace("-", "_"), label, Part.read(str(OUT / f"pack-{side}-{name}.step")), name != "tray")
    add("Host", "Flan36 revI", shape("SlimPCBLeadNotch"))
    add("Base", "Base con rebaje", Part.read(str(OUT / f"usb-{side}-base.step")), False)
    add("Frame", "Marco con rebaje", Part.read(str(OUT / f"usb-{side}-frame.step")), False)


if __name__ == "__main__":
    source = App.openDocument(str(ROOT / "mechanical/revI/Flan36.FCStd"))
    target = App.newDocument("U1_A0")
    target.Label = "Flan36 · A0 · Estudio geométrico · No fabricar"
    for side in "LR":
        assembly(target, source, side)
    target.recompute()
    App.closeDocument(source.Name)
    file = OUT / "Flan36-U1-A0.FCStd"
    target.saveAs(str(file))
    App.closeDocument(target.Name)
    saved = App.openDocument(str(file))
    try:
        left = max(p.Shape.BoundBox.XMax for p in saved.HalfL.Group)
        right = min(p.Shape.BoundBox.XMin for p in saved.HalfR.Group)
        assert right - left > 5, (left, right)
        for side in "LR":
            parts = saved.getObject("Half" + side).Group
            assert len(parts) == 19 and all(p.Shape.Solids for p in parts)
            u1 = saved.getObject(side + "_U1").Shape
            cell = saved.getObject(side + "_max").Shape
            assert abs(u1.distToShape(cell)[0] - 1.4862) < .001
            # Check the two supports in the saved assembly, including the mirrored side.
            support = saved.getObject(side + "_riser").Shape
            for name in ("MCUHeaders", "MCUSockets", "keeper"):
                assert support.distToShape(saved.getObject(side + "_" + name).Shape)[0] > .12
            tray = saved.getObject(side + "_tray").Shape
            for i in range(2):
                lead = saved.getObject(f"{side}_lead{i}_105").Shape
                assert lead.distToShape(tray)[0] > .09 and lead.distToShape(cell)[0] < .001
                sensor = saved.getObject(f"{side}_sense{i}").Shape
                assert abs(sensor.distToShape(u1)[0] - .045) < .001
            print(side, len(parts), "piezas · U1 y batería alineadas")
    finally:
        App.closeDocument(saved.Name)
