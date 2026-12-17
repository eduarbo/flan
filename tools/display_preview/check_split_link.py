#!/usr/bin/env python3
"""Two halves that start, drop out and come back at different moments, with the firmware's own code.
SPDX-License-Identifier: GPL-3.0-or-later

split_half.c compiles adapter_zmk.c, sync_zmk.c, view.c and the renderer once per half. This driver
gives them time, keys and a link with what the pinned ZMK does to it: the left counts as connected
before it has found where to write, and until then, or when its queue is full, messages are lost
without a word; the right listens only now and then at rest; a half that loses power is missed
when the link times out.

For each story it prints how long after the last event both halves draw the same shared scene, and
how long a half was still on its own scene once it knew it had a pair.

Usage: check_split_link.py [firmware/display folder]
"""
import ctypes
import itertools
import random
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DISPLAY = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / 'firmware/display'
PORTABLE = ('render', 'drawing', 'header', 'scenes', 'assets', 'duo', 'life', 'city', 'aquarium', 'solid',
            'panoramas', 'otter_native', 'game_sync', 'game_runtime')
LINK_TIMEOUT = 4000          # CONFIG_BT_PERIPHERAL_PREF_TIMEOUT
SETTLE = 2000                # FLAN_CELL_SETTLE_MS: no reading of the cell until then
IDLE = 300000                # CONFIG_ZMK_IDLE_TIMEOUT of the installed pair
SOON = 10000                 # both together by then: the link's timeout, its search and the copy
QUEUE = 8                    # ZMK's five messages and the radio's three buffers
SHARED = (9, 19, 20, 21, 22, 23, 24, 25, 29, 30, 31)
SEND = ctypes.CFUNCTYPE(None, ctypes.c_uint32, ctypes.c_uint32, ctypes.c_uint8, ctypes.c_uint8)


class State(ctypes.Structure):
    _fields_ = [(n, ctypes.c_uint32) for n in ('wall', 'phase', 'street', 'epoch', 'seq', 'accepted', 'changes')] + \
               [(n, ctypes.c_uint8) for n in ('design', 'shared', 'combo', 'ready', 'failed', 'running', 'failures', 'need')] + \
               [('picture', ctypes.c_uint8 * 1360)]


def build(folder, design):
    include = folder / 'include'
    names = set()
    for path in DISPLAY.glob('*.[ch]'):
        names |= set(re.findall(r'#include <((?:zephyr|zmk|drivers)/[^>]+|lvgl\.h)>', path.read_text()))
    for name in names:
        (include / name).parent.mkdir(parents=True, exist_ok=True)
        (include / name).write_text('#pragma once\n')
    common = ['cc', f'-I{ROOT / "firmware/v1"}', '-std=gnu11', '-O1', '-fPIC', '-w', f'-I{DISPLAY}', f'-I{include}']
    objects = []
    for name in PORTABLE:
        out = folder / f'{name}.o'
        if not out.exists():
            subprocess.run([*common, '-c', str(DISPLAY / f'{name}.c'), '-o', str(out)], check=True)
        objects.append(str(out))
    wrapped = '__wrap_bt_gatt_write_without_response_cb' in (DISPLAY / 'sync_zmk.c').read_text()
    made = []
    for side in ('left', 'right'):
        out = folder / f'{side}-{design}.dylib'
        options = ['-D__ZEPHYR__', f'-DSIM_CENTRAL={int(side == "left")}', f'-DSIM_DESIGN={design}',
                   '-DCONFIG_FLAN_DISPLAY_SYNC=1', '-DCONFIG_FLAN_DISPLAY_DESIGN_KEY=1', '-DCONFIG_ZMK_PM=1', '-DCONFIG_ZMK_BLE=1',
                   '-DCONFIG_FLAN_DISPLAY_BATTERY_PERCENT=1', '-DCONFIG_FLAN_KEYMAP_EDUARBO=0', '-DCONFIG_FLAN_DISPLAY_BOOT=0',
                   f'-DCONFIG_FLAN_DISPLAY_DESIGN={design}', f'-DCONFIG_FLAN_DISPLAY_PEER_DESIGN={design}',
                   '-DCONFIG_FLAN_DISPLAY_LAYER_NAMES="BASE,NUM,SYM"']
        if side == 'left':
            options += ['-DCONFIG_ZMK_SPLIT_ROLE_CENTRAL=1', '-DCONFIG_FLAN_DISPLAY_TOSS_KEY=1'] + (['-DFLAN_LINK_WRAP=1'] if wrapped else [])
        subprocess.run([*common, *options, '-shared', str(HERE / 'split_half.c'), *objects, '-o', str(out)], check=True)
        made.append(out)
    return made


