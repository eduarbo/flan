/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "aquarium.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "assets.h"
#include "drawing.h"
#include "duo.h"
#include "acts.h"

/* Positions run in 1/256 px and are rounded once, where they are drawn. */
#define FX 256
static int rnd(int fx) { return (fx + FX / 2) >> 8; }
/* A slow swing of `amp` px over `period` ms, in 1/256 px. */
static int swing(uint32_t t, uint32_t period, int amp) { return fd_sin((int)((t % period) * 256 / period)) * amp; }
static int ease_out(int q) { q = fd_clamp(q, 0, 256); return 256 - (256 - q) * (256 - q) / 256; }

struct view { uint8_t *p; int ox, top, bottom, ink; bool dark; };
static void put(const struct view *v, int x, int y, int c) {
    if ((unsigned)x < 68 && y >= v->top && y < v->bottom) fd_set(v->p, x*160+159-y, c);
}
static void span_rect(const struct view *v, int x, int y, int w, int h, int c) {
    /* Columns are byte-packed, eight adjacent rows per destination byte. */
    int x1 = x+w < 68 ? x+w : 68, end = y+h < v->bottom ? y+h : v->bottom;
    if (x < 0) x = 0;
    if (y < v->top) y = v->top;
    if (y < 0) y = 0;
    if (end > 160) end = 160;
    while (y < end) {
        int next = (y | 7) + 1;
        if (next > end) next = end;
        uint8_t mask = ((1u << (next-y)) - 1) << (y & 7);
        for (int dx = x; dx < x1; ++dx) {
            uint8_t *byte = &v->p[dx*20+19-(y >> 3)];
            *byte = c ? *byte | mask : *byte & ~mask;
        }
        y = next;
    }
}

/* Grow each masked run once. Leave a dark waterline outside the white
 * contour so passing fins stay separate from bright coral and seahorses. */
static void slice(const struct view *v, const struct flan_sprite *s, int x, int y,
                  int sy, int width, bool flip, int rim, int tail, int wag) {
    /* Include off-screen fins only if their rim can reach this panel. */
    if (y+rim+abs(wag) < v->top || y-rim-abs(wag) >= v->bottom) return;
    int left = x < -rim ? -x-rim : 0;
    int end = x+width > 68+rim ? 68+rim-x : width;
    if (left >= end) return;
    int step = (s->w << 8) / width, u = step/2 + left*step, start = -1, last = y;
    for (int dx = left; dx < end; ++dx, u += step) {
        int sx = flip ? s->w - 1 - (u >> 8) : u >> 8, bit = sy * s->w + sx;
        int dy = y + ((tail > 0 ? sx < tail : sx >= s->w + tail) ? wag : 0);
        unsigned pixel = 128u >> (bit & 7);
        bool filled = s->mask[bit >> 3] & pixel;
        if (start >= 0 && (!filled || dy != last)) {
            span_rect(v, x+start-rim, last-rim, dx-start+2*rim, 1+2*rim, rim==1);
            start = -1;
        }
        if (!filled) continue;
        if (!rim) put(v, x+dx, dy, s->bits[bit >> 3] & pixel);
        else if (start < 0) { start = dx; last = dy; }
    }
    if (start >= 0) span_rect(v, x+start-rim, last-rim, end-start+2*rim, 1+2*rim, rim==1);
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
        for (int pass = v->dark ? 2 : 1; pass >= 0; --pass) for (int row = 0; row < s->h; ++row)
            slice(v, s, x, y+row, row, s->w, facing != (gold ? 1 : -1), pass, gold ? 7 : -6, wag);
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
    for (int pass = v->dark ? 2 : 1; pass >= 0; --pass) {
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
                  sy, width, flip, pass, 0, 0);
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

/* One pixel of water follows each fin, claw and curled tail. For the
 * unscaled sprites the original artwork already is the coverage mask. */
static void foreground(const struct view *v, const struct art *a, int x, int y, int width, bool flip) {
    if (x > 68 || x + width < 0) return;
    unsigned above = 0, here = 0;
    for (int r = -1; r <= a->h; ++r) {
        unsigned below = 0;
        if (r+1 < a->h) {
            unsigned src = a->rows[r+1];
            if (width == a->w && !flip) below = src;
            else for (int col = 0; col < width; ++col) {
                int u = col * a->w / width;
                below = below * 2 + ((src >> (flip ? u : a->w-1-u)) & 1);
            }
        }
        int dy = y+r;
        if (dy >= v->top && dy < v->bottom) {
            unsigned rows = above | here | below;
            unsigned mask = rows | (rows << 1) | (rows << 2);
            while (mask) {
                int i = __builtin_ctz(mask), dx = x+width-i;
                mask &= mask-1;
                if ((unsigned)dx >= 68) continue;
                uint8_t *p = v->p + dx*20+19-(dy>>3);
                unsigned bit = 1u << (dy&7);
                if (((here << 1) >> i & 1) == (unsigned)v->ink) *p |= bit;
                else *p &= ~bit;
            }
        }
        above = here;
        here = below;
    }
}

/* The floor's top row at world column x: a low dune. */
static int sand_top(int bottom, int x) {
    /* Leave the claw and its food above even a locked layer or four keys.
     * The sand continues behind them all the way to the bottom. */
    int level = bottom - 9 < FLAN_BAND_Y - 3 ? bottom - 9 : FLAN_BAND_Y - 3;
    return level + (fd_sin(x * 5 & 255) + fd_sin((x * 13 + 70) & 255)) / 300;
}

/* What a half shows of the floor, the plants and the creatures that live on it, by its window. */
/* Where each thing stands; -1 for none. */
struct place { int16_t kelp[2], kelp_h[2], coral, star, vent, horse, crab_from, anemone; };
static const struct place homes[2] = {
    {{6, 62}, {70, 50}, 11, 38, 30, 49, -1, 55},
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
            int last = sx, dir = side ? 1 : -1;
            for (int b = 1; b <= len; ++b) {
                int bx = sx + dir*b + lag*b/len, by = y - (b + 1) / 2;
                if (abs(bx - last) > 1) put(v, bx-dir, by, v->ink);
                put(v, bx, by, v->ink);
                if (b > 1 && b < len) put(v, bx, by - 1, v->ink);
                last = bx;
            }
        }
    }
}
/* An anemone: a mound and its tentacles, each swaying a little after the one before. */
static void anemone(const struct view *v, int x, int base, uint32_t t) {
    for (int dx = -4; dx <= 4; ++dx) for (int y = 0; y < 3 - (dx * dx) / 8; ++y) put(v, x + dx - v->ox, base - y, v->ink);
    for (int k = 0; k < 7; ++k) {
        int root = x - 6 + k * 2, h = 6 + (k == 3 ? 3 : (k * 5) % 3);
        int sway = swing(t + (uint32_t)k * 260, 2300, 2);
        int from = x + (k - 3) - v->ox;
        /* Each arm fans out from the foot, including both outside arms. */
        for (int j = 0; j <= h; ++j) {
            int to = root + rnd(sway * j / h + (root - x) * j * FX / 12) - v->ox;
            int y = base - 2 - j;
            put(v, to, y, v->ink);
            while (abs(to-from) > 1) {
                from += to > from ? 1 : -1;
                put(v, from, y, v->ink);
            }
            from = to;
        }
        put(v, from+1, base-2-h, v->ink);
    }
}
static void sand(const struct view *v, int bottom) {
    for (int x = 0; x < 68; ++x) {
        int wx = x + v->ox, y = sand_top(bottom, wx);
        /* One stationary column of grains. The first few rows are
         * sparser to keep the ripple at the waterline legible. */
        uint32_t h = (uint32_t)(wx + 1) * 73856093u;
        h = (h ^ (h >> 13)) * 0x5bd1e995u;
        h ^= h >> 15;
        uint32_t specks = (h & (h >> 11)) & ((h >> 20) | ~31u);
        uint32_t column = 1u | (specks & ~3u);
        if (!v->ink) column = ~column;
        while (y < bottom) {
            int n = 8 - (y & 7);
            if (n > bottom - y) n = bottom - y;
            uint8_t mask = ((1u << n) - 1) << (y & 7);
            uint8_t *dest = &v->p[x*20 + 19 - (y >> 3)];
            *dest = (*dest & ~mask) | ((column << (y & 7)) & mask);
            column >>= n;
            y += n;
        }
    }
}

