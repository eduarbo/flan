/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Street furniture and short stories. Each figure has a paper edge at
 * reading distance. One silhouette and one moving detail carry each beat. */
static void mx_step(struct mx_actor m,int x,int y,int w,int h){
 int c=m.ctx->ink;
 mx_box(&m,x,y,w,h,c);mx_box(&m,x+1,y+1,w-2,h-2,!c);
}
static void mx_birds(struct mx_actor m,int beat,int lift){
 int c=m.ctx->ink;
 for(int i=0;i<4;++i){
  int x=(i-2)*7+wave(beat*3+17*i,2),y=-2-(i&1)*2;
  if(lift>0){
   x+=lift*(2*i-3)/4;y-=lift+i*3;
   int flap=wave(beat*39+i*16,3);
   for(int d=-1;d<=1;d+=2)mx_line(&m,x,y,x+4*d,y-1+flap,c);
  }else{
   mx_oval(&m,x,y,2,1,c);mx_box(&m,x+1,y-3+((beat+i)&1),2,2,c);
  }
 }
}
static void mx_plaza(struct mx_actor m,int event,int beat,int side){
 int c=m.ctx->ink,b=!c;
 if(event==KIOSCO){
  /* Recessed rear posts, faceted shade and a foreshortened octagonal drum. */
  int offset=side*fd_clamp((m.q-5)/2,0,5);
  for(int i=-1;i<=1;i+=2){
   mx_box(&m,i*7-offset,-28,1,19,c);
   mx_line(&m,i*17,-11,i*7-offset,-14,c);
   mx_line(&m,i*7-offset,-14,0,-14,c);
  }
  for(int j=-19;j<=19;j++){
   int cut=fd_clamp(abs(j+offset)-10,0,10)/2;
   mx_box(&m,j,-8-cut,1,8,c);
   mx_box(&m,j,-7-cut,1,1,b);
   if(j%3==0)mx_box(&m,j,-12-cut,1,5,c);
   mx_box(&m,j,-13-cut,1,1,c);
  }
  for(int j=-2;j<=2;j++){
   int x=j*9-(abs(j)==1?offset:0);
   if(!j)continue;
   mx_box(&m,x-1,-29,2,22,c);
   for(int d=-1;d<=1;d+=2)mx_line(&m,x,-21,x+4*d,-26,c);
  }
  for(int i=0;i<=12;++i){
   int r=1+i*7/4;
   mx_box(&m,-r,i-41,2*r+1,1,c);
   if(i>2){
    int ridge=-r/2-offset*i/12;
    mx_box(&m,ridge,i-41,r/2,1,b);
    mx_box(&m,ridge+r,i-41,1,1,b);
   }
  }
  for(int x=-22;x<=22;x++){
   int cut=fd_clamp(abs(x+offset)-12,0,10)/4;
   mx_box(&m,x,-29-cut,1,4,c);
   mx_box(&m,x,-28-cut,1,1,b);
  }
  mx_box(&m,0,-46,1,6,c);mx_oval(&m,0,-46,2,2,c);
  for(int i=0;i<3;i++)mx_box(&m,-4-i-offset,-6+2*i,9+2*i,1,b);
 }else if(event==FUENTE){
  for(int y=0;y<2;++y){
   int r=y?8:16,h=y?-17:-6;
   mx_box(&m,-2,h,5,7,c);mx_oval(&m,0,h,r,4,c);mx_oval(&m,0,h-2,r-2,1,b);
   for(int d=-1;d<=1;d+=2)for(int j=1;j<=r;++j){
    int i=(beat+j)%r;
    if(j%4)mx_box(&m,d*i,h-3-i*(r-i)/5,1,2,c);
   }
  }
  mx_box(&m,-1,-27,3,9,c);mx_oval(&m,0,-28,2,2,c);
 }else{
  for(int y=-14;y<=-6;y+=4)mx_box(&m,-12,y,25,2,c);
  for(int d=-1;d<=1;d+=2)mx_box(&m,d*9,-14,2,14,c);
 }
}
static void mx_ball(struct mx_actor m,int x,int y){
 int c=m.ctx->ink;
 mx_oval(&m,x,y,5,5,c);mx_oval(&m,x,y,4,4,!c);mx_oval(&m,x,y,2,2,c);
 for(int d=-1;d<=1;d+=2)mx_line(&m,x,y,x+d*3,y-3,c);
 mx_line(&m,x,y,x,y+4,c);
}
static __attribute__((noinline)) void mx_futbol(struct alley *a,struct mx_actor m,int event,int beat,int side,int z){
 if(event==PORTERIA){
  /* A shot and a return. The keeper stays on the line and the player
   * is further upfield. The ball follows both depth and height. */
  int t=10-abs(beat%20-10),k=wave(beat*6,12);
  m.q=fd_clamp(a->f*256/z,0,m.q);
  if(m.q<3)return;
  m.x=alley_x(a,side*(MX_CENTRE+k),z);
  mx_person(m,0,beat);
  for(int i=-1;i<=1;i+=2)mx_line(&m,i*4,-15,i*8,-19,m.ctx->ink);
  int p=z-(58-5*t)*16;
  if(p>ANEAR){
   struct mx_actor ball={m.ctx,alley_x(a,side*(MX_CENTRE-19+(19+k)*t/10),p),
                        alley_y(a,5+t+t*(10-t)/3,p),fd_clamp(a->f*256/p,3,20),m.outline};
   mx_ball(ball,0,0);
  }
  int kick=z-58*16;
  if(kick>ANEAR){
   m.x=alley_x(a,side*(MX_CENTRE-29),kick);m.y=alley_y(a,0,kick);
   m.q=fd_clamp(a->f*256/kick,0,20);
   mx_person(m,0,beat);
   mx_box(&m,-4,-15,8,4,!m.ctx->ink);
   if(t<3)mx_line(&m,0,-7,8*side,-4,m.ctx->ink);
  }
 }else if(event==ENREDADO){
  /* Ball caught in a short section of the sideline mesh. */
  m.x=alley_x(a,side*AW,z);
  if(!m.outline){
   for(int i=-1;i<=1;i+=2){
    int u=z+i*14*16;if(u<ANEAR)u=ANEAR;
    int x=alley_x(a,side*AW,u);
    line(m.ctx,x,alley_y(a,0,u),x,alley_y(a,26,u),m.ctx->ink);
    for(int h=8;h<=26;h+=6)
     line(m.ctx,x,alley_y(a,h,u),m.x,alley_y(a,h-3,z),m.ctx->ink);
   }
  }
  m.y=alley_y(a,19,z);
  mx_ball(m,0,wave(beat*4,1));
 }else{
  mx_dog(m,-side,beat,0,-1);mx_ball(m,-side*14,-5);
 }
}
static void mx_palm(struct mx_actor m,int beat){
 int c=m.ctx->ink;
 for(int j=0;j<42;++j)mx_box(&m,j*j/240-3,-j,4-j/21,1,c);
 for(int d=-1;d<=1;d+=2)for(int j=0;j<3;++j){
  int x=5,y=-41;
  for(int i=1;i<=15;++i){
   int u=5+d*i*(5-j)/4+wave(beat*5+j*29,2)*i/15,v=-41+i*i/13-i*(1+j)/2;
   mx_line(&m,x,y,u,v,c);
   if(i<14)mx_line(&m,u,v,u-d,v+3-(i%3),c);
   x=u;y=v;
  }
 }
 mx_oval(&m,3,-39,2,3,c);mx_oval(&m,8,-38,2,2,c);
}
static void mx_willow(struct mx_actor m,int beat){
 int c=m.ctx->ink;
 mx_box(&m,-2,-42,4,42,c);
 for(int k=-2;k<=2;k++){
  int x=k*3+wave(beat*2,2),y=-43+abs(k)*5;
  mx_oval(&m,x,y,5,23,c);
  mx_line(&m,0,-8,x,y-7,!c);
  mx_line(&m,x,y,x+3,y-8,!c);
 }
}
/* Brim, elbow, reel and tip form one articulated silhouette. The float
 * stays at water level on a slack line, then rises with the catch. */
