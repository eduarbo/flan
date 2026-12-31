/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <zephyr/kernel.h>
#include <zephyr/drivers/sensor.h>
#include <zmk/activity.h>
#include <zmk/battery.h>
#include <zmk/ble.h>
#include <zmk/display.h>
#include <zmk/event_manager.h>
#include <zmk/matrix.h>
#include <zmk/usb.h>
#include <zmk/events/activity_state_changed.h>
#include <zmk/events/battery_state_changed.h>
#include <zmk/events/position_state_changed.h>
#include <zmk/events/usb_conn_state_changed.h>
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
#include <zmk/endpoints.h>
#include <zmk/hid.h>
#include <zmk/keymap.h>
#include <zmk/wpm.h>
#include <zmk/events/ble_active_profile_changed.h>
#include <zmk/events/endpoint_changed.h>
#include <zmk/events/layer_state_changed.h>
#include <zmk/events/keycode_state_changed.h>
#include <zmk/events/wpm_state_changed.h>
#if IS_ENABLED(CONFIG_ZMK_HID_INDICATORS)
#include <zmk/hid_indicators.h>
#include <zmk/events/hid_indicators_changed.h>
#endif
#else
#include <zmk/split/bluetooth/peripheral.h>
#include <zmk/events/split_peripheral_status_changed.h>
#endif
#include "sync.h"
#include "theme.h"
#include "view.h"
#include "game_zmk.h"

static uint8_t gaze = 255;

/* The panel only listens: a display unplugged and seated again has lost its picture, and nothing
 * tells the firmware. While the keyboard is in use the whole frame is sent again every few
 * seconds, and at once when it wakes. A display that never left shows no difference. */
#define FULL_REFRESH_MS 5000
/* The automaton's world goes to flash a little after the keyboard comes to rest (the left half has
 * sent the right its copy by then), every few minutes of use, and as the cell gets low. */
#define KEEP_AFTER_REST_MS 12000
#define KEEP_EVERY_MS 300000
static struct flan_input state;
static lv_timer_t *animation;
static void refresh(lv_timer_t *timer) {
    static uint32_t full_ms, kept_ms;
    static bool awake, low;
    (void)timer;
    uint32_t now = k_uptime_get_32();
    flan_sync_scene_ack(now);
    bool sleeping = zmk_activity_get_state() == ZMK_ACTIVITY_SLEEP;
    flan_pet_tick(now, !sleeping && state.cell != FLAN_CELL_EMPTY && (state.usb || state.battery >= 10), state.active);
    state.pet_stage = flan_pet_stage();
    if (sleeping) { flan_view_suspend(now); flan_game_control_reset_held(); flan_sync_scene_poll(now); flan_pet_keep(0); lv_timer_pause(animation); return; }
    flan_life_restore();
    uint16_t next = flan_view_update(&state, now);
    if(flan_game_control_overflow()) { flan_view_game_pause(now); flan_game_control_reset_held(); }
    struct flan_game_control_event game_event;
    bool game_changed=false;
    while(flan_game_control_peek(&game_event)) {
        if(!flan_game_control_pop(&game_event))break;
        if(flan_design_is_game(state.design)) {
            flan_view_game_pulse(game_event.at+state.clock,game_event.held);
            game_changed=true;
        }
    }
    if(game_changed)next=flan_view_update(&state,now);
    /* What the other half sent is drawn now: at rest nothing else would bring the display back. */
    if (flan_sync_scene_poll(now)) next = flan_view_update(&state, now);
    flan_sync_publish_feed(state.design == FLAN_AQUARIUM && state.shared == 2 ?
        flan_feed_of(&flan_view_metrics()->duo) : (struct flan_feed){0});
    bool low_now = state.battery < 10 && !state.usb;
    if (awake && !state.active) { flan_life_keep(KEEP_AFTER_REST_MS); flan_pet_keep(KEEP_AFTER_REST_MS); }
    else if (low_now && !low) { flan_life_keep(0); flan_pet_keep(0); }
    else if (state.active && now - kept_ms >= KEEP_EVERY_MS) { kept_ms = now; flan_life_keep(0); flan_pet_keep(0); }
    low = low_now;
    if (state.active && (!awake || now - full_ms >= FULL_REFRESH_MS)) { full_ms = now; flan_view_invalidate(); }
    awake = state.active;
    if (!next && state.active) next = FULL_REFRESH_MS;
    if (next) { lv_timer_set_period(animation, next); lv_timer_reset(animation); lv_timer_resume(animation); }
    else lv_timer_pause(animation);
}
/* The cell's voltage: the watch's reading in the present power state (cell_zmk.c); without the watch,
 * what ZMK last sampled for its own battery report, which starts no conversion. */
