/* SPDX-License-Identifier: GPL-3.0-or-later */
/* The two displays as one scene. The left half knows both hands: a few times a second while they
 * type, and every few seconds otherwise, it sends what it knows to the right as the parameters of
 * a behavior the split runs there. Both halves then act on the same messages (duo.h). The same
 * behavior, released instead of pressed, carries the automaton's world a part at a time (life.h). */
#define DT_DRV_COMPAT flan_display_sync
#include <zephyr/device.h>
#include <zephyr/kernel.h>
#include <string.h>
#include <drivers/behavior.h>
#include <zmk/activity.h>
#include <zmk/battery.h>
#include <zmk/behavior.h>
#include <zmk/usb.h>
#include "sync.h"
#include "theme.h"
#include "view.h"
#include "game_zmk.h"
#define FLAN_GAME_HELD_POSITION 0xf9u

/* The display queue alone owns the habitat runtime. Other queues exchange only
 * bounded wires/acknowledgements under irq_lock, never scene or framebuffer data. */
static struct {
    struct flan_wire wire;
    uint32_t generation;
    uint8_t state; /* 0 empty, 1 ready, 2 enqueued, 3 retry */
} scene_out;
static struct {
    struct flan_wire wire[16];
    uint8_t head,count;
    bool overflow;
} scene_in;
static void scene_wake(struct k_work *work) { (void)work; flan_display_changed(); }
static K_WORK_DELAYABLE_DEFINE(scene_wake_work, scene_wake);
static uint32_t game_controls_heard;
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
/* Whether the right half can be told anything, and how many times its link has gone. */
static volatile bool hears;
static volatile uint8_t cuts;
#endif
#if !IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
static bool scene_position(unsigned p) {
    return p==GR_POSITION || p==FLAN_GAME_HELD_POSITION || (p>=FLAN_HABITAT_DATA&&p<FLAN_HABITAT_DATA+8)||
        p==FLAN_HABITAT_BEGIN||p==FLAN_HABITAT_END||p==FLAN_HABITAT_INPUT;
}
static void scene_incoming(struct flan_wire wire) {
    unsigned lock=irq_lock();
    if(scene_in.count==16){scene_in.head=scene_in.count=0;scene_in.overflow=true;}
    else {scene_in.wire[(scene_in.head+scene_in.count)&15u]=wire;++scene_in.count;}
    irq_unlock(lock);flan_display_changed();
}
#endif
/* Called only by the display queue before/after rendering. */
void flan_sync_scene_ack(uint32_t now) {
    unsigned lock=irq_lock();unsigned ack=scene_out.state;
    uint32_t generation=scene_out.generation;unsigned position=scene_out.wire.position;
    if(ack>=2)scene_out.state=0;
    irq_unlock(lock);
    if(ack>=2&&generation==flan_view_metrics()->generation){
        if(position==GR_POSITION)flan_view_game_commit(ack==2);
        else flan_view_habitat_commit(now,ack==2);
    }
}
bool flan_sync_scene_poll(uint32_t now) {
    bool came=false;
    flan_sync_scene_ack(now);
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
    /* Another link, even one this thread never saw go: the right half starts from nothing. */
    static uint8_t seen;
    if(seen!=cuts){seen=cuts;flan_view_habitat_abort(now);}
#endif
    unsigned lock=irq_lock();bool overflow=scene_in.overflow;scene_in.overflow=false;irq_unlock(lock);
    if(overflow){flan_view_habitat_abort(now);flan_view_game_pause(now);}
    for(;;){
        lock=irq_lock();bool any=scene_in.count!=0;struct flan_wire wire={0};
        if(any){wire=scene_in.wire[scene_in.head];
            scene_in.head=(scene_in.head+1u)&15u;--scene_in.count;}
        irq_unlock(lock);if(!any)break;
        came=true;
        if(wire.position==FLAN_GAME_HELD_POSITION) {
            const struct flan_display *d=flan_view_metrics();
            if((wire.param2>>16)==1 && flan_design_is_game(d->previous.design) &&
               d->previous.design==((wire.param2>>11)&31) && !d->scene.art.game.pair) {
                game_controls_heard=now;
                uint16_t held=wire.param2&GS_INPUT_MASK;
                /* A repair may release a missed key, never invent a start/reset/pause press. */
                held=(held&255u)|(held&d->scene.art.game.physical&1792u);
                flan_view_game_pulse(wire.param1,held);
                struct flan_game_control_event pending;
                if(!held&&!flan_game_control_peek(&pending))flan_game_control_reset_held();
            }
        }
        else if(wire.position==GR_POSITION)flan_view_game_receive(wire,now);
        else if(!flan_view_habitat_receive(wire,now))break;
    }
#if !IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
    const struct flan_display *d=flan_view_metrics();
    if(flan_design_is_game(d->previous.design)&&!d->scene.art.game.pair&&d->scene.art.game.physical) {
        if(!game_controls_heard)game_controls_heard=now;
        else if(now-game_controls_heard>2000){flan_view_game_pause(now);flan_game_control_reset_held();game_controls_heard=now;}
    } else game_controls_heard=now;
#endif
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
    lock=irq_lock();bool empty=scene_out.state==0;irq_unlock(lock);
    struct flan_wire wire;
    bool game=flan_design_is_game(flan_view_metrics()->previous.design);
    if(empty&&(game?flan_view_game_peek(&wire):flan_view_habitat_peek(now,&wire))){
        lock=irq_lock();scene_out.wire=wire;scene_out.generation=flan_view_metrics()->generation;scene_out.state=1;irq_unlock(lock);
        flan_sync_touch();
    } else if(empty) {
        const struct flan_habitat_session *h=&flan_view_metrics()->habitat;
        if((game&&gr_work(&flan_view_metrics()->scene.art.game)) ||
           (!game&&h->configured&&h->combo&&h->authority&&h->failures<3&&(h->need_snapshot||h->tx.kind)))
            k_work_reschedule(&scene_wake_work,K_MSEC(50));
    }
#endif
    return came;
}

