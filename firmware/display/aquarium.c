/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "aquarium.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "assets.h"
#include "drawing.h"
#include "duo.h"

/* Positions run in 1/256 px and are rounded once, where they are drawn. */
#define FX 256
static int rnd(int fx) { return (fx + FX / 2) >> 8; }
/* A slow swing of `amp` px over `period` ms, in 1/256 px. */
static int swing(uint32_t t, uint32_t period, int amp) { return fd_sin((int)((t % period) * 256 / period)) * amp; }
static int ease_out(int q) { q = fd_clamp(q, 0, 256); return 256 - (256 - q) * (256 - q) / 256; }

struct view { uint8_t *p; int ox, top, bottom, ink; bool dark; };
static void put(const struct view *v, int x, int y, int c) {
    if (x >= 0 && x < 68 && y >= v->top && y < v->bottom) fd_pixel(v->p, x, y, c);
}
static void span_rect(const struct view *v, int x, int y, int w, int h, int c) {
    for (int yy = y; yy < y + h; ++yy) for (int xx = x; xx < x + w; ++xx) put(v, xx, yy, c);
}

/* Draw a horizontal slice of the authored image into its new width. The first pass puts white
 * around the silhouette so transparent spaces between moving limbs also read on a dark tank. */
static void slice(const struct view *v, const struct flan_sprite *s, int x, int y,
                  int sy, int width, bool flip, bool outline, int tail, int wag) {
    int step = (s->w << 8) / width, u = step / 2;
    for (int dx = 0; dx < width; ++dx, u += step) {
        int sx = u >> 8, bit = sy * s->w + (flip ? s->w - 1 - sx : sx);
        if (!fd_bit(s->mask, bit)) continue;
        int dy = y + ((tail > 0 ? (flip ? s->w - 1 - sx : sx) < tail : (flip ? s->w - 1 - sx : sx) >= s->w + tail) ? wag : 0);
        if (outline) span_rect(v, x + dx - 1, dy - 1, 3, 3, 1);
        else put(v, x + dx, dy, fd_bit(s->bits, bit));
    }
}

/* Deform the bell against its rim. The trailing rows stretch behind the stroke and a wave
 * travels down them, while the rim stays attached. The turtle and octopus keep the shell or
 * mantle registered and paddle with the rows below it. */
static void swimmer(const struct view *v, unsigned species, int x, int y, uint32_t e, int facing) {
    const struct flan_sprite *s = &flan_marine[species];
    if (x > 73 || x + s->w < -5 || y > v->bottom || y + s->h + 10 < v->top) return;
    if (species <= FLAN_BLUE) {
        bool gold = species == FLAN_GOLD;
        int wag = fd_sin((int)(e / (gold ? 3 : 2))) / 128;
        for (int pass = 0; pass < 2; ++pass) for (int row = 0; row < s->h; ++row)
            slice(v, s, x, y+row, row, s->w, facing != (gold ? 1 : -1), pass == 0, gold ? 7 : -6, wag);
        return;
    }
    bool jelly = species == FLAN_JELLY, puffer = species == FLAN_PUFFER;
    uint32_t beat = jelly ? 1800 : species == FLAN_OCTOPUS ? 2600 : 2400;
    int phase = (int)((e % beat) * 256 / beat);
    /* Contract through the thrust, unfold more slowly through the glide. */
    int pulse = phase < 80 ? fd_smooth(phase * 256 / 80) : fd_smooth((256 - phase) * 256 / 176);
    int joint = jelly ? 15 : puffer ? s->h : species == FLAN_TURTLE ? 17 : 14;
    int alarm=puffer ? (e<14000?0:e<18500?fd_smooth((int)(e-14000)*256/4500):e<20500?256:e<25500?256-fd_smooth((int)(e-20500)*256/5000):0) : 0;
    int crown = joint + (jelly ? 3 * pulse / 256 : puffer ? -3+5*alarm/256 : 0);
    int fringe = s->h - joint;
    int length = jelly ? fringe + 6 + fd_sin(phase - 38) * 3 / 256 : fringe;
    /* Authored turtle faces left; puffer faces right; octopus jets mantle-first. */
    bool flip = species == FLAN_TURTLE ? facing > 0 : species == FLAN_PUFFER ? facing < 0 : species == FLAN_OCTOPUS && facing < 0;
    for (int pass = 0; pass < 2; ++pass) {
        for (int row = 0; row < crown + length; ++row) {
            int below = row - crown, width = s->w, shift = 0;
            int sy = below < 0 ? row * joint / crown : joint + below * fringe / length;
            if (jelly) {
                width -= 5 * pulse / 256;
                if (below > 0) {
                    shift = fd_sin(phase - below * 8) * below / (256 * 3);
                    width += fd_sin(phase - below * 5) * below / (256 * 4);
                }
            } else if (puffer) width += -5+8*alarm/256;
            else if (below > 0) {
                shift = fd_sin(phase - below * 4) * below / (256 * 2);
                width += fd_sin(phase - 32) * below / (256 * 3);
            }
            slice(v, s, x + shift + (s->w - width) / 2, y + row + joint - crown,
                  sy, width, flip, pass == 0, 0, 0);
        }
    }
}
/* Small art of the tank's own, in ink: rows with their leftmost pixel in the highest of `w` bits. */
struct art { uint8_t w, h; const uint16_t *rows; };
static void art(const struct view *v, const struct art *a, int x, int y, bool flip, int c) {
    for (int r = 0; r < a->h; ++r) for (int col = 0; col < a->w; ++col)
        if (a->rows[r] >> (a->w - 1 - col) & 1) put(v, x + (flip ? a->w - 1 - col : col), y + r, c);
}
static const uint16_t crab_a[] = {0x180c, 0x2412, 0x2c1a, 0x1d5c, 0x550, 0xff8, 0x1bec, 0x3ffe, 0x57f5, 0x2a2a};
static const uint16_t crab_b[] = {0x180c, 0x2412, 0x2c1a, 0x1d5c, 0x550, 0xff8, 0x1bec, 0x3ffe, 0x2ffa, 0x5415};
static const struct art crab[2] = {{15, 10, crab_a}, {15, 10, crab_b}};
static const uint16_t star_rows[] = {0x20, 0x70, 0x70, 0x50, 0x7ff, 0x3de, 0x1fc, 0xf8, 0x1dc, 0x38e, 0x306};
static const struct art star = {11, 11, star_rows};
/* The seahorse faces left: snout, eye, fin, curled tail. */
static const uint16_t horse_rows[] = {0xf0, 0x1f8, 0x7b8, 0xffc, 0x7c, 0x7e, 0x3f, 0x3c, 0x7c, 0xfc, 0xf8, 0x78, 0x38, 0x18, 0x98, 0x158, 0x130, 0xc0};
static const struct art horse = {12, 18, horse_rows};
static const uint16_t coral_rows[] = {0x2222, 0x2a2a, 0x1aac, 0xba8, 0x2964, 0x1d4c, 0x6e8, 0x258, 0x370, 0x1e0, 0xc0, 0xc0, 0x1e0, 0x3f0};
static const struct art coral = {15, 14, coral_rows};
/* A young hunter follows the puffer, turns around and flees head-first. */
static const uint16_t hunter_rows[]={0x00c0,0x0060,0x047f,0x0fff,0x1ffb,0x0fff,0x0478,0x0020};
static const struct art hunter={13,8,hunter_rows};
static const uint16_t clam_rows[] = {0xf8, 0x306, 0x555, 0x7ff, 0x3fe};
static const struct art clam = {11, 5, clam_rows};
static const uint16_t fry_rows[] = {0x26, 0x1f, 0x26};
static const struct art fry = {6, 3, fry_rows};

