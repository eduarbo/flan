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

END, RAM = 0xFD000, 0x20000000
ARGS = [UC_ARM_REG_R0, UC_ARM_REG_R1, UC_ARM_REG_R2, UC_ARM_REG_R3]


class Cortex:
    def __init__(self, path):
        self.m = m = uc.Uc(uc.UC_ARCH_ARM, uc.UC_MODE_THUMB | uc.UC_MODE_MCLASS)
        m.ctl_set_cpu_model(UC_CPU_ARM_CORTEX_M4)
        m.mem_map(0, 0x100000)
        with path.open("rb") as f:
            elf = ELFFile(f)
            assert elf["e_machine"] == "EM_ARM"
            symbols = list(elf.get_section_by_name(".symtab").iter_symbols())
            self.sym = {s.name: s["st_value"] for s in symbols}
            self.sizes = {s.name: s["st_size"] for s in symbols}
            self.end = self.sym["__kernel_ram_end"]
            self.base = self.end - 64  # harness input only, outside the linked image
            assert RAM < self.sym["_image_ram_end"] <= self.base
            m.mem_map(RAM, self.end - RAM)
            assert list(m.mem_regions())[-1][1] == self.end - 1
            for s in elf.iter_segments():
                if s["p_type"] != "PT_LOAD":
                    continue
                assert s["p_vaddr"] + s["p_memsz"] <= self.base
                if s["p_filesz"]:
                    m.mem_write(s["p_vaddr"], s.data())
        self.depths = {}
        self.stacks = {
            n
            for n in self.sym
            if "stack" in n and RAM <= self.sym[n] < self.base and self.sizes[n] >= 128
        }
        self.use("sys_work_q_stack")
        self.steps = 0
        self.handlers = {}
        m.hook_add(uc.UC_HOOK_CODE, self.dispatch)

    def use(self, name):
        assert name in self.stacks, (name, sorted(self.stacks))
        self.name = name
        self.lower = self.sym[name]
        self.stack = (self.lower + self.sizes[name] - 16) & ~7
        assert RAM <= self.lower < self.stack < self.base

    def summary(self):
        print(
            "ARM",
            (self.end - RAM) // 1024,
            "KiB. Isolated SP deltas:",
            self.depths,
            flush=True,
        )

    def dispatch(self, m, addr, size, _):
        self.low = min(self.low, m.reg_read(UC_ARM_REG_SP))
        assert self.low >= self.lower, (self.name, hex(self.low))
        self.steps += 1
        if addr in self.handlers:
            result = self.handlers[addr](*(m.reg_read(r) for r in ARGS))
            m.reg_write(UC_ARM_REG_R0, (result or 0) & 0xffffffff)
            m.reg_write(UC_ARM_REG_PC, m.reg_read(UC_ARM_REG_LR))

    def hook(self, fn, cb):
        self.handlers[(self.sym[fn] if isinstance(fn, str) else fn) & ~1] = cb

    def call(self, fn, *args, limit=5000):
        self.steps = 0
        self.low = self.stack
        m = self.m
        for reg, val in zip(ARGS, args):
            m.reg_write(reg, val)
        if len(args) > 4:
            m.mem_write(self.stack, struct.pack("<I", args[4]))
        m.reg_write(UC_ARM_REG_SP, self.stack)
        m.reg_write(UC_ARM_REG_LR, END | 1)
        m.emu_start(self.sym[fn] | 1, END, count=limit)
        assert (
            m.reg_read(UC_ARM_REG_PC) == END and m.reg_read(UC_ARM_REG_SP) == self.stack
        ), fn
        self.depths[fn] = max(self.depths.get(fn, 0), self.stack - self.low)
        return m.reg_read(UC_ARM_REG_R0)


def power(right):
    reg = {0x304: 0, 0x804: 0, 0x806: 0, 0x809: 0}
    steps = []

    def read(addr, dest, *_):
        steps.append(("read", addr))
        right.m.mem_write(dest, bytes([reg[addr]]))

    def write(addr, value, *_):
        assert (addr, value) == (0x803, 1)
        steps.append(("cut", addr))

    right.hook("u1_rd", read)
    right.hook("u1_wr", write)
    right.hook("u1_wait_ms", lambda n, *_: steps.append(("wait", n)))
    # Hold the returned status independent of every write, including stuck-on.
    for status in range(32):
        reg[0x804] = status
        for cut in (0, 1):
            steps.clear()
            passed = not right.call("flan_aux_guard", cut)
            assert passed == (status & 12 == 0 if cut else status & 28 == 20)
            prefix = [("cut", 0x803), ("wait", 2)] if cut else []
            assert steps[: len(prefix) + 1] == prefix + [("read", 0x804)]
            assert all(action == "read" for action, _ in steps[len(prefix) :])
    for addr, value in [(0x304, 1), (0x806, 1), (0x806, 8), (0x809, 1)]:
        reg[addr] = value
        for cut in (0, 1):
            reg[0x804] = 0 if cut else 20
            assert right.call("flan_aux_guard", cut)
        reg[addr] = 0
    print("ARM: 64 switch states and 8 policy denials, only LDSW2 clear written")


