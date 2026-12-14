/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "header.h"
#include "drawing.h"
#include <stdio.h>
#include <string.h>

/* The approved glyphs, row by row, the leftmost column in the highest bit used. */
static const char chars[] = "0123456789LROF%?";
static const uint8_t font[][7] = {
    {0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e}, /* 0 */
    {0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e}, /* 1 */
    {0x0e, 0x11, 0x01, 0x02, 0x04, 0x08, 0x1f}, /* 2 */
    {0x1e, 0x01, 0x01, 0x0e, 0x01, 0x01, 0x1e}, /* 3 */
    {0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02}, /* 4 */
    {0x1f, 0x10, 0x10, 0x1e, 0x01, 0x01, 0x1e}, /* 5 */
    {0x0e, 0x10, 0x10, 0x1e, 0x11, 0x11, 0x0e}, /* 6 */
    {0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08}, /* 7 */
    {0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e}, /* 8 */
    {0x0e, 0x11, 0x11, 0x0f, 0x01, 0x01, 0x0e}, /* 9 */
    {0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f}, /* L */
    {0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11}, /* R */
    {0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e}, /* O */
    {0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10}, /* F */
    {0x19, 0x1a, 0x02, 0x04, 0x08, 0x0b, 0x13}, /* % */
    {0x0e, 0x11, 0x01, 0x02, 0x04, 0x00, 0x04}, /* ? */
};
static const uint16_t usb[11] = {0x0fe, 0x082, 0x0aa, 0x082, 0x1ff, 0x101, 0x101, 0x1ff, 0x010, 0x010, 0x010}; /* 9 × 11 */
static const uint8_t bluetooth[11] = {0x008, 0x00c, 0x04a, 0x029, 0x01a, 0x00c, 0x01a, 0x029, 0x04a, 0x00c, 0x008}; /* 7 × 11 */
static const uint8_t bolt[7] = {0x002, 0x006, 0x00c, 0x01f, 0x006, 0x00c, 0x008}; /* 5 × 7 */

/* Ticket cells, inclusive columns, and the rows of the tickets' band. */
#define TICKETS_Y 11
static const uint8_t cells[2][2] = {{1, 32}, {35, 66}};

