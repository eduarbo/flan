/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Execute the peripheral worker unchanged, with RTOS, PMIC and sensor I/O doubles.
 * No scheduler, thread interleavings or physical power behaviour are inferred. */
#include "pinnacle.h"
#include <assert.h>
#include <stdio.h>
#include <string.h>

struct device {
    int unused;
};
struct gpio_dt_spec {
    int port, pin;
};
struct i2c_dt_spec {
    int bus;
};
struct gpio_callback {
    int unused;
};
struct k_work {
    int unused;
};
typedef int zmk_event_t;
enum pm_device_action { PM_DEVICE_ACTION_RESUME, PM_DEVICE_ACTION_SUSPEND };
enum {
    GPIO_INPUT = 1,
    GPIO_DISCONNECTED = 0,
    GPIO_INT_DISABLE = 0,
    GPIO_INT_EDGE_TO_ACTIVE = 1,
    ZMK_ACTIVITY_ACTIVE = 1,
    ZMK_EV_EVENT_BUBBLE = 0,
    INPUT_EV_VENDOR_START = 0xf0
};
static bool running, linked, ready, on, input, irq_enabled, locked, inject, deny;
static int delay, dr_value, pos;
static uint32_t tick, report;
static uint8_t registers[32];
static unsigned transfers, messages;
#define DT_NODELABEL(n) 0
#define DT_REG_ADDR(n) PIN_ADDRESS
#define DT_SAME_NODE(n, b) 1
#define GPIO_DT_SPEC_GET(n, p) {0, 15}
#define I2C_DT_SPEC_GET(n) {0}
#define BUILD_ASSERT(e) _Static_assert(e, #e)
#define K_MUTEX_DEFINE(n) int n
#define K_WORK_DELAYABLE_DEFINE(n, f) int n
#define k_mutex_lock(m, t)                                                                         \
    do {                                                                                           \
        assert(!locked);                                                                           \
        locked = true;                                                                             \
    } while (0)
#define k_mutex_unlock(m)                                                                          \
    do {                                                                                           \
        assert(locked);                                                                            \
        locked = false;                                                                            \
    } while (0)
#define K_NO_WAIT 0
#define K_MSEC(x) (x)
#define k_uptime_get_32() tick
#define k_work_reschedule(w, t)                                                                    \
    do {                                                                                           \
        delay = (t);                                                                               \
    } while (0)
#define k_work_cancel_delayable(w)                                                                 \
    do {                                                                                           \
        delay = -1;                                                                                \
    } while (0)
#define DEVICE_DT_GET(n) NULL
#define DEVICE_DT_DEFINE(...)
#define ZMK_LISTENER(...)
#define ZMK_SUBSCRIPTION(...)
#define device_is_ready(dev) ready
#define i2c_is_ready_dt(p) ready
#define gpio_is_ready_dt(p) ready
#define gpio_init_callback(...)
#define gpio_add_callback(...) 0
#define gpio_pin_configure_dt(p, v) (input = (v), 0)
#define gpio_pin_interrupt_configure_dt(p, v) (irq_enabled = (v), 0)
#define zmk_activity_get_state() running
#define zmk_split_bt_peripheral_is_connected() linked
#define k_busy_wait(us) assert((us) == 50)
static int pm_device_action_run(int bus, enum pm_device_action op) {
    if (on == (op == PM_DEVICE_ACTION_RESUME))
        return -EALREADY;
    on = op == PM_DEVICE_ACTION_RESUME;
    return 0;
}
static int gpio_pin_get_dt(const struct gpio_dt_spec *pin) {
    assert(input && irq_enabled && locked && pin->pin == 15);
    return dr_value;
}
static int i2c_write_dt(const struct i2c_dt_spec *spec, const uint8_t *bytes, unsigned n) {
    assert(locked && on);
    transfers++;
    if (inject)
        return -EIO;
    pos = bytes[0] & 31;
    if (n == 2) {
        registers[pos] = bytes[1];
        if (pos == 2)
            dr_value = 0;
    }
    return 0;
}
static int i2c_read_dt(const struct i2c_dt_spec *spec, uint8_t *out, unsigned n) {
    assert(locked && on && pos + n <= sizeof registers);
    transfers++;
    memcpy(out, registers + pos, n);
    return 0;
}
static int input_report(void *dev, int type, int code, int32_t value, bool sync, int timeout) {
    assert(locked && on && linked && running && sync && !timeout);
    assert(type == INPUT_EV_VENDOR_START && code == FLAN_XY && value);
    if (deny)
        return -ENOSPC;
    messages++;
    report = (uint32_t)value;
    return 0;
}
#include "power.h"
#include "touch_zmk.c"

