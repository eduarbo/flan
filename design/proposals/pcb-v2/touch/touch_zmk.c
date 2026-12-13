/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <zephyr/kernel.h>
#include <zephyr/device.h>
#include <zephyr/input/input.h>
#include "pinnacle.h"
#define XY_KIND INPUT_EV_VENDOR_START
#ifdef CONFIG_ZMK_SPLIT_ROLE_CENTRAL
#include <zmk/hid.h>
#include <zmk/endpoints.h>
void flan_pointer_activity(void);
static void flan_xy_event(struct input_event *event) {
    int16_t x, y;
    if (event->type != XY_KIND || event->code != FLAN_XY || !event->sync ||
        !pin_unpack((uint32_t)event->value, &x, &y))
        return;
    flan_pointer_activity();
    zmk_hid_mouse_movement_set(x, y);
    (void)zmk_endpoints_send_mouse_report();
    zmk_hid_mouse_movement_set(0, 0);
}
INPUT_CALLBACK_DEFINE(DEVICE_DT_GET(DT_NODELABEL(flan_split_xy)), flan_xy_event);
#else
#include "touch_power.h"
#include <zephyr/drivers/i2c.h>
#include <zephyr/drivers/gpio.h>
#include <zephyr/pm/device.h>
#include <zmk/activity.h>
#include <zmk/split/bluetooth/peripheral.h>
#include <zmk/events/activity_state_changed.h>
#include <zmk/events/split_peripheral_status_changed.h>

#define PAD DT_NODELABEL(flan_pinnacle)
BUILD_ASSERT(DT_REG_ADDR(PAD) == PIN_ADDRESS);
BUILD_ASSERT(DT_SAME_NODE(DT_BUS(PAD), DT_NODELABEL(i2c0)));
static const struct gpio_dt_spec dr = GPIO_DT_SPEC_GET(PAD, irq_gpios);
static const struct i2c_dt_spec pad = I2C_DT_SPEC_GET(PAD);
static struct gpio_callback edge;
static K_MUTEX_DEFINE(lock);
static void service(struct k_work *work);
static K_WORK_DELAYABLE_DEFINE(pending, service);
static volatile int last_error, last_cut_error;
static bool prepared, armed;
static int send(const uint8_t *p, unsigned n) { return i2c_write_dt(&pad, p, n); }
static int receive(uint8_t *p, unsigned n) { return i2c_read_dt(&pad, p, n); }
static void settle(void) { k_busy_wait(50); }
static const struct pin_io ops = {send, receive, settle};
static struct pin_session session = {.io = &ops};

static int bus_power(enum pm_device_action action) {
    int rc = pm_device_action_run(pad.bus, action);
    return rc == -EALREADY ? 0 : rc;
}
static bool connected(void) {
    return zmk_activity_get_state() == ZMK_ACTIVITY_ACTIVE &&
           zmk_split_bt_peripheral_is_connected();
}
static void stop(int reason) {
    prepared = armed = false;
    int irq = gpio_pin_interrupt_configure_dt(&dr, GPIO_INT_DISABLE);
    int close = pin_close(&session);
    int pin = gpio_pin_configure_dt(&dr, GPIO_DISCONNECTED);
    int sleep = bus_power(PM_DEVICE_ACTION_SUSPEND);
    last_cut_error = flan_aux_check(true);
    last_error = reason ? reason : irq ? irq : close ? close : pin ? pin : sleep ? sleep : last_cut_error;
    k_work_cancel_delayable(&pending);
}
/* A missing power-on indication is not an idle, initialized sensor. */
static void expire(void) { stop(session.active ? 0 : -ETIMEDOUT); }
static void changed(const struct device *dev, struct gpio_callback *cb, uint32_t pins) {
    k_work_reschedule(&pending, K_NO_WAIT);
}
/* Work queue only. IRQ and timer wake the same worker. Recheck the line after
 * arming so an edge racing the timeout cannot strand an unread packet. */
