// SPDX-License-Identifier: GPL-3.0-or-later
// The custom gestures are the original QMK userspace, shared by ZMK and Wasm.
#define QMK_KEYBOARD_H "compat.h"
#define CAPS_WORD_ENABLE
#include "upstream/eduarbo.h"
#include <string.h>

uint32_t default_layer_state = 1, layer_state;
static uint32_t lock_mask;
static uint32_t clock_ms, oneshot_ms, caps_ms;
static uint8_t real_mods, weak_mods, oneshot_mods;
static uint8_t mod_owners[8];
static uint16_t oneshot_key;
static bool caps_word;
static const uint16_t bindings[6][36] = {
 [_BASE_MAC] = {_________________QWERTY_L1_________________, _________________QWERTY_R1_________________,
  _________________QWERTY_L2_________________, _________________QWERTY_R2_________________,
  _________________QWERTY_L3_________________, _________________QWERTY_R3_________________,
  _____BASE_MAC_MODS_L_____, _____BASE_MAC_MODS_R_____},
 [_BASE] = {_________________QWERTY_L1_________________, _________________QWERTY_R1_________________,
  _________________QWERTY_L2_________________, _________________QWERTY_R2_________________,
  _________________QWERTY_L3_________________, _________________QWERTY_R3_________________,
  _______BASE_MODS_L_______, _______BASE_MODS_R_______},
 [_SYMBOLS] = {_________________SYMBOLS_L1________________, _________________SYMBOLS_R1________________,
  _________________SYMBOLS_L2________________, _________________SYMBOLS_R2________________,
  _________________SYMBOLS_L3________________, _________________SYMBOLS_R3________________,
  ______SYMBOLS_MODS_L_____, ______SYMBOLS_MODS_R_____},
 [_FKEYS] = {_________________F_KEYS_L1_________________, _________________F_KEYS_R1_________________,
  _________________F_KEYS_L2_________________, _________________F_KEYS_R2_________________,
  _________________F_KEYS_L3_________________, _________________F_KEYS_R3_________________,
  ______F_KEYS_MODS_L______, ______F_KEYS_MODS_R______},
 [_ADJUST] = {_________________ADJUST_L1_________________, _________________ADJUST_R1_________________,
  _________________ADJUST_L2_________________, _________________ADJUST_R2_________________,
  _________________ADJUST_L3_________________, _________________ADJUST_R3_________________,
  ______ADJUST_MODS_L______, ______ADJUST_MODS_R______},
 [_GAMEPAD] = {_________________GAMEPAD_L1________________, _________________GAMEPAD_R1________________,
  _________________GAMEPAD_L2________________, _________________GAMEPAD_R2________________,
  _________________GAMEPAD_L3________________, _________________GAMEPAD_R3________________,
  ______GAMEPAD_MODS_L_____, ______GAMEPAD_MODS_R_____},
};
uint16_t ek_binding(uint8_t layer, uint8_t position) { return layer < 6 && position < 36 ? bindings[layer][position] : KC_NO; }
uint8_t get_highest_layer(uint32_t state) { uint8_t n = 0; while (state >>= 1) ++n; return n; }
uint8_t ek_layer(void) { return get_highest_layer(ek_layers()); }
uint8_t ek_base(void) { return get_highest_layer(default_layer_state); }
uint32_t ek_layers(void) { return default_layer_state | layer_state | lock_mask; }
void ek_lock_layer(uint8_t layer) {
 lock_mask = layer && layer < 6 ? 1u << layer : 0;
 ek_state_changed();
}
uint8_t ek_modifiers(void) { return real_mods | weak_mods | oneshot_mods; }
uint8_t ek_oneshot(void) { return oneshot_mods; }
uint8_t ek_caps_word(void) { return caps_word; }
uint32_t ek_next_ms(void) {
 uint32_t one = !oneshot_mods || oneshot_key ? 0 : 3000 - (uint32_t)(clock_ms - oneshot_ms);
 uint32_t caps = caps_word ? 5000 - (uint32_t)(clock_ms - caps_ms) : 0;
 return !one ? caps : !caps || one < caps ? one : caps;
}
void set_single_default_layer(uint8_t layer) { default_layer_state = 1u << layer; }
void layer_on(uint8_t layer) { layer_state |= 1u << layer; }
void layer_off(uint8_t layer) { layer_state &= ~(1u << layer); }
uint8_t get_mods(void) { return real_mods; }
void set_mods(uint8_t mods) { real_mods = mods; }
void register_mods(uint8_t mods) {
 for(unsigned i=0;i<8;++i)if(mods&(1u<<i)) { if(mod_owners[i]<255)++mod_owners[i];real_mods|=1u<<i; }
 send_keyboard_report();
}
void unregister_mods(uint8_t mods) {
 for(unsigned i=0;i<8;++i)if(mods&(1u<<i)) { if(mod_owners[i])--mod_owners[i];if(!mod_owners[i])real_mods&=~(1u<<i); }
 send_keyboard_report();
}
uint8_t get_weak_mods(void) { return weak_mods; }
void set_weak_mods(uint8_t mods) { weak_mods = mods; }
void add_weak_mods(uint8_t mods) { weak_mods |= mods; }
uint8_t get_oneshot_mods(void) { return oneshot_mods; }
void set_oneshot_mods(uint8_t mods) { oneshot_mods = mods; oneshot_ms = clock_ms; oneshot_key = 0; }
void clear_oneshot_mods(void) { oneshot_mods = 0; oneshot_key = 0; }
bool has_oneshot_mods_timed_out(void) { return (uint32_t)(clock_ms - oneshot_ms) >= 3000; }
void send_keyboard_report(void) { ek_output(7, 0, false, ek_modifiers()); }
static uint8_t unpack_mods(uint16_t value) { return value & 16 ? (value & 15) << 4 : value & 15; }
static uint16_t consumer(uint16_t key) {
 switch(key) {
  case KC_VOLU: return 0xe9; case KC_VOLD: return 0xea; case KC_MUTE: return 0xe2;
  case KC_MPLY: return 0xcd; case KC_MRWD: return 0xb4; case KC_MFFD: return 0xb3;
  case KC_BRID: return 0x70; case KC_BRIU: return 0x6f; case KC_MCTL: return 0x29f;
  default: return 0;
 }
}
static void key(uint16_t code, bool pressed) {
 if(code >= KC_LCTL && code <= KC_RGUI) {
  if(pressed)register_mods(MOD_BIT(code)); else unregister_mods(MOD_BIT(code)); return;
 }
 if(code <= KC_TRNS)return;
 uint16_t usage = consumer(code);
 if(usage) ek_output(12, usage, pressed, ek_modifiers());
 else if(code <= 255) ek_output(7, code, pressed, ek_modifiers());
}
void register_code(uint16_t code) { key(code, true); }
void unregister_code(uint16_t code) { key(code, false); }
void tap_code(uint16_t code) { register_code(code); unregister_code(code); }
void tap_code16(uint16_t code) {
 uint8_t saved = weak_mods;
 if(code >= QK_MODS && code <= QK_MODS_MAX) { weak_mods |= unpack_mods(code >> 8); code &= 255; }
 tap_code(code); weak_mods = saved; send_keyboard_report();
}

