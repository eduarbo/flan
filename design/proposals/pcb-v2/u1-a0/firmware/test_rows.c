/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <assert.h>
#include <stdio.h>
#include "rows.h"

static uint8_t lcd[U1_HEIGHT][ROW_BYTES], image[U1_HEIGHT][ROW_BYTES];
static int calls, fail;
static unsigned sent;
static int send_rows(unsigned y, unsigned h, const uint8_t *lines) {
    assert(h && y + h <= U1_HEIGHT && calls < 4);
    if (++calls == fail) return -EIO;
    sent += 2 + h * (ROW_BYTES + 2);
    memcpy(lcd[y], lines, h * ROW_BYTES);
    return 0;
}
static unsigned push(struct u1_frame *frame, unsigned y, unsigned h) {
    calls = sent = 0;
    assert(!u1_flush(frame, y, h, image[y], send_rows));
    assert(!memcmp(lcd, image, sizeof image));
    assert(sent <= 2 + h * (ROW_BYTES + 2));
    return sent;
}
int main(void) {
    struct u1_frame frame = {0};
    assert(u1_flush(&frame, 68, 1, image[0], send_rows) == -EINVAL);
    assert(u1_flush(&frame, 1, 68, image[0], send_rows) == -EINVAL);
    assert(u1_flush(&frame, 0, 0, image[0], send_rows) == -EINVAL);
    assert(u1_flush(&frame, 0, 1, NULL, send_rows) == -EINVAL && calls == 0);
    assert(push(&frame, 67, 1) == 24 && !frame.synced);
    assert(push(&frame, 0, 68) == 1498 && frame.synced);
    assert(!push(&frame, 0, 68));
    image[0][0] = image[67][19] = 1;
    assert(push(&frame, 0, 68) == 48);
    for (int i = 0; i < 68; i += 6) image[i][0] ^= 1;
    calls = 0;
    fail = 2;
    assert(u1_flush(&frame, 0, 68, image[0], send_rows) == -EIO && !frame.synced);
    fail = 0;
    assert(push(&frame, 0, 68) == 1498 && frame.synced);
    for (unsigned y = 0; y < U1_HEIGHT; ++y) {
        for (unsigned h = 1; h <= U1_HEIGHT - y; ++h) {
            for (unsigned i = 0; i < h; i += 1 + (y + h) % 13)
                image[y + i][i % ROW_BYTES] ^= 0x81;
            image[y + h - 1][19] ^= 0x40;
            push(&frame, y, h);
            assert(!push(&frame, y, h));
        }
    }
    memset(lcd, 0, sizeof lcd);
    frame.synced = false;
    assert(push(&frame, 0, 68) == 1498);
    puts("Rows OK: all 2346 ranges, duplicate, partial failure and power loss");
}
