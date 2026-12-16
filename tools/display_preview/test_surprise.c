/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "render.h"
#include "scenes.h"
#include "drawing.h"
#include "assets.h"
#include "surprise.h"
#include <assert.h>
#include <stdlib.h>
#include <stdio.h>
#include <string.h>

static int same_assist(struct flan_assist a,struct flan_assist b){
    return a.ms==b.ms&&a.lead==b.lead&&a.second==b.second&&a.sparks==b.sparks;
}
static void prizes(void){
    const unsigned counts[]={128,64,36,18,8,2};
    unsigned hits[48]={0};
    for(unsigned x=0;x<2048;++x){
        unsigned id=flan_prize_draw(x);assert(id<48);++hits[id];
    }
    for(int i=0;i<48;++i){
        assert(hits[i]==counts[i/8]);
        for(int k=0;k<i;++k)assert(memcmp(treasures[i],treasures[k],8));
    }
    struct flan_duo a={0},b={0};
    struct flan_sync m={.ms=UINT32_MAX-4000};
    struct flan_link l={2,2,1};
    for(unsigned i=0;i<1024;++i){
        m.ms+=i*19+21;m.toss=i&7;m.hand[0]=i;
        struct flan_link back;struct flan_sync packet;
        flan_sync_unpack(flan_sync_pack(&m,&l),&packet,&back);
        unsigned old=a.dial;
        flan_duo_apply(&a,&m);flan_duo_apply(&b,&packet);
        assert(!i||old!=a.dial);
        assert(a.prize==b.prize&&a.dial==b.dial);
        assert(a.relay==b.relay&&(i<2||a.prize!=a.previous_prize));
        if(i>=2)for(unsigned design=0;design<FLAN_DESIGN_COUNT;++design){
            unsigned n=flan_visit(design,a.prize);
            assert((n>>3)==(a.prize>>3));
            assert((n&3u)!=(flan_visit(design,a.previous_prize)&3u));
        }
        assert(a.gate_crossed==b.gate_crossed&&a.prior_escorts==b.prior_escorts&&
               a.prior_streak==b.prior_streak);
        assert(a.escorts==b.escorts&&a.streak==b.streak&&same_assist(a.boost,b.boost));
        assert(a.catch_age==b.catch_age&&a.first_prize==b.first_prize);
        if(a.catch_age)assert(same_assist(a.prior,b.prior));
        else assert(a.visit_age==b.visit_age&&a.first_age==b.first_age);
        for(unsigned t=0;t<=4800;t+=125){
            struct flan_pet_place x=flan_duo_pet(&a,m.ms+t),y=flan_duo_pet(&b,m.ms+t);
            assert(x.x==y.x&&x.pose==y.pose&&x.left==y.left&&x.jump==y.jump&&x.mark==y.mark);
            assert(x.dir==y.dir&&x.trick==y.trick&&a.encore==b.encore&&a.previous_prize==b.previous_prize);
            if(t>4500)assert(!x.stick);
        }
    }
}
static void choreography(void){
    unsigned seen=0;
    for(int i=0;i<48;++i)for(int start=34;start<=102;start+=17){
        struct flan_duo d={.started=true,.walk_from=start,.walk_to=start,.toss_from=start,
                           .prize=i,.tossed=true,.toss_ms=UINT32_MAX-1900u};
        int old=start;
        for(unsigned t=0;t<=FLAN_SURPRISE_MS;t+=25){
            struct flan_pet_place pos=flan_duo_pet(&d,d.toss_ms+t);
            assert(pos.x>=34&&pos.x<=102&&pos.x-old<=2&&old-pos.x<=2);
            assert(!pos.jump||(!pos.pose&&pos.jump<=600));
            if(t<FLAN_SURPRISE_MS){
                assert(pos.stick);
                seen|=1u<<pos.trick;
                struct flan_pet_place local=flan_pet_play(&d,34,30,t);
                assert(local.x==34&&local.left&&local.trick==pos.trick);
            }else assert(!pos.stick&&pos.x==start&&!pos.pose);
            old=pos.x;
        }
    }
    assert(seen==(1u<<(GATE+1))-1);
    /* A different bitmap over the same three hops used to count as variety. */
    static const int music[]={6,14,16,22},hops[]={3,1,1,0},reach[]={0,26,17,26};
    for(int i=0;i<4;i++){
        struct flan_duo d={.prize=music[i]};
        int previous=0,jumps=0,furthest=0;
        for(int t=0;t<3200;t+=25){
            struct flan_pet_place p=flan_pet_play(&d,34,102,t);
            if(p.jump&&!previous)++jumps;
            previous=p.jump;
            if(p.x-34>furthest)furthest=p.x-34;
        }
        assert(jumps==hops[i]&&furthest==reach[i]);
    }
    /* Re-press on either side of each window, including the clock wrap. */
    unsigned taps[]={1199,1200,2199,2200,3199,3200};
    for(int k=0;k<6;++k){
        struct flan_duo d={0};
        struct flan_sync m={.ms=UINT32_MAX-850u};
        flan_duo_apply(&d,&m);++m.toss;++m.ms;flan_duo_apply(&d,&m);
        m.ms+=taps[k];++m.toss;
        int before=flan_duo_pet(&d,m.ms).x,previous=d.prize;
        flan_duo_apply(&d,&m);
        assert(d.encore==(k==5?0:1+(k+1)/2)&&d.previous_prize==previous);
        struct flan_pet_place p=flan_duo_pet(&d,m.ms);
        assert(before==p.x);
        if(k<5)assert(p.trick==(d.encore==1?GATE:d.encore==2?LAUNCH:VISIT));
    }
    puts("PASS: 13 routines, local stage, moving starts and three repeat windows");
}
/* Keep all the ink on a tethered prize as the gate takes it over,
 * and both mouths of a gate that is about to fold into a relay. */
