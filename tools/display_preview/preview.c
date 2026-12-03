/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <assert.h>
#include <stdlib.h>
#include <stdio.h>
#include <string.h>
#include <lvgl.h>
#include <lvgl_display.h>
#include <zephyr/kernel.h>
#include <zmk/endpoints.h>
#include "preview.h"

static size_t heap_current, heap_peak;
typedef union { size_t size; max_align_t align; } allocation;
void *lvgl_malloc(size_t n) {
    allocation *p = malloc(sizeof(*p) + n);
    if (!p) { fprintf(stderr, "Host allocation failed\n"); abort(); }
    p->size = n;
    heap_current += n;
    if (heap_current > heap_peak) heap_peak = heap_current;
    return p + 1;
}
void lvgl_free(void *ptr) {
    if (!ptr) return;
    allocation *p = (allocation *)ptr - 1;
    heap_current -= p->size;
    free(p);
}
void *lvgl_realloc(void *ptr, size_t n) {
    if (!ptr) return lvgl_malloc(n);
    if (!n) { lvgl_free(ptr); return NULL; }
    allocation *old = (allocation *)ptr - 1;
    size_t old_size = old->size;
    void *out = lvgl_malloc(n);
    memcpy(out, ptr, n < old_size ? n : old_size);
    lvgl_free(ptr);
    return out;
}

static uint32_t ticks;
uint32_t k_uptime_get_32(void) { return ticks; }
static struct {
    int battery, usb, ble, profile, bonded, connected, layer, peripheral, wpm, art;
} state;
uint8_t zmk_battery_state_of_charge(void) { return state.battery; }
bool zmk_usb_is_powered(void) { return state.usb; }
int zmk_ble_active_profile_index(void) { return state.profile; }
bool zmk_ble_profile_is_connected(uint8_t i) { return !!(state.connected & (1 << i)); }
bool zmk_ble_profile_is_open(uint8_t i) { return !(state.bonded & (1 << i)); }
bool zmk_ble_active_profile_is_connected(void) { return zmk_ble_profile_is_connected(state.profile); }
bool zmk_ble_active_profile_is_open(void) { return zmk_ble_profile_is_open(state.profile); }
struct zmk_endpoint_instance zmk_endpoints_selected(void) {
    return (struct zmk_endpoint_instance){
        .transport = state.ble ? ZMK_TRANSPORT_BLE : ZMK_TRANSPORT_USB,
        .ble.profile_index = state.profile};
}
uint8_t zmk_keymap_highest_layer_active(void) { return state.layer; }
uint8_t zmk_keymap_layer_index_to_id(uint8_t i) { return i; }
#include "layer_names.h"
const char *zmk_keymap_layer_name(uint8_t i) {
    return i < sizeof(layer_names) / sizeof(layer_names[0]) ? layer_names[i] : NULL;
}
int zmk_wpm_get_state(void) { return state.wpm; }
bool zmk_split_bt_peripheral_is_connected(void) { return state.peripheral; }
uint32_t sys_rand32_get(void) { return state.art; }

static uint8_t panel[160 * 68 / 8];
static uint8_t draw_buffer[160 * 68 / 8] __attribute__((aligned(4)));
static lv_disp_draw_buf_t draw;
static lv_disp_drv_t driver;
static struct lvgl_disp_data display;
static unsigned flushes;
int display_write(const struct device *dev, uint16_t x, uint16_t y,
                  const struct display_buffer_descriptor *desc, const void *buf) {
    (void)dev;
    assert(x == 0 && desc->width == 160 && desc->pitch == 160);
    assert(y + desc->height <= 68 && desc->buf_size == desc->height * 20);
    memcpy(panel + y * 20, buf, desc->buf_size);
    ++flushes;
    return 0;
}
int display_blanking_on(const struct device *dev) { (void)dev; return 0; }
int display_blanking_off(const struct device *dev) { (void)dev; return 0; }
extern lv_obj_t *zmk_display_status_screen(void);
extern void sim_refresh_widget_battery_status(void);
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
extern void sim_refresh_widget_output_status(void);
extern void sim_refresh_widget_layer_status(void);
extern void sim_refresh_widget_wpm_status(void);
#else
extern void sim_refresh_widget_peripheral_status(void);
#endif

void flan_preview_init(int art) {
    state.art = art;
    lv_init();
    display.cap.x_resolution = 160;
    display.cap.y_resolution = 68;
    display.cap.current_pixel_format = PIXEL_FORMAT_MONO01;
    display.cap.screen_info = SCREEN_INFO_X_ALIGNMENT_WIDTH;
    lv_disp_draw_buf_init(&draw, draw_buffer, NULL, 160 * 68);
    lv_disp_drv_init(&driver);
    driver.hor_res = 160;
    driver.ver_res = 68;
    driver.draw_buf = &draw;
    driver.user_data = &display;
    driver.full_refresh = IS_ENABLED(CONFIG_LV_Z_FULL_REFRESH);
    driver.flush_cb = lvgl_flush_cb_mono;
    driver.set_px_cb = lvgl_set_px_cb_mono;
    driver.rounder_cb = lvgl_rounder_cb_mono;
    assert(lv_disp_drv_register(&driver));
    lv_scr_load(zmk_display_status_screen());
}

void flan_preview_state(int battery, int usb, int ble, int profile,
                        int bonded, int connected, int layer, int peripheral) {
    assert(battery >= 0 && battery <= 100 && profile >= 0 && profile < 5);
    assert(layer >= 0 && layer < (int)(sizeof(layer_names) / sizeof(layer_names[0])));
    state.battery = battery; state.usb = usb; state.ble = ble;
    state.profile = profile; state.bonded = bonded; state.connected = connected;
    state.layer = layer; state.peripheral = peripheral;
    sim_refresh_widget_battery_status();
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
    sim_refresh_widget_output_status();
    sim_refresh_widget_layer_status();
#else
    sim_refresh_widget_peripheral_status();
#endif
}
void flan_preview_wpm(int wpm) {
    assert(wpm >= 0 && wpm <= 255);
    state.wpm = wpm;
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
    sim_refresh_widget_wpm_status();
#endif
}
const uint8_t *flan_preview_render(void) {
    ticks += CONFIG_LV_DISP_DEF_REFR_PERIOD;
    lv_refr_now(NULL);
    assert(flushes);
    return panel;
}

#ifndef __EMSCRIPTEN__
int main(int argc, char **argv) {
    if (argc != 11) {
        fprintf(stderr, "Usage: preview battery usb ble profile bonded connected layer link art wpm_csv\n");
        return 2;
    }
    flan_preview_init(atoi(argv[9]));
    flan_preview_state(atoi(argv[1]), atoi(argv[2]), atoi(argv[3]), atoi(argv[4]),
                       atoi(argv[5]), atoi(argv[6]), atoi(argv[7]), atoi(argv[8]));
    for (char *s = strtok(argv[10], ","); s; s = strtok(NULL, ",")) flan_preview_wpm(atoi(s));
    const uint8_t *frame = flan_preview_render();
    if (fwrite(frame, 1, sizeof(panel), stdout) != sizeof(panel)) return 1;
    fprintf(stderr, "{\"heap_peak_host_bytes\":%zu,\"heap_live_host_bytes\":%zu,"
            "\"device_pool_bytes\":%d,\"full_refresh\":%d,\"flushes\":%u}\n",
            heap_peak, heap_current, CONFIG_LV_Z_MEM_POOL_SIZE, driver.full_refresh, flushes);
    return 0;
}
#endif
