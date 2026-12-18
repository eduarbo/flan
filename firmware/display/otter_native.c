/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "otter_native.h"
#include "drawing.h"
#include "../../design/proposals/otter-native-20261130/feeding-poses.h"
#include "../../design/proposals/otter-native-20261130/behavior-poses.h"
#include "../../design/proposals/otter-native-20261130/care-poses.h"
#include "../../design/proposals/otter-native-20261130/peek-poses.h"
#include "../../design/proposals/otter-native-20261130/pup-poses.h"
#include "../../design/proposals/otter-native-20261130/side-poses.h"
#include "packed/feeding-poses.h"
#include "packed/behavior-poses.h"
#include "packed/pup-poses.h"
#include "packed/side-poses.h"
/* Brown pelicans of the coast, shared with the panoramas. */
#include "../../design/proposals/panoramas-20261130/acts-art.h"
#include <stdlib.h>
static void world_pixel(struct flan_otter *ctx,uint8_t *p,int x,int y,int c){fd_pixel(p,x-ctx->view_offset,y,c);}
static void world_stroke(struct flan_otter *ctx,uint8_t *p,int x,int y,int X,int Y,int c){fd_stroke(p,x-ctx->view_offset,y,X-ctx->view_offset,Y,c);}
static void world_circle(struct flan_otter *ctx,uint8_t *p,int x,int y,int r,int c){fd_circle(p,x-ctx->view_offset,y,r,c);}
static int motion(int phase,int amount){int q=fd_sin(phase)*amount;return (q+(q<0?-128:128))/256;}
/* Frames 8..15 feed, 16..19 swim and 20..25 care. A care pose is the feeding
 * adult with only its chest band redrawn and, asleep, the eyelids of the feeding
 * pose that has them closed: the animal that takes the pup is the one that ate.
 * Frames 26..28 stand in the water: the same head, looking or with its eyes
 * shut, and a visitor's swimming head, each on a short neck and nothing below. */
enum { STANDS=26, STANDS_BLINK, STANDS_VISITOR };
/* An atlas keeps each different row once; a pose lists the rows of its ink, then those of its coverage. */
static int adult_bit(const uint8_t *pose,int x,int row){return fd_bit(feeding_rows[pose[row]],x);}
static int swim_bit(const uint8_t *pose,int x,int row){return fd_bit(behavior_rows[pose[row]],x);}
/* Asleep: the float with its eyes shut and a kelp blade across the belly, its ends in the water on either
 * side. (Seen from above her paws over her eyes would only blot the face; the waterline view shows them.) */
enum { SLEEPS=7 };
/* What she does, one at a time. Between them she floats. Asleep she is wrapped in kelp (from the waterline,
 * her paws over her eyes); a roll turns her over in the water to rinse her fur, after a meal or when she is lively. */
enum { FLOAT, FEED, DIVE, GROOM, CARE, VISIT, SLEEP, ROLL, EVENTS };
static int texel(unsigned f,int x,int y,int coverage){
 if(f==SLEEPS){
  int b=y-37-(x-20)/5;
  if(b>=-1&&b<=2&&x>0&&x<47)return coverage||!(b==0||b==1||(b<0&&x%5==0));
  f=14;
 }
 if(f>=STANDS){
  if(y>=PEEK_TOP+PEEK_ROWS)return 0;
  if(y>=PEEK_TOP)return fd_bit(peek_necks[f==STANDS_VISITOR]+(coverage?PEEK_N:0),(y-PEEK_TOP)*FEEDING_W+x);
  if(f==STANDS_VISITOR)return swim_bit(behavior_poses[0],x,y+(coverage?BEHAVIOR_H:0));
  return adult_bit(feeding_poses[f==STANDS_BLINK?6:0],x,y+(coverage?FEEDING_H:0));
 }
 if(f>=20){
  if(y>=CARE_TOP&&y<CARE_TOP+CARE_ROWS)return adult_bit(care_poses[f-20],x,y-CARE_TOP+(coverage?CARE_ROWS:0));
  return adult_bit(feeding_poses[y<CARE_TOP?care_head[f-20]:0],x,y+(coverage?FEEDING_H:0));
 }
 if(f>=16)return swim_bit(behavior_poses[f-16],x,y+(coverage?BEHAVIOR_H:0));
 return adult_bit(feeding_poses[f-8],x,y+(coverage?FEEDING_H:0));
}
/* Rigid inverse mapping keeps the ink and coverage registered while the body
 * rolls. A waterline crops surface art below the ripples and submerged
 * art above them. DRY disables this crop.
 * From the pose's own row `sunk` down the body is under it: a wet edge, a
 * sparse shadow for a few rows, then nothing. SHADOW leaves the whole animal
 * as a fine silhouette with only a little of the coat visible through it. */