static void service(struct k_work *work) {
    k_mutex_lock(&lock, K_FOREVER);
    uint32_t now = k_uptime_get_32();
    if (prepared) {
        uint32_t age = now - session.last_ms;
        if (!connected() || age >= PIN_TIMEOUT_MS)
            stop(!connected() ? -ECANCELED : -ETIMEDOUT);
        else
            k_work_reschedule(&pending, K_MSEC(PIN_TIMEOUT_MS - age));
    }
    if (!armed)
        goto done;
    if (!connected()) {
        stop(session.active ? 0 : -ECANCELED);
        goto done;
    }
    if (pin_expired(&session, now)) {
        expire();
        goto done;
    }
    int high = gpio_pin_get_dt(&dr);
    if (high < 0) {
        stop(high);
        goto done;
    }
    if (high) {
        uint32_t xy = 0;
        int rc = session.active ? pin_data(&session, now, &xy) : pin_open(&session, now);
        if (!rc && xy && connected())
            rc = input_report(DEVICE_DT_GET(PAD), XY_KIND, FLAN_XY, (int32_t)xy, true, K_NO_WAIT);
        if (rc) {
            stop(rc);
            goto done;
        }
    }
    uint32_t elapsed = k_uptime_get_32() - session.last_ms;
    if (elapsed >= PIN_TIMEOUT_MS) {
        expire();
        goto done;
    }
    k_work_reschedule(&pending, K_MSEC(PIN_TIMEOUT_MS - elapsed));
    high = gpio_pin_get_dt(&dr);
    if (high < 0)
        stop(high);
    else if (high)
        k_work_reschedule(&pending, K_MSEC(1));
done:
    k_mutex_unlock(&lock);
}
/* Both entry points are bench-only, with no caller in the firmware. A bounded
 * preparation window must start off. It never requests power or polls. */
int flan_touch_prepare(void) {
    k_mutex_lock(&lock, K_FOREVER);
    int rc;
    if (prepared || armed)
        rc = -EALREADY;
    else if (!device_is_ready(DEVICE_DT_GET(PAD)) || !connected())
        rc = -ENOTCONN;
    else {
        last_cut_error = rc = flan_aux_check(true);
        if (!rc) {
            prepared = true;
            session.last_ms = k_uptime_get_32();
            k_work_reschedule(&pending, K_MSEC(PIN_TIMEOUT_MS));
        }
    }
    k_mutex_unlock(&lock);
    return rc;
}

/* The bench must independently establish a fresh supply cycle at J3. */
int flan_touch_begin(void) {
    k_mutex_lock(&lock, K_FOREVER);
    int rc = 0;
    if (armed)
        rc = -EALREADY;
    else if (!prepared)
        rc = -EACCES;
    else {
        prepared = false;
        if (!device_is_ready(DEVICE_DT_GET(PAD)) || !connected())
            rc = -ENOTCONN;
        else if (pin_expired(&session, k_uptime_get_32()))
            rc = -ETIMEDOUT;
        else
            rc = flan_aux_check(false);
        if (!rc)
            rc = bus_power(PM_DEVICE_ACTION_RESUME);
        if (!rc)
            rc = gpio_pin_configure_dt(&dr, GPIO_INPUT);
        if (!rc)
            rc = gpio_pin_interrupt_configure_dt(&dr, GPIO_INT_EDGE_TO_ACTIVE);
        if (rc)
            stop(rc);
        else {
            last_error = 0;
            session.last_ms = k_uptime_get_32();
            armed = true;
            k_work_reschedule(&pending, K_NO_WAIT);
        }
    }
    k_mutex_unlock(&lock);
    return rc;
}
static int halt(const zmk_event_t *event) {
    if (!connected()) {
        k_mutex_lock(&lock, K_FOREVER);
        if (armed || prepared)
            stop(session.active ? 0 : -ECANCELED);
        k_mutex_unlock(&lock);
    }
    return ZMK_EV_EVENT_BUBBLE;
}
ZMK_LISTENER(flan_pointer, halt);
ZMK_SUBSCRIPTION(flan_pointer, zmk_activity_state_changed);
ZMK_SUBSCRIPTION(flan_pointer, zmk_split_peripheral_status_changed);

static int attach(const struct device *dev) {
    if (!i2c_is_ready_dt(&pad) || !gpio_is_ready_dt(&dr))
        return -ENODEV;
    int rc = bus_power(PM_DEVICE_ACTION_SUSPEND);
    if (!rc)
        rc = gpio_pin_configure_dt(&dr, GPIO_DISCONNECTED);
    if (!rc) {
        gpio_init_callback(&edge, changed, BIT(dr.pin));
        rc = gpio_add_callback(dr.port, &edge);
    }
    return rc;
}
DEVICE_DT_DEFINE(PAD, attach, NULL, NULL, NULL, POST_KERNEL, 88, NULL);
#endif
