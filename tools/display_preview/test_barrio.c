/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "panoramas.c"
#include <assert.h>
#include <stdio.h>

/* The radio telescope has a five-pixel feed. Keep the moon above it
 * over the complete solo sky cycle on both backgrounds. */
static void orbit_clearance(void){
    uint8_t frame[FLAN_FRAME_BYTES];
    for(int dark=0;dark<2;dark++){
        struct flan_panorama ctx={.pixels=frame,.ink=dark,.art_bottom=160};
        for(unsigned t=0;t<71000;t+=125){
            memset(frame,dark?0:255,sizeof frame);
            orbital_selected(&ctx,t,false);
            for(int x=22;x<=28;x++){
                assert(fd_bit(frame,160*x+159-91)!=dark);
                if(x>22&&x<28)assert(fd_bit(frame,160*x+159-92)==dark);
            }
        }
    }
    puts("Orbit: 1,136 solo views keep the moon clear of the feed");
}
/* The eel behind the comb jelly used to look like a tether to the wall.
 * Check all pixels added by the distant school against the near plane. */
static void abyss_depth(void){
    uint8_t frame[FLAN_FRAME_BYTES],near[FLAN_FRAME_BYTES];
    unsigned visible=0,poses=0;
    for(int dark=0;dark<2;dark++)for(int view=0;view<3;view++){
        struct flan_panorama ctx={.pixels=frame,.ink=dark,.art_bottom=160,.ox=view==2?68:0};
        for(unsigned t=0;t<82000;t+=125){
            memset(frame,dark?0:255,sizeof frame);
            abyss_near(&ctx,t,view!=0);
            memcpy(near,frame,sizeof frame);
            memset(frame,dark?0:255,sizeof frame);
            abyss_selected(&ctx,t,view!=0);
            for(int x=0;x<68;x++)for(int y=48;y<=127;y++){
                if(y>73&&y<111)continue;
                int bit=160*x+159-y;
                if(fd_bit(near,bit)==dark){assert(fd_bit(frame,bit)==dark);continue;}
                if(fd_bit(frame,bit)!=dark)continue;
                visible++;
                for(int u=x-1;u<=x+1;u++)if(u>=0&&u<68)
                    for(int v=y-1;v<=y+1;v++)assert(fd_bit(near,160*u+159-v)!=dark);
            }
            poses++;
        }
    }
    assert(visible>30000);
    printf("Abyss: %u distant pixels clear of the foreground in %u poses\n",visible,poses);
}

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
            if(here.event==KIOSCO||here.event==FUENTE||here.event==RUEDA||
               here.event==TEMPLO||here.event==GAS||here.event==FIERRO){
                int u=here.index*ACELL+mx_spot(here);
                assert(u>=ACELL&&u<(here.len-1)*ACELL);
                struct mx_lot bay=mx_lot(n-here.index+u/ACELL);
                assert(mx_face(bay,here.side)==ABIERTO);
                if(here.zone==VIA)assert(abs(u-here.len/2*ACELL-32)>=60);
            }
            if(here.event==PORTERIA)assert(here.index==here.len-2);
            for(int d=-1;d<=1;d+=2)assert(mx_face(here,d)<=ABIERTO);
        }
        assert(beats==3);
    }
    for(unsigned i=0;i<MX_EVENTS;++i)assert(seen[i]);
    assert(lengths==0x7c0 && same<300);
    printf("Barrio: %u lots, %u encounters, %u / 3000 in the same place after 28 lots\n",
           n,MX_EVENTS-1,same);
}
/* The goal line belongs to the far end of a side pitch, never the path.
 * Sample the assembled wall columns at both posts and along the crossbar.
 * Also check the side nearest the camera at every visible column. */
