#!/usr/bin/env python3
"""Export what each half's display starts with in the configurator's firmware, for the 3D keyboard (home and explorer).
The published UF2 downloads keep ZMK's status screen until these builds are promoted.

Each picture is the design and theme that the half's attested companion build starts with
(CONFIG_FLAN_DISPLAY_DESIGN / CONFIG_FLAN_DISPLAY_DARK), drawn by the firmware's own C renderer: the same native
pair the configurator and the home show (tools/display_preview/build_thumbnails.py, the combo state at the phase its
receipt records). Each file must be the one that receipt hashed, from a host build bound to that attested firmware.
Writes viewer/screens/{left,right}.png and validation/screen-art.json.

usage: python3 tools/export_screen_art.py
SPDX-License-Identifier: GPL-3.0-or-later
"""
import hashlib
import json
from pathlib import Path
import re
import shutil
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
from firmware_inputs import build_directory, verify_attestation  # noqa: E402

PREVIEWS = ROOT / 'build/display-preview'
NAMES = {0: ('Bongo Cat', 'Bongo Cat'), 10: ('Aquarium', 'Acuario')}


def main():
    thumbnails = json.loads((PREVIEWS / 'thumbnails.json').read_text())
    frames = {f['file']: f for f in thumbnails['frames']}
    out, sides = ROOT / 'viewer/screens', {}
    out.mkdir(exist_ok=True)
    for side in ('left', 'right'):
        attestation = verify_attestation(side, 'companions')
        uf2 = attestation['outputs']['zmk.uf2']
        assert thumbnails['native_build'][side]['firmware_uf2_sha256'] == uf2, (side, 'previews not rendered by the attested firmware')
        config = (build_directory(side, 'companions') / 'zephyr/.config').read_text()
        design = int(re.search(r'^CONFIG_FLAN_DISPLAY_DESIGN=(\d+)$', config, re.M).group(1))
        dark = re.search(r'^CONFIG_FLAN_DISPLAY_DARK=y$', config, re.M) is not None
        name = f'ported-{design}-{side}-{"dark" if dark else "light"}.png'
        digest = hashlib.sha256((PREVIEWS / name).read_bytes()).hexdigest()
        assert frames[name]['sha256'] == digest, (side, 'preview differs from the one rendered')
        target = out / f'{side}.png'
        shutil.copyfile(PREVIEWS / name, target)
        sides[side] = {'image': str(target.relative_to(ROOT)), 'image_sha256': digest, 'design': design,
                       'name': {'en': NAMES[design][0], 'es': NAMES[design][1]}, 'theme': 'dark' if dark else 'light',
                       'phase_ms': frames[name]['phase_ms'], 'firmware_uf2_sha256': uf2}
    receipt = {'schema': 'flan-screen-art-1', 'sides': sides,
               'source': 'native pair rendered by the firmware renderer of the attested companion builds (tools/display_preview/build_thumbnails.py)',
               'command': 'python3 tools/export_screen_art.py'}
    (ROOT / 'validation/screen-art.json').write_text(json.dumps(receipt, indent=2) + '\n')
    print('screen art:', ', '.join(f"{side} {v['name']['en']} ({v['theme']})" for side, v in sides.items()))


if __name__ == '__main__':
    main()
