/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "solid.h"
#include "acts.h"
#include "drawing.h"
#include <stdio.h>
#include <string.h>

#define SIN(a) fd_sin((int)((unsigned)(a) & 255u))
#define COS(a) fd_sin((int)(((unsigned)(a) + 64u) & 255u))

/* Ordered dithering: a level of 0-16 lights a pixel where it beats the threshold. */
static const uint8_t bayer[16] = {0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5};
static int lit(int x, int y, int level) { return level > bayer[(y & 3) * 4 + (x & 3)]; }

enum { FLAN_SHAPE, TESSERACT, TORUS, MOBIUS, GALLERY_SIZE, OCTA=GALLERY_SIZE, SHAPES };
/* How much light each surface gives back, of 256. */
enum { CUSTARD = 256, CARAMEL = 70, PLATE = 236, PALE = 244, CRYSTAL = 230 };



static unsigned isqrt(unsigned n) {
    unsigned root = 0, bit = 1u << 30;
    while (bit > n) bit >>= 2;
    while (bit) { if (n >= root + bit) { n -= root + bit; root = (root >> 1) + bit; } else root >>= 1; bit >>= 2; }
    return root;
}
static void normalize(int v[3], int length) {
    unsigned n = isqrt((unsigned)(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]));
    if (!n) return;
    for (int i = 0; i < 3; ++i) v[i] = v[i] * length / (int)n;
}

/* ---- The solids: corners, and faces with the way they face. ---- */
/* The flan: rings of sixteen, the top, the glaze's edge, the short drips' ends, the long ones' and the
 * foot. Its plate is the stage it stands on. */
static const int8_t flan_y[5] = {27, 23, 14, 4, -25}, flan_r[5] = {38, 41, 43, 46, 52};
/* The segments the caramel runs down, and those it runs further down. */
#define DRIPS 0x4a44u
#define LONG_DRIPS 0x0804u

static int corners(int shape) { static const uint8_t n[SHAPES] = {80, 16, 60, 64, 6}; return n[shape]; }
static int faces(int shape) { static const uint8_t n[SHAPES] = {65, 0, 60, 0, 8}; return n[shape]; }

static void corner(int shape, int i, int spin, int m[3]) {
    switch (shape) {
    case FLAN_SHAPE: { int r = flan_r[i / 16] - ((i&1) ? 5 : 0), a = (i % 16) * 16; m[0] = r * COS(a) >> 8; m[1] = flan_y[i / 16]; m[2] = r * SIN(a) >> 8; break; }
    case TESSERACT: {
        int x=i&1?31:-31, y=i&2?31:-31, z=i&4?31:-31, w=i&8?31:-31;
        int u=(x*COS(spin)-w*SIN(spin))/256, depth=(w*COS(spin)+x*SIN(spin))/256;
        int k=112-depth;
        m[0]=u*126/k; m[1]=y*126/k; m[2]=z*126/k;
        break;
    }
    case MOBIUS: {
        int a=i/2*8, width=(i&1)?19:-19, radius=43+width*COS(a/2)/256;
        m[0]=radius*COS(a)/256; m[1]=width*SIN(a/2)/256; m[2]=radius*SIN(a)/256;
        break;
    }
    case OCTA: m[0] = m[1] = m[2] = 0; m[i >> 1] = i & 1 ? -62 : 62; break;
    case TORUS: { int a = i / 6 * 128 / 5, b = i % 6 * 128 / 3, d = 44 + (19 * COS(b) >> 8);
        m[0] = d * COS(a) >> 8; m[1] = 19 * SIN(b) >> 8; m[2] = d * SIN(a) >> 8; break; }
    default: m[0]=m[1]=m[2]=0;
    }
}
/* A face: its corners in order round it, the way it faces (model, of 64) and how much light it gives
 * back. Returns how many corners. */
