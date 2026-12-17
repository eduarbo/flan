/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "render.h"
#include "drawing.h"
#include "scenes.h"
#include "aquarium.h"
#include "city.h"
#include "theme.h"
#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static int white(const uint8_t *frame, int x, int y) { int bit = x * 160 + 159 - y; return !!(frame[bit >> 3] & (128 >> (bit & 7))); }
/* The rows where two frames differ: [first, last], or first > last when they are the same. */
static void rows_differing(const uint8_t *a, const uint8_t *b, int *first, int *last) {
    *first = 160; *last = -1;
    for (int y = 0; y < 160; ++y) for (int x = 0; x < 68; ++x) if (white(a, x, y) != white(b, x, y)) { if (y < *first) *first = y; *last = y; break; }
}
/* A real framebuffer must not jump just because a counter or a wall clock changes. Exercise the
 * normal step as well: a burst can steer the feature by only a few pixels in one battery frame. */
static void motion_checks(void) {
    /* Even under the largest speed badge, keep plasma in both free bands. */
    for(int speed=0;speed<=150;speed+=150){
        struct flan_input plasma={.design=FLAN_PLASMA,.wpm=speed,.active=1,.dark=1,.battery=80};
        struct flan_scene_state scene={0};
        for(unsigned t=0;t<128000;t+=125){
            uint8_t img[FLAN_FRAME_BYTES];
            flan_display_render(img,&plasma,t,t,t,NULL,0,NULL,t,&scene);
            unsigned top=0,bottom=0;
            for(int x=1;x<67;++x)for(int y=30;y<62;++y){
                top+=white(img,x,y);bottom+=white(img,x,77+y);
            }
            assert(top>=48&&bottom>=48);
        }
    }
    /* A key held near a corner can pull several contours together.
     * Keep a clear pixel along every edge, including below the header. */
    for(unsigned side=0;side<2;++side)for(unsigned dark=0;dark<2;++dark){
        struct flan_input plasma={.design=FLAN_PLASMA,.side=side,.shared=2,
            .wpm=150,.active=1,.dark=dark,.battery=80};
        struct flan_scene_state scene={0};
        uint8_t img[FLAN_FRAME_BYTES];
        for(unsigned i=0;i<512;++i){
            unsigned t=i*125;
            scene.motion=(struct flan_motion){.x=i&1?58:10,.y=i&2?125:47,.level=28};
            flan_display_render(img,&plasma,t,t,t,NULL,0,NULL,t,&scene);
            for(int y=FLAN_HEADER_ROWS;y<160;++y)
                assert(white(img,1,y)!=dark && white(img,66,y)!=dark);
            for(int x=1;x<67;++x)
                assert(white(img,x,FLAN_HEADER_ROWS)!=dark && white(img,x,159)!=dark);
        }
    }
    const unsigned designs[] = {FLAN_PLASMA, FLAN_TOPO};
    for (unsigned i = 0; i < sizeof designs / sizeof designs[0]; ++i) {
        struct flan_display d = {0};
        struct flan_input s = {.design = designs[i], .active = 1, .battery = 80,
                               .last_key = 0, .dark = 1, .side = 1};
        flan_display_step(&d, &s, 0);
        for (unsigned t = 125; t <= 750; t += 125) {
            ++s.keys;
            flan_display_step(&d, &s, t);
        }
        int x = d.scene.motion.x, y = d.scene.motion.y;
        s.last_key = 17;
        s.keys += 11;
        flan_display_step(&d, &s, 875);
        assert(abs(d.scene.motion.x - x) <= 4 && abs(d.scene.motion.y - y) <= 4);
        assert(d.scene.motion.level > 0);
        uint8_t a[FLAN_FRAME_BYTES], b[FLAN_FRAME_BYTES];
        flan_display_render(a, &s, d.phase_ms, 0, 0, NULL, 63, NULL, 875, &d.scene);
        ++s.keys;
        flan_display_render(b, &s, d.phase_ms, 0, 0, NULL, 63, NULL, 1375, &d.scene);
        assert(!memcmp(a, b, sizeof a));
        for (unsigned t = 1000; t <= 9000; t += 125) flan_display_step(&d, &s, t);
        assert(d.mode == FLAN_ECO && d.scene.motion.level == 0);
        unsigned phase = d.phase_ms;
        flan_display_step(&d, &s, 9500);
        assert(d.phase_ms - phase == 500); /* Eco preserves elapsed motion time. */
    }

    struct flan_display d = {0};
    struct flan_input s = {.design = FLAN_MAGI, .active = 1, .battery = 80, .wpm = 65, .dark = 1};
    flan_display_step(&d, &s, 0);
    uint8_t stable[FLAN_FRAME_BYTES];
    memcpy(stable, d.image + 8, sizeof stable);
    for (unsigned t = 125; t < 2000; t += 125) {
        ++s.keys;
        flan_display_step(&d, &s, t);
        for(int x=0;x<68;++x)for(int y=30;y<145;++y) {
            /* The key pulse and the settling meter move; the mode and WPM do not. */
            if(y>=104 && y<=110)continue;
            if(y>=140)continue;
            int bit=x*160+159-y;
            assert(fd_bit(stable,bit)==fd_bit(d.image+8,bit));
        }
    }

    /* Crossing the old 16-second loop boundary must not reset the contour field. */
    for(int side=0;side<2;++side)for(int dark=0;dark<2;++dark){
        uint8_t before[FLAN_FRAME_BYTES],after[FLAN_FRAME_BYTES];
        struct flan_scene_state scene={0};
        s=(struct flan_input){.design=FLAN_TOPO,.side=side,.dark=dark,.active=1,.battery=80};
        flan_display_render(before,&s,15999,40000,40000,NULL,0,NULL,15999,&scene);
        flan_display_render(after,&s,16000,40000,40000,NULL,0,NULL,16000,&scene);
        assert(!memcmp(before,after,sizeof before));
        flan_display_render(after,&s,16067,40000,40000,NULL,0,NULL,16067,&scene);
        assert(memcmp(before,after,sizeof before));
    }

    /* Each hand reaches its own paw and flipper, including simultaneous and rapid input. */
    d=(struct flan_display){0};
    s=(struct flan_input){.active=1,.link=1,.battery=80,.design=FLAN_BONGO,.shared=2,.dark=1};
    flan_display_step(&d,&s,0);
    uint32_t neutral=d.scene.art.bongo.hit_ms[1];
    s.sync.ms=125;++s.sync.hand[0];
    flan_display_step(&d,&s,125);
    assert(d.scene.art.bongo.hit_ms[0]==125&&d.scene.art.bongo.hit_ms[1]==neutral);
    s.sync.ms=205;++s.sync.hand[0];++s.sync.hand[1];
    flan_display_step(&d,&s,205);
    assert(d.scene.art.bongo.hit_ms[0]==205&&d.scene.art.bongo.hit_ms[1]==205);
    s.sync.ms=285;++s.sync.hand[1];flan_display_step(&d,&s,285);
    assert(d.scene.art.bongo.hit_ms[0]==205&&d.scene.art.bongo.hit_ms[1]==285);
    d=(struct flan_display){0};s.side=1;flan_display_step(&d,&s,0);
    s.sync.ms=125;++s.sync.hand[0];flan_display_step(&d,&s,125);
    assert(d.scene.art.pinball.flip[0]==125&&d.scene.art.pinball.flip[1]!=125);
    s.sync.ms=205;++s.sync.hand[0];++s.sync.hand[1];flan_display_step(&d,&s,205);
    assert(d.scene.art.pinball.flip[0]==205&&d.scene.art.pinball.flip[1]==205);

    d = (struct flan_display){0};
    /* Compare to the flat baseline. The trace must stay inside the
     * 28-pixel radius, even at full typing speed. */
    for(int speed=60;speed<=255;speed+=15){
        uint8_t quiet[FLAN_FRAME_BYTES],wave[FLAN_FRAME_BYTES];
        struct flan_scene_state scene={.motion={.event_age=1000}};
        struct flan_input input={.design=FLAN_SONAR,.active=1,.dark=1,.battery=80};
        flan_display_render(quiet,&input,0,1000,1000,NULL,0,NULL,0,&scene);
        input.wpm=speed;
        int moved=0;
        for(unsigned ms=0;ms<6000;ms+=67){
            flan_display_render(wave,&input,ms,1000,1000,NULL,0,NULL,ms,&scene);
            for(int x=0;x<68;++x)for(int y=28;y<FLAN_METRIC_Y;++y){
                if(white(wave,x,y)==white(quiet,x,y))continue;
                assert((x-34)*(x-34)+(y-80)*(y-80)<=28*28);
                ++moved;
            }
        }
        assert(moved);
    }
    s.design = FLAN_SONAR;s.shared=0;
    s.side = 1;
    s.last_key = 0;
    flan_display_step(&d, &s, 0);
    ++s.keys;
    flan_display_step(&d, &s, 125);
    ++s.keys;
    s.last_key = 17;
    flan_display_step(&d, &s, 250);
    assert(d.scene.motion.origin == 0 && d.scene.motion.event_age == 125);
    ++s.keys;
    flan_display_step(&d, &s, 875);
    assert(d.scene.motion.origin == 17);
}