/* The floor's top row at world column x: a low dune. */
static int sand_top(int bottom, int x) { return bottom - 9 + (fd_sin(x * 5 & 255) + fd_sin((x * 13 + 70) & 255)) / 300; }

/* What a half shows of the floor, the plants and the creatures that live on it, by its window. */
/* Where each thing stands; -1 for none. */
struct place { int16_t kelp[2], kelp_h[2], coral, star, vent, horse, crab_from, anemone; };
static const struct place homes[2] = {
    {{6, 62}, {70, 50}, 11, 44, 32, 49, -1, 55},
    {{73, 131}, {56, 74}, 112, -1, -1, 75, 82, 92},
};

static void kelp(const struct view *v, int x, int base, int h, uint32_t t, int phase) {
    for (int k = 0; k <= h; ++k) {
        /* the higher, the wider it sways, slowly, as one strand */
        int off = swing(t + (uint32_t)phase + (uint32_t)k * 45, 5200, 4) * k / h;
        int sx = x + rnd(off) - v->ox, y = base - k;
        put(v, sx, y, v->ink); if (k < 4) put(v, sx + 1, y, v->ink);
        /* Tapered blades trail the stem, with space between their silhouettes. */
        if (k > 4 && k % 6 == 0) {
            int side = (k / 6) & 1, len = 4 + (k / 12) % 2;
            int lag = rnd(swing(t + (uint32_t)phase + (uint32_t)k * 45 + 700, 5200, 2));
            for (int b = 1; b <= len; ++b) {
                int bx = (side ? sx + 1 + b : sx - b) + lag * b / len, by = y - (b + 1) / 2;
                put(v, bx, by, v->ink);
                if (b > 1 && b < len) put(v, bx, by - 1, v->ink);
            }
        }
    }
}
/* An anemone: a mound and its tentacles, each swaying a little after the one before. */
static void anemone(const struct view *v, int x, int base, uint32_t t) {
    for (int dx = -4; dx <= 4; ++dx) for (int y = 0; y < 3 - (dx * dx) / 8; ++y) put(v, x + dx - v->ox, base - y, v->ink);
    for (int k = 0; k < 7; ++k) {
        int root = x - 6 + k * 2, h = 6 + (k == 3 ? 3 : (k * 5) % 3);
        for (int j = 1; j <= h; ++j) {
            int bend = swing(t + (uint32_t)k * 260, 2300, 2) * j / h + (root - x) * j * FX / 12;
            put(v, root + rnd(bend) - v->ox, base - 2 - j, v->ink);
        }
        put(v, root + rnd(swing(t + (uint32_t)k * 260, 2300, 2) + (root - x) * h * FX / 12) - v->ox + 1, base - 2 - h, v->ink);
    }
}
static void floor_and_home(const struct view *v, const struct place *home, uint32_t t, int bottom, bool residents) {
    int top = bottom - 9;
    for (int x = 0; x < 68; ++x) {
        int wx = x + v->ox, y0 = sand_top(bottom, wx);
        put(v, x, y0, v->ink);
        /* the sand: grains on its own paper, a little denser below */
        for (int y = y0 + 1; y < bottom; ++y) {
            put(v, x, y, !v->ink);
            unsigned grain = (unsigned)wx * 73856093u ^ (unsigned)y * 19349663u;
            grain ^= grain >> 13; grain *= 0x5bd1e995u; grain ^= grain >> 15;
            if (grain % (y > top + 4 ? 4u : 7u) == 0) put(v, x, y, v->ink);
        }
    }
    /* pebbles */
    for (int i = 0; i < 3; ++i) {
        int wx = home->kelp[0] + 15 + i * 17, y = sand_top(bottom, wx) + 3 + i % 2;
        span_rect(v, wx - v->ox, y, 2, 1, v->ink); put(v, wx - v->ox + 2 - i % 2 * 3, y + 1, v->ink);
    }
    for (int i = 0; i < 2; ++i) kelp(v, home->kelp[i], sand_top(bottom, home->kelp[i]), home->kelp_h[i], t, i * 1700);
    /* a tuft of grass by each strand */
    for (int i = 0; i < 2; ++i) for (int b = -2; b <= 2; ++b) {
        int bx = home->kelp[i] + 3 * b + (b ? 0 : 2), base = sand_top(bottom, bx), hgt = 4 + (b * b * 3 + i) % 4;
        for (int k = 1; k <= hgt; ++k) put(v, bx - v->ox + rnd(swing(t + (uint32_t)(b * 300), 3100, 1) * k / hgt), base - k, v->ink);
    }
    art(v, &coral, home->coral - v->ox, sand_top(bottom, home->coral + 6) - coral.h + 1, false, v->ink);
    if (!residents) return;
    if (home->star >= 0) art(v, &star, home->star - v->ox, sand_top(bottom, home->star + 5) - 6, false, v->ink);
    if (home->vent >= 0) art(v, &clam, home->vent - 5 - v->ox, sand_top(bottom, home->vent) - 3, false, v->ink);
    anemone(v, home->anemone, sand_top(bottom, home->anemone), t);
}

/* Bubbles from a vent by the coral: four at a time, rising and widening, each with its wobble. */
static void bubbles(const struct view *v, int vent, int bottom, uint32_t t) {
    for (int k = 0; k < 4; ++k) {
        uint32_t e = (t + (uint32_t)k * 3500) % 14000;
        int y = sand_top(bottom, vent) - 5 - (int)(e * 7 / 1000);
        int x = vent - v->ox + rnd(swing(e + (uint32_t)k * 400, 1300, 1));
        if (y < v->top + 2) continue;
        int size = e < 3000 ? 1 : e < 8000 ? 2 : 3;
        if (size == 1) put(v, x, y, v->ink);
        else if (size == 2) { put(v, x, y, v->ink); put(v, x + 1, y, v->ink); put(v, x, y + 1, v->ink); put(v, x + 1, y + 1, v->ink); }
        else { put(v, x, y - 1, v->ink); put(v, x - 1, y, v->ink); put(v, x + 1, y, v->ink); put(v, x, y + 1, v->ink); }
    }
}

/* The crab walks its stretch of the floor in short sideways runs, pausing between them, four out
 * and four back; its legs step while it runs. */