static int face(int shape, int f, uint8_t idx[16], int n[3], int *albedo) {
    *albedo = PALE;
    switch (shape) {
    case FLAN_SHAPE: {
        if (!f) {   /* the caramel top */
            for (int k = 0; k < 16; ++k) idx[k] = (uint8_t)k;
            n[0] = n[2] = 0; n[1] = 64; *albedo = CARAMEL;
            return 16;
        }
        int band = (f - 1) / 16, k = (f - 1) % 16, a = k * 16 + ((k&1)?0:16);
        idx[0] = (uint8_t)(band * 16 + k); idx[1] = (uint8_t)(band * 16 + (k + 1) % 16);
        idx[2] = (uint8_t)((band + 1) * 16 + (k + 1) % 16); idx[3] = (uint8_t)((band + 1) * 16 + k);
        int out = flan_y[band] - flan_y[band + 1], up = flan_r[band + 1] - flan_r[band];
        int along[3] = {out * COS(a) >> 8, up, out * SIN(a) >> 8};
        normalize(along, 64); memcpy(n, along, sizeof(along));
        *albedo = band == 0 || (band == 1 && (DRIPS >> k & 1)) || (band == 2 && (LONG_DRIPS >> k & 1)) ? CARAMEL : CUSTARD;
        return 4;
    }
    case OCTA:
        idx[0] = f & 1 ? 1 : 0; idx[1] = f & 2 ? 3 : 2; idx[2] = f & 4 ? 5 : 4;
        n[0] = f & 1 ? -37 : 37; n[1] = f & 2 ? -37 : 37; n[2] = f & 4 ? -37 : 37;
        *albedo = CRYSTAL;
        return 3;
    case TORUS: {
        int u = f / 6, v = f % 6, u1 = (u + 1) % 10, v1 = (v + 1) % 6, a = (2 * u + 1) * 64 / 5, b = (2 * v + 1) * 64 / 3;
        idx[0] = (uint8_t)(u * 6 + v); idx[1] = (uint8_t)(u1 * 6 + v); idx[2] = (uint8_t)(u1 * 6 + v1); idx[3] = (uint8_t)(u * 6 + v1);
        n[0] = COS(b) * COS(a) >> 10; n[1] = SIN(b) >> 2; n[2] = COS(b) * SIN(a) >> 10;
        return 4;
    }
    default: return 0;
    }
}

/* ---- Space to screen ---- */
static void turn(const struct flan_stage *c, const int m[3], int w[3]) {
    int x = m[0], y = m[1], z = m[2];
    int x1 = (x * COS(c->yaw) + z * SIN(c->yaw)) >> 8, z1 = (z * COS(c->yaw) - x * SIN(c->yaw)) >> 8;
    int y2 = (y * COS(c->tilt) - z1 * SIN(c->tilt)) >> 8, z2 = (y * SIN(c->tilt) + z1 * COS(c->tilt)) >> 8;
    /* The camera's place round the stage turns the whole scene, light and shadow with it. */
    w[0] = (x1 * COS(c->azimuth) + z2 * SIN(c->azimuth)) >> 8; w[1] = y2; w[2] = (z2 * COS(c->azimuth) - x1 * SIN(c->azimuth)) >> 8;
}
/* World to camera: it looks down at the stage. */
static void camera(const struct flan_stage *c, int x, int y, int z, int k[3]) {
    k[0] = x; k[1] = (y * COS(c->pitch) + z * SIN(c->pitch)) >> 8; k[2] = ((z * COS(c->pitch) - y * SIN(c->pitch)) >> 8) + c->dist;
}
/* Camera to screen, in sixteenths of a pixel. */
static void project(const struct flan_stage *c, const int k[3], int *x, int *y) {
    int d = k[2] < 32 ? 32 : k[2];
    *x = c->cx * 16 + k[0] * c->focal * 16 / d;
    *y = c->cy * 16 - k[1] * c->focal * 16 / d;
}
static void screen(const struct flan_stage *c, int x, int y, int z, int *sx, int *sy) {
    int k[3]; camera(c, x, y, z, k); project(c, k, sx, sy);
}

/* ---- Raster ---- */
static int floor16(int v) { return v >> 4; }
/* Whether (dx, dy) from an ellipse's centre is inside it: radii ax, ay. */
static bool inside(int dx, int dy, int ax, int ay) { return dx * dx * ay * ay + dy * dy * ax * ax <= ax * ax * ay * ay; }
/* Only the top takes a shadow. Keep all four sides of the one-pixel rim. */
static bool inner_top(int dx, int dy, int ax, int ay) {
    dx = dx < 0 ? -dx : dx;
    dy = dy < 0 ? -dy : dy;
    return inside(dx + 1, dy, ax, ay) && inside(dx, dy + 1, ax, ay);
}
/* Hot path for clipped spans and edges. Each byte holds eight vertical
 * samples with the lowest bit at the top of its group. */
static inline void raster_pixel(uint8_t *p, int x, int y, int white) {
    if ((unsigned)x >= 68 || (unsigned)y >= 160) return;
    uint8_t *byte = p + x*20 + 19 - (y>>3);
    uint8_t bit = 1u << (y&7);
    if (white) *byte |= bit;
    else *byte &= ~bit;
}
/* A convex polygon, its corners in sixteenths of a pixel; each pixel's centre decides. `level` of 16
 * dithers it, or with `solid` 0/1 it is one colour. With `clip` (centre and radii), only inside it. */
