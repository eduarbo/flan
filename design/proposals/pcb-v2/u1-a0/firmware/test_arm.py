#!/usr/bin/env python3
"""Check U1 RAM, BLE and key delivery and compare matrices on Cortex-M4.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from pathlib import Path
import argparse
import struct
import statistics
from elftools.elf.elffile import ELFFile
import unicorn as uc
from unicorn.arm_const import (UC_CPU_ARM_CORTEX_M4, UC_ARM_REG_SP, UC_ARM_REG_PC,
                               UC_ARM_REG_R0, UC_ARM_REG_R1, UC_ARM_REG_R2, UC_ARM_REG_R3,
                               UC_ARM_REG_LR)

STACK = 0x20017ff0
END, CALLBACK = 0xfc000, 0xfd000
PORTS = (0x50000000, 0x50000300)


class Matrix:
    def __init__(self, file):
        self.cpu = m = uc.Uc(uc.UC_ARCH_ARM, uc.UC_MODE_THUMB | uc.UC_MODE_MCLASS)
        m.ctl_set_cpu_model(UC_CPU_ARM_CORTEX_M4)
        m.mem_map(0, 0x100000)
        m.mem_map(0x20000000, 0x18000)
        m.mem_map(PORTS[0], 4096)
        with Path(file).open("rb") as f:
            elf = ELFFile(f)
            assert elf["e_machine"] == "EM_ARM"
            for seg in elf.iter_segments():
                if seg["p_type"] != "PT_LOAD":
                    continue
                if seg["p_vaddr"] >= 0x20000000:
                    assert seg["p_vaddr"] + seg["p_memsz"] <= STACK - 4096
                if seg["p_filesz"]:
                    m.mem_write(seg["p_vaddr"], seg.data())
            syms = {s.name: s["st_value"] for s in elf.get_section_by_name(".symtab").iter_symbols()}

        self.symbols = syms
        self.pc = syms["kscan_matrix_read"] | 1
        self.schedule = syms["k_work_reschedule"] & ~1
        self.interrupt = syms["gpio_nrfx_pin_interrupt_configure"] & ~1
        self.data = data = syms["kscan_matrix_data_0"]
        self.config = config = syms["kscan_matrix_config_0"]
        self.device, = [a for k, a in syms.items() if k.startswith("__device_dts_ord_")
                        and self.u32(a+4) == config and self.u32(a+16) == data]
        self.state = syms["kscan_matrix_state_0"]
        assert self.u32(data+80) == self.state
        # Let each image run its own qsort, including the two-port fifth row.
        m.reg_write(UC_ARM_REG_SP, STACK)
        m.reg_write(UC_ARM_REG_R0, self.device)
        m.reg_write(UC_ARM_REG_LR, END | 1)
        m.emu_start(syms["kscan_matrix_init"] | 1, END, count=20000)
        assert m.reg_read(UC_ARM_REG_PC) == END and self.u32(data) == self.device
        self.rows = self.pins(self.u32(data+4), self.u32(data+8))
        self.cols = self.pins(self.u32(config), self.u32(config+4))
        assert self.u32(config+16) == len(self.rows) and self.u32(config+20) == len(self.cols)
        assert self.u32(config+24) == 1 and self.u32(config+32) == 1
        assert self.u32(config+8) == self.u32(config+12) == 5
        m.mem_write(data+12, struct.pack("<I", CALLBACK | 1))
        m.reg_write(UC_ARM_REG_SP, STACK)
        m.hook_add(uc.UC_HOOK_MEM_READ | uc.UC_HOOK_MEM_WRITE, self.gpio,
                   begin=PORTS[0], end=PORTS[0]+4095)
        self.delays = []
        self.started = None

    def attach(self):
        self.code_hook = self.cpu.hook_add(uc.UC_HOOK_CODE, self.execute)

    def rotation(self, symbol):
        """Exercise the linked nice!view rotation. Stub allocation and redraw only."""
        m = self.cpu
        obj, buf, heap = 0x20014000, 0x20014800, 0x20015b00
        assert self.symbols["_image_ram_end"] <= obj
        # lv_canvas_t.dsc at +60 on the pinned 32-bit LVGL build.
        # TRUE_COLOR, 68 x 68, 1 byte per lv_color_t even at depth 1.
        m.mem_write(obj + 60, struct.pack("<III", 4 | (68 << 10) | (68 << 21), 4624, buf))
        source = bytes(((i * 37 ^ (i >> 3) ^ (i >> 7)) & 1) for i in range(4624))
        expected = bytes(source[(67 - x) * 68 + y] for y in range(68) for x in range(68))
        m.mem_write(buf - 4, b"left" + source + b"tail")
        stubs = {self.symbols[k] & ~1: k for k in
                 ("lv_obj_invalidate", "lv_mem_alloc", "lv_mem_free")}
        count = redraws = allocations = 0
        live = set()

        def trace(cpu, pc, size, data):
            nonlocal count, redraws, allocations
            if pc not in stubs:
                count += 1
                return
            arg = cpu.reg_read(UC_ARM_REG_R0)
            if stubs[pc] == "lv_mem_alloc":
                assert arg == 68 and allocations < 2
                block = heap + allocations * 128
                allocations += 1
                live.add(block)
                cpu.reg_write(UC_ARM_REG_R0, block)
            elif stubs[pc] == "lv_mem_free":
                live.remove(arg)
            else:
                assert arg == obj
                redraws += 1
            cpu.reg_write(UC_ARM_REG_PC, cpu.reg_read(UC_ARM_REG_LR))

        hook = m.hook_add(uc.UC_HOOK_CODE, trace)
        m.reg_write(UC_ARM_REG_SP, STACK)
        m.reg_write(UC_ARM_REG_R0, obj)
        m.reg_write(UC_ARM_REG_R1, buf)
        m.reg_write(UC_ARM_REG_LR, END | 1)
        m.emu_start(self.symbols[symbol] | 1, END, count=2000000)
        m.hook_del(hook)
        assert m.reg_read(UC_ARM_REG_PC) == END and m.reg_read(UC_ARM_REG_SP) == STACK
        assert m.mem_read(buf - 4, 4632) == b"left" + expected + b"tail"
        assert redraws and not live and allocations == (2 if symbol == "rotate_canvas" else 0)
        return count

    def u32(self, at):
        return struct.unpack("<I", self.cpu.mem_read(at, 4))[0]

    def pins(self, addr, count):
        pins = {}
        for i in range(count):
            p = addr + i * 12
            port = self.u32(self.u32(self.u32(p)+4)+4)
            assert port in PORTS
            pins[port, 1 << (self.u32(p+4) & 255)] = self.u32(p+8)
        assert sorted(pins.values()) == list(range(count))
        return pins

    def gpio(self, m, access, addr, size, value, _):
        port = PORTS[int(addr >= PORTS[1] + 0x500)]
        reg = addr - port
        assert size == 4
        if access == uc.UC_MEM_WRITE:
            assert reg in (0x508, 0x50c)
            col = self.cols[port, value]
            self.lines.append((col, reg))
            if reg == 0x508:
                self.started = self.insns
            self.col = col if reg == 0x508 else None
        else:
            assert reg == 0x510 and self.col is not None
            if self.started is not None:
                self.delays.append(self.insns - self.started)
                self.started = None
            bits = sum(mask for (p, mask), row in self.rows.items()
                       if p == port and (row, self.col) in self.keys)
            self.lines.append((self.col, port, bits))
            m.mem_write(addr, struct.pack("<I", bits))

    def execute(self, m, pc, size, _):
        if pc not in (self.schedule, CALLBACK, self.interrupt):
            self.insns += 1
            return
        args = tuple(m.reg_read(reg) for reg in (UC_ARM_REG_R1, UC_ARM_REG_R2, UC_ARM_REG_R3))
        if pc == CALLBACK:
            self.events.append(args)
        elif pc == self.schedule:
            self.deadline = args[1:]
        else:
            assert args[1:] == (1 << 22, 1 << 26)  # LEVEL, HIGH
            self.wake.append((m.reg_read(UC_ARM_REG_R0), *args))
            self.irq += 1
        m.reg_write(UC_ARM_REG_R0, 0)
        m.reg_write(UC_ARM_REG_PC, m.reg_read(UC_ARM_REG_LR))

    def scan(self, keys):
        self.keys = keys
        self.events, self.lines, self.wake = [], [], []
        self.col = self.deadline = None
        self.insns = self.irq = 0
        m = self.cpu
        m.reg_write(UC_ARM_REG_R0, self.device)
        m.reg_write(UC_ARM_REG_LR, END | 1)
        m.emu_start(self.pc, END, count=20000)
        assert m.reg_read(UC_ARM_REG_PC) == END and m.reg_read(UC_ARM_REG_R0) == 0
        assert m.reg_read(UC_ARM_REG_SP) == STACK
        assert self.lines and (self.irq == len(self.rows)) == (self.deadline is None)
        return (self.events, self.lines, self.deadline, self.irq,
                bytes(m.mem_read(self.state, 2 * len(self.rows) * len(self.cols))))

    def check_wake(self):
        # Replay the last row interrupts into the real Zephyr GPIO driver.
        # A per-pin GPIOTE IN channel would keep the fast event path active.
        m = self.cpu
        m.hook_del(self.code_hook)
        services = {self.symbols[n] & ~1: n for n in (
            "nrfx_gpiote_input_configure", "nrfx_gpiote_trigger_enable",
            "nrfx_gpiote_channel_alloc", "nrfx_gpiote_channel_get")}
        configured, enabled = [], []

        def intercept(machine, pc, size, _):
            if pc not in services:
                return
            fn = services[pc]
            pin = machine.reg_read(UC_ARM_REG_R0)
            if fn == "nrfx_gpiote_input_configure":
                cfg = machine.reg_read(UC_ARM_REG_R2)
                assert machine.mem_read(cfg, 1)[0] == 5  # NRFX_GPIOTE_TRIGGER_HIGH
                assert self.u32(cfg + 4) == 0  # No dedicated IN channel
                configured.append(pin)
                machine.reg_write(UC_ARM_REG_R0, 0x0bad0000)  # NRFX_SUCCESS
            else:
                assert fn == "nrfx_gpiote_trigger_enable" and machine.reg_read(UC_ARM_REG_R1)
                enabled.append(pin)
            machine.reg_write(UC_ARM_REG_PC, machine.reg_read(UC_ARM_REG_LR))

        handle = m.hook_add(uc.UC_HOOK_CODE, intercept)
        for args in self.wake:
            for reg, value in zip((UC_ARM_REG_R0, UC_ARM_REG_R1, UC_ARM_REG_R2, UC_ARM_REG_R3), args):
                m.reg_write(reg, value)
            m.reg_write(UC_ARM_REG_LR, END | 1)
            m.emu_start(self.interrupt | 1, END, count=200)
            assert m.reg_read(UC_ARM_REG_PC) == END and m.reg_read(UC_ARM_REG_R0) == 0
        pins = sorted(32 * PORTS.index(p) + mask.bit_length() - 1 for p, mask in self.rows)
        assert sorted(configured) == pins and configured == enabled
        m.hook_del(handle)

    def ram(self):
        # Drive the init entry from the actual image. The upper 160 KiB are
        # unmapped for the entire test, including both advertising and scans.
        m = self.cpu
        power, clear = 0x40000980, 0x40000988
        entry = self.u32(self.symbols["__init_u1_limit_ram"])
        assert entry == self.symbols["u1_limit_ram"] | 1
        assert self.symbols["__kernel_ram_end"] == 0x20018000
        probe = self.symbols["u1_ram_probe"]
        m.mem_map(0x40000000, 4096)
        writes = []

        def peripheral(machine, op, reg, size, value, _):
            assert size == 4
            if op == uc.UC_MEM_READ:
                assert reg == power
                return
            assert reg == clear and value == 0x3e
            writes.append(value)
            if respond:
                machine.mem_write(power, struct.pack("<I", self.u32(power) & ~value))

        handle = m.hook_add(uc.UC_HOOK_MEM_READ | uc.UC_HOOK_MEM_WRITE, peripheral,
                            begin=0x40000000, end=0x40000fff)
        # Reset, already off, partial, retention in each unused section,
        # retention outside the mask, missing low section, write ignored.
        cases = [(0xffff, 0xffc1, 0), (1, 1, 0), (0x17, 1, 0),
                 (0x1003f, 0x10001, 0), (0x3e, 0x3e, -16), (0x3d, 1, 0),
                 (3, 1, 0), (0x3f, 0x3f, -5)]
        for bit in range(17, 22):
            retained = 0x3f | (1 << bit)
            cases.append((retained, retained, -16))
        for before, after, rc in cases:
            respond = rc != -5
            writes.clear()
            m.mem_write(power, struct.pack("<I", before))
            m.reg_write(UC_ARM_REG_LR, END | 1)
            m.emu_start(entry, END, count=100)
            assert m.reg_read(UC_ARM_REG_PC) == END and m.reg_read(UC_ARM_REG_SP) == STACK
            assert m.reg_read(UC_ARM_REG_R0) == (rc & 0xffffffff)
            assert writes == ([0x3e] if before != after or not respond else [])
            assert self.u32(power) == after
            assert struct.unpack("<IIi", m.mem_read(probe, 12)) == (before, after, rc)
        m.hook_del(handle)
        m.mem_unmap(0x40000000, 4096)
        return len(cases)

    def split(self, long_active=False):
        # Exercise the linked peer callbacks and the key path. Stop at the
        # Zephyr scheduler and connection API, before controller negotiation.
        m, syms = self.cpu, self.symbols
        services = {syms[n] & ~1: n for n in (
            "bt_conn_get_info", "bt_conn_le_param_update", "k_uptime_get",
            "raise_zmk_position_state_changed", "k_work_schedule", "k_work_reschedule",
            "k_work_cancel_delayable")}
        callbacks = syms["bt_conn_cb_u1_peer"]
        connected, disconnected, _, updated = struct.unpack("<4I", m.mem_read(callbacks, 16))
        assert updated == syms["updated"] | 1
        regs = (UC_ARM_REG_R0, UC_ARM_REG_R1, UC_ARM_REG_R2, UC_ARM_REG_R3)
        right, computer = 1, 2
        now, interval, latency = 0, 6, 30
        requests, jobs, keys = [], [], []

        def intercept(machine, pc, size, _):
            if pc not in services:
                return
            fn = services[pc]
            a, b, c, d = [machine.reg_read(r) for r in regs]
            rc = 0
            if fn == "k_uptime_get":
                rc = now
                machine.reg_write(UC_ARM_REG_R1, 0)
            elif fn == "bt_conn_get_info":
                # Zephyr dacab487: LE type, role, connection parameters, state.
                assert a in (right, computer)
                info = bytearray(36)
                struct.pack_into("<BB", info, 0, 1, a == computer)
                struct.pack_into("<HHH", info, 20, interval, latency, 400)
                info[32] = 2
                machine.mem_write(b, bytes(info))
            elif fn == "bt_conn_le_param_update":
                assert a == right
                requests.append(struct.unpack("<4H", machine.mem_read(b, 8)))
            elif fn == "raise_zmk_position_state_changed":
                ts, = struct.unpack("<Q", machine.mem_read(machine.reg_read(UC_ARM_REG_SP), 8))
                keys.append((a & 255, b, c & 255, ts))
                rc = 42
            else:
                assert a in (syms["link_work"], syms["pause_work"], syms["scan_work"])
                jobs.append((a, None if fn == "k_work_cancel_delayable" else c))
                rc = 1
            machine.reg_write(UC_ARM_REG_R0, rc)
            machine.reg_write(UC_ARM_REG_PC, machine.reg_read(UC_ARM_REG_LR))

        def run(fn, *args):
            for reg, arg in zip(regs, args):
                m.reg_write(reg, arg)
            m.reg_write(UC_ARM_REG_LR, END | 1)
            m.emu_start((syms[fn] if isinstance(fn, str) else fn) | 1, END, count=5000)
            assert m.reg_read(UC_ARM_REG_PC) == END and m.reg_read(UC_ARM_REG_SP) == STACK
            return m.reg_read(UC_ARM_REG_R0)

        def edge(source, pos, state):
            stamp = (1 << 34) + now
            m.mem_write(STACK, struct.pack("<Q", stamp))
            n = len(keys)
            assert run("__wrap_raise_zmk_position_state_changed", source, pos, state, 0) == 42
            assert keys[n:] == [(source, pos, state, stamp)]

        def negotiate(new, skip):
            nonlocal interval, latency
            start = len(requests)
            run("reconcile", computer, 0)
            run("reconcile", right, 0)
            assert requests[start:] == [(new, new, skip, 400)], requests
            interval, latency = new, skip
            run(updated, right, new, skip, 400)
            run("reconcile", right, 0)
            assert len(requests) == start + 1

        handle = m.hook_add(uc.UC_HOOK_CODE, intercept)
        run(connected, computer, 0)
        assert not jobs
        run(connected, right, 0)
        assert (syms["pause_work"], 8 * 32768) in jobs
        edge(255, 0, 1)
        edge(0, 33, 1)
        now = 8000
        run("short_pause", 0)
        run("reconcile", right, 0)
        assert not requests
        edge(255, 0, 0)
        edge(0, 33, 0)
        now += 8000
        run("short_pause", 0)
        assert jobs[-1] == (syms["link_work"], 0)
        negotiate(12, 15)
        if long_active:
            assert (syms["pause_work"], 22 * 32768) in jobs
            now += 21999
            run("reconcile", right, 0)
            assert len(requests) == 1
            now += 1
            run("short_pause", 0)
            assert m.mem_read(syms["activity_state"], 1) == bytes([0])
            negotiate(24, 7)
        edge(0, 33, 1)
        assert jobs[-1] == (syms["link_work"], 0)
        negotiate(6, 30)
        edge(0, 33, 0)
        now += 8000
        run("short_pause", 0)
        negotiate(12, 15)
        for state, new, skip in ((1, 24, 7), (0, 6, 30)):
            m.mem_write(syms["activity_state"], bytes([state]))
            run("u1_radio_activity", 0)
            negotiate(new, skip)
        run(disconnected, right, 0)
        assert jobs[-1] == (syms["pause_work"], None)
        m.hook_del(handle)
        return "/".join(str(p[0]) for p in requests)

    def advertising(self):
        # Drive the actual work handler, stubbing scheduler, BLE and profile
        # queries at their ABI boundaries. Inspect the parameter block at BLE
        # host entry before the driver consumes its caller's stack object.
        m = self.cpu
        self.insns = 0
        stubs = ("bt_le_adv_start", "bt_le_adv_stop", "k_work_schedule", "k_work_reschedule",
                 "zmk_ble_active_profile_is_open", "zmk_ble_active_profile_is_connected",
                 "as_zmk_activity_state_changed")
        services = {self.symbols[s] & ~1: s for s in stubs}
        calls = []
        connected, unpaired = False, False

        def intercept(machine, pc, size, _):
            if pc not in services:
                return
            fn = services[pc]
            arg, ad, n = [machine.reg_read(r) for r in (UC_ARM_REG_R0, UC_ARM_REG_R1, UC_ARM_REG_R2)]
            rc = 0
            if fn == "bt_le_adv_start":
                assert not connected and ad == self.symbols["zmk_ble_ad"] and n == 3
                assert machine.reg_read(UC_ARM_REG_R3) == 0
                fields = struct.unpack("<IIIII", machine.mem_read(arg, 20))
                assert not fields[4]
                calls.append(fields)
            elif fn == "bt_le_adv_stop":
                calls.append("stop")
            elif fn.startswith("k_work_"):
                assert arg == self.symbols["host_work"], (fn, hex(arg), hex(self.symbols["host_work"]), calls)
                calls.append(("due", n))
            elif fn == "zmk_ble_active_profile_is_open":
                rc = int(unpaired)
            elif fn == "zmk_ble_active_profile_is_connected":
                rc = int(connected)
            machine.reg_write(UC_ARM_REG_R0, rc)
            machine.reg_write(UC_ARM_REG_PC, machine.reg_read(UC_ARM_REG_LR))

        def run(name):
            m.reg_write(UC_ARM_REG_LR, END | 1)
            m.reg_write(UC_ARM_REG_R0, 0)
            m.emu_start(self.symbols[name] | 1, END, count=4000)
            assert m.reg_read(UC_ARM_REG_PC) == END and m.reg_read(UC_ARM_REG_SP) == STACK

        handle = m.hook_add(uc.UC_HOOK_CODE, intercept)
        run("update_advertising")
        fast, due = calls
        assert fast[2:4] == (160, 240) and due == ("due", 30 * 32768), calls
        calls.clear()
        run("u1_host_review")
        slow = (*fast[:2], 874, 874, 0)
        assert calls == ["stop", slow], calls
        calls.clear()
        run("u1_host_event")
        run("u1_host_review")
        assert calls == [("due", 0), "stop", fast, due], calls
        calls.clear()
        unpaired = True
        run("u1_host_review")
        unpaired, connected = False, True
        run("u1_host_review")
        assert not calls
        m.hook_del(handle)


def compare(before, after):
    a, b = Matrix(before), Matrix(after)
    cases = b.ram()
    print(f"RAM {cases} OK", end=", ")
    compare_input(a, b)


def compare_input(a, b, long_active=False):
    """Exercise the matrix and radio shared by U1 and nice!nano v2."""
    b.advertising()
    intervals = b.split(long_active)
    print(f"split 6/{intervals} OK, ADV 160–240 -> 874 -> 160–240 OK, ", end="")
    compare_matrix(a, b, optimized=True)


def compare_matrix(a, b, *, optimized):
    assert a.rows == b.rows and a.cols == b.cols
    pins = [(r, c) for r in range(len(a.rows)) for c in range(len(a.cols))]
    a.attach()
    b.attach()
    traces = []
    for pin in pins:
        traces.extend([{pin}] * 7 + [set()] * 6)
    group = set(pins[::3])
    traces.extend([group, set(), group, set()] + [group] * 14 + [set()] * 6)
    traces.extend([set(pins)] * 8 + [set()] * 6)
    traces.extend([{pins[0]}] * 6 + [set()] * 6)
    totals = [0, 0]
    holds = [[], []]
    for n, keys in enumerate(traces):
        ref, result = a.scan(keys), b.scan(keys)
        assert ref == result, (n, keys, ref, result)
        if n < 13 * len(pins):
            r, c = pins[n // 13]
            expected = {5: [(r, c, 1)], 12: [(r, c, 0)]}.get(n % 13, [])
            assert ref[0] == expected
        if n == len(traces) - 7:
            assert ref[0] == [(*pins[0], 1)]
        for i, routine in enumerate((a, b)):
            totals[i] += routine.insns
            if n < 13 * len(pins) and n % 13 == 6:
                holds[i].append(routine.insns)
    assert ref[3] == len(a.rows)
    b.check_wake()
    if optimized:
        assert sum(holds[1]) < sum(holds[0]) and totals[1] < totals[0]
    else:
        assert holds[1] == holds[0] and totals[1] == totals[0] and a.delays == b.delays
    assert len(a.delays) == len(b.delays) == len(traces) * len(a.cols)
    print(f"PORT {len(b.rows)} OK, {len(pins)} positions, "
          f"{len(traces)} scans, {totals[0]} -> {totals[1]} instructions "
          f"({100*(totals[1]/totals[0]-1):+.1f}%), held {statistics.mean(holds[0]):.1f}"
          f" -> {statistics.mean(holds[1]):.1f}, GPIO gap {min(a.delays)} -> {min(b.delays)}")



if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Enable assertions to validate the ELF files.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rotation", action="store_true", help="Compare two left-panel ELF rotations only")
    parser.add_argument("before", type=Path)
    parser.add_argument("after", type=Path)
    args = parser.parse_args()
    if args.rotation:
        old = Matrix(args.before).rotation("rotate_canvas")
        new = Matrix(args.after).rotation("__wrap_rotate_canvas")
        assert new < old
        print(f"4624 pixels OK, rotation {old} -> {new} instructions ({100*(new/old-1):+.1f}%)")
    else:
        compare(args.before, args.after)
