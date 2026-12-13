#!/usr/bin/env python3
"""Compare the revI UF2 builds with the matching reference ELF on Cortex-M4.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "design/proposals/pcb-v2/u1-a0/firmware"))
from test_arm import Matrix, compare_input


def run(name):
    size, side, mode = name.split("-")
    assert side == "left"
    # All three candidates share the same electrical matrix as stock.
    stock = "left" if size == "36" else f"flan{size}-left"
    before = ROOT / f"build/firmware-{stock}/zephyr/zmk.elf"
    after = ROOT / f"build/flan-v1/fw/{name}/zephyr/zmk.elf"
    old, new = Matrix(before), Matrix(after)
    assert old.symbols["__kernel_ram_end"] == new.symbols["__kernel_ram_end"] == 0x20040000
    assert "u1_limit_ram" not in new.symbols
    print(name, end=" ")
    if mode == "status":
        a = old.rotation("rotate_canvas")
        b = new.rotation("__wrap_rotate_canvas")
        assert b < a
        print(f"4624 pixels OK, rotation {a} -> {b}", end=", ")
    compare_input(old, new)


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Enable Python assertions.")
    for name in sys.argv[1:] or [f"{size}-left-{mode}" for size in (36, 42, 46, 54)
                                for mode in ("bare", "status", "companions")]:
        run(name)
