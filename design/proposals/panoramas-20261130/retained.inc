/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Selected studies: world coordinates, fixed integer clocks and authored silhouettes. */
static int root_i(int n){int a=0,b=1<<14;while(b>n)b>>=2;while(b){if(n>=a+b){n-=a+b;a=(a>>1)+b;}else a>>=1;b>>=2;}return a;}
static void ellipse_arc(struct flan_panorama *ctx,int cx,int cy,int rx,int ry,int slope,int from,int to,int color){
 for(int a=from;a<=to;++a){int x=wave(a,rx);dot(ctx,cx+x,cy+wave(a+64,ry)+x*slope/64,color);}
}
static void orbital_annulus(struct flan_panorama *ctx,int cx,int cy,int radius,int slope,int front){
 int from=front?192:64,to=front?320:192;
 /* Broad rings and a real Cassini gap retain their silhouette at native resolution. */
 for(int k=radius+3;k<=radius+8;++k){if(k==radius+6)continue;
  for(int a=from;a<=to;++a){int x=wave(a,k),y=wave(a+64,k/4)+x*slope/64;
   shade(ctx,cx+x,cy+y,k<radius+6?11:k<radius+8?6:14);}}
 ellipse_arc(ctx,cx,cy,radius+3,(radius+3)/4,slope,from,to,ctx->ink);
 ellipse_arc(ctx,cx,cy,radius+8,(radius+8)/4,slope,from,to,ctx->ink);
}
static void orbit_sky_acts(struct flan_panorama *,int cx,int cy,int r,int dish);
static void orbit_reply(struct flan_panorama *,int cx,int cy,int r);
static void orbit_launch(struct flan_panorama *,bool pair);
static void orbital_selected(struct flan_panorama *ctx,uint32_t t,bool pair){
 /* In the solo view the moon passes over the receiver. Its lowest
  * pixel is 60 + 3 + 22 + 5 = 90, with the receiver starting at 92. */
 unsigned era=t/71000u,age=t%71000u;
 int cx=(pair?96:34)+bob_pixel((int)t/220),cy=(pair?68:60)+wave((int)t/240,3);
 int r=(pair?23:19)+bob_pixel((int)t/330);
 int slope=-20+wave((int)t/360,9),spin=(int)t/50;
 for(unsigned i=0;i<23;++i){unsigned h=noise(i+118);int x=h%136,y=30+h/136%91;
  dot(ctx,x,y,ctx->ink);
  /* Stagger diffraction spikes across the sky behind the planet and dish. */
  unsigned glint=(t/185+i*17)%47;
  if(i%11==0||glint<4){dot(ctx,x-1,y,ctx->ink);dot(ctx,x+1,y,ctx->ink);}
  if(glint==1||glint==2){dot(ctx,x,y-1,ctx->ink);dot(ctx,x,y+1,ctx->ink);}}
 orbit_sky_acts(ctx,cx,cy,r,pair?29:24);
 int orbit=(int)(t%12500)*256/12500,sx=cx+wave(orbit,pair?32:26),sy=cy+wave(orbit+64,22),near=fd_sin(orbit+64)>=0;
 if(age>21000&&age<42000){int q=(int)(age-21000),x=-14+q*162/21000,y=(pair?44:39)+wave(q/220,4);
  /* Distant plane, above the foreground instrument. The globe occludes it. */
  rect(ctx,x-2,y-2,5,5,ctx->ink);dot(ctx,x-1,y-1,!ctx->ink);
  for(int dir=-1;dir<=1;dir+=2){int X=x+dir*5;
   rect(ctx,dir<0?X-4:X,y-4,5,9,ctx->ink);
   for(int k=1;k<4;k+=2)line(ctx,dir<0?X-4+k:X+k,y-3,dir<0?X-4+k:X+k,y+3,!ctx->ink);
   line(ctx,x+dir*2,y,X,y,ctx->ink);}
  line(ctx,x,y-2,x+1,y-6,ctx->ink);dot(ctx,x+2,y-6,ctx->ink);
 }
 if(!near){oval(ctx,sx,sy,5,5,0);oval(ctx,sx,sy,4,4,9);ring(ctx,sx,sy,4,4,ctx->ink);}
 orbital_annulus(ctx,cx,cy,r,slope,0);
 /* Rasterize each row as one chord. The upper limb separates the probe
  * and the far moon from the globe even at grazing angles. */
 if(cx-r-1<ctx->ox+68)for(int y=-r-1;y<=r;++y){
  int rr=r*r-y*y,span=rr<0?-1:root_i(rr);
  if(y<=0)for(int x=span+1;x*x<=rr+2*r+1;++x){
   dot(ctx,cx-x,cy+y,!ctx->ink);dot(ctx,cx+x,cy+y,!ctx->ink);
  }
  for(int x=-span;x<=span;++x){
   int z=root_i(rr-x*x),light=fd_clamp(5+(z-x-y)*12/27,1,16);
   int belt=mod(y+(x*9-z*12)/64+bob_pixel(x*2+spin),10);
   if(belt<2&&light>5)light-=4;
   if(abs(y-x*slope/64+4)<2&&x>-18&&light>4)light=2;
   shade(ctx,cx+x,cy+y,light);
  }
 }
 orbit_reply(ctx,cx,cy,r);
 orbital_annulus(ctx,cx,cy,r,slope,1);
 if(near){oval(ctx,sx,sy,6,6,0);oval(ctx,sx-1,sy-1,4,4,14);ring(ctx,sx,sy,5,5,ctx->ink);dot(ctx,sx-2,sy, !ctx->ink);dot(ctx,sx,sy-2,!ctx->ink);}
 /* Unequal encounters: a long comet, a solar probe and a moon crossing the limb. */
 unsigned start=6000+noise(era+90)%3500;
 if(age>start&&age<start+7200){int q=(int)(age-start),x=-26+q*189/7200,y=34+q*19/7200;
  oval(ctx,x,y,3,3,0);
  for(int k=3;k<25;++k){int row=y-k/5,flare=k<13&&k%2;
   dot(ctx,x-k,row-1,!ctx->ink);dot(ctx,x-k,row,ctx->ink);
   if(flare)dot(ctx,x-k,row+1,ctx->ink);
   dot(ctx,x-k,row+1+flare,!ctx->ink);}
  oval(ctx,x,y,2,2,16);}
 if(age>50000&&age<61500){int q=fd_smooth((int)(age-50000)*256/11500),x=-12+q*(pair?160:92)/256,y=cy-8;
  oval(ctx,x,y,8,8,0);ellipse_arc(ctx,x,y,8,8,0,8,135,ctx->ink);ellipse_arc(ctx,x-1,y+2,3,2,0,30,210,ctx->ink);}
 orbit_launch(ctx,pair);
 /* Continuous ground sits behind every foreground object. Crater rims belong
  * to that plane rather than floating above a baseline. */
 for(int x=ctx->ox;x<ctx->ox+68;++x){int horizon=132+wave(x*2,2);
  for(int y=horizon;y<ctx->art_bottom;++y)shade(ctx,x,y,3);
  dot(ctx,x,horizon,ctx->ink);
 }
 for(int k=0;k<2;++k){int x=pair?(k?116:88):(k?61:47),y=k?140:137,rx=k?6:11;
  oval(ctx,x,y,rx,2,ctx->ink?0:10);
  ellipse_arc(ctx,x,y-1,rx,3,0,130,253,ctx->ink);
  ellipse_arc(ctx,x+1,y+1,rx-2,1,0,3,118,!ctx->ink);
 }
 /* Foreground radio telescope: curved reflector, offset feed, solid azimuth mount.
  * No triangular support across the aperture. All hardware occludes the sky. */
 int dx=pair?29:24,dy=108,tilt=-12+wave((int)t/620,4);
 for(int x=-22;x<=22;++x){int rim=dy+x*tilt/64,depth=(484-x*x)*15/484;
  for(int y=-3;y<=depth+2;++y){
   int tone=y<0?0:fd_clamp(3+(x+22)/5+y/2,2,13);
   shade(ctx,dx+x,rim+y,tone);
  }
  dot(ctx,dx+x,rim-3,ctx->ink);dot(ctx,dx+x,rim+depth+2,ctx->ink);
  if(x%7==0)line(ctx,dx+x,rim+1,dx+x*3/5,rim+depth-1,ctx->ink);
 }
 /* Rim has depth; an offset boom reaches the focus without making a roof. */
 line(ctx,dx-21,dy+2,dx-11,dy-12,ctx->ink);line(ctx,dx-20,dy+3,dx-10,dy-11,ctx->ink);
 line(ctx,dx-11,dy-12,dx+1,dy-14,ctx->ink);rect(ctx,dx-1,dy-16,5,5,ctx->ink);dot(ctx,dx,dy-15,!ctx->ink);
 /* Elevation yoke and the ribbed cylindrical pedestal stand on a platform. */
 P(0,dx-8,122,dx-8,128,dx-4,132,dx+5,132,dx+9,128,dx+9,121);
 line(ctx,dx-7,124,dx-4,129,ctx->ink);line(ctx,dx+7,124,dx+4,129,ctx->ink);
 rect(ctx,dx-4,130,9,9,ctx->ink);line(ctx,dx-2,131,dx-2,137,!ctx->ink);line(ctx,dx+1,131,dx+1,137,!ctx->ink);
 P(16,dx-12,138,dx+12,138,dx+17,142,dx-17,142);line(ctx,dx-11,139,dx+11,139,!ctx->ink);
 /* The service hut stands on the same ground as the telescope. */
 P(0,1,130,8,126,15,129,15,140,1,140);P(8,8,126,15,129,15,140,8,137);
 rect(ctx,3,132,3,5,ctx->ink);

}
#include "forest.h"
#include "deer-poses.h"
#include "fox-poses.h"
#include "forest-turns.h"
#include "acts.h"
static int bridge_deck(int x){
 return x<96?96+(96-x)*8/17:x<113?96-(x-96)*2/17:94+(x-113)*4/19;
}
/* Register the supporting paws on the stone arch. Use vertical runs to
 * separate the silhouette from foliage without outlining each interior pixel. */
