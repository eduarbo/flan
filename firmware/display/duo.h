/* SPDX-License-Identifier: GPL-3.0-or-later */
/* What the two halves share about their displays. The left half knows both hands; from time to
 * time it puts that in one small message. Both halves act on the same messages, by the clock the
 * messages carry, so a scene that spans the two displays is drawn the same on each side without
 * either knowing what the other draws. */
#pragma once
#include <stdbool.h>
#include <stdint.h>

/* Adjacent viewports: physical bezel spacing must never hide part of the shared scene. */
#define FLAN_FEED_MS 40000u /* one portion, pursuit, sinking and settling */
#define FLAN_WORLD 136
static inline int flan_world_x(unsigned side) { return side ? 68 : 0; }
static inline int flan_world_center(unsigned side) { return flan_world_x(side) + 34; }

struct flan_sync {
    uint32_t ms;        /* the left half's clock when it wrote this: the clock both share */
    uint16_t hand[2];   /* key presses of the left and the right hand so far, wrapping at 1024 */
    uint8_t toss;       /* sticks thrown so far, wrapping at 8 */
    uint8_t life;       /* FLAN_LIFE_*: what the automaton is to do (life.h) */
};
#define FLAN_LIFE_LEFT 1    /* the left display shows the automaton: its land lives */
#define FLAN_LIFE_RIGHT 2   /* and the right one */
#define FLAN_LIFE_HOLD 4    /* keys sow nothing: the left half is sending the world to the right */
#define FLAN_LIFE_REST 8    /* the keyboard is idle: one generation every two seconds */
/* The automaton's place in the catalog (enum flan_design). */
#define FLAN_LIFE_DESIGN 5
struct flan_duo {
    struct flan_sync last;
    bool started;
    uint8_t marine_mask;             /* aquarium admissions at last.ms; occupies alignment padding */
    uint16_t load[2];                 /* recent presses of each hand, fading: which works more */
    uint8_t typed; uint32_t typed_ms; /* the hand that typed last, and when */
    uint32_t scene_ms, active_ms, drive_ms, launch_ms, otter_ms; /* continuous scene and typing clocks at the last burst */
    uint8_t fed, feed_mask; uint32_t fed_ms; /* fed half and fish present when this portion fell */
    uint8_t home;                     /* the half the pet rests on: the one in less use */
    int16_t walk_from, walk_to; uint32_t walk_ms;
    int16_t toss_from; uint32_t toss_ms; bool tossed;
};
/* A complete food event survives skipped/coalesced activity messages. */
struct flan_feed { uint32_t ms,word; };
#define FLAN_FEED_VALID (1u << 31)
static inline struct flan_feed flan_feed_of(const struct flan_duo *d) {
    return (struct flan_feed){d->fed_ms,FLAN_FEED_VALID | (d->fed & 1u) | (uint32_t)d->feed_mask << 1};
}
static inline bool flan_feed_alive(struct flan_feed f,uint32_t now) {
    return (f.word & FLAN_FEED_VALID) && now-f.ms < FLAN_FEED_MS;
}
/* After a send: wake for the next snapshot or the portion's expiry, never spin at rest. */
static inline uint32_t flan_feed_wait(struct flan_feed f,uint32_t now,uint32_t sent) {
    uint32_t left=FLAN_FEED_MS-(now-f.ms),repeat=4000u-(now-sent);
    return left<repeat?left:repeat;
}
static inline void flan_feed_restore(struct flan_duo *d, struct flan_feed f) {
    if (!(f.word & FLAN_FEED_VALID)) return;
    d->fed_ms=f.ms; d->fed=f.word & 1u; d->feed_mask=(uint8_t)(f.word >> 1 & 255u);
}
struct flan_pet_place {
    int x;              /* centre of the pet, in world pixels */
    uint8_t pose;       /* 0 rests, 1 walks, 2 runs */
    bool left;          /* faces the left display */
    bool stick, carrying; int stick_x, stick_y;
};
/* What the left half tells of the displays themselves. Nothing comes back from the right, so the
 * left takes it to show the design it was built with, moved on by each design key it passed on. */