static void mx_angler(struct mx_actor m,int d,int beat,int reach){
 const int water=7;
 int c=m.ctx->ink,b=!c;
 int phase=beat%26,pull=fd_clamp(8-abs(phase-16),0,6);
 int lean=1-pull/2,arm=-12-pull/3;
 /* Braced back leg, bent front knee, rolled sleeve and a straw hat. */
 for(int i=0;i<3;i++){
  mx_line(&m,i-d*2,-7,i-d*5,-1,c);
  mx_line(&m,i,-7,d*4+i,-5,c);
  mx_line(&m,d*4+i,-5,d*4+i,-1,c);
 }
 mx_box(&m,-4*d-2,-2,6,2,c);mx_box(&m,5*d-2,-2,6,2,c);
 mx_oval(&m,0,-11,5,6,c);mx_box(&m,-4,-10,8,4,c);
 mx_box(&m,-3,-15,5,6,b);mx_box(&m,-3,-11,5,2,c);
 int head=d*lean;
 mx_oval(&m,head,-19,4,4,c);
 mx_box(&m,head-2,-21,5,4,b);
 mx_box(&m,head+2*d,-20,1,1,c);
 mx_box(&m,head+4*d-1,-19,3,2,c);
 mx_box(&m,head-3,-25,7,4,c);mx_box(&m,head-2,-26,5,1,c);
 mx_box(&m,head-2,-23,5,1,b);mx_box(&m,head-7,-22,15,2,c);
 for(int j=0;j<2;j++){
  mx_line(&m,0,-15+j,d*4,arm+1+j,c);mx_line(&m,d*4,arm+1+j,d*8,arm+j,c);
 }
 mx_line(&m,0,-14,d*3,arm+1,b);mx_oval(&m,6*d,arm+2,1,1,c);
 int tx=reach-4-pull,ty=-27-pull*2+wave(beat*13,1);
 int bend=(tx+8)/2;
 mx_line(&m,4*d,arm+3,bend*d,ty+4,c);mx_line(&m,bend*d,ty+4,tx*d,ty,c);
 int fx=reach-pull,fy=water-pull*2+wave(beat*24,1);
 mx_line(&m,tx*d,ty,fx*d,fy,c);
 mx_box(&m,fx*d-1,fy-1,3,2,c);
 if(pull>=3){
  mx_oval(&m,fx*d,fy+3,2,3,c);mx_box(&m,fx*d,fy+2,1,1,b);
  for(int i=-1;i<=1;i+=2)mx_line(&m,fx*d,fy+5,fx*d+i*2,fy+7,c);
 }
 int r=2+phase%5;
 mx_line(&m,reach*d-r,water+1,reach*d+r,water+1,c);
 mx_line(&m,reach*d-2,water+3,reach*d+2,water+3,c);
}
static void mx_pier(struct alley *a,struct mx_lot lot,int z,int beat){
 if(z<=16*16||z>210*16)return;
 int d=lot.side,q=fd_clamp((a->f==85?1920:1610)*16/(z+36*16),0,(210*16-z)/90);
 if(!q)return;
 for(int edge=1;edge>=0;--edge){
  struct mx_actor m={a->ctx,alley_x(a,d*46,z),alley_y(a,5,z),q,edge};
  int c=m.ctx->ink;
  for(int i=-1;i<=1;i+=2){
   mx_box(&m,i*10-1,-1,3,10,c);
   mx_line(&m,i*13,9,i*8,9,c);
  }
  for(int i=0;i<=3;i++){
   mx_line(&m,-13*d,i,-7*d,i-4,c);
   mx_line(&m,-7*d,i-4,9*d,i-4,c);
  }
  mx_box(&m,-13,0,27,4,c);mx_box(&m,-12,1,25,1,!c);
  mx_line(&m,-11*d,-6,-10*d,-8,c);mx_line(&m,-10*d,-8,-8*d,-6,c);
  mx_step(m,-10*d-3,-6,7,6);
  mx_angler(m,d,beat,24);
 }
}
static void mx_launch(struct mx_actor m,bool canal,int beat){
 int c=m.ctx->ink;
 if(canal){
  /* A low flat punt. Marigold arch above a striped canopy, pole aft. */
  for(int i=0;i<5;i++)mx_line(&m,-22+i,-5+i,22-i,-5+i,c);
  mx_line(&m,-18,-4,18,-4,!c);
  for(int i=-10;i<=14;i+=8)mx_box(&m,i,-19,2,14,c);
  mx_box(&m,-12,-22,30,5,c);mx_line(&m,-13,-22,18,-22,c);
  for(int i=-10;i<18;i+=5)mx_box(&m,i,-20,2,3,!c);
  mx_box(&m,-6,-9,20,3,c);mx_box(&m,-5,-11,4,2,c);mx_box(&m,7,-11,4,2,c);
  for(int i=-10;i<=10;++i){
   int y=-22-root_i(100-i*i);
   mx_line(&m,3+i,y,3+i,y+3,c);
  }
  for(int i=-2;i<=2;i++){
   int x=i*5+3,y=-32+i*i*2;
   mx_box(&m,x-1,y-3,3,7,c);mx_box(&m,x-3,y-1,7,3,c);
   mx_box(&m,x-1,y-1,2,2,!c);
  }
  int hand=-20+wave(beat*7,2);
  mx_box(&m,-18,-14,4,9,c);mx_oval(&m,-16,-17,2,2,c);
  mx_box(&m,-18,-21,4,2,c);mx_line(&m,-21,-19,-12,-19,c);
  mx_line(&m,-16,-13,hand,-14,c);mx_line(&m,hand+3,-24,hand-5,3,c);
 }else{
  /* A fishing panga. Raised bow, outboard, fish crate and a low wake. */
  for(int i=0;i<6;i++)mx_line(&m,-17+i/3,-6+i,20-i,-6+i,c);
  for(int i=0;i<5;i++)mx_line(&m,9+i*3,-6-i,20+i,-6-i,c);
  mx_line(&m,-16,-4,15,-4,!c);mx_line(&m,15,-4,21,-8,!c);
  mx_box(&m,-23,-10,6,7,c);mx_box(&m,-22,-8,4,2,!c);
  mx_box(&m,-21,-4,2,6,c);
  mx_step(m,-15,-11,9,5);
  m.y-=6*m.q/16;
  mx_angler(m,1,beat,33);
  m.y+=6*m.q/16;
  for(int i=0;i<3;++i){
   int x=-24-(beat+3*i)%8;
   mx_line(&m,x,-i-1,x+4,-i+1,c);
  }
 }
 for(int k=0;k<3;++k){
  int x=wave(beat*9+23*k,3)-16+k*10;
  mx_line(&m,x,1+(k&1),x+8,1+(k&1),c);
 }
}
static void mx_boat(struct alley *a,struct mx_lot l,int z0,int beat){
 /* Project a more distant lane of water than the foreground promenade.
  * Hold the hull in profile before it slides out through the edge. */
 int t=200-z0/16;
 if(t<0||t>=264)return;
 /* The prow points right. On the opposite shore we meet the craft
  * at close range and watch it recede rather than backing it up. */
 if(l.side<0)t=263-t;
 int wide=a->f==85,w=wide?136:68;
 int q=fd_clamp(1+t/4,1,wide?16:12);
 int u=fd_clamp(t-60,0,108),exit=fd_clamp(t-168,0,96);
 int x=(wide?43:28)-(wide?15:9)*u/108-exit*(wide?74:55)/96;
 if(l.side>0)x=w-x;
 /* Reserve a few more columns for the line beyond the bow. */
 if(l.event==LANCHA)x-=q/2;
 int y=a->cy+q/2+bob_pixel(beat*11);
 if(q<3){
  line(a->ctx,x-q*2,y,x+q*2,y,a->ctx->ink);return;
 }
 for(int edge=1;edge>=0;--edge){
  struct mx_actor m={a->ctx,x,y,q,edge};
  mx_launch(m,l.event==TRAJINERA,beat);
 }
}
/* One workshop, three silhouettes. Keep tires or blocks on the same floor. */
static void mx_workshop(struct mx_actor m,int event,int beat){
 int c=m.ctx->ink,b=!c;
 if(event==VOCHO){
  mx_oval(&m,1,-12,14,11,c);mx_oval(&m,0,-12,12,9,b);
  mx_box(&m,-1,-21,2,10,c);
  mx_oval(&m,-12,-9,9,6,c);mx_oval(&m,12,-9,8,6,c);
  mx_box(&m,-18,-13,36,10,c);mx_box(&m,-17,-10,34,1,b);
  mx_box(&m,-21,-10,3,3,b);mx_box(&m,-22,-6,6,2,c);
  for(int d=-1;d<=1;d+=2){
   mx_step(m,11*d-4,-5,9,5);mx_wheel(m,11*d,-7,3);
   mx_line(&m,d*2,-3,d*(5+(beat&1)),0,c);
   mx_box(&m,d*5-1,-2,3,2,c);
  }
  return;
 }
 if(event==MOTOR){
  /* Pickup with its bonnet up. A mechanic leans into the engine bay. */
  mx_box(&m,-20,-13,41,9,c);mx_step(m,-1,-23,13,12);
  mx_box(&m,0,-22,2,10,c);mx_box(&m,12,-15,9,2,c);
  mx_line(&m,-5,-13,-11,-23,c);mx_line(&m,-4,-13,-10,-23,c);
  int lean=(beat/2)%3;
  mx_box(&m,-25,-12,3,12,c);mx_line(&m,-24,-10,-20+lean,-17,c);
  mx_oval(&m,-20+lean,-19,3,3,c);mx_line(&m,-20+lean,-16,-15,-12,c);
 }else{
  /* Combi with a roof rack, split windows and a two-tone belt. */
  mx_box(&m,-20,-19,40,15,c);mx_box(&m,-17,-23,36,7,c);
  mx_box(&m,-18,-24,38,2,c);mx_box(&m,-11,-27,22,1,c);
  for(int x=-10;x<=10;x+=10)mx_box(&m,x,-26,2,3,c);
  for(int x=-16;x<17;x+=9)mx_box(&m,x,-21,7,7,b);
  mx_box(&m,-20,-12,40,2,b);mx_box(&m,-20,-9,4,3,b);
  for(int j=0;j<3;++j){
   int puff=(beat+4*j)%12;
   mx_wheel(m,22+puff,-6-puff,1+puff/4);
  }
 }
 for(int d=-1;d<=1;d+=2){mx_wheel(m,d*12,-5,5);mx_oval(&m,d*12,-5,2,2,c);}
}
static void mx_truck(struct mx_actor m,int type,int beat){
 int c=m.ctx->ink;
 mx_step(m,-22,-19,13,15);mx_step(m,-20,-17,8,6);
 mx_box(&m,-25,-12,5,8,c);mx_box(&m,-10,-9,33,6,c);
 for(int d=-1;d<=1;d+=2)mx_wheel(m,15*d,-4,4);
 if(type==GAS){
  for(int j=-8;j<20;j+=7){
   mx_step(m,j,-24,6,15);mx_box(&m,j+1,-26,4,3,c);
   mx_box(&m,j,-17,6,2,c);
  }
 }else{
  /* A fridge, a washer and an aerial balanced above the cab. */
  mx_step(m,-11,-34,13,25);mx_box(&m,-10,-26,11,1,c);mx_box(&m,-8,-24,1,4,c);
  mx_step(m,2,-26,18,17);mx_wheel(m,11,-17,6);mx_wheel(m,11,-17,4);
  mx_step(m,3,-38,14,12);mx_step(m,5,-36,9,8);
  for(int d=-1;d<=1;d+=2)mx_line(&m,10,-38,10+6*d+(beat&1),-44,c);
 }
}
static void mx_train(struct alley *a,int z){
 /* Let the nose enter and the rear coupler exit through the edges. The
  * traverse is tied to approach distance, so a fast run cannot hit a car. */
 const int from=198*16,to=84*16;
 if(z>from||z<to)return;
 struct flan_panorama *ctx=a->ctx;
 int c=ctx->ink,w=a->f==85?136:68,rail=mx_track_y(a,z-12*16);
 int h=fd_clamp(a->f*32*16/z,12,31),r=fd_clamp(h/6,2,5);
 int len=h*2+5,step=len+3;
 int head=(from-z)*(w+3*step+10)/(from-to)-5;
 for(int j=0;j<3;++j){
  int x=head-(j+1)*step+3,y=rail-2*r+1;
  if(x>ctx->ox+67||x+len+3<ctx->ox)continue;
  /* Frame, couplers and two bogies, tangent to the near rail. */
  rect(ctx,x-(j<2?3:0),y-2,len+(j<2?3:0),2,c);
  for(int k=0;k<2;k++)for(int p=0;p<2;p++){
   int hub=x+(k?len-3*r-2:r+1)+p*2*r;
   oval(ctx,hub,rail-r,r,r,c?16:0);oval(ctx,hub,rail-r,r/2,r/2,c?0:16);
  }
  if(!j){
   int cab=x+len-h,top=y-h;
   /* Long hood, radiator slats, cab roof and headlight. */
   rect(ctx,x,y-h*2/3,len,h*2/3,c);
   rect(ctx,cab,top,h*2/3,h,c);rect(ctx,cab-2,top,h*2/3+4,2,c);
   rect(ctx,cab+2,top+3,h/2,h/3,!c);
   rect(ctx,x+1,y-5,len-3,2,!c);rect(ctx,x+len-3,y-h/2,3,2,!c);
   for(int p=3;p<len-h-2;p+=3)rect(ctx,x+p,y-h*2/3+1,1,h/4,!c);
  }else if(j==1){
   int b=h*3/4;
   rect(ctx,x,y-b,len,b,c);rect(ctx,x+2,y-b+2,len-4,b-4,!c);
   for(int i=4;i<len-2;i+=4)rect(ctx,x+i,y-b+2,1,b-4,c);
   rect(ctx,x+len/3,y-b+1,len/3,b-2,c);rect(ctx,x+len/2,y-b+2,1,b-4,!c);
  }else{
   int rr=h*3/8,mid=y-rr-1;
   for(int i=0;i<2;i++)oval(ctx,x+(i?len-rr-1:rr),mid,rr,rr,c?16:0);
   rect(ctx,x+rr,mid-rr,len-2*rr,2*rr+1,c);
   rect(ctx,x+rr,mid-rr+2,len-2*rr,1,!c);rect(ctx,x+len/2-3,mid-rr-2,7,3,c);
   for(int i=1;i<3;i++)rect(ctx,x+i*len/3,mid-rr+1,1,2*rr-1,!c);
  }
 }
}
static void mx_wheel_ride(struct mx_actor m,int beat,int side){
 int c=m.ctx->ink;
 /* Keep the rim continuous even when the spokes pass through a pixel. */
 for(int d=-1;d<=1;d+=2)mx_line(&m,0,-30,d*13,0,c);
 int off=-side*fd_clamp((m.q-4)/2,0,6);
 if(off){
  int a=off+17,b=-30;
  mx_line(&m,off,-30,off-side*13,-4,c);
  mx_line(&m,off-side*13,-4,-side*13,0,c);
  for(int i=1;i<=24;i++){
   int t=i*256/24,h=wave(t+64,17),v=wave(t,18);
   mx_line(&m,a,b,off+h,-30+v,c);a=off+h;b=-30+v;
   if(i%3==0)mx_line(&m,a,b,wave(t+64,20),wave(t,20)-30,c);
  }
 }
 int px=20,py=-30;
 for(int i=1;i<=32;++i){
  int x=wave(i*8+64,20),y=wave(i*8,20)-30;
  mx_line(&m,px,py,x,y,c);px=x;py=y;
 }
 for(int i=0;i<8;++i){
  int x=wave(i*32+beat*2+64,20),y=wave(i*32+beat*2,20)-30;
  mx_line(&m,0,-30,x,y,c);
  mx_step(m,x-3,y,7,6);
  mx_box(&m,x-2,y+4,5,1,c);
 }
 mx_wheel(m,0,-30,3);
}
static void mx_balloon(struct mx_actor m,int beat,int j,int lift){
 int c=m.ctx->ink;
  int x=6*(j-2)+wave(beat*4+34*j,3),y=-16-(j%2)*8+wave(beat*6+j*17,2);
  if(j==2){x+=lift/4;y-=lift;}
  mx_line(&m,x,y,0,j==2?-lift:0,c);
  mx_oval(&m,x,y,5,7,c);
  if(j&1)mx_oval(&m,x,y,4,6,!c);
  else mx_box(&m,x-2,y-4,2,3,!c);
}
static void mx_balloons(struct mx_actor m,int beat,int lift){
 for(int j=0;j<5;++j)mx_balloon(m,beat,j,lift);
}
static void mx_pinata(struct mx_actor m,int beat){
 int c=m.ctx->ink;
 int shift=wave(beat*6,6);
 mx_line(&m,0,-21,shift,0,c);m.x+=shift*m.q/16;
 for(int i=0;i<7;++i){
  int k=i*256/7+shift;
  int x=wave(k+64,15),y=wave(k,15);
  for(int d=-2;d<=2;++d)mx_line(&m,wave(k+64+6*d,6),wave(k+6*d,6),x,y,c);
  mx_line(&m,x,y,x+wave(k+beat*9,4),y+5,c);
 }
 mx_oval(&m,0,0,7,7,c);mx_oval(&m,0,0,5,5,!c);mx_oval(&m,0,0,3,3,c);
}
static void mx_fish(struct mx_actor m,int x,int y,int beat){
 int c=m.ctx->ink;
 mx_oval(&m,x,y,6,3,c);mx_box(&m,x+3,y-1,1,1,!c);
 for(int j=-3;j<=3;++j)mx_line(&m,x-4,y,x-9,y+j+(beat&1),c);
}
static void mx_gato(struct mx_actor m,int event,int beat){
 int c=m.ctx->ink;
 if(event==PESCADO){
  mx_step(m,-13,-11,26,11);mx_fish(m,0,-15,0);
  for(int j=-9;j<10;j+=5)mx_box(&m,j,-9,2,7,c);
 }else if(event==LADRON){
  mx_oval(&m,-3,-7,8,4,c);mx_oval(&m,5,-11,5,5,c);
  for(int d=-1;d<=1;d+=2){
   mx_box(&m,5+d*4,-18,2,5,c);mx_box(&m,5+d*2,-12,1,2,!c);
   mx_box(&m,d*(5+(beat&1))-3,-5,2,5,c);
  }
  mx_line(&m,-9,-7,-14,-13+wave(beat*15,3),c);
  mx_fish(m,10,-6,beat);
 }else{
  mx_oval(&m,-4,-5,8,5,c);mx_oval(&m,3,-5,4,4,c);
  mx_box(&m,1,-10,2,3,c);mx_box(&m,5,-10,2,3,c);
  mx_box(&m,2,-5,4,1,!c);mx_line(&m,-11,-4,-15,-7+wave(beat*6,2),c);
  mx_box(&m,8,-2,8,1,c);mx_box(&m,8,-3,2,3,c);mx_box(&m,15,-3,2,3,c);
  for(int j=0;j<2;++j){
   int x=6+4*j,y=-13-6*j-beat%4;
   mx_box(&m,x,y,4,1,c);mx_line(&m,x+3,y,x,y+3,c);mx_box(&m,x,y+3,4,1,c);
  }
 }
}
static void mx_trade(struct mx_actor m,int event,int beat){
 int c=m.ctx->ink;
 if(event==APARTADO){
  mx_step(m,-9,-20,9,12);mx_box(&m,-9,-9,16,3,c);
  mx_box(&m,-9,-6,2,6,c);mx_box(&m,5,-6,2,6,c);
  mx_step(m,10,-9,8,9);mx_box(&m,9,-10,10,2,c);
 }else if(event==AGUA){
  mx_person(m,0,beat);
  for(int d=-1;d<=1;d+=2){
   int x=9*d,y=(beat&1)*d;
   mx_step(m,x-4,y-14,9,14);mx_box(&m,x-2,y-17,5,4,c);
   for(int j=3;j<=10;j+=6)mx_box(&m,x-3,y-14+j,7,1,c);
  }
 }else{
  mx_triciclo(m,BICI,beat);
  if(event==PANADERO){
   for(int x=3;x<17;x+=4)mx_oval(&m,x,-17+(x%3),2,5,c);
   mx_step(m,0,-15,18,6);
  }else{
   mx_step(m,0,-23,16,14);mx_box(&m,-1,-24,18,2,c);mx_box(&m,6,-26,4,3,c);
   for(int i=0;i<3;++i){
    int h=(beat+5*i)%16;
    mx_oval(&m,8+wave(h*12,3),-28-h,1+h/6,2,c);
   }
  }
 }
}
/* A row of awnings at the market is close overhead. Connect the canvas
 * corners in world space rather than pasting a fixed strip on the sky. */
