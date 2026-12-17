/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "view.h"
#include "boot.h"
static struct flan_display display;
static lv_obj_t *surface;
/* The frame the panel is given: the renderer's, or the boot treatment's while it lasts. */
static const uint8_t *shown = display.image + 8;
#ifdef FLAN_V1_PACKED
bool flan_v1_copy_panel(lv_disp_drv_t *driver, uint8_t *dst, const uint8_t *src,
                        const lv_area_t *clip, const lv_area_t *buffer);
#endif
/* LVGL 8's indexed-image decoder allocates scanline buffers on each refresh.
 * Draw this already-rasterized 1-bit surface through the configured pixel
 * callback instead. LVGL retains clipping, invalidation and display flushing. */
static void paint(lv_event_t *event) {
    lv_draw_ctx_t *draw = lv_event_get_draw_ctx(event);
    lv_disp_drv_t *driver = lv_obj_get_disp(surface)->driver;
    const lv_area_t *clip = draw->clip_area, *buffer = draw->buf_area;
#ifdef FLAN_V1_PACKED
    if (flan_v1_copy_panel(driver, draw->buf, shown, clip, buffer)) return;
#endif
    int width = buffer->x2 - buffer->x1 + 1;
    int x1 = clip->x1 < 0 ? 0 : clip->x1, x2 = clip->x2 > 159 ? 159 : clip->x2;
    int y1 = clip->y1 < 0 ? 0 : clip->y1, y2 = clip->y2 > 67 ? 67 : clip->y2;
    for (int y = y1; y <= y2; ++y) for (int x = x1; x <= x2; ++x) {
        bool white = shown[y * 20 + x / 8] & (128 >> (x & 7));
        /* Sharp/MONO01 reverses LVGL colors at the pixel callback boundary. */
        driver->set_px_cb(driver, draw->buf, width, x - buffer->x1, y - buffer->y1,
            white ? lv_color_black() : lv_color_white(), LV_OPA_COVER);
    }
}
/* Nothing on this screen is drawn by LVGL: paint() copies a finished frame over the whole clip.
 * Its software renderer would only fill a background that is then covered, so the display gets a
 * context that draws nothing, and the linker leaves the renderer out of the image. */
static void draw_nothing(lv_draw_ctx_t *draw, const lv_draw_rect_dsc_t *style, const lv_area_t *area) {
    LV_UNUSED(draw); LV_UNUSED(style); LV_UNUSED(area);
}
void __wrap_lv_draw_sw_init_ctx(lv_disp_drv_t *driver, lv_draw_ctx_t *draw) {
    lv_memset_00(draw, driver->draw_ctx_size);
    draw->draw_rect = draw_nothing;
    draw->draw_bg = draw_nothing;
}
lv_obj_t *flan_view_create(void) {
    lv_obj_t *screen = lv_obj_create(NULL);
    lv_obj_remove_style_all(screen);
    lv_obj_set_size(screen, 160, 68);
    surface = lv_obj_create(screen);
    lv_obj_remove_style_all(surface);
    lv_obj_set_size(surface, 160, 68);
    lv_obj_add_event_cb(surface, paint, LV_EVENT_DRAW_MAIN, NULL);
    return screen;
}
uint16_t flan_view_update(const struct flan_input *s, uint32_t now) {
    uint16_t next = flan_display_step(&display, s, now);
#if CONFIG_FLAN_DISPLAY_BOOT
    /* The renderer runs from the first frame, so nothing that reads its state waits for the
     * treatment: this only draws over the scratch frame the step has finished with, and shows
     * that. Ready is knowing how the keys travel: by USB or the profile's computer on the left,
     * through the left half on the right. */
    static struct flan_boot boot;
    if (!boot.done) {
        bool ready = s->side ? s->link : s->route.active != FLAN_ROUTE_NONE;
        if (flan_boot_step(&boot, display.scratch, CONFIG_FLAN_DISPLAY_BOOT - 1, now, s->dark, ready)) {
            shown = display.scratch;
            lv_obj_invalidate(surface);
            return next && next < FLAN_BOOT_FRAME_MS ? next : FLAN_BOOT_FRAME_MS;
        }
        shown = display.image + 8;
        lv_obj_invalidate(surface);
        return next;
    }
#endif
    if (display.changed) {
        lv_area_t area = {.x1 = 0, .x2 = 159, .y1 = display.first_row, .y2 = display.last_row};
        lv_obj_invalidate_area(surface, &area);
    }
    return next;
}
void flan_view_invalidate(void) { lv_obj_invalidate(surface); }
void flan_view_suspend(uint32_t now) { flan_display_suspend(&display, now); }
const struct flan_display *flan_view_metrics(void) { return &display; }
struct flan_world *flan_view_world(void) { return &display.world; }

bool flan_view_habitat_peek(uint32_t now, struct flan_wire *w) { return flan_display_habitat_peek(&display,now,w); }
void flan_view_habitat_commit(uint32_t now, bool accepted) { flan_display_habitat_commit(&display,now,accepted); }
bool flan_view_habitat_receive(struct flan_wire w, uint32_t now) { return flan_display_habitat_receive(&display,w,now); }
void flan_view_habitat_abort(uint32_t now) { flan_display_habitat_abort(&display,now); }

static bool game_visible(void) { return display.initialized && flan_design_is_game(display.previous.design); }
bool flan_view_game_pulse(uint32_t wall, uint16_t held) {
    if (!game_visible() || !display.scene.art.game.central) return false;
    bool ok=gr_pulse(&display.scene.art.game,wall,held);display.game_dirty=true;return ok;
}
bool flan_view_game_peek(struct flan_wire *wire) {
    if(!game_visible())return false;
    const struct flan_wire *next=gr_peek(&display.scene.art.game);
    if(!next)return false;*wire=*next;return true;
}
void flan_view_game_commit(bool accepted) {
    if(game_visible()){gr_commit(&display.scene.art.game,accepted);}
}
bool flan_view_game_receive(struct flan_wire wire,uint32_t now) {
    if(!game_visible() || wire.position!=GR_POSITION)return false;
    enum gs_result result=gr_receive(&display.scene.art.game,wire,now+display.previous.clock);
    display.game_dirty|=result==GS_OK;return result==GS_OK || result==GS_DUPLICATE;
}
void flan_view_game_pause(uint32_t now) {
    if(!game_visible())return;
    struct gr_runtime *g=&display.scene.art.game;
    gr_step(g,now+display.previous.clock,false,true,g->linked);
    g->resume_running=0;display.game_dirty=true;
}
