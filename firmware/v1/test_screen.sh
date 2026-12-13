#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
w=${FLAN36_ZMK_WORKSPACE:?}
lv="$w/modules/lib/gui/lvgl"
test "$(git -C "$lv" rev-parse HEAD)" = 8a6a2d1d29d17d1e4bdc94c243c146a39d635fdd
test "$(git -C "$w/app" rev-parse HEAD)" = edf5c0814fd3ea202e43aad2d68fd32e882a518c
test "$(git -C "$w/zephyr" rev-parse HEAD)" = dacab4875df72109b96cc8977547a0dc04875bcd
for dep in "$lv" "$w/app" "$w/zephyr"; do test -z "$(git -C "$dep" status --porcelain)"; done
tmp=$(mktemp -d "${TMPDIR:-/tmp}/flan-revi.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
mkdir -p "$tmp/zephyr"
touch "$tmp/zephyr/kernel.h" "$tmp/lvgl_display.h"
nice="$w/app/boards/shields/nice_view/widgets"
sed -n '/^void lvgl_flush_cb_mono/,$p' "$w/zephyr/modules/lvgl/lvgl_display_mono.c" > "$tmp/mono.h"
{
    sed '/^#include/d' "$nice/util.h" "$nice/bolt.c" "$nice/util.c"
    echo '#include "turn.h"'
    echo 'static void turn(lv_obj_t *o, lv_color_t *p) { if (eco) __wrap_rotate_canvas(o,p); else rotate_canvas(o,p); }'
    sed -n '/^static void draw_top(/,/^static void set_battery_status(/{ /^static void set_battery_status(/!p; }' "$nice/status.c" | sed 's/rotate_canvas(/turn(/g'
    echo 'static void make_widget(struct zmk_widget_status *widget, lv_obj_t *parent) {'
    sed -n '/widget->obj = lv_obj_create(parent)/,/lv_canvas_set_buffer(bottom/p' "$nice/status.c"
    echo '}'
} > "$tmp/widgets.h"
cat > "$tmp/CMakeLists.txt" <<'END'
cmake_minimum_required(VERSION 3.20)
project(flan_revi C)
file(GLOB_RECURSE lvsrc "${LV}/src/*.c")
set(display "${FW}/../display")
set(common "${FW}/../../design/proposals/pcb-v2/u1-a0/firmware")
add_executable(bench "${FW}/test_screen.c" ${lvsrc})
foreach(name view render drawing header scenes assets duo life city aquarium solid panoramas otter_native game_sync game_runtime)
  target_sources(bench PRIVATE "${display}/${name}.c")
endforeach()
target_include_directories(bench PRIVATE "${LV}" "${CMAKE_CURRENT_SOURCE_DIR}" "${common}" "${display}")
target_compile_definitions(bench PRIVATE FLAN_V1_PACKED=1 LV_CONF_SKIP LV_COLOR_DEPTH=1 LV_USE_THEME_DEFAULT=0
  LV_FONT_MONTSERRAT_18=1 LV_FONT_MONTSERRAT_16=1 LV_FONT_UNSCII_8=1 LV_USE_USER_DATA=1 LV_MEM_SIZE=131072)
set_source_files_properties("${LV}/src/misc/lv_timer.c" PROPERTIES COMPILE_DEFINITIONS
  "lv_timer_resume=__real_lv_timer_resume;lv_timer_handler=__real_lv_timer_handler")
target_link_libraries(bench PRIVATE m)
END
cmake -S "$tmp" -B "$tmp/out" -G Ninja -DLV="$lv" -DFW="$here"
cmake --build "$tmp/out" --parallel 4
for side in left right; do "$tmp/out/bench" catalog "$side" 32768; done
for hz in 1000 32768; do
    scenes='status left right'
    if [ "$hz" = 32768 ]; then scenes="$scenes pair-left pair-right"; fi
    for scene in $scenes; do
        "$tmp/out/bench" stock "$scene" "$hz" > "$tmp/stock.bin"
        "$tmp/out/bench" eco "$scene" "$hz" > "$tmp/eco.bin"
        cmp "$tmp/stock.bin" "$tmp/eco.bin"
        echo "$scene $hz Hz: identical snapshots"
    done
done
for scene in rest-left rest-right; do
    "$tmp/out/bench" eco "$scene" 32768 > "$tmp/eco.bin"
    "$tmp/out/bench" still "$scene" 32768 > "$tmp/still.bin"
    cmp "$tmp/eco.bin" "$tmp/still.bin"
    "$tmp/out/bench" runtime "$scene" 32768 > /dev/null
    echo "$scene: identical active snapshots, live mode switch OK"
done