static void gate_handoff(void){
    const int items[]={2,18,23};
    for(int pet=0;pet<3;pet++)for(int side=0;side<2;side++)for(int dark=0;dark<2;dark++)
    for(int home=0;home<2;home++)for(int pair=0;pair<2;pair++)for(int k=0;k<3;k++)
    for(int move=0;move<=33*pair;move+=33)
    for(unsigned wait=125;wait<3200;wait+=125){
        /* A second tap after the tethered pet crosses the seam must
         * preserve the original direction as well as the pixels. */
        struct flan_duo d={.started=true,.tossed=true,.toss_from=home?102-move:34+move,.prize=items[k]};
        struct flan_sync m={0};
        int off=pair?68*side:-1,goal=pet==1?30:38;
        for(int i=0;i<2;i++){
            unsigned dt=i?wait:750;
            struct flan_pet_place a=pair?flan_duo_pet(&d,m.ms+dt):flan_pet_play(&d,34,goal,dt);
            uint8_t x[1360],y[1360];memset(x,dark?0:255,sizeof x);memcpy(y,x,sizeof x);
            m.ms+=dt;m.toss++;
            prize_draw(x,&d,&a,m.ms,off,dark,pet,0,0);
            flan_duo_apply(&d,&m);
            struct flan_pet_place b=pair?flan_duo_pet(&d,m.ms):flan_pet_play(&d,34,i?(side?30:38):goal,0);
            prize_draw(y,&d,&b,m.ms,off,dark,pet,0,0);
            if(pair)assert(a.left==b.left);
            if(i)assert(a.jump==b.jump);
            for(int u=0;u<68;u++)for(int v=28;v<128;v++){
                int bit=u*160+159-v;
                if(fd_bit(x,bit)==dark)assert(fd_bit(y,bit)==dark);
                if(i)assert(fd_bit(x,bit)==fd_bit(y,bit));
                /* A ring may cross the seam, never the outside frame. */
                if(i&&dt>=900&&((u==0&&(!pair||!side))||(u==67&&(!pair||side))))
                    assert(fd_bit(x,bit)!=dark);
            }
        }
    }
}
/* At the handoff, check the entire pet, not just the rings and prize. */
static void gate_pose(void){
    const int ids[]={FLAN_LUNA,FLAN_BUNNY,FLAN_FROG};
    unsigned count=0;
    for(int pet=0;pet<3;pet++)for(int side=0;side<2;side++)for(int dark=0;dark<2;dark++)
    for(int home=0;home<2;home++)for(int pair=0;pair<2;pair++)
    for(unsigned wait=125;wait<3200;wait+=125){
        struct flan_input s={.design=ids[pet],.side=side,.dark=dark,.shared=1+pair,.link=1,.battery=80,
            .active=1,.sync={.peer_design=pair?ids[pet]:FLAN_EYES}};
        struct flan_duo d={.started=true,.tossed=true,.toss_from=34+68*home,.prize=18};
        struct flan_sync m={.ms=750,.toss=1};
        flan_duo_apply(&d,&m);
        struct flan_scene_state a={0},b={0};
        uint8_t x[1360],y[1360];
        m.ms+=wait;m.toss++;
        flan_display_render(x,&s,0,0,0,NULL,0,&d,m.ms,&a);
        flan_duo_apply(&d,&m);
        assert(gate_closing(&d,0));
        relay_draw(x,&s,&d,m.ms);
        flan_display_render(y,&s,0,0,0,NULL,0,&d,m.ms,&b);
        for(int u=0;u<68;u++)for(int v=30;v<128;v++){
            int bit=u*160+159-v;
            assert(fd_bit(x,bit)==fd_bit(y,bit));
        }
        count++;
    }
    printf("PASS: %u full pet poses at the portal handoff\n",count);
}
/* Draw the relay on opposite backgrounds. Pixels matching in both are
 * opaque, including erased outlines. Test against all ears in the pose. */
static void bunny_clearance(void){
    const struct flan_pet *pet=&flan_pets[1];
    unsigned count=0;
    assert(pet->w==32&&pet->h==43&&pet->scale==2);
    for(int pair=0;pair<2;pair++)for(int route=0;route<=(pair?0:1);route++)
    for(int side=0;side<2;side++)for(int home=0;home<2;home++)
    for(int kind=1;kind<=3;kind++)for(int move=0;move<=pair*33;move+=11)
    for(int back=0;back<=(kind==1);back++){
        struct flan_input s={.design=FLAN_BUNNY,.dark=true,.side=side,.link=1,.shared=pair+1,
            .sync={.peer_design=pair?FLAN_BUNNY:route?FLAN_AQUARIUM:FLAN_FROG}};
        struct flan_duo d={.started=true,.tossed=true,.relay=kind,.previous_from=34+68*home,
            .toss_from=home?102-move:34+move,.first_age=750,.visit_age=back?2600:750,
            .prize=32,.previous_prize=39,.escorts=3,.streak=3,.boost={.ms=80,.sparks=3}};
        for(int t=0;t<3200;t+=50){
            struct flan_pet_place a=pair?flan_duo_pet(&d,t):flan_pet_play(&d,34,side?30:38,t);
            if(!pair&&gate_closing(&d,t))a.left=true;
            int off=a.x-32-(pair?68*side:0);
            int top=a.jump?45-fd_sin((a.jump-1)*128/600)*10/256:33;
            unsigned pose=a.jump?3:a.pose;
            uint8_t black[1360]={0},white[1360],plane[344];
            memset(white,255,sizeof white);
            relay_draw(black,&s,&d,t);relay_draw(white,&s,&d,t);
            for(int i=0;i<pet->counts[pose];i++){
                fd_decode(pet->data,pet->offsets,pet->starts[pose]+i,plane,sizeof plane);
                for(int u=0;u<68;u++)for(int v=top;v<=55;v++){
                    int x=u-off,bit=u*160+159-v;
                    if(x<0||x>=64||fd_bit(black,bit)!=fd_bit(white,bit))continue;
                    assert(!fd_bit(plane+172,((v-top)/2)*32+(a.left?x:63-x)/2));
                }
                count++;
            }
        }
    }
    printf("PASS: %u bunny poses clear of relay art on both routes\n",count);
}
/* High and low shots cross windows and plasma. Require a visible cross
 * on a solid highlight, preserving the game row above the narrow route. */
static void spark_contrast(void){
    const int routes[]={51,118,148};
    for(int i=0;i<3;++i)for(int ink=0;ink<=1;++ink)for(int r=1;r<=3;++r)
    for(int x=-4;x<72;++x){
        uint8_t p[FLAN_FRAME_BYTES];
        memset(p,ink?255:0,sizeof p);
        int y=routes[i];
        relay_spark(p,x,y,r,ink,i==2);
        for(int u=0;u<68;++u)for(int v=y-5;v<=y+5;++v){
            int dx=abs(u-x),dy=abs(v-y);
            bool glyph=(!dx&&dy<=r)||(!dy&&dx<=r);
            bool rim=(dx<=1&&dy<=r+1)||(dy<=1&&dx<=r+1);
            if(i==2&&v<145)rim=false;
            assert(fd_bit(p,u*160+159-v)==(rim&&!glyph?!ink:ink));
        }
    }
}
/* A solid disc used to lose a 54 x 15 slice, even when the token
 * was far away. Only a sprite or its outline may replace that ink. */
