#include "render.h"
#include "panoramas.h"
#include "otter_native.h"
#include <assert.h>
#include <stdio.h>
#include <string.h>
static unsigned checks;
#define CHECK(x) do{assert(x);++checks;}while(0)
static void inputs(struct flan_panorama *p,unsigned id,struct flan_otter *o,uint32_t t,unsigned serial){
 static const unsigned wpm[]={12,110,48,0,190,70};
 CHECK(flan_panorama_input(p,id,t,wpm[serial%6],serial%5!=3));
 CHECK(flan_otter_input(o,t,serial,serial%4,true));
}
static void same(struct flan_panorama *a,struct flan_panorama *b,unsigned id,struct flan_otter *x,struct flan_otter *y,uint32_t t){
 uint8_t pa[20],pb[20],oa[48],ob[48];
 CHECK(flan_panorama_checkpoint(a,id,pa)&&flan_panorama_checkpoint(b,id,pb));CHECK(!memcmp(pa,pb,20));
 CHECK(flan_panorama_time(a,id,t)==flan_panorama_time(b,id,t));
 CHECK(flan_otter_checkpoint(x,t,oa)&&flan_otter_checkpoint(y,t,ob));CHECK(!memcmp(oa,ob,48));
 struct flan_input s={.dark=1,.side=0};uint8_t p[1360],q[1360];
 for(unsigned side=0;side<2;++side)for(unsigned dark=0;dark<2;++dark){s.side=side;s.dark=dark;
  memset(p,dark?0:255,sizeof p);memset(q,dark?0:255,sizeof q);
  flan_panorama_draw(a,p,&s,id,t,300);flan_panorama_draw(b,q,&s,id,t,300);CHECK(!memcmp(p,q,sizeof p));
  flan_otter_viewport(x,side,x->pet.pair);flan_otter_viewport(y,side,y->pet.pair);
  memset(p,dark?0:255,sizeof p);memset(q,dark?0:255,sizeof q);
  CHECK(flan_otter_draw(x,p,dark,t)&&flan_otter_draw(y,q,dark,t));CHECK(!memcmp(p,q,sizeof p));
  memset(p,dark?0:255,sizeof p);memset(q,dark?0:255,sizeof q);
  CHECK(flan_otter_side(x,p,dark,t,NULL,0)&&flan_otter_side(y,q,dark,t,NULL,0));CHECK(!memcmp(p,q,sizeof p));
 }
}
static void alley_clock(void){
 struct flan_panorama p={0},restored={0};uint8_t before[20],after[20];
 CHECK(FLAN_ALLEY==29&&FLAN_DESIGN_COUNT==33&&flan_habitat_study(FLAN_ALLEY)==42);
 CHECK(flan_design_is_habitat(FLAN_ALLEY)&&!flan_design_is_game(FLAN_ALLEY));
 CHECK(sizeof p.clocks/sizeof p.clocks[0]==9);
 CHECK(flan_panorama_input(&p,36,0,20,true));CHECK(flan_panorama_input(&p,38,0,80,true));
 struct flan_panorama_clock canal=p.clocks[4],paradise=p.clocks[6];
 CHECK(flan_panorama_input(&p,42,0,50,true));CHECK(p.clocks[5].started);
 uint32_t phase=flan_panorama_time(&p,42,1200);
 CHECK(flan_panorama_input(&p,42,1200,110,true));CHECK(flan_panorama_time(&p,42,1200)==phase);
 CHECK(!memcmp(&canal,&p.clocks[4],sizeof canal)&&!memcmp(&paradise,&p.clocks[6],sizeof paradise));
 CHECK(flan_panorama_checkpoint(&p,42,before)&&before[1]==42);
 CHECK(!flan_panorama_import(&restored,38,before,sizeof before));
 CHECK(flan_panorama_import(&restored,42,before,sizeof before));
 CHECK(flan_panorama_time(&p,42,2000)==flan_panorama_time(&restored,42,2000));
 CHECK(flan_panorama_input(&p,42,2000,0,false)&&flan_panorama_input(&restored,42,2000,0,false));
 CHECK(flan_panorama_checkpoint(&p,42,before)&&flan_panorama_checkpoint(&restored,42,after));
 CHECK(!memcmp(before,after,sizeof before));
 CHECK(!flan_panorama_input(&restored,42,1999,255,true));
 CHECK(flan_panorama_checkpoint(&restored,42,after)&&!memcmp(before,after,sizeof before));
}
/* The ride has its own clock: its speed is also what the scene looks like, so a
 * restored half must agree on it, not only on the distance covered. */
