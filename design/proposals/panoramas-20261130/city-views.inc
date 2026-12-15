/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Two authored city compositions. Shared world coordinates keep crossings continuous. */
static void city_sky(struct flan_panorama *ctx,uint32_t t){
 if(ctx->ink){oval(ctx,113,43,8,8,16);oval(ctx,116,40,7,7,0);
  for(int k=0;k<14;++k){unsigned n=noise(k+421);dot(ctx,7+n%123,31+(n>>8)%25,ctx->ink);}}
 else{ring(ctx,112,43,7,7,ctx->ink);for(int a=0;a<256;a+=32)line(ctx,112+wave(a,10),43+wave(a+64,10),112+wave(a,12),43+wave(a+64,12),ctx->ink);
  for(int k=0;k<3;++k){int x=mod((int)t/800+k*57,180)-20,y=39+k*8;line(ctx,x,y,x+12,y,ctx->ink);line(ctx,x+2,y-2,x+5,y-4,ctx->ink);line(ctx,x+5,y-4,x+9,y-2,ctx->ink);}}
}
static void city_facade(struct flan_panorama *ctx,int x,int y,int w,int h,unsigned seed){
 P(ctx->ink?3:1,x,y,x+w,y,x+w,y+h,x,y+h);
 P(ctx->ink?9:5,x+w,y,x+w+5,y-4,x+w+5,y+h-4,x+w,y+h);
 P(ctx->ink?11:3,x,y,x+5,y-4,x+w+5,y-4,x+w,y);
 for(int yy=4;yy<h-2;yy+=6)for(int xx=3;xx<w-2;xx+=5){unsigned n=noise(seed+xx+yy*31);
  if(!ctx->ink||n%4){rect(ctx,x+xx,y+yy,2,3,ctx->ink);if(!ctx->ink)dot(ctx,x+xx,y+yy,1);}}
 line(ctx,x+1,y+h-2,x+w-1,y+h-2,ctx->ink);
}
static int paradise_shore(int x);
static int paradise_water(int x,int y);
/* Draw in the water pass. Foreground poles, boats, palms and the bridge
 * can occlude these swimmers. The two screens use one moving formation. */
