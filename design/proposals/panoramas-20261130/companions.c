/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Bongo's alternative desk companions. Coordinates are native nice!view pixels. */
#include "drawing.h"
#include <string.h>
#include <stdint.h>
#include <stdlib.h>
static uint8_t *p;static int fg,bg;
static void box(int x,int y,int w,int h){fd_rect(p,x,y,w,h,bg);fd_box(p,x,y,w,h,fg);}
static void stroke(int x,int y,int a,int b){fd_stroke(p,x,y,a,b,fg);}
static void knob(int x,int y,int r,int phase){
 fd_circle(p,x,y,r,fg);
 stroke(x,y,x+fd_sin(phase)*(r-1)/256,y-fd_sin(phase+64)*(r-1)/256);
}
static int impulse(uint32_t age,int duration,int height){return age>=(unsigned)duration?0:(duration-(int)age)*height/duration;}
struct fader { int from,to,a0,a1; uint32_t at; };
static struct fader faders[4];static unsigned mixer_hits;static uint32_t mixer_time;static int mixer_ready;
static int mix_value(int from,int to,uint32_t age){int q=fd_smooth((int)(age<220?age*256/220:256));return from+(to-from)*q/256;}
static void mixer(uint32_t time,uint32_t age,unsigned hits){
 if(!mixer_ready||time<mixer_time||hits<mixer_hits){
  for(unsigned c=0;c<4;++c)faders[c]=(struct fader){.from=(int)(c*19%27),.to=(int)(c*19%27),.a0=(int)(c*2%5)*32-64,.a1=(int)(c*2%5)*32-64};
  mixer_hits=0;mixer_ready=1;
 }
 if(hits!=mixer_hits){unsigned c=hits%4;struct fader *f=&faders[c];uint32_t now=time>=age?time-age:0;
  f->from=mix_value(f->from,f->to,now>=f->at?now-f->at:0);f->a0=mix_value(f->a0,f->a1,now>=f->at?now-f->at:0);
  f->to=(int)((hits*11u+c*19u)%27u);f->a1=((int)(hits/4u)+((int)c*2))%5*32-64;f->at=now;mixer_hits=hits;
 }
 mixer_time=time;
 /* A single engraved console: two VU windows, four pots and physical fader slots. */
 box(3,37,62,101);stroke(4,39,61,39);stroke(63,40,63,135);
 for(int channel=0;channel<2;++channel){int x=7+channel*28;box(x,44,25,25);fd_text(p,channel?"R":"L",x+2,47,1,fg);
  int needle=-19+(hits?impulse(age,850,39+(int)((hits*7+channel*11)%20)):0);
  for(int j=0;j<5;++j)fd_pixel(p,x+5+j*4,53+(j==0||j==4?2:0),fg);
  stroke(x+12,65,x+12+fd_sin(needle)*10/256,65-fd_sin(needle+64)*13/256);
  fd_rect(p,x+10,64,5,2,fg);
 }
 for(int c=0;c<4;++c){int x=12+c*14;struct fader *f=&faders[c];uint32_t elapsed=time-f->at;
  int level=mix_value(f->from,f->to,elapsed),angle=mix_value(f->a0,f->a1,elapsed);
  knob(x,80,4,angle);stroke(x,91,x,124);
  for(int y=93;y<125;y+=6)fd_pixel(p,x+4,y,fg);
  int y=119-level;box(x-4,y,9,6);stroke(x-3,y+2,x+3,y+2);
  fd_rect(p,x-3,130,7,3,age<160&&hits%4==(unsigned)c?fg:bg);
 }
 for(int y=44;y<132;y+=87){fd_pixel(p,5,y,fg);fd_pixel(p,61,y,fg);}
}
static void piano_plate(const int *points,int count,int top,int bottom){
 for(int y=top;y<=bottom;++y)for(int x=4;x<=62;++x){int inside=0;
  for(int i=0,j=count-1;i<count;j=i++){
   int ax=points[i*2],ay=points[i*2+1],bx=points[j*2],by=points[j*2+1];
   if((ay>y)!=(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
  }
  if(inside)fd_pixel(p,x,y,0);
 }
}
struct piano_voice {uint32_t at;uint8_t key,valid;};
static struct {struct piano_voice voices[3];uint32_t last;unsigned seen;} piano_motion;
static void piano(uint32_t t,uint32_t age,unsigned hits){
 /* Three recent strikes retain only note and time; no typed text or growing history. */
 static const uint8_t phrase[]={0,4,7,9,7,4,2,5,8,11,8,5,3,7,10,6};
 if(t<piano_motion.last||hits<piano_motion.seen||!hits)memset(&piano_motion,0,sizeof piano_motion);
 if(hits>piano_motion.seen){struct piano_voice *v=&piano_motion.voices[(hits-1)%3];*v=(struct piano_voice){t-(age<t?age:t),phrase[(hits-1)%16],1};}
 piano_motion.last=t;piano_motion.seen=hits;
 unsigned note_age[14];for(int k=0;k<14;++k)note_age[k]=UINT32_MAX;
 for(int k=0;k<3;++k){struct piano_voice *v=&piano_motion.voices[k];if(v->valid&&t-v->at<note_age[v->key])note_age[v->key]=t-v->at;}
 /* A miniature grand: opaque curved case, open lid and two octaves of ivory. */
 const int outline[]={4,116,4,71,13,58,25,48,40,45,52,50,59,61,62,76,62,116};
 piano_plate(outline,9,46,116);
 for(int i=0;i<9;++i){int j=(i+1)%9;stroke(outline[2*i],outline[2*i+1],outline[2*j],outline[2*j+1]);}
 /* String feet and hammers share the key centres. The opaque lid covers their far ends. */
 for(int k=0;k<14;++k){int x=7+k*4,v=note_age[k]<240?(note_age[k]/40%2?1:-1):0;
  fd_stroke(p,x,83,x+v,79,1);fd_stroke(p,x+v,79,22+k*2,62+k/3,1);
 }
 const int lid[]={11,71,36,39,57,53,59,81};piano_plate(lid,4,39,81);
 for(int i=0;i<4;++i){int j=(i+1)%4;fd_stroke(p,lid[i*2],lid[i*2+1],lid[j*2],lid[j*2+1],1);}
 fd_stroke(p,14,70,36,43,1);fd_stroke(p,53,51,53,79,1);
 fd_stroke(p,7,82,61,82,0);fd_stroke(p,7,83,61,83,1);
 /* Ivory and its fixed pivot keep their identity. Only the front lip drops on a strike. */
 for(int k=0;k<14;++k){int x=6+k*4,dy=note_age[k]<160?2:note_age[k]<320?1:0;
  fd_rect(p,x,90,4,23,1);fd_stroke(p,x+3,90,x+3,113,0);fd_stroke(p,x,109+dy,x+3,109+dy,0);
  if(dy)fd_stroke(p,x,96,x,108+dy,0);
 }
 for(int k=0;k<13;++k)if(k%7!=2&&k%7!=6){int x=8+k*4;fd_rect(p,x,90,3,13,0);fd_pixel(p,x+1,91,1);}
 stroke(4,115,62,115);fd_stroke(p,6,114,60,114,1);stroke(9,117,11,133);stroke(13,117,12,133);stroke(58,117,56,133);stroke(54,117,55,133);stroke(10,133,15,133);stroke(53,133,58,133);
 stroke(31,117,31,128);stroke(39,117,39,128);stroke(31,128,39,128);
 for(int k=0;k<3;++k){stroke(30+k*4,128,30+k*4,129);fd_rect(p,29+k*4,129,3,3,fg);fd_pixel(p,30+k*4,130,bg);}
 for(int k=0;k<14;++k){unsigned a=note_age[k];int x=7+k*4,lift=a<125?3:a<250?1:0;
  fd_stroke(p,x,87-lift,x,88-lift,1);
 }
}
static void tin(int x,int y,int w,int h,int dent){
 box(x,y+2,w,h-2);fd_stroke(p,x+1,y+1,x+w-2,y+1,fg);stroke(x+2,y,x+w-3,y);
 stroke(x+2,y+h-2,x+w-3,y+h-2);stroke(x+w-3,y+4,x+w-3,y+h-4);
 for(int yy=y+6;yy<y+h-4;yy+=5)stroke(x+3,yy,x+5,yy);
 if(dent&1)stroke(x-2,y-3,x-4,y-6);if(dent)stroke(x+w+1,y-3,x+w+3,y-6);
}
static void percussion(uint32_t age,unsigned hits){
 /* A pencil, cup and biscuit tin: three distinct timbres, one physical strike. */
 int selected=(int)(hits%3),strike=hits&&age>=90&&age<170,settle=!hits||age<90?0:impulse(age-90,480,4);
 stroke(2,126,65,126);stroke(2,129,65,129);
 tin(6,91+(selected==0&&strike),17,34,selected==0&&strike);
 fd_circle(p,46,94,6,fg);fd_circle(p,46,94,3,fg);
 box(27,77+(selected==1&&strike),17,48-(selected==1&&strike));
 stroke(29,80,41,80);
 fd_rect(p,30,85,2,30,fg);stroke(30,119,40,119);
 tin(50,101+(selected==2&&strike),14,24,(selected==2&&strike)*2);
 int target=selected==0?14:selected==1?35:57,head=(selected==0?90:selected==1?76:100)+strike;
 int lift=age<90?(90-(int)age)*22/90:strike?0:age<380?((int)age-170)*22/210:22;
 if(!hits)lift=22;
 stroke(target-12,head-29-lift/2,target,head-lift);
 stroke(target-10,head-30-lift/2,target+2,head-lift-1);
 stroke(target-12,head-29-lift/2,target-10,head-30-lift/2);
 if(strike){if(selected!=2)stroke(target-4,head-4,target-7,head-7);stroke(target+4,head-4,target+7,head-7);}
 if(settle&&selected==1){fd_pixel(p,33,73-settle,fg);fd_pixel(p,39,69-settle,fg);}
}
static uint32_t cradle_at,cradle_time;static unsigned cradle_hits;static int cradle_from;
static int cradle_energy(uint32_t time){uint32_t dt=time-cradle_at;if(!cradle_hits)return 0;
 return dt<160?cradle_from+(7*256-cradle_from)*fd_smooth((int)(dt*256/160))/256:impulse(dt-160,5000,7*256);}
static void cradle(uint32_t time,uint32_t age,unsigned hits){
 if(time<cradle_time||hits<cradle_hits){cradle_hits=0;cradle_from=0;cradle_at=0;}
 if(hits!=cradle_hits){uint32_t at=time>=age?time-age:0;cradle_from=cradle_energy(at);cradle_at=at;cradle_hits=hits;}
 cradle_time=time;
 /* A Newton cradle: a struck outer ball, then energy transfers to the opposite side. */
 stroke(9,53,58,53);stroke(12,50,61,50);stroke(9,53,12,50);stroke(58,53,61,50);
 stroke(9,53,6,126);stroke(12,50,9,123);stroke(6,127,9,123);stroke(58,53,62,126);stroke(61,50,65,123);
 box(3,127,63,8);stroke(7,132,59,132);stroke(62,127,65,123);
 int phase=(int)(time%1600)*256/1600;
 int oscillation=fd_sin(phase)*cradle_energy(time)/65536;
 if(!hits)oscillation=0;
 for(int k=0;k<5;++k){int x=20+k*7,a=0;
  if(k==0&&oscillation>0)a=-oscillation;
  if(k==4&&oscillation<0)a=-oscillation;
  int bx=x+fd_sin(a)*45/256,by=55+fd_sin(a+64)*45/256;
  stroke(x-2,54,bx-1,by-3);stroke(x+2,54,bx+1,by-3);
  fd_rect(p,bx-2,by-2,5,5,fg);fd_circle(p,bx,by,3,fg);fd_rect(p,bx-1,by-2,2,2,bg);stroke(bx-2,130,bx+2,130);
 }
}
#include "bongo-new.inc"
void bongo_companion(uint8_t *pixels,unsigned kind,unsigned dark,uint32_t time,uint32_t age,unsigned hits){
 p=pixels;fg=dark;bg=!fg;
#ifdef FLAN_STUDIES_LIBRARY
 if(kind<4)return;
#endif
 switch(kind){case 0:mixer(time,age,hits);break;case 1:piano(time,age,hits);break;case 2:percussion(age,hits);break;case 3:cradle(time,age,hits);break;case 4:shadows(time,age,hits);break;case 5:marbles(time,age,hits);break;case 6:garden(time,age,hits);break;}
}
