/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Pinned ZMK widget and Flan scenes under real LVGL. Simulate the clock
 * and LS0xx, comparing the panel at every 10 ms deadline. */
#include <assert.h>
#include <stdio.h>
#include <string.h>
#include <lvgl.h>
#include "view.h"
#define FLAN_V1_RUNTIME 1
#include "power.h"
#include "theme.h"
static bool selected_eco = true, showing;
static enum flan_supply peer_supply = SUPPLY_CELL;
bool flan_supply_connected(void) { return true; }
enum flan_supply flan_peer_supply(void) { return peer_supply; }
void flan_supply_changed(enum flan_supply supply) { (void)supply; }
bool flan_mode_eco(void) { return selected_eco; }
bool flan_mode_notice(void) { return showing; }
#define __real_flan_view_update flan_view_update
#include "still.c"
#undef __real_flan_view_update

#define CONFIG_ZMK_DISPLAY_TICK_PERIOD_MS 10
static unsigned rate = 1000;
static int64_t clock_tick;
#define K_TICKS(t) (t)
#define K_TIMEOUT_ABS_TICKS(t) ((t) - clock_tick)
#define k_ms_to_ticks_floor64(ms) ((int64_t)(ms) * rate / 1000)
#define k_ms_to_ticks_ceil32(ms) (((ms) * rate + 999) / 1000)
struct k_timer { int64_t due; };
struct k_timer display_timer;
static int now;
static bool eco, queued;
static int64_t k_uptime_ticks(void) { return clock_tick; }
static int64_t k_timer_remaining_ticks(struct k_timer *t) { return t->due > clock_tick ? t->due - clock_tick : 0; }
static int64_t k_timer_expires_ticks(struct k_timer *t) { return t->due; }
void display_timer_cb(void) { queued = true; }
static void k_timer_stop(struct k_timer *t) { t->due = 0; }
static void k_timer_start(struct k_timer *t, int64_t delay, int period) {
    assert(delay > 0 && period == k_ms_to_ticks_ceil32(10));
    t->due = clock_tick + delay;
    assert(t->due % period == 0);
}

#define DEVICE_DT_GET(node) (&panel)
#define BUILD_ASSERT(...)
#define BIT(n) (1u << (n))
enum { SCREEN_INFO_MONO_VTILED = 1, SCREEN_INFO_MONO_MSB_FIRST = 2,
       SCREEN_INFO_X_ALIGNMENT_WIDTH = 4, SCREEN_INFO_EPD = 8, SCREEN_INFO_DOUBLE_BUFFER = 16,
       PIXEL_FORMAT_MONO01 = 0, PIXEL_FORMAT_MONO10 = 1, W = 160, H = 68 };
struct device { int unused; };
static const struct device panel;
struct lvgl_disp_data {
    const struct device *display_dev;
    struct { int screen_info, x_resolution, current_pixel_format; } cap;
    bool blanking_on;
};
static struct lvgl_disp_data mono = {&panel, {SCREEN_INFO_X_ALIGNMENT_WIDTH, W, 0}, false};
struct display_buffer_descriptor { unsigned buf_size, width, height, pitch; };
static uint8_t pixels[H][W / 8];
static unsigned frames, ticks, quiet, rows, octets, restored;
static int display_write(const struct device *dev, int x, int y,
                         const struct display_buffer_descriptor *d, const void *src) {
    assert(dev == &panel && !x && y >= 0 && y + d->height <= H);
    assert(d->width == W && d->pitch == W && d->buf_size == d->height * W / 8);
    memcpy(pixels[y], src, d->buf_size);
    rows += d->height;
    octets += 2 + d->height * (W / 8 + 2);
    if (d->height == H && now >= 5000 && now <= 5100) restored++;
    return 0;
}
#define display_blanking_on(x) assert(0)
#define display_blanking_off(x) assert(0)
#define lvgl_flush_cb_mono __real_lvgl_flush_cb_mono
#include "mono.h"
#undef lvgl_flush_cb_mono
void __real_flan_view_invalidate(void) { flan_view_invalidate(); }
#include "screen.c"

/* Exercise the baseline through the actual Zephyr pixel callback. */
static void reference_pixel(lv_disp_drv_t *d, uint8_t *p, lv_coord_t width, lv_coord_t x,
                            lv_coord_t y, lv_color_t color, lv_opa_t alpha) {
    lvgl_set_px_cb_mono(d, p, width, x, y, color, alpha);
}

