#!/usr/bin/env python3
"""Bind browser modules to attested sources and generate native pixel references."""
# SPDX-License-Identifier: GPL-3.0-or-later
import base64
import json
from pathlib import Path
import subprocess
import sys

from verify_configuration import packets
from build import sha

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
from firmware_configuration import AVAILABLE
from firmware_inputs import verify_attestation


def main():
    out = ROOT / 'build/display-preview'; manifest = json.loads((out / 'wasm/manifest.json').read_text())
    for profile in ('companions', 'stock'):
        host = json.loads((out / ('companions-build.json' if profile == 'companions' else 'build.json')).read_text())
        for side in ('left', 'right'):
            attested = verify_attestation(side, profile); module = manifest['modules'][f'{profile}-{side}']
            assert module['firmware_uf2_sha256'] == host[side]['firmware_uf2_sha256'] == attested['outputs']['zmk.uf2']
            assert module['config_sha256'] == host[side]['config_sha256']
            for path, digest in host[side]['inputs'].items():
                if path.startswith('workspace/') or path.startswith('repo/tools/display_preview/') or path.startswith('repo/firmware/display/'):
                    assert module['inputs'][path] == digest, path
            for path, digest in module['inputs'].items():
                # The compiler package is separately pinned and measured; the source inputs remain current.
                if path.startswith('repo/'):
                    assert sha(ROOT / path[5:]) == digest, path
            for name, row in module['files'].items(): assert sha(out / 'wasm' / name) == row['sha256']
            binary = out / (('companions-' if profile == 'companions' else '') + side) / 'preview'
            assert sha(binary) == host[side]['binary_sha256']
    fixtures = {'ported': [], 'stock': [], 'binding': 'Wasm/native/ARM shared sources, compiled configuration and binary hashes verified'}
    names = ['battery', 'usb', 'ble', 'profile', 'bonded', 'connected', 'layer', 'link', 'wpm', 'dark', 'active', 'keys', 'paw', 'now', 'design', 'modifiers']
    for design in AVAILABLE:
        for dark in (0, 1):
            states = [[76, 0, 1, 0, 7, 1, 0, 1, 0, dark, 1, 0, 0, 0, design]]
            for i in range(1, 41):
                profile = i % 5
                states.append([76, int(i % 4 == 0), int(i % 7 != 0), profile, 31, (1 << profile) if i % 3 else 0,
                               i % 4, int(i % 6 != 0), (i * 17) % 256, dark, 1, i, i % 2, i * 250, design])
            for now, battery, usb, active, keys in [(15000, 76, 0, 0, 40), (16000, 76, 0, 0, 40),
                                                  (17000, 5, 0, 1, 41), (18000, 5, 0, 1, 42),
                                                  (19000, 5, 1, 1, 43), (19067, 5, 1, 1, 44)]:
                states.append([battery, usb, 1, 4, 31, 16, 3, 1, 70, dark, active, keys, keys % 2, now, design])
            for i, row in enumerate(states): row.append([0, 1, 2, 4, 8, 15, 16, 32, 64, 128, 255][i % 11])
            expected = {}
            for side in ('left', 'right'):
                expected[side] = [{'frame': base64.b64encode(frame).decode(), 'metrics': {k: m[k] for k in ('next_ms', 'renders', 'changes', 'flushes', 'bytes', 'allocations', 'activity')}}
                                  for m, frame in packets(out / f'companions-{side}/preview', states)]
            fixtures['ported'].append({'design': design, 'dark': dark, 'states': [dict(zip(names, row)) for row in states], 'expected': expected})
    # The same with what the left half tells the right: both displays on one design, the hands typing
    # in turn, a surprise triggered. Rows are as the worker and the native workers leave them (ported.py).
    shared = names + ['keymap', 'millivolts', 'shared', 'syncMs', 'handLeft', 'handRight', 'syncLayer', 'toss', 'clock', 'heat0', 'heat1', 'heat2', 'lastKey', 'life']
    shared += ['cell', *(f'names{i}' for i in range(10)), 'header', 'band']
    for design in (2, 3, 5, 10, 12, 13, 14):
        states = []
        for i in range(48):
            now, left, right = i * 250, min(i, 20) * 2, max(0, i - 20) * 3
            states.append([76, 0, 1, 0, 7, 1, 0, 1, 40, 1, int(i < 44), left + right, int(i > 20), now, design, 0,
                           0, 0, 2, now - now % 500, left & 1023, right & 1023, 0, int(i > 34), 0,
                           0x1248f731 * (i % 5) & 0xffffffff, 0x00f1e2d3 * (i % 3) & 0xffffffff, (i * 17) & 255, i % 18,
                           (3 if design == 5 else 0) | (8 if i >= 44 else 0), *([0] * 11),
                           8 | (68 << 8), 40 << 16])
        expected = {}
        for side in ('left', 'right'):
            expected[side] = [{'frame': base64.b64encode(frame).decode(), 'metrics': {k: m[k] for k in ('next_ms', 'renders', 'changes', 'flushes', 'bytes', 'allocations', 'activity')}}
                              for m, frame in packets(out / f'companions-{side}/preview', states)]
        fixtures['ported'].append({'design': design, 'dark': 1, 'shared': True, 'states': [dict(zip(shared, row)) for row in states], 'expected': expected})
    # A mixed pair exercises both directions of the two-hand heat map. Keep the local
    # keys idle while changing the remote words so an ignored transport field fails parity.
    # Timed exchanges include the bottom strip (MAGI), a low arc beside
    # a face and a caption, and a low arc beside a game.
    for left_id, right_id, taps in ((14, 0, ()), (0, 14, ()), (4, 6, (2, 7, 12)),
                                    (2, 10, (2, 14, 18)), (6, 32, (2, 22, 27)),
                                    (0, 3, (2, 8, 14)), (23, 2, (2, 8, 14, 36)),
                                    (28, 9, (2, 8, 14, 36, 57)),
                                    (4, 12, (2, 7, 12, 16, 19, 22, 33, 54, 75)),
                                    (2, 10, (2, 15, 20, 24, 29, 39, 45, 50, 60))):
        states, expected = {}, {}
        for side, design in (('left', left_id), ('right', right_id)):
            names45 = shared + ['peerHeat0', 'peerHeat1']
            rows = []
            for i in range(taps[-1]+29 if taps else 7):
                now = i*(125 if taps else 250)
                row = dict(battery=76, active=1, link=1, design=design, lastKey=255, shared=1,
                           now=now, syncMs=now, header=8|(68<<8), dark=1)
                if taps:
                    row['toss'] = sum(i >= at for at in taps) % 8
                else:
                    row.update(peerHeat0=(7 << (3*i)), peerHeat1=(6 << (3*(8-i))))
                rows.append([row.get(name, 0) for name in names45])
            states[side] = [dict(zip(names45, row)) for row in rows]
            # The browser receives ordinary states. The native host expects
            # the peer's firmware ID in the unused high byte of syncLayer.
            peer = right_id if side == 'left' else left_id
            for row in rows:
                row[names45.index('syncLayer')] |= peer << 8
            frames = packets(out / f'companions-{side}/preview', rows)
            expected[side] = [{'frame': base64.b64encode(frame).decode(),
                               'metrics': {k: m[k] for k in ('next_ms','renders','changes','flushes','bytes','allocations','activity')}}
                              for m, frame in frames]
            if design == 14:
                assert len({sample['frame'] for sample in expected[side]}) == len(rows)
        fixtures['ported'].append(dict(design=f'{left_id}-{right_id}', dark=1,
                                       states=states['left'], right_states=states['right'], expected=expected))
    # Use the full native pair for a link loss and recovery. Compact scenes
    # fall back locally while a running game keeps its two-screen board.
    from motion_review import Workers, inputs, integer
    workers = Workers()
    try:
        for design in (13, 26, 27, 28):
            expected = {'left': [], 'right': []}
            states = {'left': [], 'right': []}
            for i, link in enumerate((1, 1, 0, 0, 0, 0, 1, 1)):
                for side, name in enumerate(states):
                    states[name].append(dict(inputs(i, design, side, 1), link=link, shared=link or 1-side))
                result = workers.render(dict(session='recover', left=states['left'][-1],
                                             right=states['right'][-1]), integer)
                for name, samples in expected.items():
                    data = result[name]
                    samples.append(dict(frame=data['frame'], metrics={'next_ms': data['metrics']['next_ms']}))
            workers.render(dict(session='recover', release=True), integer)
            fixtures['ported'].append(dict(design=f'recover-{design}', dark=1,
                                           states=states['left'], right_states=states['right'], expected=expected))
        # Both otters keep one scene between the halves: their messages cross here as they do in the
        # page, with typing from either hand and two tosses.
        for design in (9, 23):
            expected = {'left': [], 'right': []}
            states = {'left': [], 'right': []}
            for i in range(160, 256):  # At 60 WPM.
                for side, name in enumerate(states):
                    states[name].append(dict(inputs(i, design, side, 1), shared=1, toss=(i >= 168) + (i >= 220)))
                result = workers.render(dict(session='otters', left=states['left'][-1],
                                             right=states['right'][-1]), integer)
                for name, samples in expected.items():
                    data = result[name]
                    samples.append(dict(frame=data['frame'], metrics={'next_ms': data['metrics']['next_ms']}))
            workers.render(dict(session='otters', release=True), integer)
            assert all(len({sample['frame'] for sample in samples}) > 48 for samples in expected.values()), design
            fixtures['ported'].append(dict(design=f'otters-{design}', dark=1,
                                           states=states['left'], right_states=states['right'], expected=expected))
    finally:
        workers.close()
    for art in (1, 0, 1):
        for i in range(10):
            s = dict(battery=5 if i == 9 else 76, usb=i % 2, ble=int(i % 3 != 0), profile=i % 5,
                     bonded=31, connected=(1 << (i % 5)) if i % 3 else 0, layer=i % 4, link=i % 2,
                     art=art, wpm=[(i * 23 + n * 3) % 256 for n in range(10)])
            expected = {}
            for side in ('left', 'right'):
                values = [str(s[name]) for name in ('battery', 'usb', 'ble', 'profile', 'bonded', 'connected', 'layer', 'link', 'art')]
                p = subprocess.run([str(out / side / 'preview'), *values, ','.join(map(str, s['wpm']))], capture_output=True, check=True)
                assert len(p.stdout) == 1360
                expected[side] = base64.b64encode(p.stdout).decode()
            fixtures['stock'].append({'state': s, 'expected': expected})
    (out / 'wasm-fixtures.json').write_text(json.dumps(fixtures) + '\n')
    print('PASS: source/config binding; generated %d catalog + %d original native frames' % (sum(len(f['states']) for f in fixtures['ported']) * 2, len(fixtures['stock']) * 2))


if __name__ == '__main__':
    main()
