/* SPDX-License-Identifier: GPL-3.0-or-later */
/* A walk down a seeded shopping street. Both walls are cast per screen column
 * and the paving per scanline, so every facade detail is bound to the world,
 * nothing is overdrawn and no row is dropped at the feet. Only the existing
 * integrated scene clock persists; there is no frame atlas or geometry heap.
 *
 * Brightness is physical: 16 is white in both themes. The light theme is the
 * street by day. The dark theme is night: a surface shows only inside the pool
 * of a lantern, an open shop or a lamp, and paper, signs and windows glow.
 * One unit is 5 cm, the eyes are at 32 and the street is 2 * AW wide. */
#define AW 34
#define ACELL 64
#define ANEAR (18*16)
struct alley{struct flan_panorama *ctx;int cx,cy,f,night,sub,lights,tree,ya,yb,yia,yib;uint32_t dist;};
static int alley_fd(int a,int b){return a>=0?a/b:-((b-1-a)/b);}
/* Depths are sixteenths of a unit from the eyes. */
static int alley_x(const struct alley *a,int x,int z){return a->cx+x*a->f*16/z;}
static int alley_y(const struct alley *a,int h,int z){return a->cy+alley_fd((32-h)*a->f*16,z);}
/* A wall column `d` pixels from the vanishing point lies at depth AW*f/d. */
static int alley_wy(const struct alley *a,int d,int h){return a->cy+alley_fd((32-h)*d,AW);}
/* Only the five regular ordered tones are used; the uneven ones read as noise. */
static void alley_px(struct alley *a,int x,int y,int b){b=(b+2)&~3;shade(a->ctx,x,y,a->night?b:16-b);}
static int alley_lit(const struct alley *a,int y,int b){
 /* The core of a pool shows the surface as by day; a dimmer rim fades to black. */
 if(!a->night)return b;
 return b<8?0:y>=a->yia&&y<a->yib?b:y>=a->ya&&y<a->yb&&b>8?8:0;
}
static void alley_span(struct alley *a,int x,int y0,int y1,int b,int emit){
 if(y0<28)y0=28;
 if(y1>a->ctx->art_bottom)y1=a->ctx->art_bottom;
 for(;y0<y1;++y0)alley_px(a,x,y0,emit?b:alley_lit(a,y0,b));
}
static int alley_black(const struct alley *a){return a->night?0:16;}

/* Every shopfront has a stable identity: its type, roof line and small choices. */
struct alley_cell{unsigned seed;int type,top;};
static struct alley_cell alley_cell(uint32_t cell,int dir){
 static const uint8_t pick[8]={0,1,2,4,1,3,5,0};
 unsigned s=noise(cell*2u+(dir>0)+977u);int type=pick[(s&3)+((cell+(dir>0))&1)*4];
 /* Stalls and closed shops are often a single storey, which opens the sky. */
 static const uint8_t tops[4]={56,80,89,98};
 return (struct alley_cell){s,type,type==5?41:tops[type>2?s>>3&1:(s>>3&3)|1]};
}
static bool alley_pole(uint32_t cell,int dir){return cell%3==0&&((cell/3)&1)==(unsigned)(dir>0);}