static void forest_pose(struct flan_panorama *ctx,const uint8_t *a,int w,int h,int n,int cx,int feet,int flip,int bridge){
 int sole=h-1;while(sole>0){int covered=0;for(int x=0;x<w;++x)covered|=fd_bit(a+n,sole*w+x);if(covered)break;--sole;}
 for(int pass=0;pass<2;++pass)for(int x=0;x<w;++x){
  int X=cx-w/2+(flip?w-1-x:x);
  if(X<ctx->ox-2||X>ctx->ox+69)continue;
  int floor=bridge?bridge_deck(fd_clamp(X,cx-10,cx+10)):feet;
  for(int y=0;y<=sole;++y){
   if(!fd_bit(a+n,y*w+x))continue;
   int Y=floor-sole+y;
   if(bridge&&X<62+(112-Y)/5)continue;
   if(pass){dot(ctx,X,Y,fd_bit(a,y*w+x));continue;}
   while(y<sole&&fd_bit(a+n,(y+1)*w+x))++y;
   for(int dx=-2;dx<=2;++dx){
    int margin=abs(dx)==2?1:2,bottom=floor-sole+y+margin;
    line(ctx,X+dx,Y-margin,X+dx,bottom>floor?floor:bottom,1);
   }
  }
 }
}
static void forest_bird(struct flan_panorama *ctx,int x,int y,int direction,unsigned pose,int fish){
 /* Beak to the right, compact body and three authored wing silhouettes. */
 static const uint16_t frames[4][10]={
  {0x000,0x060,0x0f8,0x1fe,0x3e0,0x7c0,0x3c0,0x120,0x120,0x000},
  {0x300,0x380,0x1e0,0x0f8,0x1fe,0x3e0,0x7c0,0x380,0x100,0x000},
  {0x000,0x000,0x060,0x0f8,0x1fe,0x7e0,0x3f0,0x018,0x00c,0x004},
  {0x000,0x060,0x0f8,0x1fe,0x3e0,0x7f0,0x018,0x000,0x000,0x000}};
 for(int pass=0;pass<2;++pass)for(int yy=0;yy<10;++yy)for(int xx=0;xx<12;++xx){
  if(!(frames[pose][yy]&(1u<<(11-xx))))continue;int X=x+direction*(xx-6),Y=y+yy-5;
  if(!pass){for(int d=-1;d<=1;++d){dot(ctx,X+d,Y,1);dot(ctx,X,Y+d,1);}}else dot(ctx,X,Y,0);
 }
 dot(ctx,x+direction*2,y-2,1);
 if(fish){int X=x+direction*5;line(ctx,X,y-1,X,y+3,ctx->ink);dot(ctx,X-1,y+3,ctx->ink);dot(ctx,X+1,y+3,ctx->ink);}
}
/* Each group includes all four encounters. Odd strides prevent a repeat at a seam. */
static unsigned forest_kind(unsigned cycle){
 unsigned seed=noise(cycle/4+0x641);
 return ((cycle&3)*(1+(seed&2))+((seed>>1)&2))&3;
}
static int forest_camera(uint32_t t){
 unsigned cycle=t/39000u;
 int to=forest_kind(cycle)<2?7:68;
 int from=cycle?(forest_kind(cycle-1)<2?7:68):to;
 return from+(to-from)*fd_smooth((int)(t%39000u)*256/2400)/256;
}
static void forest_fauna(struct flan_panorama *ctx,uint32_t t){
 unsigned cycle=t/39000u,seed=noise(cycle+0x641),kind=forest_kind(cycle),begin=2500+seed%4200,u=t%39000u;
 if(u<begin||u>begin+25500)return;unsigned age=u-begin;
 if(kind<2){
  int leaving=age>=18000,walk=age<6500||leaving;
  int q=age<6500?fd_smooth((int)age*256/6500):leaving?256-fd_smooth((int)(age-18000)*256/7500):256;
  int x=-18+65*q/256,feet=140,frame;
  /* Turn toward the viewer before walking back, with planted feet.
   * The middle view is held one beat longer so it survives a fast clock. */
  if(age>=16800&&age<18000){
   int step=(int)(age-16800)/200,k=step<3?step:5-step;
   if(kind)forest_pose(ctx,fox_turn[k],FOX_TURN_W,FOX_TURN_H,FOX_TURN_N,x,feet,step>=4,0);
   else forest_pose(ctx,deer_turn[k],DEER_TURN_W,DEER_TURN_H,DEER_TURN_N,x,feet,step>=4,0);
   return;
  }
  if(walk)frame=(abs(x+18)/2)%4;
  else{unsigned a=age-6500,again=5000+(seed>>12)%2200;
   if(a>=again)a-=again;
   unsigned end=age-6500>=again?2600:3750;
   frame=a<700?4:a<1200?5:a<end?6+(a/250)%2:a<end+500?5:4;}
  if(kind)forest_pose(ctx,fox_poses[frame],FOX_W,FOX_H,FOX_N,x,feet,leaving,0);
  else forest_pose(ctx,deer_poses[frame],DEER_W,DEER_H,DEER_N,x,feet,leaving,0);
  if(!walk&&frame>=6){int r=1+(age/280)%4;ellipse_arc(ctx,61,140,r,1,0,0,256,ctx->ink);}
 }else if(kind==2){
  int x=121,y=118,phase=(int)age,direction=-1;
  if(phase>=6000&&phase<10000){int q=(phase-6000)*256/4000;x=121-17*q/256;y=118-20*wave(q/2,256)/256+6*q/256;}
  else if(phase>=10000&&phase<14000){int q=(phase-10000)*256/4000;x=104+17*q/256;y=124-6*q/256-18*wave(q/2,256)/256;direction=1;}
  if(phase<2200||phase>=20000){
   int q=fd_smooth((phase<2200?2200-phase:phase-20000)*256/2200);
   x+=27*q/256;y-=31*q/256;
  }
  if(phase>=14000)direction=1;
  int flying=phase<2200||(phase>=6000&&phase<14000)||phase>=20000;
  forest_bird(ctx,x,y,direction,flying?1+(age/100)%3:0,phase>=10000&&phase<18000);
  if(phase>=9900&&phase<11700)ellipse_arc(ctx,104,124,2+(phase-9900)/250,1+(phase-9900)/700,0,0,256,ctx->ink);
 }else{
  /* Cross behind the left bank, following the same crown as the snow.
   * Three pixels per stance, a twelve-pixel gait. Never restart on the bridge. */
  if(age>=5200)return;
  int dist=(int)age*112/5200,x=44+dist;
  forest_pose(ctx,fox_poses[(dist/3)%4],FOX_W,FOX_H,FOX_N,x,0,0,1);
 }
}
/* The fern in the corner grows nearer to us than the trunk. Deer and fox come
 * out from behind it and go back the same way; its fronds part as they pass. */