/* Drive only the hardware boundary. Power beyond the switch can be stuck
 * high or absent independently of the returned switch status. */
static bool stuck, write_failed, no_power, backfeed, unreadable;
static unsigned requests, reads;
static uint16_t fault_at;
static uint8_t status, charge, gpio, ldo;
int u1_wr(uint16_t reg, uint8_t value) {
    assert(locked && !armed && !on && !input && !irq_enabled);
    assert(reg == 0x803 && value == 1);
    requests++;
    if (write_failed) return -EIO;
    if (!stuck) status = 0;
    return 0;
}
void u1_wait_ms(unsigned ms) { assert(ms == 2 && locked); }
int u1_rd(uint16_t reg, uint8_t *value) {
    assert(locked && !on && !input && !irq_enabled);
    reads++;
    if (reg == fault_at) return -EIO;
    switch (reg) {
    case 0x804: *value = status; break;
    case 0x304: *value = charge; break;
    case 0x806: *value = gpio; break;
    case 0x809: *value = ldo; break;
    default: assert(false);
    }
    return 0;
}
int flan_aux_check(bool cut) { return flan_aux_guard(cut); }
static int read_supply(void) {
    return unreadable ? -EIO : (int)(backfeed || ((status & 4) && !no_power));
}
static int start_trial(void) {
    int rc = flan_touch_prepare();
    if (rc) return rc;
    if (read_supply() != 0) return -EBUSY;
    status = 20; /* external fixture */
    if (read_supply() != 1) return -EIO;
    return flan_touch_begin();
}

