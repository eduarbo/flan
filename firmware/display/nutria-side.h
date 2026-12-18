/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Entre mareas: the Nutria of the other view at the very same moment, seen from the waterline. The sky
 * is above her and the sea below is open like a tank, so a dive can be followed to the bottom, to the
 * clam, urchin or crab she brings up. Her day is the engine's; this only draws it. Her parts sit on a
 * 68-pixel canvas whose row 24 is the water. */
#pragma once
enum { SIDE_LINE=24, SIDE_BED=147, SIDE_HALF=33, SIDE_FACE=20, SIDE_SNOUT=15 };
struct side { struct flan_otter *ctx; uint8_t *p; unsigned dark; uint32_t t; int x,y,flip; };
static int spot(const struct side *s,int x){return s->x+(s->flip?67-x:x);}
static void part(const struct side *s,unsigned n,int dx,int dy,int turned){
 const struct side_part *a=&side_parts[n];int x=a->x+dx;
 stamp(s->ctx,s->p,a->a,a->w,a->h,(a->w*a->h+7)/8,s->x+(s->flip?68-x-a->w:x),s->y+a->y+dy,s->dark,a->h+1,s->flip^turned);
}
/* An animal made of parts. Each one starts inside the one before it, and the outline the dark theme needs
 * goes around them all together, so no line ever comes between a limb and its body. */
struct figure { uint8_t n,part[14]; int8_t dx[14],dy[14]; };
static void add(struct figure *f,unsigned n,int dx,int dy){f->part[f->n]=(uint8_t)n;f->dx[f->n]=(int8_t)dx;f->dy[f->n++]=(int8_t)dy;}
static void figure(struct side s,const struct figure *f){
 for(int rim=!!s.dark;rim>=0;--rim){s.dark=(unsigned)rim;for(int i=0;i<f->n;++i)part(&s,f->part[i],f->dx[i],f->dy[i],0);}
}
/* Over the scenery a drawing keeps a white halo on both themes. */
static void over(const struct side *s,unsigned n,int x,int y,int rows,int flip){
 const struct side_part *a=&side_parts[n];
 stamp(s->ctx,s->p,a->a,a->w,a->h,(a->w*a->h+7)/8,x,y,1,rows?rows:a->h+1,flip);
}
/* The tide takes a minute and a half; the swell runs on it, and every key sends a wave out from her. */
static int level(const struct flan_otter *ctx,uint32_t t,int x,int from){
 int y=73*256+128+3*fd_sin((int)(t%96000)*256/96000)+fd_sin(x*5-(int)(t/13%256))+fd_sin(x*2+(int)(t/29%256));
 unsigned since=t-ctx->projected.ripple;
 if(since<1500){int d=abs(x-from)-26-(int)since/22;if(d>-9&&d<9)y-=fd_sin(64+d*14)*(1+3*(1500-(int)since)/1500);}
 return y>>8;
}
/* A swimmer by the middle of its body: the spine follows the slope (256 is 45 degrees down) and a wave
 * runs to the tail, while the first `rigid` columns, its face, stay as they were drawn. */
static void swimmer(const struct side *s,unsigned n,int rigid,int x,int y,int dir,int slope,int beat){
 const struct side_part *a=&side_parts[n];
 int size=(a->w*a->h+7)/8,faces=n==SIDE_LION?1:-1,shrink=256-slope*slope*75/65536;
 int length=rigid+(a->w-rigid)*shrink/256,mid=length/2;
 for(int rim=1;rim>=0;--rim)for(int i=0;i<length;++i){
  int u=i<rigid?i:rigid+(i-rigid)*256/shrink,v=i<rigid?rigid/2:i-rigid/2;
  int at=y-a->h/2+(mid-v)*slope/256+(i<rigid?0:motion(beat-i*6,(i-rigid)/12+1));
  for(int j=0;j<a->h;++j){
   int bit=j*a->w+(faces<0?u:a->w-1-u);
   if(u>=a->w||!fd_bit(a->a+size,bit))continue;
   int X=x+dir*(mid-i),Y=at+j;
   if(!rim)world_pixel(s->ctx,s->p,X,Y,fd_bit(a->a,bit));
   else for(int k=-1;k<=1;k+=2){world_pixel(s->ctx,s->p,X+k,Y,1);world_pixel(s->ctx,s->p,X,Y+k,1);}
  }
 }
}
/* Drops thrown up where something goes through the surface. */
static void splash(const struct side *s,int x,int y,int since){
 if(since<0||since>=760)return;
 for(int k=0;k<11;++k){
  int out=(k*2-10)*(6+k%3)*since/2200,up=(17+k*7%15)*since/330-since*since/(9400-k%4*700);
  if(up>0){world_pixel(s->ctx,s->p,x+out,y-up,!!s->dark);if(k&1)world_pixel(s->ctx,s->p,x+out,y-up-1,!!s->dark);}
 }
 int r=6+since/45;
 for(int k=-1;k<=1;k+=2)world_stroke(s->ctx,s->p,x+k*r,y-1,x+k*(r+4),y-1-(since<360),(int)s->dark);
}
/* What she forages on the bed, each where it lives: a bed of clams in the sand, urchins on a rock and a
 * crab that walks to and fro. The one she takes is gone from the moment she has it until the meal it
 * makes, while another takes its place: a clam shows its siphon, an urchin creeps over the rock, a crab
 * walks in from the side. */
