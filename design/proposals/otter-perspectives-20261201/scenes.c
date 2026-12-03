/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "drawing.h"
#include "sprites.h"
#include "growth.h"
#include <stdint.h>
#include <stdlib.h>

/* Temporary art studies. Stage 2 previews exploration; stage 3 adds care. Drawing never writes storage. */
/* One world, two clipped viewports; the animal is never duplicated in a combo. */
static int view_offset,view_width=68;
void otter_lateral_viewport(unsigned side,unsigned pair){view_offset=pair?side*68:0;view_width=pair?136:68;}
static void world_pixel(uint8_t *p,int x,int y,int c){fd_pixel(p,x-view_offset,y,c);}
static void world_stroke(uint8_t *p,int x,int y,int X,int Y,int c){fd_stroke(p,x-view_offset,y,X-view_offset,Y,c);}
static void world_circle(uint8_t *p,int x,int y,int r,int c){fd_circle(p,x-view_offset,y,r,c);}
#define fd_pixel world_pixel
#define fd_stroke world_stroke
#define fd_circle world_circle
static unsigned preview_stage=2;
static struct otter_growth growth;
void otter_growth_restore(uint32_t age,uint32_t active){growth=(struct otter_growth){age,active>age?age:active};}
void otter_growth_tick(uint32_t elapsed,uint32_t active){otter_grow(&growth,elapsed,active);}
uint32_t otter_growth_age(void){return growth.seconds;}
uint32_t otter_growth_active(void){return growth.active_seconds;}
unsigned otter_growth_stage(void){return otter_stage(&growth);}
unsigned otter_current_stage(void){return preview_stage==255?otter_stage(&growth):preview_stage;}
struct repertoire { uint32_t next,started,last,seed;uint8_t event,previous,ready,crossings,facing; };
static struct repertoire repertoire[5];
void otter_preview_dive(unsigned kind,uint32_t t){
 if(kind!=0&&kind!=1&&kind!=2)return;
 preview_stage=2;
 struct repertoire *r=&repertoire[kind];
 if(!r->ready)*r=(struct repertoire){.seed=(0xa721u+kind*31u)|1u,.ready=1};
 r->started=r->last=t;r->event=2;
}
void otter_preview_care(uint32_t t){preview_stage=3;for(unsigned i=0;i<2;++i)repertoire[i]=(struct repertoire){.started=t,.last=t,.seed=0xa721u,.event=4,.ready=1};}
static unsigned choose(struct repertoire *r){r->seed^=r->seed<<13;r->seed^=r->seed>>17;r->seed^=r->seed<<5;return r->seed;}
static unsigned event_duration(unsigned event){return event==1?5000:event==2?12500:event==3?6000:18000;}
static unsigned event_choices(unsigned kind,unsigned stage,unsigned out[4]){
 unsigned n=0;out[n++]=3;
 if(kind<2&&stage)out[n++]=1;
 if((kind==0||kind==1||kind==2||kind==3)&&(stage>=2||kind==3))out[n++]=2;
 if((kind<=1&&stage>=3)||kind==4)out[n++]=4;
 return n;
}
static unsigned otter_event(unsigned kind,unsigned stage,uint32_t t,uint32_t *age){
 struct repertoire *r=&repertoire[kind];
 if(!r->ready||t<r->last){*r=(struct repertoire){.next=t+16000,.seed=(0xa721u+kind*31u+growth.seconds*2654435761u)|1u,.ready=1};}
 r->last=t;
 if(r->event&&t-r->started>=event_duration(r->event)){if(r->event==2&&view_width==136)r->crossings++;r->previous=r->event;r->event=0;r->next=t+21000+choose(r)%32000;}
 if(!r->event&&t>=r->next){
  unsigned candidates[4],count=event_choices(kind,stage,candidates);
  unsigned n=choose(r)%count;r->event=(uint8_t)candidates[n];
  if(count>1&&r->event==r->previous)r->event=(uint8_t)candidates[(n+1)%count];
  r->started=t;
 }
 *age=t-r->started;return r->event;
}
struct interaction { uint32_t last,hit,last_feed; unsigned seen; uint8_t ripple,fed; };
static struct interaction interaction[5];
static int water_clip=144;
void otter_preview_stage(unsigned stage){unsigned value=stage>3?255:stage;if(value!=preview_stage)for(unsigned i=0;i<5;++i)repertoire[i].ready=0;preview_stage=value;}
static int sinpx(unsigned t,int amplitude){int v=fd_sin((int)t)*amplitude;return v>=0?(v+128)/256:-(-v+128)/256;}
static int smooth(int q){q=fd_clamp(q,0,256);return q*q*(768-2*q)/65536;}
static const uint8_t thresholds[]={0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5};
static void sprite(uint8_t *p,const uint8_t *data,int w,int h,int bytes,int cx,int cy,int dark,int depth,int frame_center,int mirror){
 int mx=frame_center?(frame_center&255)-1:(w-1)/2,my=frame_center?(frame_center>>8)-1:(h-1)/2;
 int ox=cx-mx,oy=cy-my;
 for(int y=-1;y<=h;++y)for(int x=-1;x<=w;++x){
  int dx=(mirror?w-1-x:x)+ox,dy=y+oy;if(dy<29||dy>=water_clip||dx<view_offset||dx>=view_offset+68)continue;
  if(depth&&thresholds[(y&3)*4+(x&3)]<depth)continue;
  int covered=x>=0&&x<w&&y>=0&&y<h&&fd_bit(data+bytes,y*w+x),outline=0;
  if(dark&&!covered){const int dir[4][2]={{-1,0},{1,0},{0,-1},{0,1}};for(int k=0;k<4;++k){int xx=x+dir[k][0],yy=y+dir[k][1];if(xx>=0&&xx<w&&yy>=0&&yy<h&&fd_bit(data+bytes,yy*w+xx)){outline=1;break;}}}
  if(covered||outline)fd_pixel(p,dx,dy,outline||fd_bit(data,y*w+x));
 }
}
static void ripples(uint8_t *p,uint32_t t,int dark,int cx,int cy,int wide){
 for(int k=0;k<3;++k){unsigned q=(t/20u+k*85u)%256u;int r=wide+(int)q*11/256;
  for(int a=0;a<256;++a)if(q>12&&q<238&&(a/13+k)%4==0&&(q<200||a%3==0)){int x=cx+sinpx(a,r),y=cy+sinpx(a+64,r/4);if(y>29&&y<143)fd_pixel(p,x,y,dark);}}
}
static unsigned feeding_frame(unsigned age){
 if(age<1000)return 2;if(age<1250)return 0;if(age<2100)return 2;
 if(age<2400)return 3;if(age<3500)return 4;return 5;
}
static void lateral_body(uint8_t *p,unsigned f,int cx,int cy,int angle,int dark,int mirror,int turn,int depth){
 const uint8_t *a=otter_lateral[f];int sn=fd_sin(angle),cs=fd_sin(angle+64);
 for(int y=29;y<144;++y)for(int x=view_offset;x<view_offset+68;++x){
  int dx=(x-cx)*256/turn;
  int sx=29+((dx*cs+(y-cy)*sn+128)>>8),sy=15+((-dx*sn+(y-cy)*cs+128)>>8);
  if(mirror)sx=59-sx;
  if(depth&&thresholds[(y&3)*4+(x&3)]<depth)continue;
  int covered=sx>=0&&sx<60&&sy>=0&&sy<31&&fd_bit(a+OTTER_LATERAL_N,sy*60+sx),edge=0;
  if(dark&&!covered){const int d[4][2]={{0,1},{0,-1},{1,0},{-1,0}};for(int i=0;i<4;++i){int xx=sx+d[i][0],yy=sy+d[i][1];if(xx>=0&&xx<60&&yy>=0&&yy<31)edge|=fd_bit(a+OTTER_LATERAL_N,yy*60+xx);}}
  if(covered||edge)fd_pixel(p,x,y,edge||fd_bit(a,sy*60+sx));
 }
}
void otter_perspective(uint8_t *p,unsigned kind,unsigned dark,uint32_t t,unsigned hits){
#ifdef FLAN_STUDIES_LIBRARY
 /* Archived perspectives are not part of the active browser/native module. */
 if(kind!=1)return;
#endif
 water_clip=144;
 unsigned stage=preview_stage==255?otter_stage(&growth):preview_stage;
 uint32_t event_age;unsigned event=otter_event(kind,stage,t,&event_age);
 int cx=34+sinpx(t/190u,kind==1?1:3),cy=85+sinpx(t/130u,1);
 int diving=event==2;
 struct interaction *action=&interaction[kind];
 if(t<action->last||hits<action->seen)*action=(struct interaction){0};
 if(hits>action->seen){
  if(!action->ripple||t-action->hit>=600){action->hit=t;action->ripple=1;}
  if(kind<2&&stage&&(event==0||event==3)&&(!action->fed||t-action->last_feed>=22000)){
   struct repertoire *r=&repertoire[kind];r->event=1;r->started=t;event=1;event_age=0;
  }
 }
 action->seen=hits;action->last=t;
 if(event==1){action->last_feed=repertoire[kind].started;action->fed=1;}
 unsigned eat_age=event==1?event_age:UINT32_MAX;
 /* New keys cannot restart a feeding action or dive already under way. */
 if(kind!=1)ripples(p,t,dark,34,116,17);
 for(int i=0;i<7;++i){int x=((i*29-(int)(t/(kind==3?150u:700u)))%92+92)%92-12,y=kind==3?28+((i*19-(int)(t/110u))%116+116)%116:36+i*14+sinpx(t/140u+i*19,1);if(y<140&&(kind!=1||y>112)){fd_stroke(p,x,y,x+3,y,dark);fd_pixel(p,x+4,y+1,dark);}}
 if(kind!=1&&action->ripple&&t-action->hit<600)ripples(p,(t-action->hit)*7u+300,dark,cx,kind==1?103:109,7);
 if(kind==0&&stage>=3&&event==4){
  /* Keep the original adult's identity. The pup is a separate authored character. */
  unsigned pose=event_age<5000?0:event_age<8500?1:event_age<12000?2:3;
  int q=event_age<2000?smooth((int)event_age*256/2000):event_age>16000?256-smooth((int)(event_age-16000)*256/2000):256;
  sprite(p,otter_reference[event_age%7300u>7070u?1:0],OTTER_REFERENCE_W,OTTER_REFERENCE_H,OTTER_REFERENCE_N,cx,cy,dark,0,0,0);
  int px=84+(cx+2-84)*q/256,py=105+(cy+1-105)*q/256;
  sprite(p,otter_pup[pose],OTTER_PUP_W,OTTER_PUP_H,OTTER_PUP_N,px,py,dark,0,0,event_age>16000);
  return;
 }
 if(kind==4){
  unsigned pose=event==3?2:event==4?(event_age<10000?3:2):(t%7300u>7070u?1:0);
  if(action->ripple&&t-action->hit<1600)pose=2;
  sprite(p,otter_family[pose],OTTER_FAMILY_W,OTTER_FAMILY_H,OTTER_FAMILY_N,cx,85+sinpx(t/160u,1),dark,0,0,0);return;
 }
 if(kind==1){
  /* Water occupies the frame; slow swells move through it independently of the animal. */
  for(int x=view_offset;x<view_offset+68;++x){int coast=47+sinpx(x*3,2);if(x%23<17)fd_pixel(p,x,coast,dark);}
  /* Perspective compresses distant ripples; each highlight rides its own small swell. */
  static const int marks[][3]={{4,56,2},{38,59,3},{22,66,3},{57,71,4},{7,78,5},{43,81,4},{19,96,6},{54,105,7},{3,114,8},{34,121,9},{58,134,10}};
  for(unsigned i=0;i<(view_width==136?22:11);++i){unsigned k=i%11;int y=marks[k][1],w=marks[k][2],period=7100+(int)i*1130;
   int phase=(int)(t%period)*256/period,x=marks[k][0]+(i/11)*68+sinpx(phase,w/2),rise=sinpx(phase+i*33,1);
   int span=w+sinpx(phase+64,2);for(int k=0;k<span;++k){int yy=y+rise+sinpx(k*11+phase,1);fd_pixel(p,x+k,yy,dark);}
  }
  unsigned f=0;
  if(eat_age<5000&&stage)f=eat_age<700?1:eat_age<880?2:eat_age<1300?1:eat_age<1480?2:eat_age<1900?1:eat_age<2080?2:eat_age<3600?3:0;
  if(event==3&&event_age>1200&&event_age<2100)f=3;
  int anchor=view_width==136&&(repertoire[kind].crossings&1)?102:34;
  cx=anchor+sinpx((t%12700u)*256u/12700u,2);
  int turn=256,depth=0;
  int float_y=86+sinpx((t%7400u)*256u/7400u,2),angle=0,contact=float_y+9;
  if(diving){
   int dir=anchor<68?1:-1;
   if(view_width==136&&event_age<1800){unsigned a=event_age;turn=a<900?256-(int)a*192/900:64+(int)(a-900)*192/900;}
   if(event_age>=900)repertoire[kind].facing=dir<0;
   if(view_width==136){int q=smooth(fd_clamp(((int)event_age-1500)*256/9500,0,256));cx+=(anchor<68?68:-68)*q/256;}
   static const struct {unsigned ms;int y,a,x;} path[]={{0,0,0,0},{1500,4,18,0},{3300,20,38,1},{6500,28,18,0},{8500,25,-22,0},{10500,5,-12,0},{12500,0,0,0}};
   for(unsigned i=1;i<sizeof(path)/sizeof(*path);++i)if(event_age<path[i].ms){int q=smooth((int)(event_age-path[i-1].ms)*256/(path[i].ms-path[i-1].ms));
    float_y+=path[i-1].y+(path[i].y-path[i-1].y)*q/256;angle+=(path[i-1].a+(path[i].a-path[i-1].a)*q/256)*dir;cx+=(path[i-1].x+(path[i].x-path[i-1].x)*q/256)*dir;break;
   }
   depth=event_age<2500?(int)event_age*4/2500:event_age>10000?fd_clamp((12500-(int)event_age)*4/2500,0,4):4;
   f=event_age>1500&&event_age<10500?(event_age/650%2?1:0):0;
  }
  if(action->ripple&&t-action->hit<600)ripples(p,(t-action->hit)*7u+300,dark,cx,contact+1,7);
  if(diving&&(event_age<3000||event_age>9700))ripples(p,event_age,dark,anchor+1+(event_age>9700&&view_width==136?(anchor<68?68:-68):0),97,17);
  lateral_body(p,f,cx,float_y,angle,dark,repertoire[kind].facing,turn,depth);
  if(!diving){
   /* Attached, sparse reflection. Its drift is a refraction, not a second moving body. */
   for(int row=0;row<3;++row){int y=contact+2+row*3,shift=sinpx(t/75u+row*31,1);
    for(int x=view_offset+8;x<view_offset+60;++x){int sy=contact-2-row*3,bit=(x-view_offset)*160+159-sy;
     if((x+row*7)%19<5&&fd_bit(p,bit)==!!dark)fd_pixel(p,x+shift,y,dark);
    }
   }
   /* Water laps across the underside at two short contact points. */
   for(int k=0;k<2;++k){int x=cx+(k?18:-16),y=contact+sinpx(t/90u+k*41,1);fd_stroke(p,x-4,y,x+3,y,dark);}
  }else{
   for(int i=0;i<3;++i){int age=(int)event_age-2300-i*700;if(age>=0&&age<2200){int y=112-age/100;if(y>96)fd_circle(p,anchor+15-i*4,y,1,dark);}}
  }
  if(event==4&&stage>=3){
   /* A separate pup joins the adult only after the two-day bond stage. */
   int q=event_age<4000?smooth((int)event_age*256/4000):event_age>14000?256-smooth((int)(event_age-14000)*256/4000):256;
   int entry=anchor<68?view_width+18:-18;int px=entry+(cx-6-entry)*q/256,py=104+(float_y-1-104)*q/256;
   sprite(p,otter_pup[event_age<6000?0:event_age<11000?1:2],OTTER_PUP_W,OTTER_PUP_H,OTTER_PUP_N,px,py,dark,0,0,0);
  }
  /* A solitary fish uses one forward course and appears only on some visits. */
  unsigned visit=((t/(200u*(view_width+42u)))*1103515245u+12345u)>>16;
  int fish=(int)((t/200u)%(view_width+42u))-22,y=130+(int)(visit%4)+sinpx(t/180u,1);
  if(visit%3==0&&fish>-6&&fish<view_width+6){fd_stroke(p,fish-3,y,fish+3,y,dark);fd_pixel(p,fish+2,y-1,dark);fd_pixel(p,fish-5,y-1,dark);fd_pixel(p,fish-5,y+1,dark);}
  return;
 }
 if(kind==0&&!diving){
  unsigned f=eat_age<5000&&stage?feeding_frame(eat_age):(event==3?5:t%7300u>7070u?1:0);
  sprite(p,otter_reference[f],OTTER_REFERENCE_W,OTTER_REFERENCE_H,OTTER_REFERENCE_N,cx,cy,dark,0,0,0);return;
 }
 if((kind==2||kind==3)&&!diving){
  unsigned f=event==3&&event_age>1000&&event_age<3600?1:0;
  sprite(p,otter_quarter[f],OTTER_QUARTER_W,OTTER_QUARTER_H,OTTER_QUARTER_N,cx,cy,dark,0,otter_quarter_center[f],0);return;
 }
 /* Follow camera retains a whole animal while the water travels around it. */
 unsigned dive_phase=event_age;
 unsigned f;int depth=0;
 if(kind==0){
  if(dive_phase<3000){unsigned pose=dive_phase<1400?0:1;depth=dive_phase<1400?0:(int)(dive_phase-1400)*16/1600;
   sprite(p,otter_dive[pose],OTTER_DIVE_W,OTTER_DIVE_H,OTTER_DIVE_N,cx,cy+smooth((int)dive_phase*256/3000)*8/256,dark,depth,otter_dive_center[pose],0);
  }else if(dive_phase>=8000&&dive_phase<10100){unsigned age=dive_phase-8000;f=age<1100?2:3;
   sprite(p,otter_dive[f],OTTER_DIVE_W,OTTER_DIVE_H,OTTER_DIVE_N,cx,86,dark,age<350?16-(int)age*16/350:0,otter_dive_center[f],0);
  }else if(dive_phase>=10100){int q=smooth((int)(dive_phase-10100)*256/2400);water_clip=105+39*q/256;
   sprite(p,otter_reference[5],OTTER_REFERENCE_W,OTTER_REFERENCE_H,OTTER_REFERENCE_N,cx,cy+28*(256-q)/256,dark,0,0,0);
  }
  if(dive_phase>1400&&dive_phase<10100)for(int i=0;i<3;++i)fd_circle(p,cx-9+i*9,102-(int)((t+i*700u)%2200u)/50,1,dark);
  return;
 }
 if(dive_phase<1800){f=2;int q=smooth((int)dive_phase*256/1800);cy+=q*7/256;}
 else if(dive_phase<8200){f=3;cy+=6+sinpx((dive_phase-1800)/110u,5);cx+=sinpx((dive_phase-1800)/160u,3);
  if(dive_phase>7400)depth=(int)(dive_phase-7400)*16/800;
 }else if(dive_phase<10500){
  unsigned age=dive_phase-8200;int q=smooth((int)age*256/2300);water_clip=95+49*q/256;
  sprite(p,otter_quarter[0],OTTER_QUARTER_W,OTTER_QUARTER_H,OTTER_QUARTER_N,cx-11*(256-q)/256,cy+21*(256-q)/256,dark,age<400?16-(int)age*16/400:0,otter_quarter_center[0],0);
  ripples(p,t,dark,cx,106,20);return;
 }else{f=0;cy=85+sinpx(t/130u,1);}
 sprite(p,otter_quarter[f],OTTER_QUARTER_W,OTTER_QUARTER_H,OTTER_QUARTER_N,cx,cy,dark,depth,otter_quarter_center[f],0);
 if(dive_phase<8200){for(int i=0;i<3;++i){int y=115-(int)((t+i*700u)%3700u)/60;fd_circle(p,17+i*13+sinpx(t/90u+i*40,2),y,1,dark);}}
}