static uint16_t millivolts(void) {
#if defined(FLAN_CELL_WATCHED)
    return flan_cell_millivolts();
#elif DT_HAS_CHOSEN(zmk_battery)
    const struct device *battery = DEVICE_DT_GET(DT_CHOSEN(zmk_battery));
    struct sensor_value value;
    if (device_is_ready(battery) && sensor_channel_get(battery, SENSOR_CHAN_GAUGE_VOLTAGE, &value) == 0)
        return (uint16_t)(value.val1 * 1000 + value.val2 / 1000);
#endif
    return 0;
}
static void update(struct flan_input input) { state = input; refresh(NULL); }
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
/* USB carries keys once the computer has configured it; Bluetooth, once the profile's computer is
 * connected. The ticket filled is the way ZMK sends keys by, and only while it is one of those. */
struct flan_route flan_route_local(void) {
    struct flan_route r = {.usb = zmk_usb_is_hid_ready() ? FLAN_USB_READY : zmk_usb_is_powered() ? FLAN_USB_POWER : FLAN_USB_OFF};
#if IS_ENABLED(CONFIG_ZMK_BLE)
    r.profile = (uint8_t)zmk_ble_active_profile_index();
    /* Waiting for its computer and open for pairing look the same (header.h). */
    r.bt = zmk_ble_active_profile_is_connected() ? FLAN_BT_READY : zmk_ble_active_profile_is_open() ? FLAN_BT_PAIRING : FLAN_BT_WAITING;
#else
    r.bt = FLAN_BT_OFF;
#endif
    struct zmk_endpoint_instance endpoint = zmk_endpoints_selected();
    if (endpoint.transport == ZMK_TRANSPORT_USB && r.usb == FLAN_USB_READY) r.active = FLAN_ROUTE_USB;
    else if (endpoint.transport == ZMK_TRANSPORT_BLE && r.bt == FLAN_BT_READY) r.active = FLAN_ROUTE_BT;
    return r;
}
/* eduarbo's Winux base is ZMK's layer 1 (firmware/keymaps/eduarbo/adapter_zmk.c); the other layouts
 * say it in their build. */
static bool gui_windows(void) {
    return IS_ENABLED(CONFIG_FLAN_KEYMAP_EDUARBO) ? zmk_keymap_layer_active(1) : IS_ENABLED(CONFIG_FLAN_DISPLAY_GUI_WINDOWS);
}
uint32_t flan_status_local(void) {
    return flan_status_pack(flan_route_local(), zmk_hid_get_keyboard_report()->body.modifiers, gui_windows());
}
/* Caps Word. eduarbo's core keeps its own; ZMK keeps it in its behavior's data, {bool active} at
 * the pinned revision (check_firmware.py holds it to that), and announces nothing. */
#if IS_ENABLED(CONFIG_FLAN_KEYMAP_EDUARBO)
uint8_t ek_caps_word(void);
static bool caps_word(void) { return ek_caps_word() != 0; }
#elif DT_HAS_COMPAT_STATUS_OKAY(zmk_behavior_caps_word)
#define CAPS_WORD_DEVICE(node) DEVICE_DT_GET(node),
static const struct device *const caps_words[] = {DT_FOREACH_STATUS_OKAY(zmk_behavior_caps_word, CAPS_WORD_DEVICE)};
static bool caps_word(void) {
    for (size_t i = 0; i < ARRAY_SIZE(caps_words); ++i) if (*(const bool *)caps_words[i]->data) return true;
    return false;
}
#else
static bool caps_word(void) { return false; }
#endif
/* The host's lock lights, when it sends them. */
static uint8_t locks(void) {
#if IS_ENABLED(CONFIG_ZMK_HID_INDICATORS)
    return zmk_hid_indicators_get_current_profile() & 7;
#else
    return 0;
#endif
}
/* What stays in effect with every key up: a sticky modifier waiting for its key, a layer toggled on.
 * Seen when the last key is let go; it lasts until the modifier or the layer goes. A key that holds
 * one is let go after the moment it is looked at, so a held modifier or layer is never taken for it. */
static uint64_t down;
static uint8_t pending;
static uint32_t locked;
static uint8_t base_layer(void) { return IS_ENABLED(CONFIG_FLAN_KEYMAP_EDUARBO) && zmk_keymap_layer_active(1) ? 1 : 0; }
static void keys_seen(const struct zmk_position_state_changed *event) {
    if (event && event->position < 64) {
        if (event->state) down |= 1ull << event->position; else down &= ~(1ull << event->position);
    }
    uint8_t held = flan_modifiers_merged(zmk_hid_get_keyboard_report()->body.modifiers);
    uint32_t layers = zmk_keymap_layer_state() & ~(1u | 1u << base_layer());
    if (!down) { pending |= held; locked |= layers; }
    pending &= held; locked &= layers;
}
uint32_t flan_keys_local(void) { return flan_keys_word(pending, locks(), caps_word(), (uint8_t)MIN(zmk_wpm_get_state(), 255))
        | (flan_design_peer()==FLAN_EYES && gaze<54 ? ((uint32_t)gaze+1)<<8 : 0); }