static void strip_background(void){
    unsigned count=0;
    for(int home=0;home<2;home++)for(int dark=0;dark<2;dark++)
    for(int kind=1;kind<=3;kind++)for(int crew=0;crew<=3;crew+=3){
        struct flan_duo d={.started=true,.tossed=true,.toss_from=34+68*home,.relay=kind,
            .previous_prize=7,.prize=18,.streak=crew,.escorts=crew,.boost={.ms=240}};
        for(int t=0;t<3200;t+=25){
            uint8_t solid[2720],empty[2720];
            memset(solid,dark?255:0,sizeof solid);
            memset(empty,dark?0:255,sizeof empty);
            for(int side=0;side<2;side++){
                struct flan_input s={.design=side?FLAN_PLASMA:FLAN_FIELD,.side=side,
                    .dark=dark,.link=1,.shared=1,.sync={.peer_design=side?FLAN_FIELD:FLAN_PLASMA}};
                assert(relay_lane(&s)==LANE_STRIP);
                relay_draw(solid+side*1360,&s,&d,t);
                relay_draw(empty+side*1360,&s,&d,t);
            }
            for(int x=0;x<136;x++)for(int y=145;y<160;y++){
                if(fd_bit(solid,x*160+159-y)==dark)continue;
                /* The saucer's two-pixel outline enters before its hull. */
                if(kind==3&&(x<2||x>133)&&((t>300&&t<1150)||(t>2070&&t<2930)))continue;
                /* Two-pixel halos may stack as the prize passes the
                 * portal and, for a boosted toss, a companion. */
                int near=0,limit=crew?6:4;
                for(int i=x-limit;i<=x+limit&&!near;i++)if(i>=0&&i<136)
                for(int j=y-limit;j<=y+limit&&j<160;j++)
                    near|=fd_bit(empty,i*160+159-j)==dark;
                assert(near);
            }
            count++;
        }
    }
    printf("PASS: %u strip poses keep the background between sprites\n",count);
}
static const int relay_views[][2]={{FLAN_AQUARIUM,FLAN_AQUARIUM},{FLAN_ALLEY_MX,FLAN_SOLID},
    {FLAN_BUNNY,FLAN_FROG},{FLAN_BUNNY,FLAN_AQUARIUM},{FLAN_PLASMA,FLAN_PLASMA},
    {FLAN_BONGO,FLAN_BONGO},{FLAN_MAGI,FLAN_EYES}};
/* At landing both brackets must stand out even over a solid disc.
 * The two-pixel outline of any of the 48 prizes fits between them. */
static void catch_contrast(void){
    unsigned checked=0;
    for(unsigned i=0;i<sizeof relay_views/sizeof *relay_views;i++)
    for(int home=0;home<2;home++)for(int dark=0;dark<2;dark++)
    for(int kind=1;kind<=3;kind++)for(int n=0;n<48;n++){
        uint8_t img[2720];
        memset(img,dark?255:0,sizeof img);
        struct flan_duo d={.started=true,.tossed=true,.toss_from=34+68*home,.relay=kind,.prize=n};
        for(int side=0;side<2;side++){
            struct flan_input s={.design=relay_views[i][side],.side=side,.dark=dark,.link=1,
                .shared=1+(relay_views[i][0]==relay_views[i][1]),.sync={.peer_design=relay_views[i][!side]}};
            struct relay_path path=relay_path(&s,home?-1:1);
            int row=relay_y(89,path.lane);
            relay_draw(img+1360*side,&s,&d,2750);
            for(int sign=-1;sign<=1;sign+=2)for(int dx=-1;dx<=1;dx++){
                int x=path.from+8*sign+dx;
                if(x/68!=side)continue;
                for(int y=row-2;y<=row+2;y++)
                    assert(fd_bit(img,160*x+159-y)==(dx?!dark:dark));
            }
        }
        checked++;
    }
    printf("PASS: %u landings with both brackets visible over ink\n",checked);
}
/* Each new tap must preserve the already visible escort on that tick.
 * Compare the complete bitmap, including the exact 375 ms replay gaps. */
static void relay_assists(void){
    static const unsigned taps[][3]={
        {0,0,0},{35,36,37},{90,214,215},{286,340,625},{450,760,1140},
        {500,875,1250},{20,419,819},{1,1910,2349},{2170,2310,2349}
    };
    unsigned checked=0;
    for(unsigned i=0;i<sizeof relay_views/sizeof *relay_views;i++)
    for(int home=0;home<2;home++)for(int side=0;side<2;side++)for(int dark=0;dark<2;dark++)
    for(int kind=1;kind<=3;kind++)for(unsigned j=0;j<sizeof taps/sizeof *taps;j++){
        struct flan_input s={.design=relay_views[i][side],.side=side,.dark=dark,.link=1,
            .shared=1+(relay_views[i][0]==relay_views[i][1]),.sync={.peer_design=relay_views[i][!side]}};
        struct flan_duo d={.started=true,.tossed=true,.toss_ms=UINT32_MAX-700,
            .toss_from=34+68*home,.prize=18,.previous_prize=7,.relay=kind,.last={.toss=6}};
        for(int k=0;k<3;k++){
            struct flan_duo old=d;
            struct flan_sync m={.ms=d.toss_ms+taps[j][k],.toss=(7+k)&7};
            uint8_t x[1360],y[1360];
            memset(x,dark?0:255,sizeof x);memcpy(y,x,sizeof x);
            flan_duo_apply(&d,&m);
            assert(d.escorts==k+1&&d.boost.ms==1+taps[j][k]&&d.toss_ms==old.toss_ms);
            unsigned lead=taps[j][k]-taps[j][0],second=k==2?taps[j][k]-taps[j][1]:0;
            assert(d.boost.lead==(lead>400?400:lead)&&d.boost.second==(second>400?400:second));
            relay_draw(x,&s,&old,m.ms);
            relay_draw(y,&s,&d,m.ms);
            assert(!memcmp(x,y,sizeof x));
            checked++;
        }
        struct flan_assist keep=d.boost;
        for(int k=1;k<=4;k++){
            struct flan_sync m={.ms=d.toss_ms+taps[j][2],.toss=1+k};
            flan_duo_apply(&d,&m);
            keep.sparks=1+(k-1)%3;
            assert(d.escorts==3&&same_assist(keep,d.boost));
        }
    }
    printf("PASS: %u pixel-exact assists, independent guests and extra sparks\n",checked);
}
/* Replay the catch at the exact same millisecond on both clocks. The
 * prize, saucer, trail, crown and all boosted guests must survive. */
