/* SPDX-License-Identifier: GPL-3.0-or-later */
/* One half of the keyboard for check_split_link.py: the firmware's own adapter_zmk.c, sync_zmk.c
 * and view.c over a small virtual kernel. Built once per half; the driver gives both the time, the
 * link and the keys, and carries their messages. What ZMK does around them is reproduced from the
 * pinned revision: when an event takes the state, on which queue each piece runs and what the split
 * drops without saying so. */
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include <string.h>
#include <stdlib.h>

/* Zephyr */
#define IS_ENABLED(c) SIM_E1(c)
#define SIM_E1(c) SIM_E2(_SIM_##c)
#define _SIM_1 _Y,
#define SIM_E2(x) SIM_E3(x 1, 0)
#define SIM_E3(a, v, ...) v
#define MIN(a, b) ((a) < (b) ? (a) : (b))
#define MAX(a, b) ((a) > (b) ? (a) : (b))
#define ARRAY_SIZE(a) (sizeof(a) / sizeof((a)[0]))
#define ARG_UNUSED(x) (void)(x)
#define BUILD_ASSERT(test, text) _Static_assert(test, text)
#define CONFIG_ZMK_LOW_PRIORITY_THREAD_STACK_SIZE 1024 /* companions.conf */
static uint32_t clock_ms;
static uint32_t k_uptime_get_32(void) { return clock_ms; }
static int64_t k_uptime_get(void) { return clock_ms; }
static unsigned irq_lock(void) { return 0; }
static void irq_unlock(unsigned key) { (void)key; }
typedef uint32_t k_timeout_t;
#define K_NO_WAIT 0u
#define K_MSEC(ms) ((uint32_t)(ms))
struct k_work { void (*run)(struct k_work *); bool queued; struct k_work *next; };
struct k_work_delayable { struct k_work work; bool armed; uint32_t due; struct k_work_delayable *next; };
static struct k_work *queues[2];              /* 0 the system's, 1 the display's */
static struct k_work_delayable *delayed;
static void enqueue(unsigned q, struct k_work *w) {
    if (w->queued) return;
    struct k_work **at = &queues[q]; while (*at) at = &(*at)->next;
    w->queued = true; w->next = NULL; *at = w;
}
static int k_work_submit(struct k_work *w) { enqueue(0, w); return 0; }
static int k_work_reschedule(struct k_work_delayable *d, k_timeout_t wait) {
    if (!d->armed) { d->next = delayed; delayed = d; }
    d->armed = true; d->due = clock_ms + wait; return 0;
}
static int k_work_cancel_delayable(struct k_work_delayable *d) {
    for (struct k_work_delayable **at = &delayed; *at; at = &(*at)->next) if (*at == d) { *at = d->next; d->armed = false; break; }
    return 0;
}
#define K_WORK_DEFINE(name, fn) struct k_work name = {.run = fn}
#define K_WORK_DELAYABLE_DEFINE(name, fn) struct k_work_delayable name = {.work = {.run = fn}}
#define DT_DRV_INST(n) n
#define DEVICE_DT_NAME(x) "dsync"
#define DT_HAS_CHOSEN(x) 1
#define DT_HAS_COMPAT_STATUS_OKAY(x) 0
#define DT_COMPAT_GET_ANY_STATUS_OKAY(x) 0

/* Bluetooth, as far as sync_zmk.c looks at it */
struct bt_conn { uint8_t role; };
struct bt_conn_info { uint8_t role; };
#define BT_CONN_ROLE_CENTRAL 0
#define BT_CONN_ROLE_PERIPHERAL 1
typedef void (*bt_gatt_complete_func_t)(struct bt_conn *, void *);
struct bt_conn_cb { void (*connected)(struct bt_conn *, uint8_t); void (*disconnected)(struct bt_conn *, uint8_t); };
struct bt_conn_cb sim_conn_cb;
#define BT_CONN_CB_DEFINE(name) struct bt_conn_cb sim_conn_cb
static int bt_conn_get_info(const struct bt_conn *c, struct bt_conn_info *i) { i->role = c->role; return 0; }
int __real_bt_gatt_write_without_response_cb(struct bt_conn *c, uint16_t h, const void *d, uint16_t n, bool s, bt_gatt_complete_func_t f, void *u) {
    (void)c; (void)h; (void)d; (void)n; (void)s; (void)f; (void)u; return 0;
}

