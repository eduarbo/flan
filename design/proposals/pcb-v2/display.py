"""Finish the carrier from the envelope study, using the existing nice!view.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import json
import tempfile
from pathlib import Path

import numpy as np

from mechanical import OUTPUT, ROOT, block, check_free, mirror, output, read_stl, step

# Rotation about +Z, then translation. J2 contacts point to the outer end.
POSE = {"left": (90, [129.9, -141.0, 0.8]), "right": (-90, [30.1, 19.0, 0.8])}


def finish(folder, hand):
    right = hand == "right"
    blank = step(OUTPUT / f"cad/{hand}-extension.step")
    # Recess the backing. Pass both the header and its 5-pin socket through the end.
    finished = blank.cut(
        mirror(block(155.2, 175.0, 11.15, 24.85, 11.9, 15), right),
        mirror(block(178.8, 182.6, 10.8, 25.2, 1.0, 15), right),
    ).clean()
    assert 0 < finished.Volume() < blank.Volume()
    name = hand + "-extension-lcd"
    saved = output(folder, name, finished)
    angle, offset = POSE[hand]
    parts = json.loads((ROOT / "design/revI.json").read_text())["parts"][
        hand + "-display"
    ]["visuals"]
    assert len(parts) == 7

    def envelope(path):
        p = read_stl(ROOT / path).reshape(-1, 3)
        s = np.sign(angle)
        moved = np.stack([-s * p[:, 1], s * p[:, 0], p[:, 2]], axis=1) + offset
        x0, y0, z0 = np.round(moved.min(axis=0), 4)
        x1, y1, z1 = np.round(moved.max(axis=0), 4)
        return block(x0, x1, -y1, -y0, z0, z1)

    margins = [
        check_free(saved, envelope(item["path"]), item["name"]) for item in parts
    ]
    socket = envelope(f"mechanical/revI/{hand}-display-socket.stl")
    gap = check_free(saved, socket, "display socket", 0.2)
    assert margins[0] == 0 and min(margins[3:5]) >= 0.2
    print(hand, "underside", margins[3], "header", margins[4], "socket", gap)
    return {"rotation": angle, "offset": offset, "socket": gap, "gaps": margins}


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    target = OUTPUT / "display"
    if target.exists():
        raise SystemExit("Preserving existing parts")
    with tempfile.TemporaryDirectory(dir=OUTPUT) as stage:
        dest = Path(stage)
        results = {hand: finish(dest, hand) for hand in POSE}
        (dest / "fit.json").write_text(json.dumps(results, indent=2) + "\n")
        dest.rename(target)
