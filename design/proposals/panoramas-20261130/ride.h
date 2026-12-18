/* SPDX-License-Identifier: GPL-3.0-or-later */
/* 19 April 1943: Albert Hofmann cycles home from the laboratory in Basel and
 * the familiar road stops behaving. How far he has come is the scene clock, so
 * the ride advances with typing. How strange it looks is that clock's own
 * speed: calm at rest, the old town leaning and the sky ringing as the hands go
 * faster, and settling again when they stop. Everything is a formula of
 * position and time; there is no atlas and no state beyond the clock. */
#define RIDE_CALM 96u
#define RIDE_ROUSED 240u
#define RIDE_PEAK 2048u
struct ride{struct flan_panorama *ctx;int q,scroll,sun_x,sun_y;uint32_t wall;};
/* The road rolls under the wheels; its swell grows with the ride. */
static int ride_road(const struct ride *r,int x){
 int wx=x+r->scroll,swell=1+r->q*8/256;
 return 129+wave(wx*3+(int)(r->wall/11u),swell)+wave(wx*7-(int)(r->wall/17u),swell/3);
}
/* The old town in lots of 17 columns: 0 sky, 1 wall or roof, 2 a window.
 * Gabled and stepped houses, garden walls, trees and, now and then, the two
 * spires of the Minster. */
static int ride_town(int wx,int h){
 if(h<0)return 0;
 int cell=wx/17,u=wx%17-8,side=u<0?-u:u;unsigned n=noise((unsigned)cell+7001u);
 /* Keep the horizon open between towns. Trees grow from a continuous hedgerow. */
 int region=cell%31;
 if(region<5||region>=25){
  int tall=10+(int)(n%10);
  if(h<2||(side==0&&h<tall))return 1;
  if(region<5)return h>=6&&h<tall+7&&side<=1+(tall+7-h)/5;
  return u*u+(h-tall)*(h-tall)<=25;
 }
 if(region>=16&&region<19)return h<2||(side==7&&h<5);
 if(region==9||region==22){int off=side>4?side-4:4-side;
  if(h<15)return side>7?0:h>=7&&h<=10&&side<=1?2:1;
  return off<=2&&h<30-off*6;
 }
 unsigned kind=n%6;int wall=11+(int)(n>>4)%9,half=6+(int)(n>>8)%2;
 if(kind==3)return (side<1&&h<9)||u*u+(h-14)*(h-14)<=30;
 if(kind==4)return h<3||(side==7&&h<5);
 if(side>half||h>(kind==5?wall+(half-side)/2*2+2:wall+half-side+1))return 0;
 return h<=wall&&(side==2||side==3)&&((h>=3&&h<=6)||(wall>15&&h>=wall-5&&h<=wall-2))?2:1;
}
/* Bicycle coordinates: a along the wheelbase from the rear hub, b up from it.
 * The frame leans with the road between its two wheels. */
struct ride_bike{int x,y,lean,dx,dy,color,ghost;};
static void ride_at(const struct ride_bike *k,int a,int b,int *x,int *y){
 /* The wheels follow the road exactly; the rider gives with it only half as much. */
 *x=k->x+k->dx+a-b*k->lean/42;*y=k->y+k->dy+a*k->lean/21-b;
}
static void ride_bar(struct ride *r,const struct ride_bike *k,int a,int b,int c,int d){
 int x,y,X,Y;ride_at(k,a,b,&x,&y);ride_at(k,c,d,&X,&Y);
 if(!k->ghost){line(r->ctx,x,y,X,Y,k->color);return;}
 /* An afterimage is the same stroke with every other pixel missing. */
 int n=abs(X-x)>abs(Y-y)?abs(X-x):abs(Y-y);
 for(int i=0;i<=n;i+=2)dot(r->ctx,x+(n?(X-x)*i/n:0),y+(n?(Y-y)*i/n:0),k->color);
}
static struct ride_bike ride_bike(const struct ride *r,int x){
 int rear=ride_road(r,x)+2-7,front=ride_road(r,x+21)+2-7;
 return (struct ride_bike){.x=x,.y=rear,.lean=front-rear};
}
/* A limb or a tube two pixels thick. */
static void ride_limb(struct ride *r,const struct ride_bike *k,int a,int b,int c,int d){
 ride_bar(r,k,a,b,c,d);ride_bar(r,k,a+1,b,c+1,d);
}
/* A man in a coat and hat on a 1940s roadster. Wheels and cranks turn with the
 * distance actually covered; coat and scarf answer the wind. */
