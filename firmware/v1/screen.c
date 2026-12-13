/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <zephyr/kernel.h>
#include <lvgl.h>
#include <lvgl_display.h>
#include "rows.h"
#include "tick.h"

BUILD_ASSERT(IS_ENABLED(CONFIG_ZMK_DISPLAY_WORK_QUEUE_DEDICATED));
BUILD_ASSERT(!IS_ENABLED(CONFIG_ZMK_DISPLAY_BLANK_ON_IDLE));
BUILD_ASSERT(IS_ENABLED(CONFIG_LS0XX) && CONFIG_LV_COLOR_DEPTH == 1);
BUILD_ASSERT(DT_PROP(DT_CHOSEN(zephyr_display), width) == U1_WIDTH);
BUILD_ASSERT(DT_PROP(DT_CHOSEN(zephyr_display), height) == U1_HEIGHT);
BUILD_ASSERT(DT_NODE_HAS_COMPAT(DT_CHOSEN(zephyr_display), sharp_ls0xx));

static struct u1_frame frame;

#ifdef CONFIG_NICE_VIEW_WIDGET_STATUS
#include "util.h"
#include "turn.h"
#else
/* A re-seated screen has lost its image. Preserve the periodic full frame
 * and the wake-up repaint requested by the Flan animation adapter. */
void __real_flan_view_invalidate(void);
void __wrap_flan_view_invalidate(void) {
    frame.synced = false;
    __real_flan_view_invalidate();
}

#ifdef FLAN_V1_PACKED
/* The scene stores MSB first. LS0xx needs the same bits LSB first in each byte.
 * memcpy keeps partial rows and unaligned sources valid. */
void flan_v1_copy_words(uint8_t *dst, const uint8_t *src, unsigned count) {
    for (unsigned i = 0; i < count; ++i) {
        uint32_t v;
        __builtin_memcpy(&v, src + 4 * i, sizeof v);
#if defined(__ARM_ARCH_7EM__)
        __asm__("rbit %0, %1" : "=r"(v) : "r"(v));
        v = __builtin_bswap32(v);
#else
        v = (v & 0x55555555u) << 1 | (v >> 1 & 0x55555555u);
        v = (v & 0x33333333u) << 2 | (v >> 2 & 0x33333333u);
        v = (v & 0x0f0f0f0fu) << 4 | (v >> 4 & 0x0f0f0f0fu);
#endif
        __builtin_memcpy(dst + 4 * i, &v, sizeof v);
    }
}

bool flan_v1_copy_panel(lv_disp_drv_t *driver, uint8_t *dst, const uint8_t *src,
                        const lv_area_t *clip, const lv_area_t *buffer) {
    _Static_assert(ROW_BYTES % 4 == 0, "whole 32-bit words per row");
    const struct lvgl_disp_data *data = driver->user_data;
    if (driver->set_px_cb != lvgl_set_px_cb_mono || !data ||
        data->display_dev != DEVICE_DT_GET(DT_CHOSEN(zephyr_display)) ||
        data->cap.current_pixel_format != PIXEL_FORMAT_MONO01 ||
        data->cap.screen_info != SCREEN_INFO_X_ALIGNMENT_WIDTH ||
        data->cap.x_resolution != U1_WIDTH || buffer->x1 != 0 || clip->x1 != 0 ||
        buffer->x2 != U1_WIDTH - 1 || clip->x2 != U1_WIDTH - 1 ||
        clip->y1 < 0 || clip->y1 < buffer->y1 || clip->y2 > buffer->y2 ||
        clip->y2 < clip->y1 || clip->y2 >= U1_HEIGHT) return false;
    flan_v1_copy_words(dst + (clip->y1 - buffer->y1) * ROW_BYTES, src + clip->y1 * ROW_BYTES,
                       (clip->y2 - clip->y1 + 1) * (ROW_BYTES / 4));
    return true;
}
#endif
#endif

static int send_rows(unsigned y, unsigned count, const uint8_t *data) {
    const struct display_buffer_descriptor desc = {
        .width = U1_WIDTH, .pitch = U1_WIDTH,
        .height = count, .buf_size = count * ROW_BYTES,
    };
    return display_write(DEVICE_DT_GET(DT_CHOSEN(zephyr_display)), 0, y, &desc, data);
}

void __real_lvgl_flush_cb_mono(lv_disp_drv_t *, const lv_area_t *, lv_color_t *);
void __wrap_lvgl_flush_cb_mono(lv_disp_drv_t *driver, const lv_area_t *area, lv_color_t *buf) {
    const struct lvgl_disp_data *data = driver->user_data;
    if (data->display_dev != DEVICE_DT_GET(DT_CHOSEN(zephyr_display)) ||
        data->cap.screen_info != SCREEN_INFO_X_ALIGNMENT_WIDTH ||
        area->x1 != 0 || area->x2 != U1_WIDTH - 1) {
        frame.synced = false;
        __real_lvgl_flush_cb_mono(driver, area, buf);
        return;
    }
    int rc = u1_flush(&frame, area->y1, area->y2 - area->y1 + 1, (uint8_t *)buf, send_rows);
    if (rc) frame.synced = false;
    lv_disp_flush_ready(driver);
}
