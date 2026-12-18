/* SPDX-License-Identifier: GPL-3.0-or-later */
/* What the toss key sets off on the otter's water, seen from above like the rest: a shower on the water,
 * a sea turtle passing below and a duck with her young, which keeps clear of her. */
#pragma once
#include "acts.h"

static void shower(struct flan_otter *ctx,uint8_t *p,unsigned dark,int length,int t){
 for(int k=0;k<128;++k){
  unsigned h=(unsigned)(k*167+59)*2654435761u;h^=h>>15;h*=0x85ebca6bu;h^=h>>13;h&=0xffffff;
  int old=t-k*(length-900)/128-(int)(h&63);
  if(old<0||old>=900||(k*37&127)>=ctx->view_width*128/136)continue;
  int x=4+(int)(h%(unsigned)(ctx->view_width-8)),y=33+(int)((h>>9)%108);
  /* A drop falls in from above, then its ring opens. */
  if(old<130){world_stroke(ctx,p,x+1,y-9+old/22,x,y-5+old/22,dark);continue;}
  int r=2+(old-130)/85;
  ring(ctx,p,dark,x,y,r,(r*5+4)/8,old<520?256:64,old<520?256:40,0,0,0);
  if(old<300){world_pixel(ctx,p,x,y-1-(old-130)/60,dark);}
 }
}
/* An ellipse of the turtle in its own frame: (u, v) from its centre, against half axes a and b. */
static int lobe(int u,int v,int a,int b){return (u*u*64/(a*a)+v*v*64/(b*b));}
static void turtle(struct flan_otter *ctx,uint8_t *p,unsigned dark,int cx,int cy,int heading,int t){
 int sn=fd_sin(heading),cs=fd_sin(heading+64),stroke=fd_sin(t*256/1900);
 /* The front flippers row: forward and out, then swept back along the shell. */
 int sweep=70+stroke*26/256,fs=fd_sin(sweep),fc=fd_sin(sweep+64);
 for(int y=-28;y<=28;++y)for(int x=-28;x<=28;++x){
  int px=cx+x,py=cy+y;
  if(py<30||py>143||px<ctx->view_offset||px>=ctx->view_offset+68)continue;
  int u=(x*cs+y*sn)/64,v=(y*cs-x*sn)/64,av=v<0?-v:v,part=0,f;  /* quarter pixels */
  if((f=lobe(u,v,52,42))<=64)part=f>50?1:2;
  else if((f=lobe(u-68,v,18,14))<=64)part=f>34?1:3;
  else{
   int du=u-30,dv=av-30,a=(du*fc+dv*fs)/256-34,b=(dv*fc-du*fs)/256+a*a/190;
   if((f=lobe(a,b,40,12))<=64)part=f>30?1:3;
   else if((f=lobe(u+50,av-34+stroke/64,20,10))<=64)part=f>26?1:3;
   else if((f=lobe(u+60,v,10,5))<=64)part=1;
  }
  if(!part)continue;
  int ink=part==1;
  if(part==2){
   /* Scutes: a ridge of hexagons down the back, ribs out to the rim. */
   int cell=((u+200)%36)-18,ridge=av-16;
   ink=(ridge>=-2&&ridge<=1+(cell*cell)/90)||(av>16&&(cell>=-2&&cell<=1))||(av<=16&&(cell>=16||cell<=-17));
  }else if(part==3)ink=((px*3+py*5)%11)<3;
  world_pixel(ctx,p,px,py,ink?(int)dark:!dark);
 }
 if(stroke>120)for(int k=0;k<2;++k){int q=(k?1:-1)*20;world_stroke(ctx,p,cx-(22*cs+q*sn)/256,cy-(22*sn-q*cs)/256,cx-(27*cs+q*sn)/256,cy-(27*sn-q*cs)/256,(int)dark);}
}
static void afloat(struct flan_otter *ctx,uint8_t *p,unsigned dark,const uint32_t *art,int w,int h,int x,int y,int dir,int t){
 if(x<ctx->view_offset-20||x>ctx->view_offset+88)return;
 int bob=fd_sin(t/9)*3/512;
 act_sprite(p,art,w,h,x-ctx->view_offset,y-h+bob,dir,1,1,(int)dark);
 /* The bow wave opens behind it. */
 for(int k=0;k<3;++k){int back=w/2+1+k*4+t/90%4;
  world_stroke(ctx,p,x-dir*back,y-2-k,x-dir*(back+3),y-3-k,(int)dark);world_stroke(ctx,p,x-dir*back,y+k,x-dir*(back+3),y+1+k,(int)dark);}
}
/* Below the surface, under the kelp and under her: the sea turtle. */
static void nutria_below(struct flan_otter *ctx,uint8_t *p,unsigned dark,const struct flan_duo *duo,uint32_t now){
 const struct flan_act *a;int t,width=ctx->view_width;
 if((t=act_age(duo,1,now,&a))>=0){
  int dir=a->seed&1?-1:1,run=width+64,x=-20+run*t/a->length,wave=x*256/90+a->seed;
  /* One panel alone sends it wide of the sleeper. */
  int deep=width>68?25:9,y=(width>68?88:a->seed&2?124:50)+fd_sin(wave)*deep/256,slope=act_bearing(90*256,fd_sin(wave+64)*deep*6);
  turtle(ctx,p,dark,dir>0?x:width-x,y,dir>0?slope:128-slope,t);
 }
}
/* On the water, under her: rain. */
static void nutria_acts(struct flan_otter *ctx,uint8_t *p,unsigned dark,const struct flan_duo *duo,uint32_t now){
 const struct flan_act *a;int t;
 /* A second shower in a burst rains over the first. */
 for(int i=0;duo&&i<FLAN_ACTS;++i)if((a=&duo->acts[i])->length&&!a->kind&&(t=flan_act_age(a,now))>=0)shower(ctx,p,dark,a->length,t);
}
/* On the water beside her: a duck with her young keeps well clear of the otter, paddling across below her
 * flippers in a line. */
static void nutria_above(struct flan_otter *ctx,uint8_t *p,unsigned dark,const struct flan_duo *duo,uint32_t now){
 const struct flan_act *a;int t,width=ctx->view_width;
 if((t=act_age(duo,2,now,&a))<0)return;
 int dir=a->seed&1?-1:1,x=-6+(width+86)*t/a->length;
 for(int k=5;k>=0;--k){
  int X=x-(k?11+k*12:0)+(k?fd_sin(t/14+k*70)*2/256:0),Y=143+fd_sin(X*2+20)*2/256;
  if(dir<0)X=width-X;
  if(k)afloat(ctx,p,dark,DUCKLING(0),X,Y,dir,t+k*331);else afloat(ctx,p,dark,DUCK(0),X,Y,dir,t);
 }
}
