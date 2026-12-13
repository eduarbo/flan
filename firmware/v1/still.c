/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "view.h"
#ifdef FLAN_V1_RUNTIME
#include "mode.h"
#include "power.h"
#if CONFIG_FLAN_DISPLAY_BOOT > 0
#include "boot.h"
#endif
#include <string.h>
#endif

/* Pausing removes the animation deadline. Input, status and link events can
 * still redraw the panel. The two designs need not share a scene. */
uint16_t __real_flan_view_update(const struct flan_input *, uint32_t);
uint16_t __wrap_flan_view_update(const struct flan_input *input, uint32_t now) {
#ifdef FLAN_V1_RUNTIME
    static enum flan_supply local;
    static bool frozen;
    static uint8_t design, shared;
    static uint32_t frame_ms, offset;
    const bool eco = flan_mode_eco();
    /* shared=1 also occurs on a central with its peripheral disconnected. */
    const bool linked = input->shared == 2 || (input->shared && flan_supply_connected());
    const bool label = !input->side && flan_mode_notice() && input->layer < FLAN_LAYER_SLOTS;
    enum flan_supply supply = flan_supply_of(input, local);
    if (supply != local) {
        local = supply;
        flan_supply_changed(local);
    }
    /* The central's activity snapshot also covers typing on the other hand. */
    const bool idle = linked ? !!(input->sync.life & FLAN_LIFE_REST) : !input->active;
    bool park = flan_park(eco, idle, local, linked ? flan_peer_supply() : local);
#if CONFIG_FLAN_DISPLAY_BOOT > 0
    static bool started, done;
    static uint32_t start;
    if (!started) { started = true; start = now; }
    if (!done) done = now - start >= FLAN_BOOT_MS;
    if (!done) park = false;
#endif
    if (frozen && (!park || design != input->design || shared != input->shared)) {
        /* Rebase simulations at the pause boundary before advancing wall time.
         * The normal wake path restores the game and the habitat epoch. */
        if (flan_design_is_game(design) || flan_design_is_habitat(design))
            flan_view_suspend(frame_ms);
        frozen = false;
    }
    if (park && !frozen) {
        frozen = true;
        design = input->design;
        shared = input->shared;
        frame_ms = now;
        /* A pair of crops uses the same snapshot. Independent simulations and
         * networked games keep their own monotonic time, even on a late unplug. */
        offset = shared == 2 && !flan_design_is_game(design) && !flan_design_is_habitat(design)
                   ? input->sync.ms - now : input->clock;
    }
    if (label || frozen) {
        static struct flan_input view;
        view = *input;
        if (frozen) { now = frame_ms; view.clock = offset; }
        if (label) memcpy(view.layer_names[input->layer], eco ? "ECO\0\0" : "NORM\0", 6);
        input = &view;
    }
#else
    bool park = !input->active && !input->usb;
#endif
    uint16_t next = __real_flan_view_update(input, now);
    return park ? 0 : next;
}