enum{AF_FRAME=1,AF_BARS=2,AF_SLATS=4,AF_EMIT=8,AF_SPLIT=16,AF_ROUND=32};
/* Ground floors as rectangles of depth u and height h; later parts cover earlier ones. */
struct alley_part{uint8_t type,u0,u1,h0,h1,day,glow,flags,period;};
static const struct alley_part alley_parts[]={
 /* 0 Shop: dark timber, a lit doorway and a split curtain with its crest. */
 {0, 3,64, 0,44, 4, 0,0,0},{0,14,54, 0,40, 0,12,AF_EMIT|AF_FRAME,0},
 {0,14,54,26,40,16,16,AF_EMIT|AF_SPLIT,10},{0,29,39,28,38, 0, 0,AF_EMIT|AF_ROUND,0},
 /* 1 Lattice house: stone footing, a barred paper window and a sliding door. */
 {1, 3,64, 0,44,16, 0,0,0},{1, 3,64, 0, 7, 8, 0,AF_FRAME,0},
 {1, 6,40,10,38,16,16,AF_EMIT|AF_BARS|AF_FRAME,4},{1,44,60, 0,38, 8, 0,AF_FRAME|AF_SPLIT,8},
 /* 2 Plaster house: board wainscot, a round paper window and a door. */
 {2, 3,64, 0,44,16, 0,0,0},{2, 3,64, 0,15, 4, 0,AF_SLATS|AF_FRAME,5},
 {2,26,50,14,38,16,16,AF_EMIT|AF_ROUND|AF_FRAME,0},{2,52,62, 0,34, 8, 0,AF_FRAME,0},
 /* 3 Closed shop: a rolled shutter under a canvas awning. */
 {3, 3,64, 0,44,16, 0,0,0},{3, 6,60, 0,38,12, 0,AF_SLATS|AF_FRAME,4},
 /* 4 Tavern: an open counter under a short curtain. */
 {4, 3,64, 0,44, 4, 0,0,0},{4, 5,61, 0,40, 0,12,AF_EMIT|AF_FRAME,0},
 {4, 5,61, 0,13, 8, 0,AF_FRAME,0},{4, 5,61,31,40,16,16,AF_EMIT|AF_SPLIT,8},
 /* 5 Garden wall: stone footing, a wooden gate and a tiled cap. */
 {5, 0,64, 0,36,16, 0,0,0},{5, 0,64, 0, 6, 8, 0,AF_FRAME,0},
 {5,22,42, 0,32, 4, 0,AF_FRAME|AF_SPLIT,10},{5, 0,64,36,41, 0, 0,0,0},
};
/* u and du are sixteenths: the depth this one screen column covers. */
static void alley_part(struct alley *a,const struct alley_part *p,int x,int d,int u,int du,int lit){
 int u0=p->u0*16,u1=p->u1*16;if(u+du<=u0||u>=u1)return;
 int emit=a->night&&(p->flags&AF_EMIT)&&lit,b=emit?p->glow:p->day,fine=du<=48;
 int y0=alley_wy(a,d,p->h1),y1=alley_wy(a,d,p->h0);
 if(p->flags&AF_ROUND){
  int r=(u1-u0)/2,m=u+du/2-u0-r,hc=(p->h0+p->h1)*8;if(m<0)m=-m;if(m>=r)return;
  int hh=root_i(r*r-m*m);
  alley_span(a,x,a->cy+alley_fd((512-hc-hh)*d,AW*16),a->cy+alley_fd((512-hc+hh)*d,AW*16),0,1);
  if(!(p->flags&AF_FRAME)||m>=r-28)return;
  hh=root_i((r-28)*(r-28)-m*m);
  y0=a->cy+alley_fd((512-hc-hh)*d,AW*16);y1=a->cy+alley_fd((512-hc+hh)*d,AW*16);
  alley_span(a,x,y0,y1,b,emit);
  if(fine){int mid=alley_wy(a,d,(p->h0+p->h1)/2);alley_span(a,x,mid,mid+1,0,1);if(m*2<=du+16)alley_span(a,x,y0,y1,0,1);}
  return;
 }
 /* An unresolved lattice reads as its average instead of shimmering. */
 if((p->flags&AF_BARS)&&du>32)b=b/2;
 alley_span(a,x,y0,y1,b,emit);
 if(p->flags&AF_FRAME){int thick=fd_clamp(3*d/(2*AW),1,3);
  if(fine&&(u<u0+24||u+du>u1-24)){alley_span(a,x,y0,y1,0,1);return;}
  if(y1-y0>5){alley_span(a,x,y0,y0+thick,0,1);if(p->h0)alley_span(a,x,y1-thick,y1,0,1);}
 }
 if(!p->period)return;
 int period=p->period*16,m=(u-u0+period*8)%period,cut=m+du>period;
 if((p->flags&AF_SPLIT)&&fine&&cut&&u+du<u1)alley_span(a,x,y0,y1,0,1);
 if((p->flags&AF_BARS)&&du<=32&&(m<24||cut))alley_span(a,x,y0,y1,0,1);
 if((p->flags&AF_SLATS)&&p->period*d>=2*AW)for(int h=p->h0+p->period;h<p->h1;h+=p->period){
  int y=alley_wy(a,d,h);alley_span(a,x,y,y+1,0,1);
 }
}
static void alley_light_column(struct alley *a,int dir,int d,int z){
 /* Each lamp lights a disc of this wall; the column crosses it in one span. */
 a->ya=a->yia=200;a->yb=a->yib=0;
 if(a->night)for(int i=0;i<a->lights;++i){const struct flan_alley_light *l=&a->ctx->lights[i];
  int gap=z-l->z;if(gap<0)gap=-gap;if((l->x>0)!=(dir>0)||gap>=l->r)continue;
  for(int ring=0;ring<2;++ring){int r=ring?l->r*3/4:l->r;if(gap>=r)break;
   int hh=root_i(r*r-gap*gap),y0=alley_wy(a,d,l->h+hh),y1=alley_wy(a,d,l->h-hh);
   if(ring){if(y0<a->yia)a->yia=y0;if(y1>a->yib)a->yib=y1;}
   else{if(y0<a->ya)a->ya=y0;if(y1>a->yb)a->yb=y1;}
  }
 }
}
static void alley_column(struct alley *a,int dir,int d){
 int x=a->cx+dir*d,z16=AW*a->f*16/d,z=z16>>4;
 uint32_t w=a->dist*16u+(uint32_t)(a->sub+z16);
 uint32_t cell=w/(ACELL*16);int u=(int)(w%(ACELL*16)),du=z16/d+1;
 struct alley_cell k=alley_cell(cell,dir);
 alley_light_column(a,dir,d,z);
 int roof=alley_wy(a,d,k.top-5),base=alley_wy(a,d,0);
 if(k.type!=5){
  /* Above the eave: plaster or boards, a paper or glass window on a second
   * storey, and the dark edge of the tiled roof. */
  const struct alley_part window={0,12,52,58,76,(k.seed>>7&1)?4:16,16,AF_EMIT|AF_FRAME|AF_SPLIT,10};
  alley_span(a,x,roof,alley_wy(a,d,44),(k.seed>>6&1)?12:16,0);
  if(k.top>=80)alley_part(a,&window,x,d,u,du,k.seed>>8&1);
  alley_span(a,x,alley_wy(a,d,k.top),roof,0,1);
 }
 for(unsigned i=0;i<sizeof alley_parts/sizeof*alley_parts;++i)
  if(alley_parts[i].type==k.type)alley_part(a,&alley_parts[i],x,d,u,du,k.type==0||k.type==4||(k.seed>>10&1));
 /* A timber post closes every shopfront and keeps the rhythm at a distance. */
 if(k.type!=5&&u<40+du)alley_span(a,x,roof,base,0,1);
 /* The foot of the wall is always a dark seam against the paving. */
 alley_span(a,x,base,base+1,0,1);
}

