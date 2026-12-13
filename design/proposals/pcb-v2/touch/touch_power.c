/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <errno.h>
#include "power.h"
#include "touch_power.h"

/* nPM1304 BCHARGER and LDSW. Never request enable. LDSWSTATUS cannot
 * detect a backfeed at J3 beyond R3. That requires a separate measurement. */
enum {
    CHARGE_ENABLED = 0x0304, AUX_OFF = 0x0803, STATUS = 0x0804,
    GPIO_SELECT = 0x0806, LDO_SELECT = 0x0809,
    SWITCH2 = 4, LDO2 = 8, EITHER_ENABLED = 16
};
static int disabled(uint16_t reg, uint8_t mask) {
    uint8_t state;
    int rc = u1_rd(reg, &state);
    if (rc) return rc;
    return (state & mask) ? -EPERM : 0;
}

int flan_aux_guard(bool cut) {
    int write_error = 0;
    if (cut) {
        write_error = u1_wr(AUX_OFF, 1);
        u1_wait_ms(2);
    }
    uint8_t value;
    int rc = u1_rd(STATUS, &value);
    if (write_error || rc) return write_error ? write_error : rc;
    if (cut) {
        if (value & (SWITCH2 | LDO2)) return -EBUSY;
    } else if ((value & (SWITCH2 | LDO2 | EITHER_ENABLED)) != (SWITCH2 | EITHER_ENABLED)) {
        return -EIO;
    }
    rc = disabled(CHARGE_ENABLED, 1);
    if (!rc) rc = disabled(GPIO_SELECT, 15);
    if (!rc) rc = disabled(LDO_SELECT, 1);
    return rc;
}
