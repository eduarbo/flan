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
/* The last assist and how long its companions have already been moving.
 * Once fully deployed (380 ms at most) they need no older history. */
struct flan_assist { uint32_t ms:12, lead:9, second:9, sparks:2; };
struct flan_duo {
    struct flan_sync last;
    uint8_t started:1, tossed:1, dial:2, prior_escorts:2, prior_streak:2;
    uint8_t marine_mask;             /* aquarium admissions at last.ms; occupies alignment padding */
    uint16_t load[2];                 /* recent presses of each hand, fading: which works more */
    uint8_t typed:1, fed:1, streak:2, encore:2, escorts:2;
    uint8_t previous_from;
    uint32_t typed_ms;                /* when the hand last typed */
    uint32_t scene_ms, active_ms, drive_ms, launch_ms, otter_ms; /* continuous scene and typing clocks at the last burst */
    uint16_t first_prize:6, previous_prize:6, relay:3, gate_crossed:1; /* 48 prizes */
    uint8_t feed_mask;
    uint8_t home:1, tempo:7;          /* resting half and recent typing surplus, in 10 ms units */
    uint32_t fed_ms;                  /* fed half and fish present when this portion fell */
    uint8_t walk_from, walk_to;        /* 0..135 world pixels */
    uint8_t excursion, pace;           /* out-and-back run, pixels and px/s */
    struct flan_assist boost;
    uint32_t walk_ms;
    uint8_t toss_from, prize;
    uint16_t catch_age;               /* finish this much of the previous return */
    uint32_t toss_ms;
    /* A volley follows either local visitors or an earlier catch. */
    union {
        struct { uint16_t first_age, visit_age; };
        struct flan_assist prior;     /* only while catch_age is nonzero */
    };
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
#define FLAN_SURPRISE_MS 3200u
#define FLAN_CATCH_MS 2350u  /* inbound arc crosses the mixed seam at 2300 */
static inline bool flan_gate_left(const struct flan_duo *d,int x){
    return (x>=68)!=d->gate_crossed;
}
static inline unsigned flan_encore_window(uint32_t age){
    return age<1200 ? 1 : age<2200 ? 2 : age<FLAN_SURPRISE_MS ? 3 : 0;
}
static inline bool flan_surprise_active(const struct flan_duo *d,uint32_t now){
    return d&&d->tossed&&now-d->toss_ms<FLAN_SURPRISE_MS;
}
/* Weights per 256 draws: 128, 64, 36, 18, 8, 2. */
static inline uint8_t flan_prize_draw(uint32_t x) {
    unsigned r=x&255u;
    return (uint8_t)((r<128?0:r<192?8:r<228?16:r<246?24:r<254?32:40)+((x>>8)&7));
}
/* Keep all eight choices in each tier. Nearby designs interpret a shared
 * draw differently. Paired actions and the relay still agree on both sides. */
static inline unsigned flan_visit(unsigned design,unsigned prize) {
    return (prize&~7u)|((prize+5*(prize>>3)+design+(design>>3))&7u);
}
/* One choreography per kind of play. Rarity selects the prop, not the physics. */
enum flan_trick {
    BAT, DIG, TETHER, BITE, GLIDE, BEAT, THREAD, DIVE, FETCH, LAUNCH, VISIT, HATCH, GATE, FLAN_RELAY
};
struct flan_pet_place {
    int x;                /* pet centre, in world pixels */
    int16_t mark;         /* centre at the moment of contact */
    int8_t dir;           /* outbound direction */
    uint8_t pose;         /* 0 rests, 1 walks, 2 runs */
    bool left, stick;
    uint8_t trick;
    uint16_t jump;        /* 1..600 only for a dedicated airborne pose */
};
struct flan_pet_place flan_pet_play(const struct flan_duo *, int origin, int destination, int ms);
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