/* Both kelp beds can reach across the seam. The sand, pebbles and
 * fixed residents of each window are painted once, in depth order. */
static void plants(const struct view *v, const struct place *home, uint32_t t, int bottom) {
    for (int i = 0; i < 2; ++i) {
        int x = home->kelp[i];
        if (x+11 < v->ox || x-11 >= v->ox+68) continue;
        kelp(v, x, sand_top(bottom,x), home->kelp_h[i], t, i * 1700);
        /* a tuft of grass by each strand */
        for (int b = -2; b <= 2; ++b) {
            int bx = x + 3 * b + (b ? 0 : 2), base = sand_top(bottom, bx), hgt = 4 + (b * b * 3 + i) % 4;
            int sway = swing(t + (uint32_t)(b * 300), 3100, 1);
            for (int k = 1; k <= hgt; ++k) put(v, bx - v->ox + rnd(sway * k / hgt), base - k, v->ink);
        }
    }
}
static void residents(const struct view *v, const struct place *home, uint32_t t, int bottom) {
    /* pebbles */
    for (int i = 0; i < 3; ++i) {
        int wx = home->kelp[0] + 15 + i * 17, y = sand_top(bottom, wx) + 3 + i % 2;
        span_rect(v, wx - v->ox, y, 2, 1, v->ink); put(v, wx - v->ox + 2 - i % 2 * 3, y + 1, v->ink);
    }
    art(v, &coral, home->coral - v->ox, sand_top(bottom, home->coral + 6) - coral.h + 1, false, v->ink);
    anemone(v, home->anemone, sand_top(bottom, home->anemone), t);
    if (home->vent >= 0) foreground(v, &clam, home->vent - 5 - v->ox, sand_top(bottom, home->vent) - 3, clam.w, false);
    if (home->star >= 0) foreground(v, &star, home->star - v->ox, sand_top(bottom, home->star + 5) - 9, star.w, false);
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
/* One claw reaches the settled grain, carries it to the mouth and
 * reopens. Time since arrival controls both the claw and the sand. */
static const uint8_t pinch[][2] = {
    {4,7},{6,7},{8,6},{9,4},{10,3},{10,1},
    {10,1},{10,3},{9,4},{8,5},{6,6},{4,6},{2,5},{1,4},
    {1,4},{2,5},{4,6},{5,7}
};
enum { GRASP = 5, SWALLOW = 15, PINCH_MS = 125 * sizeof pinch / sizeof *pinch };
static void crab_pinch(const struct view *v, int center, int base, int floor, int dir, unsigned step) {
    static const uint16_t body_rows[] = {0xc,0x12,0x1a,0x15c,0x550,0xff8,0x1bec,0x3ffe,0x57f5,0x2a2a};
    static const struct art body = {15, 10, body_rows};
    static const uint16_t open[] = {6,9,9}, closed[] = {6,9,15};
    static const struct art claw[2] = {{4,3,open}, {4,3,closed}};
    int cx = center-v->ox;
    if (cx < -13 || cx >= 81) return;
    int x = cx + dir * pinch[step][0], y = base - pinch[step][1];
    if (step >= 4 && step <= 7) y = floor - pinch[step][1];
    int wrist = x + (dir < 0);
    const struct art *grip = &claw[step>=GRASP && step<SWALLOW];
    foreground(v,&body,cx-7,base-9,body.w,dir>0);
    int shoulder = cx + 3*dir;
    for (int i=-1; i<=1; i+=2)
        fd_stroke(v->p,shoulder,base-5+i,wrist,y-2+i,!v->ink);
    foreground(v,grip,x-1,y-2,4,false);
    art(v,&body,cx-7,base-9,dir>0,v->ink);
    fd_stroke(v->p,shoulder,base-5,wrist,y-2,v->ink);
}
static bool crab_walk(const struct view *v, int from, int bottom, uint32_t t, uint32_t age, int food) {
    int x = crab_position(from,t);
    bool eaten = false, step_b = t%2500 < 700 && (t/120)%2;
    if (age >= 22000 && age < FLAN_FEED_MS) {
        int start = rnd(crab_position(from,t-age+22000)), dx = food-7-start;
        if (abs(dx) <= 64) {
            int dir = dx < 0 ? -1 : 1, target = food-7-dir*10;
            unsigned trip = 500 + (unsigned)abs(target-start)*125;
            if (trip < 2625) trip = 2625;
            unsigned at = 22000+trip;
            if (age < at) {
                int q = fd_smooth((int)((age-22000)*256/trip));
                x = start*FX + (target-start)*q;
                step_b = abs(rnd(x)-start) & 1;
            } else if (age < at + PINCH_MS) {
                unsigned step = (age-at)/125;
                crab_pinch(v,target+7,sand_top(bottom,target+7),sand_top(bottom,food),dir,step);
                return step >= GRASP;
            } else {
                /* Rejoin at the last rest stop instead of chasing a moving leg. */
                unsigned stop = FLAN_FEED_MS - ((t-age+FLAN_FEED_MS)%2500);
                if (age < stop) {
                    int end = rnd(crab_position(from,t-age+stop));
                    int q = fd_smooth((int)((age-at-PINCH_MS)*256/(stop-at-PINCH_MS)));
                    x = target*FX + (end-target)*q;
                    step_b = abs(rnd(x)-target) & 1;
                }
                eaten = true;
            }
        }
    }
    const struct art *pose = &crab[step_b];
    int left = rnd(x), base = sand_top(bottom,left+7);
    foreground(v,pose,left-v->ox,base+1-pose->h,pose->w,false);
    return eaten;
}
static void seahorse(const struct view *v, int x, int y, uint32_t t) {
    foreground(v, &horse, x + rnd(swing(t, 5300, 1)) - v->ox, y + rnd(swing(t, 3600, 2)), horse.w, false);
}

/* A swimmer's round: where it starts in the clock, how fast it goes, which way, and how long it stays
 * away. The four large ones take turns in one long round, so the tank is never crowded; across both
 * displays their crossings take twice as long, and so does the round. */
#define HUNT_AT 43500u
#define HUNT_PERIOD 97000u
#define BITE_MS 3250u
struct round { uint32_t start; uint16_t rest; uint8_t speed; int8_t dir; };
static const struct round rounds[FLAN_SWIMMERS] = {
    {HUNT_AT+BITE_MS+1750u, 0, 10, 1}, {6000, 4500, 11, -1}, {0, 0, 6, -1}, {32000, 0, 4, 1},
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
static uint32_t period(unsigned i, bool span) {
    /* A small fish re-enters from outside as the shark leaves. The two tank
     * widths fit five or eight complete crossings into one predator cycle. */
    if(i==FLAN_GOLD)return HUNT_PERIOD/(span?5u:8u);
    return large(i) ? TURNS * (span ? 2 : 1) : crossing(i, span) + rounds[i].rest;
}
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
        unsigned sparse = (1u<<FLAN_GOLD) | (2u << ((start / 13000) % (FLAN_SWIMMERS-1)));
        mask &= (uint8_t)~(1u << i);
        if (flan_since(start, active) < 8000 || (sparse & (1u << i))) mask |= 1u << i;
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

/* How near the closest large visitor (or the hunt) comes to screen column x near the floor:
 * 0 nobody, 256 right over it. Small residents read it and duck. */
static int floor_threat(int x,int window,uint32_t clock,uint32_t hunt,bool span,uint8_t visible){
    int near=hunt<3250?fd_smooth((int)hunt*256/900):hunt<5000?256-fd_smooth(((int)hunt-3250)*256/1750):0;
    for(unsigned i=FLAN_TURTLE;i<=FLAN_OCTOPUS;++i){
        if(!(visible&(1u<<i))||i==FLAN_JELLY)continue;
        uint32_t e=elapsed(i,clock,span);if(e>=crossing(i,span))continue;
        int bx=rnd(i==FLAN_TURTLE?across(i,e,span):strides(i,e,span,i==FLAN_PUFFER?9:10,i==FLAN_PUFFER?2400:2600,1600,i==FLAN_OCTOPUS))+widths[i]/2-window;
        int c=abs(bx-x)<30?fd_smooth((30-abs(bx-x))*256/30):0;if(c>near)near=c;
    }
    return near;
}
/* A pair of clownfish lives in each anemone: they hang over it, wheel round each other and nose
 * into the tentacles, and when something big comes near they sink into them until it is gone. */
/* Facing right: a forked tail, a white band behind the head and an eye. */
static const uint16_t clown_rows[] = {0x3c, 0x16e, 0xed, 0x16f, 0x3c};
static const struct art clown = {9, 5, clown_rows};
static void clowns(const struct view *v,int x,int base,uint32_t t,int threat){
    for(int k=0;k<2;++k){
        uint32_t u=t+(uint32_t)k*2900;
        int dx=rnd(swing(u,5300,3)),dy=rnd(swing(u+1300,2900,3));
        /* Facing the way it is going: the sign of the swing's slope. */
        bool left=fd_sin((int)(((u+5300/4)%5300)*256/5300))<0;
        int hide=threat;
        /* They keep to their anemone, clear of the star beside it. */
        int y=base-14-k*5+dy+(9+k*5-dy)*hide/256,cx=x+dx*(256-hide)/256-2;
        foreground(v,&clown,cx-v->ox,y,clown.w,left);
    }
}
/* A moray lives in the coral's foot: it leans out and back, breathing through an opening mouth,
 * and pulls in when something big comes over. Facing right, its body stays inside the coral. */
static const uint16_t moray_rows[2][6]={{0,0x1ff,0x37f,0x7ff,0x47f,0x3ff},{0x1ff,0x37f,0x4ff,0x7f,0x47f,0x3ff}};
static void moray(const struct view *v,int hole,int y,uint32_t t,int threat){
    int out=rnd((6*FX+swing(t,9000,3))*(256-threat)/256);
    if(out<1)return;
    const uint16_t *rows=moray_rows[t%2600<1100];
    for(int pass=0;pass<2;++pass)for(int r=0;r<6;++r)for(int c=0;c<11;++c){
        if(!(rows[r]>>(10-c)&1))continue;
        int x=hole+out-1-c;
        if(pass)put(v,x-v->ox,y+r,v->ink);
        else for(int dy=-1;dy<=1;++dy)for(int dx=-1;dx<=1;++dx)if(x+dx>=hole)put(v,x+dx-v->ox,y+r+dy,!v->ink);
    }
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
    *y = FLAN_HEADER_ROWS + (i == FLAN_GOLD ? 21 : 44) + rnd(swing(e, i == FLAN_GOLD ? 4600 : 3700, 2));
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
static int shark_width(int y) {
    if(y < -32 || y > 43)return 0;
    if(y < -22)return 18+(y+32)*27/10;
    if(y < -7)return 45+(y+22)*11/15;
    if(y < 11)return 56-(y+7)*4/18;
    if(y < 27)return 52-(y-11)*12/16;
    return 40-(y-27)*40/16;
}
/* At most 70 columns including the two seam neighbours. Blend 3 rows
 * using only the current and previous silhouettes. A later row owns its
 * own colour, so clear only water that has not already been painted. */
static void clear_water(const struct view *v, int x, int y, uint32_t mask) {
    while (mask) {
        int i = __builtin_ctz(mask);
        mask &= mask - 1;
        put(v, x+i, y, !v->ink);
    }
}
static uint32_t widen(const uint32_t row[3], int i) {
    uint32_t wide = row[i] | (row[i]<<1) | (row[i]>>1);
    if (i) wide |= row[i-1]>>31;
    if (i<2) wide |= row[i+1]<<31;
    return wide;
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
    uint32_t prev[3] = {0};
    int reach = 113*radius/64;
    int left = cx-reach < -1 ? -1 : cx-reach, right = cx+reach > 68 ? 68 : cx+reach;
    if (left > right) return;
    for(int y=v->top;y<v->bottom;++y){
        int ry=(y-cy)*64/radius;
        if(ry < -52)continue;
        int width = shark_width(ry);
        uint32_t row[3] = {0};
        for(int x=left; ry<=56 && x<=right;++x){
            int rx=(x-cx)*64/radius,ax=abs(rx);
            bool head=width>0&&ax<=width;
            bool dorsal=ry>=-52&&ry<-27&&ax<=1+(ry+52)/4;
            bool fin=ax>=39&&ax<=112&&ry>=3+(ax-39)*33/73&&ry<=20+(ax-39)*16/73;
            int chin=43+gape*13/256-rx*rx/95;
            bool jaw=ax<44&&ry>=7+rx*rx/220&&ry<=chin;
            if(!head&&!dorsal&&!fin&&!jaw)continue;
            row[(x+1)>>5] |= 1u << ((x+1)&31);
            if ((unsigned)x >= 68) continue;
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
            uint8_t *byte = v->p + 20*x+19-(y>>3);
            unsigned bit = 1u << (y&7);
            if (color) *byte |= bit;
            else *byte &= ~bit;
        }
        for (int i=0; i<3; ++i) {
            uint32_t edge = widen(row,i);
            clear_water(v, i*32-1, y-1, edge & ~prev[i]);
            clear_water(v, i*32-1, y, (edge | widen(prev,i)) & ~row[i]);
        }
        if (ry > 56) break;
        memcpy(prev,row,sizeof prev);
    }
}
/* Keep each crumb distinct as it crosses a shell or a fin. */
static void crumb(const struct view *v, int feed, uint32_t age, int n) {
    if (age < (uint32_t)n * 180) return;
    int x, y;
    grain(feed, age, n, v->bottom, &x, &y);
    if (age > 33000 && y >= sand_top(v->bottom, x) - 1) return;
    x -= v->ox;
    span_rect(v,x-1,y-1,age<29000 ? 4 : 3,3,!v->ink);
    put(v,x,y,v->ink);
    if (age<29000) put(v,x+1,y,v->ink);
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
    int feed_x=(span?flan_world_x(fed):0)+34;
    v.ox = ground;
    const struct place *home = &homes[!!s->side];
    if (home->vent >= 0) bubbles(&v, home->vent, bottom, phase);
    sand(&v, bottom);
    plants(&v, home, phase, bottom);
    if (span) plants(&v, &homes[!s->side], phase, bottom);
    /* The anemone's pair, before its tentacles cover them. */
    {
        int threat=floor_threat(home->anemone-ground,window,clock,hunt,span,visible);
        clowns(&v,home->anemone,sand_top(bottom,home->anemone),phase+(uint32_t)s->side*3100,threat);
    }
    residents(&v, home, phase, bottom);
    /* Over the coral's fan, so that it comes out of the branches. */
    if(home->coral<64)moray(&v,home->coral+10,sand_top(bottom,home->coral+10)-12,phase,floor_threat(home->coral+16-ground,window,clock,hunt,span,visible));
    seahorse(&v, home->horse, top+58+s->side*6, phase+s->side*1300);
    /* The swimmers, in the window of the tank this half shows. */
    v.ox = window;
    struct meal meals[2];
    for (unsigned i = 0; i < 2; ++i) meals[i] = meal(i, clock, feed_age, feed_x, bottom, span, feed_mask & (1u << i));
    for (unsigned i = 0; i < 2; ++i) if ((visible & (1u << i)) && !meals[i].chasing) {
        struct meal *m = &meals[i];
        m->y += wildlife_avoid(i, m->x + widths[i]/2, m->y + 7, clock, span, visible);
        if (i == FLAN_GOLD && m->y < top + 14) m->y = top + 14;
    }
    /* Allow a strip of water between the outlines, including a full tail beat. */
    if ((visible & 3) == 3 && !meals[0].chasing && !meals[1].chasing) {
        int dx = abs(meals[0].x + widths[0]/2 - meals[1].x - widths[1]/2);
        int need = 23 - (meals[1].y - meals[0].y);
        if (dx < 48 && need > 0) {
            int gap = need * fd_smooth((48 - dx) * 256/24) / 256;
            int rise = fd_clamp(gap, 0, meals[0].y - top - 14);
            meals[0].y -= rise;
            meals[1].y += gap - rise;
        }
    }
    for (unsigned i = 0; i < FLAN_SWIMMERS; ++i) {
        if ((!(visible & (1u << i)) && !(i < 2 && meals[i].chasing)) || i == FLAN_JELLY) continue;
        uint32_t e = elapsed(i, clock, span);
        if (e >= crossing(i, span) && !(i < 2 && meals[i].chasing)) continue;
        int x,y;bool fleeing=hunt<3250||(hunted&&e>since_bite);
        switch (i) {
        case FLAN_GOLD:
        case FLAN_BLUE:
            x=meals[i].x;y=meals[i].y;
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
                foreground(&v, &hunter, left, hy, width, away);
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
            static const int8_t at[7][2] = {{0, 0}, {-7, -4}, {-7, 4}, {-14, -2}, {-14, 6}, {-21, 1}, {-21, -6}};
            /* The group accelerates together. Compute the pursuit once per frame. */
            x = across(i, e, span);
            int lane = clock / period(i, span) % 3;
            int lead = top + 28 + lane*12 + rnd(swing(e, 6000, 6)), mid = rnd(x) + 10;
            int turn_y = wildlife_avoid(i, mid, lead, clock, span, visible);
            if (turn_y > 0) turn_y = 0;
            int escape = fleeing ? fd_smooth((int)hunt * 256/1700) : 0;
            int head_x = rnd(x) + 20 + escape*105/256;
            if (e > 5000) {
                int run = (int)e-5000;
                head_x += fd_smooth(run*256/1100)*48/256;
                if (run < 4200) {
                    /* Approach from above in the middle lane to clear the blue fish. */
                    int hx = mid - 42 + run*32/1000;
                    int hy = lead + (lane == 1 ? -12 : 4);
                    foreground(&v, &hunter, hx-v.ox, hy, hunter.w, false);
                }
            }
            for (int m = 0; m < 7; ++m) {
                int mx = head_x + at[m][0];
                int my = lead + at[m][1] + turn_y + rnd(swing(e + (uint32_t)m * 370, 1100, 1));
                my += (m&1 ? 1 : -1) * escape*16/256;
                foreground(&v, &fry, mx - v.ox, my, fry.w, false);
            }
            break;
        }
        }
    }
    /* Uneaten grains settle behind the walking legs. The third stays
     * in front until it is inside the claw, across either window. */
    v.ox = ground;
    int feed = feed_x + ground - window;
    if (feed_age < FLAN_FEED_MS) {
        if (!meals[0].eaten) crumb(&v,feed,feed_age,0);
        if (!meals[1].eaten) crumb(&v,feed,feed_age,1);
        crumb(&v,feed,feed_age,3);
    }
    bool ate = (span || s->side) &&
        crab_walk(&v, homes[1].crab_from, bottom, phase+7300, feed_age, feed+grain_x[2]);
    if (!ate && feed_age < FLAN_FEED_MS) crumb(&v,feed,feed_age,2);
}

/* The foreground pass hides visitors and residents together during the bite. */
void flan_aquarium_shark(uint8_t *p,const struct flan_input *s,uint32_t phase,bool span,int bottom) {
    if(phase<HUNT_AT)return;
    struct view v={.p=p,.ox=span?flan_world_x(s->side):0,.top=FLAN_HEADER_ROWS,
                   .bottom=bottom,.ink=s->dark,.dark=s->dark};
    shark(&v,(phase-HUNT_AT)%HUNT_PERIOD,span);
}

/* ---- What a surprise brings to the tank: air, a shoal, a ray and the diver. ---- */
/* The pump lets go: a curtain of air climbs from the sand, outwards from the middle. */
static void air_curtain(const struct view *v, int width, int t) {
    for (int k = 0; k < width / 4; ++k) for (int n = 0; n < 3; ++n) {
        unsigned h = (unsigned)(k * 73 + n * 191) & 255u;
        int x = 2 + k * 4 + (int)(h & 3), e = t - abs(x - width / 2) * 900 / width - n * 330 - (int)(h >> 2) * 3;
        if (e < 0) continue;
        int rise = e * (30 + (int)(h & 15)) / 1000 + e * e / 160000;
        int y = sand_top(v->bottom, x) - 2 - rise, r = rise < 14 ? 0 : rise < 44 + (int)(h & 31) ? 1 : 2;
        x += rnd(swing((uint32_t)e + h * 9, 900 + (h & 63) * 6, 2)) - v->ox;
        if (y < v->top + 3) continue;
        if (!r) { put(v, x, y, v->ink); continue; }
        span_rect(v, x - r - 1, y - r, 2 * r + 3, 2 * r + 1, !v->ink); span_rect(v, x - r, y - r - 1, 2 * r + 1, 2 * r + 3, !v->ink);
        for (int d = 1 - r; d < r; ++d) { put(v, x + d, y - r, v->ink); put(v, x + d, y + r, v->ink); put(v, x - r, y + d, v->ink); put(v, x + r, y + d, v->ink); }
        if (r == 1) put(v, x, y, !v->ink); else put(v, x - 1, y - 1, v->ink);
    }
}
/* A shoal pours in as a ribbon, closes into a turning ball and pours out at the far side. */
static void bait_ball(const struct view *v, const struct flan_act *a, int width, int t) {
    enum { FISH = 104, SPREAD = 1500 };
    int dir = a->seed & 1 ? -1 : 1, centre_y = v->top + 50, big = width > 68 ? 31 : 25;
    int span = a->length - SPREAD, ball = act_held(t - 500, 1700, a->length - 900, 1500);
    /* The ball breathes: taller, then wider, as if something circled it. */
    int breath = fd_sin(t * 256 / 2600) * 5 / 256;
    for (int depth = 0; depth < 2; ++depth) for (int i = 0; i < FISH; ++i) {
        int u = t - (i * 37 % FISH) * SPREAD / FISH * (256 - ball) / 256;
        if (u < 0 || u > span) continue;
        int third = span * 3 / 10, half = width / 2 + 10;
        int x = u < third ? -10 + half * fd_sin(u * 64 / third) / 256
            : u > span - third ? width / 2 + half * (256 - fd_sin(64 + (u - span + third) * 64 / third)) / 256 : width / 2;
        /* Even places on a sphere, all turning the same way; the inner ones a little ahead. */
        int up = (2 * i + 1) * 256 / FISH - 256, ring = fd_sin(64 - abs(up) * 50 / 256) - abs(up) / 5, shell = i % 4 ? 256 : 160;
        int angle = i * 99 + t * (i % 4 ? 22 : 28) / 256, sine = fd_sin(angle);
        if ((sine >= 0) != depth) continue;
        int way = (u < third || u > span - third) && ball < 190 ? dir : sine >= 0 ? -1 : 1;
        x = dir > 0 ? x : width - x;
        x += fd_sin(angle + 64) * ring / 256 * (big + breath) / 256 * shell / 256 * ball / 256;
        int y = centre_y + up * (big - breath) / 256 * shell / 256 * (80 + ball * 176 / 256) / 256 + sine * 4 * ball / 65536;
        y += fd_sin(u / 7 + i) * 4 * (256 - ball) / 65536;
        x -= v->ox;
        put(v, x, y, v->ink); put(v, x + way, y, v->ink); put(v, x - way, y, v->ink);
        if (depth) { put(v, x, y + 1, v->ink); put(v, x - 2 * way, y - 1, v->ink); put(v, x - 2 * way, y + 1, v->ink); }
    }
}
/* A manta ray, from above and one side: both wings lift together, their tips behind the beat. */
static void manta(const struct view *v, const struct flan_act *a, int width, int t) {
    int dir = a->seed & 1 ? -1 : 1, half = width > 68 ? 29 : 23, run = width + half * 3 + 12;
    int x = -half * 5 / 8 + run * t / a->length, y = v->top + 46 + rnd(swing((uint32_t)t, 4400, 5)), beat = t * 256 / 2300;
    for (int wing = -1; wing <= 1; wing += 2) for (int pass = 0; pass < 2; ++pass) for (int i = 0; i <= 80; ++i) {
        int w = i * 256 / 80, out = w * w / 256, lift = fd_sin(beat - w / 6) * out / 256;
        /* Swept leading edge, hollow trailing edge, a pointed tip. */
        int lead = half * (170 - w * 60 / 256 - out * 150 / 256) / 256, trail = half * (-150 + w * 110 / 256 - out * 60 / 256) / 256;
        if (w < 40) { lead += half * (40 - w) / 400; trail -= half * (40 - w) / 160; }
        int yy = y + wing * half * w * 5 / 2048 - lift * half * 5 / 2048 + (wing < 0 ? 0 : 1);
        for (int c = trail - !pass; c <= lead + !pass; ++c) for (int e = -!pass; e <= !pass; ++e) {
            int ink = pass ? v->ink : !v->ink;
            /* The belly's gills and the paler hem of the far wing. */
            if (pass && wing > 0 && w > 44 && w < 92 && c > 0 && c < half / 2 && c % 3 == 1) ink = !ink;
            if (pass && c <= trail + 1 + half * (256 - w) / 1400 && w > 60 && ((c + yy) & 1)) ink = !ink;
            put(v, (dir > 0 ? x + c : width - x - c) - v->ox, yy + e, ink);
        }
    }
    /* The two horns it steers the water with, an eye, and the long tail. */
    int nose = half * 190 / 256;
    for (int k = 0; k < 6; ++k) for (int h = -1; h <= 1; h += 2) {
        int X = x + nose - 1 + k, Y = y + h * (half / 8 + 1) - (h > 0 ? k / 4 : -k / 4);
        for (int e = -1; e <= 1; ++e) put(v, (dir > 0 ? X : width - X) - v->ox, Y + e, e && k < 5 ? v->ink : e ? !v->ink : v->ink);
    }
    put(v, (dir > 0 ? x + nose - 4 : width - x - nose + 4) - v->ox, y + half / 8 + 1, !v->ink);
    for (int k = 0; k < half + 8; ++k) {
        int X = x - half * 160 / 256 - k, Y = y + fd_sin(beat - k * 4) * k / 2600 - k / 12;
        for (int e = -1; e <= 1; ++e) put(v, (dir > 0 ? X : width - X) - v->ox, Y + e, e ? !v->ink : v->ink);
    }
}
/* The keeper dives in to clean the glass: a diver comes down from the surface facing us, kicking,
 * breathes out in bursts that climb back up, scrubs a round patch of the glass in front of our
 * eyes, which is left glinting, and goes back up. */
static void disc(const struct view *v,int x,int y,int r,int c){
    for(int dy=-r;dy<=r;++dy)for(int dx=-r;dx<=r;++dx)if(dx*dx+dy*dy<=r*r+r/2)put(v,x+dx,y+dy,c);
}
static void limb(const struct view *v,int x0,int y0,int x1,int y1,int r,int c){
    int n=abs(x1-x0)>abs(y1-y0)?abs(x1-x0):abs(y1-y0);
    for(int i=0;i<=n;++i)disc(v,x0+(n?(x1-x0)*i/n:0),y0+(n?(y1-y0)*i/n:0),r,c);
}
/* The head's height in the water at time t: down from above the surface, held, back up. */
static int diver_y(const struct view *v,int t,int len){
    /* Its fins show at once; it leaves until nothing of it is left under the surface. */
    return v->top-30+fd_smooth(t*256/3000)*78/256-fd_smooth((t-(len-2800))*256/2800)*94/256;
}
static void diver(const struct view *v,const struct flan_act *a,int width,int t){
    int len=a->length,side=a->seed&1?-1:1,cx=width/2+side*(width>68?36:6)-v->ox,hy=diver_y(v,t,len)+rnd(swing((uint32_t)t,2600,1));
    bool held=t>3000&&t<len-2800;
    int kick=fd_sin(t*256/(held?1600:700))*(held?1:3)/256;
    /* The sponge goes round in front of the face, the way a hand does on glass. */
    int ang=t*256/1100,sx=cx-side*13+(held?fd_sin(ang+64)*4/256:0),sy=hy+(held?fd_sin(ang)*4/256:6);
    /* The glass it has scrubbed: glints that come one by one round the patch and stay after it goes. */
    for(int g=0;g<6&&t>3300;++g){
        int born=3300+g*650;if(t<born||t>len-900+g*100)continue;
        int q=g*43,gx=cx-side*13+fd_sin(q+64)*7/256,gy=diver_y(v,born,len)+fd_sin(q)*6/256;
        int tw=((t-born)/160+g)%7,arm=tw<2?2:tw<4?1:0;
        put(v,gx,gy,v->ink);for(int k=1;k<=arm;++k){put(v,gx+k,gy,v->ink);put(v,gx-k,gy,v->ink);put(v,gx,gy+k,v->ink);put(v,gx,gy-k,v->ink);}
    }
    for(int pass=0;pass<2;++pass){
        int c=pass?v->ink:!v->ink,e=!pass;
        /* legs, fins, body, arms, head */
        for(int l=-1;l<=1;l+=2){
            int k=l*kick,ax=cx+l*4+k,ay=hy+30+(k>0?k:-k)/2;
            limb(v,cx+l*3,hy+20,ax,ay,1+e,c);
            /* a fin seen from the front: a paddle that shortens as it swings back */
            int fl=7-(k>0?k:-k)*2;
            for(int f=0;f<=fl;++f)limb(v,ax-1-f/3,ay+f,ax+1+f/3,ay+f,e,c);
        }
        limb(v,cx,hy+11,cx,hy+17,5+e,c);
        limb(v,cx-side*6,hy+10,sx,sy+2,1+e,c);
        limb(v,cx+side*6,hy+10,cx+side*11,hy+17,1+e,c);
        disc(v,cx,hy,6+e,c);
        for(int y=-1;y<=1;++y)limb(v,sx-2,sy+y,sx+2,sy+y,e,c);
    }
    /* The mask's glass with two eyes looking out at us, the regulator, and the sponge's holes. */
    for(int y=-3;y<=0;++y)for(int x=-4;x<=4;++x)if(!((y==-3||y==0)&&(x==-4||x==4))&&x)put(v,cx+x,hy+y,!v->ink);
    for(int l=-1;l<=1;l+=2){put(v,cx+l*2,hy-2,v->ink);put(v,cx+l*2,hy-1,v->ink);
        if((t/900)%5==4){put(v,cx+l*2,hy-2,!v->ink);}}
    /* the regulator: a round mouthpiece below the mask */
    for(int y=2;y<=4;++y)for(int x=-1;x<=1;++x)put(v,cx+x,hy+y,(x||y!=3)?!v->ink:v->ink);
    put(v,sx-1,sy,!v->ink);put(v,sx+1,sy+1,!v->ink);
    /* A burst every 2.2 s from both sides of the regulator, each bubble faster as it grows. */
    for(int b=0;b<12;++b){
        int born=(t/2200-3+b/4)*2200+(b%4)*120;
        if(born<0||born>t||born>len-2000)continue;
        int age=t-born,rise=age*24/1000+age*age/80000,l=b&1?1:-1;
        int x=cx+l*(5+(b%4)/2)+rnd(swing((uint32_t)age+(uint32_t)b*300,800,1)),y=diver_y(v,born,len)+3-rise;
        if(y<v->top+2||y>v->bottom)continue;
        if(age<400)put(v,x,y,v->ink);
        else{put(v,x,y-1,v->ink);put(v,x-1,y,v->ink);put(v,x+1,y,v->ink);put(v,x,y+1,v->ink);put(v,x,y,!v->ink);}
    }
}
void flan_aquarium_acts(uint8_t *p, const struct flan_input *s, const struct flan_duo *duo, uint32_t now, int bottom) {
    struct view v = {.p = p, .ox = act_left(s), .top = FLAN_HEADER_ROWS, .bottom = bottom, .ink = s->dark, .dark = s->dark};
    const struct flan_act *a; int width = act_width(s), t;
    if ((t = act_age(duo, 1, now, &a)) >= 0) bait_ball(&v, a, width, t);
    if ((t = act_age(duo, 2, now, &a)) >= 0) manta(&v, a, width, t);
    if ((t = act_age(duo, 0, now, &a)) >= 0) air_curtain(&v, width, t);
    if ((t = act_age(duo, 3, now, &a)) >= 0) diver(&v, a, width, t);
}
