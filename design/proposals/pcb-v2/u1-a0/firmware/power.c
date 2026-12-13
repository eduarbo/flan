/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <errno.h>
#include "power.h"

/* Nordic nPM1304 PS, MAIN, VBUSIN, BCHARGER, ADC and LDSW registers. */
enum {
    ADC_EVENTS = 0x0002, ADC_CLEAR = 0x0003, VBUS_STATUS = 0x0207,
    CHARGE_ENABLED = 0x0304, CHARGE_DISABLE = 0x0305,
    DISABLE_SET = 0x0306, DISABLE_CLEAR = 0x0307, NTC_COLD_MSB = 0x0310,
    NTC_STATUS = 0x0332, CHARGE_STATUS = 0x0334, CHARGE_ERROR = 0x0336, ERROR_SENSOR = 0x0337,
    VBAT_MEASURE = 0x0500, NTC_MEASURE = 0x0501, ADC_CONFIG = 0x0509,
    NTC_SELECT = 0x050a, AUTO_TIME = 0x050b, AUTO_APPLY = 0x050c,
    VBAT_MSB = 0x0511, NTC_MSB = 0x0512,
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

/* SEMITEC 103JT, R10 = 18070 and R40 = 5811 ohm. 1024*R/(R+10000),
 * rounded inward. Collapse the cool and warm bands. Never enable charging. */
enum { COLD_CODE = 659, HOT_CODE = 377 };

static int thermal_profile(bool program) {
    const uint16_t levels[] = {COLD_CODE, COLD_CODE, HOT_CODE, HOT_CODE};
    int rc = 0;
    if (program) {
        rc = u1_wr(DISABLE_SET, 1);           /* no automatic recharge */
        if (!rc) rc = u1_wr(DISABLE_CLEAR, 2); /* require NTC monitoring */
        if (!rc) rc = u1_wr(NTC_SELECT, 1);    /* 10 kOhm */
    }
    if (!rc) rc = confirm(DISABLE_SET, 3, 1);
    if (!rc) rc = confirm(NTC_SELECT, 3, 1);
    for (int i = 0; i < 4 && !rc; ++i) {
        uint16_t reg = NTC_COLD_MSB + 2 * i;
        uint8_t msb = levels[i] >> 2, lsb = levels[i] & 3;
        if (program) {
            rc = u1_wr(reg, msb);
            if (!rc) rc = u1_wr(reg + 1, lsb);
        }
        if (!rc) rc = confirm(reg, 0xff, msb);
        if (!rc) rc = confirm(reg + 1, 3, lsb);
    }
    /* Hardware timers during charge only. A strobe is required even if the
     * interval already reads back correctly. No MCU wakeup or charge enable. */
    if (!rc && program) rc = u1_wr(AUTO_TIME, 1); /* NTC 64 ms, die 4 ms */
    if (!rc) rc = confirm(AUTO_TIME, 0x0f, 1);
    if (!rc && program) rc = u1_wr(AUTO_APPLY, 1);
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
    if (!rc) rc = thermal_profile(true);
    if (!rc && panel) rc = u1_set_panel(true);
    return rc;
}

/* Only one conversion at a time. Reject old flags and a moving power source. */
static int convert(bool ntc, uint8_t vbus, uint16_t *raw) {
    uint8_t msb, lsb, ready, usb, mask = ntc ? 2 : 1;
    int rc = u1_wr(ADC_CLEAR, mask);
    if (!rc) rc = confirm(ADC_EVENTS, mask, 0);
    if (!rc) rc = u1_wr(ntc ? NTC_MEASURE : VBAT_MEASURE, 1);
    if (rc) return rc;
    for (int attempt = 0; attempt < 10; ++attempt) {
        u1_wait_ms(1);
        rc = u1_rd(ADC_EVENTS, &ready);
        if (rc) return rc;
        if (!(ready & mask)) continue;
        rc = u1_rd(ntc ? NTC_MSB : VBAT_MSB, &msb);
        if (!rc) rc = u1_rd(ADC_LSB, &lsb);
        if (!rc) rc = u1_rd(VBUS_STATUS, &usb);
        if (rc || ((usb ^ vbus) & 1)) return rc ? rc : -EAGAIN;
        *raw = (msb << 2) | ((lsb >> (ntc ? 2 : 0)) & 3);
        return 0;
    }
    return -ETIMEDOUT;
}

static enum u1_thermal classify(uint16_t raw) {
    if (raw <= 1) return U1_NTC_SHORT;
    if (raw >= 1022) return U1_NTC_OPEN;
    if (raw <= HOT_CODE) return U1_NTC_HOT;
    if (raw >= COLD_CODE) return U1_NTC_COLD;
    return U1_NTC_IN_RANGE;
}

int u1_sample(struct u1_sample *out) {
    /* On battery the NTC adds no periodic traffic. On USB keep faults latched. */
    uint16_t raw;
    *out = (struct u1_sample){0};
    int rc = u1_rd(VBUS_STATUS, &out->vbus);
    if (rc) return rc;
    if (out->vbus & 1) {
        rc = confirm(CHARGE_ENABLED, 1, 0);
        if (!rc) rc = thermal_profile(false);
        if (!rc) rc = u1_rd(CHARGE_STATUS, &out->charge);
        if (!rc) rc = u1_rd(CHARGE_ERROR, &out->fault);
        if (!rc) rc = u1_rd(ERROR_SENSOR, &out->fault_sensor);
        if (!rc) rc = u1_rd(NTC_STATUS, &out->ntc);
        if (!rc) rc = convert(true, out->vbus, &out->ntc_raw);
        if (rc) {
            (void)u1_wr(CHARGE_DISABLE, 1);
            return rc;
        }
        out->diagnostics = true;
        out->thermal = classify(out->ntc_raw);
        if (out->thermal != U1_NTC_IN_RANGE) {
            rc = u1_wr(CHARGE_DISABLE, 1);
            if (!rc) rc = confirm(CHARGE_ENABLED, 1, 0);
            return rc ? rc : -ERANGE;
        }
    }
    rc = convert(false, out->vbus, &raw);
    if (rc) return rc;
    int value = (raw * 5000 + 512) / 1024;
    if (!(out->vbus & 1) && (value < 2000 || value > 4400)) return -ERANGE;
    out->mv = value;
    return (out->vbus & 1) ? -ENODATA : 0;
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
