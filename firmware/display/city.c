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

/* The giants stand behind the far skyline with their feet on the horizon, so its blocks hide them
 * below their roofs and the train passes in front of their shins. A figure is drawn facing right with
 * its hips at column HIP; dir -1 mirrors it about the hips, so a giant turns where it stands. `tone` is
 * the body's (act_tone: 0 black, 16 white); its rim and painted cells take the opposite. The reptile's
 * paper cells left of GLOW_X are the plates on its back, body coloured until they light from row `lit`
 * down; its double is plated in bands. The others are drawn about their centre, and the moth and the
 * dragon, seen from the front, are one half drawn twice. */
#define HIP 40
#define GLOW_X 47
#define FEET 55         /* the box's top row when the feet stand on the horizon, row 120 */
struct fig { uint8_t *p; int x, y, dir, pass, tone, lit, mech, wide; };
static const struct part { const uint32_t *art; uint8_t w, h, x, y; } parts[] = {
    {act_rex_back[0], 31, 40, 0, 16}, {act_rex_front[0], 32, 41, 31, 1}, {act_rex_jaw[0], 17, 11, 42, 3},
    {act_rex_leg[0], 25, 32, 29, 34}, {act_rex_leg[1], 25, 32, 29, 34},
    {act_jet[0], 11, 5, HIP - 5, 0},
    {act_tank[0], 7, 5, HIP - 3, 0}, {act_maser[0], 7, 5, HIP - 3, 0},
    {act_moth[0], 29, 26, HIP, 0}, {act_hydra[0], 32, 46, HIP, 0},
    {act_ape[0], 14, 16, HIP - 7, 0}, {act_ape[1], 14, 16, HIP - 7, 0},
    {act_ape[2], 14, 16, HIP - 7, 0}, {act_biplane[0], 11, 5, HIP - 5, 0},
};
enum { BACK, FRONT, JAW, LEG, LIFTED, JET, TANK, MASER, MOTH, HYDRA, APE, CLIMB = APE + 2, BIPLANE };
static void piece(const struct fig *f, const struct part *k, int dx, int sway) {
    int rim = f->tone < 8, w = k->w, h = k->h;
    for (int j = 0; j < h; ++j) for (int i = 0; i < w; ++i) {
        if (!(k->art[h + j] >> (31 - i) & 1)) continue;
        int col = k->x + dx + i, X = f->x + f->dir * (col - HIP), Y = f->y + k->y + j + sway * (31 - col) * (31 - col) / 961;
        if (!f->pass) { int e = 1 + f->wide; fd_rect(f->p, X - e, Y, 2 * e + 1, 1, rim); fd_rect(f->p, X, Y - e, 1, 2 * e + 1, rim); continue; }
        int body = k->art[j] >> (31 - i) & 1 ? !(f->mech && (k->y + j) % 6 == 4) : col < GLOW_X && Y < f->lit;
        fd_pixel(f->p, X, Y, body ? act_tone(X, Y, f->tone) : rim);
    }
}
/* A figure about its centre: `twin` draws its other half, mirrored, its outer columns bent down by
 * `twin` - 10 to beat its wings. The moth and the dragon keep a wider rim, so they stay whole over the sun. */
static void craft(uint8_t *p, int k, int x, int y, int dir, int tone, int twin) {
    struct fig c = {p, x, y, dir, 0, tone, -1, 0, k == MOTH || k == HYDRA};
    for (; c.pass < 2; ++c.pass) for (int h = 0; h <= !!twin; ++h) { c.dir = h ? -dir : dir; piece(&c, &parts[k], 0, twin ? twin - 10 : 0); }
}
/* The reptile (or its double), `walked` px since it set out: a stride is 24, and a foot stays where
 * it landed while the body passes over it. The near leg's rim parts it from the far leg and the tail. */
static void giant(struct fig *f, int walked, int mouth) {
    int c = walked % 24, near = c < 12 ? 6 - c : c - 18, far = c < 12 ? c - 6 : 18 - c;
    int ln = c > 14 && c < 22, lf = c > 2 && c < 10, sway = fd_sin(walked * 32 / 3) / 128;
    f->y -= ln | lf;
    for (f->pass = 0; f->pass < 2; ++f->pass) {
        piece(f, &parts[BACK], 0, sway);
        piece(f, &parts[LEG + lf], far, 0);
        if (f->pass) { f->pass = 0; piece(f, &parts[LEG + ln], near, 0); f->pass = 1; }
        piece(f, &parts[LEG + ln], near, 0);
        piece(f, &parts[FRONT], 0, 0);
        if (mouth) piece(f, &parts[JAW], 0, 0);
    }
}
/* A flash where something lands: light with a dark ring, thinning as it fades. */
static void burst(uint8_t *p, int x, int y, int age) {
    if (age < 0 || age > 700) return;
    int r = 2 + age / 140;
    for (int j = -r - 1; j <= r + 1; ++j) for (int i = -r - 1; i <= r + 1; ++i) {
        int d = i * i + j * j;
        if (d <= r * r) { if (act_tone(x + i, y + j, 16 - age / 44)) fd_pixel(p, x + i, y + j, 1); }
        else if (d <= (r + 1) * (r + 1) && age < 400) fd_pixel(p, x + i, y + j, 0);
    }
}
/* Something thrown from (x0, y0) to (x1, y1), `u` of 256 of the way: a light point with a dark edge.
 * A beam is the same, held the whole way, pulses running out along it; `zig` makes it lightning. */
