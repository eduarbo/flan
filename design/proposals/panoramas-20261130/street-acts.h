/* SPDX-License-Identifier: GPL-3.0-or-later */
/* What the toss key sets off in both alleys and on the ride. Things in the sky are drawn right
 * after it, so roofs, poles and cables stay in front of them. */
static int panel_get(const struct flan_panorama *ctx,int x,int y){return fd_bit(ctx->pixels,(x-ctx->origin-ctx->ox)*160+159-y);}
/* The one body in each street's sky: by day the sun (in Mexico banded across its lower half), by
 * night a full moon with its seas. Its eclipse happens to it where it stands. By day the moon's disc, a pixel
 * wider, crosses it: first contact at 0.7 s, totality from 3.7 to 7.9 s, last contact at 10.3 s.
 * By night the earth's shadow, three times its size, passes over it and leaves it dim, not gone. */
#define TOTAL_FROM 3700
#define TOTAL_TO 7900
/* How far the covering disc's centre is from the body's, in sixteenths of a pixel along its path:
 * quick to cover, slow while it covers. `inner` and `outer`: the distances at second and first contact. */
static int eclipse_path(int t,int inner,int outer){
 if(t<TOTAL_FROM)return -inner-(TOTAL_FROM-fd_clamp(t,700,TOTAL_FROM))*(outer-inner)/3000;
 if(t<TOTAL_TO)return -inner+(t-TOTAL_FROM)*2*inner/(TOTAL_TO-TOTAL_FROM);
 return inner+(fd_clamp(t,TOTAL_TO,10300)-TOTAL_TO)*(outer-inner)/2400;
}
/* How dark the eclipse has made it, of 256: the last minutes before totality and after it. */
static int eclipse_dusk(int t){return t<TOTAL_FROM?eased(t,TOTAL_FROM-300,400):256-eased(t,TOTAL_TO-100,400);}
static int root_u(unsigned n){unsigned a=0,b=1u<<30;while(b>n)b>>=2;while(b){if(n>=a+b){n-=a+b;a=(a>>1)+b;}else a>>=1;b>>=2;}return (int)a;}
static void sky_body(struct flan_panorama *ctx,int x,int y,int r,bool banded){
 ctx->sky_x=(int16_t)x;ctx->sky_y=(int16_t)y;ctx->sky_r=(int16_t)r;
 int t;const struct flan_act *a=act(ctx,2,&t);
 int night=ctx->ink,dir=t>=0&&(a->seed&1)?-1:1,R=night?3*r:r+1;
 int off=t>=0?eclipse_path(t,(R-r)*16,(R+r+1)*16):-(1<<14);
 int cx=dir*off,cy=-off*3/8;
 for(int j=-r;j<=r;++j)for(int i=-r;i<=r;++i){
  if(i*i+j*j>r*r)continue;
  int dx=i*16-cx,dy=j*16-cy,d=root_u((unsigned)(dx*dx+dy*dy)),edge=R*16-d;
  if(!night){
   /* The sun, its bands, and the moon's disc taking it: the sky shows where it has passed. */
   bool band=banded&&j>=1&&j<r-1&&(j-1)%3==0;
   dot(ctx,x+i,y+j,edge>=0||band?!night:night);
   continue;
  }
  /* The moon and its seas; in the shadow a dim copper, a little brighter near the shadow's rim. */
  int level=edge<-40?16:edge<0?11:edge<24?7:edge<56?4:3;
  int u=i*7/r,v=j*7/r;
  bool mare=(u+2)*(u+2)+(v+2)*(v+2)<=4||(u-2)*(u-2)+v*v<=2||u*u+(v-3)*(v-3)<=1;
  if(level==16&&mare&&((x+i+y+j)&1))level=0;
  shade(ctx,x+i,y+j,level);
 }
 /* By night more stars come out as the moon dims. */
 if(night&&t>=0){
  int dusk=eclipse_dusk(t);
  for(int yy=28;yy<ctx->street_y-6;++yy)for(int xx=ctx->ox;xx<ctx->ox+68;++xx){
   unsigned n=noise((unsigned)(xx*977+yy*131+5));
   if(n%53==0&&(int)(n>>24)<dusk)dot(ctx,xx,yy,1);
  }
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
/* By day the light thins with the sun, then the moon's shadow falls over the street in under a
 * second, a little sooner on the side it comes from, and lifts the same way. Under it the light falls
 * to a dusk, paler on the horizon all round, and the moon stands black in its corona: a glow wider
 * along the sun's equator, with short plumes at its poles. The diamond ring flares at both contacts. */
static void alley_eclipse_light(struct flan_panorama *ctx){
 int t;const struct flan_act *a=act(ctx,2,&t);if(t<TOTAL_FROM-1700||t>TOTAL_TO+1700||ctx->ink)return;
 int dir=a->seed&1?-1:1,left=act_left(ctx),w=ctx->stage,hz=ctx->street_y;
 int sx=ctx->sky_x,sy=ctx->sky_y,r=ctx->sky_r;
 /* The thinning sliver dims everything a little before the shadow arrives. */
 int dim=t<TOTAL_FROM?3*eased(t,TOTAL_FROM-1700,1600)/256:3*(256-eased(t,TOTAL_TO+100,1600))/256;
 for(int y=28;y<ctx->art_bottom;++y)for(int x=ctx->ox;x<ctx->ox+68;++x){
  if(!panel_get(ctx,x,y))continue;
  int b=bayer[y&3][(x-ctx->origin)&3],u=(dir>0?x-left:left+w-1-x)*320/w,level=dim;
  int under=linear(t,TOTAL_FROM-500+u,450)-linear(t,TOTAL_TO-200+u,450);
  if(under>0){
   int h=y>hz?y-hz:hz-y,deep=h<12?5+h/3:9;
   level=dim+(deep-dim)*under/256;
   if(r){
    int dx=x-sx,dy=y-sy;
    if(under==256&&dx*dx+dy*dy<=(r+1)*(r+1)){dot(ctx,x,y,0);continue;}
    int e=root_i(dx*dx+4*dy*dy)-r-1,glow=fd_clamp(256-e*256/15,0,256)*under/256;
    if(dx>=-1&&dx<=1&&(dy<0?-dy:dy)<=r+5)glow=glow>under/2?glow:under/2;
    level=level*(256-glow)/256;
   }
  }
  if(b<level)dot(ctx,x,y,0);
 }
 /* The diamond ring: the last point of sun before totality, the first after, with its rays. */
 for(int k=0;k<2&&r;++k){
  int age=k?t-(TOTAL_TO-200):t-(TOTAL_FROM-250);if(age<0||age>550)continue;
  int s=age<180?age/45:(550-age)/92,side=k?-dir:dir;
  int bx=sx+side*r*15/16,by=sy-side*dir*r*3/8;
  for(int i=0;i<4;++i){int ex=bx+wave(i*64+32,s+4),ey=by+wave(i*64+96,s+4);line(ctx,bx,by,ex,ey,1);}
  oval(ctx,bx,by,s/2+1,s/2+1,0);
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
/* It comes out of the far sky and fancies whoever crosses the street ahead of us. The animal
 * bolts from the kerb and runs on ahead of us exactly as fast as we walk, veering from side to
 * side, so it keeps its distance; the saucer keeps pace above it and lifts it mid-run. */
static void alley_ufo(struct flan_panorama *ctx,int cx,bool mexico){
 int t;const struct flan_act *a=act(ctx,1,&t);if(t<0)return;
 (void)cx;
 int side=a->seed&1?-1:1,sx=ctx->street_x,ground=ctx->street_y+38,pair=ctx->stage==136;
 int lane=sx+(pair?side*16:0),kerb=sx-side*(38*AW/32+6);
 /* Its stride follows our pace: a trot when we stroll, a gallop when we hurry, still when we stop. */
 int pace=ctx->street_pace,still=pace<40,step=fd_clamp(26000/(pace+40),90,260);
 /* Off the kerb, then a weave across the street; it faces the way it is going. */
 int dart=eased(t,250,650),weave=still?0:fd_sin(fd_clamp(t-900,0,1700)*256/1600)*(pair?14:9)/256;
 int run=kerb+(lane-kerb)*dart/256+side*weave,dir=t<900||fd_sin(fd_clamp(t-900,0,1700)*256/1600+64)*side>=0?side:-side;
 int in=eased(t,0,1500),out=t<6500?0:(t-6500)*(t-6500)*256/(1400*1400);if(out>256)out=256;
 int x=sx+side*6+(run-sx-side*6)*in/256+wave(in/2,side*26)*(256-in)/256,y=44+20*in/256+wave(t/9,2);
 int s=3+13*in/256-13*out/256;
 x+=-side*(run-sx)*out*side/256+side*wave(out/4,20);y-=24*out/256;
 int beam=eased(t,1500,500)-eased(t,5500,450),lift=eased(t,2600,2400);
 if(beam>0){
  int reach=(ground-y-5)*beam/256;
  for(int j=0;j<reach;++j){int half=4+j*13/80,yy=y+5+j;
   for(int i=-half;i<=half;++i){
    int edge=abs(i)>=half-1,fold=mod(j+t/22-i*i*5/(half*half+1),16)<2;
    /* By night the light is dots on the dark; by day it is a clear shaft with folds. */
    dot(ctx,x+i,yy,edge?((yy&1)?ctx->ink:!ctx->ink):fold||(ctx->ink&&bayer[yy&3][(x+i)&3]<5)?ctx->ink:!ctx->ink);
   }
  }
  if(reach>(ground-y)*3/4)ring(ctx,x,ground,17,3,ctx->ink);
 }
 if(t>=250&&t<5200){
  int px=run,py=ground-lift*(ground-y-14)/256,beat=t/step;
  int shrink=t>4700?(5200-t)*16/500:16,turn=t>=3300&&(t-3300)/420&1?-dir:dir;
  if(mexico){
   for(int edge=1;edge>=0;--edge){struct mx_actor m={ctx,px,py,18*shrink/16,edge};if(m.q<3)break;
    if(lift>0)mx_turning_dog(m,1600+(int)(wave(t/9,256)),-dir,t/122,-1);
    else mx_dog(m,dir,beat,0,still&&t>=900?-1:beat*64);}
  }else if(shrink>8)act_stamp(ctx,ALLEY_CAT(lift>0?3:still&&t>=900?2:beat&1),px,py-14,lift>0?turn:dir,1);
  else oval(ctx,px,py-4,shrink/3+1,shrink/3+1,16);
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
static void alley_sky_acts(struct flan_panorama *ctx){alley_shells(ctx,ctx->stage/2);}