static void quiet(int reason) {
    assert(!prepared && !armed && !session.active && !on && !irq_enabled && !input && !locked);
    assert(last_error == reason && delay == -1);
    unsigned n = transfers;
    changed(NULL, NULL, 1 << 15);
    delay = -1; /* Drain a late callback from before disarm. */
    service(NULL);
    assert(transfers == n && !locked && delay == -1);
}
static void start(void) {
    linked = running = ready = true;
    inject = deny = false;
    registers[0] = 7;
    registers[2] = 8;
    dr_value = 1;
    assert(!start_trial() && input && on && irq_enabled && !delay);
    assert(flan_touch_begin() == -EALREADY);
    service(NULL);
    assert(armed && session.active && delay == PIN_TIMEOUT_MS && !locked);
}
static void move(uint8_t x) {
    registers[2] = 4;
    registers[18] = 8;
    registers[19] = x;
    dr_value = 1;
    unsigned n = transfers;
    changed(NULL, NULL, 1 << 15);
    assert(!delay && n == transfers); /* IRQ never does I2C. */
    service(NULL);
}
static void expire_window(void) {
    assert(prepared && !armed && !on);
    tick += PIN_TIMEOUT_MS;
    service(NULL);
    quiet(-ETIMEDOUT);
}
static void test_rail(void) {
    unsigned n = transfers, out = messages;
    linked = running = ready = true;
    inject = deny = false;
    dr_value = 0;
    assert(flan_touch_begin() == -EACCES);
    unreadable = true;
    assert(start_trial() == -EBUSY);
    expire_window();
    unreadable = false;
    backfeed = true;
    assert(start_trial() == -EBUSY && !status);
    expire_window();
    backfeed = false;
    no_power = true;
    assert(start_trial() == -EIO && status && !armed);
    expire_window();
    no_power = false;
    assert(!status && !last_cut_error);
    assert(!flan_touch_prepare());
    assert(flan_touch_prepare() == -EALREADY);
    assert(flan_touch_begin() == -EIO);
    quiet(-EIO);
    assert(!flan_touch_prepare());
    status = 20;
    tick += PIN_TIMEOUT_MS;
    assert(flan_touch_begin() == -ETIMEDOUT && !status);
    quiet(-ETIMEDOUT);
    assert(!flan_touch_prepare());
    status = 20;
    changed(NULL, NULL, 1 << 15);
    tick++;
    service(NULL);
    assert(delay == PIN_TIMEOUT_MS - 1);
    linked = false;
    halt(NULL);
    quiet(-ECANCELED);
    linked = true;
    assert(!status);
    unsigned count = reads;
    write_failed = true;
    assert(flan_touch_prepare() == -EIO && reads == count + 1 && !prepared);
    write_failed = false;
    for (unsigned i = 0; i < 4; i++) {
        uint16_t reg = (uint16_t[]){0x804, 0x304, 0x806, 0x809}[i];
        fault_at = reg;
        assert(flan_touch_prepare() == -EIO && !prepared);
        fault_at = 0;
        assert(!flan_touch_prepare());
        status = 20;
        fault_at = reg;
        assert(flan_touch_begin() == -EIO && !status && last_cut_error == -EIO);
        quiet(-EIO);
        fault_at = 0;
    }
    for (unsigned i = 0; i < 3; i++) {
        uint8_t *setting = (uint8_t *[]){&charge, &gpio, &ldo}[i];
        *setting = 1;
        assert(flan_touch_prepare() == -EPERM && !prepared);
        *setting = 0;
        assert(!flan_touch_prepare());
        status = 20;
        *setting = 1;
        assert(flan_touch_begin() == -EPERM && !status);
        quiet(-EPERM);
        *setting = 0;
    }
    assert(!start_trial() && !session.active);
    assert(flan_touch_prepare() == -EALREADY && status);
    stuck = true;
    tick += PIN_TIMEOUT_MS;
    service(NULL);
    quiet(-ETIMEDOUT);
    assert(last_cut_error == -EBUSY && status && transfers == n);
    assert(flan_touch_begin() == -EACCES);
    assert(start_trial() == -EBUSY && !armed);
    stuck = false;
    /* A powered bus with stale movement flags is not a fresh POR. */
    registers[0] = 7;
    registers[2] = 4;
    dr_value = 1;
    assert(!start_trial());
    service(NULL);
    quiet(-EAGAIN);
    assert(messages == out && !status && !last_cut_error);
    registers[2] = 8;
    assert(!start_trial());
    service(NULL);
    assert(session.active && messages == out);
    unsigned writes = requests;
    count = reads;
    move(23);
    assert(messages == out + 1 && report == 23 && reads == count && requests == writes);
    tick += PIN_TIMEOUT_MS;
    service(NULL);
    quiet(0);
    assert(!status && !last_cut_error && requests == writes + 1);
    puts("Power: off, timeout, independent supply, backfeed, stuck, read/write errors, policy, POR OK");
}
int main(void) {
    assert(attach(NULL) == -ENODEV);
    ready = true;
    assert(!attach(NULL) && !on && !irq_enabled && !input);
    running = true;
    assert(flan_touch_prepare() == -ENOTCONN && !transfers);
    linked = true;
    assert(!start_trial());
    service(NULL);
    assert(!transfers && delay == 1500);
    tick += 1500;
    service(NULL);
    quiet(-ETIMEDOUT);
    assert(!transfers && !messages);
    /* A late power-on edge must not revive an expired session. */
    dr_value = 1;
    changed(NULL, NULL, 1 << 15);
    service(NULL);
    assert(!armed && !on && !transfers && !messages && last_error == -ETIMEDOUT);
    dr_value = 0;
    assert(!start_trial() && last_error == 0);
    linked = false;
    halt(NULL);
    quiet(-ECANCELED);
    linked = true;
    assert(!start_trial());
    running = false;
    service(NULL);
    quiet(-ECANCELED);
    running = true;
    /* A new valid startup just inside the deadline can deliver its first motion. */
    tick = UINT32_MAX - 150 - (PIN_TIMEOUT_MS - 1);
    assert(!start_trial() && last_error == 0);
    service(NULL);
    tick += PIN_TIMEOUT_MS - 1;
    registers[0] = 7;
    registers[2] = 8;
    dr_value = 1;
    changed(NULL, NULL, 1 << 15);
    service(NULL);
    assert(armed && session.active && !messages && delay == PIN_TIMEOUT_MS);
    tick += 100;
    move(17);
    assert(messages == 1 && report == 17 && delay == 1500);
    tick += 1499;
    move(0);
    assert(messages == 1 && delay == 1);
    tick++;
    service(NULL);
    quiet(0);
    assert(!registers[4] && registers[3] == 2);
    start();
    linked = false;
    halt(NULL);
    quiet(0);
    start();
    running = false;
    halt(NULL);
    quiet(0);
    start();
    inject = true;
    move(2);
    quiet(-EIO);
    start();
    deny = true;
    move(3);
    quiet(-ENOSPC);
    start();
    dr_value = -EFAULT;
    service(NULL);
    quiet(-EFAULT);
    assert(messages == 1);
    test_rail();
    puts("Worker: POR timeout, late IRQ, cancellation, fresh start, inactivity, wrap, disconnect, idle, I2C, queue, GPIO OK");
}
