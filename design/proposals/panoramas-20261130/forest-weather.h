/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Seasons share the authored landscape; fixed particle lanes need no state. */
#include "forest-foliage-mask.h"
static void forest_canopy(struct flan_panorama *ctx,uint32_t t){
 unsigned season=t/60000u%4,u=t%60000u;
 int q=fd_clamp((int)u*256/45000,0,256);
 int loss=season==0?255-255*q/256:season==1?0:season==2?85*q/256:85+170*q/256;
 unsigned offset=0;
 for(unsigned k=0;k<FOREST_FOLIAGE_CLUMP_COUNT;++k){
  const uint8_t *c=forest_foliage_clumps[k];int x0=c[0],y0=c[1]+28,w=c[2],h=c[3];
  if(loss>=c[4])for(int y=0;y<h;++y)for(int x=0;x<w;++x)
   if(fd_bit(forest_foliage_bits+offset,y*w+x))dot(ctx,x0+x,y0+y,!ctx->ink);
  unsigned part=c[4]<=85?2:3;
  int start=c[4]<=85?c[4]*45000/85:(c[4]-85)*45000/170,age=(int)u-start;
  if(season==part&&age>=0&&age<4200){
   int x=x0+w/2+age/350+wave(age/35+k*37,3),y=y0+age*102/4200;
   dot(ctx,x,y,ctx->ink);dot(ctx,x+1,y+1,ctx->ink);dot(ctx,x+2,y,ctx->ink);
  }
  offset+=(w*h+7)/8;
 }
}
static int forest_snow(uint32_t t){
 unsigned season=t/60000u%4,u=t%60000u;
 return season==3?fd_smooth((int)u*256/45000):season==0?256-fd_smooth((int)u*256/18000):0;
}
static void forest_season_ground(struct flan_panorama *ctx,uint32_t t){
 int snow=forest_snow(t);
 /* Snow settles on the real bridge crown, left roots and the right bank. */
 static const uint8_t ledges[][4]={
  {79,103,96,95},{96,95,113,93},{113,93,132,97},
  {7,124,19,127},{19,127,32,128},{36,134,48,137},
  {112,132,123,129},{123,129,134,130},
  {25,61,39,55},{39,55,53,51},{77,43,94,43}
 };
 for(unsigned k=0;k<sizeof ledges/sizeof *ledges;++k){
  int x0=ledges[k][0],y0=ledges[k][1],x1=ledges[k][2],y1=ledges[k][3];
  int cover=fd_clamp(snow-(int)(noise(k+190)%96),0,160);
  int length=(x1-x0)*cover/160;
  for(int x=x0;x<x0+length;++x){int y=y0+(y1-y0)*(x-x0)/(x1-x0);
   /* Find the surface locally; never suspend a cap over an empty pixel. */
   int at=y;while(at<y+4&&!fd_bit(forest_texture,(at-28)*136+x))++at;
   if(at==y+4)continue;
   int depth=1+fd_clamp((snow-80)/48,0,3);
   int edge=(x==x0||x==x0+length-1);
   for(int dy=0;dy<depth-edge;++dy)dot(ctx,x,at-dy,1);
   if(!ctx->ink&&depth>edge)dot(ctx,x,at-(depth-edge),0);
   dot(ctx,x,at+1,0);
  }
 }
 unsigned season=t/60000u%4,u=t%60000u;
 if((season==0&&u>12000)||season==1||(season==2&&u<12000)){
  static const uint8_t flowers[][2]={{34,134},{41,138},{122,137},{129,134}};
  for(unsigned i=0;i<4;++i){int age=season==0?(int)u-12000-(int)i*2500:22000;
   if(age<0)continue;int x=flowers[i][0],y=flowers[i][1],h=season==2?4-(int)u/3000:fd_clamp(age/1200,0,4);
   line(ctx,x,y,x,y-h,0);
   if(age>6500&&h>1){line(ctx,x-1,y-h,x+1,y-h,1);dot(ctx,x,y-h-1,1);dot(ctx,x,y-h,0);}
  }
 }
 if(season==2||season==3){
  static const uint8_t piles[][3]={{30,133,7},{43,139,6},{121,133,9}};
  int growth=season==2?fd_smooth((int)u*256/42000):256-snow;
  for(unsigned i=0;i<3;++i){int rx=piles[i][2]*growth/256;
   for(int dx=-rx;dx<=rx;++dx){int y=piles[i][1]+dx*dx/40,depth=(rx-abs(dx))/3;
    for(int dy=-depth;dy<=1;++dy)dot(ctx,piles[i][0]+dx,y+dy,((dx+i*3+dy*2)&3)==0?1:0);
   }
  }
 }
 if(season==2||season==3)for(unsigned i=0;i<5;++i){
  unsigned seed=noise(t/240000u*13+i+234);int age=(int)u+(season==3?60000:0)-3000-(int)(seed%22000u);
  if(season==3&&snow>(int)(noise(i+917)%180)+64)continue;
  if(age<0)continue;
  int q=fd_clamp(age*256/11000,0,256),x=43+(int)(seed%74);
  int start=46+(int)(seed>>8)%23,end=128+(int)(seed>>16)%11;
  x+=q*8/256+wave(age/35+i*51,4)*(256-q)/256;
  int y=start+(end-start)*q/256;
  line(ctx,x-1,y,x+2,y,1);dot(ctx,x,y-1,1);dot(ctx,x,y,0);dot(ctx,x+1,y+1,0);
 }
}
static void forest_weather(struct flan_panorama *ctx,uint32_t t){
 unsigned season=t/60000u%4,u=t%60000u,year=t/240000u;
 /* Particles are admitted at the top. Their full trajectories finish when a
  * shower ends instead of disappearing as a density threshold changes. */
 int shower=season!=3&&u>=14000&&u<40000;
 for(int snow=0;snow<2;++snow)for(int i=0;i<(snow?15:18);++i){
  unsigned seed=noise((unsigned)i+year*37+0x51a),period=snow?7600+seed%4200:1800+seed%800;
  unsigned offset=seed%period,age=(t+offset)%period,born=t-age;
  if(age>t)continue;
  unsigned birth_season=born/60000u%4,birth_u=born%60000u;
  int admitted=snow?(birth_season==3||(birth_season==0&&birth_u<9000)):
      birth_season!=3&&birth_u>=14000&&birth_u<40000&&(birth_season==1||i<12);
  if(!admitted)continue;
  int y=27+(int)(age*123/period),x=(int)(seed%148)-6;
  if(snow){x+=wave((int)age/45+i*61,4)+(int)(age*5/period);
   dot(ctx,x,y,1);if(i%5==0){dot(ctx,x-1,y,1);dot(ctx,x+1,y,1);dot(ctx,x,y-1,1);dot(ctx,x,y+1,1);}
   if(!ctx->ink)dot(ctx,x,y,0);
  }else{int drift=(int)(age*10/period);x+=drift;
   /* Rain glints at night and remains legible against the bright daytime sky. */
   line(ctx,x,y,x+1,y+3,ctx->ink);
   if(y>=139&&y<143){line(ctx,x-2,142,x,141,ctx->ink);dot(ctx,x+2,142,ctx->ink);}
  }
 }
 /* Summer storms show a distant fork, screened by the existing canopy. */
 unsigned bolt_at=22000+noise(year+813)%7000;
 if(season==1&&shower&&u>=bolt_at&&u<bolt_at+650){
  unsigned age=u-bolt_at;
  if(age<200||(age>=400&&age<550)){
   static const int8_t bolt[][2]={{105,34},{100,46},{106,45},{97,62},{102,60},{93,78}};
   for(int k=0;k<5;++k){int x0=bolt[k][0],y0=bolt[k][1],x1=bolt[k+1][0],y1=bolt[k+1][1];
    int n=abs(y1-y0)+abs(x1-x0);
    for(int j=0;j<=n;++j){int x=x0+(x1-x0)*j/n,y=y0+(y1-y0)*j/n;
     if(!fd_bit(forest_texture,(y-28)*136+x))dot(ctx,x,y,ctx->ink);
    }
   }
  }
 }
}
