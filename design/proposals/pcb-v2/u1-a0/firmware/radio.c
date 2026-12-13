/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Only the left is a BLE central, with one outbound peer (the right).
 * Never negotiate the inbound HID connection or retain a connection pointer. */
#include <zephyr/kernel.h>
#include <zephyr/bluetooth/bluetooth.h>
#include <zephyr/bluetooth/conn.h>
#include <zmk/events/activity_state_changed.h>

BUILD_ASSERT(CONFIG_ZMK_SPLIT_BLE_CENTRAL_PERIPHERALS == 1);
BUILD_ASSERT(CONFIG_ZMK_SPLIT_BLE_PREF_INT == 6);
BUILD_ASSERT(CONFIG_ZMK_SPLIT_BLE_PREF_LATENCY == 30);
BUILD_ASSERT(CONFIG_ZMK_SPLIT_BLE_PREF_TIMEOUT == 400);
BUILD_ASSERT(CONFIG_BT_LL_SW_SPLIT);
enum { IDLE_INTERVAL = 24, IDLE_SKIP = 7, MAX_REQUESTS = 3 };
BUILD_ASSERT(4 * CONFIG_ZMK_SPLIT_BLE_PREF_TIMEOUT > IDLE_INTERVAL * (1 + IDLE_SKIP));

/* SWD only. Report controller readback separately from requested changes. */
volatile struct {
    uint32_t requests, confirmations, fast_starts, slow_starts, scan_errors;
    uint16_t interval, latency;
    int request_result, scan_result;
} u1_radio_probe;

static void check_link(struct k_work *work);
static K_WORK_DELAYABLE_DEFINE(link_work, check_link);
static atomic_t attempts;

static void restart_link_check(unsigned delay_ms) {
    atomic_set(&attempts, 0);
    k_work_reschedule(&link_work, K_MSEC(delay_ms));
}

static void reconcile(struct bt_conn *conn, void *data) {
    struct bt_conn_info info;
    if (bt_conn_get_info(conn, &info) || info.type != BT_CONN_TYPE_LE ||
        info.role != BT_CONN_ROLE_CENTRAL || info.state != BT_CONN_STATE_CONNECTED) return;
    enum zmk_activity_state state = zmk_activity_get_state();
    if (state == ZMK_ACTIVITY_SLEEP) return;
    bool idle = state == ZMK_ACTIVITY_IDLE;
    struct bt_le_conn_param target = {
        .interval_min = idle ? IDLE_INTERVAL : CONFIG_ZMK_SPLIT_BLE_PREF_INT,
        .interval_max = idle ? IDLE_INTERVAL : CONFIG_ZMK_SPLIT_BLE_PREF_INT,
        .latency = idle ? IDLE_SKIP : CONFIG_ZMK_SPLIT_BLE_PREF_LATENCY,
        .timeout = CONFIG_ZMK_SPLIT_BLE_PREF_TIMEOUT,
    };
    u1_radio_probe.interval = info.le.interval;
    u1_radio_probe.latency = info.le.latency;
    if (info.le.interval == target.interval_min && info.le.latency == target.latency &&
        info.le.timeout == target.timeout) return;
    if (atomic_inc(&attempts) >= MAX_REQUESTS) return;
    ++u1_radio_probe.requests;
    int rc = bt_conn_le_param_update(conn, &target);
    u1_radio_probe.request_result = rc;
    /* Success means submitted. Check for a missing confirmation too. A new
     * activity event must take precedence over any delayed retry. */
    k_work_schedule(&link_work, K_MSEC(rc ? 300 : 2000));
}

static void check_link(struct k_work *work) {
    bt_conn_foreach(BT_CONN_TYPE_LE, reconcile, NULL);
}

static bool split_peer(struct bt_conn *conn) {
    struct bt_conn_info info;
    return !bt_conn_get_info(conn, &info) && info.type == BT_CONN_TYPE_LE &&
           info.role == BT_CONN_ROLE_CENTRAL;
}

static void connected(struct bt_conn *conn, uint8_t error) {
    if (!error && split_peer(conn)) restart_link_check(2000);
}

static void updated(struct bt_conn *conn, uint16_t interval, uint16_t latency, uint16_t timeout) {
    if (!split_peer(conn)) return;
    ++u1_radio_probe.confirmations;
    /* A late idle update can land after typing resumed. Read current policy. */
    k_work_reschedule(&link_work, K_NO_WAIT);
}

BT_CONN_CB_DEFINE(u1_peer) = { .connected = connected, .le_param_updated = updated };

