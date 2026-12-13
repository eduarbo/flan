"""Exercise linked Cortex-M4 RAP and split callbacks with deterministic I/O.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import re
import struct
from elftools.elf.elffile import ELFFile
import unicorn as uc
from unicorn.arm_const import (
    UC_CPU_ARM_CORTEX_M4,
    UC_ARM_REG_R0,
    UC_ARM_REG_R1,
    UC_ARM_REG_R2,
    UC_ARM_REG_R3,
    UC_ARM_REG_LR,
    UC_ARM_REG_PC,
    UC_ARM_REG_SP,
)

END, STACK, BASE = 0xFD000, 0x20017FF0, 0x20015000
ARGS = [UC_ARM_REG_R0, UC_ARM_REG_R1, UC_ARM_REG_R2, UC_ARM_REG_R3]


class Cortex:
    def __init__(self, path):
        self.m = m = uc.Uc(uc.UC_ARCH_ARM, uc.UC_MODE_THUMB | uc.UC_MODE_MCLASS)
        m.ctl_set_cpu_model(UC_CPU_ARM_CORTEX_M4)
        m.mem_map(0, 0x100000)
        m.mem_map(0x20000000, 0x18000)
        with path.open("rb") as f:
            elf = ELFFile(f)
            assert elf["e_machine"] == "EM_ARM"
            for s in elf.iter_segments():
                if s["p_type"] != "PT_LOAD":
                    continue
                assert s["p_vaddr"] + s["p_memsz"] <= BASE
                if s["p_filesz"]:
                    m.mem_write(s["p_vaddr"], s.data())
            self.sym = {
                s.name: s["st_value"]
                for s in elf.get_section_by_name(".symtab").iter_symbols()
            }
        self.handlers = {}
        m.hook_add(uc.UC_HOOK_CODE, self.dispatch)

    def dispatch(self, m, addr, size, _):
        if addr in self.handlers:
            self.handlers[addr](*(m.reg_read(r) for r in ARGS))
            m.reg_write(UC_ARM_REG_R0, 0)
            m.reg_write(UC_ARM_REG_PC, m.reg_read(UC_ARM_REG_LR))

    def hook(self, fn, cb):
        self.handlers[(self.sym[fn] if isinstance(fn, str) else fn) & ~1] = cb

    def call(self, fn, *args):
        m = self.m
        for reg, val in zip(ARGS, args):
            m.reg_write(reg, val)
        if len(args) > 4:
            m.mem_write(STACK, struct.pack("<I", args[4]))
        m.reg_write(UC_ARM_REG_SP, STACK)
        m.reg_write(UC_ARM_REG_LR, END | 1)
        m.emu_start(self.sym[fn] | 1, END, count=5000)
        assert (
            m.reg_read(UC_ARM_REG_PC) == END and m.reg_read(UC_ARM_REG_SP) == STACK
        ), fn
        return m.reg_read(UC_ARM_REG_R0)


def exercise(folder):
    left = Cortex(folder / "36-left-panel-rc/zephyr/zmk.elf")
    right = Cortex(folder / "36-right-bare-rc/zephyr/zmk.elf")
    sample = bytearray(32)
    sample[0], sample[2] = 7, 8
    cursor = None

    def send(buf, n, *_):
        nonlocal cursor
        cmd = right.m.mem_read(buf, n)
        assert cursor is None
        if n == 1:
            assert cmd[0] & 0xE0 == 0xA0
            cursor = cmd[0] & 31
        else:
            assert n == 2 and cmd[0] & 0xE0 == 0x80
            sample[cmd[0] & 31] = cmd[1]

    def receive(buf, n, *_):
        nonlocal cursor
        assert cursor is not None
        right.m.mem_write(buf, bytes(sample[cursor : cursor + n]))
        cursor = None

    # Intercept only the boundary methods of the actual session object.
    session = right.sym["session"]
    ops = int.from_bytes(right.m.mem_read(session, 4), "little")
    for f, cb in zip(
        struct.unpack("<III", right.m.mem_read(ops, 12)),
        [send, receive, lambda *_: None],
    ):
        right.hook(f, cb)
    packets, events, reports = [], [], []

    def transmit(ptr, *_):
        blob = right.m.mem_read(ptr, 16)
        assert blob[0] == 2
        # GCC can use a one-byte or four-byte enum in the packed container.
        found = [n for n in (1, 4) if blob[n : n + 3] == bytes([0, 1, 0xF0])]
        assert len(found) == 1, blob.hex()
        reg, sync, kind, code, value = struct.unpack_from("<BBBxHxxI", blob, found[0])
        packets.append((reg, kind, code, value, sync))

    def enqueue(device, kind, code, value):
        sync = left.m.mem_read(left.m.reg_read(UC_ARM_REG_SP), 1)[0]
        events.append(struct.pack("<IBBHI", device, sync, kind, code, value))

    def hid(*_):
        reports.append(
            struct.unpack("<hh", left.m.mem_read(left.sym["mouse_report"] + 2, 4))
        )

    right.hook("zmk_split_peripheral_report_event", transmit)
    left.hook("input_report", enqueue)
    left.hook("zmk_endpoints_send_mouse_report", hid)
    assert right.call("pin_open", session, 0) == 0
    assert sample[2:6] == bytes([0, 0, 1, 30])
    for i, (dx, dy) in enumerate(
        [(3, -4), (-3, 2), (255, 255), (-255, -255), (0, 25), (-10, 0)]
    ):
        sample[2] = 4
        sample[18:21] = bytes(
            [8 | 16 * (dx < 0) | 32 * (dy > 0), dx & 255, (-dy) & 255]
        )
        assert not right.call("pin_data", session, 10 * i, BASE)
        value = int.from_bytes(right.m.mem_read(BASE, 4), "little")
        assert not sample[2] and value
        right.m.mem_write(BASE, struct.pack("<IBBHI", 0, 1, 0xF0, 0x4650, value))
        right.call("split_input_handler_0", BASE)
        assert len(packets) == i + 1
        assert not left.call("zmk_input_split_report_peripheral_event", *packets[-1])
        assert len(events) == i + 1
        left.m.mem_write(BASE, events[-1])
        left.call("flan_xy_event", BASE)
        assert len(reports) == i + 1 and reports[-1] == (dx, dy), reports
        assert not any(left.m.mem_read(left.sym["mouse_report"] + 2, 4))
    for sync, kind, code, value in [
        (0, 240, 0x4650, 1),
        (1, 1, 0x4650, 1),
        (1, 240, 1, 1),
        (1, 240, 0x4650, 256),
        (1, 240, 0x4650, 0),
    ]:
        left.m.mem_write(BASE, struct.pack("<IBBHI", 0, sync, kind, code, value))
        left.call("flan_xy_event", BASE)
    assert len(reports) == 6
    # Drive the linked ZMK listeners after behavior dispatch. Physical key scan,
    # the timer generating scroll ticks, and delivery to the host are external.
    dt = (
        folder / "36-left-panel-rc/zephyr/include/generated/devicetree_generated.h"
    ).read_text()
    callbacks = {
        name: "input_handler_" + n
        for n, name in re.findall(
            r"#define DT_N_INST_(\d+)_zmk_input_listener\s+DT_N_S_(mkp|msc)_input_listener",
            dt,
        )
    }
    assert set(callbacks) == {"mkp", "msc"}
    # ZMK rejects events without their originating device. Resolve phandles
    # against the linked image instead of fabricating a device pointer.
    devices = {}
    for name in callbacks:
        target = re.search(
            rf"#define DT_N_S_{name}_input_listener_P_device_IDX_0_PH\s+(\w+)", dt
        )[1]
        ordinal = re.search(rf"#define {target}_ORD\s+(\d+)", dt)[1]
        devices[name] = left.sym["__device_dts_ord_" + ordinal]
    controls = []

    def inspect_report(*_):
        controls.append(
            struct.unpack("<Bhhhh", left.m.mem_read(left.sym["mouse_report"] + 1, 9))
        )

    left.hook("zmk_endpoints_send_mouse_report", inspect_report)

    def act(name, kind, code, value, expected):
        left.m.mem_write(
            BASE, struct.pack("<IBBHi", devices[name], 1, kind, code, value)
        )
        before = len(controls)
        left.call(callbacks[name], BASE)
        assert len(controls) == before + 1 and controls[-1] == expected, (
            name,
            controls,
        )
        assert not any(left.m.mem_read(left.sym["mouse_report"] + 2, 8))

    left.m.mem_write(BASE, struct.pack("<IBBHi", 0, 1, 1, 0x100, 1))
    left.call(callbacks["mkp"], BASE)
    assert not controls
    for button in (0, 2, 1):
        act("mkp", 1, 0x100 + button, 1, (1 << button, 0, 0, 0, 0))
        if button == 0:
            left.m.mem_write(BASE, events[0])
            left.call("flan_xy_event", BASE)
            assert controls[-1] == (1, 3, -4, 0, 0)
        act("mkp", 1, 0x100 + button, 0, (0, 0, 0, 0, 0))
    for delta in (1, -1):
        act("msc", 2, 8, delta, (0, 0, 0, delta, 0))
    assert len(controls) == 9
    print("ARM: 3 button pairs, drag with XY, wheel both ways, release and reset OK")
    assert right.call("pin_close", session) == 0 and sample[3:5] == bytes([2, 0])
    print(
        "ARM: 6 motions, 6 split events, 6 HID pairs, 5 invalid events rejected, shutdown OK"
    )
