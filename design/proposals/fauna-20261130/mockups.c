/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Pixel-authored masks. Dark fur and pale muzzle retain their identity in either theme. */
#include "drawing.h"
#include <stdint.h>
#include <string.h>
#include <stdlib.h>
#include <stdio.h>
enum { W=68,H=116 };
static uint8_t art[W*H];
static void dot(int x,int y,int c){if(x>=0&&x<W&&y>=0&&y<H)art[y*W+x]=(uint8_t)c;}
static void line(int x,int y,int a,int b,int c){int dx=abs(a-x),sx=x<a?1:-1,dy=-abs(b-y),sy=y<b?1:-1,e=dx+dy;for(;;){dot(x,y,c);if(x==a&&y==b)break;int z=2*e;if(z>=dy){e+=dy;x+=sx;}if(z<=dx){e+=dx;y+=sy;}}}
static void oval(int x,int y,int rx,int ry,int c){for(int j=-ry;j<=ry;j++)for(int i=-rx;i<=rx;i++)if(i*i*ry*ry+j*j*rx*rx<=rx*rx*ry*ry)dot(x+i,y+j,c);}
static void shape(const int *p,int n,int c){for(int y=0;y<H;y++)for(int x=0;x<W;x++){int inside=0;for(int i=0,j=n-1;i<n;j=i++)if((p[i*2+1]>y)!=(p[j*2+1]>y)&&x<(p[j*2]-p[i*2])*(y-p[i*2+1])/(p[j*2+1]-p[i*2+1])+p[i*2])inside=!inside;if(inside)dot(x,y,c);}for(int i=0;i<n;i++)line(p[i*2],p[i*2+1],p[(i+1)%n*2],p[(i+1)%n*2+1],c);}
#define SH(c,...) do{const int p[]={__VA_ARGS__};shape(p,sizeof(p)/sizeof(int)/2,c);}while(0)
static void face(int x,int y,int asleep){
 oval(x-12,y-6,3,3,0);oval(x+12,y-6,3,3,0);dot(x-12,y-7,1);dot(x+12,y-7,1);
 oval(x,y,14,12,0);oval(x,y+1,11,9,1);oval(x-6,y+4,7,5,1);oval(x+6,y+4,7,5,1);
 if(asleep){line(x-8,y-1,x-5,y,0);line(x+5,y,x+8,y-1,0);}
 else {oval(x-6,y-2,2,3,0);oval(x+6,y-2,2,3,0);dot(x-7,y-3,1);dot(x+5,y-3,1);}
 line(x-2,y+3,x+2,y+3,0);line(x-1,y+4,x+1,y+4,0);dot(x,y+5,0);line(x,y+6,x-2,y+7,0);line(x,y+6,x+2,y+7,0);
 line(x-10,y+4,x-16,y+2,0);line(x-11,y+6,x-16,y+7,0);line(x+10,y+4,x+16,y+2,0);line(x+11,y+6,x+16,y+7,0);
 dot(x-8,y+5,0);dot(x+8,y+5,0);
}
static void stone(int x,int y){SH(0,x-9,y+1,x-7,y-4,x+3,y-5,x+9,y-1,x+7,y+4,x-5,y+5);SH(1,x-7,y,x-5,y-3,x+2,y-3,x+6,y,x+4,y+2,x-4,y+3);line(x+1,y-3,x-1,y+1,0);line(x-1,y+1,x+4,y+2,0);dot(x-5,y,0);}