static void relay_catches(void){
    static const unsigned ages[]={2350,2449,2500,2580,2625,2749,2750,2840,2929,3010,3199};
    unsigned checked=0,lanes=0;
    for(unsigned i=0;i<sizeof relay_views/sizeof *relay_views;i++)
    for(int home=0;home<2;home++)for(int side=0;side<2;side++)for(int dark=0;dark<2;dark++)
    for(int kind=1;kind<=3;kind++)for(int k=0;k<=3;k++)
    for(unsigned j=0;j<sizeof ages/sizeof *ages;j++){
        struct flan_input s={.design=relay_views[i][side],.side=side,.dark=dark,.link=1,
            .shared=1+(relay_views[i][0]==relay_views[i][1]),.sync={.peer_design=relay_views[i][!side]}};
        lanes|=1u<<relay_lane(&s);
        struct flan_duo d={.started=true,.tossed=true,.toss_ms=UINT32_MAX-2300,
            .toss_from=34+68*home,.prize=18,.previous_prize=7,.relay=kind,.streak=(k+2)%4,
            .escorts=k,.boost={.ms=k?2310:0,.lead=k>1?366:0,.second=k>2?167:0,.sparks=k>2?3:0},
            .last={.toss=7}};
        struct flan_sync m={.ms=d.toss_ms+ages[j],.toss=0};
        uint8_t x[1360],y[1360];
        memset(x,dark?0:255,sizeof x);memcpy(y,x,sizeof x);
        struct flan_duo old=d;
        flan_duo_apply(&d,&m);
        assert(d.catch_age==ages[j]&&same_assist(d.prior,old.boost));
        assert(d.prior_streak==old.streak&&d.prior_escorts==old.escorts);
        relay_draw(x,&s,&old,m.ms);
        relay_draw(y,&s,&d,m.ms);
        assert(!memcmp(x,y,sizeof x));
        checked++;
    }
    assert(lanes==(2u<<LANE_KEYS)-1);
    printf("PASS: %u pixel-exact catches, all six routes and clock wrap\n",checked);
}
static void relays(void){
    const unsigned gaps[]={700,1500,2490};
    for(int side=0;side<2;++side)for(int kind=1;kind<=3;++kind){
        int home=side?102:34;
        struct flan_duo d={.started=true,.home=side,.walk_from=home,.walk_to=home,
                           .last={.ms=UINT32_MAX-2200,.toss=6}};
        struct flan_sync m=d.last;
        m.ms+=30;m.toss=7;flan_duo_apply(&d,&m);
        m.ms+=gaps[kind-1];m.toss=0;flan_duo_apply(&d,&m);
        assert(d.encore==kind&&!d.relay);
        m.ms+=500;m.toss=1;
        int old=flan_duo_pet(&d,m.ms).x;
        flan_duo_apply(&d,&m);
        assert(d.relay==kind);
        for(int t=0;t<=4800;t+=25){
            struct flan_pet_place p=flan_duo_pet(&d,m.ms+t);
            assert(p.x-old<=2&&old-p.x<=2);
            old=p.x;
            if(t>=FLAN_SURPRISE_MS)continue;
            assert(p.trick==FLAN_RELAY);
            for(int dir=-1;dir<=1;dir+=2){
                struct flan_pet_place local=flan_pet_play(&d,34,34+dir*4,t);
                assert(local.x==34&&local.left==(dir<0));
            }
            struct relay_point a=relay_point(51,85,t,kind),b=relay_point(85,51,t,kind);
            assert(a.x+b.x==136&&a.y==b.y&&a.y>=40&&a.y<=89);
            if(t==1000||t==2300)assert(a.x==68);
            if(t>=1450&&t<=1850)assert(a.x==85&&a.y==89);
            if(t>=2750)assert(a.x==51&&a.y==89);
        }
        assert(old==d.walk_to);
        /* Sample the actual interruption on both sides of each boundary.
         * Early taps must neither restart the flight nor choose a new object. */
        unsigned ages[]={1,550,999,1450,1720,2090,2349,2350,2380,2490,2579,2650,2750,3010,3199,3200};
        for(unsigned i=0;i<sizeof ages/sizeof *ages;i++){
            unsigned age=ages[i];
            struct flan_sync hit=m;hit.ms+=age;hit.toss=2;
            struct flan_duo b=d;
            struct flan_pet_place before=flan_duo_pet(&b,hit.ms);
            flan_duo_apply(&b,&hit);
            if(age==3200){assert(!b.relay&&!b.streak&&!b.escorts&&!b.encore);continue;}
            struct flan_pet_place after=flan_duo_pet(&b,hit.ms);
            assert(before.x==after.x&&before.jump==after.jump);
            if(age<2350){
                assert(b.toss_ms==d.toss_ms&&b.prize==d.prize&&b.relay==kind);
                assert(b.escorts==1&&b.boost.ms==age+1&&!b.streak);
            }else{
                assert(b.relay==1+kind%3&&b.streak==1&&b.catch_age==age);
                assert(!b.escorts&&b.previous_prize==d.prize);
            }
            for(int reach=17;reach<=34;reach+=17){
                int from=side?85:51,to=68+(side?-reach:reach);
                struct relay_point p=in_flight(&d,from,to,age);
                struct relay_point q=in_flight(&b,from,to,hit.ms-b.toss_ms);
                assert(p.x==q.x&&p.y==q.y);
            }
        }
        for(int volley=0;volley<4;volley++){
            unsigned launch=m.ms;
            for(int j=1;j<=4;j++){
                m.ms+=500;m.toss=(m.toss+1)&7;flan_duo_apply(&d,&m);
                assert(d.toss_ms==launch&&d.escorts==(j>3?3:j));
            }
            m.ms+=600;m.toss=(m.toss+1)&7;flan_duo_apply(&d,&m);
            assert(d.streak==1+volley%3&&d.relay==1+(kind+volley)%3&&!d.escorts);
        }
        m.ms+=125;m.toss=4;flan_duo_apply(&d,&m);
        assert(!d.relay&&!d.encore&&!d.escorts&&!d.streak&&!d.catch_age);
        m.ms+=100;m.toss=5;flan_duo_apply(&d,&m);
        assert(!d.relay&&d.encore==1);
        m.ms+=FLAN_SURPRISE_MS;m.toss=6;flan_duo_apply(&d,&m);
        assert(!d.relay&&!d.encore);
    }
    puts("PASS: mirrored mid-flight assists, catches, landings, crowns, wrap, missed serial and expiry");
}
/* The primary animation for these designs lives inside the scene. */
static bool direct(int id){
    return flan_design_is_pet(id)||id==FLAN_SOLID||id==FLAN_FRACTALS||id==FLAN_EYES;
}
static bool general(int id){
    return !direct(id)&&id!=FLAN_CANALS&&id!=FLAN_PARADISE&&id!=FLAN_ALLEY_MX;
}
/* Save both ink and paper. A sprite whose ink has left may still
 * punch a hole in a textured background with its outline. */
