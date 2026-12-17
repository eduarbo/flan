/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "city.h"
#include "acts.h"
#include "assets.h"
#include "drawing.h"
#include <string.h>

/* Blocks of the skyline in world x (the left display 0-67, the right 68-135); a silhouette is the
 * union of its blocks, so a tower is a base with narrower tiers on it. */
struct block { int16_t x0, x1; uint8_t top; };
static const struct block far_blocks[] = {
 {-8,6,98},{7,18,88},{20,34,79},{23,31,70},{26,28,63},
 {36,47,94},{48,59,85},{51,56,80},{61,71,104},
 {75,89,88},{79,86,74},{82,83,67},{92,108,96},{111,125,84},{128,144,95}
};
static const struct block near_blocks[]={{-8,19,127},{117,144,97}};
#define ROOF 97
#define LEDGE 140
#define CAT_X 8

static int top_of(const struct block *b, int n, int wx) {
    int top = 999;
    for (int i = 0; i < n; ++i) if (wx >= b[i].x0 && wx <= b[i].x1 && b[i].top < top) top = b[i].top;
    return top;
}
static unsigned hash(unsigned a) { a ^= a >> 9; a *= 0x9e3779b1u; a ^= a >> 15; return a * 0x85ebca6bu >> 24; }
static int min(int a, int b) { return a < b ? a : b; }

