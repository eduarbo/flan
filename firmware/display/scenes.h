/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include "render.h"
bool flan_design_is_pet(unsigned design);
/* Designs whose picture rests between keys instead of running on. */
bool flan_design_rests(unsigned design);
/* Designs that become one scene across both displays when both show them. */
bool flan_design_spans(unsigned design);
/* A design that shows the layer in its own way, on the left half: it has the band's rows too. */
bool flan_design_owns_layer(const struct flan_input *);
/* The last row a design draws on, plus one: 160 including the space behind the chips. */
int flan_content_bottom(const struct flan_input *);
void flan_instrument_draw(uint8_t *,const struct flan_input *,const struct flan_duo *,uint32_t now);
void flan_scene_render(uint8_t *,const struct flan_input *,uint32_t phase,uint32_t key_age,uint32_t action_age,const struct flan_world *world,
                       const struct flan_duo *duo,uint32_t now,struct flan_scene_state *scene);
