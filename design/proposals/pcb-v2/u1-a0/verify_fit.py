"""Compare the exported KiCad STEP with the two saved Flan36 assemblies.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from pathlib import Path
import sys

import FreeCAD as App
import Part

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / "tools/freecad"))
import rim_frame  # Registers the features used by the saved model.

V = App.Vector


def check(doc, side, step):
    def shape(name):
        return doc.getObject(side + "_" + name).Shape.copy()

    ref = shape("NanoV2Visual0").BoundBox
    display = shape("NiceView")
    frame = shape("RimFrame_talavera")
    # The STEP body omits copper and mask. Align its midplane to the 1 mm reference.
    pcb = max(step.Solids, key=lambda s: s.Volume).BoundBox
    assert abs(pcb.XLength - ref.XLength) < 0.001 and abs(pcb.YLength - ref.YLength) < 0.001
    assert abs(pcb.XMin) < 0.001 and abs(pcb.YMax) < 0.001
    model = step.copy()
    model.translate(V(ref.XMin, ref.YMax, ref.Center.z - pcb.Center.z))
    under = [s for s in model.Solids if s.BoundBox.ZMax < ref.ZMin]
    modules = [s for s in under if s.BoundBox.Center.y < ref.YMax - 17]
    clock = Part.makeCompound([s for s in under if s.BoundBox.Center.y >= ref.YMax - 17])
    assert clock.BoundBox.XLength >= 3.2 - 0.001, "STEP sin el cristal"
    assert modules, "STEP sin el modelo 3D de la radio"
    radio = Part.makeCompound(modules)
    m = radio.BoundBox
    assert abs(m.XLength - 10.5) < 0.001 and abs(m.YLength - 15.5) < 0.001
    assert abs(ref.YMax - m.YMin - 32.7) < 0.001
    # Use the entire rectangular envelope, including the antenna and standoff.
    depth = ref.ZMin - m.ZMin
    assert depth >= 2.05
    lower = Part.makeBox(m.XLength, m.YLength, depth, V(m.XMin, m.YMin, m.ZMin))
    upper = lower.copy()
    upper.translate(V(0, 0, depth + ref.ZLength))
    conflict = upper.common(display).Volume
    print(f"A0 {side} · módulo {depth:.4f} mm · arriba invadiría {conflict:.4f} mm³", flush=True)
    assert conflict > 0
    for part in ("Cell_adafruit_1570", "Cell_301230", "MCUHeaders", "MCUSockets"):
        obstacle = shape(part)
        assert clock.distToShape(obstacle)[0] > 0, ("Cristal", part)
        distance = lower.distToShape(obstacle)[0]
        print(f"A0 {side} · margen radio / {part} = {distance:.4f} mm", flush=True)
        assert distance > 0
    # Current connector envelope only. The actual A0 USB footprint is undecided.
    usb = rim_frame.as_built({"mcu": shape("NanoV2Visual2")})["mcu"]
    for label, body, other in [
        ("STEP / display", model, display),
        ("STEP / marco", model, frame),
        ("USB de referencia / marco", usb, frame),
        ("entrada del cable / marco", rim_frame.plug_corridor({"mcu": usb}), frame),
    ]:
        distance = body.distToShape(other)[0]
        print(f"A0 {side} · {label} = {distance:.4f} mm", flush=True)
        assert distance > 0, label
    assert model.common(shape("MCUHeaders")).Volume < 0.001, "Interferencia con los pines"
    print(f"A0 {side} · pines sin interferencia nominal", flush=True)


if __name__ == "__main__":
    step = Part.read(str(ROOT / "build/flan-u1-a0/u1.step"))
    doc = App.openDocument(str(ROOT / "mechanical/revI/Flan36.FCStd"))
    try:
        for side in ("L", "R"):
            check(doc, side, step)
    finally:
        App.closeDocument(doc.Name)