static void forest_fern(struct flan_panorama *ctx,uint32_t t){
 /* From the back of the clump to the front: the bend and the tip of each blade. */
 static const int8_t fronds[][4]={
  {2,-24,3,-38},{9,-25,14,-34},{-3,-20,-8,-31},{14,-21,24,-27},{5,-19,8,-29},{-1,-16,-3,-25},{10,-17,18,-24},{16,-14,29,-16},{6,-13,11,-20},{11,-9,23,-12},{1,-9,1,-16}};
 unsigned cycle=t/39000u,u=t%39000u,begin=2500+noise(cycle+0x641)%4200;
 int age=(int)u-(int)begin,push=0;
 if(forest_kind(cycle)<2){
  if(age>0&&age<4600)push=linear(age,0,900)-linear(age,2900,1700);
  else if(age>21000&&age<26500)push=linear(age,21000,900)-linear(age,24600,1900);
 }
 if(ctx->ox>40)return;
 for(unsigned k=0;k<sizeof fronds/sizeof *fronds;++k){
  int sway=wave((int)t/34+(int)k*47,1)+wave((int)t/(push?5:60)+(int)k*71,3)*push/256;
  int bx=6+fronds[k][0],by=149+fronds[k][1],tx=6+fronds[k][2]+sway,ty=149+fronds[k][3]+abs(sway)/2;
  int flat=abs(tx-6)>abs(ty-149);
  for(int pass=0;pass<2;++pass)for(int i=0;i<=64;++i){
   /* A quadratic blade, widest a third of the way up. */
   int q=i*4,r=256-q;
   int x=(6*r*r+2*bx*r*q+tx*q*q)>>16,y=(149*r*r+2*by*r*q+ty*q*q)>>16;
   int w=i<24?i/8:(64-i)/13;
   if(!pass)rect(ctx,flat?x-1:x-w-1,flat?y-w-1:y-1,flat?3:2*w+3,flat?2*w+3:3,!ctx->ink);
   else if(flat)rect(ctx,x,y-w,1,2*w+1,ctx->ink);
   else rect(ctx,x-w,y,2*w+1,1,ctx->ink);
  }
 }
}
#include "forest-weather.h"
static void forest_selected(struct flan_panorama *ctx,uint32_t t){
 unsigned season=t/60000u%4;
 for(int y=0;y<116;++y)for(int x=ctx->ox;x<ctx->ox+68;++x)dot(ctx,x,y+28,fd_bit(forest_texture,y*136+x)?ctx->ink:!ctx->ink);
 /* Four isolated authored leaf clusters bend from their fixed lower row in one passing gust. */
 static const struct {int x,y,w,h;unsigned mask;} leaves[]={{11,6,4,5,0x47ff2u},{69,13,5,4,0xc60e2u},{83,23,6,4,0x24ff9cu},{127,39,4,4,0x8751u}};
 unsigned gust=t/8192;
 for(unsigned k=0;k<4;++k){int x=leaves[k].x,y=leaves[k].y,w=leaves[k].w,h=leaves[k].h;
  int age=(int)(t%8192)-(int)(noise(gust)%3000)-x*6;
  if(age<0||age>=2800)continue;
  int bend=wave(age*128/2800,season==2?4:2);
  for(int yy=0;yy<h-1;++yy)for(int xx=0;xx<w;++xx)if(leaves[k].mask&(1u<<(yy*w+xx)))dot(ctx,x+xx,y+yy+28,!ctx->ink);
  for(int yy=0;yy<h-1;++yy)for(int xx=0;xx<w;++xx)if(leaves[k].mask&(1u<<(yy*w+xx))){
   int shift=bend*(h-1-yy)/(h-1);dot(ctx,x+xx+shift,y+yy+28,ctx->ink);
  }
 }
 forest_canopy(ctx,t);
 forest_stag(ctx);
 /* Only the open water is cleared; the authored rocks, arch and banks stay still. */
 static const int path[][2]={{113,84},{113,89},{102,94},{89,99},{73,104},{66,111},{77,115}};
 for(int y=84;y<116;++y){int seg=0;while(seg<5&&y>path[seg+1][1])++seg;
  int q=(y-path[seg][1])*256/(path[seg+1][1]-path[seg][1]);
  int x=path[seg][0]+(path[seg+1][0]-path[seg][0])*q/256,w=2+(y-84)/14;
  line(ctx,x-w,y+28,x+w,y+28,!ctx->ink);
 }
 /* A shallow inlet reaches the drinking spot without placing its contact on the seam. */
 for(int x=60;x<=70;++x){int y=140+(x<65?0:1);line(ctx,x,y,x,y+1,!ctx->ink);}
 /* Spaced surface reflections advect downstream; none blink in place or cross dry banks. */
 static const int lengths[]={0,5,17,31,48,58,70},offsets[]={0,9,23,34,47,58};
 for(int i=0;i<6;++i){int dist=((int)(t/110)+offsets[i])%70,seg=0;
  while(seg<5&&dist>=lengths[seg+1])++seg;
  int q=(dist-lengths[seg])*256/(lengths[seg+1]-lengths[seg]);
  int x=path[seg][0]+(path[seg+1][0]-path[seg][0])*q/256,y=path[seg][1]+(path[seg+1][1]-path[seg][1])*q/256;
  int phase=(dist+i*5)%14;if(phase<10){int width=phase<2||phase>=8?0:1;line(ctx,x-width,y+28,x+width,y+28,ctx->ink);}
 }
 /* Individual fireflies breathe in shadow openings, behind the foreground leaf clusters. */
 static const int flies[][2]={{51,70},{83,64},{106,79}},periods[]={5300,6100,7300};
 for(int i=0;i<3;++i){int x=flies[i][0]+wave((int)(t/40)+i*85,5),y=flies[i][1]+wave((int)(t/55)+i*60,3);
  unsigned glow=(t+i*1900)%periods[i];int empty=1;
  for(int yy=-1;yy<=1;++yy)for(int xx=-1;xx<=1;++xx)if(fd_bit(forest_texture,(y+yy-28)*136+x+xx))empty=0;
  if(season==1&&ctx->ink&&glow<900&&empty){dot(ctx,x,y,ctx->ink);if(glow>=150&&glow<750){dot(ctx,x-1,y,ctx->ink);dot(ctx,x+1,y,ctx->ink);dot(ctx,x,y-1,ctx->ink);dot(ctx,x,y+1,ctx->ink);}}
 }
 if(season<2&&!ctx->ink)for(int k=0;k<2;++k){int x=68+wave((int)t/85+k*103,21),y=82+wave((int)t/110+k*91,9),wing=1+(t/180)%2;dot(ctx,x,y,ctx->ink);line(ctx,x-1,y-1,x-wing,y-2,ctx->ink);line(ctx,x+1,y-1,x+wing,y-2,ctx->ink);}
 /* A rare falling leaf crosses the real seam, then makes one ripple where it lands. */
 unsigned cycle=t/43000,u=t%43000;int begin=7000+(int)(noise(cycle+91)%5000);
 if(u>=(unsigned)begin&&u<(unsigned)begin+11000){
  int q=(int)(u-begin)*256/11000,x=55+55*q/256+wave((int)(u/100),3)*(256-q)/256,y=52+66*q/256;
  int slant=(u/700)%2?1:-1;
  line(ctx,x-1,y-1,x+2,y+1,!ctx->ink);dot(ctx,x,y,ctx->ink);dot(ctx,x+1,y+slant,ctx->ink);dot(ctx,x+2,y+slant,ctx->ink);dot(ctx,x+1,y+slant+1,ctx->ink);
 }else if(u>=(unsigned)begin+11000&&u<(unsigned)begin+13200){
  int age=(int)u-begin-11000,r=2+age/450;
  if(age<1600||age%250<125)ellipse_arc(ctx,110,118,r,r/3,0,0,256,ctx->ink);
 }
 /* Continue the stream below the texture and underneath the layer keys. */
 for(int x=ctx->ox;x<ctx->ox+68;++x)for(int y=144;y<160;++y){
  int d=y-144,c=77+(d*3)/4+wave(d*8,2);
  if(abs(x-c)<=6+d/3){
   if(abs(x-c)==6+d/3||(((y-(int)(t/140))&7)==0&&mod(x+(int)(t/240),11)<4))dot(ctx,x,y,ctx->ink);
  }else if((noise(x/3+y*233u)%13)<2)dot(ctx,x,y,ctx->ink);
 }
 forest_season_ground(ctx,t);
 forest_fauna(ctx,t);
 forest_fern(ctx,t);
 forest_owl(ctx);
 forest_gust(ctx);
 forest_weather(ctx,t);
}
/* Seeded neighbouring terrain knots: no short repeating sine landscape. */
static int terrain(int x,int span,unsigned seed,int height){
 int cell=x/span,q=fd_smooth(mod(x,span)*256/span);
 int a=(int)(noise((unsigned)cell+seed)%(unsigned)(height*2+1))-height,b=(int)(noise((unsigned)(cell+1)+seed)%(unsigned)(height*2+1))-height;
 return a+(b-a)*q/256;
}
/* World-anchored ink keeps the mountain facets attached while the camera passes. */
static void train_tone(struct flan_panorama *ctx,int x,int y,int wx,int level){dot(ctx,x,y,bayer[y&3][wx&3]<level?ctx->ink:!ctx->ink);}
static void train_tree(struct flan_panorama *ctx,int x,int ground,int h,unsigned seed){
 int lean=(int)(seed%3)-1,tip=ground-h;
 /* Dark needles keep their identity at night, edged by reflected moonlight. */
 for(int pass=ctx->ink?0:1;pass<2;++pass){int halo=!pass,c=halo?1:0;
  line(ctx,x,tip-halo,x+lean,ground,c);
  for(int row=3;row<h-2;row+=3){int w=1+row*5/h,side=(seed>>(row%16))&1;
   for(int dy=-halo;dy<4+halo;++dy){int left=w-dy/2,right=w-(3-dy)/2;
    line(ctx,x-left+lean*row/h-halo,tip+row+dy-side,x+right+lean*row/h+halo,tip+row+dy,c);
   }
  }
 }
}
#include "train.h"
/* Which motif a 128-column cell shows, and how far its group sits up or down. */
static void train_motif(int cell,int *tile,int *dy){
 unsigned n=noise((unsigned)(cell/4)+401);*tile=mod(cell+(int)(n%3),3);*dy=(int)((n>>8)%5)-2;
}
/* One world column of the range: its motif column, the first inked row there and
 * where the ridge falls on screen. Between two motifs the range continues over
 * a low saddle: the ridge is interpolated across the few empty columns and each
 * half repeats the face of its own mountain, so no slot of sky cuts it at a join. */
