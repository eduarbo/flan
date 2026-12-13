"""Run the 64 KiB ARM init entry with the upper 192 KiB unmapped.
SPDX-License-Identifier: GPL-3.0-or-later
"""

from elftools.elf.elffile import ELFFile
import struct
import unicorn as uc
from unicorn.arm_const import (
    UC_CPU_ARM_CORTEX_M4,
    UC_ARM_REG_SP,
    UC_ARM_REG_LR,
    UC_ARM_REG_PC,
    UC_ARM_REG_R0,
)


def exercise(elf):
    m = uc.Uc(uc.UC_ARCH_ARM, uc.UC_MODE_THUMB | uc.UC_MODE_MCLASS)
    m.ctl_set_cpu_model(UC_CPU_ARM_CORTEX_M4)
    m.mem_map(0, 0x100000)
    m.mem_map(0x20000000, 65536)
    m.mem_map(0x40000000, 4096)
    with elf.open("rb") as f:
        image = ELFFile(f)
        assert image["e_machine"] == "EM_ARM"
        for s in image.iter_segments():
            if s["p_type"] != "PT_LOAD":
                continue
            if s["p_vaddr"] >= 0x20000000:
                assert s["p_vaddr"] + s["p_memsz"] <= 0x20010000
            if s["p_filesz"]:
                m.mem_write(s["p_vaddr"], s.data())
        syms = {
            s.name: s["st_value"]
            for s in image.get_section_by_name(".symtab").iter_symbols()
        }

    def word(addr):
        return int.from_bytes(m.mem_read(addr, 4), "little")

    power, clear, end = 0x40000980, 0x40000988, 0xFC000
    entry = word(syms["__init_u1_limit_ram"])
    assert entry == syms["u1_limit_ram"] | 1
    assert syms["__kernel_ram_end"] == 0x20010000
    sp = word(0)
    assert syms["z_main_stack"] < sp <= 0x20010000
    writes = []

    def peripheral(cpu, op, reg, size, value, _):
        assert size == 4
        if op == uc.UC_MEM_READ:
            assert reg == power
            return
        assert reg == clear and value == 0x3F
        writes.append(value)
        if respond:
            cpu.mem_write(power, struct.pack("<I", word(power) & ~value))

    m.hook_add(
        uc.UC_HOOK_MEM_READ | uc.UC_HOOK_MEM_WRITE,
        peripheral,
        begin=0x40000000,
        end=0x40000FFF,
    )
    cases = 0
    for bits in range(64):
        for retained in [0, 1, 2, 4, 8, 16, 32, 63]:
            for respond in [True, False]:
                before = bits | (retained << 16)
                after = before if retained or not respond else 0
                rc = -16 if retained else -5 if after else 0
                writes.clear()
                m.mem_write(power, struct.pack("<I", before))
                m.reg_write(UC_ARM_REG_SP, sp)
                m.reg_write(UC_ARM_REG_LR, end | 1)
                m.emu_start(entry, end, count=150)
                assert (
                    m.reg_read(UC_ARM_REG_PC) == end and m.reg_read(UC_ARM_REG_SP) == sp
                )
                assert m.reg_read(UC_ARM_REG_R0) == rc & 0xFFFFFFFF
                assert writes == ([0x3F] if bits and not retained else [])
                assert word(power) == after
                assert struct.unpack("<IIi", m.mem_read(syms["u1_ram_probe"], 12)) == (
                    before,
                    after,
                    rc,
                )
                cases += 1
    print("64 KiB · RAM8 initialization", cases, "cases OK")
