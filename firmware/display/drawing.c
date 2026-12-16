/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "drawing.h"
#include "assets.h"
#include <string.h>
int fd_clamp(int n, int lo, int hi) { return n < lo ? lo : n > hi ? hi : n; }
int fd_sin(int phase) { return flan_sin[(unsigned)phase & 255]; }
int fd_smooth(int q) { q = fd_clamp(q, 0, 256); return q * q * (768 - 2 * q) / 65536; }
int fd_bit(const uint8_t *p, int n) { return !!(p[n >> 3] & (128 >> (n & 7))); }
void fd_set(uint8_t *p, int n, int white) {
    if (white) p[n >> 3] |= 128 >> (n & 7);
    else p[n >> 3] &= ~(128 >> (n & 7));
}
void fd_pixel(uint8_t *p, int x, int y, int white) {
    if (x >= 0 && x < 68 && y >= 0 && y < 160) fd_set(p, x * 160 + 159 - y, white);
}
void fd_rect(uint8_t *p, int x, int y, int w, int h, int white) {
    if (w <= 0 || h <= 0 || x >= 68 || y >= 160) return;
    if (x < 0) { w += x; x = 0; }
    if (y < 0) { h += y; y = 0; }
    if (w <= 0 || h <= 0) return;
    int end = w >= 68 - x ? 68 : x + w;
    int last = h >= 160 - y ? 159 : y + h - 1;
    /* Eight vertical pixels per byte, bottom page first. Preserve both partial pages. */
    uint8_t mask = (uint8_t)(255u << (y & 7));
    for (int page = y >> 3; page <= (last >> 3); ++page) {
        if (page == (last >> 3)) mask &= 255u >> (7 - (last & 7));
        uint8_t bits = white ? mask : 0;
        for (int col = x; col < end; ++col) {
            int i = col * 20 + 19 - page;
            p[i] = (p[i] & ~mask) | bits;
        }
        mask = 255;
    }
}
void fd_stroke(uint8_t *p, int x, int y, int x1, int y1, int white) {
    int dx = x1 > x ? x1-x : x-x1, sx = x < x1 ? 1 : -1;
    int dy = y1 > y ? y-y1 : y1-y, sy = y < y1 ? 1 : -1, e = dx + dy;
    for (;;) {
        fd_pixel(p,x,y,white); if (x == x1 && y == y1) return;
        int twice = e * 2;
        if (twice >= dy) { e += dy; x += sx; }
        if (twice <= dx) { e += dx; y += sy; }
    }
}
void fd_box(uint8_t *p, int x, int y, int w, int h, int white) {
    fd_rect(p,x,y,w,1,white); fd_rect(p,x,y+h-1,w,1,white);
    fd_rect(p,x,y,1,h,white); fd_rect(p,x+w-1,y,1,h,white);
}
void fd_circle(uint8_t *p, int cx, int cy, int r, int white) {
    int x = r, y = 0, e = 1-r;
    while (x >= y) {
        fd_pixel(p,cx+x,cy+y,white); fd_pixel(p,cx+y,cy+x,white);
        fd_pixel(p,cx-y,cy+x,white); fd_pixel(p,cx-x,cy+y,white);
        fd_pixel(p,cx-x,cy-y,white); fd_pixel(p,cx-y,cy-x,white);
        fd_pixel(p,cx+y,cy-x,white); fd_pixel(p,cx+x,cy-y,white);
        ++y; if (e < 0) e += 2*y+1; else { --x; e += 2*(y-x)+1; }
    }
}
static void stretch(uint8_t *p, const char *str, int x, int y, int sx, int sy, int white) {
    for (; *str; ++str, x += 6*sx) {
        const char *ch = strchr(flan_font_chars,*str); if (!ch) continue;
        for (int row=0; row<7; ++row) for (int col=0; col<5; ++col)
            if (flan_font[ch-flan_font_chars][row] & (16>>col)) fd_rect(p,x+col*sx,y+row*sy,sx,sy,white);
    }
}
void fd_text(uint8_t *p,const char *s,int x,int y,int scale,int white) { stretch(p,s,x,y,scale,scale,white); }
void fd_center(uint8_t *p,const char *s,int y,int scale,int white) { fd_tall(p,s,y,scale,scale,white); }
void fd_tall(uint8_t *p,const char *s,int y,int sx,int sy,int white) { stretch(p,s,(68-((int)strlen(s)*6-1)*sx)/2,y,sx,sy,white); }
void fd_hline(uint8_t *p,int y,int white) { fd_rect(p,2,y,64,1,white); }
void fd_unpack(const uint8_t *source, uint8_t *dest, size_t size) {
    size_t i=0;
    while(i<size) {
        unsigned tag=*source++, n=(tag&127)+1;
        if(n>size-i)n=size-i;
        if(tag&128)memset(dest+i,*source++,n);else{memcpy(dest+i,source,n);source+=n;}
        i+=n;
    }
}
void fd_decode(const uint8_t *data, const uint16_t *offsets, unsigned frame, uint8_t *dest, size_t size) {
    unsigned first=frame; while(first && !(offsets[first]&0x8000)) --first;
    fd_unpack(data+(offsets[first]&0x7fff),dest,size);
    for(unsigned f=first+1;f<=frame;++f) {
        const uint8_t *source=data+(offsets[f]&0x7fff);size_t i=0;
        while(i<size) {
            unsigned tag=*source++,n=(tag&127)+1;if(n>size-i)n=size-i;
            if(tag&128){unsigned byte=*source++;while(n--)dest[i++]^=byte;}
            else while(n--)dest[i++]^=*source++;
        }
    }
}