/* The shark occludes fish inside its silhouette without blanking the whole aquarium. */
static void aquarium_bite(void) {
    for(int side=0;side<2;++side)for(int pair=0;pair<2;++pair) {
        struct flan_input s={.design=FLAN_AQUARIUM,.side=side,.dark=1};
        uint8_t full[FLAN_FRAME_BYTES]={0},empty[FLAN_FRAME_BYTES]={0},after[FLAN_FRAME_BYTES]={0};
        flan_aquarium_render(full,&s,46750,3200,FLAN_SWIMMERS_ALL,pair,FLAN_CONTENT_END,side);
        flan_aquarium_render(empty,&s,46750,3200,0,pair,FLAN_CONTENT_END,side);
        int cx=pair?68-side*68:34;
        for(int y=70;y<100;++y)for(int x=0;x<68;++x)if(abs(x-cx)<10)
            assert(white(full,x,y)==white(empty,x,y));
        unsigned ink=0;
        for(int y=40;y<140;++y)for(int x=0;x<68;++x)ink+=white(full,x,y);
        assert(ink>100&&ink<6000); /* Readable head, eyes and water, never a solid frame. */
        flan_aquarium_render(after,&s,49000,3200,FLAN_SWIMMERS_ALL,pair,FLAN_CONTENT_END,side);
        assert(memcmp(full,after,sizeof full));
        /* The ball of fish and the ray pass behind the shark just like residents: its core never changes. */
        for(int dark=0;dark<2;++dark)for(int kind=1;kind<3;++kind)for(int at=1000;at<8000;at+=500){
            s.dark=dark;s.active=1;s.battery=80;s.shared=pair+1;
            struct flan_scene_state scene={0};
            struct flan_duo d={.started=true,.design=FLAN_AQUARIUM};
            flan_display_render(empty,&s,46750,3200,3200,NULL,0,&d,46750,&scene);
            d.acts[0]=(struct flan_act){.ms=46750-at,.kind=kind,.length=flan_act_length(FLAN_AQUARIUM,kind)};
            flan_display_render(full,&s,46750,3200,3200,NULL,0,&d,46750,&scene);
            for(int y=74;y<96;++y)for(int x=0;x<68;++x)if(abs(x-cx)<8)
                assert(white(full,x,y)==white(empty,x,y));
        }
    }
}

/* Water inverts with the theme; the otter's pale face and dark fur retain their
 * values. This isolates the animal in real frames, including a vacant paired window. */
