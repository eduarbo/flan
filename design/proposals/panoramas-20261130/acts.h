/* SPDX-License-Identifier: GPL-3.0-or-later */
/* What the toss key sets off in the landscapes. Every act belongs to the place: it is drawn at its
 * own depth, takes the light of the theme and leaves the scene as it found it. Ages are in
 * milliseconds on the clock both halves share; nothing here is stored between frames. */
#include "acts-art.h"
/* The left edge of what this stage shows: the pair's whole world, or the lone camera. */
static int act_left(const struct flan_panorama *ctx){return ctx->stage==136?0:ctx->ox;}
/* A packed drawing with its top at y, centred on x; dir -1 mirrors it. A rim of paper
 * keeps it whole over the scene. */
static void act_stamp(struct flan_panorama *ctx,const uint32_t *art,int w,int h,int x,int y,int dir,int rim){
 for(int pass=rim?0:1;pass<2;++pass)for(int j=0;j<h;++j)for(int i=0;i<w;++i){
  if(!(art[h+j]>>(31-i)&1))continue;
  int X=x+dir*(i-w/2),Y=y+j;
  if(!pass){for(int d=-rim;d<=rim;++d){dot(ctx,X+d,Y,!ctx->ink);dot(ctx,X,Y+d,!ctx->ink);}continue;}
  dot(ctx,X,Y,art[j]>>(31-i)&1?ctx->ink:!ctx->ink);
 }
}
/* A puff that thins out: full at 0, gone at 256. */
static void act_puff(struct flan_panorama *ctx,int x,int y,int r,int faded){
 int level=16-faded*16/256;
 for(int j=-r;j<=r;++j)for(int i=-r;i<=r;++i){int d=i*i+j*j;
  if(d>r*r)continue;
  /* Lit from above: the crown has an edge, the belly a little shade. */
  int rim=d>(r-1)*(r-1),tone=rim?(j<r/2?16:9):j>r/3?6:2,b=bayer[(y+j)&3][(x+i)&3];
  if(b<level)dot(ctx,x+i,y+j,b*(level?16:1)<tone*level?ctx->ink:!ctx->ink);
 }
}
/* A shell that opens at age 0: sparks slow down, droop and go out one by one. With a rim of
 * paper it stays readable in front of a busy scene. */
static void act_shell(struct flan_panorama *ctx,int x,int y,int age,int size,unsigned seed,bool rim){
 if(age<0||age>=1700)return;
 int left=256-fd_clamp(age,0,900)*256/900,r=size*(256-left*left/256)/256,count=12+seed%3*2;
 /* Behind it the scene gives way for as long as it burns. */
 if(rim){int hush=16-fd_clamp((age-500)/45,0,16),R=r+3;
  for(int j=-R;j<=R;++j)for(int i=-R;i<=R;++i)if(i*i+j*j<=R*R&&bayer[(y+j)&3][(x+i)&3]<hush)dot(ctx,x+i,y+j,!ctx->ink);}
 for(int pass=rim?0:1;pass<2;++pass)for(int ring=0;ring<2;++ring)for(int i=0;i<count-ring*4;++i){
  int a=i*256/(count-ring*4)+(int)(seed*7u)+ring*9,q=ring?r*5/9:r;
  if(age>950+(int)(noise(seed+i*3+ring)%700))continue;
  int fall=age*age/60000,X=x+wave(a+64,q),Y=y+wave(a,q)+fall,tail=age<600?4+size/4:age<1000?3:1;
  int U=X-wave(a+64,tail),V=Y-wave(a,tail)-(age>500)*2;
  if(!pass){for(int d=-1;d<=1;++d){line(ctx,X+d,Y,U+d,V,!ctx->ink);line(ctx,X,Y+d,U,V+d,!ctx->ink);}continue;}
  line(ctx,X,Y,U,V,ctx->ink);
  if(age<900){dot(ctx,X+1,Y,ctx->ink);dot(ctx,X,Y+1,ctx->ink);dot(ctx,X+1,Y+1,ctx->ink);}
 }
 if(age<130)oval(ctx,x,y,2+age/35,2+age/35,16);
}
/* The climb that comes before it. */
static void act_climb(struct flan_panorama *ctx,int x,int from,int to,int age,int span){
 if(age<0||age>=span)return;
 int q=256-(256-age*256/span)*(256-age*256/span)/256,y=from+(to-from)*q/256;
 for(int k=0;k<9;++k)if(k<3||(k+age/60)%3)dot(ctx,x+(k>5&&(k&1)),y+k,ctx->ink);
}