static int crab_position(int from,uint32_t t){
    uint32_t e=t%20000,step=e/2500,f=e%2500;
    int moved=(int)(step<4?step:8-step)*9*FX,run=f<700?fd_smooth((int)(f*256/700)):256;
    return from*FX+moved+(step<4?1:-1)*9*run;
}
/* A leftover on the substrate is approached, picked up at contact, then left behind. */
static bool crab_walk(const struct view *v,int from,int bottom,uint32_t t,uint32_t age,int food){
    int x=crab_position(from,t);bool eating=false;
    if(age>=22000&&age<FLAN_FEED_MS){
        int start=rnd(crab_position(from,t-age+22000)),target=food-7,distance=abs(target-start);
        if(distance>64){art(v,&crab[t/120%2],rnd(x)-v->ox,sand_top(bottom,rnd(x)+7)-8,false,v->ink);return false;}
        unsigned trip=500+(unsigned)distance*1000/8,at=22000+trip;
        int q=fd_smooth((int)((age-22000)*256/trip));
        x=(start+(target-start)*q/256)*FX;
        eating=age>=at;
        if(age>at+900){q=fd_smooth((int)((age-at-900)*256/(FLAN_FEED_MS-at-900)));x=target*FX+(crab_position(from,t)-target*FX)*q/256;}
        if(age>=at&&age<at+900){int y=sand_top(bottom,food)-10;put(v,food-v->ox,y-(int)(age/150%2),v->ink);}
    }
    bool stepping=(t/120)%2&&((age>=22000&&age<FLAN_FEED_MS)||t%2500<700);
    art(v,&crab[stepping],rnd(x)-v->ox,sand_top(bottom,rnd(x)+7)-8,false,v->ink);
    return eating;
}
static void seahorse(const struct view *v, int x, int y, uint32_t t) {
    art(v, &horse, x + rnd(swing(t, 5300, 1)) - v->ox, y + rnd(swing(t, 3600, 2)), false, v->ink);
}

/* A swimmer's round: where it starts in the clock, how fast it goes, which way, and how long it stays
 * away. The four large ones take turns in one long round, so the tank is never crowded; across both
 * displays their crossings take twice as long, and so does the round. */
struct round { uint32_t start; uint16_t rest; uint8_t speed; int8_t dir; };
static const struct round rounds[FLAN_SWIMMERS] = {
    {0, 3500, 10, 1}, {6000, 4500, 11, -1}, {0, 0, 6, -1}, {32000, 0, 4, 1},
    {92000, 0, 3, -1}, {64000, 0, 4, -1}, {9000, 7000, 8, 1},
};
#define TURNS 120000u
static bool large(unsigned i) { return i == FLAN_TURTLE || i == FLAN_PUFFER || i == FLAN_JELLY || i == FLAN_OCTOPUS; }
static const uint8_t widths[FLAN_SWIMMERS] = {24, 20, 37, 30, 24, 31, 24};
static uint32_t crossing(unsigned i, bool span) {
    if (i == FLAN_JELLY) return 30u * 1800u;
    if (i == FLAN_PUFFER || i == FLAN_OCTOPUS) {
        int world = span ? FLAN_WORLD : 68, stride = i == FLAN_PUFFER ? 9 : 10;
        uint32_t beat = i == FLAN_PUFFER ? 2400 : 2600;
        return (uint32_t)((world + widths[i] + 6 + stride - 1) / stride) * beat;
    }
    int world = span ? FLAN_WORLD : 68;
    return (uint32_t)(world + widths[i] + 6) * 1000u / rounds[i].speed;
}
static uint32_t period(unsigned i, bool span) { return large(i) ? TURNS * (span ? 2 : 1) : crossing(i, span) + rounds[i].rest; }
static uint32_t elapsed(unsigned i, uint32_t phase, bool span) {
    uint32_t n = period(i, span), start = rounds[i].start * (large(i) && span ? 2 : 1) % n;
    return (phase % n + n - start) % n;
}
uint8_t flan_aquarium_arrivals(uint32_t before, uint32_t after, bool span) {
    uint8_t mask = 0;
    for (unsigned i = 0; i < FLAN_SWIMMERS; ++i)
        if (after - before >= period(i, span) || elapsed(i, after, span) < elapsed(i, before, span)) mask |= 1u << i;
    return mask;
}
uint8_t flan_aquarium_admit(uint8_t mask, uint32_t before, uint32_t after, uint32_t active, bool span) {
    if ((int32_t)(after - before) <= 0) return mask;
    uint8_t arrived = flan_aquarium_arrivals(before, after, span);
    for (unsigned i = 0; i < FLAN_SWIMMERS; ++i) if (arrived & (1u << i)) {
        uint32_t start = after - elapsed(i, after, span);
        unsigned sparse = 0x09u << ((start / 16000) % FLAN_SWIMMERS);
        mask &= (uint8_t)~(1u << i);
        if (flan_since(start, active) < 8000 || ((sparse | (sparse >> FLAN_SWIMMERS)) & (1u << i))) mask |= 1u << i;
    }
    return mask;
}
/* Left edge of a crossing swimmer at `e` ms into its round, in world 1/256 px. */
static int across(unsigned i, uint32_t e, bool span) {
    int world = span ? FLAN_WORLD : 68, from = rounds[i].dir > 0 ? -widths[i] - 3 : world + 3;
    return from * FX + rounds[i].dir * (int)(e * rounds[i].speed * FX / 1000);
}
/* The same distance in eased strides: `stride` px every `beat` ms, in `glide` ms of each. */
static int strides(unsigned i, uint32_t e, bool span, int stride, uint32_t beat, uint32_t glide, bool burst) {
    int world = span ? FLAN_WORLD : 68, from = rounds[i].dir > 0 ? -widths[i] - 3 : world + 3;
    uint32_t k = e / beat, f = e % beat;
    int q = (int)(f * 256 / beat);
    int wave = burst ? ease_out(q) : fd_smooth(q);
    int part = (q * 3 + wave) / 4;
    (void)glide;
    return from * FX + rounds[i].dir * ((int)k * stride * FX + stride * part);
}

/* A smooth clearance envelope, evaluated in shared world coordinates. */
static int clearance(int x,int y,int bx,int by,int radius,int height){
    int dx=abs(x-bx),dy=abs(y-by);if(dx>=radius||dy>=height)return 0;
    return fd_smooth((radius-dx)*256/radius)*fd_smooth((height-dy)*256/height)/256;
}
static int wildlife_avoid(unsigned actor,int x,int y,uint32_t clock,bool span,uint8_t visible){
    int steer=0;
    for(unsigned i=FLAN_TURTLE;i<=FLAN_OCTOPUS;++i){
        if(!(visible&(1u<<i))||i==FLAN_JELLY)continue;
        uint32_t e=elapsed(i,clock,span);if(e>=crossing(i,span))continue;
        int bx=rnd(i==FLAN_TURTLE?across(i,e,span):strides(i,e,span,i==FLAN_PUFFER?9:10,i==FLAN_PUFFER?2400:2600,1600,i==FLAN_OCTOPUS))+widths[i]/2;
        int by=FLAN_HEADER_ROWS+(i==FLAN_PUFFER?40:79);
        int force=clearance(x,y,bx,by,48,39);
        steer+=(actor==FLAN_BLUE&&i==FLAN_PUFFER?1:-1)*force*18/256;
    }
    return fd_clamp(steer,-21,21);
}

/* A portion has four persistent grains. Two nearby fish may intercept one each;
 * uneaten grains reach the sand, rest there, then become part of it. All paths
 * are derived from the portion's birth, so missed frames cannot erase a meal. */
