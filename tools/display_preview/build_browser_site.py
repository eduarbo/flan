#!/usr/bin/env python3
"""Package the local site and simulator as ordinary static files, without a renderer API."""
# SPDX-License-Identifier: GPL-3.0-or-later
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tarfile

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base-ref', default='HEAD')
    args = parser.parse_args()
    ref = subprocess.check_output(['git', 'rev-parse', args.base_ref + '^{commit}'], cwd=ROOT, text=True).strip()
    local = ROOT / 'build/local-site'; live = ROOT / 'build/display-preview/live'
    wasm = ROOT / 'build/display-preview/wasm'; out = ROOT / 'build/browser-site'
    assert json.loads((local / 'inputs.json').read_text())['baseCommit'] == ref, 'Regenerate build_site.py with the same base'
    out.mkdir(parents=True, exist_ok=True)
    process = subprocess.Popen(['git', 'archive', ref, 'docs'], cwd=ROOT, stdout=subprocess.PIPE)
    with tarfile.open(fileobj=process.stdout, mode='r|') as archive:
        for entry in archive:
            assert entry.name == 'docs' or entry.name.startswith('docs/')
            target = out / Path(entry.name).relative_to('docs')
            assert target.resolve().is_relative_to(out.resolve())
            if entry.isdir(): target.mkdir(parents=True, exist_ok=True)
            else:
                assert entry.isfile(), 'Unexpected archive member'
                target.parent.mkdir(parents=True, exist_ok=True)
                with archive.extractfile(entry) as src, target.open('wb') as dst: shutil.copyfileobj(src, dst)
    process.stdout.close(); assert process.wait() == 0
    # Files built outside git (tools/stage_site.py BUILT) come from docs/, checked against their receipt.
    import sys; sys.path.insert(0, str(ROOT / 'tools'))
    from offline_zip import expected
    from stage_site import BUILT
    assert BUILT == ['explore/offline.zip'], BUILT
    digest, size = expected(); data = (ROOT / 'docs' / BUILT[0]).read_bytes()
    assert len(data) == size and hashlib.sha256(data).hexdigest() == digest, 'docs/explore/offline.zip differs from its receipt: run tools/offline_zip.py fetch'
    (out / BUILT[0]).write_bytes(data)
    (out / 'index.html').write_text((local / 'index.html').read_text().replace('/configure/previews/', '/previews/'))
    configure = out / 'configure'; (configure / 'wasm').mkdir(parents=True, exist_ok=True)
    # One configurator; the former demo URL is a redirect only.
    for name in ('index.html', 'demo.html', 'configure.js', 'wasm-worker.js'): shutil.copyfile(live / name, configure / name)
    for name in ('site.css', 'configure.css'): shutil.copyfile(HERE / 'live' / name, configure / name)
    # Each deploy names its own code, so no browser runs a configure.js or stylesheet cached from an older one.
    page = (configure / 'index.html').read_text()
    for name in ('configure.js', 'site.css', 'configure.css'):
        assert page.count(f'"./{name}"') == 1, name
        page = page.replace(f'"./{name}"', f'"./{name}?v={hashlib.sha256((configure / name).read_bytes()).hexdigest()[:12]}"')
    (configure / 'index.html').write_text(page)
    for name in ('app.js','style.css'):
        (configure / name).unlink(missing_ok=True)
    # Stock stays available to the parity checker; the active UI/cache uses companions.
    for profile in ('companions', 'stock'):
        for side in ('left', 'right'):
            for ext in ('mjs', 'wasm'): shutil.copyfile(wasm / f'{profile}-{side}.{ext}', configure / 'wasm' / f'{profile}-{side}.{ext}')
    for ext in ('mjs', 'wasm'): shutil.copyfile(wasm / f'keymap-eduarbo.{ext}', configure / 'wasm' / f'keymap-eduarbo.{ext}')
    (out / 'previews').mkdir(exist_ok=True)
    for old in (out / 'previews').glob('*.png'):
        if old.name.split('-')[0] in ('9','17','18'):old.unlink()
    for design in [i for i in range(31) if i not in (9,17,18)]:
        for side in ('left', 'right'):
            for theme in ('light', 'dark'):
                name = f'{design}-{side}-{theme}.png'
                shutil.copyfile(ROOT / 'build/display-preview' / ('ported-' + name), out / 'previews' / name)
    studies = configure / 'studies'; studies.mkdir(exist_ok=True)
    source = out / 'proposals'
    for old in studies.glob('*.png'):
        if not (source / old.name).exists(): old.unlink()
    for name in ['studies.js', 'studies.wasm', 'manifest.json'] + [p.name for p in source.glob('*.png')]:
        shutil.copyfile(source / name, studies / name)
    # Old JS-only character sheets are not used by the shared-C configurator.
    for url in json.loads((live / 'companion-assets.json').read_text()):
        target = configure / url.lstrip('/')
        assert target.resolve().is_relative_to(configure.resolve())
        target.unlink(missing_ok=True)
    # Only simulator assets are retained offline; no firmware downloads or API responses.
    assets = ['/configure/', '/configure/demo.html', '/configure/configure.js', '/configure/wasm-worker.js',
              '/configure/site.css', '/configure/configure.css']
    # Historical study modules stay available to local parity checks. Every active
    # design now uses companions, so do not cache or release those duplicate assets.
    assets += ['/configure/wasm/' + p.name for p in sorted((configure / 'wasm').iterdir()) if not p.name.startswith('stock-')]
    assets += ['/previews/' + p.name for p in sorted((out / 'previews').iterdir())]
    # Only what /configure/ loads: the home page's model packs belong to the Demo, which this site redirects, and a
    # precached file that a later home build removes would make the worker's install fail for every visitor.
    assets += ['/assets/fonts/' + name for name in ('Fraunces-latin.woff2', 'Inter-latin.woff2', 'JetBrainsMono-latin.woff2')] + ['/favicon.ico']
    hashes = {url: hashlib.sha256((out / url.lstrip('/') / 'index.html' if url.endswith('/') else out / url.lstrip('/')).read_bytes()).hexdigest() for url in assets}
    version = hashlib.sha256(json.dumps(hashes, sort_keys=True).encode() + (HERE / 'live/offline-worker.js').read_bytes()).hexdigest()[:20]
    sw = (HERE / 'live/offline-worker.js').read_text().replace('__CACHE_VERSION__', json.dumps(version)).replace('__CACHE_ASSETS__', json.dumps(assets))
    (configure / 'offline-worker.js').write_text(sw)
    (out / 'simulator-build.json').write_text(json.dumps({'schema': 'flan-static-simulator-1', 'base_commit': ref,
        'assets': hashes, 'offline_version': version, 'offline_asset_bytes': sum((out / u.lstrip('/') / 'index.html' if u.endswith('/') else out / u.lstrip('/')).stat().st_size for u in assets),
        'wasm': json.loads((wasm / 'manifest.json').read_text()),
        'keymap_wasm': json.loads((wasm / 'keymap-manifest.json').read_text()),
        'command': f'python3 tools/display_preview/build_browser_site.py --base-ref {ref}'}, indent=2) + '\n')
    print('Static browser simulator:', out, flush=True)


if __name__ == '__main__':
    main()