static void coastal_shoal(struct flan_panorama *ctx,const struct flan_shoal *s,int beach){
 if(!s)return;
 int n=s->prize,dir=n&1?-1:1,t=s->ms,count=3+n/16,spacing=10+(n/2)%3;
 int lead=t*(s->width+spacing*(count-1)+26)/3200-13;
 for(int i=0;i<count;++i){
  int x=lead-i*spacing;
  if(dir<0)x=s->width-1-x;
  if(s->width==68)x+=ctx->ox;
  if(x+7<ctx->ox||x-7>=ctx->ox+68)continue;
  int phase=t/(9+(n/2)%4)+n*23-i*34;
  int y=(beach?90:111)+wave(phase,4+n/12)+(i%2?3:-2);
  if(beach&&x>=0&&x<136)y+=(paradise_shore(x)-104)/4;
  int size=i?2:3,tail=bob_pixel(t/19-i*20);
  for(int j=-size-1;j<=size+1;++j)for(int k=-6;k<=4;++k){
   int u=x+dir*k,v=y+j;
   if(u<ctx->ox||u>=ctx->ox+68||(beach&&!paradise_water(u,v)))continue;
   int body=k*k*4+j*j*9<=size*size*4,fin=k<=-3&&abs(j-tail)<=-k-3;
   if(body||fin)dot(ctx,u,v,k==size-1&&!j?!ctx->ink:ctx->ink);
   else if(k*k*4+j*j*9<=(size+1)*(size+1)*4)dot(ctx,u,v,!ctx->ink);
  }
 }
}
static void canal_city(struct flan_panorama *ctx,uint32_t t,uint32_t age,const struct flan_shoal *shoal){
 city_sky(ctx,t);
 /* Rare hot-air balloon, far behind the tower, has a long bounded crossing. */
 unsigned event=t%61000;if(event>31000&&event<44000){int x=-12+(int)(event-31000)*162/13000,y=40+wave(event/130,3);oval(ctx,x,y,5,7,0);ring(ctx,x,y,5,7,ctx->ink);line(ctx,x-3,y+6,x-1,y+10,ctx->ink);line(ctx,x+3,y+6,x+1,y+10,ctx->ink);rect(ctx,x-1,y+10,3,2,ctx->ink);}
 /* Closely set roofs, chimneys and a clock tower, above a continuous embankment. */
 for(int k=0;k<8;++k){unsigned n=noise(k+93);int x=k*19-8,h=17+n%23,y=88-h;
  city_facade(ctx,x,y,14,h,k+91);P(ctx->ink?15:6,x-2,y,x+7,y-10,x+17,y);line(ctx,x+1,y-2,x+7,y-8,!ctx->ink);rect(ctx,x+11,y-9,2,7,ctx->ink);}
 city_facade(ctx,34,44,12,47,92);P(16,32,44,40,32,48,44);ring(ctx,40,53,4,4,ctx->ink);line(ctx,40,53,40,50,ctx->ink);line(ctx,40,53,43,54,ctx->ink);
 line(ctx,0,89,135,89,ctx->ink);line(ctx,0,92,135,92,ctx->ink);
 for(int x=0;x<136;x+=9){line(ctx,x,90,x+4,90,ctx->ink);line(ctx,x+4,91,x+9,91,ctx->ink);}
 /* Reflections belong to the water, stretch downwards and break with the current. */
 for(int y=94;y<136;++y)for(int x=ctx->ox;x<ctx->ox+68;++x){
  int source=x+wave((int)t/80+y*17,2);unsigned n=noise((unsigned)((source+160)/7)+91);
  int shimmer=mod(source+(int)t/270+(int)(noise(y+19)%31),29);
  if(y%3==0&&shimmer<(ctx->ink?7:4)&&(!ctx->ink||n%4))dot(ctx,x,y,ctx->ink);
 }
 coastal_shoal(ctx,shoal,0);
 /* Each hull, passenger and wake stays together until the last ripple exits. */
 unsigned turn=t/19080u,boat=(turn+2*((turn/4)&1))&3;
 int dir=(turn&2)?-1:1,bx=(int)(t/90%212)-38,by=121+bob_pixel((int)(t/130));
 if(dir<0)bx=135-bx;
 P(16,bx-15,by,bx+15,by,bx+9,by+5,bx-10,by+5);
 line(ctx,bx-12,by+1,bx+11,by+1,!ctx->ink);
 if(boat==0){
  int oar=wave((int)(t/11),5);
  oval(ctx,bx,by-6,2,2,16);rect(ctx,bx-1,by-4,3,4,ctx->ink);
  line(ctx,bx,by-3,bx+oar,by-2,ctx->ink);
  line(ctx,bx+oar,by-2,bx+oar*2,by+5,ctx->ink);
  if(oar<0)line(ctx,bx+oar*2-2,by+6,bx+oar*2+1,by+6,ctx->ink);
 }else if(boat==1){
  rect(ctx,bx-9,by-6,18,6,ctx->ink);rect(ctx,bx-11,by-7,21,1,ctx->ink);
  for(int k=-7;k<=5;k+=4)rect(ctx,bx+k,by-5,3,3,!ctx->ink);
  rect(ctx,bx-7,by-10,3,3,ctx->ink);
 }else if(boat==2){
  for(int k=-8;k<7;k+=6){
   rect(ctx,bx+k,by-5,5,5,ctx->ink);
   line(ctx,bx+k+1,by-4,bx+k+3,by-2,!ctx->ink);
  }
  rect(ctx,bx-2,by-10,5,5,ctx->ink);rect(ctx,bx-1,by-9,3,1,!ctx->ink);
 }else{
  line(ctx,bx-9,by-6,bx+9,by-6,ctx->ink);
  for(int k=-7;k<=7;k+=14)line(ctx,bx+k,by-6,bx+k,by,ctx->ink);
  for(int k=-3;k<=3;k+=6){oval(ctx,bx+k,by-3,1,1,16);rect(ctx,bx+k-1,by-2,3,2,ctx->ink);}
 }
 for(int k=0;k<3;++k)line(ctx,bx-dir*(19+k*4),by+4+k,bx-dir*(16+k*4),by+4+k,ctx->ink);
 /* One arched footbridge; its opening exposes the same water, never a flat black hole. */
 for(int x=58;x<101;++x){int dx=x-79,deck=99+dx*dx/67;rect(ctx,x,deck,1,4,ctx->ink);dot(ctx,x,deck-5,ctx->ink);if(x%5==0)line(ctx,x,deck-5,x,deck,ctx->ink);}
 rect(ctx,58,104,4,20,ctx->ink);rect(ctx,97,104,4,20,ctx->ink);
 /* Foreground quay: rails, a mooring bollard, lamp and a passing cyclist. */
 P(ctx->ink?15:5,0,138,136,138,136,ctx->art_bottom,0,ctx->art_bottom);line(ctx,0,137,135,137,ctx->ink);
 for(int x=3;x<136;x+=27){line(ctx,x,130,x,138,ctx->ink);dot(ctx,x-1,130,ctx->ink);dot(ctx,x+1,130,ctx->ink);}line(ctx,3,132,135,132,ctx->ink);
 line(ctx,10,115,10,137,ctx->ink);P(0,6,113,14,113,12,120,8,120);line(ctx,8,111,12,111,ctx->ink);line(ctx,10,109,10,111,ctx->ink);
 if(ctx->ink&&age<1500){for(int a=0;a<128;a+=16)dot(ctx,10+wave(a,8),117+wave(a+64,4),ctx->ink);}
 int bike=mod((int)(t/55),202)-29,crank=(int)(t%700)*256/700;
 /* Wheels touch the quay; a paper halo separates the moving rider from the railing. */
 for(int pass=0;pass<2;++pass){int c=pass?ctx->ink:!ctx->ink;
  for(int dy=pass?0:-1;dy<=(pass?0:1);++dy){
   ring(ctx,bike,134+dy,3,3,c);ring(ctx,bike+12,134+dy,3,3,c);
   line(ctx,bike,134+dy,bike+5,128+dy,c);line(ctx,bike+5,128+dy,bike+8,134+dy,c);
   line(ctx,bike,134+dy,bike+8,134+dy,c);line(ctx,bike+8,134+dy,bike+12,128+dy,c);line(ctx,bike+12,128+dy,bike+12,134+dy,c);
   line(ctx,bike+5,128+dy,bike+7,125+dy,c);line(ctx,bike+7,125+dy,bike+10,124+dy,c);line(ctx,bike+10,124+dy,bike+13,128+dy,c);
   line(ctx,bike+10,124+dy,bike+9,122+dy,c);line(ctx,bike+4,127+dy,bike+7,127+dy,c);
  }
 }
 if((t/11110u)%3==1){rect(ctx,bike-3,126,6,4,ctx->ink);line(ctx,bike-2,127,bike+1,127,!ctx->ink);}
 oval(ctx,bike+9,120,2,2,16);dot(ctx,bike+11,121,ctx->ink);
 int pedalx=bike+7+wave(crank,2),pedaly=133+wave(crank+64,2);
 line(ctx,bike+7,125,bike+3,129,ctx->ink);line(ctx,bike+3,129,pedalx,pedaly,ctx->ink);
 line(ctx,bike+7,125,bike+10,129,ctx->ink);line(ctx,bike+10,129,bike+14-pedalx+bike,266-pedaly,ctx->ink);
 for(int k=0;k<2;++k){int x=bike+k*12;line(ctx,x-wave(crank,2),134-wave(crank+64,2),x+wave(crank,2),134+wave(crank+64,2),ctx->ink);}


}
static void vertical_city(struct flan_panorama *ctx,uint32_t t,uint32_t age){
 city_sky(ctx,t);
 /* A deep street canyon: vanishing point above an elevated rail station. */
 const int vx=71,vy=72;
 for(int k=0;k<5;++k){int x=43+k*13,h=10+(int)(noise(k+814)%28);city_facade(ctx,x,85-h,8,h,k+710);}
 P(ctx->ink?2:1,0,28,25,38,51,145,0,145);P(ctx->ink?8:5,25,38,35,33,58,145,51,145);
 P(ctx->ink?9:3,136,28,112,36,88,145,136,145);P(ctx->ink?4:7,112,36,104,32,82,145,88,145);
 /* Rows project from the same vanishing point; windows grow towards the viewer. */
 for(int y=43;y<143;y+=8){int l=25+(y-38)*26/107,r=112-(y-36)*24/109;
  line(ctx,0,y,l,y+3,ctx->ink);line(ctx,r,y+3,135,y,ctx->ink);
  for(int x=4;x<l-2;x+=7)if(!ctx->ink||noise(x+y*3)%3)line(ctx,x,y+2,x+2,y+5,ctx->ink);
  for(int x=r+4;x<134;x+=7)if(!ctx->ink||noise(x+y*7)%3)line(ctx,x,y+2,x+2,y+5,ctx->ink);}
 for(int x=54;x<90;x+=7)line(ctx,vx+(x-vx)/6,vy,x,145,ctx->ink);
 /* A glass elevator travels along the receding facade, waits, then returns. */
 unsigned lift=t%23000;int travel=lift<8000?fd_smooth((int)lift*256/8000):lift<11500?256:lift<19500?256-fd_smooth((int)(lift-11500)*256/8000):0;
 int ey=54+travel*66/256,ex=26+(ey-38)*26/107;
 line(ctx,31,49,50,130,ctx->ink);line(ctx,35,49,54,130,ctx->ink);
 P(0,ex-1,ey,ex+5,ey-2,ex+7,ey+8,ex+1,ey+10);line(ctx,ex+1,ey+1,ex+4,ey,ctx->ink);line(ctx,ex+2,ey+5,ex+5,ey+4,ctx->ink);
 /* Elevated railway: sleepers move in perspective, train windows remain attached. */
 line(ctx,48,108,97,96,ctx->ink);line(ctx,48,113,97,101,ctx->ink);line(ctx,56,111,56,143,ctx->ink);line(ctx,91,103,91,143,ctx->ink);
 int train=mod((int)(t/85),230)-55;
 for(int k=0;k<3;++k){int x=train-k*15,y=108-(x-48)*12/49;
  if(x<44||x>102)continue;P(ctx->ink?15:6,x,y-8,x+13,y-11,x+13,y-3,x,y);
  for(int j=2;j<12;j+=4){line(ctx,x+j,y-6-j/4,x+j+1,y-6-j/4,!ctx->ink);line(ctx,x+j,y-5-j/4,x+j+1,y-5-j/4,!ctx->ink);}dot(ctx,x+2,y,ctx->ink);dot(ctx,x+11,y-2,ctx->ink);}
 /* Air traffic banks around the towers instead of following one repeated straight loop. */
 unsigned pass=t%37000;if(pass>4500&&pass<14000){int a=pass-4500,x=38+a*64/9500,y=49+wave(a/65,12),bank=wave(a/35,3);
  P(ctx->ink?14:8,x-6,y,x,y-3,x+6,y,x+1,y+2);line(ctx,x-6,y,x-10,y-2-bank,ctx->ink);line(ctx,x+6,y,x+10,y-2+bank,ctx->ink);dot(ctx,x,y-1,!ctx->ink);}
 /* Rooftop in the foreground; antenna cables, vents and a tiny observer provide scale. */
 P(ctx->ink?16:5,0,139,43,130,61,138,61,145,0,145);line(ctx,3,139,43,132,!ctx->ink);rect(ctx,17,132,10,5,ctx->ink);for(int x=19;x<26;x+=2)line(ctx,x,132,x,135,!ctx->ink);
 line(ctx,8,104,8,136,ctx->ink);line(ctx,1,110,16,110,ctx->ink);line(ctx,3,106,13,106,ctx->ink);line(ctx,8,116,24,132,ctx->ink);
 oval(ctx,44,126,2,2,16);line(ctx,44,129,44,135,ctx->ink);line(ctx,44,131,49,129,ctx->ink);line(ctx,44,135,41,138,ctx->ink);line(ctx,44,135,47,137,ctx->ink);
 if(ctx->ink){unsigned rain=t%52000;if(rain>27000&&rain<43000)for(int k=0;k<19;++k){unsigned n=noise(k+971);int y=32+mod((int)(n>>8)+(int)t/35,108),x=n%136;line(ctx,x,y,x-2,y+5,ctx->ink);}}
 else if(age<2000){int x=67+(int)age/100,y=57-age/180;line(ctx,x-3,y,x,y+1,ctx->ink);line(ctx,x,y+1,x+3,y,ctx->ink);}
}
/* A sheltered tropical bay. Every wave follows the same shoreline, not a moving floor. */
#include "paradise.h"
static int paradise_shore(int x){
 static const int points[][2]={{0,94},{27,101},{36,109},{51,116},{77,121},{107,126},{136,128}};
 int k=0;while(k<5&&x>points[k+1][0])++k;
 return points[k][1]+(points[k+1][1]-points[k][1])*(x-points[k][0])/(points[k+1][0]-points[k][0]);
}
/* Open water follows the curved bank; the foreground pass uses the same mask. */
static int paradise_water(int x,int y){
 return y>=77&&y<paradise_shore(x)-2&&x>=17+(y<94?(94-y)/2:0);
}
static int paradise_night(int x,int y,int paper){
 if(y>=paradise_shore(x))return paper?(bayer[y&3][x&3]<3):0;
 if(paper)return 0;
 /* Moonlight outlines solid foliage and cliffs; their bodies stay dark. */
 for(int d=-1;d<=1;d+=2){
  if(x+d>=0&&x+d<136&&fd_bit(paradise_texture,(y-28)*136+x+d))return 1;
  if(y+d>=28&&y+d<144&&fd_bit(paradise_texture,(y+d-28)*136+x))return 1;
 }
 return 0;
}
static void paradise(struct flan_panorama *ctx,uint32_t t,uint32_t age,const struct flan_shoal *shoal){
 /* Preserve the coast and its occluding foliage; no rectangular replacement. */
 for(int y=28;y<144;++y)for(int x=ctx->ox;x<ctx->ox+68;++x){
  int c=fd_bit(paradise_texture,(y-28)*136+x),shore=paradise_shore(x);
  if(paradise_water(x,y))c=0;
  else if(ctx->ink)c=paradise_night(x,y,c);
  dot(ctx,x,y,c);
 }
 /* Sun and moon occupy the same clear patch of sky; night keeps the sea dark. */
 if(ctx->ink){oval(ctx,77,36,5,5,16);oval(ctx,79,34,4,4,0);}
 else{oval(ctx,77,36,5,5,0);ring(ctx,77,36,5,5,ctx->ink);}
 for(int y=80;y<129;y+=3)for(int x=ctx->ox;x<ctx->ox+68;++x){
  if(x<=30||y>=paradise_shore(x)-3)continue;
  int cell=(x+(int)(t/(290-(y-80)*2)))/19;
  unsigned n=noise((unsigned)(cell+y*313));
  int size=2+n%6,phase=mod(x+(int)(t/(290-(y-80)*2)),19);
  if(n%5==0&&phase<size)dot(ctx,x,y,1);
 }
 /* Finite, broken foam tongues run up the curve and drain back; no parallel rails. */
 for(int segment=0;segment<7;++segment){
  unsigned q=(t+noise(segment+61)%3200)%6200;
  int reach=q<2400?fd_smooth((int)q*256/2400):256-fd_smooth((int)(q-2400)*256/3800);
  int start=35+segment*15,dx=wave((int)t/210+segment*37,2);
  for(int x=start;x<start+11;++x){int y=paradise_shore(x)-5+reach*6/256+wave(x*10+segment*27,1);
   if(mod(x+segment*3,7)<4&&(q<4300||x%3==0)){dot(ctx,x+dx,y,1);if(q<2600&&x%4<2)dot(ctx,x+dx,y+1,0);}}
 }
 int saved_ink=ctx->ink;ctx->ink=1;
 coastal_shoal(ctx,shoal,1);
 unsigned sail=t%73000;if(sail>6000&&sail<49000){int x=-18+(int)(sail-6000)*176/43000,y=91+bob_pixel((int)t/170);
  P(16,x-9,y,x+9,y,x+6,y+3,x-6,y+3);line(ctx,x,y-16,x,y,1);
  P(16,x-1,y-15,x-1,y-2,x-8,y-2);P(8,x+2,y-11,x+7,y-2,x+2,y-2);
  line(ctx,x-15,y+3,x-10,y+3,1);line(ctx,x-21,y+4,x-17,y+4,1);
 }
 /* Whole silhouettes pitch through a ballistic breach, masked by the water at entry/exit. */
 unsigned round=t/29000,ev=t%29000,begin=9000+noise(round+181)%5000;
 int count=1+(int)((round+1)%3),dir=round&1?-1:1;
 for(int k=0;k<count;++k){int u=(int)ev-(int)begin-k*920;if(u<0||u>=2800)continue;
  int base=dir>0?72+k*16:119-k*16;
  if(u<1500){int q=u*256/1500,x=base+dir*q*18/256,y=114-(22-k*3)*4*q*(256-q)/65536,angle=-24+48*q/256;
   static const int8_t body[]={-10,1,-5,-3,0,-4,1,-8,4,-4,7,-2,10,0,7,1,2,1,-4,4,-6,2,-11,5,-9,0,-12,-3};
   int points[28];for(int i=0;i<14;++i){int X=body[2*i],Y=body[2*i+1];points[2*i]=x+dir*(X*fd_sin(angle+64)-Y*fd_sin(angle))/256;points[2*i+1]=y+(X*fd_sin(angle)+Y*fd_sin(angle+64))/256;}
   int limit=ctx->art_bottom;ctx->art_bottom=106;poly(ctx,points,14,12);ctx->art_bottom=limit;
  }else{int q=u-1500;ellipse_arc(ctx,base+dir*18,106,2+q/230,1+q/600,0,0,256,1);}
 }
 ctx->ink=saved_ink;
 unsigned bird=t%47000;if(bird>17000&&bird<35000){int q=bird-17000,x=q<5000?146-q*49/5000:q>12500?97+(q-12500)*49/5500:97,y=paradise_shore(x)+4;
  int peck=q>5500&&q<12000&&q%2300<850,head=peck?y-2:y-10,dir=q>12500?1:-1;
  oval(ctx,x,y-5,4,3,0);ring(ctx,x,y-5,4,3,ctx->ink);line(ctx,x+dir*2,y-6,x+dir*5,head,ctx->ink);dot(ctx,x+dir*5,head-1,ctx->ink);line(ctx,x+dir*5,head,x+dir*9,head+1,ctx->ink);
  int step=q<5000||q>12500?wave(x*30,2):0;line(ctx,x-1,y-3,x-2+step,y,ctx->ink);line(ctx,x+1,y-3,x+2-step,y,ctx->ink);
 }
 /* Palm and rooted undergrowth stay in front of passing boats. */
 for(int y=78;y<144;++y)for(int x=ctx->ox;x<ctx->ox+68&&x<=30;++x){if(paradise_water(x,y))continue;int c=fd_bit(paradise_texture,(y-28)*136+x);dot(ctx,x,y,ctx->ink?paradise_night(x,y,c):c);}
}