/* Orbit. Shooting stars share one radiant; they burn out over the horizon. */
static void orbit_sky_acts(struct flan_panorama *ctx,int cx,int cy,int r,int dish){
 int left=act_left(ctx),w=ctx->stage;
 EACH_ACT(ctx,0,a,t){
  int dir=a->seed&1?-1:1;
  for(int k=0;k<7;++k){
   unsigned n=noise(a->seed*9u+k);int age=t-k*(190+n%70);
   if(age<0||age>=820)continue;
   int x=left+(int)(n>>8)%(w+24)-12-dir*40+dir*age*92/820,y=26+(int)(n>>20)%34+age*50/820;
   int tail=age<200?age/14:age>560?(820-age)/18:14;
   for(int i=0;i<=tail;++i)if(i<6||i%2==0)dot(ctx,x-dir*i,y-i*50/92,ctx->ink);
   if(age<620){dot(ctx,x,y+1,ctx->ink);dot(ctx,x+dir,y,ctx->ink);dot(ctx,x+dir,y+1,ctx->ink);}
  }
 }
 int t;act(ctx,2,&t);
 if(t>=0){
  /* The dish calls; its wave fronts cross to the planet, which answers from the night side. */
  int fx=dish+1,fy=92,reach=root_i((cx-fx)*(cx-fx)+(cy-fy)*(cy-fy))+6;
  for(int k=0;k<9;++k){
   bool back=k>4;int age=t-(back?2700+(k-5)*260:150+k*260);
   if(age<0||age>=1500)continue;
   if(w==68){
    /* One panel has them too close for a beam: rings cross its whole sky instead. */
    int grown=r/2+age*84/1500,X=back?cx:fx,Y=back?cy:fy-8;
    for(int i=0;i<256;i+=grown<30?4:3)if(((i/3)&3)||grown<24)dot(ctx,X+wave(i+64,grown),Y+wave(i,grown),ctx->ink);
    continue;
   }
   int d=(back?1500-age:age)*reach/1500+7;
   for(int i=-26;i<=26;++i){
    /* A front of the same beam: perpendicular to the line between both ends. */
    int ux=cx-fx,uy=cy-fy,len=reach-6;
    int px=fx+(ux*(d-i*i*d/5200)-uy*i*d/90)/len,py=fy+(uy*(d-i*i*d/5200)+ux*i*d/90)/len;
    if(d<40||(i&1))dot(ctx,px,py,ctx->ink);
   }
  }
 }
 (void)r;
}
static void orbit_reply(struct flan_panorama *ctx,int cx,int cy,int r){
 int t;act(ctx,2,&t);
 /* Two, three and five flashes: nobody does that by accident. */
 if(t<1700||t>4700)return;
 int beat=(t-1700)/125;static const uint32_t code=0x00AA8A0Au;
 if(beat>=24||!(code>>beat&1))return;
 int x=cx+r*5/9,y=cy+r*4/9;
 oval(ctx,x,y,3,3,0);oval(ctx,x,y,2,2,16);
 for(int k=0;k<256;k+=64){line(ctx,x+wave(k+64,4),y+wave(k,4),x+wave(k+64,7),y+wave(k,7),ctx->ink);}
}
/* A launch from behind the ridge. The ground hides the pad, so this comes before it. */
static void orbit_launch(struct flan_panorama *ctx,bool pair){
 int t;act(ctx,1,&t);if(t<0)return;
 int x=pair?117:55,base=134,up=t<1500?0:(t-1500)*(t-1500)/24000;
 int top=base-fd_smooth(fd_clamp(t*256/900,0,256))*20/256-up;
 /* Steam rolls out to both sides and then hangs about. */
 if(t>=900)for(int k=0;k<16;++k){
  unsigned n=noise(k+77);int age=t-900-k*110;
  if(age<0||age>=4300)continue;
  int dir=k&1?-1:1,spread=root_i(age*9)/2;
  act_puff(ctx,x+dir*(spread*(4+(int)(n%5))/12),130-(int)(n>>4)%4-age/420,2+fd_clamp(age/170,0,7),fd_clamp((age-1500)*256/2800,0,256));
 }
 /* The column it leaves behind drifts and thins. */
 if(t>=1500)for(int k=0;k<15;++k){
  int born=1500+root_i(k*9*24000);
  int age=t-born;if(age<0||age>=2600)continue;
  act_puff(ctx,x+wave(k*47,2)+age/700,128-k*9,2+fd_clamp(age/260,0,4),fd_clamp((age-400)*256/2200,0,256));
 }
 if(top>6){
  int shake=t>900&&t<1900?(t/70&1):0;
  act_stamp(ctx,ROCKET(0),x+shake,top,1,1);
  if(t>=1000){int f=5+(int)(t/60%3)*2;
   P(16,x-2+shake,top+20,x+2+shake,top+20,x+shake,top+21+f);line(ctx,x+shake,top+20,x+shake,top+18+f,!ctx->ink);}
 }
}

/* Forest. Leaves torn off by one gust. */
static void forest_leaf(struct flan_panorama *ctx,int x,int y,int turn,int dir){
 /* Flat, tilted, edge on, tilted the other way: seven pixels of leaf and its stalk. */
 static const int8_t half[4][3]={{4,2,0},{3,2,1},{4,1,0},{3,2,-1}};
 int L=half[turn][0],W=half[turn][1],lean=half[turn][2];
 for(int pass=0;pass<2;++pass)for(int i=-L;i<=L;++i){
  int w=W*(L*L-i*i)/(L*L),Y=y+lean*i/2;
  if(!pass)rect(ctx,x+dir*i-2,Y-w-2,5,2*w+5,!ctx->ink);
  else rect(ctx,x+dir*i,Y-w,1,2*w+1,ctx->ink);
 }
 line(ctx,x-dir*L,y-lean*L/2,x-dir*(L+2),y-lean*L/2-1,ctx->ink);
}
static void forest_gust(struct flan_panorama *ctx){
 int left=act_left(ctx),w=ctx->stage;
 EACH_ACT(ctx,0,a,t){
  int dir=a->seed&1?-1:1;
  for(int k=0;k<(w==136?18:11);++k){
   unsigned n=noise(a->seed*31u+k);int age=t-(int)(n%1100);
   if(age<0||age>=1900)continue;
   int x=left+(dir>0?-8:w+8)+dir*age*(w+20)/1900,y=34+(int)(n>>9)%72+age*age/90000+wave(age/5+k*40,6);
   int turn=(age/110+k)&3;
   forest_leaf(ctx,x,y,turn,dir);
  }
 }
}
/* One corner of a silhouette doubled in size, with its staircase smoothed. */
static bool act_double(const uint8_t *mask,int w,int h,int i,int j){
 #define AT(X,Y) ((X)>=0&&(X)<w&&(Y)>=0&&(Y)<h&&fd_bit(mask,(Y)*w+(X)))
 int x=i/2,y=j/2,dx=i&1?1:-1,dy=j&1?1:-1;bool side=AT(x+dx,y),end=AT(x,y+dy);
 return side==end&&AT(x-dx,y)!=side&&AT(x,y-dy)!=side?side:AT(x,y);
 #undef AT
}
/* How much of the stag is there at a height over its feet: it gathers from the ground up and leaves
 * the same way. */
