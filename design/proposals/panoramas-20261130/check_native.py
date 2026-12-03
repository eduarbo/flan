#!/usr/bin/env python3
"""Sanitize the active native scenes, long encounters and pet transitions."""
from pathlib import Path
import json
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
sources = [HERE / 'scenes.c', HERE / 'companions.c',
           HERE.parent / 'otter-perspectives-20261201/scenes.c',
           HERE.parent / 'fauna-20261130/mockups.c',
           HERE.parent / 'otter-native-20261130/mockup.c']
sources += [ROOT / 'firmware/display' / (name + '.c') for name in
            ['render', 'drawing', 'header', 'scenes', 'assets', 'duo',
             'life', 'city', 'aquarium', 'solid', 'panoramas', 'otter_native', 'game_sync', 'game_runtime']]
flags = ['clang', '-std=c11', '-O1', '-g', '-fsanitize=address,undefined',
         '-fno-sanitize-recover=all', '-I' + str(ROOT / 'firmware/display')]
with tempfile.TemporaryDirectory(prefix='flan-native-') as temporary:
    binary = Path(temporary) / 'studies'
    subprocess.run([*flags, '-DFLAN_STUDIES_LIBRARY=1', *map(str, sources),
                    '-o', str(binary)], check=True)
    active = [e['id'] for e in json.loads((HERE / 'catalog.json').read_text())
              if e['shortlisted']]
    for design in active:
        for side in (0, 1):
            for dark in (0, 1):
                cases = [(242000 if design == 3 else 65000, 'play' if design>=39 else 'stream')]
                if design in (17, 29):
                    cases += [(24000, 'dive'), (24000, 'care')]
                for end, mode in cases:
                    subprocess.run([str(binary), str(design), str(side),
                                    str(dark), str(end), mode], check=True,
                                   stdout=subprocess.DEVNULL)
    binary = Path(temporary) / 'companions'
    subprocess.run([*flags, str(ROOT / 'tools/display_preview/test_pinball.c'),
                    str(ROOT / 'firmware/display/drawing.c'),
                    str(ROOT / 'firmware/display/assets.c'), '-o', str(binary)],
                   check=True)
    subprocess.run([str(binary)], check=True)
print(f'PASS: {len(active)} native studies, both halves/themes, long descent, '
      'dives/care and Pinball hand events and draining; ASan/UBSan')
