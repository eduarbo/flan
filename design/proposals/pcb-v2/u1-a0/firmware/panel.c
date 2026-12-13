/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <zephyr/drivers/display.h>
#include <zephyr/kernel.h>
#include <zephyr/pm/device.h>
#include <lvgl.h>
#include <zmk/usb.h>
#include "util.h"
#include "power.h"

/* Stock nice!view maps USB presence to a charging bolt. A0 never enables charging.
 * Use only the last battery sample. Repainting must not wake the PMIC bus. */
void __wrap_draw_battery(lv_obj_t *canvas, const struct status_state *state) {
    int mv = u1_last_mv();
    int tenths = (mv + 50) / 100;
    char voltage[] = {'0' + tenths / 10, '.', '0' + tenths % 10, 'V', 0};
    const char *text = (state->charging || zmk_usb_is_powered()) ? "USB" : mv ? voltage : "--";
    lv_draw_label_dsc_t label;
    init_label_dsc(&label, LVGL_FOREGROUND, &lv_font_unscii_8, LV_TEXT_ALIGN_LEFT);
    lv_canvas_draw_text(canvas, 0, 4, 33, &label, text);
}

#define PANEL DT_CHOSEN(zephyr_display)
#define LCD DT_PHANDLE(PANEL, panel)
#define PANEL_PRIORITY 87
BUILD_ASSERT(CONFIG_DISPLAY_INIT_PRIORITY < PANEL_PRIORITY);
BUILD_ASSERT(DT_PROP(PANEL, width) == DT_PROP(LCD, width));
BUILD_ASSERT(DT_PROP(PANEL, height) == DT_PROP(LCD, height));

static const struct device *const screen = DEVICE_DT_GET(LCD);
static const struct device *const spi = DEVICE_DT_GET(DT_BUS(LCD));
static K_MUTEX_DEFINE(lock);
static bool online;
static bool asleep;

static int shut_down(void) {
    /* No more SPI writes. SCK and MOSI enter the shield's sleep state, CS stays low. */
    int rc = pm_device_action_run(spi, PM_DEVICE_ACTION_SUSPEND);
    if (rc && rc != -EALREADY) return rc;
    online = false;
    return u1_panel_power(false);
}

static int start(void) {
    if (online) return 0;
    int rc = u1_panel_power(true);
    if (rc) return rc;
    rc = pm_device_action_run(spi, PM_DEVICE_ACTION_RESUME);
    if (rc && rc != -EALREADY) {
        (void)u1_panel_power(false);
        return rc;
    }
    online = true;
    return 0;
}

static int blank(const struct device *dev) {
    k_mutex_lock(&lock, K_FOREVER);
    int rc = online ? shut_down() : 0;
    k_mutex_unlock(&lock);
    return rc;
}

static int unblank(const struct device *dev) {
    k_mutex_lock(&lock, K_FOREVER);
    int rc = asleep ? -EBUSY : start();
    k_mutex_unlock(&lock);
    /* The panel loses its image when LSOUT1 is off. ZMK calls this on the LVGL queue. */
    if (!rc && lv_scr_act()) lv_obj_invalidate(lv_scr_act());
    return rc;
}

static int write_panel(const struct device *dev, uint16_t x, uint16_t y,
                       const struct display_buffer_descriptor *desc, const void *buf) {
    k_mutex_lock(&lock, K_FOREVER);
    int rc = online && !asleep ? display_write(screen, x, y, desc, buf) : -EACCES;
    k_mutex_unlock(&lock);
    return rc;
}

static void capabilities(const struct device *dev, struct display_capabilities *caps) {
    display_get_capabilities(screen, caps);
}

static int format(const struct device *dev, const enum display_pixel_format fmt) {
    return display_set_pixel_format(screen, fmt);
}

static int init(const struct device *dev) {
    if (!device_is_ready(screen) || !device_is_ready(DEVICE_DT_GET(DT_CHOSEN(zmk_battery)))) {
        return -ENODEV;
    }
    online = true;
    return 0;
}

/* The activity event only queues blanking. Finish the cut synchronously before System OFF. */
static int pm_action(const struct device *dev, enum pm_device_action action) {
    int rc = 0;
    k_mutex_lock(&lock, K_FOREVER);
    if (action == PM_DEVICE_ACTION_SUSPEND) {
        rc = shut_down();
        asleep = !rc;
    } else if (action == PM_DEVICE_ACTION_RESUME) {
        asleep = false;
    } else {
        rc = -ENOTSUP;
    }
    k_mutex_unlock(&lock);
    return rc;
}

static const struct display_driver_api api = {
    .blanking_on = blank, .blanking_off = unblank, .write = write_panel,
    .get_capabilities = capabilities, .set_pixel_format = format,
};
PM_DEVICE_DT_DEFINE(PANEL, pm_action);
DEVICE_DT_DEFINE(PANEL, init, PM_DEVICE_DT_GET(PANEL), NULL, NULL, POST_KERNEL,
                 PANEL_PRIORITY, &api);
