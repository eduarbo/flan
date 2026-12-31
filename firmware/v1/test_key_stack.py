#!/usr/bin/env python3
"""Measure the system queue's stack while keys are pressed, on images with the Flan display.

Runs the linked key path on an emulated Cortex-M4, from the message of the matrix or the radio to the key report and
the display's state: layer lock, hold-taps, keymap, behaviors and every listener. The clock, the kernel's queues and
the hardware are simulated, so it says nothing of time. It also holds the power-off and Boot keys of the map: two
seconds act, and any other key cancels them and is typed at once. Left undecided, they kept back all that was typed and
replayed it nested on release, 212 bytes past the end of this stack. ZMK's layer-taps still do it for 200 ms: on maps
that have them, they are let go one inside another.
"""
# SPDX-License-Identifier: GPL-3.0-or-later
import argparse
import itertools
from pathlib import Path
import random
import re
import struct

from test_stack import INTERRUPT, QUEUE, Cortex, pair_all  # sets the path of the emulator
from test_touch_arm import END
from unicorn.arm_const import UC_ARM_REG_BASEPRI, UC_ARM_REG_LR, UC_ARM_REG_R1, UC_ARM_REG_SP

TICKS = 32768
RAM = 0x20000000
RANDOM = 12           # sequences of 14 key changes, always the same ones


