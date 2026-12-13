/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once

/* The pinned nice!view status widget always turns a square, true-color
 * buffer clockwise by 90 degrees. Move each pixel once, four at a time. */
void __wrap_rotate_canvas(lv_obj_t *canvas, lv_color_t pixels[]) {
    _Static_assert(CANVAS_SIZE == 68 && LV_COLOR_DEPTH == 1 && sizeof(lv_color_t) == 1,
                   "Recheck nice!view buffer layout");
    for (unsigned i = 0; i < CANVAS_SIZE / 2; i++) {
        unsigned last = CANVAS_SIZE - 1 - i;
        for (unsigned x = i; x < last; x++) {
            unsigned y = CANVAS_SIZE - 1 - x;
            lv_color_t tmp = pixels[i * CANVAS_SIZE + x];
            pixels[i * CANVAS_SIZE + x] = pixels[y * CANVAS_SIZE + i];
            pixels[y * CANVAS_SIZE + i] = pixels[last * CANVAS_SIZE + y];
            pixels[last * CANVAS_SIZE + y] = pixels[x * CANVAS_SIZE + last];
            pixels[x * CANVAS_SIZE + last] = tmp;
        }
    }
    lv_obj_invalidate(canvas);
}
