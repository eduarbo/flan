/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <assert.h>
#include <stdio.h>
#include <lvgl.h>
#include "landscape.h"
#include "rows.h"

#define BIT(n) (1u << (n))
#define MAX(a, b) ((a) > (b) ? (a) : (b))
#define MIN(a, b) ((a) < (b) ? (a) : (b))
enum {
    SCREEN_INFO_MONO_VTILED = 1,
    SCREEN_INFO_MONO_MSB_FIRST = 2,
    SCREEN_INFO_X_ALIGNMENT_WIDTH = 4,
    PIXEL_FORMAT_MONO01 = 0,
    PIXEL_FORMAT_MONO10 = 1
};
struct lvgl_disp_data {
    struct {
        int screen_info, x_resolution, current_pixel_format;
    } cap;
};
static struct lvgl_disp_data mono = {{SCREEN_INFO_X_ALIGNMENT_WIDTH, DOCK_W, 0}};
static struct dock_view view;
static lv_obj_t *surface;
static struct u1_frame panel;
static unsigned rows, flushes;
static struct dock_state sample = {.tenths = 38,
                                   .layer = 4,
                                   .active = 2,
                                   .linked = 4,
                                   .paired = 5,
                                   .wpm = {25, 32, 26, 27, 50, 64, 55, 42, 54, 61},
                                   .connected = true,
                                   .label = "CFG"};
#include "zephyr_mono.h"
#include "draw.h"
static void dock_init(void) { dock_update(sample); }
#include "screen.h"

static int send(unsigned y, unsigned count, const uint8_t *bytes) {
    assert(count && y + count <= 68);
    rows += count;
    return 0;
}
static void flush(lv_disp_drv_t *drv, const lv_area_t *area, lv_color_t *buf) {
    assert(!area->x1 && area->x2 == 159);
    ++flushes;
    assert(!u1_flush(&panel, area->y1, area->y2 - area->y1 + 1, (uint8_t *)buf, send));
    lv_disp_flush_ready(drv);
}
static void slow(lv_disp_drv_t *drv, uint8_t *buf, lv_coord_t width, lv_coord_t x, lv_coord_t y,
                 lv_color_t color, lv_opa_t opacity) {
    lvgl_set_px_cb_mono(drv, buf, width, x, y, color, opacity);
}

static void check(lv_disp_t *disp, bool capture) {
    lv_refr_now(disp);
    assert(panel.synced && !memcmp(panel.pixels, view.data, DOCK_BYTES));
    unsigned n = flushes;
    dock_update(sample);
    lv_refr_now(disp);
    assert(n == flushes);
    if (capture)
        assert(fwrite(panel.pixels, 1, DOCK_BYTES, stdout) == DOCK_BYTES);
    disp->driver->set_px_cb = slow;
    lv_obj_invalidate(surface);
    unsigned before = rows;
    lv_refr_now(disp);
    assert(flushes > n && before == rows);
    assert(!memcmp(panel.pixels, view.data, DOCK_BYTES));
    disp->driver->set_px_cb = lvgl_set_px_cb_mono;
}
int main(void) {
    lv_init();
    static lv_color_t memory[DOCK_W * DOCK_H];
    static lv_disp_draw_buf_t draw;
    static lv_disp_drv_t driver;
    lv_disp_draw_buf_init(&draw, memory, NULL, DOCK_W * DOCK_H);
    lv_disp_drv_init(&driver);
    driver.hor_res = DOCK_W;
    driver.ver_res = DOCK_H;
    driver.draw_buf = &draw;
    driver.flush_cb = flush;
    driver.user_data = &mono;
    driver.set_px_cb = lvgl_set_px_cb_mono;
    driver.rounder_cb = lvgl_rounder_cb_mono;
    lv_disp_t *disp = lv_disp_drv_register(&driver);
    lv_scr_load(zmk_display_status_screen());
    check(disp, true);
    assert(rows == 68);
    sample.usb = true;
    dock_update(sample);
    check(disp, true);
#ifdef DOCK_PORTRAIT
    assert(rows > 68 && rows <= 68 + 23);
    memcpy(sample.label, "ABCDEFGHI", 10);
    dock_update(sample);
    check(disp, false);
    strcpy(sample.label, "CFG");
#else
    assert(rows == 75);
#endif
    sample.usb = false;
    sample.tenths = 0;
    sample.connected = false;
    sample.wired = false;
    dock_update(sample);
    check(disp, true);
    for (int i = 0; i < 256; ++i) {
        sample.label[0] = 0;
        sample.layer = i;
        sample.tenths = 20 + i % 25;
        sample.wpm[9] = i;
        sample.active = i % 5;
        sample.paired = i;
        sample.linked = i / 2;
        sample.wired = i & 1;
        sample.usb = i & 2;
        sample.connected = i & 4;
        dock_update(sample);
        check(disp, false);
    }
#ifdef DOCK_LEFT
    /* Compare each incremental update with a fresh raster and actual LVGL flush.
     * Include equal-height bars, 1/2/3 digits, clear-to-zero and layer changes. */
    unsigned skipped = 0;
    memset(sample.wpm, 1, sizeof sample.wpm);
    dock_update(sample);
    lv_refr_now(disp);
    for (unsigned i = 0; i < 520; ++i) {
        if (i < 8)
            sample.wpm[i] = 2;
        else {
            memmove(sample.wpm, sample.wpm + 1, sizeof sample.wpm - 1);
            sample.wpm[9] = (i - 8) * 113;
        }
        struct dock_view reference = {0};
        assert(dock_render(&reference, &sample));
        bool change = memcmp(reference.data, view.data, DOCK_BYTES);
        unsigned before = flushes;
        dock_update(sample);
        lv_refr_now(disp);
        assert(change == (flushes != before));
        skipped += !change;
        assert(!memcmp(&view.last, &sample, sizeof sample));
        assert(!memcmp(view.data, reference.data, DOCK_BYTES));
        assert(panel.synced && !memcmp(panel.pixels, reference.data, DOCK_BYTES));
    }
    assert(skipped == 8);
#endif
    panel.synced = false;
    lv_obj_invalidate(lv_scr_act());
    check(disp, false);
    return 0;
}
