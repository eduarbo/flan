/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "render.h"
#include "scenes.h"
#include "drawing.h"
#include "surprise.h"
#include <assert.h>
#include <stdio.h>
#include <string.h>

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
        assert(a.escorts==b.escorts&&a.streak==b.streak&&a.boost_ms==b.boost_ms&&a.catch_age==b.catch_age);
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
                assert(b.escorts==1&&b.boost_ms==age+1&&!b.streak);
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
                scene_surprise(out,&s,&d,d.toss_ms+middle);
                assert(memcmp(out,original,sizeof out));
            }
            for(int edge=0;edge<2;edge++){
                memcpy(out,original,sizeof out);
                scene_surprise(out,&s,&d,d.toss_ms+(edge?FLAN_SURPRISE_MS-1:0));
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
                    scene_surprise(out,&s,&d,t);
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

static void scenes(void){
    for(int id=0;id<FLAN_DESIGN_COUNT;++id)for(int side=0;side<2;++side)
    for(int dark=0;dark<2;++dark)for(unsigned shared=1;shared<=2;++shared)
    for(unsigned relay=0;relay<4;++relay){
        struct flan_input s={.design=id,.side=side,.dark=dark,.shared=shared,.link=1,.battery=80,.active=1};
        struct flan_duo plain={.started=true,.walk_from=34,.walk_to=34},act=plain;
        act.tossed=true;act.toss_from=34;act.dial=1;act.prize=41;act.relay=relay;act.previous_prize=3;
        if(relay){act.escorts=relay;act.streak=3;act.boost_ms=200;act.catch_age=2420;}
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
    for(unsigned j=1;j<=96;++j){
        unsigned changed=0;
        for(unsigned side=0;side<2;++side){
            struct flan_panorama p={0};struct flan_input s={.side=side,.shared=2,.dark=1};
            uint8_t frames[2][1360]={{0}};
            for(unsigned k=0;k<2;++k){
                unsigned t=j*11000-1+k;
                assert(flan_panorama_input(&p,3,0,0,true));
                flan_panorama_draw(&p,frames[k],&s,3,t,0);
            }
            /* Exclude drifting rock walls, count the water column. */
            for(int x=11;x<125;++x)if(x/68==side)for(int y=28;y<160;++y){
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
    printf("Abyss, 96 transitions: %u unmatched pixels max in 1ms\n",peak);
    assert(peak<64);
}
int main(void){
    setbuf(stdout,NULL);
    endpoints();variety();direct_actions();abyss();prizes();choreography();relays();scenes();
    puts("PASS: 48 distinct prizes, exact weights, shared draws, every scene on both sides, HUD and game protection");
}
