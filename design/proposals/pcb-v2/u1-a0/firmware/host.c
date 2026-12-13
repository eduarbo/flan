/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Keep the pinned ZMK advertiser, profiles, callbacks and payload in one
 * translation unit. Only its normal connectable start calls this helper. */
#include <zephyr/bluetooth/bluetooth.h>
static int u1_host_start(const struct bt_le_adv_param *p, const struct bt_data *ad, size_t n,
                         const struct bt_data *sd, size_t ns);
#define bt_le_adv_start u1_host_start
#include "ble.c"
#undef bt_le_adv_start
#include <zmk/events/activity_state_changed.h>
#include "host_policy.h"

static int u1_host_event(const zmk_event_t *event) {
    const struct zmk_activity_state_changed *change = as_zmk_activity_state_changed(event);
    if (!change || change->state == ZMK_ACTIVITY_ACTIVE) u1_fast_window();
    return ZMK_EV_EVENT_BUBBLE;
}
ZMK_LISTENER(u1_host, u1_host_event);
ZMK_SUBSCRIPTION(u1_host, zmk_activity_state_changed);
ZMK_SUBSCRIPTION(u1_host, zmk_ble_active_profile_changed);
