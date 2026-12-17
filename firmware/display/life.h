/* SPDX-License-Identifier: GPL-3.0-or-later */
/* The automaton is a world that lasts: Conway's rules, never started over, kept through power-off.
 * Each display has a land of 22 x 40 cells, closed on itself. While both displays show the
 * automaton the two lands are one world, 44 across. Keys sow gliders.
 *
 * The right half can send nothing to the left, so the left half keeps both lands. Both halves live
 * the same generations from the same messages (duo.h), each change taking effect a few ticks after
 * the message that tells of it. From time to time the left sends the whole world to the right, so
 * a message that came late, or not at all, is mended. */
#pragma once
#include <stdbool.h>
#include <stdint.h>
#include "duo.h"

#define FLAN_WORLD_BYTES 220    /* 44 x 40 cells, a bit each, row by row, the left land first */
#define FLAN_TICK_MS 200        /* a generation */
#define FLAN_TURN_AHEAD 3       /* ticks between a message and what it changes */
#define FLAN_SOW_EVERY 4        /* presses of a hand to a glider; divides the 1024 its count wraps at */
#define FLAN_KEPT_BYTES (1 + 4 + FLAN_WORLD_BYTES)
/* The world on the radio: where it stood, its cells in parts of 64, and a sum of them. */
#define FLAN_COPY_PARTS 28
#define FLAN_COPY_STEPS (FLAN_COPY_PARTS + 2)
#define FLAN_COPY_BEGIN 0xf0
#define FLAN_COPY_END 0xf1
/* Released on this position, a behavior carries the left's status instead: the way to the computer,
 * the modifiers held and the GUI icon (sync_zmk.c). */
#define FLAN_ROUTE_POSITION 0xf2
#define FLAN_HEAT_POSITION 0xf3
#define FLAN_FEED_POSITION 0xf4

struct flan_world {
    uint8_t cells[FLAN_WORLD_BYTES];
    uint32_t generation;        /* generations lived, ever */
    uint32_t tick;              /* the tick of the clock it has lived through */
    uint8_t flags;              /* FLAN_LIFE_* in effect */
    bool begun, timed, alone;
    uint8_t writes;             /* odd while the cells change: a reader on another thread reads again */
    /* What messages have asked for, each from its tick on. */
    struct flan_turn { uint32_t tick; uint8_t flags, sow, pattern; bool waiting; } turns[8];
    uint8_t turn;
    uint8_t toss;               /* the serial of the toss key lived so far, plus one; 0 before any */
    uint16_t pressed;           /* alone: presses not yet a glider */
    /* On the left half the copy being sent; on the right the one being received. */
    uint8_t copy[FLAN_WORLD_BYTES];
    uint32_t copy_tick, copy_generation, copy_parts;
    uint8_t copies;             /* left: copies taken so far */
    bool copy_ready;            /* right: a whole copy waits to be lived from */
};
/* From what was kept, or from the first world of all when nothing of ours was. */
void flan_world_begin(struct flan_world *, const uint8_t *kept);
/* What to keep. False while the cells were changing under the caller, who reads again. */
bool flan_world_keep(const struct flan_world *, uint8_t kept[FLAN_KEPT_BYTES]);
/* A message: a few ticks on its flags are in effect and the keys it tells of are sown. `before` is
 * each hand's count in the message before it. */
void flan_world_hear(struct flan_world *, const struct flan_sync *, const uint16_t before[2]);
/* The toss key sows one of Life's own curiosities, whole: a line of ten that settles into a
 * pentadecathlon, a fleet of spaceships, Kok's galaxy, Gosper's gun (or, in a single land, the seven
 * cells that grow into a pulsar). Any of them could come out of a random soup, given long enough; from
 * then on it lives by the same rule as the rest. Until its tick a pattern is an omen: where it will
 * stand, and the cells around, up to these columns and rows, are the matter it is gathered from. */
struct flan_omen { uint32_t tick; const uint64_t *rows; uint8_t w, h; int8_t x, y, left, right, top, bottom; };
bool flan_world_omen(const struct flan_world *, unsigned turn, struct flan_omen *);
/* Live up to a tick of the shared clock. The left half takes a copy when the sowing stops for one.
 * True when the cells changed. */
bool flan_world_live(struct flan_world *, uint32_t tick, bool left);
/* Without messages a half lives its own land: its clock, its keys. */
bool flan_world_alone(struct flan_world *, uint32_t tick, unsigned side, unsigned presses, bool resting);
/* Whether the world runs under the flags of a message. */
static inline bool flan_life_runs(unsigned flags) {
    return flags & (FLAN_LIFE_LEFT | FLAN_LIFE_RIGHT);
}
/* Left: a copy on the radio, one message per step. Right: what arrives. */
struct flan_wire flan_world_send(const struct flan_world *, unsigned step);
void flan_world_take(struct flan_world *, struct flan_wire);
/* Side 0/1 counts one land; 2 counts the entire paired world. */
unsigned flan_world_count(const struct flan_world *, unsigned side);
