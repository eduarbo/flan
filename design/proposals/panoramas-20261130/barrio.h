/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "assets.h"
#include <string.h>
/* A walk through four neighbouring blocks. Locations come from world depth
 * alone. The second clock animates the occupants, never the map. */
enum mx_place { TIANGUIS, ATRIO, PATIOS, TALLERES };
enum mx_event { CALMA, ELOTES, CHURROS, TACOS, DOGOS, ANDAS, TEMPLO, GATOS, BRONCA,
                SOMBRA, SIMI, AMIGOS, FRANELERO, CORREDOR, PERRITO, BICI, PLATILLO };
struct mx_lot {unsigned seed;int zone,event,side;};
static struct mx_lot mx_lot(unsigned n){
 unsigned lap=n/28,i=n%28,block=i<7?0:i<13?1:i<21?2:3;
 unsigned plan=lap?noise(lap+427):0,seed=noise(n+143);
 unsigned zone=(block*((plan&1)?3:1)+(plan>>1))%4;
 static const uint8_t start[]={0,7,13,21};
 unsigned j=i-start[block],k=(plan>>4)&1;
 int event=CALMA;
 if(zone==TIANGUIS){
  if(!j)event=BICI;
  if(j==1+k)event=ELOTES;
  if(j==3+k)event=CHURROS;
  if(j==5+k)event=plan&64?DOGOS:TACOS;
 }else if(zone==ATRIO){
  if(!j)event=GATOS;
  if(j==2+k)event=ANDAS;
  if(j==3+k)event=TEMPLO;
  if(j==5+k)event=PERRITO;
 }else if(zone==PATIOS){
  if(j==k)event=PLATILLO;
  if(j==1+k)event=BRONCA;
  if(j==3+k)event=GATOS;
  if(j==5+k)event=SOMBRA;
  if(j==7)event=BICI;
 }else{
  if(!j)event=FRANELERO;
  if(j==1+k)event=plan&64?TACOS:DOGOS;
  if(j==3+k)event=SIMI;
  if(j==5)event=AMIGOS;
  if(j==6)event=CORREDOR;
 }
 return (struct mx_lot){seed,(int)zone,event,(seed>>4)&1?1:-1};
}
enum mx_face { REJA, ZAGUAN, TIENDA, CORTINA, BALCON, PATIO, PORTAL, TALLER };
static int mx_face(struct mx_lot lot,int side){
 static const uint8_t fronts[][4]={{TIENDA,PORTAL,CORTINA,BALCON},{PORTAL,PATIO,REJA,PATIO},
     {ZAGUAN,BALCON,PATIO,REJA},{TALLER,CORTINA,TIENDA,ZAGUAN}};
 if(lot.side==side){
  if(lot.event==GATOS)return PATIO;
  if(lot.event==TEMPLO)return PATIO;
  if(lot.event==SIMI)return TIENDA;
  if(lot.event==FRANELERO)return TALLER;
 }
 return fronts[lot.zone][(lot.seed>>(side>0?7:12))&3];
}
static const struct alley_part mx_parts[]={
 {REJA, 6,24, 0,37,4,12,AF_EMIT|AF_FRAME|AF_BARS,5},
 {REJA,30,59,10,34,12,16,AF_EMIT|AF_FRAME|AF_BARS,5},
 {REJA,28,61, 8,11,0,0,0,0},
 {ZAGUAN, 8,56, 0,39,4,0,AF_FRAME|AF_SPLIT,24},
 {ZAGUAN,12,52,24,35,12,12,AF_FRAME|AF_BARS|AF_EMIT,4},
 {ZAGUAN,12,28, 5,21,8,0,AF_FRAME,0},{ZAGUAN,36,52, 5,21,8,0,AF_FRAME,0},
 {TIENDA,4,60,0,39,0,16,AF_EMIT|AF_FRAME,0},
 {TIENDA,28,58,0,12,12,0,AF_FRAME,0},
 {TIENDA,28,58,14,32,12,16,AF_SLATS|AF_EMIT,6},
 {TIENDA, 7,23,0,36,4,12,AF_FRAME|AF_EMIT,0},
 {CORTINA,4,60,0,38,8,0,AF_FRAME|AF_SLATS,4},
 {CORTINA,3,61,38,42,0,0,0,0},
 {BALCON,6,24,0,36,4,0,AF_FRAME|AF_SPLIT,9},
 {BALCON,31,57,11,34,0,12,AF_EMIT|AF_FRAME,0},
 {BALCON,6,26,53,81,4,16,AF_EMIT|AF_FRAME|AF_SPLIT,10},
 {BALCON,38,58,53,81,4,16,AF_EMIT|AF_FRAME|AF_SPLIT,10},
 {BALCON,2,62,50,63,16,12,AF_EMIT|AF_FRAME|AF_BARS,5},
 {BALCON,1,63,47,51,0,0,0,0},
 {PATIO,8,34,0,31,4,12,AF_FRAME|AF_EMIT|AF_BARS,4},
 {PATIO,36,64,16,32,16,12,AF_FRAME|AF_EMIT|AF_BARS,6},
 {PORTAL,10,54, 6,50,4,16,AF_EMIT|AF_ROUND|AF_FRAME,0},
 {PORTAL,10,54, 0,28,4,16,AF_EMIT|AF_SPLIT,22},
 {PORTAL, 4,60,25,28,0,0,0,0},
 {TALLER, 5,60,0,42,0,8,AF_EMIT|AF_FRAME,0},
 {TALLER, 5,60,28,42,12,0,AF_FRAME|AF_SLATS,4},
 {TALLER, 9,27,0,15,4,0,AF_FRAME|AF_SLATS,5},
 {TALLER,32,50,0,18,0,0,AF_ROUND,0},{TALLER,36,46,4,14,12,12,AF_ROUND|AF_FRAME|AF_EMIT,0}
};
static void mx_lights(struct alley *a,uint32_t cell){
 for(int k=0;k<7;++k){
  unsigned n=cell+k;struct mx_lot l=mx_lot(n);int z=(int)(n*ACELL-a->dist);
  if(l.event>=ELOTES&&l.event<=TEMPLO)alley_add(a,l.side*16,18,z+38,32);
  for(int dir=-1;dir<=1;dir+=2){
   int f=mx_face(l,dir);
   if(f==TIENDA||f==PORTAL||f==TALLER)alley_add(a,dir*29,24,z+32,29);
   if(alley_pole(n,dir))alley_add(a,dir*(AW-16),80,z+2,44);
  }
 }
}
static int mx_roof(struct mx_lot lot,int face){
 return face==PATIO?34:face==BALCON?91:face==PORTAL?62:51+(int)(lot.seed%4)*4;
}
static void mx_wall(struct alley *a,int dir,int d){
 int x=a->cx+dir*d,z=AW*a->f*16/d;
 unsigned w=a->dist*16u+a->sub+z;
 struct mx_lot lot=mx_lot(w/(ACELL*16));
 int f=mx_face(lot,dir),u=w%(ACELL*16),du=z/d+1,j=u/16;
 int high=mx_roof(lot,f),top=alley_wy(a,d,high),base=alley_wy(a,d,0);
 alley_light_column(a,dir,d,z/16);
 int lit=(lot.seed&(dir>0?2:4))||f==TIENDA||f==PORTAL||f==TALLER;
 int finish=(lot.seed&(dir>0?128:64))?12:16;
 alley_span(a,x,top,base,j<2?4:finish,0);
 alley_span(a,x,alley_wy(a,d,7),base,4,0);
 alley_span(a,x,top,alley_wy(a,d,high-3),0,1);
 for(unsigned i=0;i<sizeof mx_parts/sizeof *mx_parts;++i)
  if(mx_parts[i].type==f)alley_part(a,&mx_parts[i],x,d,u,du,lit);
 if(f==TIENDA&&j>28&&j<58&&j%5<3&&du<30)
  for(int h=14;h<32;h+=6)alley_span(a,x,alley_wy(a,d,h+4),alley_wy(a,d,h),0,1);
 /* Ribbed rooftop water tanks, a narrow cornice and a raised curb. */
 if(f!=PATIO&&f!=PORTAL&&(lot.seed&32)&&j>=32&&j<52){
  int b=high+16-(j<35||j>=49?3:0);
  alley_span(a,x,alley_wy(a,d,b),top,0,1);
  if(j>33&&j<49)for(int h=3;h<14;h+=6){
   int y=alley_wy(a,d,high+h);alley_span(a,x,y,y+1,8,0);
  }
 }
 alley_span(a,x,base,base+1,0,1);
 alley_span(a,x,base+1,base+d/10+1,j%16?12:0,0);
 alley_px(a,x,base+d/10+1,0);
}
struct mx_actor{struct flan_panorama *ctx;int x,y,q,outline;};
static void mx_box(const struct mx_actor *m,int x,int y,int w,int h,int ink){
 int x0=m->x+alley_fd(x*m->q,16),y0=m->y+alley_fd(y*m->q,16);
 int dx=m->x+alley_fd((x+w)*m->q,16)-x0,dy=m->y+alley_fd((y+h)*m->q,16)-y0;
 if(dx<=0||dy<=0)return;
 if(m->outline)rect(m->ctx,x0-1,y0-1,dx+2,dy+2,!m->ctx->ink);
 else rect(m->ctx,x0,y0,dx,dy,ink);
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
/* Tiny silhouettes and outlines projected in the same units as the stalls. */
static void mx_line(const struct mx_actor *m,int x,int y,int u,int v,int ink){
 int a=m->x+alley_fd(x*m->q,16),b=m->y+alley_fd(y*m->q,16);
 int i=m->x+alley_fd(u*m->q,16),j=m->y+alley_fd(v*m->q,16);
 if(!m->outline){line(m->ctx,a,b,i,j,ink);return;}
 for(int d=-1;d<=1;d+=2){
  line(m->ctx,a+d,b,i+d,j,!m->ctx->ink);
  line(m->ctx,a,b+d,i,j+d,!m->ctx->ink);
 }
}
static void mx_oval(const struct mx_actor *m,int x,int y,int w,int h,int ink){
 oval(m->ctx,m->x+alley_fd(x*m->q,16),m->y+alley_fd(y*m->q,16),
      w*m->q/16+m->outline,h*m->q/16+m->outline,!m->outline&&ink==m->ctx->ink?16:0);
}
static void mx_wheel(struct mx_actor m,int x,int y,int r){
 int c=m.ctx->ink;
 mx_oval(&m,x,y,r,r,c);mx_oval(&m,x,y,r-1,r-1,!c);mx_box(&m,x,y,1,1,c);
}
static void mx_triciclo(struct mx_actor m,int food,int beat){
 int c=m.ctx->ink,b=!c;
 mx_wheel(m,-7,-4,4);mx_wheel(m,8,-4,4);
 mx_line(&m,-7,-4,-11,-16,c);mx_line(&m,-14,-16,-9,-16,c);
 mx_line(&m,-7,-4,0,-4,c);mx_line(&m,-9,-10,0,-4,c);
 mx_line(&m,0,-4,-2,-12,c);mx_box(&m,-4,-12,5,2,c);
 mx_box(&m,1,-12,15,7,c);mx_box(&m,2,-11,13,4,b);
 if(food==BICI)return;
 mx_box(&m,-4,-28,1,17,c);
 if(food==ELOTES){
  /* Umbrella, lidded steamer, a cob with kernels and two lime halves. */
  for(int y=0;y<6;++y){
   int r=2+root_i(144-(6-y)*(6-y)*4);
   mx_box(&m,-r,-32+y,2*r+1,1,c);
   if(y)for(int d=-1;d<=1;d+=2)mx_box(&m,d*r/2-1,-32+y,3,1,b);
  }
  for(int j=-13;j<14;j+=5)mx_box(&m,j,-26,3,2,c);
  mx_box(&m,0,-19,9,7,c);mx_box(&m,1,-17,5,4,b);mx_box(&m,3,-20,3,1,c);
  mx_oval(&m,12,-18,3,5,c);mx_line(&m,12,-12,12,-16,c);
  for(int j=0;j<4;++j)mx_box(&m,11+(j&1),-21+2*j,2,1,b);
  mx_line(&m,12,-13,8,-16,c);mx_line(&m,12,-13,16,-17,c);
 }else{
  /* Striped canopy, pan of oil and ridged sticks in a paper cone. */
  mx_box(&m,-9,-29,26,4,c);
  for(int i=-8;i<17;i+=4){mx_box(&m,i,-28,2,4,b);mx_box(&m,i+2,-25,2,2,c);}
  mx_oval(&m,3,-15,6,3,c);mx_oval(&m,3,-16,4,1,b);
  for(int j=-1;j<=1;++j)mx_line(&m,12+j,-16,12+3*j,-22-(j==0),c);
  for(int j=0;j<6;++j)mx_box(&m,12-j/2,-12-j,1+2*(j/2),1,c);
 }
 for(int j=0;j<3;++j)mx_box(&m,4+wave(beat*18+j*48,2),-20-j*2-(beat&1),2,1,c);
}
static void mx_cross(struct mx_actor m,int x,int y,int c){
 mx_box(&m,x-1,y-10,2,11,c);mx_box(&m,x-4,y-7,8,2,c);
}
static void mx_temple(struct mx_actor m,int beat){
 int c=m.ctx->ink,b=!c;
 mx_oval(&m,0,-45,15,19,c);mx_oval(&m,0,-45,13,17,b);mx_cross(m,0,-63,c);
 mx_box(&m,-21,-48,42,48,c);mx_box(&m,-20,-46,40,44,b);
 for(int d=-1;d<=1;d+=2){
  int x=d*17;
  mx_box(&m,x-6,-62,13,62,c);mx_box(&m,x-5,-61,11,59,b);
  mx_oval(&m,x,-62,6,10,c);mx_oval(&m,x,-62,4,8,b);mx_cross(m,x,-71,c);
  mx_box(&m,x-7,-64,15,3,c);mx_box(&m,x-7,-46,15,3,c);
  mx_oval(&m,x,-55,4,4,c);mx_box(&m,x-4,-55,9,7,c);
  int bell=x+wave(beat*11,1);
  mx_box(&m,bell-1,-55,3,4,b);mx_box(&m,bell-2,-52,5,1,b);
  for(int j=-1;j<=1;j+=2)mx_box(&m,x+j*3,-40,1,38,c);
  mx_line(&m,d*11,-43,0,-54,c);
 }
 mx_wheel(m,0,-36,6);mx_box(&m,-4,-36,9,1,c);mx_box(&m,0,-40,1,9,c);
 mx_oval(&m,0,-17,9,9,c);mx_box(&m,-9,-17,19,17,c);
 mx_box(&m,0,-23,1,23,b);mx_box(&m,-3,-11,7,1,b);
}
static void mx_procesion(struct mx_actor m,int beat){
 int c=m.ctx->ink,b=!c,k=(beat/2)&1;
 /* Flowers round the niche, borne on two shoulders. */
 mx_oval(&m,0,-26+k,7,9,c);mx_oval(&m,0,-26+k,5,7,b);
 mx_cross(m,0,-21+k,c);
 for(int i=-8;i<=8;i+=4)mx_oval(&m,i,-20+k,2,2,c);
 mx_box(&m,-13,-18+k,27,2,c);
 for(int i=-2;i<=2;++i){
  int x=9*i,step=(i+k)&1,y=step+abs(i);
  mx_oval(&m,x,-15+y,3,4,c);mx_box(&m,x-2,-15+y,4,2,b);
  mx_box(&m,x-3,-11+y,7,8,c);mx_box(&m,x-2,-10+y,5,5,b);
  mx_box(&m,x-3,-4,2,4-step,c);mx_box(&m,x+1,-4,2,3+step,c);
  if(abs(i)==2){
   int side=i/2;
   mx_box(&m,x+side*4,-18,2,10,c);mx_oval(&m,x+side*4,-20,1,2+(beat&1),1);
   mx_box(&m,x+side*4,-19,1,1,0);
  }
 }
}
static void mx_dog(struct mx_actor m,int d,int beat,int rise){
 int c=m.ctx->ink,b=!c,k=beat&1,x=d*(6-rise/4),y=-9-rise;
 mx_box(&m,-6,-8,12,5,c);mx_line(&m,-6*d,-6,-10*d,-10+2*k,c);
 for(int i=-1;i<=1;i+=2){
  mx_box(&m,i*4+k-1,-4,2,4,c);
  if(rise)mx_line(&m,i*4,y+4,i*(5+rise/6),y+9+k,c);
 }
 mx_box(&m,x-3,y+2,6,4+rise,c);mx_box(&m,x-3,y-3,7,6,c);
 mx_box(&m,x+d*3-1,y,4,2,c);mx_box(&m,x+d,y-1,1,1,b);
 if(rise){
  int r=rise/4;
  mx_oval(&m,x,y+6,3+r,3+r/2,c);
  for(int j=0;j<r;++j)mx_box(&m,x-r+j,y+j+7,2*(r-j)+1,3,c);
  mx_box(&m,x-2,y+1,4,2,b);
  for(int i=-1;i<=1;i+=2){
   mx_line(&m,x+4*i,y-7,x+i,y-2,c);
   mx_line(&m,x+4*i,y-7,x+3*i,y-1,c);
   mx_line(&m,x+i*r,y+6,x+i*(r+4),y+10+k,c);
   mx_line(&m,x+i*(r+4),y+10+k,x+i*(r+6),y+8,c);
   mx_box(&m,x+i*2-1,y-1,2,1,1);mx_box(&m,x+i*2-1,y,2,1,0);
  }
 }else mx_box(&m,x-d*2-1,y-1,2,4,b);
}
static void mx_cats(struct mx_actor m,int beat){
 int c=m.ctx->ink;
 for(int i=-1;i<=1;i+=2){
  int x=7*i,h=i<0?6:4+wave(beat*5,1);
  mx_oval(&m,x,-h,4,h,c);mx_oval(&m,x,-2*h,4,3,c);
  for(int j=-1;j<=1;j+=2){
   mx_line(&m,x+j*3,-2*h-5,x+j*2,-2*h,c);
   mx_box(&m,x+j*2,-2*h,1,1,!c);
  }
  mx_line(&m,x,-2,x+i*7,-6,c);mx_line(&m,x+i*7,-6,x+i*8+wave(beat*9,2),-10,c);
 }
}
static void mx_sky(struct alley *a,int z,int beat){
 struct flan_panorama *ctx=a->ctx;
 int x=a->cx+wave(beat*2,14),y=alley_y(a,103,z)+wave(beat*5,2);
 int r=fd_clamp(18*a->f*16/z,1,16);
 if(y<16)return;
 if(r>=5){
  int light[]={x-2,y,x+2,y,x+r,99,x-r,99};poly_edges(ctx,light,4,4,0);
 }
 oval(ctx,x,y-2,r/2,r/2,16);oval(ctx,x,y,r,r/4,16);
 rect(ctx,x-r,y,2*r,2,0);
 for(int j=-r+beat%4;j<r;j+=4)dot(ctx,x+j,y,1);
}
static void mx_cables(struct alley *a,int z,int beat,bool shirts){
 struct flan_panorama *ctx=a->ctx;int c=ctx->ink;
 int h=shirts?54:74,y=alley_y(a,h,z);
 if(y<16)return;
 for(int j=-5;j<=5;++j){
  int x=alley_x(a,6*j,z),next=alley_x(a,6*(j+1),z);
  int top=alley_y(a,h+j*j/3,z),w=next-x;
  line(ctx,x,top,next,alley_y(a,h+(j+1)*(j+1)/3,z),c);
  if(w<3||(shirts&&(j%2||abs(j)>3)))continue;
  int f=wave(beat*11+j*27,w/5+1);
  if(shirts){
   rect(ctx,x,top,w,w,c);rect(ctx,x-w/4,top,w+w/2,w/3,c);
   rect(ctx,x+w/3,top,w/3,w/4,!c);rect(ctx,x+f,top+w-1,w,2,c);
  }else{
   rect(ctx,x,top,w-1,w*2/3+f,c);dot(ctx,x+w/2-1,top+w/3,!c);
   if(w>=6)rect(ctx,x+1,top+1,w-3,1,!c);
  }
 }
}
static void mx_front(struct alley *a,struct mx_lot l,int side,int z0){
 struct flan_panorama *ctx=a->ctx;
 int face=mx_face(l,side),z=z0+35*16,q=z>ANEAR?a->f*256/z:0;
 if(q<4)return;
 if(face==PATIO&&l.event!=TEMPLO){
  /* A jacaranda behind the iron gate. */
  int x=alley_x(a,side*33,z),y=alley_y(a,68,z),r=q;
  line(ctx,x,alley_y(a,34,z),x-side*r/2,y,0);
  for(int j=-2;j<=2;++j){
   int u=x+j*r/2,v=y-(4-j*j)*r/5;
   oval(ctx,u,v,r*3/4,r*2/3,a->night?4:12);
   ring(ctx,u,v,r*3/4,r*2/3,0);
   line(ctx,x-side*r/2,y+r/2,u,v,0);
  }
 }else if(face==TIENDA||face==TALLER||l.zone==TIANGUIS){
  /* Striped lona stretched from a parapet to a rail over the pavement. */
  int out=l.zone==TIANGUIS?15:8;
  for(int i=7;i>=0;--i){
   int v=z0+i*128,u=v+128;if(u<=ANEAR)continue;
   if(v<ANEAR)v=ANEAR;
   int p[]={alley_x(a,side*AW,v),alley_y(a,47,v),alley_x(a,side*AW,u),alley_y(a,47,u),
            alley_x(a,side*(AW-out),u),alley_y(a,40,u),alley_x(a,side*(AW-out),v),alley_y(a,40,v)};
   poly_edges(ctx,p,4,i&1?16:4,4);
   line(ctx,p[6],p[7],p[6],alley_y(a,38,v),0);
  }
 }
 /* A sign belongs to a business, not to every patch of blank wall. */
 if(side==l.side&&q>=6){
  const char *name=l.event==ELOTES?"ELOTES":l.event==CHURROS?"CHURROS":
       l.event==FRANELERO?"AIRE":l.event==BICI?"BICI":
       l.event!=CALMA?NULL:face==TIENDA?((l.seed&4)?"PAN":"HIELO"):face==CORTINA?"COPIAS":NULL;
  if(name){
   struct mx_actor m={ctx,alley_x(a,side*23,z),alley_y(a,53,z),fd_clamp(q*3/4,3,24),0};
   int w=6*(int)strlen(name)+2;
   line(ctx,m.x,m.y,alley_x(a,side*AW,z),alley_y(a,58,z),0);
   mx_box(&m,-w/2-1,-6,w+2,12,0);mx_box(&m,-w/2,-5,w,10,1);
   for(int j=0;name[j];++j){
    const char *glyph=strchr(flan_font_chars,name[j]);if(!glyph)continue;
    for(int y=0;y<7;++y)for(int x=0;x<5;++x)
     if(flan_font[glyph-flan_font_chars][y]&(16>>x))mx_box(&m,-w/2+2+6*j+x,y-4,1,1,0);
   }
  }
 }
 if(l.event==SIMI&&side==l.side){
  struct mx_actor m={ctx,alley_x(a,side*26,z),alley_y(a,43,z),q,0};
  mx_box(&m,-3,-16,6,16,0);mx_box(&m,-8,-11,16,6,0);
  mx_box(&m,-2,-15,4,14,1);mx_box(&m,-7,-10,14,4,1);
 }
}
static void mx_street(struct alley *a,uint32_t cell,uint32_t wall){
 struct flan_panorama *ctx=a->ctx;
 int beat=(int)(wall/145);
 for(int k=8;k>=0;--k){
  unsigned n=cell+k;
  struct mx_lot l=mx_lot(n);
  int z0=(int)(n*ACELL-a->dist)*16-a->sub,z=z0+(36+(int)(l.seed%11))*16;
  if(z0+ACELL*16<=ANEAR)continue;
  for(int side=-1;side<=1;side+=2)mx_front(a,l,side,z0);
  if(z>ANEAR){
   if(l.event==ANDAS)mx_cables(a,z,beat,false);
   if(l.zone==PATIOS&&l.event==CALMA)mx_cables(a,z,beat,true);
   if(l.event==PLATILLO&&a->night)mx_sky(a,z,beat);
   int side=l.side,base=alley_y(a,0,z),q=a->f*208/z;
   /* A paper edge separates moving silhouettes from windows and cobbles.
    * Distant figures merge into the street rather than flickering. */
   if(q>=3)for(int edge=q>=8&&l.event!=TEMPLO;edge>=0;--edge){
    struct mx_actor m={ctx,alley_x(a,side*17,z),base,q,edge};
    switch(l.event){
    case BICI:case ELOTES:case CHURROS:mx_triciclo(m,l.event,beat);break;
    case TACOS:case DOGOS:mx_cart(m,l.event==TACOS,beat);break;
    case TEMPLO:
     m.x=alley_x(a,side*32,z);m.q=a->f*230/z;mx_temple(m,beat);break;
    case ANDAS:
     m.x=alley_x(a,side*5+wave(beat*2,4),z);
     mx_procesion(m,beat);break;
    case SIMI:mx_simi(m,beat);break;
    case AMIGOS:mx_person(m,2,beat);m.x-=side*q*13/16;mx_person(m,2,beat+1);break;
    case FRANELERO:mx_person(m,1,beat);break;
    case CORREDOR:m.x=alley_x(a,side*13+wave(beat*5,5),z);mx_person(m,3,beat);break;
    case GATOS:
     m.x=alley_x(a,side*33,z);m.y=alley_y(a,34,z);mx_cats(m,beat);break;
    case BRONCA:
     for(int d=-1;d<=1;d+=2){
      m.x=alley_x(a,d*(8+wave(beat*23,3)),z);m.y=base-(beat%4==d+1?q/8:0);
      mx_dog(m,-d,beat,0);
      mx_box(&m,12*d,-2-(beat%3),2,1,ctx->ink);
     }
     break;
    case SOMBRA:case PERRITO:{
     int rise=l.event==SOMBRA&&a->night?fd_clamp((128-z/16)/3,0,24):0;
     m.x=alley_x(a,side*11+wave(beat*6,3),z);mx_dog(m,-side,beat,rise);break;
    }
    default:break;
    }
   }
  }
  alley_pole_draw(a,n,l.side,z0);
  alley_pole_draw(a,n,-l.side,z0);
 }
}
