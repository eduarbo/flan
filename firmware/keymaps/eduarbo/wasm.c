// SPDX-License-Identifier: GPL-3.0-or-later
#include "core.h"
static uint32_t action, action_mods, generation;
void ek_output(uint16_t page, uint16_t code, bool pressed, uint8_t mods) {
 if(code && pressed) { action=((uint32_t)page<<16)|code;action_mods=mods;++generation; }
}
void ek_state_changed(void) {}
void ek_system(uint16_t code) { action=code;action_mods=0;++generation; }
uint32_t ek_action(void) { return action; }
uint32_t ek_action_mods(void) { return action_mods; }
uint32_t ek_generation(void) { return generation; }
