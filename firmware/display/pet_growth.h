/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdbool.h>
#include <stdint.h>

/* Accumulated powered time. No RTC is assumed, and callers batch flash writes. */
struct otter_growth { uint32_t seconds, active_seconds; };
struct flan_pet_clock {
    uint32_t last;
    uint16_t remainder, active_remainder;
    bool started, powered, active;
};
#define FLAN_PET_KEPT_BYTES 9
static inline uint32_t otter_add(uint32_t a, uint32_t b) {
    return UINT32_MAX - a < b ? UINT32_MAX : a + b;
}
static inline void otter_grow(struct otter_growth *p, uint32_t elapsed, uint32_t active) {
    p->seconds = otter_add(p->seconds, elapsed);
    p->active_seconds = otter_add(p->active_seconds, active > elapsed ? elapsed : active);
    if (p->active_seconds > p->seconds) p->active_seconds = p->seconds;
}
static inline unsigned otter_stage(const struct otter_growth *p) {
    /* Activity shortens each wait by at most one quarter; time alone is enough. */
    uint32_t bonus = p->active_seconds < p->seconds / 3 ? p->active_seconds : p->seconds / 3;
    uint32_t age = otter_add(p->seconds, bonus);
    return age >= 172800 ? 3 : age >= 43200 ? 2 : age >= 7200 ? 1 : 0;
}
static inline void flan_pet_advance(struct otter_growth *p, struct flan_pet_clock *c,
                                    uint32_t now, bool powered, bool active) {
    if (c->started && c->powered) {
        uint32_t dt = now - c->last;
        uint64_t elapsed = (uint64_t)dt + c->remainder;
        uint64_t used = c->active ? (uint64_t)dt + c->active_remainder : c->active_remainder;
        p->seconds = otter_add(p->seconds, elapsed / 1000);
        p->active_seconds = otter_add(p->active_seconds, used / 1000);
        if (p->active_seconds > p->seconds) p->active_seconds = p->seconds;
        c->remainder = elapsed % 1000; c->active_remainder = used % 1000;
    }
    c->started = true; c->last = now; c->powered = powered; c->active = active;
}
static inline void flan_pet_pack(const struct otter_growth *p, uint8_t out[FLAN_PET_KEPT_BYTES]) {
    out[0] = 1;
    for (unsigned i = 0; i < 4; ++i) {
        out[1 + i] = p->seconds >> (8 * i);
        out[5 + i] = p->active_seconds >> (8 * i);
    }
}
static inline bool flan_pet_unpack(struct otter_growth *p, const uint8_t data[FLAN_PET_KEPT_BYTES]) {
    if (data[0] != 1) return false;
    struct otter_growth read = {0};
    for (unsigned i = 0; i < 4; ++i) {
        read.seconds |= (uint32_t)data[1 + i] << (8 * i);
        read.active_seconds |= (uint32_t)data[5 + i] << (8 * i);
    }
    if (read.active_seconds > read.seconds) return false;
    *p = read;
    return true;
}
