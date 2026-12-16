/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "render.h"
#include "assets.h"
#include "drawing.h"
#include "surprise.h"
#include "scenes.h"
#include "aquarium.h"
#include <stddef.h>
#include <stdio.h>
#include <string.h>

void flan_usb_label(const struct flan_input *s, char out[16]) {
    if (s->usb && s->millivolts) snprintf(out, 16, "%u.%02uV", s->millivolts / 1000u, s->millivolts % 1000u / 10u);
    else out[0] = 0;
}
void flan_sparkline(uint8_t *p, const struct flan_input *s, int x, int y, int w, int h, int ink) {
    for (int i = 0; i < w; i += 2) fd_pixel(p, x + i, y + h - 1, ink);
    unsigned top = s->peak > 40 ? s->peak : 40;
    int n = s->history_len, px = 0, py = 0;
    for (int i = 0; i < n; ++i) {
        unsigned v = s->history[i] < top ? s->history[i] : top;
        int cx = x + w - 1 - (n - 1 - i) * (w - 1) / (FLAN_HISTORY - 1), cy = y + h - 2 - (int)(v * (unsigned)(h - 2) / top);
        if (i) fd_stroke(p, px, py, cx, cy, ink); else fd_pixel(p, cx, cy, ink);
        px = cx; py = cy;
    }
}
/* The label is above every visitor, including the crown and trailing sparks. */
static void scene_readout(uint8_t *p, const struct flan_input *s) {
    char label[16];
    unsigned id=s->design;
    int y;
    if(flan_design_is_otter(id)&&s->side){
        unsigned count=s->keys;
        if(count<1000000u)snprintf(label,sizeof label,count==1?"%u KEY":"%u KEYS",count);
        else {
            unsigned unit=0;
            while(count>=1000u){count/=1000u;++unit;}
            snprintf(label,sizeof label,"%u%c KEYS",count,"KMG"[unit-1]);
        }
        y=34;
    }else{
        if(id==FLAN_AQUARIUM||flan_design_is_otter(id))y=FLAN_HEADER_ROWS+2;
        else if(flan_design_is_pet(id)||(id==FLAN_SONAR&&!s->side))y=FLAN_METRIC_Y;
        else if(id==FLAN_BONGO&&!s->side)y=106;
        else return;
        if(s->side)flan_usb_label(s,label);
        else snprintf(label,sizeof label,"%u WPM",s->wpm);
    }
    if(!label[0])return;
    int w=6*(int)strlen(label)-1;
    fd_rect(p,(68-w)/2-2,y-2,w+4,11,!s->dark);
    fd_center(p,label,y,1,s->dark);
}
struct flan_header flan_header_of(const struct flan_input *s) {
    struct flan_header h = {.side = s->side, .level_known = s->battery_known, .level = s->battery, .charging = s->charging,
        .show_percent = s->show_percent, .route = s->route};
    return h;
}
struct flan_keys flan_keys_of(const struct flan_input *s) {
    /* The right half shows none before the left has told it, nor once their link drops. */
    if (s->side && s->route.usb == FLAN_USB_UNKNOWN) return (struct flan_keys){0};
    return (struct flan_keys){.modifiers = flan_modifiers_merged(s->modifiers), .pending = s->pending & 15,
        .locks = s->locks & 7, .caps_word = s->caps_word, .windows = s->gui_windows};
}
struct flan_layer flan_layer_of(const struct flan_input *s) {
    return (struct flan_layer){.name = flan_layer_label(s), .base = s->layer == s->layer_base, .mark = s->layer_mark};
}
/* The local visitors are projections of the last two taps. They keep
 * their own flight paths under a relay, with no extra messages or wakes. */
static void leave(struct flan_visits *v,int id,unsigned prize,unsigned age,unsigned elapsed,bool relay){
    if(!age)return;
    unsigned left=FLAN_SURPRISE_MS-age,span=2200;
    if(id==FLAN_ALLEY_MX&&!relay)span=720;
    if(flan_design_is_game(id)){
        /* Roll a miniature back to its nearer edge before the next serve. */
        if(elapsed>=375)return;
        if(age<1600)age-=elapsed*age/375;
        else age+=elapsed*left/375;
    }else{
        if(elapsed>=span||elapsed>=left)return;
        age+=left>span?elapsed*left/span:elapsed;
    }
    v->prize[v->count]=prize;
    v->ms[v->count++]=age;
}
static void visits(struct flan_visits *v,const struct flan_input *s,const struct flan_duo *d,unsigned t,bool relay){
    int id=s->design;
    if(flan_design_is_pet(id)||id==FLAN_SOLID||id==FLAN_FRACTALS||id==FLAN_EYES)return;
    v->width=s->shared==2?136:68;
    if(!d->catch_age&&d->first_age)leave(v,id,d->first_prize,d->first_age,d->visit_age+t,false);
    unsigned age=d->catch_age?0:d->visit_age;
    if(!relay&&flan_design_is_game(id)&&d->catch_age)age=d->catch_age;
    leave(v,id,d->previous_prize,age,t,relay);
    if(!relay){
        v->prize[v->count]=d->prize;
        v->ms[v->count++]=t;
    }
    if(id==FLAN_CANALS||id==FLAN_PARADISE)
        for(int i=0;i<v->count;i++)v->prize[i]=flan_visit(id,v->prize[i]);
}
static void draw_visits(uint8_t *p,const struct flan_input *s,const struct flan_visits *v){
    for(int i=0;i<v->count;++i)scene_effect(p,s,v->prize[i],v->ms[i]);
}
/* Continue opening the background from its current width, even on a
 * second tap just before the previous visit would have ended. */