static int stag_there(int t,int high){
 return fd_clamp((linear(t,100,1500)*2-high)/8,0,16)-fd_clamp((linear(t,5800,1700)*2-(128-high))/8,0,16);
}
static void stag_horn(struct flan_panorama *ctx,int t,int feet,int x,int y,int X,int Y,int wide,int tone){
 int dx=X-x,dy=Y-y,n=abs(dx)>abs(dy)?abs(dx):abs(dy);
 for(int i=0;i<=n;++i)for(int d=-wide;d<=1+wide;++d){
  int px=x+(2*dx*i+n)/(2*n)+d,py=y-(2*-dy*i+n)/(2*n);
  if(bayer[py&3][px&3]<stag_there(t,fd_clamp((feet-py)*2,0,128)))dot(ctx,px,py,tone);
 }
}
/* The old stag of the wood stands in the clearing for a moment, twice the size of the deer by the
 * water and dark against the light behind the trees. The great trunk stays in front of it. */
static void forest_stag(struct flan_panorama *ctx){
 int t;act(ctx,1,&t);if(t<0)return;
 /* Alone, the left panel sees it come out from behind the trunk, head and all. */
 int x=ctx->stage==136?66:ctx->ox<40?ctx->ox+37:92,feet=109;
 /* It grazes, lifts its head to look at us, and goes back to the grass. The horns go with the head. */
 int pose=t<2000||t>=5650?6+(t/450&1):t<2300||t>=5350?5:4;bool up=pose==4;
 static const int8_t horns[3][5][4]={
  {{1,-1,-3,-5},{-3,-5,-1,-12},{-1,-12,-2,-18},{-3,-5,-9,-8},{-1,-12,5,-16}},
  {{0,0,3,-6},{3,-6,10,-11},{10,-11,17,-11},{9,-11,9,-17},{3,-6,1,-12}},
  {{0,0,6,-5},{6,-5,14,-6},{14,-6,20,-2},{6,-5,6,-11},{14,-6,16,-12}}};
 static const uint8_t brow[3][2]={{49,1},{53,27},{54,40}};
 const int8_t (*horn)[4]=horns[pose<6?pose-4:2];int hx=x-32+brow[pose<6?pose-4:2][0],hy=feet-64+brow[pose<6?pose-4:2][1];
 for(int pass=0;pass<2;++pass){
  for(int j=0;j<DEER_H*2-2;++j)for(int i=0;i<DEER_W*2;++i){
   if(!act_double(deer_poses[pose]+DEER_N,DEER_W,DEER_H,i,j))continue;
   int level=stag_there(t,(DEER_H*2-j)*2),X=x-32+i,Y=feet-64+j;if(X<27+abs(Y-80)/5||bayer[Y&3][X&3]>=level)continue;
   if(!pass){for(int d=-2;d<=2;++d){dot(ctx,X+d,Y,!ctx->ink);dot(ctx,X,Y+d,!ctx->ink);}continue;}
   dot(ctx,X,Y,ctx->ink);
  }
  for(int d=0;d<2;++d)for(unsigned k=0;k<5;++k){
   int ox=hx+d*(up?7:-5),oy=hy-(up?0:d),s=up&&d?-1:1;
   stag_horn(ctx,t,feet,ox+s*horn[k][0],oy+horn[k][1],ox+s*horn[k][2],oy+horn[k][3],pass?0:2,pass?ctx->ink:!ctx->ink);
  }
 }
 if(up&&!(t>3700&&t<3900))rect(ctx,hx+6,feet-57,2,2,!ctx->ink);
}
/* A tawny owl glides in, sits on a real branch, looks about and leaves. */
static void forest_owl(struct flan_panorama *ctx){
 int t;act(ctx,2,&t);if(t<0)return;
 int near=ctx->stage==136||ctx->ox<40,px=near?44:86,py=near?57:50,far=ctx->stage==136?118:near?50:62;
 if(t>=1700&&t<5300){
  int frame=t<2500?0:t<3300?1:t<3900?0:t<4200?2:t<4700?0:1;
  int crouch=t>5050||t<1850;
  act_stamp(ctx,OWL_SITS(frame),px,py-20+crouch,t>=4700?-1:1,2);
  return;
 }
 int in=t<1700,q=in?1700-t:t-5300,span=1700;
 int s=q*q/span*256/span;s=(s+q*256/span)/2;
 int x=px+far*s/256,y=py-11-(in?wave(q*128/span,-14):s*40/256)+wave(q*128/span,in?4:10);
 int beat=in?(q<350?0:q<900?1:(q/150)%3):(q/120)%3;
 act_stamp(ctx,OWL_FLIES(beat),x,y,in?-1:1,2);
}