static void mx_lona(struct alley *a,int d,int z0){
 struct flan_panorama *ctx=a->ctx;
 int far=z0+62*16,near=z0+4*16;
 if(far<ANEAR||far>436*16)return;
 if(near<ANEAR)near=ANEAR;
 int xa=alley_x(a,d*34,near),xb=alley_x(a,d*34,far);
 int u=alley_x(a,-d*5,far),v=alley_x(a,d*3,near);
 int y=alley_y(a,66,far),h=alley_y(a,70,near);
 int canvas[]={xa,alley_y(a,76,near),xb,alley_y(a,76,far),u,y,v,h};
 poly_edges(ctx,canvas,4,a->night?4:12,15);
 line(ctx,u,y,alley_x(a,-d*34,far),alley_y(a,73,far),ctx->ink);
 line(ctx,u,y,v,h,ctx->ink);
 if(far<156*16){
  line(ctx,u,y,u,y+5,ctx->ink);
  oval(ctx,u,y+6,2,3,16);
 }
}
static void mx_lamp(struct alley *a,int dir,int z,int signal){
 int x=alley_x(a,dir*31,z),y=alley_y(a,49,z),w=fd_clamp(a->f*40/z,1,5);
 struct flan_panorama *ctx=a->ctx;int c=ctx->ink;
 if(z>270*16){
  int ground=alley_y(a,0,z),height=fd_clamp((450*16-z)/200,0,ground-y);
  rect(ctx,x,ground-height,1,height,c);return;
 }
 rect(ctx,x-w/2,y,w,alley_y(a,0,z)-y,c);
 if(signal){
  for(int d=-1;d<=1;d+=2){
   line(ctx,x-3*w,y+d*3*w,x+3*w,y-d*3*w,c);
   line(ctx,x-3*w,y+d*3*w+1,x+3*w,y-d*3*w+1,c);
   oval(ctx,x+2*w*d,y+6*w,w+1,w+1,16);
   oval(ctx,x+2*w*d,y+6*w,w-1,w-1,d==signal?16:0);
   if(d==signal)ring(ctx,x+2*w*d,y+6*w,w+2,w+2,c);
  }
 }else{
  /* Leave a one-pixel gap against the arcade. The lit glass is
   * framed by the cap and base even when the arches glow. */
  int base=alley_y(a,0,z);
  int left=x-w/2-1,right=left+w+1;
  line(ctx,left,y,left,base-1,!c);
  line(ctx,right,y,right,base-1,!c);
  rect(ctx,x-w-1,y-3*w-1,2*w+3,1,!c);
  for(int j=-3*w;j<=3*w;j++){
   int r=j<-2*w?j+4*w:j<=0?2*w:2*w-j/3;
   dot(ctx,x-r-1,y+j,!c);
   dot(ctx,x+r+1,y+j,!c);
   rect(ctx,x-r,y+j,2*r+1,1,abs(j)>2*w?c:0);
   if(abs(j)<2*w)rect(ctx,x-r+1,y+j,2*r-1,1,1);
  }
 }
}
static void mx_hanging(struct alley *a,int z,int event,int beat,int x){
 struct flan_panorama *ctx=a->ctx;int c=ctx->ink;
 int y=alley_y(a,58,z);
 int spread=fd_clamp((450*16-z)/48,0,AW);
 for(int d=-1;d<=1;d+=2){
  int u=alley_x(a,d*spread,z),top=alley_y(a,58+spread/3,z);
  line(ctx,x,y,u,top,c);
  if(event!=TENIS)line(ctx,u,top,u,alley_y(a,58-(58*spread)/AW,z),c);
 }
 if(event==TENIS){
  struct mx_actor m={ctx,x,y,a->f*210/z,0};
  for(int d=-1;d<=1;d+=2){
   int u=d*4+wave(beat*5,2),v=9+d*2;
   mx_line(&m,0,0,u,v,c);mx_box(&m,u-2,v,5,6,c);
   mx_box(&m,u-2+(d<0?-4:0),v+4,9,3,c);
   mx_box(&m,u-2+(d<0?-4:0),v+6,9,1,!c);
  }
 }
}
static void mx_confetti(struct flan_panorama *ctx,int x,int y,int t,int w){
 for(unsigned i=0;i<19;++i){
  unsigned s=noise(91+i);
  int k=(t+(int)(s%113))%113;
  int u=x+(int)((s>>8)%(unsigned)w)-w/2+wave(k*8+i*27,4);
  rect(ctx,u,y+k,1+(i&1),2-(i&1),ctx->ink);
 }
}
/* The ordinary scene keeps moving under a 3.2 s visit. Only the draw
 * already shared by the two halves decides the cast and direction. */
