/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdbool.h>
#include <stdint.h>
#include "duo.h"
#include "life.h"
#include "cell.h"
#include "header.h"
#include "sand.h"
#include "pinball.h"
#include "panoramas.h"
#include "otter_native.h"
#include "scene_clock.h"
#include "habitat_link.h"
#include "game_runtime.h"

#define FLAN_FRAME_BYTES 1360
#define FLAN_HISTORY 32
#define FLAN_HISTORY_MS 2000
#define FLAN_LAYER_SLOTS 8
/* A keyboard keeps its choice by number, so numbers are never reassigned: 17 and 18 have no design. */
enum flan_design { FLAN_BONGO, FLAN_FIELD, FLAN_LUNA, FLAN_MAGI, FLAN_BUNNY,
    FLAN_LIFE, FLAN_FROG, FLAN_SONAR, FLAN_TOPO, FLAN_TIDES, FLAN_AQUARIUM, FLAN_PLASMA,
    FLAN_EYES, FLAN_SEESAW, FLAN_HEAT, FLAN_CITY, FLAN_SOLID, FLAN_UNUSED_17, FLAN_UNUSED_18,
    FLAN_ORBIT, FLAN_FOREST, FLAN_EXPRESS, FLAN_ABYSS, FLAN_NUTRIA, FLAN_CANALS, FLAN_PARADISE, FLAN_SNAKE, FLAN_ARKANOID, FLAN_PONG, FLAN_ALLEY, FLAN_RIDE, FLAN_ALLEY_MX, FLAN_FRACTALS, FLAN_DESIGN_COUNT };
static inline bool flan_design_is_game(unsigned id) { return id >= FLAN_SNAKE && id <= FLAN_PONG; }
static inline bool flan_design_is_habitat(unsigned id) { return (id >= FLAN_ORBIT && id <= FLAN_PARADISE) || id == FLAN_ALLEY || id == FLAN_RIDE || id == FLAN_ALLEY_MX || id == FLAN_TIDES; }
/* The same animal from above and from the waterline: one engine, two drawings. */
static inline bool flan_design_is_otter(unsigned id) { return id == FLAN_NUTRIA || id == FLAN_TIDES; }
static inline unsigned flan_habitat_study(unsigned id) {
    static const uint8_t study[] = {0,1,2,3,17,36,38};
    return id == FLAN_ALLEY_MX ? 44 : id == FLAN_RIDE ? 43 : id == FLAN_ALLEY ? 42 : id >= FLAN_ORBIT && id <= FLAN_PARADISE ? study[id-FLAN_ORBIT] : 0;
}
_Static_assert(FLAN_LIFE == FLAN_LIFE_DESIGN, "duo.h names the automaton's place in the catalog");
enum flan_activity { FLAN_ACTIVE, FLAN_ECO, FLAN_STANDBY, FLAN_LOW_CELL };
static inline unsigned flan_activity_mode(unsigned battery,bool usb,bool active,uint32_t idle){
    return !usb&&battery<10?FLAN_LOW_CELL:!active?FLAN_STANDBY:idle>=8000?FLAN_ECO:FLAN_ACTIVE;
}
/* Values are local to this half; no display-specific radio traffic. */
struct flan_heat_map { uint32_t word[2]; };
/* Two words carry the other hand in one split message. Each group of nine uses
 * three bits per key, preserving all five shading thresholds of the local map. */