/* ZMK */
enum { ZMK_ACTIVITY_ACTIVE, ZMK_ACTIVITY_IDLE, ZMK_ACTIVITY_SLEEP };
enum { ZMK_TRANSPORT_USB, ZMK_TRANSPORT_BLE };
enum { ZMK_BEHAVIOR_OPAQUE };
enum { ZMK_EV_EVENT_BUBBLE };
#define ZMK_POSITION_STATE_CHANGE_SOURCE_LOCAL 255
#define ZMK_KEYMAP_LEN 36
#define POST_KERNEL 0
typedef struct zmk_event { uint32_t position; bool state; uint8_t source; } zmk_event_t;
#define zmk_position_state_changed zmk_event
static const struct zmk_event *as_zmk_position_state_changed(const zmk_event_t *e) { return e; }
static int activity; static uint8_t speed; static bool usb; static uint16_t cell_mv;
static int zmk_activity_get_state(void) { return activity; }
static bool zmk_usb_is_powered(void) { return usb; }
static bool zmk_usb_is_hid_ready(void) { return usb; }
static uint8_t zmk_battery_state_of_charge(void) { return 76; }
static int zmk_wpm_get_state(void) { return speed; }
static int zmk_ble_active_profile_index(void) { return 0; }
static bool zmk_ble_active_profile_is_connected(void) { return true; }
static bool zmk_ble_active_profile_is_open(void) { return false; }
static bool zmk_ble_profile_is_open(uint8_t i) { return i; }
static bool zmk_ble_profile_is_connected(uint8_t i) { return !i; }
struct zmk_endpoint_instance { int transport; };
static struct zmk_endpoint_instance zmk_endpoints_selected(void) { return (struct zmk_endpoint_instance){usb ? ZMK_TRANSPORT_USB : ZMK_TRANSPORT_BLE}; }
struct zmk_hid_keyboard_report { struct { uint8_t modifiers; } body; };
static struct zmk_hid_keyboard_report report;
static struct zmk_hid_keyboard_report *zmk_hid_get_keyboard_report(void) { return &report; }
static bool zmk_keymap_layer_active(uint8_t l) { return !l; }
static uint32_t zmk_keymap_layer_state(void) { return 1; }
static uint8_t zmk_keymap_highest_layer_active(void) { return 0; }
struct zmk_behavior_binding { const char *behavior_dev; uint32_t param1, param2; };
struct zmk_behavior_binding_event { uint32_t position; int64_t timestamp; };
struct behavior_driver_api {
    int locality;
    int (*binding_pressed)(struct zmk_behavior_binding *, struct zmk_behavior_binding_event);
    int (*binding_released)(struct zmk_behavior_binding *, struct zmk_behavior_binding_event);
};
#define BEHAVIOR_DT_INST_DEFINE(n, a, b, c, d, e, f, api) static const struct behavior_driver_api *const sim_sync = api
#define BEHAVIOR_DT_DEFINE(n, a, b, c, d, e, f, api) static const struct behavior_driver_api *const sim_toss = api
/* The state is taken where the event is raised; the display's queue only gets the last one. */
#define ZMK_DISPLAY_WIDGET_LISTENER(listener, state_type, cb, state_func)                              \
    static state_type listener##_state;                                                                \
    static void listener##_work_cb(struct k_work *w) { (void)w; cb(listener##_state); }                \
    static K_WORK_DEFINE(listener##_work, listener##_work_cb);                                         \
    static void listener##_init(void) { listener##_state = state_func(NULL); cb(listener##_state); }   \
    static int listener##_cb(const zmk_event_t *eh) {                                                  \
        if (awake) { listener##_state = state_func(eh); enqueue(1, &listener##_work); }                \
        return ZMK_EV_EVENT_BUBBLE;                                                                    \
    }
#define ZMK_SUBSCRIPTION(listener, event) struct sim_subscription_##event
static bool awake;                            /* the display is initialized */

/* The link, as each half's ZMK tells it */
static bool joined;
static void (*radio)(uint32_t, uint32_t, uint8_t, uint8_t);
#if SIM_CENTRAL
enum { ZMK_SPLIT_TRANSPORT_CONNECTIONS_STATUS_DISCONNECTED, ZMK_SPLIT_TRANSPORT_CONNECTIONS_STATUS_ALL_CONNECTED };
struct zmk_split_transport_status { int connections; };
struct zmk_split_transport_central_api { struct zmk_split_transport_status (*get_status)(void); };
struct zmk_split_transport_central { const struct zmk_split_transport_central_api *api; };
static struct zmk_split_transport_status sim_status(void) { return (struct zmk_split_transport_status){joined}; }
static const struct zmk_split_transport_central_api sim_api = {sim_status};
static const struct zmk_split_transport_central sim_transport = {&sim_api};
#define STRUCT_SECTION_FOREACH(type, it) for (const struct type *it = &sim_transport; it; it = NULL)
/* 0 as soon as ZMK queues it: whether the right half can be written to is only seen later. */
static int zmk_split_central_invoke_behavior(uint8_t source, struct zmk_behavior_binding *b, struct zmk_behavior_binding_event e, bool state) {
    (void)source; radio(b->param1, b->param2, (uint8_t)e.position, state); return 0;
}
#else
static bool zmk_split_bt_peripheral_is_connected(void) { return joined; }
#endif

/* LVGL, as far as view.c and the timer use it */
typedef struct { int x1, y1, x2, y2; } lv_area_t;
typedef int lv_color_t; typedef int lv_draw_rect_dsc_t;
typedef struct sim_draw { lv_area_t *clip_area, *buf_area; void *buf;
    void (*draw_rect)(struct sim_draw *, const lv_draw_rect_dsc_t *, const lv_area_t *);
    void (*draw_bg)(struct sim_draw *, const lv_draw_rect_dsc_t *, const lv_area_t *); } lv_draw_ctx_t;
typedef struct sim_driver { void (*set_px_cb)(struct sim_driver *, void *, int, int, int, lv_color_t, int); size_t draw_ctx_size; } lv_disp_drv_t;
typedef struct { lv_disp_drv_t *driver; } lv_disp_t;
typedef struct { int unused; } lv_obj_t; typedef struct { lv_draw_ctx_t *draw; } lv_event_t;
typedef struct sim_timer { void (*run)(struct sim_timer *); uint32_t period, last; bool paused; } lv_timer_t;
#define LV_UNUSED(x) (void)(x)
#define LV_OPA_COVER 255
#define LV_EVENT_DRAW_MAIN 0
#define lv_color_black() 0
#define lv_color_white() 1
#define lv_memset_00(p, n) memset(p, 0, n)
static lv_obj_t sim_object; static lv_disp_t sim_panel;
static lv_draw_ctx_t *lv_event_get_draw_ctx(lv_event_t *e) { return e->draw; }
static lv_disp_t *lv_obj_get_disp(lv_obj_t *o) { (void)o; return &sim_panel; }
static lv_obj_t *lv_obj_create(lv_obj_t *o) { (void)o; return &sim_object; }
#define lv_obj_remove_style_all(o) (void)(o)
#define lv_obj_set_size(o, w, h) (void)(o)
#define lv_obj_add_event_cb(o, cb, e, u) (void)(cb)
#define lv_obj_invalidate(o) (void)(o)
#define lv_obj_invalidate_area(o, a) (void)(a)
static lv_timer_t sim_timer;
static lv_timer_t *lv_timer_create(void (*run)(lv_timer_t *), uint32_t period, void *user) {
    (void)user; sim_timer = (lv_timer_t){.run = run, .period = period, .last = clock_ms}; return &sim_timer;
}
static void lv_timer_set_period(lv_timer_t *t, uint32_t p) { t->period = p; }
static void lv_timer_reset(lv_timer_t *t) { t->last = clock_ms; }
static void lv_timer_pause(lv_timer_t *t) { t->paused = true; }
static void lv_timer_resume(lv_timer_t *t) { t->paused = false; }

/* What the rest of the display module keeps */
#include "theme.h"
#include "game_zmk.h"
static uint8_t showing = SIM_DESIGN;
#if SIM_CENTRAL
static uint8_t showing_peer = SIM_DESIGN;
uint8_t flan_design_peer(void) { return showing_peer; }
#else
void flan_design_adopt(uint8_t design, uint8_t built) { (void)built; if (design != showing) { showing = design; flan_display_changed(); } }
#endif
uint8_t flan_design_current(void) { return showing; }
uint16_t flan_cell_millivolts(void) { return cell_mv; }
uint8_t flan_cell_state(void) { return 0; }
bool flan_game_control_peek(struct flan_game_control_event *out) { (void)out; return false; }
bool flan_game_control_pop(const struct flan_game_control_event *e) { (void)e; return true; }
bool flan_game_control_overflow(void) { return false; }
uint16_t flan_game_control_held(void) { return 0; }
void flan_game_control_reset_held(void) {}
#define __wrap_lv_draw_sw_init_ctx sim_unused_context
#define flan_view_update __real_flan_view_update
#include "view.c"
#undef flan_view_update
/* The installed firmware pauses the displays at rest (firmware/v1/still.c). */
#define FLAN_V1_RUNTIME 1
#include "power.h"
static bool eco = true; static enum flan_supply own_supply, peer_supply;
bool flan_mode_eco(void) { return eco; }
bool flan_mode_notice(void) { return false; }
bool flan_supply_connected(void) { return joined; }
enum flan_supply flan_peer_supply(void) { return peer_supply; }
void flan_supply_changed(enum flan_supply s) { own_supply = s; }
#include "still.c"
#include "sync_zmk.c"
#define flan_view_update __wrap_flan_view_update
#define status sim_adapter_status
#include "adapter_zmk.c"
#undef status

/* The driver's side */
static struct bt_conn split = {.role = BT_CONN_ROLE_CENTRAL};
void half_start(uint32_t now, void (*send)(uint32_t, uint32_t, uint8_t, uint8_t)) {
    clock_ms = now; radio = send; zmk_display_status_screen(); awake = true;
#if SIM_CENTRAL
    flan_sync_touch();                        /* ZMK's first battery or endpoint event does it */
#endif
}
/* Everything due by now. `display` is false while the display's thread is busy drawing. */
void half_run(uint32_t now, bool display) {
    clock_ms = now;
    for (unsigned guard = 0; guard < 200; ++guard) {
        for (struct k_work_delayable **at = &delayed; *at;) {
            struct k_work_delayable *d = *at;
            if ((int32_t)(now - d->due) >= 0) { *at = d->next; d->armed = false; enqueue(0, &d->work); } else at = &d->next;
        }
        unsigned q = queues[0] ? 0 : 1;
        struct k_work *w = queues[q];
        if (!w || (q && !display)) break;
        queues[q] = w->next; w->queued = false; w->run(w);
    }
    if (display && !sim_timer.paused && now - sim_timer.last >= sim_timer.period) { sim_timer.last = now; sim_timer.run(&sim_timer); }
}
/* 1 connected, 2 the left has found where to write on the right, 0 gone. */
void half_link(uint32_t now, unsigned state) {
    clock_ms = now; bool before = joined; joined = state != 0;
#if SIM_CENTRAL
    (void)before;
    if (state == 1 && sim_conn_cb.connected) sim_conn_cb.connected(&split, 0);
    if (!state && sim_conn_cb.disconnected) sim_conn_cb.disconnected(&split, 8);
#ifdef FLAN_LINK_WRAP
    /* ZMK writes the physical layout when it ends looking the services up. */
    uint8_t layout = 0;
    if (state == 2) __wrap_bt_gatt_write_without_response_cb(&split, 1, &layout, 1, true, NULL, NULL);
#endif
#else
    (void)split;
    if (before != joined) flan_display_changed();
#endif
}
void half_receive(uint32_t now, uint32_t p1, uint32_t p2, uint8_t position, uint8_t state) {
    clock_ms = now;
    struct zmk_behavior_binding b = {.param1 = p1, .param2 = p2};
    struct zmk_behavior_binding_event e = {.position = position, .timestamp = now};
    (state ? sim_sync->binding_pressed : sim_sync->binding_released)(&b, e);
}
void half_key(uint32_t now, uint8_t position, bool local, uint8_t wpm) {
    clock_ms = now; speed = wpm;
    zmk_event_t e = {.position = position, .state = true, .source = local ? ZMK_POSITION_STATE_CHANGE_SOURCE_LOCAL : 0};
    flan_display_events_cb(&e); e.state = false; flan_display_events_cb(&e);
}
void half_activity(uint32_t now, int state) { clock_ms = now; activity = state; flan_display_changed(); }
/* The cell watch's reading; 0 from a start, or from the cable moving, until the first one. */
void half_power(uint32_t now, bool cable, uint16_t mv) { clock_ms = now; usb = cable; cell_mv = mv; flan_display_changed(); }
uint8_t half_supply(void) { return own_supply; }
void half_peer(uint32_t now, uint8_t supply) { clock_ms = now; peer_supply = supply; flan_display_changed(); }
void half_eco(bool on) { eco = on; }
void half_design(uint32_t now, uint8_t design) {
    clock_ms = now; showing = design;
#if SIM_CENTRAL
    showing_peer = design; flan_sync_touch();
#endif
    flan_display_changed();
}
struct half_state { uint32_t wall, phase, street, epoch, seq, accepted, changes; uint8_t design, shared, combo, ready, failed, running, failures, need; uint8_t picture[FLAN_FRAME_BYTES]; };
void half_state(uint32_t now, struct half_state *out) {
    const struct flan_display *d = flan_view_metrics(); const struct flan_habitat_session *h = &d->habitat;
    uint32_t wall = now + d->previous.clock, phase = flan_scene_now(&d->habitat_clock, wall);
    bool street = flan_design_is_habitat(d->previous.design) && !flan_design_is_otter(d->previous.design);
    *out = (struct half_state){.wall = wall, .phase = phase,
        .street = street ? flan_panorama_time(&d->scene.art.panorama, flan_habitat_study(d->previous.design), phase) : 0,
        .epoch = SIM_CENTRAL ? h->epoch : h->rx.epoch, .seq = SIM_CENTRAL ? h->seq : h->rx.last_seq, .accepted = h->accepted_word & 0xffff, .changes = d->changes,
        .design = d->previous.design, .shared = d->previous.shared, .combo = h->combo, .ready = h->ready, .failed = h->failed,
        .running = d->running, .failures = h->failures, .need = h->need_snapshot};
    memcpy(out->picture, d->image + 8, FLAN_FRAME_BYTES);
}