struct train_column{int tile,u,first,ridge;};
static struct train_column train_column(int wx){
 int cell=wx/128,u=mod(wx,128),tile,dy;train_motif(cell,&tile,&dy);
 struct train_column c={tile,u,train_top[tile][u],0};c.ridge=22+dy+c.first;
 if(c.first<100)return c;
 int left,lift,right,rise,west=u<64?cell-1:cell;
 train_motif(west,&left,&lift);train_motif(west+1,&right,&rise);
 int a=train_span[left][1],b=train_span[right][0],gap=128-a+b,k=u<64?128-a+u:u-a;
 int from=22+lift+train_top[left][a],to=22+rise+train_top[right][b];
 c.ridge=from+(to-from)*k/gap+k*(gap-k)*12/(gap*gap);
 if(k*2<gap){c.tile=left;c.u=a;}else{c.tile=right;c.u=b;}
 c.first=train_top[c.tile][c.u];return c;
}
/* Buildings are attached to the wooded bank. A short run of adjacent
 * villages must still give the train a sequence of distinct silhouettes. */
static void train_landmark(struct flan_panorama *ctx,int x,int y,int type){
 int c=ctx->ink;
 if(type==1){
  for(int i=-4;i<22;i++){
   int h=18-(i<6?6-i:(i-6)/2);
   rect(ctx,x+i,y-h,1,h,!c);
  }
  P(0,x,y-9,x+17,y-9,x+17,y,x,y);
  P(12,x-3,y-9,x+6,y-16,x+20,y-9);line(ctx,x-1,y-10,x+6,y-14,!c);
  rect(ctx,x+3,y-5,3,5,c);rect(ctx,x+10,y-6,3,3,c);rect(ctx,x+13,y-17,2,5,c);
 }else if(type==2){
  /* Station clock and platform awning. */
  rect(ctx,x-2,y-12,32,13,!c);rect(ctx,x+7,y-18,15,7,!c);
  for(int d=-8;d<=8;d++){
   int h=24-abs(d)*5/7;rect(ctx,x+14+d,y-h,1,h-16,!c);
  }
  line(ctx,x-1,y,x+28,y,c);rect(ctx,x-1,y-10,30,2,c);
  for(int i=1;i<29;i+=5)rect(ctx,x+i,y-8,1,8,c);
  rect(ctx,x+8,y-17,13,8,c);P(16,x+7,y-17,x+14,y-22,x+21,y-17);
  oval(ctx,x+14,y-14,4,4,0);
  line(ctx,x+14,y-17,x+14,y-14,c);line(ctx,x+14,y-14,x+16,y-13,c);
 }else if(type==3){
  /* A water tank on two braced legs. */
  rect(ctx,x-1,y-21,17,22,!c);
  for(int d=-9;d<=9;d++){
   int h=28-abs(d)*5/8;rect(ctx,x+7+d,y-h,1,h-20,!c);
  }
  P(16,x-1,y-21,x+7,y-26,x+15,y-21);
  rect(ctx,x+1,y-19,13,9,c);rect(ctx,x+3,y-18,2,7,!c);
  for(int i=2;i<=12;i+=10){
   rect(ctx,x+i,y-10,2,11,c);line(ctx,x+i,y-9,x+14-i,y-1,c);
  }
  line(ctx,x-1,y,x+15,y,c);
 }else{
  /* A low fishing pier with a skiff tied to the last post. */
  rect(ctx,x-2,y-7,26,11,!c);
  rect(ctx,x,y-2,23,2,c);
  for(int i=2;i<=22;i+=10)rect(ctx,x+i,y-6,2,10,c);
  rect(ctx,x+24,y-4,19,11,!c);
  line(ctx,x+22,y-3,x+28,y+3,c);
  P(16,x+26,y+2,x+41,y+2,x+37,y+5,x+29,y+5);
  line(ctx,x+34,y+2,x+39,y-3,c);
 }
}
/* A cup on its saucer, beside the layer key. The rim is level with the sill
 * and the foot rests two fingers into the table: it hides the frame behind it. */