static void fill(uint8_t *p, const int16_t *xs, const int16_t *ys, int n, int level, int solid, int top, int bottom, const int *clip) {
    int lo = ys[0], hi = ys[0];
    for (int i = 1; i < n; ++i) { if (ys[i] < lo) lo = ys[i]; if (ys[i] > hi) hi = ys[i]; }
    int y0 = floor16(lo), y1 = floor16(hi) + 1;
    if (y0 < top) y0 = top;
    if (y1 > bottom) y1 = bottom;
    for (int y = y0; y < y1; ++y) {
        int yc = y * 16 + 8, xl = 1 << 20, xr = -(1 << 20);
        for (int i = 0; i < n; ++i) {
            int j = i+1 == n ? 0 : i+1, ya = ys[i], yb = ys[j];
            if (ya == yb || yc < (ya < yb ? ya : yb) || yc >= (ya < yb ? yb : ya)) continue;
            int x = xs[i] + (yc - ya) * (xs[j] - xs[i]) / (yb - ya);
            if (x < xl) xl = x;
            if (x > xr) xr = x;
        }
        int xa = -floor16(-(xl - 8)), xb = -floor16(-(xr - 8));
        if (xa < 0) xa = 0;
        if (xb > 68) xb = 68;
        for (int x = xa; x < xb; ++x)
            if (!clip || inner_top(x - clip[0], y - clip[1], clip[2], clip[3])) raster_pixel(p, x, y, solid >= 0 ? solid : lit(x, y, level));
    }
}
static void line(uint8_t *p, int x0, int y0, int x1, int y1, int white, int top, int bottom) {
    int dx = x1 > x0 ? x1 - x0 : x0 - x1, sx = x0 < x1 ? 1 : -1, dy = y1 > y0 ? y0 - y1 : y1 - y0, sy = y0 < y1 ? 1 : -1, e = dx + dy;
    for (int guard = 0; guard < 400; ++guard) {
        if (y0 >= top && y0 < bottom) raster_pixel(p, x0, y0, white);
        if (x0 == x1 && y0 == y1) return;
        int twice = 2 * e;
        if (twice >= dy) { e += dy; x0 += sx; }
        if (twice <= dx) { e += dx; y0 += sy; }
    }
}

/* ---- Outlines: hulls of points ---- */
/* A point of a hull: a corner's shadow on the floor (world x, z), or the corner on the screen. */
static void hull_point(const struct flan_stage *c, int shadow, int i, int *x, int *y) {
    if (shadow) {
        int rise = c->mesh->vertices[i][1] - c->floor;
        *x = c->mesh->vertices[i][0] - c->sun[0] * rise / c->sun[1];
        *y = c->mesh->vertices[i][2] - c->sun[2] * rise / c->sun[1];
    } else screen(c, c->mesh->vertices[i][0], c->mesh->vertices[i][1], c->mesh->vertices[i][2], x, y);
}
/* The convex hull of the corners' shadows or of the corners themselves, on the screen, in sixteenths
 * of a pixel. Returns how many points. */
static int hull(const struct flan_stage *c, int shadow, int n, int16_t hx[24], int16_t hy[24]) {
    int count = 0, start = 0, ax, ay, bx, by, qx, qy;
    for (int i = 1; i < n; ++i) {
        hull_point(c, shadow, start, &ax, &ay); hull_point(c, shadow, i, &qx, &qy);
        if (qx < ax || (qx == ax && qy < ay)) start = i;
    }
    int at = start;
    do {
        hull_point(c, shadow, at, &ax, &ay);
        if (shadow) screen(c, ax, c->floor, ay, &qx, &qy); else { qx = ax; qy = ay; }
        hx[count] = (int16_t)qx; hy[count] = (int16_t)qy;
        if (++count == 24) break;
        int next = (at + 1) % n;
        for (int i = 0; i < n; ++i) {
            hull_point(c, shadow, next, &bx, &by); hull_point(c, shadow, i, &qx, &qy);
            long cross = (long)(bx - ax) * (qy - ay) - (long)(by - ay) * (qx - ax);
            long far = (long)(qx - ax) * (qx - ax) + (long)(qy - ay) * (qy - ay), near = (long)(bx - ax) * (bx - ax) + (long)(by - ay) * (by - ay);
            if (cross < 0 || (cross == 0 && far > near)) next = i;
        }
        at = next;
    } while (at != start);
    return count;
}

/* ---- The stage ---- */
/* A pedestal under the solid: a round slab seen from above, its top dithered, its front edge solid,
 * with the solid's shadow on it. In the dark the slab is a few lit dots and the shadow their absence;
 * in the light it is grey and the shadow darker. */
