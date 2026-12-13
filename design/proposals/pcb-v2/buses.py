"""Link-only experiment. Never emit an installable image or switch on AUX.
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


def build(temp, workspace, side, horizontal, compact):
    name = f"36-{side}-panel-rc"
    dest = temp / "fw" / name
    conf = [FW / "panel.conf"]
    overlays = [FW / "panel.overlay", temp / "dock.overlay"]
    if side == "left":
        conf.append(FW / "central.conf")
        overlays.insert(0, FW / "central.overlay")
    module = FW
    if horizontal:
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
        f"-DSHIELD=flan36_{side} nice_view",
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
        sys.exit(job.stdout[-2400:])
    verify.OUT = temp
    verify.check(36, side, "panel", "rc", horizontal=horizontal, compact=compact)
    z = dest / "zephyr"
    cfg = (z / ".config").read_text()
    for name in ("SPIM2", "TWIM0", "TWIM1"):
        assert f"CONFIG_NRFX_{name}=y" in cfg, name
    assert "CONFIG_NRFX_SPIM0=y" not in cfg
    dts = (z / "zephyr.dts").read_text()
    assert re.search(r"nice_view_spi:.*spi@40023000", dts)
    assert "dock_sleep:" in dts and "dock_default:" in dts
    sym = subprocess.check_output(
        [os.environ["CROSS_COMPILE"] + "nm", str(z / "zmk.elf")], text=True
    )
    used = (
        int(re.search(r"^([0-9a-f]+) \w _image_ram_end$", sym, re.MULTILINE)[1], 16)
        - 0x20000000
    )
    if compact:
        from test_compact import exercise

        exercise(z / "zmk.elf")
    print(side, "SPIM2 + TWIM0 + TWIM1, RAM", used, flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--horizontal", action="store_true")
    parser.add_argument("--compact", action="store_true")
    args = parser.parse_args()
    compact, horizontal = args.compact, args.horizontal
    if compact and not horizontal:
        parser.error("--compact requires --horizontal")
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
        (temp / "keymaps/flan36.keymap").write_text(
            layout.replace("&bootloader", "&none")
        )
        (temp / "dock.overlay").write_text(AUX)
        if horizontal:
            module = temp / "module"
            shutil.copytree(FW, module)
            for source in (
                HERE / "landscape.h",
                HERE / "landscape_zmk.c",
                ROOT / "firmware/display/assets.h",
                ROOT / "firmware/display/assets.c",
            ):
                shutil.copy(source, module)
            with (module / "CMakeLists.txt").open("a") as file:
                file.write("\nzephyr_library_sources(landscape_zmk.c assets.c)\n")
                if compact:
                    file.write("""
zephyr_library_compile_definitions(FLAN_U1_DOCK_64)
if(NOT CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
  zephyr_library_sources(ram.c)
endif()
""")
        for side in ("left", "right"):
            build(temp, workspace, side, horizontal, compact)


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    main()