static void endpoints(void){
    unsigned count=0;
    for(int id=0;id<FLAN_DESIGN_COUNT;++id)for(int side=0;side<2;++side)
    for(int dark=0;dark<2;++dark)for(int shared=1;shared<=2;++shared){
        struct flan_input s={.design=id,.side=side,.dark=dark,.shared=shared,.link=1,.battery=80,.active=1};
        /* Coastal shoals are checked in test_barrio. Only prizes 32–47
         * add a second visitor through the generic overlay on those coasts. */
        int coast=id==FLAN_CANALS||id==FLAN_PARADISE;
        if(!general(id)&&!coast)continue;
        struct flan_duo d={.started=true,.tossed=true,.toss_ms=UINT32_MAX-1600};
        for(unsigned n=coast?32:0;n<48;n++){
            d.prize=n;
            uint8_t original[FLAN_FRAME_BYTES],out[FLAN_FRAME_BYTES];
            memset(original,0x5a,sizeof original);
            if(coast){
                memcpy(out,original,sizeof out);
                unsigned middle=shared==2?(side?800:2400):1600;
                scene_effect(out,&s,d.prize,middle);
                assert(memcmp(out,original,sizeof out));
            }
            for(int edge=0;edge<2;edge++){
                memcpy(out,original,sizeof out);
                scene_effect(out,&s,d.prize,edge?FLAN_SURPRISE_MS-1:0);
                if(memcmp(out,original,sizeof out)){
                    fprintf(stderr,"Clipped surprise id=%d side=%d dark=%d prize=%d edge=%d\n",id,side,dark,n,edge);
                    assert(0);
                }
                ++count;
            }
        }
    }
    printf("Surprises: %u original frames intact on entry and exit\n",count);
}
/* Compare only what the command adds. A live background can conceal a
 * repeated animation. Coastal shoals and Barrio are tested at their own layer. */
static void variety(void){
    unsigned designs=0;
    for(int id=0;id<FLAN_DESIGN_COUNT;++id){
        if(!general(id))continue;
        ++designs;
        for(int pair=0;pair<=1;++pair)for(int dark=0;dark<=1;++dark){
            uint64_t seen[48];
            for(int n=0;n<48;++n){
                struct flan_duo d={.started=true,.tossed=true,.prize=n};
                uint64_t h=14695981039346656037ull;
                unsigned changed=0;
                for(int t=0;t<3200;t+=125)for(int side=0;side<=pair;++side){
                    struct flan_input s={.design=id,.side=side,.dark=dark,.shared=pair+1};
                    uint8_t out[FLAN_FRAME_BYTES];
                    memset(out,dark?0:255,sizeof out);
                    scene_effect(out,&s,d.prize,t);
                    /* Horizontal visitors travel on the far side of the
                     * hunt. Only the diver rises through the centre. */
                    if(id==FLAN_ABYSS&&flan_visit(id,n)%3)
                        for(int x=0;x<68;x++)for(int y=0;y<=105;y++){
                            if(y>=28&&y<56)continue;
                            assert(fd_bit(out,x*160+159-y)==!dark);
                        }
                    for(unsigned k=0;k<sizeof out;++k){
                        changed|=out[k]^(dark?0:255);
                        h=(h^out[k])*1099511628211ull;
                    }
                }
                assert(changed);
                for(int i=0;i<n;++i){
                    if(seen[i]==h)fprintf(stderr,"Repeated action %d and %d, design %d, width %d\n",i,n,id,68*(1+pair));
                    assert(seen[i]!=h);
                }
                seen[n]=h;
            }
        }
    }
    assert(designs==24);
    printf("General actions: %u designs, 48 distinct tracks each, both widths and polarities\n",designs);
}

/* The six direct controls render inside the scene. Keep time, background
 * and pose identical across choices. Count a joined pet on the whole stage. */
static void direct_actions(void){
    int designs=0;
    for(int id=0;id<FLAN_DESIGN_COUNT;id++){
        if(!direct(id))continue;
        ++designs;
        int choices=flan_design_is_pet(id)?48:4;
        for(int dark=0;dark<2;dark++)for(int mode=0;mode<3;mode++){
            /* Solo left, solo right, joined. Only the right eye can wink. */
            int expected=id==FLAN_EYES&&!mode?2:choices;
            uint64_t seen[48];
            for(int n=0;n<expected;n++){
                /* Prizes 0 and 3 orbit, 4 and 1 add the blink. */
                static const uint8_t eyes[]={0,3,4,1};
                struct flan_duo d={.started=true,.walk_from=34,.walk_to=34,.toss_from=34,.tossed=true};
                if(id==FLAN_SOLID||id==FLAN_FRACTALS)d.dial=n;
                else d.prize=id==FLAN_EYES?eyes[n]:n;
                uint64_t h=14695981039346656037ull;
                for(int side=0;side<2;side++){
                    if(mode!=2&&side!=mode)continue;
                    struct flan_input s={.design=id,.side=side,.dark=dark,.shared=1+(mode==2),
                                         .link=1,.battery=80,.active=1};
                    struct flan_scene_state scene={0};
                    for(unsigned t=0;t<FLAN_SURPRISE_MS;t+=125){
                        uint8_t frame[FLAN_FRAME_BYTES];
                        flan_display_render(frame,&s,t,t,t,NULL,0,&d,t,&scene);
                        for(unsigned k=0;k<sizeof frame;k++)h=(h^frame[k])*1099511628211ull;
                    }
                }
                for(int prev=0;prev<n;prev++){
                    if(seen[prev]==h)fprintf(stderr,"Repeated direct action %d/%d, design %d, mode %d, dark %d\n",prev,n,id,mode,dark);
                    assert(seen[prev]!=h);
                }
                seen[n]=h;
            }
        }
        printf("Direct action %d: %d distinct tracks%s, both polarities\n",id,choices,
               id==FLAN_EYES?" (two on solo left)":"");
    }
    assert(designs==6);
}