static int reveal(int elapsed,int start){
    int left=(int)FLAN_SURPRISE_MS-elapsed;
    return elapsed+start<left?elapsed+start:left;
}
static int interrupted(const struct flan_duo *d){
    if(d->catch_age)return reveal(d->catch_age,0);
    return d->visit_age?reveal(d->visit_age,reveal(d->first_age,0)):0;
}
static void render_scene(uint8_t *p, const struct flan_input *s, uint32_t phase, uint32_t age, uint32_t feed, const struct flan_world *world, uint8_t marine_mask,
                         const struct flan_duo *duo, uint32_t now, struct flan_scene_state *scene,const struct flan_visits *v) {
    memset(p, s->dark ? 0 : 255, FLAN_FRAME_BYTES);
    const struct flan_motion *motion = &scene->motion;
    bool low = s->battery < 10 && !s->usb;
    if (flan_design_is_game(s->design)) {
        const struct gr_runtime *game = &scene->art.game;
        const char *status = NULL;
        if (game->pair) {
            if (!game->linked) status = "SIN ENLACE";
            else if ((!game->central && game->resume_running && game->context.awaiting) ||
                     (gr_game(game)->running && (int32_t)(game->wall-game->origin-game->context.now) < 0))
                status = "ENLAZANDO";
        }
        fg_draw_status(p, gr_game(game), s->side, s->dark, gr_clock(game), status);
        return;
    }
    if (flan_design_is_habitat(s->design)) {
        if (s->design == FLAN_NUTRIA) {
            flan_otter_viewport(&scene->art.nutria, s->side, s->shared == 2);
            flan_otter_draw(&scene->art.nutria, p, s->dark, phase);
        } else {
            bool coast=s->design==FLAN_CANALS||s->design==FLAN_PARADISE;
            flan_panorama_render(&scene->art.panorama,p,s,flan_habitat_study(s->design),phase,age,coast&&v->count?v:NULL);
        }
        return;
    }
    if (s->design != FLAN_BONGO && s->design != FLAN_AQUARIUM) {
        flan_scene_render(p,s,phase,age,feed,world,duo,now,scene); return;
    }
    bool span = duo && s->shared == 2;
    if (s->design == FLAN_BONGO && s->side) {
        flan_pinball_draw(p,&scene->art.pinball,now,s->dark);
        return;
    }
    if (s->design == FLAN_AQUARIUM) flan_aquarium_tank(p, s, phase, low ? FLAN_FEED_MS : feed, marine_mask, span, FLAN_CONTENT_END, (span ? duo->fed | (unsigned)duo->feed_mask << 8 : s->side | (unsigned)motion->feed_mask << 8));
    else {
        uint8_t *sprite = scene->art.bongo.pixels;
        fd_decode(flan_bongo_data,flan_bongo_offsets,(low?3:0)*2+!!s->dark,sprite,512);
        for(int y=0;y<64;++y)for(int x=0;x<64;++x)
            fd_pixel(p,x+2,y+36,fd_bit(sprite,y*64+x));
        /* The artwork's pose 2 is the left paw; pose 1 is the right paw. */
        for(unsigned h=0;h<2&&!low;++h){
            unsigned elapsed=now-scene->art.bongo.hit_ms[h];
            if(elapsed<190){
                fd_decode(flan_bongo_data,flan_bongo_offsets,(h?1:2)*2+!!s->dark,sprite,512);
                int x0=h?36:4,x1=h?48:16,y0=h?29:22,y1=h?49:41;
                for(int y=y0;y<=y1;++y)for(int x=x0;x<=x1;++x)
                    fd_pixel(p,x+2,y+36,fd_bit(sprite,y*64+x));
            }
            if(elapsed<420){
                int x=h?52:12,y=h?83:77,dir=h?1:-1,r=elapsed<125?0:elapsed<260?1:2;
                /* Three ink strokes fan out from the actual contact, outside the paws. */
                static const int8_t rays[3][4]={{0,-4,0,-9},{2,-3,5,-6},{3,0,8,0}};
                for(int k=0;k<3;++k){int X=x+dir*(rays[k][0]+r),Y=y+rays[k][1]-r;
                    int xx=x+dir*(rays[k][2]+r),yy=y+rays[k][3]-r;
                    for(int d=-1;d<=1;++d)fd_stroke(p,X,Y+d,xx,yy+d,!s->dark);
                    fd_stroke(p,X,Y,xx,yy,s->dark);
                }
            }
        }
    }
    /* A quiet visitor passes above the cat; keys ruffle its flight, never erase the art. */
    if(s->design==FLAN_BONGO&&!low){unsigned cycle=now/37000,a=now%37000;
        if(a>18000&&a<24000){int x=-7+(int)(a-18000)*82/6000,y=32+fd_sin((int)a/60)*3/256;
            if(cycle%2){fd_pixel(p,x,y,s->dark);fd_stroke(p,x-3,y-2,x-1,y+(a/180%2?1:-2),s->dark);fd_stroke(p,x+1,y-1,x+3,y+(a/180%2?1:-2),s->dark);}
            else{fd_circle(p,x,y,2,s->dark);fd_stroke(p,x-5,y+1,x-3,y,s->dark);}
        }
    }
    if (s->design == FLAN_AQUARIUM) {
        draw_visits(p,s,v);
        flan_aquarium_shark(p,s,phase,span,FLAN_CONTENT_END);
        return;
    }
    /* At speed the wind stays beside the cat. A milestone rises and expires even if typing stops. */
    if (s->wpm >= 60 && age < 280) for (int i = 0; i < 3; ++i) {
        int x = (int)((phase / 50 + (unsigned)i * 9) % 20) - 7;
        fd_rect(p, x, 55 + i * 9, s->wpm >= 90 ? 7 : 4, 1, s->dark);
    }
    if (motion->event_age < 1000 && s->keys >= 100) {
        static const uint8_t emotes[4][7] = {{0x36, 0x7f, 0x7f, 0x7f, 0x3e, 0x1c, 0x08}, {0x08, 0x1c, 0x7f, 0x3e, 0x1c, 0x36, 0x22},
                                             {0x0e, 0x0b, 0x09, 0x08, 0x38, 0x78, 0x30}, {0x1c, 0x1c, 0x1c, 0x08, 0x08, 0x00, 0x08}};
        unsigned which = (s->keys / 100 - 1) % 4;
        int ex = 40, ey = 38 - (int)motion->event_age / 125;
        fd_rect(p, ex - 2, ey - 2, 11, 11, !s->dark);
        for (int r = 0; r < 7; ++r) for (int c = 0; c < 7; ++c) if (emotes[which][r] >> (6 - c) & 1) fd_pixel(p, ex + c, ey + r, s->dark);
    }
    if (!s->side) flan_sparkline(p, s, 2, 117, 64, 24, s->dark);
}
void flan_cell_notice(uint8_t *p, const struct flan_input *s) {
    if (s->cell != FLAN_CELL_STALLED && s->cell != FLAN_CELL_EMPTY) return;
    bool stalled = s->cell == FLAN_CELL_STALLED;
    int ink = s->dark;
    /* A band across the design, kept apart from it by a line of paper above and below. */
    fd_rect(p, 0, 62, 68, 48, !ink); fd_rect(p, 0, 64, 68, 44, ink);
    fd_center(p, stalled ? "NO CHARGE" : "CELL EMPTY", 74, 1, !ink);
    fd_center(p, stalled ? "REPLUG USB" : "TURNING OFF", 90, 1, !ink);
}
/* Extend fixed artwork behind the badges. Playable cells, meters and
 * the sprites' ground contact keep their original coordinates. */
