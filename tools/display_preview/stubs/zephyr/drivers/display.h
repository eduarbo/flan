/* Host display transport; pixels are produced by Zephyr's original LVGL callbacks. */
#pragma once
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
struct device { int unused; };
#define PIXEL_FORMAT_MONO01 (1 << 1)
#define PIXEL_FORMAT_MONO10 (1 << 2)
#define SCREEN_INFO_MONO_VTILED (1 << 0)
#define SCREEN_INFO_MONO_MSB_FIRST (1 << 1)
#define SCREEN_INFO_EPD (1 << 2)
#define SCREEN_INFO_DOUBLE_BUFFER (1 << 3)
#define SCREEN_INFO_X_ALIGNMENT_WIDTH (1 << 4)
struct display_capabilities {
    uint16_t x_resolution, y_resolution;
    uint32_t supported_pixel_formats, current_pixel_format, screen_info;
};
struct display_buffer_descriptor {
    uint32_t buf_size;
    uint16_t width, height, pitch;
};
int display_write(const struct device *, uint16_t, uint16_t,
                  const struct display_buffer_descriptor *, const void *);
int display_blanking_on(const struct device *);
int display_blanking_off(const struct device *);
