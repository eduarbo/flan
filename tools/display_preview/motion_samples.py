#!/usr/bin/env python3
"""Capture the V1 display pairs through the same native workers as the catalog."""
# SPDX-License-Identifier: GPL-3.0-or-later
import base64
import subprocess
import tempfile
from pathlib import Path

from ported import Workers
from render import png, portrait
from serve import integer

OUT = Path(__file__).resolve().parents[2] / 'build/display-preview'


def panel(workers, design, dark, i):
    # Flan36 physical positions in the shared grid. Sweep rows and thumbs.
    positions = (13, 15, 17, 18, 20, 22, 34, 31, 29, 27, 25, 37, 39, 42, 46, 53, 51, 50, 48)
    keys = i // 4 if design == 12 else i // 2 if design == 31 else 0
    slot = positions[keys % len(positions)] if design == 12 else 255
    state = dict(design=design, battery=76, usb=0, ble=1, profile=0, bonded=1, connected=1,
                 layer=0, link=1, wpm=48 if design == 31 else 0, dark=dark, active=1, keys=keys,
                 paw=keys % 2, now=i*125, shared=1, syncMs=i*125, lastKey=slot,
                 handLeft=keys//2, handRight=(keys+1)//2)
    result = workers.render(dict(session=f'motion-{design}-{dark}', left=state, right=state), integer)
    left, right = (portrait(base64.b64decode(result[side]['frame'])) for side in ('left', 'right'))
    return [a+b for a, b in zip(left, right)]


def capture(name, designs, start, count):
    workers = Workers()
    with tempfile.TemporaryDirectory(prefix='flan-motion-') as tmp:
        frames = []
        try:
            for i in range(start+count):
                pairs = [panel(workers, design, dark, i) for design, dark in designs]
                if i < start:
                    continue
                path = Path(tmp)/f'{i:04d}.png'
                pixels = [a+[112]*4+b for a, b in zip(*pairs)] if len(pairs)==2 else pairs[0]
                png(path, pixels)
                frames.extend(['-delay', str(12+i%2), str(path)])
        finally:
            workers.close()
        gif = Path(tmp)/'motion.gif'
        subprocess.run(['magick', *frames, '-sample', '300%', '-loop', '0', str(gif)], check=True)
        dim = subprocess.check_output(['magick', 'identify', '-ping', '-format', '%wx%h ', gif], text=True)
        assert dim.split() == [f'{len(pixels[0])*3}x480']*count
        (OUT/name).write_bytes(gif.read_bytes())
        print(name, count, 'frames')


if __name__ == '__main__':
    capture('barrio.gif', [(31, 0), (31, 1)], 8, 308)
    capture('fractales.gif', [(32, 1)], 0, 112)
    capture('ojos.gif', [(12, 0)], 4, 76)
    capture('acuario.gif', [(10, 0)], 332, 72)