/* Express. The other train, a stone's throw away. Dark cars, lit windows. */
static void express_passing(struct flan_panorama *ctx){
 EACH_ACT(ctx,0,a,t){
  int w=ctx->stage,cars=w==136?4:3,car=92,x0=w+6-t*(w+cars*car+12)/2300;
  for(int x=ctx->ox;x<ctx->ox+68;++x){
   int u=x-x0;if(u<0||u>=cars*car)continue;
   int k=u%car,nose=u<16?(16-u)*(16-u)/14:0,top=62+nose,gap=k>car-4;
   for(int y=top;y<134;++y){
    int c=0;
    if(gap)c=y<72||y>124?-1:0;
    else if(y==top+1||y==108||y==110)c=1;
    else if(y>=76&&y<96&&k>7&&k<car-9){int v=(k-8)%17;c=v<13&&!(v==0||v==12)&&y<95;
     /* Someone is looking back at us from a few of them. */
     if(c&&noise((unsigned)(u/car*31+(k-8)/17+a->seed))%3==0){int h=v-6;if(h*h+(y-86)*(y-86)<9||(y>89&&abs(h)<5))c=0;}}
    else if(y>=126)c=(k%31<9&&(k%31-4)*(k%31-4)+(y-129)*(y-129)<17)?((k%31-4)*(k%31-4)+(y-129)*(y-129)<5):y>131&&((x+y)&1);
    if(c>=0)dot(ctx,x,y,c);
   }
  }
 }
}
/* A tunnel swallows the window: only its lamps and our own lit cabin in the glass. */
static void express_tunnel(struct flan_panorama *ctx){
 int t;act(ctx,1,&t);if(t<0)return;
 int w=ctx->stage,from=w-linear(t,0,420)*(w+14)/256,to=w-linear(t,4100,420)*(w+14)/256+14;
 for(int x=ctx->ox;x<ctx->ox+68;++x){
  if(x<from||x>=(t>=4100?to:200))continue;
  /* The portal has a thickness of dressed stone. */
  int edge=x-from<10?x-from:t>=4100&&to-x<=10?to-x:10;
  for(int y=31;y<135;++y){
   int c=edge<10?(y%9<1||(edge+(y/9&1)*5)%10==0?0:1):0;
   if(edge>=10){
    /* The wall slides by: lamps, the cable sagging between its brackets, the sleepers' ledge. */
    int u=mod(x+t*11/60,88),sag=(u-44)*(u-44)/176,cable=90-sag;
    int lamp=u<30,core=(y==52||y==53)||(u>3&&u<26&&y>=50&&y<56);
    if(lamp&&core)c=1;
    else if(y>44&&y<74&&abs(u-15)<(y<56?20:22-(y-56)/2))c=bayer[y&3][x&3]<(y<60?6:3);
    if(y==cable||y==cable+1||y==cable+5)c=1;
    if(u<4&&y>=76&&y<100)c=1;
    if(y==118||(y>118&&y<123&&u%22<3))c=1;
    else if(y>123)c=((x+t*11/60)&7)<3&&(y&3)==0;
   }
   dot(ctx,x,y,c);
  }
 }
}
/* A shower. It slants past outside while drops gather on the pane, grow heavy and run back. */
static void express_rain(struct flan_panorama *ctx){
 int t;act(ctx,2,&t);if(t<0)return;
 int pour=linear(t,0,700)-linear(t,4200,1500);
 for(int k=0;k<46;++k){
  if(k*256>=46*pour)continue;
  unsigned n=noise(k*5u+77u);int fall=(int)(n>>7)%104+t*(150+(int)(n%60))/1000;
  int turn=fall/104,y=31+fall%104,x=mod((int)(noise(k*13u+(unsigned)turn)%150)-(fall%104)/3,136);
  line(ctx,x,y,x-2,y+6,ctx->ink);
 }
 for(int pane=0;pane<2;++pane)for(int k=0;k<20;++k){
  unsigned n=noise(k*7u+pane*131u+5u);int age=t-200-(int)(n%3000);
  int x=6+(int)(n>>8)%56+pane*68,y=36+(int)(n>>15)%84;
  if(age<0)continue;
  int run=k%2?0:age-700-(int)(n>>22)%1500,r=age<250?1:k%2?2:3;
  if(run>0){
   int go=run*run/26000+run/40,X=x-go/3,Y=y+go,from=fd_clamp(go-34,0,200);
   /* The trail it wipes clean breaks into beads before it dries. */
   for(int i=from;i<go;++i)if(go-i<16||i%5<2){int tx=x-i/3,ty=y+i;if(ty<134&&tx>pane*68+2){dot(ctx,tx-1,ty,!ctx->ink);dot(ctx,tx+1,ty,!ctx->ink);dot(ctx,tx,ty,ctx->ink);}}
   if(X<pane*68+5||Y>129)continue;
   x=X;y=Y;
  }else if(k%2&&age>3400)continue;
  oval(ctx,x,y,r+1,r+2,0);oval(ctx,x,y,r,r+1,16);
  if(r>1){oval(ctx,x,y,r-1,r,0);dot(ctx,x+1,y+r-1,ctx->ink);}
 }
}

