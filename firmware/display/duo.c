/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "duo.h"
#include "aquarium.h"
#include <string.h>

#define WALK 24         /* pixels per second */
static int walked(int from, int to, uint32_t elapsed, int speed) {
    int distance = to - from, travelled = (int)(elapsed > 60000 ? 60000 * speed / 1000 : elapsed * speed / 1000);
    if (distance < 0) return travelled >= -distance ? to : from - travelled;
    return travelled >= distance ? to : from + travelled;
}
/* Where the pet is between acts. */
static int resting(const struct flan_duo *d, uint32_t now) { return walked(d->walk_from, d->walk_to, flan_since(now, d->walk_ms), d->pace?d->pace:WALK); }
/* A new pair shares the timestamp announcing it, even if one half spent hours running alone. */
void flan_duo_align(struct flan_duo *d, uint32_t ms) {
    d->scene_ms = d->active_ms = ms;
    d->tempo = 0;
    d->drive_ms = 0u - 420u;
    d->typed_ms = ms - 420u;
    d->launch_ms = ms - 7000u;
    d->otter_ms = ms - 14000u;
    d->marine_mask = d->feed_mask = FLAN_SWIMMERS_ALL;
}

/* Lengths in milliseconds, kind 0 first. */
static const uint16_t act_ms[33][FLAN_ACTS] = {
    [FLAN_LIFE_DESIGN] = {800},
    [0] = {3000, 7800, 7800},           /* cat and pinball: a fury of keys, a rally, a jam */
    [1] = {2800, 6600, 6400},           /* Ramiel: the field, the positron rifle, crosses of light */
    [2] = {6600, 7400, 8600},           /* Luna: fetch, a butterfly on her nose, snow */
    [3] = {2700, 7900, 6900},           /* MAGI: the comb, a vote, three readings in step */
    [4] = {8200, 7600, 8800},           /* the rabbit: a carrot, a dandelion, a cloud after it */
    [6] = {4400, 5700, 6000},           /* the frog: a fly, a log in its place, bamboo */
    [7] = {2600, 7400, 7400},           /* sonar: an answered ping, an animal, a submarine */
    [8] = {2400, 7200, 8200},           /* map: a tremor, the country standing up, the tide */
    [9] = {3800}, [17] = {3800}, [18] = {3800}, /* the archived otters: a shower */
    [10] = {3600, 8200, 8400},          /* aquarium: air, a shoal, a ray */
    [11] = {3400, 6000, 6200},          /* drops: a whirl, a burst, a heart */
    [12] = {2400, 6400, 6400},          /* eyes: a start, a fly, a spell */
    [13] = {4200, 7900, 8400},          /* balance: a finch, two frogs, a rope walker */
    [14] = {2500, 6400, 5200},          /* keys: a ripple, a snake of light, the bars */
    [15] = {5200, 8400, 9000},          /* city: a signal in the sky, lights out, a visitor that size */
    [16] = {2400},                      /* solids: the next sculpture */
    [19] = {2900, 5800, 5200},          /* orbit: shooting stars, a launch, a call answered */
    [20] = {3000, 7600, 7000},          /* forest: gust, the old stag, an owl */
    [21] = {2300, 4600, 7000},          /* express: the other train, a tunnel, a shower */
    [22] = {3800, 6600, 9000},          /* abyss: plankton alight, an eye, a submarine */
    [23] = {3800, 8400, 8800},          /* otter: a shower, a turtle below, a duck and her young */
    [24] = {3600, 9500, 6800},          /* canals: shells, lanterns, the bells */
    [25] = {4200, 6000, 9500},          /* paradise: pelicans, a whale, hatchlings */
    [26] = {2400, 6400, 4200},          /* games, on the strip below the field: lamps, a show, a coin */
    [27] = {2400, 7000, 4200},
    [28] = {2400, 5600, 4200},
    [29] = {3600, 8000, 11000},         /* alley: shells, a visitor, an eclipse */
    [30] = {6000, 7500, 6500},          /* the ride: mushrooms, a flight, everything melts */
    [31] = {3600, 8000, 11000, 2700},   /* Mexican alley: the same sky, and the neighbours */
    [32] = {1500},                      /* fractals: another spiral */
};
unsigned flan_act_length(unsigned design, unsigned kind) {
    return design < 33 && kind < FLAN_ACTS ? act_ms[design][kind] : 0;
}
static bool shifts(unsigned design) { return design == 16 || design == 32; }
bool flan_acts_queue(unsigned design) { return design == 2 || design == 4 || design == 6 || shifts(design); }
const struct flan_act *flan_act_find(const struct flan_duo *d, unsigned kind, uint32_t now) {
    for (int i = FLAN_ACTS; d && i--;) if (!d->acts[i].hollow && d->acts[i].kind == kind && flan_act_age(&d->acts[i], now) >= 0) return &d->acts[i];
    return NULL;
}
/* One still to begin counts too. */
static bool pending(const struct flan_act *a, uint32_t now) {
    return a->length && (int32_t)(now - a->ms) < (int32_t)a->length;
}
bool flan_acts_live(const struct flan_duo *d, uint32_t now) {
    for (int i = 0; d && i < FLAN_ACTS; ++i) if (pending(&d->acts[i], now)) return true;
    return false;
}
const struct flan_act *flan_act_next(const struct flan_duo *d, uint32_t now) {
    for (int i = 0; d && i < FLAN_ACTS; ++i) if (!d->acts[i].hollow && pending(&d->acts[i], now)) return &d->acts[i];
    return NULL;
}
void flan_acts_clear(struct flan_duo *d) { memset(d->acts, 0, sizeof d->acts); }
static int settle(struct flan_duo *d, uint32_t now) {
    int n = 0;
    for (int i = 0; i < FLAN_ACTS; ++i) if (pending(&d->acts[i], now)) d->acts[n++] = d->acts[i];
    memset(d->acts + n, 0, (FLAN_ACTS - n) * sizeof *d->acts);
    return n;
}
static uint32_t toss_hash(const struct flan_sync *m) {
    uint32_t x=m->ms ^ ((uint32_t)m->hand[1]<<20) ^ ((uint32_t)m->hand[0]<<10) ^ m->toss;
    x^=x>>16; x*=0x7feb352du; x^=x>>15; x*=0x846ca68bu; x^=x>>16;
    return x;
}
bool flan_toss_voids(const struct flan_sync *m) { return m->toss % 3 == 1 && toss_hash(m) >> 8 & 1; }
const struct flan_act *flan_void_find(const struct flan_duo *d, uint32_t now) {
    for (int i = 0; d && i < FLAN_ACTS; ++i) if (d->acts[i].hollow && flan_act_age(&d->acts[i], now) >= 0) return &d->acts[i];
    return NULL;
}
static void toss(struct flan_duo *d, const struct flan_sync *m, int n) {
    uint32_t x = toss_hash(m);
    unsigned kinds = 0;
    while (kinds < FLAN_ACTS && act_ms[d->design][kinds]) ++kinds;
    /* A game keeps its whole field in sight. */
    bool game = d->design >= 26 && d->design <= 28;
    if ((flan_toss_voids(m) || !kinds) && !game && n < FLAN_ACTS && !flan_void_find(d, m->ms)) {
        d->acts[n++] = (struct flan_act){.ms = m->ms, .length = FLAN_VOID_MS, .seed = (x >> 16) & 127, .hollow = 1};
        /* The solid and the fractal change under it: their form follows the serial. */
        if (!shifts(d->design)) return;
    }
    if (!kinds) return;
    /* Consecutive serials never repeat an act, and a half that missed one still agrees. */
    struct flan_act a = {.ms = m->ms, .kind = m->toss % kinds, .seed = x & 127}, *last = NULL;
    int waiting = 0;
    for (int i = 0; i < n; ++i) if (!d->acts[i].hollow) { last = &d->acts[i]; ++waiting; }
    if (flan_acts_queue(d->design)) {
        if (shifts(d->design)) {
            a.seed = m->toss & 3; a.from = last ? last->seed : (a.seed + 3) & 3;
            if (waiting > 1) { last->seed = a.seed; return; }
        }
        /* A pet that is busy shows that it heard: the next act carries when it was called. */
        bool pet = !shifts(d->design);
        if (waiting > 1 && pet) last->from = (uint8_t)((m->ms - last[-1].ms) / FLAN_CALL_UNIT);
        if (waiting > 1) return;
        if (pet) { a.seed = last != NULL; a.from = last ? (uint8_t)((m->ms - last->ms) / FLAN_CALL_UNIT) : (uint8_t)flan_duo_pet(d, m->ms).x; }
        if (last) a.ms = last->ms + last->length;
        if (pet) {
            /* The pet sets out from where it is and ends at home, in step with its next walk. */
            d->walk_from = d->walk_to = (uint8_t)flan_world_center(d->home);
            d->walk_ms = m->ms; d->excursion = 0;
        }
    } else if (a.kind) for (int i = 0; i < n; ++i) if (!d->acts[i].hollow && d->acts[i].kind == a.kind) a.kind = 0;
    /* With four under way the scene is already answering. */
    if (n == FLAN_ACTS) return;
    a.length = act_ms[d->design][a.kind];
    d->acts[n] = a;
}
void flan_duo_apply(struct flan_duo *d, const struct flan_sync *m, unsigned design) {
    if (!d->started) {
        *d = (struct flan_duo){.last = *m, .started = true, .walk_from = (int16_t)flan_world_center(0), .walk_to = (int16_t)flan_world_center(0), .walk_ms = m->ms, .fed_ms = m->ms - 60000, .design = (uint8_t)design};
        flan_duo_align(d, m->ms);
        return;
    }
    /* Commit the old interval before a new key changes activity. Rendering between messages
     * predicts from this same checkpoint, independently of either panel's frame rate. */
    d->marine_mask = flan_aquarium_admit(d->marine_mask, d->last.ms, m->ms, d->active_ms, true);
    /* Each second that passed fades what the hands did before it. */
    for (uint32_t seconds = m->ms / 1000 - d->last.ms / 1000; seconds && seconds < 600; --seconds)
        for (int h = 0; h < 2; ++h) d->load[h] -= d->load[h] / 24;
    unsigned delta[2];
    for (int h = 0; h < 2; ++h) {
        delta[h] = (m->hand[h] - d->last.hand[h]) & 1023;
        unsigned load = d->load[h] + delta[h] * 16;
        d->load[h] = (uint16_t)(load > 60000 ? 60000 : load);
    }
    if (delta[0] || delta[1]) {
        d->scene_ms = flan_duo_phase(d, m->ms);
        d->drive_ms = flan_duo_drive(d, m->ms);
        /* Accumulate sustained speed above 75 WPM on the shared clock. Packet
         * grouping and individual panels' WPM reports must not choose the gait. */
        unsigned charge=d->tempo+16*(delta[0]+delta[1]);
        unsigned spent=flan_since(m->ms,d->active_ms)/10;
        d->tempo=charge<=spent?0:charge-spent<127?charge-spent:127;
        d->active_ms = m->ms;
        if (flan_since(d->scene_ms, d->otter_ms) >= 14000) d->otter_ms = d->scene_ms;
        if (delta[0] + delta[1] >= 2 && flan_since(m->ms, d->launch_ms) >= 7000) d->launch_ms = m->ms;
        uint8_t hand = delta[0] != delta[1] ? delta[1] > delta[0] : d->typed;
        d->typed = hand; d->typed_ms = m->ms;
        if (flan_since(m->ms, d->fed_ms) >= FLAN_FEED_MS) { d->fed = d->typed; d->fed_ms = m->ms; d->feed_mask = d->marine_mask; }
    }
    d->design = (uint8_t)design;
    int acts = settle(d, m->ms);
    if (m->toss != d->last.toss) toss(d, m, acts);
    /* Rest on the less busy side. With two busy hands, make a short
     * round trip instead of staying on one idle pose for the whole burst. */
    unsigned left = d->load[0], right = d->load[1];
    bool go_right = left > right + right / 4 + 32, go_left = right > left + left / 4 + 32;
    uint8_t home = go_right ? 1 : go_left ? 0 : d->home;
    unsigned age = flan_since(m->ms,d->walk_ms);
    if ((delta[0] || delta[1]) && age>4000 && !flan_acts_live(d,m->ms)) {
        bool running=d->tempo>=42;
        if (home!=d->home) {
            d->walk_from=flan_duo_pet(d,m->ms).x;
            d->walk_to=flan_world_center(home);
            d->walk_ms=m->ms;d->home=home;d->excursion=0;
            d->pace=running?52:WALK;
        } else if (!go_left && !go_right && left>=64 && right>=64 &&
                   age>(running?4000u:5400u)+d->walk_ms%(running?1101u:2201u) && !(m->life&FLAN_LIFE_REST)) {
            unsigned seed=m->ms^(m->hand[0]*137u+m->hand[1]*59u);
            d->walk_ms=m->ms;d->walk_from=d->walk_to;
            d->excursion=44+seed%25;
            d->pace=(running?51:31)+(seed>>6)%10;
        }
    }
    d->last = *m;
}
unsigned flan_duo_share(const struct flan_duo *d) {
    unsigned total = d->load[0] + d->load[1];
    return total ? (d->load[0] * 100u + total / 2) / total : 50;
}
struct flan_pet_place flan_duo_pet(const struct flan_duo *d, uint32_t now) {
    if(d->excursion){
        unsigned t=flan_since(now,d->walk_ms),leg=(1000u*d->excursion+d->pace-1)/d->pace;
        unsigned turn=leg+230+d->excursion*3;
        int far=d->walk_to+(d->home?-d->excursion:d->excursion);
        if(t<turn+leg){
            bool back=t>=turn;
            int x=back?walked(far,d->walk_to,t-turn,d->pace):walked(d->walk_to,far,t,d->pace);
            return (struct flan_pet_place){.x=x,.left=back?!d->home:d->home,
                .pose=(t<leg||back)?(d->pace>=43?2:1):0};
        }
    }
    struct flan_pet_place place = {.x = resting(d, now)};
    place.pose = place.x == d->walk_to ? 0 : d->pace>=43 ? 2 : 1;
    place.left = place.pose ? d->walk_to < d->walk_from : d->home;
    return place;
}