#define AG(a,b,c,d,e) ((uint32_t)(a)<<20|(b)<<15|(c)<<10|(d)<<5|(e))
/* Twelve simple characters; any pair of them reads as a family name. */
static const uint32_t alley_glyphs[12]={AG(4,4,21,21,31),AG(21,21,21,21,21),AG(31,21,31,21,31),AG(4,31,21,31,4),
 AG(4,31,4,10,17),AG(4,4,21,21,4),AG(4,31,14,21,4),AG(4,31,14,21,14),AG(4,6,4,4,31),AG(31,4,6,4,4),
 AG(31,17,17,17,31),AG(31,17,31,17,31)};
static void alley_glyph(struct flan_panorama *ctx,int x,int y,int s,unsigned id){
 uint32_t g=alley_glyphs[id%12];
 for(int r=0;r<5;++r)for(int c=0;c<5;++c)if(g>>(24-r*5-c)&1)rect(ctx,x+c*s,y+r*s,s,s,0);
}
static void alley_add(struct alley *a,int x,int h,int z,int r){
 if(a->lights>=(int)(sizeof a->ctx->lights/sizeof *a->ctx->lights)||z<=-r)return;
 struct flan_alley_light *l=&a->ctx->lights[a->lights++];*l=(struct flan_alley_light){.x=(int16_t)x,.h=(int16_t)h,.z=(int16_t)z,.r=(int16_t)r};
 if(z<20)return;
 /* A wet street stretches every light towards the feet. */
 int foot=alley_y(a,0,z*16),mirror=alley_y(a,-h,z*16);
 l->sx=(int16_t)alley_x(a,x,z*16);l->y0=(int16_t)(foot+(mirror-foot)/3);l->y1=(int16_t)fd_clamp(mirror+1,0,200);
}
/* Lamps of one shopfront, nearest cells first so a full list keeps the close ones. */
static void alley_lights(struct alley *a,uint32_t cell,int dir){
 struct alley_cell k=alley_cell(cell,dir);int z=(int)(cell*ACELL-a->dist),near=dir*(AW-8);
 if(k.type==5){a->tree=1;return;}
 if(k.type==0){alley_add(a,near,33,z+60,22);alley_add(a,dir*(AW-2),18,z+34,26);}
 if(k.type==4)for(int u=10;u<64;u+=22)alley_add(a,near,33,z+u,20);
 if(k.type==1&&(k.seed>>10&1))alley_add(a,dir*(AW-2),22,z+23,24);
 if(k.type==2&&(k.seed>>12&1))alley_add(a,dir*(AW-9),22,z+14,26);
 if(alley_pole(cell,dir))alley_add(a,dir*(AW-16),80,z+2,44);
}
static void alley_lantern(struct alley *a,int dir,int z,uint32_t t,unsigned id){
 struct flan_panorama *ctx=a->ctx;if(z<=ANEAR)return;
 int rx=fd_clamp(4*a->f*16/z,1,12),ry=rx*4/3,hang=alley_x(a,dir*(AW-8),z);
 if(rx<2&&!a->night)return;
 int x=hang+wave((int)(t/9)+(int)id*53,rx/4),y=alley_y(a,33,z);
 line(ctx,hang,alley_y(a,45,z),x,y-ry,0);
 oval(ctx,x,y,rx,ry,a->night?16:0);
 if(!a->night)ring(ctx,x,y,rx,ry,0);
 if(rx<3)return;
 rect(ctx,x-rx/2,y-ry-1,rx+1,2,0);rect(ctx,x-rx/2,y+ry,rx+1,2,0);
 /* Dotted ribs keep the paper bright. */
 for(int j=3-ry,step=rx>7?4:3;j<ry-1;j+=step){int half=root_i(ry*ry-j*j)*rx/ry;
  for(int i=1-half;i<half;i+=2)dot(ctx,x+i,y+j,0);
 }
 if(rx>=6)alley_glyph(ctx,x-2*(rx/6)-rx/12,y-2*(rx/6)-rx/12,rx/6,id);
}
/* A panel parallel to the wall, `px` from the street axis: the lit face of a machine. */
static void alley_machine(struct alley *a,int dir,int z0){
 struct flan_panorama *ctx=a->ctx;int px=AW-9,za=z0+6*16,zb=z0+22*16;if(za<=ANEAR)return;
 int front=alley_x(a,dir*px,za),side=alley_x(a,dir*AW,za),top=alley_y(a,38,za),foot=alley_y(a,0,za);
 for(int x=front<side?front:side;x<=(front<side?side:front);++x)for(int y=top;y<foot;++y)alley_px(a,x,y,a->night?0:7);
 for(int d=px*a->f*16/zb;d<=px*a->f*16/za;++d){int x=a->cx+dir*d,u=(px*a->f*16/d-za)/16;
  int y0=a->cy+alley_fd(-6*d,px),y1=a->cy+alley_fd(32*d,px);
  alley_span(a,x,y0,y1,a->night?16:15,1);
  if(u<1||u>14){alley_span(a,x,y0,y1,0,1);continue;}
  alley_span(a,x,y0,y0+1,0,1);
  /* Three shelves of bottles over a dark dispensing slot. */
  for(int h=30;h>=16;h-=7){int y=a->cy+alley_fd((32-h)*d,px),tall=a->cy+alley_fd((36-h)*d,px);
   alley_span(a,x,y,y+1,0,1);if(u%3)alley_span(a,x,tall,y,a->night?6:9,1);
  }
  if(u>2&&u<13)alley_span(a,x,a->cy+alley_fd(21*d,px),a->cy+alley_fd(27*d,px),2,1);
 }
 line(ctx,front,top,front,foot,0);
}
/* Leave a pixel of air in the sky layer only. Clearing a pole after
 * projecting the street would break the wires attached to its arms. */
