/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stddef.h>
#include <stdint.h>
#include <stdbool.h>
#include <string.h>
#include "assets.h"

struct dock_state {
    uint8_t tenths, layer, active, linked, paired;
    bool usb, wired, connected;
    char label[10];
    uint8_t wpm[10];
};

/* LS0xx is 160 x 68, packed LSB first. The original vertical mount already
 * turns that raster 90 degrees CCW. With display.py the left needs another
 * half turn in software and the right needs none. */
enum { DOCK_W = 160, DOCK_H = 68, DOCK_BYTES = DOCK_W * DOCK_H / 8 };
struct dock_view {
    uint8_t data[DOCK_BYTES];
    struct dock_state last;
    bool valid;
};

static void dock_rect(uint8_t *bits, int x, int y, int w, int h, bool erase) {
#ifdef DOCK_PORTRAIT
    /* Left screen in its original mount. Inverse of the physical CCW turn. */
    int row = x, height = w;
    x = DOCK_W - y - h;
    y = row;
    w = h;
    h = height;
#elif defined(DOCK_LEFT)
    x = DOCK_W - x - w;
    y = DOCK_H - y - h;
#endif
    for (int j = y; j < y + h; ++j) {
        for (int i = x; i < x + w; ++i) {
            uint8_t *p = bits + j * 20 + i / 8;
            if (erase)
                *p |= 1u << (i % 8);
            else
                *p &= ~(1u << (i % 8));
        }
    }
}

static void dock_text(uint8_t *bits, int x, int y, unsigned size, const char *text, bool erase) {
#ifdef DOCK_PORTRAIT
    const unsigned width = DOCK_H;
#else
    const unsigned width = DOCK_W;
#endif
    for (; *text && x + 5 * size <= width; ++text, x += 6 * size) {
        const char *c = strchr(flan_font_chars, *text);
        if (!c)
            continue;
        for (int r = 0; r < 7; ++r)
            for (int i = 0; i < 5; ++i)
                if (flan_font[c - flan_font_chars][r] & (16 >> i))
                    dock_rect(bits, x + i * size, y + r * size, size, size, erase);
    }
}

#ifdef DOCK_LEFT
static char *dock_num(char buf[4], uint8_t n) {
    buf[3] = 0;
    int pos = 3;
    do {
        buf[--pos] = '0' + n % 10;
        n /= 10;
    } while (n);
    return buf + pos;
}

/* Preserve the last raster. A history shift can change a sample without
 * changing even one pixel of its quantized bar. */
static bool dock_speed(struct dock_view *screen, const uint8_t *wpm) {
#ifdef DOCK_PORTRAIT
    enum { BAR_X = 4, BAR_Y = 151, BAR_STEP = 6, BAR_W = 4, BAR_H = 28, BAR_NX = 44, BAR_NY = 110 };
#else
    enum { BAR_X = 117, BAR_Y = 60, BAR_STEP = 4, BAR_W = 3, BAR_H = 27, BAR_NX = 138, BAR_NY = 20 };
#endif
    uint8_t *old = screen->last.wpm;
    bool changed = old[9] != wpm[9];
    if (changed) {
        char n[4];
        dock_rect(screen->data, BAR_NX, BAR_NY, 17, 7, true);
        dock_text(screen->data, BAR_NX, BAR_NY, 1, dock_num(n, wpm[9]), false);
    }
    for (int i = 0; i < 10; ++i) {
        if (old[i] == wpm[i]) continue;
        int a = (old[i] * BAR_H + 254) / 255;
        int b = (wpm[i] * BAR_H + 254) / 255;
        old[i] = wpm[i];
        if (a == b) continue;
        dock_rect(screen->data, BAR_X + i * BAR_STEP, BAR_Y - (a > b ? a : b), BAR_W,
                  a > b ? a - b : b - a, a > b);
        changed = true;
    }
    return changed;
}
#endif

/* No periodic callbacks. Compare scalar fields before touching the raster.
 * All data comes from the display queue or from the last PMIC sample. */