static void pitch(void){
    uint8_t p[FLAN_FRAME_BYTES];
    int views=0,posts=0,sides=0,lengths=0;
    for(unsigned n=0;n<1000;n++){
        struct mx_lot l=mx_lot(n);
        if(l.event!=PORTERIA)continue;
        assert(l.index==l.len-2 && mx_face(l,l.side)==ABIERTO);
        sides|=1<<(l.side>0);lengths|=1<<l.len;
        for(int pair=0;pair<2;pair++)for(int dark=0;dark<2;dark++){
            struct flan_panorama ctx={.pixels=p,.ink=dark,.art_bottom=160};
            struct alley a={.ctx=&ctx,.night=dark,.f=pair?85:61};
            for(int range=180;range<=200;range+=10){
                a.cx=pair?68:34;a.cy=99;a.sub=7;
                a.dist=n*ACELL+mx_spot(l)-range;
                struct mx_lot here=mx_lot(a.dist/ACELL);
                assert(here.zone==CANCHA&&here.side==l.side);
                mx_camera(&a,here);
                int z=range*16-a.sub;
                int lo=67*a.f*16/z,hi=117*a.f*16/z;
                int y=alley_y(&a,34,z),foot=alley_y(&a,0,z);
                for(int d=lo;d<=hi;d++){
                    int x=a.cx+l.side*d;
                    assert(x>=0&&x<(pair?136:68));
                    ctx.ox=x>=68?68:0;
                    memset(p,dark?0:255,sizeof p);
                    mx_wall(&a,l.side,d);
                    int offset=160*(x-ctx.ox)+159;
                    assert(fd_bit(p,offset-y)==dark);
                    if(d==lo||d==hi){
                        for(int h=y;h<=foot;h++)assert(fd_bit(p,offset-h)==dark);
                        posts++;
                    }
                }
                for(int d=1;d<=(pair?88:48);d++){
                    int x=a.cx+l.side*d;
                    if(x<0||x>=(pair?136:68))continue;
                    ctx.ox=x>=68?68:0;
                    memset(p,dark?0:255,sizeof p);
                    mx_pitch(&a,l,x,d,z);
                    for(int j=alley_wy(&a,d,0)+1;j<160;j++)
                        assert(fd_bit(p,160*(x-ctx.ox)+159-j)!=dark);
                }
                assert(!mx_ground(&a,a.cx-1,a.cx+2,z,foot));
                views++;
            }
        }
    }
    assert(sides==3&&lengths==0x7c0&&posts==2*views);
    printf("Pitch: %d views, %d posts, five lengths, both sides and a clear path\n",views,posts);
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
/* Compare the float at rest with the raised rod and fish. Include the
 * full hull, wake and tackle when checking both ends of the water lane. */
static void fishery(void){
    uint8_t p[FLAN_FRAME_BYTES];
    for(int pair=0;pair<=1;pair++)for(int dark=0;dark<=1;dark++){
        int w=pair?136:68;
        struct flan_panorama ctx={.pixels=p,.ink=dark,.art_bottom=160};
        struct alley a={.ctx=&ctx,.f=pair?85:61,.night=dark,.cx=w/2,.cy=99};
        for(int d=-1;d<=1;d+=2){
            for(int action=0;action<2;action++){
                /* Look towards the water as on the second pass. */
                a.dist=95*64+8-126;
                struct mx_lot bank=mx_lot(a.dist/64);
                assert(bank.zone==COSTA);
                bank.side=d;a.cx=w/2;a.cy=99;mx_camera(&a,bank);
                struct mx_lot lot={.zone=COSTA,.side=d,.event=LANCHA};
                int tips[2],area=0;
                for(int k=0;k<2;k++){
                    int top=160,beat=k?16:3;
                    for(int side=0;side<=pair;side++){
                        ctx.ox=side*68;
                        memset(p,dark?0:255,sizeof p);
                        if(action)mx_pier(&a,lot,126*16,beat);
                        else mx_boat(&a,lot,90*16,beat);
                        for(int x=0;x<68;x++)for(int y=28;y<160;y++)
                            if(fd_bit(p,160*x+159-y)==dark){if(y<top)top=y;area++;}
                    }
                    tips[k]=top;
                }
                assert(area>100&&tips[1]+5<tips[0]);
                for(int k=0;k<2;k++){
                    int count=0;
                    for(int side=0;side<=pair;side++){
                        ctx.ox=side*68;memset(p,dark?0:255,sizeof p);
                        if(action)mx_pier(&a,lot,(k?17:210)*16,16);
                        else mx_boat(&a,lot,(k?-63:200)*16,16);
                        for(unsigned j=0;j<sizeof p;j++)count+=__builtin_popcount(p[j]^(dark?0:255));
                    }
                    /* At the horizon there is exactly one five-pixel wake.
                     * The near end and both ends of the pier are clear. */
                    assert(count==(!action&&k==(d<0)?5:0));
                }
            }
        }
    }
    puts("Fishing: raised rod on panga and pier, clearance at both edges, both banks and widths");
}
/* On the last open lot the end wall and its chamfer must obscure the
 * background, with a level footing that bends back towards the street.
 * Probe mx_wall itself so omitting the end wall cannot pass this test. */
static void corners(void){
    uint8_t p[FLAN_FRAME_BYTES];
    int joins=0,columns=0;
    for(int pair=0;pair<=1;pair++)for(int dark=0;dark<=1;dark++){
        struct flan_panorama ctx={.pixels=p,.ink=dark,.art_bottom=160};
        struct alley a={.ctx=&ctx,.f=pair?85:61,.night=dark,.cx=pair?68:34,.cy=99};
        for(int dir=-1;dir<=1;dir+=2){
            ctx.ox=pair&&dir>0?68:0;
            for(unsigned n=1;n<=160;n++){
                int face=mx_face(mx_lot(n),dir);
                if(face==ABIERTO||mx_face(mx_lot(n-1),dir)!=ABIERTO)continue;
                int roof=mx_roof(mx_lot(n),face),last=0;
                for(int range=192;range>=112;range-=40){
                    a.dist=n*ACELL-range;a.sub=7;
                    int z=range*16-a.sub,foot=alley_y(&a,0,z);
                    assert(foot>last);last=foot;
                    int inside=0,outside=0;
                    for(int d=1;d<a.cx;d++){
                        int x=a.cx+dir*d;
                        int across=d*z/(a.f*16)-AW;
                        if(across>=76)break;
                        int cut=(z+16*(AW+MX_CUT))*a.f/(a.f+d);
                        if(cut>=z+16*(MX_CUT-1))continue;
                        int plane=cut>z?cut:z;
                        memset(p,dark?0:255,sizeof p);
                        mx_wall(&a,dir,d);
                        int offset=160*(x-ctx.ox)+159;
                        assert(fd_bit(p,offset-alley_y(&a,roof,plane))==dark);
                        assert(fd_bit(p,offset-alley_y(&a,0,plane))==dark);
                        if(plane>z)inside++;else outside++;
                        columns++;
                    }
                    assert(inside>=4&&outside>=4);
                }
                joins++;
            }
        }
    }
    assert(joins>60);
    printf("Corners: %d wall ends, %d columns with projected roof and footing\n",joins,columns);
}
/* A receding cornice must rise and its base drop as the eye gets closer.
 * Compare columns on the same side of the square at two projected depths. */
static void perspective(void){
    uint8_t p[FLAN_FRAME_BYTES];
    for(int pair=0;pair<=1;pair++)for(int dark=0;dark<=1;dark++){
        struct flan_panorama ctx={.pixels=p,.ink=dark,.art_bottom=160};
        struct alley a={.ctx=&ctx,.f=pair?85:61,.night=dark,.cx=pair?68:34,.cy=99};
        struct mx_lot lot={.zone=PLAZA,.len=8};
        for(int d=-1;d<=1;d+=2){
            ctx.ox=d>0&&pair?68:0;
            int top=160,base=0;
            for(int k=0;k<2;k++){
                int r=k?(pair?57:32):16,x=a.cx+d*r;
                memset(p,dark?0:255,sizeof p);
                mx_outlook(&a,lot,x,r,0);
                int y0=160,y1=0;
                for(int y=28;y<160;y++)if(fd_bit(p,160*(x-ctx.ox)+159-y)==dark){
                    if(y<y0)y0=y;
                    y1=y;
                }
                assert(y0<top&&y1>base);
                top=y0;base=y1;
            }
        }
    }
    puts("Plaza: diverging cornice and base in both wings, themes and widths");
}
/* At the square the lamps sit in front of the white arcade. Even on
 * a solid arch the two sides of the post must stay distinguishable. */
static void plaza_lamps(void){
    uint8_t p[FLAN_FRAME_BYTES];
    int cases=0;
    for(int pair=0;pair<=1;pair++)for(int dark=0;dark<=1;dark++){
        struct flan_panorama ctx={.pixels=p,.ink=dark,.art_bottom=160};
        struct alley a={.ctx=&ctx,.f=pair?85:61,.night=dark,.cx=pair?68:34,.cy=99};
        for(int d=-1;d<=1;d+=2){
            ctx.ox=d>0&&pair?68:0;
            for(int depth=42;depth<=270;depth++){
                int z=depth*16,x=alley_x(&a,31*d,z)-ctx.ox,y=alley_y(&a,49,z);
                int w=fd_clamp(a.f*40/z,1,5);
                if(x<2*w+1||x+2*w+1>=68)continue;
                memset(p,dark?255:0,sizeof p);
                mx_lamp(&a,d,z,0);
                for(int k=-1;k<=1;k+=2)
                    assert(fd_bit(p,(x+k*(2*w+1))*160+159-y)!=dark);
                int mid=(y+3*w+alley_y(&a,0,z))/2;
                for(int i=-1;i<=w;i++)
                    assert(fd_bit(p,(x-w/2+i)*160+159-mid)==((i>=0&&i<w)?dark:!dark));
                assert(fd_bit(p,x*160+159-y)==1);
                cases++;
            }
        }
    }
    assert(cases>1500);
    printf("Plaza: %d lamps keep their stems and glass clear of the arches\n",cases);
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
            p.pixels=b;mx_sweets(&p,136,t);
            /* The star descends from behind the top edge. It never bleeds
             * into the other panel, including during the candy burst. */
            if(side!=flip||t==0)assert(!memcmp(a,b,sizeof a));
            else if(t>=300)assert(memcmp(a,b,sizeof a));
        }
    }
}
/* Inspect the ink left by one projected encounter, without mistaking
 * movement in the background for a figure leaving the viewport. */