/* Rare deterministic visitors share world coordinates across the adjoining viewports. */
static void visitor(uint8_t *p, uint32_t t, int off, int width, int ink, int top) {
    unsigned round=t/47000, seed=hash(round*719u+31u);
    uint32_t a=t%47000, start=18000+seed*23;
    if(a<start||a>start+11000)return;
    a-=start;
    static const uint8_t orders[6][3]={{0,1,2},{1,2,0},{2,0,1},{0,2,1},{1,0,2},{2,1,0}};
    unsigned kind=orders[hash(round/3*719u)%6][round%3];
    if(kind==0){
        int hover=width==68?40:99;
        int x=a<2800?-30+(int)a*(hover+30)/2800:a<7600?hover:hover+(int)(a-7600)*(width+30-hover)/3400;
        int y=top+15+fd_sin((int)a/18)*2/256;
        if(a>=3400&&a<7600){
            int open=fd_clamp(min((int)a-3400,7600-(int)a)/4,0,256),base=94;
            for(int yy=y+6;yy<base;++yy){int w=(yy-y)*open/500;
                /* Two-tone diagonals also read over the moon and the sun. */
                int spacing = ink ? 4 : 7;
                int stripe = (yy-w+spacing-1)/spacing*spacing;
                for(int dx=stripe-yy; dx<=w; dx+=spacing) {
                    fd_pixel(p,x+dx-off,yy,ink);
                    fd_pixel(p,x+dx+1-off,yy,!ink);
                }
            }
            /* Let the hooves disappear behind the hull, never through the dome. */
            static const uint16_t calf[2][11]={
                {0x0024,0x007e,0x40dc,0x3ffa,0x33ff,0x3339,0x3f3f,0x1ff0,0x1860,0x3458,0x2248},
                {0x0024,0x007e,0x00dc,0x3ffa,0x33ff,0x3339,0xbf3f,0x5ff0,0x1860,0x14b0,0x1510}
            };
            int cy=base+4-(base+14-y)*fd_smooth((int)(a-3400)*256/3800)/256;
            int cx=x-off+fd_sin((int)a/6)/132;
            if(cx>=-8&&cx<77)for(int border=1;border>=0;--border)
                for(int j=0;j<11;++j){
                    int yy=cy+j;
                    if(yy<=y||yy>base)continue;
                    unsigned bits=calf[a/210%2][j];
                    for(int i=7;bits;--i,bits>>=1)if(bits&1)
                        fd_rect(p,cx+i-border,yy-border,2*border+1,2*border+1,border?!ink:ink);
                }
        }
        /* Opaque dome: moon, clouds and abducted animal stay behind the hull. */
        for(int dx=-8;dx<=8;++dx){
            int h=5+(64-dx*dx)/15;
            fd_rect(p,x+dx-off,y-h,1,h+1,!ink);
        }
        for(int dx=-16;dx<=16;++dx){
            int h=4-dx*dx/85;
            fd_rect(p,x+dx-off,y-h,1,2*h+1,!ink);
        }
        for(int dx=-15;dx<=15;++dx){int h=3-dx*dx/85;fd_pixel(p,x+dx-off,y+h,ink);fd_pixel(p,x+dx-off,y-h,ink);}
        for(int dx=-7;dx<=7;++dx)fd_pixel(p,x+dx-off,y-4-(49-dx*dx)/15,ink);
        for(int dx=-10;dx<=10;dx+=5)fd_pixel(p,x+dx-off,y+1+(a/220+dx)%2,ink);
    }else if(kind==1){
        /* Leave one clear pixel around the fins and the propeller even over the moon. */
        int x=-35+(int)a*(width+70)/11000-off, y=top+12+fd_sin((int)a/33)/204;
        if(x < -27 || x > 94)return;
        int rotor=1+((a/160)&1);
        fd_rect(p,x-6,y+7,15,7,!ink);
        fd_rect(p,x-13,y+9,9,3,!ink);
        fd_rect(p,x-13,y+9-rotor,3,3+2*rotor,!ink);
        /* One pass per column. The mask includes the higher of both neighbours. */
        for(int dx=-27;dx<=27;++dx){
            int col=x+dx;
            if(col<0 || col>67)continue;
            int d=dx<0?-dx:dx;
            int mask=dx<=-20?min(10,-dx-15):(676-(d-1)*(d-1))/82;
            fd_rect(p,col,y-mask-1,1,2*mask+3,!ink);
            if(d>26)continue;
            int h=dx < -20 ? -dx-16 : (676-dx*dx)/82;
            fd_pixel(p,col,y-h,ink);
            fd_pixel(p,col,y+h,ink);
            if(dx==-26 || dx%9==0)fd_rect(p,col,y-h+1,1,2*h-1,ink);
        }
        fd_stroke(p,x-26,y,x+26,y,ink);
        fd_box(p,x-5,y+8,13,5,ink);
        for(int k=0;k<3;++k)fd_pixel(p,x-2+k*3,y+10,ink);
        fd_rect(p,x-12,y+10,7,1,ink);
        fd_rect(p,x-12,y+10-rotor,1,2*rotor+1,ink);
    }else{
        /* An opaque gate above the roofs. Mask each column once, including the rim. */
        int cx=width/2-off,cy=top+13,r=min(20,min(a,11000-a)/110);
        if(!r)return;
        int h=(r+1)/2;
        for(int dx=0;dx<=r+1;++dx){
            int prev=h;
            while(h && dx*dx+4*h*h>r*(r+1))--h;
            for(int x=cx-dx;x<=cx+dx;x+=dx?2*dx:1){
                if(x<0 || x>67)continue;
                fd_rect(p,x,cy-prev-1,1,2*prev+3,!ink);
                if(dx>r)continue;
                int length=dx==r?prev:prev>h?prev-h:1;
                int edge=dx==r?0:h;
                fd_rect(p,x,cy+edge,1,length,ink);
                fd_rect(p,x,cy-edge-length+1,1,length,ink);
            }
        }
        /* Nose first through the aperture, then the tail. All four clear the edge. */
        if(a>2200&&a<8800)for(int i=0;i<4;++i){
            int x=cx-6+(int)(a-2200)/48-i*19;
            if(x+6<cx||x+7<0||x>71)continue;
            int y=cy+fd_sin((int)a/12+i*44)*7/256, fin=2+((a/160+i)&1);
            for(int b=1;b>=0;--b)for(int dx=-fin;dx<=6;++dx)if(x+dx>=cx){
                int half=dx<0?-dx:dx==0||dx==6?0:dx==3?2:1;
                fd_rect(p,x+dx-b,y-half-b,1+2*b,1+2*(half+b),b?!ink:ink);
            }
            if(x+5>=cx)fd_pixel(p,x+5,y,!ink);
        }
    }
}