class Keyboard(Cortex):
    """One half. `key` delivers a key change and runs what the system queue would for the next milliseconds."""

    def __init__(self, path):
        super().__init__(path)
        self.now, self.timers, self.queue, self.inbox, self.done = 10 * TICKS, {}, [], [], []
        self.left = "peripheral_event_msgq" in self.sym
        self.need, self.held = 0, set()
        system = self.sym["k_sys_work_q"]

        def ticks(*_):
            self.m.reg_write(UC_ARM_REG_R1, 0)
            return self.now

        def later(work, _, low, high):   # the 64-bit delay is in r2 and r3
            self.timers[work] = self.now + (max(1, low) if high < 1 << 31 else 1)
            return 1

        def once(work, *delay):
            return 0 if work in self.timers else later(work, *delay)

        def submit(work, *_):
            if work not in self.queue:
                self.queue.append(work)
            return 1

        def sleep(low, *_):
            self.now += low

        def take(queue, into, *_):
            for i, (name, data) in enumerate(self.inbox):
                if self.sym[name] == queue:
                    self.m.mem_write(into, data)
                    del self.inbox[i]
                    return 0
            return -80   # -ENOMSG

        def power_off(*_):
            self.done.append("pwr")

        def reboot(*_):   # it does not return: leave the job there
            self.done.append("bth")
            self.m.reg_write(UC_ARM_REG_LR, END | 1)
            self.m.reg_write(UC_ARM_REG_SP, self.stack)
        for name, answer in {
            "z_impl_k_uptime_ticks": ticks, "k_work_reschedule": later, "k_work_schedule": once,
            "k_work_cancel_delayable": lambda work, *_: self.timers.pop(work, None) and 0, "k_work_submit": submit,
            "k_work_submit_to_queue": lambda queue, work, *_: submit(work) if queue == system else 1,
            "z_impl_k_sleep": sleep, "z_impl_k_msgq_get": take, "z_impl_k_msgq_put": lambda *_: 0,
            "z_impl_k_mutex_lock": lambda *_: 0, "z_impl_k_mutex_unlock": lambda *_: 0,
            "z_impl_k_sem_take": lambda *_: 0, "z_impl_k_sem_give": lambda *_: 0,
            "z_device_is_ready": lambda *_: 1, "zmk_display_is_initialized": lambda *_: 1, "zmk_pm_soft_off": power_off,
            "sys_reboot": reboot,
        }.items():
            if name in self.sym:
                self.hook(name, answer)
        # What the boot leaves ready: the matrix's handler and layout, the link, the pairings and the hold-taps.
        self.m.mem_write(self.sym["msg_processor"] + 4, struct.pack("<I", self.sym["zmk_physical_layouts_kscan_process_msgq"]))
        self.word("active", self.sym["_zmk_physical_layout_chosen"])
        positions = self.sizes["selected_to_stock_map"] // 4
        self.m.mem_write(self.sym["selected_to_stock_map"], struct.pack(f"<{positions}I", *range(positions)))
        self.matrix(path)
        if self.left:
            self.word("active_transport", self.sym["bt_central"])
            pair_all(self, path)
            if "behavior_hold_tap_init" in self.sym:
                self.call("behavior_hold_tap_init", 0)
        self.start = bytes(self.m.mem_read(RAM, self.end - RAM)), self.now

    def word(self, name, value=None):
        if value is None:
            return struct.unpack("<I", self.m.mem_read(self.sym[name], 4))[0]
        self.m.mem_write(self.sym[name], struct.pack("<I", value))

    def matrix(self, path):
        """Row and column of each position, from the compiled devicetree of this half."""
        tree = (path.parent / "zephyr.dts").read_text()
        node = re.search(r"zmk,matrix-transform\".*?map = < ([^>]+) >;", tree, re.S)
        offset = re.search(r"zmk,matrix-transform\"[^}]*?col-offset = < (0x[0-9a-f]+) >;", tree, re.S)
        offset = int(offset[1], 16) if offset and not self.left else 0
        columns = len(re.search(r"col-gpios = ([^;]+);", tree)[1].split(">,"))
        self.places = {}
        for position, cell in enumerate(int(x, 16) for x in node[1].split()):
            row, column = cell >> 8, (cell & 255) - offset
            if 0 <= column < columns:
                self.places[position] = row, column

    def reset(self):
        memory, self.now = self.start
        self.m.mem_write(RAM, memory)
        self.m.reg_write(UC_ARM_REG_BASEPRI, 0)
        self.timers, self.queue, self.inbox, self.done, self.held, self.need = {}, [], [], [], set(), 0

    def job(self, work):
        """One handler from the bottom of the queue's stack."""
        handler = struct.unpack("<I", self.m.mem_read(work + 4, 4))[0] & ~1
        self.sym["job"] = handler
        self.depths.pop("job", None)
        self.call("job", work, limit=3000000)
        self.need = max(self.need, self.depths["job"] + QUEUE + INTERRUPT)
        size = self.sizes["sys_work_q_stack"]
        assert self.need <= size, f"the keys run {self.need - size} B past the system queue's stack"

    def run(self):
        for _ in range(60):
            if not self.queue:
                return
            self.job(self.queue.pop(0))
        raise AssertionError("the queue does not empty")

    def wait(self, ms):
        end = self.now + round(ms * TICKS / 1000)
        while self.timers and min(self.timers.values()) <= end:
            work = min(self.timers, key=self.timers.get)
            self.now = max(self.now, self.timers.pop(work))
            self.job(work)
            self.run()
        self.now = max(self.now, end)

    def key(self, position, ms):
        """Press the key, or release it if it is held; then let time pass."""
        down = position not in self.held
        (self.held.add if down else self.held.remove)(position)
        if position in self.places:
            row, column = self.places[position]
            self.inbox.append(("physical_layouts_kscan_msgq", struct.pack("<III", row, column, not down)))
            self.queue.append(self.sym["msg_processor"])
        else:
            assert self.left, position
            self.inbox.append(("peripheral_event_msgq", bytes([0, 0, position, down]) + bytes(10)))
            self.queue.append(self.sym["peripheral_event_work"])
        self.run()
        assert not self.inbox, "the key change was not read"
        self.wait(ms)

    def typed(self):
        return bytes(self.m.mem_read(self.sym["keyboard_report"], self.sizes["keyboard_report"]))

    def switch(self, layer):
        self.word("_zmk_keymap_layer_state", self.word("_zmk_keymap_layer_state") ^ 1 << layer)

    def play(self, *steps, layer=None):
        """From rest, with that layer on."""
        self.reset()
        if layer:
            self.switch(layer)
        for step in steps:
            self.key(*step)
        return self.need


def keymap(path):
    """The binding of each position, layer by layer, from the compiled devicetree."""
    tree = (path.parent / "zephyr.dts").read_text()
    node = tree[tree.index('compatible = "zmk,keymap";'):]
    maps = re.findall(r"\sbindings = < &([^>]+?) >;", node[:node.index("\n\t};")])
    return [[key.strip() for key in one.split("&")] for one in maps]