enum { DRY=255, SHADOW=-64 };
static void pose(struct flan_otter *ctx,uint8_t *p,unsigned f,int cx,int cy,unsigned dark,int scale,int angle,int line,int sunk){
 int swim=f>=16&&f<20,w=swim?BEHAVIOR_W:FEEDING_W,h=swim?BEHAVIOR_H:FEEDING_H;
 int mx=w/2,my=h/2;
 int sn=fd_sin(angle),cs=fd_sin(angle+64),inv=65536/scale;
 int top=sunk==SHADOW&&line!=DRY?line+1:29,bottom=sunk==SHADOW?143:line;
 for(int py=top;py<144&&py<=bottom;++py)for(int px=ctx->view_offset;px<ctx->view_offset+68;++px){
  int dx=(px-cx)*(ctx->mirrored?-1:1),dy=py-cy;

  int x=mx+(((dx*cs+dy*sn)*inv/256+128)>>8),y=my+(((-dx*sn+dy*cs)*inv/256+128)>>8);
  /* Articulation in source space keeps the face rigid, bends the spine and alternates hind strokes. */
  int beat=(int)(ctx->pose_time%1200)*256/1200;
  if(y>my+10){int strength=(y-my-10)*256/28;x-=motion(beat+(y-my)*3,ctx->swimming?3:1)*strength/256;}
  if(y>my+14&&y<my+28){int side=x<mx?-1:1;y-=motion(beat+side*64,ctx->swimming?3:2);}
  if(f<STANDS&&y>my-8&&y<my+12&&abs(x-mx)<12)y-=motion((int)(ctx->pose_time%2800)*256/2800,1);
  int inside=x>=0&&x<w&&y>=0&&y<h&&texel(f,x,y,1),edge=0;
  if((dark||sunk==SHADOW)&&!inside&&x>=-1&&x<=w&&y>=-1&&y<=h){const int d[4][2]={{0,1},{0,-1},{1,0},{-1,0}};for(int k=0;k<4;++k){int X=x+d[k][0],Y=y+d[k][1];if(X>=0&&X<w&&Y>=0&&Y<h)edge|=texel(f,X,Y,1);}}
  static const uint8_t dissolve[16]={0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5};
  if(sunk==SHADOW){
   if(edge)world_pixel(ctx,p,px,py,!dark);
   if(inside){
    int rim=x<2||x+2>=w||y<2||y+2>=h||!texel(f,x-2,y,1)||!texel(f,x+2,y,1)||
            !texel(f,x,y-2,1)||!texel(f,x,y+2,1);
    int coat=texel(f,x,y,0)&&dissolve[(py&3)*4+(px&3)]<4;
    world_pixel(ctx,p,px,py,rim||coat?dark:!dark);
   }
   continue;
  }
  int shown=y<sunk?16:y<sunk+3?8:y<sunk+9?3:0;
  if((inside||edge)&&dissolve[(py&3)*4+(px&3)]<shown)world_pixel(ctx,p,px,py,edge||texel(f,x,y,0));
 }
}
/* A ring on the water: an ellipse broken into strokes, as it is seen around
 * whatever stands or floats in it. `cover` of every `pitch` of its 256 steps
 * are drawn, centred on `turn` (64 is the near side), so an arc shortens from
 * both ends. `lean` tilts it with a floating body, and `near` keeps only the
 * half in front of what it surrounds. */
static void ring(struct flan_otter *ctx,uint8_t *p,unsigned dark,int cx,int cy,int rx,int ry,int pitch,int cover,int turn,int lean,int near){
 int sn=fd_sin(lean),cs=fd_sin(lean+64);
 if(cover<=0)return;
 for(int a=near?0:-128;a<128;++a){
  if((a+256-turn+cover/2)%pitch>=cover)continue;
  int u=fd_sin(a+64)*rx,v=fd_sin(a)*ry;
  int x=cx+(((u*cs-v*sn)/256+(1<<15)+128)>>8)-128,y=cy+(((u*sn+v*cs)/256+(1<<15)+128)>>8)-128;
  if(y>29&&y<144)world_pixel(ctx,p,x,y,dark);
 }
}
/* Rings leave whatever stands in the water at (x,y) from `from` to `until`, one
 * every 800 ms. Each opens for 2.4 s while its two arcs shorten, so the
 * last ones are still on the water after the head has gone under. */
enum { RING_LIFE=2400 };
static void rings(struct flan_otter *ctx,uint8_t *p,unsigned dark,int x,int y,int now,int from,int until,int size){
 for(int born=from;born<until;born+=800){int old=now-born;if(old<0||old>=RING_LIFE)continue;
  int r=size+1+old*(size+6)/RING_LIFE;
  ring(ctx,p,dark,x,y,r,(r*7+8)/16,128,104-old/30,32+(born-from)/800*37%64,0,0);
 }
}
/* The floating body keeps broken rings around it, leaning as it does: two long
 * arcs that open slowly where they were born while the animal drifts on, and
 * shorten as they go. `fade` shortens them further once the body has sunk. */
static void around(struct flan_otter *ctx,uint8_t *p,unsigned dark,int x,int y,unsigned old,unsigned turn,int fade){
 int open=(int)old/255;
 ring(ctx,p,dark,x,y,22+open,38+open,128,92-(int)old/34-fade,(int)(32+turn%64),18,0);
}
/* Only a head: the pose stands on its neck at (x,y), the water's line, with a
 * ring closing in front of it. `out` is how many of its 24 rows have come up. */
static void head(struct flan_otter *ctx,uint8_t *p,unsigned f,int x,int y,unsigned dark,int scale,int out){
 const uint8_t *at=peek_stands[f==STANDS_VISITOR];
 if(out<=0)return;
 pose(ctx,p,f,x-(ctx->mirrored?-1:1)*(at[0]-FEEDING_W/2)*scale/256,y+(24-out-(at[1]-FEEDING_H/2))*scale/256,dark,scale,0,y,DRY);
 ring(ctx,p,dark,x,y,(out<8?6+out/2:10)*scale/256,3,256,256,0,0,1);
}
/* A small drawing made of whole pixels: white fur, the dark line and, on the
 * dark theme, a rim. Only its first `rows` rows are above the water; `flip`
 * turns it to face the other way. */
static void stamp(struct flan_otter *ctx,uint8_t *p,const uint8_t *a,int w,int h,int n,int x,int y,unsigned dark,int rows,int flip){
 for(int yy=-1;yy<rows&&yy<=h;++yy)for(int xx=-1;xx<=w;++xx){
  int covered=xx>=0&&xx<w&&yy>=0&&yy<h&&fd_bit(a+n,yy*w+xx),edge=0;
  if(dark&&!covered)for(int k=-1;k<=1;k+=2){if(xx+k>=0&&xx+k<w&&yy>=0&&yy<h)edge|=fd_bit(a+n,yy*w+xx+k);if(yy+k>=0&&yy+k<h&&xx>=0&&xx<w)edge|=fd_bit(a+n,(yy+k)*w+xx);}
  if(covered||edge)world_pixel(ctx,p,x+(flip?w-1-xx:xx),y+yy,edge||fd_bit(a,yy*w+xx));
 }
}
/* What a dive shows last, at (x,y) on the water and going towards `dir`: the
 * head has ducked, the back rolls over after it and the tail slides in. */