#include "upstream/process_records.c"
#include "upstream/eduarbo.c"

static void standard_key(uint16_t code, bool pressed) {
 if(pressed) {
  weak_mods = 0;
  if(caps_word)caps_word = caps_word_press_user(code);
  if(oneshot_mods && !oneshot_key && code < KC_LCTL)oneshot_key = code;
 }
 key(code, pressed);
 if(!pressed) { weak_mods = 0; if(oneshot_key == code)clear_oneshot_mods(); send_keyboard_report(); }
}

void ek_advance(uint32_t now) {
 clock_ms = now;
 if(oneshot_mods && !oneshot_key && has_oneshot_mods_timed_out()) { clear_oneshot_mods(); send_keyboard_report(); ek_state_changed(); }
 if(caps_word && (uint32_t)(clock_ms-caps_ms)>=5000) { caps_word=false;ek_state_changed(); }
}
void ek_event(uint16_t code, bool pressed, bool tap, uint32_t now) {
 ek_advance(now);
 if(pressed)caps_ms=now;
 keyrecord_t record = {.event.pressed = pressed, .tap.count = tap};
 bool pass = process_record_user(code, &record);
 if(pass) {
  if(code >= QK_MOD_TAP && code <= QK_MOD_TAP_MAX) {
   if(tap) standard_key(code & 255, pressed);
   else if(pressed)register_mods(unpack_mods(code >> 8)); else unregister_mods(unpack_mods(code >> 8));
  } else if(code >= QK_LAYER_TAP && code <= QK_LAYER_TAP_MAX) {
   if(tap)standard_key(code & 255, pressed);
   else if(pressed)layer_on((code >> 8) & 15); else layer_off((code >> 8) & 15);
  } else if(code >= QK_MODS && code <= QK_MODS_MAX) {
   uint8_t mods=unpack_mods(code >> 8);
   if(pressed)register_mods(mods);
   standard_key(code & 255,pressed);
   if(!pressed)unregister_mods(mods);
  } else if(code >= QK_MOMENTARY && code <= QK_MOMENTARY_MAX) {
   if(pressed)layer_on(code & 31);else layer_off(code & 31);
  } else if(code >= QK_TOGGLE_LAYER && code <= QK_TOGGLE_LAYER_MAX) {
   if(pressed)layer_state ^= 1u << (code & 31);
  } else if(code == CW_TOGG) { if(pressed)caps_word = !caps_word;
  } else if(code == QK_BOOT || code == QK_RBT || code == EE_CLR || code == DB_TOGG) {
   if(pressed)ek_system(code);
  } else {
   standard_key(code, pressed);
  }
 }
 ek_state_changed();
}
void ek_init(void) {
 clock_ms = oneshot_ms = caps_ms = 0; real_mods = weak_mods = oneshot_mods = 0; oneshot_key = 0; caps_word = false;
 memset(mod_owners,0,sizeof(mod_owners));
 lock_mask = layer_state = 0; keyboard_post_init_user();
 super_key_held = symbols_key_held = space_key_held = right_fn_key_held = false;
 super_event_owned = symbols_event_owned = space_event_owned = right_fn_event_owned = false;
 gamepad_fkeys_active = escape_fkeys_active = gamepad_alt_fkeys_active = false;
 fkeys_owners = 0; fkeys_was_preexisting = false; gamepad_alt_fkeys_restore_mod = 0;
 memset(&hyper_state, 0, sizeof(hyper_state)); memset(&super_fn_state, 0, sizeof(super_fn_state));
 ek_state_changed();
}
void ek_cancel(void) {
 uint32_t base=default_layer_state,game=layer_state&(1u<<_GAMEPAD);
 ek_init();default_layer_state=base;layer_state=game;send_keyboard_report();ek_state_changed();
}
void ek_select_layer(uint8_t layer) { lock_mask=0; layer_state=layer>1 && layer<6 ? 1u<<layer : 0; if(layer<2)default_layer_state=1u<<layer;ek_state_changed(); }
