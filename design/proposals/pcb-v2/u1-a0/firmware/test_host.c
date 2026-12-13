/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Compile ZMK's update_advertising() against a single simulated radio. */
#include <assert.h>
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include <stdio.h>
#include <errno.h>

#define K_MSEC(ms) (ms)
#define K_NO_WAIT 0
#define K_WORK_DELAYABLE_DEFINE(n, f) struct job n = {f, -1}
struct k_work { int unused; };
struct job { void (*handler)(struct k_work *); int due; };
typedef int atomic_t;
static int now;
static int atomic_get(int *p) { return *p; }
static int atomic_set(int *p, int v) { int old = *p; *p = v; return old; }
static void atomic_cas(int *p, int old, int v) { if (*p == old) *p = v; }
static void k_work_reschedule(struct job *j, int delay) { j->due = now + delay; }
static void k_work_schedule(struct job *j, int delay) { if (j->due < 0) j->due = now + delay; }

#define ARRAY_SIZE(ar) (sizeof(ar) / sizeof(ar[0]))
#define BT_LE_ADV_PARAM(flags, lo, hi, addr) (&(struct bt_le_adv_param){flags, lo, hi, addr})
#define BT_LE_ADV_CONN_DIR_LOW_DUTY(addr) BT_LE_ADV_PARAM(1, 160, 240, addr)
#define LOG_DBG(...)
#define LOG_ERR(...)
enum { BT_LE_ADV_OPT_CONNECTABLE=1, BT_LE_ADV_OPT_ONE_TIME=2, BT_LE_ADV_OPT_USE_NAME=4,
       BT_LE_ADV_OPT_FORCE_NAME_IN_AD=8, BT_GAP_ADV_FAST_INT_MIN_2=160,
       BT_GAP_ADV_FAST_INT_MAX_2=240, ZMK_ACTIVITY_SLEEP=2, BT_ID_DEFAULT=0 };
typedef int bt_addr_le_t;
struct bt_conn { int unused; };
struct bt_data { int unused; };
struct bt_le_adv_param { int options, interval_min, interval_max; const bt_addr_le_t *peer; };
static struct bt_data zmk_ble_ad[3];
static bool open_profile, connected, connect_on_stop, active;
static int stops, attempts, fail_start, fail_stop, interval, sleep;
static bool zmk_ble_active_profile_is_open(void) { return open_profile; }
static bool zmk_ble_active_profile_is_connected(void) { return connected; }
static int zmk_activity_get_state(void) { return sleep; }
static bt_addr_le_t *zmk_ble_active_profile_addr(void) { return NULL; }
static struct bt_conn *bt_conn_lookup_addr_le(int id, bt_addr_le_t *addr) { return NULL; }
static void bt_conn_unref(struct bt_conn *c) { assert(false); }

static int bt_le_adv_start(const struct bt_le_adv_param *p, const struct bt_data *ad, size_t n,
                           const struct bt_data *sd, size_t ns) {
    assert(!connected && !active && p->options == 15 && !p->peer);
    assert(ad == zmk_ble_ad && n == 3 && !sd && !ns);
    assert((p->interval_min == 160 && p->interval_max == 240) ||
           (!open_profile && p->interval_min == 874 && p->interval_max == 874));
    attempts++;
    if (fail_start) { --fail_start; return -EIO; }
    active = true;
    interval = p->interval_min;
    return 0;
}
static int bt_le_adv_stop(void) {
    assert(active);
    stops++;
    if (fail_stop) { --fail_stop; return -EBUSY; }
    active = false;
    if (connect_on_stop) connected = true;
    return 0;
}
#include "host.c"

static void advance(int ms) {
    int end = now + ms;
    for (int count = 0; host_work.due >= 0 && host_work.due <= end; ++count) {
        assert(count < 10 && host_work.due >= now);
        now = host_work.due;
        host_work.due = -1;
        host_work.handler(NULL);
        assert(active == (advertising_status == ZMK_ADV_CONN));
    }
    now = end;
}

int main(void) {
    open_profile = true;
    assert(!update_advertising());
    advance(120000);
    assert(active && interval == 160 && stops == 0);
    open_profile = false;
    u1_fast_window();
    advance(29999);
    assert(interval == 160);
    advance(1);
    assert(interval == 874 && stops == 1);
    advance(300000);
    assert(stops == 1 && host_work.due < 0);
    u1_fast_window();
    advance(0);
    assert(interval == 160 && active);
    advance(30000);
    assert(interval == 874);
    open_profile = true;
    u1_fast_window();
    advance(60000);
    assert(interval == 160 && active);
    open_profile = false;
    u1_fast_window();
    connect_on_stop = true;
    int count = attempts;
    advance(30000);
    assert(!active && connected && attempts == count);
    u1_fast_window();
    advance(60000);
    assert(attempts == count);
    connected = connect_on_stop = false;
    assert(!update_advertising());
    fail_start = 1;
    advance(30000);
    assert(active && interval == 160 && u1_host_probe.faults == 1);
    advance(90000);
    assert(host_work.due < 0 && interval == 160);
    u1_fast_window();
    advance(30000);
    assert(interval == 874);
    fail_stop = 10;
    count = stops;
    u1_fast_window();
    advance(120000);
    assert(stops - count == 3 && host_work.due < 0 && active && interval == 874);
    fail_stop = 0;
    fail_start = 2;
    u1_fast_window();
    advance(1000);
    assert(active && interval == 160);
    count = attempts;
    sleep = ZMK_ACTIVITY_SLEEP;
    advance(60000);
    assert(attempts == count);
    puts("Host OK: pairing, quiet, wake, profile, connect during stop, fallback and bounded retries");
}
