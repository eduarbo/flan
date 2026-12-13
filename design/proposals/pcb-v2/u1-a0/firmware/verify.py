#!/usr/bin/env python3
"""Verify the generated device trees and linked U1 images. No hardware writes.
SPDX-License-Identifier: GPL-3.0-or-later
"""
from pathlib import Path
import os
import re
import subprocess
from itertools import product

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
OUT = ROOT / "build/flan-u1-a0"
PINS = {int(k): (int(port), int(pin)) for k, port, pin in re.findall(
    r'"D(\d+)": \(\d+, "P(\d)\.(\d+)"\)', (HERE.parent / "verify_pins.py").read_text())}
assert len(PINS) == 18


def check_calls(elf, central, panel, custom_status=False):
    """Check the calls in the ARM image, including GNU ld interposition."""
    targets = {("activity_expiry_function", "z_impl_k_timer_start"),
               ("activity_expiry_function", "k_work_submit")}
    if central:
        targets.update({
            ("start_scanning", "__wrap_bt_le_scan_start"),
            ("split_central_eir_found", "__wrap_bt_le_scan_stop"),
            ("split_central_bt_set_enabled", "__wrap_bt_le_scan_stop"),
            ("reconcile", "bt_conn_le_param_update"),
            ("zmk_physical_layouts_kscan_process_msgq", "__wrap_raise_zmk_position_state_changed"),
            ("zmk_split_transport_central_peripheral_event_handler",
             "__wrap_raise_zmk_position_state_changed"),
            ("__wrap_raise_zmk_position_state_changed", "raise_zmk_position_state_changed"),
            ("short_pause", "restart_link_check"),
            ("update_advertising", "u1_host_start"),
            ("u1_host_start", "bt_le_adv_start"),
            ("u1_host_review", "bt_le_adv_stop"),
            ("u1_host_review", "bt_le_adv_start"),
        })
    if panel:
        targets.update({
            ("display_tick_cb", "__wrap_lv_timer_handler"),
            ("_lv_inv_area", "__wrap_lv_timer_resume"),
            ("__wrap_lv_timer_resume", "display_timer_cb"),
            ("blank", "u1_refresh_blank"),
            ("write_panel", "write_lines"),
        })
    if panel and central and not custom_status:
        targets.update((name, "__wrap_rotate_canvas") for name in
                       ("draw_top", "widget_layer_status_work_cb", "widget_output_status_work_cb"))
    code = subprocess.check_output([os.environ["CROSS_COMPILE"] + "objdump", "-d", str(elf)],
                                   text=True)
    caller = None
    for entry in re.finditer(r"^[0-9a-f]+ <([^>]+)>:|\b(?:bl|b\.w)\s+[0-9a-f]+ <([^>]+)>", code, re.M):
        if entry[1]:
            caller = entry[1].split(".")[0]
        else:
            targets.discard((caller, entry[2].split(".")[0]))
    assert not targets, (elf, targets)


def check_memory(folder, central, config, tree, symbols, compact=False):
    size = 64 if compact else 96 if central else 256
    start = 0x20000000
    limit = start + size * 1024
    assert int(config["SRAM_SIZE"]) == size and int(config["SRAM_BASE_ADDRESS"], 0) == start
    assert int(config["SRAM_OFFSET"]) == 0
    assert "zephyr,sram = &sram0;" in tree
    region = re.search(r"sram0: memory@20000000 \{([^}]+)\}", tree)[1]
    assert f"reg = < 0x20000000 {size * 1024:#x} >;" in region
    addresses = {sym: int(addr, 16) for addr, sym in
                 re.findall(r"^([0-9a-f]+) \w (\S+)$", symbols, re.M)}
    assert addresses["_image_ram_start"] == start
    assert addresses["__kernel_ram_end"] == limit
    end = addresses["_image_ram_end"]
    assert end == addresses["z_mapped_end"] and start < end <= limit
    with (folder / "zmk.bin").open("rb") as f:
        sp = int.from_bytes(f.read(4), "little")
    assert addresses["z_main_stack"] < sp <= end
    assert all(start <= addr < end for sym, addr in addresses.items() if "stack" in sym
               and start <= addr < 0x20040000)
    for sym in ("u1_ram_probe", "u1_limit_ram", "__init_u1_limit_ram"):
        assert (sym in addresses) == (central or compact), (folder, sym)