enum { CLAM, URCHIN, CRAB };
static unsigned kind_of(const struct flan_otter_pet *p){return p->meals%3;}
static int crab_walk(uint32_t t){int walk=(int)(t/190%64);return walk<32?walk:64-walk;}
static int prey_x(const struct flan_otter *c,unsigned kind,uint32_t t){
 int pair=c->view_width==136;
 return kind==CLAM?(pair?46:31):kind==URCHIN?(pair?66:54):pair?82+crab_walk(t)/3:12+crab_walk(t)/5;
}
enum { UNDER_IN=500, UNDER_BED=2600, UNDER_FOUND=3400, UNDER_BACK=3900, UNDER_OUT=6200 };
static int stock(const struct flan_otter_pet *p,unsigned kind,uint32_t t,int dv){
 int age=(int)(t-p->start);
 if(kind!=kind_of(p))return 256;
 if(dv>=0)return dv<UNDER_FOUND?256:0;
 if(p->event==FEED)return fd_clamp((age-600)*256/5000,0,256);
 if(p->event==CARE&&!p->catch)return age<NURSE_DIVE+UNDER_FOUND?256:0;
 return p->catch?0:256;
}
/* Where she swims during a dive, by the middle of her body and the way she faces: down until her nose is
 * at what she goes for, a while there, and up to where she surfaces, facing the same way throughout. A dive
 * that comes back where it began swings a little to the side of the prey. */
