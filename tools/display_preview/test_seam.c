/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Compare every covered source-sprite pixel with the adjoining display viewports,
 * in both directions and themes. This fails when a virtual gap drops columns. */
#include "render.h"
#include "assets.h"
#include "drawing.h"
#include <stdio.h>
#include <string.h>
#include <assert.h>
#include <stdlib.h>
/* Subtract a frame of the same landscape so flowers and reeds cannot pass
 * for feet. Only score grounded gaits, never the dedicated aerial frames. */
static void footfalls(void){
    unsigned gaps=0,strides=0;
    const int pets[]={FLAN_LUNA,FLAN_BUNNY,FLAN_FROG};
    for(int pet=0;pet<3;++pet)for(int dark=0;dark<2;++dark){
        struct flan_input s={.design=pets[pet],.dark=dark,.shared=2,.active=1,.battery=75};
        struct flan_scene_state scene={0};
        uint8_t blank[2][FLAN_FRAME_BYTES],frames[2][FLAN_FRAME_BYTES];
        struct flan_duo empty={.started=true,.walk_from=200,.walk_to=200};
        for(int side=0;side<2;++side){
            s.side=side;
            flan_display_render(blank[side],&s,0,3000,4000,NULL,0,&empty,0,&scene);
        }
        for(int reverse=0;reverse<2;++reverse)for(int prize=-1;prize<48;++prize){
            int start=reverse?102:34;
            struct flan_duo d={.started=true,.walk_from=start,.walk_to=prize<0?136-start:start,
                .toss_from=start,.tossed=prize>=0,.prize=prize<0?0:prize};
            for(unsigned t=0;t<3200;t+=125){
                struct flan_pet_place pos=flan_duo_pet(&d,t);
                if(!pos.pose)continue;
                ++strides;
                for(int side=0;side<2;++side){
                    s.side=side;
                    flan_display_render(frames[side],&s,t,0,4000,NULL,0,&d,t,&scene);
                }
                int sole=0;
                for(int wx=pos.x-30;wx<=pos.x+30;++wx){
                    int side=wx/68,base=(wx%68)*160+159;
                    for(int y=112;y<119;++y)
                        sole+=fd_bit(frames[side],base-y)!=fd_bit(blank[side],base-y);
                }
                if(!sole)++gaps;
            }
        }
    }
    printf("Grounded gaits: %u of %u frames without contact in the 7 px foot band\n",gaps,strides);
    assert(strides&&gaps==0);
}
/* The same typing speed can arrive in single presses or in batches. */
static void cadence(void){
 for(int side=0;side<2;++side)for(unsigned batch=1;batch<=4;batch*=2)for(int fast=0;fast<2;++fast){
  struct flan_duo d={0};
  struct flan_sync m={.ms=UINT32_MAX-4500};
  flan_duo_apply(&d,&m);
  d.home=side;d.walk_from=d.walk_to=flan_world_center(side);
  unsigned trips=0;
  for(unsigned t=0;t<16000;){
   unsigned dt=(fast?80:200)*batch;
   t+=dt;m.ms+=dt;
   for(unsigned i=0;i<batch;++i)++m.hand[(m.hand[0]+m.hand[1])&1];
   flan_duo_apply(&d,&m);
   if(d.excursion&&m.ms==d.walk_ms){
    assert(fast?d.pace>=50&&d.pace<=65:d.pace>=31&&d.pace<=40);
    struct flan_pet_place p=flan_duo_pet(&d,m.ms+500);
    assert(p.pose==(fast?2:1)&&abs(p.x-d.walk_from)==d.pace/2);
    ++trips;
   }
  }
  assert(trips>=2);
  m.ms+=15000;++m.hand[0];flan_duo_apply(&d,&m);
  assert(d.pace<=40);
 }
 puts("Shared gaits: 60 vs 150 WPM, batching, idle recovery and clock wrap");
}
static void balanced(void){
 for(int side=0;side<2;++side){
  uint32_t start=UINT32_MAX-9200;
  struct flan_duo d={.started=true,.walk_ms=start,.home=side,.walk_from=34+68*side,.walk_to=34+68*side,
                      .last={.ms=start}};
  int before=d.walk_from,passes=0;
  for(unsigned t=25;t<=40000;t+=25){
   struct flan_sync m=d.last;m.ms=start+t;
   if(t%250==0){++m.hand[0];++m.hand[1];flan_duo_apply(&d,&m);}
   int x=flan_duo_pet(&d,m.ms).x;
   assert(x>=34&&x<=102&&abs(x-before)<=2);
   if((x<68)!=(before<68)){
    ++passes;
    struct flan_duo copy=d; ++m.toss;flan_duo_apply(&copy,&m);
    assert(flan_duo_pet(&copy,m.ms).x==x);
    assert(flan_duo_pet(&copy,m.ms+6500).x==d.walk_to);
   }
   before=x;
  }
  assert(passes>=8);
  assert(flan_duo_pet(&d,start+47000).x==34+side*68);
 }
 puts("Balanced typing: round trips, seam interruptions and return home");
}
/* The small cloud takes eight more steps to clear the left edge after
 * its origin reaches x=0. Compare each column with the uncut frame. */
