/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "panoramas.h"
#include "render.h"
#include "drawing.h"
#include <stdlib.h>
static const unsigned char bayer[4][4]={{0,8,2,10},{12,4,14,6},{3,11,1,9},{15,7,13,5}};
static int mod(int a,int m){return (a%m+m)%m;}
static int wave(int a,int h){return fd_sin(a)*h/256;}
static unsigned noise(unsigned a){a^=a>>16;a*=0x7feb352d;a^=a>>15;a*=0x846ca68b;return a^(a>>16);}
static void dot(struct flan_panorama *ctx,int x,int y,int c){if(y>=28&&y<ctx->art_bottom)fd_pixel(ctx->pixels,x-ctx->origin-ctx->ox,y,c);}
static void line(struct flan_panorama *ctx,int x,int y,int a,int b,int c){int dx=abs(a-x),sx=x<a?1:-1,dy=-abs(b-y),sy=y<b?1:-1,e=dx+dy;for(;;){dot(ctx,x,y,c);if(x==a&&y==b)break;int z=2*e;if(z>=dy){e+=dy;x+=sx;}if(z<=dx){e+=dx;y+=sy;}}}
static void rect(struct flan_panorama *ctx,int x,int y,int w,int h,int c){for(int yy=y;yy<y+h;++yy)for(int xx=x;xx<x+w;++xx)dot(ctx,xx,yy,c);}
static void shade(struct flan_panorama *ctx,int x,int y,int level){dot(ctx,x,y,bayer[y&3][(x-ctx->origin)&3]<level?ctx->ink:!ctx->ink);}
static void poly_edges(struct flan_panorama *ctx,const int *p,int n,int level,unsigned edges){
 int top=145,bot=28,left=200,right=-60;
 for(int i=0;i<n;++i){if(p[i*2]<left)left=p[i*2];if(p[i*2]>right)right=p[i*2];if(p[i*2+1]<top)top=p[i*2+1];if(p[i*2+1]>bot)bot=p[i*2+1];}
 top=fd_clamp(top,28,144);bot=fd_clamp(bot,28,144);left=fd_clamp(left,ctx->ox+ctx->origin,ctx->ox+ctx->origin+67);right=fd_clamp(right,ctx->ox+ctx->origin,ctx->ox+ctx->origin+67);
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
static void ridge(struct flan_panorama *ctx,int y,int depth,int cam,int tone){for(int x=ctx->ox;x<ctx->ox+68;++x){int wx=x+cam,yy=y+wave(wx*2,depth)+wave(wx*5,depth/3);for(int j=yy;j<145;++j)shade(ctx,x,j,tone);dot(ctx,x,yy,ctx->ink);}}

/* These authored sources and atlases remain canonical while their art is being revised. */
#include "../../design/proposals/panoramas-20261130/retained.inc"
#include "../../design/proposals/panoramas-20261130/city-views.inc"
#include "../../design/proposals/panoramas-20261130/alley.h"
#include "../../design/proposals/panoramas-20261130/ride.h"
/* A 2.8 s ease-out velocity ramp has an exact integer integral. Repeated draws
 * neither quantize its acceleration again nor assign a new target to the past. */
#define PANORAMA_RAMP_MS 2800u
static int panorama_slot(unsigned id){
 return id<4?(int)id:id==36?4:id==42?5:id==38?6:id==43?7:-1;
}
static unsigned panorama_target(unsigned id,unsigned wpm,bool active){
 if(wpm>255)wpm=255;
 return id==43?(active?(unsigned)fd_clamp(RIDE_ROUSED+(int)wpm*6,RIDE_ROUSED,RIDE_PEAK):RIDE_CALM):
        id==42?(active?(unsigned)fd_clamp(180+(int)wpm*5,180,850):72):
        id==2?(active?(unsigned)fd_clamp(256+(int)wpm*8,256,1440):0):
        id==3?(active?256+(wpm*4>256?256:wpm*4):192):active?180+(wpm>120?120:wpm):100;
}
static uint32_t panorama_elapsed(const struct flan_panorama_clock *c,uint32_t now){
 return (int32_t)(now-c->at)<0?0:now-c->at;
}
static unsigned panorama_speed(const struct flan_panorama_clock *c,uint32_t now){
 uint32_t u=panorama_elapsed(c,now);if(u>=PANORAMA_RAMP_MS)return c->target;
 int64_t d=(int)c->target-(int)c->from;
 return (unsigned)((int)c->from+d*u*(2*PANORAMA_RAMP_MS-u)/(PANORAMA_RAMP_MS*PANORAMA_RAMP_MS));
}
static uint64_t panorama_phase(const struct flan_panorama_clock *c,uint32_t now){
 uint32_t dt=panorama_elapsed(c,now),u=dt<PANORAMA_RAMP_MS?dt:PANORAMA_RAMP_MS;
 int64_t d=(int)c->target-(int)c->from;
 int64_t ramp=(int64_t)c->from*u+d*u*u*(3*PANORAMA_RAMP_MS-u)/(3*PANORAMA_RAMP_MS*PANORAMA_RAMP_MS);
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
 if(c.from>1440||c.target>1440||c.phase>UINT64_MAX-(uint64_t)INT32_MAX*1440)return false;
 ctx->clocks[slot]=c;return true;
}

void flan_panorama_draw(struct flan_panorama *ctx,uint8_t *frame,const struct flan_input *s,
                        unsigned id,uint32_t t,uint32_t age){
 ctx->pixels=frame;ctx->ink=s->dark;ctx->origin=0;ctx->ox=flan_world_x(s->side);ctx->art_bottom=145;
 switch(id){
  case 0:orbital_selected(ctx,flan_panorama_time(ctx,id,t));break;
  case 1:forest_selected(ctx,flan_panorama_time(ctx,id,t));break;
  case 2:train_selected(ctx,flan_panorama_time(ctx,id,t),t,s->shared==2);break;
  case 3:abyss_selected(ctx,flan_panorama_time(ctx,id,t));break;
  case 36:canal_city(ctx,flan_panorama_time(ctx,id,t),age);break;
  case 38:paradise(ctx,flan_panorama_time(ctx,id,t),age);break;
  case 42:alley_walk(ctx,flan_panorama_time(ctx,id,t),s->shared==2);break;
  /* How far the ride has come is its clock; how strange it looks is its speed. */
  case 43:ride_home(ctx,flan_panorama_time(ctx,id,t),t,(int)panorama_speed(&ctx->clocks[7],t),s->shared==2);break;
 }
 ctx->pixels=NULL;
}
