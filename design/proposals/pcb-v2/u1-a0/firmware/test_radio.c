/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Exercise radio.c with a virtual clock and a controllable Zephyr transport. */
#include <assert.h>
#include <errno.h>
#include <stdint.h>
#include <stdio.h>
#include <stdbool.h>
#define CONFIG_ZMK_SPLIT_BLE_CENTRAL_PERIPHERALS 1
#define CONFIG_ZMK_SPLIT_BLE_PREF_INT 6
#define CONFIG_ZMK_SPLIT_BLE_PREF_LATENCY 30
#define CONFIG_ZMK_SPLIT_BLE_PREF_TIMEOUT 400
#define CONFIG_BT_LL_SW_SPLIT 1
#define BUILD_ASSERT(test) _Static_assert(test, #test)
#define BT_CONN_CB_DEFINE(name) static struct callbacks name
#define K_MSEC(value) (value)
#define K_NO_WAIT 0
#define K_FOREVER -1
#define K_MUTEX_DEFINE(name) bool name
#define K_WORK_DELAYABLE_DEFINE(name, fn) struct job name = {fn, -1}
#define ZMK_LISTENER(...)
#define ZMK_SUBSCRIPTION(...)
#define ZMK_EV_EVENT_BUBBLE 0

typedef int atomic_t;
static int atomic_set(int *p, int n) { int old = *p; *p = n; return old; }
static int atomic_inc(int *p) { return (*p)++; }
static int64_t now;
#ifndef CONFIG_ZMK_IDLE_TIMEOUT
#define CONFIG_ZMK_IDLE_TIMEOUT 30000
#endif
#define ZMK_KEYMAP_LEN 54
#define ZMK_POSITION_STATE_CHANGE_SOURCE_LOCAL UINT8_MAX
struct zmk_position_state_changed {
    uint8_t source;
    uint32_t position;
    bool state;
    int64_t timestamp;
};
static unsigned forwarded;
static struct zmk_position_state_changed last_edge;
int __real_raise_zmk_position_state_changed(struct zmk_position_state_changed ev) {
    ++forwarded;
    last_edge = ev;
    return 42;
}
struct k_spinlock { bool held; };
typedef int k_spinlock_key_t;
static k_spinlock_key_t k_spin_lock(struct k_spinlock *l) {
    assert(!l->held);
    l->held = true;
    return 0;
}
static void k_spin_unlock(struct k_spinlock *l, k_spinlock_key_t key) {
    assert(l->held && !key);
    l->held = false;
}
static bool atomic_cas(int *p, int old, int n) {
    if (*p != old) return false;
    *p = n;
    return true;
}
static int atomic_get(int *p) { return *p; }
static uint32_t k_uptime_get_32(void) { return (uint32_t)now; }
static int64_t k_uptime_get(void) { return now; }
static void k_mutex_lock(bool *lock, int timeout) { assert(!*lock); *lock = true; }
static void k_mutex_unlock(bool *lock) { assert(*lock); *lock = false; }
struct k_work { int unused; };
struct job { void (*run)(struct k_work *); int64_t due; };
static void k_work_reschedule(struct job *j, int ms) { j->due = now + ms; }
static void k_work_schedule(struct job *j, int ms) { if (j->due < 0) k_work_reschedule(j, ms); }
static void k_work_cancel_delayable(struct job *j) { j->due = -1; }

typedef int zmk_event_t;
enum zmk_activity_state { ZMK_ACTIVITY_ACTIVE, ZMK_ACTIVITY_IDLE, ZMK_ACTIVITY_SLEEP };
static enum zmk_activity_state activity;
static enum zmk_activity_state zmk_activity_get_state(void) { return activity; }

enum { BT_CONN_ROLE_CENTRAL, HOST, BT_CONN_TYPE_LE, BT_CONN_STATE_CONNECTED,
       BT_LE_SCAN_TYPE_PASSIVE, BT_LE_SCAN_OPT_FILTER_DUPLICATE,
       BT_GAP_SCAN_FAST_INTERVAL = 96, BT_GAP_SCAN_FAST_WINDOW = 48 };
