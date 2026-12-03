/* SPDX-License-Identifier: GPL-3.0-or-later */
#define DT_DRV_COMPAT flan_game_control
#include <zephyr/device.h>
#include <zephyr/kernel.h>
#include "game_zmk.h"

/* Compiled whenever FLAN_DISPLAY is on, even when the keymap has no gctl node. */
#if DT_HAS_COMPAT_STATUS_OKAY(flan_game_control)
static struct flan_game_capture capture;
bool flan_game_control_peek(struct flan_game_control_event *out){
    unsigned key=irq_lock();bool found=flan_game_capture_peek(&capture,out);irq_unlock(key);return found;
}
bool flan_game_control_pop(const struct flan_game_control_event *expected){
    unsigned key=irq_lock();bool removed=flan_game_capture_pop(&capture,expected);irq_unlock(key);return removed;
}
bool flan_game_control_overflow(void){
    unsigned key=irq_lock();bool fault=capture.fault!=0;irq_unlock(key);return fault;
}
uint8_t flan_game_control_faults(void){
    unsigned key=irq_lock();uint8_t fault=capture.fault;irq_unlock(key);return fault;
}
uint16_t flan_game_control_held(void){
    unsigned key=irq_lock();uint16_t held=capture.held;irq_unlock(key);return held;
}
void flan_game_control_reset_held(void){
    unsigned key=irq_lock();flan_game_capture_reset_held(&capture,k_uptime_get_32());irq_unlock(key);
}

#include <drivers/behavior.h>
#include <zmk/behavior.h>
#include "theme.h"

/* Wake the display owner after the ISR-safe mailbox operation; never touch LVGL/game state here. */
static void wake_display(struct k_work *work){(void)work;flan_display_changed();}
static K_WORK_DEFINE(wake_work,wake_display);
static int edge(struct zmk_behavior_binding *binding,struct zmk_behavior_binding_event event,bool down){
    unsigned key=irq_lock();
    enum flan_game_capture_result result=flan_game_capture_edge(&capture,event.position,binding->param1,down,k_uptime_get_32());
    irq_unlock(key);
    if((result==FLAN_GCTL_QUEUED||result==FLAN_GCTL_FAULT)&&k_work_submit(&wake_work)<0){
        key=irq_lock();flan_game_capture_fail(&capture,FLAN_GCTL_WAKE_FAILED);irq_unlock(key);
    }
    return ZMK_BEHAVIOR_OPAQUE;
}
static int pressed(struct zmk_behavior_binding *binding,struct zmk_behavior_binding_event event){return edge(binding,event,true);}
static int released(struct zmk_behavior_binding *binding,struct zmk_behavior_binding_event event){return edge(binding,event,false);}
/* ZMK forwards both down and up; each half captures its local receipt time. The display owner
 * discards this peripheral mailbox in combo replica mode. A right-only game is a local authority. */
static const struct behavior_driver_api api={.locality=BEHAVIOR_LOCALITY_GLOBAL,.binding_pressed=pressed,.binding_released=released};
#define FLAN_GAME_CONTROL_DEFINE(n) BEHAVIOR_DT_INST_DEFINE(n,NULL,NULL,NULL,NULL,POST_KERNEL,CONFIG_KERNEL_INIT_PRIORITY_DEFAULT,&api);
DT_INST_FOREACH_STATUS_OKAY(FLAN_GAME_CONTROL_DEFINE)
#else
bool flan_game_control_peek(struct flan_game_control_event *out) { (void)out;return false; }
bool flan_game_control_pop(const struct flan_game_control_event *event) { (void)event;return false; }
bool flan_game_control_overflow(void) { return false; }
uint8_t flan_game_control_faults(void) { return 0; }
uint16_t flan_game_control_held(void) { return 0; }
void flan_game_control_reset_held(void) {}
#endif