/* A silhouette filled with paper and outlined in ink; its column tops, from x -2 to 69, go to `tops`. */
static void skyline(uint8_t *p, const struct block *b, int n, int off, int bottom, int ink, int16_t tops[72]) {
    for (int x = -2; x < 70; ++x) tops[x + 2] = top_of(b, n, x + off);
    for (int x = 0; x < 68; ++x) {
        int t = tops[x + 2], l = tops[x + 1], r = tops[x + 3];
        /* Keep the steps distinct from the bands of the sun, even across panels. */
        int edge = b == far_blocks ? min(t, min(l, r)) - 1 : t;
        if (edge < bottom) fd_rect(p, x, edge, 1, bottom - edge, !ink);
        if (t >= bottom) continue;
        fd_pixel(p, x, t, ink);
        if (l > t) fd_rect(p, x, t, 1, min(l, bottom) - t, ink);
        if (r > t) fd_rect(p, x, t, 1, min(r, bottom) - t, ink);
    }
}
/* How much the hands are typing, 0-256: what both halves were told when they share it. */
static int energy(const struct flan_input *s, uint32_t age, const struct flan_duo *duo) {
    int e = duo ? (int)((duo->load[0] + duo->load[1]) / 8) : s->side ? 0 : (int)s->wpm * 2;
    if (age < 1500) e += (int)(1500 - age) * 48 / 1500;
    return fd_clamp(e, 0, 256);
}
/* Lights out: the fault runs through the blocks from one end of the city to the other, and the
 * power comes back the same way. 0 lit, 1 dark. */
static bool outage(const struct flan_act *a, int t, int wx) {
    if (t < 0) return false;
    int at = (wx + 8) / 17 * 150, length = a->length;
    if (t < at) return false;
    if (t < at + 260) return t / 65 & 1;    /* a last flicker */
    return t < length - 2000 + at;
}
/* Windows on a grid of `px` × `py` in world coordinates: the columns and rows of a cell set in
 * `xs` and `ys`, kept off every edge. At night only the lit ones show; by day all but the shut ones. */
static void windows(uint8_t *p, const int16_t tops[72], int off, int bottom, int px, int py, unsigned xs, unsigned ys, int from_top,
                    int night, int lit, uint32_t now, int ink, const struct flan_act *fault, int fault_ms) {
    for (int x = 0; x < 68; ++x) {
        int wx = x + off, cx = ((wx % px) + px) % px;
        if (!(xs >> cx & 1)) continue;
        for (int y = tops[x + 2] + from_top; y < bottom; ++y) {
            int cy = y % py;
            if (!(ys >> cy & 1)) continue;
            int ok = 1;
            for (int k = -2; k <= 2; ++k) if (tops[x + 2 + k] > y - from_top + 1) ok = 0;
            if (!ok) continue;
            unsigned id = hash((unsigned)((wx + 64) / px) * 131u + (unsigned)(y / py) * 7919u);
            int on = night ? (int)id < lit : id > 185;
            /* a few flicker, as a set changes channel */
            if (night && on && id + 10 > (unsigned)lit && ((now / 260 + id) & 3) == 0) on = 0;
            if (on && night && outage(fault, fault_ms, wx)) on = 0;
            if (on) fd_pixel(p, x, y, ink);
        }
    }
}
static void moon(uint8_t *p, int cx, int cy, int ink) {
    for (int y = -12; y <= 12; ++y) for (int x = -12; x <= 12; ++x) if (x * x + y * y <= 150) fd_pixel(p, cx + x, cy + y, ink);
    /* craters, dithered, and the shaded limb */
    static const int8_t craters[][3] = {{-4, -4, 3}, {4, 1, 2}, {-1, 5, 3}, {6, -6, 1}};
    for (unsigned i = 0; i < 4; ++i)
        for (int y = -craters[i][2]; y <= craters[i][2]; ++y) for (int x = -craters[i][2]; x <= craters[i][2]; ++x)
            if (x * x + y * y <= craters[i][2] * craters[i][2] && ((x + y) & 1)) fd_pixel(p, cx + craters[i][0] + x, cy + craters[i][1] + y, !ink);
    for (int y = -12; y <= 12; ++y) for (int x = -12; x <= 12; ++x) {
        int d = x * x + y * y;
        if (d <= 150 && d > 100 && x + y > 4 && ((x ^ y) & 1)) fd_pixel(p, cx + x, cy + y, !ink);
    }
}
/* The sun of the old posters: whole above, cut into bands that thin toward the horizon, which drift
 * down faster as the hands type. */
