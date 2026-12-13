/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Only the peripheral needs a return path. One encrypted byte on a change
 * of supply or reserve band. No periodic reads or keyboard/HID traffic. */
#include <errno.h>
#include <zephyr/kernel.h>
#include <zephyr/bluetooth/bluetooth.h>
#include <zephyr/bluetooth/conn.h>
#include <zephyr/bluetooth/gatt.h>
#include "power.h"
#include "theme.h"
#include "sync.h"

#define POWER_UUID(n) BT_UUID_DECLARE_128(BT_UUID_128_ENCODE(0xb24be600 + (n), 0x7994, 0x4f2b, 0xa26d, 0x6ccefd8b5931))
static atomic_t supply;

uint8_t flan_local_supply(void) { return atomic_get(&supply); }

#if IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
static atomic_t peer, linked;
bool flan_supply_connected(void) { return atomic_get(&linked) != 0; }
enum flan_supply flan_peer_supply(void) { return atomic_get(&peer); }

void flan_supply_changed(enum flan_supply value) {
    if (atomic_set(&supply, value) != value) {
        flan_sync_touch();
        flan_replay_supply();
    }
}

static void adopt(uint8_t value) {
    if (value <= SUPPLY_LOW && atomic_set(&peer, value) != value)
        flan_display_changed();
}

/* This split has one peripheral. Initiate one read after encryption, using
 * the returned value handle and the immediately following CCC (see below). */
BUILD_ASSERT(CONFIG_ZMK_SPLIT_BLE_CENTRAL_PERIPHERALS == 1);
static struct bt_gatt_read_params query;
static struct bt_gatt_subscribe_params sub;
/* Held until disconnect so another security event cannot reuse a live sub. */
static atomic_t pending;
static atomic_t attempts;
static void discover(struct k_work *work);
static K_WORK_DELAYABLE_DEFINE(discovery, discover);

static void retry(void) {
    atomic_clear(&pending);
    if (atomic_inc(&attempts) < 2) k_work_reschedule(&discovery, K_SECONDS(1));
}

static uint8_t notified(struct bt_conn *conn, struct bt_gatt_subscribe_params *params,
                        const void *data, uint16_t len) {
    if (!data) {
        adopt(SUPPLY_UNKNOWN);
        return BT_GATT_ITER_STOP;
    }
    if (len == 1) adopt(*(const uint8_t *)data);
    return BT_GATT_ITER_CONTINUE;
}

static void subscribed(struct bt_conn *conn, uint8_t err, struct bt_gatt_subscribe_params *params) {
    if (err) {
        adopt(SUPPLY_UNKNOWN);
        retry();
    }
}

static uint8_t found(struct bt_conn *conn, uint8_t err, struct bt_gatt_read_params *params,
                     const void *data, uint16_t len) {
    if (err || !data || len != 1 || params->by_uuid.start_handle == UINT16_MAX) {
        retry();
        return BT_GATT_ITER_STOP;
    }
    sub = (struct bt_gatt_subscribe_params){
        .value_handle = params->by_uuid.start_handle, .ccc_handle = params->by_uuid.start_handle + 1,
        .value = BT_GATT_CCC_NOTIFY, .notify = notified, .subscribe = subscribed,
        .min_security = BT_SECURITY_L2,
    };
    atomic_set_bit(sub.flags, BT_GATT_SUBSCRIBE_FLAG_VOLATILE);
    if (bt_gatt_subscribe(conn, &sub)) retry();
    else adopt(*(const uint8_t *)data);
    return BT_GATT_ITER_STOP;
}

static bool split_link(struct bt_conn *conn) {
    struct bt_conn_info info;
    return !bt_conn_get_info(conn, &info) && info.role == BT_CONN_ROLE_CENTRAL;
}

static void begin_read(struct bt_conn *conn, void *unused) {
    if (!split_link(conn) || bt_conn_get_security(conn) < BT_SECURITY_L2 ||
        !atomic_cas(&pending, 0, 1)) return;
    static const struct bt_uuid_128 uuid = BT_UUID_INIT_128(
        BT_UUID_128_ENCODE(0xb24be601, 0x7994, 0x4f2b, 0xa26d, 0x6ccefd8b5931));
    query = (struct bt_gatt_read_params){
        .func = found, .handle_count = 0,
        .by_uuid = {.start_handle = 1, .end_handle = UINT16_MAX, .uuid = &uuid.uuid},
    };
    if (bt_gatt_read(conn, &query)) retry();
}
static void discover(struct k_work *work) {
    bt_conn_foreach(BT_CONN_TYPE_LE, begin_read, NULL);
}
static void secure(struct bt_conn *conn, bt_security_t level, enum bt_security_err err) {
    if (err || level < BT_SECURITY_L2 || !split_link(conn)) return;
    if (!atomic_set(&linked, 1)) flan_display_changed();
    atomic_clear(&attempts);
    k_work_reschedule(&discovery, K_MSEC(800));
}
static void drop(struct bt_conn *conn, uint8_t reason) {
    if (!split_link(conn)) return;
    k_work_cancel_delayable(&discovery);
    atomic_clear(&pending);
    atomic_clear(&linked);
    atomic_clear(&peer);
    flan_display_changed();
}
BT_CONN_CB_DEFINE(flan_supply_link) = {.security_changed = secure, .disconnected = drop};
#else
/* The peripheral only reports a shared snapshot while connected. */
bool flan_supply_connected(void) { return true; }
static ssize_t read_supply(struct bt_conn *conn, const struct bt_gatt_attr *attr,
                           void *buf, uint16_t len, uint16_t offset) {
    uint8_t value = flan_local_supply();
    return bt_gatt_attr_read(conn, attr, buf, len, offset, &value, sizeof(value));
}
static void publish(struct k_work *work);
static K_WORK_DELAYABLE_DEFINE(update, publish);
static atomic_t retries;
static void changed(void) {
    atomic_clear(&retries);
    k_work_reschedule(&update, K_MSEC(50));
}
static void enabled(const struct bt_gatt_attr *attr, uint16_t value) {
    if (value == BT_GATT_CCC_NOTIFY) changed();
}
BT_GATT_SERVICE_DEFINE(flan_supply_service,
    BT_GATT_PRIMARY_SERVICE(POWER_UUID(0)),
    BT_GATT_CHARACTERISTIC(POWER_UUID(1), BT_GATT_CHRC_READ | BT_GATT_CHRC_NOTIFY,
                           BT_GATT_PERM_READ_ENCRYPT, read_supply, NULL, NULL),
    BT_GATT_CCC(enabled, BT_GATT_PERM_READ_ENCRYPT | BT_GATT_PERM_WRITE_ENCRYPT));

static void publish(struct k_work *work) {
    uint8_t value = flan_local_supply();
    int err = bt_gatt_notify(NULL, &flan_supply_service.attrs[2], &value, sizeof(value));
    if ((err == -ENOMEM || err == -EAGAIN) && atomic_inc(&retries) < 2)
        k_work_reschedule(&update, K_MSEC(250));
}
void flan_supply_changed(enum flan_supply value) {
    if (atomic_set(&supply, value) != value) changed();
}
#endif
