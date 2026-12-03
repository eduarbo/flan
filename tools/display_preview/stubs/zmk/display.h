#pragma once
/* The real macro fetches the state on an event and redraws from the display queue; here the harness asks for it. */
#define ZMK_DISPLAY_WIDGET_LISTENER(listener, state_type, cb, state_func)                          \
    static void listener##_init(void) { cb(state_func(NULL)); }                                    \
    void sim_refresh_##listener(void) { cb(state_func(NULL)); }
