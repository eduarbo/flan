#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Check that flankbd.com serves a deploy as visitors get it: the plain URLs, no cache-busting query.

Only files named by their content hash may be cached; they live under IMMUTABLE and never change. For
every other page, script and stylesheet the site stages (tools/stage_site.py), plus the offline copy and a
sample of images: the bytes equal the commit's, the response tells browsers to revalidate
(Cache-Control: no-cache) and Cloudflare answered from the origin (DYNAMIC or BYPASS), not its cache.

Cloudflare holds the matching rules for the zone (a Cache Rule "Bypass cache" and a response-header
Transform Rule "Cache-Control: no-cache"), both on the expression this prints with --expression.

  python3 tools/check_live_fresh.py [commit]     after the Pages deploy of that commit (default HEAD);
                                                 count the deploy as live only once this passes
  python3 tools/check_live_fresh.py --expression the Cloudflare rule expression for the mutable files
"""
import hashlib
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
from stage_site import selection, BUILT  # noqa: E402
from offline_zip import expected  # noqa: E402

SITE = 'https://flankbd.com/'
HASHED = re.compile(r'[0-9a-f]{12,}')
# Paths whose every file is named by its hash (checked below); everything else is revalidated.
IMMUTABLE = ['/explore/assets/', '/assets/home-engine-', '/assets/home-common-', '/assets/home-flan', '/assets/home-og-']
MUTABLE_INSIDE = ['/explore/assets/solder/']


def immutable(path):
    path = '/' + path.lstrip('/')
    return any(path.startswith(p) for p in IMMUTABLE) and not any(path.startswith(p) for p in MUTABLE_INSIDE)


def expression():
    path = 'http.request.uri.path'
    inside = f'(starts_with({path}, "{IMMUTABLE[0]}") and not starts_with({path}, "{MUTABLE_INSIDE[0]}"))'
    return 'not (' + ' or '.join([inside] + [f'starts_with({path}, "{p}")' for p in IMMUTABLE[1:]]) + ')'


def fetch(path):
    """Body and headers of one plain URL, as a browser without a cache gets it."""
    curl = ['curl', '-sS', '--max-time', '120', '--retry', '2']
    headers = subprocess.run(curl + ['-D', '-', '-o', '/dev/null', SITE + path], capture_output=True, text=True, check=True).stdout
    body = subprocess.run(curl + [SITE + path], capture_output=True, check=True).stdout
    fields = {k.strip().lower(): v.strip() for k, _, v in (line.partition(':') for line in headers.splitlines()[1:]) if v}
    return body, fields


def main():
    if sys.argv[1:] == ['--expression']:
        print(expression())
        return
    commit = subprocess.check_output(['git', 'rev-parse', (sys.argv[1] if len(sys.argv) > 1 else 'HEAD') + '^{commit}'], cwd=ROOT, text=True).strip()
    files = selection()
    unhashed = [f for f in files if immutable(f) and not HASHED.search(f.rsplit('/', 1)[-1])]
    assert not unhashed, f'Files without a content hash under an immutable path: {unhashed[:5]}'
    staged = [f for f in files if not immutable(f)]
    wanted = [f for f in staged if f.endswith(('.html', '.js', '.mjs', '.css', '.json', '.webmanifest', '.txt', '.wasm', '.svg', '.woff2', '.webp'))]
    wanted += [f for f in staged if f.endswith('.png')][:5] + BUILT
    problems = []
    for name in wanted:
        url = name[:-len('index.html')] if name.endswith('index.html') else name
        body, fields = fetch(url)
        if name in BUILT:
            digest = expected()[0]
        else:
            digest = hashlib.sha256(subprocess.run(['git', 'show', f'{commit}:docs/{name}'], cwd=ROOT, capture_output=True, check=True).stdout).hexdigest()
        if hashlib.sha256(body).hexdigest() != digest:
            problems.append(f'{url or "/"}: served bytes differ from {commit[:7]}')
        if 'no-cache' not in fields.get('cache-control', ''):
            problems.append(f'{url or "/"}: Cache-Control is "{fields.get("cache-control", "")}", not no-cache')
        if fields.get('cf-cache-status', 'DYNAMIC') not in ('DYNAMIC', 'BYPASS'):
            problems.append(f'{url or "/"}: Cloudflare answered {fields["cf-cache-status"]}, from its cache')
    print(f'{len(wanted)} plain URLs checked against {commit[:7]}')
    if problems:
        sys.exit('\n'.join(problems))
    print('Fresh: every checked URL is the deploy, with Cache-Control: no-cache and no Cloudflare cache hit')


if __name__ == '__main__':
    main()