static void overhead_otter(enum flan_design design) {
    for (int pair = 0; pair <= 1; ++pair) for (int side = 0; side <= 1; ++side) {
        struct flan_display displays[2] = {0};
        struct flan_input s = {.side = side, .design = design, .battery = 80, .link = 1,
                               .shared = pair ? 2 : 1, .active = 1};
        unsigned surface = 0;
        for (unsigned t = 0; t <= 10000; t += 125) {
            if (t == 500) { ++s.keys; ++s.sync.hand[0]; }
            if (t % 250 == 0) s.sync.ms = t;
            for (int dark = 0; dark <= 1; ++dark) {
                s.dark = dark;
                flan_display_step(&displays[dark], &s, t);
            }
            if (t != 0 && t != 4500 && t != 10000) continue;
            unsigned area = 0;
            int left = 68, right = -1, top = FLAN_CONTENT_END, bottom = -1;
            for (int x = 0; x < 68; ++x) for (int y = 45; y < FLAN_CONTENT_END; ++y) {
                if (white(displays[0].image + 8, x, y) != white(displays[1].image + 8, x, y)) continue;
                ++area;
                if (x < left) left = x;
                if (x > right) right = x;
                if (y < top) top = y;
                if (y > bottom) bottom = y;
            }
            bool diving = t == 4500;
            if (pair && side != diving) {
                if (design == FLAN_OTTER_FAMILY && diving) assert(area > 200 && area < 500); /* Waiting pup. */
                else assert(area == 0);
            }
            else if (diving) {
                assert(area > 100);
                if (!pair && design == FLAN_OTTER_FAMILY) assert(3 * area < 2 * surface);
                else if (!pair) assert(2 * area < surface);
            } else {
                assert(area > 350 && (design==FLAN_OTTER_FAMILY ? bottom-top>=right-left : bottom-top>right-left));
                if (design == FLAN_OTTER_PORTRAIT) assert(area > 3000);
                else assert(area < 2200);
                surface = area;
            }
        }
    }
}

/* A late peripheral sees the same object and angular speed as the central. Give the halves
 * different clocks and draw schedules, then disconnect, type and join them a second time. */
static void paired_clock_checks(void) {
    struct flan_display left = {0}, right = {0};
    struct flan_input l = {.design = FLAN_SOLID, .active = 1, .battery = 80, .shared = 1};
    struct flan_input r = l;
    r.side = 1;
    r.clock = 15000;
    for (uint32_t now = 0; now <= 20000; now += 125) {
        if (now % 4000 == 0) l.sync.ms = now;
        flan_display_step(&left, &l, now);
    }
    for (uint32_t join = 20125; join <= 40125; join += 20000) {
        l.shared = r.shared = 2;
        l.sync.ms = join;
        r.sync = l.sync;
        flan_display_step(&left, &l, join);
        flan_display_step(&right, &r, join - r.clock);
        assert(left.phase_ms == right.phase_ms);
        assert(flan_duo_drive(&left.duo, join) == flan_duo_drive(&right.duo, join));
        l.sync.ms += 500;
        ++l.sync.hand[0];
        r.sync = l.sync;
        flan_display_step(&left, &l, join + 500);
        flan_display_step(&right, &r, join + 567 - r.clock);
        assert(right.phase_ms == left.phase_ms + 67);
        assert(flan_duo_drive(&right.duo, join + 567) == flan_duo_drive(&left.duo, join + 500) + 67);
        l.shared = 1;
        r.shared = 0;
        l.sync.ms += 500;
        ++l.sync.hand[1];
        flan_display_step(&left, &l, join + 1000);
        flan_display_step(&right, &r, join + 1000 - r.clock);
    }
}

/* A previously received portion cannot overwrite a newer event after a design round trip. */
static void food_snapshot_checks(void) {
    struct flan_display d={0};struct flan_input s={.design=FLAN_AQUARIUM,.side=1,.shared=2,.active=1,.battery=80};
    s.sync.ms=60000;flan_display_step(&d,&s,60000);
    s.sync.ms=60100;s.sync.hand[0]=1;s.feed=(struct flan_feed){60050,FLAN_FEED_VALID|6};
    flan_display_step(&d,&s,60100);assert(d.duo.fed_ms==60050&&d.duo.feed_mask==3);
    s.design=FLAN_BONGO;s.sync.ms=100200;s.sync.hand[0]=2;
    flan_display_step(&d,&s,100200);assert(d.duo.fed_ms==100200);
    s.design=FLAN_AQUARIUM;s.sync.ms=100300;
    flan_display_step(&d,&s,100300);assert(d.duo.fed_ms==100200&&d.duo.feed_mask==FLAN_SWIMMERS_ALL);
    struct flan_feed food={UINT32_MAX-2000,FLAN_FEED_VALID};uint32_t now=food.ms,last=now;unsigned wakeups=0;
    while(flan_feed_alive(food,now)){
        uint32_t delay=flan_feed_wait(food,now,last);assert(delay>0&&delay<=4000);
        now+=delay;last=now;++wakeups;
    }
    assert(wakeups==10);assert(!flan_feed_alive((struct flan_feed){0},0));
}

/* Six strikes were scored as 100% but could not move a compact beam by one pixel. */
static void balance_motion_checks(void) {
    for(int shared=1;shared<=2;++shared)for(int side=0;side<2;++side)
    for(int dark=0;dark<2;++dark)for(int hand=0;hand<=2;++hand){
        struct flan_display d={0};
        struct flan_input s={.design=FLAN_SEESAW,.shared=shared,.side=side,.dark=dark,.active=1,.battery=80};
        flan_display_step(&d,&s,0);
        s.sync.ms=125;s.sync.hand[0]=hand!=1?6:0;s.sync.hand[1]=hand!=0?6:0;
        for(unsigned t=125;t<=1875;t+=125){
            flan_display_step(&d,&s,t);
            if(t<125+FLAN_SAND_FLIGHT||hand==2)assert(d.scene.motion.tilt==50);
        }
        int edge=shared==2&&side, x=edge?62:5;
        const uint8_t *frame=d.image+8;
        if(hand==2)assert(white(frame,x,108)==dark);
        else {
            int offset=edge==hand?1:-1;
            assert(white(frame,x,108)!=dark);
            int distance=2;
            while(distance<=16&&white(frame,x,108+distance*offset)!=dark)++distance;
            assert(distance<=16);
        }
        s.active=0;
        for(unsigned t=2000;t<=32000;t+=125)flan_display_step(&d,&s,t);
        assert(d.scene.motion.tilt==50&&white(frame,x,108)==dark&&!d.next_ms);
    }
}

