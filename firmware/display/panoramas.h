/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
struct flan_input;
/* Phase is Q8 scene milliseconds at the last input, never at the last frame. */
struct flan_panorama_clock { uint64_t phase; uint32_t at; uint16_t from,target; bool started; };
struct flan_alley_light { int16_t x, h, z, r, sx, y0, y1; };
struct flan_panorama {
    /* Read by nearly every stroke: first, so that each read is a short instruction. */
    uint8_t *pixels;
    int ox, ink, origin, art_bottom;
    struct flan_panorama_clock clocks[9];
    union {
        struct { int hunt_x, hunt_y; };
        /* The street's vanishing point this frame and how fast we walk it, for the acts. */
        /* The sky's body too: the sun or the moon, where it stands this frame (radius 0: not drawn). */
        struct { int street_x, street_y, street_pace; int16_t sky_x, sky_y, sky_r; };
    };
    int16_t hunt_a;
    bool hunt_small;
    /* This frame's acts, and the width they play on: 136 for a pair, 68 alone. */
    const struct flan_duo *acts;
    uint32_t wall;
    int stage;
    /* Per-frame scratch fits inside the scene union. Only clocks are checkpointed. */
    struct flan_alley_light lights[14];
};
/* Ordered inputs use the shared scene clock. Drawing ahead does not commit time.
 * false: an invalid study or input older than the last accepted change; replay/resync is required. */
bool flan_panorama_input(struct flan_panorama *,unsigned study,uint32_t event_ms,unsigned wpm,bool active);
uint32_t flan_panorama_time(const struct flan_panorama *,unsigned study,uint32_t now);
#define FLAN_PANORAMA_CHECKPOINT_BYTES 20
bool flan_panorama_checkpoint(const struct flan_panorama *,unsigned study,uint8_t out[FLAN_PANORAMA_CHECKPOINT_BYTES]);
bool flan_panorama_import(struct flan_panorama *,unsigned study,const uint8_t *,size_t);
struct flan_duo;
void flan_panorama_render(struct flan_panorama *,uint8_t *,const struct flan_input *,unsigned study,uint32_t now,uint32_t key_age,
                          const struct flan_duo *acts,uint32_t wall);
/* Pure query of the input timeline. Caller supplies its framebuffer and status bands. */
void flan_panorama_draw(struct flan_panorama *,uint8_t *,const struct flan_input *,unsigned study,uint32_t now,uint32_t key_age);
uint32_t flan_barrio_start(uint32_t wall);
void flan_barrio_enter(struct flan_panorama *,uint32_t distance);