static void bits(uint8_t *p, const void *rows, int wide, int w, int h, int x, int y, int ink) {
    for (int r = 0; r < h; ++r) {
        unsigned row = wide ? ((const uint16_t *)rows)[r] : ((const uint8_t *)rows)[r];
        for (int c = 0; c < w; ++c) if (row >> (w - 1 - c) & 1) fd_pixel(p, x + c, y + r, ink);
    }
}
static const uint8_t *glyph(char c) {
    const char *at = strchr(chars, c);
    return at && c ? font[at - chars] : NULL;
}
/* Text in the approved font, a glyph every 6 px. */
static void text(uint8_t *p, const char *s, int x, int y, int ink) {
    for (; *s; ++s, x += 6) { const uint8_t *g = glyph(*s); if (g) bits(p, g, 0, 5, 7, x, y, ink); }
}
/* Where a text's ink is: a label is centred by what it shows, not by its glyphs' advance. */
struct box { int x0, y0, x1, y1; };
static struct box inked(const char *s) {
    struct box b = {99, 99, -1, -1};
    for (int i = 0; s[i]; ++i) {
        const uint8_t *g = glyph(s[i]); if (!g) continue;
        for (int r = 0; r < 7; ++r) for (int c = 0; c < 5; ++c) if (g[r] >> (4 - c) & 1) {
            int x = i * 6 + c;
            if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x;
            if (r < b.y0) b.y0 = r; if (r > b.y1) b.y1 = r;
        }
    }
    return b;
}
static void label(uint8_t *p, const char *s, struct box b, int x, int y, int ink) { text(p, s, x - b.x0, y - b.y0, ink); }
/* Corchetes: brackets around five segments, each filled or a dash. */
static void battery(uint8_t *p, int x, int y, unsigned level, int ink) {
    fd_rect(p, x, y, 3, 1, ink); fd_rect(p, x, y, 1, 9, ink); fd_rect(p, x, y + 8, 3, 1, ink);
    fd_rect(p, x + 20, y, 3, 1, ink); fd_rect(p, x + 22, y, 1, 9, ink); fd_rect(p, x + 20, y + 8, 3, 1, ink);
    unsigned full = flan_header_segments(level);
    for (unsigned i = 0; i < 5; ++i) {
        int at = x + 2 + 4 * (int)i;
        if (i < full) fd_rect(p, at, y + 2, 3, 5, ink); else fd_rect(p, at, y + 6, 3, 1, ink);
    }
}
/* A ticket: a rectangle with its corners cut by one step; filled when keys take its way. */
static void ticket(uint8_t *p, int left, int right, bool filled, int ink) {
    static const uint8_t inset[15] = {2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2};
    for (int r = 0; r < 15; ++r) {
        int y = TICKETS_Y + 1 + r, a = left + inset[r], b = right - inset[r];
        if (filled || r == 0 || r == 14) fd_rect(p, a, y, b - a + 1, 1, ink);
        else { fd_pixel(p, a, y, ink); fd_pixel(p, b, y, ink); }
    }
}
/* Icon, 2 px, then its label: one group, centred in its ticket by the pixels it shows. */
static void ticket_group(uint8_t *p, unsigned which, const struct flan_header *h, int ink) {
    const struct flan_route *r = &h->route;
    bool bt = which == 1, unknown = r->usb == FLAN_USB_UNKNOWN, waiting = bt && (r->bt == FLAN_BT_WAITING || r->bt == FLAN_BT_PAIRING);
    char digit[2] = {(char)('1' + (r->profile % 9)), 0};
    const char *text_label = unknown ? "?" : bt ? (r->bt == FLAN_BT_OFF ? "OFF" : digit) : r->usb == FLAN_USB_OFF ? "OFF" : NULL;
    struct box b = text_label ? inked(text_label) : (struct box){0, 0, -1, -1};
    int icon_w = bt ? 7 : 9, label_w = waiting ? 10 : b.x1 - b.x0 + 1;
    int width = icon_w + (text_label ? 2 + label_w : 0);
    int x = cells[which][0] + (32 - width) / 2, y = TICKETS_Y + 3;
    if (bt) bits(p, bluetooth, 0, 7, 11, x, y, ink); else bits(p, usb, 1, 9, 11, x, y, ink);
    if (!text_label) return;
    int lx = x + icon_w + 2, lh = b.y1 - b.y0 + 1;
    if (waiting) {
        /* The profile over three dots: waiting for its computer, or pairing with one. */
        label(p, text_label, b, lx + (10 - (b.x1 - b.x0 + 1)) / 2, y + 1, ink);
        for (int i = 0; i < 3; ++i) fd_rect(p, lx + 4 * i, y + 9, 2, 2, ink);
    } else label(p, text_label, b, lx, y + (11 - lh) / 2, ink);
}
struct flan_header flan_header_checked(struct flan_header h) {
    struct flan_route *r = &h.route;
    if (r->usb > FLAN_USB_UNKNOWN || r->bt > FLAN_BT_UNKNOWN || r->usb == FLAN_USB_UNKNOWN || r->bt == FLAN_BT_UNKNOWN)
        *r = flan_route_unknown();
    if ((r->active == FLAN_ROUTE_USB && r->usb != FLAN_USB_READY) || (r->active == FLAN_ROUTE_BT && r->bt != FLAN_BT_READY) ||
        r->active > FLAN_ROUTE_BT) r->active = FLAN_ROUTE_NONE;
    if (h.level > 100) h.level_known = false;
    return h;
}
void flan_header_draw(uint8_t *p, const struct flan_header *given, int dark) {
    struct flan_header h = flan_header_checked(*given);
    int ink = dark, paper = !dark;
    fd_rect(p, 0, 0, 68, FLAN_HEADER_ROWS, paper);
    text(p, h.side ? "R" : "L", 3, 2, ink);
    if (h.show_percent && h.level_known) {
        char b[6]; snprintf(b, sizeof(b), "%u%%", h.level);
        text(p, b, 35 - (6 * (int)strlen(b) - 1), 2, ink);
    }
    if (h.charging) bits(p, bolt, 0, 5, 7, 37, 2, ink);
    if (h.level_known) battery(p, 44, 1, h.level, ink);
    for (unsigned which = 0; which < 2; ++which) {
        bool filled = h.route.active == (which ? FLAN_ROUTE_BT : FLAN_ROUTE_USB);
        ticket(p, cells[which][0], cells[which][1], filled, ink);
        ticket_group(p, which, &h, filled ? paper : ink);
    }
}
/* The bottom band's glyphs, each where Eduardo's references put it in its 15 × 13 px chip: x, y, then
 * width and height, then the rows. ^ ⇧ ⌥ ⌘, the Windows key, CW, Caps Lock (⇧ over a bar), Num
 * Lock (#) and Scroll Lock (↕). */
struct chip_glyph { uint8_t x, y, w, h; uint16_t rows[11]; };
enum { CTRL, SHIFT, ALT, GUI, WINDOWS, CAPS_WORD, CAPS_LOCK, NUM_LOCK, SCROLL_LOCK };
static const struct chip_glyph chip_glyphs[] = {
    {3, 2, 9, 9, {0x000, 0x000, 0x010, 0x028, 0x044, 0x082, 0x101, 0x000, 0x000}},
    {3, 2, 9, 9, {0x010, 0x028, 0x044, 0x082, 0x1c7, 0x044, 0x044, 0x044, 0x07c}},
    {3, 2, 9, 9, {0x000, 0x1c7, 0x040, 0x020, 0x010, 0x008, 0x004, 0x007, 0x000}},
    {3, 2, 9, 9, {0x0c6, 0x129, 0x129, 0x0fe, 0x028, 0x0fe, 0x129, 0x129, 0x0c6}},
    {3, 2, 9, 9, {0x1ef, 0x1ef, 0x1ef, 0x1ef, 0x000, 0x1ef, 0x1ef, 0x1ef, 0x1ef}},
    {2, 3, 11, 7, {0x3d1, 0x411, 0x411, 0x415, 0x415, 0x415, 0x3ca}},
    {3, 1, 9, 11, {0x010, 0x028, 0x044, 0x082, 0x1c7, 0x044, 0x044, 0x044, 0x07c, 0x000, 0x1ff}},
    {3, 2, 9, 9, {0x048, 0x048, 0x1ff, 0x048, 0x048, 0x048, 0x1ff, 0x048, 0x048}},
    {5, 2, 5, 9, {0x004, 0x00e, 0x015, 0x004, 0x004, 0x004, 0x015, 0x00e, 0x004}},
};
static const uint8_t padlock[7] = {0x0e, 0x11, 0x11, 0x1f, 0x1b, 0x1b, 0x1f}; /* 5 × 7 */
#define CHIP_W 15
#define CHIP_H 13
/* A chip or the layer's ticket: 13 rows from `top`, its corners cut by a pixel; filled while in
 * effect. */