static void foreground(uint8_t *p,const struct flan_input *s,uint32_t phase,const struct flan_scene_state *scene,int gap){
    int ink=s->dark,id=s->design;
    if(flan_design_is_game(id)||(id==FLAN_BONGO&&s->side)){
        unsigned t=id==FLAN_BONGO?phase:gr_clock(&scene->art.game);
        /* Retract the hatching while a miniature uses the strip. */
        if(gap>=34)return;
        fd_stroke(p,0,148,33-gap,148,ink);
        fd_stroke(p,34+gap,148,67,148,ink);
        for(int i=0;i<8;++i){
            int x=4+8*i;
            if(x>=34-gap&&x<34+gap)continue;
            fd_stroke(p,x-2,158,x+2,152,ink);
            if(i==(int)(t/150%8))fd_stroke(p,x,158,x+4,152,ink);
        }
    }else if(id==FLAN_BONGO||id==FLAN_MAGI||id==FLAN_HEAT){
        for(int i=0;i<16;++i){
            int level=id==FLAN_HEAT?(int)flan_peer_level(&s->peer_heat,i):
                i<s->history_len?s->history[s->history_len-i-1]:s->wpm;
            int h=fd_clamp(level/(id==FLAN_HEAT?2:18),0,5);
            for(int j=0;j<=h;++j)fd_rect(p,63-i*4,158-j*2,3,1,ink);
        }
    }else if(id==FLAN_SONAR||id==FLAN_EYES){
        int origin = id == FLAN_SONAR && s->shared == 2 ? flan_world_x(s->side) : 0;
        for(int x=0;x<68;++x){
            int y=152+fd_sin((x+origin)*6+(int)(phase/22))*5/256;
            if(id==FLAN_EYES)y=158-(x-34)*(x-34)/100;
            if(id!=FLAN_EYES||x%3==1)fd_pixel(p,x,y,ink);
            if((x+origin)%8==0)fd_rect(p,x,157,1,3,ink);
        }
    }else if(id==FLAN_FIELD&&!s->side){
        for(int i=0;i<68;i+=6)fd_stroke(p,i,159,i+6,149,ink);
    }else if(id==FLAN_SOLID||id==FLAN_SEESAW){
        for(int x=0;x<68;++x){
            int depth=159-(x-34)*(x-34)/103;
            if(id==FLAN_SOLID)fd_pixel(p,x,depth,ink);
            else if(x%4==0)fd_stroke(p,x,159,x+3,153,ink);
        }
    }else if(id==FLAN_NUTRIA){
        for(int i=0;i<3;++i)for(int x=0;x<68;++x){
            int wx=x+flan_world_x(s->side);
            if((wx+i*29+phase/160)%31u<7u)
                fd_pixel(p,x,147+5*i+fd_sin(wx*5+(int)(phase/29)+i*83)/160,ink);
        }
    }
}
static void display_status(uint8_t *p,const struct flan_input *s) {
    flan_cell_notice(p, s);
    struct flan_header header = flan_header_of(s);
    flan_header_draw(p, &header, s->dark);
    /* The bottom band: what both halves share shows once, the layer on the left and the keys on the
     * right (header.h); a design that shows the layer in its own way has the left's band for itself.
     * A half built for one side draws only its own. */
#if defined(CONFIG_ZMK_SPLIT) && !defined(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
    struct flan_keys keys = flan_keys_of(s); flan_keys_draw(p, &keys, s->dark);
#elif defined(CONFIG_ZMK_SPLIT)
    if (!flan_design_owns_layer(s)) { struct flan_layer layer = flan_layer_of(s); flan_layer_draw(p, &layer, s->dark); }
#else
    if (s->side) { struct flan_keys keys = flan_keys_of(s); flan_keys_draw(p, &keys, s->dark); }
    else if (!flan_design_owns_layer(s)) { struct flan_layer layer = flan_layer_of(s); flan_layer_draw(p, &layer, s->dark); }
#endif
}

/* The second half cannot draw a panorama until the initial snapshot is complete.
 * Show a static sign on both panels without moving the clock or requesting a refresh. */