/* eduarbo's core lets Caps Word go by itself after a pause, with no event: its timer calls this. */
void flan_display_keys_changed(void) { flan_display_changed(); flan_sync_touch(); }
#endif
/* The layers' short names, from the configuration: "BASE,NUM,SYM" */
static void layer_names(char names[FLAN_LAYER_SLOTS][6]) {
    const char *at = CONFIG_FLAN_DISPLAY_LAYER_NAMES;
    for (int i = 0; i < FLAN_LAYER_SLOTS && *at; ++i) {
        int n = 0;
        while (*at && *at != ',') { if (n < 5) names[i][n++] = *at; ++at; }
        names[i][n] = 0;
        if (*at == ',') ++at;
    }
}
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
static struct flan_heat_map left_heat;
struct flan_heat_map flan_heat_local(void) {
    unsigned key = irq_lock();
    struct flan_heat_map result = left_heat;
    irq_unlock(key);
    return result;
}
static struct flan_heat_map levels(const uint16_t presses[18], unsigned most) {
    struct flan_heat_map map = {0};
    for (int i=0; i<18; ++i) {
        unsigned value = flan_heat_level(presses[i],most);
        if (value) map.word[i/9] |= MAX(1u,value/2) << (3*(i%9));
    }
    return map;
}
#endif
static void get_state(struct flan_input *input, const zmk_event_t *eh) {
    static uint32_t keys;
    static uint8_t paw, last_key = 255;
    /* Presses of each of this half's keys since it started, for the heat map. */
    enum { BANKS = IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL) ? 2 : 1 };
    static uint16_t pressed[BANKS][18], most[BANKS];
    const struct zmk_position_state_changed *event = eh ? as_zmk_position_state_changed(eh) : NULL;
    if (event && event->state) {
        ++keys;
        gaze = flan_gaze_slot(event->position, ZMK_KEYMAP_LEN);
        paw = event->source != ZMK_POSITION_STATE_CHANGE_SOURCE_LOCAL;
        /* Every size heats the 36 keys it shares with Flan36; its added keys have no place on the map. */
        unsigned hand = paw; int key = flan_key_index(flan_core_position(event->position, ZMK_KEYMAP_LEN), &hand);
        flan_sync_pressed(hand);
        if (key >= 0) {
            unsigned bank = BANKS == 2 ? hand : 0;
            if (!paw) last_key = (uint8_t)key;
            if (++pressed[bank][key] > most[bank]) most[bank] = pressed[bank][key];
            if (most[bank] == UINT16_MAX) {
                most[bank] /= 2;
                for (int i=0; i<18; ++i) pressed[bank][i] /= 2;
            }
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
            if (!bank) {
                struct flan_heat_map map = levels(pressed[0],most[0]);
                unsigned lock = irq_lock(); left_heat = map; irq_unlock(lock);
            }
#endif
        }
    }
    *input = (struct flan_input){.millivolts = millivolts(),
        .design = flan_design_current(), .usb = zmk_usb_is_powered(), .dark = flan_theme_dark(),
        .active = zmk_activity_get_state() == ZMK_ACTIVITY_ACTIVE, .keys = keys, .paw = paw, .last_key = last_key,
        .cell = flan_cell_state(),
        .show_percent = IS_ENABLED(CONFIG_FLAN_DISPLAY_BATTERY_PERCENT)};
    if(input->design==FLAN_EYES)input->last_key=gaze;
    input->game_pair = flan_sync_pair() ? 2 : 1;
    /* Not read yet, as after a start or when the cable moves, is not low. */
    input->battery = input->millivolts ? flan_cell_percent(input->millivolts) : 100;
    input->battery_known = input->millivolts && !input->usb;
    flan_input_usb_cell(input);
    for (int i = 0; i < 18; ++i) input->heat[i] = flan_heat_level(pressed[0][i], most[0]);
    layer_names(input->layer_names);
    /* The other hand keeps this half's display awake, as it keeps the keyboard in use. */
    bool awake;
    input->shared = flan_sync_state(&input->sync, &input->clock, &awake);
    input->active |= awake;
    input->feed = flan_sync_feed();
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
    if (input->design == FLAN_HEAT) input->peer_heat = levels(pressed[1],most[1]);
    input->ble = zmk_endpoints_selected().transport == ZMK_TRANSPORT_BLE;
    input->profile = zmk_ble_active_profile_index();
    for (int i = 0; i < 5; ++i) {
        if (!zmk_ble_profile_is_open(i)) input->bonded |= 1 << i;
        if (zmk_ble_profile_is_connected(i)) input->connected |= 1 << i;
    }
    input->layer = zmk_keymap_highest_layer_active();
    keys_seen(event);
    input->layer_base = base_layer();
    input->layer_mark = locked >> input->layer & 1 ? FLAN_LAYER_LOCKED : FLAN_LAYER_HELD;
    input->pending = pending; input->locks = locks(); input->caps_word = caps_word();
    input->keymap = IS_ENABLED(CONFIG_FLAN_KEYMAP_EDUARBO);
    input->wpm = zmk_wpm_get_state();
    input->modifiers = zmk_hid_get_keyboard_report()->body.modifiers;
    input->gui_windows = gui_windows();
    input->route = flan_route_local();
    if (eh) flan_sync_touch();
