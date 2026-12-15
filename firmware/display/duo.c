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
        uint32_t age = m->ms - d->toss_ms;
        /* The second tap selects the guest. A missed serial breaks the
         * chain instead of combining unrelated objects after a reconnect. */
        bool next = d->tossed && m->toss == ((d->last.toss + 1) & 7);
        unsigned window = next ? flan_encore_window(age) : 0;
        uint8_t draw = flan_prize_draw(x);
        /* Solid and fractal selection depend only on the raw event. */
        d->dial = (d->dial + 1 + draw%3) & 3;
        if (window && d->relay && age < FLAN_CATCH_MS) {
            /* An assist never rewinds the passenger, pet or clock. */
            if (d->escorts < 3) ++d->escorts;
            d->boost_ms = age + 1;
        } else {
            bool caught = window && d->relay;
            d->toss_from = (int16_t)flan_duo_pet(d,m->ms).x;
            d->excursion = 0;
            d->catch_age = caught ? age : 0;
            d->streak = caught ? 1 + d->streak%3 : 0;
            d->escorts = 0;
            d->boost_ms = 0;
            d->relay = !window ? 0 : caught ? 1 + d->relay%3 : d->encore;
            d->encore = window;
            d->previous_prize = d->prize;
            d->prize = draw;
            /* Keep the same rarity when avoiding a consecutive duplicate. */
            if (next && draw == d->previous_prize)
                d->prize=(draw&~7u)|((draw+1+(x>>11)%7)&7);
            d->toss_ms = m->ms; d->tossed = true;
            d->walk_from = d->relay ? flan_world_center(d->toss_from>=68) : d->toss_from;
            d->walk_ms = m->ms + FLAN_SURPRISE_MS;
        }
    }
    /* Rest on the less busy side. With two busy hands, make a short
     * round trip instead of staying on one idle pose for the whole burst. */
    unsigned left = d->load[0], right = d->load[1];
    bool go_right = left > right + right / 4 + 32, go_left = right > left + left / 4 + 32;
    uint8_t home = go_right ? 1 : go_left ? 0 : d->home;
    unsigned age = flan_since(m->ms,d->walk_ms);
    if ((delta[0] || delta[1]) && age>4000 && !flan_surprise_active(d,m->ms)) {
        if (home!=d->home) {
            d->walk_from=flan_duo_pet(d,m->ms).x;
            d->walk_to=flan_world_center(home);
            d->walk_ms=m->ms;d->home=home;d->excursion=0;
        } else if (!go_left && !go_right && left>=64 && right>=64 &&
                   age>5400u+d->walk_ms%2201u && !(m->life&FLAN_LIFE_REST)) {
            unsigned seed=m->ms^(m->hand[0]*137u+m->hand[1]*59u);
            d->walk_ms=m->ms;d->walk_from=d->walk_to;
            d->excursion=44+seed%25;
            d->pace=(delta[0]+delta[1]>1?43:31)+(seed>>6)%10;
        }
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
    if(d->relay){
        /* One shared pet steps back to its mark. Two different pets stay
         * on their respective stages, facing each other throughout. */
        bool pair=range>16;
        int sender=flan_world_center(d->toss_from>=68);
        int mark=pair?sender:origin;
        bool sending=pair||((dir>0)==(sender==34));
        int x=walked(origin,mark,ms,60);
        int jump=sending?ms-2380:ms-1370;
        /* A well-timed hit can precede the landing. Finish that jump. */
        if(sending&&d->catch_age&&ms<600)jump+=d->catch_age;
        return (struct flan_pet_place){.x=x,.mark=mark,.dir=dir,.trick=FLAN_RELAY,
            .stick=true,.pose=x!=mark,.left=x!=mark?mark<x:dir<0,
            .jump=jump>=0&&jump<600?jump+1:0};
    }
    int act = d->encore==1 ? GATE : d->encore==2 ? LAUNCH : d->encore==3 ? VISIT : tricks[d->prize];
    /* Leave the object in front of the animal, with room to turn around. */
    int distance = range > 16 ? range - 16 : 0;
    int start = 350, turn = 1250, back = 2150, end = 3050, takeoff = -1;
    switch (act) {
    case BITE:
        distance = 0;
        if(d->prize==8||d->prize==20)takeoff=2030;
        break;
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
    case DIG: case FETCH: case LAUNCH: case HATCH: case FLAN_RELAY: break;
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
    place.pose = place.x != d->walk_to;
    place.left = place.pose ? d->walk_to < d->walk_from : d->home;
    return place;
}
