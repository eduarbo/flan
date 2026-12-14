/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "panoramas.c"
#include <assert.h>
#include <stdio.h>

static void route(void){
    bool seen[MX_EVENTS]={0},zones[MX_ZONES]={0};
    unsigned lengths=0,n=0,previous=MX_ZONES,same=0;
    for(unsigned b=0;b<1000;++b){
        struct mx_lot first=mx_lot(n);
        if(b%MX_ZONES==0)memset(zones,0,sizeof zones);
        assert(!first.index && first.len>=6 && first.len<=10);
        assert(first.zone<MX_ZONES && !zones[first.zone] && previous!=first.zone);
        previous=first.zone;zones[first.zone]=true;lengths|=1u<<first.len;
        unsigned beats=0,prev=0;
        for(unsigned i=0;i<first.len;++i,++n){
            struct mx_lot here=mx_lot(n),old=mx_lot(n+28);
            assert(here.zone==first.zone && here.index==i && here.len==first.len);
            assert(here.event<MX_EVENTS);seen[here.event]=true;
            if(here.event==TREN||here.event==LANCHA||here.event==TRAJINERA)
                assert(i==first.len/2);
            if(here.event){
                assert(!beats||i-prev>=2);prev=i;++beats;
                same+=old.event==here.event;
            }
            for(int d=-1;d<=1;d+=2)assert(mx_face(here,d)<=ABIERTO);
        }
        assert(beats==3);
    }
    for(unsigned i=0;i<MX_EVENTS;++i)assert(seen[i]);
    assert(lengths==0x7c0 && same<300);
    printf("Barrio: %u lots, %u encounters, %u / 3000 in the same place after 28 lots\n",
           n,MX_EVENTS-1,same);
}
/* A crossing cannot end at the width of the road. Test every projected
 * rail pixel and both outer edges of the moving train before HUD overlays. */
static void crossing(void){
    uint8_t frame[FLAN_FRAME_BYTES];
    unsigned checks=0;
    for(int dark=0;dark<=1;++dark)for(int pair=0;pair<=1;++pair){
        int width=pair?136:68;
        struct flan_panorama p={.pixels=frame,.ink=dark,.art_bottom=160};
        struct alley a={.ctx=&p,.cx=width/2,.cy=99,.f=pair?85:61,.night=dark};
        int prev=-1,entered=0,exited=0,tail=-1;
        for(int d=198;d>=20;--d){
            a.dist=(68*64+32)-d;
            struct mx_lot l=mx_lot(a.dist/64);
            int z=mx_crossing(&a,l);
            assert(l.zone==VIA&&z==d*16);
            int near=mx_track_y(&a,z-12*16),far=mx_track_y(&a,z+12*16);
            assert(near>=prev);prev=near;
            int first=width,last=-1;
            for(int ox=0;ox<width;ox+=68){
                p.ox=ox;
                memset(frame,dark?0:255,sizeof frame);
                mx_tracks(&a,l);
                for(int i=0;i<2;++i){
                    int y=i?near:far;
                    if(y>=160)continue;
                    for(int x=0;x<68;++x){
                        assert(fd_bit(frame,160*x+159-y)==dark);++checks;
                    }
                }
                memset(frame,dark?0:255,sizeof frame);
                mx_train(&a,z);
                for(int x=0;x<68;++x)for(int y=28;y<160;++y){
                    if(fd_bit(frame,160*x+159-y)!=dark)continue;
                    if(x+ox<first)first=x+ox;
                    last=x+ox;break;
                }
            }
            if(last>=0){
                if(!entered)assert(first==0);
                assert(!exited);
                entered=1;
                tail=last;
            }else if(entered){assert(tail==width-1);exited=1;}
        }
        assert(entered&&exited&&prev==160);
    }
    printf("Crossing: %u rail pixels checked in both themes and widths\n",checks);
}
static void camera(void){
    struct flan_display d={0};
    struct flan_input s={.battery=75,.design=FLAN_ALLEY_MX,.wpm=55,.active=1};
    flan_display_step(&d,&s,0);
    unsigned first=flan_panorama_time(&d.scene.art.panorama,44,d.phase_ms);
    s.design=FLAN_ALLEY;flan_display_step(&d,&s,325);
    s.design=FLAN_ALLEY_MX;flan_display_step(&d,&s,800);
    assert(first!=flan_panorama_time(&d.scene.art.panorama,44,d.phase_ms));
    flan_display_step(&d,&s,1600);
    unsigned at=flan_panorama_time(&d.scene.art.panorama,44,d.phase_ms);
    s.shared=2;flan_display_step(&d,&s,1600);
    assert(at==flan_panorama_time(&d.scene.art.panorama,44,d.phase_ms));
    struct flan_panorama p={0};
    assert(flan_panorama_input(&p,44,0,88,true));
    assert(flan_panorama_input(&p,44,3000,0,false));
    assert(flan_panorama_time(&p,44,5200)==flan_panorama_time(&p,44,18000));
    assert(flan_panorama_input(&p,44,18500,90,true));
    assert(flan_panorama_time(&p,44,19000)>flan_panorama_time(&p,44,18500));
}
/* The piñata and the start of the shower must fit on the same LCD.
 * Compare the opposite LCD against the confetti alone. */
