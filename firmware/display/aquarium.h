/* SPDX-License-Identifier: GPL-3.0-or-later */
/* The aquarium: a tank with a sand floor, kelp that sways, coral, pebbles and
 * bubbles; a crab, a starfish and a seahorse at home in it; and swimmers that come and go: two
 * fish, a turtle, a pufferfish, a jellyfish, an octopus and a small school. Everything moves by the
 * clock alone, with whole-pixel steps that follow a steady speed or an eased rhythm, so a frame
 * differs from the last by a pixel here and there and nothing jitters. As one tank across both
 * displays the world is FLAN_WORLD wide and each half shows its window of it. */
#pragma once
#include <stdbool.h>
#include <stdint.h>
#include "render.h"

/* The swimmers, one bit each in `visible`: what the display lets in this round. */
enum flan_swimmer { FLAN_GOLD, FLAN_BLUE, FLAN_TURTLE, FLAN_PUFFER, FLAN_JELLY, FLAN_OCTOPUS, FLAN_SCHOOL, FLAN_SWIMMERS };
#define FLAN_SWIMMERS_ALL ((uint8_t)((1u << FLAN_SWIMMERS) - 1))
/* Cruising fish move at up to 11 px/s, so at the display's 125 ms frames on battery (67 on USB) a whole-pixel step is 1–2 px. */
/* `phase`: the tank's clock in ms (shared by both halves across both displays). `feed_age`: ms since
 * a key fed this half, FLAN_FEED_MS or more for none. `bottom`: the first row the tank must leave alone. */
/* feeding: bit 0 is the fed half; bits 8+ retain admissions at the portion's birth. */
void flan_aquarium_tank(uint8_t *p, const struct flan_input *s, uint32_t phase, uint32_t feed_age, uint8_t visible, bool span, int bottom, unsigned feeding);
/* The acts of the toss key (duo.h), in front of the tank: a curtain of air, a shoal, a ray. */
void flan_pool_acts(uint8_t *p, const struct flan_input *s, const struct flan_duo *duo, uint32_t now);
void flan_aquarium_acts(uint8_t *p, const struct flan_input *s, const struct flan_duo *duo, uint32_t now, int bottom);
void flan_aquarium_shark(uint8_t *p, const struct flan_input *s, uint32_t phase, bool span, int bottom);
static inline void flan_aquarium_render(uint8_t *p, const struct flan_input *s, uint32_t phase, uint32_t feed_age, uint8_t visible, bool span, int bottom, unsigned feeding) {
    flan_aquarium_tank(p,s,phase,feed_age,visible,span,bottom,feeding);
    flan_aquarium_shark(p,s,phase,span,bottom);
}
/* The swimmers whose round began, off-screen, after `before` and up to `after`: the moments to let
 * one in or keep it out. */
uint8_t flan_aquarium_arrivals(uint32_t before, uint32_t after, bool span);
/* Commit admissions at off-screen round starts, using the activity known before this interval. */
uint8_t flan_aquarium_admit(uint8_t mask, uint32_t before, uint32_t after, uint32_t active, bool span);

/* The overhead otter shares the mesh workspace and draws a second animal sequentially. */
void flan_otter_render(uint8_t *p, const struct flan_input *s, uint32_t phase, uint32_t event_age, bool paired, uint8_t tile[static FLAN_OTTER_TILE_BYTES]);
