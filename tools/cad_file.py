#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""The FreeCAD source lives outside git, as an asset of the `cad-files` GitHub release.

mechanical/revI/Flan36.FCStd is about 100 MB of zip that does not compress further: at GitHub's 100 MiB
file limit, and each edit added that much to the repository. design/revI.json records its SHA-256
(fcstd_sha256). Each version is kept under a name with that hash, so a commit names exactly its source,
and Flan36.FCStd is always the newest one, for the links in docs/.

  python3 tools/cad_file.py fetch    put the commit's source in mechanical/revI/ and check its hash
  python3 tools/cad_file.py upload   after adopting an edit, once its commit is pushed (needs `gh` signed in)
"""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
REPO, TAG = 'eduarbo/flan', 'cad-files'
FCSTD = ROOT / 'mechanical/revI/Flan36.FCStd'
LATEST = f'https://github.com/{REPO}/releases/download/{TAG}/Flan36.FCStd'


def expected():
    return json.loads((ROOT / 'design/revI.json').read_text())['fcstd_sha256']


def name(digest):
    return f'Flan36-{digest[:16]}.FCStd'


def digest_of(path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda: f.read(1 << 20), b''):
            h.update(block)
    return h.hexdigest()


def fetch(force=False):
    digest = expected()
    if FCSTD.exists():
        if digest_of(FCSTD) == digest:
            print('FreeCAD source:', name(digest), 'already here')
            return
        if not force:
            sys.exit(f'{FCSTD.relative_to(ROOT)} differs from design/revI.json: keep your edit, or fetch --force to replace it')
    url = f'https://github.com/{REPO}/releases/download/{TAG}/{name(digest)}'
    part = FCSTD.with_suffix('.FCStd.part')
    FCSTD.parent.mkdir(parents=True, exist_ok=True)
    h = hashlib.sha256()
    with urllib.request.urlopen(url, timeout=300) as response, part.open('wb') as out:
        for block in iter(lambda: response.read(1 << 20), b''):
            h.update(block)
            out.write(block)
    if h.hexdigest() != digest:
        part.unlink()
        sys.exit(f'{url} does not match design/revI.json')
    os.replace(part, FCSTD)
    print('FreeCAD source:', name(digest), FCSTD.stat().st_size, 'bytes')


def upload():
    digest = expected()
    assert FCSTD.exists() and digest_of(FCSTD) == digest, f'{FCSTD.relative_to(ROOT)} differs from design/revI.json'
    gh = lambda *args, **kw: subprocess.run(['gh', *args, '--repo', REPO], check=True, text=True, **kw)
    if subprocess.run(['gh', 'release', 'view', TAG, '--repo', REPO], capture_output=True).returncode:
        # Tag this checkout's commit (already pushed), never an older one that would keep old history reachable.
        head = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()
        gh('release', 'create', TAG, '--target', head, '--title', 'FreeCAD source', '--latest=false',
           '--notes', 'The editable FreeCAD assembly of both halves, mechanical/revI/Flan36.FCStd. Flan36.FCStd is the newest; '
                      'the others are earlier versions, named by the start of their SHA-256 (design/revI.json, fcstd_sha256). '
                      'In a checkout: python3 tools/cad_file.py fetch')
    assets = {a['name'] for a in json.loads(gh('release', 'view', TAG, '--json', 'assets', capture_output=True).stdout)['assets']}
    if name(digest) not in assets:
        versioned = FCSTD.with_name(name(digest))
        os.link(FCSTD, versioned)
        try:
            gh('release', 'upload', TAG, str(versioned))
        finally:
            versioned.unlink()
        gh('release', 'upload', TAG, str(FCSTD), '--clobber')
    elif 'Flan36.FCStd' not in assets:
        gh('release', 'upload', TAG, str(FCSTD))
    print('FreeCAD source:', name(digest), '·', LATEST)


if __name__ == '__main__':
    command = sys.argv[1] if len(sys.argv) > 1 else ''
    if command == 'fetch':
        fetch('--force' in sys.argv)
    elif command == 'upload':
        upload()
    else:
        sys.exit(__doc__)
