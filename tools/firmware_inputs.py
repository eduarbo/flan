#!/usr/bin/env python3
"""Bind clean, pinned build inputs to actual compiled firmware outputs.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def sources(profile="stock"):
    assert profile in ("stock", "companions", "configured"), profile
    paths = list((ROOT / 'firmware/config').rglob('*'))
    if profile in ('companions', 'configured'):
        paths += list((ROOT / 'firmware/display').rglob('*'))
        # Bind every recursively included local atlas, so new art cannot fall outside
        # the UF2 receipt merely because a hand-maintained list missed its filename.
        pending=[p for p in paths if p.is_file() and p.suffix in ('.c','.h','.inc')]
        seen={p.resolve() for p in pending}
        while pending:
            source=pending.pop()
            for name in re.findall(r'^\s*#include\s+"([^"\n]+)"',source.read_text(),re.M):
                included=(source.parent/name).resolve()
                if included in seen or not included.is_file():continue
                try:included.relative_to(ROOT)
                except ValueError:continue
                seen.add(included);paths.append(included)
                if included.suffix in ('.c','.h','.inc'):pending.append(included)
    if profile == 'configured':
        paths += list((ROOT / 'firmware/keymaps').rglob('*'))
        # Bind the local revI module and its shared radio, deadlines and display code.
        v1 = ROOT / 'firmware/v1'
        paths += [v1 / name for name in ('CMakeLists.txt', 'zephyr/module.yml', 'mode.c', 'mode.h',
                                        'power.c', 'power.h', 'still.c', 'screen.c', 'tick.h')]
        paths += list((v1 / 'dts').rglob('*.yaml'))
        common = ROOT / 'design/proposals/pcb-v2/u1-a0/firmware'
        paths += [common / name for name in ('deadline.cmake', 'deadline.c', 'host.c', 'host_policy.h',
                                            'idle.c', 'matrix.h', 'radio.c', 'rows.h', 'turn.h')]
        paths += [ROOT / 'tools/keymap_profiles.py', ROOT / 'tools/firmware_customization.py', ROOT / 'tools/keyboard_sizes.py']
        paths += [ROOT / p for p in ('tools/firmware_configuration.py', 'tools/display_preview/build.py',
                  'tools/display_preview/ported_host.c', 'tools/display_preview/verify_configuration.py')]
        paths += list((ROOT / 'tools/display_preview/stubs').rglob('*'))
    paths += [ROOT / p for p in ('design/layout.json', 'design/pinmap.json', 'design/key-order.json', 'design/variants.json',
        'firmware/west-frozen.yml', 'firmware/dependencies.json', 'tools/build_firmware.sh',
        'tools/firmware_inputs.py', 'tools/check_firmware.py')]
    return {str(p.relative_to(ROOT)): sha(p) for p in sorted(paths) if p.is_file()}


def overlay_text(target, side):
    """The extra devicetree prepared for one half of a configured build; empty when there is none."""
    path = target / f'{side}.overlay'
    return path.read_text() if path.exists() else ''


def source_records(profile="stock"):
    # Explicit fields keep public file checksums distinct from credential fields.
    return [{'path': path, 'sha256': digest} for path, digest in sources(profile).items()]


def capture(profile="stock"):
    workspace = Path(os.environ['FLAN36_ZMK_WORKSPACE']).resolve()
    west = os.environ.get('FLAN36_WEST', 'west')
    active = subprocess.check_output([west, 'list', '-f', '{name}\t{path}'], cwd=workspace, text=True)
    pins = {p['name']: p for p in json.loads((ROOT / 'firmware/dependencies.json').read_text())}
    dependencies = {}
    for line in active.strip().splitlines():
        name, rel = line.split('\t'); expected = pins[name]
        assert rel == expected['path'], (name, 'unexpected dependency path')
        directory = workspace / rel
        head = subprocess.check_output(['git', '-C', str(directory), 'rev-parse', 'HEAD'], text=True).strip()
        assert head == expected['revision'], (name, 'dependency revision differs')
        assert not subprocess.check_output(['git', '-C', str(directory), 'status', '--porcelain']), (name, 'dirty dependency')
        dependencies[name] = {'path': rel, 'revision': head, 'clean': True}
    assert {'manifest','zephyr','cmsis','hal_nordic','lvgl','tinycrypt'} <= dependencies.keys()
    prefix = os.environ['CROSS_COMPILE']
    compiler = Path(prefix + 'gcc')
    # This is the verified compiler used for the distributed candidates.
    assert sha(compiler) == '7528680ad6078c1d2dd67a414fca656e5d78e56e7bc31f422a849bb15a7db04a', 'Unqualified compiler'
    toolchain = {name: sha(prefix + name) for name in ('gcc','as','ld','objcopy')}
    for name in ('cc1','libgcc.a','libc.a'):
        option = '-print-prog-name=' if name == 'cc1' else '-print-file-name='
        path = subprocess.check_output([str(compiler), option + name], text=True).strip()
        toolchain[name] = sha(path)
    toolchain['version'] = subprocess.check_output([str(compiler),'--version'], text=True).splitlines()[0]
    for name in ('cmake','ninja'):
        toolchain[name + '_version'] = subprocess.check_output([name,'--version'], text=True).splitlines()[0]
    result = {'sources': source_records(profile), 'dependencies': dependencies, 'toolchain': toolchain}
    if profile == 'configured':
        from firmware_configuration import read, directory, overlay, devicetree
        configuration = read()
        for side in ('left', 'right'):
            assert (directory(configuration) / f'{side}.conf').read_text() == overlay(configuration, side)
            assert overlay_text(directory(configuration), side) == devicetree(configuration, side)
        if configuration['schema'] in ('flan-firmware-3', 'flan-firmware-4', 'flan-firmware-5'):
            from firmware_customization import keymap_source
            assert (directory(configuration)/'custom.keymap').read_text() == keymap_source(configuration)
        result['configuration'] = configuration
    return result


def build_directory(variant, profile="stock"):
    assert profile in ("stock", "companions", "configured"), profile
    if profile == 'configured':
        from firmware_configuration import directory
        assert variant in ('left', 'right'), variant
        return directory() / 'firmware' / variant
    return ROOT / 'build' / ('firmware-' + (profile + '-' if profile != 'stock' else '') + variant)


def outputs(variant, profile="stock"):
    directory = build_directory(variant, profile) / 'zephyr'
    names = ('zmk.uf2','zephyr.dts','.config') + (('zmk.elf',) if profile == 'configured' else ())
    return {name: sha(directory / name) for name in names}


def verify_attestation(variant, profile="stock"):
    receipt = build_directory(variant, profile) / 'build-attestation.json'
    data = json.loads(receipt.read_text())
    assert data['inputs']['sources'] == source_records(profile), (variant, 'Sources changed since build')
    assert data['outputs'] == outputs(variant, profile), (variant, 'Build outputs changed')
    assert data.get('profile', 'stock') == profile
    assert data['variant'] == variant and data['inputs_unchanged_after_build'] is True
    if profile == 'configured':
        from firmware_configuration import read, directory, overlay, devicetree
        configuration = read()
        assert data['inputs']['configuration'] == configuration
        for side in ('left', 'right'):
            assert (directory(configuration) / f'{side}.conf').read_text() == overlay(configuration, side)
            assert overlay_text(directory(configuration), side) == devicetree(configuration, side)
    return data


if __name__ == '__main__':
    mode, variant = sys.argv[1:]
    profile = os.environ.get('FLAN36_DISPLAY_PROFILE', 'stock')
    directory = build_directory(variant, profile)
    assert re.fullmatch(r'(flan\d\d-)?(left|right|right-no-display)', variant), variant
    if mode == 'directory':
        print(directory)
        raise SystemExit(0)
    temp = directory.parent.parent / 'attestation' if profile == 'configured' else ROOT / 'build/firmware-attestation'
    temp.mkdir(parents=True, exist_ok=True)
    before = temp / (profile + '-' + variant + '-inputs.json')
    if mode == 'start':
        # Remove prior successful evidence before attempting a new build.
        (directory / 'build-attestation.json').unlink(missing_ok=True)
        before.write_text(json.dumps(capture(profile), indent=2)+'\n')
    elif mode == 'finish':
        inputs = json.loads(before.read_text())
        assert inputs == capture(profile), 'Build inputs changed during compilation'
        data = {'variant': variant, 'profile': profile, 'inputs': inputs, 'inputs_unchanged_after_build': True, 'outputs': outputs(variant, profile)}
        (directory / 'build-attestation.json').write_text(json.dumps(data, indent=2)+'\n')
    else:
        raise SystemExit('Expected start or finish')
