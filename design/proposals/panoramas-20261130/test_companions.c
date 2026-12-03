/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Continuous typing must not teleport a live ball or restart a falling drop. */
#include <assert.h>
#include <stdio.h>
#include "companions.c"

int main(void) {
    uint8_t frame[1360] = {0};
    unsigned hits = 0, landed = 0;
    for (uint32_t t = 0; t <= 5000; t += 8) {
        if (t % 80 == 0) ++hits;
        struct marble before[4]; memcpy(before, pin.ball, sizeof before);
        bongo_companion(frame, 5, 1, t, t % 80, hits);
        for (unsigned i = 0; i < 4; ++i) {
            if (before[i].alive && pin.ball[i].alive)
                assert(before[i].born == pin.ball[i].born);
            if (before[i].alive && !pin.ball[i].alive) {
                assert(pin.ball[i].y > 140 * 256); ++landed;
            }
        }
    }
    for (uint32_t t = 5008; t <= 35000; t += 8)
        bongo_companion(frame, 5, 1, t, t - 5000, hits);
    for (unsigned i = 0; i < 4; ++i) assert(!pin.ball[i].alive);

    hits = 0;
    unsigned impacts = 0;
    for (uint32_t t = 0; t <= 6000; t += 8) {
        if (t % 80 == 0) ++hits;
        uint32_t births[4]; memcpy(births, garden_state.drop, sizeof births);
        uint8_t wet[4]; memcpy(wet, garden_state.wet, sizeof wet);
        bongo_companion(frame, 6, 1, t, t % 80, hits);
        for (unsigned i = 0; i < 4; ++i) {
            if (wet[i] && t - births[i] < 1150)
                assert(garden_state.drop[i] == births[i]);
            if (wet[i] && t - births[i] >= 900 && t - births[i] < 908)
                ++impacts;
        }
    }
    assert(impacts >= 12);
    for (uint32_t t = 6008; t <= 7300; t += 8)
        bongo_companion(frame, 6, 1, t, t - 6000, hits);
    for (unsigned i = 0; i < 4; ++i) assert(!garden_state.wet[i]);
    printf("Bongo: balls leave through the drain; %u drops reach soil during rapid typing\n", impacts);
    (void)landed;
    return 0;
}
