/* SPDX-License-Identifier: GPL-3.0-or-later */
/* The cell, watched (cell.h). ZMK samples the battery only while the keyboard is in use; on USB this
 * samples it on its own as well, on the same queue as ZMK, so a charge that stops is seen even when
 * nobody types. */
#include <zephyr/device.h>
#include <zephyr/drivers/sensor.h>
#include <zephyr/kernel.h>
#include <zephyr/sys/poweroff.h>
#include <zmk/activity.h>
#include <zmk/pm.h>
#include <zmk/usb.h>
#include "cell.h"
#include "theme.h"

#if DT_HAS_CHOSEN(zmk_battery)

static struct flan_cell cell;
static uint8_t state;
uint8_t flan_cell_state(void) { return state; }

static void off(struct k_work *work) {
    (void)work;
    /* Plugged in meanwhile: stay on, and charge. */
    if (zmk_usb_is_powered()) { state = FLAN_CELL_OK; cell.known = false; flan_display_changed(); return; }
    /* As ZMK's own sleep: any key turns the half on again. */
    if (zmk_pm_suspend_devices() < 0) { zmk_pm_resume_devices(); return; }
    sys_poweroff();
}
static K_WORK_DELAYABLE_DEFINE(off_work, off);

static void watch(struct k_work *work);
static K_WORK_DELAYABLE_DEFINE(watch_work, watch);
static void watch(struct k_work *work) {
    (void)work;
    const struct device *battery = DEVICE_DT_GET(DT_CHOSEN(zmk_battery));
    bool usb = zmk_usb_is_powered();
    struct sensor_value value;
    /* On battery and at rest nothing is measured: ZMK's sleep comes first. */
    if ((usb || zmk_activity_get_state() == ZMK_ACTIVITY_ACTIVE) && device_is_ready(battery) &&
        sensor_sample_fetch(battery) == 0 && sensor_channel_get(battery, SENSOR_CHAN_GAUGE_VOLTAGE, &value) == 0) {
        uint8_t next = flan_cell_sample(&cell, k_uptime_get_32(), usb, (uint16_t)(value.val1 * 1000 + value.val2 / 1000));
        if (next != state) {
            state = next;
            flan_display_changed();
            if (state == FLAN_CELL_EMPTY) k_work_reschedule(&off_work, K_MSEC(FLAN_CELL_NOTICE_MS));
        }
    }
    k_work_reschedule(&watch_work, K_MSEC(FLAN_CELL_SAMPLE_MS));
}
static int start(void) { k_work_reschedule(&watch_work, K_MSEC(FLAN_CELL_SAMPLE_MS)); return 0; }
SYS_INIT(start, APPLICATION, CONFIG_APPLICATION_INIT_PRIORITY);
#endif