#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
#include <zmk/keymap.h>
#include <zephyr/bluetooth/conn.h>
#include <zephyr/bluetooth/gatt.h>
#include <zmk/split/central.h>

/* The automaton's world goes whole to the right half when that half begins to show it or joins,
 * when the keyboard comes to rest, and every ten minutes of use. Keys sow nothing meanwhile. A part
 * goes every quarter of a second: the right half may take that long to listen, and parts sent
 * faster would wait in the few buffers the radio has and hold up the keys behind them. */
#define COPY_EVERY_MS 600000
#define COPY_WAIT_MS 5000
#define COPY_PART_MS 250
static struct flan_sync current, sent;
static struct flan_link told;
static bool begun, linked;
static bool repeat_design;
/* The next surprise the left throws by itself, while the keyboard is in use (flan_toss_gap). */
static uint32_t toss_due;
static bool toss_waiting;
#define DESIGN_REPEAT_MS 250u
/* The way to the computer, the modifiers held, the GUI icon and the rest of the keys in effect go on
 * their own message when they change and when the link comes back. */
static uint32_t status_sent, keys_sent, gaze_ms;
static bool status_told, heat_told;
static struct flan_heat_map heat_sent;
static uint32_t heat_ms,food_ms;
static struct flan_feed food_sent,food_current;
static bool food_told;
static bool game_held_told;
static uint16_t game_held_sent;
static uint32_t game_held_ms;
static uint8_t game_release_copies;
struct flan_feed flan_sync_feed(void) { return (struct flan_feed){0}; }
static enum { COPY_NONE, COPY_HOLDING, COPY_SENDING } copying;
static uint8_t copy_seen;
static unsigned copy_stage;
static uint32_t copy_ms, hold_ms, part_ms;