static void plunge(struct flan_otter *ctx,uint8_t *p,int x,int y,unsigned dark,unsigned into,int dir){
 int back=into<420?7*fd_smooth(fd_clamp((int)into*256/150,0,256))*fd_smooth(fd_clamp((420-(int)into)*256/200,0,256))/65536:0;
 int tail=into>=260?12*fd_smooth(fd_clamp(((int)into-260)*256/150,0,256))*fd_smooth(fd_clamp((700-(int)into)*256/230,0,256))/65536:0;
 if(back>0)stamp(ctx,p,dive_back,DIVE_BACK_W,DIVE_BACK_H,DIVE_BACK_N,x-DIVE_BACK_W/2+dir*(2+(int)into/80),y-back+1,dark,back,dir<0);
 if(tail>0)stamp(ctx,p,dive_tail,DIVE_TAIL_W,DIVE_TAIL_H,DIVE_TAIL_N,x-DIVE_TAIL_W/2+dir*3,y-tail+1,dark,tail,dir>0);
 int cover=fd_clamp((700-(int)into)*256/175,0,256);
 ring(ctx,p,dark,x+dir*3,y,12,3,256,cover,64,0,1);
}
static int rise(unsigned into,unsigned ms){return 24*fd_smooth(fd_clamp((int)into*256/(int)ms,0,256))/256;}
static int surface_x(uint32_t t){return motion((int)(t%9800)*256/9800,3)+motion((int)(t%4300)*256/4300,1);}
static int surface_y(uint32_t t){return motion((int)(t%3800)*256/3800,2)+motion((int)(t%7100)*256/7100,1);}
static int surface_roll(uint32_t t){return motion((int)(t%7100)*256/7100,2)+motion((int)(t%3800)*256/3800+35,1);}
/* What a dive brings up, small in her mouth or paws: a clam, an urchin or a crab. */
static void carried_shell(struct flan_otter *ctx,uint8_t *p,int x,int y,unsigned dark,unsigned kind){
 static const uint8_t art[3][5]={{14,31,31,14,4},{21,14,31,14,21},{17,14,31,14,10}};
 const uint8_t *a=art[kind];
 for(int yy=0;yy<5;++yy)for(int xx=0;xx<5;++xx)if(a[yy]&(16>>xx)){
  int edge=kind||yy==0||yy==4||xx==0||xx==4||!(a[yy]&(16>>(xx-1)))||!(a[yy]&(16>>(xx+1)));
  world_pixel(ctx,p,x+xx-2,y+yy-2,edge||xx==2?dark:!dark);
 }
}
/* Detached kelp rests on the surface. A wave travels down the stipe and grows
 * towards its free end; one pointed blade leaves each node on alternate sides
 * and trails with the same current. A displaced tip bends the whole frond
 * progressively; it never translates a rigid plant or grows out of a seabed. */
static void kelp(struct flan_otter *ctx,uint8_t *p,unsigned dark,uint32_t t,int x,int y,int dir,int reach,int handx,int handy,int held){
 int lastx=x,lasty=y;
 int tipx=x+dir*reach,tipy=y+motion((int)t/60-reach*7,1+reach/14)+reach*reach/400;
 for(int k=1;k<=reach;++k){
  int u=k*256/reach,X=x+dir*k,Y=y+motion((int)t/60-k*7,1+k/14)+k*k/400;
  X+=(handx-tipx)*held*u*u/(256*65536);Y+=(handy-tipy)*held*u*u/(256*65536);
  world_stroke(ctx,p,lastx,lasty,X,Y,dark);
  if(k%7==4){int side=(k/7)&1?1:-1;
   /* A small float where the blade joins, then a lens that tapers to its tip. */
   world_pixel(ctx,p,X,Y-side,dark);
   for(int j=1;j<=9;++j){
    int bx=X+dir*j,by=Y+side*(1+j*4/9)+motion((int)t/60-(k+j)*7,1);
    world_pixel(ctx,p,bx,by,dark);
    if(j>1&&j<8)world_pixel(ctx,p,bx,by+side,dark);
    if(j>3&&j<7)world_pixel(ctx,p,bx,by+2*side,dark);
   }
  }
  lastx=X;lasty=Y;
 }
}
#include "nutria-acts.h"
static void water(struct flan_otter *ctx,uint8_t *p,unsigned dark,uint32_t t,int cx,int cy,const struct flan_duo *duo,uint32_t wall){
 /* Long crests advect together; only short glints are visible on open water. */
 for(int i=0;i<(ctx->view_width==136?10:6);++i){unsigned span=(ctx->view_width+36)*260u,phase=(t+i*3911u)%span;
  int x=(int)(phase/260)-18,y=39+(i*29)%96+surface_y(t+i*910u),w=2+i%5;
  world_stroke(ctx,p,x,y,x+w,y,dark);
  if(i%4==0){world_pixel(ctx,p,x+w+2,y-1,dark);world_stroke(ctx,p,x-3,y+2,x-1,y+2,dark);}
 }
 /* What swims below passes under the kelp that lies on the surface. */
 nutria_below(ctx,p,dark,duo,wall);
 int anchor=ctx->view_width==136&&(ctx->projected.crossings&1)?101:33;
 unsigned age=t-ctx->projected.start,event=ctx->projected.event,woke=event==GROOM&&ctx->projected.previous==SLEEP;
 int hold=event==GROOM&&!woke?fd_smooth(fd_clamp((int)(age<600?age:age>2400?3200-age:600)*256/600,0,256)):0;
 /* One frond drifts within reach of the paws; the rest belong to the same current. Asleep she has it
  * drawn over her, and lets it go as she wakes. */
 int wrapped=event==SLEEP?fd_smooth(fd_clamp((int)age*256/1200,0,256)):woke&&age<900?256-(int)age*256/900:0;
 if(wrapped)hold=wrapped;
 for(int home=33;home<ctx->view_width;home+=68)
  kelp(ctx,p,dark,t,home-37+surface_x(t),82+surface_y(t),1,32,cx-(wrapped?23:7),cy+(wrapped?3:-11),home==anchor?hold:0);
 kelp(ctx,p,dark,t+1200,ctx->view_width-14+surface_x(t),127,-1,46,0,0,0);
 if(ctx->view_width==136)kelp(ctx,p,dark,t+3100,116+surface_x(t),49,-1,46,0,0,0);
}
/* Deadlines are scene time, not render time. The projected copy may run ahead;
 * only timestamped inputs and imports move the authoritative checkpoint. */