static void train_coffee(struct flan_panorama *ctx,uint32_t wall){
 int c=ctx->ink,b=!c,x=55;
 /* The shadow falls away from the window, over the table only. */
 for(int i=-9;i<12;++i)for(int j=149;j<152;++j)if(abs(i)+3*(j-149)<11&&((i+j)&1))dot(ctx,x+i,j,b);
 oval(ctx,x,147,11,3,0);
 /* An edge of the other tone keeps the cup whole over the trees and the frame. */
 ring(ctx,x-9,136,4,4,b);ring(ctx,x-9,136,3,3,c);ring(ctx,x-9,136,2,2,b);
 for(int y=130;y<147;++y){
  int w=y<141?8:8-(y-140);
  line(ctx,x-w-1,y,x+w+1,y,b);
  if(y<137){dot(ctx,x-w,y,c);dot(ctx,x+w,y,c);}
 }
 /* The hollow of the saucer separates it from the foot. */
 ellipse_arc(ctx,x,147,8,2,0,0,256,c);rect(ctx,x-3,145,7,2,b);
 oval(ctx,x,130,9,3,0);ellipse_arc(ctx,x,130,8,2,0,0,256,c);
 for(int i=-5;i<=5;++i)dot(ctx,x+i,130+(abs(i)<4),c);
 line(ctx,x-5,134,x-5,142,c);
 for(int y=114;y<127;++y){
  int u=x-1+wave((int)wall/130+y*14,2);
  rect(ctx,u-1,y,3,1,b);
  if(mod(y+(int)wall/160,7)<5)dot(ctx,u,y,c);
 }
}
static void train_selected(struct flan_panorama *ctx,uint32_t t,uint32_t wall_time,bool pair){
 int far=(int)(t/590),middle=(int)(t/190),near=(int)(t/49);
 /* A lone left window keeps its own sun or moon; a pair shares the one on the right. */
 int sky=pair||ctx->ox?107:47;
 if(ctx->ink){
  for(unsigned k=0;k<9;++k){unsigned n=noise(k+700);int x=5+n%126;if(abs(x-sky)>6)dot(ctx,x,34+n/128%20,ctx->ink);}
  oval(ctx,sky,39,5,5,16);oval(ctx,sky+2,37,5,5,0);
 }else ring(ctx,sky,39,5,5,ctx->ink);
 /* Clouds have soft, broken bottoms; their open sky separates distant peaks. */
 for(int k=-1;k<4;++k){int cell=(int)(wall_time/1300)/73+k;unsigned n=noise(cell+997);
  int x=cell*73-(int)(wall_time/1300),y=49+n%7;
  line(ctx,x,y,x+5,y,ctx->ink);line(ctx,x+5,y,x+8,y-3,ctx->ink);
  line(ctx,x+8,y-3,x+13,y-3,ctx->ink);line(ctx,x+13,y-3,x+16,y,ctx->ink);
  line(ctx,x+16,y,x+22,y,ctx->ink);
 }
 /* Motifs are selected in world space, never reset with a screen-width loop.
  * The ridge is one connected line, also where it climbs several pixels in a
  * column: snow has an edge against the day sky and a silhouette at night. */
 /* The vertical join uses the taller peak of two columns. Its halo needs
  * the adjacent joins as well, including those beyond the panel seam. */
 int before=train_column(ctx->ox+far-1).ridge,west=train_column(ctx->ox+far-2).ridge;
 struct train_column c=train_column(ctx->ox+far);
 for(int x=ctx->ox;x<ctx->ox+68;++x){
  struct train_column after=train_column(x+far+1);
  for(int y=c.ridge<28?28:c.ridge;y<116;++y){int row=y-c.ridge+c.first;if(row>=100)break;
   int paper=fd_bit(train_art[c.tile],row*128+c.u);
   dot(ctx,x,y,ctx->ink?paper||y==c.ridge:paper);
  }
  int top=c.ridge<before?c.ridge:before;
  int mask=west<after.ridge?west:after.ridge;
  if(mask>top)mask=top;
  for(int y=mask-1;y<top&&y<=55;y++)dot(ctx,x,y,!ctx->ink);
  for(int y=top,to=c.ridge<before?before:c.ridge;y<to&&y<116;++y)dot(ctx,x,y,ctx->ink);
  west=before;before=c.ridge;c=after;
 }
 /* A wooded shore curves around the lake rather than making a straight band. */
 for(int x=ctx->ox;x<ctx->ox+68;++x){int wx=x+middle,bank=105+terrain(wx,81,311,6);
  for(int y=bank;y<135;++y){
   int phase=mod(wx+(y-100)*13,43);
   dot(ctx,x,y,(y%4==0&&phase<2+(y-100)/9)?ctx->ink:!ctx->ink);
  }
 }
 /* Sparse groupings form masses and gaps, not a fence of evenly spaced pines. */
 for(int cell=middle/63-1;cell<middle/63+4;++cell){unsigned n=noise(cell+483);int anchor=cell*63;
  if(n%4==0)continue;
  for(int j=0;j<3+(int)(n%3);++j){int wx=anchor+j*5+(n>>(j+3))%4,ground=105+terrain(wx,81,311,6);
   train_tree(ctx,wx-middle,ground,8+(n>>(j+1))%10,n+j);
  }
 }
 /* Inhabited details sit on their own shore. Their sparse cells never tile a strip. */
 for(int cell=middle/257-1;cell<middle/257+2;++cell){unsigned n=noise(cell+1561);int wx=cell*257+31,x=wx-middle,y=105+terrain(wx,81,311,6);
  if(n%3==2||x+48<ctx->ox||x>=ctx->ox+71)continue;
  if(n%3||cell%2){
   train_landmark(ctx,x,y,mod(cell,4));
  }else{
   for(int xx=0;xx<47;++xx){int arch=xx%16-8,top=y-11,base=y+7;
    for(int yy=top;yy<base;++yy)if(yy<top+3||arch*arch*49+(yy-base)*(yy-base)*36>36*49)dot(ctx,x+xx,yy,ctx->ink);
   }
   line(ctx,x,y-13,x+47,y-13,ctx->ink);
  }
 }
 /* Close banks give depth and cross the window quickly; clear water remains between. */
 for(int cell=near/107-1;cell<near/107+3;++cell){unsigned n=noise(cell+531);if(n%4==0)continue;
  int wx=cell*107+14+(int)((n>>4)%35),trees=1+(int)((n>>12)%4),dx=0;
  for(int j=0;j<trees;++j){
   unsigned seed=noise(n+j);
   if(j)dx+=6+(int)((seed>>8)%6);
   train_tree(ctx,wx+dx-near,134,16+seed%22,seed);
  }
  for(int k=-11;k<=dx+11;++k){
   int y=132+(k<0?-k:k>dx?k-dx:0)/4;
   line(ctx,wx+k-near,y,wx+k-near,135,ctx->ink);
  }
 }
 /* At most one pole can enter the window. Leave a pixel around the
  * shaft and crossarms against both the snow and the dark lake. */
 int post=53-near%383;
 if(post+8<ctx->ox+2)post+=383;
 if(post-6<ctx->ox+66){
  rect(ctx,post-1,34,4,101,!ctx->ink);
  rect(ctx,post-6,38,15,3,!ctx->ink);rect(ctx,post-4,41,11,3,!ctx->ink);
  rect(ctx,post,35,2,100,ctx->ink);
  line(ctx,post-5,39,post+7,39,ctx->ink);line(ctx,post-3,42,post+5,42,ctx->ink);
 }
 express_passing(ctx);express_tunnel(ctx);express_rain(ctx);
 rect(ctx,0,28,136,3,ctx->ink);line(ctx,0,29,135,29,!ctx->ink);
 rect(ctx,0,135,136,ctx->art_bottom-135,ctx->ink);
 /* The sill ends at 137. Below it the table runs on under the keys, with
  * its own front edge, so whatever stands there stands inside the train. */
 line(ctx,0,137,135,137,!ctx->ink);line(ctx,0,155,135,155,!ctx->ink);
 for(int x=0;x<136;x+=68){rect(ctx,x,31,2,104,ctx->ink);rect(ctx,x+66,31,2,104,ctx->ink);}
 if(!ctx->ox)train_coffee(ctx,wall_time);
}
/* Each encounter travels through the same water column; the camera never cuts. */
static void abyss_jelly(struct flan_panorama *ctx,int x,int y,uint32_t t){
 int phase=(int)(t%5400)*256/5400,c=phase<65?phase*4:(256-phase)*256/191;
 int rx=19-c*4/256,ry=13+c*4/256;
 for(int yy=-ry;yy<=0;++yy)for(int xx=-rx;xx<=rx;++xx)if(xx*xx*ry*ry+yy*yy*rx*rx<=rx*rx*ry*ry){
  int edge=xx*xx*(ry+1)*(ry+1)+(yy-1)*(yy-1)*rx*rx>rx*rx*ry*ry;
  if(edge||mod(xx*3+yy,17)==0)dot(ctx,x+xx,y+yy,ctx->ink);
 }
 ring(ctx,x,y,rx,2,ctx->ink);
 for(int k=-3;k<=3;++k){int px=x+k*4,py=y;
  for(int i=1;i<35+(k&1)*8;++i){int xx=x+k*4+wave(phase-i*3+k*21,2+i/8),yy=y+i;line(ctx,px,py,xx,yy,ctx->ink);px=xx;py=yy;}
 }
 for(int k=-1;k<=1;++k)for(int i=0;i<22;++i){int xx=x+k*5+wave(phase-i*4,3);line(ctx,xx,y+i,xx+1+(i%7<2),y+i,ctx->ink);}
}
static void abyss_squid(struct flan_panorama *ctx,int x,int y,uint32_t t){
 int beat=(int)(t/16),fin=wave((int)(t/20),3),phase=(int)(t%2200);
 int pulse=phase<500?fd_smooth(phase*256/500):256-fd_smooth((phase-500)*256/1700),j=pulse*2/256;
 /* Narrow muscular mantle and paired posterior fins, not a single diamond. */
 P(12,x,y-30,x-6,y-22,x-8+j,y-4,x-6+j,y+6,x+6-j,y+6,x+8-j,y-4,x+6,y-22);
 P(16,x-2,y-30,x-10,y-27+fin,x-11,y-21+fin,x-6,y-17);
 P(16,x+2,y-30,x+10,y-27+fin,x+11,y-21+fin,x+6,y-17);
 line(ctx,x-2,y-24,x-4+j,y-5,!ctx->ink);line(ctx,x-3+j,y-3,x-2,y+4,!ctx->ink);
 oval(ctx,x-5,y+8,3,3,0);ring(ctx,x-5,y+8,2,2,ctx->ink);oval(ctx,x+5,y+8,3,3,0);ring(ctx,x+5,y+8,2,2,ctx->ink);
 for(int k=-3;k<=3;++k){if(!k)continue;int px=x+k*2,py=y+11,len=abs(k)==1?40:18+abs(k)*2;
  for(int i=1;i<=len;++i){int xx=x+k*(4-j)*(26-fd_clamp(i,0,20))/26+wave(beat-i*4+k*17,1+i/14),yy=y+11+i;
   line(ctx,px,py,xx,yy,ctx->ink);px=xx;py=yy;}
  if(abs(k)==1)oval(ctx,px,py,1,2,16);
 }
}
static void abyss_chain(struct flan_panorama *ctx,int x,int y,uint32_t t){
 for(int i=0;i<13;++i){int xx=x+wave(i*16+(int)(t/80),12),yy=y+i*6-37;
  int nx=x+wave((i+1)*16+(int)(t/80),12);line(ctx,xx,yy,nx,yy+6,ctx->ink);
  int r=i<3?4:3;oval(ctx,xx,yy,r,3,0);ring(ctx,xx,yy,r,3,ctx->ink);dot(ctx,xx-1,yy-1,ctx->ink);
  int lastx=xx,lasty=yy;for(int k=1;k<13+(i%3)*3;++k){int tx=xx+wave(k*7+i*20+(int)(t/30),k/4),ty=yy+k;line(ctx,lastx,lasty,tx,ty,ctx->ink);lastx=tx;lasty=ty;}
 }
}
static void abyss_angler(struct flan_panorama *ctx,int x,int y,uint32_t t){
 int gape=1+bob_pixel((int)(t/45));
 P(16,x-21,y-4,x-13,y-14,x+5,y-18,x+17,y-10,x+27,y+12+gape,x-5,y+19,x-18,y+10);
 /* Open jaws, uneven needle teeth and a small forward eye. */
 P(0,x-6,y+3,x+24,y-5,x+27,y+9+gape);
 for(int k=0;k<4;++k){int xx=x+19-k*6,len=(k*5+3)%4+2;
  int top=y+3-(xx-x+6)*8/30,bottom=y+3+(xx+3-x+6)*(6+gape)/33;
  line(ctx,xx,top,xx-1,top+len,ctx->ink);line(ctx,xx+3,bottom,xx+2,bottom-len+1,ctx->ink);
 }
 ring(ctx,x+10,y-8,2,2,!ctx->ink);dot(ctx,x+10,y-8,!ctx->ink);
 P(16,x-18,y-2,x-30,y-11,x-26,y+4,x-31,y+11,x-18,y+8);
 P(12,x-8,y-14,x-1,y-25,x+7,y-18);line(ctx,x-12,y+13,x-8,y+23,ctx->ink);line(ctx,x-8,y+23,x-2,y+18,ctx->ink);
 int sx=x+5,sy=y-17;for(int i=1;i<25;++i){int xx=x+5+i+wave((int)(t/35)-i*5,i/8),yy=y-17-root_i(i*(25-i))/2;line(ctx,sx,sy,xx,yy,ctx->ink);sx=xx;sy=yy;}
 ring(ctx,sx,sy+3,3,3,ctx->ink);if(t%1800<1200)oval(ctx,sx,sy+3,1,1,16);
 for(int i=0;i<5;++i)dot(ctx,x-12+i*3,y-9+(i%3)*3,!ctx->ink);
}
static void abyss_eel(struct flan_panorama *ctx,int x,int y,uint32_t t){
 int phase=(int)(t/24),px=x-10,py=y+3;
 for(int i=0;i<63;++i){int xx=x-10-i,yy=y+3+wave(phase-i*5,3+i/12),w=4-i/18;
  if(w<1)w=1;line(ctx,px,py,xx,yy,ctx->ink);line(ctx,xx,yy-w,xx,yy+w,ctx->ink);if(i<45)dot(ctx,xx,yy-1,!ctx->ink);px=xx;py=yy;
 }
 P(16,x-13,y-5,x+10,y-8,x+20,y+1,x+10,y+18,x-8,y+13);
 P(0,x-5,y,x+18,y+1,x+8,y+13);line(ctx,x-5,y,x+9,y+4,ctx->ink);dot(ctx,x+6,y-4,!ctx->ink);
 for(int k=0;k<5;++k)dot(ctx,x-8-k*7,y+7+wave(phase-k*35,3+k/2),!ctx->ink);
 ring(ctx,px,py,2,2,ctx->ink);
}
static void abyss_comb(struct flan_panorama *ctx,int x,int y,uint32_t t){
 int r=15+bob_pixel((int)(t/18)),h=23;
 ring(ctx,x,y,r,h,ctx->ink);
 for(int k=-2;k<=2;++k){int px=0,py=0;
  for(int yy=-h+2;yy<h-1;++yy){int xx=x+k*root_i(h*h-yy*yy)*r/(h*3);
   if(yy>-h+2)line(ctx,px,py,xx,y+yy,ctx->ink);if(mod(yy+(int)(t/110)+k*7,9)<3)dot(ctx,xx+(k>=0?1:-1),y+yy,ctx->ink);px=xx;py=y+yy;}
 }
 for(int k=-1;k<=1;k+=2){int px=x+k*4,py=y+h;for(int i=0;i<25;++i){int xx=x+k*4+wave((int)(t/40)-i*7+k*13,i/7+1);line(ctx,px,py,xx,y+h+i,ctx->ink);px=xx;py=y+h+i;}}
}
static void abyss_dumbo(struct flan_panorama *ctx,int x,int y,uint32_t t){
 int flap=wave((int)(t/24),5),bob=flap/3;
 P(12,x-9,y-14+bob,x-18,y-21+flap,x-22,y-19+flap,x-23,y-11+flap,x-12,y-8+bob);
 P(12,x+9,y-14+bob,x+18,y-21+flap,x+22,y-19+flap,x+23,y-11+flap,x+12,y-8+bob);
 /* Full rounded mantle and short head, with a web joining the eight arms. */
 for(int yy=-20;yy<=7;++yy)for(int xx=-14;xx<=14;++xx){
  int inside=yy<2?xx*xx*400+yy*yy*196<=78400:abs(xx)<=12-(yy-2)/3;
  if(inside)shade(ctx,x+xx,y+yy+bob,fd_clamp(12-(xx+14)/4,3,15));
 }
 oval(ctx,x-6,y+2+bob,2,3,0);oval(ctx,x+6,y+2+bob,2,3,0);dot(ctx,x-5,y+2+bob,ctx->ink);dot(ctx,x+5,y+2+bob,ctx->ink);
 int webx=0,weby=0;
 for(int k=-4;k<=3;++k){int px=x+k*3+1,py=y+7+bob;
  for(int i=0;i<20;++i){int spread=k*(3+(flap<0))*i/30;
   int xx=x+k*3+1+spread+wave((int)(t/28)-i*6+k*14,i/8+1),yy=y+7+bob+i;
   line(ctx,px,py,xx,yy,ctx->ink);if(i==9){if(k>-4)line(ctx,webx,weby,xx,yy,ctx->ink);webx=xx;weby=yy;}
   if(i>10&&i%5==0)dot(ctx,xx+1,yy,!ctx->ink);px=xx;py=yy;
  }
 }
}
static void abyss_ribbon(struct flan_panorama *ctx,int x,int y,uint32_t t){
 int phase=(int)(t/32);for(int i=0;i<80;++i){int xx=x+wave(phase-i*4,8+i/10),yy=y-32+i,w=i<12?5:i<45?4:3;
  line(ctx,xx-w,yy,xx+w,yy,ctx->ink);if(i>5)line(ctx,xx-w+2,yy,xx+w-1,yy,!ctx->ink);dot(ctx,xx-w-2-(i%3==0?2:0),yy,ctx->ink);
  if(i%6==0)dot(ctx,xx+1,yy,ctx->ink);
 }
 int hx=x+wave(phase,8);oval(ctx,hx,y-33,6,8,16);ring(ctx,hx+2,y-34,2,2,!ctx->ink);dot(ctx,hx+2,y-34,ctx->ink);
 for(int k=0;k<4;++k)line(ctx,hx-3+k,y-39,hx-5+k*3,y-48-k%2*5,ctx->ink);
}
/* Actors turn around their own body centres; the arms track the whale's jaw. */

