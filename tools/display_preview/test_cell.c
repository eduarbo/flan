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
    /* Eduardo's right half, 2026-12-03: readings are kept per power state, and a reading from before USB
     * came or went is never shown, so plugging in does not read 0 % from the cell nor unplugging 50 %
     * from the charger. */
    struct flan_cell c = {0};
    uint32_t t = 0;
    assert(flan_cell_sample(&c, t, false, 3500) == FLAN_CELL_OK && flan_cell_shown(&c, false) == 3500);
    assert(!flan_cell_shown(&c, true));                          /* just plugged in: nothing yet */
    flan_cell_sample(&c, t += 2000, true, 3760);
    assert(flan_cell_shown(&c, true) == 3760 && !flan_cell_shown(&c, false));
    assert(flan_cell_usb_level(3760) == 12);                      /* the cell at 3.535 V */
    flan_cell_sample(&c, t += 20000, true, 3770);
    assert(!flan_cell_unplugged_empty(&c));                       /* enough to run on */
    assert(!flan_cell_shown(&c, false));                         /* just unplugged: nothing yet */
    flan_cell_sample(&c, t += 2000, false, 3520);
    assert(flan_cell_shown(&c, false) == 3520 && !flan_cell_shown(&c, true));
    /* SW1 off: the charger alone reads as a charged cell. No level, and no charge. */
    c = (struct flan_cell){0};
    flan_cell_sample(&c, 0, true, 4430);
    assert(!flan_cell_usb_trusted(&c) && !flan_cell_shown(&c, true));
    s = (struct flan_input){.usb = 1, .millivolts = flan_cell_shown(&c, true)};
    flan_input_usb_cell(&s); assert(!s.battery_known && !s.charging);
    flan_cell_sample(&c, 20000, true, 4431);
    assert(!flan_cell_shown(&c, true));
    /* A charge seen rising to full: 100 %. Then SW1 switched off: a jump, no level again. */
    c = (struct flan_cell){0};
    t = 0;
    for (uint16_t mv = 4300; mv <= 4425; mv += 5) flan_cell_sample(&c, t += 20000, true, mv);
    assert(flan_cell_shown(&c, true) >= FLAN_CELL_FULL_MV && flan_cell_usb_level(flan_cell_shown(&c, true)) == 100);
    flan_cell_sample(&c, t += 20000, true, 4420);
    assert(flan_cell_shown(&c, true) == 4420);
    c.mv = 4310; flan_cell_sample(&c, t += 20000, true, 4430);
    assert(!flan_cell_shown(&c, true));
    /* A charged cell read on battery just before USB came: 100 % at once. A low one before does not count. */
    c = (struct flan_cell){0};
    flan_cell_sample(&c, 0, false, 4180);
    flan_cell_sample(&c, 2000, true, 4428);
    assert(flan_cell_shown(&c, true) == 4428);
    c = (struct flan_cell){0};
    flan_cell_sample(&c, 0, false, 3700);
    flan_cell_sample(&c, 2000, true, 4428);
    assert(!flan_cell_shown(&c, true));
    /* Unplugged while the charger read the cell under 3.3 V (its 3.4 V floor here): off at once. */
    c = (struct flan_cell){0};
    flan_cell_sample(&c, 0, true, 3400);
    assert(flan_cell_unplugged_empty(&c) && flan_cell_usb_level(3400) == 0);
    c = (struct flan_cell){0};
    flan_cell_sample(&c, 0, true, 3530);
    assert(!flan_cell_unplugged_empty(&c));
    c = (struct flan_cell){0};
    flan_cell_sample(&c, 0, false, 3200);
    assert(!flan_cell_unplugged_empty(&c));                       /* on battery: the three readings decide */
    /* The stalled charge and the empty cell behave as before. */
    c = (struct flan_cell){0};
    assert(flan_cell_sample(&c, 0, true, 3400) == FLAN_CELL_OK);
    assert(flan_cell_sample(&c, FLAN_CELL_STALL_MS, true, 3405) == FLAN_CELL_STALLED);
    c = (struct flan_cell){0};
    flan_cell_sample(&c, 0, false, 3290); flan_cell_sample(&c, 20000, false, 3290);
    assert(flan_cell_sample(&c, 40000, false, 3290) == FLAN_CELL_EMPTY);
    puts("PASS: on USB the cell's level and a running charge are deduced from the charger's output");
    puts("PASS: no reading from before USB came or went is shown, nor a level the charger alone could give");
}
