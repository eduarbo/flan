#!/usr/bin/env python3
"""Compare actual Cortex-M4 activity timers on two Flan firmware builds.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import re
import struct
import sys
from pathlib import Path

from test_arm import (Matrix, END, STACK, uc, UC_ARM_REG_LR, UC_ARM_REG_PC,
                      UC_ARM_REG_SP, UC_ARM_REG_R0, UC_ARM_REG_R1, UC_ARM_REG_R2, UC_ARM_REG_R3)

HZ = 32768


def simulate(path, inputs, usb, fail):
    image = Matrix(path / "zephyr/zmk.elf")
    cpu, symbols = image.cpu, image.symbols
    # Start 10 s before the 32-bit millisecond clock wraps.
    start = (2**32 - 10000) * HZ // 1000 + 9
    now, due = start, None
    submitted = off = False
    ticks = checks = 0
    events = []

    def intercept(m, pc, size, service):
        nonlocal due, submitted, off, fail
        arg = m.reg_read(UC_ARM_REG_R0)
        result = 0
        if service == "z_impl_k_uptime_ticks":
            result = now
        elif service == "k_uptime_get":
            result = now * 1000 // HZ
        elif service == "z_impl_k_timer_start":
            low, high = m.reg_read(UC_ARM_REG_R2), m.reg_read(UC_ARM_REG_R3)
            delay, = struct.unpack("<q", struct.pack("<II", low, high))
            period, = struct.unpack("<q", m.mem_read(m.reg_read(UC_ARM_REG_SP), 8))
            assert period == HZ
            if arg == symbols["activity_timer"]:
                due = now + delay if delay >= 0 else -2 - delay
                assert due > now
            else:
                assert arg == symbols["wpm_timer"] and delay == HZ
                events.append((now - start, "wpm on"))
        elif service == "z_impl_k_timer_stop":
            assert arg == symbols["wpm_timer"]
            events.append((now - start, "wpm off"))
        elif service == "k_work_submit":
            assert arg == symbols["activity_work"] and not submitted
            submitted = True
            result = 1
        elif service == "zmk_usb_get_conn_state":
            result = int(usb[0] <= now - start < usb[1])
            events.append((now - start, "usb", result))
        elif service == "raise_zmk_activity_state_changed":
            events.append((now - start, "activity", arg & 255))
            # Dispatch the real Flan timer listener synchronously before PM.
            m.reg_write(UC_ARM_REG_PC, symbols["u1_activity"] | 1)
            return
        elif service == "zmk_pm_suspend_devices":
            result = -1 if fail else 0
            events.append((now - start, "suspend", result))
            fail = False
        elif service == "zmk_pm_resume_devices":
            events.append((now - start, "resume"))
        elif service == "sys_poweroff":
            events.append((now - start, "off"))
            off = True
            m.reg_write(UC_ARM_REG_SP, STACK)
            m.reg_write(UC_ARM_REG_PC, END)
            return
        m.reg_write(UC_ARM_REG_R0, result & 0xffffffff)
        m.reg_write(UC_ARM_REG_R1, (result >> 32) & 0xffffffff)
        m.reg_write(UC_ARM_REG_PC, m.reg_read(UC_ARM_REG_LR))

    hooks = []
    for service in ("k_uptime_get", "z_impl_k_uptime_ticks", "z_impl_k_timer_start",
                    "z_impl_k_timer_stop", "k_work_submit", "zmk_usb_get_conn_state",
                    "raise_zmk_activity_state_changed", "zmk_pm_suspend_devices",
                    "zmk_pm_resume_devices", "sys_poweroff"):
        if service in symbols:
            addr = symbols[service] & ~1
            hooks.append(cpu.hook_add(uc.UC_HOOK_CODE, intercept, service, addr, addr))

    def run(name, arg=0):
        cpu.reg_write(UC_ARM_REG_R0, arg)
        cpu.reg_write(UC_ARM_REG_LR, END | 1)
        cpu.emu_start(symbols[name] | 1, END, count=4000)
        assert cpu.reg_read(UC_ARM_REG_PC) == END and cpu.reg_read(UC_ARM_REG_SP) == STACK, name

    run("activity_init")
    inputs = list(inputs)
    while not off:
        assert start < due <= start + HZ * 1805
        if inputs and start + inputs[0] <= due:
            now = start + inputs.pop(0)
            run("activity_event_listener")
            continue
        now = due
        due += HZ
        ticks += 1
        run("activity_expiry_function", symbols["activity_timer"])
        if submitted:
            submitted = False
            checks += 1
            run("activity_work_handler", symbols["activity_work"])
    assert not inputs
    for hook in hooks:
        cpu.hook_del(hook)
    return events, ticks, checks


def compare(old, new):
    config = (new / "zephyr/.config").read_text()
    assert config == (old / "zephyr/.config").read_text()
    assert "CONFIG_SYS_CLOCK_TICKS_PER_SEC=32768" in config
    idle = int(re.search(r"^CONFIG_ZMK_IDLE_TIMEOUT=(\d+)", config, re.M)[1]) // 1000
    assert idle in (30, 300) and "CONFIG_ZMK_IDLE_SLEEP_TIMEOUT=900000" in config
    for keys, usb, fail in (([], (0, 0), False),
                            ([HZ - 1, 3*HZ, idle*HZ - 1, idle*HZ + 4, (2*idle+3)*HZ + 7],
                             (0, (2*idle+908)*HZ), True)):
        prior, calls, work = simulate(old, keys, usb, fail)
        events, ticks, checks = simulate(new, keys, usb, fail)
        assert prior == events, (new.name, prior, events)
        assert ticks < calls and checks < work and events[-1][1] == "off"
        if not keys:
            assert events[-1][0] == HZ * 901 and (HZ*(idle+1), "activity", 1) in events
            print(new.name, "expiries", calls, "->", ticks, "work", work, "->", checks, end=" ")
        else:
            assert [e[2] for e in events if e[1] == "activity"] == [1, 0, 1, 2], events
            assert any(e[1] == "resume" for e in events)
            if "CONFIG_USB_DEVICE_STACK=y" in config:
                assert any(e[1:] == ("usb", 1) for e in events)
            print("wake, wrap, USB policy and suspend retry OK")


if __name__ == "__main__":
    if not __debug__ or len(sys.argv) != 3:
        raise SystemExit("Pass the baseline and new firmware directories with assertions enabled.")
    compare(Path(sys.argv[1]), Path(sys.argv[2]))