static void shot(uint8_t *p, int x0, int y0, int x1, int y1, int u, int beam, int zig) {
    int n = act_distance(x1 - x0, y1 - y0) + 1;
    /* the dark edge first all along, so a steep beam keeps its light */
    for (int light = 0; light < 2; ++light) for (int k = beam ? 0 : n * u / 256; k <= n * u / 256; ++k) {
        int z = zig ? (int)(hash((unsigned)(k / 4 * 7 + beam / 70 + zig)) % 5) - 2 : 0, x = x0 + (x1 - x0) * k / n + z, y = y0 + (y1 - y0) * k / n + z;
        int r = (beam && !zig ? 1 + (((k - beam / 16) & 15) < 3) : 0) + !light;
        fd_rect(p, x, y - r, 1, 2 * r + 1, light);
    }
}
/* A searchlight behind the roofs at bx: a thin cone of dithered light through (tx, ty), ending
 * there when `stop`. */
static void ray(uint8_t *p, int bx, int tx, int ty, int level, int stop) {
    for (int y = FLAN_HEADER_ROWS; y < 116; ++y) {
        int u = (116 - y) * 256 / (116 - ty), cx = bx + (tx - bx) * u / 256, half = u / 120;
        if (u <= stop) for (int x = cx - half; x <= cx + half; ++x) if (act_tone(x, y, level)) fd_pixel(p, x, y, 1);
    }
}
/* Something shot down, `age` ms ago at (x, y): it flares, drifts on along `dir` and falls behind the
 * roofs trailing smoke. */
static void wreck(uint8_t *p, int x, int y, int age, int dir, int night) {
    int fx = x + age / 45 * dir, fy = y + age * age / 28000;
    burst(p, fx, fy, age);
    for (int k = 1; k < 8; ++k) if (act_tone(k, age / 60, 12 - k)) fd_rect(p, fx - k * 2 * dir, fy - k * (fy - y) / 8 - 1, 2, 2, !night);
}
/* The giants' acts: the reptile walks in behind the skyline and is answered. In its visit (kind 2)
 * the city answers: by day two tanks drive up the avenue and fire and a jet strikes; by night
 * searchlights find it and a beam truck fires. In the duel (kind 3) a rival meets it from the other
 * side: its double built by the city, the moth or the three-headed dragon. Hit, it flinches; its
 * plates light from the tail up and its breath answers; it roars, turns and goes back the way it came. When the tower is in view a visit can be the ape's instead: it climbs
 * the tower behind it, biplanes come round and it swats one before climbing down. Everything is placed
 * for a giant entering from the left and mirrored when it comes from the right. `ground` draws the
 * avenue's part after the skyline (`off` places the world, `sky` the stage). */