static void ride_cyclist(struct ride *r,const struct ride_bike *k){
 struct flan_panorama *ctx=r->ctx;int c=k->color,x,y,turn=r->scroll%44*256/44,crank=r->scroll%40*256/40;
 for(int w=0;w<2;++w){ride_at(k,w*21,0,&x,&y);
  if(k->ghost){for(int a=0;a<256;a+=10)dot(ctx,x+wave(a,7),y+wave(a+64,7),c);continue;}
  ring(ctx,x,y,7,7,c);dot(ctx,x,y,c);
  for(int s=0;s<3;++s){int a=turn+s*85;line(ctx,x-wave(a+64,6),y-wave(a,6),x+wave(a+64,6),y+wave(a,6),c);}
 }
 /* Diamond frame, fork, saddle and swept-back bars. An afterimage keeps only
  * the wheels and the figure. */
 if(!k->ghost){ride_bar(r,k,0,0,9,0);ride_bar(r,k,9,0,6,12);ride_bar(r,k,6,12,17,13);ride_bar(r,k,9,0,17,9);
 ride_bar(r,k,17,13,17,9);ride_bar(r,k,17,9,21,0);ride_bar(r,k,0,0,6,12);
 ride_bar(r,k,3,14,8,14);ride_bar(r,k,17,13,18,17);ride_bar(r,k,15,18,18,17);}
 /* The far leg first, then coat, then the near leg over it. */
 int gust=(int)(r->wall/6u),flap=wave(gust,1+r->q/100);
 for(int leg=0;leg<2;++leg){int a=crank+leg*128,fa=9+wave(a+64,4),fb=wave(a,4);
  int reach=abs(fa-7)+abs(15-fb),bend=fd_clamp(11-reach/2,2,6),ka=(7+fa)/2+bend,kb=(15+fb)/2+bend/3;
  if(leg){
   static const int8_t coat[5][2]={{1,10},{10,15},{13,27},{8,29},{4,20}};
   int p[10];for(int i=0;i<5;++i)ride_at(k,coat[i][0],coat[i][1]+(i?0:flap),p+i*2,p+i*2+1);
   if(k->ghost)for(int i=0;i<5;++i)ride_bar(r,k,coat[i][0],coat[i][1],coat[(i+1)%5][0],coat[(i+1)%5][1]);
   else{poly_edges(ctx,p,5,c==ctx->ink?16:0,0);for(int i=0;i<5;++i)line(ctx,p[i*2],p[i*2+1],p[(i+1)%5*2],p[(i+1)%5*2+1],c);}
  }
  if(!k->ghost){ride_limb(r,k,7,15,ka,kb);ride_limb(r,k,ka,kb,fa,fb);ride_bar(r,k,fa-1,fb,fa+3,fb);}
 }
 ride_limb(r,k,11,26,15,22);ride_limb(r,k,15,22,16,18);
 ride_at(k,13,32,&x,&y);
 if(k->ghost)for(int a=0;a<256;a+=24)dot(ctx,x+wave(a,3),y+wave(a+64,3),c);
 else oval(ctx,x,y,3,3,c==ctx->ink?16:0);
 ride_bar(r,k,9,35,17,35);ride_bar(r,k,11,36,15,36);ride_bar(r,k,11,37,15,37);ride_bar(r,k,11,38,15,38);
 ride_bar(r,k,11,29,6,30+flap);ride_bar(r,k,6,30+flap,2,29+wave(gust+70,2+r->q/100));
}
/* A row of mushrooms pushes up behind the kerb, each with a will of its own. They belong to
 * the verge, so the ride goes past them. */
