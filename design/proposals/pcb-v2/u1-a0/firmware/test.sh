#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp -d "${TMPDIR:-/tmp}/flan-u1.XXXXXXXX")
cleanup() {
    rm -f "$tmp/test_power" "$tmp/test_panel" "$tmp/test_idle" "$tmp/test_radio" "$tmp/test_rows" \
        "$tmp/zephyr/kernel.h" "$tmp/zmk/events/activity_state_changed.h" \
        "$tmp/zmk/events/position_state_changed.h" "$tmp/zmk/matrix.h" \
        "$tmp/zephyr/bluetooth/bluetooth.h" "$tmp/zephyr/bluetooth/conn.h"
    rmdir "$tmp/zephyr/bluetooth" "$tmp/zephyr" "$tmp/zmk/events" "$tmp/zmk" "$tmp"
}
mkdir -p "$tmp/zephyr/bluetooth" "$tmp/zmk/events"
trap cleanup EXIT
cc -std=c11 -Wall -Wextra -Werror power.c test_power.c -o "$tmp/test_power"
"$tmp/test_power"
cc -std=c11 -Wall -Wextra -Werror test_panel.c -o "$tmp/test_panel"
"$tmp/test_panel"
cc -std=c11 -Wall -Wextra -Werror test_rows.c -o "$tmp/test_rows"
"$tmp/test_rows"
# The native test provides the two Zephyr/ZMK interfaces used by idle.c.
touch "$tmp/zephyr/kernel.h" "$tmp/zmk/events/activity_state_changed.h"
cc -I"$tmp" -std=c11 -Wall -Wextra -Werror -Wno-unused-parameter test_idle.c -o "$tmp/test_idle"
"$tmp/test_idle"
touch "$tmp/zmk/events/position_state_changed.h" "$tmp/zmk/matrix.h"
touch "$tmp/zephyr/bluetooth/bluetooth.h" "$tmp/zephyr/bluetooth/conn.h"
cc -I"$tmp" -std=c11 -Wall -Wextra -Werror -Wno-unused-parameter test_radio.c -o "$tmp/test_radio"
"$tmp/test_radio"
cc -I"$tmp" -std=c11 -Wall -Wextra -Werror -Wno-unused-parameter \
    -DCONFIG_ZMK_IDLE_TIMEOUT=300000 test_radio.c -o "$tmp/test_radio"
"$tmp/test_radio"
if [ "${1:-}" = --host-only ]; then exit 0; fi
sh test_host.sh
sh test_refresh.sh
for n in 36 42 46 54; do
    for side in left right; do
        for mode in panel bare; do
            for clock in rc lfxo; do sh build.sh "$n" "$side" "$mode" "$clock"; done
        done
    done
done
python3 -B verify.py
