/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "panoramas.h"
#include "render.h"
#include "drawing.h"
#include <stdlib.h>
static const unsigned char bayer[4][4]={{0,8,2,10},{12,4,14,6},{3,11,1,9},{15,7,13,5}};
static int mod(int a,int m){return (a%m+m)%m;}
static int wave(int a,int h){return fd_sin(a)*h/256;}
/* Truncation moves a one-pixel bob on just 10 of 256 phases. */
static int bob_pixel(int phase){int v=fd_sin(phase);return (v>=128)-(v<=-128);}
static unsigned noise(unsigned a){a^=a>>16;a*=0x7feb352d;a^=a>>15;a*=0x846ca68b;return a^(a>>16);}
static void dot(struct flan_panorama *ctx,int x,int y,int c){if(y>=28&&y<ctx->art_bottom)fd_pixel(ctx->pixels,x-ctx->origin-ctx->ox,y,c);}
static void line(struct flan_panorama *ctx,int x,int y,int a,int b,int c){int dx=abs(a-x),sx=x<a?1:-1,dy=-abs(b-y),sy=y<b?1:-1,e=dx+dy;for(;;){dot(ctx,x,y,c);if(x==a&&y==b)break;int z=2*e;if(z>=dy){e+=dy;x+=sx;}if(z<=dx){e+=dx;y+=sy;}}}
static void rect(struct flan_panorama *ctx,int x,int y,int w,int h,int c){for(int yy=y;yy<y+h;++yy)for(int xx=x;xx<x+w;++xx)dot(ctx,xx,yy,c);}
static void shade(struct flan_panorama *ctx,int x,int y,int level){dot(ctx,x,y,bayer[y&3][(x-ctx->origin)&3]<level?ctx->ink:!ctx->ink);}
static void poly_edges(struct flan_panorama *ctx,const int *p,int n,int level,unsigned edges){
 int top=ctx->art_bottom,bot=28,left=200,right=-60;
 for(int i=0;i<n;++i){if(p[i*2]<left)left=p[i*2];if(p[i*2]>right)right=p[i*2];if(p[i*2+1]<top)top=p[i*2+1];if(p[i*2+1]>bot)bot=p[i*2+1];}
 top=fd_clamp(top,28,ctx->art_bottom-1);bot=fd_clamp(bot,28,ctx->art_bottom-1);left=fd_clamp(left,ctx->ox+ctx->origin,ctx->ox+ctx->origin+67);right=fd_clamp(right,ctx->ox+ctx->origin,ctx->ox+ctx->origin+67);
 for(int y=top;y<=bot;++y)for(int x=left;x<=right;++x){int in=0;for(int i=0,j=n-1;i<n;j=i++){
  int ax=p[2*i],ay=p[2*i+1],bx=p[2*j],by=p[2*j+1];if(ay>by){int swap=ax;ax=bx;bx=swap;swap=ay;ay=by;by=swap;}
  if(ay<=y&&y<by&&(x-ax)*(by-ay)<(bx-ax)*(y-ay))in=!in;
 }if(in)shade(ctx,x,y,level);}
 for(int i=0;i<n;++i)if(edges&(1u<<i))line(ctx,p[i*2],p[i*2+1],p[(i+1)%n*2],p[(i+1)%n*2+1],ctx->ink);
}
static void poly(struct flan_panorama *ctx,const int *p,int n,int level){poly_edges(ctx,p,n,level,~0u);}
#define P(level,...) do{const int pts[]={__VA_ARGS__};poly(ctx,pts,sizeof(pts)/sizeof(int)/2,level);}while(0)
static void oval(struct flan_panorama *ctx,int x,int y,int rx,int ry,int level){for(int j=-ry;j<=ry;++j)for(int i=-rx;i<=rx;++i)if(i*i*ry*ry+j*j*rx*rx<=rx*rx*ry*ry)shade(ctx,x+i,y+j,level);}
static void ring(struct flan_panorama *ctx,int x,int y,int rx,int ry,int c){for(int a=0;a<256;++a)dot(ctx,x+wave(a,rx),y+wave(a+64,ry),c);}
static void stars(struct flan_panorama *ctx,uint32_t t){for(unsigned i=0;i<34;++i){unsigned h=noise(i+31);int x=h%FLAN_WORLD,y=31+h/FLAN_WORLD%108;dot(ctx,x,y,ctx->ink);if(i%13==0&&t/1600%3!=i%3){dot(ctx,x-1,y,ctx->ink);dot(ctx,x+1,y,ctx->ink);dot(ctx,x,y-1,ctx->ink);dot(ctx,x,y+1,ctx->ink);}}}
static void pine(struct flan_panorama *ctx,int x,int base,int h,int tone){
 rect(ctx,x-1,base-h,3,h,ctx->ink);
 for(int k=0;k<5;++k){int y=base-h+k*h/7,w=3+k*h/14;P(tone,x,y-7,x-w,y+12,x-2,y+9,x-w-3,y+19,x+w+3,y+19,x+2,y+9,x+w,y+12);}
}
static void ridge(struct flan_panorama *ctx,int y,int depth,int cam,int tone){for(int x=ctx->ox;x<ctx->ox+68;++x){int wx=x+cam,yy=y+wave(wx*2,depth)+wave(wx*5,depth/3);for(int j=yy;j<ctx->art_bottom;++j)shade(ctx,x,j,tone);dot(ctx,x,yy,ctx->ink);}}