def speed(elf):
    # struct dock_state, struct dock_view. Validate both the ABI and the raster.
    cpu = Cortex(elf)
    assert cpu.end == RAM + 65536
    if "display_work_stack_area" in cpu.stacks:
        cpu.use("display_work_stack_area")
    frame = cpu.sym["view"]
    state = bytes([38, 4, 2, 4, 5, 0, 0, 1]) + b"CFG".ljust(10, b"\0")
    history = bytes([25, 32, 26, 27, 50, 64, 55, 42, 54, 61])
    names = [k for k in cpu.sym if k.startswith("dock_render")]
    assert len(names) == 1, names
    fn = names[0]
    args = (frame, cpu.base) if fn == "dock_render" else (cpu.base,)

    def draw(fresh):
        if fresh:
            cpu.m.mem_write(frame, bytes(1389))
        cpu.m.mem_write(cpu.base, state + history)
        assert cpu.call(fn, *args, limit=400000) == 1
        result = bytes(cpu.m.mem_read(frame, 1389))
        assert result[1360:] == state + history + b"\1"
        return result, cpu.steps

    draw(True)
    full = delta = 0
    for wpm in [65, 70, 74, 62, 59, 53, 45, 20, 9, 0]:
        history = history[1:] + bytes([wpm])
        updated, cost = draw(False)
        expected, original = draw(True)
        assert updated == expected and cost < original, (cost, original)
        full += original
        delta += cost
    print(
        f"ARM: 10 WPM frames matched, {full} full vs {delta} incremental instructions"
    )
    cpu.summary()


def exercise(folder, compact=False):
    left = Cortex(folder / "36-left-panel-rc/zephyr/zmk.elf")
    right = Cortex(folder / "36-right-bare-rc/zephyr/zmk.elf")
    assert left.end == RAM + (64 if compact else 96) * 1024
    assert right.end == RAM + (64 if compact else 256) * 1024
    assert "flan_aux_guard" not in left.sym
    power(right)
    if compact:
        speed(folder / "36-left-panel-rc/zephyr/zmk.elf")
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
    # The linked callback must notify the real pacing boundary exactly once.
    # The native virtual clock runs the pacing implementation separately.
    activity = []
    left.hook("flan_pointer_activity", lambda *_: activity.append(1))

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
    if "_k_thread_stack_input" in left.stacks:
        left.use("_k_thread_stack_input")
    assert right.call("pin_open", session, 0) == 0
    assert sample[2:6] == bytes([0, 0, 1, 30])
    for i, (dx, dy) in enumerate(
        [(3, -4), (-3, 2), (255, 255), (-255, -255), (0, 25), (-10, 0)]
    ):
        sample[2] = 4
        sample[18:21] = bytes(
            [8 | 16 * (dx < 0) | 32 * (dy > 0), dx & 255, (-dy) & 255]
        )
        assert not right.call("pin_data", session, 10 * i, right.base)
        value = int.from_bytes(right.m.mem_read(right.base, 4), "little")
        assert not sample[2] and value
        right.m.mem_write(right.base, struct.pack("<IBBHI", 0, 1, 0xF0, 0x4650, value))
        right.call("split_input_handler_0", right.base)
        assert len(packets) == i + 1
        assert not left.call("zmk_input_split_report_peripheral_event", *packets[-1])
        assert len(events) == i + 1
        left.m.mem_write(left.base, events[-1])
        left.call("flan_xy_event", left.base)
        assert len(reports) == i + 1 and reports[-1] == (dx, dy), reports
        assert not any(left.m.mem_read(left.sym["mouse_report"] + 2, 4))
    for sync, kind, code, value in [
        (0, 240, 0x4650, 1),
        (1, 1, 0x4650, 1),
        (1, 240, 1, 1),
        (1, 240, 0x4650, 256),
        (1, 240, 0x4650, 0),
    ]:
        left.m.mem_write(left.base, struct.pack("<IBBHI", 0, sync, kind, code, value))
        left.call("flan_xy_event", left.base)
    assert len(reports) == len(activity) == 6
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
            left.base, struct.pack("<IBBHi", devices[name], 1, kind, code, value)
        )
        before = len(controls)
        left.call(callbacks[name], left.base)
        assert len(controls) == before + 1 and controls[-1] == expected, (
            name,
            controls,
        )
        assert not any(left.m.mem_read(left.sym["mouse_report"] + 2, 8))

    left.m.mem_write(left.base, struct.pack("<IBBHi", 0, 1, 1, 0x100, 1))
    left.call(callbacks["mkp"], left.base)
    assert not controls
    for button in (0, 2, 1):
        act("mkp", 1, 0x100 + button, 1, (1 << button, 0, 0, 0, 0))
        if button == 0:
            left.m.mem_write(left.base, events[0])
            left.call("flan_xy_event", left.base)
            assert controls[-1] == (1, 3, -4, 0, 0)
        act("mkp", 1, 0x100 + button, 0, (0, 0, 0, 0, 0))
    for delta in (1, -1):
        act("msc", 2, 8, delta, (0, 0, 0, delta, 0))
    assert len(controls) == 9 and len(activity) == 7
    print("ARM: 3 button pairs, drag with XY, wheel both ways, release and reset OK")
    assert right.call("pin_close", session) == 0 and sample[3:5] == bytes([2, 0])
    print(
        "ARM: 6 motions, 6 split events, 6 HID pairs, 5 invalid events rejected, shutdown OK"
    )
    left.summary()
    right.summary()
