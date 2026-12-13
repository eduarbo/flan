/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <zephyr/kernel.h>
#include <lvgl.h>
#include <lvgl_display.h>
#include <zmk/display.h>
#include <zmk/event_manager.h>
#include <zmk/usb.h>
#include <zmk/events/battery_state_changed.h>
#include <zmk/events/usb_conn_state_changed.h>
#include "power.h"
#ifdef CONFIG_ZMK_SPLIT_ROLE_CENTRAL
#define DOCK_LEFT
#include <zmk/endpoints.h>
#include <zmk/keymap.h>
#include <zmk/wpm.h>
#include <zmk/events/ble_active_profile_changed.h>
#include <zmk/events/endpoint_changed.h>
#include <zmk/events/layer_state_changed.h>
#include <zmk/events/wpm_state_changed.h>
#else
#include <zmk/split/bluetooth/peripheral.h>
#include <zmk/events/split_peripheral_status_changed.h>
#endif
#include "landscape.h"

BUILD_ASSERT(IS_ENABLED(CONFIG_USB_DEVICE_STACK));
BUILD_ASSERT(IS_ENABLED(CONFIG_LS0XX) && CONFIG_LV_COLOR_DEPTH == 1);
BUILD_ASSERT(DT_PROP(DT_CHOSEN(zephyr_display), width) == DOCK_W);
BUILD_ASSERT(DT_PROP(DT_CHOSEN(zephyr_display), height) == DOCK_H);
static struct dock_view view;
static lv_obj_t *surface;

static struct dock_state dock_get(const zmk_event_t *event) {
    struct dock_state s = {0};
    s.usb = zmk_usb_is_powered();
    int mv = u1_last_mv();
    if (!s.usb && mv >= 2000 && mv <= 4400)
        s.tenths = (mv + 50) / 100;
#ifdef DOCK_LEFT
    s.wired = zmk_endpoints_selected().transport == ZMK_TRANSPORT_USB;
    s.connected = s.wired ? zmk_usb_is_hid_ready() : zmk_ble_active_profile_is_connected();
    s.active = zmk_ble_active_profile_index();
    for (int i = 0; i < MIN(5, ZMK_BLE_PROFILE_COUNT); ++i) {
        if (zmk_ble_profile_is_connected(i))
            s.linked |= 1 << i;
        if (!zmk_ble_profile_is_open(i))
            s.paired |= 1 << i;
    }
    s.layer = zmk_keymap_highest_layer_active();
    const char *label = zmk_keymap_layer_name(zmk_keymap_layer_index_to_id(s.layer));
    if (label) {
        for (unsigned i = 0; i < sizeof s.label - 1 && label[i]; ++i) {
            char c = label[i];
            if (c >= 'a' && c <= 'z')
                c -= 'a' - 'A';
            if (!strchr(flan_font_chars, c)) {
                memset(s.label, 0, sizeof s.label);
                break;
            }
            s.label[i] = c;
        }
    }
    /* The ZMK widget listener serializes state capture under its mutex. */
    static uint8_t history[10];
    if (!event || as_zmk_wpm_state_changed(event)) {
        memmove(history, history + 1, sizeof history - 1);
        history[9] = zmk_wpm_get_state();
    }
    memcpy(s.wpm, history, sizeof history);
#else
    s.connected = zmk_split_bt_peripheral_is_connected();
#endif
    return s;
}

static void dock_update(struct dock_state s) {
    if (dock_render(&view, &s))
        lv_obj_invalidate(surface);
}

ZMK_DISPLAY_WIDGET_LISTENER(dock, struct dock_state, dock_update, dock_get)
ZMK_SUBSCRIPTION(dock, zmk_battery_state_changed);
ZMK_SUBSCRIPTION(dock, zmk_usb_conn_state_changed);
#ifdef DOCK_LEFT
ZMK_SUBSCRIPTION(dock, zmk_ble_active_profile_changed);
ZMK_SUBSCRIPTION(dock, zmk_endpoint_changed);
ZMK_SUBSCRIPTION(dock, zmk_layer_state_changed);
ZMK_SUBSCRIPTION(dock, zmk_wpm_state_changed);
#else
ZMK_SUBSCRIPTION(dock, zmk_split_peripheral_status_changed);
#endif

static void dock_paint(lv_event_t *event) {
    lv_draw_ctx_t *ctx = lv_event_get_draw_ctx(event);
    lv_disp_drv_t *drv = lv_obj_get_disp(surface)->driver;
    const lv_area_t *clip = ctx->clip_area, *buf = ctx->buf_area;
    const struct lvgl_disp_data *data = drv->user_data;
    if (drv->set_px_cb == lvgl_set_px_cb_mono && data &&
        data->cap.current_pixel_format == PIXEL_FORMAT_MONO01 &&
        data->cap.screen_info == SCREEN_INFO_X_ALIGNMENT_WIDTH && buf->x1 == 0 && clip->x1 == 0 &&
        buf->x2 == 159 && clip->x2 == 159 && clip->y1 >= 0 && clip->y2 < 68 &&
        clip->y1 >= buf->y1 && clip->y2 <= buf->y2 && clip->y2 >= clip->y1) {
        memcpy((uint8_t *)ctx->buf + (clip->y1 - buf->y1) * 20, view.data + clip->y1 * 20,
               (clip->y2 - clip->y1 + 1) * 20);
        return;
    }
    for (int y = MAX(clip->y1, 0); y <= MIN(clip->y2, 67); ++y)
        for (int x = MAX(clip->x1, 0); x <= MIN(clip->x2, 159); ++x) {
            bool white = view.data[y * 20 + x / 8] & (1 << (x % 8));
            drv->set_px_cb(drv, ctx->buf, buf->x2 - buf->x1 + 1, x - buf->x1, y - buf->y1,
                           white ? lv_color_black() : lv_color_white(), LV_OPA_COVER);
        }
}

lv_obj_t *zmk_display_status_screen(void) {
    lv_obj_t *screen = lv_obj_create(NULL);
    lv_obj_remove_style_all(screen);
    lv_obj_set_size(screen, DOCK_W, DOCK_H);
    surface = lv_obj_create(screen);
    lv_obj_remove_style_all(surface);
    lv_obj_set_size(surface, DOCK_W, DOCK_H);
    lv_obj_add_event_cb(surface, dock_paint, LV_EVENT_DRAW_MAIN, NULL);
    dock_init();
    return screen;
}
