#!/usr/bin/env python3
"""Export the attested keymap and physical ordering for scripted visual demos."""
import hashlib
import json
from pathlib import Path
import re
import sys
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
from firmware_inputs import verify_attestation


def parse(path):
    source = path.read_text()
    layers = []
    for name, body in re.findall(r'(\w+)\s*\{\s*bindings\s*=\s*<(.*?)>;', source, re.S):
        bindings = []
        for match in re.finditer(r'&(\w+)\s*([^&]*)', body):
            bindings.append({'behavior': match[1], 'args': match[2].split()})
        assert len(bindings) == 36, (name, len(bindings))
        assert all(b['behavior'] in ('kp','mt','mo','trans','none','bt','out','bootloader','sys_reset') for b in bindings)
        layers.append({'name': name, 'bindings': bindings})
    assert len(layers) == 4
    keys = json.loads((ROOT / 'design/key-order.json').read_text())
    assert len(keys) == 36 and len({(k['side'], k['ref']) for k in keys}) == 36
    geometry = json.loads((ROOT / 'design/layout.json').read_text())['halves']
    for key in keys:
        physical = next(k for k in geometry[key['side']] if k['ref'] == key['ref'])
        key.update(previewX=physical['x'] + (130 if key['side'] == 'right' else 0),
                   previewY=physical['y'], previewAngle=physical['angle'])
    term = int(re.search(r'tapping-term-ms\s*=\s*<(\d+)>', source)[1])
    quick = int(re.search(r'quick-tap-ms\s*=\s*<(\d+)>', source)[1])
    result = {'layers': layers, 'keys': keys, 'tappingTerm': term, 'quickTap': quick,
              'source_sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
              'scope': 'Scripted key behavior and 3D presses; actual native ZMK/LVGL display rasterization.'}
    return result


def export():
    from keymap_profiles import keymap_path
    receipt = verify_attestation('left')
    result = parse(keymap_path('classic'))
    result.update(id='classic', name='Flan clásico', firmware_uf2_sha256=receipt['outputs']['zmk.uf2'])
    out = ROOT / 'build/display-preview/live/keymap.json'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(result, indent=2) + '\n')
    edu = json.loads((ROOT / 'firmware/keymaps/eduarbo/profile.json').read_text())
    edu['keys'] = result['keys']
    colemak = parse(keymap_path('colemak-dh'))
    colemak.update(id='colemak-dh', name='Colemak-DH · capas Flan')
    # The pages show layouts as the configurator builds them; keymap.json above stays the attested stock map.
    import copy
    from firmware_customization import with_boot_keys
    profiles = {name: with_boot_keys(copy.deepcopy(profile)) for name, profile in {'classic': result, 'eduarbo': edu, 'colemak-dh': colemak}.items()}
    (out.parent / 'keymap-profiles.json').write_text(json.dumps(profiles,ensure_ascii=False,indent=2)+'\n')
    # Each size's keys where they sit, where Flan36's keys are on it, and what the keys it adds do in each
    # layout, layer by layer (live/keymap.js puts a layout on a size with them, as keyboard_sizes.sized does).
    from keyboard_sizes import KEYBOARDS, keys, core, extras
    sizes = {kb: {'keys': keys(kb), 'core': core(kb), 'extras': {name: extras(name, len(p['layers']), kb) for name, p in profiles.items()}} for kb in KEYBOARDS}
    (out.parent / 'keymap-sizes.json').write_text(json.dumps(sizes, ensure_ascii=False, indent=2) + '\n')
    print('Exported attested 4-layer, 36-key map and the four sizes')


if __name__ == '__main__':
    export()
