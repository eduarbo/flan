/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "render.h"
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
        for(unsigned t=0;t<=4800;t+=125){
            struct flan_pet_place x=flan_duo_pet(&a,m.ms+t),y=flan_duo_pet(&b,m.ms+t);
            assert(x.x==y.x&&x.lift==y.lift&&x.stick_x==y.stick_x&&x.stick_y==y.stick_y);
            if(t>4500)assert(!x.stick);
        }
    }
}
static void scenes(void){
    for(int id=0;id<FLAN_DESIGN_COUNT;++id)for(int side=0;side<2;++side)
    for(int dark=0;dark<2;++dark)for(unsigned shared=1;shared<=2;++shared){
        struct flan_input s={.design=id,.side=side,.dark=dark,.shared=shared,.link=1,.battery=80,.active=1};
        struct flan_duo plain={.started=true,.walk_from=34,.walk_to=34},act=plain;
        act.tossed=true;act.toss_from=34;act.dial=1;act.prize=41;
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
    abyss();prizes();scenes();
    puts("PASS: 48 distinct prizes, exact weights, shared draws, every scene on both sides, HUD and game protection");
}
