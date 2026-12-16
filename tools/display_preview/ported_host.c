#include "input_packet.h"
/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Host-only I/O. view.c and render.c are also compiled into the ARM firmware. */
#include <assert.h>
#include <stdlib.h>
#include <stdio.h>
#include <string.h>
#include <time.h>
#include <lvgl_display.h>
#include <zephyr/kernel.h>
#include "view.h"
#include "boot.h"
#include "pet_growth.h"

static struct otter_growth pet_progress;
static uint32_t pet_serial;
static uint8_t pet_preview = 255, pet_command, game_pair;
void flan_ported_game_pair(unsigned pair) { game_pair = pair<=2?pair:0; }
unsigned flan_ported_pet(uint32_t age, uint32_t active, unsigned stage, unsigned command, uint32_t serial) {
    pet_progress = (struct otter_growth){age, active > age ? age : active};
    pet_preview = stage <= 3 ? stage : 255;
    pet_command = command <= 2 ? command : 0; pet_serial = serial;
    return otter_stage(&pet_progress);
}

static size_t heap_current, heap_peak, allocations;
typedef union { size_t size; max_align_t align; } allocation;
void *lvgl_malloc(size_t n) {
    allocation *p = malloc(sizeof(*p) + n); assert(p);
    p->size = n; heap_current += n; ++allocations;
    if (heap_current > heap_peak) heap_peak = heap_current;
    return p + 1;
}
void lvgl_free(void *ptr) {
    if (!ptr) return;
    allocation *p = (allocation *)ptr - 1; heap_current -= p->size; free(p);
}
void *lvgl_realloc(void *ptr, size_t n) {
    if (!ptr) return lvgl_malloc(n);
    if (!n) { lvgl_free(ptr); return NULL; }
    allocation *old = (allocation *)ptr - 1;
    void *out = lvgl_malloc(n); memcpy(out, ptr, n < old->size ? n : old->size); lvgl_free(ptr); return out;
}
static uint32_t ticks;
uint32_t k_uptime_get_32(void) { return ticks; }
static uint8_t panel[FLAN_FRAME_BYTES], draw_buffer[FLAN_FRAME_BYTES] __attribute__((aligned(4)));
static unsigned flushes, transferred;
int display_write(const struct device *dev, uint16_t x, uint16_t y, const struct display_buffer_descriptor *desc, const void *buf) {
    (void)dev;
    assert(x == 0 && desc->width == 160 && desc->pitch == 160);
    assert(y + desc->height <= 68 && desc->buf_size == desc->height * 20);
    memcpy(panel + y * 20, buf, desc->buf_size); ++flushes; transferred += desc->buf_size;
    return 0;
}
int display_blanking_on(const struct device *dev) { (void)dev; return 0; }
int display_blanking_off(const struct device *dev) { (void)dev; return 0; }
static lv_disp_draw_buf_t draw;
static lv_disp_drv_t driver;
static struct lvgl_disp_data display;
/* 0-17 as before; then shared, the message (clock, left hand, right hand, layer + peer design in bits 8–15, sticks), the shared
 * clock less this half's, the heat of 18 keys as nibbles in three words, the last key, what the
 * message asks of the automaton, and what the cell watch found (cell.h). 31-40 the layers' short
 * names; 41 the header (header.h): bit 0 no cell reading, 1 a charge known to run, 2 the percentage
 * hidden, 3 the route given in bits 8-17, 4 the Windows key for GUI. Without bit 3 the route comes
 * from the fields above, as the left half would read them; the right half does not know it then.
 * 42 the bottom band (header.h, flan_keys_word): bits 0-3 the modifiers whose one use is pending, 4-6 the
 * locks, 7 Caps Word, 16-23 the WPM, as the left tells the right; 8-9 the left's layer mark and 12-15 its base. Optional 43–44 contain the other hand's 18 three-bit heat levels. */
