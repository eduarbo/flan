#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
: "${FLAN36_ZMK_WORKSPACE:?Set to a west workspace containing the pinned ZMK and Zephyr sources}"
: "${CROSS_COMPILE:?Set to the verified arm-none-eabi- toolchain prefix}"
WEST=${FLAN36_WEST:-west}
PROFILE=${FLAN36_DISPLAY_PROFILE:-stock}
case "$PROFILE" in stock|companions|configured) ;; *) echo 'Unknown display profile' >&2; exit 1;; esac
export FLAN36_DISPLAY_PROFILE="$PROFILE"
if [ "$PROFILE" = configured ]; then
  : "${FLAN36_CONFIGURATION:?Set to a validated Flan display configuration JSON}"
  CONFIG_DIR=$(python3 "$ROOT/tools/firmware_configuration.py" prepare "$FLAN36_CONFIGURATION")
  export FLAN36_CONFIGURATION="$CONFIG_DIR/configuration.json"
  # The configuration names the size; a configured build is its left or right half.
  CONFIG_KEYBOARD=$(PYTHONPATH="$ROOT/tools" python3 -c 'from firmware_configuration import read; print(read()["keyboard"])')
fi
command -v ninja >/dev/null || { echo 'Ninja must be on PATH (activate the build environment).' >&2; exit 1; }
APP="$FLAN36_ZMK_WORKSPACE/app"
test "$(git -C "$APP" rev-parse HEAD)" = edf5c0814fd3ea202e43aad2d68fd32e882a518c
test "$(git -C "$FLAN36_ZMK_WORKSPACE/zephyr" rev-parse HEAD)" = dacab4875df72109b96cc8977547a0dc04875bcd
test -z "$(git -C "$APP" status --porcelain)"
test -z "$(git -C "$FLAN36_ZMK_WORKSPACE/zephyr" status --porcelain)"
export ZEPHYR_TOOLCHAIN_VARIANT=cross-compile
export ZEPHYR_BASE="$FLAN36_ZMK_WORKSPACE/zephyr"
cd "$FLAN36_ZMK_WORKSPACE"
if [ "$#" -eq 0 ]; then
  if [ "$PROFILE" = configured ]; then set -- left right; else set -- left right right-no-display; fi
fi
# A build is left, right or right-no-display for Flan36, or <variant>-<part> (flan42-left, ...).
for variant in "$@"; do
  case "$variant" in
    flan[0-9][0-9]-*) keyboard=${variant%%-*}; part=${variant#*-} ;;
    *) keyboard=flan36; part=$variant ;;
  esac
  build_variant=$variant
  if [ "$PROFILE" = companions ]; then build_variant="companions-$variant"; fi
  build_dir="$ROOT/build/firmware-$build_variant"
  # The node of the behavior that carries what the two displays share (firmware/display/sync.overlay).
  overlays="$ROOT/firmware/display/sync.overlay"
  extra_conf="$ROOT/firmware/display/companions.conf"
  keymap_file="$ROOT/firmware/config/$keyboard.keymap"
  modules="$ROOT/firmware/display"
  runtime=OFF
  if [ "$PROFILE" = configured ]; then
    test "$variant" = "$part" || { echo 'A configured build is left or right: the configuration names the size' >&2; exit 1; }
    keyboard=$CONFIG_KEYBOARD
    case "$part" in left|right) ;; *) echo 'Configured builds require two displays' >&2; exit 1;; esac
    build_dir=$(python3 "$ROOT/tools/firmware_inputs.py" directory "$variant")
    if [ -f "$CONFIG_DIR/custom.keymap" ] && grep -q 'compatible = "flan,power-mode"' "$CONFIG_DIR/custom.keymap"; then
      runtime=ON
      modules="$ROOT/firmware/v1;$modules"
    elif [ "$(PYTHONPATH="$ROOT/tools" python3 -c 'from firmware_configuration import read; print(read().get("keymap"))')" = eduarbo ]; then
      modules="$ROOT/firmware/v1;$modules"
    fi
    extra_conf="$extra_conf;$CONFIG_DIR/$part.conf"
    # Devicetree of this half beyond its keymap, when the configuration has any.
    if [ -f "$CONFIG_DIR/$part.overlay" ]; then overlays="$overlays;$CONFIG_DIR/$part.overlay"; fi
    keymap_file=$(PYTHONPATH="$ROOT/tools" python3 -c 'from firmware_configuration import read; from keymap_profiles import keymap_path; print(keymap_path(read().get("keymap", "classic")))')
    case "$keymap_file" in */eduarbo/eduarbo.keymap) modules="$modules;$ROOT/firmware/keymaps/eduarbo";; esac
    if [ -f "$CONFIG_DIR/custom.keymap" ]; then keymap_file="$CONFIG_DIR/custom.keymap"; fi
  fi
  python3 "$ROOT/tools/firmware_inputs.py" start "$variant"
  case "$part" in
    left|right)
      if [ "$PROFILE" != stock ]; then
        "$WEST" build -p always -s "$APP" -d "$build_dir" -b nice_nano_v2 -- \
          "-DSHIELD=${keyboard}_$part nice_view" "-DZMK_CONFIG=$ROOT/firmware/config" \
          "-DFLAN_V1_RUNTIME=$runtime" "-DZMK_EXTRA_MODULES=$modules" "-DEXTRA_CONF_FILE=$extra_conf" "-DKEYMAP_FILE=$keymap_file" "-DEXTRA_DTC_OVERLAY_FILE=$overlays"
      else
      "$WEST" build -p always -s "$APP" -d "$ROOT/build/firmware-$build_variant" -b nice_nano_v2 -- \
        "-DSHIELD=${keyboard}_$part nice_view" "-DZMK_CONFIG=$ROOT/firmware/config"
      fi ;;
    right-no-display)
      "$WEST" build -p always -s "$APP" -d "$ROOT/build/firmware-$build_variant" -b nice_nano_v2 -- \
        "-DSHIELD=${keyboard}_right" "-DZMK_CONFIG=$ROOT/firmware/config" \
        "-DEXTRA_CONF_FILE=$ROOT/firmware/config/no-display.conf" ;;
    *) echo "Unknown firmware variant: $variant" >&2; exit 1 ;;
  esac
  python3 "$ROOT/tools/firmware_inputs.py" finish "$variant"
done
