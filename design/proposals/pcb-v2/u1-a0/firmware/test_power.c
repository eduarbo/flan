/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <assert.h>
#include <errno.h>
#include <stdio.h>
#include <string.h>
#include "power.h"

/* Independent register model for bus faults. This does not model analog behavior. */
static uint8_t regs[0x810];
static unsigned applied, ntc_count, io, fault, elapsed, triggered, turn_on;
static uint16_t ignore;
static uint8_t changed;
static bool dropped, timeout, insert_usb, stuck, forced, latched;

static void reset(void) {
    memset(regs, 0, sizeof(regs));
    regs[0x304] = 1; /* PMIC left in a previous state */
    regs[0x306] = 2;
    regs[0x600] = 5;
    regs[0x60f] = 1;
    regs[0x40e] = 0x88;
    regs[0x415] = 15;
    regs[0x434] = 0xe0;
    ignore = changed = 0;
    regs[0x804] = 0x15;
    regs[0x509] = regs[0x524] = 1;
    regs[0x808] = 1;
    regs[0x50b] = 3;
    applied = ntc_count = 0;
    io = fault = elapsed = triggered = turn_on = 0;
    dropped = timeout = insert_usb = stuck = forced = latched = false;
}

int u1_wr(uint16_t reg, uint8_t value) {
    assert(reg < sizeof(regs));
    if (++io == fault) return -EIO;
    if (reg == ignore) return 0;
    switch (reg) {
    case 0x600: case 0x60f: case 0x40e:
        assert(!value);
        regs[reg] = value;
        break;
    case 0x201: case 0x202:
        assert(value == 1);
        regs[reg] = value;
        break;
    case 0x200:
        assert(value == 1 && regs[0x201] == 1 && regs[0x202] == 1);
        break;
    case 0x407:
        assert(value == 1 && !regs[0x40e]);
        regs[0x434] &= ~0x20;
        if (regs[0x415] & 2) regs[0x434] |= 0x10;
        break;
    case 0x415:
        assert(value == (regs[0x415] & 13));
        regs[reg] = value;
        regs[0x434] &= ~0x10;
        break;
    case 0x305:
        assert(value == 1);
        if (!stuck) regs[0x304] = 0;
        break;
    case 0x306: assert(value == 1); regs[reg] |= value; break;
    case 0x307: assert(value == 2); regs[0x306] &= ~value; break;
    case 0x50a: assert(value == 1); regs[reg] = value; break;
    case 0x50b:
        assert(value == 1 && !regs[0x304]);
        regs[reg] = value;
        break;
    case 0x50c:
        assert(value == 1 && !regs[0x304] && regs[0x50b] == 1);
        applied++;
        break;
    case 0x310: case 0x311: case 0x312: case 0x313:
    case 0x314: case 0x315: case 0x316: case 0x317:
        assert(!regs[0x304]);
        regs[reg] = value;
        break;
    case 0x803: regs[0x804] &= ~12; break;
    case 0x801: regs[0x804] &= ~3; break;
    case 0x808: case 0x509: case 0x524:
        assert(value == 0);
        regs[reg] = value;
        break;
    case 0x800:
        assert(!regs[0x304] && !regs[0x808] && !(regs[0x804] & 12));
        turn_on++;
        if (!dropped) regs[0x804] |= 1;
        break;
    case 0x003:
        assert(value == 1 || value == 2);
        if (!latched) regs[2] &= ~value;
        break;
    case 0x501:
        assert(value == 1 && !(regs[2] & 2) && regs[0x50a] == 1);
        ntc_count++;
        if (!timeout) regs[2] |= 2;
        break;
    case 0x500:
        assert(value == 1 && !(regs[2] & 1));
        ++triggered;
        regs[0x207] ^= changed;
        if (insert_usb) regs[0x207] = 1;
        break;
    default: assert(!"unexpected write, charger enable or AUX enable");
    }
    return 0;
}

int u1_rd(uint16_t reg, uint8_t *out) {
    assert(reg < sizeof(regs));
    if (++io == fault) return -EIO;
    *out = regs[reg];
    if (forced && reg == 0x804) *out |= 4;
    return 0;
}