#else
    input->side = 1;
    input->link = zmk_split_bt_peripheral_is_connected();
    if (input->design == FLAN_HEAT) input->peer_heat = flan_sync_heat();
    uint32_t told;
    input->route = flan_sync_route(&input->modifiers, &input->gui_windows, &told);
    if(input->design==FLAN_EYES && input->shared && ((told>>8)&255))
        input->last_key=(uint8_t)((told>>8)-1);
    input->pending = told & 15; input->locks = told >> 4 & 7; input->caps_word = told >> 7 & 1; input->wpm = told >> 16 & 255;
#endif
}
/* ZMK_DISPLAY_WIDGET_LISTENER, but the state is written in place. The macro takes it by value, and its two copies
   cost 352 bytes of stack on every event: on top of nested hold-taps in the system queue, and of the voltage
   reading in the low-priority one (firmware/v1/test_key_stack.py and test_stack.py). */
K_MUTEX_DEFINE(flan_display_events_mutex);
static struct flan_input __flan_display_events_state;
static void flan_display_events_work_cb(struct k_work *work) {
    k_mutex_lock(&flan_display_events_mutex, K_FOREVER);
    struct flan_input copy = __flan_display_events_state;
    k_mutex_unlock(&flan_display_events_mutex);
    update(copy);
}
K_WORK_DEFINE(flan_display_events_work, flan_display_events_work_cb);
static void flan_display_events_refresh_state(const zmk_event_t *eh) {
    k_mutex_lock(&flan_display_events_mutex, K_FOREVER);
    get_state(&__flan_display_events_state, eh);
    k_mutex_unlock(&flan_display_events_mutex);
}
static int flan_display_events_cb(const zmk_event_t *eh) {
    if (zmk_display_is_initialized()) {
        flan_display_events_refresh_state(eh);
        k_work_submit_to_queue(zmk_display_work_q(), &flan_display_events_work);
    }
    return ZMK_EV_EVENT_BUBBLE;
}
ZMK_LISTENER(flan_display_events, flan_display_events_cb);
/* Called from the keymap, the split service or the cell watch; the redraw runs on the display queue. */
void flan_display_changed(void) { flan_display_events_cb(NULL); }
ZMK_SUBSCRIPTION(flan_display_events, zmk_position_state_changed);
ZMK_SUBSCRIPTION(flan_display_events, zmk_activity_state_changed);
ZMK_SUBSCRIPTION(flan_display_events, zmk_battery_state_changed);
ZMK_SUBSCRIPTION(flan_display_events, zmk_usb_conn_state_changed);
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
ZMK_SUBSCRIPTION(flan_display_events, zmk_endpoint_changed);
ZMK_SUBSCRIPTION(flan_display_events, zmk_ble_active_profile_changed);
ZMK_SUBSCRIPTION(flan_display_events, zmk_layer_state_changed);
ZMK_SUBSCRIPTION(flan_display_events, zmk_wpm_state_changed);
/* The pinned link places this subscription after hid_listener; build checks it. */
ZMK_SUBSCRIPTION(flan_display_events, zmk_keycode_state_changed);
#if IS_ENABLED(CONFIG_ZMK_HID_INDICATORS)
ZMK_SUBSCRIPTION(flan_display_events, zmk_hid_indicators_changed);
#endif
#else
ZMK_SUBSCRIPTION(flan_display_events, zmk_split_peripheral_status_changed);
#endif
lv_obj_t *zmk_display_status_screen(void) {
    lv_obj_t *screen = flan_view_create();
    animation = lv_timer_create(refresh, 125, NULL);
    lv_timer_pause(animation);
    flan_display_events_refresh_state(NULL);
    flan_display_events_work_cb(NULL);
    return screen;
}
