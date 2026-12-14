/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "duo.h"
#include "aquarium.h"

#define WALK 24         /* pixels per second */
static int walked(int from, int to, uint32_t elapsed, int speed) {
    int distance = to - from, travelled = (int)(elapsed > 60000 ? 60000 * speed / 1000 : elapsed * speed / 1000);
    if (distance < 0) return travelled >= -distance ? to : from - travelled;
    return travelled >= distance ? to : from + travelled;
}
/* Where the pet is when no prize is in play. */
static int resting(const struct flan_duo *d, uint32_t now) { return walked(d->walk_from, d->walk_to, flan_since(now, d->walk_ms), WALK); }
/* A new pair shares the timestamp announcing it, even if one half spent hours running alone. */
void flan_duo_align(struct flan_duo *d, uint32_t ms) {
    d->scene_ms = d->active_ms = ms;
    d->drive_ms = 0u - 420u;
    d->typed_ms = ms - 420u;
    d->launch_ms = ms - 7000u;
    d->otter_ms = ms - 14000u;
    d->marine_mask = d->feed_mask = FLAN_SWIMMERS_ALL;
}

void flan_duo_apply(struct flan_duo *d, const struct flan_sync *m) {
    if (!d->started) {
        *d = (struct flan_duo){.last = *m, .started = true, .walk_from = (int16_t)flan_world_center(0), .walk_to = (int16_t)flan_world_center(0), .walk_ms = m->ms, .fed_ms = m->ms - 60000};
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
        d->active_ms = m->ms;
        if (flan_since(d->scene_ms, d->otter_ms) >= 14000) d->otter_ms = d->scene_ms;
        if (delta[0] + delta[1] >= 2 && flan_since(m->ms, d->launch_ms) >= 7000) d->launch_ms = m->ms;
        uint8_t hand = delta[0] != delta[1] ? delta[1] > delta[0] : d->typed;
        d->typed = hand; d->typed_ms = m->ms;
        if (flan_since(m->ms, d->fed_ms) >= FLAN_FEED_MS) { d->fed = d->typed; d->fed_ms = m->ms; d->feed_mask = d->marine_mask; }
    }
    if (m->toss != d->last.toss) {
        /* Deterministic draw from the central's event, never local frame time.
         * Six tiers of eight. Another press launches from the current position. */
        uint32_t x=m->ms ^ ((uint32_t)m->hand[1]<<20) ^ ((uint32_t)m->hand[0]<<10) ^ m->toss;
        x^=x>>16; x*=0x7feb352du; x^=x>>15; x*=0x846ca68bu; x^=x>>16;
        d->toss_from = (int16_t)flan_duo_pet(d,m->ms).x;
        uint32_t age = m->ms - d->toss_ms;
        d->encore = !flan_surprise_active(d,m->ms) ? 0 : age < 1200 ? 1 : age < 2200 ? 2 : 3;
        d->previous_prize = d->prize;
        d->prize = flan_prize_draw(x);
        d->dial = (d->dial + 1 + d->prize%3) & 3;
        d->toss_ms = m->ms; d->tossed = true;
        /* Resume an interrupted walk where the pet returns, not where time alone put it. */
        d->walk_from = d->toss_from;
        d->walk_ms = m->ms + FLAN_SURPRISE_MS;
    }
    /* The pet rests where less is going on. It moves when one hand clearly outworks the other, not
     * on every key, and never in the middle of a fetch. */
    unsigned left = d->load[0], right = d->load[1];
    uint8_t home = left > right + right / 4 + 32 ? 1 : right > left + left / 4 + 32 ? 0 : d->home;
    if ((delta[0] || delta[1]) && home != d->home && flan_since(m->ms, d->walk_ms) > 4000 && !flan_surprise_active(d, m->ms)) {
        d->walk_from = (int16_t)resting(d, m->ms); d->walk_to = (int16_t)flan_world_center(home);
        d->walk_ms = m->ms; d->home = home;
    }
    d->last = *m;
}
unsigned flan_duo_share(const struct flan_duo *d) {
    unsigned total = d->load[0] + d->load[1];
    return total ? (d->load[0] * 100u + total / 2) / total : 50;
}
/* Evaluate the whole event from the press. Late or slower panels skip frames,
 * never physics steps. In a mixed pair use a short stage on the local panel. */
struct flan_pet_place flan_pet_play(const struct flan_duo *d, int origin, int destination, int ms) {
    static const uint8_t tricks[48] = {
        BAT, DIG, TETHER, BITE, BITE, GLIDE, BEAT, THREAD,
        BITE, BITE, DIVE, BITE, BITE, THREAD, BEAT, BAT,
        BEAT, FETCH, TETHER, HATCH, BITE, LAUNCH, BEAT, TETHER,
        BEAT, DIG, DIVE, BAT, BITE, VISIT, FETCH, GLIDE,
        LAUNCH, DIG, DIVE, VISIT, LAUNCH, GLIDE, FETCH, GATE,
        VISIT, HATCH, DIVE, GATE, GLIDE, VISIT, VISIT, GATE
    };
    int dir = destination > origin ? 1 : -1;
    int range = (destination - origin) * dir;
    int act = d->encore==1 ? GATE : d->encore==2 ? LAUNCH : d->encore==3 ? VISIT : tricks[d->prize];
    /* Leave the object in front of the animal, with room to turn around. */
    int distance = range > 16 ? range - 16 : 0;
    int start = 350, turn = 1250, back = 2150, end = 3050, takeoff = -1;
    switch (act) {
    case BITE: distance = 0; break;
    case BAT: distance /= 3; takeoff = 1050; break;
    case GLIDE: distance = 0; takeoff = 1250; break;
    case TETHER: distance /= 2; takeoff = 1450; break;
    case BEAT:
        distance = 0;
        if (ms >= 500) takeoff = 500 + (ms - 500) / 900 * 900;
        break;
    case THREAD: start = 150; turn = 1350; back = 1850; end = 3150; break;
    case VISIT: distance /= 2; back = 1750; end = 2320; takeoff = 2350; break;
    case DIVE: distance /= 2; takeoff = 1350; break;
    case GATE: distance /= 3; takeoff = 1420; break;
    case DIG: case FETCH: case LAUNCH: case HATCH: break;
    }
    int step = ms < start ? 0 : ms < turn ? distance * (ms-start) / (turn-start) :
               ms < back ? distance : ms < end ? distance * (end-ms) / (end-back) : 0;
    bool out = ms >= start && ms < turn, returning = ms >= back && ms < end;
    struct flan_pet_place p = {.x=origin+dir*step, .mark=origin+dir*distance,
        .dir=dir, .trick=act, .stick=true, .left=dir<0};
    if (distance && (out || returning)) {
        p.pose = distance > 30 ? 2 : 1;
        if (returning) p.left = !p.left;
    } else if (takeoff >= 0 && ms >= takeoff && ms < takeoff+600) {
        p.jump = 1 + ms-takeoff;
    }
    return p;
}
struct flan_pet_place flan_duo_pet(const struct flan_duo *d, uint32_t now) {
    if (flan_surprise_active(d, now))
        return flan_pet_play(d, d->toss_from, flan_world_center(d->toss_from < 68), now - d->toss_ms);
    struct flan_pet_place place = {.x = resting(d, now)};
    place.pose = place.x != d->walk_to;
    place.left = place.pose ? d->walk_to < d->walk_from : d->home;
    return place;
}
