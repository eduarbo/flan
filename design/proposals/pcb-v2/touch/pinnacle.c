/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Cirque GT-AN-090620 v1.6 §§3,4,8. Pinnacle 2.2, not AG or Gen6s. */
#include "pinnacle.h"

enum {
    ID = 0,
    STATUS = 2,
    SYS = 3,
    MODE = 4,
    FEATURES = 5,
    PACKET = 0x12,
    READY = 4,
    COMPLETE = 8,
    NO_GESTURES = 0x1e
};

static int get(struct pin_session *s, uint8_t reg, uint8_t *p, unsigned len) {
    /* STOP after the register pointer. Don't combine into repeated START. */
    uint8_t cmd = 0xa0 | reg;
    int rc = s->io->send(&cmd, 1);
    return rc ? rc : s->io->receive(p, len);
}

static int put(struct pin_session *s, uint8_t reg, uint8_t val) {
    const uint8_t pair[] = {0x80 | reg, val};
    int rc = s->io->send(pair, 2);
    if (!rc && reg == STATUS)
        s->io->settle();
    return rc;
}

static int config(struct pin_session *s, uint8_t reg, uint8_t val, uint8_t mask) {
    uint8_t read;
    int rc = put(s, reg, val);
    if (!rc)
        rc = get(s, reg, &read, 1);
    if (!rc && (read & mask) != val)
        rc = -EIO;
    return rc;
}

int pin_open(struct pin_session *s, uint32_t now) {
    if (s->active)
        return -EALREADY;
    uint8_t b;
    int rc = get(s, ID, &b, 1);
    if (rc || b != 7)
        return rc ? rc : -ENODEV;
    rc = get(s, STATUS, &b, 1);
    if (rc || (b & (READY | COMPLETE)) != COMPLETE)
        return rc ? rc : -EAGAIN;
    rc = put(s, STATUS, 0);
    if (!rc)
        rc = config(s, SYS, 0, 7);
    if (!rc)
        rc = config(s, FEATURES, NO_GESTURES, 0x9f);
    if (!rc)
        rc = config(s, MODE, 1, 0xdf);
    if (rc) {
        (void)put(s, MODE, 0);
        (void)put(s, SYS, 2);
        return rc;
    }
    s->last_ms = now;
    s->active = true;
    return 0;
}

int pin_close(struct pin_session *s) {
    if (!s->active)
        return 0;
    s->active = false;
    int rc = put(s, MODE, 0);
    int stop = put(s, SYS, 2);
    return rc ? rc : stop;
}

int pin_data(struct pin_session *s, uint32_t now, uint32_t *xy) {
    *xy = 0;
    if (!s->active)
        return -EACCES;
    if (pin_expired(s, now))
        return -ETIMEDOUT;
    uint8_t flags, p[3];
    int rc = get(s, STATUS, &flags, 1);
    if (rc)
        return rc;
    if (flags & COMPLETE)
        return -ECONNRESET;
    if (!(flags & READY))
        return -ENODATA;
    rc = get(s, PACKET, p, 3);
    if (!rc)
        rc = put(s, STATUS, 0);
    if (rc)
        return rc;
    if ((p[0] & 0xc8) != 8)
        return -EBADMSG;
    /* Relative mode has separate sign bits. Preserve zero on direction changes.
     * Switch pins are unused. Ignore them rather than latch an unpaired click. */
    int x = p[1] - ((p[0] & 16) && p[1] ? 256 : 0);
    int y = ((p[0] & 32) && p[2] ? 256 : 0) - p[2];
    *xy = (uint16_t)x | ((uint32_t)(uint16_t)y << 16);
    if (*xy)
        s->last_ms = now;
    return 0;
}
