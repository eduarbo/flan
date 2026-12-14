/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "duo.h"
#include "aquarium.h"

#define WALK 24         /* pixels per second */
#define RUN 60
#define FLY_MS 700      /* a thrown prize in the air */
#define PICK_MS 250

static int walked(int from, int to, uint32_t elapsed, int speed) {
    int distance = to - from, travelled = (int)(elapsed > 60000 ? 60000 * speed / 1000 : elapsed * speed / 1000);
    if (distance < 0) return travelled >= -distance ? to : from - travelled;
    return travelled >= distance ? to : from + travelled;
}
static uint32_t trip_ms(int from, int to, int speed) { return (uint32_t)((to > from ? to - from : from - to) * 1000 / speed); }
/* Where the pet is when no prize is in play. */
static int resting(const struct flan_duo *d, uint32_t now) { return walked(d->walk_from, d->walk_to, flan_since(now, d->walk_ms), WALK); }
static bool fetching(const struct flan_duo *d, uint32_t now) {
    if (!d->tossed) return false;
    int stick = flan_world_center(d->toss_from < FLAN_WORLD / 2);
    return flan_since(now, d->toss_ms) < FLY_MS + 2 * trip_ms(d->toss_from, stick, RUN) + PICK_MS;
}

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
        d->prize = flan_prize_draw(x);
        d->dial = (d->dial + 1 + d->prize%3) & 3;
        d->toss_ms = m->ms; d->tossed = true;
        /* Resume an interrupted walk where the pet returns, not where time alone put it. */
        if (d->toss_from != d->walk_to) {
            int stick = flan_world_center(d->toss_from < FLAN_WORLD / 2);
            d->walk_from = d->toss_from;
            d->walk_ms = m->ms + FLY_MS + 2 * trip_ms(d->toss_from, stick, RUN) + PICK_MS;
        }
    }
    /* The pet rests where less is going on. It moves when one hand clearly outworks the other, not
     * on every key, and never in the middle of a fetch. */
    unsigned left = d->load[0], right = d->load[1];
    uint8_t home = left > right + right / 4 + 32 ? 1 : right > left + left / 4 + 32 ? 0 : d->home;
    if ((delta[0] || delta[1]) && home != d->home && flan_since(m->ms, d->walk_ms) > 4000 && !fetching(d, m->ms)) {
        d->walk_from = (int16_t)resting(d, m->ms); d->walk_to = (int16_t)flan_world_center(home);
        d->walk_ms = m->ms; d->home = home;
    }
    d->last = *m;
}
unsigned flan_duo_share(const struct flan_duo *d) {
    unsigned total = d->load[0] + d->load[1];
    return total ? (d->load[0] * 100u + total / 2) / total : 50;
}
struct flan_pet_place flan_duo_pet(const struct flan_duo *d, uint32_t now) {
    struct flan_pet_place place = {.x = resting(d, now)};
    place.pose = place.x != d->walk_to;
    place.left = place.pose ? d->walk_to < d->walk_from : d->home;
    if (!fetching(d, now)) return place;
    /* A surprise thrown to the other display: wait for it to land, run for it, bring it back. */
    int stick = flan_world_center(d->toss_from < FLAN_WORLD / 2);
    uint32_t t = flan_since(now, d->toss_ms), trip = trip_ms(d->toss_from, stick, RUN);
    place.stick = true; place.stick_y = 0;
    if (t < FLY_MS) {
        int q = (int)(t * 256 / FLY_MS);
        place.x = d->toss_from; place.pose = 0; place.left = stick < d->toss_from;
        place.stick_x = d->toss_from + (stick - d->toss_from) * q / 256;
        place.stick_y = 4 * q * (256 - q) * 34 / 65536;   /* an arc 34 pixels high */
    } else if (t < FLY_MS + trip) {
        place.x = walked(d->toss_from, stick, t - FLY_MS, RUN); place.pose = 2; place.left = stick < d->toss_from;
        place.stick_x = stick;
    } else if (t < FLY_MS + trip + PICK_MS) {
        place.x = stick; place.pose = 0; place.left = stick < d->toss_from; place.stick_x = stick;
    } else {
        place.x = walked(stick, d->toss_from, t - FLY_MS - trip - PICK_MS, RUN); place.pose = 2; place.left = d->toss_from < stick;
        place.carrying = true; place.stick_x = place.x + (place.left ? -9 : 9); place.stick_y = 6;
    }
    /* Bounce, pounce, hover, double jump, hiccup, flight, dance, orbit.
     * Elapsed time keeps the takeoff and landing continuous between panels. */
    unsigned kind=d->prize&7;
    if(t<FLY_MS){
        if(kind==1||kind==4)place.stick_y/=2;
        if(kind==2||kind==7)place.stick_y+=place.stick_y/2;
    }else if(!place.carrying){
        unsigned u=t-FLY_MS,cycle=(kind==0?360:kind==5?640:460);
        int q=(u%cycle)*64/cycle;
        int hop=q*(64-q)/64;
        if(kind==0||kind==4)place.stick_y=hop;
        if(kind==2||kind==6)place.stick_y=12+hop/2;
        if(kind==7)place.stick_x+=q<=32?q/2-8:24-q/2;
        if(kind==1||kind==3||kind==6)place.lift=hop/(kind==1?2:1);
    }else{
        unsigned u=t-FLY_MS-trip-PICK_MS;
        int q=(u*64/trip),lift=q*(64-q)/64;
        if(kind==5||kind==2||kind==7)place.lift=lift*(kind==5?2:1);
        else if(kind==0||kind==3||kind==4){
            int f=(q*(kind==3?2:kind==4?4:3))%64;
            place.lift=f*(64-f)/(kind==4?160:90);
        }
    }
    return place;
}