def hold_alone(board, layers):
    """What the power-off and Boot holds do, and the sequences that ran past the stack when they kept the keys back."""
    worst, first = 0, len(layers[0]) - 6
    a, b, c, d = first + 1, first + 4, first + 2, first + 5   # thumbs
    letters = [p for p, key in enumerate(layers[0]) if key.split()[0] in ("kp", "ek") and 4 <= int(key.split()[1], 16) & 0xff < 30]
    for layer, keys in enumerate(layers):
        for hold, name in ((p, key.split()[0]) for p, key in enumerate(keys) if key.split()[0] in ("pwr", "bth")):
            for steps in (
                [(hold, 100), (a, 60), (a, 60), (hold, 20)],
                [(hold, 300), (b, 300), (a, 60), (b, 60), (first - 4, 300), (a, 300), (hold, 300)],
                [(hold, 20)] + [(p, 15) for p in (b, first - 10, a, b, b, a, b, first - 4, a, a, first - 4, hold)],
                [(b, 300), (a, 50), (hold, 20), (c, 5), (c, 5), (d, 20), (a, 20), (c, 5), (c, 1), (hold, 20)],
            ):
                worst = max(worst, board.play(*steps, layer=layer))
            # The right half restarts itself: from here it only gets the order.
            acts = [name] if name == "pwr" or hold in board.places else []
            board.play((hold, 2100), (hold, 20), layer=layer)
            assert board.done == acts, (name, layer, hold, "two seconds act", board.done)
            board.play((hold, 1900), (hold, 20), layer=layer)
            assert not board.done, (name, layer, hold, "less does nothing")
            letter = next(p for p in letters if p != hold)
            board.play((letter, 300))
            board.switch(layer)
            for step in (hold, 500), (letter, 1700), (hold, 20):
                board.key(*step)
            assert board.done == acts, (name, layer, hold, "letting go of a key held before does not cancel it", board.done)
            board.play((hold, 1000), layer=layer)
            board.switch(layer)
            before = board.typed()
            board.key(letter, 1)
            assert board.typed() != before, (name, "the other key waits")
            board.key(letter, 1)
            assert board.typed() == before, (name, "the other key stays down")
            board.wait(2100)
            board.key(hold, 20)
            assert not board.done, (name, layer, hold, "another key does not cancel it")
    return worst


def layer_taps(board, layers):
    """Up to four layer-taps down together, with mod-taps inside, let go before the first one is decided."""
    outer, mods = ([p for p, key in enumerate(layers[0]) if key.split()[0] == name] for name in ("lt", "mt"))
    worst = 0
    for down in itertools.islice(itertools.permutations(outer, min(4, len(outer))), 24):
        for one, other in itertools.islice(itertools.permutations(mods, 2), 6):
            for inside in ([one, one], [one, one, other, one]):
                worst = max(worst, board.play(*((p, 15) for p in [*down, *inside, *reversed(down)])))
    return worst


def exercise(path):
    board = Keyboard(path)
    positions = sorted(board.places) if not board.left else list(range(board.sizes["selected_to_stock_map"] // 4))
    worst = 0
    if board.left:
        layers = keymap(path)
        worst = max(hold_alone(board, layers), layer_taps(board, layers))
    thumbs = [p for p in positions if p >= len(positions) - 6] if board.left else positions
    chance = random.Random(36)
    for _ in range(RANDOM):
        steps = [(chance.choice(thumbs if chance.random() < .7 else positions), chance.choice((1, 5, 20, 260))) for _ in range(14)]
        worst = max(worst, board.play(*steps))
    print(f"{path.parent.parent.name}: the keys need {worst} of {board.sizes['sys_work_q_stack']} B, an interrupt included")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Enable Python assertions.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("elf", type=Path, nargs="+", help="zephyr/zmk.elf of a build with the Flan display, beside its zephyr.dts")
    for elf in parser.parse_args().elf:
        exercise(elf.resolve())
