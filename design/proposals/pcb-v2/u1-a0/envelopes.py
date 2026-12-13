"""Generate mechanical studies from package drawings, not vendor models.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from pathlib import Path

import FreeCAD as App
import Part

ROOT = Path(__file__).resolve().parents[4]
OUT = ROOT / 'build/flan-u1-a0'
OUT.mkdir(parents=True, exist_ok=True)
V = App.Vector


def rounded(width, depth, height, z, radius):
    body = Part.makeBox(width, depth, height, V(-width / 2, -depth, z))
    along_y = [e for e in body.Edges if abs(e.Length - depth) < 1e-6]
    return body.makeFillet(radius, along_y)


# Nordic nPM1304-QEAA layout 1.0, QFN 5 x 5 x 0.9 mm plus 0.1 mm for assembly.
pmic = Part.makeBox(5, 5, 1, V(-2.5, -2.5, 0))
pmic = pmic.cut(Part.makeCylinder(.18, .12, V(-1.95, 1.95, .90)))
pmic.exportStep(str(OUT / 'qeaa.step'))

# TI DPY0002A maximum body and 0.05 mm assembly allowance.
esd = Part.makeBox(1.1, .7, .5, V(-.55, -.35, 0))
esd.exportStep(str(OUT / 'dpy.step'))

# SOT1118 maximum plan outline plus 0.1 mm above the 0.65 mm package.
guard = Part.makeBox(2.1, 2.1, .75, V(-1.05, -1.05, 0))
guard = guard.cut(Part.makeCylinder(.12, .08, V(-.65, -.65, .70)))
guard.exportStep(str(OUT / 'sot1118.step'))

# Same Sky UJ20-C-H-G-MSMT-3-P16-TR, pp. 2–3. Y=0 is the mating face.
# Nominal shell, tongue, mounting ears and tails. No contact or spring model.
shell = rounded(8.94, 6.50, 3.16, -1.56, 1.48)
mouth = rounded(8.34, 4.65, 2.56, -1.26, 1.21)
mouth.translate(V(0, .05, 0))
shell = shell.cut(mouth)
tongue = Part.makeBox(6.69, 3.40, .70, V(-3.345, -4.60, -.33))
parts = [shell, tongue]
for side in (-1, 1):
    for pos, length in ((2.10, 1.2), (6.10, .8)):
        # Approximate flanges, with the tab inside its plated slot.
        parts.append(Part.makeBox(1.49, length, .2,
                                  V(4.23 if side == 1 else -5.72, -pos - length/2, 0)))
        parts.append(Part.makeBox(.2, length, .70, V(side*5.62 - .1, -pos - length/2, -.70)))
    # Section A-A: tails extend 0.80 mm past the 6.50 mm shell.
    for x in (.25, .75, 1.25, 1.75, 2.275, 2.525, 3.075, 3.325):
        parts.append(Part.makeBox(.20, .80, .12, V(side*x-.10, -7.30, 0)))
Part.makeCompound(parts).exportStep(str(OUT / 'usb-uj20.step'))