static void hunt_point(struct flan_panorama *ctx,int x,int y,int *xx,int *yy){*xx=ctx->hunt_x+(x*fd_sin(ctx->hunt_a+64)-y*fd_sin(ctx->hunt_a))/256;*yy=ctx->hunt_y+(x*fd_sin(ctx->hunt_a)+y*fd_sin(ctx->hunt_a+64))/256;}
/* Keep the choreography in world coordinates. A single panel needs
 * both animals in the shot, including the tips of the trailing arms. */
static void hunt_project(const struct flan_panorama *ctx,int *x,int *y){
 if(ctx->hunt_small){*x=34+(*x-68)*7/16;*y=87+(*y-85)*7/16;}
}
static void hunt_vertex(struct flan_panorama *ctx,int x,int y,int *u,int *v){
 hunt_point(ctx,x,y,u,v);hunt_project(ctx,u,v);
}
static void hunt_poly(struct flan_panorama *ctx,const int *p,int n,int level){int q[32];for(int k=0;k<n;++k)hunt_vertex(ctx,p[k*2],p[k*2+1],q+k*2,q+k*2+1);poly(ctx,q,n,level);}
#define H(level,...) do{const int pts[]={__VA_ARGS__};hunt_poly(ctx,pts,sizeof(pts)/sizeof(int)/2,level);}while(0)
static void hunt_line(struct flan_panorama *ctx,int x,int y,int xx,int yy,int c){int a,b,d,e;hunt_vertex(ctx,x,y,&a,&b);hunt_vertex(ctx,xx,yy,&d,&e);line(ctx,a,b,d,e,c);}
static void hunt_eye(struct flan_panorama *ctx,int x,int y,int r){int xx,yy;hunt_vertex(ctx,x,y,&xx,&yy);if(ctx->hunt_small)r/=2;oval(ctx,xx,yy,r,r,0);dot(ctx,xx,yy,ctx->ink);}
/* Six arms pass behind the whale; two readable foreground arms retain their
 * contact at the lip and underside instead of blanketing its face. */