static int heading(int from,int bed,int to){return to!=from?(to>from?1:-1):bed>=from?1:-1;}
static void dive_at(int from,int bed,int to,int age,int *x,int *y,int *slope,int *face){
 int line=79,low=SIDE_BED-12,h=heading(from,bed,to);
 if(to==from){from-=h*7;to+=h*7;}
 bed-=h*18;*face=h;
 if(age<UNDER_BED){int q=fd_smooth(fd_clamp((age-UNDER_IN)*256/(UNDER_BED-UNDER_IN),0,256));
  *x=from+(bed-from)*q/256;*y=line+(low-line)*q/256;*slope=256-206*fd_smooth(fd_clamp((q-150)*256/106,0,256))/256;
 }else if(age<UNDER_BACK){*x=bed;*y=low+motion(age*256/650,1);*slope=50;
 }else{int q=fd_smooth(fd_clamp((age-UNDER_BACK)*256/(UNDER_OUT-UNDER_BACK),0,256));
  *x=bed+(to-bed)*q/256;*y=low+(line-low)*q/256;*slope=50-290*fd_smooth(fd_clamp(q*3,0,256))/256;}
}
static void bubble(const struct side *s,int x,int y,int old,int k){
 y-=old/42;x+=motion(old/5+k*70,1);
 if(y<82||old<0)return;
 if(k&1)world_circle(s->ctx,s->p,x,y,1,!!s->dark);else world_circle(s->ctx,s->p,x,y,old>500?2:1,!!s->dark);
}
static void stalk(const struct side *s,int x,int top,int k){
 int last=x;
 for(int y=SIDE_BED+6;y>=top;--y){
  int up=SIDE_BED+6-y,X=x+motion((int)(s->t/34%256)+up*2+k*71,1+up/24);
  world_stroke(s->ctx,s->p,last,y+1,X,y,(int)s->dark);last=X;
  if(up%7==5){int side=(up/7+k)&1?1:-1;
   for(int j=1;j<=8;++j){int Y=y-j*2/3+motion((int)(s->t/34%256)+up*2+j*9+k*71,1),thick=j<2||j>7?0:j<4||j>6?1:2;
    world_stroke(s->ctx,s->p,X+side*j,Y,X+side*j,Y+thick,(int)s->dark);}
  }
 }
}
static void minnow(const struct side *s,int x,int y,int dir,int beat){
 static const uint8_t rows[]={0x0d,0x1e,0x0d};
 for(int j=0;j<3;++j)for(int i=0;i<5;++i)if(rows[j]>>(4-i)&1)world_pixel(s->ctx,s->p,x-dir*i,y+j-(i>3&&j!=1&&beat),!!s->dark);
}
static void perch(const struct side *s,int x,int y,int dir,int beat){
 static const uint16_t rows[]={0x0380,0x1fe2,0x2ff6,0x7ffc,0x3ff6,0x0fe2,0x0180};
 for(int j=0;j<7;++j)for(int i=0;i<15;++i)if(rows[j]>>(14-i)&1)world_pixel(s->ctx,s->p,x-dir*i,y+j-(i>12&&beat),!!s->dark);
}
static void cloud(const struct side *s,int x,int y){
 static const uint32_t rows[]={0x00780000,0x00840000,0x030270000>>4,0x04010c00,0x18000200,0x20000100,0x1fbdfe00};
 for(int j=0;j<7;++j)for(int i=0;i<32;++i)if(rows[j]>>(31-i)&1)world_pixel(s->ctx,s->p,x+i,y+j,!!s->dark);
}
/* The kelp stalks, by where they stand and how high they reach. */
static const uint8_t stalks[4][2]={{5,92},{62,101},{76,96},{130,90}};
/* Sky, water and bottom, and on it what she forages. */
static void shore(const struct side *s,int from,int dv){
 struct flan_otter *c=s->ctx;const struct flan_otter_pet *pet=&c->projected;uint8_t *p=s->p;int dark=!!s->dark,W=c->view_width;uint32_t t=s->t;
 int sun=W==136?68:51;
 if(dark){
  for(int y=-5;y<=5;++y)for(int x=-5;x<=5;++x)if(x*x+y*y<30&&(x-3)*(x-3)+(y+2)*(y+2)>=22)world_pixel(c,p,sun+x,38+y,1);
  for(int k=0;k<W/8;++k){unsigned h=(unsigned)(k*97+31)*2654435761u;
   if((t/700+(h>>20))%9)world_pixel(c,p,(int)((h>>8)%(unsigned)W),31+(int)((h>>3)%20),1);}
 }else{
  world_circle(c,p,sun,38,4,0);
  for(int k=0;k<8;++k){int a=k*32+(int)(t/260%32),u=fd_sin(a+64),v=fd_sin(a);
   world_stroke(c,p,sun+u*6/256,38+v*6/256,sun+u*8/256,38+v*8/256,0);}
 }
 unsigned span=(unsigned)(W+48);
 for(int k=0;k<(W==136?2:1);++k)cloud(s,(int)((t/900+(unsigned)k*97+18)%span)-30,32+k*8);
 for(int x=c->view_offset;x<c->view_offset+68;++x){
  int y=level(c,t,x,from);
  world_pixel(c,p,x,y,dark);
  if((unsigned)(x+(int)(t/210))%23<5)world_pixel(c,p,x,y+3,dark);
  if((unsigned)(x*3+400-(int)(t/170%400))%41<6)world_pixel(c,p,x,y+6,dark);
  /* The bottom: a line of sand with stones in it. */
  int bed=SIDE_BED+((2*fd_sin(x*4+30)+fd_sin(x*9)+128)>>8);
  world_pixel(c,p,x,bed,dark);
  for(int j=2;bed+j<160;++j)if((unsigned)((x*7+j*13)^(x*j))%(unsigned)(11+j)==0)world_pixel(c,p,x,bed+j,dark);
 }
 for(int k=0;k<W/7;++k){unsigned h=(unsigned)(k*131+7)*2654435761u;
  world_pixel(c,p,(int)(((h>>9)+t/800)%(unsigned)W),88+(int)(((h>>3)+t/330)%56),dark);}
 for(int k=0;k<(W==136?4:2);++k)stalk(s,stalks[k][0],stalks[k][1],k);
 over(s,SIDE_STAR,W==136?14:3,SIDE_BED-6,0,0);
 /* Clams in the sand show only their siphons, two pale dots each. */
 int clams=prey_x(c,CLAM,t),left=stock(pet,CLAM,t,dv);
 for(int k=-7;k<=7;k+=7)if(k||left>200){world_pixel(c,p,clams+k-1,SIDE_BED-1,dark);world_pixel(c,p,clams+k+1,SIDE_BED-1,dark);}
 /* Urchins on a rock; a new one creeps up from behind it. */
 int rock=prey_x(c,URCHIN,t),up=stock(pet,URCHIN,t,dv);
 if(up)over(s,SIDE_URCHIN,rock-4,SIDE_BED-16+(256-up)*9/256,0,0);
 over(s,SIDE_ROCK,rock-11,SIDE_BED-7,0,0);
 over(s,SIDE_URCHIN,rock+(W==136?-17:8),SIDE_BED-6,0,0);
 /* The crab: held still while she reaches it, walking in from the side after. */
 int crab=stock(pet,CRAB,t,dv);
 if(crab){int x=prey_x(c,CRAB,dv>=UNDER_BED&&kind_of(pet)==CRAB?t-(unsigned)(dv-UNDER_BED):t),edge=W==136?W+8:-14;
  x=edge+(x-edge)*crab/256;over(s,SIDE_CRAB,x-6,SIDE_BED-6-(int)((t/190)&1),0,0);}
 for(int k=0;k<(W==136?5:3);++k){int dir=k&1?-1:1,run=W+40,at=(int)((t/(unsigned)(48+k*9)+(unsigned)k*53)%(unsigned)run)-20;
  (k%3==1?perch:minnow)(s,dir>0?at:W-at,102+k*23%32+motion((int)(t/21%256)+k*60,2),dir,(int)(t/160+k)&1);}
}
/* Floating on her back: what her head and forepaws do is everything that changes over the same body. */
enum { ON_REST, ON_HOLD, ON_CRACK, ON_EAT, ON_FACE, ON_BELLY, ON_PUP, ON_NAP, ON_FLUFF, ON_SLEEP };
static void rafting(const struct side *s,unsigned mode,unsigned age,int stage,unsigned kind,int at_key,int happy){
 static const uint8_t held[]={SIDE_SHELL,SIDE_SPINY,SIDE_CLAW},meal[]={SIDE_MEAL1,SIDE_SPINYMEAL1,SIDE_CLAWMEAL1};
 uint32_t t=s->t;struct figure f={0};
 int eyes=happy?SIDE_HAPPY:t%4700<130||(t%9400>400&&t%9400<520)?SIDE_SLEEP:0,blow=0,lick=0;
 add(&f,SIDE_TAIL,0,motion((int)(t/11%256),1));
 add(&f,SIDE_FOOT1,0,motion((int)(t/15%256),1)-(at_key?1:0));add(&f,SIDE_FOOT2,0,motion((int)(t/15%256)+90,1));
 add(&f,SIDE_BODY,0,0);
 if(mode==ON_CRACK||mode==ON_HOLD){
  blow=mode==ON_HOLD?at_key:age>=300&&(age-300)%(stage?400:500)<150;
  add(&f,SIDE_STONE,0,0);add(&f,held[kind],0,blow?3:0);add(&f,SIDE_HOLD,0,blow?2:0);add(&f,SIDE_HEAD,0,0);
  if(blow)eyes=SIDE_HAPPY;
 }else if(mode==ON_EAT){
  /* Open on her belly, then three mouthfuls: up to the muzzle, down, chew. */
  unsigned bite=age<2400?0:(age-2400)/1200,into=age<2400?1200:(age-2400)%1200;
  if(into<500){
   int way=into<110||into>=390;
   add(&f,SIDE_HEAD,0,0);add(&f,held[kind],way?6:10,way?7:9);add(&f,way?SIDE_HOLD:SIDE_EAT,way?5:0,way?5:0);
  }else{
   unsigned left=bite+(age>=2400);
   add(&f,SIDE_HEAD,0,0);add(&f,meal[kind]+(left<2?left:2),0,0);add(&f,SIDE_LAP,0,0);
   if(age>=2400){add(&f,into/150&1?SIDE_CHEW1:SIDE_CHEW2,0,0);eyes=SIDE_HAPPY;}
  }
 }else if(mode==ON_FACE){
  int side=age/420&1;
  add(&f,SIDE_HEAD,0,0);add(&f,SIDE_HAPPY,0,0);add(&f,SIDE_CHEEK1,0,side?2:0);add(&f,SIDE_CHEEK2,0,side?0:2);eyes=0;
 }else if(mode==ON_BELLY){
  add(&f,SIDE_HEAD,0,0);add(&f,SIDE_RUB,age/280&1?4:0,0);eyes=SIDE_HAPPY;
 }else if(mode>=ON_PUP&&mode<=ON_FLUFF){
  /* The pup on her chest; grooming it she bends her head to it and its fur stands up. */
  lick=mode==ON_FLUFF&&age/350&1;
  add(&f,mode==ON_NAP?SIDE_PUPNAP:SIDE_PUPWAKE,0,mode==ON_PUP?-(int)(age/300&1):0);add(&f,SIDE_CUDDLE,0,0);add(&f,SIDE_HEAD,-2*lick,lick);
  if(mode==ON_NAP)eyes=SIDE_SLEEP;else if(mode==ON_FLUFF)eyes=SIDE_HAPPY;
 }else if(mode==ON_SLEEP){
  add(&f,SIDE_HEAD,0,0);add(&f,SIDE_COVER,0,motion((int)(t%4200)*256/4200,1));eyes=0;
 }else{
  add(&f,SIDE_REST,0,at_key?-1:0);add(&f,SIDE_HEAD,0,0);
 }
 if(eyes)add(&f,(unsigned)eyes,-2*lick,lick);
 figure(*s,&f);
 if(mode==ON_FLUFF)for(int k=0;k<7;++k){int a=(int)(k*37+t/90)%256;world_pixel(s->ctx,s->p,spot(s,32)+motion(a,10),s->y+13+motion(a+64,6),k&1?!!s->dark:!s->dark);}
 if(blow)for(int k=-1;k<=1;++k)world_stroke(s->ctx,s->p,spot(s,33+k*5),s->y+4+abs(k),spot(s,33+k*7),s->y+2+abs(k),(int)s->dark);
}
static void place(struct side *s,int home,int from){
 s->flip=home>68;s->x=home-SIDE_HALF+motion((int)(s->t%9800)*256/9800,1);s->y=level(s->ctx,s->t,home,from)-SIDE_LINE;
}
/* Water shaken off her head as she comes up, or after a roll. */
static void shake(const struct side *o,int age){
 for(int k=0;k<8;++k){int old=(age+k*97)%400;
  world_pixel(o->ctx,o->p,spot(o,52)+(k&1?1:-1)*(13+old/40+k),o->y+2+k*2-old/60+old*old/30000,!!o->dark);}
}
/* A roll: from her back she turns over, the water closes on her back for a moment, and she is up again. */
static int rolled(const struct side *o,int age){
 int at=spot(o,33),line=o->y+SIDE_LINE;
 splash(o,at,line,age-ROLL_IN+150);splash(o,at+(o->flip?8:-8),line,age-ROLL_OUT+100);
 if(age<ROLL_IN||age>=ROLL_OUT)return 0;
 swimmer(o,age/220&1?SIDE_SWIM1:SIDE_SWIM2,SIDE_FACE,at,line+3+motion((age-ROLL_IN)*128/(ROLL_OUT-ROLL_IN),3),o->flip?-1:1,0,-age*256/500);
 for(int k=-2;k<=2;++k)world_stroke(o->ctx,o->p,at+k*9,line+1,at+k*9+3,line+1,!o->dark);
 return 1;
}
/* Asleep she is wrapped in kelp so the tide does not carry her off: a stipe rises from the top of the stalk
 * nearest her hips to the surface, and its blade lies across her belly. `reach` (0..256) is how much of it
 * has come over her. */
