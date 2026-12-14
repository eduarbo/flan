// SPDX-License-Identifier: GPL-3.0-or-later
#include <string.h>
#include <drivers/behavior.h>
#include <zmk/keymap.h>
#include <zmk/matrix.h>
#include <dt-bindings/zmk/keys.h>
#if IS_ENABLED(CONFIG_FLAN_KEYMAP_EDUARBO)
#include "../keymaps/eduarbo/core.h"
#endif

BUILD_ASSERT(ZMK_KEYMAP_LEN <= 64);
static uint64_t down, muted;
static uint32_t since;
static uint8_t candidate, trigger, owner, locked;
struct action { uint8_t layer; bool escape, toggle; };

/* Read the live map, including transparent thumbs, edited positions and Winux.
 * A chord is never a candidate, even if its result is a layer change. */
static struct action action_at(uint8_t pos) {
    for (int l = zmk_keymap_highest_layer_active(); l >= 0; --l) {
        if (!zmk_keymap_layer_active(l)) continue;
        const struct zmk_behavior_binding *b = zmk_keymap_get_layer_binding_at_idx(l, pos);
        if (!b || !b->behavior_dev) break;
        const char *dev = b->behavior_dev;
        if (!strcmp(dev, "transparent")) continue;
        uint32_t a = b->param1;
#if IS_ENABLED(CONFIG_FLAN_KEYMAP_EDUARBO)
        if (!strcmp(dev, "eduarbo_hold_tap"))
            return (struct action){(a >> 12) == 4 ? (a >> 8) & 15 : 0, (a & 255) == 41, false};
        if (!strcmp(dev, "eduarbo_key")) {
            if ((a & ~31u) == 0x5220 || (a & ~31u) == 0x5260)
                return (struct action){a & 31, false, (a & ~31u) == 0x5260};
            return (struct action){.escape = a == 41};
        }
#else
        if (!strcmp(dev, "momentary_layer")) return (struct action){.layer = a};
        if (!strcmp(dev, "toggle_layer")) return (struct action){.layer = a, .toggle = true};
        if (!strcmp(dev, "layer_tap") || !strcmp(dev, "mod_tap"))
            return (struct action){!strcmp(dev, "layer_tap") ? a : 0, b->param2 == ESC, false};
        if (!strcmp(dev, "key_press")) return (struct action){.escape = a == ESC};
#endif
        break;
    }
    return (struct action){0};
}

#if !IS_ENABLED(CONFIG_FLAN_KEYMAP_EDUARBO)
/* Let &mo / &lt finish their normal release without dropping the latch. */
int __real_zmk_keymap_layer_deactivate(zmk_keymap_layer_id_t layer);
int __wrap_zmk_keymap_layer_deactivate(zmk_keymap_layer_id_t layer) {
    return locked && layer == locked ? 0 : __real_zmk_keymap_layer_deactivate(layer);
}
#endif

static void latch(uint8_t layer) {
#if IS_ENABLED(CONFIG_FLAN_KEYMAP_EDUARBO)
    locked = layer;
    ek_lock_layer(layer);
#else
    uint8_t old = locked;
    locked = layer;
    if (old && old != layer) zmk_keymap_layer_deactivate(old);
#endif
}

bool flan_lock_consume(const struct zmk_position_state_changed *e) {
    if (e->position >= ZMK_KEYMAP_LEN) return false;
    uint64_t bit = BIT64(e->position);
    if (!!(down & bit) == e->state) return (muted & bit) != 0;
    /* The layer is already active. Resolve at the next edge (including its own
     * release) instead of scheduling work or waking either half at the deadline. */
    if (candidate) {
        if ((int32_t)((uint32_t)e->timestamp - since) >= CONFIG_FLAN_LAYER_LOCK_MS &&
            zmk_keymap_layer_active(candidate)) {
            owner = trigger;
            latch(candidate);
        }
        candidate = 0;
    }
    if (!e->state) {
        down &= ~bit;
        if (!(muted & bit)) return false;
        muted &= ~bit;
        return true;
    }
    bool solo = !down;
    down |= bit;
    if (!solo && !locked) return false;
    struct action a = action_at(e->position);
    if (locked && (owner == e->position || a.escape || a.layer == locked)) {
        latch(0);
        muted |= bit; /* Neither a tap nor an unmatched release reaches the host. */
        return true;
    }
    if (solo && a.layer && !a.toggle && !zmk_keymap_layer_active(a.layer)) {
        candidate = a.layer;
        trigger = e->position;
        since = e->timestamp;
    }
    return false;
}

#ifdef FLAN_LOCK_DIRECT
int __real_raise_zmk_position_state_changed(struct zmk_position_state_changed e);
int __wrap_raise_zmk_position_state_changed(struct zmk_position_state_changed e) {
    return flan_lock_consume(&e) ? 0 : __real_raise_zmk_position_state_changed(e);
}
#endif
