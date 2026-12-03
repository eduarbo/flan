#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Prepare an explicit static-site release locally; never deploy or replace public downloads."""
import hashlib
import json
from pathlib import Path
import shutil
import sys
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'tools'))
from stage_site import selection,missing_references
from firmware_inputs import verify_attestation
source=ROOT/'build/browser-site'
out=ROOT/'build/release-site'
if out.exists() and any(out.iterdir()):raise SystemExit('Use an empty build/release-site; preserve any previous candidate first.')
manifest=json.loads((source/'simulator-build.json').read_text())
for side in ('left','right'):
    receipt=verify_attestation(side,'companions')
    assert manifest['wasm']['modules']['companions-'+side]['firmware_uf2_sha256']==receipt['outputs']['zmk.uf2']
files=set(selection())|{'configure/offline-worker.js','simulator-build.json'}
files.update(url.lstrip('/')+('index.html' if url.endswith('/') else '') for url in manifest['assets'])
# Compatibility URLs redirect into the same configurator; no second demo interface.
files.add('proposals/index.html')
for name in sorted(files):
    src=source/name
    assert src.is_file() and src.resolve().is_relative_to(source.resolve()),name
    target=out/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,target)
missing=missing_references(out)
assert not missing,missing
hashes={p:hashlib.sha256((out/p).read_bytes()).hexdigest() for p in sorted(files)}
receipt={'schema':'flan-release-candidate-1','deployed':False,'physical_acceptance':False,
         'base_commit':manifest['base_commit'],'files':hashes,
         'bytes':sum((out/p).stat().st_size for p in files),
         'firmware_downloads':'existing public files preserved; candidate UF2s are not promoted',
         'configuration_build':'local companion required; simulation is browser-only',
         'command':'python3 tools/display_preview/prepare_release.py'}
(ROOT/'build/release-site.json').write_text(json.dumps(receipt,indent=2)+'\n')
print(f'Prepared {len(files)} files in {out}; not deployed.')