static inline unsigned flan_peer_level(const struct flan_heat_map *map, int i) {
    return ((map->word[i/9] >> (3*(i%9))) & 7u)*2u;
}
struct flan_input {
    uint8_t side, battery, usb, ble, profile, bonded, connected, layer, link;
    uint8_t wpm, dark, active, design, modifiers;
    /* 0: this half knows only itself. 1: it has the left half's messages (duo.h). 2: and the other
     * half shows this same design, so a scene may span both displays. */
    uint8_t shared;
    /* enum flan_cell_state: a charge that stopped, or an empty cell about to turn the half off. */
    uint8_t cell;
    /* For the header (header.h): whether `battery` is the cell's level, whether a charge runs (on USB,
     * deduced: flan_input_usb_cell), whether the level is printed, and the way to the computer as
     * this half knows it. */
    uint8_t battery_known, charging, show_percent;
    struct flan_route route;
    /* For the bottom band (header.h). The right half has these from the left. `modifiers` above are
     * the eight HID bits; `pending` the merged ones still to be used once; `locks` enum flan_lock. */
    uint8_t gui_windows, pending, locks, caps_word;
    /* The left's layer: whether it stays on by itself or waits for its one use (enum
     * flan_layer_mark), and the layout's base layer, the one shown outlined. */
    uint8_t layer_mark, layer_base;
    /* The short name of each layer, as the configuration names them; empty: the layout's own. */
    char layer_names[FLAN_LAYER_SLOTS][6];
    uint8_t paw, keymap, pet_stage, pet_command, game_pair;
    uint32_t pet_command_serial;
    /* What this half's battery sensor last read, in millivolts; 0 when unknown. */
    uint16_t millivolts;
    uint32_t keys;
    /* The heat map: presses of each of this half's 18 keys, 0-15, and the last one pressed (255: none).
     * Eyes instead receives the last physical slot across both hands. */
    uint8_t heat[18], last_key;
    struct flan_heat_map peer_heat;
    /* The latest message, when shared, and the shared clock less this half's own. */
    struct flan_sync sync;
    uint32_t clock;
    struct flan_feed feed; /* authoritative shared portion, when supplied by the peer */
    /* Filled by flan_display_step for the scenes, never by the adapter: the WPM every two seconds
     * for the last minute, oldest first, and the highest WPM since the half started. */
    uint8_t history[FLAN_HISTORY], history_len, peak;
};
/* On USB the sensor reads the charger's output, not the cell: the cell's level and a running charge
 * are deduced from it (cell.h). Without USB the reading is the cell, and `battery` its level on ZMK's curve. */
static inline void flan_input_usb_cell(struct flan_input *s) {
    if (!s->usb || !s->millivolts) return;
    s->battery = flan_cell_usb_level(s->millivolts);
    s->battery_known = 1;
    s->charging = flan_cell_usb_charging(s->millivolts, s->cell);
}
/* A common 4x12 physical grid plus six thumb positions. No keycodes.
 * The shorter boards omit the outside columns and/or the number row. */
static inline uint8_t flan_gaze_slot(unsigned pos, unsigned count) {
    if (pos >= count) return 255;
    if (pos >= count-6) return 54-count+pos;
    unsigned width = count == 42 || count == 54 ? 12 : 10;
    return (count <= 42 ? 12 : 0) + 12*(pos/width) + pos%width + (width==10);
}
/* Project the stagger from design/layout.json. A thumb is below the
 * bottom row and the innermost thumb reaches farther towards the split. */
static inline void flan_gaze_target(unsigned slot, int *x, int *y) {
    if (slot >= 48) {
        unsigned thumb = slot < 51 ? slot-48 : 53-slot;
        *x = (slot<51?-1:1)*(6-2*(int)thumb);
        *y = 16+2*(int)thumb;
    } else {
        unsigned col = slot%12, outer = col<6?col:11-col;
        static const int8_t stagger[] = {3,4,0,-2,0,1};
        *x = (col<6?-1:1)*(12-2*(int)outer);
        *y = (int)(slot/12)*8-16+stagger[outer];
    }
}
/* A key of a Flan of `keys` keys (36, 42, 46 or 54) as the position of the same key on Flan36, or 36 and up
 * for a key Flan36 does not have: the outer column and the number row (tools/keyboard_sizes.py). */
