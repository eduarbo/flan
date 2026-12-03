/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdint.h>
/* One instance per process/module, matching ZMK's static widget lifetime.
 * The raw panel is 160 x 68, horizontal LSB-first MONO01 (1360 bytes).
 * These entry points are independent of files/UI and can be exported to WebAssembly.
 */
void flan_preview_init(int art);
void flan_preview_state(int battery, int usb, int ble, int profile,
                        int bonded, int connected, int layer, int peripheral);
void flan_preview_wpm(int wpm);
const uint8_t *flan_preview_render(void);
