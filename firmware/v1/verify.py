#!/usr/bin/env python3
"""Check nice!nano v2 images and package only validated revI outputs.
SPDX-License-Identifier: GPL-3.0-or-later
"""
import hashlib
import itertools
import json
import os
from pathlib import Path
import re
import struct
import subprocess
import sys
import tempfile
import zipfile

if not __debug__:
    raise SystemExit("Enable assertions to check firmware.")
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "build/flan-v1.2"
ZEPHYR = Path(os.environ["FLAN36_ZMK_WORKSPACE"]) / "zephyr"
sys.path.insert(0, str(ZEPHYR / "scripts/dts/python-devicetree/src"))
sys.path.insert(0, str(ROOT / "tools"))
from devicetree import dtlib
from check_firmware import keyboard_keys

SIZES = (36, 42, 46, 54)
SIDES = ("left", "right")
MODES = ("status", "bare", "companions")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def cells(prop):
    # GPIO specs mix controller references and literal cells.
    return list(struct.unpack(f">{len(prop.value) // 4}I", prop.value))


def controls(dt, keyboard, side, layer_count=4):
    keys, pinmap = keyboard_keys(keyboard)
    pins = pinmap[side]
    scan = dt.label2node["kscan0"].props
    transform = dt.label2node["default_transform"].props
    assert transform["map"].to_nums() == [k["row"] * 256 + k["column"] for k in keys]
    assert transform["columns"].to_num() == 12
    assert (transform["col-offset"].to_num() if "col-offset" in transform else 0) == (6 if side == "right" else 0)
    assert "wakeup-source" in scan and scan["diode-direction"].to_string() == "col2row"
    pm = dt.label2node["pro_micro"].props["phandle"].to_num()
    for axis, flag in (("row", 32), ("col", 0)):
        assert cells(scan[axis + "-gpios"]) == [v for pin in pins[axis+"s"] for v in (pm, pin, flag)]
    for bus in ("uart0", "i2c0", "spi1"):
        assert dt.label2node[bus].props["status"].to_string() == "disabled"
    layers = dt.get_node("/keymap").nodes
    assert len(layers) == layer_count
    return [(label, layer.props["bindings"].value) for label, layer in layers.items()]


def check_calls(prefix, elf, left, mode, still, runtime):
    # A linked wrapper need not be called by the intended driver.
    required = set()
    if left:
        required.update({
            ("zmk_physical_layouts_kscan_process_msgq", "raise_zmk_position_state_changed"),
            ("zmk_split_transport_central_peripheral_event_handler", "raise_zmk_position_state_changed"),
            ("start_scanning", "bt_le_scan_start"),
            ("split_central_bt_set_enabled", "bt_le_scan_stop"),
        })
    if mode != "bare":
        required.update({("display_tick_cb", "lv_timer_handler"), ("_lv_inv_area", "lv_timer_resume")})
        if mode == "status":
            required.add(("draw_top", "rotate_canvas"))
        else:
            required.update({("refresh", "flan_view_invalidate"), ("refresh", "lv_timer_resume")})
    if still:
        required.add(("refresh", "flan_view_update"))
    if runtime:
        required.add(("send", "flan_keys_local") if left else
                     ("flan_display_events_refresh_state", "flan_sync_route"))
    required = {(caller, "__wrap_" + target) for caller, target in required}
    if mode == "companions":
        required.add(("paint", "flan_v1_copy_panel"))
    required.update({("activity_expiry_function", "z_impl_k_timer_start"),
                     ("activity_expiry_function", "k_work_submit")})
    listing = subprocess.check_output([prefix+"objdump", "-d", elf], text=True)
    caller = None
    for line in listing.splitlines():
        if line.endswith(">:"):
            caller = line.split("<")[-1].split(">")[0].split(".")[0]
        elif "<" in line and re.search(r"\s(bl|b\.w)\s", line):
            required.discard((caller, line.split("<")[-1].split(">")[0]))
    assert not required, (elf, required)