/* A settled difference of six grains used to read 50% on both sides. */
static void balance_readout_checks(void) {
    static const struct {
        unsigned left, right;
        const char *label[2];
    } cases[] = {
        {0, 0, {"50.0%", "50.0%"}}, {400, 400, {"50.0%", "50.0%"}},
        {400, 394, {"50.4%", "49.6%"}}, {399, 400, {"49.9%", "50.1%"}},
        {3, 0, {"100%", "0.0%"}}, {0, 3, {"0.0%", "100%"}},
    };
    struct flan_duo duo = {0};
    for (unsigned i = 0; i < sizeof cases / sizeof *cases; ++i)
    for (int shared = 1; shared <= 2; ++shared) for (int side = 0; side < 2; ++side)
    for (int dark = 0; dark < 2; ++dark) {
        uint8_t frame[FLAN_FRAME_BYTES], expected[FLAN_FRAME_BYTES];
        struct flan_scene_state scene = {.motion = {.tilt = 50}};
        struct flan_input s = {.design = FLAN_SEESAW, .shared = shared, .side = side, .dark = dark,
                               .active = 1, .battery = 80};
        scene.art.sand.mass[0] = cases[i].left;
        scene.art.sand.mass[1] = cases[i].right;
        flan_display_render(frame, &s, 0, 0, 40000, NULL, 0, &duo, 0, &scene);
        memset(expected, dark ? 0 : 255, sizeof expected);
        if (shared == 2) {
            fd_center(expected, cases[i].label[side], 33, 2, dark);
        } else {
            /* Both pans have their own reading, even on the right screen. */
            char labels[12];
            snprintf(labels, sizeof labels, "%5s %-5s", cases[i].label[0], cases[i].label[1]);
            fd_tall(expected, labels, 33, 1, 2, dark);
        }
        for (int x = 0; x < 68; ++x) for (int y = 33; y <= 46; ++y)
            assert(white(frame, x, y) == white(expected, x, y));
    }
}

static void balance_contact_checks(void) {
    uint8_t frame[FLAN_FRAME_BYTES];struct flan_duo duo={0};
    struct flan_scene_state scene={.motion={.tilt=50}};
    for(int shared=1;shared<=2;++shared)for(int side=0;side<2;++side)for(int dark=0;dark<2;++dark){
        struct flan_input s={.design=FLAN_SEESAW,.shared=shared,.side=side,.dark=dark,.active=1,.battery=80};
        flan_display_render(frame,&s,0,0,40000,NULL,0,&duo,0,&scene);
        for(int x=3;x<=64;++x)assert(white(frame,x,107)==dark);
    }
}

static void overlay_checks(void){
    for(unsigned dark=0;dark<2;++dark){
        uint8_t a[1360],b[1360],saved[1360];
        memset(a,0xa5,sizeof a);memcpy(saved,a,sizeof a);memset(b,0x5a,sizeof b);
        struct flan_keys keys={0};
        flan_keys_draw(a,&keys,dark);assert(!memcmp(a,saved,sizeof a));
        keys.modifiers=1;flan_keys_draw(a,&keys,dark);flan_keys_draw(b,&keys,dark);
        for(int x=0;x<68;++x)for(int y=0;y<160;++y)
            assert(white(a,x,y)==white(x<17&&y>=145?b:saved,x,y));
    }
}
static void gaze_checks(void){
    const unsigned layouts[]={36,42,46,54};
    for(unsigned i=0;i<4;++i)for(unsigned side=0;side<2;++side)for(unsigned shared=0;shared<=2;++shared){
        unsigned count=layouts[i];
        bool seen[54]={0};
        uint8_t frames[54][FLAN_FRAME_BYTES];
        assert(flan_gaze_slot(count,count)==255);
        for(unsigned pos=0;pos<count;++pos){
            unsigned slot=flan_gaze_slot(pos,count);
            assert(slot<54 && !seen[slot]);seen[slot]=true;
            struct flan_display d={0};
            struct flan_input s={.design=FLAN_EYES,.side=side,.active=1,.battery=80,
                .shared=shared,.link=shared!=0,.last_key=255};
            flan_display_step(&d,&s,0);
            s.last_key=slot;
            /* A right panel can receive a new target without a local key. */
            if(!side||!shared)++s.keys;
            for(unsigned t=125;t<=625;t+=125)flan_display_step(&d,&s,t);
            int x,y;flan_gaze_target(slot,&x,&y);
            assert(d.scene.motion.x==x && d.scene.motion.y==y);
            assert((x<0)==(slot<48?slot%12<6:slot<51));
            assert((y>=16)==(pos>=count-6));
            flan_display_render(frames[pos],&s,625,500,0,NULL,0,shared?&d.duo:NULL,625,&d.scene);
            for(unsigned k=0;k<pos;++k)assert(memcmp(frames[k],frames[pos],sizeof *frames));
        }
    }
    puts("Eyes: every physical key has a distinct gaze in 36/42/46/54, both panels, solo, mixed and paired");
}
static void dive_checks(void){
    unsigned worst=0;
    struct flan_scene_state sc={0};
    for(unsigned dial=0;dial<4;++dial)for(unsigned side=0;side<2;++side){
        struct flan_input s={.design=FLAN_FRACTALS,.active=1,.battery=80,.shared=2,.side=side};
        struct flan_duo duo={.started=true,.last={.toss=dial},.typed_ms=0};
        uint8_t a[1360],b[1360];
        for(unsigned quarter=16;quarter<112;++quarter){
            unsigned t=128*quarter-840;
            flan_display_render(a,&s,t-1,t,0,NULL,0,&duo,t-1,&sc);
            flan_display_render(b,&s,t,t,0,NULL,0,&duo,t,&sc);
            unsigned jump=0;
            for(unsigned i=0;i<sizeof a;++i)jump+=__builtin_popcount(a[i]^b[i]);
            if(jump>worst)worst=jump;
            /* Outward flow over a 2x dive should align with the inner half
             * of the old view better than an unmoving or reversing camera. */
            if(quarter==16){
                static const unsigned doubling[]={3203,3450,1670,2291};
                unsigned later=t+doubling[dial],zoom=0,fixed=0;
                flan_display_render(b,&s,later,later,0,NULL,0,&duo,later,&sc);
                for(int y=32;y<144;y+=2)for(int x=0;x<68;x+=2){
                    int here=white(b,x,y),cx=side?0:68;
                    zoom+=here!=white(a,cx+(x-cx)/2,94+(y-94)/2);
                    fixed+=here!=white(a,x,y);
                }
                assert(zoom<fixed);
            }
        }
    }
    printf("Fractals: four inward paths, worst 1ms depth boundary %u of 8976 pixels\n",worst);
    assert(worst<450);
}
/* In the first abduction, read the open cone between the hull and the
 * calf. The stripes must cross the clouds, moon and sun with contrast. */
