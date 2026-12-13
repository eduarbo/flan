"""Isolated build and emulation. Never emit an installable image or switch on AUX.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import argparse
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
FW = HERE / "u1-a0/firmware"
sys.path.insert(0, str(FW))
import verify

AUX = """
&pinctrl {
 dock_default: dock_default { group1 {
   psels = <NRF_PSEL(TWIM_SDA, 0, 14)>, <NRF_PSEL(TWIM_SCL, 0, 16)>;
 }; };
 dock_sleep: dock_sleep { group1 {
   psels = <NRF_PSEL(TWIM_SDA, 0, 14)>, <NRF_PSEL(TWIM_SCL, 0, 16)>;
   low-power-enable;
 }; };
};
&i2c0 {
 compatible = "nordic,nrf-twim";
 status = "okay";
 clock-frequency = <100000>;
 pinctrl-0 = <&dock_default>; pinctrl-1 = <&dock_sleep>;
 pinctrl-names = "default", "sleep";
};
"""


SPLIT = """
/ {
    flan_inputs {
        #address-cells = <1>;
        #size-cells = <0>;
        flan_split_xy: input@0 {
            compatible = "zmk,input-split";
            reg = <0>;
        };
    };
};
"""
TOUCH = """
&i2c0 {
    flan_pinnacle: touch@2a {
        compatible = "flan,pinnacle";
        reg = <0x2a>;
        irq-gpios = <&gpio0 15 GPIO_ACTIVE_HIGH>;
    };
};
&flan_split_xy { device = <&flan_pinnacle>; };
"""


def build(temp, workspace, side, horizontal, compact, touch):
    panel = not touch or side == "left"
    profile = "panel" if panel else "bare"
    name = f"36-{side}-{profile}-rc"
    dest = temp / "fw" / name
    conf = [FW / "panel.conf"]
    # Only the sensor half needs TWIM0. Keep the three-bus fit study as a baseline.
    overlays = [FW / "panel.overlay"]
    if not touch:
        overlays.append(temp / "dock.overlay")
    if side == "left":
        conf.append(FW / "central.conf")
        overlays.insert(0, FW / "central.overlay")
    module = FW
    if horizontal or (touch and compact and panel):
        module = temp / "module"
        settings = temp / f"{side}.conf"
        settings.write_text(
            "CONFIG_NICE_VIEW_WIDGET_STATUS=n\nCONFIG_LV_FONT_UNSCII_8=y\n"
            + ("CONFIG_ZMK_WPM=y\n" if side == "left" else "")
        )
        conf.append(settings)
    if compact:
        overlay = temp / "compact.overlay"
        overlay.write_text("&sram0 { reg = <0x20000000 0x10000>; };\n")
        overlays.append(overlay)
    if touch:
        module = temp / "module"
        if not panel:
            conf = [ROOT / "firmware/config/no-display.conf"]
            overlays = [temp / "dock.overlay"] + ([overlay] if compact else [])
        settings = temp / "input.conf"
        settings.write_text("CONFIG_ZMK_POINTING=y\n")
        conf.append(settings)
        sensors = temp / f"{side}.overlay"
        sensors.write_text(SPLIT + (TOUCH if not panel else ""))
        overlays.append(sensors)
    keymap = temp / "keymaps/flan36.keymap"
    command = [
        os.environ.get("FLAN36_WEST", "west"),
        "build",
        "-s",
        str(workspace / "app"),
        "-d",
        str(dest),
        "-b",
        "flan_u1",
        "--",
        f"-DSHIELD=flan36_{side}" + (" nice_view" if panel else ""),
        f"-DZMK_CONFIG={temp}/config",
        f"-DZMK_EXTRA_MODULES={module}",
        "-DEXTRA_CONF_FILE=" + ";".join(map(str, conf)),
        "-DEXTRA_DTC_OVERLAY_FILE=" + ";".join(map(str, overlays)),
        f"-DKEYMAP_FILE={keymap}",
        f"-DDTC_OVERLAY_FILE={keymap}",
    ]
    job = subprocess.run(
        command,
        cwd=workspace,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        check=False,
    )
    if job.returncode:
        sys.exit(
            "\n".join(line for line in job.stdout.splitlines() if "error:" in line)
            + "\n"
            + job.stdout[-1250:]
        )
    verify.OUT = temp
    verify.check(
        36, side, profile, "rc", horizontal=horizontal, compact=compact, touch=touch
    )
    z = dest / "zephyr"
    cfg = (z / ".config").read_text()
    aux = not touch or not panel
    buses = ["TWIM0", "TWIM1"] if aux else ["TWIM1"]
    if panel:
        buses.append("SPIM2")
    for name in buses:
        assert f"CONFIG_NRFX_{name}=y" in cfg, name
    assert "CONFIG_NRFX_SPIM0=y" not in cfg
    dts = (z / "zephyr.dts").read_text()
    if panel:
        assert re.search(r"nice_view_spi:.*spi@40023000", dts)
    assert ("dock_sleep:" in dts) == aux and ("dock_default:" in dts) == aux
    assert ("CONFIG_NRFX_TWIM0=y" in cfg) == aux
    if not aux:
        assert "i2c0: i2c@40003000" not in dts or re.search(
            r'i2c0: i2c@40003000 \{[^}]*status = "disabled"', dts
        )
    sym = subprocess.check_output(
        [os.environ["CROSS_COMPILE"] + "nm", str(z / "zmk.elf")], text=True
    )
    used = (
        int(re.search(r"^([0-9a-f]+) \w _image_ram_end$", sym, re.MULTILINE)[1], 16)
        - 0x20000000
    )
    if touch:
        for feature in ("ZMK_POINTING", "ZMK_INPUT_SPLIT", "INPUT"):
            assert f"CONFIG_{feature}=y" in cfg
        expected = (
            [
                "flan_xy_event",
                "flan_pointer_activity",
                "zmk_endpoints_send_mouse_report",
                "zmk_input_split_report_peripheral_event",
            ]
            if panel
            else [
                "flan_touch_begin",
                "flan_touch_prepare",
                "flan_aux_check",
                "flan_aux_guard",
                "pin_open",
                "pin_data",
                "pin_close",
                "split_input_handler_0",
            ]
        )
        for entry in expected:
            assert f" {entry}\n" in sym, entry
        assert ("flan_pinnacle: touch@2a" in dts) == (not panel)
        assert "flan_split_xy: input@0" in dts
        if not panel:
            assert "irq-gpios = < &gpio0 0xf 0x0 >" in dts
        print("Pinnacle + split XY", side, "linked", flush=True)
    if compact:
        from test_compact import exercise

        exercise(z / "zmk.elf")
        if horizontal and side == "left":
            from touch.test_touch_arm import speed

            speed(z / "zmk.elf")
    print(side, " + ".join(buses), "RAM", used, flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--horizontal", action="store_true")
    parser.add_argument("--compact", action="store_true")
    parser.add_argument("--touch", action="store_true")
    parser.add_argument("--emulate-xy", action="store_true")
    args = parser.parse_args()
    if args.emulate_xy and not args.touch:
        parser.error("--emulate-xy requires --touch")
    if args.touch and args.horizontal:
        parser.error(
            "--touch replaces the right display and keeps the left display vertical"
        )
    compact, horizontal = args.compact, args.horizontal
    if compact and not (horizontal or args.touch):
        parser.error("--compact requires --horizontal or --touch")
    workspace = Path(os.environ["FLAN36_ZMK_WORKSPACE"]).resolve()
    os.environ.update(
        ZEPHYR_BASE=str(workspace / "zephyr"), ZEPHYR_TOOLCHAIN_VARIANT="cross-compile"
    )
    for sub, expected in [
        ("app", "edf5c0814fd3ea202e43aad2d68fd32e882a518c"),
        ("zephyr", "dacab4875df72109b96cc8977547a0dc04875bcd"),
    ]:
        git = ["git", "-C", str(workspace / sub)]
        assert (
            subprocess.check_output(git + ["rev-parse", "HEAD"], text=True).strip()
            == expected
        )
        assert not subprocess.check_output(git + ["status", "--porcelain"])
    with tempfile.TemporaryDirectory(prefix="flan36-buses-") as folder:
        temp = Path(folder)
        shutil.copytree(ROOT / "firmware/config", temp / "config")
        dtsi = temp / "config/boards/shields/flan36/flan36-display.dtsi"
        text = dtsi.read_text()
        assert text.count("nice_view_spi: &spi0") == 1
        dtsi.write_text(text.replace("nice_view_spi: &spi0", "nice_view_spi: &spi2"))
        (temp / "keymaps").mkdir()
        layout = (temp / "config/flan36.keymap").read_text()
        if args.touch:
            # Five empty left-hand keys in CFG, only in the ephemeral touch build.
            lead, settings = layout.split(" settings { bindings = <")
            assert ("&none " * 5) in settings
            layout = (
                "#include <dt-bindings/zmk/pointing.h>\n"
                + lead
                + " settings { bindings = <"
                + settings.replace(
                    "&none " * 5,
                    "&mkp LCLK &mkp MCLK &mkp RCLK &msc SCRL_UP &msc SCRL_DOWN ",
                    1,
                )
            )
        (temp / "keymaps/flan36.keymap").write_text(
            layout.replace("&bootloader", "&none")
        )
        (temp / "dock.overlay").write_text(AUX)
        if horizontal or args.touch:
            module = temp / "module"
            shutil.copytree(FW, module)
        if horizontal or compact:
            for source in (
                HERE / "landscape.h",
                HERE / "landscape_zmk.c",
                ROOT / "firmware/display/assets.h",
                ROOT / "firmware/display/assets.c",
            ):
                shutil.copy(source, module)
            with (module / "CMakeLists.txt").open("a") as file:
                file.write("""