static void sun(uint8_t *p, int cx, int cy, int r, int scroll, int ink) {
    for (int y = -r; y <= r; ++y) {
        int half = 0;
        while ((half + 1) * (half + 1) + y * y <= r * r) ++half;
        int d = y + 4;
        if (d > 0) {
            int period = 6, gap = 1 + d * 4 / r;
            if (((d + scroll) % period) < gap) continue;
        }
        fd_rect(p, cx - half, cy + y, 2 * half + 1, 1, ink);
    }
}
/* Cloud at (-5,-9), low bit first. Each column masks the sky then outlines the puffs. */
static void cloud(uint8_t *p, int cx, int cy, int top, int ink) {
    static const uint16_t columns[25][2] = {
        {0x0200,0x0000}, {0x1fc0,0x0200}, {0x3fe0,0x0d80}, {0x3fe0,0x1040}, {0x3fe0,0x1040},
        {0x3ff8,0x1020}, {0x3ffc,0x1018}, {0x3ffe,0x1004}, {0x3ffe,0x0804}, {0x1ffe,0x0404},
        {0x1fff,0x0802}, {0x0ffe,0x0404}, {0x0ffe,0x0404}, {0x1ffe,0x0404}, {0x1ffc,0x0818},
        {0x1ff8,0x0820}, {0x3ff8,0x1010}, {0x1ff0,0x0820}, {0x3ff0,0x1020}, {0x3ff0,0x1040},
        {0x3fe0,0x1080}, {0x3f80,0x1100}, {0x3f80,0x1b00}, {0x1f00,0x0400}, {0x0400,0x0000}
    };
    if (cx + 19 < 0 || cx - 5 >= 68) return;
    for (int i = 0; i < 25; ++i) {
        int x = cx + i - 5;
        if (x < 0 || x >= 68) continue;
        unsigned mask = columns[i][0], edge = columns[i][1];
        for (int y = cy - 9; mask; ++y, mask >>= 1, edge >>= 1)
            if ((mask & 1) && y >= top) fd_pixel(p, x, y, (edge & 1) ? ink : !ink);
    }
}
static void bird(uint8_t *p, int x, int y, int up, int top, int ink) {
    static const int8_t wings[2][7] = {{1, 0, -1, 0, -1, 0, 1}, {-2, -1, 0, 0, 0, -1, -2}};
    if (x < -4 || x > 71) return;
    for (int i = 0; i < 7; ++i) fd_rect(p, x - 4 + i, y + wings[up][i] - 1, 3, 3, !ink);
    for (int i = 0; i < 7; ++i) if (y + wings[up][i] >= top) fd_pixel(p, x - 3 + i, y + wings[up][i], ink);
}
/* The cat on the ledge, looking at the other display, its tail swishing. */
static const uint16_t cat_rows[13] = {0x005, 0x007, 0x00f, 0x00f, 0x006, 0x00e, 0x01e, 0x03e, 0x07e, 0x07e, 0x07f, 0x07f, 0x0ff};
static void cat(uint8_t *p, int x, int base, uint32_t t, uint32_t now, int ink) {
    /* a pixel of night around it, so the windows behind keep off its outline */
    for (int r = 0; r < 13; ++r) for (int c = 0; c < 9; ++c) if (cat_rows[r] >> (8 - c) & 1) fd_rect(p, x + c - 1, base - 13 + r, 3, 3, !ink);
    fd_rect(p, x - 6, base - 8, 9, 8, !ink);
    for (int r = 0; r < 13; ++r) for (int c = 0; c < 9; ++c) if (cat_rows[r] >> (8 - c) & 1) fd_pixel(p, x + c, base - 12 + r, ink);
    if ((now / 90) % 47 != 0) fd_pixel(p, x + 7, base - 9, !ink);     /* its eye, blinking now and then */
    /* along the ledge, then up beside the body, its tip swinging */
    int sw = fd_sin((int)(t * 45 / 1000)) * 2 / 256;
    const int tail[][2] = {{x + 2, base}, {x - 1, base}, {x - 3, base - 1}, {x - 4, base - 3}, {x - 4 + sw / 2, base - 5}, {x - 3 + sw, base - 7}};
    for (int i = 0; i < 5; ++i) fd_stroke(p, tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], ink);
}
static const uint8_t stars[][2] = {{4, 62}, {12, 58}, {31, 59}, {44, 64}, {57, 60}, {63, 72}, {40, 80}, {52, 84}, {8, 80},
    {71, 33}, {76, 38}, {82, 35}, {90, 52}, {95, 70}, {129, 72}, {133, 34}, {124, 41}, {73, 64}, {85, 84}, {132, 86}};