static const int8_t grain_x[4] = {-9, 6, -2, 12};
static void grain(int feed_x, uint32_t age, int j, int bottom, int *x, int *y) {
    uint32_t a = age > (uint32_t)j * 180 ? age - (uint32_t)j * 180 : 0;
    int floor = sand_top(bottom, feed_x + grain_x[j]) - 1;
    int depth = FLAN_HEADER_ROWS + 3 + (int)(a * (unsigned)(5 + (j & 1)) / 1000);
    *y = depth < floor ? depth : floor;
    *x = feed_x + grain_x[j] + (depth < floor ? rnd(swing(a + j * 530u, 4200, 1)) : 0);
}
static void fish_path(unsigned i, uint32_t clock, bool span, int *x, int *y) {
    uint32_t e = elapsed(i, clock, span);
    *x = rnd(across(i, e, span));
    *y = FLAN_HEADER_ROWS + (i == FLAN_GOLD ? 30 : 44) + rnd(swing(e, i == FLAN_GOLD ? 4600 : 3700, 2));
}
struct meal { int16_t x, y; uint16_t bite; int8_t facing; bool chasing, eaten; };
static struct meal meal(unsigned i, uint32_t clock, uint32_t age, int feed_x, int bottom, bool span, bool admitted) {
    struct meal m = {.facing = rounds[i].dir};
    int x, y; fish_path(i, clock, span, &x, &y); m.x = x; m.y = y;
    if (age >= FLAN_FEED_MS || !admitted) return m;
    int x0, y0; fish_path(i, clock - age, span, &x0, &y0);
    int mouth = i == FLAN_GOLD ? 22 : 1, lip = i == FLAN_GOLD ? 8 : 6;
    int dx = feed_x + grain_x[i] - (x0 + mouth), ax = dx < 0 ? -dx : dx;
    /* Notice food ahead. A fish does not swim tail-first toward a portion behind it. */
    if (dx * m.facing < 3 || ax > 72 || x0 + widths[i] < 0 || x0 > (span ? FLAN_WORLD : 68)) return m;
    int dy = y0 + lip - (FLAN_HEADER_ROWS + 8); if (dy < 0) dy = -dy;
    /* Time the longer axis, including the lip offset and one pixel of drift.
     * Smoothstep peaks at 1.5x. Leave room for integer rounding at 8 Hz. */
    int reach = ax + 1 > dy + 5 ? ax + 1 : dy + 5;
    m.bite = (uint16_t)(200 + reach * 54);
    int tx, ty; grain(feed_x, m.bite, (int)i, bottom, &tx, &ty);
    unsigned notice=180;
    int q = fd_smooth((int)(age <= notice ? 0 : age < m.bite ? (age-notice)*256/(m.bite-notice) : 256));
    int fx = x0 + (tx - mouth - x0) * q / 256, fy = y0 + (ty - lip - y0) * q / 256;
    m.eaten = age >= m.bite;
    /* After swallowing, leave in the same direction. Rejoin the clock only at
     * a subsequent off-screen entry, never by sliding backwards to the old path. */
    int world = span ? FLAN_WORLD : 68;
    unsigned distance = m.facing > 0 ? world + 4 - (tx - mouth) : tx - mouth + widths[i] + 4;
    uint32_t exit_age = m.bite + 300 + (distance * 1000 + rounds[i].speed - 1) / rounds[i].speed;
    uint32_t resume = exit_age + period(i, span) - elapsed(i, clock - age + exit_age, span);
    if (m.eaten) {
        uint32_t a = age - m.bite;
        unsigned swim = a > 300 ? a - 300 : 0;
        int rejoin = fd_smooth((int)(swim < 2600 ? swim * 256 / 2600 : 256));
        fx = tx - mouth + m.facing * (int)(swim * rounds[i].speed / 1000);
        fy = ty - lip + (y0 - ty + lip) * rejoin / 256;
    }
    m.chasing = age < resume;
    if (m.chasing) { m.x = (int16_t)fx; m.y = (int16_t)fy; }
    return m;
}

/* The approaching shark keeps a broad rostrum, low lateral eyes and a ventral
 * jaw. Its pale underside and black mouth do not swap identity with the theme. */