#define OTTER_MAX_TRANSITIONS 512u
#define OTTER_REPLAY_MS 2000u
/* Care, in milliseconds: the pup swims to her flank,
 * she opens her forearms, it climbs on; the departure mirrors those times.
 * Every other time the pup stops beside her first, only its head out. */
enum { CARE_SWIM=2600, CARE_REACH=2300, CARE_ON=3200, CARE_STANDS=1700 };
/* A dive, in milliseconds of its nine seconds. The body sinks and leaves the
 * head standing in the water; it looks, ducks, and the flippers follow. It
 * swims below, and comes back the way it left: rings, the head, a look around
 * and the body afloat again with what it caught. */
enum { DIVE_SINK=800, DIVE_LOOK=1700, DIVE_DUCK=2200, DIVE_FLICK=2900, DIVE_SWIM=5700, DIVE_UP=6300, DIVE_OUT=6800, DIVE_PEEK=7800, DIVE_FLOAT=8600 };
/* A visit, in milliseconds of its fourteen seconds, when the visitor comes
 * under water and only shows its head: there, out, down again and gone. */
enum { VISIT_THERE=2600, VISIT_OUT=3200, VISIT_DUCK=10400, VISIT_DOWN=11000, VISIT_GONE=11700 };
/* A mother with no food yet leaves her pup afloat for one dive (NURSE_DIVE ms into the care) and comes back
 * up beside it; the care lasts that much longer. */
enum { NURSE_DIVE=10400, NURSE_BACK=NURSE_DIVE+9000, NURSE_LEN=NURSE_BACK+4400, CARE_OFF=NURSE_LEN-CARE_ON };
/* A roll: from her back over onto her belly and up again, between these two moments. */
enum { ROLL_IN=450, ROLL_OUT=1750 };
static unsigned duration(unsigned event){static const uint16_t ms[]={0,7000,9000,3200,NURSE_LEN,14000,30000,2600};return ms[event];}
static unsigned choose(struct flan_otter_pet *p){p->seed^=p->seed<<13;p->seed^=p->seed>>17;p->seed^=p->seed<<5;return p->seed;}
static void begin(struct flan_otter_pet *p,unsigned event,uint32_t t){p->event=event;p->start=t;if(event==1)p->last_feed=t;}
/* The keyboard's rhythm is hers: typing keeps her busy, its pace is her energy, and a pause of half a
 * minute, or a slow spell in the quiet part of the scene's long day, puts her to sleep. */