/* Acts of this scene: a[k] is the age of one of this kind, or -1. */
static const struct flan_act *act(const struct flan_panorama *ctx,unsigned kind,int *age){
 const struct flan_act *a=flan_act_find(ctx->acts,kind,ctx->wall);
 *age=a?flan_act_age(a,ctx->wall):-1;return a;
}
#define EACH_ACT(ctx,k,a,t) for(int i_=0,t;i_<FLAN_ACTS;++i_)for(const struct flan_act *a=(ctx)->acts?&(ctx)->acts->acts[i_]:NULL;a;a=NULL)if(!a->hollow&&a->kind==(k)&&(t=flan_act_age(a,(ctx)->wall))>=0)
/* 0..256 eased across [from, from+span) of an act. */
static int eased(int t,int from,int span){return fd_smooth(fd_clamp((t-from)*256/span,0,256));}
static int linear(int t,int from,int span){return fd_clamp((t-from)*256/span,0,256);}
/* These authored sources and atlases remain canonical while their art is being revised. */
#include "../../design/proposals/panoramas-20261130/retained.inc"
#include "../../design/proposals/panoramas-20261130/city-views.inc"
#include "../../design/proposals/panoramas-20261130/alley.h"
#include "../../design/proposals/panoramas-20261130/ride.h"
/* The ease-out velocity ramp has an exact integer integral. Repeated draws
 * neither quantize its acceleration again nor assign a new target to the past. */
#define PANORAMA_MAX 3584u
static unsigned ramp_ms(const struct flan_panorama_clock *c){return c->target>c->from?720u:2200u;}
static int panorama_slot(unsigned id){
 return id<4?(int)id:id==36?4:id==42?5:id==38?6:id==43?7:id==44?8:-1;
}
static unsigned panorama_target(unsigned id,unsigned wpm,bool active){
 if(wpm>255)wpm=255;
 /* Distance changes, not the panel's frame rate. Keep slow typing readable. */
 unsigned burst=wpm*wpm;
 return id==1?(active?224+(wpm>112?112:wpm)*2:180):
        id==43?(active?(unsigned)fd_clamp(RIDE_ROUSED+wpm*6+burst/14,RIDE_ROUSED,RIDE_PEAK):RIDE_CALM):
        id==44&&!active?0:
        (id==42||id==44)?(active?(unsigned)fd_clamp(180+wpm*5+burst/7,180,PANORAMA_MAX):72):
        id==2?(active?(unsigned)fd_clamp(256+wpm*8+burst/11,256,2560):0):
        id==3?(active?256+(wpm*4>384?384:wpm*4):192):active?180+2*(wpm>150?150:wpm):100;
}
static uint32_t panorama_elapsed(const struct flan_panorama_clock *c,uint32_t now){
 return (int32_t)(now-c->at)<0?0:now-c->at;
}
static unsigned panorama_speed(const struct flan_panorama_clock *c,uint32_t now){
 uint32_t u=panorama_elapsed(c,now),r=ramp_ms(c);if(u>=r)return c->target;
 int64_t d=(int)c->target-(int)c->from;
 return (unsigned)((int)c->from+d*u*(2*r-u)/(r*r));
}
static uint64_t panorama_phase(const struct flan_panorama_clock *c,uint32_t now){
 uint32_t dt=panorama_elapsed(c,now),r=ramp_ms(c),u=dt<r?dt:r;
 int64_t d=(int)c->target-(int)c->from;
 int64_t ramp=(int64_t)c->from*u+d*u*u*(3*r-u)/(3*r*r);
 return c->phase+(uint64_t)ramp+(uint64_t)c->target*(dt-u);
}
bool flan_panorama_input(struct flan_panorama *ctx,unsigned id,uint32_t at,unsigned wpm,bool active){
 int slot=panorama_slot(id);if(slot<0)return false;
 struct flan_panorama_clock *c=&ctx->clocks[slot];unsigned target=panorama_target(id,wpm,active);
 if(!c->started){*c=(struct flan_panorama_clock){.phase=id==2?0:(uint64_t)at*target,.at=at,.from=id==2?0:target,.target=target,.started=true};return true;}
 if((int32_t)(at-c->at)<0)return false;
 if(target==c->target)return true;
 uint64_t phase=panorama_phase(c,at);unsigned speed=panorama_speed(c,at);
 *c=(struct flan_panorama_clock){.phase=phase,.at=at,.from=speed,.target=target,.started=true};return true;
}
uint32_t flan_panorama_time(const struct flan_panorama *ctx,unsigned id,uint32_t now){
 int slot=panorama_slot(id);if(slot<0||!ctx->clocks[slot].started)return 0;
 return (uint32_t)(panorama_phase(&ctx->clocks[slot],now)/256);
}
static void panorama_write(uint8_t *p,uint64_t n,unsigned bytes){for(unsigned i=0;i<bytes;++i)p[i]=(uint8_t)(n>>(i*8));}
static uint64_t panorama_read(const uint8_t *p,unsigned bytes){uint64_t n=0;for(unsigned i=0;i<bytes;++i)n|=(uint64_t)p[i]<<(i*8);return n;}
bool flan_panorama_checkpoint(const struct flan_panorama *ctx,unsigned id,uint8_t out[FLAN_PANORAMA_CHECKPOINT_BYTES]){
 int slot=panorama_slot(id);if(slot<0||!ctx->clocks[slot].started)return false;
 const struct flan_panorama_clock *c=&ctx->clocks[slot];
 out[0]=1;out[1]=(uint8_t)id;out[2]=out[3]=0;
 panorama_write(out+4,c->at,4);panorama_write(out+8,c->phase,8);panorama_write(out+16,c->from,2);panorama_write(out+18,c->target,2);return true;
}
bool flan_panorama_import(struct flan_panorama *ctx,unsigned id,const uint8_t *p,size_t n){
 int slot=panorama_slot(id);if(slot<0||n!=FLAN_PANORAMA_CHECKPOINT_BYTES||p[0]!=1||p[1]!=id||p[2]||p[3])return false;
 struct flan_panorama_clock c={.at=(uint32_t)panorama_read(p+4,4),.phase=panorama_read(p+8,8),.from=(uint16_t)panorama_read(p+16,2),.target=(uint16_t)panorama_read(p+18,2),.started=true};
 if(c.from>PANORAMA_MAX||c.target>PANORAMA_MAX||c.phase>UINT64_MAX-(uint64_t)INT32_MAX*PANORAMA_MAX)return false;
 ctx->clocks[slot]=c;return true;
}

