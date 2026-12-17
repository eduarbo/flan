/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Entre mareas: the Nutria of the other view at the very same moment, seen from the waterline. The sky
 * is above her and the sea below is open like a tank, so a dive can be followed to the bottom. Her day
 * is the engine's; this only draws it. Her parts sit on a 68-pixel canvas whose row 24 is the water. */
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
/* Where she swims during a dive, by the middle of her body; the bottom is nosed for a while. */
enum { UNDER_IN=500, UNDER_BED=2600, UNDER_FOUND=3400, UNDER_BACK=3900, UNDER_OUT=6200 };
static void dive_at(const struct side *s,int from,int to,int age,int *x,int *y,int *slope){
 int line=79,bed=SIDE_BED-12,half=(from+to)/2,wide=s->ctx->view_width==68?7:0;
 if(age<UNDER_BED){int q=fd_smooth(fd_clamp((age-UNDER_IN)*256/(UNDER_BED-UNDER_IN),0,256));
  *x=from-wide+(half-from+wide)*q/256;*y=line+(bed-line)*q/256;*slope=256-206*fd_smooth(fd_clamp((q-150)*256/106,0,256))/256;
 }else if(age<UNDER_BACK){*x=half;*y=bed+motion(age*256/650,1);*slope=50;
 }else{int q=fd_smooth(fd_clamp((age-UNDER_BACK)*256/(UNDER_OUT-UNDER_BACK),0,256));
  *x=half+(to+wide-half)*q/256;*y=bed+(line-bed)*q/256;*slope=50-290*fd_smooth(fd_clamp(q*3,0,256))/256;}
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
/* Sky, water and bottom. */
static void shore(const struct side *s,int from){
 struct flan_otter *c=s->ctx;uint8_t *p=s->p;int dark=!!s->dark,W=c->view_width;uint32_t t=s->t;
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
 stalk(s,5,92,0);stalk(s,62,101,1);
 if(W==136){stalk(s,76,96,2);stalk(s,130,90,3);}
 over(s,SIDE_STAR,14,SIDE_BED-6,0,0);over(s,SIDE_URCHIN,W==136?117:48,SIDE_BED-5,0,0);
 {int walk=(int)(t/190%64);walk=walk<32?walk:64-walk;over(s,SIDE_CRAB,W==136?82+walk/2:25+walk/4,SIDE_BED-6-(int)((t/190)&1),0,0);}
 for(int k=0;k<(W==136?5:3);++k){int dir=k&1?-1:1,run=W+40,at=(int)((t/(unsigned)(48+k*9)+(unsigned)k*53)%(unsigned)run)-20;
  (k%3==1?perch:minnow)(s,dir>0?at:W-at,102+k*23%32+motion((int)(t/21%256)+k*60,2),dir,(int)(t/160+k)&1);}
}
/* What the toss key sets off here: a shoal, a sea lion who comes to look, and a gull on her feet. */
static void side_acts(const struct side *s,const struct flan_duo *duo,uint32_t wall){
 const struct flan_act *a;int t,W=s->ctx->view_width;
 if((t=act_age(duo,0,wall,&a))>=0){
  int dir=a->seed&1?-1:1,run=W+110,x=-50+run*t/a->length;
  for(int k=0;k<34;++k){unsigned h=(unsigned)(k*211+13)*2654435761u;
   int X=x+(int)(h>>7&63)-32+motion(t/9+k*40,2),Y=114+(int)(h>>15&31)-16+motion(X*3+k*5,7);
   if(Y<SIDE_BED-3)minnow(s,dir>0?X:W-X,Y,dir,(t/120+k)&1);}
 }
 if((t=act_age(duo,1,wall,&a))>=0){
  int dir=a->seed&1?-1:1,run=W+46,x=-21+run*t/a->length,arc=fd_sin(x*128/W);
  if(x<0||x>W)arc=0;
  int y=124-arc*20/256,slope=x>0&&x<W?-fd_sin(x*128/W+64)*3/4:0;
  for(int k=0;k<6;++k){int then=t-180-k*260,bx=-21+run*then/a->length;if(then>0)bubble(s,dir>0?bx+14:W-bx-14,(bx>0&&bx<W?124-fd_sin(bx*128/W)*20/256:124)-6,180+k*260,k);}
  swimmer(s,SIDE_LION,SIDE_SNOUT,dir>0?x:W-x,y,dir,slope,-t*256/900);
 }
}
/* The gull alights on her feet, or on the water if she is below, and leaves over her head. */
static void gull(const struct side *s,const struct flan_duo *duo,uint32_t wall,int afloat,int perch){
 const struct flan_act *a;int t=act_age(duo,2,wall,&a),W=s->ctx->view_width;
 if(t<0)return;
 int x=perch,y=afloat?s->y-7:level(s->ctx,s->t,perch,perch)-10,left=a->length-t;
 if(t<1700||left<1900){
  int in=t<1700,q=256-fd_smooth(fd_clamp(in?t*256/1700:left*256/1900,0,256)),side=in==(perch<W/2)?-1:1;
  x+=side*(side<0?perch+24:W+24-perch)*q/256;y+=(33-y)*q/256-(in?0:motion(q/2,3));
  over(s,t/190&1?SIDE_GULLUP:SIDE_GULLDOWN,x-10,y>30?y:30,0,in==(side>0));
  return;
 }
 int hop=t>3000&&t<3250?2:0,back=t/900%3==1;
 over(s,SIDE_GULL,x-8,y-hop,afloat?0:10,back);
}
/* Floating: what her head and forepaws are doing is everything that changes over the same body. */
static void rafting(const struct side *s,unsigned event,unsigned age,int stage,int catches,int at_key){
 uint32_t t=s->t;struct figure f={0};
 int eyes=t%4700<130||(t%9400>400&&t%9400<520)?SIDE_SLEEP:0,blow=0;
 add(&f,SIDE_TAIL,0,motion((int)(t/11%256),1));
 add(&f,SIDE_FOOT1,0,motion((int)(t/15%256),1)-(at_key?1:0));add(&f,SIDE_FOOT2,0,motion((int)(t/15%256)+90,1));
 add(&f,SIDE_BODY,0,0);
 if(event==1&&age<1900){
  blow=age>=300&&(age-300)%(stage?400:500)<150;
  add(&f,SIDE_STONE,0,0);add(&f,SIDE_SHELL,0,blow?3:0);add(&f,SIDE_HOLD,0,blow?2:0);add(&f,SIDE_HEAD,0,0);
  if(blow)eyes=SIDE_HAPPY;
 }else if(event==1&&age<6000){
  /* Open on her belly, then three mouthfuls: up to the muzzle, down, chew. */
  unsigned bite=age<2400?0:(age-2400)/1200,into=age<2400?1200:(age-2400)%1200;
  if(into<500){
   int way=into<110||into>=390;
   add(&f,SIDE_HEAD,0,0);add(&f,SIDE_SHELL,way?6:10,way?7:9);add(&f,way?SIDE_HOLD:SIDE_EAT,way?5:0,way?5:0);
  }else{
   unsigned left=SIDE_MEAL1+bite+(age>=2400);
   add(&f,SIDE_HEAD,0,0);add(&f,left<SIDE_MEAL3?left:SIDE_MEAL3,0,0);add(&f,SIDE_LAP,0,0);
   if(age>=2400){add(&f,into/150&1?SIDE_CHEW1:SIDE_CHEW2,0,0);eyes=SIDE_HAPPY;}
  }
 }else if(event==3){
  int side=age/420&1;
  add(&f,SIDE_HEAD,0,0);add(&f,SIDE_HAPPY,0,0);add(&f,SIDE_CHEEK1,0,side?2:0);add(&f,SIDE_CHEEK2,0,side?0:2);eyes=0;
 }else if(event==4&&age>=3200&&age<12800){
  int nap=age>=5200&&age<11600;
  add(&f,nap?SIDE_PUPNAP:SIDE_PUPWAKE,0,nap?0:-(int)(age/300&1));add(&f,SIDE_CUDDLE,0,0);add(&f,SIDE_HEAD,0,0);
  if(nap)eyes=age>=6200&&age<11000?SIDE_SLEEP:SIDE_HAPPY;
 }else if(event==1||event==4||event==5||!catches){
  add(&f,SIDE_REST,0,at_key?-1:0);add(&f,SIDE_HEAD,0,0);
  if(event==5&&age>=4600&&age<9800)eyes=SIDE_HAPPY;
 }else{
  blow=at_key;
  add(&f,SIDE_STONE,0,0);add(&f,SIDE_SHELL,0,blow?3:0);add(&f,SIDE_HOLD,0,blow?2:0);add(&f,SIDE_HEAD,0,0);
  if(blow)eyes=SIDE_HAPPY;
 }
 if(!event&&t-s->ctx->projected.ripple>24000)eyes=SIDE_SLEEP;
 if(eyes)add(&f,(unsigned)eyes,0,0);
 figure(*s,&f);
 if(blow)for(int k=-1;k<=1;++k)world_stroke(s->ctx,s->p,spot(s,33+k*5),s->y+4+abs(k),spot(s,33+k*7),s->y+2+abs(k),(int)s->dark);
}
static void place(struct side *s,int home,int from){
 s->flip=home>68;s->x=home-SIDE_HALF+motion((int)(s->t%9800)*256/9800,1);s->y=level(s->ctx,s->t,home,from)-SIDE_LINE;
}
static void side_motion(struct flan_otter *ctx,uint8_t *p,unsigned dark,uint32_t t,const struct flan_duo *duo,uint32_t wall){
 const struct flan_otter_pet *pet=&ctx->projected;
 unsigned event=pet->event,age=t-pet->start,since=t-pet->ripple;int pair=ctx->view_width==136;
 int home=pair&&(pet->crossings&1)?101:33,dir=home<68?1:-1,dest=pair?134-home:home,now=event==2&&age>=UNDER_OUT?dest:home;
 int below=event==2&&age>=UNDER_IN&&age<UNDER_OUT;
 /* A key is one blow, however the frames fall; a run of them is hammering. */
 int at_key=since<250&&((t/125+pet->seen)&1);
 struct side s={.ctx=ctx,.p=p,.dark=dark,.t=t};
 place(&s,now,now);
 shore(&s,now);
 side_acts(&s,duo,wall);
 /* The empty shell rocks down to the sand, which closes over it while she is away. */
 int gone=event==1||(pet->previous==1&&(!event||event==2))?event==2?99999:(int)age-6000:-1;
 if(gone>=0){
  int x0=home+(home<68?-5:5),fall=fd_clamp(gone*(SIDE_BED-84)/2700,0,SIDE_BED-84),rows=event==2?5-fd_clamp((int)age/500,0,5):5;
  if(rows)for(int j=0;j<rows;++j){static const uint8_t half[]={0x7f,0x55,0x6b,0x36,0x1c};
   for(int i=0;i<7;++i)if(half[j]>>(6-i)&1)world_pixel(ctx,p,x0-3+i+(fall<SIDE_BED-84?motion(gone/5,4):0),80+fall+j+(5-rows),!!dark);}
 }
 if(event==5){
  int in=home>68?1:-1,other=pair?134-home:home,edge=pair?(in<0?ctx->view_width+30:-30):ctx->view_width+30;
  if(pair){
   /* The other otter comes up in the free half, floats nose to nose with her and goes as it came. */
   struct side v=s;place(&v,other,now);
   if(age<3100||age>=10600){
    int q=age<3100?fd_smooth((int)age*256/3100):256-fd_smooth(fd_clamp((int)(age-10600)*256/2900,0,256));
    int x=edge+(other-edge)*q/256,y=112-33*fd_smooth(fd_clamp((q-120)*256/136,0,256))/256,heading=age<3100?in:-in;
    int slope=q>120&&q<250?(age<3100?-150:150):0;
    for(int k=0;k<4;++k)bubble(&s,x-heading*(k*7),y-6,200+k*330,k);
    swimmer(&s,(t/190)&1?SIDE_SWIM1:SIDE_SWIM2,SIDE_FACE,x,y,heading,slope,-(int)age*256/700);
   }else{
    int lean=age>=4600&&age<9800?fd_smooth(fd_clamp((int)(age<7200?age-4600:9800-age)*256/500,0,256))*2/256:0;
    v.x+=in*lean;s.x-=in*lean;v.y+=age<3500?(3500-(int)age)/80:0;
    rafting(&v,5,age,0,0,0);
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
 if(below){
  int x,y,slope,heading=dir,in=(int)age;
  for(int k=0;k<8;++k){int born=in-in%340-k*340,bx,by,bs;if(born<UNDER_IN+200)break;
   dive_at(&s,home,dest,born,&bx,&by,&bs);bubble(&s,bx+heading*14,by+14*bs/256-8,in-born,born/340);}
  dive_at(&s,home,dest,in,&x,&y,&slope);
  swimmer(&s,(t/(in>=UNDER_BED&&in<UNDER_BACK?380:190))&1?SIDE_SWIM1:SIDE_SWIM2,SIDE_FACE,x,y,heading,slope,-in*256/700);
  if(in>=UNDER_FOUND){int neck=15-5*abs(slope)/256;carried_shell(ctx,p,x+heading*(neck-7),y+8+neck*slope/256,!!dark);}
  /* She noses the sand and it hangs in the water. */
  for(int k=0;k<22;++k){int old=in-UNDER_BED-k*70;if(old<0||old>=1500)continue;
   world_pixel(ctx,p,x+heading*18+(k*37%23-11)*(400+old)/1200,SIDE_BED-1-(k*29%13)*old/1500,!!dark);}
 }else{
  struct side o=s;
  if(event==2)o.y+=age<UNDER_IN?(int)age*3/UNDER_IN:age<UNDER_OUT+600?6*(UNDER_OUT+600-(int)age)/600:0;
  /* Up again, she shakes the water off her head. */
  int shake=event==2&&age>=UNDER_OUT+500&&age<UNDER_OUT+1300;
  if(shake){o.x+=(t/125&1)?1:-1;for(int k=0;k<8;++k){int old=(int)((age+(unsigned)k*97)%400);
   world_pixel(ctx,p,spot(&o,52)+(k&1?1:-1)*(13+old/40+k),o.y+2+k*2-old/60+old*old/30000,!!dark);}}
  rafting(&o,event==2?(age<UNDER_IN?6:0):event,age,pet->stage,event==2?age>=UNDER_OUT:pet->catch,at_key&&!shake);
  if(event==2&&(age<UNDER_IN||shake)){struct figure f={0};add(&f,SIDE_SLEEP,0,0);o.dark=0;figure(o,&f);o.dark=dark;}
  if(event==4&&(age<3200||age>=12800)){
   /* The pup paddles along the surface and climbs over her side onto the belly; back the same way. */
   int coming=age<3200,along=coming?(int)age:(int)(16000-age),water=level(ctx,t,spot(&o,30),now)-o.y-7;
   if(along<2600){int q=fd_smooth(along*256/2600),x=ctx->view_width+4+(22-ctx->view_width-4)*q/256;
    struct side w=o;w.dark=1;part(&w,age/240&1?SIDE_PUPSWIM1:SIDE_PUPSWIM2,x,water,!coming);
    int wake=spot(&o,x+(coming?22:-2)),k=(int)(age/170%3),d=(coming!=o.flip)?1:-1;
    world_stroke(ctx,p,wake+d*k,o.y+SIDE_LINE-2,wake+d*(k+3),o.y+SIDE_LINE-3,(int)dark);
   }else{int q=fd_smooth((along-2600)*256/600);part(&o,SIDE_PUPWAKE,5-5*q/256,(water-9)*(256-q)/256,0);}
  }
 }
 if(event==2){splash(&s,home+dir*8,level(ctx,t,home,now),(int)age-UNDER_IN);splash(&s,dest,level(ctx,t,dest,now),(int)age-UNDER_OUT);}
 const struct flan_act *a;int old=act_age(duo,2,wall,&a),perch=now,afloat=!below;
 if(old>=0){
  /* It stays where it alighted if she has crossed meanwhile. */
  if(pair&&event==2&&now!=home&&(unsigned)old>age-UNDER_OUT)perch=home,afloat=0;
  if(pair&&!event&&pet->previous==2&&(unsigned)old>age-UNDER_OUT)perch=134-home,afloat=0;
  struct side b=s;place(&b,perch,now);gull(&b,duo,wall,afloat,spot(&b,17));
 }
}
