"""Test status frames with the pinned Zephyr and LVGL. No hardware writes.
SPDX-License-Identifier: GPL-3.0-or-later
"""

import base64
import json
import os
from pathlib import Path
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = ROOT / "build/flan-v2"


def main():
    work = Path(os.environ["FLAN36_ZMK_WORKSPACE"]).resolve()
    lv = work / "modules/lib/gui/lvgl"
    zephyr = work / "zephyr"
    for src, sha in [
        (lv, "8a6a2d1d29d17d1e4bdc94c243c146a39d635fdd"),
        (zephyr, "dacab4875df72109b96cc8977547a0dc04875bcd"),
    ]:
        git = ["git", "-C", src]
        assert (
            subprocess.check_output(git + ["rev-parse", "HEAD"], text=True).strip()
            == sha
        )
        assert not subprocess.check_output(git + ["status", "--porcelain"])
    OUT.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory(dir=OUT) as directory:
        tmp = Path(directory)
        source = (HERE / "landscape_zmk.c").read_text()
        start = source.index("static void dock_update")
        middle = source.index("ZMK_DISPLAY_WIDGET_LISTENER(")
        paint = source.index("static void dock_paint")
        end = source.index("lv_obj_t *zmk_display_status_screen(")
        (tmp / "draw.h").write_text(source[start:middle] + source[paint:end])
        (tmp / "screen.h").write_text(source[end:])
        mono = (zephyr / "modules/lvgl/lvgl_display_mono.c").read_text()
        (tmp / "zephyr_mono.h").write_text(
            mono[mono.index("void lvgl_set_px_cb_mono") :]
        )
        (tmp / "CMakeLists.txt").write_text("""
cmake_minimum_required(VERSION 3.20)
project(flan_horizontal C)
file(GLOB_RECURSE sources "${LV}/src/*.c")
add_compile_definitions(LV_CONF_SKIP LV_COLOR_DEPTH=1 LV_USE_THEME_DEFAULT=0 LV_USE_USER_DATA=1 LV_MEM_SIZE=131072)
include_directories("${LV}" "${CMAKE_CURRENT_SOURCE_DIR}" "${V2}/u1-a0/firmware" "${DISPLAY}")
add_library(pixels STATIC ${sources} "${DISPLAY}/assets.c")
foreach(side left right portrait)
  add_executable(${side} "${V2}/test_landscape.c")
  target_link_libraries(${side} PRIVATE pixels m)
endforeach()
target_compile_definitions(left PRIVATE DOCK_LEFT)
target_compile_definitions(portrait PRIVATE DOCK_LEFT DOCK_PORTRAIT)
""")
        build = tmp / "out"
        subprocess.run(
            [
                "cmake",
                "-S",
                tmp,
                "-B",
                build,
                "-G",
                "Ninja",
                f"-DLV={lv}",
                f"-DV2={HERE}",
                f"-DDISPLAY={ROOT}/firmware/display",
            ],
            check=True,
            stdout=subprocess.DEVNULL,
        )
        job = subprocess.run(
            ["cmake", "--build", build, "--parallel", "4"],
            stdout=subprocess.PIPE,
            text=True,
        )
        if job.returncode:
            raise SystemExit(job.stdout[-2200:])
        data = {}
        for side in ("left", "right", "portrait"):
            raw = subprocess.check_output([build / side])
            assert len(raw) == 3 * 1360
            if side != "right":
                print(side, "520 WPM updates, 8 identical rasters skipped")
            frames = [raw[i : i + 1360] for i in range(0, len(raw), 1360)]
            assert len(set(frames)) == 3
            data[side] = [base64.b64encode(pixels).decode() for pixels in frames]
            print(
                side,
                "259 states, same packed and reference pixels, supply change, wake OK",
            )
        assert (
            json.loads((OUT / "display/fit.json").read_text())["left"]["rotation"] == 90
        )
        assert (
            json.loads((OUT / "display/fit.json").read_text())["right"]["rotation"]
            == -90
        )
        dest = tmp / "landscape.json"
        dest.write_text(json.dumps(data, separators=(",", ":")))
        dest.replace(OUT / dest.name)


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions required")
    main()
