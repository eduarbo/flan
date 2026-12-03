/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Compare every covered source-sprite pixel with the adjoining display viewports,
 * in both directions and themes. This fails when a virtual gap drops columns. */
#include "render.h"
#include "assets.h"
#include "drawing.h"
#include <stdio.h>
#include <string.h>
#include <assert.h>
int main(void){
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
