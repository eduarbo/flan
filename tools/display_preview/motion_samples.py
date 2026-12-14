#!/usr/bin/env python3
"""Capture the V1 display pairs through the same native workers as the catalog."""
# SPDX-License-Identifier: GPL-3.0-or-later
import argparse
import base64
import subprocess
import tempfile
from pathlib import Path

from ported import Workers
from render import png, portrait
from serve import integer

OUT = Path(__file__).resolve().parents[2] / 'build/display-preview'


# Selected key timings select dog, balloons, piñata, fireworks, eyes, Snake,
# cube, flood and saucer through the real draw in duo.c. No sprite overrides.
PRESSES = (1367, 5122, 8874, 12602, 16497, 20195, 23995, 27954, 31842)


def panel(workers, design, dark, i, scene=None, solo=False):
    # Flan36 physical positions in the shared grid. Sweep rows and thumbs.
    positions = (13, 15, 17, 18, 20, 22, 34, 31, 29, 27, 25, 37, 39, 42, 46, 53, 51, 50, 48)
    keys = i // 4 if design == 12 else i // 2 if design == 31 else 0
    slot = positions[keys % len(positions)] if design == 12 else 255
    state = dict(design=design, battery=76, usb=0, ble=1, profile=0, bonded=1, connected=1,
                 layer=0, link=1, wpm=48 if design == 31 else 0, dark=dark, active=1, keys=keys,
                 paw=keys % 2, now=i*125, shared=1, syncMs=i*125, lastKey=slot,
                 handLeft=keys//2, handRight=(keys+1)//2)
    if scene in ('paseo', 'cruce'):
        pace = 36 if scene == 'cruce' and i >= 450 else 60
        state.update(wpm=pace if i >= 8 else 0)
    if scene == 'sorpresas':
        keys = i // 4
        now = state['now']
        taps = sum(t <= now for t in PRESSES)
        sync = PRESSES[taps-1] if taps and now-PRESSES[taps-1] < 125 else now
        state.update(keys=keys, wpm=24, paw=keys % 2, handLeft=keys//2, handRight=(keys+1)//2,
                     syncMs=sync, toss=taps % 8)
    other = dict(state, design=0) if solo else state
    result = workers.render(dict(session=f'motion-{design}-{dark}-{int(solo)}', left=state, right=other), integer)
    left, right = (portrait(base64.b64decode(result[side]['frame'])) for side in ('left', 'right'))
    return left if solo else [a+b for a, b in zip(left, right)]


# Twelve native pairs taken from the walk, including both waterfronts.
POSTCARDS = {0: 0, 79: 1, 114: 0, 188: 1, 275: 0, 314: 1,
             343: 0, 424: 1, 444: 0, 477: 0, 530: 1, 656: 0}


def contact_sheet(pairs):
    assert len(pairs) == 12
    rows = [[112] * 584 for _ in range(512)]
    for i, pair in enumerate(pairs):
        x, y = 8 + (i % 4)*144, 8 + (i // 4)*168
        assert len(pair) == 160 and all(len(row) == 136 for row in pair)
        for j, row in enumerate(pair):
            rows[y+j][x:x+136] = row
    png(OUT/'barrio-escenas.png', rows)


def animation(name, paths, width, scale):
    frames = []
    for i, path in enumerate(paths):
        frames.extend(['-delay', str(12+i%2), str(path)])
    gif = paths[0].parent/name
    subprocess.run(['magick', *frames, '-sample', f'{scale*100}%', '-loop', '0', str(gif)], check=True)
    dim = subprocess.check_output(['magick', 'identify', '-ping', '-format', '%wx%h ', gif], text=True)
    assert dim.split() == [f'{width*scale}x{160*scale}']*len(paths)
    (OUT/name).write_bytes(gif.read_bytes())
    print(name, len(paths), 'frames')


def capture(name, designs, start, count, scene=None, scale=3):
    workers = Workers()
    with tempfile.TemporaryDirectory(prefix='flan-motion-') as tmp:
        frames, cards = [], []
        try:
            for i in range(start+count):
                pairs = [panel(workers, design, dark, i, scene, solo=(scene in ('cruce', 'sorpresas') and dark))
                         for design, dark in designs]
                if i < start:
                    continue
                if scene == 'paseo' and i-start in POSTCARDS:
                    cards.append(pairs[POSTCARDS[i-start]])
                path = Path(tmp)/f'{i:04d}.png'
                pixels = [a+[112]*4+b for a, b in zip(*pairs)] if len(pairs)==2 else pairs[0]
                png(path, pixels)
                frames.append(path)
        finally:
            workers.close()
        assert len(frames) == count
        animation(name, frames, len(pixels[0]), scale)
        if scene == 'paseo':
            contact_sheet(cards)
            animation('barrio-orilla.gif', frames[170:210]+frames[636:676], len(pixels[0]), scale)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--barrio', action='store_true', help='Capture native-resolution street and surprise samples')
    if parser.parse_args().barrio:
        capture('barrio-paseo.gif', [(31, 0), (31, 1)], 8, 684, 'paseo', 1)
        capture('barrio-cruce.gif', [(31, 0), (31, 1)], 465, 114, 'cruce', 1)
        capture('barrio-sorpresas.gif', [(31, 0), (31, 1)], 8, 276, 'sorpresas', 1)
        raise SystemExit
    capture('barrio.gif', [(31, 0), (31, 1)], 8, 308)
    capture('fractales.gif', [(32, 1)], 0, 112)
    capture('ojos.gif', [(12, 0)], 4, 76)
    capture('acuario.gif', [(10, 0)], 332, 72)
