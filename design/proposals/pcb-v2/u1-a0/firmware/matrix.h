/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
/* Give the matrix compiler visibility into the same ZMK GPIO and debounce
 * functions used by other drivers. Keep their public symbols untouched. */
#define kscan_gpio_pin_get u1_read_gpio
#define kscan_gpio_list_sort_by_port u1_sort_ports
#define zmk_debounce_update u1_update_key
#define zmk_debounce_is_active u1_key_active
#define zmk_debounce_is_pressed u1_key_pressed
#define zmk_debounce_get_changed u1_key_changed
#include "drivers/kscan/kscan_gpio.h"
#include <zmk/debounce.h>

extern inline __attribute__((always_inline)) int
u1_read_gpio(const struct kscan_gpio *, struct kscan_gpio_port_state *);
extern inline __attribute__((always_inline)) void
u1_update_key(struct zmk_debounce_state *, bool, int, const struct zmk_debounce_config *);
#include "drivers/kscan/kscan_gpio.c"
#include "lib/zmk_debounce/debounce.c"

/* ZMK integrates only transitions. A matching, already settled sample only
 * clears the pending edge. */
static inline __attribute__((always_inline)) void
u1_debounce(struct zmk_debounce_state *s, bool active, int dt,
            const struct zmk_debounce_config *config) {
    if (!s->counter && s->pressed == active) {
        s->changed = false;
        return;
    }
    u1_update_key(s, active, dt, config);
}
#undef zmk_debounce_update
#define zmk_debounce_update u1_debounce