static __attribute__((noinline)) void pedestal(uint8_t *p, const struct flan_stage *c, int shape, int radius, int level, int dark) {
    int ox, oy, rx, ry, fx, fy, bx, by, ink = dark, thick = 4;
    screen(c, 0, c->floor, 0, &ox, &oy); screen(c, radius, c->floor, 0, &rx, &ry);
    screen(c, 0, c->floor, -radius, &fx, &fy); screen(c, 0, c->floor, radius, &bx, &by);
    int e[4] = {ox >> 4, (fy + by) >> 5, (rx - ox) >> 4, (fy - by) >> 5};
    if (e[2] < 4 || e[3] < 1) return;
    for (int y = e[1] - e[3]; y <= e[1] + e[3] + thick; ++y) {
        if (y < c->top || y >= c->bottom) continue;
        for (int x = 0; x < 68; ++x) {
            int dx = x - e[0], dy = y - e[1];
            if (inside(dx, dy, e[2], e[3])) {
                fd_pixel(p, x, y, inner_top(dx, dy, e[2], e[3]) ? lit(x, y, level) : ink);
            } else if (dy > 0 && inside(dx, dy - thick, e[2], e[3])) fd_pixel(p, x, y, ink);
        }
    }
    if (shape < 0) return;
    /* The shadow, where it lands on the slab's top. */
    int16_t *hx=c->mesh->hx,*hy=c->mesh->hy; int n = hull(c, 1, corners(shape), hx, hy);
    fill(p, hx, hy, n, 3, dark ? 0 : -1, c->top, c->bottom, e);
}
/* ---- The solid ---- */
/* The corners, turned and put in place. */
static __attribute__((noinline)) void place(struct flan_stage *c, int shape) {
    for (int i = 0; i < corners(shape); ++i) {
        int m[3], w[3]; corner(shape, i, c->yaw, m);
        for (int k = 0; k < 3; ++k) m[k] = m[k] * c->scale >> 8;
        turn(c, m, w); w[1] += c->bob;
        for (int k = 0; k < 3; ++k) c->mesh->vertices[i][k] = (int8_t)w[k];
    }
}
/* The outline, in ink, so a lit face never melts into the paper. */
static __attribute__((noinline)) void trace_hull(uint8_t *p, const struct flan_stage *c, int count, int ink) {
    const int16_t *hx=c->mesh->hx, *hy=c->mesh->hy;
    for (int i = 0; i < count; ++i) {
        int j = (i + 1) % count;
        line(p, (hx[i] + 8) >> 4, (hy[i] + 8) >> 4, (hx[j] + 8) >> 4, (hy[j] + 8) >> 4, ink, c->top, c->bottom);
    }
}
static __attribute__((noinline)) void faces_of(uint8_t *p, const struct flan_stage *c, int shape, bool edges);
static void solid(uint8_t *p, struct flan_stage *c, int shape, int ink, bool edges) {
    faces_of(p, c, shape, edges);
    int count = hull(c, 0, corners(shape), c->mesh->hx, c->mesh->hy);
    trace_hull(p, c, count, ink);
}
static __attribute__((noinline)) void faces_of(uint8_t *p, const struct flan_stage *c, int shape, bool edges) {
    int n = corners(shape), nf = faces(shape);
    int8_t *key = c->mesh->depth; uint8_t *order = c->mesh->order; int shown = 0;
    for (int f = 0; f < nf; ++f) {
        uint8_t idx[16]; int nm[3], albedo, cnt = face(shape, f, idx, nm, &albedo), nw[3], k[3], centre[3] = {0, 0, 0};
        turn(c, nm, nw);
        for (int i = 0; i < cnt; ++i) for (int j = 0; j < 3; ++j) centre[j] += c->mesh->vertices[idx[i]][j];
        camera(c, centre[0] / cnt, centre[1] / cnt, centre[2] / cnt, k);
        int kn[3]; camera(c, nw[0], nw[1], nw[2], kn); kn[2] -= c->dist;
        if (kn[0] * k[0] + kn[1] * k[1] + kn[2] * k[2] >= 0) continue;   /* faces away */
        key[shown] = (int8_t)fd_clamp(k[2] - c->dist, -128, 127); order[shown++] = (uint8_t)f;
    }
    /* Far to near. */
    for (int i = 1; i < shown; ++i) for (int j = i; j > 0 && key[j] > key[j - 1]; --j) {
        int8_t tk = key[j]; key[j] = key[j - 1]; key[j - 1] = tk;
        uint8_t to = order[j]; order[j] = order[j - 1]; order[j - 1] = to;
    }
    for (int s = 0; s < shown; ++s) {
        uint8_t idx[16]; int nm[3], albedo, cnt = face(shape, order[s], idx, nm, &albedo), nw[3], x, y; int16_t xs[16], ys[16];
        turn(c, nm, nw);
        int d = (nw[0] * c->light[0] + nw[1] * c->light[1] + nw[2] * c->light[2]) / 64;
        int h = (nw[0] * c->half[0] + nw[1] * c->half[1] + nw[2] * c->half[2]) / 64;
        h = h < 0 ? 0 : h; for (int i = 0; i < 4; ++i) h = h * h >> 8;   /* to the 16th: a tight glint */
        int light = c->ambient + (c->diffuse * (d < 0 ? 0 : d) >> 8) + (c->gloss * h >> 8);
        int level = fd_clamp(albedo * light / 256 * 17 / 256, shape == OCTA ? 3 : 0, shape == OCTA ? 13 : 16);
        for (int i = 0; i < cnt; ++i) { screen(c, c->mesh->vertices[idx[i]][0], c->mesh->vertices[idx[i]][1], c->mesh->vertices[idx[i]][2], &x, &y); xs[i] = (int16_t)x; ys[i] = (int16_t)y; }
        fill(p, xs, ys, cnt, level, -1, c->top, c->bottom, NULL);
        /* Edges where they show against what is under them: dark on a lit face, light on a dark one. */
        if (edges) for (int i = 0; i < cnt; ++i) {
            int j = (i + 1) % cnt;
            line(p, (xs[i] + 8) >> 4, (ys[i] + 8) >> 4, (xs[j] + 8) >> 4, (ys[j] + 8) >> 4, level >= 9 ? 0 : 1, c->top, c->bottom);
        }
    }
    (void)n;
}