static void wrap(const struct side *s,int reach){
 int W=s->ctx->view_width,hip=spot(s,12),k=0,line=s->y+SIDE_LINE+1,dark=!!s->dark;
 for(int j=1;j<(W==136?4:2);++j)if(abs(stalks[j][0]-hip)<abs(stalks[k][0]-hip))k=j;
 int up=SIDE_BED+6-stalks[k][1],x=stalks[k][0]+motion((int)(s->t/34%256)+up*2+k*71,1+up/24),y=stalks[k][1],q=fd_clamp(reach*2,0,256);
 for(int pass=0;pass<2;++pass)for(int d=pass?0:-1;d<=(pass?0:1);d+=2-pass)
  world_stroke(s->ctx,s->p,x+d,y,x+d+(hip-x)*q/256,y+(line-y)*q/256,pass?dark:!dark);
 if(reach>200)part(s,SIDE_FROND,0,0,0);
}
/* A bird or beast of the coast, in world pixels: x the middle, y the top. */
static void beast(const struct side *s,const uint32_t *art,int w,int h,int x,int y,int dir){
 act_sprite(s->p,art,w,h,x-s->ctx->view_offset,y,dir,1,1,(int)s->dark);
}
/* The coast's own life: on a pair, far off on a low rock at the right end, a harbour seal lies hauled out,
 * now and then lifting head and tail, and a cormorant beside it hangs its wings out to dry. She floats in
 * front of them when she is on that side. */
