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
static void water(void){
    for(int beach=0;beach<=1;++beach)for(int pair=0;pair<=1;++pair)
    for(int dark=0;dark<=1;++dark){
        uint64_t seen[48];
        for(int n=0;n<48;++n){
            uint64_t hash=14695981039346656037ull;
            int visible=0;
            for(int k=0;k<=26;++k)for(int side=0;side<=pair;++side){
                struct flan_shoal event={k==26?3199:k*125,n,pair?136:68};
                uint8_t p[FLAN_FRAME_BYTES];
                memset(p,dark?0:255,sizeof p);
                int origin=pair?side*68:34+bob_pixel(k*9)*30;
                struct flan_panorama ctx={.ink=dark,.pixels=p,.ox=origin,.art_bottom=160};
                coastal_shoal(&ctx,&event,beach);
                for(int x=0;x<68;++x)for(int y=0;y<160;++y)if(fd_bit(p,160*x+159-y)==dark){
                    assert(k&&k!=26);
                    assert(beach?paradise_water(origin+x,y):y>=94&&y<136);
                    visible|=1<<side;
                }
                for(unsigned j=0;j<sizeof p;++j)hash=(hash^p[j])*1099511628211ull;
            }
            assert(visible==(pair?3:1));
            for(int j=0;j<n;++j)assert(hash!=seen[j]);
            seen[n]=hash;
        }
    }
    puts("Shoals: 48 routes on each coast. Both widths, both themes, water only.");
}
int main(void){water();visits();route();pitch();crossing();fishery();perspective();corners();camera();pinata();passes();shower();transitions();frames();puts("PASS: entry, join, park, both themes and all 48 draws");}