static void ride_clock(void){
 struct flan_panorama p={0},restored={0};uint8_t before[20],after[20];
 CHECK(FLAN_RIDE==30&&flan_habitat_study(FLAN_RIDE)==43);
 CHECK(flan_design_is_habitat(FLAN_RIDE)&&!flan_design_is_game(FLAN_RIDE));
 CHECK(flan_panorama_input(&p,42,0,50,true));struct flan_panorama_clock alley=p.clocks[5];
 CHECK(flan_panorama_input(&p,43,0,0,false));CHECK(p.clocks[7].started&&p.clocks[7].target==96);
 CHECK(flan_panorama_input(&p,43,1000,255,true));CHECK(p.clocks[7].target==2048&&p.clocks[7].from==96);
 CHECK(!memcmp(&alley,&p.clocks[5],sizeof alley));
 CHECK(flan_panorama_checkpoint(&p,43,before)&&before[1]==43);
 CHECK(!flan_panorama_import(&restored,42,before,sizeof before));
 CHECK(flan_panorama_import(&restored,43,before,sizeof before));
 for(uint32_t t=1000;t<=6000;t+=250)CHECK(flan_panorama_time(&p,43,t)==flan_panorama_time(&restored,43,t));
 CHECK(flan_panorama_checkpoint(&restored,43,after)&&!memcmp(before,after,sizeof before));
}
/* A mixed pair must show the full solo composition on either physical side. */
static void solo_panels(void){
 static const unsigned ids[]={0,1,2,3,36,38};
 struct flan_panorama p={0};
 uint8_t a[1360],b[1360];
 for(unsigned k=0;k<sizeof(ids)/sizeof(*ids);k++){
  for(unsigned i=0;i<139;i++){
   uint32_t ms=i==138?10800000:i*2113;
   p.clocks[k==5?6:k]=(struct flan_panorama_clock){.phase=(uint64_t)ms*256,.started=true};
   unsigned id=ids[k];CHECK(flan_panorama_time(&p,id,0)==ms);
   struct flan_input s={.dark=i&1,.shared=1};
   memset(a,s.dark?0:255,sizeof a);memcpy(b,a,sizeof b);
   flan_panorama_draw(&p,a,&s,id,0,3000);
   s.side=1;flan_panorama_draw(&p,b,&s,id,0,3000);
   CHECK(!memcmp(a,b,sizeof a));
   CHECK(p.ox>=0&&p.ox<=68);
   if(id==0||id==3)CHECK(p.ox==0);
  }
 }
}
int main(void){
 solo_panels();
 alley_clock();ride_clock();
 static const unsigned studies[]={0,1,2,3,36,38,42,43,44},cadences[]={50,125,250};
 for(unsigned i=0;i<sizeof studies/sizeof *studies;++i)for(unsigned c=0;c<3;++c){
  struct flan_panorama a={0},b={0};struct flan_otter x={0},y={0};
  unsigned id=studies[i],serial=0;inputs(&a,id,&x,0,serial);inputs(&b,id,&y,0,serial);
  uint8_t art[1360];struct flan_input s={.dark=1};
  for(uint32_t t=25;t<=90000;t+=25){
   /* Events are stamped independently of both drawing schedules. */
   if(t%2125==0){++serial;inputs(&a,id,&x,t,serial);inputs(&b,id,&y,t,serial);}
   if(t%50==0){flan_panorama_draw(&a,art,&s,id,t,0);CHECK(flan_otter_draw(&x,art,1,t));}
   if(t%cadences[c]==0){flan_panorama_draw(&b,art,&s,id,t,0);CHECK(flan_otter_draw(&y,art,1,t));}
   if(t%5000==0)same(&a,&b,id,&x,&y,t);
  }
 }
 /* The new velocity applies after its event, not to the time that preceded it. */
 struct flan_panorama p={0};CHECK(flan_panorama_input(&p,2,0,10,true));
 uint32_t before=flan_panorama_time(&p,2,1200);CHECK(flan_panorama_input(&p,2,1200,180,true));
 CHECK(flan_panorama_time(&p,2,1200)==before);
 for(unsigned t=1200;t<6000;++t)CHECK(flan_panorama_time(&p,2,t+1)>=flan_panorama_time(&p,2,t));
 /* Draw predictions do not discard chronological input delivered 350 ms late. */
 struct flan_panorama a={0},b={0};struct flan_otter x={0},y={0};inputs(&a,2,&x,0,0);inputs(&b,2,&y,0,0);
 inputs(&a,2,&x,8300,1);uint8_t frame[1360];struct flan_input s={.dark=1};
 flan_panorama_draw(&b,frame,&s,2,8650,0);CHECK(flan_otter_draw(&y,frame,1,8650));
 inputs(&b,2,&y,8300,1);same(&a,&b,2,&x,&y,8700);
 /* A join imports one canonical snapshot; viewport/theme and growth are external. */
 uint8_t pc[20],oc[48];CHECK(flan_panorama_checkpoint(&a,2,pc));CHECK(flan_otter_checkpoint(&x,24000,oc));
 b=(struct flan_panorama){0};y=(struct flan_otter){0};CHECK(flan_panorama_import(&b,2,pc,sizeof pc));CHECK(flan_otter_import(&y,oc,sizeof oc));
 /* Snapshot anchors may differ, but sampled world and pixels must agree. */
 CHECK(flan_panorama_time(&a,2,25500)==flan_panorama_time(&b,2,25500));
 CHECK(flan_otter_checkpoint(&x,25500,oc));uint8_t other[48];CHECK(flan_otter_checkpoint(&y,25500,other));CHECK(!memcmp(oc,other,48));
 inputs(&a,2,&x,26025,2);inputs(&b,2,&y,26025,2);same(&a,&b,2,&x,&y,28000);
 /* Corrupt, wrong-study, truncated and stale updates are rejected atomically. */
 CHECK(flan_panorama_checkpoint(&b,2,pc));struct flan_panorama saved=b;
 CHECK(!flan_panorama_import(&b,1,pc,sizeof pc));CHECK(!memcmp(&b,&saved,sizeof b));
 pc[19]=255;CHECK(!flan_panorama_import(&b,2,pc,sizeof pc));CHECK(!memcmp(&b,&saved,sizeof b));
 struct flan_otter kept=y;oc[2]=255;CHECK(!flan_otter_import(&y,oc,sizeof oc));CHECK(!memcmp(&y,&kept,sizeof y));
 CHECK(!flan_otter_import(&y,other,sizeof other-1));CHECK(!memcmp(&y,&kept,sizeof y));
 CHECK(!flan_otter_input(&y,26000,99,3,true));CHECK(!memcmp(&y,&kept,sizeof y));
 CHECK(!flan_panorama_input(&b,2,26000,1,true));CHECK(!memcmp(&b,&saved,sizeof b));
 /* A rejected long replay cannot partially consume the PRNG or meal history. */
 kept=y;CHECK(!flan_otter_input(&y,UINT32_C(86400000),99,3,true));CHECK(!memcmp(&y,&kept,sizeof y));
 /* First key after an hour, received after the peer has drawn ahead. */
 x=(struct flan_otter){0};y=x;CHECK(flan_otter_input(&x,0,0,2,true));CHECK(flan_otter_input(&y,0,0,2,true));
 bool delivered=false;
 for(uint32_t t=250;t<=3600000;t+=250){
  if(!delivered&&t>=3599650){CHECK(flan_otter_input(&x,3599650,1,2,true));delivered=true;}
  CHECK(flan_otter_checkpoint(&x,t,oc));CHECK(flan_otter_checkpoint(&y,t,other));
 }
 CHECK(flan_otter_input(&y,3599650,1,2,true));CHECK(flan_otter_checkpoint(&x,3600200,oc));CHECK(flan_otter_checkpoint(&y,3600200,other));CHECK(!memcmp(oc,other,48));
 /* Counter wrap and an unchanged heartbeat each have one unambiguous effect. */
 CHECK(flan_otter_input(&x,3600300,65535,2,true));CHECK(flan_otter_input(&x,3600400,0,2,true));CHECK(x.pet.ripple==3600400);
 kept=x;CHECK(flan_otter_input(&x,3600500,0,2,true));CHECK(!memcmp(&x,&kept,sizeof x));
 /* Solo does not invent crossings; importing the same world retains that mode. A key a second keeps
  * her foraging: idle, she would sleep. */
 x=(struct flan_otter){0};y=x;CHECK(flan_otter_input(&x,0,0,2,false));CHECK(flan_otter_input(&y,0,0,2,false));
 for(unsigned t=0;t<90000;t+=50){if(t%1000==0){CHECK(flan_otter_input(&x,t,t/1000,2,false));CHECK(flan_otter_input(&y,t,t/1000,2,false));}CHECK(flan_otter_checkpoint(&x,t,oc));if(t%250==0)CHECK(flan_otter_checkpoint(&y,t,other));}
 CHECK(flan_otter_checkpoint(&y,89950,other));CHECK(!memcmp(oc,other,48));CHECK(x.projected.crossings==0&&x.projected.meals>1);
 CHECK(flan_otter_import(&y,oc,48));CHECK(!y.pet.pair);
 /* Millisecond wrap is a forward interval; never infer a giant negative seek. */
 a=(struct flan_panorama){0};b=a;x=(struct flan_otter){0};y=x;
 uint32_t origin=UINT32_MAX-6000;inputs(&a,3,&x,origin,0);inputs(&b,3,&y,origin,0);
 for(unsigned dt=125;dt<14000;dt+=125){uint32_t t=origin+dt;if(dt%2125==0){inputs(&a,3,&x,t,dt/2125);inputs(&b,3,&y,t,dt/2125);}if(dt%250==0)CHECK(flan_otter_draw(&x,frame,1,t));CHECK(flan_otter_draw(&y,frame,1,t));}
 same(&a,&b,3,&x,&y,origin+14000);
 for(unsigned id=42;id<=44;++id){
  unsigned last=0;
  for(unsigned rate=0;rate<=160;rate+=20){
   struct flan_panorama p={0};CHECK(flan_panorama_input(&p,id,0,rate,true));
   unsigned travel=flan_panorama_time(&p,id,2000)-flan_panorama_time(&p,id,1000);
   CHECK(travel>=last);last=travel;
   if(rate==120&&id!=43)CHECK(travel>=11000);
  }
  CHECK(last==(id==43?8000:14000));
 }
 printf("PASS %u timeline checks; panorama=%zu otter=%zu mesh=%zu; snapshots20/48 B\n",checks,sizeof a,sizeof x,sizeof(struct flan_mesh));
}