struct flan_link {
    uint8_t design;     /* what the left display shows */
    uint8_t right;      /* what the left takes the right display to show */
    uint8_t built;      /* the design the left's firmware says the right was built with */
};
/* What the automaton is to do, from the designs of the two displays. */
static inline uint8_t flan_life_flags(const struct flan_link *l, bool hold, bool rest) {
    return (uint8_t)((l->design == FLAN_LIFE_DESIGN ? FLAN_LIFE_LEFT : 0) | (l->right == FLAN_LIFE_DESIGN ? FLAN_LIFE_RIGHT : 0) |
                     (hold ? FLAN_LIFE_HOLD : 0) | (rest ? FLAN_LIFE_REST : 0));
}
/* On the radio a message is the two parameters and the position of a behavior that the split runs
 * on the right half; ZMK's split carries the position in a byte. Pressed, it is this: 32 bits of
 * clock; then the hands, the left's design (five bits), hold, sticks, rest and the high bits of the
 * design the right was built with; in the position, the right's design and the low bits of that.
 * Released, it is a part of the automaton's world (life.h) or the route and keys (sync_zmk.c). */
struct flan_wire { uint32_t param1, param2; uint8_t position; };
static inline struct flan_wire flan_sync_pack(const struct flan_sync *m, const struct flan_link *l) {
    return (struct flan_wire){.param1 = m->ms,
        .param2 = (m->hand[0] & 1023u) | (m->hand[1] & 1023u) << 10 | (l->design & 31u) << 20 |
                  (m->life & FLAN_LIFE_HOLD ? 1u << 25 : 0) | (m->toss & 7u) << 26 |
                  (m->life & FLAN_LIFE_REST ? 1u << 29 : 0) | (uint32_t)(l->built >> 3 & 3u) << 30,
        .position = (uint8_t)((l->right & 31) | (l->built & 7) << 5)};
}
static inline void flan_sync_unpack(struct flan_wire w, struct flan_sync *m, struct flan_link *l) {
    *l = (struct flan_link){.design = (uint8_t)(w.param2 >> 20 & 31), .right = (uint8_t)(w.position & 31),
        .built = (uint8_t)(w.position >> 5 | (w.param2 >> 30) << 3)};
    *m = (struct flan_sync){.ms = w.param1, .hand = {(uint16_t)(w.param2 & 1023), (uint16_t)(w.param2 >> 10 & 1023)},
        .toss = (uint8_t)(w.param2 >> 26 & 7), .life = flan_life_flags(l, w.param2 >> 25 & 1, w.param2 >> 29 & 1)};
}
/* When the next message is due: at once for a stick, a few times a second while the
 * hands type, and every few seconds otherwise so the right half keeps the clock. */
#define FLAN_SYNC_TYPING_MS 200
#define FLAN_SYNC_QUIET_MS 4000
/* The right half takes the left to have stopped when nothing has come for this long. */
#define FLAN_SYNC_STALE_MS 10000
static inline uint32_t flan_sync_wait(const struct flan_sync *sent, const struct flan_sync *current, uint32_t now) {
    if (current->toss != sent->toss || current->life != sent->life) return 0;
    uint32_t gap = current->hand[0] != sent->hand[0] || current->hand[1] != sent->hand[1] ? FLAN_SYNC_TYPING_MS : FLAN_SYNC_QUIET_MS;
    uint32_t since = now - sent->ms;
    return since >= gap ? 0 : gap - since;
}
/* The right half's clock is the left's less the time each message took to arrive, which varies.
 * The message that took least sets it; one far behind means the left started again; and it gives
 * way a millisecond per message, so the two crystals may drift. */
static inline uint32_t flan_clock_offset(uint32_t offset, uint32_t candidate) {
    int32_t ahead = (int32_t)(candidate - offset);
    return ahead > 0 || ahead < -400 ? candidate : ahead < 0 ? offset - 1 : offset;
}
void flan_duo_align(struct flan_duo *, uint32_t ms);
void flan_duo_apply(struct flan_duo *, const struct flan_sync *);
/* Share of recent presses made by the left hand, 0-100; 50 when neither has typed. */
unsigned flan_duo_share(const struct flan_duo *);
struct flan_pet_place flan_duo_pet(const struct flan_duo *, uint32_t now);
/* Time since a moment on the shared clock; zero if the moment is still ahead of this half. */
static inline uint32_t flan_since(uint32_t now, uint32_t then) { return now - then > 0x7fffffffu ? 0 : now - then; }

/* Both cameras preserve elapsed scene time, even at different drawing cadences. */
static inline uint32_t flan_duo_phase(const struct flan_duo *d, uint32_t now) {
    uint32_t age = flan_since(now, d->active_ms);
    return d->scene_ms + age;
}
static inline uint32_t flan_duo_drive(const struct flan_duo *d, uint32_t now) {
    uint32_t age = flan_since(now, d->typed_ms);
    return d->drive_ms + (age < 420 ? age : 420);
}