/* Abyss. Something brushes the plankton and the light runs outwards. */
static void abyss_glow(struct flan_panorama *ctx,int cam){
 EACH_ACT(ctx,0,a,t){
  int w=ctx->stage,cx=w/4+(int)(a->seed%64)*w/128,cy=62+a->seed%53,r=t*9/190;
  for(int k=0;k<(w==136?210:110);++k){
   unsigned n=noise(k*3u+a->seed*17u+611u);int x=(int)(n%(unsigned)w),y=28+mod((int)(n>>10)-cam,131);
   int d=root_i((x-cx)*(x-cx)+(y-cy)*(y-cy)),lag=r-d;
   if(lag<0||lag>58)continue;
   if(lag>38&&(k&1))continue;
   if(lag<17){line(ctx,x-1,y,x+1,y,ctx->ink);line(ctx,x,y-1,x,y+1,ctx->ink);
    if(lag<11&&k%3!=1){line(ctx,x-2,y,x+2,y,ctx->ink);line(ctx,x,y-2,x,y+2,ctx->ink);}}
   else dot(ctx,x,y,ctx->ink);
  }
 }
}
/* What looked like more darkness opens an eye. */
static void abyss_eye(struct flan_panorama *ctx){
 const struct flan_act *a;int t;a=act(ctx,1,&t);if(t<0)return;
 int cx=ctx->stage==136?(a->seed&1?100:36):34,cy=88,rx=28,ry=21;
 int open=eased(t,350,900)-(eased(t,3500,160)-eased(t,3720,220))-eased(t,5500,800);
 int shown=linear(t,0,700)-linear(t,5900,700);
 /* Folds of skin come out of the dark first and go back last. */
 for(int k=1;k<=3;++k)for(int i=-rx-k*3;i<=rx+k*3;++i){
  int W=rx+k*3,h=(ry+k*5)*root_i(W*W-i*i)/W;
  if(bayer[k&3][i&3]*256>=shown*(19-k*4))continue;
  dot(ctx,cx+i,cy-h*3/4-k,ctx->ink);dot(ctx,cx+i,cy+h*2/3+k,ctx->ink);
 }
 int gx=t<1700?0:t<2500?-9*eased(t,1700,300)/256:t<3500?-9+18*eased(t,2500,420)/256:9-9*eased(t,3750,400)/256;
 int gy=t<1700?0:2;
 int slit=4+fd_clamp(abs(t-4300)/260,0,5);
 for(int i=-rx;i<=rx;++i){
  int full=ry*(rx*rx-i*i)/(rx*rx),h=full*open/256;
  for(int j=-h-2;j<=h+2;++j){
   int X=cx+i,Y=cy+j;
   if(abs(j)>=h){dot(ctx,X,Y,abs(j)<=h+1&&full>0?ctx->ink:!ctx->ink);continue;}
   int dx=i-gx,dy=j-gy,d=dx*dx+dy*dy;
   if(d<17*17){
    /* A bright iris with a horizontal slit, as octopuses have. */
    int pupil=dx*dx*slit*slit+dy*dy*13*13<13*13*slit*slit;
    int glint=(dx+6)*(dx+6)+(dy+7)*(dy+7)<7;
    if(glint)dot(ctx,X,Y,1);
    else if(pupil)dot(ctx,X,Y,0);
    else if(d>15*15)dot(ctx,X,Y,0);
    else dot(ctx,X,Y,!(d>6*6&&(dx*5+dy*9+(d>>4))%7==0));
   }else shade(ctx,X,Y,ctx->ink?3:2);
  }
 }
}
/* A research submarine looks for the bottom. Its lamp finds what the dark was hiding. */
static void abyss_submarine(struct flan_panorama *ctx,uint32_t clock){
 int t;const struct flan_act *a=act(ctx,2,&t);if(t<0)return;
 int w=ctx->stage,dir=a->seed&1?-1:1,x=dir>0?-26+t*(w+92)/9000:w+26-t*(w+92)/9000,y=54+t/330+wave(t/23,2);
 int aim=18+wave(t/17,9),reach=26+eased(t,0,900)*48/256;   /* the light comes in ahead of the hull */
 for(int px=ctx->ox;px<ctx->ox+68;++px){
  int far=dir*(px-x)-15;if(far<0||far>reach)continue;
  int mid=y+4+far*aim/64,half=3+far*3/8;
  for(int py=mid-half;py<=mid+half;++py){
   int edge=half-abs(py-mid),level=far<30?5:far<52?3:2;
   if(edge<2)level=1;
   /* Inside the cone the marine snow shines; the rest is faint haze. */
   if(bayer[py&3][px&3]<level||noise((unsigned)(px*57+(py+(int)clock/90)*131))%31==0)dot(ctx,px,py,ctx->ink);
  }
 }
 for(int pass=0;pass<2;++pass){int g=pass?0:1,c=pass?ctx->ink:!ctx->ink;
  oval(ctx,x,y,15+g,7+g,c==ctx->ink?16:0);
  rect(ctx,x-6*dir-4-g,y-12-g,9+2*g,7+g,c);rect(ctx,x-6*dir-(dir>0)-g,y-16-g,2+2*g,5,c);
  rect(ctx,dir>0?x-20-g:x+14-g,y-5-g,7+2*g,11+2*g,c);
  rect(ctx,x-9-g,y+8,18+2*g,2+g,c);
 }
 for(int k=-1;k<=1;++k){oval(ctx,x+dir*(k*8+2),y-1,2,2,0);dot(ctx,x+dir*(k*8+2),y-1,ctx->ink);}
 rect(ctx,x+dir*13-1,y+2,3,4,!ctx->ink);rect(ctx,x+dir*14-1,y+3,3,2,ctx->ink);
 int blade=1+(t/90%3)*2;line(ctx,x-dir*22,y-blade,x-dir*22,y+blade,ctx->ink);
 for(int k=0;k<6;++k){int age=(t+k*260)%1560,bx=x-dir*(25+age/60),by=y-age/46;if(t-age<0)continue;
  if(age<700)dot(ctx,bx,by,ctx->ink);else{ring(ctx,bx,by,1+(k&1),1+(k&1),ctx->ink);}}
}

