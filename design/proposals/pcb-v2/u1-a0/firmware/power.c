/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <errno.h>
#include "power.h"

/* Nordic nPM1304 PS, MAIN, VBUSIN, BCHARGER, ADC and LDSW registers. */
enum {
    ADC_EVENTS = 0x0002, ADC_CLEAR = 0x0003, VBUS_STATUS = 0x0207,
    CHARGE_ENABLED = 0x0304, CHARGE_DISABLE = 0x0305,
    NTC_STATUS = 0x0332, CHARGE_STATUS = 0x0334, CHARGE_ERROR = 0x0336, ERROR_SENSOR = 0x0337,
    VBAT_MEASURE = 0x0500, ADC_CONFIG = 0x0509, VBAT_MSB = 0x0511,
    ADC_LSB = 0x0515, IBAT_ENABLE = 0x0524,
    DISPLAY_ON = 0x0800, DISPLAY_OFF = 0x0801, AUX_OFF = 0x0803,
    SWITCH_STATUS = 0x0804, DISPLAY_MODE = 0x0808,
};

static int confirm(uint16_t reg, uint8_t mask, uint8_t expected) {
    uint8_t state;
    int rc = u1_rd(reg, &state);
    if (rc) return rc;
    return (state & mask) == expected ? 0 : -EIO;
}

static int switches_off(void) {
    int first = u1_wr(AUX_OFF, 1);
    int second = u1_wr(DISPLAY_OFF, 1);
    if (first || second) return first ? first : second;
    u1_wait_ms(2);
    return confirm(SWITCH_STATUS, 0x0f, 0);
}

int u1_set_panel(bool on) {
    if (!on) return switches_off();
    int rc = confirm(CHARGE_ENABLED, 1, 0);
    if (!rc) rc = u1_wr(DISPLAY_MODE, 0); /* LSIN1 is already regulated. */
    if (!rc) rc = confirm(DISPLAY_MODE, 1, 0);
    if (!rc) rc = u1_wr(DISPLAY_ON, 1);
    if (!rc) {
        u1_wait_ms(10);
        rc = confirm(SWITCH_STATUS, 0x0f, 1);
    }
    if (rc) (void)switches_off();
    return rc;
}

int u1_start(bool panel) {
    /* A CPU restart need not reset the PMIC. No path enables charging or AUX. */
    int rc = u1_wr(CHARGE_DISABLE, 1);
    int off = switches_off();
    if (rc || off) return rc ? rc : off;
    rc = confirm(CHARGE_ENABLED, 1, 0);
    if (!rc) rc = u1_wr(ADC_CONFIG, 0);
    if (!rc) rc = u1_wr(IBAT_ENABLE, 0);
    if (!rc) rc = confirm(ADC_CONFIG, 0xff, 0);
    if (!rc) rc = confirm(IBAT_ENABLE, 1, 0);
    if (!rc && panel) rc = u1_set_panel(true);
    return rc;
}

int u1_sample(struct u1_sample *out) {
    /* Under USB, VBAT is diagnostic only. Bit 0 of BCHGCHARGESTATUS is reserved. */
    uint8_t msb, lsb, ready, usb;
    *out = (struct u1_sample){0};
    int rc = u1_rd(VBUS_STATUS, &out->vbus);
    if (rc) return rc;
    if (out->vbus & 1) {
        rc = u1_rd(CHARGE_STATUS, &out->charge);
        if (!rc) rc = u1_rd(CHARGE_ERROR, &out->fault);
        if (!rc) rc = u1_rd(ERROR_SENSOR, &out->fault_sensor);
        if (!rc) rc = u1_rd(NTC_STATUS, &out->ntc);
        if (rc) return rc;
        out->diagnostics = true;
        rc = confirm(CHARGE_ENABLED, 1, 0);
        if (rc) {
            (void)u1_wr(CHARGE_DISABLE, 1);
            return rc;
        }
    }
    rc = u1_wr(ADC_CLEAR, 1);
    if (!rc) rc = confirm(ADC_EVENTS, 1, 0);
    if (!rc) rc = u1_wr(VBAT_MEASURE, 1);
    if (rc) return rc;
    for (int attempt = 0; attempt < 10; ++attempt) {
        u1_wait_ms(1);
        rc = u1_rd(ADC_EVENTS, &ready);
        if (rc) return rc;
        if (!(ready & 1)) continue;
        rc = u1_rd(VBAT_MSB, &msb);
        if (!rc) rc = u1_rd(ADC_LSB, &lsb);
        if (!rc) rc = u1_rd(VBUS_STATUS, &usb);
        if (rc || ((usb ^ out->vbus) & 1)) return rc ? rc : -EAGAIN;
        int value = (((msb << 2) | (lsb & 3)) * 5000 + 512) / 1024;
        if (usb & 1) {
            out->mv = value;
            return -ENODATA;
        }
        if (value < 2000 || value > 4400) return -ERANGE;
        out->mv = value;
        return 0;
    }
    return -ETIMEDOUT;
}

/* Retain Flan's three observations below 3.3 V. A transition or a gap breaks the run. */
bool u1_low_update(struct u1_low *low, int result, int mv, uint32_t now_ms) {
    if (result || mv < 2000 || mv >= 3300) {
        low->count = 0;
        return false;
    }
    uint32_t delta = now_ms - low->last_ms;
    if (delta > 2 * U1_LOW_INTERVAL_MS) low->count = 0;
    if (!low->count || delta >= U1_LOW_INTERVAL_MS) {
        low->last_ms = now_ms;
        if (low->count < 3) ++low->count;
    }
    return low->count == 3;
}
