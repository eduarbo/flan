/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Only the left is a BLE central, with one outbound peer (the right).
 * Never negotiate the inbound HID connection or retain a connection pointer. */
#include <zephyr/kernel.h>
#include <zephyr/bluetooth/bluetooth.h>
#include <zephyr/bluetooth/conn.h>
#include <zmk/events/activity_state_changed.h>
#include <zmk/events/position_state_changed.h>
#include <zmk/matrix.h>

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
static atomic_t attempts, correction;

static void restart_link_check(unsigned delay_ms) {
    atomic_set(&attempts, 0);
    atomic_set(&correction, 1);
    k_work_reschedule(&link_work, K_MSEC(delay_ms));
}

/* During a short pause keep ZMK active, including the display and USB.
 * Only the split connection changes. One deadline follows the last release.
 * In particular, no polling and no HCI in the key delivery path. */
enum { PAUSE_MS = 8000, PAUSE_INTERVAL = 12, PAUSE_SKIP = 15 };
BUILD_ASSERT(PAUSE_MS < CONFIG_ZMK_IDLE_TIMEOUT);
BUILD_ASSERT(PAUSE_INTERVAL * (1 + PAUSE_SKIP) == IDLE_INTERVAL * (1 + IDLE_SKIP));
BUILD_ASSERT(ZMK_KEYMAP_LEN <= 64);
static struct k_spinlock pace_lock;
static bool online, armed;
static uint32_t last_input;
#ifdef FLAN_U1_TOUCH_CENTRAL
#include "pinnacle.h"
BUILD_ASSERT((unsigned)PIN_TIMEOUT_MS < PAUSE_MS);
static uint16_t fast_ms;
#else
#define fast_ms PAUSE_MS
#endif
static uint64_t held[2];
/* On a custom profile the display may stay active for five minutes.
 * Limit the split's short-pause interval independently of that preference. */
#define QUIET_MS 30000
static atomic_t paused;
static void short_pause(struct k_work *work);
static K_WORK_DELAYABLE_DEFINE(pause_work, short_pause);

static bool keys_down(void) { return held[0] || held[1]; }

/* Call with pace_lock held. A stale deadline rechecks the elapsed time. */
static void arm_pause(bool pointer) {
    uint32_t now = k_uptime_get_32();
#ifdef FLAN_U1_TOUCH_CENTRAL
    /* A pointer-only session keeps fast BLE until the sensor timeout.
     * Never shorten a keyboard or reconnect window already in progress. */
    uint32_t age = now - last_input;
    uint32_t remaining = armed && age < fast_ms ? fast_ms - age : 0;
    fast_ms = !pointer ? PAUSE_MS : remaining > PIN_TIMEOUT_MS ? remaining : PIN_TIMEOUT_MS;
#else
    (void)pointer;
#endif
    last_input = now;
    if (!armed && online && !keys_down() && zmk_activity_get_state() == ZMK_ACTIVITY_ACTIVE) {
        armed = true;
        k_work_schedule(&pause_work, K_MSEC(fast_ms));
    }
}

static void short_pause(struct k_work *work) {
    k_spinlock_key_t key = k_spin_lock(&pace_lock);
    armed = false;
    bool ready = online && !keys_down() && zmk_activity_get_state() == ZMK_ACTIVITY_ACTIVE;
    uint32_t elapsed = k_uptime_get_32() - last_input;
    bool expired = ready && elapsed >= fast_ms;
    if (ready && !expired) {
        armed = true;
        k_work_schedule(&pause_work, K_MSEC(fast_ms - elapsed));
    } else if (ready) {
#if CONFIG_ZMK_IDLE_TIMEOUT > QUIET_MS
        if (elapsed >= QUIET_MS) {
            atomic_set(&paused, 2);
        } else {
            atomic_set(&paused, 1);
            armed = true;
            k_work_schedule(&pause_work, K_MSEC(QUIET_MS - elapsed));
        }
#else
        atomic_set(&paused, 1);
#endif
    }
    k_spin_unlock(&pace_lock, key);
    if (expired) restart_link_check(0);
}

#ifdef FLAN_U1_TOUCH_CENTRAL
/* Relative motion is not a key edge. Reuse one running deadline. The first
 * valid delta after a pause may request fast BLE, never one request per frame. */
void flan_pointer_activity(void) {
    k_spinlock_key_t key = k_spin_lock(&pace_lock);
    bool resume = false;
    if (online && !keys_down() && zmk_activity_get_state() == ZMK_ACTIVITY_ACTIVE) {
        resume = atomic_get(&paused);
        if (resume) {
            atomic_set(&paused, 0);
            if (armed) k_work_cancel_delayable(&pause_work);
            armed = false;
        }
        arm_pause(true);
    }
    k_spin_unlock(&pace_lock, key);
    if (resume) restart_link_check(0);
}
#endif