/* ZMK counts the right half as connected before it has found where to write to it, and drops what
 * is sent until then without saying so. Its own first write, the layout's, comes when it has. */
static void heard_by_right(uint8_t link) {
    unsigned key = irq_lock();
    bool first = !hears && link == cuts;
    if (first) hears = true;
    irq_unlock(key);
    if (first) flan_sync_touch();
}
int __real_bt_gatt_write_without_response_cb(struct bt_conn *, uint16_t, const void *, uint16_t, bool, bt_gatt_complete_func_t, void *);
int __wrap_bt_gatt_write_without_response_cb(struct bt_conn *conn, uint16_t handle, const void *data, uint16_t length,
                                             bool sign, bt_gatt_complete_func_t done, void *user) {
    uint8_t link = cuts;
    int error = __real_bt_gatt_write_without_response_cb(conn, handle, data, length, sign, done, user);
    if (!error) heard_by_right(link);
    return error;
}
/* Should that write never go out, what follows still tries. */
#define HEARS_AT_LAST_MS 5000
static void assume(struct k_work *work) { (void)work; heard_by_right(cuts); }
static K_WORK_DELAYABLE_DEFINE(assume_work, assume);
static bool to_right(struct bt_conn *conn) {
    struct bt_conn_info info;
    return !bt_conn_get_info(conn, &info) && info.role == BT_CONN_ROLE_CENTRAL;
}
static void link_up(struct bt_conn *conn, uint8_t error) {
    if (!error && to_right(conn)) k_work_reschedule(&assume_work, K_MSEC(HEARS_AT_LAST_MS));
}
static void link_down(struct bt_conn *conn, uint8_t reason) {
    (void)reason;
    if (!to_right(conn)) return;
    k_work_cancel_delayable(&assume_work);
    unsigned key = irq_lock();
    hears = false; ++cuts;
    irq_unlock(key);
    flan_sync_touch();
}
BT_CONN_CB_DEFINE(flan_sync_link) = {.connected = link_up, .disconnected = link_down};
static bool transmit(struct flan_wire wire, bool pressed) {
    struct zmk_behavior_binding binding = {.behavior_dev = DEVICE_DT_NAME(DT_DRV_INST(0)), .param1 = wire.param1, .param2 = wire.param2};
    struct zmk_behavior_binding_event event = {.position = wire.position, .timestamp = k_uptime_get()};
    return zmk_split_central_invoke_behavior(0, &binding, event, pressed) == 0;
}
static void send(struct k_work *work);
static K_WORK_DELAYABLE_DEFINE(send_work, send);
void flan_sync_publish_feed(struct flan_feed food) {
    unsigned key=irq_lock();
    bool changed=food.ms!=food_current.ms || food.word!=food_current.word;
    food_current=food;
    irq_unlock(key);
    if (changed) flan_sync_touch();
}
/* The keymap and the snapshot sender run on the system queue. */
static void send(struct k_work *work) {
    (void)work;
    uint32_t now = k_uptime_get_32();
    static uint8_t cut;
    unsigned lock = irq_lock();
    bool link = hears, again = cut != cuts;
    cut = cuts;
    irq_unlock(lock);
    /* A right half that comes back knows nothing, however soon it does. */
    if (again) { linked = status_told = heat_told = food_told = game_held_told = false; copying = COPY_NONE; }
    bool active = zmk_activity_get_state() == ZMK_ACTIVITY_ACTIVE;
    bool resting = !active || (zmk_battery_state_of_charge() < 10 && !zmk_usb_is_powered());
    if (resting) toss_waiting = false;
    else if (!toss_waiting) {
        toss_due = now + flan_toss_gap(now ^ (uint32_t)current.hand[0] << 10 ^ current.hand[1], true);
        toss_waiting = true;
    } else if ((int32_t)(now - toss_due) >= 0) {
        current.toss = (current.toss + 1) & 7;
        toss_due = now + flan_toss_gap(now ^ current.toss, false);
    }
    struct flan_link tell = {.design = flan_design_current(), .right = flan_design_peer(), .built = CONFIG_FLAN_DISPLAY_PEER_DESIGN};
    const struct flan_world *world = flan_view_world();
    bool shown = link && tell.right == FLAN_LIFE_DESIGN;
    if (!shown) copying = COPY_NONE;
    else if (copying == COPY_NONE && (!begun || !linked || !(sent.life & FLAN_LIFE_RIGHT) || (resting && !(sent.life & FLAN_LIFE_REST)) ||
                                     (!resting && now - copy_ms >= COPY_EVERY_MS))) {
        copying = COPY_HOLDING; copy_seen = world->copies; hold_ms = now;
    }
    current.life = flan_life_flags(&tell, copying != COPY_NONE, resting);
    bool selection = !begun || again || link != linked || memcmp(&tell, &told, sizeof(tell)) != 0;
    /* A lost change must not leave a sleeping panel behind. Repeat once,
     * coalescing with ordinary snapshots and superseding any older selection. */
    bool news = selection || (repeat_design && now - sent.ms >= DESIGN_REPEAT_MS);
    uint32_t wait = news ? 0 : flan_sync_wait(&sent, &current, now);
    /* At rest the last message stands: nothing is repeated until something changes. */
    bool said = !news && resting && current.hand[0] == sent.hand[0] && current.hand[1] == sent.hand[1] &&
                current.toss == sent.toss && current.life == sent.life;
    if (said) wait = FLAN_SYNC_QUIET_MS;
    if (!wait && !said) {
        repeat_design = IS_ENABLED(CONFIG_FLAN_DISPLAY_DESIGN_KEY) && link && selection;
        unsigned key = irq_lock();
        sent = current; sent.ms = now; told = tell; linked = link; begun = true;
        irq_unlock(key);
        if (link) transmit(flan_sync_pack(&sent, &tell), true);
        flan_display_changed();
        wait = FLAN_SYNC_QUIET_MS;
    }
    uint32_t status = flan_status_local(), keys = flan_keys_local();
    if (!link) status_told = false;
    else if (!status_told || status != status_sent || keys != keys_sent) {
        /* Only gaze changed? Coalesce a burst to the panel cadence. Mode,
         * modifiers and power always go through immediately. */
        uint32_t gap = now-gaze_ms;
        if(status_told && status==status_sent && !((keys^keys_sent)&~0xff00u) && gap<125){
            wait=MIN(wait,125-gap);
        }else if(transmit((struct flan_wire){.param1 = status, .param2 = keys, .position = FLAN_ROUTE_POSITION}, false)){
            if((keys^keys_sent)&0xff00u)gaze_ms=now;
            status_sent = status; keys_sent = keys; status_told = true;
        }else if(active)wait=MIN(wait,125u);
    }
    /* Send one complete snapshot on entry/reconnection, then at most once every 250 ms.
     * Only the right display running the two-hand map consumes it. */
    if (!link || tell.right != FLAN_HEAT || tell.design == FLAN_HEAT) heat_told = false;
    else {
        struct flan_heat_map heat = flan_heat_local();
        if (!heat_told || memcmp(&heat,&heat_sent,sizeof(heat)) != 0 || (active && now-heat_ms>=4000)) {
            uint32_t age = now - heat_ms;
            if (!heat_told || age >= 250) {
                transmit((struct flan_wire){heat.word[0],heat.word[1],FLAN_HEAT_POSITION},false);
                heat_sent = heat; heat_ms = now; heat_told = true;
            } else wait = MIN(wait,250-age);
        }
    }
    /* A food event is authoritative on the left. Repeat its tiny snapshot only while
     * it remains visible, so a lost event can recover without retransmitting frames. */
    lock = irq_lock();
    struct flan_feed food = food_current;
    bool feeding = link && tell.design == FLAN_AQUARIUM && tell.right == FLAN_AQUARIUM &&
                   flan_feed_alive(food,now);
    irq_unlock(lock);
    if (!feeding) food_told = false;
    else if (!food_told || food.ms != food_sent.ms || food.word != food_sent.word || now-food_ms >= 4000) {
        transmit((struct flan_wire){food.ms,food.word,FLAN_FEED_POSITION},false);
        food_sent=food;food_ms=now;food_told=true;
    }
    /* One habitat part per display-thread admission. Only successful transport enqueue
     * commits it there; failure keeps the immutable offer for a later retry. */
    lock=irq_lock();bool habitat_pending=scene_out.state==1;
    struct flan_wire habitat_wire=scene_out.wire;irq_unlock(lock);
    if(habitat_pending){
        bool accepted=link&&transmit(habitat_wire,false);
        lock=irq_lock();scene_out.state=accepted?2:3;irq_unlock(lock);
        flan_display_changed();
    }
    /* GLOBAL behavior delivery can drop a release under backpressure. Reconcile solo-right
     * controls while held, then repeat zero once; no recurrent traffic when every key is up. */
    uint16_t game_held=flan_game_control_held();
    bool solo_game=link&&flan_design_is_game(tell.right)&&tell.design!=tell.right;
    if(!solo_game){game_held_told=false;game_release_copies=0;}
    else if(!game_held_told||game_held!=game_held_sent||((game_held||game_release_copies)&&now-game_held_ms>=250)) {
        if(transmit((struct flan_wire){now,game_held|((uint32_t)tell.right<<11)|(1u<<16),FLAN_GAME_HELD_POSITION},false)) {
            if(!game_held&&game_held_sent)game_release_copies=2;
            if(game_release_copies)--game_release_copies;
            game_held_sent=game_held;game_held_ms=now;game_held_told=true;
        }
    }
    bool busy = copying != COPY_NONE;
    if (copying == COPY_HOLDING) {
        /* The display's thread takes the copy at the tick the sowing stops; then it can be sent. */
        if (world->copies != copy_seen) { copying = COPY_SENDING; copy_stage = 0; part_ms = now - COPY_PART_MS; }
        else if (now - hold_ms > COPY_WAIT_MS) { copying = COPY_NONE; copy_ms = now - COPY_EVERY_MS + 30000; }
        else flan_display_changed();
    }
    if (copying == COPY_SENDING && now - part_ms >= COPY_PART_MS) {
        transmit(flan_world_send(world, copy_stage++), false); part_ms = now;
        if (copy_stage == FLAN_COPY_STEPS) { copying = COPY_NONE; copy_ms = now; }
    }
    /* At rest only a visible portion is repeated; while active, check the link each second. */
    /* Once more after a copy, so the sowing goes on. */
    if (busy) k_work_reschedule(&send_work, K_MSEC(100));
    else if (repeat_design) k_work_reschedule(&send_work, K_MSEC(MIN(wait, DESIGN_REPEAT_MS - (now - sent.ms))));
    else if(solo_game&&(game_held||game_release_copies))k_work_reschedule(&send_work,K_MSEC(250));
    else if (active) k_work_reschedule(&send_work, K_MSEC(MIN(wait, 1000)));
    else if (feeding) k_work_reschedule(&send_work, K_MSEC(flan_feed_wait(food,now,food_ms)));
}
bool flan_sync_pair(void) { return flan_design_current()==flan_design_peer(); }
void flan_sync_pressed(unsigned hand) { current.hand[hand & 1] = (current.hand[hand & 1] + 1) & 1023; }
void flan_sync_touch(void) { k_work_reschedule(&send_work, K_NO_WAIT); }
uint8_t flan_sync_state(struct flan_sync *message, uint32_t *clock, bool *awake) {
    unsigned key = irq_lock();
    *message = sent;
    message->peer_design = told.right;
    bool shown = begun, same = linked && told.design == told.right;
    irq_unlock(key);
    *clock = 0; *awake = false;
    return !shown ? 0 : same ? 2 : 1;
}
#if IS_ENABLED(CONFIG_FLAN_DISPLAY_TOSS_KEY)
/* The serial both panels draw from: the same press, the same act. */
static int toss(struct zmk_behavior_binding *binding, struct zmk_behavior_binding_event event) {
    (void)binding; (void)event;
    current.toss = (current.toss + 1) & 7;
    /* The one it would have thrown by itself waits its full turn after this. */
    toss_due = k_uptime_get_32() + flan_toss_gap((uint32_t)event.timestamp ^ current.toss, false);
    toss_waiting = true;
    flan_sync_touch();
    return ZMK_BEHAVIOR_OPAQUE;
}
static int toss_released(struct zmk_behavior_binding *binding, struct zmk_behavior_binding_event event) {
    (void)binding; (void)event;
    return ZMK_BEHAVIOR_OPAQUE;
}
static const struct behavior_driver_api toss_api = {.binding_pressed = toss, .binding_released = toss_released};
BEHAVIOR_DT_DEFINE(DT_COMPAT_GET_ANY_STATUS_OKAY(flan_display_toss), NULL, NULL, NULL, NULL, POST_KERNEL,
                   CONFIG_KERNEL_INIT_PRIORITY_DEFAULT, &toss_api);
