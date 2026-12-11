"""Revalidate a previously checked common M2 profile after a U1-only change.

Run via run_macos.py, passing the original installation.json and the
new common-M2 Flan36.FCStd produced by install_u1.py in its own directory.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import json, sys, os, struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools/freecad"))
import install_common_fasteners as m

m.G.showMainWindow()
m.G.getMainWindow().hide()
old = Path(sys.argv[-2]).resolve()
prior = json.loads(old.read_text())
receipt = json.loads((ROOT / "validation/revI-common-fasteners.json").read_text())
source = ROOT / "mechanical/revI/Flan36.FCStd"
out = Path(sys.argv[-1]).resolve()
assert out.name == "Flan36.FCStd" and out.parent != old.parent and out != source
assert not out.with_name("installation.json").exists()
assert all(
    prior[k]
    for k in [
        "saved_reopened",
        "passed",
        "cap_geometry_preserved",
        "unaffected_parts_preserved",
        "configuration_preserved",
    ]
)
assert (
    m.digest(old.with_name("Flan36.FCStd"))
    == prior["output_sha256"]
    == receipt["native"]["candidate_sha256"]
)
assert prior["source_sha256"] == receipt["native"]["source_sha256"]
assert prior["recipe"]["spec_sha256"] == m.digest(m.SPEC)
assert (
    prior["installer_sha256"]
    == receipt["native"]["installer_sha256"]
    == m.digest(m.__file__)
)


def read(p, sha):
    d = m.A.openDocument(str(p))
    d.recompute()
    recipe = json.loads(d.U1Connector.RecipeJSON)
    assert recipe.pop("source_sha256") == sha
    assert not any("Invalid" in o.State for o in d.Objects)
    return d, (
        recipe,
        m.extract(d),
        m.selected_shapes(d),
        {k: v for k, v in m.protected(d).items() if "_K" in k},
    )


d, s = read(source, prior["source_sha256"])
m.A.closeDocument(d.Name)
d, v = read(out, prior["output_sha256"])
for i, (b, a) in enumerate(zip(s, v)):
    assert a == b, (i, [k for k in a if a[k] != b.get(k, False)][:10])
assert json.loads(d.CommonFasteners.RecipeJSON) == prior["recipe"]
for prefix in ["L_", "R_"]:
    for idx in range(1, 6):
        head = d.getObject(prefix + "Head" + str(idx))
        spec = prior["recipe"]["spec"]["head_envelope_mm"]
        assert (
            abs(head.Radius.Value * 2 - spec["diameter"]) < 1e-6
            and abs(head.Height.Value - spec["height"]) < 1e-6
        )
for name, p in prior["recipe"]["pockets"].items():
    o = d.getObject(name)
    assert (o.Radius.Value, o.Height.Value) == (p["radius_mm"], p["height_mm"])
m.say(
    "PASS: matched U1, default and M2 source, configuration, caps and all selected bodies"
)
# Reopen and export both halves with the standard head and solid checks.
halves = m.check(d, out.parent)
m.A.closeDocument(d.Name)


def vertices(path):
    data = path.read_bytes()
    assert len(data) == 84 + struct.unpack_from("<I", data, 80)[0] * 50
    return {
        r[i : i + 3] for r in struct.iter_unpack("<12fH", data[84:]) for i in (3, 6, 9)
    }


for side, row in halves.items():
    before = prior["halves"][side]
    assert (
        row["heads"] == before["heads"]
        and row["valid_connected_print_parts"] == before["valid_connected_print_parts"]
    )
    assert set(row["exports"]) == set(before["exports"])
    for name, part in row["exports"].items():
        orig = before["exports"][name]
        assert abs(orig["volume_mm3"] - part["volume_mm3"]) < 0.001, (name, orig, part)
        if part["stl_sha256"] != orig["stl_sha256"]:
            # A save/reopen may choose a different diagonal across planar faces.
            # Keep the newly checked exports, including their own triangulation.
            file = out.with_name(name + ".stl")
            ref = old.with_name(file.name)
            assert orig["stl_sha256"] == m.digest(ref)
            assert vertices(file) == vertices(ref), name
report = dict(
    source_sha256=m.digest(source),
    output_sha256=m.digest(out),
    installer_sha256=m.digest(__file__),
    recipe=prior["recipe"],
    halves=halves,
    saved_reopened=True,
    unaffected_parts_preserved=True,
    cap_geometry_preserved=True,
    configuration_preserved=True,
    physical_acceptance=False,
    passed=True,
)
out.with_name("installation.json").write_text(json.dumps(report, indent=2) + "\n")
m.say("PASS: all common M2 pocket clearances and print surfaces revalidated")
os._exit(0)
