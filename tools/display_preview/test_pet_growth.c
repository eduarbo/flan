/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "pet_growth.h"
#include <assert.h>
#include <stdio.h>
#include <string.h>
int main(void) {
    _Static_assert(sizeof(struct otter_growth) == 8, "Growth uses eight bytes");
    struct otter_growth pet = {7199, 0}, restored = {0};
    assert(otter_stage(&pet) == 0);
    otter_grow(&pet, 1, 0); assert(otter_stage(&pet) == 1);
    otter_grow(&pet, 36000, 0); assert(otter_stage(&pet) == 2);
    otter_grow(&pet, 129600, 0); assert(otter_stage(&pet) == 3);
    uint8_t saved[FLAN_PET_KEPT_BYTES];
    flan_pet_pack(&pet, saved); assert(flan_pet_unpack(&restored, saved));
    assert(!memcmp(&pet, &restored, sizeof pet));
    /* Restore accepts exact accumulated time; it invents no powered-off interval. */
    for (unsigned i = 0; i < 100; ++i) assert(flan_pet_unpack(&restored, saved));
    assert(!memcmp(&pet, &restored, sizeof pet));
    saved[0] = 2; assert(!flan_pet_unpack(&restored, saved));
    saved[0] = 1; saved[8] = 255; assert(!flan_pet_unpack(&restored, saved));
    assert(!memcmp(&pet, &restored, sizeof pet));
    pet = (struct otter_growth){5399, 5399}; assert(otter_stage(&pet) == 0);
    otter_grow(&pet, 1, UINT32_MAX); assert(otter_stage(&pet) == 1);
    pet = (struct otter_growth){UINT32_MAX - 1, UINT32_MAX - 1};
    otter_grow(&pet, 500, 500); assert(pet.seconds == UINT32_MAX && pet.active_seconds == UINT32_MAX);
    pet = (struct otter_growth){0}; struct flan_pet_clock clock = {0};
    flan_pet_advance(&pet, &clock, 0, true, true);
    flan_pet_advance(&pet, &clock, 600, true, false);
    flan_pet_advance(&pet, &clock, 1200, true, true);
    flan_pet_advance(&pet, &clock, 1600, false, false);
    assert(pet.seconds == 1 && pet.active_seconds == 1);
    flan_pet_advance(&pet, &clock, 999999, true, false);
    assert(pet.seconds == 1 && pet.active_seconds == 1);
    flan_pet_advance(&pet, &clock, 1000399, true, false);
    assert(pet.seconds == 2 && pet.active_seconds == 1);
    clock = (struct flan_pet_clock){.last=UINT32_MAX-499, .started=true, .powered=true};
    flan_pet_advance(&pet, &clock, 500, true, false);
    assert(pet.seconds == 3);
    puts("PASS pet growth thresholds, bounded activity, overflow and versioned restoration");
}
