/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "city.h"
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
        int hover=width==68?38:85;
        int x=a<2800?-30+(int)a*(hover+30)/2800:a<7600?hover:hover+(int)(a-7600)*(width+30-hover)/3400;
        int y=top+15+fd_sin((int)a/18)*2/256;
        if(a>=3400&&a<7600){
            int open=fd_clamp(min((int)a-3400,7600-(int)a)/4,0,256),base=94;
            for(int yy=y+6;yy<base;++yy){int w=(yy-y)*open/500;
                for(int dx=-w;dx<=w;++dx)if((dx+yy)%(ink?4:7)==0)fd_pixel(p,x+dx-off,yy,ink);}
            int lift=(base-y+3)*fd_smooth((int)(a-3400)*256/3800)/256;
            fd_rect(p,x-4-off,base-lift-3,11,11,!ink);
            fd_box(p,x-3-off,base-lift,7,4,ink);fd_rect(p,x+3-off,base-lift-2,3,3,ink);
            fd_rect(p,x-3-off,base-lift+4,1,3,ink);fd_rect(p,x+2-off,base-lift+4,1,3,ink);
        }
        /* Opaque dome: moon, clouds and abducted animal stay behind the hull. */
        for(int dx=-7;dx<=7;++dx)fd_rect(p,x+dx-off,y-4-(49-dx*dx)/15,1,5+(49-dx*dx)/15,!ink);
        for(int dx=-15;dx<=15;++dx){int h=3-dx*dx/85;fd_rect(p,x+dx-off,y-h,1,2*h+1,!ink);fd_pixel(p,x+dx-off,y+h,ink);fd_pixel(p,x+dx-off,y-h,ink);}
        for(int dx=-7;dx<=7;++dx)fd_pixel(p,x+dx-off,y-4-(49-dx*dx)/15,ink);
        for(int dx=-10;dx<=10;dx+=5)fd_pixel(p,x+dx-off,y+1+(a/220+dx)%2,ink);
    }else if(kind==1){
        /* A silent art-deco airship passes behind the skyline. No monster silhouette. */
        int x=-35+(int)a*(width+70)/11000,y=top+21+fd_sin((int)a/33)*2/256;
        for(int dx=-26;dx<=26;++dx){int h=(676-dx*dx)/82;
            fd_rect(p,x+dx-off,y-h,1,h*2+1,!ink);fd_pixel(p,x+dx-off,y-h,ink);fd_pixel(p,x+dx-off,y+h,ink);
            if(dx%9==0)fd_stroke(p,x+dx-off,y-h+1,x+dx-off,y+h-1,ink);
        }
        fd_stroke(p,x-24-off,y,x+26-off,y,ink);
        fd_stroke(p,x-16-off,y-3,x-26-off,y-10,ink);fd_stroke(p,x-26-off,y-10,x-25-off,y+7,ink);
        fd_rect(p,x-5-off,y+8,13,5,!ink);fd_box(p,x-5-off,y+8,13,5,ink);
        for(int k=0;k<3;++k)fd_pixel(p,x-2+k*3-off,y+10,ink);
        int rotor=(a/120)&1;fd_stroke(p,x+12-off,y+9-rotor*2,x+12-off,y+11+rotor*2,ink);
    }else{
        int cx=width/2-off,cy=top+23,open=a<2200?(int)a/110:a>8800?(int)(11000-a)/110:20;
        for(int k=0;k<256;k+=3){int x=fd_sin(k)*open/256,y=fd_sin(k+64)*open*11/5120;if(open)fd_pixel(p,cx+x,cy+y,ink);}
        if(a>2200&&a<8800)for(int i=0;i<4;++i){
            int x=cx+(int)(a-2200)*20/1000-i*19,y=cy+fd_sin((int)a/12+i*44)*8/256;
            if(x<cx)continue;
            fd_rect(p,x,y,7,3,ink);fd_pixel(p,x+5,y,!ink);fd_stroke(p,x,y+1,x-3,y-2,ink);fd_stroke(p,x,y+1,x-3,y+4,ink);}
    }
}

