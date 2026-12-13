/* SPDX-License-Identifier: GPL-3.0-or-later */
#define DT_DRV_COMPAT flan_power_mode
#include <zephyr/kernel.h>
#include <zephyr/sys/atomic.h>
#include <drivers/behavior.h>
#include "mode.h"
#include "power.h"
#include "sync.h"
#include "theme.h"

BUILD_ASSERT(IS_ENABLED(CONFIG_FLAN_DISPLAY_SYNC));

/* flan_keys_word uses bits 0..7 and 16..23. The absolute choice rides in
 * existing status snapshots, including when the peripheral rejoins. */
#define MODE_PRESENT BIT(24)
#define MODE_ECO BIT(25)
#define MODE_REPLAY BIT(26)
#define MODE_SUPPLY (7u << 27)
static atomic_t eco = ATOMIC_INIT(1);
bool flan_mode_eco(void) { return atomic_get(&eco) != 0; }

#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
#include <zephyr/bluetooth/conn.h>
#include <zephyr/settings/settings.h>

static atomic_t notice;
static atomic_t replay;
static uint8_t saved = 1;
bool flan_mode_notice(void) { return atomic_get(&notice) != 0; }

uint32_t __real_flan_keys_local(void);
uint32_t __wrap_flan_keys_local(void) {
    return __real_flan_keys_local() | MODE_PRESENT | (flan_mode_eco() ? MODE_ECO : 0)
        | (atomic_get(&replay) ? MODE_REPLAY : 0) | ((uint32_t)flan_local_supply() << 27);
}

/* Early split packets may precede GATT discovery. Force one fresh snapshot
 * even on a quick reconnect. No periodic traffic or idle wake-up loop. */
static void mode_replay(struct k_work *work) {
    atomic_xor(&replay, 1);
    flan_sync_touch();
}
static K_WORK_DELAYABLE_DEFINE(replay_work, mode_replay);
void flan_replay_supply(void) {
    k_work_reschedule(&replay_work, K_SECONDS(2));
}
static void mode_connected(struct bt_conn *conn, uint8_t err) {
    struct bt_conn_info info;
    if (!err && !bt_conn_get_info(conn, &info) && info.role == BT_CONN_ROLE_CENTRAL)
        flan_replay_supply();
}
BT_CONN_CB_DEFINE(flan_mode_conn) = {.connected = mode_connected};

static int mode_load(const char *name, size_t len, settings_read_cb read, void *arg) {
    uint8_t value;
    if (!strcmp(name, "eco") && len == sizeof(value) &&
        read(arg, &value, sizeof(value)) == sizeof(value) && value <= 1) {
        saved = value;
        atomic_set(&eco, value);
        flan_sync_touch();
        flan_display_changed();
    }
    return 0;
}
SETTINGS_STATIC_HANDLER_DEFINE(flan_mode, "flanmode", NULL, mode_load, NULL, NULL);

static void mode_finish(struct k_work *work) {
    uint8_t value = flan_mode_eco();
    atomic_clear(&notice);
    flan_display_changed();
    if (value != saved && !settings_save_one("flanmode/eco", &value, sizeof(value)))
        saved = value;
}
static K_WORK_DELAYABLE_DEFINE(finish_work, mode_finish);

static int mode_pressed(struct zmk_behavior_binding *binding, struct zmk_behavior_binding_event event) {
    atomic_xor(&eco, 1);
    atomic_set(&notice, 1);
    flan_display_changed();
    flan_sync_touch();
    k_work_reschedule(&finish_work, K_MSEC(1500));
    flan_replay_supply();
    return ZMK_BEHAVIOR_OPAQUE;
}
static int mode_released(struct zmk_behavior_binding *binding, struct zmk_behavior_binding_event event) {
    return ZMK_BEHAVIOR_OPAQUE;
}
static const struct behavior_driver_api api = {
    .locality = BEHAVIOR_LOCALITY_CENTRAL,
    .binding_pressed = mode_pressed, .binding_released = mode_released,
};
BEHAVIOR_DT_INST_DEFINE(0, NULL, NULL, NULL, NULL, POST_KERNEL, CONFIG_KERNEL_INIT_PRIORITY_DEFAULT, &api);
#else
bool flan_mode_notice(void) { return false; }
static atomic_t peer;
enum flan_supply flan_peer_supply(void) { return atomic_get(&peer); }

struct flan_route __real_flan_sync_route(uint8_t *, uint8_t *, uint32_t *);
struct flan_route __wrap_flan_sync_route(uint8_t *mods, uint8_t *windows, uint32_t *keys) {
    struct flan_route route = __real_flan_sync_route(mods, windows, keys);
    if (*keys & MODE_PRESENT) atomic_set(&eco, !!(*keys & MODE_ECO));
    uint8_t value = (*keys & MODE_SUPPLY) >> 27;
    atomic_set(&peer, (*keys & MODE_PRESENT) && value <= SUPPLY_LOW ? value : SUPPLY_UNKNOWN);
    *keys &= ~(MODE_PRESENT | MODE_ECO | MODE_REPLAY | MODE_SUPPLY);
    return route;
}
#endif
