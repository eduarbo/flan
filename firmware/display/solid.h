/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Solids in space: flat faces lit by one light, shaded with ordered dithering so light and shadow read
 * on one-bit pixels; a stage under them and the shadow they cast on it. Integer arithmetic only, the
 * same pixels on ARM, Wasm and the host. Both draw rows FLAN_HEADER_ROWS to bottom - 1.
 *
 * `t` is the design's phase in milliseconds, unwrapped (not phase % 16000): the shapes take turns every
 * 16 s of it and it turns them. `drive` integrates time spent typing, including 420 ms of coast after a key. */
#pragma once
#include "render.h"

/* The 3D design: a flan on its plate, then a rotating 4D hypercube, a torus, a Möbius strip, a trefoil
 * knot, Kepler's star and a double helix, a turn each. Each display shows a complete sculpture; the right is two shapes ahead. In combo the shared
 * clock and typing drive synchronize rotation and transitions without splitting any object. */
void flan_solid_render(uint8_t *p, const struct flan_input *s, uint32_t t, uint32_t drive, int bottom, struct flan_mesh *mesh, const struct flan_duo *duo, uint32_t now);
/* Ramiel, the octahedral angel, floating and turning above the city. The left adds the WPM, in the style of a NERV readout. */
void flan_ramiel_render(uint8_t *p, const struct flan_input *s, uint32_t t, uint32_t drive, int bottom, struct flan_mesh *mesh, const struct flan_duo *duo, uint32_t now);
