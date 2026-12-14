/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "aquarium.c"
#include <assert.h>
#include <stdlib.h>
int main(void){
 for(int q=1;q<=256;++q)assert(fd_smooth(q)>=fd_smooth(q-1));
 /* Quiet admissions change only off-screen. A key and the next radio message
  * cannot resurrect a fish already excluded from its current crossing. */
 _Static_assert(sizeof(struct flan_duo)==76,"Admissions must use existing padding");
 struct flan_duo d={0};struct flan_sync m={0};flan_duo_apply(&d,&m);
 uint8_t previous=d.marine_mask;unsigned reduced=0;
 for(uint32_t t=25;t<=240000;t+=25){
  uint8_t mask=flan_aquarium_admit(d.marine_mask,d.last.ms,t,d.active_ms,true);
  assert(!((previous^mask)&~flan_aquarium_arrivals(t-25,t,true)));
  if(mask!=FLAN_SWIMMERS_ALL)++reduced;
  if(t%1000==0||t==60125){
   m.ms=t;if(t==60125)++m.hand[0];flan_duo_apply(&d,&m);
   assert(d.marine_mask==mask);
   if(t==60125)assert(d.feed_mask==mask);
   assert(flan_aquarium_admit(mask,t,t-1,d.active_ms,true)==mask);
  }
  previous=mask;
 }
 assert(reduced>4000);
 /* A coalesced receiver recovers the exact portion, including its original fish set. */
 for(unsigned gap=200;gap<=4000;gap+=200){
  struct flan_duo left={0},right={0};struct flan_sync message={0};
  flan_duo_apply(&left,&message);flan_duo_apply(&right,&message);
  message.ms=60000;message.hand[0]=1;flan_duo_apply(&left,&message);
  struct flan_feed authoritative=flan_feed_of(&left);
  message.ms+=gap;message.hand[0]=3;flan_duo_apply(&left,&message);flan_duo_apply(&right,&message);
  assert(left.fed_ms!=right.fed_ms);flan_feed_restore(&right,authoritative);
  assert(left.fed_ms==right.fed_ms&&left.fed==right.fed&&left.feed_mask==right.feed_mask);
  for(unsigned now=message.ms;now<100000;now+=125){for(unsigned fish=0;fish<2;++fish){
   struct meal a=meal(fish,now,now-left.fed_ms,34,145,1,1),b=meal(fish,now,now-right.fed_ms,34,145,1,1);
   assert(a.x==b.x&&a.y==b.y&&a.eaten==b.eaten);
  }}
  for(unsigned side=0;side<2;++side)for(unsigned dark=0;dark<2;++dark)for(unsigned now=message.ms;now<100000;now+=2000){
   uint8_t a[FLAN_FRAME_BYTES],b[FLAN_FRAME_BYTES];memset(a,0,sizeof a);memset(b,0,sizeof b);
   struct flan_input input={.side=side,.dark=dark,.battery=76};
   flan_aquarium_render(a,&input,now,now-left.fed_ms,FLAN_SWIMMERS_ALL,true,145,left.fed|(unsigned)left.feed_mask<<8);
   flan_aquarium_render(b,&input,now,now-right.fed_ms,FLAN_SWIMMERS_ALL,true,145,right.fed|(unsigned)right.feed_mask<<8);
   assert(!memcmp(a,b,sizeof a));
  }
 }
 for(int j=0;j<4;++j){int last=0;for(uint32_t t=0;t<33000;t+=125){int x,y;grain(34,t,j,FLAN_CONTENT_END,&x,&y);assert(y>=last);assert(y<=sand_top(FLAN_CONTENT_END,34+grain_x[j]));last=y;}assert(last>=133);}
 for(int bottom=145;bottom<=FLAN_CONTENT_END;bottom+=15){
 for(unsigned i=0;i<2;++i){unsigned start=i?7500:2000;struct meal previous=meal(i,start,0,34,bottom,0,1);assert(previous.bite>0);unsigned bite=previous.bite;
  for(unsigned age=125;age<=bite;age+=125){struct meal m=meal(i,start+age,age,34,bottom,0,1);assert(abs(m.x-previous.x)<=4);assert(abs(m.y-previous.y)<=4);assert(!m.eaten);previous=m;}
  struct meal m=meal(i,start+bite,bite,34,bottom,0,1);int x,y;grain(34,bite,i,bottom,&x,&y);assert(m.eaten);assert(m.x+(i==0?22:1)==x&&m.y+(i==0?8:6)==y);
  assert(meal(i,start+30000,30000,34,bottom,0,1).eaten);
 }
 /* A loop may wrap only outside the window; visible pursuit cannot teleport. */
 for(unsigned i=0;i<2;++i){struct meal old=meal(i,6000,0,34,bottom,0,1);
  for(unsigned a=125;a<16000;a+=125){struct meal m=meal(i,6000+a,a,34,bottom,0,1);
   if((old.x<68&&old.x+widths[i]>0)||(m.x<68&&m.x+widths[i]>0))assert(abs(m.x-old.x)<=6);
   old=m;
  }
 }
 /* Every feeding path advances head-first, including its departure after eating.
  * A portion behind a cruising fish must not pull its tail toward the grain. */
 unsigned meals=0;
 for(int pair=0;pair<2;++pair)for(unsigned i=0;i<2;++i)for(unsigned born=0;born<60000;born+=500){
  int food=pair?102:34;struct meal old=meal(i,born,0,food,bottom,pair,1);
  if(!old.bite)continue;
  ++meals;
  for(unsigned a=25;a<FLAN_FEED_MS;a+=25){
   struct meal m=meal(i,born+a,a,food,bottom,pair,1);
   int world=pair?FLAN_WORLD:68;
   bool visible=(old.x<world&&old.x+widths[i]>0)||(m.x<world&&m.x+widths[i]>0);
   if(visible){if((m.x-old.x)*m.facing<0)fprintf(stderr,"reverse pair=%d fish=%u born=%u age=%u old=%d x=%d chasing=%d bite=%u\n",pair,i,born,a,old.x,m.x,m.chasing,m.bite);assert((m.x-old.x)*m.facing>=0);assert(abs(m.x-old.x)<=2);}
   old=m;
  }
 }
 assert(meals>40);
 /* At the bite every scene pixel is covered, regardless of its old value.
  * Residents may disappear only while this opaque silhouette hides them. */
 for(int pair=0;pair<2;++pair)for(int side=0;side<2;++side)for(int dark=0;dark<2;++dark){
  uint8_t black[1360]={0},white[1360];memset(white,255,sizeof white);
  struct view v={.p=black,.ox=pair?flan_world_x(side):0,.top=28,.bottom=bottom,.ink=dark,.dark=dark};
  shark(&v,BITE_MS,pair);v.p=white;shark(&v,BITE_MS,pair);
  for(int y=28;y<bottom;++y)for(int x=0;x<68;++x){int bit=x*160+159-y;assert(fd_bit(black,bit)==fd_bit(white,bit));}
 }
 }
 puts("Food: sinking, pursuit, mouth contact; paired eco admits off-screen without key/message pop-in");
}