#define HUNT_AT 43500u
#define HUNT_PERIOD 97000u
#define BITE_MS 3250u
static int shark_width(int y) {
    if(y < -32 || y > 43)return 0;
    if(y < -22)return 18+(y+32)*27/10;
    if(y < -7)return 45+(y+22)*11/15;
    if(y < 11)return 56-(y+7)*4/18;
    if(y < 27)return 52-(y-11)*12/16;
    return 40-(y-27)*40/16;
}
static void shark(const struct view *v, uint32_t age, bool pair) {
    if (age > 5050) return;
    /* A forward pass keeps momentum through the bite, then exits below the glass. */
    int pass=age<BITE_MS?0:(int)(age-BITE_MS)*256/1800;
    int q=age<BITE_MS?(int)age*256/BITE_MS:256,approach=q*q/256;
    /* Close the final distance through the glass. The full face occludes
     * both windows during the handover, then passes below the viewer. */
    int rush=fd_smooth(((int)age-2370)*256/880);
    int radius=3+approach*(pair?49:35)/256+rush*(pair?158:154)/256+pass/6;
    int unit=64/radius+1;
    int cy=67+approach*19/256+rush*9/256+pass*pass*330/65536;
    int cx=(pair?43+approach*25/256:34)-v->ox;
    int gape=age<1900?0:age<2900?fd_smooth((int)(age-1900)*256/1000):
        age<BITE_MS?256-fd_smooth((int)(age-2900)*256/350):0;
    static const uint8_t threshold[16]={0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5};
    for(int y=v->top;y<v->bottom;++y){
        int ry=(y-cy)*64/radius;
        if(ry < -52 || ry > 56)continue;
        for(int x=0;x<68;++x){
            int rx=(x-cx)*64/radius,ax=abs(rx),width=shark_width(ry);
            bool head=width>0&&ax<=width;
            bool dorsal=ry>=-52&&ry<-27&&ax<=1+(ry+52)/4;
            bool fin=ax>=39&&ax<=112&&ry>=3+(ax-39)*33/73&&ry<=20+(ax-39)*16/73;
            int chin=43+gape*13/256-rx*rx/95;
            bool jaw=ax<44&&ry>=7+rx*rx/220&&ry<=chin;
            if(!head&&!dorsal&&!fin&&!jaw)continue;
            int tone=4;
            if(head){
                /* Cross-light over a rounded snout, then a curved, pale underside.
                 * Keep the surface visible even when the eyes leave the glass. */
                int edge=ry+9-rx*rx/112;
                tone=edge<0?fd_clamp(10+(ry+16)/4-abs(rx+6)/4,3,11)
                           :fd_clamp(15+edge/3-ax/7,10,16);
                if(edge<0&&rx>=-6&&rx<=-3&&ry< -15)tone+=2;
            }
            if(jaw)tone=16;
            bool rim=(head&&ax>=width-unit)||(jaw&&ry>=chin-unit)||
                (dorsal&&ax>=1+(ry+52)/4-unit)||(fin&&ry>=20+(ax-39)*16/73-unit);
            int color=rim?v->ink:threshold[(y&3)*4+((x+v->ox)&3)]<tone;
            /* A narrow lit brow separates the black eye; no rectangular sclera. */
            int brow=-6+(ax-40)*3/13;
            if(head&&ax>=40&&ax<=53&&ry>=brow&&ry<=brow+unit)color=1;
            if(head&&ax>=43-unit&&ax<=49&&ry>brow+unit&&ry<=brow+unit*2+1)color=0;
            /* Paired nasal slits, raised rims and sensory pores. */
            if(head&&radius>=39&&ax>=4&&ax<=16&&ry>=-4&&ry<11){
                int dx=ax-10,dy=ry-1+dx/2;
                if(abs(dx)<=4&&dy>=-1&&dy<=1)color=dy==1||abs(dx)+abs(dy)>4;
                if((ax==5||ax==9||ax==14)&&ry==9-ax/3)color=0;
            }
            if(jaw&&ax<38){
                int lip=12+rx*rx*13/1444,gap=unit+gape*29/256*(1444-rx*rx)/1444;
                if(ry>=lip&&ry<=lip+gap){
                    color=0;
                    if(radius>=18){
                        int upper=abs((rx+84)%14-7),lower=abs((rx+77)%14-7);
                        int depth=gap/3;
                        int up=fd_clamp(9-upper*3,0,depth)*gape/256;
                        int down=fd_clamp(6-lower*2,0,depth)*gape/256;
                        if(ry-lip<up||lip+gap-ry<down)color=1;
                    }
                }
            }
            put(v,x,y,color);
        }
    }
}
void flan_aquarium_tank(uint8_t *p, const struct flan_input *s, uint32_t phase, uint32_t feed_age, uint8_t visible, bool span, int bottom, unsigned feeding) {
    unsigned fed = feeding & 1u, feed_mask = feeding >> 8;
    struct view v = {.p = p, .top = FLAN_HEADER_ROWS, .bottom = bottom, .ink = s->dark, .dark = s->dark};
    const int top = v.top;
    /* The floor and its life: in one tank both halves' grounds, each seen through its window; alone,
     * each half its own. */
    int window = span ? flan_world_x(s->side) : 0, ground = span ? window : s->side ? flan_world_x(1) : 0;
    uint32_t clock = span ? phase : phase + s->side * 61000u;
    bool hunted = phase >= HUNT_AT+BITE_MS;
    uint32_t hunt = phase < HUNT_AT ? HUNT_PERIOD : (phase-HUNT_AT)%HUNT_PERIOD;
    uint32_t since_bite = hunt >= BITE_MS ? hunt-BITE_MS : hunt+HUNT_PERIOD-BITE_MS;
    v.ox = window;
    if ((visible & (1u << FLAN_JELLY)) && elapsed(FLAN_JELLY, clock, span) < crossing(FLAN_JELLY, span)) {
        uint32_t e = elapsed(FLAN_JELLY, clock, span), k = e / 1800, f = e % 1800;
        /* it rises in pulses: up with a push, then a slow sink */
        int lift = f < 900 ? 6 * ease_out((int)(f * 256 / 900)) : 6 * FX - (int)((f - 900) * FX / 900);
        int x = ((span ? 30 : s->side ? 24 : 34) - 12) * FX + swing(e, 7000, 3);
        swimmer(&v, FLAN_JELLY, rnd(x) - v.ox, rnd((bottom + 2) * FX - (int)k * 5 * FX - lift), e, 0);
    }
    int feed_x=(span?flan_world_x(fed):0)+34;bool crab_ate=false;
    v.ox = ground;
    for (unsigned h = 0; h < 2; ++h) {
        if (!span && h != s->side) continue;
        const struct place *home = &homes[h];
        if (home->vent >= 0) bubbles(&v, home->vent, bottom, phase + h * 900);
        floor_and_home(&v,home,phase,bottom,true);
        seahorse(&v,home->horse,top+58+h*6,phase+h*1300);
        if(home->crab_from>=0)
            crab_ate=crab_walk(&v,home->crab_from,bottom,phase+h*7300,feed_age,feed_x-2+(span?0:ground));
    }
    /* The swimmers, in the window of the tank this half shows. */
    v.ox = window;
    struct meal meals[2];
    for (unsigned i = 0; i < 2; ++i) meals[i] = meal(i, clock, feed_age, feed_x, bottom, span, feed_mask & (1u << i));
    for (unsigned i = 0; i < FLAN_SWIMMERS; ++i) {
        if ((!(visible & (1u << i)) && !(i < 2 && meals[i].chasing)) || i == FLAN_JELLY) continue;
        uint32_t e = elapsed(i, clock, span);
        if (e >= crossing(i, span) && !(i < 2 && meals[i].chasing)) continue;
        int x,y;bool fleeing=hunt<3250||(hunted&&e>since_bite);
        switch (i) {
        case FLAN_GOLD:
        case FLAN_BLUE:
            x=meals[i].x;y=meals[i].y;
            if(!meals[i].chasing){
                y+=wildlife_avoid(i,x+widths[i]/2,y+7,clock,span,visible);
                if(!meals[1-i].chasing&&(visible&(1u<<(1-i)))){
                    int close=clearance(x+widths[i]/2,y+7,meals[1-i].x+widths[1-i]/2,meals[1-i].y+7,36,24);
                    y+=(i?1:-1)*close*6/256;
                }
            }
            /* Predator approach gives a real forward escape, not merely a vertical wobble. */
            if(fleeing&&!meals[i].chasing){
                int escape=fd_smooth((int)hunt*256/1900);
                x+=meals[i].facing*escape*95/256;y+=(i?1:-1)*escape*12/256;
            }
            swimmer(&v, i, x - v.ox, y, meals[i].chasing&&!meals[i].eaten?e*3:e, meals[i].facing);
            break;
        case FLAN_TURTLE:
            /* a stroke of its flippers every 2.4 s lifts it a pixel */
            x = across(i, e, span); y = top + 66 + rnd(swing(e, 2400, 1)) + rnd(swing(e, 9000, 2));
            swimmer(&v, i, rnd(x) - v.ox, y, e, rounds[i].dir);
            break;
        case FLAN_PUFFER:
            x = strides(i, e, span, 9, 2400, 1600, false); y = top + 28 + rnd(swing(e, 3100, 2));
            swimmer(&v, i, rnd(x) - v.ox, y, e, rounds[i].dir);
            if (e >= 12000 && e < 36000) {
                uint32_t a = e - 12000;
                int hx, hy = y + 7;
                bool away = a >= 6250;
                if (!away) {
                    int gap = 55 - 46 * fd_smooth((int)a * 256 / 2200) / 256;
                    hx = rnd(x) - gap - hunter.w;
                } else {
                    hx = rnd(strides(i, 18000, span, 9, 2400, 1600, false)) - 9 - hunter.w;
                    if(a>=6500)hx -= (int)((a - 6500) * 43 / 1000);
                }
                hx -= v.ox;
                /* Turn in place through a narrow profile before departing. */
                int width=hunter.w;
                if(a>=6000&&a<6500){int turn=(int)a-6250;if(turn<0)turn=-turn;width=3+turn*10/250;}
                int left=hx+(hunter.w-width)/2;
                for(int pass=0;pass<2;++pass)for(int row=0;row<hunter.h;++row)for(int col=0;col<width;++col){
                    int src=col*hunter.w/width;if(away)src=hunter.w-1-src;
                    if(!(hunter.rows[row]>>(hunter.w-1-src)&1))continue;
                    if(!pass)span_rect(&v,left+col-1,hy+row-1,3,3,!v.ink);
                    else put(&v,left+col,hy+row,v.ink);
                }
            }
            break;
        case FLAN_OCTOPUS: {
            /* jets backwards, mantle first: a push, a long glide, its body lifting with each */
            uint32_t f = e % 2600;
            x = strides(i, e, span, 10, 2600, 1600, true);
            int lift = f < 1600 ? ease_out((int)(f * 256 / 1600)) * 3 : 3 * FX - (int)((f - 1600) * 3 * FX / 1000);
            y = rnd((top + 70) * FX - lift);
            if(fleeing){int escape=fd_smooth((int)hunt*256/2200);x-=escape*18;
                if(hunt>600&&hunt<3250)for(int k=0;k<24;++k){int xx=rnd(x)+27+(k*13)%23,yy=y+10+(k*7)%18;
                    if(k%3!=(int)(hunt/900)%3)put(&v,xx-v.ox,yy,v.ink);}
            }
            swimmer(&v, i, rnd(x) - v.ox, y, e, rounds[i].dir);
            break;
        }
        case FLAN_SCHOOL: {
            static const int8_t at[7][2] = {{0, 0}, {-7, -4}, {-7, 4}, {-14, -2}, {-14, 6}, {-20, 1}, {-21, -6}};
            /* as one: the food turns the whole school, which keeps its shape */
            x = across(i, e, span); int lead = top + 28 + (clock/period(i,span)%3)*12 + rnd(swing(e, 6000, 6)), mid = rnd(x) + 10;
            int turn_x = 0, turn_y = wildlife_avoid(i,mid,lead,clock,span,visible);
            if (turn_y > 0) turn_y = 0;
            for (int m = 0; m < 7; ++m) {
                int mx = rnd(x) + 20 + at[m][0] + turn_x, my = lead + at[m][1] + turn_y + rnd(swing(e + (uint32_t)m * 370, 1100, 1));
                if(fleeing){int escape=fd_smooth((int)hunt*256/1700);mx+=escape*105/256;my+=(m&1?1:-1)*escape*16/256;}
                /* A brief pursuit crosses the school, which accelerates away head-first. */
                unsigned chase=e;
                if(chase>5000){int run=(int)(chase-5000),burst=fd_smooth(fd_clamp(run*256/1100,0,256));mx+=burst*48/256;
                    if(m==0&&run<4200){int hx=mid-42+run*32/1000;art(&v,&hunter,hx-v.ox,lead+4,false,v.ink);}}

                art(&v, &fry, mx - v.ox, my, false, v.ink);
            }
            break;
        }
        }
    }
    /* Nothing vanishes in mid-water. Grains 0/1 disappear at a fish's mouth;
     * the others settle visibly before merging with the sand. */
    if (feed_age < FLAN_FEED_MS) for (int j = 0; j < 4; ++j) {
        if (feed_age < (uint32_t)j * 180 || (j < 2 && meals[j].eaten) || (j==2&&crab_ate)) continue;
        int x, y; grain(feed_x, feed_age, j, bottom, &x, &y);
        if (feed_age > 33000 && y >= sand_top(bottom, x) - 1) continue;
        put(&v, x - window, y, v.ink);
        if (feed_age < 29000) put(&v, x - window + 1, y, v.ink);
    }
}