static void floating(unsigned kind,uint32_t t){
 int kick=fd_sin((int)t/28)*2/256,asleep=kind==2;
 /* An asymmetric outline supplies the diagonal pose without resampling a rotated bitmap. */
 SH(0,37,68,45,72,43,85,37,95,29,100,22,100,31,94,36,84);
 line(39,82,35,92,1);line(35,92,28,97,1);
 SH(0,22,29,35,31,44,42,48,57,46,70,38,79,27,77,20,69,15,53,15,40);
 SH(1,22,34,31,35,39,44,42,57,39,68,32,71,25,67,20,56,18,44);
 oval(25+kick,76,7,9,0);oval(46-kick,71,6,8,0);
 line(21+kick,75,24+kick,81,1);line(24+kick,74,27+kick,80,1);line(43-kick,70,46-kick,76,1);line(46-kick,68,49-kick,74,1);
 face(25,26,asleep);
 if(kind==3){
  oval(31,52,13,8,0);oval(36,54,6,4,1);oval(22,47,8,7,0);oval(16,42,2,2,0);oval(27,42,2,2,0);oval(22,48,6,4,1);
  dot(19,45,1);dot(24,45,1);line(21,48,23,48,0);dot(22,49,0);line(40,53,46,48,0);
  line(18,53,21,58,0);line(21,58,31,60,0);line(43,50,41,57,1);
 }else{
  stone(33,61);
  int lift=asleep?0:(t%2600<350?4:t%2600<650?2:0);
  SH(0,17,40,21,41,24,48-lift,29,50-lift,28,55-lift,22,53-lift,18,48);
  SH(0,39,39,43,43,41,48-lift,35,53-lift,31,52-lift,31,48-lift,36,45-lift);
  line(18,42,20,46,1);line(40,42,38,46,1);
  oval(29,49-lift,5,5,0);oval(29,48-lift,4,3,1);line(29,51-lift,26,46-lift,0);line(29,51-lift,29,45-lift,0);line(29,51-lift,32,46-lift,0);
 }
}
void otter_study(uint8_t *p,unsigned kind,unsigned dark,uint32_t t,unsigned hits){
 (void)hits;memset(art,2,sizeof art);
 unsigned cycle=t%20000;int dives=kind==0||kind==1;int submerged=dives&&cycle>=14200&&cycle<16700;
 int down=dives&&cycle>=12800&&cycle<14200,up=dives&&cycle>=16700&&cycle<18100;
 int cut=down?(int)(cycle-12800)*H/1400:up?(int)(cycle-16700)*H/1400:H;
 if(kind==1){
  oval(34,62,19,29,0);oval(34,68,13,22,1);face(34,44,0);stone(34,76);
  oval(20,68,6,9,0);oval(48,68,6,9,0);line(20,65,22,72,1);line(48,65,46,72,1);
 }else floating(kind,t);
 int bob=fd_sin((int)t/28)/180;
 /* Water lies around the body: short broken ellipses, never a moving stripe through the face. */
 for(int ring=0;ring<3;++ring){int r=24+ring*5+(t/700)%3;
  for(int a=0;a<256;++a)if((a/18+ring)%3==0){int x=34+fd_sin(a)*r/256,y=91+fd_sin(a+64)*(r+7)/256;fd_pixel(p,x,y,dark);}}
 if(!submerged)for(int y=0;y<H;++y)for(int x=0;x<W;++x){
  int yy=28+y+bob;if(yy>=143||(kind==1&&y>79)||(down&&y<cut)||(up&&y>cut))continue;
  int c=art[y*W+x];if(c<2)fd_pixel(p,x,yy,c);
  else if(dark){const int d[][2]={{-1,0},{1,0},{0,-1},{0,1}};for(int k=0;k<4;++k){int xx=x+d[k][0],ry=y+d[k][1];if(xx>=0&&xx<W&&ry>=0&&ry<H&&art[ry*W+xx]<2)fd_pixel(p,x,yy,1);}}
 }
 if(submerged||down||up){for(int i=0;i<4;++i){int y=106-(int)((cycle+i*470)%2200)/42,x=27+fd_sin((int)t/17+i*39)*8/256;fd_circle(p,x,y,1+i%2,dark);}}
 if(kind==1)for(int x=4;x<64;++x)if(x%17<12)fd_pixel(p,x,109+fd_sin(x*8+(int)t/26)/128,dark);
}
#ifndef FLAN_STUDIES_LIBRARY
int main(int n,char **v){if(n!=4)return 2;uint8_t p[1360];unsigned dark=atoi(v[2]);memset(p,dark?0:255,sizeof p);otter_study(p,atoi(v[1]),dark,(uint32_t)atoi(v[3]),0);fwrite(p,1,sizeof p,stdout);return 0;}
#endif