/* Canals. Shells from a barge behind the bridge, and their light broken up on the water. */
static void canal_shells(struct flan_panorama *ctx){
 int left=act_left(ctx),w=ctx->stage;
 EACH_ACT(ctx,0,a,t)for(int k=0;k<3;++k){
  unsigned n=noise(a->seed*5u+k);int lead=k*620,x=left+20+mod((int)(a->seed*37u)+k*(w==136?43:19),w-40),y=50+(int)(n>>8)%10;
  int age=t-lead-420,size=19+(int)(n>>16)%6;
  act_climb(ctx,x,124,y,t-lead,420);
  if(age>=0&&age<1300)for(int j=0;j<34;j+=2){
   int half=(age<300?3+age/40:10-age/160)*(40-j)/40+(j&2),X=x+wave((int)ctx->wall/60+j*23,3);
   if(half>0&&noise(j*7u+age/130)&3){rect(ctx,X-half-1,97+j,2*half+3,1,!ctx->ink);line(ctx,X-half,96+j,X+half,96+j,ctx->ink);}
  }
  act_shell(ctx,x,y,age,size,n>>20,true);
 }
}
/* Paper lanterns let go from the quay, small flames climbing over the roofs. */
static void canal_lanterns(struct flan_panorama *ctx){
 int t;const struct flan_act *a=act(ctx,1,&t);if(t<0)return;
 int left=act_left(ctx),w=ctx->stage,count=w==136?9:5;
 for(int k=0;k<count;++k){
  unsigned n=noise(a->seed+k*11u);int age=t-k*320-(int)(n%240);if(age<0)continue;
  int rise=age<900?age*age/46000:17+(age-900)*19/900+(age-900)*(age-900)/900000;
  int y=136-rise,x=left+9+k*(w-18)/(count-1>0?count-1:1)+wave(age/26+k*61,3)+age/1100;
  if(y<22)continue;
  int r=fd_clamp(6-rise/34,3,6),h=r+2;
  /* Its reflection follows straight below until it clears the houses. */
  if(y<128&&y>60)for(int j=0;j<14;j+=2)if((j/2+t/170+k)%4)line(ctx,x-1-(j&2)/2,97+(128-y)/3+j,x+1,97+(128-y)/3+j,ctx->ink);
  for(int j=-h;j<=h;++j){int half=j<-h+2?r-2:j>h-2?r-2:r-(j>0);
   rect(ctx,x-half-1,y+j,2*half+3,1,!ctx->ink);rect(ctx,x-half,y+j,2*half+1,1,ctx->ink);}
  rect(ctx,x-r+2,y+h,2*r-3,1,ctx->ink);
  /* The flame is the one bright spot by night and the one window by day. */
  if(ctx->ink){rect(ctx,x-r+2,y-h+2,1,2*h-4,!ctx->ink);if(r>4)rect(ctx,x+r-2,y-h+2,1,2*h-4,!ctx->ink);
   if((t/140+k)%3)dot(ctx,x,y+h-2,!ctx->ink);}
  else{rect(ctx,x-r+2,y-h+3,2*r-3,2*h-5,!ctx->ink);rect(ctx,x-1,y+h-5+(t/140+k)%2,2,3,ctx->ink);}
 }
}
/* A pigeon on the wing: up, level, down, level. */
static void act_bird(struct flan_panorama *ctx,int x,int y,int beat,int dir){
 static const int8_t wing[4]={-4,-1,3,-1};int v=wing[beat&3];
 for(int pass=0;pass<2;++pass){int c=pass?ctx->ink:!ctx->ink,g=pass?0:1;
  rect(ctx,x-3-g,y-g,7+2*g,2+2*g,c);dot(ctx,x+dir*4,y-(pass?0:1),c);
  for(int e=-g;e<=1+g;++e)line(ctx,x-1+e,y,x-1-dir*2+e,y+v,c);
 }
}
/* The clock strikes three and the pigeons of the tower go round once before coming back. */
static void canal_bells(struct flan_panorama *ctx){
 int t;act(ctx,2,&t);if(t<0)return;
 for(int k=0;k<3;++k){int age=t-k*820;if(age<0||age>=900)continue;
  for(int r=0;r<3;++r){int d=6+age/34-r*5;if(d<6||d>30)continue;
   for(int s=-1;s<=1;s+=2)for(int i=-9;i<=9;++i)if(age<500||(i&1))dot(ctx,40+s*(d+6-i*i/14),53+i*d/14,ctx->ink);}
 }
 for(int k=0;k<11;++k){
  unsigned n=noise(k+345);int age=t-180-(int)(n%500);if(age<0||age>=5900)continue;
  int out=eased(age,0,1500)-eased(age,4300,1500),turn=age/13+(int)(n>>10)%52;
  int x=40+wave(turn+64,(44+(int)(n>>4)%22)*out/256),y=50-out*8/256+wave(turn,(9+(int)(n>>16)%7)*out/256)+(int)(n>>20)%5-2;
  if(age>5600)continue;
  act_bird(ctx,x,y,age/95+k,fd_sin((uint8_t)turn)>0?-1:1);
 }
}

