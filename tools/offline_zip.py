#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""The explorer's offline copy lives outside git, as an asset of the `offline-copy` GitHub release.

viewer/build.mjs writes docs/explore/offline.zip (about 90 MB, incompressible) and records its SHA-256 in
validation/revI-viewer.json; keeping every version in git made the repository grow by that much on each
publication. The asset is named by that hash, so each commit names exactly the copy it was built with.

  python3 tools/offline_zip.py upload   before pushing: upload this build's copy (needs `gh` signed in)
  python3 tools/offline_zip.py fetch    the Pages workflow: download the commit's copy and check its hash
"""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
REPO, TAG = 'eduarbo/flan', 'offline-copy'
ZIP = ROOT / 'docs/explore/offline.zip'


def expected():
    receipt = json.loads((ROOT / 'validation/revI-viewer.json').read_text())['offline_zip']
    assert receipt['path'] == 'docs/explore/offline.zip', receipt['path']
    return receipt['sha256'], receipt['bytes']


def name(digest):
    return f'offline-{digest[:16]}.zip'


def upload():
    digest, size = expected()
    data = ZIP.read_bytes()
    assert len(data) == size and hashlib.sha256(data).hexdigest() == digest, 'docs/explore/offline.zip differs from its receipt: run viewer/build.mjs'
    gh = lambda *args, **kw: subprocess.run(['gh', *args, '--repo', REPO], check=True, text=True, **kw)
    if subprocess.run(['gh', 'release', 'view', TAG, '--repo', REPO], capture_output=True).returncode:
        # Tag this checkout's commit (already pushed), never an older one that would keep old history reachable.
        head = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()
        gh('release', 'create', TAG, '--target', head, '--title', 'Offline explorer', '--latest=false',
           '--notes', 'The 3D explorer as one HTML file, for use without a connection. The site serves it at https://flankbd.com/explore/offline.zip.')
    assets = json.loads(gh('release', 'view', TAG, '--json', 'assets', capture_output=True).stdout)['assets']
    if name(digest) not in {a['name'] for a in assets}:
        with tempfile.TemporaryDirectory() as tmp:
            copy = Path(tmp) / name(digest)
            copy.write_bytes(data)
            gh('release', 'upload', TAG, str(copy))
    # Keep the three newest copies, so a redeploy of a recent commit still finds its own.
    keep = {name(digest)} | {a['name'] for a in sorted(assets, key=lambda a: a['createdAt'], reverse=True)[:2]}
    for asset in assets:
        if asset['name'] not in keep:
            gh('release', 'delete-asset', TAG, asset['name'], '--yes')
    print('offline copy:', name(digest))


def fetch():
    digest, size = expected()
    url = f'https://github.com/{REPO}/releases/download/{TAG}/{name(digest)}'
    with urllib.request.urlopen(url, timeout=300) as response:
        data = response.read()
    assert len(data) == size and hashlib.sha256(data).hexdigest() == digest, f'{url} does not match validation/revI-viewer.json'
    ZIP.parent.mkdir(parents=True, exist_ok=True)
    ZIP.write_bytes(data)
    print('offline copy:', name(digest), len(data), 'bytes')


if __name__ == '__main__':
    {'upload': upload, 'fetch': fetch}[sys.argv[1] if len(sys.argv) > 1 else '']()
