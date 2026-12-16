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
            if (d->escorts < 3) {
                if (d->escorts) {
                    unsigned gap = age + 1 - d->boost.ms;
                    unsigned lead = d->boost.lead + gap;
                    d->boost.lead = lead > 400 ? 400 : lead;
                    if (d->escorts == 2) d->boost.second = gap > 400 ? 400 : gap;
                }
                d->boost.ms = age + 1;
                ++d->escorts;
            } else d->boost.sparks = 1 + d->boost.sparks % 3;
        } else {
            bool caught = window && d->relay;
            d->previous_from = d->toss_from;
            d->toss_from = (uint8_t)flan_duo_pet(d,m->ms).x;
            d->excursion = 0;
            d->catch_age = caught ? age : 0;
            if (caught) d->prior = d->boost;
            else {
                d->first_age = window ? d->visit_age : 0;
                d->visit_age = window ? age : 0;
            }
            d->first_prize = d->previous_prize;
            d->prior_streak = caught ? d->streak : 0;
            d->prior_escorts = caught ? d->escorts : 0;
            d->streak = caught ? 1 + d->streak%3 : 0;
            d->escorts = 0;
            d->boost = (struct flan_assist){0};
            d->relay = !window ? 0 : caught ? 1 + d->relay%3 : d->encore;
            d->encore = window;
            /* Crossing the seam with a prize in hand must not swap the
             * hand or the gate. Remember the approach through the fold. */
            if(!d->relay)d->gate_crossed=window==1&&((d->previous_from<68)!=(d->toss_from<68));
            d->previous_prize = d->prize;
            d->prize = draw;
            /* Adjacent tiers can map to the same kind of visitor, even
             * with different prize IDs. Choose another in the same tier. */
            if(next&&!((flan_visit(0,draw)^flan_visit(0,d->previous_prize))&3u))
                d->prize=(draw&~7u)|((draw+1+(x>>11)%3+(x>>17&4))&7);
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
    enum { APPROACH=350, TURN=1250, RETURN=2150, REST=3050, GATE_JUMP=1420 };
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
        /* Chase the spark on foot. End the run before a catch can
         * launch the next volley. Preserve a jump already in the air. */
        int jump=d->relay==2?-1:sending?ms-2380:ms-1370;
        bool left=dir<0,walking=x!=mark;
        if(ms<600&&d->relay==1&&!d->catch_age&&d->first_age){
            int age=d->visit_age;
            if(age>=GATE_JUMP)jump=ms+age-GATE_JUMP;
            /* Keep the stride and facing on entry, including an approach
             * that already crossed the middle of the pair. */
            if(pair&&ms<125){
                bool returning=age>=RETURN&&age<REST;
                left=flan_gate_left(d,d->previous_from)!=returning;
                walking=returning||(age>=APPROACH&&age<TURN);
            }
        }
        if(sending&&d->catch_age&&ms<600)
            jump=d->relay==3?-1:ms-2380+d->catch_age;
        if(d->relay==2&&pair&&ms>=800&&ms<2100){
            int stride=(ms<1450?ms-800:2100-ms)*14/650;
            int facing=ms<1450?dir:-dir;
            return (struct flan_pet_place){.x=mark+dir*stride,.mark=mark,.dir=dir,.trick=FLAN_RELAY,
                .stick=true,.pose=1,.left=facing<0};
        }
        return (struct flan_pet_place){.x=x,.mark=mark,.dir=dir,.trick=FLAN_RELAY,
            .stick=true,.pose=walking,.left=left,
            .jump=jump>=0&&jump<600?jump+1:0};
    }
    int act = d->encore==1 ? GATE : d->encore==2 ? LAUNCH : d->encore==3 ? VISIT : tricks[d->prize];
    /* Leave the object in front of the animal, with room to turn around. */
    int distance = range > 16 ? range - 16 : 0;
    int start = APPROACH, turn = TURN, back = RETURN, end = REST, takeoff = -1;
    switch (act) {
    case BITE:
        distance = 0;
        if(d->prize==8||d->prize==20)takeoff=2030;
        break;
    case BAT: distance /= 3; takeoff = 1050; break;
    case GLIDE: distance = 0; takeoff = 1250; break;
    case TETHER: distance /= 2; takeoff = 1450; break;
    case BEAT:
        if(d->prize==14){distance/=2;takeoff=1450;}       /* maraca */
        else if(d->prize==16){distance/=3;takeoff=1290;} /* bell */
        else if(d->prize==22){distance/=2;start=600;turn=1800;back=2120;}
        else {
            distance=0;
            if(ms>=500)takeoff=500+(ms-500)/900*900;
        }
        break;
    case THREAD: start = 150; turn = 1350; back = 1850; end = 3150; break;
    case VISIT: distance /= 2; back = 1750; end = 2320; takeoff = 2350; break;
    case DIVE: distance /= 2; takeoff = 1350; break;
    case GATE: distance /= 3; takeoff = GATE_JUMP; break;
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
    if (flan_surprise_active(d, now)) {
        bool left=!d->relay&&d->encore==1?flan_gate_left(d,d->toss_from):d->toss_from>=68;
        return flan_pet_play(d, d->toss_from, flan_world_center(!left), now - d->toss_ms);
    }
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
