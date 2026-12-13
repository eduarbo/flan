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


def check(n, side, profile, clock):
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
    assert (OUT / f"keymaps/flan{n}.keymap").read_text() == expected.replace("&bootloader", "&none")
    panel = profile == "panel"
    assert (config.get("ZMK_DISPLAY") == "y") == panel
    assert ("zephyr,display = &u1_panel;" in tree) == panel
    assert (" write_panel" in symbols) == panel
    if panel:
        assert " __wrap_draw_battery" in symbols and " draw_battery" not in symbols
        assert " bolt\n" not in symbols and config["LV_FONT_UNSCII_8"] == "y"
        assert config["ZMK_DISPLAY_BLANK_ON_IDLE"] == "y"
        assert config["ZMK_DISPLAY_TICK_PERIOD_MS"] == "50"
        assert "cs-gpios = < &pro_micro 0xe 0x0 >;" in tree
        assert "0x40008" in tree and "0x50006" in tree
    print(name, (folder / "zmk.bin").stat().st_size, "bytes OK")


if __name__ == "__main__":
    for args in product((36, 42, 46, 54), ("left", "right"), ("panel", "bare"), ("rc", "lfxo")):
        check(*args)
