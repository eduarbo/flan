#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-or-later
set -eu
cd "$(dirname "$0")"
app=${FLAN36_ZMK_WORKSPACE:?}/app
test "$(git -C "$app" rev-parse HEAD)" = edf5c0814fd3ea202e43aad2d68fd32e882a518c
test -z "$(git -C "$app" status --porcelain)"
tmp=$(mktemp -d "${TMPDIR:-/tmp}/flan-host.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
mkdir -p "$tmp/zephyr/bluetooth" "$tmp/zmk/events"
touch "$tmp/zephyr/bluetooth/bluetooth.h" "$tmp/zmk/events/activity_state_changed.h"
sed -n '/^enum advertising_type {/,/BT_GAP_ADV_FAST_INT_MAX_2, NULL)/p; /^#define CHECKED_ADV_STOP/,/^};/p' \
    "$app/src/ble.c" > "$tmp/ble.c"
cat >> "$tmp/ble.c" <<'END'
typedef int zmk_event_t;
struct zmk_activity_state_changed { int state; };
#define as_zmk_activity_state_changed(e) ((struct zmk_activity_state_changed *)NULL)
#define ZMK_ACTIVITY_ACTIVE 0
#define ZMK_EV_EVENT_BUBBLE 0
#define ZMK_LISTENER(...)
#define ZMK_SUBSCRIPTION(...)
END
cc -I"$tmp" -std=c11 -Wall -Wextra -Werror -Wno-unused-parameter -Wno-unused-function \
    test_host.c -o "$tmp/test_host"
"$tmp/test_host"
