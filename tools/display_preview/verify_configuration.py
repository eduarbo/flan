#!/usr/bin/env python3
"""Qualify one configured pair against the live preview and stock resource budget."""
# SPDX-License-Identifier: GPL-3.0-or-later
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
from firmware_configuration import read, directory, identifier, design_of, theme_of, percent_of, AVAILABLE
from firmware_customization import layers_of, uses
from firmware_customization import theme_toggle, power_off, design_key, game_keys, layer_names_words, boot_treatment
from firmware_inputs import verify_attestation, build_directory, sha
from check_ported import resources, modifier_order, DISPLAY_ALLOWANCE
from uf2 import FLASH_END, image_end


# Images stay within the stock firmware's RAM, and within its flash plus fixed amounts for what stock
# does not have. Stock is a yardstick; the limit is where the bootloader stops writing (uf2.py), 552,960
# bytes after the application starts. Measured on the right half, in bytes:
#   the display's supply mark and voltage and its periodic full refresh, in every build   372
#   the runtime theme shortcut, when bound                                                 376
#   the design key, when bound                                                             376
#   the power-off key with the key that wakes the half again, when bound                   668
#   the boot treatment, when set (564 on the left with the meeting; 8/16 B of RAM)        548
# Personal revI builds add matrix/radio/display scheduling. The mode key also
# includes a GATT supply characteristic and the display policy for a split pair.
# DISPLAY_ALLOWANCE, for the first line, is check_ported's: the reference pair is held to it too.
FLASH_ALLOWANCE = {'rev_i': 6144, 'power_mode': 4096, 'runtime_theme_toggle': 512, 'runtime_design_key': 512, 'power_off_key': 1024, 'game_controls': 2048, 'boot_treatment': 768}


def packets(binary, states, configured=False):
    command = [str(binary)] + (['--configured'] if configured else [])
    data = subprocess.check_output(command, input=''.join(' '.join(map(str, row)) + '\n' for row in states).encode(), timeout=30)
    result = []
    while data:
        header, data = data.split(b'\n', 1)
        frame, data = data[:1360], data[1360:]
        assert len(frame) == 1360
        result.append((json.loads(header), frame))
    assert len(result) == len(states)
    return result