static __attribute__((noinline)) void lights(struct flan_stage *c, int lx, int ly, int lz) {
    c->light[0] = (lx * COS(c->azimuth) + lz * SIN(c->azimuth)) >> 8; c->light[1] = ly; c->light[2] = (lz * COS(c->azimuth) - lx * SIN(c->azimuth)) >> 8;
    normalize(c->light, 256);
    /* Halfway between the light and the camera (looking down by `pitch`). */
    c->half[0] = c->light[0]; c->half[1] = c->light[1] + SIN(c->pitch); c->half[2] = c->light[2] - COS(c->pitch);
    normalize(c->half, 256);
    memcpy(c->sun, c->light, sizeof(c->sun));
}
/* The caramel's shine: two short arcs on the top, on the side the light comes from. */
static void shine(uint8_t *p, const struct flan_stage *c) {
    for (int r = 0; r < 2; ++r) for (int a = 150 + r * 6; a < 186 - r * 10; a += 2) {
        int radius = (25 - r * 6) * c->scale >> 8, x, y;
        screen(c, radius * COS(a) >> 8, (27 * c->scale >> 8) + c->bob, radius * SIN(a) >> 8, &x, &y);
        if ((y >> 4) >= c->top && (y >> 4) < c->bottom) { fd_pixel(p, x >> 4, y >> 4, 1); if (!r) fd_pixel(p, (x >> 4) + 1, y >> 4, 1); }
    }
}
/* Rear edges are stippled. Draw them first so the nearer sweep of the band
 * and the two nested cubes retain their depth at intersections. */
static void lattice(uint8_t *p,const struct flan_stage *c,int shape,int ink) {
    int n=corners(shape);
    for(int front=0;front<2;++front) for(int i=0;i<n;++i) {
        for(int edge=0;edge<(shape==TESSERACT?4:2);++edge) {
            int j;
            if(shape==TESSERACT){j=i^(1<<edge);if(j<i)continue;}
            else if(edge==0) j=i<62?i+2:(i^1)-62;
            else {if(i&1)continue;j=i+1;}
            const int8_t *a=c->mesh->vertices[i],*b=c->mesh->vertices[j];
            if((a[2]+b[2]<=0)!=front)continue;
            int x,y,xx,yy;
            screen(c,a[0],a[1],a[2],&x,&y);screen(c,b[0],b[1],b[2],&xx,&yy);
            x=(x+8)>>4;y=(y+8)>>4;xx=(xx+8)>>4;yy=(yy+8)>>4;
            if(front)line(p,x,y,xx,yy,ink,c->top,c->bottom);
            else {
                int dx=xx-x,dy=yy-y,steps=dx<0?-dx:dx,ay=dy<0?-dy:dy;
                if(ay>steps)steps=ay;
                for(int k=0;k<steps;k+=2){int py=y+dy*k/steps;if(py>=c->top && py<c->bottom)fd_pixel(p,x+dx*k/steps,py,ink);}
            }
        }
    }
}
/* A change of sculpture: the old one winds up and shrinks into its spin, the next one grows out of
 * the same turn, a little past its size, and settles where the gallery would have it. */
