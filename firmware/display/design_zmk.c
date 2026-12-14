/* SPDX-License-Identifier: GPL-3.0-or-later */
/* A synced split sends the resulting design, never a second relative step. */
#define DT_DRV_COMPAT flan_display_design
#include <zephyr/device.h>
#include <zephyr/kernel.h>
#include <zephyr/settings/settings.h>
#include <drivers/behavior.h>
#include <zmk/behavior.h>
#include "theme.h"
#include "sync.h"

#define COMPILED CONFIG_FLAN_DISPLAY_DESIGN
#define CENTRAL IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
#define LOCAL_MASK (CONFIG_FLAN_DISPLAY_CYCLE_MASK | (1ULL << COMPILED))
#define PEER_MASK (CONFIG_FLAN_DISPLAY_PEER_CYCLE_MASK | (1ULL << PEER))
static uint8_t design = COMPILED;
uint8_t flan_design_current(void) { return design; }
#if CENTRAL
/* Authoritative selection for the right half, including while disconnected. */
#define PEER CONFIG_FLAN_DISPLAY_PEER_DESIGN
static uint8_t peer = PEER;
uint8_t flan_design_peer(void) { return peer; }
#endif

static void save(struct k_work *work) {
    (void)work;
    uint16_t stored = flan_design_pack(design, COMPILED);
    settings_save_one("flandes/d", &stored, sizeof(stored));
#if CENTRAL
    stored = flan_design_pack(peer, PEER);
    settings_save_one("flandes/p", &stored, sizeof(stored));
#endif
}
static K_WORK_DELAYABLE_DEFINE(save_work, save);
/* Its own settings subtree: Zephyr gives a subtree to one handler, and the theme has "flan". */
/* Two bytes now; one, as firmware of fifteen designs stored it. */
static bool restore(size_t len, settings_read_cb read, void *arg, uint8_t compiled, uint64_t mask, uint8_t *into) {
    uint16_t stored = 0; uint8_t old, restored;
    bool valid = len == sizeof(stored) ? read(arg, &stored, sizeof(stored)) == sizeof(stored) && flan_design_unpack(stored, compiled, &restored) :
        len == sizeof(old) && read(arg, &old, sizeof(old)) == sizeof(old) && flan_design_unpack_old(old, compiled, &restored);
    if (!valid || !(mask & (1ULL << restored))) return false;
    *into = restored;
    return true;
}
static int load(const char *name, size_t len, settings_read_cb read, void *arg) {
    if (settings_name_steq(name, "d", NULL) && restore(len, read, arg, COMPILED, LOCAL_MASK, &design)) flan_display_changed();
#if CENTRAL
    else if (settings_name_steq(name, "p", NULL) && restore(len, read, arg, PEER, PEER_MASK, &peer)) flan_display_changed();
#endif
    return 0;
}
SETTINGS_STATIC_HANDLER_DEFINE(flan_design, "flandes", NULL, load, NULL, NULL);

/* The same flash-wear debounce ZMK uses for its own settings. */
static void changed(void) {
    flan_display_changed();
    k_work_reschedule(&save_work, K_MSEC(CONFIG_ZMK_SETTINGS_SAVE_DEBOUNCE));
}
#if !CENTRAL
/* Repeated snapshots are idempotent and do not cause extra flash writes. */
void flan_design_adopt(uint8_t wanted, uint8_t built) {
    if (built != COMPILED || wanted >= FLAN_DESIGNS || !(LOCAL_MASK & (1ULL << wanted)) || wanted == design) return;
    design = wanted;
    changed();
}
#endif
static int pressed(struct zmk_behavior_binding *binding, struct zmk_behavior_binding_event event) {
    (void)event;
#if CENTRAL
    uint8_t before = design, other = peer;
    flan_design_step(&design, &peer, binding->param1, LOCAL_MASK, PEER_MASK,
                     IS_ENABLED(CONFIG_FLAN_DISPLAY_SYNC) && COMPILED == PEER);
    if (before != design || other != peer) {
        flan_sync_touch();
        changed();
    }
#else
    if (flan_theme_applies(binding->param1 & 3u, true))
        flan_design_adopt(flan_design_cycle(design, LOCAL_MASK, binding->param1 & 4u), COMPILED);
#endif
    return ZMK_BEHAVIOR_OPAQUE;
}
static int released(struct zmk_behavior_binding *binding, struct zmk_behavior_binding_event event) {
    (void)binding; (void)event;
    return ZMK_BEHAVIOR_OPAQUE;
}
static const struct behavior_driver_api api = {
    .locality = IS_ENABLED(CONFIG_FLAN_DISPLAY_SYNC) ? BEHAVIOR_LOCALITY_CENTRAL : BEHAVIOR_LOCALITY_GLOBAL,
    .binding_pressed = pressed, .binding_released = released};
BEHAVIOR_DT_INST_DEFINE(0, NULL, NULL, NULL, NULL, POST_KERNEL, CONFIG_KERNEL_INIT_PRIORITY_DEFAULT, &api);