def verify(config_path, nm):
    os.environ['FLAN36_CONFIGURATION'] = str(Path(config_path).resolve())
    config = read()
    target = directory(config)
    host = json.loads((target / 'preview/configured-build.json').read_text())
    live = json.loads((ROOT / 'build/display-preview/companions-build.json').read_text())
    report = {'schema': 'flan-configured-firmware-1', 'id': identifier(config), 'configuration': config,
              'physical_acceptance': False, 'halves': {}, 'files': {}, 'display_flash_allowance': DISPLAY_ALLOWANCE,
              'checks': ['Compiled design and theme match configuration', 'Source and output attestations',
                         'Configured native pixels equal live preview', 'Compiled per-half favorites and peer masks', 'Idle and low-cell policy',
                         'USB wake and frame caps', 'No steady animation allocations',
                         'RAM within stock; flash within stock plus %d B for the display supply readout and refresh, %d B for each of the theme shortcut and the design key and %d B for the power-off key, when bound' % (DISPLAY_ALLOWANCE, FLASH_ALLOWANCE['runtime_theme_toggle'], FLASH_ALLOWANCE['power_off_key'])]}
    optional = {'rev_i': config.get('keymap') == 'eduarbo' or uses(config, 'pmode'),
                'power_mode': uses(config, 'pmode'), 'runtime_theme_toggle': theme_toggle(config), 'runtime_design_key': design_key(config), 'power_off_key': power_off(config), 'game_controls': game_keys(config), 'boot_treatment': bool(boot_treatment(config))}
    report.update(optional)
    if optional["power_mode"]:
        report["checks"].append("Linked Eco/Normal selector, shared scene policy and split power callbacks")
    allowance = DISPLAY_ALLOWANCE + sum(FLASH_ALLOWANCE[name] for name, used in optional.items() if used)
    check = json.loads((target / 'firmware-check.json').read_text())
    assert check['configuration'] == config and check['display_profile'] == 'configured' and check['keyboard'] == config['keyboard']
    # The size's own stock pair is the resource yardstick; the displays are the same on every size, so the
    # live preview's pair (Flan36's companions build) is the pixel and LVGL reference for all of them.
    keyboard = config['keyboard']
    stock_build = lambda side: side if keyboard == 'flan36' else f'{keyboard}-{side}'
    for side in ('left', 'right'):
        attested = verify_attestation(side, 'configured')
        assert check['variants'][side]['build_attestation'] == attested
        verify_attestation(stock_build(side), 'stock')
        verify_attestation(side, 'companions')
        if side == 'left': modifier_order(build_directory(side, 'configured') / 'zephyr/zmk.elf', nm)
        if optional["power_mode"]:
            elf = build_directory(side, 'configured') / 'zephyr/zmk.elf'
            symbols = {s.split()[-1] for s in subprocess.check_output([nm, '--defined-only', elf], text=True).splitlines() if s}
            required = {'__wrap_flan_view_update', 'flan_mode_eco', 'flan_supply_changed', 'flan_peer_supply'}
            required.update({'__wrap_flan_keys_local', 'notified'} if side == 'left'
                            else {'__wrap_flan_sync_route', 'flan_supply_service'})
            assert not required - symbols, (side, required - symbols)
        selected = target / f'preview/configured-{side}/preview'
        reference = ROOT / f'build/display-preview/companions-{side}/preview'
        assert sha(selected) == host[side]['binary_sha256'] and sha(reference) == live[side]['binary_sha256']
        assert host[side]['firmware_uf2_sha256'] == attested['outputs']['zmk.uf2']
        sources = {v['path']: v['sha256'] for v in attested['inputs']['sources']}
        for name in ('render.c', 'render.h', 'drawing.c', 'drawing.h', 'header.c', 'header.h', 'scenes.c', 'scenes.h', 'assets.c', 'assets.h', 'duo.c', 'duo.h', 'life.c', 'life.h', 'city.c', 'city.h', 'aquarium.c', 'aquarium.h', 'solid.c', 'solid.h', 'panoramas.c', 'panoramas.h', 'otter_native.c', 'otter_native.h', 'scene_clock.h', 'pet_growth.h', 'habitat_link.h', 'games.h', 'game_sync.c', 'game_sync.h', 'game_runtime.c', 'game_runtime.h', 'view.c', 'view.h'):
            key = 'firmware/display/' + name
            assert host[side]['inputs']['repo/' + key] == sources[key] == live[side]['inputs']['repo/' + key]
        # All LVGL compilation switches must match the live renderer's current build.
        import re
        def lv_config(path):
            return dict(re.findall(r'^(CONFIG_LV\w+)=(.*)$', path.read_text(), re.M))
        assert lv_config(build_directory(side, 'configured') / 'zephyr/.config') == lv_config(build_directory(side, 'companions') / 'zephyr/.config')
        compiled = (build_directory(side, 'configured') / 'zephyr/.config').read_text()
        for mask_side, symbol in ((side, 'CYCLE_MASK'), ('right' if side == 'left' else 'left', 'PEER_CYCLE_MASK')):
            choices = {*config[mask_side].get('favorites', AVAILABLE), design_of(config, mask_side)} if config['schema'] == 'flan-firmware-5' else AVAILABLE
            mask = sum(1 << i for i in choices)
            match = re.search(r'^CONFIG_FLAN_DISPLAY_' + symbol + r'=(0x[0-9a-fA-F]+)$', compiled, re.M)
            assert match and int(match[1], 16) == mask, 'Compiled favorites mismatch'
        match = re.search(r'^CONFIG_FLAN_DISPLAY_BOOT=(\d+)$', compiled, re.M)
        assert match and int(match[1]) == boot_treatment(config), 'Compiled boot treatment mismatch'
        design, dark = design_of(config, side), int(theme_of(config, side) == 'dark')
        keymap = int(config.get('keymap') == 'eduarbo')
        states = []
        # Fields 17-30 as the simulator leaves them when nothing is shared; then the layers' short names,
        # which the reference is given and the configured binary has compiled in, and the header's word:
        # the percentage hidden or not, the rest read from the fields before it.
        quiet = [0] * 11 + [255, 0, 0]
        names = layer_names_words(config)
        # The GUI icon is compiled in, except on eduarbo, whose layers give it as they give the reference.
        gui = 16 if config.get('settings', {}).get('gui') == 'windows' and side == 'left' else 0
        header = (0 if percent_of(config, side) else 4) | gui
        # Then the keys in effect and the layer's mark (header.h), which the band shows, never compiled in.
        def state(now, keys, battery=76, usb=0, active=1, layer=0, modifiers=0):
            word = (keys * 5) % 16 | (keys % 8) << 4 | (keys % 2) << 7 | (keys % 3 == 0) << 8
            states.append([battery, usb, 1, 0, 7, 1, layer, 1, 50, dark, active, keys, keys % 2, now, design, modifiers, keymap] + quiet + names + [header, word])
        state(0, 0)
        for i in range(1, 25):
            state(i * 250, i, layer=i % len(layers_of(config)), modifiers=(i % 16) * 17)
        state(10000, 24, active=0)
        state(11000, 24, active=0)
        state(12000, 25, battery=5)
        state(13000, 26, battery=5)
        state(14000, 27, battery=5, usb=1)
        state(14067, 28, battery=5, usb=1)
        expected = packets(reference, states)
        # Deliberately conflicting runtime design/theme must not override compiled settings.
        wrong = [row.copy() for row in states]
        for row in wrong:
            row[9], row[14] = 1 - dark, AVAILABLE[(AVAILABLE.index(design) + 1) % len(AVAILABLE)]
            row[16] = 1 - keymap
            row[31:41] = [0x4f4f4f4f] * 10
            row[41] ^= 4 | (16 if keymap == 0 else 0)
        actual = packets(selected, wrong, configured=True)
        assert [p[1] for p in actual] == [p[1] for p in expected], 'Live/configured pixel mismatch'
        assert len({metrics['allocations'] for metrics, _ in actual[20:25]}) == 1
        for index in (26, 28):
            m = actual[index][0]
            # Native renderer before the revI wrapper applies the split's power policy.
            if index == 26 and design != 14:
                assert 0 < m['next_ms'] <= 2000, 'Living scene or attract mode must continue in standby'
            else:
                assert m['next_ms'] == m['bytes'] == m['flushes'] == 0
        assert (0 if 26 <= design <= 28 else 1) <= actual[-1][0]['next_ms'] <= (200 if design == 5 else 67)
        for metrics, _ in actual[1:25]:
            assert (0 if 26 <= design <= 28 else 1) <= metrics['next_ms'] <= (200 if design == 5 else 125)
        stock = resources(build_directory(stock_build(side), 'stock') / 'zephyr/zmk.elf', nm)
        built = resources(build_directory(side, 'configured') / 'zephyr/zmk.elf', nm)
        budget = dict(stock, flash=stock['flash'] + allowance)
        assert all(built[k] <= budget[k] for k in ('flash', 'ram')), 'Configured firmware exceeds its budget'
        report['halves'][side] = {'design': design, 'theme': theme_of(config, side), 'resources': built, 'stock_resources': stock, 'budget': budget,
                                 'frames_compared': len(states), 'frame_sha256': [hashlib.sha256(frame).hexdigest() for _, frame in actual],
                                 'uf2_sha256': attested['outputs']['zmk.uf2'], 'host_binary_sha256': sha(selected)}
    export = target / 'export'
    export.mkdir(exist_ok=True)
    for side in ('left', 'right'):
        data = (build_directory(side, 'configured') / 'zephyr/zmk.uf2').read_bytes()
        assert image_end(data) <= FLASH_END, f'{side}: {image_end(data) - FLASH_END} bytes past what the bootloader writes'
        report['halves'][side]['bootloader_bytes_free'] = FLASH_END - image_end(data)
        name = f'{keyboard}-{side}.uf2'
        (export / name).write_bytes(data)
        report['files'][name] = hashlib.sha256(data).hexdigest()
    (export / 'configuration.json').write_bytes((target / 'configuration.json').read_bytes())
    report['files']['configuration.json'] = sha(export / 'configuration.json')
    report['pass'] = True
    (export / 'verification.json').write_text(json.dumps(report, indent=2) + '\n')
    with zipfile.ZipFile(export / f'{keyboard}-firmware.zip', 'w', compression=zipfile.ZIP_DEFLATED) as archive:
        for name in (f'{keyboard}-left.uf2', f'{keyboard}-right.uf2', 'configuration.json', 'verification.json'):
            archive.write(export / name, name)
    manifest = {'id': report['id'], 'configuration': config, 'files': {p.name: sha(p) for p in export.iterdir() if p.is_file()}}
    (target / 'download-manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
    print('PASS: configured UF2 pair, native pixel parity, resources and rest policy')
    return report


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--configuration', required=True, type=Path)
    parser.add_argument('--nm', required=True)
    args = parser.parse_args()
    verify(args.configuration, args.nm)