#define SWAP_AT 950
static int swap_scale(int t){
    if(t<SWAP_AT){int q=t*256/SWAP_AT;return 256-q*q/256*q/256;}
    int q=act_eased(t,SWAP_AT,650),late=fd_clamp((t-SWAP_AT-420)*128/900,0,128);
    return q+fd_sin(late)*28/256;
}
static __attribute__((noinline)) void gallery_view(uint8_t *p,const struct flan_input *s,uint32_t t,uint32_t drive,int bottom,int shape,struct flan_mesh *mesh,int swap) {
    bool flan=shape==FLAN_SHAPE, cube=shape==TESSERACT;
    struct flan_stage *c=&mesh->stage;
    *c=(struct flan_stage){.mesh=mesh,.top=FLAN_HEADER_ROWS,.bottom=bottom,.ambient=46,.diffuse=210,.gloss=150,
        .cx=34,.cy=FLAN_HEADER_ROWS+(bottom-FLAN_HEADER_ROWS)*(flan?42:36)/100,
        .focal=cube?106:132,.dist=300,.pitch=flan?20:5,.floor=flan?-31:cube?-123:-99};
    c->yaw=(int)(t%9000*256/9000)+(int)(drive/20&255u);
    /* Aim the right camera diagonally into the rings so the hole opens
     * during the turn. The two lenses share a rim at rows 109 to 131. */
    c->azimuth=s->side?(flan||cube?-64:-32):0;
    int rock=SIN(t%7000*256/7000);
    c->tilt=flan?0:shape==TORUS?-24+(19*rock>>8):shape==MOBIUS?-23+(17*rock>>8):-16+(10*rock>>8);
    c->bob=flan?0:4*SIN(t%3200*256/3200)>>8;c->scale=flan?320:256;
    int size=256;
    if(swap>=0){size=swap_scale(swap);c->scale=c->scale*size/256;c->bob=c->bob*size/256;
        c->yaw+=act_eased(swap,0,2300)*3;}
    lights(c,-120,flan?165:410,-150);place(c,shape);
    /* Its base closes and the next one opens, whatever their sizes. */
    int base=flan?78:cube?57:52;
    if(swap>=0)base=base*(swap<SWAP_AT?256-act_eased(swap,SWAP_AT-330,330):act_eased(swap,SWAP_AT,330))/256;
    if(base>6)pedestal(p,c,shape,base,flan?(s->dark?4:14):s->dark?3:12,s->dark);
    if(size<10)return;
    if(flan||shape==TORUS){solid(p,c,shape,s->dark,false);if(flan)shine(p,c);}
    else lattice(p,c,shape,s->dark);
}
void flan_solid_render(uint8_t *p,const struct flan_input *s,uint32_t t,uint32_t drive,int bottom,struct flan_mesh *mesh,const struct flan_duo *duo,uint32_t now) {
    /* A coordinated gallery, not a split object: each panel always owns a complete sculpture. */
    const struct flan_act *a;
    int swap=act_age(duo,0,now,&a);
    unsigned offset=a?swap<SWAP_AT?a->from:a->seed:duo?duo->last.toss&3:0;
    int id=(int)((t/16000u+offset+(s->side?2u:0u))%GALLERY_SIZE);
    gallery_view(p,s,t,drive,bottom,id,mesh,swap);
    unsigned elapsed=t%16000u;
    if(elapsed>14000) {
        uint8_t *next=mesh->blend;
        memset(next,s->dark?0:255,FLAN_FRAME_BYTES);
        gallery_view(next,s,t,drive,bottom,(id+1)%GALLERY_SIZE,mesh,swap);
        int sweep=fd_smooth((int)(elapsed-14000)*256/2000)*88/256;
        for(int x=0;x<68;++x)for(int y=FLAN_HEADER_ROWS;y<bottom;++y) {
            if(x+bayer[(y&3)*4+(x&3)]+(y-FLAN_HEADER_ROWS)/24>=sweep)continue;
            int bit=x*160+159-y;fd_set(p,bit,fd_bit(next,bit));
        }
    }
    /* Switch captions once at mid-wipe so the lettering never tears. */
    static const char *const names[GALLERY_SIZE]={"FLAN","TESSERACT","TOROIDE","MOBIUS"};
    int label=(id+(elapsed>=15000))%GALLERY_SIZE;
    fd_center(p,names[label],32,1,s->dark);
    if(label==MOBIUS){fd_pixel(p,23,30,s->dark);fd_pixel(p,25,30,s->dark);}
    if(!s->side)flan_sparkline(p,s,6,FLAN_BAND_Y-12,56,10,s->dark);
}