static void cloud_exit(void){
 for(int dark=0;dark<2;++dark)for(int mode=0;mode<3;++mode){
  struct flan_input s={.design=FLAN_BUNNY,.side=mode==1,.dark=dark,.shared=mode==2?2:1,
                       .active=1,.battery=75};
  struct flan_scene_state scene={0};
  struct flan_duo d={.started=true,.walk_from=200,.walk_to=200};
  uint8_t original[FLAN_FRAME_BYTES],frame[FLAN_FRAME_BYTES];
  /* Solo butterflies cross this corner on the first lap. */
  unsigned before=(mode==2?125:125+160)*235;
  flan_display_render(original,&s,before,3000,4000,NULL,0,&d,before,&scene);
  for(int step=0;step<=8;step++){
   unsigned now=before+step*235;
   flan_display_render(frame,&s,now,3000,4000,NULL,0,&d,now,&scene);
   int visible=0;
   for(int y=56;y<=60;y++)for(int x=0;x<8;x++){
    bool expected=x+step<8&&fd_bit(original,(x+step)*160+159-y)==dark;
    assert((fd_bit(frame,x*160+159-y)==dark)==expected);
    visible+=expected;
   }
   static const int counts[]={15,14,12,9,7,5,3,1,0};
   assert(visible==counts[step]);
  }
 }
 puts("Bunny: small cloud leaves column by column in both themes and all layouts");
}
/* A pine used to touch the shaft or swallow the tail on Luna's empty side. */
static void direction_arrows(void) {
    const unsigned pets[] = {FLAN_LUNA, FLAN_BUNNY, FLAN_FROG};
    for (int i = 0; i < 3; ++i) for (int side = 0; side < 2; ++side)
    for (int dark = 0; dark < 2; ++dark) {
        uint8_t frame[FLAN_FRAME_BYTES];
        struct flan_scene_state scene = {0};
        int center = flan_world_center(!side);
        struct flan_duo duo = {.started = true, .walk_from = center, .walk_to = center,
                               .home = !side};
        struct flan_input s = {.design = pets[i], .side = side, .shared = 2, .dark = dark,
                               .battery = 75, .active = 1};
        flan_display_render(frame, &s, 0, 3000, 40000, NULL, 0, &duo, 0, &scene);
        for (int x = 21; x <= 46; ++x) for (int y = 97; y <= 107; ++y) {
            int from_tip = side ? x - 22 : 45 - x;
            int shaft = from_tip >= 0 && from_tip < 24 && y == 102;
            int head = from_tip >= 0 && from_tip < 5 && abs(y - 102) <= from_tip;
            assert(fd_bit(frame, x * 160 + 159 - y) == (shaft || head ? dark : !dark));
        }
    }
}

/* The bottom trace used to start over in column 68, up to nine rows away. */
static void sonar_strip(void) {
    unsigned joins = 0;
    for (int dark = 0; dark <= 1; ++dark) for (int shared = 1; shared <= 2; ++shared)
    for (unsigned tick = 0; tick < 256; ++tick) {
        uint32_t now = tick * 22;
        int last = 0;
        for (int side = 0; side < 2; ++side) {
            struct flan_input s = {.design = FLAN_SONAR, .side = side, .shared = shared,
                                   .dark = dark, .active = 1, .battery = 80};
            struct flan_duo duo = {.started = true};
            struct flan_scene_state scene = {0};
            uint8_t f[FLAN_FRAME_BYTES];
            uint32_t local = now + side * 1500;
            flan_display_render(f, &s, local, 3000, 40000, NULL, 0, &duo, now, &scene);
            for (int x = side ? 0 : 58; x < (side ? 10 : 68); ++x) {
                int wx = x + (shared == 2 ? 68 * side : 0);
                int line = 152 + fd_sin(wx * 6 + (shared == 2 ? now : local) / 22) * 5 / 256;
                for (int y = 147; y <= 159; ++y) {
                    bool lit = y == line || (y >= 157 && wx % 8 == 0);
                    assert(fd_bit(f, x * 160 + 159 - y) == (lit ? dark : !dark));
                }
                if (shared == 2 && wx == 68) {
                    assert(abs(line-last) <= 1);
                    ++joins;
                }
                last = line;
            }
        }
    }
    assert(joins == 512);
}

