/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "life.h"
#include "assets.h"
#include "drawing.h"
#include <string.h>

#define ROW ((1ull << 44) - 1)
#define LAND ((1ull << 22) - 1)
/* A row as a number: its first cell is the highest of 44 bits, so the left land is the high half. */
static uint64_t row_get(const uint8_t *g, int y) {
    int start = y * 44; const uint8_t *p = g + (start >> 3); uint64_t v = 0;
    for (int i = 0; i < 6; ++i) v = v << 8 | p[i];
    return v >> (4 - (start & 7)) & ROW;
}
static void row_put(uint8_t *g, int y, uint64_t row) {
    int start = y * 44, shift = 4 - (start & 7); uint8_t *p = g + (start >> 3); uint64_t v = 0;
    for (int i = 0; i < 6; ++i) v = v << 8 | p[i];
    v = (v & ~(ROW << shift)) | row << shift;
    for (int i = 5; i >= 0; --i) { p[i] = (uint8_t)v; v >>= 8; }
}
/* Conway's rule for every cell of a row at once. The eight neighbours are added as columns of bits:
 * the three above and the three below as two-bit sums, the two beside as another. A cell lives on
 * with two neighbours and is born or lives on with three. The row closes on itself at `width`. */
static uint64_t rule(uint64_t above, uint64_t here, uint64_t below, unsigned width, uint64_t mask) {
#define WEST(f) ((((f) >> 1) | ((f) << (width - 1))) & mask)
#define EAST(f) ((((f) << 1) | ((f) >> (width - 1))) & mask)
    uint64_t aw = WEST(above), ae = EAST(above), bw = WEST(below), be = EAST(below), hw = WEST(here), he = EAST(here);
    uint64_t a0 = aw ^ above ^ ae, a1 = (aw & above) | (aw & ae) | (above & ae);
    uint64_t b0 = bw ^ below ^ be, b1 = (bw & below) | (bw & be) | (below & be);
    uint64_t h0 = hw ^ he, h1 = hw & he;
    uint64_t ones = a0 ^ b0 ^ h0, carry = (a0 & b0) | (a0 & h0) | (b0 & h0);
    /* Two or three neighbours: exactly one of the four twos. */
    uint64_t p = a1 ^ b1, q = a1 & b1, r = h1 ^ carry, s = h1 & carry;
    uint64_t one_two = (p ^ r) & ~(q | s | (p & r));
    return one_two & (ones | here);
#undef WEST
#undef EAST
}
static void step(struct flan_world *w) {
    bool left = w->flags & FLAN_LIFE_LEFT, right = w->flags & FLAN_LIFE_RIGHT;
    uint64_t first = row_get(w->cells, 0), above = row_get(w->cells, 39), here = first;
    ++w->writes;
    for (int y = 0; y < 40; ++y) {
        uint64_t below = y == 39 ? first : row_get(w->cells, y + 1), next = here;
        if (left && right) next = rule(above, here, below, 44, ROW);
        else {
            /* A land whose display shows something else waits as it is. */
            if (left) next = (next & LAND) | rule(above >> 22, here >> 22, below >> 22, 22, LAND) << 22;
            if (right) next = (next & ~LAND) | rule(above & LAND, here & LAND, below & LAND, 22, LAND);
        }
        row_put(w->cells, y, next);
        above = here; here = below;
    }
    ++w->writes; if (w->generation != UINT32_MAX) ++w->generation;
}
/* A glider on a land. Where and which way follow from the generation, so both halves put the same
 * one in the same place. A hand whose display shows something else sows on the land that is shown. */