def check(n, side, profile, clock, *, horizontal=False, compact=False, touch=False):
    assert not (touch and horizontal)
    if touch:
        assert profile == ("panel" if side == "left" else "bare")
    assert not compact or (horizontal and profile == "panel") or touch
    custom_status = horizontal or (touch and compact and profile == "panel")
    name = f"{n}-{side}-{profile}-{clock}"
    folder = OUT / "fw" / name / "zephyr"
    config = dict(re.findall(r"^CONFIG_(\w+)=(.+)$", (folder / ".config").read_text(), re.M))
    tree = (folder / "zephyr.dts").read_text()
    elf = folder / "zmk.elf"
    symbols = subprocess.check_output([os.environ["CROSS_COMPILE"] + "nm", str(elf)], text=True)
    assert all(" " + symbol in symbols for symbol in ("u1_start", "u1_sample", "u1_probe"))
    assert not (folder / "zmk.uf2").exists()
    assert config["BOARD"] == '"flan_u1"' and int(config["FLASH_LOAD_OFFSET"], 0) == 0
    for key in ("ZMK_SPLIT", "ZMK_BLE", "ZMK_SLEEP", "TICKLESS_KERNEL", "SOC_DCDC_NRF52X",
                "ZMK_PM_DEVICE_SUSPEND_RESUME", "ZMK_BATTERY_REPORTING", "I2C_NRFX_TWIM",
                "ZMK_BATTERY_REPORTING_FETCH_MODE_LITHIUM_VOLTAGE", "ZMK_KSCAN_GPIO_MATRIX"):
        assert config.get(key) == "y", (name, key)
    for key in ("SOC_DCDC_NRF52X_HV", "ZMK_BATTERY_NRF_VDDH", "ZMK_USB_LOGGING", "SERIAL",
                "PM_DEVICE_RUNTIME", "NRF_STORE_REBOOT_TYPE_GPREGRET", "NPM1300_CHARGER",
                "ZMK_RGB_UNDERGLOW", "ZMK_BACKLIGHT"):
        assert config.get(key) != "y", (name, key)
    assert config["ZMK_IDLE_TIMEOUT"] == "30000"
    assert config["ZMK_IDLE_SLEEP_TIMEOUT"] == "900000"
    assert config["ZMK_BATTERY_REPORT_INTERVAL"] == "60"
    for key in ("ZMK_SPLIT_ROLE_CENTRAL", "ZMK_USB"):
        assert (config.get(key) == "y") == (side == "left"), (name, key)
    policy = "CLOCK_CONTROL_NRF_K32SRC_"
    assert config[policy + ("RC_CALIBRATION" if clock == "rc" else "XTAL")] == "y"
    assert config[policy + ("500PPM" if clock == "rc" else "150PPM")] == "y"
    assert config["CLOCK_CONTROL_NRF_ACCURACY"] == ("500" if clock == "rc" else "150")
    assert (config.get(policy + "RC_CALIBRATION") == "y") == (clock == "rc")
    assert " u1_activity" in symbols and " activity_timer" in symbols
    assert (" wpm_timer" in symbols) == (profile == "panel" and side == "left")
    assert "zmk,battery = &u1_power;" in tree and "u1_power: power@6b" in tree
    assert "nfct-pins-as-gpios;" in tree and "gpio-as-nreset;" in tree
    assert "wakeup-source;" in tree and "&bootloader" not in tree
    assert "0xb001b" in tree and "0xc001a" in tree  # TWIM1 SCL 27, SDA 26
    pinmap = re.search(r"gpio-map = (.*);", tree)[1]
    actual = {int(k, 16): (int(port), int(pin, 16)) for k, port, pin in re.findall(
        r"< (0x\w+) 0x0 &gpio(\d) (0x\w+) 0x0 >", pinmap)}
    assert actual == PINS, (name, actual)
    expected = (ROOT / f"firmware/config/flan{n}.keymap").read_text()
    if touch:
        assert n == 36
        first = expected.index("\n  &none ", expected.index(" settings {")) + 3
        assert expected[first:first + 30] == "&none " * 5
        keys = "&mkp LCLK &mkp MCLK &mkp RCLK &msc SCRL_UP &msc SCRL_DOWN "
        expected = ("#include <dt-bindings/zmk/pointing.h>\n" + expected[:first] + keys
                    + expected[first + 30:])
        cfg = tree.split("settings {", 1)[1].split("};", 1)[0]
        controls = re.findall(r"&(\w+)([^&>]*)", cfg)
        assert len(controls) == 36, cfg
        assert [(k, int(v.strip(), 0)) for k, v in controls[10:15]] == [
            ("mkp", 1), ("mkp", 4), ("mkp", 2), ("msc", 10), ("msc", 65526)]
        assert "&bootloader" not in cfg
    assert (OUT / f"keymaps/flan{n}.keymap").read_text() == expected.replace("&bootloader", "&none")
    central = side == "left"
    check_memory(folder, central, config, tree, symbols, compact)
    assert config.get("ZMK_KSCAN_MATRIX_POLLING") != "y"
    assert config["ZMK_KSCAN_DEBOUNCE_PRESS_MS"] == config["ZMK_KSCAN_DEBOUNCE_RELEASE_MS"] == "-1"
    assert "debounce-scan-period-ms" not in tree
    for name_in_elf in ("u1_radio_probe", "bt_conn_cb_u1_peer", "__wrap_bt_le_scan_start",
                        "__wrap_bt_le_scan_stop", "u1_radio_activity", "u1_host_probe",
                        "u1_host_event", "u1_host_review", "short_pause", "pause_work",
                        "__wrap_raise_zmk_position_state_changed",
                        "zmk_event_sub_u1_hostzmk_activity_state_changed",
                        "zmk_event_sub_u1_hostzmk_ble_active_profile_changed"):
        assert (" " + name_in_elf + "\n" in symbols) == central, (name, name_in_elf)
    assert " kscan_matrix_read\n" in symbols
    for helper in ("zmk_debounce_update", "kscan_gpio_pin_get"):
        assert (" " + helper + "\n" in symbols) != central, (name, helper)
    if central:
        assert " u1_update_key" not in symbols and " u1_read_gpio" not in symbols
        assert config["BT_LL_SW_SPLIT"] == "y" and config["BT_RECV_BLOCKING"] == "y"
        assert config["ZMK_SPLIT_BLE_CENTRAL_PERIPHERALS"] == "1"
        assert config["ZMK_SPLIT_BLE_PREF_INT"] == "6"
        assert config["ZMK_SPLIT_BLE_PREF_LATENCY"] == "30"
        assert config["ZMK_SPLIT_BLE_PREF_TIMEOUT"] == "400"
    else:
        assert config.get("BT_GAP_AUTO_UPDATE_CONN_PARAMS") != "y"
    panel = profile == "panel"
    check_calls(elf, central, panel, custom_status)
    assert (config.get("ZMK_DISPLAY") == "y") == panel
    assert ("zephyr,display = &u1_panel;" in tree) == panel
    assert (" write_panel" in symbols) == panel
    assert (" __wrap_lv_timer_handler" in symbols) == panel
    assert (" __wrap_rotate_canvas" in symbols) == (central and panel and not custom_status)
    if panel:
        if custom_status:
            assert config.get("NICE_VIEW_WIDGET_STATUS") != "y"
            assert config["USB_DEVICE_STACK"] == "y"
            assert " rotate_canvas" not in symbols and " lv_canvas_transform" not in symbols
            for symbol in ("dock_paint", "dock_work_cb", "zmk_event_sub_dockzmk_usb_conn_state_changed",
                           "zmk_event_sub_dockzmk_battery_state_changed", "flan_font"):
                assert f" {symbol}\n" in symbols, symbol
            assert " T zmk_display_status_screen\n" in symbols
            events = ("layer_state", "wpm_state", "endpoint", "ble_active_profile") if central else (
                "split_peripheral_status",)
            for key in events:
                assert f" zmk_event_sub_dockzmk_{key}_changed\n" in symbols, key
        elif central:
            assert " rotate_canvas" not in symbols and " cbuf_tmp." not in symbols
            assert " lv_canvas_transform" not in symbols and config["NICE_VIEW_WIDGET_STATUS"] == "y"
        assert config["ZMK_DISPLAY_WORK_QUEUE_DEDICATED"] == "y"
        assert config["LV_DISP_DEF_REFR_PERIOD"] == "30" and config["LV_COLOR_DEPTH"] == "1"
        assert config["LS0XX"] == "y"
        assert (" __wrap_draw_battery" in symbols) == (not custom_status)
        assert " draw_battery" not in symbols
        assert " bolt\n" not in symbols and config["LV_FONT_UNSCII_8"] == "y"
        assert config["ZMK_DISPLAY_BLANK_ON_IDLE"] == "y"
        assert config["ZMK_DISPLAY_TICK_PERIOD_MS"] == "50"
        assert "cs-gpios = < &pro_micro 0xe 0x0 >;" in tree
        assert "0x40008" in tree and "0x50006" in tree
    print(name, (folder / "zmk.bin").stat().st_size, "bytes OK")


if __name__ == "__main__":
    for args in product((36, 42, 46, 54), ("left", "right"), ("panel", "bare"), ("rc", "lfxo")):
        check(*args)