static void city_beam_checks(void) {
    for (int pane=0; pane<3; ++pane) for (int dark=0; dark<2; ++dark) {
        struct flan_input s = {.side=pane!=0, .shared=pane==2?2:1, .dark=dark};
        struct flan_motion motion = {0};
        int center = pane==2 ? 31 : 40;
        for (unsigned t=26575; t<27175; t+=25) {
            uint8_t p[FLAN_FRAME_BYTES];
            memset(p, dark?0:255, sizeof p);
            flan_city_render(p, &s, t, t, NULL, &motion, 160, t);
            for (int y=52; y<=65; ++y) {
                int half = (y-45)/2;
                for (int dx=-half; dx<=half; ++dx) {
                    if ((dx+y) % (dark?4:7)) continue;
                    assert(white(p, center+dx, y)==dark);
                    assert(white(p, center+dx+1, y)!=dark);
                }
            }
        }
    }
}
/* Follow the full crossing, including the stern after the 68 s mixed clip. */
static void city_layer_checks(void) {
    struct flan_motion motion = {.event_age=9000};
    unsigned poses=0,fish=0;
    for(int dark=0; dark<2; ++dark)for(int pair=0; pair<2; ++pair)for(int side=0; side<2; ++side){
        struct flan_input s={.side=side, .shared=1+pair, .dark=dark};
        uint8_t p[FLAN_FRAME_BYTES];
        int off=pair*side*68;
        for(int a=0; a<11000; a+=50){
            unsigned t=68611+a;
            int x=-35+a*(pair?206:138)/11000-off;
            int y=40+fd_sin(a/33)/204;
            memset(p,dark?0:255,sizeof p);
            flan_city_render(p,&s,t,t,NULL,&motion, 160, t);
            for(int i=-26;i<=26;++i)if(x+i>=0 && x+i<68){
                int h=i < -20 ? -i-16 : (676-i*i)/82;
                assert(white(p,x+i,y)==dark && white(p,x+i,y-h)==dark && white(p,x+i,y+h)==dark);
                assert(white(p,x+i,y-h-1)!=dark);
            }
            if(x>=-27 && x<=40)assert(white(p,x+27,y)!=dark);
            if(x>=27 && x<95)assert(white(p,x-27,y)!=dark);
            if(x>=12 && x<60){
                for(int dx=-12;dx<=-5;++dx)assert(white(p,x+dx,y+10)==dark);
                for(int dx=-5;dx<=7;++dx)assert(white(p,x+dx,y+12)==dark && white(p,x+dx,y+13)!=dark);
                assert(white(p,x-12,y+7)!=dark && white(p,x-12,y+9)==dark);
            }
            for(int i=0;i<68;++i)assert(white(p,i,27)!=dark);
            ++poses;
        }
        /* The rim is opaque in front of the moon. The fish enter nose first
         * and leave tail last, even where the right screen meets the left. */
        int cx=34*(1+pair)-off;
        for(int a=2200;a<=8800;a+=50){
            unsigned t=117267+a;
            memset(p,dark?0:255,sizeof p);
            flan_city_render(p,&s,t,t,NULL,&motion, 160, t);
            if(cx>=21){
                assert(white(p,cx-20,41)==dark && white(p,cx-21,41)!=dark);
                assert(white(p,cx-19,41)!=dark && white(p,cx-1,31)==dark);
            }
            if(cx<47 && (a==2200 || a==8800)){
                assert(white(p,cx+20,41)==dark && white(p,cx+21,41)!=dark);
                assert(white(p,cx+19,41)!=dark && white(p,cx,51)==dark);
            }
            if(a==2200 || a==8800)continue;
            for(int i=0;i<4;i++){
                int x=cx-6+(a-2200)/48-i*19,y=41+fd_sin(a/12+i*44)*7/256;
                if(x<cx+3 || x>60)continue;
                assert(white(p,x+3,y)==dark && white(p,x+5,y)!=dark && white(p,x+6,y)==dark);
                assert(white(p,x-2,y)==dark && white(p,x+7,y)!=dark);
                assert(white(p,x+3,y-3)!=dark && white(p,x+3,y+3)!=dark);
                fish++;
            }
        }
        /* No upright may enter the lane. Sample both inner feet and the two curbs. */
        int pier=side?98-68:40;
        for(int y=118;y<=139;++y)assert(white(p,pier+1,y)==dark);
        for(int y=123;y<=139;++y){
            int l=68-45*(y-120)/39, r=77+35*(y-120)/39;
            for(int i=l+2;i<r-1;++i)if((i<69||i>73) && i/68==side)
                assert(white(p,i%68,y)!=dark);
        }
    }
    /* In solo daylight, follow a gull over the sun and the cloud behind the spire. */
    struct flan_input s={.shared=1};
    for(int t=3800;t<=13000;t+=25){
        uint8_t p[FLAN_FRAME_BYTES];
        memset(p,255,sizeof p);
        flan_city_render(p,&s,t,t,NULL,&motion, 160, t);
        for(int y=56;y<=62;++y)assert(white(p,26,y)&&!white(p,27,y)&&white(p,28,y));
        int x=t/55-30,y=60+fd_sin(t/9)*3/256;
        if(x>=39 && x<=53)assert(!white(p,x,y)&&white(p,x,y-1)&&white(p,x,y+1));
    }
    assert(fish>700);
    printf("City: %u airship and %u fish poses, clear lanes, spire and gull\n",poses,fish);
}
/* Compare with individual pixels across all page boundaries and clipped edges. */
static void rect_checks(void) {
    uint8_t ref[FLAN_FRAME_BYTES+2], got[FLAN_FRAME_BYTES+2];
    static const int spans[][2] = {{-3,2},{-2,4},{3,1},{12,0},{65,3},{66,7},{68,1},{0,68}};
    for (int y = -2; y <= 160; ++y) for (int end = y - 1; end <= 162; ++end)
        for (int ink = 0; ink < 2; ++ink) {
            unsigned i = (unsigned)(y * 3 + end) % 8;
            int x = spans[i][0], w = spans[i][1];
            memset(ref, 0x5a, sizeof(ref));
            memset(got, 0x5a, sizeof(got));
            for (int col = x; col < x + w; ++col)
                for (int row = y; row < end; ++row) fd_pixel(ref + 1, col, row, ink);
            fd_rect(got + 1, x, y, w, end - y, ink);
            assert(!memcmp(ref, got, sizeof(ref)));
        }
}

