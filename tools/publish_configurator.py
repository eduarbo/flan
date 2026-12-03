#!/usr/bin/env python3
"""Publish the firmware configurator (/configure/) and the native display previews (/previews/) in docs/.

The static release candidate comes from the display pipeline, built from the committed site:
  node tools/display_preview/build_live.mjs --committed-model
  python3 tools/display_preview/build_site.py --base-ref HEAD
  python3 tools/display_preview/build_browser_site.py --base-ref HEAD
  python3 tools/display_preview/prepare_release.py          (empty build/release-site; checks the firmware attestations)
Every other file of the candidate must already be in docs/ byte for byte, so the candidate is this commit's site plus the
simulator (its /proposals/ redirect and build record serve only the local service). Copies the simulator's files, removes ones a previous release left, and writes validation/configurator-release.json.
Compiling and installing firmware stays on the local service; the published pages simulate in the browser.

usage: python3 tools/publish_configurator.py
SPDX-License-Identifier: GPL-3.0-or-later
"""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
CANDIDATE, DOCS = ROOT / 'build/release-site', ROOT / 'docs'
OWN = ('configure/', 'previews/')     # what the simulator alone serves; its local-only redirect and build record stay out


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    receipt = json.loads((ROOT / 'build/release-site.json').read_text())
    head = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()
    assert receipt['base_commit'] == head, 'Rebuild the candidate from this commit'
    simulator = json.loads((CANDIDATE / 'simulator-build.json').read_text())
    # Nothing published may name a folder of this computer (assert messages, build paths): checked before copying.
    local = {str(Path.home()), str(ROOT), '/private/var/folders/', '/Volumes/'}
    leaks = sorted(n for n in receipt['files'] if n.startswith(OWN)
                   and any(folder.encode() in (CANDIDATE / n).read_bytes() for folder in local))
    if leaks:
        raise SystemExit(f'publish_configurator: these files name a local folder: {leaks}')
    published, kept = {}, 0
    for name, digest in receipt['files'].items():
        source = CANDIDATE / name
        assert sha(source) == digest, name
        if name.startswith(OWN):
            target = DOCS / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, target)
            published[name] = digest
        elif name not in ('proposals/index.html', 'simulator-build.json'):
            assert (DOCS / name).is_file() and sha(DOCS / name) == digest, (name, 'differs from docs/; rebuild the candidate')
            kept += 1
    removed = []
    for own in OWN:
        for path in sorted((DOCS / own).rglob('*')):
            name = path.relative_to(DOCS).as_posix()
            if path.is_file() and name not in published:
                path.unlink()
                removed.append(name)
    for directory in sorted((p for own in OWN for p in (DOCS / own).rglob('*') if p.is_dir()), reverse=True):
        if not any(directory.iterdir()):
            directory.rmdir()
    # a list of {path, sha256}: a file name next to its hash reads like a credential to secret scanners
    out = {'schema': 'flan-configurator-release-1', 'base_commit': head,
           'files': [{'path': n, 'sha256': d} for n, d in published.items()], 'bytes': sum((DOCS / n).stat().st_size for n in published),
           'unchanged_site_files': kept, 'removed': removed,
           'firmware_uf2_sha256': {side: simulator['wasm']['modules'][f'companions-{side}']['firmware_uf2_sha256'] for side in ('left', 'right')},
           'candidate': {'path': 'build/release-site.json', 'sha256': sha(ROOT / 'build/release-site.json'),
                         'physical_acceptance': receipt['physical_acceptance'], 'configuration_build': receipt['configuration_build']},
           'command': 'python3 tools/publish_configurator.py'}
    (ROOT / 'validation/configurator-release.json').write_text(json.dumps(out, indent=2) + '\n')
    print(f'Published {len(published)} simulator files ({out["bytes"] / 1048576:.1f} MiB); {kept} site files unchanged; removed {len(removed)}.')


if __name__ == '__main__':
    main()
