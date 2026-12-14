"""Exercise the configured Flan36 thumb, raw edge gate and linked userspace on ARM.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from pathlib import Path
import json
import struct
import sys
from test_mode import Half, BUF, bindings, Matrix, uc, UC_ARM_REG_R0, UC_ARM_REG_LR, UC_ARM_REG_PC


def check_classic(folder, ms):
    """Exercise &mo and an edited &lt on a second configured image."""
    class Classic(Matrix):
        call = Half.call

    left = Classic(folder / "firmware/left/zephyr/zmk.elf")
    left.cpu.mem_write(left.symbols["selected_to_stock_map"], struct.pack("<36I", *range(36)))
    def intercept(cpu, pc, size, data):
        if pc in (left.symbols["raise_zmk_layer_state_changed"] & ~1, left.symbols["z_impl_k_uptime_ticks"] & ~1):
            cpu.reg_write(UC_ARM_REG_R0, 0)
            cpu.reg_write(UC_ARM_REG_PC, cpu.reg_read(UC_ARM_REG_LR))
    left.cpu.hook_add(uc.UC_HOOK_CODE, intercept)
    def edge(pos, down, time):
        left.cpu.mem_write(BUF, struct.pack("<IIB7xQ", 255, pos, down, time))
        return left.call("flan_lock_consume", BUF)
    for pos, layer in [(31, 1), (34, 2), (0, 2)]:
        for delay in (ms - 1, ms):
            assert not edge(pos, True, 100)
            # ZMK's LT hold resolves to &mo. Execute its actual press/release callbacks.
            left.cpu.mem_write(BUF + 32, struct.pack("<III", 0, layer, 0))
            left.call("mo_keymap_binding_pressed", BUF + 32, 0, pos)
            assert not edge(pos, False, 100 + delay)
            left.call("mo_keymap_binding_released", BUF + 32, 0, pos)
            assert left.call("zmk_keymap_highest_layer_active") == (layer if delay == ms else 0)
            if delay == ms:
                exit_key = {31: 10, 34: 30, 0: 0}[pos]
                assert edge(exit_key, True, 200 + ms)
                assert left.call("zmk_keymap_highest_layer_active") == 0
                assert edge(exit_key, False, 201 + ms)
    print(f"ARM classic {ms} ms, &mo / &lt and plain / dual ESC OK")



def check(folder):
    cfg = json.loads((folder / "configuration.json").read_text())
    ms = cfg['settings'].get('layerLockMs', 3000)
    if cfg['keymap'] == 'classic':
        return check_classic(folder, ms)
    left = Half(folder / "firmware/left/zephyr/zmk.elf", True)
    assert "flan_lock_consume" not in Half(folder / "firmware/right/zephyr/zmk.elf", False).symbols
    if not ms:
        assert "flan_lock_consume" not in left.symbols
        return
    left.stubs.update({left.symbols[k] & ~1: k for k in
                       ("raise_zmk_layer_state_changed", "raise_zmk_keycode_state_changed", "z_impl_k_uptime_ticks")})
    # Matrix skips SYS_INIT. Populate the single stock layout as physical_layouts.c does.
    left.cpu.mem_write(left.symbols["selected_to_stock_map"], struct.pack("<36I", *range(36)))
    keys = list(bindings(left, 36))
    thumb, escape = 34, 30
    assert keys[thumb][1] == 0x442b and keys[escape][1] & 255 == 41

    def edge(pos, down, time, consumed=False):
        event = struct.pack("<IIB7xQ", 0 if pos == thumb else 255, pos, down, time)
        left.cpu.mem_write(BUF, event)
        assert left.call("flan_lock_consume", BUF) == consumed, (pos, down, time)
        if not consumed:
            # ZMK's hold/tap decision is supplied here. The binding and layer state are real.
            left.call("ek_event", keys[pos][1], down, 0, time & 0xffffffff)

    def layer(expected):
        assert left.call("zmk_keymap_highest_layer_active") == expected
        assert left.call("ek_layers") == (1 | (1 << expected))
        assert left.call("ek_modifiers") == 0

    left.call("ek_init")
    for start, unlock in [(100, thumb), (0xfffffff0, escape)]:
        edge(thumb, True, start)
        edge(thumb, False, start + ms - 1)
        layer(0)
        start += ms + 200
        edge(thumb, True, start)
        edge(thumb, False, start + ms)
        layer(4)
        edge(16, True, start + ms + 10)
        edge(16, False, start + ms + 50)
        layer(4)
        edge(unlock, True, start + ms + 80, True)
        layer(0)
        edge(unlock, False, start + ms + 81, True)
        layer(0)
    for pos in (0, 16):
        edge(thumb, True, 100)
        edge(pos, True, 100 + ms - 1)
        edge(pos, False, 100 + ms + 1)
        edge(thumb, False, 200 + ms)
        layer(0)
        edge(pos, True, 100)
        edge(thumb, True, 200)
        edge(pos, False, 300)
        edge(thumb, False, 500 + ms)
        layer(0)
    edge(thumb, True, 100)
    edge(16, True, 100 + ms)
    edge(thumb, False, 101 + ms)
    edge(16, False, 102 + ms)
    layer(4)
    edge(escape, True, 105 + ms, True)
    edge(escape, False, 106 + ms, True)
    layer(0)
    print(f"ARM solo layer lock {ms} ms, both thumb/ESC exits, overlap on both halves, late chord OK")


if __name__ == "__main__":
    check(Path(sys.argv[1]))
