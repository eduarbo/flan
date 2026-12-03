/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdint.h>
#include <stddef.h>
int fd_clamp(int value, int low, int high);
int fd_sin(int phase);
int fd_smooth(int q);
int fd_bit(const uint8_t *, int bit);
void fd_set(uint8_t *, int bit, int white);
void fd_pixel(uint8_t *, int x, int y, int white);
void fd_rect(uint8_t *, int x, int y, int w, int h, int white);
void fd_stroke(uint8_t *, int x0, int y0, int x1, int y1, int white);
void fd_box(uint8_t *, int x, int y, int w, int h, int white);
void fd_circle(uint8_t *, int x, int y, int radius, int white);
void fd_text(uint8_t *, const char *, int x, int y, int scale, int white);
void fd_center(uint8_t *, const char *, int y, int scale, int white);
void fd_tall(uint8_t *, const char *, int y, int sx, int sy, int white);
void fd_hline(uint8_t *, int y, int white);
void fd_unpack(const uint8_t *source, uint8_t *dest, size_t size);
void fd_decode(const uint8_t *, const uint16_t *offsets, unsigned frame, uint8_t *dest, size_t size);
