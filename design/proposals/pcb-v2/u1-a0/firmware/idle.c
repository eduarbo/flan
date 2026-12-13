/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <zephyr/kernel.h>
#include <zmk/events/activity_state_changed.h>

/* ZMK edf5c081 exposes these timers. Keep its activity, USB and sleep handlers.
 * After IDLE the next deadline is sleep. An active key restores the 1 s tick. */
extern struct k_timer activity_timer;
#ifdef CONFIG_ZMK_WPM
extern struct k_timer wpm_timer;
#endif
#define IDLE_GAP (CONFIG_ZMK_IDLE_SLEEP_TIMEOUT - CONFIG_ZMK_IDLE_TIMEOUT)
BUILD_ASSERT(IDLE_GAP > 1000);

static int u1_activity(const zmk_event_t *event) {
    static struct k_spinlock lock;
    k_spinlock_key_t key = k_spin_lock(&lock);
    enum zmk_activity_state state = zmk_activity_get_state();
    if (state == ZMK_ACTIVITY_IDLE) {
        k_timer_start(&activity_timer, K_MSEC(IDLE_GAP), K_SECONDS(1));
    } else if (state == ZMK_ACTIVITY_ACTIVE) {
        k_timer_start(&activity_timer, K_SECONDS(1), K_SECONDS(1));
    }
#ifdef CONFIG_ZMK_WPM
    if (state == ZMK_ACTIVITY_ACTIVE) k_timer_start(&wpm_timer, K_SECONDS(1), K_SECONDS(1));
    else k_timer_stop(&wpm_timer);
#endif
    k_spin_unlock(&lock, key);
    return ZMK_EV_EVENT_BUBBLE;
}
ZMK_LISTENER(u1_idle, u1_activity);
ZMK_SUBSCRIPTION(u1_idle, zmk_activity_state_changed);
