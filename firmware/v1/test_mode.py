"""Run the linked key behavior and display status receiver on emulated Cortex-M4s.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import struct
from test_input import Matrix
from test_arm import (uc, STACK, END, CALLBACK, UC_ARM_REG_SP, UC_ARM_REG_LR, UC_ARM_REG_PC,
                      UC_ARM_REG_R0, UC_ARM_REG_R1, UC_ARM_REG_R2, UC_ARM_REG_R3)

REGS = (UC_ARM_REG_R0, UC_ARM_REG_R1, UC_ARM_REG_R2, UC_ARM_REG_R3)
BUF = 0x20016000
KEYS = 0x005500AB  # 85 WPM, Caps Word, locks and sticky modifiers


def bindings(image, count):
    for i in range(count):
        addr = image.symbols["zmk_keymap"] + i * 12
        name = bytes(image.cpu.mem_read(image.u32(addr), 40)).split(b"\0")[0]
        yield name, image.u32(addr + 4), image.u32(addr + 8)


class Half(Matrix):
    def __init__(self, path, left):
        super().__init__(path)
        assert self.symbols["_image_ram_end"] < BUF
        services = ["z_device_is_ready", "flan_display_changed", "flan_view_update"]
        services += (["flan_sync_touch", "settings_save_one", "k_work_reschedule",
                      "flan_keys_local", "bt_conn_get_info"] if left else
                     ["zmk_split_bt_peripheral_is_connected"])
        self.stubs = {self.symbols[k] & ~1: k for k in services}
        self.stubs[CALLBACK] = "read"
        self.store = []
        self.jobs = []
        self.touches = 0
        self.connected = True
        self.cpu.hook_add(uc.UC_HOOK_CODE, self.intercept)

    def intercept(self, cpu, pc, size, data):
        name = self.stubs.get(pc)
        if not name:
            return
        a, b, c, _ = [cpu.reg_read(r) for r in REGS]
        rc = 0
        if name == "z_device_is_ready":
            rc = 1
        elif name == "k_work_reschedule":
            self.jobs.append((a, c))
        elif name == "flan_sync_touch":
            self.touches += 1
        elif name == "settings_save_one":
            assert cpu.mem_read(a, 13) == b"flanmode/eco\0" and c == 1
            self.store.append(cpu.mem_read(b, 1)[0])
        elif name == "read":
            assert c == 1
            cpu.mem_write(b, bytes([self.store[-1]]))
            rc = 1
        elif name == "flan_keys_local":
            rc = KEYS
        elif name == "flan_view_update":
            rc = 125
        elif name == "bt_conn_get_info":
            cpu.mem_write(b, bytes([1, a]))  # LE, local role
        elif name == "zmk_split_bt_peripheral_is_connected":
            rc = int(self.connected)
        cpu.reg_write(UC_ARM_REG_R0, rc)
        cpu.reg_write(UC_ARM_REG_PC, cpu.reg_read(UC_ARM_REG_LR))

    def call(self, fn, *args, pressed=False):
        cpu = self.cpu
        sp = STACK - 64
        cpu.reg_write(UC_ARM_REG_SP, sp)
        cpu.reg_write(UC_ARM_REG_LR, END | 1)
        for r, value in zip(REGS, args):
            cpu.reg_write(r, value)
        # Split binding event, 64-bit timestamp and local source after layer/position.
        cpu.mem_write(sp, struct.pack("<QQI", 100, 0xff, int(pressed)))
        addr = self.symbols[fn] if isinstance(fn, str) else fn
        cpu.emu_start(addr | 1, END, count=20000)
        assert cpu.reg_read(UC_ARM_REG_PC) == END and cpu.reg_read(UC_ARM_REG_SP) == sp, fn
        return cpu.reg_read(UC_ARM_REG_R0)

    def policy(self, eco):
        assert self.call("flan_mode_eco") == eco
        # flan_input: existing display callbacks are stubbed at a 125 ms deadline.
        for active, usb, design in [(0, 0, 1), (1, 0, 1), (0, 1, 1), (0, 0, 2)]:
            state = bytearray(256)
            state[2], state[11], state[12] = usb, active, design
            self.cpu.mem_write(BUF, bytes(state))
            park = eco and not active and not usb and design == 1
            assert self.call("__wrap_flan_view_update", BUF, 100) == (0 if park else 125)

    def receive(self, word):
        # Execute the peripheral's registered dsync release handler, then the
        # route reader, as the display listener does after the BLE callback.
        self.cpu.mem_write(BUF, b"dsync\0")
        dev = self.call("zmk_behavior_get_binding", BUF)
        assert dev
        handler = self.u32(self.u32(dev + 8) + 12)
        self.cpu.mem_write(BUF + 16, struct.pack("<III", BUF, 0x00567, word))
        assert self.call(handler, BUF + 16, 0, 0, 0xf2) == 0
        self.call("__wrap_flan_sync_route", BUF + 32, BUF + 33, BUF + 36)
        assert self.u32(BUF + 36) == (KEYS if self.connected else 0)


def exercise(original, central, peripheral, size, layers):
    left = Half(central, True)
    right = Half(peripheral, False)
    count = size * layers
    old = list(bindings(Matrix(original), count))
    new = list(bindings(left, count))
    changed = [i for i, key in enumerate(old) if key[0] == b"boothold"]
    assert changed
    for i in changed:
        old[i] = (b"pmode", 0, 0)
    assert old == new
    print(f"{count} compiled bindings, {len(changed)} Boot -> mode, {count-len(changed)} unchanged")

    def tap(i):
        layer, pos = divmod(i, size)
        binding = left.symbols["zmk_keymap"] + 12 * i
        prior = left.touches
        for pressed in (True, False):
            assert left.call("zmk_behavior_invoke_binding", binding, 0, layer, pos, pressed=pressed) == 0
        assert left.touches == prior + 1 and left.call("flan_mode_notice")
        assert left.jobs[-2:] == [(left.symbols["finish_work"], 49152),
                                  (left.symbols["replay_work"], 65536)]

    def send():
        return left.call("__wrap_flan_keys_local")

    left.policy(True)
    right.policy(True)
    for i in changed:
        tap(i)
        first = send()
        # Drop the immediate update. A single new snapshot must converge
        # even if duplicated. Absent and legacy status must not toggle it.
        left.call("mode_replay", 0)
        assert send() != first and left.touches >= 2
        for word in (send(), send(), KEYS):
            right.receive(word)
            right.policy(False)
        left.policy(False)
        tap(i)
        left.call("mode_finish", 0)
        assert not left.store and not left.call("flan_mode_notice")
        right.receive(send())
        right.policy(True)
    tap(changed[0])
    left.call("mode_finish", 0)
    assert left.store == [0]
    reboot = Half(central, True)
    reboot.store = [7]
    reboot.cpu.mem_write(BUF, b"eco\0")
    reboot.call("mode_load", BUF, 1, CALLBACK | 1, 0)
    reboot.policy(True)
    reboot.store = left.store
    reboot.cpu.mem_write(BUF, b"eco\0")
    reboot.call("mode_load", BUF, 1, CALLBACK | 1, 0)
    reboot.policy(False)
    left = reboot
    right.connected = False
    right.receive(send())
    right.policy(True)
    left.call("mode_connected", 1, 0)  # Host connection
    assert not left.jobs
    left.call("mode_connected", 0, 0)
    assert left.jobs == [(left.symbols["replay_work"], 65536)]
    left.call("mode_replay", 0)
    right.connected = True
    right.receive(send())
    right.policy(False)
    tap(changed[0])
    left.call("mode_finish", 0)
    assert left.store == [0, 1]
    right.receive(send())
    right.policy(True)
    print("ARM mode: tap, release, restore, coalescing, duplicate, lost update, reconnect, USB and idle OK")