#define INPUTS 45
static uint32_t input[INPUTS], result[8];
uint32_t *flan_ported_input(void) { return input; }
const uint32_t *flan_ported_metrics(void) { return result; }
void flan_ported_init(void) {
    lv_init();
    display.cap.x_resolution = 160; display.cap.y_resolution = 68;
    display.cap.current_pixel_format = PIXEL_FORMAT_MONO01;
    display.cap.screen_info = SCREEN_INFO_X_ALIGNMENT_WIDTH;
    lv_disp_draw_buf_init(&draw, draw_buffer, NULL, 160 * 68);
    lv_disp_drv_init(&driver); driver.hor_res = 160; driver.ver_res = 68;
    driver.draw_buf = &draw; driver.user_data = &display;
    driver.full_refresh = IS_ENABLED(CONFIG_LV_Z_FULL_REFRESH);
    driver.flush_cb = lvgl_flush_cb_mono; driver.set_px_cb = lvgl_set_px_cb_mono; driver.rounder_cb = lvgl_rounder_cb_mono;
    assert(lv_disp_drv_register(&driver)); lv_scr_load(flan_view_create());
}
const uint8_t *flan_ported_boot(unsigned variant,unsigned elapsed,unsigned dark,unsigned preparing) {
    static uint8_t boot[FLAN_FRAME_BYTES];
    if (!flan_boot_draw(boot,variant,elapsed,dark,preparing)) return NULL;
    for(unsigned i=0;i<sizeof(boot);++i){unsigned b=boot[i];b=(b>>4)|(b<<4&240);b=(b>>2&51)|(b<<2&204);boot[i]=(b>>1&85)|(b<<1&170);}
    return boot;
}
static uint32_t wire_words[3];
const uint32_t *flan_ported_link_peek(uint32_t now) {
    struct flan_wire wire;
    bool game=flan_design_is_game(flan_view_metrics()->previous.design);
    if (!(game?flan_view_game_peek(&wire):flan_view_habitat_peek(now,&wire))) return NULL;
    wire_words[0]=wire.param1;wire_words[1]=wire.param2;wire_words[2]=wire.position;
    return wire_words;
}
void flan_ported_link_commit(uint32_t now,unsigned accepted) {
    if(flan_design_is_game(flan_view_metrics()->previous.design))flan_view_game_commit(accepted!=0);
    else flan_view_habitat_commit(now,accepted!=0);
}
unsigned flan_ported_link_receive(uint32_t now,uint32_t p1,uint32_t p2,unsigned position) {
    struct flan_wire wire={p1,p2,(uint8_t)position};
    if(position==GR_POSITION){flan_view_game_receive(wire,now);return 1;}
    return flan_view_habitat_receive(wire,now);
}
unsigned flan_ported_game_input(uint32_t shared_wall,unsigned held) { return flan_view_game_pulse(shared_wall,held&GS_INPUT_MASK); }
void flan_ported_game_pause(uint32_t now) { flan_view_game_pause(now); }
unsigned flan_ported_game_status(void) {
    const struct flan_display *d=flan_view_metrics();
    if(!flan_design_is_game(d->previous.design))return 0;
    const struct flan_game *g=gr_game(&d->scene.art.game);
    return g->running | g->over<<8 | (g->played&&!g->running&&!g->over)<<16;
}
const uint8_t *flan_ported_render(int configured) {
    const uint32_t *v = input;
    struct flan_input s = flan_preview_input(v, !IS_ENABLED(CONFIG_ZMK_SPLIT_ROLE_CENTRAL));
    s.pet_stage = pet_preview == 255 ? otter_stage(&pet_progress) : pet_preview;
    s.game_pair=game_pair;
#ifndef __EMSCRIPTEN__
    /* A disconnected panel uses a compact scene but keeps the paired board
     * for a paused game, as flan_sync_pair does on the keyboard. */
    if (s.shared && !s.link && s.design == s.sync.peer_design && flan_design_is_game(s.design))
        s.game_pair=2;
#endif
    s.pet_command = pet_command; s.pet_command_serial = pet_serial;
    if (configured) {
        s.design = CONFIG_FLAN_DISPLAY_DESIGN; s.dark = IS_ENABLED(CONFIG_FLAN_DISPLAY_DARK); s.keymap = IS_ENABLED(CONFIG_FLAN_KEYMAP_EDUARBO);
        s.show_percent = IS_ENABLED(CONFIG_FLAN_DISPLAY_BATTERY_PERCENT);
        /* eduarbo's comes from its layer, as the reference is given it; the others' is compiled in. */
        if (!IS_ENABLED(CONFIG_FLAN_KEYMAP_EDUARBO)) s.gui_windows = IS_ENABLED(CONFIG_FLAN_DISPLAY_GUI_WINDOWS);
        /* the names compiled in, as the firmware reads them */
        memset(s.layer_names, 0, sizeof(s.layer_names));
        const char *at = CONFIG_FLAN_DISPLAY_LAYER_NAMES;
        for (int i = 0; i < FLAN_LAYER_SLOTS && *at; ++i) { int n = 0; while (*at && *at != ',') { if (n < 5) s.layer_names[i][n++] = *at; ++at; } if (*at == ',') ++at; }
    }
    ticks = v[13];
    unsigned before = flushes, bytes = transferred;
    uint16_t next = flan_view_update(&s, ticks); lv_refr_now(NULL);
    const struct flan_display *metrics = flan_view_metrics();
    /* Verify physical rotation, polarity and bit order through real LVGL. */
    for (int i = 0; i < FLAN_FRAME_BYTES; ++i) for (int b = 0; b < 8; ++b)
        assert(!!(panel[i] & (1 << b)) == !!(metrics->image[i + 8] & (128 >> b)));
    result[0] = next; result[1] = metrics->renders; result[2] = metrics->changes;
    result[3] = flushes - before; result[4] = transferred - bytes;
    result[5] = heap_peak; result[6] = allocations; result[7] = metrics->mode;
    return panel;
}
#ifndef __EMSCRIPTEN__
int main(int argc, char **argv) {
    bool configured = argc == 2 && strcmp(argv[1], "--configured") == 0;
    if (argc != 1 && !configured) return 2;
    flan_ported_init();
    char line[1024]; setvbuf(stdout, NULL, _IONBF, 0);
    while (fgets(line, sizeof(line), stdin)) {
        unsigned a,b,c,e;
        if(sscanf(line,"P %u",&a)==1){const uint32_t *w=flan_ported_link_peek(a);if(w)printf("[%u,%u,%u]\n",w[0],w[1],w[2]);else puts("null");continue;}
        if(sscanf(line,"C %u %u",&a,&b)==2){flan_ported_link_commit(a,b);puts("true");continue;}
        if(sscanf(line,"R %u %u %u %u",&a,&b,&c,&e)==4){printf("%s\n",flan_ported_link_receive(a,b,c,e)?"true":"false");continue;}
        unsigned *v = input;
        /* The fields after the fifteenth may be left out: no shared state, no key pressed yet. */
        int read = 0; char *at = line;
        for (int used; read < INPUTS && sscanf(at, "%u%n", &v[read], &used) == 1; at += used) ++read;
        if (read < 15) return 2;
        for (int i = read; i < INPUTS; ++i) v[i] = i == 28 ? 255 : 0;
        clock_t start = clock(); flan_ported_render(configured);
        printf("{\"next_ms\":%u,\"renders\":%u,\"changes\":%u,\"flushes\":%u,\"bytes\":%u,\"heap_peak_host_bytes\":%u,\"allocations\":%u,\"activity\":%u,\"host_us\":%.1f}\n",
            result[0], result[1], result[2], result[3], result[4], result[5], result[6], result[7],
            (double)(clock() - start) * 1000000 / CLOCKS_PER_SEC);
        if (fwrite(panel, 1, sizeof(panel), stdout) != sizeof(panel)) return 1;
    }
    return 0;
}
#endif
