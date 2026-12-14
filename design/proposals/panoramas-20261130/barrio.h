/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Callejón mexicano. Both panels project the same street. One facade per
 * cell, painted by depth, with a second, slower clock for street life. */
static void mx_wall(struct alley *a,int dir,int d){
 int x=a->cx+dir*d,depth=AW*a->f*16/d;
 unsigned w=a->dist*16u+a->sub+depth,cell=w/(ACELL*16),u=w/16%ACELL;
 unsigned seed=noise(cell*17u+(dir>0?7u:4u));
 int high=56+(int)(seed%4)*13,top=alley_wy(a,d,high),base=alley_wy(a,d,0);
 int wall=a->night?4:((seed&8)?12:16),trim=a->night?12:0;
 for(int y=top;y<=base&&y<160;++y){
  if(y<28)continue;
  int h=32+alley_fd((a->cy-y)*AW,d),b=wall;
  if(h<6||h>high-4||u<2||u>61)b=trim;
  if(u>7&&u<26&&h<39){
   b=h>35?trim:((u-8)%5==0||h%10==0)?4:0;
   if(u==12&&h==15)b=16;
  }
  if(u>30&&u<57&&h>12&&h<34){
   b=(!((u-30)%5)||h==13||h==32||h==22)?0:a->night?16:4;
  }
  if(h>45&&h<high-7&&u%24>6&&u%24<18)b=(h%11==0||u%24==12)?trim:a->night?12:0;
  if(h==42||h==43)b=trim;
  alley_px(a,x,y,b);
 }
 /* Tinacos, rooftops and the curb. */
 if(u>=35&&u<49&&seed%3)alley_span(a,x,alley_wy(a,d,high+16),top,0,1);
 if(u>=34&&u<50&&seed%3)alley_px(a,x,alley_wy(a,d,high+16),trim);
 alley_span(a,x,base,base+d/11+1,u%14?8:0,1);
 alley_px(a,x,base+d/11+1,trim);
}
struct mx_actor{struct flan_panorama *ctx;int x,y,q;};
static void mx_box(const struct mx_actor *m,int x,int y,int w,int h,int ink){
 int x0=m->x+alley_fd(x*m->q,16),y0=m->y+alley_fd(y*m->q,16);
 int dx=m->x+alley_fd((x+w)*m->q,16)-x0,dy=m->y+alley_fd((y+h)*m->q,16)-y0;
 if(dx>0&&dy>0)rect(m->ctx,x0,y0,dx,dy,ink);
}
/* Dr. Simi. The planted shoes stay on the curb as his shoulders
 * sway, the coat follows and the fist goes up on the offbeat. */