/* Paradise. The bay is always dark, so whatever comes out of it is drawn in white on black. */
static int paradise_shore(int x);
static int paradise_bay(const struct flan_panorama *ctx,int pair){return ctx->stage==136?pair:ctx->ox<34?52:100;}
static void bay_splash(struct flan_panorama *ctx,int x,int y,int age,int size){
 if(age<0||age>=1100)return;
 for(int k=0;k<size*2;++k){unsigned n=noise(k+513u);int vx=(int)(n%33)-16,vy=12+(int)(n>>6)%14;
  int X=x+vx*age*size/26000,Y=y-vy*age*size/11000+age*age/11000;if(Y>=y)continue;
  dot(ctx,X,Y,1);if(age<600){dot(ctx,X+1,Y,1);dot(ctx,X,Y+1,1);}}
 for(int k=0;k<2;++k){int r=age*size/300-k*5;if(r>2&&(k==0||age<700))for(int a=0;a<256;a+=age<600?3:9)dot(ctx,x+wave(a,r),y+wave(a+64,r/4+1),1);}
}
static void bay_bird(struct flan_panorama *ctx,const uint32_t *art,int w,int h,int x,int y,int dir){
 /* Ink over the sky, white over the water. */
 int ink=ctx->ink;if(y+h/2>80)ctx->ink=1;
 act_stamp(ctx,art,w,h,x,y,dir,1);ctx->ink=ink;
}
/* Pelicans come in over the bay in file; the one that sees a fish folds up and drops on it. */
static void bay_pelicans(struct flan_panorama *ctx){
 int left=act_left(ctx),w=ctx->stage;
 EACH_ACT(ctx,0,a,t){
  int dir=a->seed&1?-1:1,hunter=1,bx=paradise_bay(ctx,a->seed&2?98:58);
  for(int k=0;k<3;++k){
   int u=t-k*260,x=left+(dir>0?-14:w+14)+dir*u*(w+60)/2900,y=50+k*5+wave(u/11+k*30,3);
   if(k==hunter){
    /* It leaves the file just above its fish. */
    int when=(dir>0?bx-left+14:left+w+14-bx)*2900/(w+60),fall=u-when;
    if(fall>=0&&fall<460){int q=fall*256/460;act_stamp(ctx,PELICAN_DIVE(0),bx+dir*2*q/256,y+q*q*(96-y)/65536,dir,1);continue;}
    bay_splash(ctx,bx,104,fall-430,9);
    if(fall>=460){
     /* It bobs up, swallows and takes off again. */
     int rest=fall-900;if(rest<0)continue;
     int fly=fd_clamp(rest-500,0,4000),X=bx+dir*(fly*fly/26000),Y=95-fly/22+bob_pixel(rest/3);
     if(Y<36)continue;
     bay_bird(ctx,PELICAN(rest<500?0:(rest/120)&1),X,Y,dir);continue;
    }
   }
   if(u<0)continue;
   act_stamp(ctx,PELICAN((u/520+k)%3==0&&u%520<360?(u/120)&1:0),x,y,dir,1);
  }
 }
}
/* A humpback: the water swells, it stands up out of the bay, rolls over and falls on its back. */
static void bay_whale(struct flan_panorama *ctx){
 int t;const struct flan_act *a=act(ctx,1,&t);if(t<0)return;
 int cx=paradise_bay(ctx,a->seed&1?98:66),dir=a->seed&2?-1:1,sea=108,saved=ctx->ink,limit=ctx->art_bottom;
 ctx->ink=1;
 if(t<1100){ /* bubbles close in on a circle */
  for(int k=0;k<14;++k)if(t>k*55){int b=k*18,r=15-t/140;dot(ctx,cx+wave(b,r+3),sea+wave(b+64,r/3+1),1);if((t/90+k)%3)dot(ctx,cx+wave(b,r+3)+1,sea+wave(b+64,r/3+1),1);}
 }
 int u=t-900;
 if(u>=0&&u<2300){
  /* Tail at the origin, snout at 46; seen from its side. */
  static const int8_t body[][2]={{-12,-4},{2,-8},{9,-12},{13,-9},{26,-9},{38,-6},{48,-3},{51,0},{46,3},{42,9},{32,12},{18,11},{4,8},{-12,4}};
  int rise=u<1100?256-(1100-u)*(1100-u)/4727:256-(u-1100)*(u-1100)/5625,angle=-62+(u<700?0:(u-700)*74/1600);
  int x0=cx-dir*14+dir*u*10/2300,y0=sea+34-rise*36/256,s=fd_sin(angle),c=fd_sin(angle+64);
  #define WX(X,Y) (x0+dir*((X)*c-(Y)*s)/256)
  #define WY(X,Y) (y0+((X)*s+(Y)*c)/256)
  ctx->art_bottom=sea;
  int pts[28];
  for(int pass=0;pass<2;++pass){
   for(int i=0;i<14;++i){int X=body[i][0],Y=body[i][1];pts[2*i]=WX(X,Y);pts[2*i+1]=WY(X,Y);}
   if(!pass){for(int i=0;i<14;++i)for(int e=0;e<4;++e){static const int8_t o[4][2]={{2,0},{-2,0},{0,2},{0,-2}};int j=(i+1)%14;line(ctx,pts[2*i]+o[e][0],pts[2*i+1]+o[e][1],pts[2*j]+o[e][0],pts[2*j+1]+o[e][1],0);}}
   else{poly(ctx,pts,14,16);
    /* The mouth line, the throat pleats under it, the eye and the long knuckled flipper. */
    line(ctx,WX(49,0),WY(49,0),WX(32,2),WY(32,2),0);line(ctx,WX(32,2),WY(32,2),WX(29,5),WY(29,5),0);
    for(int g=0;g<3;++g)line(ctx,WX(8+g*3,4+g*2),WY(8+g*3,4+g*2),WX(43-g*3,4+g*2),WY(43-g*3,4+g*2),0);
    oval(ctx,WX(28,0),WY(28,0),1,1,0);
    int swing=wave(u/7,6),fx=WX(6,24+swing),fy=WY(6,24+swing),kx=WX(20,17),ky=WY(20,17),bx=WX(24,6),by=WY(24,6);
    for(int e=-3;e<=3;++e){line(ctx,bx+e,by,kx+e,ky,abs(e)<3);line(ctx,kx+e,ky,fx+e/2,fy,abs(e)<3);}
   }
  }
  ctx->art_bottom=limit;
  #undef WX
  #undef WY
 }
 bay_splash(ctx,cx,sea,t-900,14);bay_splash(ctx,cx-dir*6,sea,t-1250,12);bay_splash(ctx,cx+dir*16,sea,t-2700,22);bay_splash(ctx,cx+dir*4,sea,t-2850,18);
 int v=t-3900;
 if(v>=0&&v<1700){
  /* The flukes wave it goodbye. */
  int up=eased(v,0,600)-eased(v,1050,650),y=sea-up*17/256,x=cx+dir*14,bend=wave(v/6,2);
  ctx->art_bottom=sea;
  for(int pass=0;pass<2;++pass){int e=pass?0:2;
   for(int j=0;j<20;++j)rect(ctx,x-1-e-j/9,y+j,3+2*e+j/5,1,pass);
   for(int d=-1;d<=1;d+=2)for(int i=0;i<=13;++i){int h=4-abs(i-5)/3;rect(ctx,x+d*i-(e>0),y-2-i*i/34+bend*i/13-h/2-e/2,1+(e>0)*2,h+e,pass);}
  }
  dot(ctx,x,y-3,0);ctx->art_bottom=limit;
  for(int i=-9;i<=9;++i)if((i+v/90)&1)dot(ctx,x+i,sea,1);
 }
 ctx->ink=saved;
}
/* A nest opens and the hatchlings run for the sea, each at its own pace. */
static void bay_hatchlings(struct flan_panorama *ctx){
 int t;const struct flan_act *a=act(ctx,2,&t);if(t<0)return;
 /* Under the palm the beach is wide and they fan out over both halves. Alone, the right one only has its strip. */
 int wide=ctx->stage==136||ctx->ox<34,nest=ctx->stage==136?56:wide?38:112,ny=wide?139:150;
 int pile=linear(t,0,700)-linear(t,8300,900);
 for(int k=0;k<5;++k){
  unsigned n=noise(a->seed*3u+k);int start=350+k*720+(int)(n%200),age=t-start;if(age<0)continue;
  int lane=(k*2+(int)(a->seed&3))%5,tx=ctx->stage==136?26+lane*20:wide?8+lane*13:74+lane*14;
  int ty=paradise_shore(tx)+1,dir=tx<nest?-1:1,span=3000+(int)(n>>8)%1300,q=fd_clamp(age*256/span,0,256);
  /* Little rushes with a rest in between. */
  q=fd_clamp(q+wave(q*4,6),0,256);
  int x=nest+(tx-nest)*q/256+wave(q*3+k*40,2),y=ny+(ty-ny)*q/256;
  for(int i=0;i<q;i+=9)if(q-i>20&&t<6200+(int)(noise(i*7u+k)%2400)){int X=nest+(tx-nest)*i/256+wave(i*3+k*40,2),Y=ny+(ty-ny)*i/256;dot(ctx,X,Y+((i/9)&1)*3-1,ctx->ink);}
  if(q<256)act_stamp(ctx,TURTLE((age/140)&1),x,y-5,dir,2);
  else{int swim=age-span;if(swim<1500){int X=tx+dir*swim/110,Y=ty-4-swim/190;if((swim/160)%3){rect(ctx,X-1,Y,3,2,1);dot(ctx,X-3,Y+1,1);dot(ctx,X+3,Y+2,1);}}}
 }
 if(pile>0){int r=8*pile/256;for(int i=-r;i<=r;++i){int h=(r*r-i*i)/(r*3+1);rect(ctx,nest+i,ny+3-h,1,h+1,!ctx->ink);dot(ctx,nest+i,ny+3-h,ctx->ink);}
  if(r>4)oval(ctx,nest,ny+1,3,1,ctx->ink?0:16);}
}
