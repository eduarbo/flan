// SPDX-License-Identifier: GPL-3.0-or-later
#include <assert.h>
#include <stdio.h>
#define QMK_KEYBOARD_H "compat.h"
#include "upstream/eduarbo.h"

static uint16_t last_key, last_page;
static uint8_t last_mods;
static unsigned events;
void ek_output(uint16_t page, uint16_t code, bool pressed, uint8_t mods) {
 if(code && pressed) { last_key=code; last_page=page; last_mods=mods; ++events; }
}
void ek_state_changed(void) {}
void ek_system(uint16_t code) { (void)code; }
static uint32_t time_ms;
static uint16_t held[36];
static uint16_t resolve(unsigned p) {
 for(int l=5;l>=0;--l)if(ek_layers()&(1u<<l)) {
  uint16_t k=ek_binding(l,p);if(k!=KC_TRNS)return k;
 }
 return KC_NO;
}
static void hold(unsigned p) { held[p]=resolve(p); ek_event(held[p],true,false,time_ms+=300); }
static void release(unsigned p) { ek_event(held[p],false,false,time_ms+=10); }
static void tap(unsigned p) {
 uint16_t k=resolve(p);bool dual=k>=QK_MOD_TAP&&k<=QK_LAYER_TAP_MAX;
 ek_event(k,true,dual,time_ms+=10);ek_event(k,false,dual,time_ms+=20);
}
static void reset(void) { ek_init();last_key=last_page=last_mods=0; }
int main(void) {
 reset();tap(35);assert(last_key==KC_F16 && last_mods==0);
 hold(31);tap(10);assert(last_key==KC_A && last_mods==2);release(31);assert(!ek_modifiers());
 for(unsigned reverse=0;reverse<2;++reverse) {
  reset();hold(31);ek_event(KC_LSFT,true,false,time_ms+=10);
  if(reverse)ek_event(KC_LSFT,false,false,time_ms+=10);else release(31);
  assert(ek_modifiers()==2);
  if(reverse)release(31);else ek_event(KC_LSFT,false,false,time_ms+=10);
  assert(!ek_modifiers());
 }
 reset();hold(34);tap(16);assert(last_key==KC_DOWN);tap(10);assert(last_key==KC_E&&last_mods==4);
 tap(32);assert(last_key==KC_ENT&&last_mods==8);release(34);assert(!ek_modifiers());
 for(unsigned reverse=0;reverse<2;++reverse) {
  reset();hold(30);hold(34);assert(ek_modifiers()==0x2d);tap(13);assert(last_key==KC_F&&last_mods==0x2d);
  release(reverse?30:34);assert(ek_modifiers()==(reverse?0:0x0d));release(reverse?34:30);assert(!ek_modifiers());
 }
 for(unsigned thumb=31;thumb<=35;thumb+=4)for(unsigned reverse=0;reverse<2;++reverse) {
  reset();hold(30);hold(thumb);assert(ek_layer()==_FKEYS);tap(17);assert(last_page==12&&last_key==0xe2&&last_mods==0);
  release(reverse?30:thumb);release(reverse?thumb:30);assert(!ek_modifiers()&&ek_layer()==_BASE_MAC);
 }
 reset();hold(30);tap(12);assert(last_key==KC_LBRC&&last_mods==8);release(30);assert(!ek_modifiers());
 reset();hold(30);tap(35);release(30);assert(ek_oneshot()==16);tap(6);assert(last_key==KC_U&&last_mods==16);assert(!ek_modifiers());
 reset();hold(30);tap(35);release(30);ek_advance(time_ms+3001);assert(!ek_modifiers());
 reset();hold(30);hold(32);assert(ek_layer()==_ADJUST);tap(17);release(32);release(30);assert(ek_base()==_BASE&&!ek_modifiers());
 hold(32);tap(10);assert(last_mods==16);release(32);
 reset();hold(34);tap(20);release(34);assert(ek_caps_word());tap(10);assert(last_mods==2);tap(31);assert(!ek_caps_word());
 reset();hold(34);tap(20);release(34);ek_advance(time_ms+5001);assert(!ek_caps_word());
 reset();ek_event(G(KC_A),true,false,time_ms+=10);assert(last_key==KC_A&&last_mods==8);
 ek_event(KC_LGUI,true,false,time_ms+=10);ek_event(G(KC_A),false,false,time_ms+=10);assert(ek_modifiers()==8);
 ek_event(KC_LGUI,false,false,time_ms+=10);assert(!ek_modifiers());
 ek_event(QK_MOMENTARY|4,true,false,time_ms+=10);assert(ek_layer()==4);
 ek_event(QK_MOMENTARY|4,false,false,time_ms+=10);assert(ek_layer()==0);
 printf("Eduardo userspace: gestures, both release orders, accents, media, OS switch, one-shots, Caps Word; %u HID presses\n",events);
}
