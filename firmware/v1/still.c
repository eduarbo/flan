/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "view.h"
#ifdef FLAN_V1_RUNTIME
#include "mode.h"
#include <string.h>
#endif

/* On battery, leave the idle Ramiel frame on the panel. Status, input,
 * power and scene events still invoke the adapter and redraw immediately.
 * Only decline another animation deadline, never the current update. */
uint16_t __real_flan_view_update(const struct flan_input *, uint32_t);
uint16_t __wrap_flan_view_update(const struct flan_input *input, uint32_t now) {
#ifdef FLAN_V1_RUNTIME
    const bool eco = flan_mode_eco();
    if (!input->side && flan_mode_notice() && input->layer < FLAN_LAYER_SLOTS) {
        /* Only the display thread uses this copy. Preserve the actual layer and
         * the user's label, including when CFG is released before the redraw. */
        static struct flan_input notice;
        notice = *input;
        memcpy(notice.layer_names[input->layer], eco ? "ECO\0\0" : "NORM\0", 6);
        input = &notice;
    }
    if (!eco) return __real_flan_view_update(input, now);
#endif
    uint16_t next = __real_flan_view_update(input, now);
    if (input->design == FLAN_FIELD && !input->active && !input->usb) return 0;
    return next;
}