void u1_wait_ms(unsigned ms) {
    elapsed += ms;
    if (triggered && !timeout) regs[2] |= 1;
}

static void ready(void) {
    reset();
    assert(!u1_start(false));
    assert(!turn_on && !regs[0x304] && !(regs[0x804] & 15));
    assert(!regs[0x600] && !regs[0x60f] && !regs[0x40e]);
    assert(regs[0x415] == 13 && regs[0x434] == 0xc0);
    assert(!regs[0x509] && !regs[0x524]);
    regs[2] = 3; /* stale ready flag */
    assert(applied == 1 && regs[0x50b] == 1);
    assert(regs[0x306] == 1 && regs[0x50a] == 1);
    for (unsigned i = 0; i < 4; ++i) {
        int code = 4 * regs[0x310 + 2*i] + regs[0x311 + 2*i];
        assert(code == (i < 2 ? 659 : 377));
    }
    regs[0x512] = 128;
    regs[0x511] = 0xc2;
    regs[0x515] = 0xfe;
    io = elapsed = 0;
}

int main(void) {
    struct u1_low low = {0};
    assert(!u1_low_update(&low, 0, 3299, 0));
    assert(!u1_low_update(&low, 0, 3299, 1) && low.count == 1);
    assert(!u1_low_update(&low, 0, 3299, 20000));
    assert(!u1_low_update(&low, -ENODATA, 3200, 40000) && !low.count);
    assert(!u1_low_update(&low, 0, 3299, 60000));
    assert(!u1_low_update(&low, 0, 3300, 80000) && !low.count);
    assert(!u1_low_update(&low, 0, 3299, 100000));
    assert(!u1_low_update(&low, 0, 3299, 180000) && low.count == 1);
    assert(!u1_low_update(&low, -EIO, 0, 200000) && !low.count);
    assert(!u1_low_update(&low, 0, 3299, UINT32_MAX - 9000));
    assert(!u1_low_update(&low, 0, 3299, 11000));
    assert(u1_low_update(&low, 0, 3299, 31000));
    reset();
    assert(!u1_start(true));
    assert(turn_on == 1 && (regs[0x804] & 15) == 1);
    unsigned boot_count = io;
    assert(!u1_set_panel(false) && !(regs[0x804] & 15));
    assert(!u1_set_panel(true) && (regs[0x804] & 15) == 1);
    assert(!u1_set_panel(false) && !(regs[0x804] & 15));
    for (unsigned i = 1; i <= boot_count; ++i) {
        reset();
        fault = i;
        assert(u1_start(true) < 0);
        assert(!regs[0x304] && !(regs[0x804] & 15));
        assert(!regs[0x509] && !regs[0x524] && !regs[0x60f]);
        assert((regs[0x434] & 0x74) == 0x40);
        assert(turn_on <= 1);
    }
    const uint16_t skipped[] = {0x600, 0x60f, 0x201, 0x202, 0x40e, 0x407, 0x415};
    for (unsigned i = 0; i < sizeof(skipped)/sizeof(skipped[0]); i++) {
        reset(); ignore = skipped[i];
        assert(u1_start(true) == -EIO && !turn_on);
    }
    reset(); regs[0x434] = 0;
    assert(u1_start(true) == -EIO && !turn_on);
    reset(); regs[0x434] = 0x44;
    assert(u1_start(true) == -EIO && !turn_on);
    reset(); regs[0x434] = 0x40; regs[0x415] = 0;
    assert(!u1_start(false));
    reset(); stuck = true;
    assert(u1_start(true) < 0 && !turn_on);
    assert(io == 10); /* two bounded passes stop at charge readback */
    reset(); forced = true;
    assert(u1_start(true) < 0 && !turn_on);
    reset(); dropped = true;
    assert(u1_start(true) < 0 && !(regs[0x804] & 15));

    struct u1_sample s;
    ready();
    assert(!u1_sample(&s) && s.mv == 3799 && triggered == 1 && !s.diagnostics && !ntc_count);
    assert(io == 8 && applied == 1);
    unsigned measure_count = io;
    for (unsigned i = 1; i <= measure_count; ++i) {
        ready();
        fault = i;
        assert(u1_sample(&s) < 0 && !s.mv);
    }
    ready(); timeout = true;
    assert(u1_sample(&s) == -ETIMEDOUT && elapsed == 10);
    ready(); latched = true;
    assert(u1_sample(&s) < 0 && !triggered);
    ready(); regs[0x207] = 1;
    regs[0x334] = 1; regs[0x336] = 0x20; regs[0x337] = 7; regs[0x332] = 4;
    assert(u1_sample(&s) == -ENODATA && triggered == 1);
    assert(s.diagnostics && s.mv == 3799 && s.charge == 1 && s.fault == 0x20);
    assert(s.fault_sensor == 7 && s.ntc == 4 && regs[0x336] == 0x20);
    assert(s.ntc_raw == 515 && s.thermal == U1_NTC_IN_RANGE && ntc_count == 1);
    unsigned usb_count = io;
    for (unsigned x = 0; x <= 1023; ++x) {
        ready(); regs[0x207] = 1;
        regs[0x512] = x >> 2;
        regs[0x515] = (x & 3) << 2 | 2;
        int result = u1_sample(&s);
        assert(s.ntc_raw == x && regs[0x304] == 0 && ntc_count == 1);
        assert(s.thermal == (x < 2 ? U1_NTC_SHORT : x > 1021 ? U1_NTC_OPEN :
                             x <= 377 ? U1_NTC_HOT : x >= 659 ? U1_NTC_COLD : U1_NTC_IN_RANGE));
        bool valid = x > 377 && x < 659;
        assert(result == (valid ? -ENODATA : -ERANGE) && triggered == (unsigned)valid);
    }
    ready(); regs[0x207] = 1; latched = true;
    assert(u1_sample(&s) == -EIO && !ntc_count && s.thermal == U1_NTC_UNKNOWN);
    ready(); regs[0x207] = 1; timeout = true;
    assert(u1_sample(&s) == -ETIMEDOUT && elapsed == 10 && !triggered);
    for (unsigned i = 0; i < 11; ++i) {
        ready(); regs[0x207] = 1;
        regs[i < 8 ? 0x310+i : i == 8 ? 0x306 : i == 9 ? 0x50a : 0x50b] ^= 1;
        assert(u1_sample(&s) == -EIO && !ntc_count && !regs[0x304]);
    }
    for (unsigned i = 1; i <= usb_count; ++i) {
        ready(); regs[0x207] = 1; fault = i;
        assert(u1_sample(&s) == -EIO && !s.mv);
    }
    for (unsigned i = 0; i <= 4; ++i) {
        ready(); regs[0x207] = 1; regs[0x304] = 1; fault = i;
        assert(u1_sample(&s) == -EIO && !regs[0x304] && !triggered);
    }
    ready(); regs[0x207] = 5; regs[0x304] = 1; stuck = true;
    assert(u1_sample(&s) == -EIO && io == 5 && !triggered);
    for (int bit = 1; bit <= 32; bit <<= 1) {
        ready(); changed = bit;
        assert(u1_sample(&s) == -EAGAIN && !s.mv);
    }
    const uint8_t faults[] = {3, 4, 5, 9, 17, 32};
    for (unsigned i = 0; i < sizeof(faults); ++i) {
        ready(); regs[0x207] = faults[i];
        assert(u1_sample(&s) == -EAGAIN && !s.mv && !triggered && !ntc_count);
    }
    ready(); regs[0x207] = 8;
    assert(!u1_sample(&s) && s.mv == 3799);
    ready(); regs[0x207] = 33;
    assert(u1_sample(&s) == -ENODATA && s.diagnostics);
    ready(); insert_usb = true;
    assert(u1_sample(&s) == -EAGAIN && triggered == 1 && !s.mv);
    ready(); regs[0x511] = 0;
    assert(u1_sample(&s) == -ERANGE && !s.mv);
    ready(); regs[0x511] = 255;
    assert(u1_sample(&s) == -ERANGE && !s.mv);
    printf("Power logic OK: %u boot + %u battery + %u USB faults, 1024 NTC codes, idle and stale ADC\n",
           boot_count, measure_count, usb_count);
    return 0;
}
