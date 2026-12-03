#!/usr/bin/env python3
"""Build a local homepage overlay from committed product content; never writes docs/."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]

def git_bytes(ref, path):
    return subprocess.check_output(['git', 'show', ref + ':' + path], cwd=ROOT)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base-ref', default='HEAD', help='Committed homepage to retain, including its saved-design behavior')
    args = parser.parse_args()
    ref = subprocess.check_output(['git', 'rev-parse', args.base_ref + '^{commit}'], cwd=ROOT, text=True).strip()
    html = git_bytes(ref, 'docs/index.html').decode()
    source = ROOT / 'viewer/configurator'
    section = (source / 'home.html').read_text()
    css = (source / 'home.css').read_text()
    nav = '<a href="/configure/">Firmware</a>'
    entry = '<a class="firmware-entry" href="/configure/"><span lang="es">Configurar firmware</span><span lang="en">Configure firmware</span></a>'
    assert html.count('<nav aria-label="Site">') == 1 and html.count('<main>') == 1
    # viewer/home-build.mjs publishes the same section; an older home gets it here
    if 'class="firmware-story"' not in html:
        html = html.replace('<nav aria-label="Site">', '<nav aria-label="Site">' + nav, 1)
        html = html.replace('<a class="resume-design"', entry + '\n<a class="resume-design"', 1)
        html = html.replace('<main>', '<main>\n' + section, 1)
        html = html.replace('</style>', css + '\n</style>', 1)
    else:
        assert section in html and css in html, 'The published section differs from viewer/configurator; rebuild the home'
    out = ROOT / 'build/local-site'
    (out / 'assets').mkdir(parents=True, exist_ok=True)
    # Keep the original engine even if an unrelated working-copy rebuild removed it.
    engines = set(re.findall(r'assets/(home-engine-[a-f0-9]+\.js)', html))
    for name in engines:
        (out / 'assets' / name).write_bytes(git_bytes(ref, 'docs/assets/' + name))
    (out / 'index.html').write_text(html)
    hashes = {str(p.relative_to(ROOT)): hashlib.sha256(p.read_bytes()).hexdigest() for p in (source / 'home.html', source / 'home.css')}
    (out / 'inputs.json').write_text(json.dumps({'baseCommit': ref, 'sources': hashes,
        'outputSha256': hashlib.sha256(html.encode()).hexdigest(),
        'command': f'python3 tools/display_preview/build_site.py --base-ref {ref}',
        'scope': 'Local homepage overlay; existing explorer and downloads preserved. build_browser_site.py packages the browser simulator as static files.'}, indent=2) + '\n')
    print('Local Flan homepage: http://127.0.0.1:8770/')

if __name__ == '__main__':
    main()
