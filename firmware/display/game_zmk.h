/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <zmk/matrix.h>
#define FLAN_GAME_CONTROL_POSITIONS ZMK_KEYMAP_LEN
#include "game_capture.h"

/* One display-thread consumer. All functions serialize with behavior callbacks via irq_lock.
 * pop consumes only the event returned by peek; false requires rechecking overflow/head. */
bool flan_game_control_peek(struct flan_game_control_event *out);
bool flan_game_control_pop(const struct flan_game_control_event *expected);
/* Sticky on any capture fault, including overflow. No callbacks are admitted until reset_held. */
bool flan_game_control_overflow(void);
uint8_t flan_game_control_faults(void);
uint16_t flan_game_control_held(void);
/* Caller must first pause/clear runtime held. Discards queue/latches and enqueues a zero-held event.
 * No automatic resume, PAUSE toggle, HID event, layout change, or network message. */
void flan_game_control_reset_held(void);