#endif
/* The left half only names this behavior; the split runs it on the right. */
static int pressed(struct zmk_behavior_binding *binding, struct zmk_behavior_binding_event event) {
    (void)binding; (void)event;
    return ZMK_BEHAVIOR_OPAQUE;
}
static int released(struct zmk_behavior_binding *binding, struct zmk_behavior_binding_event event) {
    (void)binding; (void)event;
    return ZMK_BEHAVIOR_OPAQUE;
}
#else
#include <zmk/split/bluetooth/peripheral.h>

static struct { struct flan_wire wire; uint32_t at; } inbox;
static struct flan_sync received;
static struct flan_link link;
bool flan_sync_pair(void) { unsigned key=irq_lock();bool same=link.design==link.right;irq_unlock(key);return same; }
static uint32_t offset, heard_ms;
static bool heard;
static uint32_t status, status_keys;
static bool status_heard;
static struct flan_feed peer_food;
struct flan_feed flan_sync_feed(void) {
    unsigned key=irq_lock();struct flan_feed result=peer_food;irq_unlock(key);
    return zmk_split_bt_peripheral_is_connected()?result:(struct flan_feed){0};
}
static struct flan_heat_map peer_heat;
struct flan_heat_map flan_sync_heat(void) {
    unsigned key = irq_lock();
    struct flan_heat_map result = peer_heat;
    irq_unlock(key);
    return zmk_split_bt_peripheral_is_connected() ? result : (struct flan_heat_map){0};
}

