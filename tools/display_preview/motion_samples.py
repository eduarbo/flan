#!/usr/bin/env python3
"""Capture the V1 display pairs through the same native workers as the catalog."""
# SPDX-License-Identifier: GPL-3.0-or-later
import argparse
import base64
import os
import subprocess
import tempfile
from pathlib import Path

from ported import Workers
from render import png, portrait
from serve import integer

OUT = Path(__file__).resolve().parents[2] / 'build/display-preview'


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
    if scene == 'fractales':
        # With idle hands these three presses advance the shared dial by one each.
        state['toss'] = sum(i >= t for t in (125, 240, 363))
    if scene == 'pesca':
        # Ease into the fishing pass with the normal typing clock.
        keys = min(i, 186)//2 + max(0, i-186)//16
        state.update(wpm=0 if i < 8 else 60 if i < 186 else 6, keys=keys,
                     paw=keys % 2, handLeft=keys//2, handRight=(keys+1)//2)
    if isinstance(scene, int):
        keys = max(0, i-8)*scene//96
        state.update(wpm=scene if i >= 8 else 0, keys=keys, paw=keys % 2,
                     handLeft=keys//2, handRight=(keys+1)//2)
    other = dict(state, design=0) if solo else state
    result = workers.render(dict(session=f'motion-{design}-{dark}-{int(solo)}', left=state, right=other), integer)
    left, right = (portrait(base64.b64decode(result[side]['frame'])) for side in ('left', 'right'))
    return left if solo else [a+b for a, b in zip(left, right)]


def encode(raw, name, width, height, scale):
    video = raw.parent/name
    subprocess.run(['ffmpeg', '-v', 'error', '-f', 'rawvideo', '-pixel_format', 'gray',
                    '-video_size', f'{width}x{height}', '-framerate', '8', '-i', str(raw),
                    '-vf', f'scale={width*scale}:{height*scale}:flags=neighbor', '-c:v', 'libx264',
                    '-crf', '12', '-threads', '2', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
                    str(video)], check=True)
    (OUT/name).write_bytes(video.read_bytes())


def sorpresas():
    """Every act of the toss key, light above dark, as act_reel.c draws it with the firmware's C."""
    root = OUT.parents[1]
    display = root/'firmware/display'
    units = ('render', 'drawing', 'header', 'scenes', 'assets', 'duo', 'life', 'city', 'aquarium', 'solid',
             'panoramas', 'otter_native', 'game_sync', 'game_runtime')
    with tempfile.TemporaryDirectory(prefix='flan-motion-') as tmp:
        reel, raw = Path(tmp)/'reel', Path(tmp)/'sorpresas.gray'
        subprocess.run([os.environ.get('CC', 'cc'), '-std=c11', '-O2', '-w', f'-I{display}',
                        str(Path(__file__).with_name('act_reel.c')), *(str(display/f'{unit}.c') for unit in units),
                        '-o', str(reel)], check=True)
        width, height = map(int, subprocess.check_output([reel, '--size'], text=True).split('x'))
        with raw.open('wb') as stream:
            subprocess.run([reel], stdout=stream, check=True)
        frames, rest = divmod(raw.stat().st_size, width*height)
        assert frames and not rest
        encode(raw, 'sorpresas.mp4', width, height, 2)
        print('sorpresas.mp4', frames, 'frames')


def fractales():
    """A minute on the linked displays, with the normal action key changing the dive."""
    with tempfile.TemporaryDirectory(prefix='flan-motion-') as tmp:
        raw = Path(tmp)/'fractales.gray'
        workers = Workers()
        try:
            with raw.open('wb') as stream:
                for i in range(480):
                    frame = panel(workers, 32, 1, i, 'fractales')
                    for row in frame:
                        stream.write(bytes(row))
        finally:
            workers.close()
        assert raw.stat().st_size == 480*136*160
        encode(raw, 'fractales.mp4', 136, 160, 5)
        print('fractales.mp4 480 frames')


def recorrido(wpm, count):
    """Keep the native grid intact, with two independent pairs and two single panels."""
    name = f'barrio-{wpm}ppm.mp4'
    workers = Workers()
    widths = (136, 68, 136, 68)
    previous = None
    peak = [(0, 0)] * 4
    with tempfile.TemporaryDirectory(prefix='flan-motion-') as tmp:
        raw = Path(tmp)/'walk.gray'
        try:
            with raw.open('wb') as stream:
                for i in range(count+8):
                    views = [panel(workers, 31, k//2, i, wpm, bool(k%2)) for k in range(4)]
                    if i < 8:
                        continue
                    # Check motion below the header, excluding the status band.
                    now = [int.from_bytes(bytes(v for row in view[28:144] for v in row), 'big')
                           for view in views]
                    if previous is not None:
                        for k, width in enumerate(widths):
                            changed = (now[k]^previous[k]).bit_count()//8
                            assert 0 < changed < width*116//2, (wpm, k, i, changed)
                            peak[k] = max(peak[k], (changed, i-8))
                    previous = now
                    for k in (0, 2):
                        if k:
                            stream.write(bytes([112])*(208*4))
                        for a, b in zip(views[k], views[k+1]):
                            stream.write(bytes(a+[112]*4+b))
        finally:
            workers.close()
        assert raw.stat().st_size == count*208*324
        encode(raw, name, 208, 324, 2)
        print(name, count, 'frames. Peak pixel change and frame', peak, flush=True)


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
                pairs = [panel(workers, design, dark, i, scene, solo=(scene == 'cruce' and dark))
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
            animation('barrio-orilla.gif', frames[170:218]+frames[636:700], len(pixels[0]), scale)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--barrio', action='store_true', help='Capture native-resolution street samples')
    parser.add_argument('--recorrido', action='store_true', help='Record both street routes and widths at 60 and 150 WPM')
    parser.add_argument('--fractales', action='store_true', help='Record four linked fractal dives at 8 fps')
    parser.add_argument('--sorpresas', action='store_true', help='Film every act of the toss key')
    args = parser.parse_args()
    if args.sorpresas:
        sorpresas()
        if not (args.fractales or args.recorrido or args.barrio):
            raise SystemExit
    if args.fractales:
        fractales()
        if not (args.recorrido or args.barrio):
            raise SystemExit
    if args.recorrido:
        recorrido(60, 1200)
        recorrido(150, 352)
        if not args.barrio:
            raise SystemExit
    if args.barrio:
        capture('barrio-paseo.gif', [(31, 0), (31, 1)], 8, 704, 'paseo', 1)
        capture('barrio-pesca.gif', [(31, 0), (31, 1)], 186, 64, 'pesca', 2)
        capture('barrio-cruce.gif', [(31, 0), (31, 1)], 465, 114, 'cruce', 1)
        raise SystemExit
    capture('barrio.gif', [(31, 0), (31, 1)], 8, 308)
    capture('fractales.gif', [(32, 1)], 0, 112)
    capture('ojos.gif', [(12, 0)], 4, 76)
    capture('acuario.gif', [(10, 0)], 332, 72)
