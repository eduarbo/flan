/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <assert.h>
#include <stdio.h>
#include "../../firmware/display/otter_native.c"
static struct flan_otter otter;
typedef bool view(struct flan_otter *,uint8_t *,unsigned dark,uint32_t t,const struct flan_duo *,uint32_t wall);
static view *const views[]={flan_otter_scene,flan_otter_side};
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
   water(&ctx,ref,dark,t,33+surface_x(t),89+surface_y(t),NULL,0);
   for(int x=0;x<8;x++)for(int y=95;y<144;y++)
    assert(fd_bit(p,x*160+159-y)==fd_bit(ref,x*160+159-y));
  }
 }
}
/* Both views, every event both ways (a visitor or a pup that shows only its head, or one that swims on
 * the surface), on one display and on a pair, before and after a crossing, and on past its end while a
 * dive's last rings are on the water. The last pass is a mother with nothing to eat, who leaves her pup
 * afloat for a dive. */
static void events(void){
 uint8_t p[1360];
 for(unsigned v=0;v<2;++v)for(unsigned way=0;way<16;++way){unsigned dark=way&1,start=way&2?1100:1000,pair=way>>2&1,crossed=way>>3;
  for(unsigned e=1;e<=EVENTS;++e){unsigned event=e<EVENTS?e:CARE;
   otter=(struct flan_otter){0};flan_otter_viewport(&otter,0,pair);assert(flan_otter_input(&otter,0,0,3,pair));
   otter.pet.crossings=crossed;begin(&otter.pet,event,start);otter.pet.catch=e<EVENTS;
   for(unsigned t=start;t<start+duration(event)+3000;t+=50)for(unsigned side=0;side<=pair;++side){
    flan_otter_viewport(&otter,side,pair);memset(p,dark?0:255,sizeof p);assert(views[v](&otter,p,dark,t,NULL,0));
    for(int x=0;x<68;++x)for(int y=0;y<28;++y)assert(fd_bit(p,x*160+159-y)==!dark);
   }
  }
 }
}
/* From the waterline: the dive is seen all the way, a key is one blow on the stone, and what one half
 * draws beside the seam goes on in the other. */
static unsigned below(const uint8_t *p){unsigned n=0;for(int x=10;x<58;++x)for(int y=96;y<142;++y)n+=!fd_bit(p,x*160+159-y);return n;}
static void waterline(void){
 uint8_t p[1360],q[1360];
 otter=(struct flan_otter){0};flan_otter_viewport(&otter,0,0);assert(flan_otter_input(&otter,0,0,3,false));
 memset(p,255,sizeof p);assert(flan_otter_side(&otter,p,0,1000,NULL,0));
 begin(&otter.pet,2,1000);otter.pet.catch=0;otter.cached=false;
 memset(q,255,sizeof q);assert(flan_otter_side(&otter,q,0,4000,NULL,0));
 assert(below(q)>below(p)+120);
 for(unsigned hits=0;hits<2;++hits)for(unsigned from=0;from<125;from+=25){
  unsigned blows=0;
  otter=(struct flan_otter){0};flan_otter_viewport(&otter,0,0);assert(flan_otter_input(&otter,0,hits,3,false));
  otter.pet.last_feed=1000;
  struct flan_otter idle=otter;assert(flan_otter_input(&otter,1000+from,!hits,3,false));
  for(unsigned t=from?1125:1000;t<1500;t+=125){
   memset(p,255,sizeof p);memset(q,255,sizeof q);
   assert(flan_otter_side(&otter,p,0,t,NULL,0)&&flan_otter_side(&idle,q,0,t,NULL,0));
   unsigned moved=0;for(int x=16;x<66;++x)for(int y=48;y<72;++y)moved+=fd_bit(p,x*160+159-y)!=fd_bit(q,x*160+159-y);
   blows+=moved>40;
  }
  assert(blows==1);
 }
 /* A window moved half a panel along shows the same picture the two halves do. */
 for(unsigned e=0;e<=EVENTS;++e)for(unsigned crossed=0;crossed<2;++crossed)for(unsigned t=1000;t<1000+NURSE_LEN;t+=375){
  uint8_t half[2][1360],moved[1360];
  otter=(struct flan_otter){0};flan_otter_viewport(&otter,0,1);assert(flan_otter_input(&otter,0,0,3,true));
  unsigned event=e<EVENTS?e:CARE;otter.pet.crossings=crossed;if(event)begin(&otter.pet,event,1000);otter.pet.catch=e<EVENTS;
  for(unsigned side=0;side<2;++side){flan_otter_viewport(&otter,side,1);memset(half[side],255,1360);assert(flan_otter_side(&otter,half[side],0,t,NULL,0));}
  otter.view_offset=34;memset(moved,255,sizeof moved);assert(flan_otter_side(&otter,moved,0,t,NULL,0));
  for(int x=0;x<68;++x)for(int y=28;y<160;++y)assert(fd_bit(moved,x*160+159-y)==fd_bit(half[(x+34)/68],(x+34)%68*160+159-y));
 }
}
int main(void){
 solo_turn();
 immersion();
 silhouette();
 for(unsigned stage=0;stage<4;++stage){otter=(struct flan_otter){0};flan_otter_viewport(&otter,0,1);unsigned seen=0;
  for(unsigned t=0;t<1200000;t+=125){tick(t,t/1000,stage);seen|=1u<<otter.projected.event;}
  assert((seen&(1u<<1))&&(seen&(1u<<2)));assert(otter.projected.meals>8&&otter.projected.crossings>8);
  if(stage>=2)assert(seen&(1u<<5));if(stage>=3)assert(seen&(1u<<4));
  unsigned meals=otter.projected.meals;tick(otter.projected.last+1,otter.projected.seen,stage==3?0:3);assert(otter.projected.meals==meals);
 }
 uint8_t p[1360];otter=(struct flan_otter){0};flan_otter_viewport(&otter,0,1);tick(0,0,2);assert(flan_otter_dive(&otter,1000));
 for(unsigned t=1000;t<10000;t+=50)for(unsigned side=0;side<2;++side){flan_otter_viewport(&otter,side,1);memset(p,0,sizeof p);assert(flan_otter_draw(&otter,p,1,t));}
 assert(otter.projected.event==2);assert(flan_otter_draw(&otter,p,1,10000));assert(otter.projected.catch&&otter.projected.crossings==1);
 events();
 waterline();
 /* A dive takes the body under: what stands in the water while it looks, and
  * again where it surfaces, is a head, and between them only an outline. */
 unsigned drawn[4];static const unsigned at[]={0,1500,4000,7300};
 otter=(struct flan_otter){0};flan_otter_viewport(&otter,0,0);assert(flan_otter_input(&otter,0,0,3,false));
 begin(&otter.pet,2,1000);otter.pet.catch=0;otter.cached=false;
 for(unsigned i=0;i<4;++i){memset(p,255,sizeof p);assert(flan_otter_draw(&otter,p,0,1000+at[i]));drawn[i]=ink(p);}
 for(unsigned i=1;i<4;++i)assert(drawn[0]>drawn[i]+400);
 assert(drawn[1]>drawn[2]&&drawn[3]>drawn[2]);
 puts("PASS: every age feeds/forages; growth adds visitors and pups; dive returns food in the opposite viewport; a dive leaves only a head, then an outline; all event frames of both views sanitized, both arrivals, solo and paired; the waterline view shows the dive, answers each key once and crosses the seam whole");
}