static void packed_rows(lv_disp_drv_t *drv) {
    uint8_t src[H * ROW_BYTES + 1], dest[sizeof src], ref[sizeof src];
    for (unsigned i = 0; i < sizeof src; i++) src[i] = i * 31u;
    for (int top = 0; top < H; top++) {
        for (int last = top; last < H; last++) {
            lv_area_t clip = {0, top, W - 1, last}, buf = {0, top / 2, W - 1, H - 1};
            memset(ref, 0xa5, sizeof ref);
            memset(dest, 0xa5, sizeof dest);
            for (int y = top; y <= last; ++y) for (int x = 0; x < W; ++x) {
                bool white = src[1 + y * ROW_BYTES + x / 8] & (128 >> (x % 8));
                reference_pixel(drv, ref + 1, W, x, y - buf.y1,
                                white ? lv_color_black() : lv_color_white(), LV_OPA_COVER);
            }
            assert(flan_v1_copy_panel(drv, dest + 1, src + 1, &clip, &buf));
            assert(!memcmp(ref, dest, sizeof ref));
            clip.x2--;
            assert(!flan_v1_copy_panel(drv, dest + 1, src + 1, &clip, &buf));
        }
    }
    lv_area_t all = {0, 0, W - 1, H - 1};
    mono.cap.current_pixel_format = PIXEL_FORMAT_MONO10;
    assert(!flan_v1_copy_panel(drv, dest, src, &all, &all));
    mono.cap.current_pixel_format = PIXEL_FORMAT_MONO01;
    mono.cap.screen_info |= SCREEN_INFO_MONO_VTILED;
    assert(!flan_v1_copy_panel(drv, dest, src, &all, &all));
    mono.cap.screen_info = SCREEN_INFO_X_ALIGNMENT_WIDTH;
    fprintf(stderr, "Packed rows: all 2346 intervals, partial buffers and fallback OK\n");
}

void lv_timer_resume(lv_timer_t *t) {
    if (eco) __wrap_lv_timer_resume(t);
    else __real_lv_timer_resume(t);
}
uint32_t lv_timer_handler(void) {
    return eco ? __wrap_lv_timer_handler() : __real_lv_timer_handler();
}
static void flush(lv_disp_drv_t *driver, const lv_area_t *rect, lv_color_t *src) {
    if (eco) __wrap_lvgl_flush_cb_mono(driver, rect, src);
    else __real_lvgl_flush_cb_mono(driver, rect, src);
    ++frames;
}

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
#include "widgets.h"

static struct zmk_widget_status widget;
static struct status_state status = {
    .battery = 76, .selected_endpoint.transport = ZMK_TRANSPORT_BLE,
    .active_profile_connected = true, .active_profile_bonded = true,
    .profiles_connected = {true}, .profiles_bonded = {true},
};
static void paint(int step) {
    memmove(status.wpm, status.wpm + 1, 9);
    status.wpm[9] = step % 130;
    draw_top(widget.obj, widget.cbuf, &status);
}
static void status_event(void) {
    if (now > 10000 && now <= 20000 && now % 1000 == 0) paint(now / 1000);
    if (now == 10427 || now == 10649 || now == 10701) paint(now / 100);
    if (now == 20200 || now == 20210 || now == 20220) {
        status.layer_index = now / 10 % 5;
        draw_bottom(widget.obj, widget.cbuf3, &status);
    }
    /* USB inserted and removed while no key has been pressed for >30 s. */
    if (now == 55003 || now == 63001) {
        status.charging = !status.charging;
        draw_top(widget.obj, widget.cbuf, &status);
    }
    if (now == 74002) {
        status.layer_index = 3;
        draw_bottom(widget.obj, widget.cbuf3, &status);
    }
    if (now == 75203) { status.battery = 68; paint(61); }
}

static struct flan_input input = {
    .active = 1, .dark = 1, .battery = 76, .battery_known = 1, .link = 1, .connected = 1,
};
static lv_timer_t *animation;
static bool paired, rest_test, still, runtime;
static unsigned rest_ticks, rest_bytes, rest_frames, usb_frames, battery_frames, resume_frames;
static int full_ms;
static bool awake;
static void animate(lv_timer_t *timer) {
    uint16_t next = (still || runtime) ? __wrap_flan_view_update(&input, now) : flan_view_update(&input, now);
    if (paired) {
        if (input.active && (!awake || now - full_ms >= 5000)) {
            full_ms = now;
            if (eco) __wrap_flan_view_invalidate();
            else flan_view_invalidate();
        }
        awake = input.active;
        if (!next && awake) next = 5000;
    }
    if (next) {
        lv_timer_set_period(timer, next);
        lv_timer_reset(timer);
        lv_timer_resume(timer);
    } else lv_timer_pause(timer);
}
/* Synchronized light scene, 5 min idle preference, then a right-hand key.
 * The two renders receive identical synthetic BLE timestamps. */