/* A silhouette filled with paper and outlined in ink; its column tops, from x -2 to 69, go to `tops`. */
static void skyline(uint8_t *p, const struct block *b, int n, int off, int bottom, int ink, int16_t tops[72]) {
    for (int x = -2; x < 70; ++x) tops[x + 2] = top_of(b, n, x + off);
    for (int x = 0; x < 68; ++x) {
        int t = tops[x + 2], l = tops[x + 1], r = tops[x + 3];
        if (t >= bottom) continue;
        fd_rect(p, x, t, 1, bottom - t, !ink);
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
/* Windows on a grid of `px` × `py` in world coordinates: the columns and rows of a cell set in
 * `xs` and `ys`, kept off every edge. At night only the lit ones show; by day all but the shut ones. */
static void windows(uint8_t *p, const int16_t tops[72], int off, int bottom, int px, int py, unsigned xs, unsigned ys, int from_top,
                    int night, int lit, uint32_t now, int ink) {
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
/* A cloud: puffs over a flat base, outlined, with a pixel of sky around it so it reads over the sun. */
static int puffed(int x, int y, int grow) {
    static const int8_t puffs[][3] = {{0, 0, 4}, {5, -3, 5}, {11, -1, 4}, {15, 1, 3}};
    if (y > 3 + grow) return 0;
    for (unsigned i = 0; i < 4; ++i) {
        int dx = x - puffs[i][0], dy = y - puffs[i][1], r = puffs[i][2] + grow;
        if (dx * dx + dy * dy <= r * r) return 1;
    }
    return 0;
}
static void cloud(uint8_t *p, int cx, int cy, int top, int ink) {
    for (int y = -10; y <= 5; ++y) for (int x = -6; x <= 20; ++x) {
        if (cy + y < top || !puffed(x, y, 1)) continue;
        int in = puffed(x, y, 0), edge = in && (!puffed(x - 1, y, 0) || !puffed(x + 1, y, 0) || !puffed(x, y - 1, 0) || !puffed(x, y + 1, 0));
        fd_pixel(p, cx + x, cy + y, edge ? ink : !ink);
    }
}
static void bird(uint8_t *p, int x, int y, int up, int top, int ink) {
    static const int8_t wings[2][7] = {{1, 0, -1, 0, -1, 0, 1}, {-2, -1, 0, 0, 0, -1, -2}};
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

void flan_city_render(uint8_t *p, const struct flan_input *s, uint32_t t, uint32_t age, const struct flan_duo *duo, const struct flan_motion *motion, int bottom) {
    uint32_t now = t;
    int ink = s->dark, night = s->dark, off = flan_world_x(s->side), sky = FLAN_HEADER_ROWS;
    /* Keep the local rooftop. Give an unpaired scene its own sky so
     * the action and the location of its trigger share a viewport. */
    int width=s->shared==2?FLAN_WORLD:68, sky_off=s->shared==2?off:0;
    int e = energy(s, age, duo);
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
        /* Typing hard: a balloon rises from behind the roofs, from a new place each time. */
        if (motion->event_age < 7000) {
            uint32_t round = motion->origin, into = motion->event_age;
            int bx = 16 + (int)(hash(round * 5 + 1) % (width-32))-sky_off, by = 119 - (int)into / 66;
            if (by + 12 >= sky) {
                for (int dy = -7; dy <= 11; ++dy) {
                    int y=by+dy;if(y<sky)continue;
                    if(dy==-7)fd_rect(p,bx-4,y,9,1,ink);
                    else if(dy<=6){int w=dy<0?6:6-dy/2;fd_rect(p,bx-w,y,2*w+1,1,!ink);fd_pixel(p,bx-w,y,ink);fd_pixel(p,bx+w,y,ink);fd_pixel(p,bx,y,ink);}
                    if(dy>=6&&dy<=10){int w=3-(dy-6)/2;fd_pixel(p,bx-w,y,ink);fd_pixel(p,bx+w,y,ink);}
                    if(dy>=10)fd_rect(p,bx-1,y,3,1,ink);
                }
            }
        }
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
    visitor(p,t,sky_off,width,ink,FLAN_HEADER_ROWS);
    /* the far skyline, and its windows: at night the more lit the more the hands type */
    skyline(p, far_blocks, sizeof(far_blocks) / sizeof(far_blocks[0]), off, bottom, ink, tops);
    windows(p, tops, off, bottom, 7, 6, 0x36, 0x0c, 3, night, 40 + e / 2, now, ink);
    /* The avenue replaces the distant facades; their windows cannot show through it. */
    for(int y=120;y<bottom;++y){int left=68-45*(y-120)/(bottom-121),right=77+35*(y-120)/(bottom-121);fd_rect(p,left-off,y,right-left+1,1,!ink);}
    /* the tower's spire, its light blinking at night */
    if (!s->side) {
        fd_rect(p, 27, 57, 1, 7, ink);
        if (!night || (now / 700) & 1) fd_pixel(p, 27, 56, ink);
    } else {
        /* The mast meets the roof of the block at world x92–108, y96. */
        int ax = 100 - off;
        fd_rect(p, ax, 87, 1, 9, ink); fd_rect(p, ax - 4, 88, 9, 1, ink); fd_rect(p, ax - 3, 91, 7, 1, ink);
        for (int k = -4; k <= 4; k += 2) fd_pixel(p, ax + k, 87, ink);
    }
    /* Elevated railway, stone piers and an avenue receding toward the same vanishing point. */
    fd_stroke(p,-off,112,135-off,112,ink);fd_stroke(p,-off,117,135-off,117,ink);
    for(int x=12;x<136;x+=33){fd_rect(p,x-off,118,3,20,ink);fd_stroke(p,x-3-off,118,x+6-off,118,ink);}
    uint32_t travel=t/105+(duo?flan_duo_drive(duo,t):motion->drive_ms)/32;
    int train=(int)(travel%260)-70;
    for(int k=0;k<3;++k){int x=train-k*20-off;fd_rect(p,x,105,18,7,!ink);fd_box(p,x,105,18,7,ink);for(int w=2;w<15;w+=4)fd_rect(p,x+w,107,2,2,ink);}
    for(int x=23;x<116;++x){int y=139+(x-70)*(x-70)/900;if(y<bottom)fd_pixel(p,x-off,y,ink);}
    fd_stroke(p,68-off,120,23-off,bottom-1,ink);fd_stroke(p,77-off,120,112-off,bottom-1,ink);
    for(int j=0;j<4;++j){int y=124+j*j,x=72+(j%2);fd_stroke(p,x-1-off,y,x+1-off,y,ink);}
    skyline(p, near_blocks, sizeof(near_blocks)/sizeof(*near_blocks), off,bottom,ink,tops);
    windows(p,tops,off,bottom,6,7,0x36,0x0c,3,night,100+e/2,now,ink);
    /* Foreground cornices and railings frame the panorama without covering the central view. */
    fd_stroke(p,-off,126,20-off,126,ink);fd_stroke(p,116-off,95,135-off,95,ink);
    for(int x=118;x<136;x+=4)fd_stroke(p,x-off,91,x-off,96,ink);
    fd_rect(p,121-off,83,10,9,!ink);fd_box(p,121-off,83,10,9,ink);fd_stroke(p,122-off,82,130-off,82,ink);fd_stroke(p,123-off,92,123-off,96,ink);fd_stroke(p,129-off,92,129-off,96,ink);
    cat(p,CAT_X-off,126,t,now,ink);

}