enum { ENERGY_MS=8000, REST_MS=30000, WAKE=24 };
static unsigned vigour(const struct flan_otter_pet *p,uint32_t t){unsigned d=t-p->ripple;return d>=ENERGY_MS?0:p->energy*(ENERGY_MS-d)/ENERGY_MS;}
static bool drowsy(const struct flan_otter_pet *p,uint32_t t){return t-p->ripple>=REST_MS||(vigour(p,t)<WAKE&&t/600000%4==3);}
/* Milliseconds into the dive under way, or -1: one of her own, or the one she makes while her pup floats. */
static int diving(const struct flan_otter_pet *p,uint32_t t){
 int age=(int)(t-p->start);
 if(p->event==DIVE)return age;
 return p->event==CARE&&!p->catch&&age>=NURSE_DIVE&&age<NURSE_BACK?age-NURSE_DIVE:-1;
}
static void otter_init(struct flan_otter_pet *p,uint32_t t,unsigned hits,unsigned stage,bool pair){
 *p=(struct flan_otter_pet){.last=t,.next=t+2300,.seed=0x4f721,.seen=hits,.ready=1,.stage=stage>3?3:stage,.catch=1,.pair=pair};
}
static struct flan_otter_pet otter_origin(const struct flan_otter *ctx,uint32_t t){
 struct flan_otter_pet p=ctx->pet;
 if(ctx->replay_cached&&(int32_t)(t-ctx->replay.last)>=0&&(int32_t)(ctx->replay.last-p.last)>0)p=ctx->replay;
 if(ctx->cached&&(int32_t)(t-ctx->projected.last)>=0&&(int32_t)(ctx->projected.last-p.last)>0)p=ctx->projected;
 return p;
}
static bool otter_advance(struct flan_otter_pet *p,uint32_t t){
 if(!p->ready||(int32_t)(t-p->last)<0)return false;
 unsigned transitions=0;
 for(;;){
  uint32_t at=p->event?p->start+duration(p->event):p->next;
  if((int32_t)(t-at)<0){p->last=t;return true;}
  if(transitions++==OTTER_MAX_TRANSITIONS)return false;
  if(p->event){
   unsigned done=p->event,slow=vigour(p,at);p->previous=done;p->event=0;
   if(done==DIVE){p->catch=1;if(p->pair)++p->crossings;}
   if(done==CARE)p->catch=1;
   if(done==FEED){p->catch=0;++p->meals;}
   if(done==VISIT||done==CARE)++p->visits;
   /* Asleep she sleeps on; a slow hand leaves her floating longer between bouts. */
   p->next=at+(done==SLEEP?0:(done==DIVE?650:done==FEED?1800:2600)+choose(p)%2200+(slow<64?(64-slow)*40:0));
  }else{
   unsigned n=choose(p),next=!p->catch?DIVE:FEED;
   if(p->previous==FEED&&n&1)next=ROLL;
   if(p->previous!=GROOM&&n%(vigour(p,at)<32?4:7)==0)next=GROOM;
   if(p->stage>=2&&p->meals&&p->previous!=VISIT&&n%5==0)next=VISIT;
   if(p->stage>=3&&p->meals>=2&&p->previous!=CARE&&(n%4==0||!p->visits))next=CARE;
   if(drowsy(p,at))next=SLEEP;
   begin(p,next,at);
  }
 }
}
bool flan_otter_input(struct flan_otter *ctx,uint32_t t,unsigned hits,unsigned stage,bool pair){
 if(stage>3)stage=3;
 if(!ctx->pet.ready){otter_init(&ctx->pet,t,hits,stage,pair);ctx->cached=ctx->replay_cached=false;return true;}
 if((int32_t)(t-ctx->pet.last)<0)return false;
 if(ctx->pet.seen==hits&&ctx->pet.stage==stage&&ctx->pet.pair==pair)return true;
 struct flan_otter_pet p=otter_origin(ctx,t);
 if(!otter_advance(&p,t))return false;
 p.stage=stage;p.pair=pair;
 if(hits!=p.seen){
  unsigned e=vigour(&p,t)+8;p.energy=(uint8_t)(e>255?255:e);p.ripple=t;
  /* A run of keys wakes her, and she grooms; one stray key does not. */
  if(p.event==SLEEP&&e>=WAKE){p.previous=SLEEP;begin(&p,GROOM,t);}
  if(p.catch&&!p.event&&t-p.last_feed>9000)begin(&p,1,t);
 }
 p.seen=hits;ctx->pet=p;ctx->cached=ctx->replay_cached=false;return true;
}
static bool otter_project(struct flan_otter *ctx,uint32_t t){
 if(!ctx->pet.ready||(int32_t)(t-ctx->pet.last)<0)return false;
 /* Preserve a short history even after hours without a key. A delayed input can
  * replay this bounded window instead of walking the entire autonomous history. */
 if((int32_t)(t-ctx->pet.last)>=(int32_t)OTTER_REPLAY_MS){
  uint32_t at=t-OTTER_REPLAY_MS;
  if(!ctx->replay_cached||(int32_t)(at-ctx->replay.last)>=(int32_t)OTTER_REPLAY_MS){
   struct flan_otter_pet old=otter_origin(ctx,at);
   if(otter_advance(&old,at)){ctx->replay=old;ctx->replay_cached=true;}
  }
 }
 struct flan_otter_pet p=otter_origin(ctx,t);
 if(!otter_advance(&p,t))return false;
 ctx->projected=p;ctx->cached=true;return true;
}
static bool otter_command(struct flan_otter *ctx,uint32_t t,unsigned event,unsigned stage){
 struct flan_otter_pet p=otter_origin(ctx,t);
 if(!p.ready)otter_init(&p,t,0,stage,ctx->view_width==136);
 else if(!otter_advance(&p,t))return false;
 p.stage=stage;begin(&p,event,t);if(event==2)p.catch=0;
 ctx->pet=p;ctx->cached=ctx->replay_cached=false;return true;
}
static void otter_write(uint8_t *p,uint32_t n){for(unsigned i=0;i<4;++i)p[i]=(uint8_t)(n>>(i*8));}
static uint32_t otter_read(const uint8_t *p){return (uint32_t)p[0]|(uint32_t)p[1]<<8|(uint32_t)p[2]<<16|(uint32_t)p[3]<<24;}
bool flan_otter_checkpoint(struct flan_otter *ctx,uint32_t t,uint8_t out[FLAN_OTTER_CHECKPOINT_BYTES]){
 if(!otter_project(ctx,t))return false;
 const struct flan_otter_pet *p=&ctx->projected;
 out[0]=1;out[1]=p->pair;out[2]=p->event;out[3]=p->previous;out[4]=p->stage;out[5]=p->catch;out[6]=1;out[7]=p->energy;
 const uint32_t words[]={p->last,p->next,p->start,p->seed,p->seen,p->ripple,p->last_feed,p->crossings,p->meals,p->visits};
 for(unsigned i=0;i<10;++i)otter_write(out+8+i*4,words[i]);return true;
}
bool flan_otter_import(struct flan_otter *ctx,const uint8_t *in,size_t n){
 if(n!=FLAN_OTTER_CHECKPOINT_BYTES||in[0]!=1||in[1]>1||in[2]>=EVENTS||in[3]>=EVENTS||in[4]>3||in[5]>1||in[6]!=1)return false;
 struct flan_otter_pet p={.pair=in[1],.event=in[2],.previous=in[3],.stage=in[4],.catch=in[5],.ready=1,.energy=in[7],
  .last=otter_read(in+8),.next=otter_read(in+12),.start=otter_read(in+16),.seed=otter_read(in+20),.seen=otter_read(in+24),.ripple=otter_read(in+28),.last_feed=otter_read(in+32),.crossings=otter_read(in+36),.meals=otter_read(in+40),.visits=otter_read(in+44)};
 if(!p.seed||(p.event?p.last-p.start>=duration(p.event):p.next-p.last>7400u))return false;
 ctx->pet=p;ctx->cached=ctx->replay_cached=false;return true;
}
/* The pup's art looks to the left; flip turns it to travel the other way. It is
 * drawn at two thirds, where several source pixels meet in one: white fur goes
 * down first, then the dark line that gives it a shape, then the dark theme's rim. */
static void pup(struct flan_otter *ctx,uint8_t *p,unsigned f,int x,int y,unsigned dark,int flip){
 const uint8_t *a=otter_pup[f];
 for(int layer=0;layer<3;++layer)for(int yy=-1;yy<=OTTER_PUP_H;++yy)for(int xx=-1;xx<=OTTER_PUP_W;++xx){
  int covered=xx>=0&&xx<OTTER_PUP_W&&yy>=0&&yy<OTTER_PUP_H&&fd_bit(a+OTTER_PUP_N,yy*OTTER_PUP_W+xx),edge=0;
  if(dark&&!covered)for(int k=-1;k<=1;k+=2){if(xx+k>=0&&xx+k<OTTER_PUP_W&&yy>=0&&yy<OTTER_PUP_H)edge|=fd_bit(a+OTTER_PUP_N,yy*OTTER_PUP_W+xx+k);if(yy+k>=0&&yy+k<OTTER_PUP_H&&xx>=0&&xx<OTTER_PUP_W)edge|=fd_bit(a+OTTER_PUP_N,(yy+k)*OTTER_PUP_W+xx);}
  int ink=covered&&fd_bit(a,yy*OTTER_PUP_W+xx);
  if(layer==(edge?2:covered?!ink:3))world_pixel(ctx,p,x+(flip?14-xx:xx-14)*2/3,y+(yy-11)*2/3,edge||ink);
 }
}
/* The pup upright beside her: only its head, standing on the water at (x,y). */
static void pup_stands(struct flan_otter *ctx,uint8_t *p,int x,int y,unsigned dark){
 stamp(ctx,p,pup_head,PUP_HEAD_W,PUP_HEAD_H,PUP_HEAD_N,x-PUP_HEAD_X,y-PUP_HEAD_Y,dark,PUP_HEAD_Y+1,0);
 ring(ctx,p,dark,x,y,6,2,256,256,0,0,1);
}
/* Complete registered poses: both forepaws raise the flesh, bite, and lower it.
 * The stone stays on the abdomen. No second limb is painted over the resting one. */
