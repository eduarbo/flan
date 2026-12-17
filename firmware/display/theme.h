/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdbool.h>
#include <stdint.h>

/* Parameter of the flan,display-theme binding. A split runs it on both halves. */
enum flan_theme_target { FLAN_THEME_LEFT, FLAN_THEME_RIGHT, FLAN_THEME_BOTH };
static inline bool flan_theme_applies(uint32_t target, bool peripheral) {
    return target == FLAN_THEME_BOTH || target == (peripheral ? FLAN_THEME_RIGHT : FLAN_THEME_LEFT);
}
/* Stored byte: bit 0 is the chosen theme, bit 1 the compiled default it was toggled
 * from. Firmware built with the other default starts from its own choice again. */
static inline uint8_t flan_theme_pack(bool dark, bool compiled) { return (uint8_t)(dark | compiled << 1); }
static inline bool flan_theme_unpack(uint8_t stored, bool compiled, bool *dark) {
    if (stored > 3 || (stored >> 1) != compiled) return false;
    *dark = stored & 1;
    return true;
}
/* The design key moves a half to the next design. Stored: the chosen design in the low byte, the
 * compiled one it was changed from in the high. Firmware built with another design starts from its
 * own again. Slot 32 uses the extended split encoding in duo.h. */
#define FLAN_DESIGNS 33
#define FLAN_ACTIVE_DESIGNS 0x1fff9ffffULL
static inline bool flan_design_exists(unsigned id) { return id < FLAN_DESIGNS && (FLAN_ACTIVE_DESIGNS & (1ULL << id)); }
static inline uint8_t flan_design_cycle(uint8_t design,uint64_t mask,bool previous) {
    for(unsigned i=0;i<FLAN_DESIGNS;++i){design=(design+(previous?FLAN_DESIGNS-1:1))%FLAN_DESIGNS;if(mask&(1ULL<<design))return design;}
    return design;
}
static inline uint8_t flan_design_next(uint8_t design) { return flan_design_cycle(design,FLAN_ACTIVE_DESIGNS,false); }
/* With matching playlists a joint shortcut selects one destination, even
 * after a one-sided step. Deliberately different presets keep their offset. */
static inline void flan_design_step(uint8_t *left, uint8_t *right, uint32_t key,
                                   uint64_t left_mask, uint64_t right_mask, bool same_start) {
    unsigned target = key & 3u;
    bool previous = key & 4u;
    if (flan_theme_applies(target, false))
        *left = flan_design_cycle(*left, left_mask, previous);
    if (flan_theme_applies(target, true))
        *right = target == FLAN_THEME_BOTH && same_start && left_mask == right_mask
                   ? *left : flan_design_cycle(*right, right_mask, previous);
}
static inline uint16_t flan_design_pack(uint8_t design, uint8_t compiled) { return (uint16_t)(design | compiled << 8); }
static inline bool flan_design_unpack(uint16_t stored, uint8_t compiled, uint8_t *design) {
    if (!flan_design_exists(stored & 255) || (stored >> 8) != compiled) return false;
    *design = stored & 255;
    return true;
}
/* A choice stored by firmware of fifteen designs, a nibble each: kept when it still applies. */
static inline bool flan_design_unpack_old(uint8_t stored, uint8_t compiled, uint8_t *design) {
    return flan_design_unpack((uint16_t)((stored & 15) | (stored >> 4) << 8), compiled, design);
}
#ifdef __ZEPHYR__
#include <zephyr/devicetree.h>
#include <zephyr/sys/util.h>
/* The automaton's world in flash (life_zmk.c): begun from on the display's thread, kept after a delay. */
#if IS_ENABLED(CONFIG_FLAN_DISPLAY_LIFE_KEPT)
void flan_life_restore(void);
void flan_life_keep(uint32_t delay_ms);
#else
static inline void flan_life_restore(void) {}
static inline void flan_life_keep(uint32_t delay_ms) { (void)delay_ms; }
#endif
/* A key or a message from the other half asks for a redraw through the same listener. */
#if IS_ENABLED(CONFIG_FLAN_DISPLAY_PET_KEPT)
void flan_pet_tick(uint32_t now, bool powered, bool active);
unsigned flan_pet_stage(void);
void flan_pet_keep(uint32_t delay_ms);
#else
static inline void flan_pet_tick(uint32_t now, bool powered, bool active) { (void)now; (void)powered; (void)active; }
static inline unsigned flan_pet_stage(void) { return 0; }
static inline void flan_pet_keep(uint32_t delay_ms) { (void)delay_ms; }
#endif
void flan_display_changed(void);
#if IS_ENABLED(CONFIG_FLAN_DISPLAY_THEME_TOGGLE)
bool flan_theme_dark(void);
#else
static inline bool flan_theme_dark(void) { return IS_ENABLED(CONFIG_FLAN_DISPLAY_DARK); }
#endif
#if IS_ENABLED(CONFIG_FLAN_DISPLAY_DESIGN_KEY)
uint8_t flan_design_current(void);
#else
static inline uint8_t flan_design_current(void) { return CONFIG_FLAN_DISPLAY_DESIGN; }
#endif
/* What the half's cell watch found (cell.h, cell_zmk.c). */
#if DT_HAS_CHOSEN(zmk_battery) && IS_ENABLED(CONFIG_ZMK_PM)
#define FLAN_CELL_WATCHED 1
uint8_t flan_cell_state(void);
/* The cell's voltage to show, read with USB as it is now; 0 while none tells the cell. */
uint16_t flan_cell_millivolts(void);
#else
static inline uint8_t flan_cell_state(void) { return 0; }
#endif
/* The right display's design as the left half takes it (duo.h). */
#if IS_ENABLED(CONFIG_FLAN_DISPLAY_DESIGN_KEY) && IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
uint8_t flan_design_peer(void);
#else
static inline uint8_t flan_design_peer(void) { return CONFIG_FLAN_DISPLAY_PEER_DESIGN; }
#endif
/* The right half takes the design the left says it shows, when both come from the same build. */
#if IS_ENABLED(CONFIG_FLAN_DISPLAY_DESIGN_KEY) && !IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
void flan_design_adopt(uint8_t design, uint8_t built);
#else
static inline void flan_design_adopt(uint8_t design, uint8_t built) { (void)design; (void)built; }
#endif
#endif