static void ride_mushrooms(struct ride *r){
 struct flan_panorama *ctx=r->ctx;
 EACH_ACT(ctx,0,a,t){
  for(int cell=(r->scroll+ctx->ox)/24-1;cell<(r->scroll+ctx->ox)/24+5;++cell){
   unsigned n=noise(a->seed*13u+(unsigned)cell);int x=cell*24+(int)(n%9)-r->scroll;
   if(x<ctx->ox-18||x>ctx->ox+86)continue;
   int age=t-(int)(n>>6)%1100,gone=linear(t,5100,800);if(age<0)continue;
   /* Out it comes, too far, and settles. */
   int grow=age<420?age*300/420:age<640?300-(age-420)*44/220:256;grow=grow*(256-gone)/256;
   int tall=(20+(int)(n>>10)%22)*grow/256,cap=(7+(int)(n>>15)%6)*grow/256,foot=ride_road(r,x)-5;
   if(cap<2)continue;
   int lean=wave((int)r->wall/7+cell*60,3+r->q/60),top=foot-tall,dome=cap*3/4+wave((int)r->wall/5+cell*44,1),stem=1+cap/4;
   if(dome<1)dome=1; /* Barely out of the ground: the cap is still a division by its own height. */
   for(int j=0;j<=tall;++j){int bend=lean*j*j/(tall*tall+1),w=stem+(j<3);
    rect(ctx,x+bend-w-1,foot-j,2*w+3,1,ctx->ink);rect(ctx,x+bend-w,foot-j,2*w+1,1,!ctx->ink);}
   for(int pass=0;pass<2;++pass)for(int j=-dome-1+pass;j<=2;++j){
    int e=1-pass,half=j>0?cap-j*2:(cap+e)*root_i((dome+e)*(dome+e)-j*j)/(dome+e);
    rect(ctx,x+lean-half-(j>0?e:0),top+j,2*half+1+(j>0?2*e:0),1,pass?ctx->ink:!ctx->ink);}
   for(int s=-1;s<=1;++s){int sx=x+lean+s*cap*9/16,sy=top-dome/2+(s?dome/5:-dome/6);oval(ctx,sx,sy,cap>8?2:1,cap>8?2:1,0);}
   rect(ctx,x+lean-cap+3,top+1,2*cap-5,1,!ctx->ink);
  }
 }
}
/* The bicycle leaves the road, crosses the face of the sun and comes back to it. */
static int ride_lift(const struct flan_panorama *ctx,int *glow){
 int t;act(ctx,1,&t);*glow=0;if(t<0)return 0;
 *glow=linear(t,200,1600)-linear(t,5700,1500);
 return eased(t,500,2700)-eased(t,4200,2700);
}
/* Everything runs like wet paint, then climbs back where it was. */
static void ride_melt(struct flan_panorama *ctx){
 int t;act(ctx,2,&t);if(t<0)return;
 int flow=eased(t,0,2600)-eased(t,4100,2300);if(!flow)return;
 for(int x=ctx->ox;x<ctx->ox+68;++x){
  int drip=26+wave(x*9,11)+wave(x*23+40,7)+wave(x*4-t/30,9);
  for(int y=ctx->art_bottom-1;y>=28;--y){
   int deep=y-28,from=y-drip*flow/256*deep/(ctx->art_bottom-28)*2+wave(y*3+t/9,2)*flow/256;
   /* Rows are rewritten from the bottom up, so every source is still untouched. */
   if(from>y)from=y;
   if(from<28)from=28;
   dot(ctx,x,y,panel_get(ctx,x,from));
  }
 }
}
/* The field fills with still water from the road up to the town, and the sky and the town hang in
 * it upside down, rippling; then it drains back into the furrows. Rows only read their own column,
 * so the two halves agree at the seam. */
static int ride_flood(const struct flan_panorama *ctx,int *age){
 int t;act(ctx,3,&t);*age=t;if(t<0)return 0;
 return eased(t,0,1800)-eased(t,6200,1800);
}
static void ride_mirror(struct ride *r,int ground,int flood,int age){
 struct flan_panorama *ctx=r->ctx;
 /* Halfway the water shows the other side of the day: a front of negative sweeps across it. */
 int other=(eased(age,2200,1600)-eased(age,4800,1400))*(ctx->stage+40)/256;
 for(int x=ctx->ox;x<ctx->ox+68;++x){
  int shore=ride_road(r,x)-6,level=shore-(shore-ground)*flood/256;
  for(int y=level;y<shore;++y){int d=y-ground;
   /* Ripples grow towards us and travel; every few rows a bright crest breaks the image. */
   int ripple=wave(d*14-(int)(r->wall/5u)+x*2,1+d/7),src=ground-1-d+wave(x*5+(int)(r->wall/9u)+d*9,d/6)+ripple;
   int crest=mod(d*3+wave(x*3-(int)(r->wall/7u),4),11)==0&&((x+d)&1);
   int flip=x+wave(d*11+(int)(r->wall/13u),6)<other-20;
   dot(ctx,x,y,crest?!ctx->ink:panel_get(ctx,x,fd_clamp(src,28,ground-1))^flip);
  }
  if(level<shore)dot(ctx,x,level,ctx->ink);
 }
}
/* Past a certain speed the sun, or the full moon, has a face: it watches the rider, blinks, smiles
 * wider the faster he goes and gapes when he takes off. */
