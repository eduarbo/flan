/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <zephyr/init.h>
#include <zephyr/kernel.h>
#include <hal/nrf_power.h>

/* nRF52840 RAM0..7 cover 64 KiB. RAM8 S0 covers the next 32 KiB.
 * The isolated 64 KiB build excludes all of RAM8 from the linker. */
BUILD_ASSERT(IS_ENABLED(CONFIG_SOC_NRF52840_QIAA));
#ifdef FLAN_U1_DOCK_64
BUILD_ASSERT(CONFIG_SRAM_SIZE == 64);
#define LOW_REQUIRED 0u
#define LOW_DISABLED NRF_POWER_RAMPOWER_S0POWER_MASK
#else
BUILD_ASSERT(IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL));
BUILD_ASSERT(CONFIG_SRAM_SIZE == 96);
#define LOW_REQUIRED NRF_POWER_RAMPOWER_S0POWER_MASK
#define LOW_DISABLED 0u
#endif
BUILD_ASSERT(CONFIG_SRAM_BASE_ADDRESS == 0x20000000 && CONFIG_SRAM_OFFSET == 0);
BUILD_ASSERT(DT_REG_ADDR(DT_CHOSEN(zephyr_sram)) == CONFIG_SRAM_BASE_ADDRESS);
BUILD_ASSERT(DT_REG_SIZE(DT_CHOSEN(zephyr_sram)) == CONFIG_SRAM_SIZE * 1024);

#define UPPER (LOW_DISABLED | NRF_POWER_RAMPOWER_S1POWER_MASK | NRF_POWER_RAMPOWER_S2POWER_MASK | \
               NRF_POWER_RAMPOWER_S3POWER_MASK | NRF_POWER_RAMPOWER_S4POWER_MASK | \
               NRF_POWER_RAMPOWER_S5POWER_MASK)
BUILD_ASSERT(UPPER == (CONFIG_SRAM_SIZE == 64 ? 0x3f : 0x3e));

volatile struct {
    uint32_t before, after;
    int result;
} u1_ram_probe;

static int u1_limit_ram(void) {
    uint32_t before = nrf_power_rampower_mask_get(NRF_POWER, 8);
    int rc = 0;
    /* Respect an existing retention request. Never modify System OFF bits. */
    if ((before & LOW_REQUIRED) != LOW_REQUIRED || (before & (UPPER << 16))) {
        rc = -EBUSY;
    } else if (before & UPPER) {
        nrf_power_rampower_mask_off(NRF_POWER, 8, UPPER);
        __DSB();
    }
    uint32_t after = nrf_power_rampower_mask_get(NRF_POWER, 8);
    if (!rc && after != (before & ~UPPER)) rc = -EIO;
    u1_ram_probe.before = before;
    u1_ram_probe.after = after;
    u1_ram_probe.result = rc;
    return rc;
}

SYS_INIT(u1_limit_ram, APPLICATION, 90);