static void coast(const struct side *s){
 struct flan_otter *c=s->ctx;uint32_t t=s->t;
 if(c->view_width!=136)return;
 int rock=124,y=level(c,t,rock,rock);
 over(s,SIDE_LEDGE,rock-9,y-3,0,0);
 over(s,(t/2600)%5==0?SIDE_SEALUP:SIDE_SEAL,rock-15,y-10,0,0);
 int dry=(t/3100)%3!=0;over(s,dry?SIDE_SHAGWING:SIDE_SHAG,rock+(dry?-1:5),y-(dry?15:14),0,0);
}
/* What the toss key sets off here, clear of her: on a pair the open water is the half she is not in. A
 * shoal comes by and rises under the open water, where two brown pelicans plunge into it; a sea lion
 * porpoises in, stops at the surface to bark at her and dives under her on its way; a gull alights on her
 * feet, and if she is eating hops up her belly for the food. The lengths are this design's in duo.c. */
enum { SHOAL_MS=8400, LION_MS=8000, LEAPS=2900, BARK=4600 };
static void pelican(const struct side *s,int at,int line,int since,int dir){
 if(since<-1700)return;
 if(since<-300){int q=act_eased(since,-1700,1400);beast(s,PELICAN((since/200)&1),at-dir*(70-60*q/256),33+(line-75)*q/256,dir);}
 else if(since<0)beast(s,PELICAN_DIVE(0),at,line-26+(300+since)/25,dir);
 else if(since<1900){if(since>220)over(s,SIDE_PELSIT,at-8,line-12,13,dir>0);}
 else beast(s,PELICAN((since/150)&1),at-dir*(since-1900)/9,line-12-(since-1900)/22,-dir);
 splash(s,at,line,since);
}
/* The sea lion on a pair, coming from the open end (side): three leaps, head up at the surface, then nose
 * down and deep under her to the far end. */