static inline unsigned flan_core_position(unsigned position, unsigned keys) {
    unsigned row, column;
    switch (keys) {
    case 42: if (position >= 36) return position - 6; row = position / 12; column = position % 12; break;
    case 46: return position < 10 ? 36 + position : position - 10;
    case 54: if (position < 12) return 36 + position; if (position >= 48) return position - 18;
        row = (position - 12) / 12; column = (position - 12) % 12; break;
    default: return position;
    }
    return column == 0 || column == 11 ? 36 + column : row * 10 + column - 1;
}
/* Which of a half's 18 keys a position of the 36-key layout is: three rows of five, then the
 * thumbs. -1 beyond the layout. */
static inline int flan_key_index(unsigned position, unsigned *side) {
    if (position >= 36) return -1;
    if (position >= 30) { *side = position >= 33; return (int)(15 + (position - 30) % 3); }
    *side = position % 10 >= 5;
    return (int)(position / 10 * 5 + position % 5);
}
/* A key's share of the most used one, 1-15; 0 while it has not been pressed. */
static inline uint8_t flan_heat_level(unsigned count, unsigned most) {
    return count ? (uint8_t)(1 + count * 14 / (most ? most : 1)) : 0;
}
/* With USB power the sensor reads the charger's output, so the right half's scenes print that
 * voltage, "4.18V"; empty without USB or a reading. */
void flan_usb_label(const struct flan_input *, char out[16]);
/* Pet and sonar readouts below the scene. */
#define FLAN_METRIC_Y 127
/* The WPM of the last minute as a line in the box (x, y, w, h), the newest at the right, scaled to
 * the highest WPM seen; a dotted floor under it. */
void flan_sparkline(uint8_t *frame, const struct flan_input *, int x, int y, int w, int h, int ink);
/* The header for this state (header.h). */
struct flan_header flan_header_of(const struct flan_input *);
/* Over any design: what to do about the cell, when there is something to do. */
void flan_cell_notice(uint8_t *frame, const struct flan_input *);
/* The layer's short name: the configuration's, or the layout's own. */
static inline const char *flan_layer_label(const struct flan_input *s) {
    if (s->layer < FLAN_LAYER_SLOTS && s->layer_names[s->layer][0]) return s->layer_names[s->layer];
    static const char *const eduarbo[] = {"MAC","WIN","FN","CFG","SYM","GAME"}, *const others[] = {"BASE","NUM","SYM","SET"};
    return s->keymap == 1 ? eduarbo[s->layer % 6] : others[s->layer % 4];
}
/* The bottom band for this state (header.h): the left's layer, or the keys the right shows. */
struct flan_keys flan_keys_of(const struct flan_input *);
struct flan_layer flan_layer_of(const struct flan_input *);
/* Per-display motion. A burst can steer a moving feature or start an effect. Once started, an
 * echo, hop, firework or milestone keeps its origin and plays to its end. */
struct flan_motion {
    uint32_t drive_ms, event_age, travel_q8;
    uint16_t tap_age;
    uint8_t origin, level, meter, tilt, paw, strike, feed_mask;
    int8_t x, y;
};
/* The decoded sprites and the transformed mesh never coexist. Their workspace belongs to the
 * display, keeping geometry and sprite decoding off the render call stack. */
