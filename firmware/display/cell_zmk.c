/* SPDX-License-Identifier: GPL-3.0-or-later */
/* The cell, watched (cell.h). ZMK samples the battery only while the keyboard is in use; on USB this
 * samples it on its own as well, on the same queue as ZMK, so a charge that stops is seen even when
 * nobody types, and once each time USB comes or goes, so the display never shows a reading taken
 * before. The display takes its level from here (flan_cell_millivolts), not from ZMK's last sample. */
#include <zephyr/device.h>
#include <zephyr/drivers/sensor.h>
#include <zephyr/kernel.h>
#include <zephyr/sys/poweroff.h>
#include <zmk/activity.h>
#include <zmk/event_manager.h>
#include <zmk/events/usb_conn_state_changed.h>
#include <zmk/pm.h>
#include <zmk/usb.h>
#include "cell.h"
#include "theme.h"

#if DT_HAS_CHOSEN(zmk_battery)

static struct flan_cell cell;
static uint8_t state;
uint8_t flan_cell_state(void) { return state; }
static struct flan_cell cell_now(void) { unsigned key = irq_lock(); struct flan_cell c = cell; irq_unlock(key); return c; }
static void cell_set(struct flan_cell c) { unsigned key = irq_lock(); cell = c; irq_unlock(key); }
uint16_t flan_cell_millivolts(void) { struct flan_cell c = cell_now(); return flan_cell_shown(&c, zmk_usb_is_powered()); }

static void off(struct k_work *work) {
    (void)work;
    /* Plugged in meanwhile: stay on, and charge. */
    if (zmk_usb_is_powered()) { state = FLAN_CELL_OK; flan_display_changed(); return; }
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
    struct flan_cell c = cell_now();
    struct sensor_value value;
    /* On battery and at rest nothing is measured, ZMK's sleep comes first, unless USB came or went since. */
    if ((usb || zmk_activity_get_state() == ZMK_ACTIVITY_ACTIVE || !flan_cell_reading(&c, usb)) && device_is_ready(battery) &&
        sensor_sample_fetch(battery) == 0 && sensor_channel_get(battery, SENSOR_CHAN_GAUGE_VOLTAGE, &value) == 0) {
        uint8_t next = flan_cell_sample(&c, k_uptime_get_32(), usb, (uint16_t)(value.val1 * 1000 + value.val2 / 1000));
        cell_set(c);
        if (next != state) {
            state = next;
            if (state == FLAN_CELL_EMPTY) k_work_reschedule(&off_work, K_MSEC(FLAN_CELL_NOTICE_MS));
        }
        flan_display_changed();
    }
    k_work_reschedule(&watch_work, K_MSEC(FLAN_CELL_SAMPLE_MS));
}
static int start(void) { k_work_reschedule(&watch_work, K_MSEC(FLAN_CELL_SETTLE_MS)); return 0; }
SYS_INIT(start, APPLICATION, CONFIG_APPLICATION_INIT_PRIORITY);

/* USB came or went: a reading once the charger settles; unplugged from a cell too low, off at once. */
static int power_changed(const zmk_event_t *event) {
    (void)event;
    struct flan_cell c = cell_now();
    if (!zmk_usb_is_powered() && flan_cell_unplugged_empty(&c)) {
        state = FLAN_CELL_EMPTY;
        flan_display_changed();
        k_work_reschedule(&off_work, K_MSEC(FLAN_CELL_DRAW_MS));
    }
    k_work_reschedule(&watch_work, K_MSEC(FLAN_CELL_SETTLE_MS));
    return ZMK_EV_EVENT_BUBBLE;
}
ZMK_LISTENER(flan_cell_power, power_changed);
ZMK_SUBSCRIPTION(flan_cell_power, zmk_usb_conn_state_changed);
#endif
