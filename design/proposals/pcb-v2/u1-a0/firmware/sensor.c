/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <zephyr/drivers/i2c.h>
#include <zephyr/drivers/sensor.h>
#include <zephyr/kernel.h>
#include <zephyr/pm/device.h>
#include <zephyr/sys/atomic.h>
#include <zephyr/sys/poweroff.h>
#include <zmk/pm.h>
#include <zmk/usb.h>
#include "power.h"

#define POWER DT_CHOSEN(zmk_battery)
#define U1_INIT_PRIORITY 75
BUILD_ASSERT(CONFIG_I2C_INIT_PRIORITY < U1_INIT_PRIORITY);
#ifdef CONFIG_ZMK_DISPLAY
BUILD_ASSERT(CONFIG_DISPLAY_INIT_PRIORITY > U1_INIT_PRIORITY);
#endif
static const struct i2c_dt_spec pmic = I2C_DT_SPEC_GET(POWER);
static K_MUTEX_DEFINE(bus);
static atomic_t last_mv;
int u1_last_mv(void) {
    return atomic_get(&last_mv);
}
static struct u1_low low;
static void check_low(struct k_work *work);
static K_WORK_DELAYABLE_DEFINE(low_work, check_low);
/* Inspect via SWD. An even sequence that stays constant brackets a coherent read. */
volatile struct {
    uint32_t sequence, uptime_ms;
    struct u1_sample sample;
    int result;
} u1_probe;

int u1_rd(uint16_t reg, uint8_t *value) {
    uint8_t addr[] = {reg >> 8, reg & 255};
    return i2c_write_read_dt(&pmic, addr, sizeof(addr), value, 1);
}

int u1_wr(uint16_t reg, uint8_t value) {
    uint8_t data[] = {reg >> 8, reg & 255, value};
    return i2c_write_dt(&pmic, data, sizeof(data));
}

/* At POST_KERNEL the scheduler may not be available. */
void u1_wait_ms(unsigned ms) {
    if (k_is_pre_kernel()) k_busy_wait(ms * 1000);
    else k_msleep(ms);
}

static int resume_bus(void) {
    int rc = pm_device_action_run(pmic.bus, PM_DEVICE_ACTION_RESUME);
    return rc == -EALREADY ? 0 : rc;
}

static int suspend_bus(int result) {
    int rc = pm_device_action_run(pmic.bus, PM_DEVICE_ACTION_SUSPEND);
    return result || rc == -EALREADY ? result : rc;
}

#ifdef FLAN_U1_TOUCH_BENCH
#include "touch_power.h"
int flan_aux_check(bool cut) {
    if (!device_is_ready(DEVICE_DT_GET(POWER))) return -ENODEV;
    k_mutex_lock(&bus, K_FOREVER);
    int rc = resume_bus();
    if (!rc) rc = suspend_bus(flan_aux_guard(cut));
    k_mutex_unlock(&bus);
    return rc;
}
#endif

int u1_panel_power(bool on) {
    if (!device_is_ready(DEVICE_DT_GET(POWER))) return -ENODEV;
    k_mutex_lock(&bus, K_FOREVER);
    int rc = resume_bus();
    if (!rc) rc = suspend_bus(u1_set_panel(on));
    k_mutex_unlock(&bus);
    return rc;
}

/* Caller holds the bus. Internal confirmation samples must not replace a ZMK result. */
static int measure(bool report, bool *empty) {
    struct u1_sample sample = {0};
    int rc = resume_bus();
    if (!rc) rc = suspend_bus(u1_sample(&sample));
    if (report) atomic_set(&last_mv, rc ? 0 : sample.mv);
    ++u1_probe.sequence;
    u1_probe.sample = sample;
    u1_probe.result = rc;
    u1_probe.uptime_ms = k_uptime_get_32();
    ++u1_probe.sequence;
    *empty = u1_low_update(&low, rc, sample.mv, u1_probe.uptime_ms);
    if (low.count && (!*empty || report)) {
        k_work_schedule(&low_work, K_MSEC(*empty ? 1 : U1_LOW_INTERVAL_MS));
    }
    return rc;
}

static void check_low(struct k_work *work) {
    bool empty = false;
    k_mutex_lock(&bus, K_FOREVER);
    if (low.count) (void)measure(false, &empty);
    k_mutex_unlock(&bus);
    if (!empty || zmk_usb_is_powered()) return;
    if (zmk_pm_suspend_devices() < 0) {
        zmk_pm_resume_devices();
        return;
    }
    sys_poweroff();
}

static int fetch(const struct device *dev, enum sensor_channel chan) {
    if (chan != SENSOR_CHAN_VOLTAGE && chan != SENSOR_CHAN_ALL) return -ENOTSUP;
    bool empty;
    k_mutex_lock(&bus, K_FOREVER);
    int rc = measure(true, &empty);
    k_mutex_unlock(&bus);
    return rc;
}

static int get(const struct device *dev, enum sensor_channel chan, struct sensor_value *out) {
    if (chan != SENSOR_CHAN_VOLTAGE) return -ENOTSUP;
    int mv = u1_last_mv();
    if (!mv) return -ENODATA;
    out->val1 = mv / 1000;
    out->val2 = (mv % 1000) * 1000;
    return 0;
}

static int init(const struct device *dev) {
    if (!i2c_is_ready_dt(&pmic)) return -ENODEV;
    return suspend_bus(u1_start(IS_ENABLED(CONFIG_ZMK_DISPLAY)));
}

static const struct sensor_driver_api api = {.sample_fetch = fetch, .channel_get = get};
DEVICE_DT_DEFINE(POWER, init, NULL, NULL, NULL, POST_KERNEL, U1_INIT_PRIORITY, &api);
