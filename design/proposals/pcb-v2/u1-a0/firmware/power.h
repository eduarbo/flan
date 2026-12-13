/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdint.h>
#include <stdbool.h>

/* Each write is one byte at a 16-bit nPM1304 address, MSB first. */
int u1_rd(uint16_t reg, uint8_t *value);
int u1_wr(uint16_t reg, uint8_t value);
void u1_wait_ms(unsigned ms);
int u1_start(bool panel);
int u1_set_panel(bool on);
struct u1_sample {
    int mv;
    uint8_t vbus, charge, fault, fault_sensor, ntc;
    bool diagnostics;
};
int u1_sample(struct u1_sample *out);
int u1_panel_power(bool on);
int u1_last_mv(void);
struct u1_low {
    uint32_t last_ms;
    unsigned count;
};
#define U1_LOW_INTERVAL_MS 20000u
bool u1_low_update(struct u1_low *low, int result, int mv, uint32_t now_ms);