int __real_raise_zmk_position_state_changed(struct zmk_position_state_changed ev);
int __wrap_raise_zmk_position_state_changed(struct zmk_position_state_changed ev) {
    /* Observe both halves before a hold-tap or the keymap consumes the event. */
    if (ev.position < ZMK_KEYMAP_LEN) {
        k_spinlock_key_t key = k_spin_lock(&pace_lock);
        unsigned remote = ev.source != ZMK_POSITION_STATE_CHANGE_SOURCE_LOCAL;
        uint64_t bit = UINT64_C(1) << ev.position;
        if (ev.state) held[remote] |= bit;
        else held[remote] &= ~bit;
        bool resume = atomic_get(&paused);
        if (resume) {
            atomic_set(&paused, 0);
#if CONFIG_ZMK_IDLE_TIMEOUT > QUIET_MS
            /* The next release needs a fresh 8 s window, even if a later
             * quiet deadline was already queued. */
            if (armed) k_work_cancel_delayable(&pause_work);
            armed = false;
#endif
        }
        if (!keys_down() && online) arm_pause(false);
        k_spin_unlock(&pace_lock, key);
        if (resume) restart_link_check(0);
    }
#if CONFIG_FLAN_LAYER_LOCK_MS > 0
    /* Even a consumed unlock must count as physical activity on this link. */
    extern bool flan_lock_consume(const struct zmk_position_state_changed *event);
    if (flan_lock_consume(&ev)) return 0;
#endif
    return __real_raise_zmk_position_state_changed(ev);
}

enum peer_event { ACTIVITY_ONLY, PEER_UP, PEER_DOWN };
static void reset_pace(enum peer_event peer) {
    k_spinlock_key_t key = k_spin_lock(&pace_lock);
    if (peer != ACTIVITY_ONLY) {
        online = peer == PEER_UP;
        if (!online) held[1] = 0;
    }
    atomic_set(&paused, 0);
    if (!online || zmk_activity_get_state() != ZMK_ACTIVITY_ACTIVE) {
        if (armed) k_work_cancel_delayable(&pause_work);
        armed = false;
    } else {
        arm_pause(false);
    }
    k_spin_unlock(&pace_lock, key);
}

static void reconcile(struct bt_conn *conn, void *data) {
    struct bt_conn_info info;
    if (bt_conn_get_info(conn, &info) || info.type != BT_CONN_TYPE_LE ||
        info.role != BT_CONN_ROLE_CENTRAL || info.state != BT_CONN_STATE_CONNECTED) return;
    enum zmk_activity_state state = zmk_activity_get_state();
    if (state == ZMK_ACTIVITY_SLEEP) return;
    bool idle = state == ZMK_ACTIVITY_IDLE;
#if CONFIG_ZMK_IDLE_TIMEOUT > QUIET_MS
    int stage = atomic_get(&paused);
    idle |= stage == 2;
    bool pause = !idle && stage == 1;
#else
    bool pause = !idle && atomic_get(&paused);
#endif
    uint16_t interval = idle ? IDLE_INTERVAL : pause ? PAUSE_INTERVAL : CONFIG_ZMK_SPLIT_BLE_PREF_INT;
    struct bt_le_conn_param target = {
        .interval_min = interval,
        .interval_max = interval,
        .latency = idle ? IDLE_SKIP : pause ? PAUSE_SKIP : CONFIG_ZMK_SPLIT_BLE_PREF_LATENCY,
        .timeout = CONFIG_ZMK_SPLIT_BLE_PREF_TIMEOUT,
    };
    u1_radio_probe.interval = info.le.interval;
    u1_radio_probe.latency = info.le.latency;
    if (info.le.interval == target.interval_min && info.le.latency == target.latency &&
        info.le.timeout == target.timeout) return;
    if (atomic_get(&attempts) >= MAX_REQUESTS) return;
    atomic_inc(&attempts);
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
    if (!error && split_peer(conn)) {
        reset_pace(PEER_UP);
        restart_link_check(2000);
    }
}

static void disconnected(struct bt_conn *conn, uint8_t reason) {
    if (split_peer(conn)) reset_pace(PEER_DOWN);
}

static void updated(struct bt_conn *conn, uint16_t interval, uint16_t latency, uint16_t timeout) {
    if (!split_peer(conn)) return;
    ++u1_radio_probe.confirmations;
    /* Permit one last correction if a conflicting confirmation arrived
     * after the retry budget ran out. Never rearm on every callback. */
    if (atomic_get(&attempts) == MAX_REQUESTS && atomic_cas(&correction, 1, 0)) {
        atomic_cas(&attempts, MAX_REQUESTS, MAX_REQUESTS - 1);
    }
    k_work_reschedule(&link_work, K_NO_WAIT);
}

BT_CONN_CB_DEFINE(u1_peer) = {
    .connected = connected, .disconnected = disconnected, .le_param_updated = updated,
};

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
    reset_pace(ACTIVITY_ONLY);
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