/* What the toss key sets off over the roofs; the skyline is drawn in front of all of it. */
static __attribute__((noinline)) void city_sky_acts(uint8_t *p, const struct flan_input *s, const struct flan_duo *duo, uint32_t now, int off, int width) {
    const struct flan_act *a;
    int ink = s->dark, night = s->dark, sky = FLAN_HEADER_ROWS, t = act_age(duo, 0, now, &a);
    if (t >= 0 && night) {
        /* A searchlight hunts over the clouds and settles: someone is calling the cat. */
        int lit = act_held(t, 300, a->length, 350), settle = act_eased(t, 300, 1300);
        int r = (width > 68 ? 17 : 14) * lit / 256;
        int sx = width > 68 ? 126 : 60, sy = 100;
        int tx = width > 68 ? 50 : 17, ty = width > 68 ? 50 : 46;
        tx += (width - 20 - tx) * (256 - settle) / 256 + fd_sin(t / 5) * (256 - settle) * 14 / 65536;
        ty += fd_sin(t / 4) * (256 - settle) * 8 / 65536;
        if (r > 2) {
            /* the beam, thin as dust, from the roof to the disc */
            for (int y = sky; y < sy; ++y) for (int x = 0; x < 68; ++x) {
                int wx = x + off, dx = tx - sx, dy = ty - sy, u = wx - sx, v = y - sy;
                int along = (u * dx + v * dy) * 64 / (dx * dx + dy * dy), side = (u * dy - v * dx) / act_distance(dx, dy);
                if (along > 0 && along < 64 && (side < 0 ? -side : side) <= 1 + r * along / 64 && act_tone(x, y, 4)) fd_pixel(p, x, y, ink);
            }
            for (int j = -r; j <= r; ++j) for (int i = -r; i <= r; ++i) if (i * i + j * j <= r * r + r) fd_pixel(p, tx - off + i, ty + j, ink);
            if (t > 900 && lit > 200) act_sprite(p, CAT_MASK(0), tx - off, ty - 6, 1, 1, 0, !ink);
        }
    } else if (t >= 0) {
        /* By day a stunt plane loops the loop, its smoke hanging behind. */
        int span = a->length - 1900, dir = a->seed & 1 ? -1 : 1, before = span * 3 / 8, ring = span / 4;
        for (int k = 110; k >= 0; --k) {
            int u = t - k * 17, x, y = 57;
            if (u < 0 || u > span) continue;
            if (u > before && u < before + ring) {
                int angle = (u - before) * 256 / ring;
                x = width / 2 - 10 + fd_sin(angle) * 11 / 256; y = 46 + fd_sin(angle + 64) * 11 / 256;
            } else x = u <= before ? -10 + width / 2 * u / before : width / 2 - 10 + (width / 2 + 20) * (u - before - ring) / (span - before - ring);
            x = (dir > 0 ? x : width - x) - off;
            if (k) { if (act_tone(x, y, 17 - k / 7)) fd_rect(p, x, y, 2, 2, ink); continue; }
            fd_rect(p, x - 5, y - 4, 11, 9, !ink);
            fd_rect(p, x - 4, y, 9, 2, ink); fd_rect(p, x - 1, y - 4, 2, 9, ink); fd_rect(p, x - dir * 4, y - 2, 1, 5, ink);
        }
    }
    if ((t = act_age(duo, 1, now, &a)) >= 0) {
        if (night) {
            /* With the city dark the sky has its stars back, the milky way with them. */
            int q = act_held(t - 900, 1500, a->length - 2100, 900);
            if (q > 0) for (int y = sky; y < 112; ++y) for (int x = 0; x < 68; ++x) {
                int wx = x + off, d = y - (104 - wx * 64 / width); if (d < 0) d = -d;
                unsigned h = hash((unsigned)(wx * 911 + y * 37 + 5)) * 4 + (hash((unsigned)(wx * 57 + y * 1201)) & 3);
                int chance = 14 + (d < 20 ? (20 - d) * 11 : 0);
                if ((int)h < chance * q / 256 && ((now / 300 + h) % 13)) fd_pixel(p, x, y, ink);
            }
        } else {
            /* A summer shower, and the bow it leaves. */
            int rain = act_held(t, 700, 4300, 900), bow = act_held(t - 3300, 1100, a->length - 3300, 1100);
            if (bow > 0) for (int y = sky; y < 112; ++y) for (int x = 0; x < 68; ++x) {
                static const uint8_t bands[] = {12, 3, 8, 3, 12};
                int dx = (x + off - width / 2) * (width > 68 ? 1 : 2), dy = 114 - y, d = dx * dx + dy * dy, band = 0, r = width > 68 ? 54 : 58;
                if (d < r * r || !act_tone(x + 1, y + 2, bow / 16)) continue;
                while (band < 5 && d >= (r + 3 * band + 3) * (r + 3 * band + 3)) ++band;
                if (band < 5) fd_pixel(p, x, y, act_tone(x, y, bands[band]) ? ink : !ink);
            }
            for (int k = 0; k < 64; ++k) {
                if ((k * 103 & 255) >= rain) continue;
                int fall = (t / 4 + k * 47) % 96, x = (int)((unsigned)(k * 61 + 7) % (unsigned)(width + 12)) - fall / 6 - off, y = sky + fall;
                fd_stroke(p, x, y, x - 1, y + 4, ink);
            }
        }
    }
    if ((t = act_age(duo, 2, now, &a)) >= 0) {
        /* Something as tall as the towers strolls behind them, stops and clears its throat. */
        int dir = a->seed & 1 ? -1 : 1, stop = width > 68 ? 34 : 22, third = 3000;
        int u = t < third ? t : t < third + 2500 ? third : t - 2500;
        int step = 520, n = u / step, into = act_eased(u % step, 0, 330);
        int strides = third / step + 1, x = -36 + (stop + 36) * (n * 256 + into) / (strides * 256);
        if (u > third) x = stop + (width + 40 - stop) * (u - third) / (a->length - 2500 - third);
        int sink = u % step < 330 || t < 0 ? 0 : 2, roar = t - third - 500;
        bool open = roar > -200 && roar < 1500;
        int top = 46 + sink, px = (dir > 0 ? x : width - x) - off;
        act_sprite(p, KAIJU(open ? 0 : 1), px, top, dir, 2, 2, ink);
        fd_rect(p, px - 30, top + 50, 50, 24, ink);
        if (roar > -200 && roar < 0) for (int k = 0; k < 6; ++k) {
            /* gathering */
            int ang = k * 43 + roar;
            fd_pixel(p, px + dir * (24 + fd_sin(ang + 64) * 9 / 256), top + 10 + fd_sin(ang) * 9 / 256, ink);
        }
        if (roar >= 0 && roar < 1400) {
            int reach = width * act_linear(roar, 0, 260) / 256, thick = roar > 1150 ? (1400 - roar) / 84 : 3 + (roar / 60 & 1);
            for (int d = 20; d < reach + 20; ++d) {
                int X = px + dir * d, Y = top + 10 - d * (roar - 300) / 5200;
                if (X < 0 || X >= 68) continue;
                fd_rect(p, X, Y - thick - 2, 1, 2 * thick + 5, !ink);
                fd_rect(p, X, Y - thick, 1, 2 * thick + 1, ink);
                if (thick > 2 && (d + roar / 8) % 9 < 5) fd_pixel(p, X, Y, !ink);
            }
        }
    }
}