/* The foreground pass hides visitors and residents together during the bite. */
void flan_aquarium_shark(uint8_t *p,const struct flan_input *s,uint32_t phase,bool span,int bottom) {
    if(phase<HUNT_AT)return;
    struct view v={.p=p,.ox=span?flan_world_x(s->side):0,.top=FLAN_HEADER_ROWS,
                   .bottom=bottom,.ink=s->dark,.dark=s->dark};
    shark(&v,(phase-HUNT_AT)%HUNT_PERIOD,span);
}

struct otter_pose {
    uint16_t ms;
    int16_t yaw;
    uint8_t across, north, depth;
};
static const struct otter_pose hunt[] = {{0, -14, 0, 0, 0},        {720, 20, 2, 2, 12},      {2450, 51, 50, 13, 68},
                                         {3890, 40, 100, 26, 100}, {4600, 40, 100, 26, 100}, {5520, -61, 88, 24, 82},
                                         {7230, -92, 14, 5, 20},   {8150, -14, 0, 0, 0}};
static int between(int a, int b, int q) { return a + (b - a) * q / 256; }

/* A 48 x 76 working tile preserves the animal's ink and paper in either theme.
 * In these right half-sprites, columns run from the centreline to the water.
 * X is wet fur, o is pale fur and + follows the display's ink. */
static const char otter_face[][20] = {
    "++++",
    "ooooooo++",
    "oooooXooo++",
    "oooooXooooo+",
    "oooooXXXoooo+ +++",
    "oooooooXXoooo+Xoo+",
    "ooooooXXXXoooo+XX+",
    "ooooooXXXXoooo+XX+",
    "oooooXoXXooooooX+",
    "ooooooXXooooooX+",
    "XXXooooooXXoooo+",
    "XXXXoooooooXooo+",
    "XXXoooooXoooooo+",
    "XooooXoooooooo+",
    "XoooooooXooooo+",
    "oXooooooooooX+",
    "ooXXooooooXX+",
    "ooooXXXXXX++",
    "XXooooooo++",
    "XXXX++++",
};
static const char otter_pup_face[][20] = {
    "+++++",          "ooXooo++",       "oXoooooo++",    "oooooXoooo+ ++", "ooooooooooo+oo+",
    "ooooXXooooo+X+", "ooooXXooooooo+", "oooooooooooo+", "XXoooooXoooo+",  "XXoooXoooooo+",
    "Xoooooooooo+",   "oXXoooooXX+",    "oooXXXXX++",    "oooooo++",
};
enum { OTTER_W = 48, OTTER_H = 76, OTTER_STRIDE = OTTER_W / 4 };
static void otter_mark(uint8_t *tile, int x, int y, unsigned color) {
    if ((unsigned)x >= OTTER_W || (unsigned)y >= OTTER_H) return;
    unsigned shift = (unsigned)(x & 3) * 2;
    uint8_t *byte = tile + y * OTTER_STRIDE + x / 4;
    *byte = (uint8_t)((*byte & ~(3u << shift)) | (color << shift));
}
static void otter_stamp(uint8_t *tile, int x, int y, const uint8_t *rows, int h, bool mirror) {
    for (int j = 0; j < h; ++j)
        for (int i = 0; i < 8; ++i) {
            unsigned bit = 128u >> i;
            if (rows[j * 2] & bit) otter_mark(tile, x + (mirror ? 7 - i : i), y + j, (rows[j * 2 + 1] & bit) ? 3 : 2);
        }
}
static const uint8_t flipper[] = {0x18, 0,    0x3c, 0x10, 0x7c, 0x38, 0xfe, 0x54,
                                  0xff, 0x56, 0x7f, 0x2a, 0x3f, 0x14, 0x1e, 0x08};
static const uint8_t paw[] = {0x38, 0, 0x7e, 0x28, 0xff, 0x54, 0xff, 0x7a, 0xfe, 0x7c, 0x7c, 0x38, 0x38, 0};
static const uint8_t shell_fan[] = {0x3c, 0x18, 0x7e, 0x24, 0xff, 0x5a, 0x7e, 0x24, 0x3c, 0x18, 0x18, 0};
static const uint8_t stone[] = {0x3c, 0, 0x7e, 0x3c, 0xff, 0x72, 0xfe, 0x1c, 0x7c, 0};

