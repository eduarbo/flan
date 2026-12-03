/* SPDX-License-Identifier: GPL-3.0-or-later */
/* What every design shares. At the top, the header: 68 × 28 px (Tickets + Corchetes,
 * design/proposals/header-tickets). Its top row is this half: L or R, its battery and whether it is
 * known to charge. Under it, two tickets: the way to the computer by USB and by Bluetooth, the one
 * keys take filled; on the right half they also say whether the left still talks to it. At the
 * bottom, a band of 68 × 15 px: the layer on the left display, the keys in effect on the right, so
 * each shows once. Both halves keep the same band, and the design draws in the same 68 × 117 px on
 * each, rows 28-144: a scene that spans both displays lines up, and any two designs go together. */
#pragma once
#include <stdbool.h>
#include <stdint.h>

#define FLAN_HEADER_ROWS 28
enum flan_usb_route { FLAN_USB_OFF, FLAN_USB_READY, FLAN_USB_POWER, FLAN_USB_UNKNOWN };
enum flan_bt_route { FLAN_BT_OFF, FLAN_BT_READY, FLAN_BT_WAITING, FLAN_BT_PAIRING, FLAN_BT_UNKNOWN };
enum flan_route_active { FLAN_ROUTE_NONE, FLAN_ROUTE_USB, FLAN_ROUTE_BT };
/* The way to the computer as the half that holds it knows it. `profile` counts from 0, as ZMK
 * does; the ticket shows it from 1. */
struct flan_route { uint8_t usb, bt, active, profile; };
/* Ten bits, for the message that takes it to the other half (sync_zmk.c). */
static inline uint32_t flan_route_pack(struct flan_route r) {
    return (r.usb & 3u) | (r.bt & 7u) << 2 | (r.active & 3u) << 5 | (r.profile & 7u) << 7;
}
static inline struct flan_route flan_route_unpack(uint32_t w) {
    return (struct flan_route){.usb = w & 3, .bt = w >> 2 & 7, .active = w >> 5 & 3, .profile = w >> 7 & 7};
}
/* What the left half tells the right for its header and its band: the route, the modifiers in
 * effect and the GUI icon; and, in a second word, the rest of the keys (flan_keys_word). */
static inline uint32_t flan_status_pack(struct flan_route r, uint8_t modifiers, bool windows) {
    return flan_route_pack(r) | (uint32_t)modifiers << 10 | (uint32_t)windows << 18;
}
static inline struct flan_route flan_route_unknown(void) {
    return (struct flan_route){.usb = FLAN_USB_UNKNOWN, .bt = FLAN_BT_UNKNOWN, .active = FLAN_ROUTE_NONE};
}
struct flan_header {
    uint8_t side;           /* where the half sits: 0 left, 1 right; not its role */
    bool level_known;       /* a cell reading to show; none before the first, or on USB power */
    uint8_t level;          /* 0-100 */
    bool charging;          /* a charge known to be running on this half */
    bool show_percent;
    struct flan_route route;
};
/* Filled segments of five: 0 at 0 %, then one per 20 % to the nearest, at least one. */
static inline unsigned flan_header_segments(unsigned percent) {
    if (!percent) return 0;
    unsigned n = (percent + 10) / 20;
    return n < 1 ? 1 : n > 5 ? 5 : n;
}
/* What the header can say for sure: no ticket filled unless its way is ready, nothing filled when
 * the way is not known. */
struct flan_header flan_header_checked(struct flan_header);
/* Rows 0-27 of a frame, in its polarity: ink is white on a dark display. */
void flan_header_draw(uint8_t *frame, const struct flan_header *, int dark);
/* The bottom band, rows 145-159, and the rows the designs have above it. */
#define FLAN_BAND_ROWS 15
#define FLAN_BAND_Y (160 - FLAN_BAND_ROWS)
#define FLAN_CONTENT_END FLAN_BAND_Y
/* The host's lock lights, as HID numbers them. */
enum flan_lock { FLAN_LOCK_NUM = 1, FLAN_LOCK_CAPS = 2, FLAN_LOCK_SCROLL = 4 };
/* Ctrl, Shift, Alt and GUI of either hand, one bit each, from the eight HID modifier bits. */
static inline uint8_t flan_modifiers_merged(uint8_t hid) { return (uint8_t)((hid | hid >> 4) & 15); }
/* The keys in effect, as the right display shows them. `modifiers` and `pending` are merged: a
 * modifier in effect, and one whose single use is still to come (it may be pending without being in
 * effect yet, with a lazy sticky key). `locks`: enum flan_lock. */
struct flan_keys { uint8_t modifiers, pending, locks; bool caps_word, windows; };
/* The keys' second word, as the left sends it and the simulator takes it: bits 0-3 pending, 4-6 the
 * locks, 7 Caps Word, 16-23 the WPM, which the right's designs show. The simulator adds the layer's
 * mark in bits 8-9 and the base layer in 12-15. */
static inline uint32_t flan_keys_word(uint8_t pending, uint8_t locks, bool caps_word, uint8_t wpm) {
    return (pending & 15u) | (locks & 7u) << 4 | (uint32_t)caps_word << 7 | (uint32_t)wpm << 16;
}
/* Only what is in effect is drawn: the modifiers from the left in their fixed order, Ctrl, Shift,
 * Alt, GUI; Caps Word and the locks from the right; beyond four, the fourth place counts the rest. */
void flan_keys_draw(uint8_t *frame, const struct flan_keys *, int dark);
/* The layer, as the left display shows it: its name in a ticket, outlined on the base layer and
 * filled on any other; a padlock when it stays on by itself, a dot while it waits for its one use. */
enum flan_layer_mark { FLAN_LAYER_HELD, FLAN_LAYER_LOCKED, FLAN_LAYER_ONCE };
struct flan_layer { const char *name; bool base; uint8_t mark; };
void flan_layer_draw(uint8_t *frame, const struct flan_layer *, int dark);
/* The layer's padlock, 5 × 7, for a design that shows the layer itself. */
void flan_padlock_draw(uint8_t *frame, int x, int y, int ink);
