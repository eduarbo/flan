/* SPDX-License-Identifier: GPL-3.0-or-later */
/* The stock nice!view runs all LVGL calls on the display queue. The stock
 * blank/unblank callbacks still stop/start display_timer and power the panel. */
#include <zephyr/kernel.h>
#include <lvgl.h>
#include <zmk/activity.h>
#include "refresh.h"

extern struct k_timer display_timer;
extern void display_timer_cb(void);
uint32_t __real_lv_timer_handler(void);
void __real_lv_timer_resume(lv_timer_t *timer);
static bool parked;
static int64_t next_frame;

void u1_refresh_blank(void) {
    /* ZMK starts a new 50 ms period after unblank. Discard the old phase. */
    parked = false;
}

uint32_t __wrap_lv_timer_handler(void) {
    uint32_t next = __real_lv_timer_handler();
    if (next == LV_NO_TIMER_READY && k_timer_remaining_ticks(&display_timer)) {
        next_frame = k_timer_expires_ticks(&display_timer);
        k_timer_stop(&display_timer);
        parked = true;
    }
    return next;
}

void __wrap_lv_timer_resume(lv_timer_t *timer) {
    __real_lv_timer_resume(timer);
    /* The first invalidation after a static frame rearms the same cadence.
     * Multiple changes before the next frame must not postpone it. */
    if (parked && zmk_activity_get_state() == ZMK_ACTIVITY_ACTIVE) {
        parked = false;
        /* Preserve the phase. A fresh 50 ms delay here can merge two
         * visible frames. On a deadline, queue the redraw behind the caller. */
        const int32_t period = k_ms_to_ticks_ceil32(CONFIG_ZMK_DISPLAY_TICK_PERIOD_MS);
        int64_t delta = next_frame - k_uptime_ticks();
        int32_t wait = delta % period;
        if (wait < 0) wait += period;
        k_timer_start(&display_timer, K_TICKS(wait ? wait : period), K_TICKS(period));
        if (!wait) display_timer_cb();
    }
}