/* Where the contour crosses the central boundary, the right panel has
 * the same elevation as the last column of the left, including in Eco. */
static void paired_contours(void) {
    unsigned joins = 0;
    for (int dark = 0; dark <= 1; ++dark) for (unsigned tick = 0; tick < 272; ++tick) {
        unsigned ms = tick * 250;
        struct flan_scene_state scene = {0};
        uint8_t f[2][FLAN_FRAME_BYTES];
        for (int side = 0; side <= 1; ++side) {
            struct flan_input s = {.design = FLAN_TOPO, .side = side, .shared = 2,
                                   .dark = dark, .active = 1, .battery = 80};
            flan_display_render(f[side], &s, ms, 3000, 40000, NULL, 0, NULL, ms, &scene);
        }
        for (int y = FLAN_HEADER_ROWS; y < FLAN_CONTENT_END; ++y) {
            if (fd_bit(f[1], 159 - y) != dark) continue;
            assert(fd_bit(f[0], 67 * 160 + 159 - y) == dark);
            ++joins;
        }
    }
    assert(joins > 2000);
}

/* Put the animal beyond the right bezel and follow its visitors against
 * the actual sky. The expected wing and its margin can span both panels. */
static void sky_visitors(void){
    const int pets[]={FLAN_LUNA,FLAN_BUNNY,FLAN_FROG};
    struct flan_duo d={.started=true,.walk_from=200,.walk_to=200};
    unsigned poses=0;
    for(int id=0;id<3;++id)for(int ink=0;ink<2;++ink){
        struct flan_input s={.design=pets[id],.dark=ink,.shared=2,.active=1,.battery=75};
        struct flan_scene_state scene={0};
        for(unsigned t=0;t<68000;t+=125){
            int lap=t/11200,dir=(lap+id)%2?-1:1;
            int progress=-28+(t%11200)*192/11200;
            uint8_t both[2*FLAN_FRAME_BYTES];
            for(int side=0;side<2;++side){
                s.side=side;
                flan_display_render(both+side*FLAN_FRAME_BYTES,&s,t,3000,40000,NULL,0,&d,t,&scene);
            }
            for(int k=0;k<=lap%3;++k){
                int x=(dir>0?progress:136-progress)-dir*k*10;
                if(x<-4||x>=140)continue;
                int y=39+(lap*13+id*21)%25+k*4+fd_sin(t/(id?14:45)+k*53)*(id?8:3)/256;
                int beat=(t/(id?137:216)+k)%3;
                uint8_t wing[FLAN_FRAME_BYTES]={0};
                if(id==1)fd_rect(wing,8,7,1,4,1);
                if(id==2){
                    fd_stroke(wing,8-4*dir,8,8+2*dir,8,1);
                    fd_rect(wing,8+dir,7,2,2,1);
                }
                for(int sign=-1;sign<=1;sign+=2){
                    if(!id)fd_stroke(wing,8,8,8+sign*3,8+(beat-1)*2,1);
                    if(id==1)for(int v=6;v<=9;v+=3)fd_stroke(wing,8,8,8+sign*(1+beat),v,1);
                    if(id==2)fd_stroke(wing,8,8,8-2*dir,8+sign*(beat+1),1);
                }
                for(int a=-4;a<=4;++a)for(int b=-3;b<=3;++b){
                    int pixel=(8+a)*160+159-(8+b);
                    if(!fd_bit(wing,pixel))continue;
                    for(int dx=-1;dx<=1;++dx)for(int dy=-1;dy<=1;++dy){
                        int wx=x+a+dx,wy=y+b+dy;
                        if(wx<0||wx>=136||wy<FLAN_HEADER_ROWS)continue;
                        int expected=fd_bit(wing,pixel+dx*160-dy)?ink:!ink;
                        assert(fd_bit(both,wx*160+159-wy)==expected);
                    }
                }
                ++poses;
            }
        }
    }
    printf("Sky: %u bird, butterfly and dragonfly poses with visible outlines\n",poses);
}

/* A dark panel has a white one-pixel outline with open corners. Leave
 * one pixel of background around that outline, up to the trail. */
