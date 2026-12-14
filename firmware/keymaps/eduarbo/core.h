// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once
#include <stdbool.h>
#include <stdint.h>

void ek_init(void);
void ek_cancel(void);
void ek_lock_layer(uint8_t layer);
void ek_select_layer(uint8_t layer);
void ek_event(uint16_t code, bool pressed, bool tap, uint32_t now);
void ek_advance(uint32_t now);
uint16_t ek_binding(uint8_t layer, uint8_t position);
uint8_t ek_layer(void);
uint8_t ek_modifiers(void);
uint8_t ek_base(void);
uint8_t ek_oneshot(void);
uint8_t ek_caps_word(void);
uint32_t ek_next_ms(void);
uint32_t ek_layers(void);
// Platform callbacks: encoded USB usage, complete modifier state, and controls.
void ek_output(uint16_t page, uint16_t code, bool pressed, uint8_t mods);
void ek_state_changed(void);
void ek_system(uint16_t code);
