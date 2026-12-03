// SPDX-License-Identifier: GPL-3.0-or-later
#define DT_DRV_COMPAT flan_eduarbo_key
#include <zephyr/device.h>
#include <zephyr/kernel.h>
#include <drivers/behavior.h>
#include <zmk/behavior.h>
#include <zmk/events/keycode_state_changed.h>
#include <zmk/keymap.h>
#include "core.h"
struct ek_config { bool tap; };
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
static bool initialized;
static uint8_t sent_mods;
static int64_t event_time;
static struct k_work_delayable expiry;
void ek_output(uint16_t page, uint16_t code, bool pressed, uint8_t mods) {
 uint8_t removed = sent_mods & ~mods, added = mods & ~sent_mods;
 for(uint8_t i=0;i<8;++i)if(removed & (1u<<i))
  raise_zmk_keycode_state_changed_from_encoded(0xe0+i, false, event_time);
 for(uint8_t i=0;i<8;++i)if(added & (1u<<i))
  raise_zmk_keycode_state_changed_from_encoded(0xe0+i, true, event_time);
 sent_mods = mods;
 if(code)raise_zmk_keycode_state_changed((struct zmk_keycode_state_changed){
  .usage_page=page, .keycode=code, .state=pressed, .timestamp=event_time});
}
void ek_state_changed(void) {
 uint32_t wanted=ek_layers();
 for(uint8_t layer=1;layer<6;++layer) {
  bool on=(wanted&(1u<<layer))!=0;
  if(on!=zmk_keymap_layer_active(layer)) {
   if(on)zmk_keymap_layer_activate(layer);else zmk_keymap_layer_deactivate(layer);
  }
 }
}
// QMK-only debug/EEPROM controls are deliberately absent from this keymap.
void ek_system(uint16_t code) { (void)code; }
// The display, when there is one, shows Caps Word: the core lets it go here with no event.
__weak void flan_display_keys_changed(void) {}
static void expire(struct k_work *work) {
 (void)work;event_time=k_uptime_get();ek_advance((uint32_t)event_time);
 flan_display_keys_changed();
 if(ek_next_ms())k_work_reschedule(&expiry,K_MSEC(ek_next_ms()));
}
#endif
static int event(struct zmk_behavior_binding *binding, struct zmk_behavior_binding_event ev, bool pressed) {
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
 if(!initialized) { k_work_init_delayable(&expiry,expire);ek_init();initialized=true; }
 const struct ek_config *config=zmk_behavior_get_binding(binding->behavior_dev)->config;
 event_time=ev.timestamp;
 ek_event(binding->param1,pressed,config->tap,(uint32_t)event_time);
 if(ek_next_ms())k_work_reschedule(&expiry,K_MSEC(ek_next_ms()));
 else k_work_cancel_delayable(&expiry);
#else
 (void)binding;(void)ev;(void)pressed;
#endif
 return ZMK_BEHAVIOR_OPAQUE;
}
static int pressed(struct zmk_behavior_binding *b, struct zmk_behavior_binding_event e) { return event(b,e,true); }
static int released(struct zmk_behavior_binding *b, struct zmk_behavior_binding_event e) { return event(b,e,false); }
static const struct behavior_driver_api api={.binding_pressed=pressed,.binding_released=released};
#define EK_INST(n) \
 static const struct ek_config config_##n={.tap=DT_INST_PROP(n,tap)}; \
 BEHAVIOR_DT_INST_DEFINE(n,NULL,NULL,NULL,&config_##n,POST_KERNEL,CONFIG_KERNEL_INIT_PRIORITY_DEFAULT,&api);
DT_INST_FOREACH_STATUS_OKAY(EK_INST)
