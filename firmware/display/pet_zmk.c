/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <zephyr/kernel.h>
#include <zephyr/settings/settings.h>
#include <string.h>
#include "pet_growth.h"

static struct otter_growth growth;
static uint8_t kept[FLAN_PET_KEPT_BYTES];
static struct flan_pet_clock clock;
static bool known;

static int load(const char *name, size_t len, settings_read_cb read, void *arg) {
    uint8_t saved[FLAN_PET_KEPT_BYTES];
    struct otter_growth restored;
    if (settings_name_steq(name, "v1", NULL) && len == sizeof saved &&
        read(arg, saved, sizeof saved) == sizeof saved && flan_pet_unpack(&restored, saved)) {
        unsigned lock = irq_lock();
        growth = restored;
        memcpy(kept, saved, sizeof kept);
        known = true;
        irq_unlock(lock);
    }
    return 0;
}
SETTINGS_STATIC_HANDLER_DEFINE(flan_pet, "flanpet", NULL, load, NULL, NULL);

/* Called on activity transitions, including sleep, before deciding whether to stop the timer. */
void flan_pet_tick(uint32_t now, bool powered, bool active) {
    unsigned lock = irq_lock();
    flan_pet_advance(&growth, &clock, now, powered, active);
    irq_unlock(lock);
}
unsigned flan_pet_stage(void) {
    unsigned lock = irq_lock();
    unsigned stage = otter_stage(&growth);
    irq_unlock(lock);
    return stage;
}
static void keep(struct k_work *work) {
    (void)work;
    uint8_t saved[FLAN_PET_KEPT_BYTES];
    unsigned lock = irq_lock();
    flan_pet_pack(&growth, saved);
    bool changed = !known || memcmp(saved, kept, sizeof kept);
    irq_unlock(lock);
    if (changed && settings_save_one("flanpet/v1", saved, sizeof saved) == 0) {
        memcpy(kept, saved, sizeof kept); known = true;
    }
}
static K_WORK_DELAYABLE_DEFINE(keep_work, keep);
void flan_pet_keep(uint32_t delay_ms) { k_work_schedule(&keep_work, K_MSEC(delay_ms)); }