struct flan_mesh;
struct flan_stage {
    int yaw, tilt, pitch;       /* of 256 to the turn */
    int azimuth;                /* where the camera stands round the stage */
    int bob, scale;             /* model units (64 to the solid's radius); scale of 256 */
    int cx, cy, focal, dist;    /* where the solid's centre falls, the lens, the camera's distance */
    int floor;                  /* the stage's height */
    int light[3], half[3];      /* towards the light, and halfway to the camera: world, of 256 */
    int sun[3];                 /* where shadows are cast from */
    int ambient, diffuse, gloss;
    int top, bottom;
    struct flan_mesh *mesh;          /* the corners, turned and placed */
};
struct flan_mesh {
    struct flan_stage stage;
    int16_t hx[24], hy[24];
    int8_t vertices[80][3], depth[66];
    uint8_t order[66], blend[FLAN_FRAME_BYTES];
};
/* The cat's sprite and what its typing has set going (bongo-cat.h). Times are shared milliseconds. */
struct flan_bongo {
    uint8_t pixels[512];
    uint32_t hit_ms[2];          /* each paw's last key */
    uint16_t hand[2];            /* the keys each hand had typed, as the messages count them */
    uint32_t on_ms, off_ms;      /* the shades came down; they began to leave */
    uint32_t word_ms[2];         /* the last letter of the sound written on each side */
    uint16_t heat, run;          /* keys, decaying over about a second (of 256); keys since the last pause */
    uint8_t worn, bursts, last;  /* shades: 0 off, 1 on, 2 leaving, 3 leaving after the last key; their count; the last paw */
    uint8_t side, word[2], fast[2];  /* the side being written; letters and loudness of each side's sound */
};
struct flan_scene_state {
    struct flan_motion motion;
    union { uint8_t sprite[512]; struct flan_bongo bongo; struct flan_mesh mesh; struct flan_sand sand; struct flan_pinball pinball; struct flan_panorama panorama; struct flan_otter nutria; struct gr_runtime game; } art;
};
/* Habitat models stay in scene.art; this bounded session owns their wire history.
 * All fields are display-thread owned, including the ingress FIFO. */
struct flan_habitat_session {
    struct flan_habitat_tx tx;
    struct flan_habitat_rx rx;
    struct flan_wire inbox[16];
    uint32_t seq, keys, offered_keys, desired_keys, desired_word, accepted_word;
    uint32_t last_input_wall, last_copy_wall, last_part_wall, activity_world, latest_world;
    uint32_t desired_command_serial, command_serial, offered_command_serial;
    uint8_t design, epoch, tx_step, head, count, desired_command, failures;
    uint8_t copies;     /* whole copies still to send to a right half that joined */
    /* `ready`: this half draws its part of the pair. The left always does; the right, from its
     * first whole copy. `failed`: something was missed and the next copy will put it right. */
    bool configured, combo, authority, ready, dirty, need_snapshot, offered, failed;
    bool powered, sleeping, was_active;
};

struct flan_display {
    uint8_t image[8 + FLAN_FRAME_BYTES], scratch[FLAN_FRAME_BYTES];
    struct flan_input previous;
    uint32_t last_ms, drawn_ms, press_ms, feed_ms, phase_ms, activity_ms;
    uint32_t renders, changes, generation;
    /* The WPM over time (flan_input.history): when the last sample was taken. */
    uint32_t sampled_ms, event_ms, tap_ms, local_press_ms;
    /* Shared scenes: what the messages add up to, and the automaton's world. */
    struct flan_duo duo;
    struct flan_world world;
    struct flan_scene_state scene;
    struct flan_scene_clock habitat_clock;
    struct flan_habitat_session habitat;
    uint16_t next_ms;
    uint8_t first_row, last_row, mode, marine_mask;
    bool initialized, running, changed, game_dirty;
};
/* Zero-initialize once. Returns the next animation delay, or zero to stop. */
uint16_t flan_display_step(struct flan_display *, const struct flan_input *, uint32_t now);
void flan_display_suspend(struct flan_display *, uint32_t now);
/* Owner-thread API. Peek is immutable until commit; false acceptance retries the same wire.
 * Receive accepts into a bounded FIFO, drained after the next step selects its design. */
bool flan_display_habitat_peek(struct flan_display *, uint32_t now, struct flan_wire *);
void flan_display_habitat_commit(struct flan_display *, uint32_t now, bool accepted);
bool flan_display_habitat_receive(struct flan_display *, struct flan_wire, uint32_t now);
void flan_display_habitat_abort(struct flan_display *, uint32_t now);
/* Scene state and drawing workspace belong to this half. duo is NULL when it has no split data. */
void flan_display_render(uint8_t *frame, const struct flan_input *, uint32_t phase,
                         uint32_t key_age, uint32_t feed_age, const struct flan_world *world, uint8_t marine_mask,
                         const struct flan_duo *duo, uint32_t now, struct flan_scene_state *scene);