static void hunt_arms(struct flan_panorama *ctx,uint32_t t,int grip,int sx,int sy,int angle,
                      int mouth_x,int mouth_y,int upper_x,int upper_y,int lower_x,int lower_y,int front){
 ctx->hunt_x=sx;ctx->hunt_y=sy;ctx->hunt_a=angle;
 for(int k=0;k<8;++k){
  int primary=k==2||k==5;if(primary!=front)continue;
  if(ctx->hunt_small&&(k==1||k==3||k==6))continue;
  int px,py;hunt_point(ctx,-13,k-4,&px,&py);int startx=px,starty=py,endx,endy;
  hunt_point(ctx,-45-k%3*3,(k-4)*5,&endx,&endy);
  int hookx=k==2?mouth_x:k==5?lower_x:(k<4?upper_x:lower_x)-k*2;
  int hooky=k==2?mouth_y:k==5?lower_y:(k<4?upper_y:lower_y)+(k%4-1)*2;
  endx+=(hookx-endx)*grip/256;endy+=(hooky-endy)*grip/256;
  hunt_project(ctx,&startx,&starty);hunt_project(ctx,&endx,&endy);px=startx;py=starty;
  for(int j=1;j<=24;++j){int q=j*256/24,xx=startx+(endx-startx)*q/256,yy=starty+(endy-starty)*q/256;
   yy+=wave((int)t/12-j*7+k*31,ctx->hunt_small?2:3+j/10)*4*q*(256-q)/65536;
   if(primary){line(ctx,px,py-1,xx,yy-1,!ctx->ink);line(ctx,px,py+1,xx,yy+1,!ctx->ink);}
   line(ctx,px,py,xx,yy,ctx->ink);px=xx;py=yy;
  }
 }
}
static void abyss_hunt(struct flan_panorama *ctx,uint32_t t,unsigned age){
 int enter=fd_smooth(fd_clamp((int)age*256/4300,0,256));
 int lunge=fd_smooth(fd_clamp(((int)age-5500)*256/1100,0,256));
 int grip=fd_smooth(fd_clamp(((int)age-6000)*256/1000,0,256));
 if(age>14500)grip=256-fd_smooth(fd_clamp(((int)age-14500)*256/1000,0,256));
 int grapple=grip>0,release=fd_smooth(fd_clamp(((int)age-14500)*256/3600,0,256));
 int struggle=wave(((int)age-6600)/9,9)*grip/256;
 int wx=-70+105*enter/256+14*lunge/256+release*161/256;
 int calm=wave((int)t/80,2),wy=81+calm+(wave(((int)age-6600)/15,8)-calm)*grip/256;
 int calm_a=-7+7*enter/256;
 int whale_a=calm_a+(wave(((int)age-6600)/17,14)-calm_a)*grip/256;
 ctx->hunt_x=wx;ctx->hunt_y=wy;ctx->hunt_a=whale_a;
 int kick=wave((int)t/17,4)+(wave((int)t/9,6)-wave((int)t/17,4))*grip/256;
 int jaw=1+fd_smooth(fd_clamp(((int)age-4700)*256/1300,0,256))*(256-release)/16384+abs(wave((int)t/12,3))*grip/256;
 int contact_x,contact_y,upper_x,upper_y,lower_x,lower_y;
 hunt_point(ctx,38,5,&contact_x,&contact_y);hunt_point(ctx,21,-14,&upper_x,&upper_y);hunt_point(ctx,18,12,&lower_x,&lower_y);
 int sx=206-94*enter/256-18*lunge/256+release*145/256,sy=86+wave((int)t/23,3);
 sx+=(contact_x+20+struggle/2-sx)*grip/256;sy+=(contact_y+wave((int)t/13,8)-sy)*grip/256;
 int free_a=5-14*release/256;
 int squid_a=free_a+(wave((int)t/14,17)-free_a)*grip/256;
 hunt_arms(ctx,t,grip,sx,sy,squid_a,contact_x,contact_y,upper_x,upper_y,lower_x,lower_y,0);
 ctx->hunt_x=wx;ctx->hunt_y=wy;ctx->hunt_a=whale_a;
 H(13,-39,0,-29,-6,-12,-12,4,-16,32,-16,40,-12,42,3,36,7,13,10,-13,8,-30,4);
 H(16,-29,-3,-39,-9+kick,-47,-10+kick,-42,0,-49,8+kick,-39,7+kick,-29,3);
 H(16,-1,7,-11,20,5,11);H(16,-18,-9,-12,-15,-6,-11);
 /* The long narrow lower jaw opens away from the huge square head. */
 H(0,12,6,39,4,39,6+jaw,18,8+jaw);hunt_line(ctx,13,6,39,4,ctx->ink);hunt_line(ctx,18,8+jaw,39,6+jaw,ctx->ink);
 hunt_eye(ctx,32,-4,2);hunt_line(ctx,4,-12,27,-13,!ctx->ink);
 ctx->hunt_x=sx;ctx->hunt_y=sy;ctx->hunt_a=squid_a;
 H(12,-10,-5,2,-10,19,-6,28,0,19,6,2,10,-10,5);
 H(16,12,-8,24,-18+kick,27,-2);H(16,12,8,23,16-kick,27,2);hunt_eye(ctx,-10,0,4);
 hunt_arms(ctx,t,grip,sx,sy,squid_a,contact_x,contact_y,upper_x,upper_y,lower_x,lower_y,1);
 /* An ctx->ink plume remains behind the escaping squid, expands, then disperses. */
 if(age>=14500&&age<18500){int a=(int)age-14500,r=4+a/160;
  uint32_t birth=t-(age-14500);
  ctx->hunt_x=49;ctx->hunt_y=81+wave(7900/15,8);ctx->hunt_a=wave(7900/17,14);
  int mouth_x,mouth_y;hunt_point(ctx,38,5,&mouth_x,&mouth_y);
  ctx->hunt_x=mouth_x+20+wave(7900/9,9)/2;ctx->hunt_y=mouth_y+wave((int)birth/13,8);ctx->hunt_a=wave((int)birth/14,17);
  int plume_x,plume_y;hunt_point(ctx,-12,6,&plume_x,&plume_y);
  for(int k=0;k<54;++k){unsigned n=noise(k+117);int x=plume_x+wave((int)n,r)-a/1000,y=plume_y+wave((int)(n>>8),r/2);hunt_project(ctx,&x,&y);if(k%5>a/900)dot(ctx,x,y,ctx->ink);}}
 /* Displaced marine snow follows the acceleration, without bubbles at depth. */
 if(grapple)for(int k=0;k<8;++k){int a=((int)age+k*170)%1400,x=contact_x-a/65,y=contact_y+(k-4)*3;hunt_project(ctx,&x,&y);line(ctx,x,y,x-2,y,ctx->ink);}
}
#undef H
/* Project the school along the tangent. At the crest the back turns
 * toward us before the snout emerges on the opposite side. */
static void abyss_shoal(struct flan_panorama *ctx,uint32_t t,int cy,bool pair){
 for(int i=0;i<14;++i){
  int phase=(int)(t/46)-i*13+(i%3)*2;
  int x=(pair?68:34)+wave(phase,pair?43:21),y=cy+6*i-39;
  int speed=wave(phase+64,256),d=speed<0?-1:1;
  int stroke=((t/195+i)&1)?1:2;
  if(abs(speed)<64){
   line(ctx,x,y-2,x,y+1,ctx->ink);
   line(ctx,x-1,y-1,x+1,y-1,ctx->ink);
   dot(ctx,x-1,y+2,ctx->ink);dot(ctx,x+1,y+2,ctx->ink);
  }else{
   int tilt=abs(speed)<(pair?144:185);
   int fin=x-3*d;
   line(ctx,x-2*d,y+tilt,x+3*d,y-tilt,ctx->ink);
   line(ctx,x-d,y-1,x+2*d,y-1-tilt,ctx->ink);
   line(ctx,x-d,y+1,x+d,y+1-tilt,ctx->ink);
   dot(ctx,x+d,y-1,!ctx->ink);
   dot(ctx,fin,y+tilt,ctx->ink);
   dot(ctx,fin-d,y+stroke,ctx->ink);dot(ctx,fin-d,y-1+tilt,ctx->ink);
   if(stroke==2)dot(ctx,fin-d,y+1,ctx->ink);
  }
 }
}
static int abyss_near(struct flan_panorama *ctx,uint32_t t,bool pair){
 int edge=pair?135:67;
 unsigned cycle=t/22000u,kind=(cycle*7u+(cycle/12u)*3u)%12u,age=t%22000u;
 /* Constant descent. No bottom, reverse, or camera reset between encounters. */
 int cam=(int)(cycle*122u)+(int)age*122/22000,far=cam/3;
 /* Rock veining is world-locked, so descent reveals geology instead of shimmering noise. */
 for(int x=ctx->ox;x<ctx->ox+68;++x)for(int y=28;y<ctx->art_bottom;++y){int wy=y+cam,w=3+wave(wy*3,2)+wave(wy*9,1),back=7+wave((y+far)*2,3);
  if(x<back||x>edge-back)dot(ctx,x,y,bayer[(y+far)&3][x&3]<3?ctx->ink:!ctx->ink);
  if(x<w||x>edge-w){dot(ctx,x,y,ctx->ink);if(mod(wy+x/2,17)==0)dot(ctx,x,y,!ctx->ink);}
 }
 /* Both ends of each track are outside the visible window, including tails. */
 int cy=216-(int)age*250/22000,cx=pair?(cycle&1?94:40):(cycle&1?39:29);
 if(kind==3||kind==4){cx=-54+(int)age*(pair?270:202)/22000;cy=95+wave((int)t/120,5);}
 switch(kind){
  case 0:abyss_jelly(ctx,cx,cy,t);break;case 1:abyss_squid(ctx,cx,cy,t);break;
  case 2:abyss_chain(ctx,cx,cy,t);break;case 3:abyss_angler(ctx,cx-2,cy,t);break;
  case 4:abyss_eel(ctx,cx+9,cy,t);break;case 5:abyss_comb(ctx,cx,cy,t);break;
  case 6:abyss_dumbo(ctx,cx,cy,t);break;case 7:abyss_ribbon(ctx,cx,cy,t);break;
  case 8: /* Two small bells travel as a loose pair. */
   cy=216-(int)age*272/22000;
   abyss_jelly(ctx,(pair?44:23)+wave((int)(t/40),pair?9:3),cy-16,t);
   abyss_jelly(ctx,(pair?92:44)+wave((int)(t/37),pair?8:3),cy+34,t+1900);break;
  case 9:abyss_shoal(ctx,t,cy,pair);break;
  case 11:ctx->hunt_small=!pair;abyss_hunt(ctx,t,age);break;
  case 10: {
   /* A ciliary light wave propagates through a cloud of plankton, never a screen flash. */
   for(unsigned i=0;i<45;++i){unsigned n=noise(i+671);int x=pair?47+n%82:7+n%54,y=cy-30+(n>>8)%65,travel=(int)(age%6000)*145/6000;
    if(abs(x-travel)<28||(n&7)==0){dot(ctx,x,y,ctx->ink);if(abs(x-travel)<7){dot(ctx,x-1,y,ctx->ink);dot(ctx,x+1,y,ctx->ink);dot(ctx,x,y-1,ctx->ink);}}
   }break;
  }
 }
 /* The staggered swimmer keeps its own identity and lane across the
  * primary changeover at the midpoint of its ascent. */
 {unsigned turn=cycle+(age>=11000u),since=(age+11000u)%22000u;
  static const uint8_t swimmer[6]={5,0,6,2,7,1};
  unsigned other=swimmer[(turn*5u+1u)%6u];
  int x=(pair?(turn&1?101:35):(turn&1?41:26))+wave((int)(t/76),pair?4:2),y=216-(int)since*250/22000;
  switch(other){
   case 0:abyss_jelly(ctx,x,y,t+7000u);break;case 1:abyss_squid(ctx,x,y,t+7000u);break;
   case 2:abyss_chain(ctx,x,y,t+7000u);break;case 5:abyss_comb(ctx,x,y,t+7000u);break;
   case 6:abyss_dumbo(ctx,x,y,t+7000u);break;default:abyss_ribbon(ctx,x,y,t+7000u);break;
  }
 }
 return cam;
}
/* The far swimmers are 8 to 26 pixels wide. A single word holds the
 * covered columns plus a one-pixel gap around the near silhouettes. */