/* ZMK edf5c081 has one explicit scanner. Keep its callback, duplicate
 * filtering, slot reservation, pairing and connection initiation intact. */
int __real_bt_le_scan_start(const struct bt_le_scan_param *param, bt_le_scan_cb_t cb);
int __real_bt_le_scan_stop(void);
enum { FAST_MS = 3000, SLOW_WINDOW = 12, SLOW_INTERVAL = 960 };
static K_MUTEX_DEFINE(scan_lock);
static void change_scan(struct k_work *work);
static K_WORK_DELAYABLE_DEFINE(scan_work, change_scan);
static struct bt_le_scan_param original;
static bt_le_scan_cb_t *found;
static bool running, slow;
static unsigned failures;
static int64_t fast_until;
static atomic_t boost;

static int request_scan(bool economy) {
    struct bt_le_scan_param param = original;
    if (economy) {
        param.window = SLOW_WINDOW;
        param.interval = SLOW_INTERVAL;
    }
    int rc = __real_bt_le_scan_start(&param, found);
    u1_radio_probe.scan_result = rc;
    running = !rc;
    if (rc) {
        ++u1_radio_probe.scan_errors;
    } else {
        slow = economy;
        if (slow) ++u1_radio_probe.slow_starts;
        else ++u1_radio_probe.fast_starts;
    }
    return rc;
}

int __wrap_bt_le_scan_start(const struct bt_le_scan_param *param, bt_le_scan_cb_t cb) {
    k_mutex_lock(&scan_lock, K_FOREVER);
    if (found || !cb || param->type != BT_LE_SCAN_TYPE_PASSIVE ||
        param->options != BT_LE_SCAN_OPT_FILTER_DUPLICATE ||
        param->interval != BT_GAP_SCAN_FAST_INTERVAL || param->window != BT_GAP_SCAN_FAST_WINDOW ||
        param->timeout) {
        int rc = found ? -EALREADY : __real_bt_le_scan_start(param, cb);
        k_mutex_unlock(&scan_lock);
        return rc;
    }
    atomic_set(&boost, 0);
    original = *param;
    found = cb;
    failures = 0;
    fast_until = k_uptime_get() + FAST_MS;
    int rc = request_scan(false);
    if (rc == -EALREADY) found = NULL;
    else k_work_reschedule(&scan_work, K_MSEC(rc ? 250 : FAST_MS));
    k_mutex_unlock(&scan_lock);
    return rc;
}

int __wrap_bt_le_scan_stop(void) {
    k_mutex_lock(&scan_lock, K_FOREVER);
    k_work_cancel_delayable(&scan_work);
    int rc = found && !running ? 0 : __real_bt_le_scan_stop();
    found = NULL;
    running = false;
    k_mutex_unlock(&scan_lock);
    return rc;
}

static void change_scan(struct k_work *work) {
    k_mutex_lock(&scan_lock, K_FOREVER);
    if (!found) goto done;
    if (atomic_set(&boost, 0)) {
        fast_until = k_uptime_get() + FAST_MS;
        failures = 0;
    }
    int64_t remaining = fast_until - k_uptime_get();
    bool economy = remaining <= 0;
    if (!running || economy != slow) {
        bool restore = running;
        /* In the pinned host, stop clears explicit scan before returning.
         * Restore the original parameters if retuning is rejected. */
        if (running && __real_bt_le_scan_stop()) ++u1_radio_probe.scan_errors;
        int rc = request_scan(economy);
        if (rc) {
            if (rc == -EALREADY) {
                found = NULL;
                goto done;
            }
            if (restore) request_scan(!economy);
            if (++failures < MAX_REQUESTS) k_work_reschedule(&scan_work, K_MSEC(500));
            goto done;
        }
        failures = 0;
    }
    if (!economy) k_work_schedule(&scan_work, K_MSEC(remaining));
done:
    k_mutex_unlock(&scan_lock);
}

static int u1_radio_activity(const zmk_event_t *event) {
    enum zmk_activity_state state = zmk_activity_get_state();
    if (state != ZMK_ACTIVITY_SLEEP) restart_link_check(0);
    if (state == ZMK_ACTIVITY_ACTIVE) {
        /* Keystrokes never wait for an HCI command. */
        atomic_set(&boost, 1);
        k_work_reschedule(&scan_work, K_NO_WAIT);
    }
    return ZMK_EV_EVENT_BUBBLE;
}
ZMK_LISTENER(u1_radio, u1_radio_activity);
ZMK_SUBSCRIPTION(u1_radio, zmk_activity_state_changed);
