#pragma once
typedef struct zmk_event zmk_event_t;
#define ZMK_LISTENER(...)
#define ZMK_SUBSCRIPTION(listener, event) struct sim_subscription_##listener##_##event
