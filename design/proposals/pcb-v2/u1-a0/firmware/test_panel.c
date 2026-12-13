/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <stdio.h>
#include <assert.h>
#include "power.h"
#include "panel_state.h"

static bool rail = true, spi_active = true;
static int spi_fail, cut_fail, enable_fail, resume_fail, cuts, enables;
static int panel_spi(bool on) {
    if (on) {
        assert(rail);
        if (resume_fail) return -EIO;
    } else if (spi_fail > 0) {
        --spi_fail;
        return -EIO;
    }
    spi_active = on;
    return 0;
}
int u1_panel_power(bool on) {
    assert(!spi_active);
    if (on) {
        enables++;
        rail = true; /* power may change even if the readback fails */
        return enable_fail ? -EIO : 0;
    }
    cuts++;
    if (cut_fail > 0) {
        --cut_fail;
        return -EIO;
    }
    rail = false;
    return 0;
}
int main(void) {
    enum panel_state state = ONLINE;
    assert(!u1_start_panel(&state) && !enables);
    spi_fail = 3;
    assert(u1_stop_panel(&state) && !cuts && state == UNCERTAIN && spi_active);
    cut_fail = 6;
    assert(u1_stop_panel(&state) && cuts == 3 && rail && state == UNCERTAIN);
    assert(u1_start_panel(&state) && cuts == 6 && !enables && state == UNCERTAIN);
    spi_fail = cut_fail = 1;
    assert(!u1_stop_panel(&state) && cuts == 8 && !rail && state == OFF);
    assert(!u1_stop_panel(&state) && cuts == 8);
    enable_fail = 1;
    assert(u1_start_panel(&state) && !rail && state == OFF);
    enable_fail = 0;
    resume_fail = 1;
    cut_fail = 3;
    assert(u1_start_panel(&state) && rail && !spi_active && state == UNCERTAIN);
    resume_fail = 0;
    assert(!u1_start_panel(&state) && rail && spi_active && state == ONLINE);
    assert(!u1_stop_panel(&state) && !spi_active && !rail && state == OFF);
    puts("Panel OK: SPI, rail, retry limits, rollback and recovery");
}
