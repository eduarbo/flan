/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
/* 874 x 0.625 ms = 546.25 ms. Keep ZMK's interval for initial discovery. */
enum { DISCOVERY_MS = 30000, QUIET_ADV = 874, RETRIES = 2 };
static void u1_host_review(struct k_work *work);
static K_WORK_DELAYABLE_DEFINE(host_work, u1_host_review);
static atomic_t boost_host;
static unsigned retry_count;
static bool recovering, rearm;
volatile struct {
    uint32_t normal, quiet, faults;
    bool slow;
    int result;
} u1_host_probe;

static void u1_fast_window(void) {
    atomic_set(&boost_host, 1);
    k_work_reschedule(&host_work, K_NO_WAIT);
}

/* Do not retain stack parameters or change a directed advertisement. */
static int u1_host_start(const struct bt_le_adv_param *p, const struct bt_data *ad, size_t n,
                         const struct bt_data *sd, size_t ns) {
    int rc = bt_le_adv_start(p, ad, n, sd, ns);
    if (!rc && !p->peer && ad == zmk_ble_ad && n == ARRAY_SIZE(zmk_ble_ad) && !ns) {
        ++u1_host_probe.normal;
        u1_host_probe.slow = false;
        /* Initial start may return before ZMK publishes ZMK_ADV_CONN. */
        if (!recovering || rearm) k_work_reschedule(&host_work, K_MSEC(DISCOVERY_MS));
        recovering = false;
    }
    return rc;
}

static bool host_needed(void) {
    return !zmk_ble_active_profile_is_connected() &&
           zmk_activity_get_state() != ZMK_ACTIVITY_SLEEP;
}

static void host_failure(int rc) {
    ++u1_host_probe.faults;
    u1_host_probe.result = rc;
    if (retry_count++ < RETRIES) k_work_schedule(&host_work, K_MSEC(500));
}

static void u1_host_review(struct k_work *work) {
    int fast = atomic_set(&boost_host, 0);
    if (fast == 1) retry_count = 0;
    if (!host_needed()) {
        recovering = false;
        return;
    }
    if (recovering && advertising_status == ZMK_ADV_NONE) {
        int rc = update_advertising();
        if (rc) host_failure(rc);
        return;
    }
    if (advertising_status != ZMK_ADV_CONN) return;
    bool paired = !zmk_ble_active_profile_is_open();
    bool quiet = paired && !fast;
    if (quiet == u1_host_probe.slow) {
        if (fast && paired) k_work_schedule(&host_work, K_MSEC(DISCOVERY_MS));
        return;
    }

    /* Only change the interval of an existing, undirected advertisement.
     * A connection may have completed while the controller was stopping. */
    int rc = bt_le_adv_stop();
    if (rc) {
        if (fast) atomic_cas(&boost_host, 0, 2); /* Retry without resetting the budget. */
        host_failure(rc);
        return;
    }
    if (advertising_status != ZMK_ADV_CONN) return;
    advertising_status = ZMK_ADV_NONE;
    u1_host_probe.slow = false;
    if (!host_needed()) return;
    if (quiet && !zmk_ble_active_profile_is_open() && !atomic_get(&boost_host)) {
        struct bt_le_adv_param p = *ZMK_ADV_CONN_NAME;
        p.interval_min = p.interval_max = QUIET_ADV;
        rc = bt_le_adv_start(&p, zmk_ble_ad, ARRAY_SIZE(zmk_ble_ad), NULL, 0);
        u1_host_probe.result = rc;
        if (!rc) {
            advertising_status = ZMK_ADV_CONN;
            u1_host_probe.slow = true;
            retry_count = 0;
            ++u1_host_probe.quiet;
            return;
        }
        ++u1_host_probe.faults;
    }
    /* A rejected interval must not silently take the keyboard offline. */
    if (advertising_status == ZMK_ADV_NONE && host_needed()) {
        rearm = !quiet;
        recovering = true;
        rc = update_advertising();
        if (rc) host_failure(rc);
    }
}