if(CONFIG_ZMK_DISPLAY)
  zephyr_library_sources(landscape_zmk.c assets.c)
endif()
""")
                if args.touch:
                    file.write("zephyr_library_compile_definitions(DOCK_PORTRAIT)\n")
                if compact:
                    file.write("""
zephyr_library_compile_definitions(FLAN_U1_DOCK_64)
if(NOT CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
  zephyr_library_sources(ram.c)
endif()
""")
        if args.touch:
            for name in [
                "pinnacle.h",
                "pinnacle.c",
                "touch_zmk.c",
                "touch_power.c",
                "touch_power.h",
            ]:
                shutil.copy(HERE / "touch" / name, module)
            shutil.copy(
                HERE / "touch/touch.yaml", module / "dts/bindings/flan,pinnacle.yaml"
            )
            with (module / "CMakeLists.txt").open("a") as f:
                f.write("""
zephyr_library_sources(touch_zmk.c)
if(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
  zephyr_library_compile_definitions(FLAN_U1_TOUCH_CENTRAL)
else()
  zephyr_library_compile_definitions(FLAN_U1_TOUCH_BENCH)
  zephyr_library_sources(pinnacle.c touch_power.c)
  zephyr_ld_options(-Wl,--undefined=flan_touch_prepare)
  zephyr_ld_options(-Wl,--undefined=flan_touch_begin)
endif()
""")
        for side in ("left", "right"):
            build(temp, workspace, side, horizontal, compact, args.touch)
        if args.emulate_xy:
            from touch.test_touch_arm import exercise

            exercise(temp / "fw", compact)


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    main()
