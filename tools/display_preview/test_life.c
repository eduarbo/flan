/* The automaton: the rule against a plain reading of it, two halves living the same world from the
 * same messages, a copy mending one that missed some, and what is kept through power-off. */
#include "render.h"
#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static int bit(const uint8_t *g, int n) { return !!(g[n >> 3] & (128 >> (n & 7))); }
static void plain(const uint8_t *g, uint8_t *out, unsigned flags) {
    memcpy(out, g, FLAN_WORLD_BYTES);
    bool both = (flags & 3) == 3;
    for (int y = 0; y < 40; ++y) for (int x = 0; x < 44; ++x) {
        int land = x / 22;
        if (!both && !(flags & (land ? FLAN_LIFE_RIGHT : FLAN_LIFE_LEFT))) continue;
        int n = 0, width = both ? 44 : 22, base = both ? 0 : land * 22, lx = x - base;
        for (int dy = -1; dy <= 1; ++dy) for (int dx = -1; dx <= 1; ++dx) if (dx || dy)
            n += bit(g, ((y + dy + 40) % 40) * 44 + base + (lx + dx + width) % width);
        int alive = bit(g, y * 44 + x), next = n == 3 || (alive && n == 2);
        if (next) out[(y * 44 + x) >> 3] |= 128 >> ((y * 44 + x) & 7); else out[(y * 44 + x) >> 3] &= ~(128 >> ((y * 44 + x) & 7));
    }
}
static uint32_t seed = 12345;
static uint32_t rnd(void) { seed = seed * 1664525u + 1013904223u; return seed >> 8; }
/* Two halves on one clock. The right hears each message `delay` ms late, and not at all while `deaf`. */
struct pair { struct flan_world w[2]; struct flan_sync sent; struct { struct flan_sync m; uint32_t at; bool waiting; } air[16]; uint16_t last[2][2]; bool heard[2]; };
static void hear(struct pair *p, int side, const struct flan_sync *m) {
    uint16_t before[2] = {p->heard[side] ? p->last[side][0] : m->hand[0], p->heard[side] ? p->last[side][1] : m->hand[1]};
    flan_world_hear(&p->w[side], m, before);
    p->last[side][0] = m->hand[0]; p->last[side][1] = m->hand[1]; p->heard[side] = true;
}
static void send(struct pair *p, const struct flan_sync *m, uint32_t now, uint32_t delay, bool deaf) {
    hear(p, 0, m);
    if (deaf) return;
    for (int i = 0; i < 16; ++i) if (!p->air[i].waiting) { p->air[i].m = *m; p->air[i].at = now + delay; p->air[i].waiting = true; return; }
    assert(!"air full");
}
static void deliver(struct pair *p, uint32_t now) {
    /* in the order sent: one held up holds up those behind it */
    for (;;) { int first = -1;
        for (int i = 0; i < 16; ++i) if (p->air[i].waiting && (first < 0 || p->air[i].m.ms < p->air[first].m.ms)) first = i;
        if (first < 0 || p->air[first].at > now) return;
        hear(p, 1, &p->air[first].m); p->air[first].waiting = false; }
}
static bool same(const struct pair *p) { return !memcmp(p->w[0].cells, p->w[1].cells, FLAN_WORLD_BYTES) && p->w[0].generation == p->w[1].generation; }
/* Drawing at 125 ms intervals must not hide every fifth generation. */
static void visible_steps(void) {
    const int samples[]={67,125,177,200};
    for(unsigned phase=0;phase<4;++phase)for(int side=0;side<2;++side)
    for(int shared=0;shared<3;++shared){
        struct flan_display d={0};
        struct flan_input s={.design=FLAN_LIFE,.side=side,.active=1,.battery=90,.shared=shared,
                             .sync={.life=FLAN_LIFE_LEFT|FLAN_LIFE_RIGHT}};
        unsigned last=0;
        for(unsigned now=0;now<=12000;now+=samples[phase]){
            unsigned renders=d.renders;
            s.sync.ms=now;
            flan_display_step(&d,&s,now);
            if(last!=d.world.generation){
                assert(last+1==d.world.generation&&renders+1==d.renders);
                last=d.world.generation;
            }
        }
        assert(last>=55&&d.renders<=63);
    }
    puts("Life: every active generation visible at 67, 125, 177 and 200 ms sampling");
}
int main(void) {
    visible_steps();
    struct flan_world counted={0};
    assert(flan_world_count(&counted,2)==0);
    memset(counted.cells,255,sizeof counted.cells);
    assert(flan_world_count(&counted,0)==880 && flan_world_count(&counted,1)==880);
    assert(flan_world_count(&counted,2)==1760);

    /* The rule, for every way the lands can be joined. */
    for (unsigned flags = 0; flags < 4; ++flags) for (int round = 0; round < 60; ++round) {
        struct flan_world w; memset(&w, 0, sizeof w); w.begun = true;
        for (int i = 0; i < FLAN_WORLD_BYTES; ++i) w.cells[i] = round % 3 ? (uint8_t)rnd() : (uint8_t)(rnd() & rnd());
        struct flan_sync m = {.ms = 10 * FLAN_TICK_MS, .life = (uint8_t)flags}; uint16_t none[2] = {0, 0};
        uint8_t expect[FLAN_WORLD_BYTES], cells[FLAN_WORLD_BYTES]; memcpy(cells, w.cells, sizeof cells);
        flan_world_live(&w, 10, false); flan_world_hear(&w, &m, none);
        /* Nothing yet: what a message asks for takes effect a few ticks on. */
        flan_world_live(&w, 10 + FLAN_TURN_AHEAD - 1, false); assert(!memcmp(w.cells, cells, sizeof cells) && !w.generation);
        for (int g = 0; g < 6; ++g) {
            flan_world_live(&w, 10 + FLAN_TURN_AHEAD + g, false);
            plain(cells, expect, flags); assert(!memcmp(w.cells, flags ? expect : cells, sizeof cells)); memcpy(cells, w.cells, sizeof cells);
        }
        assert(w.generation == (flags ? 6u : 0u));
    }
    /* Typing for five minutes: the right hears everything 0-230 ms late and lives the same world. */
    static struct pair p; memset(&p, 0, sizeof p);
    unsigned hand[2] = {0, 0}; uint32_t now = 1000; uint8_t flags = FLAN_LIFE_LEFT | FLAN_LIFE_RIGHT;
    for (; now < 301000; now += 25) {
        if (rnd() % 8 == 0) ++hand[rnd() & 1];
        if (now == 100000) flags = FLAN_LIFE_LEFT; if (now == 160000) flags = FLAN_LIFE_RIGHT; if (now == 200000) flags = 3;
        if (now == 240000) flags |= FLAN_LIFE_REST; if (now == 270000) flags &= ~FLAN_LIFE_REST;
        struct flan_sync m = {.ms = now, .hand = {hand[0] & 1023, hand[1] & 1023}, .life = flags};
        if (!p.heard[0] || !flan_sync_wait(&p.sent, &m, now)) { send(&p, &m, now, rnd() % 231, false); p.sent = m; }
        deliver(&p, now);
        /* Each half looks at its world when its display does, not on the same instants. */
        if (now % 125 == 0) flan_world_live(&p.w[0], now / FLAN_TICK_MS, true);
        if (now % 200 == 75) flan_world_live(&p.w[1], (now - 40) / FLAN_TICK_MS, false);
        if (now % 1000 == 0 && now > 2000 && !(flags & FLAN_LIFE_REST)) {
            /* compared at a tick both have lived through: what was asked for up to it has arrived */
            flan_world_live(&p.w[1], p.w[0].tick, false);
            assert(p.w[1].tick == p.w[0].tick && same(&p));
        }
    }
    uint32_t lived = p.w[0].generation;
    assert(lived > 1200 && lived < 1400);    /* 270 s at five generations/s, 30 s idle at one per two seconds */
    assert(flan_world_count(&p.w[0], 0) && flan_world_count(&p.w[0], 1));
    /* The right misses twenty seconds of messages: the worlds part. */
    for (; now < 330000; now += 25) {
        if (rnd() % 6 == 0) ++hand[rnd() & 1];
        struct flan_sync m = {.ms = now, .hand = {hand[0] & 1023, hand[1] & 1023}, .life = 3};
        if (!flan_sync_wait(&p.sent, &m, now)) { send(&p, &m, now, 100, now < 321000); p.sent = m; }
        deliver(&p, now);
        if (now % 125 == 0) { flan_world_live(&p.w[0], now / FLAN_TICK_MS, true); flan_world_live(&p.w[1], now / FLAN_TICK_MS, false); }
    }
    assert(!same(&p));
    /* The left holds the sowing, takes a copy and sends it, a part every 100 ms; the right goes on
     * living meanwhile and, when the copy is whole, lives on from it: the same world again. */
    uint8_t copies = p.w[0].copies; unsigned stage = 0; bool sending = false, held = true;
    for (uint32_t end = now + 20000; now < end; now += 25) {
        if (rnd() % 6 == 0) ++hand[rnd() & 1];
        struct flan_sync m = {.ms = now, .hand = {hand[0] & 1023, hand[1] & 1023}, .life = (uint8_t)(3 | (held ? FLAN_LIFE_HOLD : 0))};
        if (!flan_sync_wait(&p.sent, &m, now)) { send(&p, &m, now, 100, false); p.sent = m; }
        deliver(&p, now);
        if (now % 125 == 0) { flan_world_live(&p.w[0], now / FLAN_TICK_MS, true); flan_world_live(&p.w[1], (now - 60) / FLAN_TICK_MS, false); }
        if (!sending && p.w[0].copies != copies) { sending = true; stage = 0; }
        if (sending && now % 100 == 0 && stage < FLAN_COPY_STEPS) flan_world_take(&p.w[1], flan_world_send(&p.w[0], stage++));
        if (sending && stage == FLAN_COPY_STEPS) held = false;
    }
    assert(sending && !held && p.w[0].copies == (uint8_t)(copies + 1));
    flan_world_live(&p.w[0], now / FLAN_TICK_MS, true); flan_world_live(&p.w[1], p.w[0].tick, false);
    assert(p.w[1].tick == p.w[0].tick && same(&p));
    /* A copy with a part missing, or with one changed on the way, is not taken. */
    struct flan_world broken = p.w[1]; uint8_t was[FLAN_WORLD_BYTES]; memcpy(was, broken.cells, sizeof was);
    for (unsigned s = 0; s < FLAN_COPY_STEPS; ++s) if (s != 7) flan_world_take(&broken, flan_world_send(&p.w[0], s));
    assert(!broken.copy_ready);
    for (unsigned s = 0; s < FLAN_COPY_STEPS; ++s) { struct flan_wire part = flan_world_send(&p.w[0], s); if (s == 9) part.param1 ^= 4; flan_world_take(&broken, part); }
    assert(!broken.copy_ready && !memcmp(was, broken.cells, sizeof was));
    /* Kept through power-off: the same cells and generation, and it lives on from them. */
    uint8_t kept[FLAN_KEPT_BYTES]; assert(flan_world_keep(&p.w[0], kept));
    static struct flan_world again; flan_world_begin(&again, kept);
    assert(!memcmp(again.cells, p.w[0].cells, FLAN_WORLD_BYTES) && again.generation == p.w[0].generation);
    kept[0] = 9; flan_world_begin(&again, kept); assert(again.generation == 0 && flan_world_count(&again, 0));   /* not ours: the first world */
    /* Alone, a half lives its own land and leaves the other as it was; keys sow. */
    static struct flan_world lone; flan_world_begin(&lone, NULL);
    unsigned other = flan_world_count(&lone, 1);
    for (uint32_t t = 0; t < 400; ++t) flan_world_alone(&lone, t, 0, t % 3 == 0, false);
    assert(lone.generation == 399 && flan_world_count(&lone, 1) == other);
    /* Time it was not looked at is not made up. */
    flan_world_alone(&lone, 100000, 0, 0, false); assert(lone.generation == 399);
    /* The radio form of a message. */
    for (int i = 0; i < 2000; ++i) {
        struct flan_link l = {.design = rnd() % 32, .right = rnd() % 32, .built = rnd() % 32};
        struct flan_sync m = {.ms = rnd() << 8 | (rnd() & 255), .hand = {rnd() & 1023, rnd() & 1023}, .toss = rnd() & 7};
        m.life = flan_life_flags(&l, rnd() & 1, rnd() & 1);
        struct flan_sync back; struct flan_link link; flan_sync_unpack(flan_sync_pack(&m, &l), &back, &link);
        assert(back.ms == m.ms && back.hand[0] == m.hand[0] && back.hand[1] == m.hand[1] && back.toss == m.toss && back.life == m.life);
        assert(link.design == l.design && link.right == l.right && link.built == l.built);
    }
    for(unsigned a=0;a<33;++a)for(unsigned b=0;b<33;++b)for(unsigned c=0;c<33;++c)for(unsigned h=0;h<4;++h){
        struct flan_link l={a,b,c}, out;
        struct flan_sync m={UINT32_MAX,{1023,1015},7,flan_life_flags(&l,h&1,h&2),32}, back;
        flan_sync_unpack(flan_sync_pack(&m,&l),&back,&out);
        assert(!memcmp(&l,&out,sizeof l)&&back.life==m.life&&back.ms==m.ms&&back.toss==7);
        assert(!back.peer_design); /* Local metadata never alters the wire format. */
        assert(back.hand[0]==1023&&back.hand[1]==1015);
    }
    /* Idle is slower life, not frozen life. Input seeds still change its evolution. */
    struct flan_world idle={0},fed={0};
    flan_world_alone(&idle,0,0,0,true);flan_world_alone(&fed,0,0,0,true);
    for(unsigned t=1;t<=100;++t){flan_world_alone(&idle,t,0,0,true);flan_world_alone(&fed,t,0,t==10?4:0,true);}
    assert(idle.generation==10 && fed.generation==10);
    assert(memcmp(idle.cells,fed.cells,FLAN_WORLD_BYTES));
    idle.generation=UINT32_MAX-1;
    flan_world_alone(&idle,101,0,0,false);flan_world_alone(&idle,102,0,0,false);
    assert(idle.generation==UINT32_MAX);
    printf("Automaton: rule equal to a plain reading for every joining, %u generations lived alike by two halves, a missed stretch mended by a copy, kept and begun again\n", (unsigned)lived);
    return 0;
}