static void sow(struct flan_world *w, unsigned hand, unsigned index) {
    static const int8_t glider[5][2] = {{1,0},{2,1},{0,2},{1,2},{2,2}};
    unsigned land = w->flags & (hand ? FLAN_LIFE_RIGHT : FLAN_LIFE_LEFT) ? hand : !hand;
    uint32_t hash = (w->generation * 2654435761u) ^ (hand * 40503u + index * 9973u + 17u);
    hash ^= hash >> 15; hash *= 2246822519u; hash ^= hash >> 13;
    int x = (int)(hash % 19), y = (int)((hash >> 8) % 37); bool mirror = hash & (1u << 20), turn = hash & (1u << 21);
    ++w->writes;
    for (int i = 0; i < 5; ++i) {
        int dx = mirror ? 2 - glider[i][0] : glider[i][0], dy = turn ? 2 - glider[i][1] : glider[i][1];
        fd_set(w->cells, (y + dy) * 44 + (int)land * 22 + x + dx, 1);
    }
    ++w->writes;
}
/* Rows with their first cell in the highest of `w` bits. */
static const uint64_t ten[] = {0x3ff};
static const uint64_t fleet[] = {0x480, 0x40, 0x440, 0x3c0, 0x0, 0x0, 0x18, 0x42, 0x1, 0x41, 0x3f, 0x0, 0x0, 0x480, 0x40, 0x440, 0x3c0};
static const uint64_t galaxy[] = {0x1fb, 0x1fb, 0x3, 0x183, 0x183, 0x183, 0x180, 0x1bf, 0x1bf};
static const uint64_t gun[] = {0x800, 0x2800, 0xc0c003, 0x110c003, 0xc0208c000, 0xc022c2800, 0x2080800, 0x1100000, 0xc00000};
static const uint64_t seven[] = {0x7, 0x0, 0x2, 0x0, 0x7};
/* And how far around, ahead of a fleet too, the ground is cleared for it. */
static const struct { const uint64_t *rows; uint8_t w, h, around, ahead, above; } patterns[] = {
    {ten, 10, 1, 6, 6, 8}, {fleet, 11, 17, 3, 12, 3}, {galaxy, 9, 9, 6, 6, 6}, {gun, 36, 9, 4, 4, 6}, {seven, 3, 5, 8, 8, 7}};
/* Where a pattern stands follows from the message that brought it, in the lands then shown. */
static void stand(unsigned pattern, unsigned flags, struct flan_omen *o) {
    unsigned place = pattern >> 2 & 31;
    bool both = (flags & (FLAN_LIFE_LEFT | FLAN_LIFE_RIGHT)) == (FLAN_LIFE_LEFT | FLAN_LIFE_RIGHT);
    unsigned kind = pattern & 3, land = both ? place & 1 : !(flags & FLAN_LIFE_LEFT);
    if (kind == 3 && !both) kind = 4;
    o->rows = patterns[kind].rows; o->w = patterns[kind].w; o->h = patterns[kind].h;
    int x = (int)(22 * land) + 11 + (int)(place >> 1) % 5 - 2, y = 11 + (int)(place >> 3) * 3;
    if (kind == 1) x = both ? 6 : (int)(22 * land) + 6;
    if (kind == 3) { x = 22; y = 8; }
    int from = both ? 0 : (int)(22 * land), to = both ? 43 : from + 21;
    o->x = (int8_t)(x - o->w / 2); o->y = (int8_t)(y - o->h / 2);
    o->left = (int8_t)fd_clamp(o->x - patterns[kind].around, from, to);
    o->right = (int8_t)fd_clamp(o->x + o->w - 1 + patterns[kind].ahead, from, to);
    o->top = (int8_t)fd_clamp(o->y - patterns[kind].above, 0, 39);
    o->bottom = (int8_t)fd_clamp(o->y + o->h - 1 + patterns[kind].above, 0, 39);
}
bool flan_world_omen(const struct flan_world *w, unsigned turn, struct flan_omen *o) {
    const struct flan_turn *t = &w->turns[turn % 8];
    if (!t->waiting || !t->pattern || !(t->flags & (FLAN_LIFE_LEFT | FLAN_LIFE_RIGHT))) return false;
    stand(t->pattern, t->flags, o); o->tick = t->tick;
    return true;
}
static void settle(struct flan_world *w, unsigned pattern) {
    struct flan_omen o; stand(pattern, w->flags, &o);
    uint64_t taken = ((1ull << (o.right - o.left + 1)) - 1) << (43 - o.right);
    ++w->writes;
    for (int y = o.top; y <= o.bottom; ++y) {
        uint64_t row = row_get(w->cells, y) & ~taken;
        if (y >= o.y && y < o.y + o.h) row |= o.rows[y - o.y] << (44 - o.x - o.w);
        row_put(w->cells, y, row);
    }
    ++w->writes;
}
static uint32_t word(const uint8_t *p) { return p[0] | p[1] << 8 | p[2] << 16 | (uint32_t)p[3] << 24; }
static void put_word(uint8_t *p, uint32_t v) { p[0] = (uint8_t)v; p[1] = (uint8_t)(v >> 8); p[2] = (uint8_t)(v >> 16); p[3] = (uint8_t)(v >> 24); }
static uint32_t sum(const uint8_t *cells) {
    uint32_t hash = 2166136261u;
    for (int i = 0; i < FLAN_WORLD_BYTES; ++i) hash = (hash ^ cells[i]) * 16777619u;
    return hash;
}