static void lion(int open,int side,int line,int W,int t,int *x,int *y,int *slope){
 if(t<LEAPS){int u=t*768/LEAPS,arc=fd_sin(u%256);*x=open+side*(58-58*u/768);*y=line+5-arc*(arc>0?15:5)/256;*slope=-fd_sin(u%256+64)*200/256;}
 else if(t<BARK){*x=open;*y=line+3;*slope=-210;}
 else{int q=act_eased(t,BARK,LION_MS-BARK),dn=fd_smooth(fd_clamp((q-40)*256/100,0,256));
  *x=open-side*(W+30)*q/256;*y=line+1+(123-line)*dn/256;*slope=q<40?-210+370*q/40:160*(256-dn)/256;}
}
static void side_acts(const struct side *s,const struct flan_duo *duo,uint32_t wall,int her){
 const struct flan_act *a;int t,W=s->ctx->view_width,pair=W==136,open=her<68?101:33,side=open<68?-1:1;
 struct flan_otter *c=s->ctx;int line=level(c,s->t,open,her),dark=!!s->dark;
 if((t=act_age(duo,0,wall,&a))>=0){
  /* Its first fish are in view at once. On a pair it comes in at the open end, so its middle is under the
   * open water 68 px into the run. */
  int dir=pair?-side:a->seed&1?-1:1,x=-34+(W+80)*t/SHOAL_MS,dive=SHOAL_MS*68/216;
  for(int k=0;k<28;++k){unsigned h=(unsigned)(k*211+13)*2654435761u;
   int X=x+(int)(h>>7&63)-32+motion(t/9+k*40,2);if(dir<0)X=W-X;
   int near=pair?fd_clamp(40-abs(X-open),0,40):0,Y=114+(int)(h>>15&31)-16-near*5/8+motion(X*3+k*5,7);
   if(Y<SIDE_BED-3&&Y>line+4)minnow(s,X,Y,dir,(t/120+k)&1);}
  /* West of the shoal's middle, clear of the seal's rock at the right end. */
  if(pair)for(int b=-1;b<=1;b+=2)pelican(s,open-6+b*8,line,t-dive-b*350,dir);
 }
 if((t=act_age(duo,1,wall,&a))>=0){
  int dir=a->seed&1?-1:1,x,y,slope,beat=-t*256/900;
  if(pair){
   int u=t*768/LEAPS,phase=u%256;dir=-side;
   lion(open,side,line,W,t,&x,&y,&slope);
   if(t<LEAPS)splash(s,open+side*(58-58*(u-phase%128)/768),line,phase%128*LEAPS/768);
   else if(t<BARK){beat=0;
    if(t>3300&&(t/240)&1)for(int j=-1;j<=1;++j)world_stroke(c,s->p,x+dir*26,y-14+j*3,x+dir*30,y-15+j*5,dark);}
   else{splash(s,open,line,t-BARK);
    for(int j=0;j<5;++j){int then=t-150-j*240,bx,by,bs;if(then>=BARK+300){lion(open,side,line,W,then,&bx,&by,&bs);bubble(s,bx-dir*14,by-6,150+j*240,j);}}}
  }else{
   int X=-21+(W+46)*t/LION_MS,arc=X>=0&&X<W?fd_sin(X*128/W):0;
   y=124-arc*20/256;slope=-fd_sin(fd_clamp(X,0,W)*128/W+64)*3/4;x=dir>0?X:W-X;
   for(int j=0;j<6;++j){int old=180+j*260,bx=-21+(W+46)*(t-old)/LION_MS;if(t>old)bubble(s,(dir>0?bx:W-bx)+dir*14,118-fd_sin(fd_clamp(bx,0,W-1)*128/W)*20/256,old,j);}
  }
  swimmer(s,SIDE_LION,SIDE_SNOUT,x,y,dir,slope,beat);
 }
}
/* The gull alights on her feet, or on the water if she is below, and leaves over her head. If she is
 * eating it hops up her belly towards the food, twice, and goes without. */