static void passes(void){
    uint8_t p[FLAN_FRAME_BYTES];
    int sequences=0,largestEntry=0,largestExit=0;
    for(int pair=0;pair<2;++pair)for(int dark=0;dark<2;++dark){
        bool seen[MX_EVENTS]={0};
        for(unsigned n=0;n<162;n++){
            struct mx_lot l=mx_lot(n);
            if(!l.event)continue;
            seen[l.event]=true;
            if(l.event==TREN||l.event==LANCHA||l.event==TRAJINERA||
               l.event==TENIS||l.event==PLATILLO||l.event==LUCES)continue;
            int previous=0,peak=0;
            /* Use the renderer's full 1/16-unit precision close to the eye.
             * Two whole units there could move an entire bell tower past the edge. */
            for(int z=440*16;z>=10*16;z-=z>80*16?32:1){
                int count=0,beat=(440*16-z)/128;
                struct flan_panorama ctx={.pixels=p,.ink=dark,.art_bottom=160};
                struct alley a={.ctx=&ctx,.cx=pair?68:34,.cy=99,.f=pair?85:61,.night=dark};
                int location=(int)n*ACELL+mx_spot(l)-z/16;
                a.dist=location>0?(unsigned)location:0;
                mx_camera(&a,mx_lot(a.dist/64));
                for(int side=0;side<=pair;++side){
                    ctx.ox=side*68;
                    memset(p,dark?0:255,sizeof p);
                    mx_encounter(&a,l,z,beat);
                    /* Keep fixed structures clear of the centre of the path.
                     * A parked truck must also clear the entire traffic lane. */
                    if(mx_lane(l.event)>AW&&z<=228*16){
                        int clear=(l.event==GAS||l.event==FIERRO)?22:10;
                        for(int x=0;x<68;x++)if(abs(x+ctx.ox-a.cx)*z<clear*a.f*16)
                            for(int y=28;y<160;y++)assert(fd_bit(p,160*x+159-y)!=dark);
                    }
                    for(unsigned j=0;j<sizeof p;j++)count+=__builtin_popcount(p[j]^(dark?0:255));
                }
                if(!peak&&count>largestEntry)largestEntry=count;
                if(count>peak)peak=count;
                if(!count&&previous>largestExit)largestExit=previous;
                /* A foreground drawing must be off-screen before culling.
                 * The test deliberately samples the final two depth units. */
                assert(z>12*16||count==0);
                previous=count;
            }
            assert(peak>0);++sequences;
        }
        for(int event=1;event<MX_EVENTS;event++)assert(seen[event]);
    }
    printf("Passes: %d silhouettes, largest first/last sample %d/%d pixels\n",sequences,largestEntry,largestExit);
    assert(largestEntry<24&&largestExit<64);
}
/* The moving shower must clear the frame on both sides of its lot. */
static void shower(void){
    uint8_t p[FLAN_FRAME_BYTES];
    struct mx_lot lot={.zone=FERIA,.event=CONFETI,.len=8,.index=6};
    for(int pair=0;pair<2;pair++)for(unsigned tick=0;tick<113;tick++){
        struct flan_panorama ctx={.pixels=p,.ink=0,.art_bottom=160};
        struct alley a={.ctx=&ctx,.f=pair?85:61};
        for(int i=0;i<3;i++){
            a.dist=i==0?0:i==1?32:63;
            int count=0;
            for(int side=0;side<=pair;side++){
                ctx.ox=side*68;
                memset(p,255,sizeof p);
                mx_weather(&a,lot,tick*18,994);
                for(unsigned j=0;j<sizeof p;j++)count+=__builtin_popcount(p[j]^255);
            }
            assert((count>0)==(i==1));
        }
    }
}
static void transitions(void){
    uint8_t before[FLAN_FRAME_BYTES],after[FLAN_FRAME_BYTES];
    int joins=0,peak=0;
    for(int pair=0;pair<2;++pair)for(int dark=0;dark<2;++dark){
        for(unsigned n=1;n<161;n++){
            if(mx_lot(n).index)continue;
            unsigned at=n*64*55;
            int delta=0;
            for(int side=0;side<=pair;side++){
                struct flan_panorama p={.ink=dark,.ox=side*68,.art_bottom=160};
                memset(before,0,sizeof before);memset(after,0,sizeof after);
                p.pixels=before;alley_walk(&p,at-1,pair,true,at/4,994);
                p.pixels=after;alley_walk(&p,at,pair,true,at/4,994);
                for(unsigned i=0;i<sizeof before;i++)delta+=__builtin_popcount(before[i]^after[i]);
            }
            /* Keep ambient time fixed. Crossing a block boundary must not
             * replace more than 5% of the visible scene in one millisecond. */
            if(peak<delta)peak=delta;
            assert(delta*20<=68*132*(pair+1));++joins;
        }
    }
    printf("Block joins: %d, maximum %d changed pixels\n",joins,peak);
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
/* Compare only the action. A moving street could hide identical takes. */
static void visits(void){
    uint8_t a[FLAN_FRAME_BYTES],blank[FLAN_FRAME_BYTES];
    memset(blank,0x5a,sizeof blank);
    for(int pair=0;pair<2;++pair)for(int dark=0;dark<2;++dark){
        uint64_t hashes[48];
        for(int n=0;n<48;++n){
            uint64_t h=14695981039346656037ull;
            for(int i=0;i<=26;++i)for(int side=0;side<=pair;++side){
                struct flan_panorama p={.ink=dark,.ox=68*side,.art_bottom=160};
                memcpy(a,blank,sizeof a);
                flan_barrio_action(&p,a,pair,i==26?3199:i*125,n);
                if(i==0||i==26)assert(!memcmp(a,blank,sizeof a));
                for(unsigned k=0;k<sizeof a;k++)h=(h^a[k])*1099511628211ull;
            }
            for(int k=0;k<n;k++){
                if(h==hashes[k])fprintf(stderr,"Repeated visits %d and %d, pair=%d dark=%d\n",k,n,pair,dark);
                assert(h!=hashes[k]);
            }
            hashes[n]=h;
        }
    }
    puts("Visits: 48 different tracks, both widths and themes, entry and exit clear");
}
static void pavement(void){
    for(int w=68;w<=136;w+=68)for(int dir=-1;dir<=1;dir+=2)
    for(int offset=-1;offset<=1;offset++)for(int cy=86;cy<=105;cy+=19){
        int cx=w/2+offset*(w==68?19:24);
        struct flan_panorama ctx={.street_x=cx,.street_y=cy,.ink=1,.art_bottom=160};
        for(int dog=0;dog<2;dog++)for(int t=0;t<3200;t++){
            struct mx_actor m=mx_route(&ctx,w,t,dir,dog);
            if(!m.q||m.y>=160)continue;
            int extent=((dog?12:25)*m.q+15)/16;
            assert(abs(m.x-cx)+extent<=(m.y-cy)*AW/32);
            struct mx_actor next=mx_route(&ctx,w,t+1,dir,dog);
            assert(abs(next.x-m.x)<=1&&abs(next.y-m.y)<=1&&abs(next.q-m.q)<=1);
        }
        /* A camera turn must not pull the UFO or the cart into the first
         * or last frame. Test both edges of the actual field of view. */
        for(int n=40;n<48;n++)for(int side=0;side<w/68;side++)for(int end=0;end<2;end++){
            uint8_t blank[FLAN_FRAME_BYTES],out[FLAN_FRAME_BYTES];
            memset(blank,0x5a,sizeof blank);memcpy(out,blank,sizeof out);
            ctx.ox=68*side;
            flan_barrio_action(&ctx,out,w==136,end?3199:0,n);
            assert(!memcmp(blank,out,sizeof out));
        }
    }
    puts("Street: footprints stay on pavement and exits clear even at maximum camera offset");
}
/* The balloon must cross the sky and roofline in front of the moon,
 * but the hands of the clock stay in front of the balloon. */
static void balloon_layers(void){
    uint8_t frame[FLAN_FRAME_BYTES];
    for(int dark=0;dark<2;dark++)for(int side=0;side<2;side++){
        struct flan_panorama ctx={.ink=dark,.pixels=frame,.ox=side*68,.art_bottom=160};
        for(unsigned t=31000;t<44000;t+=80){
            int x=-12+(int)(t-31000)*162/13000,y=40+wave(t/130,3);
            memset(frame,dark?0:255,sizeof frame);
            canal_city(&ctx,t,2500,NULL);
            if(side&&dark&&abs(x-113)>6){
                int moon=(113-ctx.ox)*160+159-51;
                assert(fd_bit(frame,moon)==dark);
                assert(fd_bit(frame,moon-1)!=dark);
            }
            if(!side)for(int h=0;h<4;h++){
                assert(fd_bit(frame,40*160+159-53+h)==dark);
                assert(fd_bit(frame,(40+h)*160+159-53-h/2)==dark);
            }
            if(x>=24&&x<=58)continue;
            for(int u=-6;u<=6;u++){
                int col=x+u-ctx.ox;
                if(col<0||col>=68)continue;
                int at=col*160+159-y;
                if(abs(u)>=5)assert((fd_bit(frame,at)==dark)==(abs(u)==5));
                if(abs(u)<=2){
                    assert((fd_bit(frame,at-10)==dark)==(abs(u)<=1));
                    assert(fd_bit(frame,at-12)!=dark);
                }
            }
        }
    }
}
/* All eight boat/direction combinations must vanish behind the piers.
 * The cyclist rides on the near bank, in front of both. */
static void canal_crossings(void){
    uint8_t frame[FLAN_FRAME_BYTES];
    unsigned piers=0,riders=0;
    for(int dark=0;dark<=1;dark++)for(int side=0;side<2;side++){
        struct flan_panorama ctx={.ink=dark,.pixels=frame,.ox=side*68,.art_bottom=160};
        for(unsigned t=0;t<8*19080u;t+=90u){
            int bike=mod((int)(t/55),202)-29,post=58+39*side;
            memset(frame,dark?0:255,sizeof frame);
            canal_city(&ctx,t,2500,NULL);
            if(bike+16<post-1||bike-4>post+4){
                for(int x=-1;x<=4;x++)for(int y=108;y<=129;y++){
                    int bit=(post+x-ctx.ox)*160+159-y;
                    assert((fd_bit(frame,bit)==dark)==(x>=0&&x<4&&y<=128));
                }
                piers++;
            }
            int head=bike+9-ctx.ox;
            if(head<3||head>=65)continue;
            for(int y=-3;y<=2;y++)for(int x=-3;x<=3;x++){
                if(x*x+y*y>16)continue;
                int bit=(head+x)*160+159-120-y;
                assert((fd_bit(frame,bit)==dark)==(x*x+y*y<=4||(x==2&&y==1)));
            }
            riders++;
        }
    }
    printf("Canals: %u full pier clearances and %u rider silhouettes\n",piers,riders);
}
static void bridge(void){
    static const int edges[]={57,62,96,101};
    for(int dark=0;dark<=1;++dark)for(int side=0;side<2;side++)for(int boat=0;boat<4;boat++){
        uint8_t base[FLAN_FRAME_BYTES],out[FLAN_FRAME_BYTES];
        struct flan_panorama ctx={.ink=dark,.pixels=base,.ox=side*68,.art_bottom=160};
        uint32_t t=19080u*boat+90u*(boat<2?118:93);
        memset(base,dark?0:255,sizeof base);
        canal_city(&ctx,t,2500,NULL);
        ctx.pixels=out;
        for(int k=0;k<26;k++){
            struct flan_visits event={{k*125},{boat},1,136};
            memset(out,dark?0:255,sizeof out);
            canal_city(&ctx,t,2500,&event);
            for(int x=0;x<68;++x)for(int y=108;y<=124;y++){
                int u=ctx.ox+x,bit=x*160+159-y;
                for(unsigned i=0;i<sizeof edges/sizeof *edges;i++)if(u==edges[i])
                    assert(fd_bit(out,bit)!=dark);
                if((u>=5&&u<=15&&y>=110&&y<=121)||(u>=57&&u<=62)||(u>=96&&u<=101)||
                   (u>=75&&u<=85&&y>=115))
                    assert(fd_bit(out,bit)==fd_bit(base,bit));
            }
        }
    }
    puts("Canals: clear piers, lamp and boat with every formation in daylight and at night");
}
/* The tip used to move through the trunk, then vanish into the sky. */
static void sail(void){
    unsigned mast=0,palm=0;
    for(int dark=0;dark<=1;dark++)for(int side=0;side<2;side++){
        uint8_t frame[FLAN_FRAME_BYTES],base[FLAN_FRAME_BYTES];
        struct flan_panorama ctx={.ink=dark,.pixels=base,.ox=side*68,.art_bottom=160};
        memset(base,dark?0:255,sizeof base);
        paradise(&ctx,0,2500,NULL);
        ctx.pixels=frame;
        for(unsigned t=6000;t<49000;t+=125){
            int x=-18+(int)(t-6000)*176/43000-ctx.ox,y=87+bob_pixel((int)t/170);
            if(x<-10||x>=78)continue;
            memset(frame,dark?0:255,sizeof frame);
            paradise(&ctx,t,2500,NULL);
            if(!side&&x<41)for(int j=69;j<=92;j++)for(int i=0;i<17+(94-j)/2;i++){
                int bit=i*160+159-j;
                assert(fd_bit(frame,bit)==fd_bit(base,bit));
                palm++;
            }
            if(x<1||x>=67||x+ctx.ox<31)continue;
            int tip=x*160+159-y+16;
            assert(!fd_bit(frame,tip+1)&&!fd_bit(frame,tip+160));
            for(int k=0;k<=16;k++)assert(fd_bit(frame,tip-k));
            mast++;
        }
    }
    printf("Paradise: %u mast clearances and %u palm pixels\n",mast,palm);
}
static void water(void){
    unsigned margin=0;
    for(int beach=0;beach<=1;++beach)for(int pair=0;pair<=1;++pair)
    for(int dark=0;dark<=1;++dark){
        uint64_t seen[48];
        for(int n=0;n<48;++n){
            uint64_t hash=14695981039346656037ull;
            int visible=0;
            for(int k=0;k<=26;++k)for(int side=0;side<=pair;++side){
                struct flan_visits event={{k==26?3199:k*125},{n},1,pair?136:68};
                uint8_t p[FLAN_FRAME_BYTES];
                memset(p,dark?0:255,sizeof p);
                int origin=pair?side*68:34+bob_pixel(k*9)*30;
                struct flan_panorama ctx={.ink=dark,.pixels=p,.ox=origin,.art_bottom=160};
                coastal_shoal(&ctx,&event,beach);
                /* Even a solid reflection must leave the same tail and fin edges. */
                uint8_t full[FLAN_FRAME_BYTES];
                memset(full,dark?255:0,sizeof full);
                ctx.pixels=full;
                coastal_shoal(&ctx,&event,beach);
                for(int x=0;x<68;++x)for(int y=0;y<160;++y)if(fd_bit(p,160*x+159-y)==dark){
                    assert(k&&k!=26);
                    assert(beach?paradise_water(origin+x,y):y>=94&&y<136);
                    for(int u=x-1;u<=x+1;u++)for(int v=y-1;v<=y+1;v++){
                        if(u<0||u>=68||(beach&&!paradise_water(origin+u,v)))continue;
                        int bit=160*u+159-v;
                        if(fd_bit(p,bit)==dark)continue;
                        assert(fd_bit(full,bit)!=dark);
                        margin++;
                    }
                    visible|=1<<side;
                }
                for(unsigned j=0;j<sizeof p;++j)hash=(hash^p[j])*1099511628211ull;
            }
            assert(visible==(pair?3:1));
            for(int j=0;j<n;++j)assert(hash!=seen[j]);
            seen[n]=hash;
        }
    }
    assert(margin);
    printf("Shoals: 48 routes on each coast. Both widths, both themes, water only. %u edge checks\n",margin);
}
/* The tyres, jack stands and mechanic must project onto paving on
 * both sides. Render just the encounter so the wall cannot hide an error. */
static void workshop(void){
    uint8_t p[FLAN_FRAME_BYTES];
    int pixels=0,hits=0,worst=0;
    for(int pair=0;pair<=1;pair++)for(int sign=-1;sign<=1;sign+=2)
    for(int event=VOCHO;event<=ARRANCA;event++){
        struct mx_lot l={.side=sign,.zone=TALLERES,.event=event};
        struct flan_panorama ctx={.pixels=p,.ink=1,.art_bottom=160,.ox=pair&&sign>0?68:0};
        struct alley a={.ctx=&ctx,.cx=pair?68:34,.cy=99,.f=pair?85:61,.night=1};
        for(int z=32*16;z<=235*16;z+=5){
            int y=alley_y(&a,0,z);
            if(y>159)continue;
            memset(p,0,sizeof p);
            mx_encounter(&a,l,z,z/110);
            for(int x=0;x<68;x++)if(fd_bit(p,x*160+159-y)||fd_bit(p,x*160+160-y)){
                int offset=alley_wy(&a,abs(x+ctx.ox-a.cx),0)-y;
                ++pixels;
                if(offset>0)++hits;
                if(offset>worst)worst=offset;
            }
        }
    }
    fprintf(stderr,"Workshop: %d/%d contacts inside the wall, worst %d px\n",hits,pixels,worst);
    assert(!hits&&pixels>1000);
}
static void turns(void){
 unsigned checked=0;
 uint8_t p[1360];
 struct flan_panorama ctx={.pixels=p,.art_bottom=160};
 for(unsigned cycle=0;cycle<4;cycle++){
  unsigned kind=forest_kind(cycle);
  if(kind>1)continue;
  unsigned t=cycle*39000u+2500+noise(cycle+0x641)%4200;
  int last=0;++checked;
  for(int step=0;step<8;step++){
   int age=16600+step*200;
   memset(p,255,sizeof p);forest_fauna(&ctx,t+age);
   int n=0,sum=0,feet=0;
   for(int x=29;x<=62;x++){
    feet+=!fd_bit(p,x*160+159-140);
    for(int y=kind?120:108;y<(kind?125:119);y++){
     if(!fd_bit(p,x*160+159-y)){sum+=x;n++;}
    }
   }
   assert(n&&feet);
   int head=sum/n;
   assert(step?last>=head&&last-head<=6:head>53);
   last=head;
  }
  assert(last<40);
 }
 assert(checked==2);
}
/* The nose follows the ball through a forward-facing pose. The user
 * should see a turn, not a mirrored silhouette in a single millisecond. */
static void fetch_turn(void){
    uint8_t p[1360];
    struct flan_panorama ctx={.pixels=p,.ink=1,.art_bottom=160};
    for(int d=-1;d<=1;d+=2)for(int scale=13;scale<=16;scale+=3){
        int last=0;
        for(int t=1350;t<=1850;t+=25){
            struct mx_actor m={&ctx,34,120,scale,0};
            memset(p,0,sizeof p);
            mx_fetch(m,t,d,0);
            int sum=0,n=0,feet=0;
            for(int x=24;x<45;x++){
                feet+=fd_bit(p,x*160+159-119);
                for(int y=120-(12*scale+15)/16;y<120-(8*scale+15)/16;y++)
                    if(fd_bit(p,x*160+159-y)){sum+=x;n++;}
            }
            assert(n&&feet);
            int head=sum/n;
            if(t!=1350&&abs(head-last)>3)fprintf(stderr,"Ball turn %d ms: %d to %d\n",t,last,head);
            if(t!=1350)assert(abs(head-last)<=3);
            if(t==1600)assert(abs(head-34)<=1);
            if(t==1350||t==1850)assert(d*(1600-t)*(head-34)>700);
            last=head;
        }
    }
}
/* Keep a whole sign on the panel so a missing stroke cannot be mistaken for
 * a shop sliding out of frame. Check ink, counters and gaps between letters. */
static void read_sign(uint8_t *p,const char *name,int top,int ink){
    int left=35-2*(int)strlen(name);
    for(int j=0;name[j];++j){
        unsigned glyph=mx_letters[name[j]-'A'];
        assert(glyph);
        for(int y=-1;y<=5;y++)for(int x=-1;x<4;x++){
            int marked=x>=0&&x<3&&y>=0&&y<5&&(glyph&(0x4000u>>(3*y+x)));
            int pixel=fd_bit(p,(left+4*j+x)*160+159-top-y);
            assert(pixel==(marked?ink:!ink));
        }
    }
}
static void small_signs(void){
    static const char *const names[]={"ELOTES","CHURROS","AIRE","BICI","PAN","HIELO","COPIAS"};
    static const int jobs[]={ELOTES,CHURROS,FRANELERO,BICI,CALMA,CALMA,CALMA};
    uint8_t p[FLAN_FRAME_BYTES];
    unsigned views=0;
    for(int side=-1;side<=1;side+=2)for(int dark=0;dark<2;dark++){
        struct flan_panorama ctx={.pixels=p,.ink=dark,.art_bottom=160};
        for(int pair=0;pair<2;pair++)for(int q=15;q<=21;q++){
            struct alley a={.ctx=&ctx,.night=dark,.f=pair?85:61,.cy=99};
            int z=a.f*256/q;
            a.cx=34-side*(pair?23:16)*a.f*16/z;
            for(int j=0;j<7;j++){
                struct mx_lot l={.side=side,.zone=TIANGUIS,.len=7,.event=jobs[j]};
                if(j==4)l.seed=4;
                if(j==6)l.seed=2u<<(side>0?7:12);
                memset(p,dark?0:255,sizeof p);
                mx_front(&a,l,side,z-35*16);
                read_sign(p,names[j],alley_y(&a,53,z)-3,0);
                views++;
            }
        }
        for(int scale=13;scale<=16;scale++)for(int tacos=0;tacos<2;tacos++){
            struct mx_actor m={&ctx,34,132,scale,0};
            memset(p,dark?0:255,sizeof p);
            mx_cart(m,tacos,0,side);
            read_sign(p,tacos?"TACOS":"DOGOS",132+alley_fd(-24*scale,16)-3,!dark);
            views++;
        }
    }
    assert(views==424);
    printf("Barrio: %u small signs on storefronts and carts\n",views);
}
/* The sun and moon must stay behind both slopes, including diagonal contacts. */
static void train_skyline(void){
    uint8_t frame[FLAN_FRAME_BYTES];
    unsigned views=0,examined=0;
    for(int dark=0;dark<2;++dark)for(int pair=0;pair<2;++pair){
        struct flan_panorama ctx={.pixels=frame,.ink=dark,.art_bottom=160,.ox=pair*68};
        int sky=pair?107:47;
        for(int far=80;far<464;++far){
            int t=590*far;
            /* Keep the foreground utility pole outside the solar disc. */
            while(t<590*(far+1) && abs(mod(53-t/49-sky+191,383)-191)<14)t+=49;
            if(t>=590*(far+1))continue;
            memset(frame,dark?0:255,sizeof frame);
            train_selected(&ctx,t,t/4,pair);
            for(int x=sky-5;x<=sky+5;x++){
                int top=train_column(x+far).ridge;
                int prev=train_column(x+far-1).ridge;
                if(prev<top)top=prev;
                int left=train_column(x+far-2).ridge;
                int right=train_column(x+far+1).ridge;
                int edge=left<right?left:right;
                if(edge>top)edge=top;
                for(int y=edge-1;y<top&&y<=44;y++){
                    assert(fd_bit(frame,160*(x-ctx.ox)+159-y)!=dark);
                    ++examined;
                }
            }
            ++views;
        }
    }
    printf("Express: %u sky views, %u solar and lunar clearances\n",views,examined);
    assert(views>1400 && examined>1500);
}
/* Move one foreground pole through both windows and past the cup.
 * Inspect the rendered outline against the actual clouds and ridges. */
static void train_contrast(void){
    uint8_t frame[FLAN_FRAME_BYTES];
    unsigned views=0,merged=0,obscured=0;
    for(int dark=0;dark<2;dark++)for(int layout=0;layout<3;layout++){
        int offset=layout==2?68:0;
        struct flan_panorama ctx={.pixels=frame,.ink=dark,.art_bottom=160,.ox=offset};
        for(int pass=0;pass<3;pass++)for(int local=-6;local<72;local++){
            int wx=offset+local;
            unsigned t=(383*(1+pass*7)+53-wx)*49;
            memset(frame,dark?0:255,sizeof frame);
            train_selected(&ctx,t,t/2,layout!=0);
            int lost=0;
            for(int y=34;y<=110;y++)for(int x=2;x<66;x++){
                int dx=x-local,mark=dx>=0&&dx<2&&y>=35;
                int edge=dx>=-1&&dx<=2;
                if(y==39&&dx>=-5&&dx<=7)mark=1;
                if(y==42&&dx>=-3&&dx<=5)mark=1;
                if(abs(y-39)<=1&&dx>=-6&&dx<=8)edge=1;
                if(abs(y-42)<=1&&dx>=-4&&dx<=6)edge=1;
                if(edge&&fd_bit(frame,160*x+159-y)!=(mark?dark:!dark))lost=1;
            }
            merged+=lost;
            if(!offset){
                int dirty=0;
                for(int y=112;y<122;y++){
                    int steam=23+wave((int)(t/2)/130+y*14,2);
                    for(int x=steam-1;x<=steam+1;x++){
                        int mark=x==steam&&mod(y+(int)(t/2)/160,7)<5;
                        if(fd_bit(frame,160*x+159-y)!=(mark?dark:!dark))dirty=1;
                    }
                }
                for(int x=16;x<=32;x++)if(fd_bit(frame,160*x+159-122)==dark)dirty=1;
                for(int y=125;y<135;y++)
                    if(fd_bit(frame,160*15+159-y)==dark||fd_bit(frame,160*38+159-y)==dark)dirty=1;
                obscured+=dirty;
            }
            views++;
        }
    }
    printf("Express: %u windows, %u merged poles, %u obscured cups\n",views,merged,obscured);
    assert(views==1404&&!merged&&!obscured);
}
/* Compare every cloud with its own silhouette in open sky.
 * One clear pixel separates its perimeter from the sun and rays. */
static void daylight_clouds(void){
    uint8_t sky[FLAN_FRAME_BYTES],clear[FLAN_FRAME_BYTES];
    struct flan_panorama ctx={.ink=0,.ox=68,.art_bottom=160};
    unsigned views=0,merged=0;
    for(int k=0;k<3;k++){
        int y=35+2*k;
        memset(clear,255,sizeof clear);
        ctx.pixels=clear;
        city_sky(&ctx,mod(73+20-k*57,180)*800u);
        int length=0;
        for(int i=0;i<=12;i++)length+=!fd_bit(clear,(73+i-68)*160+159-y);
        assert(length>=9);
        for(int x=87;x<=122;x++){
            memset(sky,255,sizeof sky);
            ctx.pixels=sky;
            city_sky(&ctx,mod(x+20-k*57,180)*800u);
            int lost=0;
            for(int i=-1;i<=13;i++)for(int j=-7;j<=1;j++){
                int base=(73+i-68)*160+159-y-j;
                int actual=(x+i-68)*160+159-y-j;
                if(fd_bit(clear,base)==fd_bit(sky,actual))continue;
                for(int u=-1;u<=1;u++)for(int v=-1;v<=1;v++)
                    if(!fd_bit(clear,base+u*160+v))lost=1;
            }
            merged+=lost;
            views++;
        }
    }
    /* Sweep the three paths behind the clock tower, including the balloon. */
    ctx.ox=0;
    ctx.pixels=clear;
    memset(clear,255,sizeof clear);
    canal_city(&ctx,20000,2500,NULL);
    ctx.pixels=sky;
    for(unsigned t=0;t<144000;t+=800){
        memset(sky,255,sizeof sky);
        canal_city(&ctx,t,2500,NULL);
        for(int x=32;x<53;x++)for(int v=31;v<=39;v++){
            int pos=x*160+159-v;
            if(fd_bit(sky,pos)==fd_bit(clear,pos))continue;
            for(int dx=-1;dx<=1;dx++)for(int dy=-1;dy<=1;dy++)
                assert(fd_bit(clear,pos+dx*160+dy));
        }
    }
    printf("Canal: %u sky views, %u merged clouds\n",views,merged);
    assert(views==108&&!merged);
}
/* Place the first church spire under every ray angle. A strip of sky
 * above the tip must survive even the two-pixel lift of the town. */
static void ride_clearance(void){
    uint8_t frame[FLAN_FRAME_BYTES];
    int peak=0;
    while(ride_town(9*17+4,peak+1))peak++;
    assert(peak>24&&peak<40);
    unsigned views=0,merged=0;
    for(int pair=0;pair<2;pair++){
        struct flan_panorama ctx={.pixels=frame,.ink=0,.ox=pair?68:0,.art_bottom=160};
        for(int dx=-14;dx<=14;dx++){
            int x=(pair?104:50)+dx;
            int offset=mod(9*17+4-4096*17-x,31*17);
            for(int a=0;a<32;a++){
                memset(frame,255,sizeof frame);
                ride_home(&ctx,144u*offset,40u*a,RIDE_CALM,pair);
                int tip=(x-ctx.ox)*160+159-(88-peak);
                assert(!fd_bit(frame,tip));
                merged+=!fd_bit(frame,tip+1)||!fd_bit(frame,tip+2)||!fd_bit(frame,tip+3);
                views++;
            }
        }
    }
    printf("Ride: %u sun positions, %u conflicts with spires\n",views,merged);
    assert(views==1856&&!merged);
}
/* Sweep one gull across each disk and compare with a bare wire and
 * pole layer. A foreground stroke must clear its own width plus one
 * pixel. A bird may hide behind it but must not fuse with the disk. */
static void barrio_sky(void){
    uint8_t frame[FLAN_FRAME_BYTES],foreground[FLAN_FRAME_BYTES],bird[FLAN_FRAME_BYTES];
    unsigned poses=0,clear=0,wings=0;
    for(unsigned n=1;n<180;++n){
        struct mx_lot lot=mx_lot(n);
        if((lot.zone!=COSTA&&lot.zone!=PLAZA)||!lot.index||lot.index+1==lot.len)continue;
        for(int view=0;view<3;view++)for(int off=9;off<64;off+=8){
            struct flan_panorama ctx={.pixels=foreground,.art_bottom=160,.ox=view==2?68:0};
            struct alley a={.ctx=&ctx,.dist=n*ACELL+off,.sub=7,.f=view?85:61,.cx=view?68:34,.cy=99};
            mx_camera(&a,lot);
            int progress=lot.index*64+off;
            int lift=72-fd_clamp(lot.len*64-progress,0,72);
            int sea=lot.zone==COSTA,sy=a.cy-(sea?41:49)-lift*6/5;
            int sx=a.cx+(sea?lot.side*(view?30:16):wave(a.dist/13,13));
            if(sx<ctx.ox-11||sx>=ctx.ox+79)continue;
            memset(foreground,255,sizeof foreground);
            alley_wires(&a,true,false);
            for(unsigned i=n;i<=n+8;i++)for(int d=-1;d<=1;d+=2)
                if(mx_wired(i,d))alley_pole_draw(&a,i,d,(int)(i*ACELL-a.dist)*16-a.sub,false);
            int i=sea?2:1;
            for(int phase=-11;phase<=11;phase++){
                int x=sx+phase-ctx.ox;
                unsigned wall=71*mod(x+ctx.ox+18-21*i,172);
                int y=a.cy-55+i*7+wave(wall/29+i*13,3)-lift,tip=y-1+wave(wall/4+33*i,2);
                memset(bird,0,sizeof bird);
                for(int d=-1;d<=1;d+=2)fd_stroke(bird,x,y,x+3*d,tip,1);
                for(int dark=0;dark<2;dark++){
                    memset(frame,dark?0:255,sizeof frame);
                    ctx.pixels=frame;ctx.ink=a.night=dark;
                    mx_distance(&a,lot,wall);
                    poses++;
                    for(int u=fd_clamp(sx-ctx.ox-12,1,67);u<67&&u<=sx-ctx.ox+12;u++)
                        for(int v=sy-12;v<=sy+12&&v<=a.cy-35;v++){
                            int bit=u*160+159-v;
                            if(!dark&&!fd_bit(foreground,bit)){
                                clear++;
                                for(int dx=-1;dx<=1;dx++)for(int dy=-1;dy<=1;dy++)
                                    assert(fd_bit(frame,bit+160*dx+dy));
                            }
                            if(!fd_bit(bird,bit))continue;
                            bool hidden=false;
                            for(int dx=-1;dx<=1;dx++)for(int dy=-1;dy<=1;dy++){
                                int pos=bit+160*dx+dy;
                                if(!dark&&!fd_bit(foreground,pos))hidden=true;
                                if(!fd_bit(bird,pos))assert(fd_bit(frame,pos)!=dark);
                            }
                            if(!hidden){assert(fd_bit(frame,bit)==dark);wings++;}
                        }
                }
            }
        }
    }
    printf("Barrio: %u skies, %u pole and wire pixels, %u visible wing pixels\n",poses,clear,wings);
    assert(poses>10000&&clear>5000&&wings>30000);
}
int main(void){barrio_sky();ride_clearance();daylight_clouds();train_skyline();train_contrast();plaza_lamps();balloon_layers();sail();canal_crossings();abyss_depth();orbit_clearance();small_signs();fetch_turn();turns();workshop();pavement();bridge();water();visits();route();pitch();crossing();fishery();perspective();corners();camera();pinata();passes();shower();transitions();frames();puts("PASS: entry, join, park, both themes and all 48 draws");}