struct bt_le_conn_param { uint16_t interval_min, interval_max, latency, timeout; };
struct bt_conn_info { int type, role, state; struct { uint16_t interval, latency, timeout; } le; };
struct bt_conn { struct bt_conn_info info; };
struct callbacks {
    void (*connected)(struct bt_conn *, uint8_t);
    void (*disconnected)(struct bt_conn *, uint8_t);
    void (*le_param_updated)(struct bt_conn *, uint16_t, uint16_t, uint16_t);
};
static struct bt_conn right = {{BT_CONN_TYPE_LE, BT_CONN_ROLE_CENTRAL, BT_CONN_STATE_CONNECTED,
                                {6, 30, 400}}};
static struct bt_conn host = {{BT_CONN_TYPE_LE, HOST, BT_CONN_STATE_CONNECTED, {12, 0, 400}}};
static int bt_conn_get_info(struct bt_conn *c, struct bt_conn_info *info) {
    *info = c->info;
    return 0;
}
static void bt_conn_foreach(int type, void (*fn)(struct bt_conn *, void *), void *data) {
    assert(type == BT_CONN_TYPE_LE);
    fn(&host, data);
    fn(&right, data);
}
static unsigned requests;
static int transport;
static struct bt_le_conn_param pending;
static int bt_conn_le_param_update(struct bt_conn *c, const struct bt_le_conn_param *p) {
    assert(c == &right && p->interval_min == p->interval_max && p->timeout == 400);
    assert(4 * p->timeout > (1 + p->latency) * p->interval_max);
    pending = *p;
    ++requests;
    return transport;
}
typedef void bt_le_scan_cb_t(void);
struct bt_le_scan_param { int type, options, interval, window, timeout; };
static const struct bt_le_scan_param fast = {
    BT_LE_SCAN_TYPE_PASSIVE, BT_LE_SCAN_OPT_FILTER_DUPLICATE, 96, 48, 0};
static struct bt_le_scan_param current;
static void discover(void) {}
static int start_errors, stop_error;
static bool scanning;
int __real_bt_le_scan_start(const struct bt_le_scan_param *p, bt_le_scan_cb_t cb) {
    assert(cb == discover && p->options == fast.options && p->type == fast.type && !p->timeout);
    if (scanning) return -EALREADY;
    if (start_errors) { --start_errors; return -EIO; }
    current = *p;
    scanning = true;
    return 0;
}
int __real_bt_le_scan_stop(void) {
    assert(scanning);
    scanning = false;
    return stop_error;
}

#include "radio.c"

