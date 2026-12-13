/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdbool.h>
#include <stdint.h>
#include <errno.h>

enum { PIN_ADDRESS = 0x2a, FLAN_XY = 0x4650, PIN_TIMEOUT_MS = 1500 };
struct pin_io {
    int (*send)(const uint8_t *src, unsigned len);
    int (*receive)(uint8_t *dst, unsigned len);
    void (*settle)(void);
};
struct pin_session {
    const struct pin_io *io;
    bool active;
    uint32_t last_ms;
};

int pin_open(struct pin_session *s, uint32_t now);
int pin_data(struct pin_session *s, uint32_t now, uint32_t *xy);
int pin_close(struct pin_session *s);
static inline bool pin_expired(const struct pin_session *s, uint32_t now) {
    return now - s->last_ms >= PIN_TIMEOUT_MS;
}

/* One vendor event per sample. The split transport carries a full 32-bit value. */
static inline bool pin_unpack(uint32_t value, int16_t *x, int16_t *y) {
    *x = (int16_t)value;
    *y = (int16_t)(value >> 16);
    return (*x || *y) && *x >= -255 && *x <= 255 && *y >= -255 && *y <= 255;
}