/* A visitor may pass behind the label. Its ink and its outline must not modify the glyphs. */
static void readouts(void){
    const int ids[]={FLAN_OTTER,FLAN_OTTER_PORTRAIT,FLAN_OTTER_FAMILY,FLAN_AQUARIUM,
                     FLAN_BONGO,FLAN_SONAR,FLAN_LUNA,FLAN_BUNNY,FLAN_FROG};
    for(unsigned i=0;i<sizeof(ids)/sizeof(*ids);i++)for(int side=0;side<2;++side)
    for(int dark=0;dark<2;++dark)for(int shared=1;shared<=2;++shared){
        int id=ids[i];
        if(side&&(id==FLAN_BONGO||id==FLAN_SONAR))continue;
        struct flan_input s={.design=id,.side=side,.dark=dark,.shared=shared,.link=1,.battery=80,.active=1,
                             .wpm=150,.keys=138,.usb=1,.millivolts=4183};
        struct flan_duo d={.started=true,.tossed=true,.prize=41,.previous_prize=32,.toss_from=34,
                          .boost={.ms=190,.sparks=3},.escorts=3,.streak=3};
        int otter=flan_design_is_otter(id);
        int y=otter&&side?34:otter||id==FLAN_AQUARIUM?30:id==FLAN_BONGO?106:FLAN_METRIC_Y;
        uint8_t expected[FLAN_FRAME_BYTES],image[FLAN_FRAME_BYTES];
        const char *label=!side?"150 WPM":otter?"138 KEYS":"4.18V";
        memset(expected,dark?0:255,sizeof expected);
        fd_center(expected,label,y,1,dark);
        struct flan_scene_state scene={0};
        int margin=(68-(int)strlen(label)*6+1)/2;
        for(d.relay=0;d.relay<=3;++d.relay)for(unsigned t=0;t<3200;t+=125){
            flan_display_render(image,&s,t,t,t,NULL,0,&d,t,&scene);
            for(int x=margin-1;x<=68-margin;++x)for(int row=y-1;row<=y+7;++row){
                int bit=x*160+159-row;
                assert(fd_bit(image,bit)==fd_bit(expected,bit));
            }
        }
    }
    /* A relay must not erase a digit of the large percentage above the beam. */
    for(int side=0;side<2;side++){
        struct flan_input s={.design=FLAN_SEESAW,.side=side,.shared=2,.active=1,.dark=1,.battery=80};
        struct flan_scene_state scene={0};
        struct flan_duo d={.started=true,.toss_from=34,.prize=31,.previous_prize=7,.streak=3};
        uint8_t a[FLAN_FRAME_BYTES],b[FLAN_FRAME_BYTES];
        scene.motion.tilt=50;
        scene.art.sand.mass[0]=scene.art.sand.mass[1]=400;
        for(d.relay=0;d.relay<=3;++d.relay)for(unsigned t=0;t<3200;t+=31){
            d.tossed=false;
            flan_display_render(a,&s,t,t,t,NULL,0,&d,t,&scene);
            d.tossed=true;
            flan_display_render(b,&s,t,t,t,NULL,0,&d,t,&scene);
            if(!d.relay){
                /* The centre of a full pan reaches row 81. Check both
                 * the top of the heap and the nozzle directly above it. */
                for(int x=30;x<=38;x++)for(int y=53;y<102;y++){
                    if(y>57&&y<81)continue;
                    int bit=x*160+159-y;
                    assert(fd_bit(a,bit)==fd_bit(b,bit));
                }
            }
            for(int x=5;x<63;++x)for(int y=32;y<=46;y++){
                int bit=x*160+159-y;
                assert(fd_bit(a,bit)==fd_bit(b,bit));
            }
        }
    }
    puts("Readouts: WPM, USB, percentage and KEYS survive the crown, guests and all relay types");
}

/* Compare the live instrument, including its paper, against the same
 * scene without the event. Keep every animation clock identical. */
static void instruments(void){
    const int ids[]={FLAN_BONGO,FLAN_MAGI,FLAN_TOPO,FLAN_SEESAW,FLAN_PLASMA,FLAN_HEAT};
    int errors=0;
    for(unsigned i=0;i<sizeof(ids)/sizeof(*ids);i++)for(int side=0;side<2;side++)
    for(int dark=0;dark<2;dark++)for(int shared=1;shared<=2;shared++){
        int id=ids[i];
        if(id==FLAN_PLASMA&&side)continue;
        struct flan_input s={.design=id,.shared=shared,.link=1,.side=side,.dark=dark,
            .active=1,.battery=90,.wpm=150,.keys=1,.peak=150,.history_len=2,.history={63,115}};
        if(id==FLAN_BONGO&&shared==1)s.sync.peer_design=side?FLAN_OTTER_FAMILY:FLAN_SEESAW;
        const int bounds[][4]={
            {side?0:18,side?68:45,side?30:53,side?42:73},{0,68,30,144},
            {side?8:4,side?60:64,side?66:54,side?92:108},
            {0,68,31,shared==1?64:47},{11,57,65,108},{0,68,29,shared==2?92:140}
        };
        struct flan_scene_state scene={0};
        struct flan_duo d={.started=true,.toss_from=34,.prize=6,.previous_prize=32,.streak=3,.boost={.ms=135,.sparks=3},.escorts=3};
        uint8_t a[FLAN_FRAME_BYTES],b[FLAN_FRAME_BYTES];
        for(int r=0;r<4;r++)for(int j=0;j<2;j++){
            d.relay=r;d.prize=j?42:6;
            for(unsigned t=0;t<3200;t+=125){
                d.tossed=false;
                flan_display_render(a,&s,t,t,t,NULL,0,&d,t,&scene);
                d.tossed=true;
                flan_display_render(b,&s,t,t,t,NULL,0,&d,t,&scene);
                /* A low relay must not take out a flipper or the WPM graph. */
                if(id==FLAN_BONGO&&shared==1&&r){
                    for(int x=0;x<68;x++)for(int y=105;y<144;y++){
                        int bit=x*160+159-y;
                        assert(fd_bit(a,bit)==fd_bit(b,bit));
                    }
                }
                for(int x=bounds[i][0];x<bounds[i][1];x++)for(int y=bounds[i][2];y<bounds[i][3];y++){
                    int bit=x*160+159-y;
                    if(fd_bit(a,bit)!=fd_bit(b,bit)){
                        if(dark&&shared==1)fprintf(stderr,"covered %d/%d relay %d prize %d at %u, %d/%d\n",id,side,r,d.prize,t,x,y);
                        ++errors;goto next;
                    }
                }
            }
            next:;
        }
    }
    assert(!errors);
    puts("Bongo face, score, console, contour panels, balance labels, plasma and key maps clear");
}

/* Paired and mixed mascots may stand under the throw. Protect faces and
 * the header even at the top of a jump. The held item is drawn separately. */
static void mixed_faces(void){
    const int ids[]={FLAN_LUNA,FLAN_BUNNY,FLAN_FROG,FLAN_LUNA,FLAN_BUNNY,FLAN_FROG,FLAN_EYES,FLAN_EYES,FLAN_EYES,FLAN_AQUARIUM,FLAN_RIDE,FLAN_RIDE,FLAN_RIDE,FLAN_ABYSS,FLAN_ABYSS};
    const int peers[]={FLAN_LUNA,FLAN_BUNNY,FLAN_FROG,FLAN_BUNNY,FLAN_FROG,FLAN_AQUARIUM,FLAN_AQUARIUM,FLAN_LIFE,FLAN_EYES,FLAN_EYES,FLAN_RIDE,FLAN_ALLEY,FLAN_ALLEY_MX,FLAN_ABYSS,FLAN_EXPRESS};
    for(unsigned i=0;i<sizeof(ids)/sizeof(*ids);i++)for(int side=0;side<2;side++)for(int dark=0;dark<2;dark++){
        struct flan_input s={.design=ids[i],.side=side,.shared=1+(ids[i]==peers[i]),.link=1,
            .sync={.peer_design=peers[i]},.dark=dark};
        uint8_t paper[1360],img[1360];
        memset(paper,dark?0:255,sizeof paper);
        for(int r=1;r<=3;r++)for(int dir=0;dir<2;dir++){
            struct flan_duo d={.started=true,.tossed=true,.toss_from=dir?34:102,
                .relay=r,.prize=42,.previous_prize=3,.escorts=3,.streak=3,.boost={.ms=230,.sparks=3}};
            bool seen=false;
            for(int t=0;t<3200;t+=31){
                memcpy(img,paper,sizeof img);
                relay_draw(img,&s,&d,t);
                seen|=memcmp(img,paper,sizeof img)!=0;
                for(int x=0;x<68;x++)for(int y=0;y<=120;y++){
                    if(y>=(s.design==FLAN_AQUARIUM?39:28)&&y<56)continue;
                    int bit=x*160+159-y;
                    assert(fd_bit(img,bit)==fd_bit(paper,bit));
                }
            }
            assert(seen);
        }
    }
    puts("Rider, pets, eyes and abyss: portals, prizes, escorts and UFO clear the faces");
}