/* Build the silhouette back to front. The hind feet paddle outwards, while
 * the long, muscular tail bends most at its tip. */
static void otter_tile(uint8_t *tile, uint32_t t, uint32_t age, int depth, bool pup) {
    static const uint8_t girth[] = {7,  8,  9,  10, 11, 12, 12, 13, 13, 13, 14, 14, 14, 14, 14, 14, 14, 14, 13,
                                    13, 13, 13, 12, 12, 12, 11, 11, 11, 10, 10, 9,  9,  8,  8,  7,  6,  5};
    memset(tile, 0, OTTER_H * OTTER_STRIDE);
    int sweep = fd_sin(t / 15u);
    for (int i = 0; i < 30; ++i) {
        int mid = 24 + i * i * sweep / (29 * 29 * 24), width = (30 - i) / 6;
        for (int dx = -width; dx <= width; ++dx)
            otter_mark(tile, mid + dx, 45 + i, dx <= -width + (int)pup || dx >= width - (int)pup ? 1 : dx == 1 ? 3 : 2);
    }
    int kick = fd_sin(t / (depth > 20 ? 7u : 20u)) * 4 / 256;
    for (int side = 0; side < 2; ++side) {
        int step = side ? kick : -kick;
        otter_stamp(tile, side ? 28 + step / 2 : 12 - step / 2, 49 + step, flipper, 8, !side);
    }
    int roll = depth * 53 / 100 - 3;
    for (unsigned y = 0; y < sizeof(girth); ++y) {
        int w = girth[y] - (pup ? 1 : 0);
        for (int dx = -w; dx < w; ++dx) {
            int x = 24 + dx, edge = dx < 0 ? w + dx : w - 1 - dx;
            bool belly = edge > 2 + (int)y / 9 && (int)y < 29 - (dx * dx) / 18 - ((dx & 3) == 1);
            unsigned fur = belly && x >= roll ? 3 : 2;
            if (x < roll && y > 4 && y < 31) {
                if (dx < 0 && edge > 1 && edge < 5) fur = 3;
                if (dx > 0 && edge == 3 && y < 24) fur = 3;
            }
            if (edge == 0 || (pup && edge == 1)) fur = 1;
            otter_mark(tile, x, (int)y + 18, fur);
        }
    }
    const char (*face)[20] = pup ? otter_pup_face : otter_face;
    int height = pup ? (int)(sizeof(otter_pup_face) / sizeof(*face)) : (int)(sizeof(otter_face) / sizeof(*face));
    int crown = pup ? 11 : 3;
    bool blink = t % 3940 < 155 && t > 200;
    for (int y = 0; y < height; ++y)
        for (int i = 0; face[y][i]; ++i) {
            char value = face[y][i];
            if (value == ' ') continue;
            for (int side = 0; side < 2; ++side) {
                int x = side ? 24 + i : 23 - i;
                unsigned fur = value == '+' ? 1 : value == 'X' ? 2 : 3;
                if (blink && (pup ? i >= 4 && i <= 8 && y >= 5 && y <= 6
                                   : i >= 6 && i <= 9 && y >= 5 && y <= 8))
                    fur = y == (pup ? 6 : 8) ? 2 : 3;
                if (x < roll && value != '+' && y >= 7)
                    fur = (i > 10 && y < 11) || (y < 14 && i < 4) || (y == 15 && i < 6) ? 3 : 2;
                otter_mark(tile, x, y + crown, fur);
            }
        }
    /* Whiskers leave the muzzle, clear the cheeks and fan into the water. */
    for (int side = 0; side < 2; ++side)
        for (int whisker = 0; whisker < 3; ++whisker)
            for (int i = 0; i < (pup ? 7 : 10); ++i) {
                int x = side ? 35 + i : 12 - i;
                int y = crown + (pup ? 8 : 11) + whisker * 2 + (whisker - 1) * i / 4;
                otter_mark(tile, x, y, i < 4 ? 2 : 1);
                if (pup) otter_mark(tile, x, y + 1, i < 4 ? 2 : 1);
            }
    bool carry = !pup && age >= 4150 && age < 11900, crack = carry && age >= 8150;
    int lift = crack && age < 10740 ? (256 - fd_sin((int)((age - 8150) % 863) * 256 / 863 + 64)) / 60 : 0;
    int open = crack && age > 10740 ? fd_smooth(fd_clamp((int)(age - 10740), 0, 800) * 256 / 800) : 0;
    int reach = depth * 13 / 100, front = 27 - reach - lift;
    if (crack) otter_stamp(tile, 20, 33, stone, 5, false);
    for (int side = 0; side < 2; ++side) {
        int paddle = fd_sin(t / 14u + side * 43) / 125;
        int px = (side ? 26 : 14) + (side ? 1 : -1) * (pup ? 2 : reach / 5);
        int py = front + (carry ? 0 : paddle);
        int shoulder = side ? 33 : 14;
        for (int j = 0; j < 8; ++j) {
            int elbow = shoulder + (side ? -1 : 1) * (j / 3);
            int start = between(elbow, px + 3, j * 36);
            int row = between(25, py + 3, j * 36);
            for (int k = -2; k <= 2; ++k)
                otter_mark(tile, start + k, row, k == (side ? -2 : 2) ? 3 : 2);
        }
        otter_stamp(tile, px, py, paw, 7, side);
    }
    if (carry) {
        int y = front + 2 - open * 6 / 256;
        otter_stamp(tile, 20, y, shell_fan, 6, false);
        if (open) otter_stamp(tile, 20 + open * 6 / 256, y + 1, shell_fan, 6, true);
    }
}

/* Inverse-map only the visible rectangle; the close camera can crop the tail. */
static void otter_draw(const struct view *v, const uint8_t *tile, int wx, int cy, int angle, int scale, int depth) {
    int sn = fd_sin(angle), cs = fd_sin(angle + 64), inv = 65536 / scale;
    int roll = depth > 50 ? 100 - depth : depth, inv_x = 65536 / (scale - roll / 2);
    int xx = cs * inv_x / 256, xy = sn * inv_x / 256, yx = -sn * inv / 256, yy = cs * inv / 256;
    int cx = wx - v->ox, radius = (48 * scale + 255) / 256;
    int x0 = fd_clamp(cx - radius, 0, 68), x1 = fd_clamp(cx + radius + 1, 0, 68);
    int y0 = fd_clamp(cy - radius, v->top, v->bottom), y1 = fd_clamp(cy + radius + 1, v->top, v->bottom);
    for (int y = y0; y < y1; ++y) {
        int u = 24 * 256 + (x0 - cx) * xx + (y - cy) * xy, w = 34 * 256 + (x0 - cx) * yx + (y - cy) * yy;
        for (int x = x0; x < x1; ++x, u += xx, w += yx) {
            unsigned a = (unsigned)((u + 128) >> 8), b = (unsigned)((w + 128) >> 8);
            if (a >= OTTER_W || b >= OTTER_H) continue;
            unsigned color = (tile[b * OTTER_STRIDE + a / 4] >> (2 * (a & 3))) & 3;
            if (color) put(v, x, y, color == 1 ? v->ink : color == 3);
        }
    }
}