/* When the left half stops sending, this half's display goes back to its own state. */
static void expire(struct k_work *work) { (void)work; flan_display_changed(); }
static K_WORK_DELAYABLE_DEFINE(expire_work, expire);
static void take(struct k_work *work) {
    (void)work;
    unsigned key = irq_lock();
    struct flan_wire wire = inbox.wire; uint32_t at = inbox.at;
    irq_unlock(key);
    struct flan_sync message; struct flan_link tell;
    flan_sync_unpack(wire, &message, &tell);
    key = irq_lock();
    offset = heard ? flan_clock_offset(offset, message.ms - at) : message.ms - at;
    received = message; link = tell; heard_ms = at; heard = true;
    irq_unlock(key);
    k_work_reschedule(&expire_work, K_MSEC(FLAN_SYNC_STALE_MS + 100));
    flan_display_changed();
}
static K_WORK_DEFINE(take_work, take);
/* Apply the absolute selection before the display queue reads the rest. */
static int pressed(struct zmk_behavior_binding *binding, struct zmk_behavior_binding_event event) {
    struct flan_wire wire = {.param1 = binding->param1, .param2 = binding->param2, .position = (uint8_t)event.position};
    struct flan_sync message; struct flan_link tell;
    flan_sync_unpack(wire, &message, &tell);
    flan_design_adopt(tell.right, tell.built);
    unsigned key = irq_lock();
    inbox.wire = wire; inbox.at = k_uptime_get_32();
    irq_unlock(key);
    k_work_submit(&take_work);
    return ZMK_BEHAVIOR_OPAQUE;
}
/* A part of the automaton's world. The display's thread lives on from the copy once it is whole. */
static int released(struct zmk_behavior_binding *binding, struct zmk_behavior_binding_event event) {
    struct flan_wire wire = {.param1 = binding->param1, .param2 = binding->param2, .position = (uint8_t)event.position};
    if (scene_position(wire.position)) { scene_incoming(wire); return ZMK_BEHAVIOR_OPAQUE; }
    if (wire.position == FLAN_FEED_POSITION) {
        unsigned key=irq_lock();peer_food=(struct flan_feed){wire.param1,wire.param2};irq_unlock(key);
        flan_display_changed();return ZMK_BEHAVIOR_OPAQUE;
    }
    if (wire.position == FLAN_HEAT_POSITION) {
        unsigned key = irq_lock();
        peer_heat = (struct flan_heat_map){{wire.param1,wire.param2}};
        irq_unlock(key);
        flan_display_changed();
        return ZMK_BEHAVIOR_OPAQUE;
    }
    if (wire.position == FLAN_ROUTE_POSITION) {
        unsigned key = irq_lock();
        status = wire.param1; status_keys = wire.param2; status_heard = true;
        irq_unlock(key);
        flan_display_changed();
        return ZMK_BEHAVIOR_OPAQUE;
    }
    flan_world_take(flan_view_world(), wire);
    if (wire.position == FLAN_COPY_END) flan_display_changed();
    return ZMK_BEHAVIOR_OPAQUE;
}
void flan_sync_pressed(unsigned hand) { (void)hand; }
void flan_sync_touch(void) {}
struct flan_route flan_sync_route(uint8_t *modifiers, uint8_t *windows, uint32_t *keys) {
    unsigned key = irq_lock();
    if (!zmk_split_bt_peripheral_is_connected()) status_heard = false;
    uint32_t told = status, told_keys = status_keys; bool heard = status_heard;
    irq_unlock(key);
    *modifiers = heard ? (uint8_t)(told >> 10) : 0; *windows = heard && told >> 18 & 1; *keys = heard ? told_keys : 0;
    return heard ? flan_route_unpack(told & 0x3ff) : flan_route_unknown();
}
uint8_t flan_sync_state(struct flan_sync *message, uint32_t *clock, bool *awake) {
    unsigned key = irq_lock();
    *message = received; *clock = offset;
    struct flan_link tell = link; uint32_t at = heard_ms; bool any = heard;
    irq_unlock(key);
    *awake = false;
    /* A link that dropped starts again from the first message after it returns. */
    if (!zmk_split_bt_peripheral_is_connected()) { unsigned lock = irq_lock(); heard = false; peer_heat = (struct flan_heat_map){0}; peer_food = (struct flan_feed){0}; irq_unlock(lock); return 0; }
    if (!any) return 0;
    message->peer_design = tell.design;
    *awake = !(message->life & FLAN_LIFE_REST) && k_uptime_get_32() - at < FLAN_SYNC_STALE_MS;
    uint8_t mine = flan_design_current();
    return tell.design == mine && tell.right == mine ? 2 : 1;
}
#endif
static const struct behavior_driver_api api = {.binding_pressed = pressed, .binding_released = released};
BEHAVIOR_DT_INST_DEFINE(0, NULL, NULL, NULL, NULL, POST_KERNEL, CONFIG_KERNEL_INIT_PRIORITY_DEFAULT, &api);
