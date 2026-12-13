"""Compare the exported KiCad STEP with both halves of a saved Flan assembly.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from pathlib import Path
import sys

import FreeCAD as App
import Part

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / "tools/freecad"))
import rim_frame  # Registers the features used by the saved model.
sys.path.insert(0, str(Path(__file__).resolve().parent))
from battery_fit import battery_study, seated_display, check_bay

V = App.Vector
OUT = ROOT / "build/flan-u1-a0"
THICKNESS = 0.8
# Stress the actual 0.70–0.90 mm catalog range, independent of the drawing note.
THICKNESS_TOLERANCE = .10
BBL_TOLERANCE = .254


def check_cutout(step):
    """Fit a square-corner gauge to the real edge, not just the connector STEP."""
    slab = max(step.Solids, key=lambda s: s.Volume)
    mouth = next(s.BoundBox for s in step.Solids if abs(s.BoundBox.XLength - 8.94) < .001)
    # 8.94 + 0.20 shell width, plus another 0.20 to simulate an undersize
    # centered cut. Keep depth nominal. Registration is a separate unknown.
    def gap(width, depth, dx=0, dy=0):
        gauge = Part.makeBox(width, depth, 1.5, V(mouth.Center.x - width/2 + dx,
                                                 mouth.YMax - depth + dy, -.25))
        return slab.distToShape(gauge)[0]
    nominal = gap(8.94, 6.50)
    wide = gap(9.34, 6.50)
    offset = min(gap(9.34, 6.50, dx, -.075) for dx in (-.075, .075))
    print(f"J6 · calibre nominal {nominal:.4f} mm · ancho adverso {wide:.4f} mm"
          f" · desplazamiento de ensayo {offset:.4f} mm", flush=True)
    assert nominal > .19 and wide > .14 and offset > .07
    # Separate sensitivity test. A fixed face at maximum shell length
    # does not model the float allowed by the anchor slots.
    if gap(8.94, 6.80) < .001:
        print("J6 · posible interferencia a 6.80 mm con la boca fija · sin calificar", flush=True)

    # The connector envelope stays at the datasheet coordinates. Check the
    # four tabs against the exported board rather than an idealized drill.
    tabs = [s for s in step.Solids if abs(s.BoundBox.XLength - .20) < .001
            and abs(s.BoundBox.ZLength - .70) < .001
            and abs(abs(s.BoundBox.Center.x - mouth.Center.x) - 5.62) < .001]
    assert len(tabs) == 4
    for depth, tail, shift in ((6.80, .80, .14), (6.20, .60, -.16)):
        clearances = []
        for tab in tabs:
            moved = tab.copy()
            moved.translate(V(0, shift, 0))  # STEP +Y points out of the case
            clearances.append(slab.distToShape(moved)[0])
        body_gap = gap(9.34, depth, dy=shift)
        overlap = depth + tail - shift - 6.91
        assert min(clearances) > .01 and body_gap > .039 and overlap > .049
        print(f"J6 · cuerpo {depth:.2f} · holgura {body_gap:.3f} · patas {min(clearances):.3f}"
              f" · solape teórico {overlap:.3f} mm · solo sensibilidad", flush=True)


def cable_study(side, model, frame, base, display):
    """Sweep a metal plug and an upper-bound overmold through the case opening."""
    usb = next(s for s in model.Solids if abs(s.BoundBox.XLength - 8.94) < 0.001)
    box = usb.BoundBox
    x, y, z = box.Center.x, box.YMax, box.Center.z
    assert abs(box.ZLength - 3.16) < .001
    assert abs(y + 12.68) < .001
    # Section A-A, separate the sixteen tails from nearby pads and tabs.
    tails = [s.BoundBox for s in model.Solids
             if abs(s.BoundBox.XLength - .20) < .001 and abs(s.BoundBox.YLength - .80) < .001
             and abs(s.BoundBox.ZLength - .12) < .001 and abs(s.BoundBox.Center.x - x) < 3.5]
    assert len(tails) == 16 and all(abs(y - t.YMin - 7.30) < .001 for t in tails)
    metal = rim_frame.rounded_y(x - 4.14, x + 4.14, y, -6, z - 1.215, z + 1.215, 1.16)
    # Conservative flush stop. Width and height from USB-IF, corner radius assumed.
    grip = rim_frame.rounded_y(x - 6.175, x + 6.175, y, -6, z - 3.25, z + 3.25, 1.25)
    # Include ±0.254 mm of header height variance and 0.35 mm of service clearance.
    half_z = 3.25 + BBL_TOLERANCE + .35
    cut = rim_frame.rounded_y(x - 6.525, x + 6.525, y - .35, -5,
                              z - half_z, z + half_z, 1.60)
    for name, original in [("frame", frame), ("base", base)]:
        metal_gap = metal.distToShape(original)[0]
        hit = grip.common(original).Volume
        assert metal_gap > 0
        print(f"A0 {side} · {name} · metal {metal_gap:.4f} mm, invasión del plástico {hit:.3f} mm³", flush=True)
        candidate = original.cut(cut)
        assert candidate.isValid() and len(candidate.Solids) == len(original.Solids)
        file = OUT / f"usb-{side}-{name}.step"
        candidate.exportStep(str(file))
        saved = Part.read(str(file))
        assert len(saved.Solids) == len(original.Solids) and abs(saved.Volume - candidate.Volume) < .1
        if name == "frame":
            check_bay(saved, side, display)
        gaps = []
        for delta in (-BBL_TOLERANCE, 0, BBL_TOLERANCE):
            moved = grip.copy()
            moved.translate(V(0, 0, delta))
            gaps.append(moved.distToShape(saved)[0])
        print(f"A0 {side} · {name} con rebaje · mínimo del plástico {min(gaps):.4f} mm", flush=True)
        assert min(gaps) >= .34 and saved.distToShape(usb)[0] > 0

def check(doc, side, step, prefix):
    def shape(name):
        return doc.getObject(side + "_" + name).Shape.copy()

    ref = shape("NanoV2Visual0").BoundBox
    display = seated_display(shape, side)
    frame = shape("RimFrame_talavera")
    # Keep the underside on the original headers. STEP excludes copper and mask.
    pcb = max(step.Solids, key=lambda s: s.Volume).BoundBox
    assert abs(pcb.XLength - ref.XLength) < 0.001 and abs(pcb.YLength - ref.YLength) < 0.001
    assert abs(pcb.XMin) < 0.001 and abs(pcb.YMax) < 0.001
    assert abs(pcb.ZLength - (THICKNESS - .09)) < .001
    assert any(abs(p.Volume - 24.99) < .01 for p in step.Solids), "STEP sin U2"
    assert any(abs(s.BoundBox.Center.x - 7.13) < .001 and abs(s.BoundBox.Center.y + 7.61) < .001
               and abs(s.Volume - .385) < .001 for s in step.Solids), "STEP sin D5"
    assert any(abs(s.BoundBox.Center.x - 6.09) < .001 and abs(s.BoundBox.Center.y + 14.65) < .001
               and abs(s.BoundBox.XLength - 3.2) < .001 for s in step.Solids), "STEP sin Y1"
    assert any(abs(s.BoundBox.Center.x - 14.345) < .001 and abs(s.BoundBox.Center.y + 7.845) < .001
               and abs(s.BoundBox.ZLength - .75) < .001 for s in step.Solids), "STEP sin Q1"
    model = step.copy()
    model.translate(V(ref.XMin, ref.YMax, ref.ZMin + THICKNESS / 2 - pcb.Center.z))
    under = [s for s in model.Solids if s.BoundBox.ZMax < ref.ZMin]
    modules = [s for s in under if s.BoundBox.Center.y < ref.YMax - 17]
    clock = Part.makeCompound([s for s in under if ref.YMax - 17 <= s.BoundBox.Center.y < ref.YMax - 12])
    assert clock.BoundBox.XLength >= 3.2 - 0.001, "STEP sin el cristal"
    assert modules, "STEP sin el modelo 3D de la radio"
    series = [s for s in under if abs(s.BoundBox.Center.y - (ref.YMax - 10.73)) < .08]
    assert len(series) >= 2, "STEP sin las dos resistencias de USB"
    radio = Part.makeCompound(modules)
    m = radio.BoundBox
    assert abs(m.XLength - 10.5) < 0.001 and abs(m.YLength - 15.5) < 0.001
    assert abs(ref.YMax - m.YMin - 32.7) < 0.001
    # Two strips, 12 round pins each. Check actual holes against the carrier centers.
    contacts = doc.getObject(side + "_MCUHeaders").VisualParts[1::2]
    pins = [(s.BoundBox.Center.x, s.BoundBox.Center.y)
            for row in contacts for s in row.Shape.Solids]
    holes = [(ref.XMin + x, ref.YMax - 3.70 - i * 2.54)
             for x in (1.27, 16.51) for i in range(12)]
    assert len(pins) == 24 and all(
        any(abs(x-u) < .001 and abs(y-v) < .001 for u, v in pins) for x, y in holes
    ), "Patrón de taladros y tiras desalineados"
    # The first R11 position left 0.030 mm next to the strip. Check both sides.
    for x, y, width in [(14.10, 9.73, 1.60), (14.18, 7.31, 1.00)]:
        body, = [s for s in under if abs(s.BoundBox.Center.x - ref.XMin - x) < .001
                 and abs(s.BoundBox.Center.y - ref.YMax + y) < .001
                 and abs(s.BoundBox.XLength - width) < .001]
        gap = body.distToShape(shape("MCUHeaders"))[0]
        print(f"A0 {prefix}{side} · {width:g} mm / portapines = {gap:.4f} mm", flush=True)
        assert gap >= .30
    # USB and radio are on the underside. Only the top side moves with board thickness.
    top = Part.makeCompound([s for s in model.Solids if s.BoundBox.ZMin > ref.ZMin + THICKNESS])
    assert any(abs(s.Volume - 24.99) < .01 for s in top.Solids)
    rise = BBL_TOLERANCE + THICKNESS_TOLERANCE
    top.translate(V(0, 0, rise))
    joints = Part.makeCompound([
        Part.makeCylinder(.45, .50, V(x, y, ref.ZMin + THICKNESS + rise))
        for x, y in holes
    ])
    margin = top.distToShape(display)[0]
    solder = min(joints.distToShape(obstacle)[0] for obstacle in (display, frame))
    print(f"A0 {prefix}{side} · tira y PCB altos · pantalla {margin:.4f} mm · soldadura {solder:.4f} mm", flush=True)
    assert margin > .10 and solder > 0
    # Use the entire rectangular envelope, including the antenna and standoff.
    depth = ref.ZMin - m.ZMin
    assert depth >= 2.05
    lower = Part.makeBox(m.XLength, m.YLength, depth, V(m.XMin, m.YMin, m.ZMin))
    antenna = Part.makeBox(m.XLength, 3.8, depth, V(m.XMin, m.YMin, m.ZMin))
    for part in ("Cell_adafruit_1570", "Cell_301230", "MCUHeaders", "NiceView"):
        d = antenna.distToShape(display if part == "NiceView" else shape(part))[0]
        print(f"A0 {prefix}{side} · antena / {part} = {d:.4f} mm", flush=True)
        assert d > 0
    upper = lower.copy()
    upper.translate(V(0, 0, depth + THICKNESS))
    conflict = upper.common(display).Volume
    print(f"A0 {side} · módulo {depth:.4f} mm · arriba invadiría {conflict:.4f} mm³", flush=True)
    assert conflict > 0
    for part in ("Cell_adafruit_1570", "Cell_301230", "MCUHeaders", "MCUSockets"):
        obstacle = shape(part)
        assert clock.distToShape(obstacle)[0] > 0, ("Cristal", part)
        distance = lower.distToShape(obstacle)[0]
        print(f"A0 {side} · margen radio / {part} = {distance:.4f} mm", flush=True)
        assert distance > 0
    base = shape("Case_rim_base")
    for label, other in [
        ("display", display), ("marco", frame), ("base", base),
        ("portapines", shape("MCUHeaders")), ("batería", shape("Cell_adafruit_1570")),
    ]:
        # Restrict the distant case faces before the expensive STEP comparison.
        # A gap below the expansion is exact. Fall back if the minimum lies outside.
        region = model.BoundBox
        region.enlarge(1.)
        near = [f for f in other.Faces if region.intersect(f.BoundBox)] if label == "base" else []
        distance = model.distToShape(Part.makeCompound(near) if near else other)[0]
        if near and distance >= 1.:
            distance = model.distToShape(other)[0]
        print(f"A0 {side} · STEP / {label} = {distance:.4f} mm", flush=True)
        assert distance > 0, label
    frame, base = battery_study(prefix + side, shape, model, BBL_TOLERANCE, frame, base, display)
    cable_study(prefix + side, model, frame, base, display)


if __name__ == "__main__":
    step = Part.read(str(ROOT / "build/flan-u1-a0/u1.step"))
    check_cutout(step)
    paths = [Path(p) for p in sys.argv if p.endswith(".FCStd")]
    for path in paths or [ROOT / "mechanical/revI/Flan36.FCStd"]:
        prefix = "" if path.stem == "Flan36" else path.stem + "-"
        doc = App.openDocument(str(path.resolve()))
        try:
            for side in ("L", "R"):
                check(doc, side, step, prefix)
        finally:
            App.closeDocument(doc.Name)