static unsigned feeding_frame(unsigned age,unsigned stage){
 if(age<1900)return 8+(age>=300&&(age-300)%(stage?400:500)<150);
 static const unsigned until[]={2300,2750,3200,3650,4150,4650,5200,5600,6100,6500};
 static const uint8_t pose[]={8,9,10,11,12,13,13,14,14,15};
 for(unsigned i=0;i<sizeof(pose);++i)if(age<until[i])return pose[i];
 return 15;
}
/* Where the body swims while it is under: down from where it dived, across,
 * and up under the place it will surface. */
static void under(const struct flan_otter *ctx,int dive,int from,int to,unsigned into,unsigned ms,int *x,int *y,int *q){
 *q=fd_smooth(fd_clamp((int)into*256/(int)ms,0,256));
 static const uint8_t depth[]={6,11,3};
 int lap=ctx->projected.meals%3;
 int glide=*q+(dive?motion(*q,lap*3):0);
 *x=from+(to-from)*glide/256;
 /* Keep the flippers inside a single panel at the widest part of the turn. */
 if(dive&&ctx->view_width==68)*x-=4;
 *y=(dive?110:129)+motion(*q/2,dive?depth[lap]:2);
}
static int bearing(int from,int to,int q,int dive){return (from<to?1:-1)*(dive?128-q/2:76-3*q/32);}
static void bubbles(struct flan_otter *ctx,uint8_t *p,unsigned dark,int dive,int from,int to,unsigned into,unsigned ms){
 for(unsigned born=200;born<ms;born+=450){int x,y,q,old=(int)into-(int)born;
  if(old<0||old>=1500)continue;
  under(ctx,dive,from,to,born,ms,&x,&y,&q);
  if(!dive&&ms==VISIT_THERE&&born>VISIT_THERE-420)continue;
  int a=bearing(from,to,q,dive);
  x+=motion(a,dive?16:14);y-=motion(a+64,dive?16:14);
  y-=old/85;x+=(int)(born/450%3)-1;
  if(old<1000)world_circle(ctx,p,x,y,1+(born/450&1),dark);else{world_pixel(ctx,p,x-2,y,dark);world_pixel(ctx,p,x+2,y-1,dark);}
 }
}
/* The pup's time on her chest: groomed into a fluff, asleep with her, set afloat beside her while she
 * dives and taken back. Zero leaves her own pose. */
