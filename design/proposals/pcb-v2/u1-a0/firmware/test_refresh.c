/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Real LVGL with a 1-bit, 160 x 68 framebuffer. Only the clock and panel
 * are simulated. Compare every output frame at the same deadline. */
#include <assert.h>
#include <stdio.h>
#include <string.h>
#include <lvgl.h>
#define CONFIG_ZMK_DISPLAY_TICK_PERIOD_MS 50
#define K_TICKS(t) (t)
#define k_ms_to_ticks_ceil32(ms) (ms)
enum { ZMK_ACTIVITY_ACTIVE, ZMK_ACTIVITY_IDLE };
static int activity;
static int zmk_activity_get_state(void) { return activity; }

struct k_timer { int due; };
struct k_timer display_timer;
static int now;
static bool adaptive, queued;
static int64_t k_uptime_ticks(void) { return now; }
static int k_timer_remaining_ticks(struct k_timer *t) { return t->due > now ? t->due - now : 0; }
static int k_timer_expires_ticks(struct k_timer *t) { return t->due; }
void display_timer_cb(void) { queued = true; }
static void k_timer_stop(struct k_timer *timer) { timer->due = 0; }
static void k_timer_start(struct k_timer *timer, int delay, int period) {
    assert(delay > 0 && delay <= 50 && period == 50);
    timer->due = now + delay;
}

#include "refresh.c"

void lv_timer_resume(lv_timer_t *t) {
    if (adaptive) __wrap_lv_timer_resume(t);
    else __real_lv_timer_resume(t);
}
uint32_t lv_timer_handler(void) {
    return adaptive ? __wrap_lv_timer_handler() : __real_lv_timer_handler();
}

#include "rows.h"
enum { W = U1_WIDTH, H = U1_HEIGHT };
static lv_color_t draw[W * H];
static uint8_t pixels[H][ROW_BYTES];
static struct u1_frame frame;
static unsigned frames, ticks, quiet, rows, octets;
static int transmit(unsigned y, unsigned h, const uint8_t *src) {
    assert(y + h <= H);
    memcpy(pixels[y], src, ROW_BYTES * h);
    rows += h;
    octets += 2 + h * (ROW_BYTES + 2);
    return 0;
}

/* Pinned Zephyr monochrome conversion, same X alignment as ls0xx.c. */
#define BIT(n) (1u << (n))
enum { SCREEN_INFO_MONO_VTILED = 1, SCREEN_INFO_MONO_MSB_FIRST = 2,
       SCREEN_INFO_X_ALIGNMENT_WIDTH = 4, PIXEL_FORMAT_MONO10 = 1 };
struct lvgl_disp_data { struct { int screen_info, x_resolution, current_pixel_format; } cap; };
static struct lvgl_disp_data mono = {{SCREEN_INFO_X_ALIGNMENT_WIDTH, W, 0}};
#include "mono.h"
static void flush(lv_disp_drv_t *driver, const lv_area_t *rect, lv_color_t *src) {
    assert(activity == ZMK_ACTIVITY_ACTIVE && rect->x1 == 0 && rect->x2 == W - 1);
    unsigned y = rect->y1, h = rect->y2 - y + 1;
    if (adaptive) assert(u1_flush(&frame, y, h, (uint8_t *)src, transmit) == 0);
    else transmit(y, h, (uint8_t *)src);
    lv_disp_flush_ready(driver);
    ++frames;
}

/* Exercise the pinned nice!view drawing functions with simulated input. */
#define IS_ENABLED(x) (x)
#define CONFIG_NICE_VIEW_WIDGET_INVERTED 0
#define CONFIG_ZMK_SPLIT 1
#define CONFIG_ZMK_SPLIT_ROLE_CENTRAL 1
enum { ZMK_TRANSPORT_USB, ZMK_TRANSPORT_BLE };
struct zmk_endpoint_instance { int transport; };
struct zmk_widget_status {
    lv_obj_t *obj;
    lv_color_t cbuf[68 * 68], cbuf2[68 * 68], cbuf3[68 * 68];
};
static int u1_last_mv(void) { return 3760; }
static bool zmk_usb_is_powered(void) { return false; }
#include "widgets.h"

/* Encode 1-based source indices in 13 bitplanes. Include the complement
 * to detect any constant border pixels, then high-frequency patterns. */