static void pair_event(void) {
    if (now == 1) {
        input.design = FLAN_FIELD;
        if (rest_test) {
            struct flan_input s = {.battery_known = true, .battery = 15};
            assert(flan_supply_of(&s, SUPPLY_CELL) == SUPPLY_RESERVE);
            s.battery = 19;
            assert(flan_supply_of(&s, SUPPLY_RESERVE) == SUPPLY_RESERVE);
            s.battery = 20;
            assert(flan_supply_of(&s, SUPPLY_RESERVE) == SUPPLY_CELL);
            assert(flan_park(false, true, SUPPLY_RESERVE, SUPPLY_USB));
            assert(!flan_park(true, false, SUPPLY_CELL, SUPPLY_USB));
            assert(flan_park(false, false, SUPPLY_LOW, SUPPLY_USB));
            assert(flan_park(true, true, SUPPLY_USB, SUPPLY_UNKNOWN));
        }
        input.dark = 0;
        input.shared = 2;
        input.show_percent = 1;
    } else if (runtime && (now == 6000 || now == 7500 || now == 8000 || now == 9500)) {
        showing = now == 6000 || now == 8000;
        if (showing) selected_eco = !selected_eco;
    } else if (runtime && (now == 307000 || now == 337000 || now == 367000)) {
        input.usb = now != 367000 && (now == 307000 ? !input.side : input.side);
        input.battery_known = !input.usb;
        peer_supply = (now == 367000 || input.usb) ? SUPPLY_CELL : SUPPLY_USB;
    } else if (runtime && (now == 400000 || now == 500000)) {
        /* Adopt a new status snapshot while already parked. */
        selected_eco = !selected_eco;
    } else if (now == 305001) {
        input.active = 0;
        if (rest_test) input.sync.life |= FLAN_LIFE_REST;
    } else if (rest_test && (now == 895000 || now == 897101 || now == 898000)) {
        input.usb = now == 895000;
        peer_supply = input.usb ? SUPPLY_USB : SUPPLY_CELL;
        input.battery_known = !input.usb;
        if (now == 898000) input.battery = 61;
    } else if (now == (rest_test ? 899013 : 315013) || (now <= 5000 && now % 125 == 0)) {
        if (rest_test) input.sync.life &= ~FLAN_LIFE_REST;
        input.active = 1;
        ++input.sync.hand[now > 5000 || (now / 125) % 2];
        ++input.keys;
    } else if (rest_test ? (!input.active || now % 4000) : now % 1000) return;
    input.sync.ms = now;
    animate(animation);
}

static void scene_event(void) {
    if (now % 3000 == 1) {
        input.design = flan_design_exists(now / 3000) ? now / 3000 : FLAN_ORBIT;
        input.dark = !input.dark;
        input.active = 1;
        animate(animation);
    }
    if (now % 3000 == 303 || now % 3000 == 1050) {
        ++input.keys;
        input.wpm = now / 91 % 130;
        animate(animation);
    }
    if (now % 3000 == 1800 || now % 3000 == 2607) {
        input.active = !input.active;
        animate(animation);
    }
    if (now % 5000 == 0) {
        if (now == 5000) memset(pixels, 0x5a, sizeof pixels);
        if (eco) __wrap_flan_view_invalidate();
        else flan_view_invalidate();
    }
}

/* Compare the 68 by 15 layer strip, after actual LVGL and display flush. */
static void check_label(const char *label) {
    uint8_t band[H][W / 8];
    /* Only the label is opaque. Uncovered pixels must match the live scene. */
    memcpy(band, flan_view_metrics()->image + 8, sizeof band);
    struct flan_layer layer = flan_layer_of(&input);
    if (label) layer.name = label;
    flan_layer_draw(&band[0][0], &layer, input.dark);
    /* The scene is MSB-first. The LS0xx driver takes each byte LSB-first. */
    for (int x = 0; x < H; x++) {
        for (int y = 0; y < FLAN_BAND_ROWS; y++) {
            int panel_bit = (pixels[x][y / 8] >> (y % 8)) & 1;
            int scene_bit = (band[x][y / 8] >> (7 - y % 8)) & 1;
            assert(panel_bit == scene_bit);
        }
    }
}