static void mx_simi(struct mx_actor m,unsigned beat){
 int ink=m.ctx->ink,paper=!ink,lean=beat%4==0?-1:beat%4==2?1:0;
 for(int d=-1;d<=1;d+=2){
  int x=d*4;
  mx_box(&m,x-3,-8,6,8,ink);mx_box(&m,x-2,-7,4,5,paper);
  mx_box(&m,x-3+d,-3,6,3,ink);mx_box(&m,x-2+d,-2,4,1,paper);
 }
 m.x+=lean*m.q/16;
 int up=(beat&2)?1:-1;
 for(int d=-1;d<=1;d+=2){
  int lift=d==up?5+(beat&1)*2:0;
  for(int i=0;i<5;++i){
   int x=d*(6+i),y=-15-i*lift/4;
   mx_box(&m,x-2,y-2,5,6,ink);mx_box(&m,x-1,y-1,3,4,paper);
  }
  mx_box(&m,d*12-2,-18-lift,5,5,ink);mx_box(&m,d*12-1,-17-lift,3,3,paper);
 }
 mx_box(&m,-8,-17,16,11,ink);mx_box(&m,-7,-16,14,9,paper);
 mx_box(&m,-6,-18,12,4,paper);mx_box(&m,-1,-17,3,5,ink);
 mx_box(&m,0,-12,1,4,ink);mx_box(&m,3,-12,3,1,ink);
 m.x+=lean*m.q/16;m.y-=(beat&1)*m.q/16;
 mx_box(&m,-6,-30,12,14,ink);mx_box(&m,-4,-31,8,2,ink);
 mx_box(&m,-8,-27,16,8,ink);mx_box(&m,-5,-29,10,11,paper);
 mx_box(&m,-3,-30,6,2,paper);mx_box(&m,-7,-26,14,6,paper);
 for(int d=-1;d<=1;d+=2){
  mx_box(&m,d*7-1,-29,3,1,ink);mx_box(&m,d*8-1,-25,2,4,ink);
  mx_box(&m,d*3-1,-27,3,1,ink);mx_box(&m,d*3,-25,1,2,ink);
  mx_box(&m,d*3-3,-22,6,3,ink);mx_box(&m,d*3-2,-21,4,2,paper);
 }
 mx_box(&m,-2,-23,5,2,ink);mx_box(&m,-1,-23,3,1,paper);
 mx_box(&m,-2,-19,4,2,ink);mx_box(&m,-1,-18,2,1,paper);
}
static void mx_person(struct mx_actor m,unsigned kind,unsigned beat){
 int ink=m.ctx->ink,paper=!ink,k=beat&1,run=kind==3;
 /* Cap, face and loose pants. The runner carries a tied sack. */
 mx_box(&m,-4,-25,8,8,ink);mx_box(&m,-3,-22,6,4,paper);
 mx_box(&m,-2,-21,1,1,ink);mx_box(&m,1,-21,1,1,ink);
 mx_box(&m,-5,-24,10,2,ink);
 mx_box(&m,-5,-17,10,11,ink);
 for(int d=-1;d<=1;d+=2){
  int leg=run&&k?2:0,foot=d*(3+leg);
  mx_box(&m,foot-2,-7,4,6,ink);mx_box(&m,foot-2,-2,5,2,ink);mx_box(&m,foot-1,-2,3,1,paper);
 }
 if(kind==1){ /* Viene viene, reflective vest and a waving rag. */
  mx_box(&m,-4,-13,8,2,paper);mx_box(&m,-4,-9,8,1,paper);
  mx_box(&m,4,-18-3*k,3,6+3*k,ink);mx_box(&m,6,-22-3*k,6,5,ink);
  mx_box(&m,7,-21-3*k,4,3,paper);
 }else if(kind==2){ /* Check shirt, sunglasses and bandana. */
  for(int i=-3;i<5;i+=3)mx_box(&m,i,-16,1,9,paper);
  for(int i=-15;i<-6;i+=3)mx_box(&m,-4,i,8,1,paper);
  mx_box(&m,-4,-22,8,2,ink);mx_box(&m,-6,-25,4,2,ink);
 }else if(run){
  mx_box(&m,-3,-20,6,3,ink);mx_box(&m,-10,-15+k,7,8,ink);
  mx_box(&m,-8,-17+k,3,3,ink);mx_box(&m,-9,-13+k,5,4,paper);
  mx_box(&m,4,-14-k,4,3,ink);

 }
}
static void mx_cart(struct mx_actor m,bool tacos,unsigned beat){
 int ink=m.ctx->ink,paper=!ink;
 mx_box(&m,-12,-28,24,26,ink);mx_box(&m,-11,-26,22,23,paper);
 mx_box(&m,-13,-29,26,9,ink);
 /* TACOS / DOGOS in a 3x5 sign. */
 static const uint8_t signs[2][5][5]={
  {{6,5,5,5,6},{7,5,5,5,7},{7,4,5,5,7},{7,5,5,5,7},{7,4,7,1,7}},
  {{7,2,2,2,2},{7,5,7,5,5},{7,4,4,4,7},{7,5,5,5,7},{7,4,7,1,7}}};
 for(int i=0;i<5;++i)for(int r=0;r<5;++r)for(int c=0;c<3;++c)
  if(signs[tacos][i][r]&(4>>c))mx_box(&m,-9+i*4+c,-27+r,1,1,paper);
 for(int i=-12;i<12;i+=4)mx_box(&m,i,-20,2,2,ink);
 mx_box(&m,-12,-10,24,2,ink);
 for(int s=-1;s<=1;s+=2){mx_box(&m,s*8-2,-4,4,4,ink);mx_box(&m,s*8-1,-3,2,2,paper);}
 if(tacos){
  mx_box(&m,-6,-18,1,8,ink);
  for(int i=0;i<6;++i)mx_box(&m,-8+i/3,-17+i,6-2*(i/3),1,ink);
  mx_box(&m,-6,-18+(int)(beat%4),4,1,paper);
 }else for(int i=0;i<2;++i)mx_box(&m,-9,-14+i*2,8,1,ink);
 mx_box(&m,3,-16,5,6,ink);mx_box(&m,4,-14,3,2,paper);mx_box(&m,2,-16,7,1,ink);
 for(int s=0;s<3;++s)mx_box(&m,-6+wave((int)beat*22+s*55,2),-31-s*2,2,1,ink);
}
static void mx_street(struct alley *a,uint32_t cell,uint32_t wall){
 struct flan_panorama *ctx=a->ctx;int ink=ctx->ink;
 unsigned beat=wall/145;
 for(int k=5;k>=0;--k){
  unsigned n=cell+(unsigned)k;
  int z=(int)(n*ACELL-a->dist)*16-a->sub+36*16;
  if(z<ANEAR)continue;
  int side=n%2?1:-1,y=alley_y(a,71,z);
  /* A sagging strand of cut-paper pennants. */
  if(y>17&&k<4){
   int w=fd_clamp(5*a->f*16/z,2,14);
   for(int j=-6;j<=6;++j){
    int x=alley_x(a,5*j,z),h=y-j*j/4+wave((int)(wall/11)+20*j,1);
    if(j<6)line(ctx,x,h,alley_x(a,5*j+5,z),y-(j+1)*(j+1)/4+wave((int)(wall/11)+20*(j+1),1),ink);
    rect(ctx,x-w/2,h,w-1,w,ink);
    if(w>=5){dot(ctx,x-1,h+w/2,!ink);dot(ctx,x,h+w/2,!ink);dot(ctx,x-1,h+w-1,!ink);}
   }
  }
  int q=a->f*256/z;
  if(q<5)continue;
  int base=alley_y(a,0,z);
  struct mx_actor m={ctx,alley_x(a,side*19,z),base,q};
  if(n%5==0||n%5==2)mx_cart(m,n%5==0,beat);
  else if(n%5==1){
   mx_box(&m,-3,-44,6,16,ink);mx_box(&m,-8,-39,16,6,ink);
   mx_box(&m,-2,-43,4,14,!ink);mx_box(&m,-7,-38,14,4,!ink);
   mx_simi(m,beat);
  }else if(n%5==3){
   /* A pair of friends outside a shop. */
   mx_person(m,2,beat);m.x-=side*(q*12/16);mx_person(m,2,beat+1);
  }else{
   m.x+=wave((int)(wall/10),5);mx_person(m,3,beat);
  }
  m.x=alley_x(a,-side*15,z);
  if(n%3==0)mx_person(m,1,beat);
  else{
   /* Street dog, floppy ear, wagging tail and alternating stride. */
   m.x+=wave((int)(wall/12)+k*31,6);
   mx_box(&m,-6,-8,11,5,ink);mx_box(&m,-8,-12,5,7,ink);
   mx_box(&m,-10,-9,4,3,ink);mx_box(&m,-7,-10,1,1,!ink);
   mx_box(&m,-5,-11,2,4,!ink);mx_box(&m,5,-10+(beat&1)*2,2,5,ink);
   for(int d=-1;d<=1;d+=2)mx_box(&m,d*4+(int)(beat&1)-1,-4,2,4,ink);
  }
 }
}
