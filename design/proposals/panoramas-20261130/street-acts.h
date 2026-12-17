/* SPDX-License-Identifier: GPL-3.0-or-later */
/* What the toss key sets off in both alleys and on the ride. Things in the sky are drawn right
 * after it, so roofs, poles and cables stay in front of them. */
static int panel_get(const struct flan_panorama *ctx,int x,int y){return fd_bit(ctx->pixels,(x-ctx->origin-ctx->ox)*160+159-y);}
static int eclipse_x(const struct flan_panorama *ctx){return ctx->stage==136?55:25;}
#define ECLIPSE_Y 41
#define ECLIPSE_R 9
/* The moon slides over the sun; by night the shadow of the earth slides over the moon. */
static void alley_eclipse(struct flan_panorama *ctx){
 int t;act(ctx,2,&t);if(t<0)return;
 int x=eclipse_x(ctx),y=ECLIPSE_Y,r=ECLIPSE_R,shown=linear(t,0,700)-linear(t,10300,650);
 int gap=t<3700?(3700-fd_clamp(t,700,3700))*21/3000:t<7900?0:(fd_clamp(t,7900,10300)-7900)*21/2400*-1;
 if(t>3700&&t<7900){
  /* Totality: streamers breathe around the black disc. */
  for(int k=0;k<24;++k){
   int a=k*256/24+t/90,long_=k%3==0?13:k%3==1?6:9,tip=r+3+long_*(212+wave(t/7+k*53,44))/256;
   int in=fd_clamp((t-3700)/3,0,256)-fd_clamp((t-7600)*256/300,0,256);
   tip=r+2+(tip-r-2)*in/256;
   line(ctx,x+wave(a+64,r+2),y+wave(a,r+2),x+wave(a+64,tip),y+wave(a,tip),ctx->ink);
  }
 }
 for(int j=-r-1;j<=r+1;++j)for(int i=-r-1;i<=r+1;++i){
  int d=i*i+j*j,m=(i-gap)*(i-gap)+(j+gap/3)*(j+gap/3);
  if(d>(r+1)*(r+1)||bayer[(y+j)&3][(x+i)&3]*16>=shown)continue;
  /* A bright disc with its edge, and the bite taken out of it. */
  int c=d>r*r?0:m<=(r+1)*(r+1)?0:1;
  dot(ctx,x+i,y+j,c);
 }
 /* The last bead of light at second contact, the first at third. */
 for(int k=0;k<2;++k){int age=k?t-7750:t-3420;if(age<0||age>520)continue;
  int s=age<160?age/32:(520-age)/72,bx=x+(k?r-1:1-r),by=y+(k?3:-3);
  oval(ctx,bx,by,s/2+1,s/2+1,ctx->ink?16:0);
  for(int i=0;i<4;++i)line(ctx,bx,by,bx+wave(i*64+64,s+3),by+wave(i*64,s+3),ctx->ink);
 }
}
/* The pigeons feel it coming, and leave the street ahead of the shadow. */
static void alley_uneasy(struct flan_panorama *ctx){
 int t;const struct flan_act *a=act(ctx,2,&t);if(t<0||t>3400)return;
 int left=act_left(ctx),w=ctx->stage,dir=a->seed&1?-1:1;
 for(int k=0;k<6;++k){
  int age=t-k*170-(int)(noise(a->seed+k)%120);if(age<0||age>2300)continue;
  int x=age*(w+30)/2300-12,y=118-k*5-age*(62+k*4)/2300+wave(age/9+k*50,3);
  act_bird(ctx,left+(dir>0?x:w-x),y,age/90+k,dir);
 }
}
/* Day turns to night, and night to day, outwards from the disc; light returns the same way. */
static void alley_eclipse_light(struct flan_panorama *ctx){
 int t;act(ctx,2,&t);if(t<3500||t>8900)return;
 int cx=eclipse_x(ctx),cy=ECLIPSE_Y;
 int out=eased(t,3500,1100)*190/256,in=eased(t,7800,1050)*190/256;
 for(int y=28;y<ctx->art_bottom;++y)for(int x=ctx->ox;x<ctx->ox+68;++x){
  int d=(x-cx)*(x-cx)+(y-cy)*(y-cy);
  if(d<=ECLIPSE_R*ECLIPSE_R)continue;
  /* The edge of the shadow is soft. */
  int far=root_i(d)+(bayer[y&3][x&3]>>1);
  if(far<out&&far>=in)dot(ctx,x,y,!panel_get(ctx,x,y));
 }
}
/* Rockets go up behind the last roofs of the street. */
static void alley_shells(struct flan_panorama *ctx,int cx){
 bool pair=ctx->stage==136;
 EACH_ACT(ctx,0,a,t)for(int k=0;k<4;++k){
  static const int8_t spot[4]={-18,17,-4,9};static const uint16_t at[4]={0,560,1080,1560};
  unsigned n=noise(a->seed*5u+k);int side=a->seed&1?-1:1;
  int x=cx+side*spot[k]*(pair?3:2)/3,y=(pair?46:43)+(int)(n%9),age=t-at[k];
  act_climb(ctx,x,98,y,age,460);
  act_shell(ctx,x,y,age-460,(pair?23:16)+(int)(n>>8)%6,n>>20,false);
 }
}
/* Each burst wets the paving with light. */
static void alley_shell_glow(struct flan_panorama *ctx,int cx){
 EACH_ACT(ctx,0,a,t)for(int k=0;k<4;++k){
  static const int8_t spot[4]={-18,17,-4,9};static const uint16_t at[4]={0,560,1080,1560};
  int age=t-at[k]-460,side=a->seed&1?-1:1;if(age<0||age>560)continue;
  int x=cx+side*spot[k]*(ctx->stage==136?3:2)/3;
  for(int j=0;j<40;j+=3){int half=(560-age)*(3+j/3)/900;if((j/3+age/90)%4)line(ctx,x+(x-cx)*j/60-half,106+j,x+(x-cx)*j/60+half,106+j,ctx->ink);}
 }
}
/* A saucer, `s` in 1/16 of its full size. */
static void alley_saucer(struct flan_panorama *ctx,int x,int y,int s,int t){
 int rx=17*s/16,ry=5*s/16,dome=8*s/16;
 if(s<5){rect(ctx,x-1,y,3,1,ctx->ink);dot(ctx,x,y-1,ctx->ink);return;}
 for(int pass=0;pass<2;++pass){int g=pass?0:2,c=pass?ctx->ink:!ctx->ink;
  oval(ctx,x,y-ry,dome+g,dome+g,c==ctx->ink?16:0);oval(ctx,x,y,rx+g,ry+g,c==ctx->ink?16:0);}
 oval(ctx,x,y-ry-1,dome-2,dome-2,0);
 oval(ctx,x,y,rx,ry,16);
 /* Somebody is at the controls, and the running lights chase each other. */
 if(s>11){oval(ctx,x,y-ry-3,2,3,16);rect(ctx,x-1,y-ry-4,1,1,!ctx->ink);rect(ctx,x+1,y-ry-4,1,1,!ctx->ink);
  rect(ctx,x-rx+3,y-1,2*rx-5,1,!ctx->ink);}
 for(int k=-2;k<=2;++k)if((t/110+k+6)%3)rect(ctx,x+k*rx/3-(s>11),y+ry/3,s>11?2:1,s>11?2:1,!ctx->ink);
}
static int alley_saucer_x(const struct flan_panorama *ctx,int cx,unsigned seed){return ctx->stage==136?cx+(seed&1?-24:24):cx;}
/* It comes out of the far sky, fancies somebody in the street and takes them along. */
static void alley_ufo(struct flan_panorama *ctx,int cx,bool mexico){
 int t;const struct flan_act *a=act(ctx,1,&t);if(t<0)return;
 int side=a->seed&1?-1:1,hx=alley_saucer_x(ctx,cx,a->seed),ground=143;
 int in=eased(t,0,1500),out=t<6500?0:(t-6500)*(t-6500)*256/(1400*1400);if(out>256)out=256;
 int x=cx+side*6+(hx-cx-side*6)*in/256+wave(in/2,side*26)*(256-in)/256,y=44+20*in/256+wave(t/9,2);
 int s=3+13*in/256-13*out/256;
 x+=-side*(hx-cx)*out*side/256+side*wave(out/4,20);y-=24*out/256;
 int beam=eased(t,1500,500)-eased(t,5500,450),lift=eased(t,2500,2500);
 if(beam>0){
  int reach=(ground-y-5)*beam/256;
  for(int j=0;j<reach;++j){int half=4+j*13/80,yy=y+5+j;
   for(int i=-half;i<=half;++i){
    int edge=abs(i)>=half-1,fold=mod(j+t/22-i*i*5/(half*half+1),16)<2;
    /* By night the light is dots on the dark; by day it is a clear shaft with folds. */
    dot(ctx,x+i,yy,edge?((yy&1)?ctx->ink:!ctx->ink):fold||(ctx->ink&&bayer[yy&3][(x+i)&3]<5)?ctx->ink:!ctx->ink);
   }
  }
  if(reach>60)ring(ctx,x,ground,17,3,ctx->ink);
 }
 if(t>=600&&t<5200){
  /* Whoever it is trots in from the kerb, looks up and floats away turning. */
  int walk=256-eased(t,600,1300),px=hx+side*walk*30/256,py=ground-lift*(ground-y-14)/256;
  int shrink=t>4700?(5200-t)*16/500:16;
  if(mexico){
   for(int edge=1;edge>=0;--edge){struct mx_actor m={ctx,px,py,18*shrink/16,edge};if(m.q<3)break;
    if(lift>0)mx_turning_dog(m,1600+(int)(wave(t/9,256)),-side,t/122,-1);else mx_dog(m,walk?-side:side,t/122,0,walk?t*2/3:-1);}
  }else{
   int frame=walk?(t/130)%2:lift>0?3:2,spin=lift>0&&(t/420&1)?side:-side;
   if(shrink>8)act_stamp(ctx,ALLEY_CAT(frame),px,py-14,spin,1);else oval(ctx,px,py-4,shrink/3+1,shrink/3+1,16);
  }
 }
 if(t<7900)alley_saucer(ctx,x,y,s,t);
 if(t>=7500){int q=t<7750?(t-7500)/60:(8000-t)/60;line(ctx,x-q,y,x+q,y,ctx->ink);line(ctx,x,y-q,x,y+q,ctx->ink);}
}
/* One of the regulars of the neighbourhood: the dog and its ball, the baker on his bicycle or
 * the scrap truck. */
