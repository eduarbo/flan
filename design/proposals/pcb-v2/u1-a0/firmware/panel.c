/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <zephyr/drivers/display.h>
#include <zephyr/kernel.h>
#include <zephyr/pm/device.h>
#include <lvgl.h>
#include <zmk/usb.h>
#include "util.h"
#include "power.h"
#include "panel_state.h"
#include "refresh.h"
#include "rows.h"
#ifdef CONFIG_NICE_VIEW_WIDGET_STATUS
#ifdef CONFIG_ZMK_SPLIT_ROLE_CENTRAL
#include "turn.h"
#endif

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

#endif

#define PANEL DT_CHOSEN(zephyr_display)
#define LCD DT_PHANDLE(PANEL, panel)
#define PANEL_PRIORITY 87
BUILD_ASSERT(CONFIG_DISPLAY_INIT_PRIORITY < PANEL_PRIORITY);
BUILD_ASSERT(DT_PROP(PANEL, width) == DT_PROP(LCD, width));
BUILD_ASSERT(DT_PROP(PANEL, height) == DT_PROP(LCD, height));

static const struct device *const screen = DEVICE_DT_GET(LCD);
static const struct device *const spi = DEVICE_DT_GET(DT_BUS(LCD));
static K_MUTEX_DEFINE(lock);
static enum panel_state state;
static bool asleep;
static struct u1_frame frame;
BUILD_ASSERT(DT_PROP(PANEL, width) == U1_WIDTH && DT_PROP(PANEL, height) == U1_HEIGHT);

static int panel_spi(bool on) {
    int rc = pm_device_action_run(spi, on ? PM_DEVICE_ACTION_RESUME : PM_DEVICE_ACTION_SUSPEND);
    return rc == -EALREADY ? 0 : rc;
}

static int blank(const struct device *dev) {
    u1_refresh_blank();
    k_mutex_lock(&lock, K_FOREVER);
    frame.synced = false;
    int rc = u1_stop_panel(&state);
    k_mutex_unlock(&lock);
    return rc;
}

static int unblank(const struct device *dev) {
    k_mutex_lock(&lock, K_FOREVER);
    int rc = asleep ? -EBUSY : u1_start_panel(&state);
    k_mutex_unlock(&lock);
    /* The panel loses its image when LSOUT1 is off. ZMK calls this on the LVGL queue. */
    if (!rc && lv_scr_act()) lv_obj_invalidate(lv_scr_act());
    return rc;
}

static int write_lines(unsigned y, unsigned height, const uint8_t *lines) {
    const struct display_buffer_descriptor desc = {
        .width = U1_WIDTH, .pitch = U1_WIDTH, .height = height, .buf_size = height * ROW_BYTES,
    };
    return display_write(screen, 0, y, &desc, lines);
}

static int write_panel(const struct device *dev, uint16_t x, uint16_t y,
                       const struct display_buffer_descriptor *desc, const void *buf) {
    if (x || !desc || desc->width != U1_WIDTH || desc->pitch != U1_WIDTH ||
        desc->buf_size < desc->height * ROW_BYTES) return -EINVAL;
    k_mutex_lock(&lock, K_FOREVER);
    int rc = state == ONLINE && !asleep
        ? u1_flush(&frame, y, desc->height, buf, write_lines) : -EACCES;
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
    if (!device_is_ready(DEVICE_DT_GET(DT_CHOSEN(zmk_battery)))) return -ENODEV;
    state = ONLINE;
    if (!device_is_ready(screen)) {
        (void)u1_stop_panel(&state);
        return -ENODEV;
    }
    return 0;
}

/* The activity event only queues blanking. Finish the cut synchronously before System OFF. */
static int pm_action(const struct device *dev, enum pm_device_action action) {
    int rc = 0;
    k_mutex_lock(&lock, K_FOREVER);
    if (action == PM_DEVICE_ACTION_SUSPEND) {
        frame.synced = false;
        rc = u1_stop_panel(&state);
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