int main(void) {
    rect_checks();
    city_layer_checks();
    city_beam_checks();
    gaze_checks();
    dive_checks();
    overlay_checks();
    motion_checks();
    aquarium_bite();
    overhead_otter(FLAN_OTTER);
    overhead_otter(FLAN_OTTER_PORTRAIT);
    overhead_otter(FLAN_OTTER_FAMILY);
    paired_clock_checks();
    food_snapshot_checks();
    balance_contact_checks();
    balance_readout_checks();
    balance_motion_checks();
    struct flan_sand sand={0};unsigned mass[2];
    flan_sand_hear(&sand,200,1,0);flan_sand_mass(&sand,1099,mass);assert(!mass[0]&&!mass[1]);
    flan_sand_mass(&sand,1100,mass);assert(mass[0]==3&&!mass[1]);
    struct flan_sand saved=sand;flan_sand_mass(&sand,1500,mass);assert(mass[0]==2);assert(!memcmp(&saved,&sand,sizeof sand));
    flan_sand_mass(&sand,700000,mass);assert(!mass[0]&&!mass[1]);
    struct flan_scene_state scene = {.motion = {.tilt = 50, .event_age = 3200, .tap_age = 3200}};
    for (unsigned design = 0; design < FLAN_DESIGN_COUNT; ++design) for (unsigned side = 0; side < 2; ++side) for (unsigned dark = 0; dark < 2; ++dark) {
        struct flan_display d = {0};
        struct flan_input s = {.design = design, .side = side, .link = 1, .battery = 80, .active = 1, .dark = dark};
        flan_display_step(&d, &s, 0); assert(d.changes == 1);
        s.active = 0; flan_display_step(&d, &s, 250);
        bool ambient=!flan_design_rests(design)||design==FLAN_BONGO;
        unsigned asleep=d.renders;
        flan_display_step(&d,&s,60000);
        assert(ambient?d.next_ms>0:d.next_ms==0&&d.renders==asleep);
        s.active = 1;
        ++s.keys;
        assert(flan_display_step(&d, &s, 60001));
        unsigned count = d.renders;
        for (unsigned t = 60002; t < 60126; ++t) { ++s.keys; flan_display_step(&d, &s, t); }
        assert(d.renders == count);
        for (unsigned t = 60126; t < 64000; t += 200) flan_display_step(&d, &s, t);
        s.active = 0; flan_display_step(&d, &s, 64500);
        assert(ambient?d.next_ms>0:design==FLAN_SEESAW||!d.next_ms);
        count = d.renders;
        flan_display_step(&d,&s,100000);
        assert(ambient?d.next_ms>0:design==FLAN_SEESAW||d.renders==count);
        s.battery = 5; ++s.keys;
        assert(!flan_display_step(&d, &s, 100001));
        count = d.renders;
        for (unsigned t = 100002; t < 101000; ++t) { ++s.keys; assert(!flan_display_step(&d, &s, t)); }
        assert(d.renders == count);
        s.active = 1; s.usb = 1; ++s.keys; assert(flan_display_step(&d, &s, 101000) <= (design == FLAN_LIFE ? 200 : 67));
        s.active=0;flan_display_step(&d,&s,102000);assert(ambient?d.next_ms>0:design==FLAN_SEESAW||!d.next_ms);
        count = d.renders;
        for (unsigned t = 102001; t <= 104000; ++t) { ++s.keys; flan_display_step(&d, &s, t); }
        /* Idle keeps motion alive, with at most the normal8fps budget. Critical cell still stops above. */
        assert(d.renders<=count+16);
        if(design==FLAN_HEAT)assert(d.renders==count);
        if(ambient)assert(d.renders>count);
        memset(&scene.art,0,sizeof scene.art);
        if(flan_design_is_game(design))assert(gr_prepare(&scene.art.game,!side,design,false,0));
        uint8_t frame[FLAN_FRAME_BYTES];
        for (unsigned t = 0; t < 32000; t += 31) flan_display_render(frame, &s, t, t % 300, t % 4000, &d.world, 63, NULL, t, &scene);
        memset(&d, 0, sizeof(d)); s.active = 1;
        flan_display_step(&d, &s, 0xffffff00); ++s.keys;
        flan_display_step(&d, &s, 0xffffff01); s.active = 0; flan_display_step(&d, &s, 0x1000);
        assert(ambient?d.next_ms>0:design==FLAN_SEESAW||!d.next_ms);
        if(design==FLAN_SEESAW){flan_display_step(&d,&s,0x3000);assert(!d.next_ms);}
        /* The bottom band shows what both halves share once: the keys in effect on the right only, the
         * layer on the left only, and nothing of either reaches the design's rows. */
        uint8_t plain[FLAN_FRAME_BYTES], changed[FLAN_FRAME_BYTES];
        int first, last;
        s.route = (struct flan_route){.usb = FLAN_USB_READY, .bt = FLAN_BT_READY, .active = FLAN_ROUTE_BT};
        flan_display_render(plain, &s, 0, 2000, 4000, &d.world, 63, NULL, 0, &scene);
        s.modifiers = 0xff; s.pending = 15; s.locks = 7; s.caps_word = 1;
        flan_display_render(changed, &s, 0, 2000, 4000, &d.world, 63, NULL, 0, &scene);
        rows_differing(plain, changed, &first, &last);
        assert(side ? first >= FLAN_BAND_Y && last <= 159 : first > last);
        /* Without its link the right half shows no keys at all. */
        s.route = flan_route_unknown(); flan_display_render(changed, &s, 0, 2000, 4000, &d.world, 63, NULL, 0, &scene);
        s.modifiers = s.pending = s.locks = s.caps_word = 0; flan_display_render(plain, &s, 0, 2000, 4000, &d.world, 63, NULL, 0, &scene);
        assert(!memcmp(plain, changed, sizeof(plain)));
        s.route = (struct flan_route){.usb = FLAN_USB_READY, .bt = FLAN_BT_READY, .active = FLAN_ROUTE_BT};
        flan_display_render(plain, &s, 0, 2000, 4000, &d.world, 63, NULL, 0, &scene);
        s.layer = 2; s.layer_mark = FLAN_LAYER_LOCKED;
        flan_display_render(changed, &s, 0, 2000, 4000, &d.world, 63, NULL, 0, &scene);
        rows_differing(plain, changed, &first, &last);
        /* A design that shows the layer itself does it among its own rows, and has the band's too. */
        if (flan_design_owns_layer(&s)) assert(first >= FLAN_HEADER_ROWS && last <= 159);
        else assert(!side ? first >= FLAN_BAND_Y && last <= 159 : first > last);
        s.layer = 0; s.layer_mark = 0; s.route = (struct flan_route){0};
        memset(&d, 0, sizeof(d)); s.active = 1; s.battery = 80; s.usb = 0;
        flan_display_step(&d, &s, 0);
        for (unsigned t = 125; t <= 29000; t += 125) {
            unsigned old_mask = d.marine_mask, phase = d.phase_ms;
            flan_display_step(&d, &s, t);
            assert(d.mode == (t < 8000 ? FLAN_ACTIVE : FLAN_ECO));
            /* A swimmer is let in or kept out only as its round begins, off-screen. */
            if (design == FLAN_AQUARIUM && old_mask != d.marine_mask)
                assert(!((old_mask ^ d.marine_mask) & ~flan_aquarium_arrivals(phase + side * 61000u, d.phase_ms + side * 61000u, false)));
        }
        if (design == FLAN_AQUARIUM) assert(d.marine_mask != FLAN_SWIMMERS_ALL && d.next_ms <= 250);
        ++s.keys; flan_display_step(&d, &s, 29125); assert(d.mode == FLAN_ACTIVE);
        s.active = 0; flan_display_step(&d, &s, 30000); assert(d.mode==FLAN_STANDBY&&(ambient?d.next_ms>0:design==FLAN_SEESAW||!d.next_ms));
    }
    /* Shared life still honors the local low-cell cutoff while idle. */
    struct flan_display idle={0};
    struct flan_input life={.design=FLAN_LIFE,.battery=80,.shared=2,.active=0};
    for(unsigned t=0;t<=10000;t+=1000){life.sync.ms=t;life.sync.life=FLAN_LIFE_LEFT|FLAN_LIFE_RIGHT|FLAN_LIFE_REST;flan_display_step(&idle,&life,t);}
    assert(idle.world.generation>0 && idle.next_ms);
    life.battery=5;flan_display_step(&idle,&life,10001);assert(!idle.next_ms);
    unsigned held=idle.world.generation;flan_display_step(&idle,&life,14000);assert(idle.world.generation==held&&!idle.next_ms);
    /* Runtime theme: which half a binding reaches, and when a stored choice still applies. */
    for (unsigned target = 0; target < 4; ++target) for (unsigned peripheral = 0; peripheral < 2; ++peripheral)
        assert(flan_theme_applies(target, peripheral) == (target == FLAN_THEME_BOTH || target == peripheral));
    for (unsigned stored = 0; stored < 256; ++stored) for (unsigned compiled = 0; compiled < 2; ++compiled) {
        bool dark = compiled, applied = flan_theme_unpack(stored, compiled, &dark);
        assert(applied == (stored < 4 && (stored >> 1) == compiled));
        assert(dark == (applied ? stored & 1 : compiled));
    }
    for (unsigned dark = 0; dark < 2; ++dark) for (unsigned compiled = 0; compiled < 2; ++compiled) {
        bool restored = !dark, other = !compiled;
        assert(flan_theme_unpack(flan_theme_pack(dark, compiled), compiled, &restored) && restored == dark);
        /* Firmware built with the other default starts from its own choice. */
        assert(!flan_theme_unpack(flan_theme_pack(dark, compiled), !compiled, &other) && other == !compiled);
    }
    /* The design key: the designs in a ring, and a stored choice that only applies to the
     * compiled design it was changed from. */
    for (unsigned design = 0; design < FLAN_DESIGNS; ++design) {
        assert(FLAN_ACTIVE_DESIGNS & (1ULL << flan_design_next(design)));
        if(FLAN_ACTIVE_DESIGNS & (1ULL << design))assert(flan_design_cycle(flan_design_next(design),FLAN_ACTIVE_DESIGNS,true)==design);
        for (unsigned compiled = 0; compiled < FLAN_DESIGNS; ++compiled) {
            uint8_t restored = compiled, other = (compiled + 1) % FLAN_DESIGNS, kept = other;
            assert(flan_design_unpack(flan_design_pack(design, compiled), compiled, &restored) && restored == design);
            assert(!flan_design_unpack(flan_design_pack(design, compiled), other, &kept) && kept == other);
        }
    }
    for (unsigned stored = 0; stored < 65536; stored += 7) {
        uint8_t chosen = 3;
        assert(flan_design_unpack((uint16_t)stored, (uint8_t)(stored >> 8), &chosen) == ((stored & 255) < FLAN_DESIGNS));
    }
    /* A choice stored by firmware of fifteen designs, a nibble each, still applies to its own build. */
    for (unsigned design = 0; design < 15; ++design) for (unsigned compiled = 0; compiled < 15; ++compiled) {
        uint8_t restored = 99, other = 99;
        assert(flan_design_unpack_old((uint8_t)(design | compiled << 4), (uint8_t)compiled, &restored) && restored == design);
        assert(!flan_design_unpack_old((uint8_t)(design | compiled << 4), (uint8_t)((compiled + 1) % 15), &other) && other == 99);
    }
    assert(FLAN_DESIGNS == FLAN_DESIGN_COUNT);
    /* With USB power the supply is its voltage, the header having said USB; nothing without a reading. */
    char label[16]; struct flan_input supply = {.usb = 1};
    flan_usb_label(&supply, label); assert(!strcmp(label, ""));
    supply.millivolts = 4183; flan_usb_label(&supply, label); assert(!strcmp(label, "4.18V"));
    supply.millivolts = 3705; flan_usb_label(&supply, label); assert(!strcmp(label, "3.70V"));
    supply.usb = 0; flan_usb_label(&supply, label); assert(!strcmp(label, ""));
    /* Header pixels are invariant. Bottom badges decorate an unmodified background. */
    for (unsigned design = 0; design < FLAN_DESIGN_COUNT; ++design) for (unsigned dark = 0; dark < 2; ++dark) for (unsigned side = 0; side < 2; ++side) {
        struct flan_input s = {.design = design, .dark = dark, .side = side, .battery = 76, .battery_known = 1, .show_percent = 1, .active = 1, .link = 1,
            .route = {.usb = FLAN_USB_READY, .bt = FLAN_BT_READY, .active = FLAN_ROUTE_BT}};
        memset(&scene.art,0,sizeof scene.art);
        if(flan_design_is_game(design))assert(gr_prepare(&scene.art.game,!side,design,false,0));
        static uint8_t first[2][2][FLAN_FRAME_BYTES];
        uint8_t frame[FLAN_FRAME_BYTES];
        flan_display_render(frame, &s, 0, 2000, 4000, NULL, 63, NULL, 0, &scene);
        if (!design) memcpy(first[dark][side], frame, sizeof(frame));
        for (int x = 0; x < 68; ++x) for (int y = 0; y < 160; ++y) if (y < FLAN_HEADER_ROWS || (y >= FLAN_BAND_Y && !side && x>=16 && x<52 && !flan_design_owns_layer(&s)))
            assert(white(frame, x, y) == white(first[dark][side], x, y));
    }
    /* Layer names: the configuration's short names, and the layout's own when there are none. */
    struct flan_input named = {.layer = 2, .keymap = 0};
    assert(!strcmp(flan_layer_label(&named), "SYM"));
    strcpy(named.layer_names[2], "GAME"); assert(!strcmp(flan_layer_label(&named), "GAME"));
    named.layer = 7; strcpy(named.layer_names[7], "L7"); assert(!strcmp(flan_layer_label(&named), "L7"));
    /* The layer's own name, whatever the modifiers: those show on the right. */
    named.keymap = 1; named.layer = 0; named.modifiers = 0x0f; memset(named.layer_names, 0, sizeof(named.layer_names));
    assert(!strcmp(flan_layer_label(&named), "MAC"));
    named.layer = 5; assert(!strcmp(flan_layer_label(&named), "GAME"));
    /* The cell watch. On USB, a voltage that has not risen in 40 minutes under the charged level is a
     * charge that stopped; a rise, a charged cell or unplugging clears it. */
    struct flan_cell c = {0};
    uint32_t t = 0;
    for (; t < FLAN_CELL_STALL_MS; t += FLAN_CELL_SAMPLE_MS) assert(flan_cell_sample(&c, t, true, 3385 + t / FLAN_CELL_SAMPLE_MS % 2 * 5) == FLAN_CELL_OK);
    assert(flan_cell_sample(&c, t, true, 3390) == FLAN_CELL_STALLED);
    assert(flan_cell_sample(&c, t + 1, false, 3390) == FLAN_CELL_OK);              /* unplugged */
    assert(flan_cell_sample(&c, t + 2, true, 3390) == FLAN_CELL_OK);               /* plugged in again: counting anew */
    assert(flan_cell_sample(&c, t + 2 + FLAN_CELL_STALL_MS - 1, true, 3395) == FLAN_CELL_OK);
    assert(flan_cell_sample(&c, t + 2 + FLAN_CELL_STALL_MS, true, 3395) == FLAN_CELL_STALLED);   /* still flat: stopped again */
    assert(flan_cell_sample(&c, t + 3 + FLAN_CELL_STALL_MS, true, 3400) == FLAN_CELL_OK);        /* 10 mV up: advancing */
    c = (struct flan_cell){0};
    for (t = 0; t < 3u * FLAN_CELL_STALL_MS; t += FLAN_CELL_SAMPLE_MS)                 /* charging: 10 mV every 5 minutes */
        assert(flan_cell_sample(&c, t, true, (uint16_t)(3450 + t / 300000 * 10)) == FLAN_CELL_OK);
    c = (struct flan_cell){0};
    for (t = 0; t < 3u * FLAN_CELL_STALL_MS; t += FLAN_CELL_SAMPLE_MS) assert(flan_cell_sample(&c, t, true, 4425) == FLAN_CELL_OK);   /* charged */
    assert(flan_cell_sample(&c, t, true, 0) == FLAN_CELL_OK);                      /* no reading */
    /* On battery, three readings in a row under 3.3 V: empty. One above starts the count again. */
    c = (struct flan_cell){0};
    assert(flan_cell_sample(&c, 0, false, 3290) == FLAN_CELL_OK && flan_cell_sample(&c, 1, false, 3290) == FLAN_CELL_OK);
    assert(flan_cell_sample(&c, 2, false, 3310) == FLAN_CELL_OK);
    assert(flan_cell_sample(&c, 3, false, 3290) == FLAN_CELL_OK && flan_cell_sample(&c, 4, false, 3280) == FLAN_CELL_OK);
    assert(flan_cell_sample(&c, 5, false, 3270) == FLAN_CELL_EMPTY);
    assert(flan_cell_sample(&c, 6, true, 3400) == FLAN_CELL_OK);                   /* plugged in */
    /* The notice is drawn over every design and theme, and only when there is something to do. */
    for (unsigned design = 0; design < FLAN_DESIGN_COUNT; ++design) for (unsigned dark = 0; dark < 2; ++dark) for (unsigned side = 0; side < 2; ++side) {
        struct flan_input s = {.design = design, .dark = dark, .side = side, .battery = 0, .usb = 1, .active = 1, .link = 1, .millivolts = 3390};
        memset(&scene.art,0,sizeof scene.art);
        if(flan_design_is_game(design))assert(gr_prepare(&scene.art.game,!side,design,false,0));
        uint8_t plain[FLAN_FRAME_BYTES], told[FLAN_FRAME_BYTES];
        flan_display_render(plain, &s, 0, 2000, 4000, NULL, 63, NULL, 0, &scene);
        for (uint8_t state = 1; state <= 2; ++state) {
            s.cell = state; flan_display_render(told, &s, 0, 2000, 4000, NULL, 63, NULL, 0, &scene);
            assert(memcmp(plain, told, sizeof(plain)) != 0);
            /* the box's border row is solid ink */
            for (int x = 0; x < 68; ++x) assert(!!(told[x * 20 + (159 - 64) / 8] & (128 >> ((159 - 64) & 7))) == !!dark);
        }
        s.cell = 0; flan_display_render(told, &s, 0, 2000, 4000, NULL, 63, NULL, 0, &scene);
        assert(!memcmp(plain, told, sizeof(plain)));
    }
    puts("Shared C: the bottom band per half, eco, off-screen arrivals, standby, low-cell stop, frame caps, runtime theme and design rules, USB supply label, one header over every design, cell watch and its notice, and catalog render states passed");
}
