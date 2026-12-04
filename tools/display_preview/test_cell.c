// SPDX-License-Identifier: GPL-3.0-or-later
/* The cell's level and a running charge, deduced on USB from the charger's output (cell.h). */
#include <assert.h>
#include <stdio.h>
#include "input_packet.h"

int main(void) {
    assert(flan_cell_percent(4200) == 100 && flan_cell_percent(3450) == 0 && flan_cell_percent(3955) == 68);
    /* Read on Eduardo's halves on USB (2026-11-24): a charged cell 4.425-4.430 V, one under 3.2 V at the 3.4 V floor. */
    assert(flan_cell_usb_level(4425) == 100 && !flan_cell_usb_charging(4425, FLAN_CELL_OK));
    assert(flan_cell_usb_level(3390) == 0 && flan_cell_usb_charging(3390, FLAN_CELL_OK));
    assert(flan_cell_usb_level(4180) == 68 && flan_cell_usb_charging(4180, FLAN_CELL_OK));
    assert(flan_cell_usb_charging(4399, FLAN_CELL_OK) && !flan_cell_usb_charging(4400, FLAN_CELL_OK));
    assert(!flan_cell_usb_charging(4180, FLAN_CELL_STALLED) && !flan_cell_usb_charging(0, FLAN_CELL_OK));
    /* Applied to a half's input: only with USB and a reading. */
    struct flan_input s = {.usb = 1, .millivolts = 4180, .battery = 99};
    flan_input_usb_cell(&s); assert(s.battery == 68 && s.battery_known && s.charging);
    s = (struct flan_input){.usb = 1, .millivolts = 3390, .cell = FLAN_CELL_STALLED};
    flan_input_usb_cell(&s); assert(s.battery == 0 && s.battery_known && !s.charging);
    s = (struct flan_input){.millivolts = 3800, .battery = 47, .battery_known = 1};
    flan_input_usb_cell(&s); assert(s.battery == 47 && s.battery_known && !s.charging);
    s = (struct flan_input){.usb = 1};
    flan_input_usb_cell(&s); assert(!s.battery_known && !s.charging);
    /* The browser preview's packet takes the same path. */
    uint32_t v[64] = {0}; v[1] = 1; v[17] = 4180; v[41] = 1;
    s = flan_preview_input(v, 0); assert(s.battery == 68 && s.battery_known && s.charging);
    puts("PASS: on USB the cell's level and a running charge are deduced from the charger's output");
}