/* Run the real renderer on each panel, alongside a different design.
 * Demand a stopped deadline and frozen time, not a particular animation rate. */
static void catalog(void) {
    const struct flan_display *d = flan_view_metrics();
    uint32_t wall = 2000;
    input.shared = 1;
    input.game_pair = 1;
    input.show_percent = 1;
    unsigned count = 0;
    for (unsigned id = 0; id < FLAN_DESIGN_COUNT; ++id) {
        if (!flan_design_exists(id)) continue;
        ++count;
        input.design = id;
        input.active = true;
        input.usb = input.side;
        input.battery_known = !input.usb;
        peer_supply = input.usb ? SUPPLY_CELL : SUPPLY_USB;
        selected_eco = true;
        input.sync.life = id == FLAN_LIFE ? (input.side ? FLAN_LIFE_RIGHT : FLAN_LIFE_LEFT) : 0;
        input.sync.ms = wall;
        __wrap_flan_view_update(&input, wall);
        assert(d->previous.design == id && d->last_ms == wall);
        if (flan_design_is_game(id)) {
            assert(flan_view_game_pulse(wall + 8, FG_ENTER));
            assert(flan_view_game_pulse(wall + 24, 0));
        }
        wall += 64;
        __wrap_flan_view_update(&input, wall);
        input.active = false;
        input.sync.life |= FLAN_LIFE_REST;
        input.sync.ms = wall += 128;
        assert(!__wrap_flan_view_update(&input, wall));
        uint32_t sim = 0;
        if (flan_design_is_game(id)) {
            assert(d->scene.art.game.context.game.running);
            sim = d->scene.art.game.context.now;
        }
        uint8_t paused[sizeof d->image];
        memcpy(paused, d->image, sizeof paused);
        assert(!__wrap_flan_view_update(&input, wall + 30000));
        assert(d->last_ms == wall && !memcmp(paused, d->image, sizeof paused));
        input.battery = 63;
        assert(!__wrap_flan_view_update(&input, wall + 31000));
        assert(d->previous.battery == 63 && d->last_ms == wall);
        wall += 60000;
        selected_eco = false;
        uint16_t normal = __wrap_flan_view_update(&input, wall);
        assert(d->last_ms == wall && normal == d->next_ms);
        if (flan_design_is_game(id)) {
            assert(d->scene.art.game.context.game.running);
            assert(d->scene.art.game.context.now == sim && !d->scene.art.game.faults);
        }
        selected_eco = true;
        input.usb = 1;
        input.battery_known = 0;
        peer_supply = SUPPLY_USB;
        wall += 1000;
        uint16_t plugged = __wrap_flan_view_update(&input, wall);
        assert(d->last_ms == wall && plugged == d->next_ms);
        input.usb = 0;
        input.battery_known = 1;
        input.battery = 76;
        assert(!__wrap_flan_view_update(&input, wall += 100));
        input.active = true;
        input.sync.life &= ~FLAN_LIFE_REST;
        input.sync.ms = wall += 500;
        ++input.sync.hand[1];
        ++input.keys;
        __wrap_flan_view_update(&input, wall);
        assert(d->last_ms == wall && d->previous.keys == input.keys);
        wall += 500;
    }
    fprintf(stderr, "Panel %d: %u designs, 60 s pause, games, status and first key OK\n",
            input.side, count);
}