static void alley_air(struct alley *a,int x,int y,int w,int h){
 int lo=y>28?y-1:28,hi=y+h+1;
 if(hi>a->cy-29)hi=a->cy-29;
 if(hi>a->ctx->art_bottom)hi=a->ctx->art_bottom;
 if(hi>lo)fd_rect(a->ctx->pixels,x-1-a->ctx->ox-a->ctx->origin,lo,w+2,hi-lo,!a->night);
}
static void alley_air_line(struct alley *a,int x,int y,int u,int v){
 if(y>a->cy-29&&v>a->cy-29)return;
 int dx=abs(u-x),dy=-abs(v-y),sx=x<u?1:-1,sy=y<v?1:-1,e=dx+dy;
 for(;;){
  alley_air(a,x,y,1,1);
  if(x==u&&y==v)break;
  int z=2*e;
  if(z>=dy){e+=dy;x+=sx;}
  if(z<=dx){e+=dx;y+=sy;}
 }
}
static void alley_pole_draw(struct alley *a,uint32_t cell,int dir,int z0,bool mask){
 struct flan_panorama *ctx=a->ctx;
 if(alley_pole(cell,dir)){int z=z0+2*16;if(z>10*16){
  /* A utility pole with its cross-arm, a can and a street lamp over the paving. */
  int x=alley_x(a,dir*(AW-4),z),w=fd_clamp(3*a->f*16/z,1,7),top=alley_y(a,112,z);
  int arm=alley_x(a,dir*(AW-4)-9,z),span=alley_x(a,dir*(AW-4)+9,z)-arm+1;
  int lx=alley_x(a,dir*(AW-16),z),ly=alley_y(a,82,z),lw=fd_clamp(5*a->f*16/z,1,9);
  if(mask){
   alley_air(a,x-w/2,top,w,a->cy-top);
   alley_air(a,arm,alley_y(a,105,z),span,w/2+1);
   alley_air(a,x-w,alley_y(a,100,z),w*2,alley_y(a,90,z)-alley_y(a,100,z));
   alley_air_line(a,x,alley_y(a,88,z),lx,ly);
   alley_air(a,lx-lw/2,ly,lw,lw/2+1);
   return;
  }
  rect(ctx,x-w/2,top,w,alley_y(a,0,z)-top,0);
  rect(ctx,arm,alley_y(a,105,z),span,w/2+1,0);rect(ctx,x-w,alley_y(a,100,z),w*2,alley_y(a,90,z)-alley_y(a,100,z),0);
  line(ctx,x,alley_y(a,88,z),lx,ly,0);
  if(a->night&&lw>1)oval(ctx,lx,ly+lw/2,lw+2,lw+2,4);
  rect(ctx,lx-lw/2,ly,lw,lw/2+1,a->night);
 }}
}
static void alley_props(struct alley *a,uint32_t cell,int dir,uint32_t t){
 struct flan_panorama *ctx=a->ctx;struct alley_cell k=alley_cell(cell,dir);
 int z0=(int)(cell*ACELL-a->dist)*16-a->sub,z1=z0+ACELL*16,zn=z0<ANEAR?ANEAR:z0,black=alley_black(a);
 if(z1<=ANEAR)return;
 if(k.type!=2&&k.type!=5){
  /* The pent roof is seen from below: a dark soffit, or pale canvas over a shutter. */
  int lip=k.type==3?39:45,out=k.type==3?15:10,b=a->night?0:k.type==3?16:0;
  int q[]={alley_x(a,dir*AW,zn),alley_y(a,51,zn),alley_x(a,dir*AW,z1),alley_y(a,51,z1),
           alley_x(a,dir*(AW-out),z1),alley_y(a,lip,z1),alley_x(a,dir*(AW-out),zn),alley_y(a,lip,zn)};
  poly_edges(ctx,q,4,a->night?b:16-b,0);
  line(ctx,q[4],q[5],q[6],q[7],0);if(k.type==3)line(ctx,q[0],q[1],q[2],q[3],0);
 }
 if(k.type==5){int z=z0+34*16;if(z>ANEAR){
  /* A cherry leans over the wall: joined blossom masses, then single flowers. */
  static const int8_t mass[5][3]={{0,0,16},{-14,5,11},{13,6,12},{-5,-10,11},{8,-9,10}};
  int x=alley_x(a,dir*(AW-12),z),y=alley_y(a,92,z),r=fd_clamp(24*a->f*16/z,2,60);
  int root=alley_x(a,dir*(AW+3),z),wall=alley_y(a,41,z);
  line(ctx,root,wall,x+dir*r/3,y+r/2,0);line(ctx,root+1,wall,x+dir*r/3+1,y+r/2,0);
  for(int i=0;i<5;++i)ring(ctx,x+dir*mass[i][0]*r/16,y+mass[i][1]*r/16,mass[i][2]*r/16,mass[i][2]*r*3/64,0);
  for(int i=0;i<5;++i)oval(ctx,x+dir*mass[i][0]*r/16,y+mass[i][1]*r/16,mass[i][2]*r/16-1,mass[i][2]*r*3/64-1,4);
  for(int i=1;i<4;++i)line(ctx,x+dir*r/3,y+r/2,x+dir*mass[i][0]*r/16,y+mass[i][1]*r/16,0);
  for(unsigned n=0;n<26;++n){unsigned s=noise(cell*64u+n);
   int px=x+((int)(s%33)-16)*r/14,py=y+((int)(s>>6)%21-12)*r/17;
   dot(ctx,px,py,a->night);if(r>12)dot(ctx,px+1,py,a->night);
  }
 }}
 if(k.type==5&&(k.seed>>14&1)){int z=z0+52*16,s=a->f*16*4/(z>ANEAR?z:1<<20);if(s>=2){
  /* A cat keeps watch from the tiled cap; only its tail moves. */
  int x=alley_x(a,dir*(AW-1),z),y=alley_y(a,41,z),flick=wave((int)(t/14)+(int)cell*37,s/2+1);
  oval(ctx,x,y-s,s*3/4,s,black);oval(ctx,x-dir*s/3,y-s*2-s/4,s/2,s/2,black);
  dot(ctx,x-dir*s/3-s/2,y-s*3+s/4,0);dot(ctx,x-dir*s/3+s/2,y-s*3+s/4,0);
  line(ctx,x+dir*s/2,y-1,x+dir*(s*3/2),y-1-s/2+flick,0);
 }}
 if(k.type!=5&&(k.seed>>13)%3==0){int z=z0+8*16;if(z>ANEAR){
  /* A lit board hangs across the street, facing whoever walks towards it. */
  int xa=alley_x(a,dir*(AW-2),z),xb=alley_x(a,dir*(AW-14),z),top=alley_y(a,90,z),h=alley_y(a,54,z)-top;
  int left=xa<xb?xa:xb,w=abs(xb-xa)+1,s=fd_clamp((w-2)/5,0,3);
  /* Too far to read, a board only counts as a light at night. */
  if(w>2||a->night){
   line(ctx,alley_x(a,dir*AW,z),top+1,xa,top+1,0);
   rect(ctx,left,top,w,h,1);rect(ctx,left,top,w,1,0);rect(ctx,left,top+h-1,w,1,0);rect(ctx,left,top,1,h,0);rect(ctx,left+w-1,top,1,h,0);
   if(s){int n=fd_clamp((h-2)/(6*s),1,3);
    for(int j=0;j<n;++j)alley_glyph(ctx,left+(w-5*s+1)/2,top+(h-n*6*s+s)/2+j*6*s,s,k.seed>>(16+4*j));
   }else if(w>2)for(int y=top+2;y<top+h-2;y+=3)rect(ctx,left+1,y,w-2,1,0);
  }
 }}
 if(k.type==0)alley_lantern(a,dir,z0+60*16,t,cell);
 if(k.type==4)for(int u=54;u>0;u-=22)alley_lantern(a,dir,z0+u*16,t,cell+(unsigned)u);
 if(k.type==2&&(k.seed>>12&1))alley_machine(a,dir,z0);
 if(k.type<2&&(k.seed>>15&1)){int z=z0+8*16;if(z>ANEAR){
  /* A potted shrub by the door. */
  int x=alley_x(a,dir*(AW-4),z),s=a->f*16*4/z,foot=alley_y(a,0,z);
  rect(ctx,x-s/2,foot-s,s+1,s,0);oval(ctx,x,foot-s*2-s/2,s+s/4,s+s/2,a->night?0:11);
  if(!a->night)ring(ctx,x,foot-s*2-s/2,s+s/4,s+s/2,0);
 }}
 alley_pole_draw(a,cell,dir,z0,false);
}
/* Cables zigzag from pole to pole with their own weight; they are always dark. */
static bool mx_wired(unsigned n,int dir);
static void alley_wires(struct alley *a,bool mexico,bool mask){
 uint32_t pole=a->dist/ACELL/3*3;if(pole>=3)pole-=3;
 for(int n=0;n<5;++n,pole+=3){int dir=(pole/3)&1?1:-1;
  if(mask&&(int)(pole*ACELL-a->dist)>3*a->f)break;
  if(mexico&&(!mx_wired(pole,dir)||!mx_wired(pole+3,-dir)))continue;
  int za=(int)(pole*ACELL-a->dist)*16-a->sub+32,zb=za+3*ACELL*16;
  for(int wire=0;wire<2;++wire){int px=0,py=0,have=0,off=wire?7:-7;
   for(int q=0;q<=8;++q){int z=za+(zb-za)*q/8;
    if(z<=ANEAR){have=0;continue;}
    int x=alley_x(a,dir*(AW-4)*(8-2*q)/8+off,z),y=alley_y(a,105-(wire?10:15)*q*(8-q)/16,z);
    if(have){
     if(mask)alley_air_line(a,px,py,x,y);
     else line(a->ctx,px,py,x,y,0);
    }
    px=x;py=y;have=1;
   }
  }
 }
}
static void sky_body(struct flan_panorama *ctx,int x,int y,int r,bool banded);
#include "barrio.h"
#include "street-acts.h"
static void alley_walk(struct flan_panorama *ctx,uint32_t t,bool pair,bool mexico,uint32_t wall,unsigned speed){
 int width=pair?136:68;if(!pair)ctx->ox=0;
 struct alley a={.ctx=ctx,.night=ctx->ink,.f=pair?85:61,.dist=t/55u,.sub=(int)(t%55u)*16/55};
 /* The horizon sits low so shopfronts and sky fill two thirds of a tall display.
  * One step every 14 units; the bob follows distance, so slowing down settles it. */
 a.cx=width/2+fd_sin((int)(t%1540u)*256/1540)/200;a.cy=99+fd_sin((int)(t%770u)*256/770)/171;
 int x0=ctx->ox,x1=ctx->ox+68;uint32_t c0=a.dist/ACELL;
 if(mexico){a.cx=width/2;a.cy=99;}
 else if(speed>950){a.cx=width/2;a.cy=99+wave((int)(wall/2),1);}
 ctx->street_x=a.cx;ctx->street_y=a.cy;ctx->street_pace=(int)speed;ctx->sky_r=0;
 if(mexico){
  mx_camera(&a,mx_lot(c0));if(a.night)mx_lights(&a,c0);
  ctx->street_x=a.cx;ctx->street_y=a.cy;
 }
 else if(a.night)for(int i=0;i<9;++i)for(int dir=-1;dir<=1;dir+=2)alley_lights(&a,c0+(unsigned)i,dir);
 else for(int i=0;i<7;++i)for(int dir=-1;dir<=1;dir+=2)if(alley_cell(c0+(unsigned)i,dir).type==5)a.tree=1;
 /* Lay down the solid sky and pavement by page. Only stars and
  * the band of haze need individual pixels at night. */
 fd_rect(ctx->pixels,-ctx->origin,28,68,ctx->art_bottom-28,!a.night);
 if(a.night)for(int y=28;y<=a.cy&&y<ctx->art_bottom;++y)for(int x=x0;x<x1;++x){
  int up=a.cy-y;
  if(up<18)alley_px(&a,x,y,up<5?8:4);
  else if(noise((unsigned)(x-a.cx+300)*131u+(unsigned)y*7919u)%331==0)dot(ctx,x,y,1);
 }
 /* A plain sun over the left roofs, a full moon by night: what the eclipse happens to. */
 if(!mexico)sky_body(ctx,act_left(ctx)+(pair?52:22),40,7,false);
 alley_sky_acts(ctx);
 /* Towers of the city beyond the far end of the street. */
 if(mexico)mx_distance(&a,mx_lot(c0),wall);
 else for(unsigned k=0;k<7;++k){unsigned s=noise(k+4409u);int w=5+(int)(s%4),h=9+(int)(s>>4)%26,x=a.cx-25+(int)k*7;
  for(int yy=a.cy-h;yy<=a.cy;++yy)for(int xx=x;xx<x+w;++xx){
   int pane=(xx-x)%2==1&&(a.cy-yy)%3==1,edge=xx==x||yy==a.cy-h;
   alley_px(&a,xx,yy,a.night?(pane&&noise(s+(unsigned)(xx*7+(a.cy-yy)*13))%3==0?16:0):edge?0:pane?4:12);
  }
 }
 /* Paving by scanline: shade or light pools first, then world-bound joints. */
 uint32_t last=0;int resolved=3*32*a.f;
 for(int dy=1;a.cy+dy<ctx->art_bottom;++dy){int y=a.cy+dy,z16=32*a.f*16/dy,z=z16>>4,half=AW*dy/32;
  int left=a.cx-half,right=a.cx+half;
  for(int ring=0;ring<2;++ring)for(int i=0;i<a.lights;++i){const struct flan_alley_light *l=&ctx->lights[i];
   int r=ring?l->r*3/4:l->r,gap=z-l->z;if(gap<0)gap=-gap;if(gap>=r)continue;
   int hw=root_i(r*r-gap*gap),lo=fd_clamp(l->x-hw,-AW,AW),hi=fd_clamp(l->x+hw,-AW,AW);
   int from=fd_clamp(a.cx+alley_fd(lo*dy,32),x0,x1),to=fd_clamp(a.cx+alley_fd(hi*dy,32)+1,x0,x1);
   for(int x=from;x<to;++x)alley_px(&a,x,y,ring?16:8);
  }
  for(int i=0;i<a.lights;++i){const struct flan_alley_light *l=&ctx->lights[i];
   if(y<l->y0||y>=l->y1)continue;
   if(y>=l->y1-2)for(int x=l->sx-1;x<=l->sx+1;++x)alley_px(&a,x,y,16);
   else if((y-l->y0)%3!=2)alley_px(&a,l->sx,y,16);
  }
  if(mexico&&dy>2&&mx_ground(&a,fd_clamp(left,x0,x1),fd_clamp(right+1,x0,x1),z16,y))continue;
  /* Far courses merge in pairs, fours and eights: seams stay 3 px apart or more. */
  int zz=z>1024?1<<20:z*z,far=zz<resolved?0:zz<2*resolved?1:zz<4*resolved?2:zz<8*resolved?3:4;
  uint32_t course=(a.dist*16u+(uint32_t)(a.sub+z16))/(10*16)>>far;
  if(far<4&&dy>1){
   /* Merged far seams are dotted, so distance lightens the paving. */
   if(course!=last){for(int x=fd_clamp(left,x0,x1);x<fd_clamp(right+1,x0,x1);++x)if(!far||((x+y)&1))alley_px(&a,x,y,0);}
   else if(!far){int shift=(int)(noise(course*31u+7u)%13);
    for(int j=-3;j<=3;++j){int wx=j*13+shift-6;if(wx>2-AW&&wx<AW-2)alley_px(&a,a.cx+alley_fd(wx*dy,32),y,0);}
   }
  }
  last=course;
 }
 if(mexico)mx_tracks(&a,mx_lot(c0));
 int extent=mexico?width/2+abs(a.cx-width/2):width/2+2;
 for(int dir=-1;dir<=1;dir+=2)for(int d=1;d<=extent;++d){int x=a.cx+dir*d;if(x>=x0&&x<x1){if(mexico)mx_wall(&a,dir,d);else alley_column(&a,dir,d);}}
 alley_wires(&a,mexico,false);
 if(speed>1150){
  int reach=fd_clamp((int)(speed-1050)/140,1,16);
  for(int k=0;k<6;++k){
   int side=(k&1)?1:-1,dx=width/2-1-(int)((t/80+13*k)%11);
   /* Keep the fast strokes on the shop fronts and paving below the birds. */
   int y=mexico?82+(k*29)%74:46+(k*43)%106;
   line(ctx,a.cx+side*dx,y,a.cx+side*(dx-reach),y+(a.cy-y)*reach/dx,ctx->ink);
  }
 }
 if(mexico){mx_street(&a,c0,wall);mx_weather(&a,mx_lot(c0),wall,speed);return;}
 /* Projecting things from far to near: they cover the street behind them. */
 for(int i=9;i>=0;--i)for(int dir=-1;dir<=1;dir+=2)alley_props(&a,c0+(unsigned)i,dir,t);
 /* Petals only drift where a cherry is near. */
 if(a.tree)for(unsigned i=0;i<5;++i){unsigned tick=t+i*1901u,seed=noise((tick/9100u+i)*47u+61u),life=tick%9100u;
  int x=(int)(seed%(unsigned)width)+wave((int)life/30+(int)i*31,8),y=30+(int)life*112/9100;
  dot(ctx,x,y,a.night);dot(ctx,x+1,y+1,a.night);
 }
}
#undef AG
