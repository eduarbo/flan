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
static void ride_home(struct flan_panorama *ctx,uint32_t t,uint32_t wall,int speed,bool pair){
 if(!pair)ctx->ox=0;
 struct ride r={.ctx=ctx,.scroll=(int)(t/48u),.sun_x=pair?104:50,.sun_y=42,.wall=wall,
  .q=fd_clamp((speed-(int)RIDE_CALM)*256/(int)(RIDE_PEAK-RIDE_CALM),0,256)};
 int ink=ctx->ink,x0=ctx->ox,x1=x0+68,ground=88,q=r.q;
 /* Rings leave the sun and travel outwards. At rest there are none; they
  * thicken, wobble and reach further as the ride goes on. */
 int reach=14+q*118/256,stroke=q<20?0:1+(q-20)/72,drift=(int)(wall/50u);
 for(int y=28;y<ground;++y)for(int x=x0;x<x1;++x){
  int dx=x-r.sun_x,dy=y-r.sun_y,far=root_i(dx*dx+dy*dy);
  int bend=(wave(dx*6+(int)(wall/7u),3)+wave(dy*9-(int)(wall/9u),3))*q/256;
  int on=far<reach&&mod(far+bend-drift,8)<stroke&&(far<reach-10||((x+y)&1));
  if(!on&&ink)on=noise((unsigned)x*131u+(unsigned)y*7919u)%211==0;
  dot(ctx,x,y,on?ink:!ink);
 }
 for(int k=0;k<8;++k){int a=(int)(wall/40u)+k*32,near=10,tip=13;
  line(ctx,r.sun_x+wave(a+64,near),r.sun_y+wave(a,near),r.sun_x+wave(a+64,tip),r.sun_y+wave(a,tip),ink);
 }
 if(ink){oval(ctx,r.sun_x,r.sun_y,7,7,16);oval(ctx,r.sun_x+3,r.sun_y-2,6,6,0);}
 else{oval(ctx,r.sun_x,r.sun_y,7,7,0);ring(ctx,r.sun_x,r.sun_y,7,7,ink);}
 /* The town is solid and far away. It sways from its footing like weed in a
  * current, a wave of it passing from house to house. The tallest spire
  * reaches h=29+2, leaving y=56 clear below the rotating rays. */
 for(int h=0;h<32;++h)for(int x=x0;x<x1;++x){
  int lean=wave((int)(wall/9u)+h*5+x*2,q*h/1800),bob=wave((int)(wall/13u)+x*4,q/90);
  int kind=ride_town(x+r.scroll/3+lean+17*4096,h+bob);
  /* By day the town is ink with paper windows; at night it is dusk-grey with lit ones. */
  if(kind)dot(ctx,x,ground-h,kind==2||(ink&&bayer[(ground-h)&3][x&3]<6));
 }
 rect(ctx,x0,ground,68,ctx->art_bottom-ground,!ink);
 /* Furrows of the field between town and road. */
 for(int k=0;k<6;++k)for(int x=x0;x<x1;++x){int wx=x+r.scroll/2;
  if(mod(wx+k*5,9)>1)dot(ctx,x,ground+3+k*5+wave(wx*4+(int)(wall/10u)+k*37,q*(k+1)/220),ink);
 }
 for(int x=x0;x<x1;++x){int y=ride_road(&r,x),wx=x+r.scroll;
  for(int yy=y-5;yy<y+8;++yy)dot(ctx,x,yy,!ink);
  dot(ctx,x,y-5,ink);dot(ctx,x,y+7,ink);dot(ctx,x,y+8,ink);
  if(mod(wx,14)<7)dot(ctx,x,y+1,ink);
  if(mod(wx,11)==0){dot(ctx,x,y+11,ink);dot(ctx,x-1,y+10,ink);dot(ctx,x+1,y+10,ink);}
  if(mod(wx,23)==5)dot(ctx,x,y+14,ink);
  for(int k=0;k<3;++k)if(mod(wx*3+k*5,19)<5)dot(ctx,x,y+18+k*5+mod(wx/7+k,3),ink);
 }
 /* Afterimages trail the rider once things are strange enough. */
 int at=pair?38:14;
 if(q>150){
  struct ride_bike ghost=ride_bike(&r,at-19);
  ghost.color=ink;ghost.ghost=1;ride_cyclist(&r,&ghost);
  if(q>215)for(int j=0;j<3;++j){
   int x=at-24-j*4,y=ghost.y-3-j*7;
   line(ctx,x,y,x-5-j*3,y,ink);
  }
 }
 struct ride_bike bike=ride_bike(&r,at);
 /* A paper margin keeps the dark figure whole in front of the dark town. */
 static const int8_t margin[4][2]={{1,0},{-1,0},{0,1},{0,-1}};
 bike.color=!ink;for(int i=0;i<4;++i){bike.dx=margin[i][0];bike.dy=margin[i][1];ride_cyclist(&r,&bike);}
 bike.dx=bike.dy=0;bike.color=ink;ride_cyclist(&r,&bike);
 /* A short contact patch follows the actual lane under each tire. */
 for(int hub=at;hub<=at+21;hub+=21)for(int x=hub-3;x<=hub+3;++x)
  dot(ctx,x,ride_road(&r,x)+2,ink);
}