static unsigned care_frame(unsigned age,int nursing){
 if(age<CARE_REACH)return 0;
 if(age<CARE_ON)return 20;
 if(age<3600)return 21;
 if(age<6400)return age/400&1?25:22;
 if(nursing&&age>=NURSE_DIVE-1000&&age<NURSE_BACK+600)return age<NURSE_DIVE||age>=NURSE_BACK?20:0;
 if(age<CARE_OFF-500)return age/2400&1?24:23;
 return age<CARE_OFF?21:age<CARE_OFF+900?20:0;
}
static void native_motion(struct flan_otter *ctx,uint8_t *p,unsigned dark,uint32_t t,const struct flan_duo *duo,uint32_t wall){
 const struct flan_otter_pet *pet=&ctx->projected;
 unsigned stage=pet->stage,event=pet->event,previous=pet->previous;
 unsigned age=t-pet->start,f=pet->catch?8:15;int anchor=ctx->view_width==136&&(pet->crossings&1)?101:33;
 int cx=anchor+surface_x(t),cy=89+surface_y(t),angle=surface_roll(t),sunk=DRY,afloat=1;
 /* A dive of her own crosses on a pair; the one she makes while her pup floats comes back to it. */
 int dv=diving(pet,t),nursing=event==CARE&&!pet->catch,dir=anchor<68?1:-1;
 int dest=event==DIVE&&ctx->view_width==136?anchor+dir*68:anchor;
 unsigned da=(unsigned)dv;
 /* Half of the visits and of the pup's arrivals show only a head; half the visits end in play. */
 int stands=pet->start>>8&1,play=event==VISIT&&!stands&&(pet->start>>9&1);
 int roll=event==ROLL?(int)age:play?(int)age-5400:-1,rolling=roll>=ROLL_IN&&roll<ROLL_OUT;
 ctx->mirrored=0;ctx->swimming=0;ctx->pose_time=t;
 if(event==SLEEP||(event==GROOM&&previous==SLEEP&&age<900)){f=SLEEPS;angle/=2;}
 if(event==1){
  int settle=age<350?256-fd_smooth((int)age*256/350):age>6650?fd_smooth((int)(age-6650)*256/350):0;
  angle=angle*settle/256;f=feeding_frame(age,stage);
 }
 if(event==3&&f!=SLEEPS)f=age/400%2?14:15;
 if(event==CARE){
  unsigned c=care_frame(age,nursing);if(c)f=c;
  int settle=age<500?256-fd_smooth((int)age*256/500):age>NURSE_LEN-500?fd_smooth((int)(age-(NURSE_LEN-500))*256/500):0;
  angle=angle*settle/256;
 }
 if(dv>=0){
  if(da<DIVE_SINK){int q=fd_smooth(dv*256/DIVE_SINK);angle=angle*(256-q)/256;sunk=64-45*q/256;}
  else if(da<DIVE_PEEK){afloat=0;if(da>=DIVE_SWIM)cx=dest+surface_x(t);}
  else{cx=dest+surface_x(t);f=8;
   if(da<DIVE_FLOAT){int q=fd_smooth((int)(da-DIVE_PEEK)*256/(DIVE_FLOAT-DIVE_PEEK));angle=angle*q/256;sunk=19+45*q/256;}}
 }
 /* Where the head stands while the body is under it. */
 int hx=cx+peek_stands[0][0]-FEEDING_W/2,hy=cy+peek_stands[0][1]-FEEDING_H/2;

 water(ctx,p,dark,t,cx,cy,duo,wall);
 nutria_acts(ctx,p,dark,duo,wall);
 /* A ring is born around the floating body every 1.7 s, and one more between
  * them while keys are being pressed. None is born while it stands or swims
  * below, and the ones it left close as it sinks. */
 for(unsigned k=0;k<3;++k){unsigned old=t%850+k*850;
  if(old>t)continue;
  uint32_t born=t-old;int into=(int)(born-pet->start)-(event==CARE?NURSE_DIVE:0),home=anchor;
  if(born/850&1&&(int32_t)(pet->ripple-born)<=-850)continue;
  if(into>=0&&(event==DIVE||nursing||(!event&&previous==DIVE))){
   if(into>=DIVE_PEEK+300){if(event==DIVE)home=dest;}else if(into>=DIVE_SINK-300||!event)continue;}
  around(ctx,p,dark,home+surface_x(born),89+surface_y(born),old,born/850*19,dv>=0&&into<DIVE_SINK-300?dv/10:0);
 }
 /* The rings of a dive: where the head stood and went under, and where it comes
  * up. The last ones are still opening when the dive is over. */
 int ra=dv>=0?dv:event==CARE?(int)age-NURSE_DIVE:(int)age;
 if(dv>=0)rings(ctx,p,dark,anchor+surface_x(t)+hx-cx,hy,dv,DIVE_SINK-650,DIVE_FLICK,10);
 if(dv>=0||(((!event&&previous==DIVE)||(nursing&&ra>=0))&&ra<DIVE_PEEK+RING_LIFE))
  rings(ctx,p,dark,(event==DIVE?dest:anchor)+surface_x(t)+hx-cx,hy,ra,DIVE_SWIM+150,DIVE_PEEK,10);
 /* Over and back: the water closes on her back and opens again. */
 if(roll>=0&&roll<ROLL_OUT+RING_LIFE)rings(ctx,p,dark,cx,cy,roll,ROLL_IN-300,ROLL_OUT,12);
 if(event==5&&!stands){
  int meet=anchor<68?anchor+28:anchor-28,entry=anchor<68?ctx->view_width+30:-30;
  int q=age<3500?fd_smooth((int)age*256/3500):age>10000?256-fd_smooth((int)(age-10000)*256/4000):256;
  int x=entry+(meet-entry)*q/256,y=76+motion(t/13,1),incoming=entry>meet?-64:64;
  int turn=age<3000?incoming:age<5000?incoming*(256-fd_smooth((int)(age-3000)*256/2000))/256:
      age<9000?motion(t/30,3):incoming*-fd_smooth((int)(age-9000)*256/2000)/256;
  /* It swims on the surface and leaves a ring wherever it has just been. */
  for(unsigned k=0;k<2;++k){int old=(int)(age%1100)+(int)k*1100,then=(int)age-old;
   if(then<0)continue;
   int was=entry+(meet-entry)*(then<3500?fd_smooth(then*256/3500):then>10000?256-fd_smooth((then-10000)*256/4000):256)/256;
   ring(ctx,p,dark,was,78,14+old/160,6+old/400,64,40-old/60,then/1100*23%64,0,0);
  }
  ctx->swimming=age<4500||age>9500;
  pose(ctx,p,rolling?15:16+(age/220)%4,x,y,dark,208,turn,DRY,DRY);
  ctx->swimming=0;
 }
 if(event==5&&stands){
  /* It comes under water to her free side, stands there with only its head
   * out, looks at her, and leaves as it came. */
  int there=anchor+22,entry=anchor<68?ctx->view_width+30:-30,line=118+motion(t/11,1),x,y,q;
  rings(ctx,p,dark,there,line,(int)age,VISIT_THERE-300,VISIT_DOWN,8);
  ctx->swimming=1;
  if(age<VISIT_OUT||age>=VISIT_DOWN){
   int leaving=age>=VISIT_DOWN,from=leaving?there:entry,to=leaving?entry:there;
   int swum=leaving?fd_clamp((int)age-VISIT_GONE,0,14000-VISIT_GONE):(int)age;
   int ms=leaving?14000-VISIT_GONE:VISIT_THERE;
   under(ctx,0,from,to,swum,ms,&x,&y,&q);
   bubbles(ctx,p,dark,0,from,to,swum,ms);
   int r=leaving?fd_smooth(fd_clamp(((int)age-VISIT_DOWN)*256/(VISIT_GONE-VISIT_DOWN),0,256)):
                 fd_smooth(fd_clamp((VISIT_OUT-(int)age)*256/1080,0,256));
   int a=leaving?(from<to?128:-128):0;
   pose(ctx,p,16+(age/220)%4,x,y-37*(256-r)/256,dark,176,a+(bearing(from,to,q,0)-a)*r/256,line,SHADOW);
  }
  ctx->swimming=0;
  if(age>=VISIT_THERE&&age<VISIT_DOWN)
   head(ctx,p,STANDS_VISITOR,there,line,dark,208,age<VISIT_OUT?rise(age-VISIT_THERE,VISIT_OUT-VISIT_THERE):age<VISIT_DUCK?24:24-rise(age-VISIT_DUCK,VISIT_DOWN-VISIT_DUCK));
  if(age>=VISIT_DOWN&&age<VISIT_GONE)plunge(ctx,p,there,line,dark,age-VISIT_DOWN,entry>there?1:-1);
 }
 /* She opens her forearms as the pup reaches her flank, takes it on her chest,
  * holds it while both doze and lets it go the same way. */
 /* Open water hides the seabed. The catch comes back with the animal, not
  * from a rock that materializes at the surface. */
 if(rolling){ctx->swimming=1;pose(ctx,p,16+(unsigned)roll/220%4,cx,cy,dark,256,angle,DRY,DRY);ctx->swimming=0;}
 else if(afloat)pose(ctx,p,f,cx,cy,dark,256,angle,DRY,sunk);
 else if(da<DIVE_DUCK)head(ctx,p,STANDS+(da>=1150&&da<1320),hx,hy,dark,256,da<DIVE_LOOK?24:24-rise(da-DIVE_LOOK,DIVE_DUCK-DIVE_LOOK));
 else{
  /* The muzzle goes through the ring before the flippers. On return
   * the submerged silhouette meets the head at the same waterline. */
  int from=anchor+11+dir*6,to=dest+11-dir*6;
  if(da<DIVE_OUT){
   int x,y,q,swum=fd_clamp(dv-DIVE_FLICK,0,DIVE_SWIM-DIVE_FLICK);
   int clearance=fd_clamp(dv-DIVE_DUCK,0,DIVE_FLICK-DIVE_DUCK);
   int r=fd_smooth(clearance*256/(DIVE_FLICK-DIVE_DUCK));
   if(da>DIVE_SWIM)r=fd_smooth((DIVE_OUT-dv)*256/(DIVE_OUT-DIVE_SWIM));
   under(ctx,1,from,to,swum,DIVE_SWIM-DIVE_FLICK,&x,&y,&q);
   x=hx+(x-hx)*r/256;
   y=hy-27+(y-hy+27)*r/256;
   if(da>=DIVE_FLICK)bubbles(ctx,p,dark,1,from,to,da-DIVE_FLICK,DIVE_SWIM-DIVE_FLICK);
   ctx->swimming=1;pose(ctx,p,16+(da/220)%4,x,y,dark,200-motion(q/2,32),bearing(from,to,q,1),hy,SHADOW);ctx->swimming=0;
  }
  if(da<DIVE_FLICK)plunge(ctx,p,hx,hy,dark,da-DIVE_DUCK,dir);
  if(da>=DIVE_UP){
   /* It looks one way, then the other, before it lies back. */
   ctx->mirrored=da>=DIVE_OUT+350&&da<DIVE_OUT+800;
   head(ctx,p,STANDS+(da>=DIVE_OUT+120&&da<DIVE_OUT+260),hx,hy,dark,256,rise(da-DIVE_UP,DIVE_OUT-DIVE_UP));
   ctx->mirrored=0;
  }
 }
 int afloat_pup=nursing&&age>=NURSE_DIVE-1000&&age<NURSE_BACK+600;
 if(event==4&&(age<CARE_ON||age>=CARE_OFF||afloat_pup)){
  /* Open water to her flank, then over it onto the chest; back the same way.
   * The pose under it already carries the pup once it lies there. Set afloat
   * for her dive, it slips off to her flank and paddles there until she is back. */
  int right=anchor<68,entry=right?ctx->view_width+18:-18,side=cx+(right?25:-21);
  int arriving=age<CARE_ON||afloat_pup,along=!afloat_pup?(arriving?(int)age:(int)(NURSE_LEN-age)):
   age<NURSE_DIVE?CARE_ON-(int)(age-(NURSE_DIVE-1000))*3/5:age<NURSE_BACK?CARE_SWIM-1:CARE_SWIM+(int)(age-NURSE_BACK);
  int climb=along>CARE_SWIM;
  int swum=stands?CARE_STANDS:CARE_SWIM,waits=!climb&&along>=swum;
  int q=climb?fd_smooth((along-CARE_SWIM)*256/(CARE_ON-CARE_SWIM)):fd_smooth(fd_clamp(along*256/swum,0,256));
  int x=climb?side+(cx+2-side)*q/256:entry+(side-entry)*q/256;
  int y=climb?cy-4-q/256:113+(cy-4-113)*q/256;
  int flip=arriving!=right;
  if(waits){
   rings(ctx,p,dark,x,y+3,along,swum-200,CARE_SWIM,5);
   pup_stands(ctx,p,x,y+3+motion(t/9,1),dark);
  }else{
   if(!climb){
    /* Two wavelets open behind it with each stroke. */
    int back=flip?-1:1,k=(int)(age/170%3),wx=x+back*(10+k*2);
    world_stroke(ctx,p,wx,y-2-k,wx+back*2,y-3-k,dark);world_stroke(ctx,p,wx,y+4+k,wx+back*2,y+5+k,dark);
   }
   pup(ctx,p,(arriving?0:2)+(climb?0:along/260%2),x,y+(climb?0:motion(t/10,1)),dark,flip);
  }
 }
 if(event==1&&age<1900&&f==9){unsigned u=(age-400)%(stage?350:500);world_pixel(ctx,p,cx-7-(int)u/50,cy-11+(int)u/55,dark);world_pixel(ctx,p,cx+4+(int)u/60,cy-12+(int)u/60,dark);}
 /* What it caught comes up in its paws, beside the neck. */
 if(dv>=0&&da>=DIVE_OUT&&da<DIVE_PEEK)carried_shell(ctx,p,hx-12,hy-2,dark,pet->meals%3);
 /* What paddles on the surface keeps clear of her and is drawn over the water she lies on. */
 nutria_above(ctx,p,dark,duo,wall);
}
#include "nutria-side.h"