static void lanes(void){
    for(unsigned left=0;left<FLAN_DESIGN_COUNT;left++)for(unsigned right=0;right<FLAN_DESIGN_COUNT;right++)
    for(int dir=-1;dir<=1;dir+=2){
        struct flan_input s={.design=left,.sync={.peer_design=right},.link=1,.shared=1+(left==right)};
        struct relay_path a=relay_path(&s,dir);
        s.side=1;s.design=right;s.sync.peer_design=left;
        struct relay_path b=relay_path(&s,dir);
        assert(a.from==b.from&&a.to==b.to&&a.lane==b.lane);
        assert((a.from<68)!=(a.to<68));
        if(flan_design_is_game(left)!=flan_design_is_game(right))assert(a.lane==LANE_STRIP);
    }
    puts("Relays: both panels agree on arc and endpoints for all 1089 combinations, both directions");
}

/* A rapid second tap used to erase the piñata. On the third, the ball
 * vanished mid-bounce just as the first portal opened above the dog. */
static void visitor_switch(int id,unsigned first,unsigned second){
    for(int shared=1;shared<=2;shared++)for(int dark=0;dark<=1;dark++)
    for(int side=0;side<=1;side++){
        struct flan_sync m={.ms=47875,.hand={142,138}};
        struct flan_duo d={0};
        flan_duo_apply(&d,&m);
        for(unsigned i=0;i<3;i++){m.ms=48000+3500*i;m.toss++;flan_duo_apply(&d,&m);}
        assert(flan_visit(FLAN_ALLEY_MX,d.prize)==22);
        struct flan_input s={.design=id,.side=side,.dark=dark,.shared=shared,.link=1,.battery=80,.active=1};
        for(int i=0;i<2;i++){
            struct flan_duo old=d;
            unsigned elapsed=i?second:first;
            m.ms+=elapsed;m.toss++;flan_duo_apply(&d,&m);
            assert(d.visit_age==elapsed&&d.first_age==(i?first:0));
            if(!i&&first==750)assert(flan_visit(FLAN_ALLEY_MX,d.prize)==13&&!d.relay);
            if(i)assert(d.relay==flan_encore_window(first));
            /* Each new visit starts offscreen. Only the small launch ring may differ. */
            struct flan_scene_state a={0},b={0};
            if(flan_design_is_game(id)){
                assert(gr_prepare(&a.art.game,!side,id,shared==2,0));b=a;
            }
            uint8_t x[1360],y[1360];
            flan_display_render(x,&s,0,0,0,NULL,0,&old,m.ms,&a);
            if(i&&(!flan_design_is_game(id)||shared==1)){
                /* Compare against the uninterrupted pixels plus the entry
                 * portal, at its actual position and behind the UI. */
                relay_draw(x,&s,&d,m.ms);
                flan_instrument_draw(x,&s);
                if(!side&&!flan_design_owns_layer(&s)){
                    struct flan_layer layer=flan_layer_of(&s);
                    flan_layer_draw(x,&layer,dark);
                }
            }
            flan_display_render(y,&s,0,0,0,NULL,0,&d,m.ms,&b);
            unsigned delta=0;
            for(int k=0;k<1360;k++)delta+=__builtin_popcount(x[k]^y[k]);
            if(delta)fprintf(stderr,"Visitor cut in %d at %u ms %d/%d/%d, %u pixels\n",id,m.ms,shared,side,dark,delta);
            assert(!delta);
        }
        m.ms+=FLAN_CATCH_MS;m.toss++;flan_duo_apply(&d,&m);
        assert(d.catch_age==FLAN_CATCH_MS&&!d.prior.ms);
        m.ms+=750;m.toss=(m.toss+2)&7;flan_duo_apply(&d,&m);
        assert(!d.first_age&&!d.visit_age&&!d.catch_age&&!d.relay);
    }
}
static void visitor_switches(void){
    static const unsigned gaps[][2]={{750,750},{125,125},{750,125},{125,1875},{1875,750},
                                     {2975,3125},{3199,3199},{125,3199},{3125,125}};
    unsigned count=0;
    for(int id=0;id<FLAN_DESIGN_COUNT;++id){
        /* A new pose, shape or zoom is an immediate selection. */
        if(direct(id))continue;
        for(unsigned i=0;i<sizeof gaps/sizeof *gaps;i++){
            visitor_switch(id,gaps[i][0],gaps[i][1]);
            count+=16;
        }
    }
    printf("Visitors: %u back-to-back taps keep the uninterrupted pixels and add only the portal\n",count);
}
/* The left ticket can fill columns 9..58. Keep the whole prize visible
 * before the little snake arrives, even with a five-letter locked layer. */
static void snake_food(void){
    for(int n=0;n<48;n++)for(int pair=0;pair<2;pair++)for(int dark=0;dark<2;dark++){
        int expected=0,seen=0;
        for(int i=0;i<8;i++)expected+=__builtin_popcount(treasures[n][i]);
        for(int side=0;side<=pair;side++){
            if(pair&&side!=(n&1))continue; /* the tail enters on the other panel */
            struct flan_input s={.design=FLAN_SNAKE,.side=side,.dark=dark,.shared=1+pair};
            struct flan_duo d={.tossed=true,.prize=n};
            struct flan_layer l={.name="SHIFT",.mark=FLAN_LAYER_LOCKED};
            struct flan_keys keys={.modifiers=1,.locks=FLAN_LOCK_CAPS};
            uint8_t p[1360],plain[1360];
            memset(p,dark?0:255,sizeof p);memcpy(plain,p,sizeof p);
            scene_effect(p,&s,d.prize,375);
            if(!side){flan_layer_draw(p,&l,dark);flan_layer_draw(plain,&l,dark);}
            else{flan_keys_draw(p,&keys,dark);flan_keys_draw(plain,&keys,dark);}
            for(int k=0;k<1360;k++)seen+=__builtin_popcount(p[k]^plain[k]);
        }
        if(seen!=expected)fprintf(stderr,"Snack %d on %d panels: %d/%d pixels\n",n,pair+1,seen,expected);
        assert(seen==expected);
    }
}
/* The miniatures share the whole band. The hatch marks must retreat
 * before the ball reaches them, keeping the main court intact. */