void flan_world_begin(struct flan_world *w, const uint8_t *kept) {
    memset(w, 0, sizeof(*w));
    if (kept && kept[0] == 1) { w->generation = word(kept + 1); memcpy(w->cells, kept + 5, FLAN_WORLD_BYTES); }
    else for (int y = 0; y < 40; ++y) for (int x = 0; x < 22; ++x) {
        if (fd_bit(flan_life_seeds[0], y * 22 + x)) fd_set(w->cells, y * 44 + x, 1);
        if (fd_bit(flan_life_seeds[4], y * 22 + x)) fd_set(w->cells, y * 44 + 22 + x, 1);
    }
    w->begun = true;
}
bool flan_world_keep(const struct flan_world *w, uint8_t kept[FLAN_KEPT_BYTES]) {
    const volatile uint8_t *writes = &w->writes;
    uint8_t before = *writes;
    kept[0] = 1; put_word(kept + 1, w->generation); memcpy(kept + 5, w->cells, FLAN_WORLD_BYTES);
    return !(before & 1) && *writes == before;
}
void flan_world_hear(struct flan_world *w, const struct flan_sync *m, const uint16_t before[2]) {
    if (!w->begun) flan_world_begin(w, NULL);
    struct flan_turn turn = {.tick = m->ms / FLAN_TICK_MS + FLAN_TURN_AHEAD, .flags = m->life, .waiting = true};
    if (!(m->life & FLAN_LIFE_HOLD)) for (int h = 0; h < 2; ++h) {
        unsigned from = before[h] & 1023, to = from + ((m->hand[h] - from) & 1023), gliders = to / FLAN_SOW_EVERY - from / FLAN_SOW_EVERY;
        turn.sow |= (uint8_t)((gliders > 2 ? 2 : gliders) << 4 * h);
    }
    /* A serial that comes while the world is being copied waits for the first message after. */
    if (!w->toss) w->toss = (uint8_t)(m->toss + 1);
    else if (!(m->life & FLAN_LIFE_HOLD) && w->toss != m->toss + 1) {
        w->toss = (uint8_t)(m->toss + 1);
        uint32_t hash = m->ms * 2654435761u;
        if (!flan_toss_voids(m)) turn.pattern = (uint8_t)(0x80u | (hash >> 27) << 2 | (m->toss & 3u));
    }
    /* One that arrived after its tick takes effect at the next: the halves differ until a copy. */
    if (w->timed && !w->alone && (int32_t)(turn.tick - w->tick) <= 0) turn.tick = w->tick + 1;
    w->turns[w->turn] = turn; w->turn = (w->turn + 1) % 8;
}
static bool adopt(struct flan_world *w) {
    ++w->writes;
    memcpy(w->cells, w->copy, FLAN_WORLD_BYTES); w->generation = w->copy_generation;
    ++w->writes;
    /* What was asked for up to the copy is in its cells; only the flags are still to take. */
    for (int i = 0; i < 8; ++i) { struct flan_turn *turn = &w->turns[(w->turn + i) % 8];
        if (turn->waiting && (int32_t)(turn->tick - w->copy_tick) <= 0) { w->flags = turn->flags; turn->waiting = false; } }
    w->tick = w->copy_tick; w->timed = true; w->alone = false; w->copy_ready = false;
    return true;
}
bool flan_world_live(struct flan_world *w, uint32_t tick, bool left) {
    if (!w->begun) flan_world_begin(w, NULL);
    bool changed = w->copy_ready && adopt(w);
    /* The right half's reading of the shared clock may step back a little: then the world waits.
     * A clock that began again, or one too far on to follow: go on from here. */
    int32_t ahead = (int32_t)(tick - w->tick);
    if (w->timed && !w->alone && ahead < 0 && ahead > -50) return changed;
    if (!w->timed || w->alone || ahead < 0 || ahead > 15000) { w->tick = tick; w->timed = true; w->alone = false; }
    for (unsigned budget = 64; w->tick != tick && budget;) {
        uint32_t next = w->tick + 1;
        if (!flan_life_runs(w->flags)) {
            /* Nothing happens until something is asked for. */
            next = tick;
            for (int i = 0; i < 8; ++i) if (w->turns[i].waiting && (int32_t)(w->turns[i].tick - w->tick) > 0 && (int32_t)(w->turns[i].tick - next) < 0) next = w->turns[i].tick;
        }
        w->tick = next;
        bool held = w->flags & FLAN_LIFE_HOLD;
        for (int i = 0; i < 8; ++i) { struct flan_turn *turn = &w->turns[(w->turn + i) % 8];
            if (!turn->waiting || (int32_t)(turn->tick - next) > 0) continue;
            w->flags = turn->flags; turn->waiting = false;
            if (w->flags & (FLAN_LIFE_LEFT | FLAN_LIFE_RIGHT)) for (unsigned h = 0; h < 2; ++h) for (unsigned n = 0; n < (turn->sow >> 4 * h & 15u); ++n) { sow(w, h, n); changed = true; }
            if (turn->pattern && (w->flags & (FLAN_LIFE_LEFT | FLAN_LIFE_RIGHT))) { settle(w, turn->pattern); changed = true; }
        }
        if (flan_life_runs(w->flags) && (!(w->flags & FLAN_LIFE_REST) || next % 10 == 0)) { step(w); changed = true; }
        --budget;
        if (left && !held && (w->flags & FLAN_LIFE_HOLD)) {
            memcpy(w->copy, w->cells, FLAN_WORLD_BYTES); w->copy_tick = w->tick; w->copy_generation = w->generation; ++w->copies;
        }
    }
    return changed;
}
bool flan_world_alone(struct flan_world *w, uint32_t tick, unsigned side, unsigned presses, bool resting) {
    if (!w->begun) flan_world_begin(w, NULL);
    w->flags = (side ? FLAN_LIFE_RIGHT : FLAN_LIFE_LEFT) | (resting ? FLAN_LIFE_REST : 0);
    /* It lives while its display runs: time it was not looked at is not made up. */
    if (!w->timed || !w->alone || (int32_t)(tick - w->tick) < 0 || tick - w->tick > 10) { w->tick = tick; w->timed = true; w->alone = true; }
    for (int i = 0; i < 8; ++i) w->turns[i].waiting = false;
    w->pressed = (uint16_t)(w->pressed + presses > 4 * FLAN_SOW_EVERY ? 4 * FLAN_SOW_EVERY : w->pressed + presses);
    bool changed = false;
    for (; w->tick != tick; ++w->tick) {
        if (w->pressed >= FLAN_SOW_EVERY) { w->pressed -= FLAN_SOW_EVERY; sow(w, side, 0); }
        if (!resting || (w->tick + 1) % 10 == 0) { step(w); changed = true; }
    }
    return changed;
}
struct flan_wire flan_world_send(const struct flan_world *w, unsigned stage) {
    if (stage == 0) return (struct flan_wire){.param1 = w->copy_tick, .param2 = w->copy_generation, .position = FLAN_COPY_BEGIN};
    if (stage > FLAN_COPY_PARTS) return (struct flan_wire){.param1 = sum(w->copy), .param2 = w->copy_tick, .position = FLAN_COPY_END};
    uint8_t part[8] = {0}; unsigned at = (stage - 1) * 8, length = FLAN_WORLD_BYTES - at < 8 ? FLAN_WORLD_BYTES - at : 8;
    memcpy(part, w->copy + at, length);
    return (struct flan_wire){.param1 = word(part), .param2 = word(part + 4), .position = (uint8_t)(stage - 1)};
}
void flan_world_take(struct flan_world *w, struct flan_wire m) {
    if (m.position == FLAN_COPY_BEGIN) { w->copy_ready = false; w->copy_tick = m.param1; w->copy_generation = m.param2; w->copy_parts = 0; }
    else if (m.position < FLAN_COPY_PARTS) {
        uint8_t part[8]; unsigned at = m.position * 8u, length = FLAN_WORLD_BYTES - at < 8 ? FLAN_WORLD_BYTES - at : 8;
        put_word(part, m.param1); put_word(part + 4, m.param2); memcpy(w->copy + at, part, length);
        w->copy_parts |= 1u << m.position;
    } else if (m.position == FLAN_COPY_END) {
        /* Whole, and the one that was begun: otherwise the next copy mends it. */
        if (w->copy_parts == (1u << FLAN_COPY_PARTS) - 1 && m.param2 == w->copy_tick && m.param1 == sum(w->copy)) w->copy_ready = true;
        w->copy_parts = 0;
    }
}
unsigned flan_world_count(const struct flan_world *w, unsigned side) {
    unsigned count = 0;
    for (int y = 0; y < 40; ++y) { uint64_t row = row_get(w->cells, y); count += (unsigned)__builtin_popcountll(side==2 ? row : side ? row & LAND : row >> 22); }
    return count;
}