static void mx_fireworks(struct flan_panorama *ctx,int x,int y,int t){
 int c=ctx->ink;
 int ms=t%1350;
 if(ms<350){
  int h=160-(160-y)*ms/350;
  rect(ctx,x,h,2,4,c);dot(ctx,x,h+6,c);return;
 }
 int age=ms-350,r=age*(2000-age)/40000;
 for(int j=0;j<16;++j){
  int k=j*16+t/1350*13;
  int u=x+wave(k,r),v=y+wave(k+64,r)+age*age/48000;
  if(age>730&&age-730>=(j*7%16)*16)continue;
  line(ctx,u,v,u-wave(k,3),v-wave(k+64,3),c);
 }
}
static void mx_rain(struct flan_panorama *ctx,int w,unsigned t,int amount){
 for(int i=0;i<amount;++i){
  unsigned s=noise(i+489);
  int v=(int)((s+t/6)%132),u=(int)((s>>10)+w-v/4)%w;
  line(ctx,u,28+v,u-1,32+v,ctx->ink);
  if(v>117)rect(ctx,u-2,28+v,5,1,ctx->ink);
 }
}
static void mx_weather(struct alley *a,struct mx_lot l,uint32_t wall,unsigned speed){
 int w=a->f==85?136:68,t=(int)(wall/18%28928);
 int progress=64*l.index+a->dist%64;
 int ramp=fd_clamp(progress,0,64)*fd_clamp(l.len*64-progress,0,64)/64;
 if(speed<130){
  /* When the camera comes to a stop a dog catches up. Its feet stay
   * planted at rest while the ears and tail continue to move. */
  for(int edge=1;edge>=0;--edge){
   struct mx_actor m={a->ctx,w-18+(int)speed/4,142,22,edge};
   mx_dog(m,-1,(int)(wall/290),0,speed>4?(int)speed*4:-1);
  }
 }
 if(l.zone==FERIA&&a->night){
  int shift=(64-ramp)*(w/4+30)/64;
  mx_fireworks(a->ctx,w/4-shift,57,(int)(wall%2700));
  mx_fireworks(a->ctx,w*3/4+shift,65,(int)(wall%2700)+670);
 }else if(l.zone!=COSTA&&l.zone!=TIANGUIS&&l.plan%7==2){
  mx_rain(a->ctx,w,wall,w*ramp/224);
 }else if(l.event==CONFETI||l.event==FIESTA){
  /* Pass through the shower. The first and last rows are outside the LCD. */
  int offset=(int)(a->dist%64)-32;
  mx_confetti(a->ctx,w/2,30+fd_clamp(offset+12,-20,0)*6+fd_clamp(offset-12,0,20)*7,t,w);
 }else if(speed>1450){
  /* Loose sheets lift in the slipstream. */
  for(int j=0;j<4;++j){
   int k=(t+j*32)%128,d=j&1?1:-1;
   int x=w/2+d*k*w/235,y=108-k/3+wave(t*4+j*24,8);
   int h=wave(t*13+47*j,2);
   line(a->ctx,x,y,x+5,y+h,a->ctx->ink);line(a->ctx,x+1,y+1,x+5,y+h+1,a->ctx->ink);
  }
 }
}
/* Close the stream before the action ends so every drop has time to land. */
static void mx_downpour(struct flan_panorama *ctx,int w,int t,int dir){
 for(int i=0;i<w/2;i++){
  unsigned s=noise(i+489);
  for(int k=0;k<3;k++){
   int a=t-(int)(s%721)-810*k;
   if(a<0||a>=820)continue;
   int y=21+a/6,x=(int)((s>>10)%w)+dir*(a/24-16);
   if(y<145)line(ctx,x,y,x+dir,y+4,ctx->ink);
   else{
    int r=(y-145)/3;
    dot(ctx,x-r,145-r,ctx->ink);dot(ctx,x+r,145-r,ctx->ink);
   }
  }
 }
}
static void mx_salute(struct flan_panorama *ctx,int w,int t,int flip,int finale){
 int left=flip?w*3/4:w/4,right=w-1-left;
 /* Each shell has a complete launch, burst and descent. */
 int when[]={0,finale?175:475,1350,finale?1525:1825};
 for(int i=0;i<4;++i){
  int a=t-when[i];
  if(a<0||a>=1350)continue;
  int x=i&1?right:left;
  if(i>=2)x+=(w/2-x)/(finale?2:4);
  mx_fireworks(ctx,x,58+((i+flip)%3)*10,a);
 }
}
static void mx_sweets(struct flan_panorama *ctx,int w,int t){
 for(unsigned i=0;i<24;i++){
  unsigned seed=noise(i+91);
  int age=t-(int)(seed%1650u);
  if(age<0||age>=1500)continue;
  int x=(int)((seed>>8)%w)+wave(age/6+27*i,4);
  rect(ctx,x,23+age/10,1+(i&1),2-(i&1),ctx->ink);
 }
}
/* Project each visitor from this street's vanishing point. A closer
 * subject is larger. Its horizontal reach stays between the two curbs. */
