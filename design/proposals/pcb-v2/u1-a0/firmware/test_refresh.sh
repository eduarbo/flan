#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
cd "$(dirname "$0")"
lv=${FLAN36_ZMK_WORKSPACE:?}/modules/lib/gui/lvgl
test "$(git -C "$lv" rev-parse HEAD)" = 8a6a2d1d29d17d1e4bdc94c243c146a39d635fdd
test -z "$(git -C "$lv" status --porcelain)"
tmp=$(mktemp -d "${TMPDIR:-/tmp}/flan-lvgl.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
mkdir -p "$tmp/zephyr" "$tmp/zmk"
touch "$tmp/zephyr/kernel.h" "$tmp/zmk/activity.h"
w=$FLAN36_ZMK_WORKSPACE
test "$(git -C "$w/app" rev-parse HEAD)" = edf5c0814fd3ea202e43aad2d68fd32e882a518c
test "$(git -C "$w/zephyr" rev-parse HEAD)" = dacab4875df72109b96cc8977547a0dc04875bcd
test -z "$(git -C "$w/app" status --porcelain)$(git -C "$w/zephyr" status --porcelain)"
nice="$w/app/boards/shields/nice_view/widgets"
# Compile the pinned rendering code locally without Zephyr's event and device infrastructure.
sed -n '/^void lvgl_set_px_cb_mono/,$p' "$w/zephyr/modules/lvgl/lvgl_display_mono.c" > "$tmp/mono.h"
{
    sed '/^#include/d' "$nice/util.h"
    sed '/^#include/d; /^void draw_battery(/,/^}/d' "$nice/util.c"
    sed -n '/^void __wrap_draw_battery(/,/^}/p' panel.c | sed 's/__wrap_draw_battery/draw_battery/'
    cat <<'TURN'
#include "turn.h"
static void render_turn(lv_obj_t *canvas, lv_color_t pixels[]) {
    if (adaptive) __wrap_rotate_canvas(canvas, pixels);
    else rotate_canvas(canvas, pixels);
}
TURN
    sed -n '/^static void draw_top(/,/^static void set_battery_status(/{ /^static void set_battery_status(/!p; }' "$nice/status.c" | sed 's/rotate_canvas(/render_turn(/g'
    echo 'static void make_widget(struct zmk_widget_status *widget, lv_obj_t *parent) {'
    sed -n '/widget->obj = lv_obj_create(parent)/,/lv_canvas_set_buffer(bottom/p' "$nice/status.c"
    echo '}'
} > "$tmp/widgets.h"
cat > "$tmp/CMakeLists.txt" <<'END'
cmake_minimum_required(VERSION 3.20)
project(flan_lvgl C)
file(GLOB_RECURSE src "${LV}/src/*.c")
add_executable(refresh "${FW}/test_refresh.c" ${src})
target_include_directories(refresh PRIVATE "${LV}" "${CMAKE_CURRENT_SOURCE_DIR}" "${FW}")
target_compile_definitions(refresh PRIVATE LV_CONF_SKIP LV_COLOR_DEPTH=1 LV_USE_THEME_DEFAULT=0
  LV_FONT_MONTSERRAT_18=1 LV_FONT_MONTSERRAT_16=1 LV_FONT_UNSCII_8=1 LV_USE_USER_DATA=1 LV_MEM_SIZE=131072)
# Emulate GNU ld --wrap on macOS. Leave LVGL's other files untouched.
set_source_files_properties("${LV}/src/misc/lv_timer.c" PROPERTIES COMPILE_DEFINITIONS
  "lv_timer_resume=__real_lv_timer_resume;lv_timer_handler=__real_lv_timer_handler")
target_link_libraries(refresh PRIVATE m)
END
cmake -S "$tmp" -B "$tmp/out" -G Ninja -DLV="$lv" -DFW="$PWD"
cmake --build "$tmp/out" --parallel 4
"$tmp/out/refresh" rotate
"$tmp/out/refresh" stock > "$tmp/stock.bin"
"$tmp/out/refresh" adaptive > "$tmp/adaptive.bin"
cmp "$tmp/stock.bin" "$tmp/adaptive.bin"
echo "LVGL OK: 600 identical 160 x 68 snapshots"
