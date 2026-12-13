/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "view.h"

/* On battery, leave the idle Ramiel frame on the panel. Status, input,
 * power and scene events still invoke the adapter and redraw immediately.
 * Only decline another animation deadline, never the current update. */
uint16_t __real_flan_view_update(const struct flan_input *, uint32_t);
uint16_t __wrap_flan_view_update(const struct flan_input *input, uint32_t now) {
    uint16_t next = __real_flan_view_update(input, now);
    if (input->design == FLAN_FIELD && !input->active && !input->usb) return 0;
    return next;
}
