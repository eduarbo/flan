"""Exercise the installed design bindings, split sender and receiver on Cortex-M4.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import json
from pathlib import Path
import struct
import sys

from test_mode import BUF, Half, REGS, bindings, UC_ARM_REG_LR, UC_ARM_REG_PC, UC_ARM_REG_SP


class Display(Half):
    def __init__(self, filename, central):
        super().__init__(filename, central)
        self.wires = []
        self.routes = []
        self.ticks = 32768
        extra = ["z_impl_k_uptime_ticks", "k_work_submit"]
        if central:
            extra += ["zmk_split_central_invoke_behavior", "split_central_bt_get_status",
                      "zmk_activity_get_state", "zmk_battery_state_of_charge", "flan_status_local"]
        self.stubs.update({self.symbols[k] & ~1: k for k in extra})

    def intercept(self, cpu, pc, size, data):
        name = self.stubs.get(pc)
        if name == "zmk_split_central_invoke_behavior":
            ptr = cpu.reg_read(REGS[1])
            device = bytes(cpu.mem_read(self.u32(ptr), 12)).split(b"\0")[0]
            if self.u32(cpu.reg_read(UC_ARM_REG_SP) + 16):
                self.wires.append((device, self.u32(ptr + 4), self.u32(ptr + 8), cpu.reg_read(REGS[3])))
            elif cpu.reg_read(REGS[3]) == 0xf2:
                self.routes.append(self.u32(ptr + 8))
            result = -12 if self.busy else 0
        elif name == "split_central_bt_get_status":
            # Zephyr packs available, enabled and connections into three bytes.
            result = 0x020101 if self.connected else 0x000101
        elif name == "z_impl_k_uptime_ticks":
            cpu.reg_write(REGS[1], 0)
            result = self.ticks
        elif name == "zmk_battery_state_of_charge":
            result = 80
        elif name in ("k_work_submit", "zmk_activity_get_state", "flan_status_local"):
            result = 0
        else:
            return super().intercept(cpu, pc, size, data)
        cpu.reg_write(REGS[0], result)
        cpu.reg_write(UC_ARM_REG_PC, cpu.reg_read(UC_ARM_REG_LR))

    def deliver(self, frame):
        name, first, second, position = frame
        self.cpu.mem_write(BUF, name + b"\0")
        device = self.call("zmk_behavior_get_binding", BUF)
        assert device
        pressed = self.u32(self.u32(device + 8) + 8)
        self.cpu.mem_write(BUF + 16, struct.pack("<III", BUF, first, second))
        assert self.call(pressed, BUF + 16, 0, 0, position) == 0


def check(folder):
    cfg = json.loads((folder / "configuration.json").read_text())
    left, right = (Display(folder / "firmware" / side / "zephyr/zmk.elf", side == "left")
                   for side in ("left", "right"))
    size = int(cfg["keyboard"].removeprefix("flan"))
    actions = {value: i for i, (name, value, _) in enumerate(bindings(left, size * len(cfg["layers"])))
               if name == b"ddesign"}
    assert {0, 1, 2, 4, 5, 6} <= actions.keys()

    def pair():
        return left.call("flan_design_current"), left.call("flan_design_peer"), right.call("flan_design_current")

    def link(up):
        """The right half's link, through the firmware's own callbacks where it has them: it is told
        nothing until its first write goes out, and a link that comes back starts from nothing."""
        if "heard_by_right" in left.symbols:
            if up:
                left.call("link_up", 0, 0)
                left.call("heard_by_right", left.cpu.mem_read(left.symbols["cuts"], 1)[0])
            else:
                left.call("link_down", 0, 0)
        left.connected = up

    def flush():
        left.ticks += 4096
        left.call("send", 0)
        wires, left.wires = left.wires, []
        if not left.busy:
            for frame in wires:
                right.deliver(frame)
        return wires

    def press(action):
        i = actions[action]
        for down in (True, False):
            assert left.call("zmk_behavior_invoke_binding", left.symbols["zmk_keymap"] + 12 * i,
                             0, i // size, i % size, pressed=down) == 0
        return flush()

    link(True)
    flush()
    favorites = sorted(cfg["left"]["favorites"])
    start = favorites.index(cfg["left"]["design"])
    assert cfg["left"]["design"] == cfg["right"]["design"] and favorites == sorted(cfg["right"]["favorites"])
    for wanted in favorites[start + 1:] + favorites[:start + 1]:
        press(2)
        assert pair() == (wanted,) * 3, (wanted, pair())
        if wanted == 12:
            # Drive the actual status sender with an injected physical slot,
            # including a burst and an unavailable BLE buffer. Keep the keys,
            # WPM and power bits around it intact on both sides.
            fn = left.symbols["flan_keys_local"] & ~1
            del left.stubs[fn]
            def target(slot, ticks):
                left.cpu.mem_write(left.symbols["gaze"], bytes([slot]))
                left.routes.clear()
                left.ticks += ticks
                left.call("send", 0)
                return left.routes.copy()

            for slot in range(54):
                word, = target(slot, 4096)
                assert word >> 8 & 255 == slot+1
                right.receive(word, expected=word & 0xffffff)
            assert not target(8, 512)
            assert not target(23, 512)
            left.busy = True
            dropped, = target(49, 3072)
            left.busy = False
            assert target(49, 4096) == [dropped] and dropped >> 8 & 255 == 50
            assert not target(49, 4096)
            left.stubs[fn] = "flan_keys_local"
            print("Eyes: 54 positions, burst coalescing, retry and receiver OK")
    print("Full forward cycle aligned", len(favorites))
    for _ in range((favorites.index(25) - start) % len(favorites)):
        press(2)
    assert pair() == (25, 25, 25)
    press(1)
    print("Right-only at Snake", pair())
    assert pair() == (25, 26, 26)
    press(2)
    print("Both next", pair())
    assert pair() == (26, 26, 26), pair()
    press(4)
    assert pair() == (25, 26, 26)
    press(6)
    assert pair() == (24, 24, 24)
    press(2)
    left.busy = True
    frames = press(2)
    assert [f[0] for f in frames] == [b"dsync"]
    assert pair() == (26, 26, 25)
    left.busy = False
    assert not flush()
    replay, = flush()
    right.deliver(replay)
    assert pair() == (26, 26, 26)
    assert not any(flush() for _ in range(10))
    link(False)
    assert not press(2) and pair() == (27, 27, 26)
    link(True)
    flush()
    assert pair() == (27, 27, 27)
    print("Both directions, lost enqueue, one retry, duplicate and reconnect OK")


if __name__ == "__main__":
    check(Path(sys.argv[1]))
