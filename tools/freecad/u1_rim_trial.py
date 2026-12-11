"""Check a local USB relief on a copy of each Talavera Color rim frame.

Run with run_macos.py and a U1 .FCStd path. Writes inspection STEPs to
build/U1/trial only. No edits to the native file, print meshes or web kit.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import hashlib
import json
from pathlib import Path
import sys

import FreeCAD as App
import Part

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools/freecad'))
import rim_frame


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def trial(doc, side, destination):
    def shape(name):
        return doc.getObject(side[0].upper() + '_' + name).Shape.copy()

    original = shape('RimFrame_talavera')
    nano = rim_frame.as_built({'mcu': shape('NanoV2')})['mcu']
    screen = shape('NiceView')
    cx = nano.BoundBox.Center.x
    # Local underside only. Stay clear of the display ledges at x = ±5.
    tool = rim_frame.box(cx - 4.80, cx + 4.80, -15.6, -13.5, 11.3, 11.85)
    removed = original.common(tool)
    assert removed.Volume > 0 and abs(removed.BoundBox.ZMin - 11.5) < 1e-5
    assert removed.distToShape(screen)[0] > .5
    cut = original.cut(tool)
    assert cut.isValid() and len(cut.Solids) == 1
    cut.exportStep(str(destination))
    trial_frame = Part.read(str(destination))
    assert trial_frame.isValid() and len(trial_frame.Solids) == 1
    assert abs(original.Volume - removed.Volume - trial_frame.Volume) < .001
    results = []
    for dz in [-.254, 0, .254]:
        model = nano.copy()
        model.translate(App.Vector(0, 0, dz))
        before = original.common(model).Volume
        assert (before > .001) == (dz > 0)
        clearance = trial_frame.distToShape(model)[0]
        plug = rim_frame.plug_corridor({'mcu': model}).distToShape(trial_frame)[0]
        assert clearance > 0 and plug > 0
        results.append(dict(bbl_offset_mm=dz, original_intersection_mm3=round(before, 4),
                            trial_frame_gap_mm=round(clearance, 4), plug_gap_mm=round(plug, 4)))
    print(side, results, flush=True)
    return dict(step=destination.name, sha256=digest(destination), removed_mm3=round(removed.Volume, 4),
                checks=results)


if __name__ == '__main__':
    src = Path(sys.argv[-1]).resolve()
    assert src.suffix == '.FCStd'
    folder = ROOT / 'build/U1/trial' / src.stem
    folder.mkdir(parents=True, exist_ok=False)
    report = dict(source_sha256=digest(src), checker_sha256=digest(Path(__file__)),
                  frame='Talavera Color rim', physical_acceptance=False, production=False)
    doc = App.openDocument(str(src))
    try:
        assert doc.U1Connector
        for side in ('left', 'right'):
            report[side] = trial(doc, side, folder / (side + '-talavera-trial.step'))
    finally:
        App.closeDocument(doc.Name)
    assert report['source_sha256'] == digest(src)
    (folder / 'check.json').write_text(json.dumps(report, indent=2) + '\n')
