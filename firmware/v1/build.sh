#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
root=$(CDPATH= cd -- "$here/../.." && pwd)
: "${FLAN36_ZMK_WORKSPACE:?Set the pinned west workspace}"
: "${CROSS_COMPILE:?Set the GNU Arm toolchain prefix}"
workspace=$(CDPATH= cd -- "$FLAN36_ZMK_WORKSPACE" && pwd)
export ZEPHYR_BASE="$workspace/zephyr" ZEPHYR_TOOLCHAIN_VARIANT=cross-compile
cd "$workspace"
test "$(git -C app rev-parse HEAD)" = edf5c0814fd3ea202e43aad2d68fd32e882a518c
test "$(git -C zephyr rev-parse HEAD)" = dacab4875df72109b96cc8977547a0dc04875bcd
test "$(git -C modules/lib/gui/lvgl rev-parse HEAD)" = 8a6a2d1d29d17d1e4bdc94c243c146a39d635fdd
for dep in app zephyr modules/lib/gui/lvgl; do test -z "$(git -C "$dep" status --porcelain)"; done
size=${1:?36, 42, 46 or 54}
side=${2:?left or right}
mode=${3:?status, bare, companions, configured, still or runtime}
case "$size" in 36|42|46|54) ;; *) exit 2;; esac
case "$side" in left|right) ;; *) exit 2;; esac
shield="flan${size}_$side"
keymap="$root/firmware/config/flan$size.keymap"
output="$root/build/flan-v1.2/fw"
modules=$here
extra=
overlay=
case "$mode" in
  status) shield="$shield nice_view" ;;
  bare) extra="$root/firmware/config/no-display.conf" ;;
  companions|configured|still|runtime)
    shield="$shield nice_view"
    modules="$modules;$root/firmware/display"
    extra="$root/firmware/display/companions.conf"
    overlay="$root/firmware/display/sync.overlay"
    if [ "$mode" != companions ]; then
      inputs=$(python3 -B "$here/configured.py" inputs "flan$size")
      modules="$modules;$root/firmware/keymaps/eduarbo"
      keymap="$inputs/custom.keymap"
      extra="$extra;$inputs/$side.conf"
      if [ -f "$inputs/$side.overlay" ]; then overlay="$overlay;$inputs/$side.overlay"; fi
      output="$root/build/flan-v1.2/configured/${inputs##*/}/fw"
    fi
    ;;
  *) exit 2;;
esac
build="$output/$size-$side-$mode"
runtime=OFF
if [ "$mode" = runtime ]; then
  runtime=ON
  keymap=$(python3 -B "$here/configured.py" keymap "$side")
fi
still=OFF
if [ "$mode" = still ]; then still=ON; fi
"${FLAN36_WEST:-west}" build -s "$workspace/app" -d "$build" -b nice_nano_v2 -- \
  "-DSHIELD=$shield" "-DZMK_CONFIG=$root/firmware/config" \
  "-DFLAN_V1_RUNTIME=$runtime" "-DFLAN_V1_STILL=$still" "-DZMK_EXTRA_MODULES=$modules" "-DEXTRA_CONF_FILE=$extra" \
  "-DEXTRA_DTC_OVERLAY_FILE=$overlay" "-DKEYMAP_FILE=$keymap"