static void chip(uint8_t *p, int left, int top, int w, bool filled, int ink) {
    /* A one-pixel outline only where a badge is present. The inside of
     * pending/outlined badges must stay legible over either polarity. */
    fd_rect(p, left - 1, top - 1, w + 2, CHIP_H + 2, !ink);
    for (int r = 0; r < CHIP_H; ++r) {
        int inset = r == 0 || r == CHIP_H - 1;
        if (filled || inset) fd_rect(p, left + inset, top + r, w - 2 * inset, 1, ink);
        else { fd_pixel(p, left, top + r, ink); fd_pixel(p, left + w - 1, top + r, ink); }
    }
}
/* A use still to come: a dot in the top right corner, a pixel of paper around it (Eduardo's). */
static void pending(uint8_t *p, int left, int top, int w, int ink) {
    fd_rect(p, left + w - 3, top, 3, 3, !ink);
    fd_rect(p, left + w - 2, top - 1, 2, 2, ink);
}
static void key_chip(uint8_t *p, unsigned slot, unsigned glyph, bool filled, bool waiting, int ink) {
    int left = 1 + 17 * (int)slot, top = FLAN_BAND_Y + 1;
    const struct chip_glyph *g = &chip_glyphs[glyph];
    chip(p, left, top, CHIP_W, filled, ink);
    bits(p, g->rows, 1, g->w, g->h, left + g->x, top + g->y, filled ? !ink : ink);
    if (waiting) pending(p, left, top, CHIP_W, ink);
}
void flan_keys_draw(uint8_t *p, const struct flan_keys *k, int dark) {
    int ink = dark;
    unsigned shown[8], from_left = 0, n = 0;
    for (unsigned i = 0; i < 4; ++i) if ((k->modifiers | k->pending) >> i & 1) shown[n++] = i, ++from_left;
    if (k->caps_word) shown[n++] = CAPS_WORD;
    if (k->locks & FLAN_LOCK_CAPS) shown[n++] = CAPS_LOCK;
    if (k->locks & FLAN_LOCK_NUM) shown[n++] = NUM_LOCK;
    if (k->locks & FLAN_LOCK_SCROLL) shown[n++] = SCROLL_LOCK;
    for (unsigned i = 0; i < n && i < (n > 4 ? 3u : 4u); ++i) {
        unsigned g = shown[i], slot = i < from_left || n > 4 ? i : 4 - (n - i);
        bool modifier = g < 4;
        key_chip(p, slot, g == GUI && k->windows ? WINDOWS : g, !modifier || k->modifiers >> g & 1,
                 modifier && k->pending >> g & 1, ink);
    }
    if (n > 4) {
        char more[3] = {'+', (char)('0' + (n - 3)), 0};
        chip(p, 52, FLAN_BAND_Y + 1, CHIP_W, true, ink);
        fd_text(p, more, 54, FLAN_BAND_Y + 4, 1, !ink);
    }
}
void flan_padlock_draw(uint8_t *p, int x, int y, int ink) { bits(p, padlock, 0, 5, 7, x, y, ink); }
void flan_layer_draw(uint8_t *p, const struct flan_layer *l, int dark) {
    int ink = dark, top = FLAN_BAND_Y + 1, fill = l->base ? ink : !ink;
    /* The layer font has capitals only. */
    char name[6] = {0};
    for (int i = 0; i < 5 && l->name && l->name[i]; ++i) name[i] = l->name[i] >= 'a' && l->name[i] <= 'z' ? (char)(l->name[i] - 32) : l->name[i];
    int width = 6 * (int)strlen(name) - 1 + (l->mark == FLAN_LAYER_LOCKED ? 8 : 0), x = 1 + (66 - width) / 2;
    chip(p, x - 5, top, width + 11, !l->base, ink);
    fd_text(p, name, x, top + 3, 1, fill);
    if (l->mark == FLAN_LAYER_LOCKED) bits(p, padlock, 0, 5, 7, x + width - 5, top + 3, fill);
    if (l->mark == FLAN_LAYER_ONCE) pending(p, x - 5, top, width + 11, ink);
}
