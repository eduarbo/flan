/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once

/* All LVGL work runs on the display queue. IDLE on revI keeps the image
 * visible: changes to USB and BLE must also wake the display timer. */
extern struct k_timer display_timer;
extern void display_timer_cb(void);
uint32_t __real_lv_timer_handler(void);
void __real_lv_timer_resume(lv_timer_t *timer);
static bool parked;
static int64_t next_frame;

#define FRAME_TICKS k_ms_to_ticks_ceil32(CONFIG_ZMK_DISPLAY_TICK_PERIOD_MS)

uint32_t __wrap_lv_timer_handler(void) {
    int64_t start = k_uptime_ticks();
    /* A running animation resumes its own timer. The returned deadline
     * already includes that request. Do not enqueue a second callback. */
    parked = false;
    uint32_t next = __real_lv_timer_handler();
    if (!k_timer_remaining_ticks(&display_timer)) return next;

    next_frame = k_timer_expires_ticks(&display_timer);
    if (next == LV_NO_TIMER_READY) {
        k_timer_stop(&display_timer);
        parked = true;
    } else if (next > CONFIG_ZMK_DISPLAY_TICK_PERIOD_MS) {
        /* LVGL uses integer uptime in ms. Allow a full ms of rounding
         * and keep the original grid even for a 32768 Hz system clock. */
        int64_t earliest = start + k_ms_to_ticks_floor64(next - 1);
        if (earliest > next_frame) {
            int64_t skip = (earliest - next_frame + FRAME_TICKS - 1) / FRAME_TICKS;
            int64_t due = next_frame + skip * FRAME_TICKS;
            k_timer_start(&display_timer, K_TIMEOUT_ABS_TICKS(due), K_TICKS(FRAME_TICKS));
            parked = true;
        }
    }
    return next;
}

void __wrap_lv_timer_resume(lv_timer_t *timer) {
    __real_lv_timer_resume(timer);
    if (!parked) return;
    parked = false;
    /* A key, battery update or invalidation can precede the next animation. */
    int64_t now = k_uptime_ticks();
    int32_t wait = (next_frame - now) % FRAME_TICKS;
    if (wait < 0) wait += FRAME_TICKS;
    k_timer_start(&display_timer, K_TIMEOUT_ABS_TICKS(now + (wait ? wait : FRAME_TICKS)),
                  K_TICKS(FRAME_TICKS));
    if (!wait) display_timer_cb();
}
