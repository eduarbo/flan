/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Exercise the real U1 listener using timer doubles. Time is in milliseconds. */
#include <assert.h>
#include <stdio.h>
#define CONFIG_ZMK_IDLE_SLEEP_TIMEOUT 900000
#define CONFIG_ZMK_IDLE_TIMEOUT 30000
#define CONFIG_ZMK_WPM 1
#define K_MSEC(ms) (ms)
#define K_SECONDS(s) ((s) * 1000)
#define BUILD_ASSERT(cond) _Static_assert(cond, #cond)
#define ZMK_LISTENER(...)
#define ZMK_SUBSCRIPTION(...)
#define ZMK_EV_EVENT_BUBBLE 0

typedef struct { int unused; } zmk_event_t;
enum zmk_activity_state { ZMK_ACTIVITY_ACTIVE, ZMK_ACTIVITY_IDLE, ZMK_ACTIVITY_SLEEP };
static enum zmk_activity_state activity;
static enum zmk_activity_state zmk_activity_get_state(void) { return activity; }

struct k_timer { int delay, period; };
struct k_timer activity_timer, wpm_timer;
struct k_spinlock { int held; };
typedef int k_spinlock_key_t;
static int k_spin_lock(struct k_spinlock *lock) {
    assert(!lock->held);
    return lock->held = 1;
}
static void k_spin_unlock(struct k_spinlock *lock, int key) {
    assert(lock->held && key);
    lock->held = 0;
}
static void k_timer_start(struct k_timer *timer, int delay, int period) {
    *timer = (struct k_timer){delay, period};
}
static void k_timer_stop(struct k_timer *timer) { *timer = (struct k_timer){0}; }

#include "idle.c"

int main(void) {
    zmk_event_t event = {0};
    for (int i = 0; i < 2; i++) {
        activity = ZMK_ACTIVITY_ACTIVE;
        assert(!u1_activity(&event));
        assert(activity_timer.delay == 1000 && wpm_timer.period == 1000);
        activity = ZMK_ACTIVITY_IDLE;
        assert(!u1_activity(&event));
        assert(!wpm_timer.period && activity_timer.delay == 870000 && activity_timer.period == 1000);
        if (i) {
            activity = ZMK_ACTIVITY_SLEEP;
            assert(!u1_activity(&event) && !wpm_timer.period && activity_timer.period == 1000);
        }
    }
    puts("Idle OK: pause to sleep deadline, activity restart and retry cadence");
}
