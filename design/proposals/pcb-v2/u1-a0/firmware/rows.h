/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdbool.h>
#include <stdint.h>
#include <string.h>
#include <errno.h>

/* LS0xx accepts complete rows. Keep one bit per pixel, never a hash. */
enum { U1_WIDTH = 160, U1_HEIGHT = 68, ROW_BYTES = U1_WIDTH / 8 };
struct u1_frame {
    uint8_t pixels[U1_HEIGHT][ROW_BYTES];
    bool synced;
};

typedef int (*u1_writer)(unsigned y, unsigned height, const uint8_t *lines);
static int u1_flush(struct u1_frame *frame, unsigned y, unsigned height,
                    const uint8_t *lines, u1_writer write_lines) {
    if (!lines || y >= U1_HEIGHT || !height || height > U1_HEIGHT - y) return -EINVAL;
    if (!frame->synced) {
        int rc = write_lines(y, height, lines);
        if (!rc && height == U1_HEIGHT) {
            memcpy(frame->pixels, lines, sizeof(frame->pixels));
            frame->synced = true;
        }
        return rc;
    }

    /* Merge nearby changes to limit CS and command overhead. No more than
     * four transactions, and only skip rows already confirmed by SPI. */
    unsigned start = height, end = 0, runs = 0;
    for (unsigned i = 0; i <= height; ++i) {
        if (i < height) {
            if (!memcmp(frame->pixels[y + i], lines + i * ROW_BYTES, ROW_BYTES)) continue;
            if (start == height) start = i;
            if (i - end < 4 || i == start || runs == 3) {
                end = i + 1;
                continue;
            }
        }
        if (start == height) break;
        int rc = write_lines(y + start, end - start, lines + start * ROW_BYTES);
        if (rc) {
            frame->synced = false;
            return rc;
        }
        memcpy(frame->pixels[y + start], lines + start * ROW_BYTES, (end - start) * ROW_BYTES);
        ++runs;
        start = i;
        end = i + 1;
    }
    return 0;
}