static void ride_face(struct ride *r,int sun,int at,int lift){
 /* Black on the bright disc in either theme. */
 struct flan_panorama *ctx=r->ctx;int tone=ctx->ink?0:16;
 int look=fd_clamp((at+11-r->sun_x)/12,-1,1),e=sun/3+1,ey=r->sun_y-sun/4;
 bool blink=(r->wall/90u+7)%46<2;
 for(int s=-1;s<=1;s+=2){int ex=r->sun_x+s*e+look;
  if(blink)line(ctx,ex-1,ey,ex+1,ey,0);
  else rect(ctx,ex,ey-1,1+(sun>12),2+(sun>12),0);
 }
 int my=r->sun_y+sun/3,mw=sun/3+r->q/90;
 if(lift>40)oval(ctx,r->sun_x+look,my,1+lift/120,1+lift/90,tone);
 else for(int i=-mw;i<=mw;++i)dot(ctx,r->sun_x+look+i,my-(i*i*2)/(mw*mw+1),0);
}
static void ride_home(struct flan_panorama *ctx,uint32_t t,uint32_t wall,int speed,bool pair){
 if(!pair)ctx->ox=0;
 struct ride r={.ctx=ctx,.scroll=(int)(t/48u),.sun_x=pair?104:50,.sun_y=42,.wall=wall,
  .q=fd_clamp((speed-(int)RIDE_CALM)*256/(int)(RIDE_PEAK-RIDE_CALM),0,256)};
 int glow,lift=ride_lift(ctx,&glow),sun=7+glow*22/256;
 if(glow){r.sun_y+=glow*17/256;if(!pair)r.sun_x-=glow*15/256;}
 int ink=ctx->ink,x0=ctx->ox,x1=x0+68,ground=88,q=r.q;
 /* Rings leave the sun and travel outwards. At rest there are none; they
  * thicken, wobble and reach further as the ride goes on. */
 int reach=sun+7+q*118/256,stroke=q<20?0:1+(q-20)/72,drift=(int)(wall/50u);
 for(int y=28;y<ground;++y)for(int x=x0;x<x1;++x){
  int dx=x-r.sun_x,dy=y-r.sun_y,far=root_i(dx*dx+dy*dy);
  int bend=(wave(dx*6+(int)(wall/7u),3)+wave(dy*9-(int)(wall/9u),3))*q/256;
  int on=far<reach&&mod(far+bend-drift,8)<stroke&&(far<reach-10||((x+y)&1));
  if(!on&&ink)on=noise((unsigned)x*131u+(unsigned)y*7919u)%211==0;
  dot(ctx,x,y,on?ink:!ink);
 }
 for(int k=0;k<8;++k){int a=(int)(wall/40u)+k*32,near=sun+3,tip=sun+6;
  line(ctx,r.sun_x+wave(a+64,near),r.sun_y+wave(a,near),r.sun_x+wave(a+64,tip),r.sun_y+wave(a,tip),ink);
 }
 /* By night the crescent fills as it swells. */
 /* Fast enough, the moon fills by itself; that is when it has a face. */
 int full=glow>q*2-180?glow:q*2-180;
 if(ink){oval(ctx,r.sun_x,r.sun_y,sun,sun,16);if(full<230)oval(ctx,r.sun_x+3+full/6,r.sun_y-2-full/9,6+full/13,6+full/13,0);}
 else{oval(ctx,r.sun_x,r.sun_y,sun,sun,0);ring(ctx,r.sun_x,r.sun_y,sun,sun,ink);if(sun>9)ring(ctx,r.sun_x,r.sun_y,sun-2,sun-2,ink);}
 int faced=q>90&&(!ink||full>=230);
 /* The town is solid and far away. It sways from its footing like weed in a
  * current, a wave of it passing from house to house. The tallest spire
  * reaches h=29+2, leaving y=56 clear below the rotating rays. */
 for(int h=0;h<32;++h)for(int x=x0;x<x1;++x){
  int lean=wave((int)(wall/9u)+h*5+x*2,q*h/1800),bob=wave((int)(wall/13u)+x*4,q/90);
  int wx=x+r.scroll/3+lean+17*4096,kind=ride_town(wx,h+bob);
  /* By day the town is ink with paper windows; at night it is dusk-grey with lit ones. */
  int lit=kind==2;
  /* Faster still, the windows are eyes: a pupil turned to the rider, and now and then a blink. */
  if(lit&&q>150+(int)(noise((unsigned)(wx/17)+33u)%60)){int u=wx%17-8,hh=h+bob;
   bool left=x>(pair?49:25),pupil=(left?u==-3||u==2:u==-2||u==3)&&ride_town(wx,hh-1)==2&&ride_town(wx,hh+1)==2;
   if(pupil||(int)((wall/40u+(unsigned)(wx/17)*37u)%120u)<4)lit=0;}
  if(kind)dot(ctx,x,ground-h,lit||(ink&&bayer[(ground-h)&3][x&3]<6));
 }
 rect(ctx,x0,ground,68,ctx->art_bottom-ground,!ink);
 /* Furrows of the field between town and road. */
 for(int k=0;k<6;++k)for(int x=x0;x<x1;++x){int wx=x+r.scroll/2;
  if(mod(wx+k*5,9)>1)dot(ctx,x,ground+3+k*5+wave(wx*4+(int)(wall/10u)+k*37,q*(k+1)/220),ink);
 }
 int deluge,flood=ride_flood(ctx,&deluge);if(flood)ride_mirror(&r,ground,flood,deluge);
 ride_mushrooms(&r);
 for(int x=x0;x<x1;++x){int y=ride_road(&r,x),wx=x+r.scroll;
  for(int yy=y-5;yy<y+8;++yy)dot(ctx,x,yy,!ink);
  dot(ctx,x,y-5,ink);dot(ctx,x,y+7,ink);dot(ctx,x,y+8,ink);
  if(mod(wx,14)<7)dot(ctx,x,y+1,ink);
  if(mod(wx,11)==0){dot(ctx,x,y+11,ink);dot(ctx,x-1,y+10,ink);dot(ctx,x+1,y+10,ink);}
  if(mod(wx,23)==5)dot(ctx,x,y+14,ink);
  for(int k=0;k<3;++k)if(mod(wx*3+k*5,19)<5)dot(ctx,x,y+18+k*5+mod(wx/7+k,3),ink);
 }
 /* Afterimages trail the rider once things are strange enough. */
 int at=pair?38:14,home=at;
 if(faced)ride_face(&r,sun,at,lift);
 at+=(r.sun_x-11-home)*lift/256;
 if(q>150&&!lift){
  struct ride_bike ghost=ride_bike(&r,at-19);
  ghost.color=ink;ghost.ghost=1;ride_cyclist(&r,&ghost);
  if(q>215)for(int j=0;j<3;++j){
   int x=at-24-j*4,y=ghost.y-3-j*7;
   line(ctx,x,y,x-5-j*3,y,ink);
  }
 }
 struct ride_bike bike=ride_bike(&r,at);
 /* Nose up on the way out, down on the way back; level in front of the disc. */
 int age,aloft=0,pitch=0;act(ctx,1,&age);
 if(lift){aloft=(bike.y-r.sun_y-16)*lift/256;int up=fd_clamp((age-500)*256/2700,0,256),down=fd_clamp((age-4200)*256/2700,0,256);
  pitch=(up*(down-256)+down*(256-down))/5200;bike.lean=bike.lean*(256-lift)/256+pitch+wave(age/8,2)*lift/256;bike.y-=aloft;}
 /* A paper margin keeps the dark figure whole in front of the dark town. */
 static const int8_t margin[4][2]={{1,0},{-1,0},{0,1},{0,-1}};
 /* In front of the bright moon he is the dark one. */
 int dx=at+11-r.sun_x,dy=bike.y-16-r.sun_y,figure=ink&&sun>20&&dx*dx+dy*dy<sun*sun*4/9?0:ink;
 bike.color=!figure;for(int i=0;i<4;++i){bike.dx=margin[i][0];bike.dy=margin[i][1];ride_cyclist(&r,&bike);}
 bike.dx=bike.dy=0;bike.color=figure;ride_cyclist(&r,&bike);
 /* A short contact patch follows the actual lane under each tire. */
 if(aloft<2)for(int hub=at;hub<=at+21;hub+=21)for(int x=hub-3;x<=hub+3;++x)
  dot(ctx,x,ride_road(&r,x)+2,ink);
 /* Its shadow stays on the road below. */
 else for(int x=at-6+lift/40;x<=at+27-lift/40;++x)if((x&1)||lift<90)dot(ctx,x,ride_road(&r,x)+3,ink);
 ride_melt(ctx);
}
