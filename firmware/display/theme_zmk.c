/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Light/dark without reflashing: one keymap behavior, run on both halves by the split. */
#define DT_DRV_COMPAT flan_display_theme
#include <zephyr/device.h>
#include <zephyr/kernel.h>
#include <zephyr/settings/settings.h>
#include <drivers/behavior.h>
#include <zmk/behavior.h>
#include "theme.h"

#define COMPILED IS_ENABLED(CONFIG_FLAN_DISPLAY_DARK)
static bool dark = COMPILED;
bool flan_theme_dark(void) { return dark; }

static void save(struct k_work *work) {
    (void)work;
    uint8_t stored = flan_theme_pack(dark, COMPILED);
    settings_save_one("flan/theme", &stored, sizeof(stored));
}
static K_WORK_DELAYABLE_DEFINE(save_work, save);
static int load(const char *name, size_t len, settings_read_cb read, void *arg) {
    uint8_t stored;
    if (settings_name_steq(name, "theme", NULL) && len == sizeof(stored) &&
        read(arg, &stored, sizeof(stored)) == sizeof(stored) && flan_theme_unpack(stored, COMPILED, &dark))
        flan_display_changed();
    return 0;
}
SETTINGS_STATIC_HANDLER_DEFINE(flan_theme, "flan", NULL, load, NULL, NULL);

static int pressed(struct zmk_behavior_binding *binding, struct zmk_behavior_binding_event event) {
    (void)event;
    if (flan_theme_applies(binding->param1, !IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL))) {
        dark = !dark;
        flan_display_changed();
        /* The same flash-wear debounce ZMK uses for its own settings. */
        k_work_reschedule(&save_work, K_MSEC(CONFIG_ZMK_SETTINGS_SAVE_DEBOUNCE));
    }
    return ZMK_BEHAVIOR_OPAQUE;
}
static int released(struct zmk_behavior_binding *binding, struct zmk_behavior_binding_event event) {
    (void)binding; (void)event;
    return ZMK_BEHAVIOR_OPAQUE;
}
static const struct behavior_driver_api api = {.locality = BEHAVIOR_LOCALITY_GLOBAL,
    .binding_pressed = pressed, .binding_released = released};
BEHAVIOR_DT_INST_DEFINE(0, NULL, NULL, NULL, NULL, POST_KERNEL, CONFIG_KERNEL_INIT_PRIORITY_DEFAULT, &api);
