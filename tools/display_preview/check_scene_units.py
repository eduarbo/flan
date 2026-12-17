#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Sanitize scene transitions, per-hand pinball, combo geometry and boot readiness."""
from pathlib import Path
import subprocess
import tempfile
ROOT = Path(__file__).resolve().parents[2]
DISPLAY = ROOT / 'firmware/display'
with tempfile.TemporaryDirectory(prefix='flan-scenes-') as temporary:
    for name in ('games', 'pinball', 'solid', 'boot', 'otter_native', 'contexts', 'pet_growth', 'timeline', 'game_sync', 'habitat_link', 'habitat_runtime', 'habitat_command_timeline', 'game_runtime', 'game_capture', 'game_display', 'game_async'):
        sources = ['drawing', 'assets']
        if name in ('solid','habitat_runtime','habitat_command_timeline','game_display'):
            sources += ['render', 'header', 'scenes', 'duo', 'life', 'city', 'aquarium', 'panoramas', 'otter_native','game_sync','game_runtime']
        if name in ('game_sync','game_runtime','game_async'): sources += ['game_sync']
        if name in ('game_runtime','game_async'): sources += ['game_runtime']
        if name in ('habitat_runtime','habitat_command_timeline','game_display'): sources += ['solid']
        if name in ('contexts','timeline'): sources += ['panoramas','otter_native']
        # The scenes read the toss key's acts from the world both halves share.
        if name in ('otter_native','contexts','timeline'): sources += ['duo','life','aquarium']
        target = Path(temporary) / name
        subprocess.run(['clang', '-std=c11', '-O1', '-g', '-fsanitize=address,undefined',
                        '-fno-sanitize-recover=all', '-I' + str(DISPLAY),
                        str(ROOT / f'tools/display_preview/test_{name}.c'),
                        *[str(DISPLAY / (source + '.c')) for source in sources],
                        '-o', str(target)], check=True)
        subprocess.run([str(target)], check=True, cwd=temporary)