static void pinata(void){
    uint8_t a[FLAN_FRAME_BYTES],b[FLAN_FRAME_BYTES];
    for(int side=0;side<2;side++)for(int flip=0;flip<2;flip++){
        struct flan_panorama p={.ink=1,.ox=side*68,.art_bottom=160};
        for(int t=0;t<=1700;t+=25){
            memset(a,0,sizeof a);memset(b,0,sizeof b);
            flan_barrio_action(&p,a,true,t,16+flip*4);
            p.pixels=b;mx_confetti(&p,68,29,t/9,136);
            assert((memcmp(a,b,sizeof a)!=0)==(side==flip));
        }
    }
}
static void frames(void){
    uint8_t a[FLAN_FRAME_BYTES],b[FLAN_FRAME_BYTES];
    struct flan_panorama p={0};
    for(int dark=0;dark<2;++dark)for(int shared=1;shared<=2;++shared){
        struct flan_input s={.design=FLAN_ALLEY_MX,.dark=dark,.shared=shared};
        for(unsigned n=0;n<200;++n)for(unsigned k=0;k<3;++k){
            uint32_t time=(n*64+k*21)*55u;
            uint32_t wall=k==2?UINT32_MAX-n*183u:n*492u;
            s.side=0;memset(a,0xa5,sizeof a);memset(b,0xa5,sizeof b);
            flan_panorama_input(&p,44,0,0,false);
            flan_barrio_enter(&p,time);
            flan_panorama_draw(&p,a,&s,44,0,0);
            s.side=1;
            flan_panorama_draw(&p,b,&s,44,0,0);
            if(shared==1)assert(!memcmp(a,b,sizeof a));
            p.pixels=b;alley_walk(&p,time,shared==2,true,wall,k*1750);p.pixels=NULL;
            for(int x=0;x<68;++x)for(int y=0;y<28;++y){
                int bit=x*160+159-y;
                assert(fd_bit(a,bit)==!!(0xa5&(128>>(bit&7))) && fd_bit(a,bit)==fd_bit(b,bit));
            }
        }
        for(unsigned draw=0;draw<48;++draw){
            bool seen=false;
            for(unsigned t=0;t<3200;t+=125){
                s.side=(t/125)&1;
                memset(a,0,sizeof a);memset(b,0,sizeof b);
                flan_panorama_draw(&p,a,&s,44,0,0);memcpy(b,a,sizeof b);
                flan_barrio_action(&p,b,shared==2,t,draw);
                seen|=memcmp(a,b,sizeof b)!=0;
            }
            assert(seen);
        }
    }
}
int main(void){route();crossing();camera();pinata();frames();puts("PASS: entry, join, park, both themes and all 48 draws");}