static void advance(int ms) {
    int64_t end = now + ms;
    for (int count = 0; ; count++) {
        struct job *j = &link_work;
        if (j->due < 0 || (scan_work.due >= 0 && scan_work.due < j->due)) j = &scan_work;
        if (j->due < 0 || (pause_work.due >= 0 && pause_work.due < j->due)) j = &pause_work;
        if (j->due < 0 || j->due > end) break;
        assert(count < 32 && j->due >= now);
        now = j->due;
        j->due = -1;
        j->run(NULL);
    }
    now = end;
}
static void change(enum zmk_activity_state s) {
    activity = s;
    assert(!u1_radio_activity(NULL));
    advance(0);
}
static void accept(void) {
    right.info.le.interval = pending.interval_min;
    right.info.le.latency = pending.latency;
    u1_peer.le_param_updated(&right, pending.interval_min, pending.latency, pending.timeout);
    advance(0);
}
static void edge(uint8_t source, uint32_t position, bool state) {
    unsigned count = forwarded;
    struct zmk_position_state_changed ev = {source, position, state, now - 1};
    assert(__wrap_raise_zmk_position_state_changed(ev) == 42);
    assert(forwarded == count + 1 && last_edge.source == source && last_edge.position == position &&
           last_edge.state == state && last_edge.timestamp == now - 1);
    advance(0);
}
int main(void) {
    u1_peer.connected(&host, 0);
    u1_peer.le_param_updated(&host, 12, 0, 400);
    assert(link_work.due < 0);
    u1_peer.connected(&right, 0);
    advance(2000);
    assert(!requests);
    change(ZMK_ACTIVITY_IDLE);
    assert(requests == 1 && pending.interval_min == 24 && pending.latency == 7);
    change(ZMK_ACTIVITY_ACTIVE);
    assert(requests == 1);
    accept(); /* The idle confirmation arrived after the keypress. */
    assert(requests == 2 && pending.interval_min == 6 && pending.latency == 30);
    accept();
    for (int i = 0; i < 60; ++i) {
        edge(UINT8_MAX, 3, true);
        advance(50);
        edge(UINT8_MAX, 3, false);
        advance(950);
    }
    assert(requests == 2 && u1_radio_probe.interval == 6);
    transport = -EBUSY;
    change(ZMK_ACTIVITY_IDLE);
    advance(60000);
    assert(requests == 5 && link_work.due < 0);
    transport = 0;
    change(ZMK_ACTIVITY_ACTIVE);
    change(ZMK_ACTIVITY_IDLE);
    advance(60000); /* Submission without any confirmation. */
    assert(requests == 8 && link_work.due < 0);
    change(ZMK_ACTIVITY_SLEEP);
    advance(2000);
    assert(requests == 8);
    right.info.state = 0;
    u1_peer.disconnected(&right, 0);
    change(ZMK_ACTIVITY_ACTIVE);
    assert(!__wrap_bt_le_scan_start(&fast, discover));
    assert(__wrap_bt_le_scan_start(&fast, discover) == -EALREADY);
    advance(2999);
    assert(current.interval == 96 && current.window == 48);
    advance(1);
    assert(current.interval == 960 && current.window == 12 && scanning);
    advance(30000);
    assert(scan_work.due < 0 && requests == 8);
    change(ZMK_ACTIVITY_IDLE);
    change(ZMK_ACTIVITY_ACTIVE);
    assert(current.interval == 96 && current.window == 48);
    advance(2999);
    assert(!__wrap_bt_le_scan_stop());
    advance(20000);
    assert(!scanning && !found && scan_work.due < 0);
    /* Failed initial start, retune rollback and recovery after a stop error. */
    start_errors = 1;
    assert(__wrap_bt_le_scan_start(&fast, discover) == -EIO);
    advance(250);
    assert(scanning && !slow);
    start_errors = stop_error = 1;
    advance(2750);
    assert(scanning && !slow && current.interval == 96);
    stop_error = 0;
    advance(500);
    assert(scanning && slow);
    assert(!__wrap_bt_le_scan_stop());
    start_errors = 8;
    assert(__wrap_bt_le_scan_start(&fast, discover) == -EIO);
    advance(30000);
    assert(!scanning && scan_work.due < 0);
    start_errors = 0;
    change(ZMK_ACTIVITY_IDLE);
    change(ZMK_ACTIVITY_ACTIVE);
    assert(scanning && !slow);
    assert(!__wrap_bt_le_scan_stop());
    right.info.state = BT_CONN_STATE_CONNECTED;
    change(ZMK_ACTIVITY_IDLE);
    accept();
    assert(u1_radio_probe.interval == 24);
    change(ZMK_ACTIVITY_ACTIVE);
    accept();
    assert(u1_radio_probe.interval == 6 && requests == 10 && !scanning);
    /* A late, conflicting confirmation after all three attempts must not
     * leave the right stuck at its idle rate while typing. */
    change(ZMK_ACTIVITY_IDLE);
    accept();
    unsigned base = requests;
    transport = -EBUSY;
    change(ZMK_ACTIVITY_ACTIVE);
    advance(1200);
    assert(requests == base + 3 && link_work.due < 0);
    transport = 0;
    right.info.le.interval = 12;
    right.info.le.latency = 15;
    u1_peer.le_param_updated(&right, 12, 15, 400);
    advance(0);
    assert(requests == base + 4 && pending.interval_min == 6);
    for (int i = 0; i < 8; ++i) {
        u1_peer.le_param_updated(&right, 12, 15, 400);
        advance(2000);
    }
    assert(requests == base + 4 && link_work.due < 0);
    accept();
#ifdef FLAN_U1_TOUCH_CENTRAL
    assert(!online && !armed);
    flan_pointer_activity();
    assert(!armed && pause_work.due < 0);
    now = UINT32_MAX - 4500LL;
    u1_peer.connected(&right, 0);
    base = requests;
    for (int i = 0; i < 1200; ++i) {
        advance(10);
        flan_pointer_activity();
        assert(!paused && requests == base && armed);
    }
    assert(fast_ms == 1500);
    advance(1499);
    assert(!paused && requests == base);
    advance(1);
    assert(paused && requests == base+1 && pending.interval_min == 12);
    accept();
    flan_pointer_activity();
    advance(0);
    assert(!paused && requests == base+2 && pending.interval_min == 6);
    accept();
    edge(UINT8_MAX, 8, true);
    for (int i = 0; i < 1000; ++i) {
        advance(10);
        flan_pointer_activity();
        assert(!paused && requests == base+2);
    }
    edge(UINT8_MAX, 8, false);
    advance(1000);
    flan_pointer_activity();
    advance(6999);
    assert(!paused && requests == base+2);
    advance(1);
    assert(paused && requests == base+3 && pending.interval_min == 12);
    accept();
#if CONFIG_ZMK_IDLE_TIMEOUT > QUIET_MS
    advance(QUIET_MS - 7000 - 1);
    assert(paused == 1);
    advance(1);
    assert(paused == 2 && pending.interval_min == 24);
    accept();
#endif
    flan_pointer_activity();
    advance(0);
    assert(!paused && pending.interval_min == 6);
    accept();
    advance(1499);
    assert(!paused);
    advance(1);
    assert(paused && pending.interval_min == 12);
    accept();
    flan_pointer_activity();
    advance(0);
    accept();
    /* A new key can also extend an already armed pointer deadline. */
    advance(1400);
    edge(0, 6, true);
    edge(0, 6, false);
    advance(7999);
    assert(!paused);
    advance(1);
    assert(paused && pending.interval_min == 12);
    accept();
    u1_peer.disconnected(&right, 0);
    flan_pointer_activity();
    assert(!online && !armed && !paused && pause_work.due < 0);
    /* After a disconnect at 15 ms, a new connection must recover 7.5 ms. */
    base = requests;
    u1_peer.connected(&right, 0);
    advance(2000);
    assert(requests == base+1 && pending.interval_min == 6);
    accept();
    u1_peer.disconnected(&right, 0);
    puts("Pointer: 1200 frames, 1000 drag frames, wrap, wake, pause and unplug OK");
#endif
    /* Short pauses are separate from ZMK IDLE. Neither a remote nor a
     * local held key may request 15 ms. Cross the uptime wrap too. */
    assert(pause_work.due < 0 && !online);
    now = UINT32_MAX - 4500LL;
    u1_peer.connected(&right, 0);
    base = requests;
    advance(7999);
    assert(requests == base && !paused);
    edge(UINT8_MAX, 0, true);
    edge(0, 53, true);
    advance(1);
    assert(requests == base && !paused && pause_work.due < 0);
    edge(UINT8_MAX, 0, false);
    advance(9000);
    assert(requests == base && !paused && pause_work.due < 0);
    edge(0, 53, false);
    advance(7000);
    edge(UINT8_MAX, 4, true);
    advance(500);
    edge(UINT8_MAX, 4, false);
    advance(7999);
    assert(!paused && requests == base);
    advance(1);
    assert(paused && requests == base + 1 && pending.interval_min == 12 && pending.latency == 15);
    assert(activity == ZMK_ACTIVITY_ACTIVE);
#if CONFIG_ZMK_IDLE_TIMEOUT > QUIET_MS
    assert(pause_work.due == now + 22000);
#else
    assert(pause_work.due < 0);
#endif
    accept();
    advance(4000);
    assert(requests == base + 1 && u1_radio_probe.interval == 12);
    edge(0, 53, true);
    assert(requests == base + 2 && !paused && pending.interval_min == 6);
    accept();
    edge(0, 53, false);
    advance(8000);
    assert(requests == base + 3 && pending.interval_min == 12);
    edge(UINT8_MAX, 2, true);
    accept(); /* The 15 ms confirmation trailed a local key. */
    assert(requests == base + 4 && pending.interval_min == 6);
    accept();
    edge(UINT8_MAX, 2, false);
    advance(8000);
    accept();
    assert(u1_radio_probe.interval == 12);
#if CONFIG_ZMK_IDLE_TIMEOUT > QUIET_MS
    advance(21999);
    assert(requests == base + 5 && activity == ZMK_ACTIVITY_ACTIVE);
    advance(1);
    assert(pending.interval_min == 24 && pending.latency == 7 && requests == base + 6);
    accept();
    assert(activity == ZMK_ACTIVITY_ACTIVE && paused == 2 && pause_work.due < 0);
    advance(CONFIG_ZMK_IDLE_TIMEOUT - QUIET_MS);
    assert(requests == base + 6);
#else
    advance(22000);
#endif
    change(ZMK_ACTIVITY_IDLE);
    assert(pending.interval_min == 24 && pending.latency == 7 && !paused && pause_work.due < 0);
    accept();
    advance(60000);
    assert(requests == base + 6);
    edge(0, 8, true);
    change(ZMK_ACTIVITY_ACTIVE);
    assert(pending.interval_min == 6);
    accept();
    edge(0, 8, false);
    u1_peer.disconnected(&host, 0);
    assert(online && pause_work.due > now);
    advance(7999);
    u1_peer.disconnected(&right, 0);
    right.info.state = 0;
    assert(!online && !paused && pause_work.due < 0);
    advance(9000);
    assert(requests == base + 7);
    right.info.state = BT_CONN_STATE_CONNECTED;
    u1_peer.connected(&right, 0);
    advance(8000);
    assert(requests == base + 8 && pending.interval_min == 12);
    accept();
    change(ZMK_ACTIVITY_SLEEP);
    advance(60000);
    assert(requests == base + 8 && !paused && pause_work.due < 0);
#if CONFIG_ZMK_IDLE_TIMEOUT > QUIET_MS
    change(ZMK_ACTIVITY_ACTIVE);
    accept();
    base = requests;
    advance(PAUSE_MS);
    accept();
    advance(QUIET_MS - PAUSE_MS);
    assert(paused == 2);
    struct bt_le_conn_param late = pending;
    edge(0, 8, true);
    assert(pending.interval_min == 6);
    pending = late;
    accept(); /* A late 30 ms confirmation follows the remote press. */
    assert(!paused && pending.interval_min == 6);
    accept();
    advance(31000);
    assert(requests == base + 4 && !armed && activity == ZMK_ACTIVITY_ACTIVE);
    edge(0, 8, false);
    advance(8000);
    accept();
    advance(21999);
    u1_peer.disconnected(&right, 0);
    right.info.state = 0;
    advance(300000);
    assert(!online && !paused && !armed && requests == base + 5);
#endif
    printf("BLE OK: %u unchanged edges, chords, 7.5/15/30 ms, late replies, bounded retries, scan and wake\n",
           forwarded);
}
