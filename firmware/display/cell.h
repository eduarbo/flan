/* SPDX-License-Identifier: GPL-3.0-or-later */
/* What the display can tell of the cell from the one voltage the controller reads: the output of the
 * nice!nano's charger (VDDH). On battery that is the cell. On USB, with the charger these controllers
 * carry, it is the cell plus about 225 mV, and 3.4 V while the cell is under 3.2 V.
 *
 * - Charging that does not advance. The charger stops on its own safety timers, for example when a
 *   deeply drained cell does not recover within its 30 minutes of pre-charge, and only unplugging
 *   its USB power starts it again; the firmware cannot reach it. So on USB, a voltage that has not
 *   risen in 40 minutes while under the level of a charged cell is told on the display.
 * - The level and a running charge, on USB. The charger's status line does not reach the controller, so
 *   both are deduced from that output: the cell is it less 225 mV, and a charge runs while the output
 *   is under a charged cell's and has not stalled.
 * - An empty cell. Below 3.3 V on battery the half turns itself off before the cell drains so far
 *   that the charger would need pre-charge, the step that can stop. A key turns it on again. Unplugged
 *   while the charger last read a cell that low, it turns off at once: the cell cannot run it.
 * - A reading from before USB came or went tells nothing: the output changes by 225 mV or more. Until
 *   the first reading in the new state, no level is shown (flan_cell_reading).
 * - No cell. With SW1 off the charger's output sits where a charged cell's would, so at or above that
 *   the level is shown only once a charge was seen rising there, or a charged cell was read on battery
 *   just before USB came (flan_cell_usb_trusted).
 *
 * Measured on Eduardo's two controllers (2026-11-24); a charger whose output does not follow the
 * cell stays above the ceiling, so nothing is told rather than something wrong. */
#pragma once
#include <stdbool.h>
#include <stdint.h>

#define FLAN_CELL_CEILING_MV 4250   /* on USB, at or above: charged, or a charger that does not follow */
#define FLAN_CELL_RISE_MV 10        /* what counts as charging advancing */
#define FLAN_CELL_STALL_MS (40u * 60u * 1000u)
#define FLAN_CELL_OFFSET_MV 225     /* on USB, the charger's output over the cell */
#define FLAN_CELL_FULL_MV 4400      /* on USB, at or above: a charged cell (about 4.18 V) */
#define FLAN_CELL_EMPTY_MV 3300     /* on battery */
#define FLAN_CELL_EMPTY_SAMPLES 3   /* in a row, so a dip under load does not count */
#define FLAN_CELL_SAMPLE_MS 20000
#define FLAN_CELL_NOTICE_MS 10000   /* the empty notice stays this long before the half turns off */
#define FLAN_CELL_SETTLE_MS 2000    /* after USB comes or goes, the first reading */
#define FLAN_CELL_DRAW_MS 500       /* unplugged empty: the notice is drawn, then the half turns off */
#define FLAN_CELL_CHARGED_MV 4100   /* on battery, at or above: a charged cell */
#define FLAN_CELL_JUMP_MV 100       /* on USB, a rise this large between readings is a cell switched off */

enum flan_cell_state { FLAN_CELL_OK, FLAN_CELL_STALLED, FLAN_CELL_EMPTY };
/* `mv` is the last reading, taken on USB or not (`usb`); `before`, on USB, the last on battery before
 * it came; `below`, on USB, a reading under a charged cell's since, with no jump after it. */
struct flan_cell { uint32_t ref_ms; uint16_t ref_mv, mv, before; uint8_t low; bool known, usb, below; };

/* The cell's level from its voltage, by ZMK's curve (lithium_ion_mv_to_pct), so it reads the same on USB. */
static inline uint8_t flan_cell_percent(uint16_t mv) {
    return mv >= 4200 ? 100 : mv <= 3450 ? 0 : (uint8_t)(mv * 2 / 15 - 459);
}
/* On USB, from the charger's output `mv`: the cell's level, and whether a charge runs (`state` from
 * flan_cell_sample). Under the charger's 3.4 V floor the cell is below 3.2 V: empty, charging. */
static inline uint8_t flan_cell_usb_level(uint16_t mv) {
    return flan_cell_percent(mv > FLAN_CELL_OFFSET_MV ? (uint16_t)(mv - FLAN_CELL_OFFSET_MV) : 0);
}
static inline bool flan_cell_usb_charging(uint16_t mv, uint8_t state) {
    return mv && mv < FLAN_CELL_FULL_MV && state != FLAN_CELL_STALLED;
}

/* One reading: the state it leaves. 0 mV is no reading. */
static inline uint8_t flan_cell_sample(struct flan_cell *c, uint32_t now, bool usb, uint16_t mv) {
    if (!mv) return FLAN_CELL_OK;
    if (!c->known || usb != c->usb) {
        uint16_t before = c->known && !c->usb && usb ? c->mv : 0;
        *c = (struct flan_cell){.ref_ms = now, .ref_mv = mv, .mv = mv, .before = before, .known = true, .usb = usb};
    }
    uint16_t last = c->mv;
    c->mv = mv;
    if (!usb) {
        c->low = mv < FLAN_CELL_EMPTY_MV ? (uint8_t)(c->low + (c->low < 255)) : 0;
        return c->low >= FLAN_CELL_EMPTY_SAMPLES ? FLAN_CELL_EMPTY : FLAN_CELL_OK;
    }
    if (mv < FLAN_CELL_FULL_MV) c->below = true;
    else if (mv > last + FLAN_CELL_JUMP_MV) c->below = false, c->before = 0;
    if (mv >= FLAN_CELL_CEILING_MV || mv >= c->ref_mv + FLAN_CELL_RISE_MV) { c->ref_mv = mv; c->ref_ms = now; }
    return mv < FLAN_CELL_CEILING_MV && now - c->ref_ms >= FLAN_CELL_STALL_MS ? FLAN_CELL_STALLED : FLAN_CELL_OK;
}

/* The last reading if it was taken with USB as it is now (`usb`); 0 otherwise. */
static inline uint16_t flan_cell_reading(const struct flan_cell *c, bool usb) {
    return c->known && c->usb == usb ? c->mv : 0;
}
/* On USB, whether the last reading tells the cell's level, not a charger with no cell. */
static inline bool flan_cell_usb_trusted(const struct flan_cell *c) {
    return c->mv < FLAN_CELL_FULL_MV || c->below || c->before >= FLAN_CELL_CHARGED_MV;
}
/* What the display shows of the cell, with USB as it is now: 0 while that tells nothing. */
static inline uint16_t flan_cell_shown(const struct flan_cell *c, bool usb) {
    uint16_t mv = flan_cell_reading(c, usb);
    return usb && mv && !flan_cell_usb_trusted(c) ? 0 : mv;
}
/* USB just went: whether the charger last read a cell too low to run the half (see EMPTY_MV). */
static inline bool flan_cell_unplugged_empty(const struct flan_cell *c) {
    return c->known && c->usb && c->mv && c->mv < FLAN_CELL_EMPTY_MV + FLAN_CELL_OFFSET_MV;
}