static struct mx_actor mx_route(struct flan_panorama *ctx,int w,int t,int dir,int dog){
 int cx=ctx->street_x?ctx->street_x:w/2,cy=ctx->street_y?ctx->street_y:99;
 if(dog){
  int k=1600-t,depth=31+k*k/27000;
  return (struct mx_actor){ctx,cx+dir*(5-k*k/35000),cy+depth,fd_clamp(depth*7/16,12,25),0};
 }
 int depth=t*t/63000;
 int drift=depth*(depth-40)/160;
 return (struct mx_actor){ctx,cx+dir*drift,cy+depth,fd_clamp(depth*5/16,0,23),0};
}
/* Turn toward the viewer under the ball or in the beam. The muzzle
 * leads the pivot, while the hindquarters narrow and the tail swings. */
static void mx_turning_dog(struct mx_actor m,int t,int dir,int beat,int stride){
 int k=1600-t;
 if(abs(k)>=210){mx_dog(m,k>0?dir:-dir,beat,0,stride);return;}
 int c=m.ctx->ink,x=k*dir/30,r=abs(x),side=x<0?-1:1;
 int width=4+r/3,feet=2+r/3;
 mx_line(&m,-x,-6,-x*5/3,-10+2*(beat&1),c);
 mx_box(&m,-width,-8,2*width,5,c);
 for(int i=-1;i<=1;i+=2)mx_box(&m,i*feet-1,-4,2,4,c);
 mx_box(&m,x-3,-12,7,9,c);
 if(r>=3){
  mx_box(&m,x+side*3-1,-9,2+r/3,2,c);
  mx_box(&m,x+side,-10,1,1,!c);
  mx_box(&m,x-side*2-1,-11+(beat&1),2,4,!c);
 }else{
  for(int i=-1;i<=1;i+=2){
   mx_box(&m,x+4*i-1,-11,2,4,c);
   mx_box(&m,x+2*i-1,-10,2,1,!c);
  }
  mx_box(&m,x-1,-8,3,1,!c);
 }
}
static void mx_fetch(struct mx_actor m,int t,int dir,int fast){
 /* Nose contact, tip the ball over the head, then bring it back. */
 int a=fd_clamp(t-1370,0,460),lead=14-28*fd_smooth(a*256/460)/256;
 int height=9+a*(460-a)/3600;
 if(t<1370){
  int first=fast?620:840;
  int q=t<first?t:t-first,span=t<first?first:1370-first;
  int lift=q*(span-q)/(t<first?6900:10400);
  lead+=lift/3;
  height=5+lift+fd_clamp((t-1250)/30,0,4);
 }
 mx_turning_dog(m,t,dir,t/120,abs(1600-t)*2/3);
 mx_ball(m,lead*dir,-height);
}
static void mx_visit(struct flan_panorama *ctx,int w,int t,int n){
 int c=ctx->ink,beat=t/122,x=t*(w+74)/3200-37;
 if(n==0||n==4)x=t*(w+162)/3200-37;
 if(n>=24&&n<32&&(n&1))x=t*(w+90)/3200-37;
 int flip=(n>>2)&1,dir=flip?-1:1,life=t<1600?t:3200-t;
 if(flip)x=w-1-x;
 if(n<16){
  if(n>=8&&(n&3)==0){mx_downpour(ctx,w,t,dir);return;}
  for(int edge=1;edge>=0;--edge){
   struct mx_actor m={ctx,x,138,18,edge};
   switch(n&3){
   case 0:
    mx_birds(m,beat,t/38);break;
   case 1:
    m=mx_route(ctx,w,t,dir,1);m.outline=edge;
    mx_fetch(m,t,dir,n>=8);break;
   case 2:
    m.y-=n<8?t/44:t/73;
    if(n<8)mx_balloons(m,beat,t/57);
    else for(int j=0;j<5;j++){
     /* One string slips loose. The other hand keeps the smaller bunch. */
     int release=fd_clamp(t-850,0,2300);
     struct mx_actor b=m;
     if(j==2){b.x-=dir*release/35;b.y-=release/20;}
     mx_balloon(b,beat,j,0);
    }
    break;
   case 3:
    m=mx_route(ctx,w,t,dir,0);m.outline=edge;
    if(!m.q)break;
    if(n>=8){
     m.mirror=dir>0;
     mx_truck(m,FIERRO,beat);
     mx_oval(&m,-17,-15,2,2,c);
    }else{
     m.mirror=dir<0;
     mx_trade(m,PANADERO,beat);
     /* A baker pedals behind the bread basket. Tie the stroke to
      * wheel travel so a slower solo pass also slows the rider. */
     int phase=abs(x+37)*9,bob=bob_pixel(phase*2);
     mx_line(&m,-10,-15,-8,-23+bob,c);mx_line(&m,-9,-15,-7,-23+bob,c);
     mx_oval(&m,-7,-26+bob,3,3,c);mx_box(&m,-9,-29+bob,7,1,c);
     mx_box(&m,-6,-27+bob,1,1,!c);
     mx_line(&m,-7,-22+bob,-4,-17,c);mx_line(&m,-4,-17,0,-16,c);
     for(int j=0;j<=128;j+=128){
      int dx=wave(phase+j,3),dy=wave(phase+j+64,3);
      mx_line(&m,-9,-15,-5+dx,-12+dy,c);
      mx_line(&m,-5+dx,-12+dy,-6+dx,-6+dy,c);
     }
    }
    break;
   }
  }
 }else if(n<24){
  if(n&1){
   mx_salute(ctx,w,t,flip,n&2);
  }else{
   mx_sweets(ctx,w,t);
   /* Keep the star on one LCD. The sweets fly out of its last visible swing. */
   int center=flip?w-34:34;
   if(t<1600){
    int fall=fd_smooth(t*256/620);
    int offset=(n&2)?dir*wave(t/7,6):0;
    struct mx_actor m={ctx,center+offset,-6+70*fall/256+wave(beat*4,4),19,1};
    mx_pinata(m,dir*beat);m.outline=0;mx_pinata(m,dir*beat);
   }else for(int j=-4;j<=4;++j){
    int r=(t-1600)/18,last=1599/122;
    int u=center+dir*(wave(last*6,6)*19/16+((n&2)?wave(1599/7,6):0))+j*r/4;
    int v=64+wave(last*4,4)+r*r/48+wave(j*33,6);
    if(n&2){v-=r*(88-r)/(35+(j+4)*3);u+=wave(r*3,r/6);}
    rect(ctx,u-2,v-1,5,3,c);dot(ctx,u,v,!c);
   }
  }
 }else if(n<32){
  if(n&1){
   /* Snake emerges from one edge, chasing a bouncing ball. */
   for(int edge=1;edge>=0;--edge){
    struct mx_actor m={ctx,x,118,16,edge};
    for(int i=0;i<=8;++i){
     int y=wave(beat*11-16*i,8)-(n&2?abs(wave(t/5-i*5,21)):0);
     mx_box(&m,-dir*i*5-3,y-3,6,6,c);
     if(i%2==0)mx_box(&m,-dir*i*5-1,y-1,2,2,!c);
    }
    mx_ball(m,dir*17,-abs(wave(t/5,n&2?21:8)));
   }
  }else{
   for(int j=0;j<2;++j){
    int cx=(2*j+1)*w/4,h=fd_clamp(life/45,0,10);
    int wink=t-1350;
    if((n&2)&&j==flip&&abs(wink)<270)h=h*abs(wink)/270;
    if(!h)continue;
    int width=7+7*h/10;
    oval(ctx,cx,60,width,h,16);ring(ctx,cx,60,width,h,0);
    int u=cx+wave(t/9,flip?-7:7)*h/10;
    oval(ctx,u,60,5,h*3/4,0);if(h>=5)dot(ctx,u-1,58,1);
   }
  }
 }else if(n<40){
  /* Two rotating frames. The inner one can counterturn, telescope
   * or swing like a pendulum inside the larger frame. */
  int style=n&3,y=78+wave(t/10,14),a=dir*t/13;
  int b=style==1?-a:style==3?a+wave(t/5,46):a;
  int rad=style==2?10+wave(t/5,7):10;
  for(int i=0;i<4;++i){
   int u=a+i*64,v=b+i*64;
   line(ctx,x+wave(u,20),y+wave(u+64,20),x+wave(u+64,20),y+wave(u+128,20),c);
   line(ctx,x+wave(v,rad),y+wave(v+64,rad),x+wave(v+64,rad),y+wave(v+128,rad),c);
   line(ctx,x+wave(u,20),y+wave(u+64,20),x+wave(v,rad),y+wave(v+64,rad),c);
  }
 }else if(n&1){
  /* A pipe bursts. The flood recedes before the surprise ends. */
  int h=fd_clamp(life/12,0,n&2?56:77);
  for(int j=ctx->ox;j<ctx->ox+68;++j){
   int y=160-h+wave(t/8+dir*j*5,fd_clamp(h/4,0,3));
   rect(ctx,j,y,1,160-y,!c);dot(ctx,j,y,c);dot(ctx,j,y+3,c);
  }
  for(int j=0;j<4;++j){
   int x=(t/15+37*j)%(w+28)-14,y=170-h+11*j;
   if(y>=165)continue;
   struct mx_actor m={ctx,x,y,18,0};
   mx_fish(m,0,wave(t/12+34*j,3),beat);
   if(n&2)ring(ctx,x+8,y-4,1,1,c);
  }
 }else{
  /* The cart rolls in loaded and leaves empty. The dog gets a brief
   * ride, lands on the street and runs out on the same side. */
  int center=(ctx->street_x?ctx->street_x:w/2)-dir*8;
  int ground=(ctx->street_y?ctx->street_y:99)+37;
  int u=center+dir*(fd_clamp(t-2300,0,900)-fd_clamp(700-t,0,700))*w/720;
  int f=fd_clamp(((t<1500?t:3000-t)-700)/2,0,160);
  if(f){
   int beam[]={u-5,56,u+5,56,u+5+13*f/160,56+f/2,u-5-13*f/160,56+f/2};
   poly_edges(ctx,beam,4,0,10);
  }
  int approach=256-fd_smooth(life*256/720);
  int roll=center-dir*approach/7;
  ground+=approach*approach/800;
  for(int edge=1;edge>=0;--edge){
   struct mx_actor m={ctx,roll,ground,16,edge};
   if(n&2){
    m.y-=fd_smooth((life-840)*256/730)*61/256;
    mx_turning_dog(m,t,dir,beat,life<720?abs(roll-center)*13:-1);
   }else{
    mx_box(&m,-12,-8,25,3,c);
    for(int k=-1;k<=1;k+=2)mx_wheel(m,k*8,-3,3);
    m.x=t<720?roll:t<2300?center:u;
    m.y=ground-8-fd_smooth((t-850)*256/1360)*48/256;
    mx_box(&m,-8,-17,17,17,c);mx_oval(&m,0,-17,8,3,c);mx_box(&m,-4,-22,9,3,c);
    for(int j=0;j<3;++j)mx_box(&m,-6,-14+5*j,13,1,!c);
   }
  }
  oval(ctx,u,49,8,8,16);oval(ctx,u,53,18,5,16);
  for(int j=-13;j<15;j+=7)rect(ctx,u+j,52,3,2,!c);
 }
}