void flan_city_render(uint8_t *p, const struct flan_input *s, uint32_t t, uint32_t age, const struct flan_duo *duo, const struct flan_motion *motion, int bottom, uint32_t shared) {
    uint32_t now = t;
    int ink = s->dark, night = s->dark, off = flan_world_x(s->side), sky = FLAN_HEADER_ROWS;
    /* Keep the local rooftop. Give an unpaired scene its own sky so
     * the action and the location of its trigger share a viewport. */
    int width=s->shared==2?FLAN_WORLD:68, sky_off=s->shared==2?off:0;
    int e = energy(s, age, duo);
    const struct flan_act *fault;
    int fault_ms = act_age(duo, 1, shared, &fault);
    int16_t tops[72];
    if (night) {
        for (unsigned i = 0; i < sizeof(stars) / sizeof(stars[0]); ++i) {
            int x = stars[i][0] - off, y = stars[i][1], phase = (int)((now / 350 + i * 5) % 11);
            if (x < 0 || x >= 68 || y < sky) continue;
            if (phase) fd_pixel(p, x, y, ink);
            if (i % 4 == 0 && phase > 7) { fd_pixel(p, x - 1, y, ink); fd_pixel(p, x + 1, y, ink); fd_pixel(p, x, y - 1, ink); fd_pixel(p, x, y + 1, ink); }
        }
        /* now and then a falling star, across both skies */
        uint32_t fall = now % 17000;
        if (fall < 900) {
            int hx = width+4 - (int)fall * (width+22) / 900, hy = 33 + (int)fall * 26 / 900;
            for (int k = 0; k < 8; ++k) { int x = hx + k * 2 - sky_off, y = hy - k / 2 - (k > 3); if (y >= sky && (k < 4 || (k & 1))) fd_pixel(p, x, y, ink); }
        }
        moon(p, width-24-sky_off, 54, ink);
        /* Typing hard: fireworks behind the towers, a burst every few seconds, each with its own
         * place, size and spin. */
        if (motion->event_age < 1800) {
            uint32_t round = motion->origin, into = motion->event_age;
            unsigned h = hash(round * 7 + 3);
            int fx = 9 + (int)(h % (width-18))-sky_off, fy = 49 + 9 + (int)(hash(round + 11) % 14);
            int r = 1 + (int)into * (10 + (int)(h % 5)) / 1800;
            for (int k = 0; r && k < 12; ++k) {
                int a = k * 256 / 12 + (int)(h % 21), x = fx + fd_sin(a + 64) * r / 256, y = fy + fd_sin(a) * r / 256;
                if (y >= sky && (into < 1100 || k % 3 >= (int)(into-1100)/240)) fd_pixel(p, x, y, ink);
                if (into < 900 && fy + fd_sin(a) * r / 512 >= sky) fd_pixel(p, fx + fd_sin(a + 64) * r / 512, fy + fd_sin(a) * r / 512, ink);
            }
        }
    } else {
        sun(p, width-23-sky_off, 77, 22, (int)(t / 180 % 6), ink);
        /* clouds and birds cross both skies at the heights both have free */
        for (unsigned i = 0; i < 3; ++i) {
            int x = (int)((i * 71 + now / (400 + i * 130)) % 210) - 24;
            cloud(p, x - off, 58 + (int)(i * 4 % 9), sky, ink);
        }
        for (unsigned i = 0; i < 3; ++i) {
            int x = (int)((i * 53 + now / 55) % 220) - 30, y = 60 + (int)(i * 5 % 11) + fd_sin((int)(now / 9 + i * 80)) * 3 / 256;
            bird(p, x - off - (int)i * 9, y, (now / 160 + i) & 1, sky, ink);
        }
    }
    if (!night && motion->event_age < 7000) {
        /* Above the sun, below the roof line. Each launch owns its wind and silhouette. */
        static const uint16_t air[][20]={
            {0x03e0,0x0c18,0x1104,0x2202,0x2202,0x4401,0x4401,0x4401,0x2202,0x2202,
             0x1104,0x1104,0x0888,0x07f0,0x0220,0x0220,0x0140,0x03e0,0x01c0,0x01c0},
            {0x0080,0x01c0,0x02a0,0x0490,0x0888,0x1084,0x3ffe,0x1084,0x188c,0x0c98,
             0x0490,0x06b0,0x02a0,0x01c0,0x0080,0x0080,0x01c0,0x0360,0x0080,0x0040},
            {0x01c0,0x0220,0x0520,0x3a2e,0x45d1,0x5415,0x4411,0x4422,0x3a1c,0x1090,
             0x0890,0x0888,0x0490,0x0450,0x0220,0x0140,0x0080,0x01c0,0x0080,0x0040}
        };
        unsigned kind=motion->origin%3u, age=motion->event_age;
        int bx=16+(int)(hash(motion->origin*5+1)%(width-32))-sky_off;
        int by=110-(int)age/59;
        bx+=fd_sin(age/(kind==1?12:27))/(kind==1?36:67);
        if(bx>=-8&&bx<76)for(int border=1;border>=0;--border){
            for(int j=0;j<20;j++)if(by+j>=sky+border){
                unsigned bits=air[kind][j];
                if(border&&kind!=2){
                    int left=0,right=14;
                    while(!(bits>>left&1))++left;
                    while(!(bits>>right&1))--right;
                    fd_rect(p,bx-7+left,by+j,right-left+1,1,!ink);
                }
                for(int i=0;bits;i++,bits>>=1)if(bits&1)
                    fd_rect(p,bx-7+i-border,by+j-border,2*border+1,2*border+1,border?!ink:ink);
            }
        }
    }
    if(!flan_acts_live(duo,shared))visitor(p,t,sky_off,width,ink,FLAN_HEADER_ROWS);
    city_sky_acts(p,s,duo,shared,sky_off,width);
    /* the far skyline, and its windows: at night the more lit the more the hands type */
    skyline(p, far_blocks, sizeof(far_blocks) / sizeof(far_blocks[0]), off, bottom, ink, tops);
    windows(p, tops, off, bottom, 7, 6, 0x36, 0x0c, 3, night, 40 + e / 2, now, ink, fault, fault_ms);
    /* The avenue replaces the distant facades; their windows cannot show through it. */
    for(int y=120;y<bottom;++y){int left=68-45*(y-120)/(bottom-121),right=77+35*(y-120)/(bottom-121);fd_rect(p,left-off,y,right-left+1,1,!ink);}
    /* the tower's spire, its light blinking at night */
    if (!s->side) {
        fd_rect(p, 26, 55, 3, 8, !ink);
        fd_rect(p, 27, 57, 1, 7, ink);
        if (!night || (now / 700) & 1) fd_pixel(p, 27, 56, ink);
    } else {
        /* The mast meets the roof of the block at world x92–108, y96. */
        int ax = 100 - off;
        fd_rect(p, ax-5, 86, 11, 7, !ink);
        fd_rect(p, ax-1, 93, 3, 3, !ink);
        fd_rect(p, ax, 87, 1, 9, ink); fd_rect(p, ax - 4, 88, 9, 1, ink); fd_rect(p, ax - 3, 91, 7, 1, ink);
        for (int k = -4; k <= 4; k += 2) fd_pixel(p, ax + k, 87, ink);
    }
    /* Elevated railway, stone piers and an avenue receding toward the same vanishing point. */
    fd_stroke(p,-off,112,135-off,112,ink);fd_stroke(p,-off,117,135-off,117,ink);
    /* Place the inner piers on the sidewalks, with a clear lane to the horizon. */
    static const uint8_t piers[]={12,40,98,126};
    for(unsigned k=0;k<sizeof piers;++k){
        int x=piers[k]-off;
        fd_rect(p,x-1,118,5,21,!ink);
        fd_rect(p,x,118,3,21,ink);
        fd_rect(p,x-3,118,9,1,ink);
        fd_rect(p,x-1,138,5,2,ink);
    }
    uint32_t travel=t/105+(duo?flan_duo_drive(duo,t):motion->drive_ms)/32;
    int train=(int)(travel%260)-70;
    for(int k=0;k<3;++k){int x=train-k*20-off;fd_rect(p,x,105,18,7,!ink);fd_box(p,x,105,18,7,ink);if(!outage(fault,night?fault_ms:-1,x+off))for(int w=2;w<15;w+=4)fd_rect(p,x+w,107,2,2,ink);}
    for(int x=23;x<116;++x)if(x<=46||x>=94){int y=139+(x-70)*(x-70)/900;if(y<bottom)fd_pixel(p,x-off,y,ink);}
    fd_stroke(p,68-off,120,23-off,bottom-1,ink);fd_stroke(p,77-off,120,112-off,bottom-1,ink);
    for(int j=0;j<6;++j){
        int y=124+j*j, x=72-(y-120)/8;
        fd_rect(p,x-off,y,1+j/4,1+j/3,ink);
    }
    skyline(p, near_blocks, sizeof(near_blocks)/sizeof(*near_blocks), off,bottom,ink,tops);
    windows(p,tops,off,bottom,6,7,0x36,0x0c,3,night,100+e/2,now,ink,fault,fault_ms);
    /* Foreground cornices and railings frame the panorama without covering the central view. */
    fd_stroke(p,-off,126,20-off,126,ink);fd_stroke(p,116-off,95,135-off,95,ink);
    for(int x=118;x<136;x+=4)fd_stroke(p,x-off,91,x-off,96,ink);
    fd_rect(p,121-off,83,10,9,!ink);fd_box(p,121-off,83,10,9,ink);fd_stroke(p,122-off,82,130-off,82,ink);fd_stroke(p,123-off,92,123-off,96,ink);fd_stroke(p,129-off,92,129-off,96,ink);
    cat(p,CAT_X-off,126,t,now,ink);

}
