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


# Nordic 4490_483 v1.1, QFN32. Maximum body height plus an allowance for solder.
pmic = Part.makeBox(5, 5, 1, V(-2.5, -2.5, 0))
pmic = pmic.cut(Part.makeCylinder(.18, .12, V(-1.95, 1.95, .90)))
pmic.exportStep(str(OUT / 'qeaa.step'))

# Jing Jin 918-418K2023S40033 rev A0. Y=0 is the mating face.
# Only the case, tongue and four mounting ears. No lead or contact qualification.
shell = rounded(8.94, 6.10, 3.16, -1.56, 1.48)
mouth = rounded(8.40, 5.7, 2.62, -1.29, 1.21)
mouth.translate(V(0, .05, 0))
shell = shell.cut(mouth)
tongue = Part.makeBox(6.46, 5.15, .56, V(-3.23, -5.65, -.26))
parts = [shell, tongue]
for side in (-1, 1):
    for pos, length in ((2.09, 1.2), (6.09, .8)):
        # Approximate flanges, with the tab inside its plated slot.
        parts.append(Part.makeBox(1.41, length, .2,
                                  V(4.23 if side == 1 else -5.64, -pos - length/2, 0)))
        parts.append(Part.makeBox(.2, length, 1.2, V(side*5.54 - .1, -pos - length/2, -1.2)))
Part.makeCompound(parts).exportStep(str(OUT / 'usb-918.step'))
