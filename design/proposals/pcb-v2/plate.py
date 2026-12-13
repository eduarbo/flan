"""Can the structural plate lift straight up with switches fixed to the PCB?
Use the actual rim STEP and KLP / Choc meshes in the assembly coordinates.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import json
import math

import numpy as np

from mechanical import MECH, ROOT, caps, read_stl, step


def inspect(side):
    plate = step(MECH / f"{side}-case-rim-plate.step")
    face = max(plate.Faces(), key=lambda f: f.Area())
    assert abs(face.Center().z - 7.7) < 0.001 and face.normalAt().z > 0.999
    # Verify the openings are aligned with the *actual* tilted thumb switches.
    holes = [
        ring
        for ring in face.innerWires()
        if len(ring.Edges()) == 4
        and all(
            e.geomType() == "LINE" and abs(e.Length() - 14) < 0.001
            for e in ring.Edges()
        )
    ]
    assert len(holes) == 18
    housing = next(
        e
        for e in json.loads((ROOT / "components/switches.json").read_text())[
            "choc-body"
        ]
        if e["name"] == "Lower_Housing"
    )
    switches = read_stl(ROOT / housing["path"]).reshape(-1, 3) + [0, 0, 5.4]
    results = []
    for key, cap in caps(side):
        x, y = key["x"], -key["y"]
        (hole,) = [
            w for w in holes if math.hypot(w.Center().x - x, w.Center().y - y) < 0.001
        ]
        a = math.radians(key["angle"])
        c, s = math.cos(a), math.sin(a)
        inverse = np.array([[c, -s], [s, c]])
        corners = np.array([[v.X - x, v.Y - y] for v in hole.Vertices()]) @ inverse
        assert np.allclose(abs(corners), 7, atol=0.001), key

        # Find real vertices just outside the opening, in the solid bridge.
        def obstruction(vertices, inverse=inverse, x=x, y=y, ref=key["ref"]):
            widths = np.abs(vertices).max(axis=1)
            order = np.flatnonzero((widths > 7.01) & (widths < 8.4))
            for idx in order[np.argsort(widths[order])[::-1]]:
                px, py = vertices[idx] @ inverse.T + [x, y]
                if plate.isInside((float(px), float(py), 7.6), 1e-5):
                    return widths[idx] - 7
            raise AssertionError(ref)

        body = switches[switches[:, 2] > 7.7, :2]
        tops = cap.reshape(-1, 3)
        assert tops[:, 2].max() > 7.7
        results.append(
            (
                obstruction(body),
                obstruction((tops[tops[:, 2] > 7.7, :2] - [x, y]) @ inverse),
            )
        )
    assert len(results) == 18
    print(
        side,
        len(results),
        "× 14 mm, blocked at housing and keycap · protruding vertices (mm)",
        np.min(results, axis=0).round(3),
    )


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    for hand in ("left", "right"):
        inspect(hand)