static __attribute__((noinline)) bool dock_render(struct dock_view *screen, const struct dock_state *s) {
    if (screen->valid) {
        if (!memcmp(&screen->last, s, sizeof *s)) return false;
#ifdef DOCK_LEFT
        if (!memcmp(&screen->last, s, offsetof(struct dock_state, wpm)))
            return dock_speed(screen, s->wpm);
#endif
    }
    screen->valid = true;
    screen->last = *s;
    uint8_t *bits = screen->data;
    memset(bits, 255, DOCK_BYTES);
    char volts[] = {'0' + s->tenths / 10, '.', '0' + s->tenths % 10, 'V', 0};
#ifdef DOCK_PORTRAIT
    char n[4];
    dock_rect(bits, 0, 0, 68, 17, false);
    dock_text(bits, 4, 5, 1, "FLAN", true);
    dock_text(bits, 41, 5, 1, s->usb ? "USB" : s->tenths ? volts : "--", true);
    dock_text(bits, 4, 26, 1, "CAPA", false);
    const char *label = s->label[0] ? s->label : dock_num(n, s->layer);
    dock_text(bits, 4, 39, strlen(label) <= 5 ? 2 : 1, label, false);
    dock_text(bits, 4, 65, 1, !s->connected ? "--" : s->wired ? "CABLE" : "BLE", false);
    for (int i = 0; i < 5; ++i) {
        int x = 3 + 13 * i;
        bool selected = i == s->active;
        char digit[] = {'1' + i, 0};
        if (selected)
            dock_rect(bits, x, 78, 10, 14, false);
        dock_text(bits, x + 3, 81, 1, digit, selected);
        if (s->linked & (1 << i))
            dock_rect(bits, x, 95, 10, 2, false);
        else if (s->paired & (1 << i)) {
            dock_rect(bits, x, 95, 3, 2, false);
            dock_rect(bits, x + 7, 95, 3, 2, false);
        }
    }
    dock_text(bits, 4, 110, 1, "WPM", false);
    dock_text(bits, 44, 110, 1, dock_num(n, s->wpm[9]), false);
    for (int i = 0; i < 10; ++i) {
        int h = (s->wpm[i] * 28 + 254) / 255;
        dock_rect(bits, 4 + i * 6, 151 - h, 4, h, false);
    }
    dock_rect(bits, 4, 152, 58, 1, false);
#else
    dock_rect(bits, 0, 0, DOCK_W, 14, false);
    dock_text(bits, 132, 3, 1, s->usb ? "USB" : s->tenths ? volts : "--", true);
#ifdef DOCK_LEFT
    dock_text(bits, 4, 3, 1, "FLAN / IZQ", true);
    char n[4];
    dock_text(bits, 4, 20, 2, s->label[0] ? s->label : dock_num(n, s->layer), false);
    dock_text(bits, 117, 20, 1, "WPM", false);
    dock_text(bits, 138, 20, 1, dock_num(n, s->wpm[9]), false);
    for (int i = 0; i < 10; ++i) {
        int h = (s->wpm[i] * 27 + 254) / 255;
        dock_rect(bits, 117 + i * 4, 60 - h, 3, h, false);
    }
    dock_rect(bits, 117, 61, 39, 1, false);
    dock_text(bits, 81, 3, 1, !s->connected ? "--" : s->wired ? "CABLE" : "BLE", true);
    for (int i = 0; i < 5; ++i) {
        int x = 4 + 21 * i;
        bool selected = i == s->active;
        char digit[] = {'1' + i, 0};
        if (selected)
            dock_rect(bits, x, 42, 17, 15, false);
        dock_text(bits, x + 6, 46, 1, digit, selected);
        if (s->linked & (1 << i))
            dock_rect(bits, x, 60, 17, 2, false);
        else if (s->paired & (1 << i)) {
            for (int j = 0; j <= 12; j += 6)
                dock_rect(bits, x + j, 60, 4, 2, false);
        }
    }
#else
    dock_text(bits, 4, 3, 1, "FLAN / DER", true);
    dock_text(bits, 5, 24, 2, s->connected ? "ENLAZADA" : "SIN ENLACE", false);
    dock_text(bits, 5, 49, 1, "MITAD IZQUIERDA", false);
    for (int i = 0; i < 3; ++i)
        dock_rect(bits, 132 + 9 * i, s->connected ? 45 - 10 * i : 51, 6,
                  s->connected ? 10 + 10 * i : 4, false);
#endif
#endif
    return true;
}
