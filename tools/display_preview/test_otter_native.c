/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <assert.h>
#include <stdio.h>
#define FLAN_STUDIES_LIBRARY 1
static unsigned current_stage;
unsigned otter_current_stage(void){return current_stage;}
#include "../../firmware/display/otter_native.c"
#include "../../design/proposals/otter-native-20261130/mockup.c"
static unsigned ink(const uint8_t *p){unsigned n=0;for(unsigned i=0;i<1360*8;++i)n+=!(p[i/8]&(128>>(i%8)));return n;}
static void tick(uint32_t t,unsigned hits,unsigned stage){
 uint8_t snapshot[FLAN_OTTER_CHECKPOINT_BYTES];
 assert(flan_otter_input(&otter,t,hits,stage,true));
 assert(flan_otter_checkpoint(&otter,t,snapshot));
}
/* A submerged pose needs a connected outline in either polarity. */
static void silhouette(void){
 uint8_t p[1360];
 struct flan_otter ctx={.swimming=1};
 for(int ink=0;ink<2;ink++)for(int f=16;f<20;f++)for(int angle=0;angle<256;angle+=8){
  memset(p,ink?0:255,sizeof p);ctx.pose_time=angle*11;
  pose(&ctx,p,f,34,88,ink,176,angle,DRY,SHADOW);
  int run=0,best=0;
  for(int y=28;y<144;y++){
   int n=0;
   for(int x=0;x<68;x++)n+=fd_bit(p,x*160+159-y)==ink;
   run=n?run+1:0;
   if(run>best)best=run;
  }
  assert(best>=10);
 }
}
/* Reject an entire shadow switching on or off in one millisecond.
 * Both polarities include moving water and the last splash. */
static void immersion(void){
 static const unsigned marks[]={DIVE_DUCK,DIVE_FLICK,DIVE_SWIM,DIVE_UP,DIVE_OUT,VISIT_THERE,VISIT_GONE};
 for(int pair=0;pair<2;++pair)for(int crossed=0;crossed<=pair;++crossed)for(int dark=0;dark<2;++dark)
 for(unsigned m=0;m<sizeof marks/sizeof *marks;++m)for(int side=0;side<=pair;++side){
  struct flan_otter ctx={0};
  flan_otter_viewport(&ctx,side,pair);
  otter_init(&ctx.pet,0,0,3,pair);ctx.pet.crossings=crossed;
  begin(&ctx.pet,m<5?2:5,1280);
  uint8_t frame[2][1360];
  for(unsigned j=0;j<2;++j){
   memset(frame[j],dark?0:255,sizeof frame[j]);
   assert(flan_otter_draw(&ctx,frame[j],dark,1279+marks[m]+j));
  }
  unsigned change=0;
  for(int x=0;x<68;x++)for(int y=29;y<144;y++)for(int j=0;j<2;j++){
   if(fd_bit(frame[j],x*160+159-y)!=dark)continue;
   bool matched=false;
   for(int u=x?x-1:0;u<=x+1&&u<68;u++)for(int v=y-1;v<=y+1;v++)
    if(fd_bit(frame[1-j],u*160+159-v)==dark)matched=true;
   change+=!matched;
  }
  if(change>32)fprintf(stderr,"Otter %u ms, pair %d, crossed %d, side %d, ink %d: %u isolated pixels\n",marks[m],pair,crossed,side,dark,change);
  assert(change<=32);
 }
}
/* Draw just beyond the solo panel to catch a clipped tail during the turn.
 * Keep the moving highlights in the reference water. */
static void solo_turn(void){
 for(int lap=0;lap<3;lap++)for(int dark=0;dark<2;dark++){
  struct flan_otter ctx={0};
  flan_otter_viewport(&ctx,0,0);
  ctx.view_offset=68;
  otter_init(&ctx.pet,0,0,3,false);ctx.pet.meals=lap;
  begin(&ctx.pet,2,1000);
  for(unsigned age=DIVE_FLICK;age<=DIVE_SWIM;age+=50){
   uint32_t t=1000+age;
   uint8_t p[1360],ref[1360];
   memset(p,dark?0:255,sizeof p);memcpy(ref,p,sizeof p);
   assert(flan_otter_draw(&ctx,p,dark,t));
   water(&ctx,ref,dark,t,33+surface_x(t),89+surface_y(t));
   for(int x=0;x<8;x++)for(int y=95;y<144;y++)
    assert(fd_bit(p,x*160+159-y)==fd_bit(ref,x*160+159-y));
  }
 }
}
int main(void){
 solo_turn();
 immersion();
 silhouette();
 for(unsigned stage=0;stage<4;++stage){otter=(struct flan_otter){0};current_stage=stage;otter_native_viewport(0,1);unsigned seen=0;
  for(unsigned t=0;t<1200000;t+=125){tick(t,t/1000,stage);seen|=1u<<otter.projected.event;}
  assert((seen&(1u<<1))&&(seen&(1u<<2)));assert(otter.projected.meals>8&&otter.projected.crossings>8);
  if(stage>=2)assert(seen&(1u<<5));if(stage>=3)assert(seen&(1u<<4));
  unsigned meals=otter.projected.meals;tick(otter.projected.last+1,otter.projected.seen,stage==3?0:3);assert(otter.projected.meals==meals);
 }
 uint8_t p[1360];otter=(struct flan_otter){0};current_stage=2;tick(0,0,2);otter_native_dive(1000);
 for(unsigned t=1000;t<10000;t+=50)for(unsigned side=0;side<2;++side){otter_native_viewport(side,1);memset(p,0,sizeof p);otter_native_motion(p,1,t,0,0);}
 assert(otter.projected.event==2);otter_native_motion(p,1,10000,0,0);assert(otter.projected.catch&&otter.projected.crossings==1);
 /* Every event both ways (a visitor or a pup that shows only its head, or one
  * that swims on the surface), on one display and on a pair, before and after
  * a crossing, and on past its end while a dive's last rings are on the water. */
 for(unsigned way=0;way<16;++way){unsigned dark=way&1,start=way&2?1100:1000,pair=way>>2&1,crossed=way>>3;
  for(unsigned event=1;event<=5;++event){
   otter=(struct flan_otter){0};current_stage=3;otter_native_viewport(0,pair);assert(flan_otter_input(&otter,0,0,3,pair));
   otter.pet.crossings=crossed;begin(&otter.pet,event,start);otter.cached=false;
   for(unsigned t=start;t<start+duration(event)+3000;t+=50)for(unsigned side=0;side<=pair;++side){otter_native_viewport(side,pair);memset(p,dark?0:255,sizeof p);otter_native_motion(p,dark,t,0,0);}
  }
 }
 /* A dive takes the body under: what stands in the water while it looks, and
  * again where it surfaces, is a head, and between them only an outline. */
 unsigned drawn[4];static const unsigned at[]={0,1500,4000,7300};
 otter=(struct flan_otter){0};current_stage=3;otter_native_viewport(0,0);assert(flan_otter_input(&otter,0,0,3,false));
 begin(&otter.pet,2,1000);otter.pet.catch=0;otter.cached=false;
 for(unsigned i=0;i<4;++i){memset(p,255,sizeof p);otter_native_motion(p,0,1000+at[i],0,0);drawn[i]=ink(p);}
 for(unsigned i=1;i<4;++i)assert(drawn[0]>drawn[i]+400);
 assert(drawn[1]>drawn[2]&&drawn[3]>drawn[2]);
 puts("PASS: every age feeds/forages; growth adds visitors and pups; dive returns food in the opposite viewport; a dive leaves only a head, then an outline; all event frames sanitized, both arrivals, solo and paired");
}
