#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
root=$(CDPATH= cd -- "$here/../../../../.." && pwd)
: "${FLAN36_ZMK_WORKSPACE:?Set a pinned west workspace}"
: "${CROSS_COMPILE:?Set an arm-none-eabi- prefix}"
workspace=$(CDPATH= cd -- "$FLAN36_ZMK_WORKSPACE" && pwd)
export ZEPHYR_BASE="$workspace/zephyr" ZEPHYR_TOOLCHAIN_VARIANT=cross-compile
test "$(git -C "$workspace/app" rev-parse HEAD)" = edf5c0814fd3ea202e43aad2d68fd32e882a518c
test "$(git -C "$ZEPHYR_BASE" rev-parse HEAD)" = dacab4875df72109b96cc8977547a0dc04875bcd
test -z "$(git -C "$workspace/app" status --porcelain)"
test -z "$(git -C "$ZEPHYR_BASE" status --porcelain)"
cd "$workspace"
size=${1:-36}
side=${2:-left}
mode=${3:-panel}
clock=${4:-rc}
case "$size" in 36|42|46|54) ;; *) exit 2;; esac
case "$side" in left|right) ;; *) exit 2;; esac
shield=flan${size}_$side
overlays=
case "$mode" in
    panel) shield="$shield nice_view"; extra="$here/panel.conf"; overlays="$here/panel.overlay";;
    bare) extra="$root/firmware/config/no-display.conf";;
    *) exit 2;;
esac
if [ "$side" = left ]; then
    extra="$extra;$here/central.conf"
    overlays="$here/central.overlay${overlays:+;$overlays}"
fi
case "$clock" in
    rc) ;;
    lfxo) extra="$extra;$here/lfxo.conf";;
    *) exit 2;;
esac
build="$root/build/flan-u1-a0/fw/$size-$side-$mode-$clock"
# The bare module has no UF2 bootloader. Preserve the original keymaps.
keymap="$root/build/flan-u1-a0/keymaps/flan$size.keymap"
mkdir -p "$(dirname "$keymap")"
sed 's/&bootloader/\&none/g' "$root/firmware/config/flan$size.keymap" > "$keymap"
"${FLAN36_WEST:-west}" build -s "$workspace/app" -d "$build" -b flan_u1 -- \
    "-DSHIELD=$shield" "-DZMK_CONFIG=$root/firmware/config" \
    "-DZMK_EXTRA_MODULES=$here" "-DEXTRA_CONF_FILE=$extra" \
    "-DEXTRA_DTC_OVERLAY_FILE=$overlays" "-DKEYMAP_FILE=$keymap" "-DDTC_OVERLAY_FILE=$keymap"