static void habitat_sign(uint8_t *p,const struct flan_input *s) {
    static const struct { char title[12]; uint16_t glyph[12]; } signs[]={
        {"ORBITA",{0x2000,0x73c0,0x27e0,0x0df3,0x1bf5,0x17ce,0x1f38,0x3cf8,0x73f0,0x8ff0,0xf7e0,0x03c0}},
        {"BOSQUE",{0x0100,0x0380,0x07c0,0x0388,0x07dc,0x2ffe,0x77dc,0xfffe,0x7fff,0xf7dc,0x2108,0x2108}},
        {"EXPRESO",{0x07e0,0x1818,0x37ec,0x2004,0x2004,0x3ffc,0x381c,0x2ff4,0x3ffc,0x0810,0x1ff8,0x2004}},
        {"ABISMO",{0x03c0,0x0ff0,0x1c38,0x33fc,0x27fc,0x3ffc,0x1550,0x4aab,0x1494,0x2952,0x0540,0x0890}},
        {"NUTRIA",{0x0000,0x0ff0,0x781e,0x9009,0x6006,0x2664,0x2004,0xdbdb,0x2584,0x9a59,0x43c2,0x3ffc}},
        {"CANALES",{0x1000,0x3920,0x7ab8,0x3bda,0x2f7f,0x394b,0x0000,0x0ff0,0x381c,0xc003,0x1980,0x033c}},
        {"PARAISO",{0x0cc0,0x13f0,0x1f08,0x2244,0x0444,0x0840,0x0870,0x1060,0x10ff,0x3fc0,0x01bc,0x1e00}},
        {"CALLEJON",{0x0180,0x07e0,0x0810,0x15a8,0x15a8,0x15a8,0x15a8,0x0810,0x07e0,0x0180,0x03c0,0x0240}},
        {"EN BICI",{0x0038,0x0020,0x1c20,0x0820,0x0fe0,0x1450,0x3a9c,0x4d2a,0x9f25,0x8421,0x4812,0x300c}},
        {"CALLEJON MX",{0x3ffc,0x5556,0xaaaa,0x2004,0x2104,0x2384,0xfffe,0x8002,0xfffe,0x2828,0x2828,0x1010}}
    };
    unsigned i=s->design<=FLAN_PARADISE?s->design-FLAN_ORBIT:7+s->design-FLAN_ALLEY;
    int ink=s->dark;
    memset(p,ink?0:255,FLAN_FRAME_BYTES);
    for(int y=0;y<12;++y)for(int x=0;x<16;++x)
        if(signs[i].glyph[y]&(0x8000u>>x))fd_rect(p,18+2*x,60+2*y,2,2,ink);
    fd_center(p,signs[i].title,93,1,ink);
    for(int k=0;k<2;++k){
        fd_box(p,25+12*k,109,6,10,ink);
        if(k==s->side)fd_rect(p,27+12*k,111,2,6,ink);
    }
    fd_rect(p,32,113,4,1,ink);
    display_status(p,s);
}
void flan_display_render(uint8_t *p, const struct flan_input *s, uint32_t phase, uint32_t age, uint32_t feed, const struct flan_world *world, uint8_t marine_mask,
                         const struct flan_duo *duo, uint32_t now, struct flan_scene_state *scene) {
    bool active=flan_surprise_active(duo,now)&&(s->usb||s->battery>=10);
    bool arcade=flan_design_is_game(s->design);
    bool relay=active&&duo->relay&&(!arcade||(s->shared==1&&s->link&&!flan_design_is_game(s->sync.peer_design)));
    struct flan_visits v={0};
    int t=active?(int)(now-duo->toss_ms):0;
    if(active)visits(&v,s,duo,t,relay);
    render_scene(p, s, phase, age, feed, world, marine_mask, duo, now, scene,&v);
    /* Retract the decorative hatching until the last catch has cleared
     * the strip. Leave moving backgrounds intact under the sprites. */
    bool hatch=arcade||(relay&&s->design==FLAN_BONGO&&s->side&&relay_lane(s)==LANE_STRIP);
    int gap=0;
    if(active&&hatch){
        int start=(arcade||duo->catch_age)?interrupted(duo):0;
        gap=reveal(t,start)/7;
    }
    /* The scopes respond locally. Their common scale follows the split clock. */
    uint32_t strip_phase = s->design == FLAN_SONAR && s->shared == 2 ? now : phase;
    foreground(p,s,strip_phase,scene,gap);
    if(active){
        if(s->design==FLAN_RIDE){
            /* Retain the old taper below the sky portal as local visitors
             * leave. A relay in the status strip needs no sky clearing. */
            int strength=reveal(t,interrupted(duo))/100;
            int lower=strength;
            if(relay){
                int left=!duo->catch_age&&duo->visit_age?fd_clamp((int)FLAN_SURPRISE_MS-duo->visit_age,0,2200):0;
                lower=fd_clamp((left-t)/100,0,strength);
                if(relay_lane(s)==LANE_STRIP)strength=0;
            }
            static const uint8_t keep[4][4]={{255,255,255,255},{238,119,187,221},
                                             {170,85,170,85},{17,136,68,34}};
            for(int j=3;j<=10;++j){
                int level=fd_clamp(lower,0,fd_clamp(11-j,0,3));
                int sky=fd_clamp(strength,0,fd_clamp(9-j,0,3));
                if(sky>level)level=sky;
                if(j==3&&level>1)level=1;
                if(!level)continue;
                for(int x=0;x<68;++x){
                    uint8_t *byte=&p[x*20+19-j],mask=keep[level][x&3];
                    if(j==3)mask|=15; /* Header ends on row 27. */
                    *byte=s->dark?(*byte&mask):(*byte|~mask);
                }
            }
        }
        if(s->design==FLAN_ALLEY_MX){
            for(int i=0;i<v.count;++i)
                flan_barrio_action(&scene->art.panorama,p,s->shared==2,v.ms[i],flan_visit(s->design,v.prize[i]));
        }else if(s->design!=FLAN_AQUARIUM)draw_visits(p,s,&v);
        if(relay)relay_draw(p,s,duo,now);
    }
    flan_instrument_draw(p,s);
    scene_readout(p,s);
    display_status(p,s);
}
static int approach(int value, int target, int limit) {
    return value + fd_clamp(target - value, -limit, limit);
}
#define HABITAT_INPUT_MS 200u
#define HABITAT_COPY_MS 30000u
#define HABITAT_PART_MS 50u
static bool habitat_wire(unsigned p) {
    return (p >= FLAN_HABITAT_DATA && p < FLAN_HABITAT_DATA + 8) ||
           p == FLAN_HABITAT_BEGIN || p == FLAN_HABITAT_END || p == FLAN_HABITAT_INPUT;
}
static bool habitat_apply(void *opaque, struct flan_habitat_event e) {
    struct flan_display *d = opaque;
    struct flan_habitat_session *h = &d->habitat;
    if (!flan_habitat_event_valid(e.word) || flan_habitat_event_design(e.word) != h->design) return false;
    unsigned command=flan_habitat_command(e.word);
    if (command) {
        bool ok=command==1?flan_otter_care(&d->scene.art.nutria,e.world_ms):
            flan_otter_dive(&d->scene.art.nutria,e.world_ms);
        if (!ok) return false;
        h->accepted_word=(h->accepted_word&~(3u<<13))|(uint32_t)d->scene.art.nutria.pet.stage<<13;
        h->latest_world=e.world_ms; h->dirty=true;
        return true;
    }
    bool ok = h->design == FLAN_NUTRIA ? flan_otter_input(&d->scene.art.nutria,e.world_ms,
        flan_habitat_stimulus(e.word),flan_habitat_stage(e.word),h->combo) :
        flan_panorama_input(&d->scene.art.panorama,flan_habitat_study(h->design),e.world_ms,
        flan_habitat_wpm(e.word),flan_habitat_active(e.word));
    if (!ok) return false;
    if (flan_habitat_stimulus(e.word) != flan_habitat_stimulus(h->accepted_word)) h->activity_world = e.world_ms;
    h->accepted_word = e.word & 0x1ffffu; h->latest_world = e.world_ms;
    /* Solo typing is sampled on the next panel frame, even in a key burst. */
    if (h->combo) h->dirty = true;
    return true;
}
static bool habitat_import(void *opaque, const struct flan_habitat_snapshot *s) {
    struct flan_display *d = opaque;
    struct flan_habitat_session *h = &d->habitat;
    if (s->design != h->design || !(s->flags & FLAN_HABITAT_PAIR)) return false;
    bool ok;
    if (h->design == FLAN_NUTRIA) {
        ok = flan_otter_import(&d->scene.art.nutria,s->payload,s->payload_len);
        if (ok) {
            h->accepted_word = (h->authority ? h->accepted_word & 0x9fe0u : 0) |
                h->design | (uint32_t)d->scene.art.nutria.pet.stage << 13 |
                (uint32_t)(d->scene.art.nutria.pet.seen & 1u) << 16;
            h->activity_world = d->scene.art.nutria.pet.ripple;
        }
    } else {
        if (s->payload_len != 28) return false;
        uint32_t word = flan_habitat_u32(s->payload+24);
        if ((word & ~0x1ffffu) || flan_habitat_design(word) != flan_habitat_tag(h->design)) return false;
        ok = flan_panorama_import(&d->scene.art.panorama,flan_habitat_study(h->design),s->payload,20);
        if (ok) { h->activity_world = flan_habitat_u32(s->payload+20); h->accepted_word = word; }
    }
    if (!ok) return false;
    d->habitat_clock = (struct flan_scene_clock){.wall=s->wall_ms,.world=s->world_ms,
        .ready=true,.running=(s->flags & FLAN_HABITAT_RUNNING) && h->powered && !h->sleeping};
    h->latest_world=s->world_ms; h->ready=true; h->failed=false; h->dirty=true;
    return true;
}
void flan_display_habitat_abort(struct flan_display *d, uint32_t now) {
    struct flan_habitat_session *h=&d->habitat;
    h->head=h->count=0; h->offered=false; h->tx.kind=0; h->failed=true;
    flan_habitat_rx_abort(&h->rx);
    if (h->authority) h->need_snapshot=true;
    else {
        h->ready=false;
        if (d->habitat_clock.ready) flan_scene_clock_step(&d->habitat_clock,now+d->previous.clock,false);
    }
    h->dirty=true;
}
bool flan_display_habitat_receive(struct flan_display *d, struct flan_wire w, uint32_t now) {
    if (!habitat_wire(w.position)) return false;
    struct flan_habitat_session *h=&d->habitat;
    if (h->count==16) { flan_display_habitat_abort(d,now); return false; }
    h->inbox[(h->head+h->count)&15u]=w; ++h->count;
    return true;
}
static bool habitat_snapshot(struct flan_display *d, uint32_t wall) {
    struct flan_habitat_session *h=&d->habitat;
    struct flan_habitat_snapshot s={.version=1,.design=h->design,
        .flags=FLAN_HABITAT_PAIR | (d->habitat_clock.running?FLAN_HABITAT_RUNNING:0),
        .wall_ms=wall,.world_ms=flan_scene_now(&d->habitat_clock,wall),.cutoff_seq=h->seq};
    bool ok;
    if (h->design == FLAN_NUTRIA) {
        s.payload_len=48;
        ok=flan_otter_checkpoint(&d->scene.art.nutria,s.world_ms,s.payload);
    } else {
        s.payload_len=28;
        ok=flan_panorama_checkpoint(&d->scene.art.panorama,flan_habitat_study(h->design),s.payload);
        flan_habitat_put(s.payload+20,h->activity_world);
        flan_habitat_put(s.payload+24,h->accepted_word);
    }
    if (!ok || !flan_habitat_tx_snapshot(&h->tx,h->epoch,&s)) return false;
    h->tx_step=0; return true;
}
bool flan_display_habitat_peek(struct flan_display *d, uint32_t now, struct flan_wire *wire) {
    struct flan_habitat_session *h=&d->habitat;
    uint32_t wall=now+d->previous.clock;
    if (!h->configured || !h->combo || !h->authority || h->failures>=3) return false;
    if (h->offered) return flan_habitat_tx_wire(&h->tx,h->tx_step,wire);
    if (h->tx.kind && wall-h->last_part_wall<HABITAT_PART_MS) return false;
    if (!h->tx.kind) {
        if (h->design==FLAN_NUTRIA&&h->ready&&!h->failed&&!h->need_snapshot&&h->powered&&
            h->desired_command_serial!=h->command_serial&&
            (h->desired_command==1||h->desired_command==2)) {
            struct flan_habitat_event e;
            if (!flan_habitat_command_make(&e,flan_scene_now(&d->habitat_clock,wall),h->desired_command)||
                !flan_habitat_tx_input(&h->tx,h->epoch,h->seq+1u,e)) return false;
            h->offered_command_serial=h->desired_command_serial; h->tx_step=0;
        } else if (h->need_snapshot) {
            if (!habitat_snapshot(d,wall)) { h->failed=true; return false; }
        } else {
            uint32_t word=(h->desired_word & ~(1u<<16)) | (h->accepted_word & (1u<<16));
            if (h->desired_keys!=h->keys) word^=1u<<16;
            if (word==h->accepted_word || wall-h->last_input_wall<HABITAT_INPUT_MS) return false;
            struct flan_habitat_event e={flan_scene_now(&d->habitat_clock,wall),word};
            if (!flan_habitat_tx_input(&h->tx,h->epoch,h->seq+1u,e)) return false;
            h->offered_keys=h->desired_keys; h->tx_step=0;
        }
    }
    h->offered=flan_habitat_tx_wire(&h->tx,h->tx_step,wire);
    return h->offered;
}
void flan_display_habitat_commit(struct flan_display *d, uint32_t now, bool accepted) {
    struct flan_habitat_session *h=&d->habitat;
    if (!h->offered) return;
    uint32_t wall=now+d->previous.clock;
    if (!accepted) {
        h->offered=false;h->last_part_wall=wall;
        if (++h->failures>=3) { h->tx.kind=0;h->need_snapshot=true;h->failed=true; }
        return;
    }
    h->failures=0;
    h->offered=false; h->last_part_wall=wall;
    if (++h->tx_step<flan_habitat_tx_steps(&h->tx)) return;
    if (h->tx.kind==2) {
        struct flan_habitat_event e={flan_habitat_u32(h->tx.bytes),flan_habitat_u32(h->tx.bytes+4)};
        unsigned command=flan_habitat_command(e.word);
        bool stage=!command&&flan_habitat_stage(e.word)!=flan_habitat_stage(h->accepted_word);
        bool rest=!command&&flan_habitat_active(h->accepted_word)&&!flan_habitat_active(e.word);
        if (!habitat_apply(d,e)) { flan_display_habitat_abort(d,now); return; }
        h->seq=h->tx.seq;
        if (command) h->command_serial=h->offered_command_serial;
        else { h->keys=h->offered_keys; h->last_input_wall=wall; }
        if (stage||rest) h->need_snapshot=true;
    } else {
        /* The central adopts the exact serialized checkpoint too. */
        struct flan_habitat_snapshot s;
        if (!flan_habitat_decode(&s,h->tx.bytes,h->tx.size) || !habitat_import(d,&s)) {
            flan_display_habitat_abort(d,now); return;
        }
        h->need_snapshot=false; h->last_copy_wall=wall;
    }
    h->tx.kind=0; h->dirty=true;
}
static void habitat_prepare(struct flan_display *d, const struct flan_input *s, uint32_t wall, bool powered, bool switched) {
    struct flan_habitat_session *h=&d->habitat;
    if (!flan_design_is_habitat(s->design)) {
        h->configured=false; h->tx.kind=0; h->offered=false; h->head=h->count=0;
        return;
    }
    bool pair=s->shared==2, authority=!s->side||!pair;
    bool reset=switched||!h->configured||h->combo!=pair||h->authority!=authority;
    if (reset) {
        uint32_t street=0;
        if(s->design==FLAN_ALLEY_MX&&authority){
            street=switched?flan_barrio_start(wall):flan_panorama_time(&d->scene.art.panorama,44,d->phase_ms);
        }
        /* Preserve already queued wires: a browser or split can send before the first frame. */
        h->configured=true; h->design=s->design; h->combo=pair; h->authority=authority;
        h->epoch=(h->epoch+1u)&127u; h->seq=0; h->tx.kind=0; h->offered=false;
        h->ready=!pair; h->failed=false; h->failures=0; h->dirty=true; h->need_snapshot=pair&&authority;
        h->keys=s->keys; h->command_serial=s->pet_command_serial;
        h->last_input_wall=wall-HABITAT_INPUT_MS; h->last_copy_wall=wall;
        h->activity_world=2800; h->latest_world=6000;
        h->sleeping=false; h->powered=powered; h->was_active=s->active;
        flan_habitat_rx_reset(&h->rx);
        memset(&d->scene.art,0,sizeof(d->scene.art));
        d->habitat_clock=(struct flan_scene_clock){.wall=wall,.world=6000,.ready=true,.running=powered&&authority};
        struct flan_habitat_event first;
        flan_habitat_event_make(&first,6000,s->design,s->wpm,s->pet_stage&3u,s->active&&powered,0);
        h->accepted_word=first.word;
        if (authority) habitat_apply(d,first);
        if (authority&&s->design==FLAN_ALLEY_MX) flan_barrio_enter(&d->scene.art.panorama,street);
    }
    if (authority && (s->keys!=h->desired_keys || (s->active&&!h->was_active))) {
        if (h->failures>=3) { h->need_snapshot=pair; h->failed=false; }
        h->failures=0;
    }
    bool resumed=h->sleeping;
    h->sleeping=false;
    if (authority) {
        bool transition=d->habitat_clock.running!=powered||resumed;
        d->phase_ms=flan_scene_clock_step(&d->habitat_clock,wall,powered);
        if (pair && transition) {
            if (transition && h->tx.kind) { h->tx.kind=0; h->offered=false; h->epoch=(h->epoch+1u)&127u; }
            h->need_snapshot=true;
        }
    } else if (!powered) {
        if (h->powered) {
            flan_scene_clock_step(&d->habitat_clock,wall,false);
            h->ready=false; h->failed=true; flan_habitat_rx_abort(&h->rx);
        }
    } else if (!h->powered||resumed) {
        /* A local suspension cannot reconstruct how long the central ran: request a fresh epoch. */
        h->ready=false; h->failed=true; flan_habitat_rx_abort(&h->rx);
    }
    h->powered=powered; h->was_active=s->active;
    if(!powered)h->keys=s->keys;
    h->desired_keys=s->keys; h->desired_command=powered?s->pet_command:0;
    h->desired_command_serial=s->pet_command_serial;
    if(!powered)h->command_serial=s->pet_command_serial;
    /* Change the motion target, leaving WPM, idle policy and frame cadence alone.
     * The same accepted input timeline drives both panels, including recovery. */
    unsigned speed=s->wpm;
    if(s->design!=FLAN_NUTRIA&&s->shared&&flan_surprise_active(&d->duo,wall)){
        unsigned boost=s->design==FLAN_ALLEY_MX?46+d->duo.prize%4*6:130+d->duo.prize%6*20;
        speed=(d->duo.prize&1)&&speed>20?0:boost;
    }
    h->desired_word=flan_habitat_tag(s->design)|(uint32_t)speed<<5|(uint32_t)(s->pet_stage&3u)<<13|
        (uint32_t)(s->active&&powered)<<15|(h->accepted_word&(1u<<16));
    if (pair&&authority) {
        if (s->active&&wall-h->last_copy_wall>=HABITAT_COPY_MS) h->need_snapshot=true;
    }
    if (pair&&!authority) while (h->count) {
        struct flan_wire wire=h->inbox[h->head];h->head=(h->head+1u)&15u;--h->count;
        enum flan_habitat_result result=flan_habitat_rx_take(&h->rx,wire,habitat_import,habitat_apply,d);
        if (result==FLAN_HABITAT_RESYNC) {
            h->ready=false;h->failed=true;
            flan_scene_clock_step(&d->habitat_clock,wall,false);h->dirty=true;
        }
    }
    if (!pair) {
        struct flan_habitat_event e={d->phase_ms,h->desired_word};
        if (powered && s->keys!=h->keys) e.word^=1u<<16;
        if (e.word!=h->accepted_word&&!habitat_apply(d,e)) h->failed=true;
        h->keys=s->keys;
        if (powered && s->design==FLAN_NUTRIA&&s->pet_command_serial!=h->command_serial) {
            if(s->pet_command==1)flan_otter_care(&d->scene.art.nutria,d->phase_ms);
            else if(s->pet_command==2)flan_otter_dive(&d->scene.art.nutria,d->phase_ms);
            h->command_serial=s->pet_command_serial;
        }
    }
    d->phase_ms=flan_scene_now(&d->habitat_clock,wall);
    if (h->ready&&flan_habitat_after(h->latest_world,d->phase_ms)) d->phase_ms=h->latest_world;
}
void flan_display_suspend(struct flan_display *d, uint32_t now) {
    ++d->generation;
    if (d->initialized && flan_design_is_game(d->previous.design)) {
        gr_step(&d->scene.art.game, now+d->previous.clock, false, true, d->previous.shared==2 || d->previous.link);
        d->game_dirty=true;
    }
    struct flan_habitat_session *h=&d->habitat;
    if (d->habitat_clock.ready) flan_scene_clock_step(&d->habitat_clock,now+d->previous.clock,false);
    if (h->configured&&!h->sleeping) {
        h->sleeping=true;h->dirty=true;
        if(h->combo&&h->authority){
            if(h->tx.kind){h->tx.kind=0;h->offered=false;h->epoch=(h->epoch+1u)&127u;}
            h->need_snapshot=true;
        }
        else if(h->combo){h->ready=false;flan_habitat_rx_abort(&h->rx);}
    }
    d->running=false;d->next_ms=0;
}

