/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdbool.h>
#include <errno.h>

enum panel_state { OFF, ONLINE, UNCERTAIN };

/* Caller serializes SPI and power transitions with display writes. */
static int panel_spi(bool on);
static int u1_stop_panel(enum panel_state *state) {
    if (*state == OFF) return 0;
    *state = UNCERTAIN;
    int rc = -EIO;
    for (int attempt = 0; attempt < 3; ++attempt) {
        rc = panel_spi(false);
        if (!rc) rc = u1_panel_power(false);
        if (!rc) {
            *state = OFF;
            break;
        }
    }
    return rc;
}

static int u1_start_panel(enum panel_state *state) {
    if (*state == ONLINE) return 0;
    int rc = u1_stop_panel(state);
    if (rc) return rc;
    *state = UNCERTAIN;
    rc = u1_panel_power(true);
    if (!rc) rc = panel_spi(true);
    if (!rc) *state = ONLINE;
    else (void)u1_stop_panel(state);
    return rc;
}