void flan_panorama_draw(struct flan_panorama *ctx,uint8_t *frame,const struct flan_input *s,
                        unsigned id,uint32_t t,uint32_t age){
 flan_panorama_render(ctx,frame,s,id,t,age,NULL,0);
}
void flan_panorama_render(struct flan_panorama *ctx,uint8_t *frame,const struct flan_input *s,
                          unsigned id,uint32_t t,uint32_t age,
                          const struct flan_duo *acts,uint32_t wall){
 ctx->pixels=frame;ctx->ink=s->dark;ctx->origin=0;ctx->ox=flan_world_x(s->side);ctx->art_bottom=FLAN_CONTENT_END;
 bool pair=s->shared==2;
 ctx->acts=acts;ctx->wall=wall;ctx->stage=pair?136:68;
 uint32_t scene=flan_panorama_time(ctx,id,t);
 /* A lone panel has a full composition, independent of its physical side. */
 if(!pair){
  if(id==0||id==2||id==3)ctx->ox=0;
  else if(id==1)ctx->ox=forest_camera(scene);
  else if(id==36)ctx->ox=34+wave((int)(scene/200),34);
  else if(id==38){
   int ev=(int)(scene%29000u);
   ctx->ox=4+60*fd_smooth((ev<15000?ev:29000-ev)*256/8800)/256;
  }
 }
 switch(id){
  case 0:orbital_selected(ctx,scene,pair);break;
  case 1:forest_selected(ctx,scene);break;
  case 2:train_selected(ctx,scene,t,pair);break;
  case 3:abyss_selected(ctx,scene,pair);break;
  case 36:canal_city(ctx,scene,age);break;
  case 38:paradise(ctx,scene);break;
  case 42:case 44:alley_walk(ctx,scene,pair,id==44,t,
                            panorama_speed(&ctx->clocks[panorama_slot(id)],t));
          alley_acts(ctx,id==44);break;
  /* Distance follows the scene clock. Distortion follows current speed. */
  case 43:ride_home(ctx,scene,t,(int)panorama_speed(&ctx->clocks[7],t),pair);break;
 }
 ctx->pixels=NULL;ctx->acts=NULL;
}

/* Choose the street only on entry. The distance is part of the existing
 * clock snapshot, so joining late needs neither another message nor a seed. */
void flan_barrio_enter(struct flan_panorama *ctx,uint32_t distance){
 ctx->clocks[panorama_slot(44)].phase=(uint64_t)distance*256;
}
uint32_t flan_barrio_start(uint32_t wall){
 return ((wall?noise(wall)%480:0)*ACELL+37)*55u;
}
