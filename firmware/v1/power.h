/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include "render.h"

/* The percentage and the USB indicator belong to the local panel. Only the
 * idle policy uses both supplies, regardless of the selected designs. Unknown is never USB. */
enum flan_supply { SUPPLY_UNKNOWN, SUPPLY_USB, SUPPLY_CELL, SUPPLY_RESERVE, SUPPLY_LOW };

static inline enum flan_supply flan_supply_of(const struct flan_input *s, enum flan_supply old) {
    if (s->usb) return SUPPLY_USB;
    if (s->cell == FLAN_CELL_EMPTY) return SUPPLY_LOW;
    if (!s->battery_known) return SUPPLY_UNKNOWN;
    if (s->battery < 10) return SUPPLY_LOW;
    if (s->battery <= 15 || (old >= SUPPLY_RESERVE && s->battery < 20)) return SUPPLY_RESERVE;
    return SUPPLY_CELL;
}

static inline bool flan_park(bool eco, bool idle, enum flan_supply local, enum flan_supply peer) {
    if (local == SUPPLY_LOW || peer == SUPPLY_LOW) return true;
    if (!idle) return false;
    if (!local || !peer || local == SUPPLY_RESERVE || peer == SUPPLY_RESERVE) return true;
    return eco && (local != SUPPLY_USB || peer != SUPPLY_USB);
}

bool flan_supply_connected(void);
void flan_replay_supply(void);
enum flan_supply flan_peer_supply(void);
void flan_supply_changed(enum flan_supply supply);
uint8_t flan_local_supply(void);
