#!/usr/bin/env python3
"""Reject malformed selections, changed downloads and experimental publication."""
# SPDX-License-Identifier: GPL-3.0-or-later
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
from urllib.request import urlopen
from urllib.error import HTTPError

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
from firmware_configuration import DESIGNS, validate, identifier, directory
from firmware_customization import defaults, default_layers
from firmware_jobs import verified_files


SITE = os.environ.get('FLAN36_PREVIEW_URL', 'http://127.0.0.1:8770')


def main():
    # The pair check_configuration.cjs builds: Luna dark on the left, Nutria light on the right.
    config = {'schema':'flan-firmware-5','keyboard':'flan36','keymap':'classic','layers':default_layers('classic'),'left':{'design':2,'theme':'dark'},'right':{'design':9,'theme':'light'},'settings':defaults('classic'),'bindings':[]}
    themes = ('dark', 'light')
    for left in range(DESIGNS):
        for right in range(DESIGNS):
            for a in themes:
                for b in themes:
                    assert validate(dict(config, left={'design':left,'theme':a}, right={'design':right,'theme':b}))
    for bad in (dict(config, battery=100), dict(config, left=2), dict(config, right={'design':DESIGNS,'theme':'dark'}), dict(config, left={'design':2,'theme':'auto'}), dict(config, theme='dark'), dict(config, keyboard='flan48')):
        try:
            validate(bad)
            raise AssertionError('Accepted invalid configuration')
        except ValueError:
            pass
    job_id = identifier(config)
    root = directory(config)
    manifest = verified_files(job_id)
    file = root / 'export/flan36-left.uf2'
    before = file.read_bytes()
    try:
        changed = bytearray(before); changed[0] ^= 1; file.write_bytes(changed)
        try:
            verified_files(job_id)
            raise AssertionError('Accepted changed artifact')
        except ValueError:
            pass
        try:
            urlopen(f'{SITE}/api/firmware-build/{job_id}/flan36-left.uf2')
            raise AssertionError('Served changed artifact')
        except HTTPError as error:
            assert error.code == 404
        with urlopen(f'{SITE}/api/firmware-build/{job_id}') as response:
            assert json.load(response)['stage'] == 'failed'
    finally:
        file.write_bytes(before)
        assert hashlib.sha256(file.read_bytes()).hexdigest() == manifest['files']['flan36-left.uf2']
    verified_files(job_id)
    with urlopen(f'{SITE}/api/firmware-build/{job_id}/flan36-left.uf2') as response:
        assert hashlib.sha256(response.read()).hexdigest() == manifest['files']['flan36-left.uf2']
    baseline = json.loads((ROOT / 'build/display-preview/all-designs-baseline.json').read_text())['published']
    command = [sys.executable, str(ROOT / 'tools/check_firmware.py'), '--profile', 'configured',
               '--configuration', str(root / 'configuration.json'), '--zephyr', os.environ['FLAN36_ZMK_WORKSPACE'] + '/zephyr', '--publish']
    result = subprocess.run(command, capture_output=True, text=True)
    assert result.returncode != 0 and 'local-only' in result.stderr
    for name, expected in baseline.items():
        assert hashlib.sha256((ROOT / name).read_bytes()).hexdigest() == expected
    report = {'pass': True, 'configurations_validated': (DESIGNS * len(themes)) ** 2, 'tamper_rejected_and_restored': True,
              'publication_rejected': True, 'published_artifacts_unchanged': len(baseline)}
    (ROOT / 'build/display-preview/configuration-binding-check.json').write_text(json.dumps(report, indent=2) + '\n')
    print('PASS: schema, tamper rejection/restoration and local-only publication boundary')


if __name__ == '__main__':
    main()
