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
    uint8_t toss;       /* surprises thrown so far, wrapping at 8 */
    uint8_t life;       /* FLAN_LIFE_*: what the automaton is to do (life.h) */
    uint8_t peer_design; /* local projection of flan_link, never added to the radio packet */
};
#define FLAN_LIFE_LEFT 1    /* the left display shows the automaton: its land lives */
#define FLAN_LIFE_RIGHT 2   /* and the right one */
#define FLAN_LIFE_HOLD 4    /* keys sow nothing: the left half is sending the world to the right */
#define FLAN_LIFE_REST 8    /* the keyboard is idle: one generation every two seconds */
/* The automaton's place in the catalog (enum flan_design). */
#define FLAN_LIFE_DESIGN 5
/* What the toss key sets off. A design owns up to four acts that belong to its own world, each with
 * its own length. Both halves derive the same ones from the same messages: the serial picks the
 * act, the message's clock places it. Kind 0 is the light one, and the only one that can run twice.
 * The serial moves by itself as well: the left half throws one now and then while the keyboard is in
 * use (flan_toss_gap), so the key only brings the next one sooner. */
#define FLAN_ACTS 4
struct flan_act {
    uint32_t ms;
    uint16_t kind:2, length:14;
    uint8_t seed;                     /* 0-127: what varies between two of a kind; the solid's and the fractal's next form; 1 for a pet's queued act */
    uint8_t from;                     /* where the pet stood, in world pixels, or for a queued act when it was called;
                                       * the solid's and the fractal's form before */
};
#define FLAN_CALL_UNIT 64u            /* that moment, in these many ms from the start of the act before it */
struct flan_duo {
    struct flan_sync last;
    uint8_t started:1;
    uint8_t marine_mask;             /* aquarium admissions at last.ms; occupies alignment padding */
    uint16_t load[2];                 /* recent presses of each hand, fading: which works more */
    uint8_t typed:1, fed:1;
    uint8_t feed_mask;
    uint8_t home:1, tempo:7;          /* resting half and recent typing surplus, in 10 ms units */
    uint8_t design;                   /* whose acts these are */
    uint32_t typed_ms;                /* when the hand last typed */
    uint32_t scene_ms, active_ms, drive_ms, launch_ms; /* continuous scene and typing clocks at the last burst */
    uint32_t fed_ms;                  /* fed half and fish present when this portion fell */
    uint8_t walk_from, walk_to;        /* 0..135 world pixels */
    uint8_t excursion, pace;           /* out-and-back run, pixels and px/s */
    uint32_t walk_ms;
    struct flan_act acts[FLAN_ACTS];  /* oldest first; length 0 is a free slot */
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
/* How long an act lasts; 0 past the last one of a design. */
unsigned flan_act_length(unsigned design, unsigned kind);
/* Pets, the solid and the fractal finish one before the next begins. */
bool flan_acts_queue(unsigned design);
/* Milliseconds into an act, or -1 when it has not begun or is over. */
static inline int flan_act_age(const struct flan_act *a, uint32_t now) {
    uint32_t age = now - a->ms;
    return age < a->length ? (int)age : -1;
}
/* The newest live act of this kind, or NULL. */
const struct flan_act *flan_act_find(const struct flan_duo *, unsigned kind, uint32_t now);
bool flan_acts_live(const struct flan_duo *, uint32_t now);
/* The oldest act not over, begun or not. */
const struct flan_act *flan_act_next(const struct flan_duo *, uint32_t now);
void flan_acts_clear(struct flan_duo *);
struct flan_pet_place {
    int x;                /* pet centre, in world pixels */
    uint8_t pose;         /* 0 rests, 1 walks, 2 runs */
    bool left;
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
                     (hold && l->right == FLAN_LIFE_DESIGN ? FLAN_LIFE_HOLD : 0) | (rest ? FLAN_LIFE_REST : 0));
}
/* On the radio a message is the two parameters and the position of a behavior that the split runs
 * on the right half; ZMK's split carries the position in a byte. Pressed, it is this: 32 bits of
 * clock; then the hands, the left's design (five bits), hold, toss serial, rest and the high bits of the
 * design the right was built with; in the position, the right's design and the low bits of that.
 * Released, it is a part of the automaton's world (life.h) or the route and keys (sync_zmk.c). */
struct flan_wire { uint32_t param1, param2; uint8_t position; };
static inline struct flan_wire flan_sync_pack(const struct flan_sync *m, const struct flan_link *l) {
    /* HOLD is only emitted when the right displays Life (5). HOLD + right
     * 17..23/25..31 is an escape for slot 32. Three presence bits leave
     * at most two ordinary IDs to store, so no clock or input bits are lost. */
    struct flan_link ext;
    bool hold = m->life & FLAN_LIFE_HOLD;
    unsigned mask = (l->design >> 5) | (l->right >> 5) << 1 | (l->built >> 5) << 2;
    if (mask) {
        ext.design = (mask & 1 ? l->right : l->design) & 31;
        ext.built = (mask & 3 ? l->built : l->right) & 31;
        ext.right = 16 | mask | (hold ? 8 : 0);
        l = &ext; hold = true;
    }
    return (struct flan_wire){.param1 = m->ms,
        .param2 = (m->hand[0] & 1023u) | (m->hand[1] & 1023u) << 10 | (l->design & 31u) << 20 |
                  (hold ? 1u << 25 : 0) | (m->toss & 7u) << 26 |
                  (m->life & FLAN_LIFE_REST ? 1u << 29 : 0) | (uint32_t)(l->built >> 3 & 3u) << 30,
        .position = (uint8_t)((l->right & 31) | (l->built & 7) << 5)};
}
static inline void flan_sync_unpack(struct flan_wire w, struct flan_sync *m, struct flan_link *l) {
    *l = (struct flan_link){.design = (uint8_t)(w.param2 >> 20 & 31), .right = (uint8_t)(w.position & 31),
        .built = (uint8_t)(w.position >> 5 | (w.param2 >> 30) << 3)};
    bool hold = w.param2 >> 25 & 1;
    if (hold && l->right >= 16 && (l->right & 7)) {
        unsigned mask = l->right & 7;
        hold = l->right & 8;
        l->right = mask & 2 ? 32 : mask & 1 ? l->design : l->built;
        if (mask & 1) l->design = 32;
        if (mask & 4) l->built = 32;
    }
    *m = (struct flan_sync){.ms = w.param1, .hand = {(uint16_t)(w.param2 & 1023), (uint16_t)(w.param2 >> 10 & 1023)},
        .toss = (uint8_t)(w.param2 >> 26 & 7), .life = flan_life_flags(l, hold, w.param2 >> 29 & 1)};
}
/* How long the left half waits before it throws the next surprise by itself, while the keyboard is in
 * use: 40 to 100 s after it wakes, then 70 to 170 s after the last one, thrown or keyed. The browser
 * preview keeps the same rule (live/ported.js). */
static inline uint32_t flan_toss_gap(uint32_t seed, bool first) {
    seed ^= seed >> 16; seed *= 0x7feb352du; seed ^= seed >> 15; seed *= 0x846ca68bu; seed ^= seed >> 16;
    return first ? 40000u + seed % 60000u : 70000u + seed % 100000u;
}
/* When the next message is due: at once for a toss, a few times a second while the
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
void flan_duo_apply(struct flan_duo *, const struct flan_sync *, unsigned design);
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