/* The battle uses the existing mesh scratch; no additional scene state. */
static void battle_burst(uint8_t *p,int x,int y,int age,int ink) {
    if(age<0||age>=400)return;
    int r=2+age/60;
    for(int k=0;k<8;++k){int a=k*32;fd_stroke(p,x+SIN(a)*r/512,y+COS(a)*r/512,x+SIN(a)*r/256,y+COS(a)*r/256,ink);}
}
static void battle_beam(uint8_t *p,int x0,int y0,int x1,int y1,int age,int duration,int off,int ink) {
    if(age<0||age>=duration)return;
    int q=fd_clamp(age*256/200,0,256),x=x0+(x1-x0)*q/256,y=y0+(y1-y0)*q/256;
    int wide=duration-age>250;
    for(int j=-wide;j<=wide;++j)fd_stroke(p,x0-off,y0+j,x-off,y+j,j||!wide?ink:!ink);
}
#include "ramiel.h"
void flan_ramiel_render(uint8_t *p,const struct flan_input *s,uint32_t t,uint32_t drive,int bottom,struct flan_mesh *mesh,const struct flan_duo *duo,uint32_t now){
    uint32_t clock=t+drive/4u;
    struct ramiel_battle battle=ramiel_encounter(clock);const struct ramiel_battle *b=&battle;
    int cycle=b->phase,ink=s->dark,readout=s->side?0:bottom-FLAN_BAND_Y+26;
    bool pair=s->shared==2;int width=pair?136:68,off=pair?flan_world_x(s->side):0;
    int cam=ramiel_camera(clock),hit=ramiel_hit_age(b);
    int shock=hit<650?(650-hit)*SIN(hit*256/280)/650:0;
    struct flan_stage *c=&mesh->stage;
    *c=(struct flan_stage){.mesh=mesh,.top=FLAN_HEADER_ROWS,.bottom=bottom-readout,
        .ambient=40,.diffuse=200,.gloss=230,.scale=256,
        .cx=ramiel_centre(clock,width)-off,.cy=FLAN_HEADER_ROWS+(FLAN_BAND_Y-26-FLAN_HEADER_ROWS)*50/100,
        .focal=102,.dist=300,.pitch=-7,.floor=-126};
    c->yaw=(int)(clock%12000u*256u/12000u)+shock/18;
    c->tilt=(6*SIN(clock%9000u*256u/9000u)>>8)+shock/32;
    c->bob=(8*SIN(clock%4000u*256u/4000u)>>8)+shock/110;
    lights(c,-120,165,-150);c->sun[0]=0;c->sun[1]=256;c->sun[2]=0;
    int form=ramiel_prepare(c,b);
    ramiel_city(p,c,clock,off,ink);
    ramiel_shadow(p,c,form,ink);
    ramiel_shelters(p,c,cam,off,ink);
    ramiel_outage(p,c,duo,now,ink);
    /* The preceding encounter's wrecks scroll away instead of regenerating. */
    if(b->start){struct ramiel_battle prior=ramiel_encounter(b->start-1u);
        int elapsed=12000+(int)((clock-b->start)*12000u/prior.span);
        for(int id=0;id<3;++id)ramiel_unit(p,c,&prior,id,elapsed,width,cam,off,ink,true);
        ramiel_crowd(p,c,&prior,elapsed,width,cam,off,ink);}
    ramiel_unit(p,c,b,2,cycle,width,cam,off,ink,false);
    if(!pair||s->side)ramiel_body(p,c,form,ink);
    for(int id=0;id<2;++id)ramiel_unit(p,c,b,id,cycle,width,cam,off,ink,false);
    ramiel_crowd(p,c,b,cycle,width,cam,off,ink);
    int sx,sy;screen(c,0,c->bob,0,&sx,&sy);int tx=(sx>>4)+off+cam,ty=sy>>4;
    /* Flight starts at the actual launcher/aircraft position. Its end, shield,
     * recoil and defensive form use the exact same contact time. */
    for(int i=0;i<b->missiles;++i){int launched=b->missile_at+i*b->spacing,age=cycle-launched;
        int id=(i&1)?2:1,fromx,fromy;
        ramiel_unit_at(b,id,launched,width,&fromx,&fromy);
        if(id==1){fromx+=6;fromy-=17;}else{fromx+=2;fromy+=2;}
        uint32_t impact=ramiel_time(b,launched+b->flight);
        int corex,corey,endx,endy;ramiel_core_at(c,impact,width,&corex,&corey);
        ramiel_contact(corex,corey,fromx,fromy,&endx,&endy);
        int normalx,normaly;ramiel_shield_face(fromx-corex,fromy-corey,&normalx,&normaly);
        int nx=-normaly,ny=normalx;if(ny>0){nx=-nx;ny=-ny;}
        int bow=(id==1?18:8)+(i%3-1)*3;
        int controlx=(fromx+endx)/2+nx*bow/21,controly=(fromy+endy)/2+ny*bow/21;
        /* The control point stays outside the contact plane: a missile bends
         * towards the near surface instead of crossing the shield before impact. */
        if(age>=0&&age<b->flight)for(int tail=5;tail>=0;--tail){
            int q=fd_clamp((age-tail*25)*256/b->flight,0,256),u=256-q;
            int x=fromx+2*(controlx-fromx)*u*q/65536+(endx-fromx)*q*q/65536;
            int y=fromy+2*(controly-fromy)*u*q/65536+(endy-fromy)*q*q/65536;
            if(y>=c->top&&y<c->bottom)fd_rect(p,x-cam-off,y,tail?1:2,tail?1:2,ink);
        }
        battle_burst(p,endx-cam-off,endy,age-b->flight,ink);
    }
    if(hit<600){int radius=27+hit/220;
        for(int k=0;k<8;++k){int a=k*32,aa=a+32;
            if((k+hit/125)%3==0)continue;
            line(p,tx-cam-off+SIN(a)*radius/256,ty+COS(a)*radius/256,
                tx-cam-off+SIN(aa)*radius/256,ty+COS(aa)*radius/256,ink,c->top,c->bottom);}}
    if(b->gun_at>=0){struct ramiel_gun g=ramiel_gun_at(c,b,cycle,width);int ex,ey;
        ramiel_contact(tx,ty,g.mx,g.my,&ex,&ey);
        battle_beam(p,g.mx,g.my,ex,ey,cycle-b->gun_at,b->gun_hold,cam+off,ink);
        battle_burst(p,ex-cam-off,ey,cycle-b->gun_at-200,ink);}
    int charge=cycle-b->charge_at,charge_span=b->fire_at-b->charge_at;
    if(b->kind==2&&cycle>=700&&cycle<1500){charge=cycle-700;charge_span=800;}
    if(charge>=0&&charge<charge_span){int q=charge*256/charge_span;
        fd_circle(p,tx-cam-off,ty,1+q/85,ink);fd_pixel(p,tx-cam-off,ty,!ink);
        for(int k=0;k<6;++k){int a=k*43+cycle/15,r=18-q*15/256;
            line(p,tx-cam-off+SIN(a)*r/256,ty+COS(a)*r/256,
                tx-cam-off+SIN(a)*(r+3)/256,ty+COS(a)*(r+3)/256,ink,c->top,c->bottom);}}
    for(int shot=-1;shot<b->shots;++shot){
        if(shot<0&&b->kind!=2)continue;
        int fire=shot<0?1500:b->fire_at+shot*b->shot_gap,age=cycle-fire;
        int hold=shot<0?420:b->beam_hold,id=ramiel_shot_target(b,shot),ex,ey;
        ramiel_unit_at(b,id,fire+200,width,&ex,&ey);if(id!=2)ey-=7;
        battle_beam(p,tx,ty,ex,ey,age,hold,cam+off,ink);
        if(age>=0&&age<hold)fd_circle(p,tx-cam-off,ty,2+(age/90)%3,ink);
        battle_burst(p,ex-cam-off,ey,age-200,ink);
    }
    ramiel_acts(p,c,duo,now,tx-cam-off,ty,width,off,ink);
    if(readout){int y=bottom-readout;
        for(int x=0;x<68;++x)for(int k=0;k<3;++k)if((x+k)/3&1)fd_pixel(p,x,y+1+k,ink);
        char value[8];snprintf(value,sizeof(value),"%u",(unsigned)s->wpm);int w=12*(int)strlen(value)-2;
        fd_text(p,value,3,y+8,2,ink);fd_text(p,"WPM",3+w+3,y+15,1,ink);
        unsigned level=cycle<b->fire_at?(unsigned)fd_clamp((cycle-b->charge_at)*6/(b->fire_at-b->charge_at),0,6):cycle<b->fire_at+b->beam_hold?6u:0u;
        for(int i=0;i<6;++i){int h=2+i,x=44+i*4;if(level>(unsigned)i)fd_rect(p,x,y+7-h,3,h,ink);else fd_pixel(p,x,y+6,ink);}
    }
}
