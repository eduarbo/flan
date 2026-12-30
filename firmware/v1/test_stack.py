#!/usr/bin/env python3
"""Measure ZMK's low-priority stack during a battery event that also redraws the Flan display.

Runs the linked battery work, the voltage driver, the event manager, its listeners and the display's state on an
emulated Cortex-M4, with every Bluetooth profile paired. The ADC, the clock and the kernel's queues are simulated,
so it says nothing of time. The standard Bluetooth level, sent afterwards from the same stack, is not run: its
longest way takes some 520 B by the disassembly, less than the event on the left half, which is the deeper one.
"""
# SPDX-License-Identifier: GPL-3.0-or-later
import argparse
from pathlib import Path
import struct
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "design/proposals/pcb-v2/touch"))
from elftools.elf.elffile import ELFFile  # noqa: E402
from test_touch_arm import Cortex  # noqa: E402
from unicorn.arm_const import UC_ARM_REG_R1  # noqa: E402

QUEUE = 8 + 56        # z_thread_entry and work_queue_main, under every job
INTERRUPT = 104 + 4   # one frame with the floating point registers, aligned; nested ones use another stack
ASSERTED = 448        # what adapter_zmk.c allows besides two copies of the state


def struct_info(path, name, wanted=()):
    """Size of a struct and {member: offset}, from the image's debug information."""
    with path.open("rb") as f:
        for unit in ELFFile(f).get_dwarf_info().iter_CUs():
            for die in unit.iter_DIEs():
                label = die.attributes.get("DW_AT_name")
                if die.tag == "DW_TAG_structure_type" and label and label.value.decode() == name and "DW_AT_byte_size" in die.attributes:
                    members = {c.attributes["DW_AT_name"].value.decode(): c.attributes["DW_AT_data_member_location"].value
                               for c in die.iter_children() if "DW_AT_name" in c.attributes}
                    return die.attributes["DW_AT_byte_size"].value, {k: members[k] for k in wanted}
    raise AssertionError(name)


def pair_all(cpu, path):
    """Every profile has a computer and every connection is taken, so that each is looked up to the end."""
    size, at = struct_info(path, "zmk_ble_profile", ["peer"])
    for profile in range(cpu.sizes["profiles"] // size):
        cpu.m.mem_write(cpu.sym["profiles"] + profile * size + at["peer"], bytes([1, profile + 1, 2, 3, 4, 5, 0xc6]))
    size, at = struct_info(path, "bt_conn", ["ref", "type"])
    for conn in range(cpu.sizes["acl_conns"] // size):
        cpu.m.mem_write(cpu.sym["acl_conns"] + conn * size + at["ref"], struct.pack("<I", 1))
        cpu.m.mem_write(cpu.sym["acl_conns"] + conn * size + at["type"], b"\1")  # BT_CONN_TYPE_LE


def exercise(path):
    cpu = Cortex(path)
    now, sent, redraws, lookups = 10 * 32768, [], [], []

    def ticks(*_):
        cpu.m.reg_write(UC_ARM_REG_R1, 0)
        return now

    def adc(_, sequence, *__):
        buffer, = struct.unpack("<I", cpu.m.mem_read(sequence + 8, 4))
        cpu.m.mem_write(buffer, struct.pack("<h", round(3800 / 5 * 4096 / 1200)))
        return 0
    for name, answer in {
        "adc_nrfx_read": adc, "adc_nrfx_channel_setup": lambda *_: 0, "z_device_is_ready": lambda *_: 1,
        "z_impl_k_uptime_ticks": ticks, "zmk_usb_get_conn_state": lambda *_: 0,
        "z_impl_k_mutex_lock": lambda *_: 0, "z_impl_k_mutex_unlock": lambda *_: 0,
        "zmk_display_is_initialized": lambda *_: 1, "zmk_display_work_q": lambda *_: 0,
        "k_work_reschedule": lambda *_: 1, "k_work_submit": lambda *_: 1,
        "k_work_submit_to_queue": lambda _, work, *__: redraws.append(work) or 1,
        "bt_bas_get_battery_level": lambda *_: 255, "bt_bas_set_battery_level": lambda level, *_: sent.append(level & 255),
    }.items():
        cpu.hook(name, answer)
    work = struct.pack("<I", cpu.sym["vddh_data"])
    device, = [a for n, a in cpu.sym.items() if n.startswith("__device_dts_ord_") and cpu.m.mem_read(a + 16, 4) == work]
    cpu.use("z_main_stack")
    assert cpu.call("vddh_init", device) == 0
    left = "split_central_split_run_q_stack" in cpu.sym
    assert left == ("profiles" in cpu.sym)
    if left:
        pair_all(cpu, path)
    cpu.use("lowprio_q_stack")
    cpu.call("zmk_battery_work", cpu.sym["battery_work"], limit=200000)
    assert len(sent) == 1 and redraws == [cpu.sym["flan_display_events_work"]], (sent, redraws)
    depth, size = cpu.depths["zmk_battery_work"], cpu.sizes["lowprio_q_stack"]
    need = depth + QUEUE + INTERRUPT
    asserted = 2 * struct_info(path, "flan_input")[0] + ASSERTED
    print(f"{path.parent.parent.name}: a battery event needs {need} of {size} B ({depth} + {QUEUE} of the queue + {INTERRUPT} of an interrupt)")
    assert need <= asserted, f"adapter_zmk.c asks for {asserted} B and an event needs {need}"
    assert need <= size, f"the battery event runs {need - size} B past its stack"


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Enable Python assertions.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("elf", type=Path, nargs="+", help="zephyr/zmk.elf of a build with the Flan display")
    for elf in parser.parse_args().elf:
        exercise(elf.resolve())
