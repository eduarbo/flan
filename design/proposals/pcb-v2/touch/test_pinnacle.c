/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <assert.h>
#include <stdio.h>
#include <string.h>
#include "pinnacle.h"

/* Stop-separated RAP slave. No writes outside the five allowed registers. */
static unsigned steps, fail, bad, clears, delays, writes;
static uint8_t reg[32];
static int cursor;
static int send(const uint8_t *data, unsigned n) {
    if (++steps == fail)
        return -EIO;
    assert(cursor < 0);
    if (n == 1) {
        assert((data[0] & 0xe0) == 0xa0);
        cursor = data[0] & 31;
    } else {
        assert(n == 2 && data[0] >= 0x82 && data[0] <= 0x85);
        ++writes;
        if (data[0] == 0x82) {
            assert(data[1] == 0);
            ++clears;
        }
        reg[data[0] & 31] = data[1];
    }
    return 0;
}
static int receive(uint8_t *out, unsigned n) {
    int address = cursor;
    assert(address >= 0 && address + n <= 32);
    cursor = -1;
    if (++steps == fail)
        return -EIO;
    memcpy(out, reg + address, n);
    if (bad && (unsigned)address == bad)
        *out ^= 1;
    return 0;
}
static void settle(void) { ++delays; }
static const struct pin_io io = {send, receive, settle};
static struct pin_session reset(void) {
    memset(reg, 0, sizeof reg);
    reg[0] = 7;
    reg[2] = 8;
    cursor = -1;
    steps = clears = delays = writes = bad = fail = 0;
    return (struct pin_session){.io = &io};
}
static int motion(struct pin_session *s, unsigned x, unsigned y, unsigned flags, uint32_t *out) {
    reg[2] = 4;
    reg[18] = flags;
    reg[19] = x;
    reg[20] = y;
    return pin_data(s, 50, out);
}
int main(void) {
    uint32_t out = 55;
    struct pin_session s = reset();
    assert(pin_data(&s, 0, &out) == -EACCES && !out && !steps);
    reg[0] = 6;
    assert(pin_open(&s, 0) == -ENODEV && !writes);
    reg[0] = 7;
    reg[2] = 4;
    assert(pin_open(&s, 0) == -EAGAIN && !writes);
    s = reset();
    assert(!pin_open(&s, 0) && s.active && pin_open(&s, 0) == -EALREADY);
    assert(reg[2] == 0 && reg[3] == 0 && reg[4] == 1 && reg[5] == 30 && clears == 1 && delays == 1);
    unsigned open_steps = steps;
    for (unsigned i = 1; i <= open_steps; i++) {
        s = reset();
        fail = i;
        assert(pin_open(&s, 0) == -EIO && !s.active);
    }
    for (int i = 3; i <= 5; i++) {
        s = reset();
        bad = i;
        assert(pin_open(&s, 0) == -EIO && !s.active && reg[3] == 2 && !reg[4]);
    }
    for (int i = 1; i <= 5; i++) {
        s = reset();
        assert(!pin_open(&s, 0));
        fail = steps + i;
        out = 123;
        assert(motion(&s, 1, 2, 8, &out) == -EIO && !out);
        assert(!pin_close(&s) && !s.active && reg[3] == 2);
    }
    for (int i = 1; i <= 2; i++) {
        s = reset();
        assert(!pin_open(&s, 0));
        fail = steps + i;
        assert(pin_close(&s) == -EIO && !s.active && !pin_close(&s));
    }
    s = reset();
    assert(!pin_open(&s, UINT32_MAX - 100));
    assert(!motion(&s, 0, 0, 8, &out) && !out && s.last_ms == UINT32_MAX - 100);
    assert(pin_data(&s, 1399, &out) == -ETIMEDOUT && !out);
    s = reset();
    assert(!pin_open(&s, 0));
    assert(pin_data(&s, 0, &out) == -ENODATA && !out);
    reg[2] = 8;
    assert(pin_data(&s, 0, &out) == -ECONNRESET && !out);
    assert(motion(&s, 10, 20, 0xc8, &out) == -EBADMSG && !out);
    assert(motion(&s, 10, 20, 0, &out) == -EBADMSG && !out);
    int16_t dx, dy;
    assert(!pin_unpack(0xffff0100, &dx, &dy) && !pin_unpack(0x800000ff, &dx, &dy));
    unsigned count = 0;
    for (int sx = 0; sx <= 1; sx++)
        for (int sy = 0; sy <= 1; sy++)
            for (int x = 0; x < 256; x++)
                for (int y = 0; y < 256; y++) {
                    assert(!motion(&s, x, y, 15 | (sx << 4) | (sy << 5), &out));
                    assert(pin_unpack(out, &dx, &dy) == (x || y));
                    assert(dx == (sx && x ? x - 256 : x) && dy == (sy && y ? 256 - y : -y));
                    assert(!reg[2] && clears == delays);
                    count++;
                }
    assert(!pin_close(&s) && !s.active && reg[3] == 2 && !reg[4]);
    printf("%u signed XY cases, %u I2C error positions, readback, POR, wrap and release OK\n",
           count, open_steps + 7);
}