static unsigned pet_edges(uint8_t frames[][FLAN_FRAME_BYTES],const struct flan_pet *art,
                          const uint8_t *mask,int start,int top,bool flip,bool dark){
    int w=art->w*art->scale,h=art->h*art->scale,margin=1+dark;
    uint8_t expected[136][119]={{0}};
    for(int y=0;y<h;++y)for(int x=0;x<w;++x){
        int bit=y/art->scale*art->w+(flip?w-1-x:x)/art->scale;
        if(!fd_bit(mask,bit))continue;
        for(int dx=-margin;dx<=margin;++dx)for(int dy=-margin;dy<=margin;++dy){
            int u=x+start+dx,v=y+top+dy;
            if(u<0||u>=136||v<28||v>=119)continue;
            int level=!dx&&!dy?3:dark&&abs(dx)+abs(dy)==1?2:1;
            if(level>expected[u][v])expected[u][v]=level;
        }
    }
    unsigned n=0;
    for(int u=0;u<136;++u)for(int v=28;v<119;++v){
        int layer=expected[u][v];
        if(layer!=1&&layer!=2)continue;
        assert(fd_bit(frames[u/68],(u%68)*160+159-v)==(layer==2||!dark));
        ++n;
    }
    return n;
}

int main(void){
 setbuf(stdout,NULL);sky_visitors();paired_contours();sonar_strip();cloud_exit();direction_arrows();footfalls();balanced();cadence();
 unsigned failures=0,total=0,edges=0;
 const unsigned designs[]={FLAN_LUNA,FLAN_BUNNY,FLAN_FROG};
 for(int a=0;a<3;++a)for(int dark=0;dark<2;++dark)for(int direction=0;direction<2;++direction)for(int centre=34;centre<=102;++centre)for(int rest=0;rest<3;++rest){
  uint8_t frames[2][FLAN_FRAME_BYTES],sprite[2048];struct flan_scene_state scene={0};
  struct flan_duo duo={.started=true,.walk_from=centre,.walk_to=centre,.home=direction};
  struct flan_input s={.design=designs[a],.dark=dark,.battery=80,.active=1,.shared=2};
  const struct flan_pet *art=&flan_pets[a];unsigned bytes=(art->w*art->h+7)/8;
  fd_decode(art->data,art->offsets,art->starts[0],sprite,bytes*2);
  for(int side=0;side<2;++side){s.side=side;s.active=rest!=1;s.battery=rest==2?6:80;flan_display_render(frames[side],&s,0,3000,40000,NULL,0,&duo,0,&scene);}
  int width=art->w*art->scale,sole=a==0?21:a==1?42:29,top=119-(sole+1)*art->scale;
  int start=(rest?34+direction*68:centre)-width/2,flip=direction!=(a==1);
  if(!rest)edges+=pet_edges(frames,art,sprite+bytes,start,top,flip,dark);
  for(int y=0;y<art->h*art->scale;++y)for(int x=0;x<width;++x){int world=start+x,yy=top+y;
   if(world<0||world>=136||yy<28||yy>=145)continue;
   int bit=(y/art->scale)*art->w+(flip?width-1-x:x)/art->scale;
   if(!fd_bit(sprite+bytes,bit))continue;
   int side=world>=68,lx=world-side*68,observed=fd_bit(frames[side],lx*160+159-yy);
   total++;if(observed!=fd_bit(sprite,bit))failures++;
  }
 }
 printf("Foreground: %u margin pixels over real terrain\n",edges);
 printf("Visible sprite pixels across the join and parked in standby/low cell: %u mismatches / %u\n",failures,total);
 /* Throw during a walk, including across the clock wrap: no teleport on return. */
 for(int direction=0;direction<2;++direction)for(int wrap=0;wrap<2;++wrap){
  uint32_t base=wrap?UINT32_MAX-6000u:0;
  struct flan_duo d={.started=true,.walk_from=direction?102:34,.walk_to=direction?34:102,.walk_ms=base+4000,.home=!direction,.last={.ms=base+4975}};
  struct flan_sync m={.ms=base+5000,.toss=1};
  int previous=flan_duo_pet(&d,m.ms).x;flan_duo_apply(&d,&m);
  for(unsigned t=5000;t<=12000;t+=25){
   struct flan_pet_place p=flan_duo_pet(&d,base+t);
   int delta=p.x-previous;assert(delta>=-2&&delta<=2);previous=p.x;
  }
  assert(previous==(direction?34:102));
 }
 puts("Fetch during a walk: continuous return and whole resting position, both directions and clock wrap");
 return failures?1:0;
}