/* Surface rings and the fronds and shell bed below are seen in plan on both windows. */
static void surface_ripple(const struct view *v, int wx, int cy, uint32_t clock, int strength) {
    int cycle = (int)(clock % 3400), radius = 17 + cycle * 14 / 3400;
    int half_arc = fd_sin(cycle * 128 / 3400) * strength / 256;
    for (int side = 0; side < 2; ++side)
        for (int a = -half_arc; a < half_arc; a += 2) {
            int angle = a + side * 128;
            put(v, wx - v->ox + rnd(fd_sin(angle + 64) * radius), cy + rnd(fd_sin(angle) * radius), v->ink);
        }
}
static void tidal_pool(const struct view *v, uint32_t t, int span) {
    unsigned sites = span ? 6 : 3;
    for (unsigned i = 0; i < sites; ++i) {
        int wx = flan_world_x(i / 3) + (i % 3 == 0   ? 5
                                        : i % 3 == 1 ? 59
                                                     : 11),
            cy = i % 3 == 0   ? 53
                 : i % 3 == 1 ? 128
                              : 139;
        for (int blade = 0; blade < 5; ++blade) {
            int a = blade * 47 + (int)i * 31 + fd_sin(t / 42u + blade * 6) / 36;
            for (int r = 1; r < 7 + blade; ++r) {
                int cur = a + r * 2;
                int x = wx + rnd(fd_sin(cur) * r), y = cy + rnd(fd_sin(cur + 64) * r);
                put(v, x - v->ox, y, v->ink);
                if (r > 2 && r < 6 + blade) put(v, x + 1 - v->ox, y, v->ink);
            }
        }
        for (int j = 0; j < 7; ++j) {
            int x = wx + (j * 11) % 25 - 12, y = cy + (j * 7) % 15 - 7;
            put(v, x - v->ox, y, v->ink);
            if (j % 3 == 0) put(v, x + 1 - v->ox, y, v->ink);
        }
    }
}
void flan_otter_render(uint8_t *p, const struct flan_input *s, uint32_t t, uint32_t age, bool pair,
                       uint8_t tile[static FLAN_OTTER_TILE_BYTES]) {
    struct view v = {.p = p,
                     .ox = pair ? flan_world_x(s->side) : 0,
                     .top = FLAN_HEADER_ROWS,
                     .bottom = FLAN_CONTENT_END,
                     .ink = s->dark};
    int travel = 0, north = 0, depth = 0, angle = hunt[0].yaw;
    for (unsigned i = 1; i < sizeof(hunt) / sizeof(*hunt); ++i) {
        const struct otter_pose *a = &hunt[i - 1], *b = &hunt[i];
        if (age >= b->ms) continue;
        int q = fd_smooth((int)(age - a->ms) * 256 / (b->ms - a->ms));
        travel = between(a->across, b->across, q);
        north = between(a->north, b->north, q);
        depth = between(a->depth, b->depth, q);
        angle = between(a->yaw, b->yaw, q);
        break;
    }
    int drift = 100 - depth;
    int wx = 31 + travel * (pair ? flan_world_x(1) : 10) / 100 + rnd(swing(t, 6200, 2)) * drift / 100;
    int cy = 94 - north + rnd(swing(t, 7400, 2)) * drift / 100;
    angle += fd_sin(t / 40u) * 4 * drift / 25600;
    bool portrait = s->design == FLAN_OTTER_PORTRAIT, family = s->design == FLAN_OTTER_FAMILY;
    int scale = 272 - depth * 90 / 100;
    if (portrait) {
        /* Track the forepaws in close-up, then pull back as the animal rolls. */
        scale += drift * 168 / 100;
        wx += drift * 8 / 100;
        cy += drift * 12 / 100;
        angle = angle * (150 - drift) / 150;
    } else if (family) {
        wx -= drift * 5 / 100;
        cy += drift * 4 / 100;
        scale -= 16;
    }
    tidal_pool(&v, t, pair);
    int bed_x = (pair ? 31 + flan_world_x(1) : 41) + 9, bed_y = 62;
    /* Mussels stay fixed to the bottom. The close view resolves their ribs;
     * the family forages beside a small cluster. Only the catch is lifted. */
    int shells = family ? 3 : 1;
    for (int n = 0; n < shells; ++n) {
        if (!n && age >= 4150 && age <= 13500) continue;
        int x0 = bed_x + (n == 1 ? -12 : n == 2 ? 5 : 0);
        int y0 = bed_y + n * 5;
        for (int y = 0; y < 6; ++y)
            for (int x = 0; x < 8; ++x) {
                unsigned bit = 128u >> x;
                if (shell_fan[2 * y] & bit)
                    span_rect(&v, x0 + (x - 4) * (portrait ? 2 : 1) - v.ox, y0 + y - 3, portrait ? 2 : 1, 1,
                              (shell_fan[2 * y + 1] & bit) ? !v.ink : v.ink);
            }
    }
    /* Swells move out across the water around the resting animal. On the dive
     * the departure rings stay where it went under, while bubbles follow it. */
    int surface = fd_clamp(30 - depth, 0, 30);
    if (surface) surface_ripple(&v, wx, cy, t, surface);
    if (age < 3400) surface_ripple(&v, 31 + (family ? -5 : portrait ? 8 : 0),
                                  94 + (family ? 4 : portrait ? 12 : 0), age, 24);
    if (depth > 14)
        for (int i = 0; i < 3; ++i) {
            int drift_px = (int)((t / 93u + (unsigned)i * 9) % 25);
            int x = wx - v.ox - rnd(fd_sin(angle) * (12 + drift_px));
            int y = cy + rnd(fd_sin(angle + 64) * (12 + drift_px)), r = i == 1 ? 2 : 1;
            for(int yy=-r;yy<=r;++yy)for(int xx=-r;xx<=r;++xx){
                int distance=xx*xx+yy*yy;
                if(distance>r*r-r&&distance<=r*r+r/2)put(&v,x+xx,y+yy,v.ink);
            }
        }
    otter_tile(tile, t, age, depth, false);
    otter_draw(&v, tile, wx, cy, angle, scale, depth);
    if (family) {
        /* The pup waits at the surface. It uncurls beside the kelp while its
         * mother hunts, then nestles back against her shoulder. */
        int apart = fd_smooth(depth * 256 / 100);
        int px = 48 + rnd(swing(t + 1100, 5200, 2));
        int py = between(92, 94, apart) + rnd(swing(t, 4600, 2));
        otter_tile(tile, t + 1700, 14000, 0, true);
        otter_draw(&v, tile, px, py, between(-18, 33, apart), 151, 0);
    }
    if (!s->side)
        flan_metric_line(p, s, true);
    else {
        char n[16];
        unsigned count = s->keys;
        if (count < 1000000u) snprintf(n, sizeof(n), "%u KEYS", count);
        else {
            unsigned unit = 0;
            while (count >= 1000u) { count /= 1000u; ++unit; }
            snprintf(n, sizeof(n), "%u%c KEYS", count, "KMG"[unit - 1]);
        }
        fd_center(p, n, 34, 1, v.ink);
    }
}
