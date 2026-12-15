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
int main(void){
 setbuf(stdout,NULL);cloud_exit();footfalls();balanced();
 unsigned failures=0,total=0;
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
  for(int y=0;y<art->h*art->scale;++y)for(int x=0;x<width;++x){int world=start+x,yy=top+y;
   if(world<0||world>=136||yy<28||yy>=145)continue;
   int bit=(y/art->scale)*art->w+(flip?width-1-x:x)/art->scale;
   if(!fd_bit(sprite+bytes,bit))continue;
   int side=world>=68,lx=world-side*68,observed=fd_bit(frames[side],lx*160+159-yy);
   total++;if(observed!=fd_bit(sprite,bit))failures++;
  }
 }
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
