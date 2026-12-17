/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <zephyr/sys/util.h>
#include "render.h"
#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
/* The way to the computer as this half reads it from ZMK, the modifiers held and the GUI icon,
 * packed for the right half (adapter_zmk.c, header.h); and the rest of the keys in effect, in the
 * second word (flan_keys_word). */
struct flan_route flan_route_local(void);
uint32_t flan_status_local(void);
uint32_t flan_keys_local(void);
struct flan_heat_map flan_heat_local(void);
#endif
#if IS_ENABLED(CONFIG_FLAN_DISPLAY_SYNC)
/* Display-thread transfer of wires and enqueue acknowledgements; whether any wire came in. */
bool flan_sync_scene_poll(uint32_t now);
void flan_sync_scene_ack(uint32_t now);
/* Right half: the way to the computer, the modifiers, the GUI icon and the keys' second word as
 * the left last told them, while their link holds; unknown, and none in effect, before the left has
 * told them and from the moment the link drops. */
struct flan_route flan_sync_route(uint8_t *modifiers, uint8_t *windows, uint32_t *keys);
/* Left half: a hand pressed a key (0 left, 1 right). */
void flan_sync_pressed(unsigned hand);
struct flan_heat_map flan_sync_heat(void);
struct flan_feed flan_sync_feed(void);
/* Left half: something the next message tells may have changed. */
void flan_sync_touch(void);
bool flan_sync_pair(void);
/* Either half: what its display shares with the other (flan_input.shared), the latest message and
 * the shared clock less this half's. `awake` is set when the other hand keeps the keyboard in use. */
uint8_t flan_sync_state(struct flan_sync *message, uint32_t *clock, bool *awake);
#else
static inline bool flan_sync_scene_poll(uint32_t now) { (void)now; return false; }
static inline void flan_sync_scene_ack(uint32_t now) { (void)now; }
static inline struct flan_route flan_sync_route(uint8_t *modifiers, uint8_t *windows, uint32_t *keys) { *modifiers = *windows = 0; *keys = 0; return flan_route_unknown(); }
static inline struct flan_heat_map flan_sync_heat(void) { return (struct flan_heat_map){0}; }
static inline struct flan_feed flan_sync_feed(void) { return (struct flan_feed){0}; }
static inline void flan_sync_pressed(unsigned hand) { (void)hand; }
static inline void flan_sync_touch(void) {}
static inline bool flan_sync_pair(void) { return false; }
static inline uint8_t flan_sync_state(struct flan_sync *message, uint32_t *clock, bool *awake) {
    (void)message; (void)clock; (void)awake;
    return 0;
}
#endif

#if IS_ENABLED(CONFIG_FLAN_DISPLAY_SYNC) && IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
/* Display-thread publication; the system queue only reads this atomic snapshot. */
void flan_sync_publish_feed(struct flan_feed food);
#else
static inline void flan_sync_publish_feed(struct flan_feed food) { (void)food; }
#endif