static unsigned abyss_cover(const struct flan_panorama *ctx,int x,int w,int top,int bottom){
 unsigned covered=0;
 int left=x-ctx->ox;
 for(int i=fd_clamp(-left,-1,w+1);i<=w&&left+i<68;i++){
  int bit=(left+i)*160+159;
  for(int y=top-1;y<=bottom+1;y++)if(fd_bit(ctx->pixels,bit-y)==ctx->ink){
   covered|=(7u<<(i+1));break;
  }
 }
 return covered>>2;
}
static void abyss_selected(struct flan_panorama *ctx,uint32_t t,bool pair){
 int cam=abyss_near(ctx,t,pair);
 abyss_eye(ctx);abyss_submarine(ctx,t);abyss_glow(ctx,cam);
 /* Two distant lanternfish add a different scale without competing with the encounter. */
 for(int k=0;k<2;++k){int x=mod((int)(t/(k?210:270))+k*71,196)-30,y=53+k*15+wave((int)(t/100)+k*53,2);
  unsigned mask=abyss_cover(ctx,x-7,11,y-2,y+2);
  for(int i=-5;i<=3;i++)if(!(mask&(1u<<(i+7))))dot(ctx,x+i,y,ctx->ink);
  if(!(mask&(1u<<9)))dot(ctx,x+2,y-1,ctx->ink);
  if(!(mask&1u)){dot(ctx,x-7,y-2,ctx->ink);dot(ctx,x-7,y+2,ctx->ink);}
  if(t%2400<900&&!(mask&(1u<<6)))dot(ctx,x-1,y+2,ctx->ink);
 }
 /* A small school flees a pursuing eel; spacing opens gradually during the chase. */
 unsigned chase=t%41000;
 if(chase>8000&&chase<21000){int lead=-38+(int)(chase-8000)*220/13000;
  for(int k=0;k<5;++k){
   int x=lead+k*8,y=114+(k%3)*5+bob_pixel((int)t/90+k*29);
   unsigned mask=abyss_cover(ctx,x-5,8,y-1,y+1);
   for(int i=-3;i<=2;i++)if(!(mask&(1u<<(i+5))))dot(ctx,x+i,y,ctx->ink);
   if(!(mask&128u))dot(ctx,x+2,y-1,ctx->ink);
   if(!(mask&1u)){dot(ctx,x-5,y-1,ctx->ink);dot(ctx,x-5,y+1,ctx->ink);}
  }
  unsigned mask=abyss_cover(ctx,lead-39,26,117,122);
  for(int k=0;k<26;k++)if(!(mask&(1u<<(25-k)))){
   int x=lead-14-k,y=119+wave((int)t/35-k*6,2);
   dot(ctx,x,y,ctx->ink);if(k<15)dot(ctx,x,y+1,ctx->ink);
  }
 }
 /* A snowflake drifting past a thin tail must not cut it in two. */
 for(int i=0;i<18;i++){
  unsigned n=noise(i+81);
  int x=9+n%(pair?118:50),y=28+mod((int)(n/118)-cam,132);
  if(x>=ctx->ox&&x<ctx->ox+68&&y<ctx->art_bottom-1&&!(abyss_cover(ctx,x,1,y,y)&1u))
   dot(ctx,x,y,ctx->ink);
 }
}
static void precision_wheel(struct flan_panorama *ctx,int x,int y,int radius,int teeth,int phase){
 /* Machined annulus: fixed lighting, rotating teeth and broad pierced spokes. */
 if(radius>8){
  int outer=radius-2,inner=radius-(radius<16?4:6);
  for(int dy=-outer;dy<=outer;++dy)for(int dx=-outer;dx<=outer;++dx){
   int d=dx*dx+dy*dy;
   if(d<=outer*outer&&d>=inner*inner)shade(ctx,x+dx,y+dy,dx+dy<0?4:12);
  }
  ring(ctx,x,y,inner,inner,ctx->ink);
 }
 ring(ctx,x,y,radius-2,radius-2,ctx->ink);
 for(int i=0;i<teeth;++i){int a=phase+i*256/teeth,half=64/teeth;
  line(ctx,x+wave(a-half,radius-2),y+wave(a+64-half,radius-2),x+wave(a-half,radius),y+wave(a+64-half,radius),ctx->ink);
  line(ctx,x+wave(a-half,radius),y+wave(a+64-half,radius),x+wave(a+half,radius),y+wave(a+64+half,radius),ctx->ink);
  line(ctx,x+wave(a+half,radius),y+wave(a+64+half,radius),x+wave(a+half,radius-2),y+wave(a+64+half,radius-2),ctx->ink);
 }
 for(int i=0;i<3;++i){int a=phase+i*256/3,tx=wave(a+64,2),ty=-wave(a,2);
  int ax=x+wave(a,3),ay=y+wave(a+64,3),bx=x+wave(a,radius-(radius<16?4:5)),by=y+wave(a+64,radius-(radius<16?4:5));
  if(radius>15){P(12,ax-tx,ay-ty,bx-tx,by-ty,bx+tx,by+ty,ax+tx,ay+ty);line(ctx,ax-tx,ay-ty,bx-tx,by-ty,!ctx->ink);}
  else line(ctx,ax,ay,bx,by,ctx->ink);
 }
 int hub=radius>15?3:radius>8?2:1;
 if(radius>15)oval(ctx,x,y,5,5,16);
 ring(ctx,x,y,hub,hub,ctx->ink);dot(ctx,x,y,!ctx->ink);
}
static int meshed(int phase,int teeth,int next,int angle){return angle*(teeth+next)/next+128-128/next-phase*teeth/next;}
static void clockwork_selected(struct flan_panorama *ctx,uint32_t t){
 P(0,4,39,10,33,126,33,132,39,132,136,126,142,10,142,4,136);
 for(int x=13;x<127;x+=110)for(int y=39;y<142;y+=96){ring(ctx,x,y,2,2,ctx->ink);line(ctx,x-1,y+1,x+1,y-1,ctx->ink);}
 int beat=(int)(t/450),a=beat*4,b=meshed(a,32,16,0),c=meshed(b,16,8,64),d=meshed(c,8,16,64),e=meshed(d,16,32,64);
 precision_wheel(ctx,30,69,23,32,a);precision_wheel(ctx,30,101,12,16,b);
 precision_wheel(ctx,46,101,6,8,c);precision_wheel(ctx,62,101,12,16,d);precision_wheel(ctx,94,101,23,32,e);
 precision_wheel(ctx,94,74,6,8,meshed(e,32,8,128));
 /* Fixed bridges are heavier than the moving wheels; their jewels expose the bearings. */
 P(3,18,64,41,64,43,68,37,73,23,73,18,69);ring(ctx,30,69,3,3,ctx->ink);ring(ctx,30,69,2,2,!ctx->ink);dot(ctx,30,69,ctx->ink);line(ctx,22,66,37,66,ctx->ink);
 P(3,54,96,67,96,70,101,66,105,54,105);line(ctx,57,98,65,98,ctx->ink);
 P(3,88,96,100,96,105,101,98,106,86,105);line(ctx,90,98,98,98,ctx->ink);
 ring(ctx,62,101,3,3,ctx->ink);ring(ctx,94,101,3,3,ctx->ink);ring(ctx,62,101,2,2,!ctx->ink);ring(ctx,94,101,2,2,!ctx->ink);dot(ctx,62,101,ctx->ink);dot(ctx,94,101,ctx->ink);
 /* The balance is the right-hand focal point; its spring's outer attachment never moves. */
 int theta=wave((int)(t%900)*256/900,72),cx=108,cy=50;
 ring(ctx,cx,cy,14,14,ctx->ink);
 for(int k=0;k<4;++k){int z=theta+k*64;dot(ctx,cx+wave(z,13),cy+wave(z+64,13),ctx->ink);}
 line(ctx,cx+wave(theta,12),cy+wave(theta+64,12),cx-wave(theta,12),cy-wave(theta+64,12),ctx->ink);
 for(int i=0;i<768;++i){int z=i+theta*(768-i)/768,r=3+i/96;dot(ctx,cx+wave(z,r),cy+wave(z+64,r),ctx->ink);}
 ring(ctx,cx,cy,2,2,ctx->ink);line(ctx,cx,cy+10,cx+4,cy+10,ctx->ink);
 /* The pallet rocks on the same beat as the train, between escape wheel and balance. */
 ring(ctx,98,64,2,2,ctx->ink);
 for(int k=0;k<2;++k){int angle=k?176:96,in=((beat&1)==k),outer=in?7:10,inner=in?4:7;
  int x=94+wave(angle,outer),y=74+wave(angle+64,outer);
  line(ctx,98,64,x,y,ctx->ink);line(ctx,x,y,94+wave(angle,inner),74+wave(angle+64,inner),ctx->ink);
 }
}
