// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once
#include "render.h"
/* Browser/native preview ABI. Shared by the firmware host and art studies. */
static inline struct flan_input flan_preview_input(const uint32_t *v, unsigned side) {
    struct flan_input s = {.side = side, .battery = v[0], .usb = v[1],
        .ble = v[2], .profile = v[3], .bonded = v[4], .connected = v[5], .layer = v[6], .link = v[7],
        .wpm = v[8], .dark = v[9], .active = v[10], .keys = v[11], .paw = v[12], .design = v[14], .modifiers = v[15], .keymap = v[16], .millivolts = v[17],
        .shared = v[18], .sync = {.ms = v[19], .hand = {v[20], v[21]}, .toss = v[23], .life = v[29], .peer_design = v[22] >> 8}, .clock = v[24], .peer_heat = {{v[43],v[44]}}, .last_key = v[28], .cell = v[30]};
    for (int i = 0; i < 18; ++i) s.heat[i] = v[25 + i / 8] >> (i % 8 * 4) & 15;
    /* 31-40: the layers' short names, 5 characters each, 4 to a word, low byte first */
    for (int i = 0; i < FLAN_LAYER_SLOTS; ++i) for (int c = 0; c < 5; ++c) { int b = i * 5 + c; s.layer_names[i][c] = (char)(v[31 + b / 4] >> (b % 4 * 8) & 255); }
    uint32_t header = v[41];
    s.battery_known = !(header & 1); s.charging = !!(header & 2); s.show_percent = !(header & 4); s.gui_windows = !!(header & 16);
    flan_input_usb_cell(&s);
    if (header & 8) s.route = flan_route_unpack(header >> 8);
    else if (s.side) s.route = flan_route_unknown();
    else {
        /* As ZMK picks: the output chosen when both ways are ready, otherwise the one that is. */
        bool connected = s.connected >> s.profile & 1;
        s.route = (struct flan_route){.usb = s.usb ? FLAN_USB_READY : FLAN_USB_OFF, .profile = s.profile,
            .bt = connected ? FLAN_BT_READY : s.bonded >> s.profile & 1 ? FLAN_BT_WAITING : FLAN_BT_PAIRING};
        s.route.active = connected && s.usb ? (s.ble ? FLAN_ROUTE_BT : FLAN_ROUTE_USB) : connected ? FLAN_ROUTE_BT : s.usb ? FLAN_ROUTE_USB : FLAN_ROUTE_NONE;
    }
    uint32_t keys = v[42];
    s.pending = keys & 15; s.locks = keys >> 4 & 7; s.caps_word = keys >> 7 & 1; s.layer_mark = keys >> 8 & 3; s.layer_base = keys >> 12 & 15;
    uint8_t told_wpm = (uint8_t)(keys >> 16);
    /* The right half has the left's modifiers, GUI icon and keys with the route, as the left tells them. */
    if (s.side && s.route.usb == FLAN_USB_UNKNOWN) s.modifiers = s.gui_windows = s.pending = s.locks = s.caps_word = 0;
    if (s.side) { s.wpm = s.layer = s.ble = s.profile = s.bonded = s.connected = s.layer_mark = s.layer_base = 0; }
    /* The right half's WPM, as the left tells it with the keys. */
    if (s.side && s.route.usb != FLAN_USB_UNKNOWN) s.wpm = told_wpm;
    return s;
}