static void steer(struct flan_motion *m, const struct flan_input *s, const struct flan_duo *duo,
                  uint32_t phase, uint32_t age, int ticks) {
    if (s->design == FLAN_TOPO || s->design == FLAN_PLASMA) {
        unsigned k = s->last_key;
        if (k < 18) {
            int col = k < 15 ? (int)(k % 5) : (int)(k - 15) + (s->side ? 0 : 2);
            int row = k < 15 ? (int)(k / 5) : 3;
            m->x = approach(m->x, 10 + col * 12, ticks);
            m->y = approach(m->y, 47 + row * 26, ticks);
        }
        m->level = approach(m->level, age < 360 ? 28 : 0, ticks * (age < 360 ? 2 : 1));
    } else if (s->design == FLAN_EYES) {
        int x = fd_sin((int)(phase / 24)) * 8 / 256, y = fd_sin((int)(phase / 39)) * 4 / 256;
        if (age < 2200 && s->last_key < 54) {
            flan_gaze_target(s->last_key,&x,&y);
            ticks *= 6; /* A saccade settles within two frames, even across the split. */
        } else if (s->side && !s->link) {
            x = fd_sin((int)(phase / 18)) * 10 / 256; y = 0;
        } else if (age < 2200) {
            x = (duo ? duo->typed : (s->side || s->paw)) ? 11 : -11; y = 5;
        }
        m->x = approach(m->x, x, ticks); m->y = approach(m->y, y, ticks);
    } else if (s->design == FLAN_MAGI) {
        m->meter = approach(m->meter, s->wpm, ticks * 2);
    }
}
uint16_t flan_display_step(struct flan_display *d, const struct flan_input *s, uint32_t now) {
    bool fresh = !d->initialized, key = !fresh && s->keys != d->previous.keys;
    /* Both halves act on the same messages. One that tells of typing counts as a key here too, so
     * the display follows the other hand. */
    if (!s->shared) d->duo.started = false;
    else if (!d->duo.started || s->sync.ms != d->duo.last.ms) {
        uint16_t before[2] = {d->duo.last.hand[0], d->duo.last.hand[1]};
        bool heard = d->duo.started;
        if (!heard) { before[0] = s->sync.hand[0]; before[1] = s->sync.hand[1]; }
        if (heard && s->sync.toss != d->duo.last.toss && flan_design_is_pet(s->design)) key = true;
        flan_duo_apply(&d->duo, &s->sync);
        flan_world_hear(&d->world, &s->sync, before);
        if (heard && !fresh && (before[0] != s->sync.hand[0] || before[1] != s->sync.hand[1])) key = true;
    }
    bool switched = fresh || s->design != d->previous.design;
    if(!switched && s->design==FLAN_EYES && s->last_key<54 && s->last_key!=d->previous.last_key)key=true;
    bool food = s->shared && flan_feed_alive(s->feed,now+s->clock) &&
        (fresh || switched || s->shared != d->previous.shared || s->feed.ms != d->previous.feed.ms || s->feed.word != d->previous.feed.word);
    if (!fresh && s->shared == 2 && (switched || d->previous.shared != 2))
        flan_duo_align(&d->duo, s->sync.ms);
    if (food) flan_feed_restore(&d->duo,s->feed);
    const struct flan_duo *duo = d->duo.started ? &d->duo : NULL;
    bool span = duo && s->shared == 2 && flan_design_spans(s->design);
    /* Animation and idle timers run on this half's clock; what both displays share, on theirs. */
    uint32_t shared = now + s->clock;
    bool powered = s->cell != FLAN_CELL_EMPTY && (s->usb || s->battery >= 10);
    bool allowed = s->active && powered;
    /* The automaton lives by the messages whether or not this display shows it: the left half keeps
     * both lands. Without messages a half lives its own, while its display runs. */
    bool lived = powered && (duo ? flan_world_live(&d->world, shared / FLAN_TICK_MS, !s->side)
        : s->design == FLAN_LIFE && flan_world_alone(&d->world, now / FLAN_TICK_MS, s->side, fresh ? 0 : s->keys - d->previous.keys, !s->active));
    /* The WPM every two seconds, for the scenes that draw it over time; after a long gap, from now. */
    if (fresh || now - d->sampled_ms >= FLAN_HISTORY * FLAN_HISTORY_MS) {
        d->sampled_ms = now - FLAN_HISTORY_MS;
        d->previous.history_len = 0;
    }
    struct flan_input *view = &d->previous;
    while (now - d->sampled_ms >= FLAN_HISTORY_MS) {
        if (view->history_len == FLAN_HISTORY) memmove(view->history, view->history + 1, FLAN_HISTORY - 1); else ++view->history_len;
        view->history[view->history_len - 1] = s->wpm; d->sampled_ms += FLAN_HISTORY_MS;
    }
    if (s->wpm > view->peak) view->peak = s->wpm;
    if (fresh || key || s->modifiers != d->previous.modifiers || (s->active && !d->previous.active)) d->activity_ms = now;
    uint8_t mode = flan_activity_mode(s->battery,s->usb,s->active,now-d->activity_ms);
    unsigned period = s->design == FLAN_LIFE ? 200 : s->usb ? 67 : 125;
    unsigned duration = s->design == FLAN_BONGO ? 280 : flan_design_is_pet(s->design) || flan_design_rests(s->design) ? 1200 : 3200;
    uint32_t elapsed = now - d->last_ms, age = fresh ? duration : now - d->press_ms;
    uint32_t old_phase = d->phase_ms;
    struct flan_motion *m = &d->scene.motion;
    bool otter = flan_design_is_otter(s->design);
    if (d->running) {
        uint32_t step = elapsed < duration ? elapsed : duration;
        d->phase_ms += step;
        if (otter && m->event_age < 14000) m->event_age += step;
    }
    if (d->running && !switched) {
        uint32_t since = d->last_ms - d->press_ms;
        if (flan_design_is_pet(s->design) && since < 1200 && !flan_surprise_active(duo,shared)) {
            uint32_t walk = elapsed < 1200 - since ? elapsed : 1200 - since;
            unsigned speed = 24 + (s->wpm<144?s->wpm:144)/4;
            m->travel_q8 += walk * speed * 256 / 1000;
        }
        if (since < 420) m->drive_ms += elapsed < 420 - since ? elapsed : 420 - since;
    }
    if (switched) { ++d->generation; memset(&d->scene.art, 0, sizeof d->scene.art); d->phase_ms = s->design == FLAN_LIFE ? 0 : 6000; d->marine_mask = FLAN_SWIMMERS_ALL; d->press_ms = now - duration; d->feed_ms = d->phase_ms - FLAN_FEED_MS; age = duration;
        *m = (struct flan_motion){.event_age = 14000, .tilt = 50, .meter = s->wpm, .x = s->design == FLAN_EYES ? 0 : 34,
            .y = s->design == FLAN_EYES ? 0 : 80};
        d->event_ms = now - 14000; d->tap_ms = d->local_press_ms = now - 3200; }
    habitat_prepare(d, s, shared, powered, switched);
    if (flan_design_is_game(s->design)) {
        struct gr_runtime *g=&d->scene.art.game;
        bool pair=s->game_pair?s->game_pair==2:s->shared==2;
        if (switched || !g->ready || g->pair != pair) {
            ++d->generation; gr_prepare(g, !s->side, s->design, pair, shared);
        }
        bool was_playing=gr_game(g)->running;
        gr_step(g, shared, powered, true, s->shared==2);
        d->game_dirty |= was_playing != gr_game(g)->running;
    }
    if(s->design==FLAN_BONGO&&!s->side){
        if(switched)for(unsigned h=0;h<2;++h){
            d->scene.art.bongo.hand[h]=s->sync.hand[h];
            d->scene.art.bongo.hit_ms[h]=shared-1000;
        }
        if(allowed&&!switched){
            if(duo)for(unsigned h=0;h<2;++h){
                if(s->sync.hand[h]!=d->scene.art.bongo.hand[h])d->scene.art.bongo.hit_ms[h]=shared;
                d->scene.art.bongo.hand[h]=s->sync.hand[h];
            }
            else if(key)d->scene.art.bongo.hit_ms[!!s->paw]=shared;
        }
    }
    if(s->design==FLAN_BONGO&&s->side){
        struct flan_pinball *pin=&d->scene.art.pinball;
        unsigned left=duo?s->sync.hand[0]:switched?0:pin->hand[0],right=duo?s->sync.hand[1]:switched?0:pin->hand[1];
        if(!duo&&!switched&&key){if(s->side||s->paw)right+=(uint16_t)(s->keys-view->keys);else left+=(uint16_t)(s->keys-view->keys);}
        if(switched)flan_pinball_init(pin,shared,left,right);
        flan_pinball_step(pin,shared,left,right,powered);
    }
    if(s->design==FLAN_SEESAW){
        struct flan_sand *sand=&d->scene.art.sand;
        if(switched)*sand=(struct flan_sand){.ms=shared,.hand={s->sync.hand[0],s->sync.hand[1]}};
        if(!allowed){
            if(duo){sand->hand[0]=s->sync.hand[0];sand->hand[1]=s->sync.hand[1];}
        }else if(duo){
            if(!switched&&s->sync.ms!=view->sync.ms)flan_sand_hear(sand,s->sync.ms,s->sync.hand[0],s->sync.hand[1]);
        }else if(key){
            unsigned hand=s->side||s->paw,counts[2]={sand->hand[0],sand->hand[1]};
            counts[hand]+=s->keys-view->keys;flan_sand_hear(sand,shared,counts[0],counts[1]);
        }
    }
    /* Shared admissions use message time, so neither panel's cadence can change the tank. */
    if (span && !flan_design_is_habitat(s->design) && !flan_design_is_game(s->design)) {
        d->phase_ms = s->design == FLAN_FIELD || s->design == FLAN_SOLID || otter ? flan_duo_phase(duo, shared) : shared;
        if (s->design == FLAN_AQUARIUM) d->marine_mask = flan_aquarium_admit(duo->marine_mask, duo->last.ms, shared, duo->active_ms, true);
    }
    /* Change admissions only off-screen, as a swimmer's round begins. Those in the tank finish theirs;
     * at rest keep one small fish and rotate the second admission. */
    else if (!switched && s->design == FLAN_AQUARIUM) {
        uint32_t offset = s->side * 61000u;
        d->marine_mask = flan_aquarium_admit(d->marine_mask, old_phase + offset, d->phase_ms + offset,
                                            d->phase_ms + offset - (now - d->activity_ms), false);
    }
    bool local_key = !fresh && s->keys != view->keys && (s->side || !s->paw);
    if (local_key && allowed) d->local_press_ms = now;
    if (key && allowed) {
        uint32_t since = now - d->event_ms;
        if ((s->design == FLAN_BONGO && s->keys / 100 != view->keys / 100) ||
            (s->design == FLAN_CITY && s->wpm >= 48 && since >= (s->dark ? 2600u : 7000u)) ||
            (s->design == FLAN_SONAR && local_key && s->last_key < 18 && since >= 700) ||
            (s->design == FLAN_MAGI && since >= 560) ||
            (otter && m->event_age >= 14000) ||
            (s->design == FLAN_SEESAW && since >= 350)) {
            d->event_ms = now;
            if (otter) m->event_age = 0;
            m->origin = s->design == FLAN_CITY && !s->dark ? (uint8_t)(m->origin + 1) :
                s->design == FLAN_SONAR ? s->last_key : s->design == FLAN_SEESAW ?
                (duo ? duo->typed : (s->side || s->paw)) : (uint8_t)(s->keys * 37u);
        }
        if (s->design == FLAN_AQUARIUM ? d->phase_ms - d->feed_ms >= FLAN_FEED_MS : age >= duration) {
            d->feed_ms = s->design == FLAN_AQUARIUM ? d->phase_ms : now;
            m->feed_mask = d->marine_mask;
        }
        d->press_ms = now;
        age = 0;
    }
    /* Walking and fetching continue at the panel cadence even between keys. */
    if (flan_design_is_pet(s->design) && age >= duration && !span) period = 125;
    /* Saving power changes admissions/cadence, never the world's clock. */
    if(mode==FLAN_ECO)period=s->design==FLAN_LIFE?200:
        s->design==FLAN_TOPO||s->design==FLAN_SONAR?250:125;
    /* Pets animate at the existing panel cadence, including while fetching. */
    d->running = powered && (!flan_design_rests(s->design) || (allowed && age < duration));
    /* Idle is quiet ambient motion. ZMK's sleep event separately stops the timer. */
    if(mode==FLAN_STANDBY)period=s->design==FLAN_FIELD||s->design==FLAN_AQUARIUM?125:250;
    if (s->design == FLAN_LIFE && mode == FLAN_STANDBY && (s->usb || s->battery >= 10)) { d->running = true; period = 2000; }
    if (!otter) m->event_age = now - d->event_ms;
    uint32_t tap = now - d->tap_ms;
    m->tap_age = tap < 3200 ? (uint16_t)tap : 3200;
    if (s->design == FLAN_BONGO && powered) {
        d->running=true;
        if(mode!=FLAN_ACTIVE)period=s->side&&d->scene.art.pinball.ball?125:250;
    }
    /* Give small loads visible travel even on the 62 px beam. Only landed grains count. */
    unsigned share = 50;
    bool settling = false;
    if(s->design==FLAN_SEESAW){
        unsigned mass[2];flan_sand_mass(&d->scene.art.sand,shared,mass);
        int delta=(int)mass[0]-(int)mass[1];
        int target=50+delta*55/(25+(delta<0?-delta:delta));
        share=target<0?0:target>100?100:(unsigned)target;
        bool falling=false;
        for(unsigned i=0;i<d->scene.art.sand.count;++i)falling|=shared-d->scene.art.sand.drops[(d->scene.art.sand.head+i)&7].ms<FLAN_SAND_FLIGHT;
        settling=powered&&m->tilt!=share;
        d->running=powered&&(falling||mass[0]||mass[1]);
        if(mode!=FLAN_ACTIVE)period=falling||m->tilt!=share?125:250;
    }
    if (flan_design_is_habitat(s->design)) d->running = powered && d->habitat_clock.running && (!d->habitat.combo || (d->habitat.ready && !d->habitat.failed));
    if (flan_design_is_game(s->design)) {
        /* A waiting game shows itself at the panel cadence, like any ambient scene. */
        bool waiting = gr_waiting(&d->scene.art.game);
        d->running = powered && (waiting || gr_work(&d->scene.art.game));
        if (!waiting) period = 50;
    }
    /* A temporary effect may outlast a still scene, never sleep or low cell. */
    if(allowed&&flan_surprise_active(duo,shared))d->running=true;
    /* Status changes render immediately. Key bursts coalesce at the animation cap. */
    bool status = d->game_dirty || d->habitat.dirty || food || switched || mode != d->mode || memcmp(s, view, offsetof(struct flan_input, paw)) != 0;
    if (s->design == FLAN_HEAT && s->shared != 2 && memcmp(&s->peer_heat,&view->peer_heat,sizeof(s->peer_heat))) status = true;
    /* Keep the samples in the render input itself. A full input copy on this call stack competes
     * with the cat's decoded sprite or the solid's geometry. */
    memcpy(view, s, offsetof(struct flan_input, history));
    /* Draw on the generation boundary. Re-starting an independent 200 ms
     * timer from a late frame can skip a generation at uneven panel cadence. */
    if (lived && s->design == FLAN_LIFE) status = true;
    d->habitat.dirty = false; d->game_dirty=false;
    d->mode = mode;
    bool due = now - d->drawn_ms >= period;
    bool was_running = d->next_ms != 0;
    d->changed = false;
    if (status || ((d->running || settling || was_running) && due)) {
        uint32_t dt = now - d->drawn_ms;
        int ticks = (int)(((dt < 160 ? dt : 160) + (d->drawn_ms & 31)) / 32);
        uint32_t phase = duo && s->shared == 2 && (s->design == FLAN_TOPO || s->design == FLAN_CITY ||
            s->design == FLAN_EYES) ? flan_duo_phase(duo, shared) : d->phase_ms;
        if (duo && s->shared == 2 && s->design == FLAN_CITY) {
            m->origin = (uint8_t)(duo->launch_ms / (s->dark ? 31u : 7000u));
            m->event_age = flan_since(shared, duo->launch_ms);
        }
        if (allowed) steer(m, s, duo, phase, age, ticks);
        if (settling) m->tilt = approach(m->tilt, (int)share, ticks * 2);
        /* In the shared tank the feeding round is the one the messages agree on, on its half only. */
        uint32_t feed = span && s->design == FLAN_AQUARIUM ? flan_since(shared, duo->fed_ms) : s->design == FLAN_AQUARIUM ? d->phase_ms - d->feed_ms : now - d->feed_ms;
        if (flan_design_is_habitat(s->design)) age = phase-d->habitat.activity_world;
        if (flan_design_is_habitat(s->design) && d->habitat.combo && !d->habitat.ready) {
            habitat_sign(d->scratch,view);
        } else flan_display_render(d->scratch, view, phase, flan_design_is_habitat(s->design) ? phase-d->habitat.activity_world : allowed ? (s->design == FLAN_HEAT ? now - d->local_press_ms : age) : duration, feed, d->world.begun ? &d->world : NULL, d->marine_mask,
                            duo, shared, &d->scene);
        ++d->renders; d->drawn_ms = now;
        d->first_row = 68; d->last_row = 0;
        for (int row = 0; row < 68; ++row) if (fresh || memcmp(d->image + 8 + row * 20, d->scratch + row * 20, 20)) {
            if (d->first_row == 68) d->first_row = row;
            d->last_row = row; d->changed = true;
        }
        if (d->changed) { memcpy(d->image + 8, d->scratch, FLAN_FRAME_BYTES); ++d->changes; }
    }
    /* nice!view's Sharp buffer uses set bits for white. Zephyr's MONO01
     * callback reverses LVGL colors, so reverse the palette at this boundary. */
    d->image[0] = d->image[1] = d->image[2] = d->image[3] = d->image[7] = 255;
    if (settling && m->tilt != share) d->running = true;
    d->next_ms = d->running ? period - (now - d->drawn_ms) % period : 0;
    if (!d->running && was_running && !due && !status) d->next_ms = period - (now - d->drawn_ms);
    /* A world this display does not show still has to be lived, and a copy of it taken or adopted. */
    if (powered && duo && flan_life_runs(d->world.flags | (s->sync.life & (FLAN_LIFE_LEFT | FLAN_LIFE_RIGHT))) && (!d->next_ms || d->next_ms > 1000)) d->next_ms = 1000;
    if (flan_design_is_habitat(s->design) && d->habitat.combo &&
        (!d->habitat.ready || d->habitat.failed)) d->running = false;
    if (d->habitat.combo && d->habitat.authority && (d->habitat.need_snapshot || d->habitat.tx.kind) && d->habitat.failures<3)
        if (!d->next_ms || d->next_ms > 50) d->next_ms = 50;
    d->last_ms = now; d->initialized = true;
    return d->next_ms;
}
