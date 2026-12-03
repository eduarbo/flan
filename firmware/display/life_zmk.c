/* SPDX-License-Identifier: GPL-3.0-or-later */
/* The automaton's world is kept in flash, so it goes on from where it was after the power is cut or
 * the cell runs out: when the keyboard comes to rest, every few minutes of use, and as the cell
 * gets low. Nothing is written while the world has not lived since it was last kept. */
#include <zephyr/kernel.h>
#include <zephyr/settings/settings.h>
#include "view.h"

static uint8_t kept[FLAN_KEPT_BYTES];
static bool restored, known;
static uint32_t kept_generation;

static uint32_t generation_of(const uint8_t *world) { return world[1] | world[2] << 8 | world[3] << 16 | (uint32_t)world[4] << 24; }
static int load(const char *name, size_t len, settings_read_cb read, void *arg) {
    if (settings_name_steq(name, "w", NULL) && len == sizeof(kept) && read(arg, kept, sizeof(kept)) == sizeof(kept) && kept[0] == 1) {
        restored = known = true; kept_generation = generation_of(kept);
    }
    return 0;
}
SETTINGS_STATIC_HANDLER_DEFINE(flan_life, "flanlife", NULL, load, NULL, NULL);
/* On the display's thread, before a frame: the world begins from what was kept. */
void flan_life_restore(void) {
    if (!restored) return;
    flan_world_begin(flan_view_world(), kept);
    restored = false;
}
static void keep(struct k_work *work) {
    (void)work;
    const struct flan_world *world = flan_view_world();
    if (restored || !world->begun || world->generation == (known ? kept_generation : 0)) return;
    /* The display's thread may be living a generation: read again until the cells held still. */
    for (int tries = 0; tries < 8; ++tries) if (flan_world_keep(world, kept)) {
        if (settings_save_one("flanlife/w", kept, sizeof(kept)) == 0) { known = true; kept_generation = generation_of(kept); }
        return;
    }
}
static K_WORK_DELAYABLE_DEFINE(keep_work, keep);
void flan_life_keep(uint32_t delay_ms) { k_work_schedule(&keep_work, K_MSEC(delay_ms)); }