static void mx_neighbour(struct flan_panorama *ctx,int w,int t,unsigned who,int dir){
 int beat=t/122,x=t*(w+74)/3200-37;if(dir<0)x=w-1-x;
 for(int edge=1;edge>=0;--edge){
  struct mx_actor m=mx_route(ctx,w,t,dir,who==0);m.outline=edge;
  if(who==0){mx_fetch(m,t,dir,0);continue;}
  if(!m.q)break;
  if(who==2){m.mirror=dir>0;mx_truck(m,FIERRO,beat);mx_oval(&m,-17,-15,2,2,ctx->ink);continue;}
  mx_baker(m,x,dir,beat);
 }
}
/* After the street itself: what stands in it, and then the light. */
static void alley_acts(struct flan_panorama *ctx,bool mexico){
 int w=ctx->stage,cx=w/2;
 alley_shell_glow(ctx,cx);
 alley_ufo(ctx,cx,mexico);
 if(mexico)EACH_ACT(ctx,3,a,t)mx_neighbour(ctx,w,t+500,a->seed%3u,a->seed&4?-1:1);
 alley_uneasy(ctx);alley_eclipse_light(ctx);
}
static void alley_sky_acts(struct flan_panorama *ctx){alley_shells(ctx,ctx->stage/2);alley_eclipse(ctx);}
