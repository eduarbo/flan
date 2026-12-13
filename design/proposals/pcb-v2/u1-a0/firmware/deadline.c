/* SPDX-License-Identifier: GPL-3.0-or-later */
/* The pinned ZMK activity module owns the last input timestamp. Its timer
 * submits the idle check once per second, even after a recent keystroke.
 * Keep the original grid and leave the last second, USB and sleep to ZMK. */
#include <zephyr/kernel.h>
static int flan_activity_submit(struct k_work *work);
#define k_work_submit flan_activity_submit
#include "activity.c"
#undef k_work_submit

BUILD_ASSERT(IS_ENABLED(CONFIG_TIMEOUT_64BIT));
static int flan_activity_submit(struct k_work *work) {
    if (work == &activity_work && zmk_activity_get_state() == ZMK_ACTIVITY_ACTIVE) {
        uint32_t elapsed = k_uptime_get_32() - activity_last_uptime;
        if (elapsed < MAX_IDLE_MS && MAX_IDLE_MS - elapsed > 1000) {
            uint32_t seconds = (MAX_IDLE_MS - elapsed) / 1000;
            /* Zephyr schedules the next periodic expiry before calling us.
             * Its clock here is the scheduled tick, including after tickless sleep. */
            if (seconds > 1) {
                int64_t due = k_uptime_ticks() + k_ms_to_ticks_floor64(seconds * 1000U);
                k_timer_start(&activity_timer, K_TIMEOUT_ABS_TICKS(due), K_SECONDS(1));
            }
            return 0;
        }
    }
    return k_work_submit(work);
}
