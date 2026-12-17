/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Ciudad: one skyline across both displays. At night (the dark theme) a moon, stars, a cat on a ledge
 * and windows that light up as the hands type; by day (the light theme) a striped sun, clouds and
 * birds. The shared footer carries layer and modifier status outside the scene. */
#pragma once
#include <stdint.h>
#include "render.h"

/* `t` this half's animation clock, `age` ms since the last key, `duo` the shared state or NULL, `motion`
 * holds the origin and age of the current launch, `bottom` the first row not to draw (160). */
void flan_city_render(uint8_t *p, const struct flan_input *s, uint32_t t, uint32_t age, const struct flan_duo *duo, const struct flan_motion *motion, int bottom, uint32_t shared);
