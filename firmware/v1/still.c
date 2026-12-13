/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "view.h"
#ifdef FLAN_V1_RUNTIME
#include "mode.h"
#include "power.h"
#include <string.h>
#endif

/* On battery, leave the idle Ramiel frame on the panel. Status, input,
 * power and scene events still invoke the adapter and redraw immediately.
 * Only decline another animation deadline, never the current update. */
uint16_t __real_flan_view_update(const struct flan_input *, uint32_t);
uint16_t __wrap_flan_view_update(const struct flan_input *input, uint32_t now) {
#ifdef FLAN_V1_RUNTIME
    static enum flan_supply local;
    static bool frozen;
    static uint32_t frame_ms;
    const bool eco = flan_mode_eco();
    const bool paired = input->shared == 2;
    const bool label = !input->side && flan_mode_notice() && input->layer < FLAN_LAYER_SLOTS;
    enum flan_supply supply = flan_supply_of(input, local);
    if (supply != local) {
        local = supply;
        flan_supply_changed(local);
    }
    /* The central's activity snapshot also covers typing on the other hand. */
    const bool idle = paired ? !!(input->sync.life & FLAN_LIFE_REST) : !input->active;
    bool park = input->design == FLAN_FIELD &&
        flan_park(eco, idle, local, paired ? flan_peer_supply() : local);
    if (park && paired && !frozen) frame_ms = input->sync.ms;
    frozen = park && paired;
    if (label || frozen) {
        /* Keep the same scene time for both crops on status-only redraws.
         * Do not change the battery, charging, layer or timing of the device. */
        static struct flan_input view;
        view = *input;
        if (frozen) view.clock = frame_ms - now;
        if (label) memcpy(view.layer_names[input->layer], eco ? "ECO\0\0" : "NORM\0", 6);
        input = &view;
    }
#else
    bool park = input->design == FLAN_FIELD && !input->active && !input->usb;
#endif
    uint16_t next = __real_flan_view_update(input, now);
    return park ? 0 : next;
}
