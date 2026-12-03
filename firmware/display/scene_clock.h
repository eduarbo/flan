/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdbool.h>
#include <stdint.h>
/* Advance the previous interval once. Rendering frequency never changes scene time. */
struct flan_scene_clock { uint32_t wall, world; bool ready, running; };
static inline uint32_t flan_scene_now(const struct flan_scene_clock *c, uint32_t wall) {
    return c->world + (c->running ? (uint32_t)(wall - c->wall) : 0);
}
static inline uint32_t flan_scene_clock_step(struct flan_scene_clock *c, uint32_t wall, bool running) {
    if (!c->ready) *c = (struct flan_scene_clock){.wall=wall, .world=6000, .ready=true};
    c->world = flan_scene_now(c, wall); c->wall = wall; c->running = running;
    return c->world;
}