static void check_turn(void) {
    enum { COUNT = CANVAS_SIZE * CANVAS_SIZE };
    lv_color_t test[COUNT], reference[COUNT];
    lv_obj_t *canvas = lv_canvas_create(lv_scr_act());
    lv_canvas_set_buffer(canvas, reference, CANVAS_SIZE, CANVAS_SIZE, LV_IMG_CF_TRUE_COLOR);
    uint32_t seed = 40913;
    for (unsigned n = 0; n < 90; ++n) {
        for (unsigned i = 0; i < COUNT; ++i) {
            seed = seed * 1664525u + 1013904223u;
            unsigned bit = n < 26 ? (((i + 1) >> (n / 2)) ^ n) & 1 : seed >> 31;
            test[i] = reference[i] = bit ? lv_color_white() : lv_color_black();
        }
        rotate_canvas(canvas, reference);
        __wrap_rotate_canvas(canvas, test);
        assert(!memcmp(test, reference, sizeof test));
    }
    lv_obj_del(canvas);
    fprintf(stderr, "90 nice!view rotations matched across all 4624 pixels\n");
}

static struct zmk_widget_status widget;
static struct status_state status = {
    .selected_endpoint.transport = ZMK_TRANSPORT_BLE,
    .active_profile_connected = true, .active_profile_bonded = true,
    .profiles_connected = {true}, .profiles_bonded = {true},
};
static void paint(int step) {
    memmove(status.wpm, status.wpm + 1, 9);
    status.wpm[9] = step % 130;
    draw_top(widget.obj, widget.cbuf, &status);
}

int main(int argc, char **argv) {
    assert(argc == 2);
    adaptive = !strcmp(argv[1], "adaptive");
    lv_init();
    static lv_disp_draw_buf_t buffer;
    static lv_disp_drv_t driver;
    lv_disp_draw_buf_init(&buffer, draw, NULL, W * H);
    lv_disp_drv_init(&driver);
    driver.hor_res = W;
    driver.ver_res = H;
    driver.draw_buf = &buffer;
    driver.flush_cb = flush;
    driver.user_data = &mono;
    driver.set_px_cb = lvgl_set_px_cb_mono;
    driver.rounder_cb = lvgl_rounder_cb_mono;
    assert(lv_disp_drv_register(&driver));
    if (!strcmp(argv[1], "rotate")) {
        check_turn();
        return 0;
    }
    make_widget(&widget, lv_scr_act());
    paint(0);
    draw_middle(widget.obj, widget.cbuf2, &status);
    draw_bottom(widget.obj, widget.cbuf3, &status);
    k_timer_start(&display_timer, 50, 50);
    for (now = 1; now <= 30000; ++now) {
        lv_tick_inc(1);
        /* Static, then WPM changes, back-to-back changes, idle and wake. */
        if (now > 10000 && now <= 20000 && now % 1000 == 0) paint(now / 1000);
        if (now == 10427 || now == 10649 || now == 10701) paint(now / 100);
        if (now == 20200 || now == 20210 || now == 20220) {
            status.layer_index = now / 10 % 5;
            draw_bottom(widget.obj, widget.cbuf3, &status);
        }
        if (now == 21000) {
            activity = ZMK_ACTIVITY_IDLE;
            k_timer_stop(&display_timer);
            frame.synced = false;
            if (adaptive) u1_refresh_blank();
        }
        if (now == 21500) {
            paint(15);
            assert(!display_timer.due);
        }
        if (now == 25000) {
            activity = ZMK_ACTIVITY_ACTIVE;
            memset(pixels, 0, sizeof pixels);
            lv_obj_invalidate(lv_scr_act());
            k_timer_start(&display_timer, 50, 50);
        }
        if (now == display_timer.due || queued) {
            queued = false;
            ++ticks;
            if (now > 100 && now <= 10000) ++quiet;
            display_timer.due += 50;
            lv_timer_handler();
        }
        if (now % 50 == 0) {
            assert(fwrite(pixels, sizeof pixels, 1, stdout) == 1);
        }
    }
    assert(frames >= 17);
    assert(quiet == (adaptive ? 0 : 198));
    if (adaptive) assert(ticks < 26);
    assert(rows >= 2 * H && (!adaptive || rows < frames * H));
    fprintf(stderr, "%s: %u ticks, %u static ticks, %u flushes, %u rows, %u SPI bytes\n",
            argv[1], ticks, quiet, frames, rows, octets);
}