void flan_otter_viewport(struct flan_otter *ctx,unsigned side,unsigned pair){ctx->view_offset=pair?side*68:0;ctx->view_width=pair?136:68;}
bool flan_otter_care(struct flan_otter *ctx,uint32_t t){return otter_command(ctx,t,4,3);}
bool flan_otter_dive(struct flan_otter *ctx,uint32_t t){return otter_command(ctx,t,2,2);}
static bool staged(struct flan_otter *ctx,uint32_t t){
 if(!otter_project(ctx,t))return false;
 if(!ctx->view_width)ctx->view_width=ctx->projected.pair?136:68;
 return true;
}
bool flan_otter_scene(struct flan_otter *ctx,uint8_t *p,unsigned dark,uint32_t t,const struct flan_duo *duo,uint32_t wall){
 if(!staged(ctx,t))return false;
 flan_art_need(FLAN_ART_OTTER);native_motion(ctx,p,dark,t,duo,wall);return true;
}
bool flan_otter_side(struct flan_otter *ctx,uint8_t *p,unsigned dark,uint32_t t,const struct flan_duo *duo,uint32_t wall){
 if(!staged(ctx,t))return false;
 flan_art_need(FLAN_ART_OTTER_SIDE);side_motion(ctx,p,dark,t,duo,wall);return true;
}
bool flan_otter_draw(struct flan_otter *ctx,uint8_t *p,unsigned dark,uint32_t t){return flan_otter_scene(ctx,p,dark,t,NULL,0);}
