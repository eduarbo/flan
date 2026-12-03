/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <lvgl.h>
#include "render.h"
lv_obj_t *flan_view_create(void);
uint16_t flan_view_update(const struct flan_input *, uint32_t now);
/* Send the whole frame to the panel again, whatever changed. */
void flan_view_invalidate(void);
void flan_view_suspend(uint32_t now);
const struct flan_display *flan_view_metrics(void);
/* The automaton's world, for what keeps it in flash and what carries it between the halves. */
struct flan_world *flan_view_world(void);

/* Owner-thread bridge for the shared habitat wire protocol. */
bool flan_view_habitat_peek(uint32_t now, struct flan_wire *);
void flan_view_habitat_commit(uint32_t now, bool accepted);
bool flan_view_habitat_receive(struct flan_wire, uint32_t now);
void flan_view_habitat_abort(uint32_t now);

/* These operations run only on the display owner, like update(). */
bool flan_view_game_pulse(uint32_t shared_wall, uint16_t held);
bool flan_view_game_peek(struct flan_wire *);
void flan_view_game_commit(bool accepted);
bool flan_view_game_receive(struct flan_wire, uint32_t now);
void flan_view_game_pause(uint32_t now);
