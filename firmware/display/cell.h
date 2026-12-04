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
 *   that the charger would need pre-charge, the step that can stop. A key turns it on again.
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

enum flan_cell_state { FLAN_CELL_OK, FLAN_CELL_STALLED, FLAN_CELL_EMPTY };
struct flan_cell { uint32_t ref_ms; uint16_t ref_mv; uint8_t low; bool known, usb; };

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
    if (!c->known || usb != c->usb) *c = (struct flan_cell){.ref_ms = now, .ref_mv = mv, .known = true, .usb = usb};
    if (!usb) {
        c->low = mv < FLAN_CELL_EMPTY_MV ? (uint8_t)(c->low + (c->low < 255)) : 0;
        return c->low >= FLAN_CELL_EMPTY_SAMPLES ? FLAN_CELL_EMPTY : FLAN_CELL_OK;
    }
    if (mv >= FLAN_CELL_CEILING_MV || mv >= c->ref_mv + FLAN_CELL_RISE_MV) { c->ref_mv = mv; c->ref_ms = now; }
    return mv < FLAN_CELL_CEILING_MV && now - c->ref_ms >= FLAN_CELL_STALL_MS ? FLAN_CELL_STALLED : FLAN_CELL_OK;
}
