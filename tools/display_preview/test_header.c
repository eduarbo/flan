/* SPDX-License-Identifier: GPL-3.0-or-later */
/* The header and the bottom band alone, for check_header.py: each line of input is a header's state,
 * then the band's: 0 none, 1 the keys in effect, 2 the layer; then modifiers, Windows, dark, pending,
 * locks, Caps Word, base, mark and the layer's name. Each output is the frame's 160 rows, '1' white. */
#include <stdio.h>
#include <string.h>
#include "drawing.h"
#include "header.h"
#include "render.h"

int main(void) {
    char line[256];
    while (fgets(line, sizeof(line), stdin)) {
        unsigned v[18]; char name[8] = "";
        if (sscanf(line, "%u %u %u %u %u %u %u %u %u %u %u %u %u %u %u %u %u %u %7s", &v[0], &v[1], &v[2], &v[3], &v[4], &v[5], &v[6], &v[7], &v[8],
                   &v[9], &v[10], &v[11], &v[12], &v[13], &v[14], &v[15], &v[16], &v[17], name) < 18) return 2;
        struct flan_header h = {.side = (uint8_t)v[0], .level_known = v[1], .level = (uint8_t)v[2], .charging = v[3], .show_percent = v[4],
            .route = {.usb = (uint8_t)v[5], .bt = (uint8_t)v[6], .active = (uint8_t)v[7], .profile = (uint8_t)v[8]}};
        int dark = (int)v[11];
        static uint8_t frame[FLAN_FRAME_BYTES];
        memset(frame, dark ? 0 : 255, sizeof(frame));
        flan_header_draw(frame, &h, dark);
        if (v[12] == 1) {
            struct flan_keys k = {.modifiers = flan_modifiers_merged((uint8_t)v[9]), .windows = v[10], .pending = (uint8_t)v[13],
                .locks = (uint8_t)v[14], .caps_word = v[15]};
            flan_keys_draw(frame, &k, dark);
        } else if (v[12] == 2) {
            struct flan_layer l = {.name = name, .base = v[16], .mark = (uint8_t)v[17]};
            flan_layer_draw(frame, &l, dark);
        }
        for (int y = 0; y < 160; ++y) {
            for (int x = 0; x < 68; ++x) putchar('0' + fd_bit(frame, x * 160 + 159 - y));
            putchar('\n');
        }
    }
    return 0;
}
