"""The four Flan sizes as the configurator builds them: their keys, and each layout on them.

A size's key positions are ZMK's, the order of its matrix transform (design/variants.json, read the
same way by check_firmware.py): rows from the top, the left half and then the right, each by x. The
36 keys of Flan36 keep their bindings on every size; the keys a size adds (the outer column, the
number row) take, on the base layer, what the size's stock keymap gives them (firmware/config/
<size>.keymap, made by tools/build_variant_firmware.py) and let the layers above fall through.
live/sizes.js and live/keymap.js hold the same rules for the page; check_binding_parity.cjs compares them.
"""
# SPDX-License-Identifier: GPL-3.0-or-later
import copy
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
KEYBOARDS = ('flan36', 'flan42', 'flan46', 'flan54')
# Eduardo's userspace reads its base layer as macOS or Winux (layers 0 and 1): an added key is on both.
BASE_LAYERS = {'eduarbo': 2}


def variant(keyboard):
    if keyboard not in KEYBOARDS:
        raise ValueError('Unknown keyboard')
    return json.loads((ROOT / 'design/variants.json').read_text())['variants'][keyboard]


def keys(keyboard):
    """Every key in position order: side, reference, matrix row and column, and where it sits."""
    spec = variant(keyboard)
    halves = (json.loads((ROOT / 'design/layout.json').read_text())['halves'] if keyboard == 'flan36' else spec['keys'])
    order = []
    for row in ((4, 0, 1, 2, 3) if spec['number_row'] else (0, 1, 2, 3)):
        for side in ('left', 'right'):
            for key in sorted((k for k in halves[side] if k['row'] == row), key=lambda k: k['x']):
                order.append({'side': side, 'ref': key['ref'], 'row': row, 'column': key['col'] + (6 if side == 'right' else 0),
                              'previewX': key['x'] + (130 if side == 'right' else 0), 'previewY': key['y'], 'previewAngle': key['angle']})
    assert len(order) == spec['keys_total'], keyboard
    return order


def count(keyboard):
    return variant(keyboard)['keys_total']


def core(keyboard):
    """Where each of Flan36's 36 positions is on this size."""
    at = {(k['side'], k['ref']): i for i, k in enumerate(keys(keyboard))}
    return [at[(k['side'], k['ref'])] for k in keys('flan36')]


def added(keyboard):
    """The positions of the keys Flan36 does not have."""
    taken = set(core(keyboard))
    return [p for p in range(count(keyboard)) if p not in taken]


def stock_base(keyboard):
    """The base layer of the size's stock keymap, one binding per position."""
    source = (ROOT / f'firmware/config/{keyboard}.keymap').read_text()
    body = re.search(r'\bbase\s*\{\s*bindings\s*=\s*<(.*?)>;', source, re.S)[1]
    bindings = [{'behavior': m[1], 'args': m[2].split()} for m in re.finditer(r'&(\w+)\s*([^&]*)', body)]
    assert len(bindings) == count(keyboard), keyboard
    return bindings


def extras(profile, layers, keyboard):
    """For each of `layers` layers, the added keys' bindings by position."""
    from firmware_customization import ACTIONS
    base, eduarbo = stock_base(keyboard), profile == 'eduarbo'
    result = []
    for layer in range(layers):
        row = {}
        for p in added(keyboard):
            b = base[p]
            assert b['behavior'] == 'kp' and len(b['args']) == 1 and b['args'][0] in ACTIONS, (keyboard, p, b)
            if layer >= BASE_LAYERS.get(profile, 1): row[p] = {'behavior': 'trans', 'args': [], **({'qmk': 1} if eduarbo else {})}
            elif eduarbo:
                code = ACTIONS[b['args'][0]]['qmk']
                row[p] = {'behavior': 'ek', 'args': [str(code)], 'qmk': code}
            else: row[p] = copy.deepcopy(b)
        result.append(row)
    return result


def sized(profile, keyboard):
    """A 36-key layout on this size; Flan36's is the layout itself."""
    if keyboard == 'flan36':
        return profile
    result = copy.deepcopy(profile)
    where, more = core(keyboard), extras(profile['id'], len(profile['layers']), keyboard)
    for layer, kept in zip(result['layers'], more):
        assert len(layer['bindings']) == 36
        bindings = [None] * count(keyboard)
        for p, b in enumerate(layer['bindings']): bindings[where[p]] = b
        for p, b in kept.items(): bindings[p] = b
        layer['bindings'] = bindings
    result['keys'] = keys(keyboard)
    return result


def rows(keyboard):
    """How many keys each row has, for keymaps written row by row."""
    lengths = []
    for k in keys(keyboard):
        if not lengths or k['row'] != last: lengths.append(0)
        lengths[-1] += 1; last = k['row']
    return lengths
