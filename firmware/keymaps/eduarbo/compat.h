// SPDX-License-Identifier: GPL-3.0-or-later
// Only the QMK userspace API used by the pinned Eduardo layout.
#pragma once
#include "core.h"
#include "qmk/keycodes.h"
#include "qmk/modifiers.h"
#define SAFE_RANGE QK_USER
#define MOD_BIT(k) (1u << ((k) & 7))
#define MT(mod,k) (QK_MOD_TAP | (((mod) & 31) << 8) | ((k) & 255))
#define LT(layer,k) (QK_LAYER_TAP | (((layer) & 15) << 8) | ((k) & 255))
#define TG(layer) (QK_TOGGLE_LAYER | ((layer) & 31))
#define C(k) (0x0100 | (k))
#define S(k) (0x0200 | (k))
#define A(k) (0x0400 | (k))
#define G(k) (0x0800 | (k))
#define KC_TILD S(KC_GRV)
#define KC_UNDS S(KC_MINS)
#define KC_DQT S(KC_QUOT)
#define KC_COLN S(KC_SCLN)
#define _______ KC_TRNS
#define XXXXXXX KC_NO
// A latched Symbols layer still gives Space and Enter their shifted actions.
// Chord ownership (Adjust and F-keys) remains tied to physical holds.
#define IS_LAYER_ON(n) (((layer_state | ((n) == _SYMBOLS ? lock_mask : 0)) & (1u << (n))) != 0)
typedef struct { struct { bool pressed; } event; struct { uint8_t count; } tap; } keyrecord_t;
extern uint32_t default_layer_state, layer_state;
uint8_t get_highest_layer(uint32_t state);
void set_single_default_layer(uint8_t layer);
void layer_on(uint8_t layer);
void layer_off(uint8_t layer);
uint8_t get_mods(void);
void set_mods(uint8_t mods);
void register_mods(uint8_t mods);
void unregister_mods(uint8_t mods);
uint8_t get_weak_mods(void);
void set_weak_mods(uint8_t mods);
void add_weak_mods(uint8_t mods);
uint8_t get_oneshot_mods(void);
void set_oneshot_mods(uint8_t mods);
void clear_oneshot_mods(void);
bool has_oneshot_mods_timed_out(void);
void send_keyboard_report(void);
void register_code(uint16_t code);
void unregister_code(uint16_t code);
void tap_code(uint16_t code);
void tap_code16(uint16_t code);