static void gull(const struct side *s,const struct flan_duo *duo,uint32_t wall,int afloat,int perch,int eating){
 const struct flan_act *a;int t=act_age(duo,2,wall,&a),W=s->ctx->view_width;
 if(t<0)return;
 int x=perch,y=afloat?s->y-7:level(s->ctx,s->t,perch,perch)-10,left=a->length-t;
 if(t<1700||left<1900){
  int in=t<1700,q=256-fd_smooth(fd_clamp(in?t*256/1700:left*256/1900,0,256)),side=in==(perch<W/2)?-1:1;
  int out=in?8:24;x+=side*(side<0?perch+out:W+out-perch)*q/256;y+=(33-y)*q/256-(in?0:motion(q/2,3));
  over(s,t/190&1?SIDE_GULLUP:SIDE_GULLDOWN,x-10,y>30?y:30,0,in==(side>0));
  return;
 }
 int hop=t>3000&&t<3250?2:0,back=t/900%3==1,reach=0;
 if(eating&&afloat){int a1=act_held(t-2600,250,900,250),a2=act_held(t-4200,250,900,250);reach=(a1>a2?a1:a2)*14/256;hop=reach>3&&reach<12?2:0;back=0;}
 over(s,SIDE_GULL,x-8+(s->flip?-reach:reach),y-hop+reach/4,afloat?0:10,back^s->flip);
}
static void side_motion(struct flan_otter *ctx,uint8_t *p,unsigned dark,uint32_t t,const struct flan_duo *duo,uint32_t wall){
 const struct flan_otter_pet *pet=&ctx->projected;
 unsigned event=pet->event,age=t-pet->start,since=t-pet->ripple,kind=kind_of(pet);int pair=ctx->view_width==136;
 int dv=diving(pet,t),home=pair&&(pet->crossings&1)?101:33,dir=home<68?1:-1;
 int dest=event==DIVE&&pair?134-home:home,now=dv>=UNDER_OUT?dest:home;
 int below=dv>=UNDER_IN&&dv<UNDER_OUT,nursing=event==CARE&&!pet->catch;
 /* A key is one blow, however the frames fall; a run of them is hammering. */
 int at_key=since<250&&((t/125+pet->seen)&1);
 struct side s={.ctx=ctx,.p=p,.dark=dark,.t=t};
 place(&s,now,now);
 coast(&s);
 shore(&s,now,dv);
 side_acts(&s,duo,wall,now);
 /* What is left of her meal rocks down to the sand, which closes over it while she is away. */
 int gone=event==FEED||(!event&&pet->previous==FEED)?(int)age-6000:pet->previous==FEED?99999:-1;
 if(gone>=0){
  int x0=home+(home<68?-5:5),fall=fd_clamp(gone*(SIDE_BED-84)/2700,0,SIDE_BED-84),rows=dv>=0?5-fd_clamp(dv/500,0,5):5;
  if(rows)over(&s,SIDE_HUSK+(pet->meals+2)%3,x0-3+(fall<SIDE_BED-84?motion(gone/5,4):0),81+fall+4-rows,rows,0);
 }
 if(event==VISIT){
  int in=home>68?1:-1,other=pair?134-home:home,edge=pair?(in<0?ctx->view_width+30:-30):ctx->view_width+30;
  if(pair){
   /* The other otter comes up in the free half, floats nose to nose with her and goes as it came. Half
    * the time they play: both roll over together. */
   struct side v=s;place(&v,other,now);
   if(age<3100||age>=10600){
    int q=age<3100?fd_smooth((int)age*256/3100):256-fd_smooth(fd_clamp((int)(age-10600)*256/2900,0,256));
    int x=edge+(other-edge)*q/256,y=112-33*fd_smooth(fd_clamp((q-120)*256/136,0,256))/256,way=age<3100?in:-in;
    int slope=q>120&&q<250?(age<3100?-150:150):0;
    for(int k=0;k<4;++k)bubble(&s,x-way*(k*7),y-6,200+k*330,k);
    swimmer(&s,(t/190)&1?SIDE_SWIM1:SIDE_SWIM2,SIDE_FACE,x,y,way,slope,-(int)age*256/700);
   }else{
    int lean=age>=4600&&age<9800?fd_smooth(fd_clamp((int)(age<7200?age-4600:9800-age)*256/500,0,256))*2/256:0;
    v.x+=in*lean;s.x-=in*lean;v.y+=age<3500?(3500-(int)age)/80:0;
    if(!(pet->start>>9&1)||!rolled(&v,(int)age-5400))rafting(&v,ON_REST,age,0,0,0,age>=4600&&age<9800);
   }
   splash(&s,other,level(ctx,t,other,now),(int)age-3000);splash(&s,other,level(ctx,t,other,now),(int)age-10500);
  }else{
   /* Alone on one panel there is only room under her: it stops there and looks up. */
   int q=age<3500?fd_smooth((int)age*256/3500)/2:age<9500?128:128+fd_smooth(fd_clamp((int)(age-9500)*256/3300,0,256))/2;
   int x=edge-(edge+30)*q/256,y=117+motion((int)(t/12%256),2),looks=q==128?-110:0;
   for(int k=0;k<4;++k)bubble(&s,x-12,y-9,(int)(age%420)+k*420,k);
   swimmer(&s,(t/(q==128?420:190))&1?SIDE_SWIM1:SIDE_SWIM2,SIDE_FACE,x,y,-1,looks,-(int)age*256/(q==128?1600:700));
  }
 }
 /* The pup she leaves afloat for her dive, and finds again where she left it. */
 if(nursing&&age>=NURSE_DIVE-1000&&(dv<0?age<NURSE_DIVE:dv<UNDER_OUT)){struct side w=s;place(&w,home,now);
  int q=dv<0?fd_smooth((int)(age-NURSE_DIVE+1000)*256/1000):256;
  part(&w,SIDE_PUPWAKE,-4*q/256,5*q/256+motion((int)(t/9%256),1),0);}
 if(below){
  int x,y,slope,face,in=dv,bed=prey_x(ctx,kind,t-(unsigned)dv+UNDER_BED);
  for(int k=0;k<8;++k){int born=in-in%340-k*340,bx,by,bs,bh;if(born<UNDER_IN+200)break;
   dive_at(home,bed,dest,born,&bx,&by,&bs,&bh);bubble(&s,bx+bh*14,by+14*bs/256-8,in-born,born/340);}
  dive_at(home,bed,dest,in,&x,&y,&slope,&face);
  swimmer(&s,(t/(in>=UNDER_BED&&in<UNDER_BACK?380:190))&1?SIDE_SWIM1:SIDE_SWIM2,SIDE_FACE,x,y,face,slope,-in*256/700);
  if(in>=UNDER_FOUND){int neck=15-5*abs(slope)/256;carried_shell(ctx,p,x+face*(neck-7),y+8+neck*slope/256,!!dark,kind);}
  /* She noses the sand, or prises at the rock, and it hangs in the water. */
  for(int k=0;k<22;++k){int old=in-UNDER_BED-k*70;if(old<0||old>=1500)continue;
   world_pixel(ctx,p,x+face*18+(k*37%23-11)*(400+old)/1200,SIDE_BED-1-(kind==URCHIN?9:0)-(k*29%13)*old/1500,!!dark);}
 }else{
  struct side o=s;
  if(dv>=0)o.y+=dv<UNDER_IN?dv*3/UNDER_IN:dv<UNDER_OUT+600?6*(UNDER_OUT+600-dv)/600:0;
  int shook=dv>=0?dv-UNDER_OUT-500:event==ROLL?(int)age-1900:-1,shaking=shook>=0&&shook<800;
  int mode=pet->catch?ON_HOLD:ON_REST,happy=0,wake=event==GROOM&&pet->previous==SLEEP?(int)age:9999;
  /* Up again, or over again, she shakes the water off her head. */
  if(shaking){o.x+=(t/125&1)?1:-1;shake(&o,shook);}
  if(dv>=0)mode=nursing&&dv>=UNDER_OUT?ON_PUP:dv>=UNDER_OUT?ON_HOLD:ON_REST;
  else if(event==FEED)mode=age<1900?ON_CRACK:age<6000?ON_EAT:ON_REST;
  else if(event==GROOM)mode=wake<900?ON_SLEEP:(int)age<(wake<9999?2100:1600)?ON_FACE:ON_BELLY;
  else if(event==CARE)mode=age<CARE_ON||age>=NURSE_LEN-CARE_ON?ON_REST:age<6400?ON_FLUFF:age<NURSE_DIVE-1000||(!nursing&&age<NURSE_BACK)?ON_NAP:nursing&&age<NURSE_DIVE?ON_REST:ON_PUP;
  else if(event==VISIT){mode=ON_REST;happy=age>=4600&&age<9800;}
  else if(event==SLEEP)mode=ON_SLEEP;
  if(!(event==ROLL&&rolled(&o,(int)age))&&!(event==VISIT&&pair&&age>=3100&&age<10600&&(pet->start>>9&1)&&rolled(&o,(int)age-5400)))
   rafting(&o,mode,event==FEED?age:dv>=0?(unsigned)dv:age,pet->stage,kind,at_key&&!shaking,happy);
  if((dv>=0&&dv<UNDER_IN)||shaking){struct figure f={0};add(&f,SIDE_SLEEP,0,0);o.dark=0;figure(o,&f);o.dark=dark;}
  if(event==SLEEP||wake<1000)wrap(&o,event==SLEEP?(pet->previous==SLEEP?256:(int)fd_clamp((int)age*256/1500,0,256)):256-wake*256/1000);
  if(event==CARE&&(age<CARE_ON||age>=NURSE_LEN-CARE_ON)){
   /* The pup paddles along the surface and climbs over her side onto the belly; back the same way. */
   int coming=age<CARE_ON,along=coming?(int)age:(int)(NURSE_LEN-age),water=level(ctx,t,spot(&o,30),now)-o.y-7;
   if(along<2600){int q=fd_smooth(along*256/2600),x=ctx->view_width+4+(22-ctx->view_width-4)*q/256;
    struct side w=o;w.dark=1;part(&w,age/240&1?SIDE_PUPSWIM1:SIDE_PUPSWIM2,x,water,!coming);
    int wake2=spot(&o,x+(coming?22:-2)),k=(int)(age/170%3),d=(coming!=o.flip)?1:-1;
    world_stroke(ctx,p,wake2+d*k,o.y+SIDE_LINE-2,wake2+d*(k+3),o.y+SIDE_LINE-3,(int)dark);
   }else{int q=fd_smooth((along-2600)*256/600);part(&o,SIDE_PUPWAKE,5-5*q/256,(water-9)*(256-q)/256,0);}
  }
 }
 if(dv>=0){splash(&s,home+dir*8,level(ctx,t,home,now),dv-UNDER_IN);splash(&s,dest,level(ctx,t,dest,now),dv-UNDER_OUT);}
 const struct flan_act *a;int old=act_age(duo,2,wall,&a),perch=now,afloat=!below;
 if(old>=0){
  /* It stays where it alighted if she has crossed meanwhile. */
  if(pair&&event==DIVE&&now!=home&&(unsigned)old>age-UNDER_OUT)perch=home,afloat=0;
  if(pair&&!event&&pet->previous==DIVE&&(unsigned)old>age-UNDER_OUT)perch=134-home,afloat=0;
  struct side b=s;place(&b,perch,now);gull(&b,duo,wall,afloat,spot(&b,17),event==FEED&&age>=1900&&age<6000);
 }
}