static void clash(uint8_t *p, const struct flan_act *a, int t, int off, int sky, int width, int night, int ground) {
    int dir = a->seed & 1 ? -1 : 1, base = dir > 0 ? -sky : width - sky, len = a->length, leave = len - 3600, pair = width > 68;
    int rival = a->kind == 3 ? (a->seed >> 1) % 3 : -1;
    #define SX(v) (base + dir * (v))
    if (rival < 0 && !(a->seed & 6) && (pair || !off)) {
        /* the ape: up the far side of the tower to the spire, and back down */
        if (ground) return;
        int top = 54 + 46 * (256 - act_eased(t, 0, 4200) + act_eased(t, 8800, 3200)) / 256, up = t > 4200 && t < 8800;
        int far = (width + 30) * (256 - act_eased(t, 1000, 2600) + act_eased(t, 9000, 2600)) / 256;
        for (int k = 0; k < 3; ++k) {
            /* biplanes come round the spire from far off; the first is swatted down */
            int dive = !k && t > 6000, ang = dive ? 64 : t / 10 + k * 85, r = dive ? 8 + (6800 - t) / 40 : (pair ? 26 : 18) + 8 * k + far;
            if (!k && t > 6800) { if (t < 8800) wreck(p, 37 - sky, 46, t - 6800, 1, night); }
            else if (far < width + 30) craft(p, BIPLANE, 29 - sky + fd_sin(ang) * r / 256, 46 + 5 * k, (ang + 64) & 128 ? -1 : 1, 0, 0);
        }
        int swat = t > 6500 && t < 7100, beat = (t > 4200 && t < 5200) || (t > 7500 && t < 8600);
        craft(p, up && beat ? APE + (t / 110 & 1) : CLIMB, 31 - sky, top, up ? 1 - 2 * swat : (t / 300 & 1) * 2 - 1, 0, 0);
        return;
    }
    int stand = rival >= 0 ? (pair ? 36 : 12) : pair ? 62 : off ? 34 : 51, away = -44;
    int x = t < 4000 ? -24 + (stand + 24) * t / 4000 : t < leave ? stand : stand + (away - stand) * (t - leave) / (len - leave);
    /* the hits: the tanks' shells or the truck's beam, then the jet's two missiles; a rival strikes four times */
    static const int16_t hits[] = {4800, 5100, 5400, 5700, 6100, 6250};
    int last = rival < 0 ? 6 : 4, hurt = 9999;
    for (int k = 0; k < last; ++k) if (t >= hits[k] && t - hits[k] < hurt) hurt = t - hits[k];
    int hx = x - (hurt < 200), cx = hx + 10, mx = hx + 18, home = pair ? 100 : 58;
    /* where the breath goes: a jet coming in, or the rival */
    int out = act_eased(t, 8000, 2200), come = act_eased(t, 1000, 3000);
    int rx = home + (width + 40 - home) * (256 - come + out) / 256, ry = 34 - 44 * out / 256 + fd_sin(t / 6) / 100;
    int jx = rival < 0 ? width + 12 + (mx + 36 - width - 12) * (t - 7300) / 500 : rx, jy = rival < 0 ? 50 : ry + 12;
    if (ground) {
        if (rival >= 0) return;
        /* two tanks by day, the beam truck by night, up the avenue from behind us and back */
        int in = act_eased(t, 2200, 2000) - act_eased(t, len - 2400, 2000);
        for (int k = 0; k < 2 - night; ++k) {
            int y = 163 - 29 * in / 256 + 3 * k, vx = (night ? 84 : 61 + 22 * k) - off;
            craft(p, TANK + night, vx, y, 1, 0, 0);
            for (int s = k; s < 4; s += 2 - night) {
                int u = t - hits[s] + 300;
                if (u >= 0 && u <= 300) { burst(p, vx, y - 2, u * 2); shot(p, vx, y - 1, SX(cx), 74, night ? 256 : u * 256 / 300, night * t, night); }
            }
        }
        return;
    }
    if (night && rival < 0) {
        /* searchlights sweep, find it and stay on it; its body hides where they end */
        static const int8_t from[] = {-46, 52, 78};
        int level = 8 * act_held(t, 800, len, 900) / 256, lock = act_eased(t, 3000, 1200);
        for (int k = 0; k < 3; ++k) {
            int b = stand + from[k], tx = b + fd_sin(t / 9 + k * 85) * 24 / 256;
            ray(p, SX(b), SX(tx + (hx + 11 + k * 2 - tx) * lock / 256), 44 + (28 + k * 2) * lock / 256, level, 800 - lock * 2);
        }
    }
    struct fig f = {p, SX(hx), FEET, t < leave ? dir : -dir, 0, 0,
                    t < 6400 ? 999 : t < 7500 ? 122 - (t - 6400) * 72 / 1100 : t < 8000 ? 50 : 50 + (t - 8000) / 8, 0};
    giant(&f, t < leave ? x + 24 : 2 * stand + 24 - x, (t > 4000 && t < 4600) || hurt < 300 || (t > 7500 && t < 9000));
    if (night && rival < 0) for (int j = -3; j <= 3; ++j) for (int i = -3; i <= 3; ++i) if (i * i + j * j < 10 && act_tone(i, j, 7)) fd_pixel(p, SX(hx + 12 + i), 74 + j, 1);
    for (int k = 0; k < last; ++k) burst(p, SX(cx + (k & 1) * 3), 68 + k % 3 * 5, t - hits[k]);
    if (rival >= 0) {
        /* the rival comes in, strikes, takes the breath and leaves */
        int rd = -dir, at = SX(rx), tone = night * 16;
        if (rival == 0) {
            /* the double walks in from the far side, plated in bands, fires from its eyes and walks off beaten */
            struct fig m = {p, at, FEET, t < 8000 ? rd : dir, 0, 16, -1, 1};
            giant(&m, rx, t > 4200 && t < 4800);
            for (int k = 0; k < 4; ++k) if (t > hits[k] - 300 && t < hits[k] + 150) shot(p, at - rd * 14, FEET + 6, SX(cx), 74, 256, t, 0);
            jx = rx - 10; jy = 74;
        } else {
            /* the moth beats its wings and its scales drift onto the reptile; the dragon's three heads spit lightning */
            craft(p, MOTH + rival - 1, at, ry, 1, tone, rival == 1 ? 12 + fd_sin(t / 2) * 4 / 256 : 10 + fd_sin(t / 3) * 3 / 256);
            for (int k = 0; k < 4; ++k) for (int h = -1; h <= 1; ++h) {
                int u = t - hits[k] + 400;
                if (u >= 0 && u < 520) shot(p, at + h * 13, ry + (rival == 1 ? 12 + h * h * 4 : 3 + h * h * 4), SX(cx) + h, 74 + h, rival == 1 ? u * 256 / 400 : 256, rival == 1 ? 0 : t, rival == 2 ? 2 + h : 0);
            }
        }
    } else {
        /* a jet strikes with two missiles and climbs away over it, comes round and meets the breath */
        int u = t - 5400, x1 = u < 1400 ? width + 12 - (width + 24) * u / 1400 : jx, y1 = u < 1400 ? 48 + fd_sin(u * 128 / 1400) / 32 : 48;
        if (u > 0 && t < 7800 && (u < 1400 || t > 7300)) craft(p, JET, SX(x1), y1, -dir, 0, 0);
        for (int m = 0; m < 2; ++m) { int v = u - 250 - m * 150; if (v > 0 && v < 450) shot(p, SX(x1 - 6), y1 + 3, SX(cx), 68 + m * 5, v * 4 / 7, 0, 0); }
        if (t > 7800) { jx = mx + 36; if (t < 9400) wreck(p, SX(jx), 50, t - 7800, dir, night); }
    }
    if (t > 7550 && t < 8150) { shot(p, SX(mx), FEET + 9, SX(jx), jy, 256, t, 0); burst(p, SX(jx), jy, t % 280); }
    #undef SX
}
/* What the toss key sets off over the roofs; the skyline is drawn in front of all of it. */
static __attribute__((noinline)) void city_sky_acts(uint8_t *p, const struct flan_input *s, const struct flan_duo *duo, uint32_t now, int off, int width, int world) {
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
            /* A summer shower (it falls over the whole scene, drawn last) and the bow it leaves. */
            int bow = act_held(t - 3300, 1100, a->length - 3300, 1100);
            if (bow > 0) for (int y = sky; y < 112; ++y) for (int x = 0; x < 68; ++x) {
                static const uint8_t bands[] = {12, 3, 8, 3, 12};
                int dx = (x + off - width / 2) * (width > 68 ? 1 : 2), dy = 114 - y, d = dx * dx + dy * dy, band = 0, r = width > 68 ? 54 : 58;
                if (d < r * r || !act_tone(x + 1, y + 2, bow / 16)) continue;
                while (band < 5 && d >= (r + 3 * band + 3) * (r + 3 * band + 3)) ++band;
                if (band < 5) fd_pixel(p, x, y, act_tone(x, y, bands[band]) ? ink : !ink);
            }
        }
    }
    for (int k = 2; k < 4; ++k) if ((t = act_age(duo, k, now, &a)) >= 0) clash(p, a, t, world, off, width, night, 0);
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
    city_sky_acts(p,s,duo,shared,sky_off,width,off);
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
    {
        const struct flan_act *a;
        int age = act_age(duo, 2, shared, &a);
        if (age >= 0) clash(p, a, age, off, sky_off, width, night, 1);
    }
    skyline(p, near_blocks, sizeof(near_blocks)/sizeof(*near_blocks), off,bottom,ink,tops);
    windows(p,tops,off,bottom,6,7,0x36,0x0c,3,night,100+e/2,now,ink,fault,fault_ms);
    /* Foreground cornices and railings frame the panorama without covering the central view. */
    fd_stroke(p,-off,126,20-off,126,ink);fd_stroke(p,116-off,95,135-off,95,ink);
    for(int x=118;x<136;x+=4)fd_stroke(p,x-off,91,x-off,96,ink);
    fd_rect(p,121-off,83,10,9,!ink);fd_box(p,121-off,83,10,9,ink);fd_stroke(p,122-off,82,130-off,82,ink);fd_stroke(p,123-off,92,123-off,96,ink);fd_stroke(p,129-off,92,129-off,96,ink);
    cat(p,CAT_X-off,126,t,now,ink);
    if (!night && fault_ms >= 0) {
        /* The shower falls in front of the blocks as well as behind them, down to the street. */
        int rain = act_held(fault_ms, 700, 4300, 900);
        for (int k = 0; k < 64; ++k) {
            if ((k * 103 & 255) >= rain) continue;
            int fall = (fault_ms / 4 + k * 47) % 132, x = (int)((unsigned)(k * 61 + 7) % (unsigned)(width + 12)) - fall / 6 - sky_off, y = sky + fall;
            fd_stroke(p, x, y, x - 1, y + 4, ink);
        }
    }

}