def check_binary(folder, dt, left, mode, still, runtime):
    elf = folder / "zmk.elf"
    binary = (folder / "zmk.bin").read_bytes()
    start, length = dt.label2node["code_partition"].props["reg"].to_nums()
    assert (start, length) == (0x26000, 0xc6000)
    stack, reset = struct.unpack_from("<2I", binary)
    assert 0x20000000 < stack <= 0x20040000 and start < reset < start + len(binary) and reset & 1
    prefix = os.environ["CROSS_COMPILE"]
    with tempfile.TemporaryDirectory() as tmp:
        rebuilt = Path(tmp) / "image.bin"
        subprocess.run([prefix+"objcopy", "--gap-fill", "0xff", "--output-target=binary",
                        "--remove-section=.comment", "--remove-section=COMMON",
                        "--remove-section=.eh_frame", elf, rebuilt], check=True)
        assert rebuilt.read_bytes() == binary
    symbols = subprocess.check_output([prefix+"nm", elf], text=True)
    names = {s.split()[-1].split(".")[0] for s in symbols.splitlines() if s.strip()}
    assert {"u1_activity", "kscan_matrix_read", "battery_work"} <= names
    assert names.isdisjoint({"u1_limit_ram", "u1_probe", "u1_start", "__wrap_draw_battery"})
    for fn in ("__wrap_raise_zmk_position_state_changed", "u1_host_review", "short_pause",
               "__wrap_bt_le_scan_start", "__wrap_bt_le_scan_stop"):
        assert (fn in names) == left, fn
    for fn in ("__wrap_lv_timer_handler", "__wrap_lv_timer_resume", "__wrap_lvgl_flush_cb_mono",
               "ls0xx_write", "display_timer"):
        assert (fn in names) == (mode != "bare"), fn
    assert ("__wrap_rotate_canvas" in names) == (mode == "status")
    for fn in ("flan_display_step", "__wrap_flan_view_invalidate", "flan_cell_millivolts", "watch_work",
               "flan_v1_copy_panel", "flan_v1_copy_words"):
        assert (fn in names) == (mode == "companions"), fn
    assert ("__wrap_flan_view_update" in names) == still
    assert ("flan_mode_eco" in names) == runtime
    check_calls(prefix, elf, left, mode, still, runtime)
    data = (folder / "zmk.uf2").read_bytes()
    assert len(data) == ((len(binary) + 255) // 256) * 512
    for i in range(len(data)//512):
        block = data[512*i:512*(i+1)]
        address = start + i*256
        assert address + 256 <= start + length
        assert struct.unpack_from("<8I", block) == (0x0A324655, 0x9E5D5157, 0x2000, address,
                                                     256, i, len(data)//512, 0xADA52840)
        assert block[32:288] == binary[i*256:i*256+256].ljust(256, b"\x00")
        assert struct.unpack_from("<I", block, 508)[0] == 0x0AB16F30
    return data


def validate_board(folder, keyboard, side, mode, idle_ms=30000, sleep_ms=900000, layer_count=4, still=False, runtime=False):
    dt = dtlib.DT(str(folder / "zephyr.dts"))
    cfg = dict(re.findall(r"^CONFIG_(\w+)=(.*)$", (folder / ".config").read_text(), re.M))
    left = side == "left"
    for key in ("BOARD_NICE_NANO_V2", "BUILD_OUTPUT_UF2", "NRF_STORE_REBOOT_TYPE_GPREGRET",
                "ZMK_BATTERY_NRF_VDDH", "ZMK_SLEEP", "ZMK_BLE", "ZMK_SPLIT", "SOC_DCDC_NRF52X",
                "TICKLESS_KERNEL", "TIMEOUT_64BIT"):
        assert cfg.get(key) == "y", key
    for key in ("ZMK_USB", "ZMK_SPLIT_ROLE_CENTRAL"):
        assert (cfg.get(key) == "y") == left
    assert cfg["SRAM_SIZE"] == "256" and cfg["SYS_CLOCK_TICKS_PER_SEC"] == "32768"
    assert int(cfg["ZMK_IDLE_TIMEOUT"]) == idle_ms and int(cfg["ZMK_IDLE_SLEEP_TIMEOUT"]) == sleep_ms
    assert cfg["ZMK_BATTERY_REPORT_INTERVAL"] == "60"
    assert (cfg.get("ZMK_DISPLAY") == "y") == ("nice_view" in dt.label2node) == (mode != "bare")
    if mode != "bare":
        assert cfg["ZMK_DISPLAY_TICK_PERIOD_MS"] == "10" and cfg["LV_Z_VDB_SIZE"] == "100"
        assert cfg.get("ZMK_DISPLAY_BLANK_ON_IDLE") != "y"
        assert (cfg.get("FLAN_DISPLAY") == "y") == (mode == "companions")
        assert (cfg.get("FLAN_DISPLAY_SYNC") == "y") == (mode == "companions")
        assert cfg.get("LV_Z_FLUSH_THREAD") != "y" and cfg["LV_DISP_DEF_REFR_PERIOD"] == "30"
        spi = dt.label2node["nice_view_spi"].props
        assert cells(spi["cs-gpios"]) == [dt.label2node["pro_micro"].props["phandle"].to_num(), 14, 0]
        for pinstate in ("slim_spi_default", "slim_spi_sleep"):
            assert dt.label2node[pinstate].nodes["group1"].props["psels"].to_nums() == [0x40008, 0x50006]
    return controls(dt, keyboard, side, layer_count), check_binary(folder, dt, left, mode, still, runtime)


def check(size, side, mode):
    keyboard = f"flan{size}"
    folder = OUT / f"fw/{size}-{side}-{mode}/zephyr"
    left = side == "left"
    # Match the reference trees already bound to the twelve standard UF2s.
    baseline = "revI" if size == 36 else keyboard
    ref = json.loads((ROOT / f"validation/{baseline}-firmware.json").read_text())["variants"]
    part = side + ("-no-display" if mode == "bare" and not left else "")
    entry = ref[part if size == 36 else f"{keyboard}-{part}"]
    assert digest((ROOT / f"firmware/uf2/{keyboard}-{part}.uf2").read_bytes()) == entry["uf2_sha256"]
    if mode == "status" or (mode == "bare" and not left):
        for path, field in ((".config", "config_sha256"), ("zephyr.dts", "devicetree_sha256")):
            assert digest((folder / path).read_bytes()) == entry[field], (folder, path)
    return validate_board(folder, keyboard, side, mode)


def main():
    files, layouts = {}, {}
    for size, side, mode in itertools.product(SIZES, SIDES, MODES):
        layers, uf2 = check(size, side, mode)
        assert layouts.setdefault(size, layers) == layers
        name = f"Flan{size}/{mode}/flan{size}-{side}-{mode}.uf2"
        files[name] = uf2
        print(name, len(uf2), "OK")
    package(OUT / "Flan-V1.2-local.zip", files, Path(__file__).with_name("README.md").read_bytes())


def package(target, files, instructions):
    files["SHA256SUMS"] = "".join(f"{digest(v)}  {k}\n" for k, v in files.items()).encode()
    files["LEEME.md"] = instructions
    files["LICENSE"] = (ROOT / "LICENSE").read_bytes()
    files["display/NOTICE.md"] = (ROOT / "firmware/display/NOTICE.md").read_bytes()
    files["licenses/VostokLabs-Bongo-Cat-MIT.txt"] = (ROOT / "LICENSES/VostokLabs-Bongo-Cat-MIT.txt").read_bytes()
    for path in sorted((ROOT / "firmware/licenses").glob("*.txt")):
        files[f"licenses/{path.name}"] = path.read_bytes()
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        archive = Path(tmp) / target.name
        with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as z:
            for name, data in files.items():
                z.writestr(zipfile.ZipInfo(name), data, compress_type=zipfile.ZIP_DEFLATED)
        with zipfile.ZipFile(archive) as z:
            assert set(z.namelist()) == set(files) and all(z.read(k) == v for k, v in files.items())
        archive.replace(target)
    print(target.name, digest(target.read_bytes()))


if __name__ == "__main__":
    main()