class Half:
    """A half from one start to the next: each start loads a fresh copy of its memory."""
    copies = itertools.count()

    def __init__(self, image, now, send):
        own = image.with_name(f'{image.stem}-{next(self.copies)}.dylib')
        shutil.copyfile(image, own)
        self.code = ctypes.CDLL(str(own))
        own.unlink()
        self.born, self.keyed, self.active = now, now, True
        self.cable, self.reading, self.told = False, now + SETTLE, 0
        self.send = SEND(send)
        self.state = State()
        self.code.half_start(0, self.send)

    def call(self, name, now, *rest):
        getattr(self.code, name)(ctypes.c_uint32(now - self.born), *rest)

    def look(self, now):
        self.call('half_state', now, ctypes.byref(self.state))
        return self.state


class Pair:
    def __init__(self, images, seed, discovery=900, listens=225, draws=20):
        self.images = images
        self.random = random.Random(seed)
        self.discovery, self.listens, self.draws = discovery, listens, draws
        self.now = 0
        self.half = {}
        self.link = 0                # 0 none, 1 connected, 2 the left knows where to write
        self.change = None           # (when, next state of the link)
        self.lost = {}               # half -> when it misses the other
        self.queue = []
        self.dropped = 0
        self.alone = {'left': 0, 'right': 0}   # ms with a pair and a scene of its own
        self.worst = {'left': 0, 'right': 0}

    def transmit(self, p1, p2, position, state):
        if self.link != 2:
            self.dropped += 1
            return
        if len(self.queue) == QUEUE:
            self.queue.pop(3)
            self.dropped += 1
        self.queue.append((p1, p2, position, state))

    def start(self, side):
        if side in self.half:
            self.stop(side)
        self.half[side] = Half(self.images[side], self.now, self.transmit if side == 'left' else lambda *a: None)
        self.seek()

    def stop(self, side):
        del self.half[side]
        other = 'right' if side == 'left' else 'left'
        if self.link and other in self.half:
            self.lost[other] = self.now + LINK_TIMEOUT
        self.link, self.change, self.queue = 0, None, []

    def drop(self):
        """Out of range and back: both miss it, at their own moment."""
        for side in self.half:
            self.lost[side] = self.now + LINK_TIMEOUT + self.random.randrange(60)
        self.link, self.change, self.queue = 0, None, []

    def seek(self):
        if len(self.half) == 2 and not self.link and not self.lost and not self.change:
            self.change = (self.now + self.random.randrange(20, 900), 1)

    def cable(self, side, plugged):
        half = self.half[side]
        half.cable, half.reading = plugged, self.now + SETTLE
        half.call('half_power', self.now, ctypes.c_bool(plugged), ctypes.c_uint16(0))

    def key(self, side='left', wpm=40):
        for name, half in self.half.items():
            if name == 'left' and (side == 'left' or self.link) or name == 'right' and side == 'right':
                half.keyed = self.now
                if not half.active:
                    half.active = True
                    half.call('half_activity', self.now, 0)
                half.call('half_key', self.now, self.random.randrange(36), ctypes.c_bool(name == side), wpm if name == 'left' else 0)

    def step(self, ms=5):
        self.now += ms
        now = self.now
        for side in [s for s, at in self.lost.items() if at <= now]:
            del self.lost[side]
            if side in self.half:
                self.half[side].call('half_link', now, 0)
        self.seek()
        if self.change and self.change[0] <= now:
            self.link = self.change[1]
            self.change = (now + self.discovery, 2) if self.link == 1 else None
            for half in self.half.values():
                half.told = 0
            for side in ('right', 'left'):
                self.half[side].call('half_link', now, self.link)
        if self.link == 2 and 'right' in self.half and now % self.listens < ms:
            heard, self.queue = self.queue, []
            for wire in heard:
                self.half['right'].call('half_receive', now, *wire)
        for side, half in self.half.items():
            other = self.half.get('left' if side == 'right' else 'right')
            supply = other.code.half_supply() if other and self.link == 2 else 0
            if supply != half.told:
                half.told = supply
                half.call('half_peer', now, ctypes.c_uint8(supply))
            if half.active and now - half.keyed >= IDLE:
                half.active = False
                half.call('half_activity', now, 1)
            if half.reading and now >= half.reading:
                half.reading = None
                half.call('half_power', now, ctypes.c_bool(half.cable), ctypes.c_uint16(4150 if half.cable else 3900))
            half.call('half_run', now, ctypes.c_bool(self.random.randrange(100) < self.draws or now % 25 < ms))
            state = half.look(now)
            self.alone[side] = self.alone[side] + ms if state.combo and not state.ready else 0
            self.worst[side] = max(self.worst[side], self.alone[side])

    def run(self, ms, typing=0):
        end = self.now + ms
        while self.now < end:
            if typing and self.now % typing < 5:
                self.key('left' if self.random.randrange(2) else 'right', 30 + self.now // 1000 % 90)
            self.step()

    def joined(self):
        left, right = (self.half[s].look(self.now) for s in ('left', 'right'))
        if not (left.shared == right.shared == 2 and left.combo and right.combo and left.ready and right.ready):
            return False
        # The right's clock is the left's less what a message took to arrive.
        return left.epoch == right.epoch and not right.failed and not left.failed and \
            abs(left.phase - right.phase) <= self.listens + 60 and abs(left.street - right.street) <= 4 * (self.listens + 60)

    def until_joined(self, limit, typing=0):
        begin = self.now
        while self.now - begin < limit:
            if typing and self.now % typing < 5:
                self.key('left' if self.random.randrange(2) else 'right')
            self.step()
            if self.link == 2 and not self.queue and self.joined():
                return self.now - begin
        return None


def stories():
    """name, and what happens."""
    def both(p): p.start('left'); p.start('right')
    def late_right(p): p.start('left'); p.run(8000); p.start('right')
    def late_left(p): p.start('right'); p.run(8000); p.start('left')
    def right_again(p): both(p); p.run(15000, 300); p.start('right')
    def left_again(p): both(p); p.run(15000, 300); p.start('left')
    def right_off(p): both(p); p.run(15000, 300); p.stop('right'); p.run(20000); p.start('right')
    def left_off(p): both(p); p.run(15000, 300); p.stop('left'); p.run(20000); p.start('left')
    def away(p): both(p); p.run(15000, 300); p.drop()
    def idle_right(p): both(p); p.run(IDLE + 20000); p.start('right')
    def idle_away(p): both(p); p.run(IDLE + 20000); p.drop()
    def cable(p): both(p); p.run(50000, 300); p.cable('right', True); p.run(5000); p.cable('right', False)
    def cable_left(p): both(p); p.run(50000, 300); p.cable('left', True); p.run(5000); p.cable('left', False)
    return (('cable on the right', cable), ('cable on the left', cable_left), ('together', both), ('right later', late_right), ('left later', late_left),
            ('right restarts', right_again), ('left restarts', left_again),
            ('right off for a while', right_off), ('left off for a while', left_off),
            ('signal lost', away), ('at rest, right restarts', idle_right), ('at rest, signal lost', idle_away))


def judge(design):
    late, lines = 0, []
    with tempfile.TemporaryDirectory() as temporary:
        images = dict(zip(('left', 'right'), build(Path(temporary), design)))
        for name, story in stories():
            times, alone = [], 0
            for seed, (typing, discovery, listens) in enumerate(itertools.product((0, 250), (250, 900, 2500), (10, 225))):
                p = Pair(images, seed, discovery, listens)
                story(p)
                p.worst = {'left': 0, 'right': 0}
                times.append(p.until_joined(60000, typing) or 60000)
                alone = max(alone, *p.worst.values())
            missed = sum(t > SOON for t in times)
            late += missed
            lines.append(f'{design:2} {name:24} together in {max(times) / 1000:4.1f} s, on its own {alone / 1000:4.1f} s{f"  LATE {missed}/{len(times)}" if missed else ""}')
    return late, lines


def main():
    total = 0
    with ProcessPoolExecutor() as workers:
        for late, lines in workers.map(judge, SHARED):
            total += late
            print(*lines, sep='\n', flush=True)
    print('FAIL' if total else 'PASS', f'{total} late')
    return total > 0


if __name__ == '__main__':
    sys.exit(main())