static void clean_arcade(void){
    for(int id=FLAN_SNAKE;id<=FLAN_PONG;id++)for(int dark=0;dark<2;dark++)
    for(int pair=0;pair<2;pair++){
        struct flan_input s={.design=id,.side=1,.dark=dark,.shared=1+pair,.link=1,.battery=80,.active=1};
        struct flan_duo d={.tossed=true,.prize=17};
        struct flan_scene_state a={0};
        flan_game_init(&a.art.game.context.game,id-FLAN_SNAKE,pair,0);
        uint8_t p[1360],band[1360],plain[1360];
        flan_display_render(plain,&s,0,0,0,NULL,0,NULL,0,&a);
        for(int t=375;t<=2875;t+=125){
            flan_display_render(p,&s,0,0,0,NULL,0,&d,t,&a);
            memset(band,dark?0:255,sizeof band);scene_effect(band,&s,d.prize,t);
            for(int x=0;x<68;x++){
                int k=x*160+159;
                assert(fd_bit(p,k-144)==fd_bit(plain,k-144));
                assert(fd_bit(p,k-145)!=dark);
                for(int y=145;y<160;y++)assert(fd_bit(p,k-y)==fd_bit(band,k-y));
            }
        }
    }
}
/* A mixed game and Bongo's right-hand machine both carry the
 * shared flight in the hatch band. Never draw stripes into the flight. */
static void mixed_arcade(void){
    const int ids[]={FLAN_SNAKE,FLAN_ARKANOID,FLAN_PONG,FLAN_BONGO};
    unsigned count=0;
    for(unsigned i=0;i<sizeof ids/sizeof *ids;i++)for(int dark=0;dark<2;dark++){
        struct flan_input s={.design=ids[i],.side=1,.dark=dark,.link=1,.shared=1,.battery=80,.active=1,
            .sync={.peer_design=FLAN_MAGI}};
        struct flan_scene_state a={0};
        if(flan_design_is_game(s.design))assert(gr_prepare(&a.art.game,false,s.design,false,0));
        else flan_pinball_init(&a.art.pinball,0,0,0);
        uint8_t p[1360],band[1360],plain[1360];
        for(int kind=1;kind<=3;kind++)for(int home=0;home<2;home++){
            struct flan_duo d={.started=true,.tossed=true,.prize=18,.previous_prize=7,.toss_from=34+68*home,
                .relay=kind,.escorts=3,.boost={.ms=200,.sparks=2}};
            for(int t=250;t<=2950;t+=50){
                flan_display_render(plain,&s,0,0,0,NULL,0,NULL,t,&a);
                flan_display_render(p,&s,0,0,0,NULL,0,&d,t,&a);
                memset(band,dark?0:255,sizeof band);
                relay_draw(band,&s,&d,t);
                for(int x=0;x<68;x++){
                    int k=x*160+159;
                    assert(fd_bit(p,k-144)==fd_bit(plain,k-144));
                    for(int y=145;y<160;y++)assert(fd_bit(p,k-y)==fd_bit(band,k-y));
                }
                count++;
            }
        }
    }
    printf("PASS: %u mixed-game and Bongo flights over a clear strip\n",count);
}
static void scenes(void){
    for(int id=0;id<FLAN_DESIGN_COUNT;++id)for(int side=0;side<2;++side)
    for(int dark=0;dark<2;++dark)for(unsigned shared=1;shared<=2;++shared)
    for(unsigned relay=0;relay<4;++relay){
        struct flan_input s={.design=id,.side=side,.dark=dark,.shared=shared,.link=1,.battery=80,.active=1};
        struct flan_duo plain={.started=true,.walk_from=34,.walk_to=34},act=plain;
        act.tossed=true;act.toss_from=34;act.dial=1;act.prize=41;act.relay=relay;act.previous_prize=3;
        if(relay){act.escorts=relay;act.streak=3;act.boost.ms=200;act.catch_age=2420;}
        struct flan_scene_state sa={0},sb={0};
        if(flan_design_is_game(id)){assert(gr_prepare(&sa.art.game,!side,id,shared==2,0));sb=sa;}
        uint8_t a[1360],b[1360];unsigned visible=0;
        for(unsigned t=125;t<3200;t+=250){
            flan_display_render(a,&s,t,t,t,NULL,0,&plain,t,&sa);
            flan_display_render(b,&s,t,t,t,NULL,0,&act,t,&sb);
            visible+=memcmp(a,b,sizeof a)!=0;
            int end=flan_design_is_game(id)?145:28;
            for(int x=0;x<68;++x)for(int y=0;y<end;++y)
                assert(fd_bit(a,x*160+159-y)==fd_bit(b,x*160+159-y));
        }
        if(!visible)fprintf(stderr,"No action %d/%d/%d/%u\n",id,side,dark,shared);
        assert(visible);
    }
}
static void abyss(void){
    /* Visit both handover points of every encounter in the 48-cycle roster. */
    unsigned peak=0;
    for(unsigned shared=1;shared<=2;++shared)for(unsigned j=1;j<=96;++j){
        unsigned changed=0;
        for(unsigned side=0;side<2;++side){
            struct flan_panorama p={0};struct flan_input s={.side=side,.shared=shared,.dark=1};
            uint8_t frames[2][1360]={{0}};
            for(unsigned k=0;k<2;++k){
                unsigned t=j*11000-1+k;
                assert(flan_panorama_input(&p,3,0,0,true));
                flan_panorama_draw(&p,frames[k],&s,3,t,0);
            }
            /* Exclude drifting rock walls, count the water column. */
            for(int x=shared==2&&side?0:11;x<(shared==2&&!side?68:57);++x)for(int y=28;y<160;++y){
                int u=(x%68)*160+159-y;
                if(fd_bit(frames[0],u)==fd_bit(frames[1],u))continue;
                /* Allow a fin or the camera to advance one or two pixels. */
                unsigned to=fd_bit(frames[0],u)?1:0;
                int near=0;
                for(int i=-2;i<=2;++i)for(int k=-2;k<=2;++k)
                    if(x%68+i>=0&&x%68+i<68&&y+k>=28&&y+k<160)near|=fd_bit(frames[to],u+i*160-k);
                changed+=!near;
            }
        }
        if(changed>peak)peak=changed;
        if(changed>32)fprintf(stderr,"jump %u: %u pixels\n",j,changed);
    }
    printf("Abyss, 96 transitions per layout: %u unmatched pixels max in 1ms\n",peak);
    assert(peak<64);
}
int main(void){
    setbuf(stdout,NULL);
    gate_handoff();gate_pose();bunny_clearance();
    spark_contrast();strip_background();catch_contrast();relay_assists();relay_catches();
    snake_food();clean_arcade();mixed_arcade();visitor_switches();
    mixed_faces();lanes();instruments();readouts();endpoints();variety();
    direct_actions();abyss();prizes();choreography();relays();scenes();
    puts("PASS: 48 distinct prizes, exact weights, shared draws, every scene on both sides, HUD and game protection");
}
