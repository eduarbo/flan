"""Exercise the linked LVGL painter with LS0xx capabilities on Cortex-M4.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import struct
import sys
from pathlib import Path

sys.path.insert(
    0,
    str(Path(__file__).resolve().parents[2] / "design/proposals/pcb-v2/u1-a0/firmware"),
)
from test_arm import (
    END,
    STACK,
    UC_ARM_REG_LR,
    UC_ARM_REG_PC,
    UC_ARM_REG_R0,
    UC_ARM_REG_R1,
    UC_ARM_REG_SP,
    Matrix,
    uc,
)

# Layout of the pinned 32-bit LVGL 8 driver and draw context. Use a scratch
# region above _image_ram_end for the LVGL entry points only.
CTX = 0x20016000
AREA, CLIP, DISP = CTX + 32, CTX + 48, CTX + 64
DRIVER, DATA, DST = CTX + 128, CTX + 256, CTX + 512
SIZE = 68 * 20


def run(elf):
    image = Matrix(elf)
    m, symbols = image.cpu, image.symbols
    assert symbols["_image_ram_end"] < CTX
    (device,) = [
        p
        for k, p in symbols.items()
        if k.startswith("__device_dts_ord_")
        and image.u32(p + 4) == symbols["ls0xx_config"]
    ]

    def put(at, *words):
        m.mem_write(at, struct.pack("<" + "I" * len(words), *words))

    def call(name, a=0, b=0):
        m.reg_write(UC_ARM_REG_R0, a)
        m.reg_write(UC_ARM_REG_R1, b)
        m.reg_write(UC_ARM_REG_SP, STACK)
        m.reg_write(UC_ARM_REG_LR, END | 1)
        m.emu_start(symbols[name] | 1, END, count=1500000)
        assert m.reg_read(UC_ARM_REG_PC) == END

    put(CTX, DST, AREA, CLIP)
    put(DISP, DRIVER)
    put(DRIVER + 28, symbols["lvgl_set_px_cb_mono"] | 1)
    put(DRIVER + 76, DATA)
    put(DATA, device)
    call("ls0xx_get_capabilities", device, DATA + 4)
    assert image.u32(DATA + 4) == 160 + 68 * 65536 and image.u32(DATA + 12) == 16
    assert image.u32(DATA + 16) == 2
    stubs = {
        symbols["lv_event_get_draw_ctx"] & ~1: CTX,
        symbols["lv_obj_get_disp"] & ~1: DISP,
    }
    calls = {}
    counted = 0

    def count(cpu, pc, size, user):
        nonlocal counted
        if pc in stubs:
            cpu.reg_write(UC_ARM_REG_R0, stubs[pc])
            cpu.reg_write(UC_ARM_REG_PC, cpu.reg_read(UC_ARM_REG_LR))
            return
        counted += 1
        if pc in calls:
            calls[pc] += 1

    px = symbols["lvgl_set_px_cb_mono"] & ~1
    fast = symbols.get("flan_v1_copy_words", 0) & ~1
    m.hook_add(uc.UC_HOOK_CODE, count)
    for x, y, x2, y2, origin in [
        (0, 0, 159, 67, 0),
        (0, 23, 159, 37, 11),
        (7, 4, 99, 8, 4),
    ]:
        calls = {px: 0, fast: 0}
        counted = 0
        m.mem_write(AREA, struct.pack("<hhhh", 0, origin, 159, 67))
        m.mem_write(CLIP, struct.pack("<hhhh", x, y, x2, y2))
        raw = bytes((i * 193 + 29) % 256 for i in range(SIZE))
        m.mem_write(symbols["display"] + 8, raw)
        expected = bytearray([0xA5] * SIZE)
        m.mem_write(DST, bytes(expected))
        for row in range(y, y2 + 1):
            for col in range(x, x2 + 1):
                v = raw[row * 20 + col // 8] >> (7 - col % 8) & 1
                b = (row - origin) * 20 + col // 8
                mask = 1 << (col % 8)
                expected[b] = expected[b] & ~mask | v * mask
        call("paint")
        assert m.mem_read(DST, SIZE) == expected, (elf.name, x, y, calls)
        packed = bool(fast and x == 0)
        assert calls[px] == (0 if packed else (x2 - x + 1) * (y2 - y + 1))
        assert calls[fast] == int(packed)
        if y == 0:
            total = counted
    return total


if __name__ == "__main__":
    if not __debug__ or len(sys.argv) < 2:
        raise SystemExit("Pass firmware ELF paths, with assertions enabled")
    for path in sys.argv[1:]:
        elf = Path(path)
        print(
            elf.parents[1].name,
            run(elf),
            "instructions · full, clipped and fallback pixels OK",
            flush=True,
        )