int main(int argc, char **argv) {
    assert(argc == 4);
    if (!strcmp(argv[3], "32768")) rate = 32768;
    still = !strcmp(argv[1], "still");
    runtime = !strcmp(argv[1], "runtime");
    eco = runtime || still || !strcmp(argv[1], "eco");
    bool scenes = strcmp(argv[2], "status");
    rest_test = !strncmp(argv[2], "rest-", 5);
    paired = rest_test || !strncmp(argv[2], "pair-", 5);
    input.side = !strcmp(argv[2] + (paired ? 5 : 0), "right");
    lv_init();
    static lv_color_t draw[W * H];
    static lv_disp_draw_buf_t buffer;
    static lv_disp_drv_t driver;
    lv_disp_draw_buf_init(&buffer, draw, NULL, W * H);
    lv_disp_drv_init(&driver);
    driver.hor_res = W;
    driver.ver_res = H;
    driver.draw_buf = &buffer;
    driver.flush_cb = flush;
    driver.user_data = &mono;
    driver.set_px_cb = (eco || !strcmp(argv[1], "catalog")) ? lvgl_set_px_cb_mono : reference_pixel;
    if (!strcmp(argv[1], "catalog")) packed_rows(&driver);
    driver.rounder_cb = lvgl_rounder_cb_mono;
    assert(lv_disp_drv_register(&driver));
    if (scenes) {
        lv_scr_load(flan_view_create());
        animation = lv_timer_create(animate, 50, NULL);
    } else {
        make_widget(&widget, lv_scr_act());
        paint(0);
        draw_middle(widget.obj, widget.cbuf2, &status);
        draw_bottom(widget.obj, widget.cbuf3, &status);
    }
    if (!strcmp(argv[1], "catalog")) { catalog(); return 0; }
    k_timer_start(&display_timer, FRAME_TICKS, FRAME_TICKS);
    int duration = rest_test ? 905000 : paired ? 320000 : scenes ? FLAN_DESIGN_COUNT * 3000 : 90000;
    unsigned snapshots = 0;
    for (clock_tick = 1; clock_tick <= k_ms_to_ticks_floor64(duration); ++clock_tick) {
        int ms = clock_tick * 1000 / rate;
        unsigned last_frames = frames, last_bytes = octets;
        if (ms != now) {
            now = ms;
            lv_tick_inc(1);
            if (paired) pair_event();
            else if (scenes) scene_event();
            else status_event();
        }
        if (clock_tick == display_timer.due || queued) {
            queued = false;
            ++ticks;
            if (now >= 306000 && now < 895000) ++rest_ticks;
            if (now > 100 && now <= 10000) ++quiet;
            if (display_timer.due == clock_tick) display_timer.due += FRAME_TICKS;
            lv_timer_handler();
        }
        if (runtime && !input.side) {
            if (now == 6100) check_label("NORM");
            if (now == 8100) check_label("ECO");
            if (now == 7600 || now == 9600) check_label(NULL);
        }
        if (clock_tick % FRAME_TICKS == 0) {
            // The idle frames deliberately differ. Compare the full active
            // session, and again after the first wake refresh has had 100 ms.
            if (!rest_test || now < 305001 || now >= 899113)
                assert(fwrite(pixels, sizeof pixels, 1, stdout) == 1);
            ++snapshots;
        }
        if (now >= 306000 && now < 895000) {
            // Only the status change itself can draw when either side is on battery.
            if (runtime && (now < 400000 || now > 500200) &&
                !(now >= 307000 && now < 367200 && (now - 307000) % 30000 < 200)) {
                assert(frames == last_frames && octets == last_bytes);
            }
            rest_frames += frames - last_frames;
            rest_bytes += octets - last_bytes;
        }
        if (now >= 895100 && now < 897000) usb_frames += frames - last_frames;
        if (now >= 898000 && now < 898100) battery_frames += frames - last_frames;
        if (now >= 899013 && now < 899113) resume_frames += frames - last_frames;
    }
    if (rest_test) {
        fprintf(stderr, "idle %s %s: %u ticks, %u frames, %u bytes, usb %u, battery %u, wake %u\n",
                argv[1], argv[2], rest_ticks, rest_frames, rest_bytes, usb_frames, battery_frames, resume_frames);
        if (runtime) assert(selected_eco && rest_frames > 300 && rest_frames < 1000);
        else if (still) assert(!rest_ticks && !rest_frames && !rest_bytes);
        else assert(rest_ticks > 1000 && rest_frames > 1000 && rest_bytes > 0);
        assert(usb_frames > 5 && battery_frames && resume_frames);
    }
    assert(snapshots == k_ms_to_ticks_floor64(duration) / FRAME_TICKS);
    assert(frames >= 17 && rows >= 2 * H);
    if (paired) assert(awake && input.keys == 41 && frames > 100 && (!eco || ticks < snapshots));
    else if (scenes) assert(restored && input.design == FLAN_DESIGN_COUNT - 1);
    else assert(eco ? (quiet == 0 && ticks < 300) : (quiet >= 989 && ticks == snapshots));
    fprintf(stderr, "%s %s: %u ticks, %u frames, %u rows, %u SPI bytes, %d snapshots\n",
            argv[1], argv[2], ticks, frames, rows, octets, snapshots);
}
