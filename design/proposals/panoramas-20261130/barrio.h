/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "assets.h"
#include <string.h>
/* A block has three beats and room between them. The two ends vary by
 * one lot independently. A seeded permutation visits the ten different
 * neighbourhoods once each before the next shuffle. No shared RNG state. */
enum mx_place { TIANGUIS, PLAZA, CANCHA, COSTA, ATRIO, TALLERES, LOMAS, FERIA, VIA, PATIOS, MX_ZONES };
enum mx_event { CALMA, ELOTES, CHURROS, TACOS, DOGOS, ANDAS, TEMPLO, GATOS, BRONCA,
                SOMBRA, SIMI, AMIGOS, FRANELERO, CORREDOR, PERRITO, BICI, PLATILLO,
                KIOSCO, FUENTE, BANCA, PORTERIA, ENREDADO, COBRO, PALMERA, LANCHA,
                VOCHO, MOTOR, ARRANCA, GLOBOS, RUEDA, PINATA, GAS, FIERRO, TREN,
                APARTADO, PANADERO, TENIS, TAMAL, PESCADO, LADRON, SIESTA, LUCES,
                FIESTA, CONFETI, VAPOR, AGUA, BANDADA, AHUEJOTE, TRAJINERA, MX_EVENTS };
struct mx_lot { unsigned seed,plan;uint8_t zone,event,index,len;int8_t side; };
static struct mx_lot mx_lot(unsigned n){
 unsigned group=n/24,pos=n%24,cut=noise(group+37),a=7+cut%3,b=15+(cut>>6)%3;
 unsigned part=(pos>=a)+(pos>=b),block=3*group+part,lap=block/MX_ZONES;
 unsigned j=pos-(part==0?0:part==1?a:b),len=part==0?a:part==1?b-a:24-b;
 unsigned shuffle=lap?noise(lap+427):0,plan=noise(block+119),seed=noise(n+143);
 static const uint8_t stride[]={1,3,7,9};
 /* Even offsets prevent a repeated zone across a shuffle boundary. */
 unsigned place=((block%MX_ZONES)*stride[shuffle&3]+2*((shuffle>>4)%5))%MX_ZONES;
 static const uint8_t stories[MX_ZONES][2][3]={
  {{ELOTES,CHURROS,TACOS},{TAMAL,VAPOR,DOGOS}},
  {{BANCA,KIOSCO,FUENTE},{PANADERO,FUENTE,BANDADA}},
  {{COBRO,ENREDADO,PORTERIA},{PERRITO,COBRO,PORTERIA}},
  {{PALMERA,LANCHA,PALMERA},{AHUEJOTE,TRAJINERA,AHUEJOTE}},
  {{GATOS,ANDAS,TEMPLO},{GLOBOS,TEMPLO,ANDAS}},
  {{VOCHO,MOTOR,ARRANCA},{FRANELERO,SIMI,AMIGOS}},
  {{TENIS,AGUA,GATOS},{BICI,APARTADO,CORREDOR}},
  {{GLOBOS,RUEDA,PINATA},{LUCES,FIESTA,CONFETI}},
  {{GAS,TREN,FIERRO},{FIERRO,TREN,GAS}},
  {{PLATILLO,BRONCA,SOMBRA},{PESCADO,LADRON,SIESTA}}
 };
 unsigned variant=lap&1;
 /* The opening walk introduces the stalls, ball, mechanic and fair.
  * Later visits can start on a different house and linger at either end. */
 unsigned first=(plan&1),mid=(len-1)/2+((plan>>1)&1),last=len-1-((plan>>3)&1);
 if(!block)first=1;
 if(place==COSTA)mid=len/2;
 if(mid<first+2)mid=first+2;
 if(mid+2>last)last=mid+2;
 if(last>=len){first=0;mid=2;last=len-1;}
 /* Fixed scenery belongs inside an opening, never on its closing wall. */
 if(place==CANCHA||place==PLAZA||place==ATRIO){first=0;mid=(len-2)/2;last=len-2;}
 if(place==VIA){mid=len/2;first=mid-2;last=mid+2;}
 unsigned beat=j==first?0:j==mid?1:j==last?2:3;
 int event=beat<3?stories[place][variant][beat]:CALMA;
 int side=((seed>>4)&1)?1:-1;
 if(place==TALLERES&&!variant)side=(plan&4)?1:-1;
 if(place==VIA&&(event==GAS||event==FIERRO))side=(plan&4?1:-1)*(j<mid?1:-1);
 if(place==CANCHA||place==ATRIO||place==LOMAS||event==RUEDA||event==KIOSCO||
    (place==PLAZA&&event==FUENTE&&variant))side=(plan&4)?1:-1;
 if(place==LOMAS&&event==CORREDOR)side=-side;
 if(place==COSTA)side=(plan&4)?-1:1;
 return (struct mx_lot){seed,plan,place,event,j,len,side};
}
enum mx_face { REJA, ZAGUAN, TIENDA, CORTINA, BALCON, PATIO, PORTAL, TALLER, ABIERTO };
static int mx_face(struct mx_lot lot,int side){
 static const uint8_t fronts[MX_ZONES][4]={
  {TIENDA,PORTAL,CORTINA,BALCON},{PORTAL,PATIO,PORTAL,BALCON},
  {PATIO,REJA,PATIO,ZAGUAN},{TIENDA,PORTAL,PATIO,REJA},
  {PORTAL,PATIO,REJA,PATIO},{TALLER,CORTINA,TIENDA,ZAGUAN},
  {BALCON,ZAGUAN,REJA,BALCON},{TIENDA,CORTINA,PATIO,PORTAL},
  {TALLER,CORTINA,REJA,PATIO},{ZAGUAN,BALCON,PATIO,REJA}};
 if(lot.zone==COSTA&&side==lot.side)return ABIERTO;
 if(lot.zone==VIA&&lot.index&&lot.index+1<lot.len)return ABIERTO;
 if(lot.zone==ATRIO&&lot.side==side&&lot.index&&lot.index+1<lot.len)return ABIERTO;
 if((lot.zone==PLAZA||lot.zone==CANCHA||lot.zone==FERIA)&&lot.index&&lot.index+1<lot.len)
  return ABIERTO;
 if(lot.side==side){
  if(lot.event==GATOS||lot.event==LADRON||lot.event==SIESTA)return PATIO;
  if(lot.zone==CANCHA&&lot.index+1==lot.len)return REJA;
  if(lot.event==TEMPLO)return PATIO;
  if(lot.event==SIMI)return TIENDA;
  if(lot.event==VOCHO||lot.event==MOTOR||lot.event==ARRANCA||lot.event==FRANELERO)return TALLER;
 }
 return fronts[lot.zone][(lot.seed>>(side>0?7:12))&3];
}
static bool mx_wired(unsigned n,int dir){return mx_face(mx_lot(n),dir)!=ABIERTO;}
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
   if(f!=ABIERTO&&alley_pole(n,dir))alley_add(a,dir*(AW-16),80,z+2,44);
  }
 }
}
static int mx_roof(struct mx_lot lot,int face){
 return face==PATIO?34:face==BALCON?91:face==PORTAL?62:51+(int)(lot.seed%4)*4;
}
/* A small fenced pitch beside the route. The last playable lot owns the
 * goal line. All depths, including the marks under the posts, are in 1/16s. */
enum { MX_GOAL_U=38, MX_CENTRE=92, MX_HALF=52, MX_POST=25, MX_STAND=154 };
static int mx_spot(struct mx_lot l){
 /* Park the trucks in loading bays clear of the rails and the corner.
  * The approach of a six-lot yard is one lot shorter on the far side. */
 if(l.event==GAS||l.event==FIERRO){
  if(l.index<l.len/2)return 56;
  return l.index+1==l.len?-30:19;
 }
 return l.event==PORTERIA?MX_GOAL_U:36+(int)(l.seed%11);
}
static int mx_pitch_end(struct mx_lot l,int z,int u){
 return z+((l.len-2-l.index)*ACELL+MX_GOAL_U)*16-u;
}
static int mx_stand(struct mx_lot l){
 return l.zone==CANCHA?MX_STAND:116;
}
/* Cast one column through the touchline. The court, goal and rear net
 * are clipped by the same street corner. No markings on the footpath. */
static __attribute__((noinline)) void mx_pitch(struct alley *a,struct mx_lot l,int x,int d,int end){
 int ink=a->night?16:0,k=a->f*16;
 int length=fd_clamp((l.len-2)*ACELL-52,0,260);
 int near=end-length*16,mid=end-length*8;
 int left=MX_CENTRE-MX_HALF,right=MX_CENTRE+MX_HALF;
 int y0=a->cy+32*d/right,y1=a->cy+32*d/left;
 if(end<=0||d*end<left*k||d*near>right*k)return;
 /* Intersect each cross-field stripe with the visible part of this ray. */
 int front=alley_y(a,0,end);
 int back=near>0?alley_y(a,0,near):y1;
 if(y0<front)y0=front;
 if(y1>back)y1=back;
 alley_px(a,x,y0,ink);alley_px(a,x,y1,ink);
 if(mid>0&&d*mid>=left*k&&d*mid<=right*k)
  alley_px(a,x,alley_y(a,0,mid),ink);
 /* Draw the circle at crossings of its edge, including foreshortened
  * rows where a single LCD pixel spans more than a painted stripe. */
 int inside=0;
 for(int y=y0+1;y<y1;y++){
  int dy=y-a->cy,across=d*32/dy-MX_CENTRE;
  int j=32*a->f/dy-mid/16,now=j*j+across*across<=400;
  if(now!=inside)alley_px(a,x,y,ink);
  inside=now;
 }
 int box=end-38*16;
 for(int i=-1;i<=1;i+=2){
  int edge=MX_CENTRE+i*38;
  if(d*end>=edge*k&&d*box<=edge*k)alley_px(a,x,a->cy+32*d/edge,ink);
 }
 if(box>0&&abs(d*box-MX_CENTRE*k)<=38*k)alley_px(a,x,alley_y(a,0,box),ink);
 int lo=(MX_CENTRE-MX_POST)*k/end,hi=(MX_CENTRE+MX_POST)*k/end;
 int depth=end+15*16,b0=(MX_CENTRE-MX_POST)*k/depth,b1=(MX_CENTRE+MX_POST)*k/depth;
 if(d<b0||d>hi)return;
 int top=alley_y(a,34,end),rear=alley_y(a,29,depth),foot=alley_y(a,0,depth);
 int mesh=fd_clamp(9*k/depth,3,10);
 if(d<=b1){
  /* Open netting leaves the back wall visible between the cords. */
  if(d==b0||d==b1||(d-b0)%mesh==0)alley_span(a,x,rear,foot,ink,1);
  else for(int y=rear;y<foot;y+=mesh)alley_px(a,x,y,ink);
  alley_px(a,x,foot,ink);
 }
 if(d<lo){
  int h=rear+(top-rear)*(d-b0)/(lo-b0),b=foot+(front-foot)*(d-b0)/(lo-b0);
  for(int y=h;y<=b;y+=mesh)alley_px(a,x,y,ink);
  alley_px(a,x,b,ink);
 }else{
  int post=fd_clamp(3*k/end,1,4);
  alley_span(a,x,top,top+post,ink,1);
  if(d-lo<post||hi-d<post)alley_span(a,x,top,front+1,ink,1);
 }
}
/* Cast a second row beyond the kerb. The near wall reveals it column by
 * column, so a square has two depths even when the camera is turning. */
static __attribute__((noinline)) void mx_outlook(struct alley *a,struct mx_lot l,int x,int d,int u){
 int ink=a->night?16:0,paper=16-ink,half=a->night?4:12;
 int stand=mx_stand(l),depth=stand*a->f/d,along=(int)a->dist+depth;
 int y=a->cy+32*d/stand,base=y;
 if(l.zone==VIA){
  /* The tracks run in front of the loading bays, all the way to the edge. */
  int rail=AW*a->f/d+(l.len/2-l.index)*64+32-u;
  if(rail>0)base=fd_clamp(a->cy+32*a->f/(rail+19)-1,a->cy,y);
 }
 if(d<16){
  alley_span(a,x,y-d/2,base,half,1);
  alley_px(a,x,y-d/2,ink);
 }else if(l.zone==PLAZA||l.zone==ATRIO){
  int i=abs(along%76-38),h=y-92*d/116;
  int cap=2+d/24;
  alley_span(a,x,h,base,paper,1);
  alley_span(a,x,h,h+2,ink,1);alley_px(a,x,h+cap+1,ink);
  if(i<30){
   /* Stone opening, bevel, then the second arch in the shaded passage. */
   int arch=y-(40+root_i(900-i*i))*d/116;
   alley_span(a,x,arch,base,ink,1);
   int j=abs((along+10)%76-38);
   if(j<21){
    int rear=y-(32+root_i(441-j*j))*d/116;
    alley_span(a,x,rear,y-3,half,1);
    if(j<9)alley_span(a,x,y-d/5,y-3,ink,1);
   }
   if(i<25)alley_px(a,x,arch-2,ink);
  }else{
   int capital=y-39*d/116;
   alley_span(a,x,capital-2,capital,ink,1);
   if(i>35)alley_span(a,x,capital+1,y-2,half,1);
  }
 }else if(l.zone==VIA){
  int i=along%78,roof=y-(48+i/3)*d/116;
  alley_span(a,x,roof,base,i<12?half:paper,1);
  alley_span(a,x,roof,roof+2,ink,1);
  int lintel=y-39*d/116;
  alley_px(a,x,lintel,ink);
  if(i<5)alley_span(a,x,roof,base,ink,1);
  if(i>=16&&i%15>4)alley_span(a,x,lintel+2,y-23*d/116,ink,1);
  if(i>=22&&i<=66){
   int top=y-18*d/116;
   alley_span(a,x,top,base,ink,1);
   if(i>29&&i<61)alley_span(a,x,top+2,base,half,1);
  }
 }else if(l.zone==FERIA){
  int i=abs(along%106-53),eaves=y-d/3,h=eaves-(54-i)*d/132;
  alley_span(a,x,eaves,base,i>25?half:ink,1);
  if(i<14)alley_span(a,x,eaves,y-2,paper,1);
  alley_span(a,x,h,eaves+1,paper,1);
  for(int k=2;k<eaves-h;k++)if((i*3/(k*116/d+i+1))&1)alley_px(a,x,h+k,ink);
  alley_px(a,x,h,ink);
  alley_span(a,x,eaves,eaves+1+(i/11%2)*2,ink,1);
  if(i<4)alley_span(a,x,h-d/6,h,ink,1);
 }else{
  int roof=y-55*d/stand;
  alley_span(a,x,roof,y,paper,1);
  alley_span(a,x,roof,roof+2,ink,1);
  alley_span(a,x,roof+2,roof+2+d/12,half,1);
  if(along%64<6)alley_span(a,x,roof,y,ink,1);
  for(int j=1;j<=4;j++){
   int step=y-j*d/14;
   alley_span(a,x,step,step+1+(d>42),ink,1);
  }
 }
 alley_px(a,x,base,ink);
}
/* Ochava at the mouth of a street. Both sets of rays (from the
 * opening and from the first bay) hit the same 45-degree doorway.
 * In world units Z + |X| = corner + AW + MX_CUT. */
enum { MX_CUT=18 };
static __attribute__((noinline)) void mx_ochava(struct alley *a,int dir,int d,int corner,int roof){
 int z=(corner+16*(AW+MX_CUT))*a->f/(a->f+d);
 int v=fd_clamp((d*z+8*a->f)/(16*a->f)-AW,0,MX_CUT);
 int x=a->cx+dir*d,top=alley_y(a,roof,z),base=alley_y(a,0,z);
 int edge=!v||v==MX_CUT,ink=a->night?16:0;
 alley_span(a,x,top,base,edge?ink:a->night?8:16,1);
 alley_span(a,x,top,alley_y(a,roof-4,z),0,1);alley_px(a,x,top,ink);
 alley_span(a,x,alley_y(a,5,z),base,0,1);
 int i=abs(v-MX_CUT/2);
 if(i<=7){
  int h=(roof==34?20:31)+root_i(49-i*i);
  alley_span(a,x,alley_y(a,h,z),base,0,1);
  if(i<6){
   int y=alley_y(a,h-3,z);
   alley_span(a,x,y,alley_y(a,h-8,z),16,1);
   if(i&&v>5)alley_span(a,x,alley_y(a,h-10,z),alley_y(a,4,z),a->night?16:8,1);
  }
  if(roof>80){
   alley_span(a,x,alley_y(a,79,z),alley_y(a,54,z),0,1);
   if(i<5&&i)alley_span(a,x,alley_y(a,74,z),alley_y(a,57,z),16,1);
  }
 }
 alley_px(a,x,base,ink);
}
/* Extend the end building out to the second row. The cross street has
 * constant z, while the long facade meets the same corner at x = +/-AW.
 * Skip the whole opening in one step, even across several empty lots. */
static __attribute__((noinline)) void mx_endwall(struct alley *a,struct mx_lot l,int dir,int d,int z,int u,int high){
 int open=!high,steps=open?l.len-l.index-(l.zone!=COSTA):1;
 int gap=steps*ACELL*16-u,end=z+gap,scale=a->f*16;
 int v=gap*d/scale;
 if(v>=mx_stand(l)-AW||high>=91)return;
 unsigned n=(a->dist*16u+a->sub+end)/(ACELL*16);
 struct mx_lot next=mx_lot(n);
 int face=mx_face(next,dir);
 if(face==ABIERTO)return;
 int roof=mx_roof(next,face);
 if(roof<=high)return;
 if(open&&v<MX_CUT){mx_ochava(a,dir,d,end,roof);return;}
 int x=a->cx+dir*d,top=alley_y(a,roof,end),base=alley_y(a,0,end);
 int clip=open?base:alley_wy(a,d,high);
 if(top>=clip)return;
 int ink=a->night?16:0;
 /* The coping casts a shadow on the return. A recessed window has a
  * dark reveal on one side and a sunlit sill on the opposite side. */
 alley_span(a,x,top,clip,a->night?4:8,1);
 alley_span(a,x,top,alley_y(a,roof-6,end),0,1);
 alley_px(a,x,top,ink);alley_px(a,x,alley_y(a,roof-3,end),16);
 if(open){
  alley_span(a,x,alley_y(a,6,end),base,0,1);
  alley_px(a,x,base,ink);
 }
 if(open&&l.zone==CANCHA&&l.side==dir){
  /* A blank retaining wall behind the goal, with no shop doors opening
   * into the net. Keep the roof, coping and baseline visible. */
  alley_span(a,x,alley_y(a,roof-6,end),base,16-ink,1);
  return;
 }
 int bay=(v-(open?MX_CUT:0))%32;
 if(bay<4||bay>27)return;
 for(int level=0;level<=(face==BALCON);level++){
  int h=level?49:0;
  if(!open&&h+38<=high)continue;
  int arch=face==PORTAL||face==PATIO;
  int lintel=h+(face==PATIO?18:37);
  int i=abs(bay-16);
  if(arch)lintel+=root_i(144-i*i);
  int sill=alley_y(a,h+(face==PATIO?7:12),end);
  alley_span(a,x,alley_y(a,lintel,end),sill,0,1);
  if(bay>8&&bay<26&&bay!=17){
   int y=alley_y(a,lintel-5,end);
   alley_span(a,x,y,sill-1,16,1);
   if(face==TALLER||face==CORTINA||face==BALCON)alley_px(a,x,(sill+y*2)/3,0);
  }
  alley_px(a,x,sill,16);
 }
}
/* A clear side street, a low railing or water beyond the kerb. Cast at
 * wall depth so the openings grow towards us before we enter a square. */
static void mx_edge(struct alley *a,struct mx_lot lot,int dir,int d,int z,int offset){
 int x=a->cx+dir*d,u=offset/16;
 int base=alley_wy(a,d,0),c=a->night;
 if(lot.zone!=COSTA)mx_outlook(a,lot,x,d,u);
 if(lot.zone==COSTA){
  int y=a->cy;
  alley_span(a,x,y,base,c?0:16,1);
  alley_px(a,x,y,c?16:0);
  for(int j=3;j<base-y;j+=3)
   if(((x+wave(j*11+(int)(a->dist/3),13))/4+j)%5==0)alley_px(a,x,y+j,c?16:0);
 }
 mx_endwall(a,lot,dir,d,z,offset,0);
 if(lot.zone==COSTA){
  int rail=alley_wy(a,d,13);
  alley_span(a,x,rail,rail+1,c?16:0,1);
  if(u%16<2)alley_span(a,x,rail,base,c?16:0,1);
 }else if(lot.zone==CANCHA&&dir==lot.side){
  mx_pitch(a,lot,x,d,mx_pitch_end(lot,z,offset));
  /* The low kerb separates spectators from the playable surface. */
  alley_px(a,x,base-1,c?16:0);
 }else if(lot.zone==CANCHA){
  int high=alley_wy(a,d,26),post=u%24<2;
  if(post||d>5)alley_span(a,x,high,high+1,c?16:0,1);
  if(post)alley_span(a,x,high,base,c?16:0,1);
  else if(d>22)for(int j=high+1;j<base;++j)
   if(!((x+j)&7)||!((x-j)&7))alley_px(a,x,j,c?16:0);
 }else if(lot.zone==VIA||lot.zone==FERIA||lot.zone==PLAZA||lot.zone==ATRIO){
  return;
 }
 alley_px(a,x,base,c?16:0);
}
static void mx_camera(struct alley *a,struct mx_lot l){
 int phase=(l.index*64+(int)(a->dist%64))*128/(l.len*64);
 int sway=wave(phase,1+(l.plan%5));
 a->cx+=l.plan&512?sway:-sway;
 if(l.zone==LOMAS)a->cy-=wave(phase,13);
 if(l.zone==CANCHA)a->cx-=l.side*wave(phase,a->f==85?19:14);
 if(l.zone==VIA)a->cx-=(l.plan&4?1:-1)*wave(phase*2,a->f==85?8:11);
 if(l.zone==PLAZA||l.zone==ATRIO||l.zone==FERIA)
  a->cx-=(l.plan&4?1:-1)*wave(phase,a->f==85?9:10);
 if(l.zone==COSTA){
  /* Turn toward the open water. Leave room for a boat on one panel, too. */
  a->cx-=l.side*wave(phase,a->f==85?17:13);
  a->cy+=wave(phase,5);
 }else if(l.zone==PLAZA)a->cy+=wave(phase,6);
}
/* The skyline moves much more slowly than the walls. The two displays
 * use world coordinates for the same sun, hill profile and seabirds. */
/* Keep skyline and storefront scratch off the deepest actor call chain. */
static __attribute__((noinline)) void mx_distance(struct alley *a,struct mx_lot l,uint32_t wall){
 struct flan_panorama *ctx=a->ctx;
 int c=ctx->ink,pair=a->f==85,sea=l.zone==COSTA,sky=a->cy;
 int progress=64*l.index+(int)(a->dist%64);
 int ramp=fd_clamp(progress,0,72)*fd_clamp(l.len*64-progress,0,72)/72;
 int drift=(int)(a->dist/13),sun=sea?a->cx+l.side*(pair?30:16):a->cx+wave(drift,13);
 bool visible=false;
 if((sea||l.zone==LOMAS||l.zone==VIA||l.zone==PLAZA)&&!flan_act_find(ctx->acts,2,ctx->wall)){
  int y=sky-(sea?41:49)-(72-ramp)*6/5,r=sea?11:7;
  oval(ctx,sun,y,r,r,16);
  if(c)oval(ctx,sun+3,y-2,r-1,r-1,0);
  else if(y+r>=28&&sun+r>=ctx->ox&&sun-r<ctx->ox+68){
   visible=true;
   for(int j=1;j<r-1;j+=3)rect(ctx,sun-r,y+j,2*r+1,1,1);
  }
 }
 if((sea||l.zone==PLAZA)&&ramp){
  for(int i=0;i<3;++i){
   int x=(int)((wall/71+21*i)%172)-18,y=sky-55+i*7+wave(wall/29+i*13,3)-(72-ramp);
   int tip=y-1+wave(wall/4+33*i,2);
   if(x+4<ctx->ox||x-4>=ctx->ox+68||y<26)continue;
   visible=true;
   for(int d=-1;d<=1;d+=2)alley_air_line(a,x,y,x+d*3,tip);
   for(int d=-1;d<=1;d+=2)line(ctx,x,y,x+d*3,tip,c);
  }
 }
 if(!c&&visible){
  alley_wires(a,true,true);
  /* At three focal lengths even the highest cross-arm is below the disk. */
  for(unsigned n=(a->dist/ACELL+2)/3*3;(int)(n*ACELL-a->dist)<=3*a->f;n+=3){
   int dir=(n/3)&1?1:-1;
   if(mx_wired(n,dir))alley_pole_draw(a,n,dir,(int)(n*ACELL-a->dist)*16-a->sub,true);
  }
 }
 if(!sea||ramp<72){
  for(int x=ctx->ox;x<ctx->ox+68;++x){
   int v=x+drift,h=sky-14+wave(v*3,6)+wave(v*7,3);
   int peak=sky-33+abs(x-a->cx+12)*2/3;
   if(peak<h)h=peak;
   if(sea)h=sky-(sky-h)*(72-ramp)/72;
   alley_span(a,x,h,sky,c?0:12,1);
   alley_px(a,x,h,c?8:0);
   if(h<sky-28)alley_span(a,x,h+1,sky-27+wave(x*29,2),16,1);
   int height=4+(int)(noise((unsigned)(v/9)+16)%10);
   int roof=sky-(sea?height*(72-ramp)/72:height);
   if(roof<h+2)roof=h+2;
   if(roof>=sky)continue;
   alley_span(a,x,roof,sky,c?0:4,1);
   if(v%3==1)for(int y=roof+2;y<sky;y+=4)
    if(!c||noise((unsigned)(v+y*17))%3==0)alley_px(a,x,y,16);
  }
 }
}
/* Stone risers, railway sleepers and the markings on the pitch have
 * the same world origin as the people above them. */
static bool mx_ground(struct alley *a,int x0,int x1,int z16,int y){
 unsigned w=a->dist+(a->sub+z16)/16;
 struct mx_lot l=mx_lot(w/64);
 int u=l.index*64+(int)(w%64),c=a->night;
 if(l.zone==LOMAS){
  /* The stairway runs alongside a continuous ramp for bikes and carts. */
  int step=w%13,ramp=l.plan&4?1:-1;
  for(int x=x0;x<x1;++x){
   int h=(x-a->cx)*ramp;
   if(!h)alley_px(a,x,y,c?16:0);
   else if(h<0&&step<4)alley_px(a,x,y,step==0?(c?16:0):c?4:8);
   else if(h>0&&step==0&&w/13%4==0)alley_px(a,x,y,c?4:12);
  }
  return true;
 }
 if(l.zone==VIA&&l.index&&l.index+1<l.len){
  int dy=y-a->cy,ox=a->ctx->ox;
  int left=22*dy/32,curb=left+1+dy/8;
  for(int x=ox;x<ox+68;x++){
   int d=abs(x-a->cx);
   if(d>curb)alley_px(a,x,y,c?2:13);
   int approach=l.len/2*64+32-u;
   if(d==left||d==curb||(d<=dy/40&&u%32<17))alley_px(a,x,y,c?16:0);
   if(d<left&&approach>=40&&approach<45)alley_px(a,x,y,c?16:0);
  }
  return true;
 }
 if((l.zone==PLAZA||l.zone==FERIA||l.zone==ATRIO)&&l.index&&l.index+1<l.len){
  int dy=y-a->cy,ox=a->ctx->ox;
  unsigned next=w-z16/16+32*a->f/(dy+1);
  for(int x=ox;x<ox+68;x++){
   int h=abs(x-a->cx)*32/dy;
   if(dy>12&&(w/22!=next/22||(h%24==0&&dy>22)))alley_px(a,x,y,c?8:4);
  }
  return true;
 }
 return false;
}
/* Rails, wheels and signal use the exact same crossing. Project the two
 * continuous lines first, instead of sampling a narrow strip per road row. */
static int mx_crossing(struct alley *a,struct mx_lot l){
 return ((l.len/2-(int)l.index)*ACELL+32-(int)(a->dist%ACELL))*16-a->sub;
}
static int mx_track_y(struct alley *a,int z){
 return z<=0?160:fd_clamp(alley_y(a,0,z),a->cy,160);
}
static void mx_tracks(struct alley *a,struct mx_lot l){
 if(l.zone!=VIA)return;
 int z=mx_crossing(a,l),ox=a->ctx->ox,c=a->night;
 int top=mx_track_y(a,z+18*16),bottom=mx_track_y(a,z-18*16);
 int far=mx_track_y(a,z+12*16),near=mx_track_y(a,z-12*16);
 if(top>=160)return;
 if(near<=far)near=far+1;
 for(int y=top;y<=bottom&&y<160;++y){
  int dy=y-a->cy,steel=y==far||y==near||(dy>40&&(y==near-1||y==far+1));
  for(int x=ox;x<ox+68;x++){
   int tie=(abs(x-a->cx)*32/dy+1)%10<4;
   int col=steel?(c?16:0):tie?(c?8:4):(c?0:16);
   alley_px(a,x,y,col);
  }
 }
}
static __attribute__((noinline)) void mx_wall(struct alley *a,int dir,int d){
 int x=a->cx+dir*d,z=AW*a->f*16/d;
 unsigned w=a->dist*16u+a->sub+z;
 struct mx_lot lot=mx_lot(w/(ACELL*16));
 int f=mx_face(lot,dir),u=w%(ACELL*16),du=z/d+1,j=u/16;
 if(f==ABIERTO){mx_edge(a,lot,dir,d,z,u);return;}
 int high=mx_roof(lot,f),top=alley_wy(a,d,high),base=alley_wy(a,d,0);
 if(j<MX_CUT&&(lot.index==0||lot.index+1==lot.len)&&w>=ACELL*16&&
    !mx_wired(w/(ACELL*16)-1,dir)){
  mx_ochava(a,dir,d,z-u,high);return;
 }
 mx_endwall(a,lot,dir,d,z,u,high);
 alley_light_column(a,dir,d,z/16);
 int lit=(lot.seed&(dir>0?2:4))||f==TIENDA||f==PORTAL||f==TALLER;
 int finish=(lot.seed&(dir>0?128:64))?12:16;
 alley_span(a,x,top,base,j<2?4:finish,0);
 alley_span(a,x,alley_wy(a,d,7),base,4,0);
 alley_span(a,x,top,alley_wy(a,d,high-3),0,1);
 /* Dark shutters pick up thin reflections along the frame and ribs. */
 int shadow=a->night&&d>=19&&!alley_lit(a,base,12);
 for(unsigned i=0;i<sizeof mx_parts/sizeof *mx_parts;++i){
  const struct alley_part *part=mx_parts+i;
  if(part->type!=f||u+du<=part->u0*16||u>=part->u1*16)continue;
  alley_part(a,part,x,d,u,du,lit);
  if(!shadow||!(part->flags&AF_FRAME)||((part->flags&AF_EMIT)&&lit))continue;
  int head=alley_wy(a,d,part->h1),foot=alley_wy(a,d,part->h0);
  if(u<=part->u0*16||u+du>=part->u1*16)alley_span(a,x,head,foot,8,1);
  if(!alley_lit(a,head,12))alley_px(a,x,head,16);
  if(part->h0&&!alley_lit(a,foot,12))alley_px(a,x,foot,8);
  if(f==CORTINA&&d>=26){
   for(int h=6;h<36;h+=8){
    int y=alley_wy(a,d,h);
    if(!alley_lit(a,y,12)&&!(x&1))alley_px(a,x,y,16);
   }
   if(j>=29&&j<35)alley_px(a,x,alley_wy(a,d,4),16);
  }
 }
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
 /* The raised shutter opens onto a flat concrete apron. Cast each ray
  * as far as the rear wall or the far jamb, whichever it meets first. */
 if(f==TALLER&&dir==lot.side&&lot.event>=VOCHO&&lot.event<=ARRANCA&&j>5&&j<60){
  int far=z+fd_clamp(60*16-u,0,z*18/AW);
  int sill=alley_y(a,0,far);
  alley_px(a,x,sill,0);
  alley_span(a,x,sill+1,base+1,8,1);
  alley_span(a,x,base+1,base+d/10+2,12,0);
  return;
 }
 alley_span(a,x,base,base+1,0,1);
 alley_span(a,x,base+1,base+d/10+1,j%16?12:0,0);
 alley_px(a,x,base+d/10+1,0);
 if(shadow)alley_px(a,x,base,16);
}
struct mx_actor{struct flan_panorama *ctx;int x,y,q,outline;bool mirror;};
static void mx_box(const struct mx_actor *m,int x,int y,int w,int h,int ink){
 if(m->mirror)x=1-x-w;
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
/* Project a return wall towards the street axis. The back corner rises
 * from the ground and its roof drops towards eye level as we pass. */
static void mx_return(struct mx_actor m,int side,int width,int height,int setback){
 int c=m.ctx->ink,b=!c,w=fd_clamp((m.q-2)*setback/17,0,setback);
 if(w<2)return;
 for(int i=0;i<w;i++){
  int top=-height+i*height/(w*6),bottom=-i*height/(w*7);
  int x=-side*(width+i);
  mx_box(&m,x,top,1,bottom-top,c);
  if(i&&i+1<w){
   mx_box(&m,x,top+2,1,1,b);
   mx_box(&m,x,bottom-3,1,1,b);
   if(i%6<3)mx_box(&m,x,top+height/4,1,height/4,b);
   if(height>30&&i%6==3)mx_box(&m,x,top+6,1,bottom-top-10,b);
  }
 }
}
/* A 5x7 letter loses entire strokes below native size. Each octal digit
 * here is a row of three pixels, top to bottom. */
static const uint16_t mx_letters[26]={
 ['A'-'A']=075755,['B'-'A']=065656,['C'-'A']=074447,['D'-'A']=065556,
 ['E'-'A']=074647,['G'-'A']=074557,['H'-'A']=055755,['I'-'A']=072227,
 ['L'-'A']=044447,['N'-'A']=065555,['O'-'A']=075557,['P'-'A']=075744,
 ['R'-'A']=075655,['S'-'A']=074717,['T'-'A']=072222,['U'-'A']=055557
};
static void mx_small_name(struct mx_actor m,const char *name,int top,int ink){
 int left=1-2*(int)strlen(name);
 if(m.q<16)m.q=16;
 for(int j=0;name[j];j++){
  unsigned bits=mx_letters[name[j]-'A'];
  for(int r=0;r<5;r++)for(int c=0;c<3;c++)
   if(bits&(0x4000u>>(3*r+c)))mx_box(&m,left+4*j+c,top+r,1,1,ink);
 }
}
static void mx_cart(struct mx_actor m,bool tacos,unsigned beat,int side){
 int ink=m.ctx->ink,paper=!ink;
 mx_return(m,side,12,27,9);
 mx_box(&m,-12,-28,24,26,ink);mx_box(&m,-11,-26,22,23,paper);
 mx_box(&m,-13,-29,m.q==13?27:26,9,ink);
 if(!m.outline){
  if(m.q<13){for(int i=-9;i<10;i+=4)mx_box(&m,i,-26,2,3,paper);}
  else mx_small_name(m,tacos?"TACOS":"DOGOS",m.q<16?alley_fd(-24*m.q,16)-3:-27,paper);
 }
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
 if(m->mirror){x=-x;u=-u;}
 int a=m->x+alley_fd(x*m->q,16),b=m->y+alley_fd(y*m->q,16);
 int i=m->x+alley_fd(u*m->q,16),j=m->y+alley_fd(v*m->q,16);
 if(!m->outline){line(m->ctx,a,b,i,j,ink);return;}
 for(int d=-1;d<=1;d+=2){
  line(m->ctx,a+d,b,i+d,j,!m->ctx->ink);
  line(m->ctx,a,b+d,i,j+d,!m->ctx->ink);
 }
}
static void mx_oval(const struct mx_actor *m,int x,int y,int w,int h,int ink){
 if(m->mirror)x=-x;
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
static void mx_temple(struct mx_actor m,int beat,int side){
 int c=m.ctx->ink,b=!c;
 mx_return(m,side,21,44,19);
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
 /* Carved lintel, recessed doors and projecting steps. */
 for(int i=-1;i<=1;i+=2){
  mx_box(&m,i*11-1,-28,3,24,c);
  mx_box(&m,i*11,-25,1,18,b);
  mx_line(&m,i*13,-28,0,-32,c);
  mx_line(&m,i*13,-26,0,-30,c);
 }
 mx_wheel(m,0,-36,6);mx_box(&m,-4,-36,9,1,c);mx_box(&m,0,-40,1,9,c);
 mx_oval(&m,0,-17,9,9,c);mx_box(&m,-9,-17,19,17,c);
 mx_box(&m,0,-23,1,23,b);mx_box(&m,-3,-11,7,1,b);
 for(int i=0;i<3;i++)mx_box(&m,-12-i,-5+2*i,25+2*i,1,i==2?c:b);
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
static void mx_dog(struct mx_actor m,int d,int beat,int rise,int stride){
 int c=m.ctx->ink,b=!c,k=beat&1,x=d*(6-rise/4),y=-9-rise;
 mx_box(&m,-6,-8,12,5,c);mx_line(&m,-6*d,-6,-10*d,-10+2*k,c);
 for(int i=-1;i<=1;i+=2){
  if(stride>=0&&!rise){
   /* Diagonal pairs trade support. One foot always meets the street. */
   int phase=(stride+64*(1-i))&255;
   int reach=wave(phase,3)*d,lift=fd_clamp(wave(phase+64,3),0,2);
   for(int j=0;j<2;++j){
    mx_line(&m,i*4+j,-5,i*4+j+reach,-1-lift,c);
    mx_line(&m,i*4+j,-5,i*4+j-reach,-1,c);
   }
  }else mx_box(&m,i*4+(rise?k:0)-1,-4,2,4,c);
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
 }else mx_box(&m,x-d*2-1,y-2+k,2,4,b);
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
 if(r>=5&&y>28){
  int reach=fd_clamp((r-5)*15,0,99-y);
  if(reach>(y-28)*2)reach=(y-28)*2;
  int light[]={x-2,y,x+2,y,x+r,y+reach,x-r,y+reach};poly_edges(ctx,light,4,4,0);
 }
 oval(ctx,x,y-2,r/2,r/2,16);oval(ctx,x,y,r,r/4,16);
 rect(ctx,x-r,y,2*r,2,0);
 for(int j=-r+beat%4;j<r;j+=4)dot(ctx,x+j,y,1);
}
static void mx_cables(struct alley *a,int z,int beat,bool shirts){
 struct flan_panorama *ctx=a->ctx;int c=ctx->ink;
 int h=shirts?54:74,y=alley_y(a,h,z);
 if(y+alley_x(a,7,z)-a->cx<24)return;
 for(int j=-5;j<=5;++j){
  int x=alley_x(a,6*j,z),next=alley_x(a,6*(j+1),z);
  int top=alley_y(a,h+j*j/3,z),w=next-x;
  line(ctx,x,top,next,alley_y(a,h+(j+1)*(j+1)/3,z),c);
  if(w<2||(shirts&&(j%2||abs(j)>3)))continue;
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
/* Project the underside, the front rail and the short return separately.
 * The railing is nearer the eye than the French windows behind it. */
static __attribute__((noinline)) void mx_balcony(struct alley *a,int side,int z0,int start){
 int near=z0+start*16,far=z0+62*16;
 if(far<ANEAR||near>410*16)return;
 if(near<ANEAR)near=ANEAR;
 struct flan_panorama *ctx=a->ctx;
 int wall=side*AW,rail=side*(AW-9);
 int x=alley_x(a,rail,near),u=alley_x(a,rail,far),b=alley_x(a,wall,near);
 if((x<ctx->ox&&b<ctx->ox&&u<ctx->ox)||(x>=ctx->ox+68&&b>=ctx->ox+68&&u>=ctx->ox+68))return;
 int y=alley_y(a,47,near),v=alley_y(a,47,far);
 /* Column spans avoid a second polygon buffer and clip to this panel. */
 int back=alley_x(a,wall,far),h=alley_y(a,51,near),g=alley_y(a,51,far);
 for(int j=u;side*(b-j)>=0;j+=side){
  if(j<ctx->ox||j>=ctx->ox+68)continue;
  int d=abs(j-a->cx),front=side*(x-j)>0;
  int low=front?a->cy+alley_fd(-15*d,AW-9):y;
  int rear=side*(back-j)>0?v:alley_wy(a,d,47);
  alley_span(a,j,low,rear,4,1);
  alley_px(a,j,rear,a->night?16:0);
  if(front)alley_span(a,j,a->cy+alley_fd(-19*d,AW-9),low,12,1);
 }
 line(ctx,x,y,u,v,ctx->ink);line(ctx,x,h,u,g,ctx->ink);
 line(ctx,x,y,b,y,ctx->ink);
 int r=alley_y(a,64,near),s=alley_y(a,64,far);
 line(ctx,x,r,b,r,ctx->ink);line(ctx,b,r,b,y,ctx->ink);line(ctx,x,h,b,h,ctx->ink);
 line(ctx,x,r,u,s,ctx->ink);line(ctx,x,r,x,h,ctx->ink);
 for(int i=62;i>start;i-=6){
  int z=z0+i*16;if(z<=near)break;
  int post=alley_x(a,rail,z);
  line(ctx,post,alley_y(a,64,z),post,alley_y(a,51,z),ctx->ink);
 }
}
static __attribute__((noinline)) void mx_front(struct alley *a,struct mx_lot l,int side,int z0){
 struct flan_panorama *ctx=a->ctx;
 int face=mx_face(l,side),z=z0+35*16,q=z>12*16?a->f*256/z:0;
 if(z>330*16)q=fd_clamp(q,0,fd_clamp((458*16-z)/512,0,4));
 if(face==ABIERTO)return;
 if(face==BALCON){
  unsigned n=(a->dist*16u+a->sub+z0)/(ACELL*16);
  mx_balcony(a,side,z0,n&&!mx_wired(n-1,side)?MX_CUT:2);
 }
 if(q>=1&&face==PATIO&&l.event!=TEMPLO&&l.event!=GATOS&&l.event!=LADRON&&l.event!=SIESTA){
  /* A jacaranda behind the iron gate. */
  int x=alley_x(a,side*33,z),y=alley_y(a,68,z),r=q;
  line(ctx,x,alley_y(a,34,z),x-side*r/2,y,0);
  for(int j=-2;j<=2;++j){
   int u=x+j*r/2,v=y-(4-j*j)*r/5;
   oval(ctx,u,v,r*3/4,r*2/3,a->night?4:12);
   ring(ctx,u,v,r*3/4,r*2/3,0);
   line(ctx,x-side*r/2,y+r/2,u,v,0);
  }
 }else if((face==TIENDA||face==TALLER||l.zone==TIANGUIS)&&z0<420*16){
  /* Striped lona stretched from a parapet to a rail over the pavement. */
  int out=l.zone==TIANGUIS?15:8;
  for(int i=7;i>=0;--i){
   int v=z0+i*128,u=v+128;if(u<=10*16)continue;
   if(v<10*16)v=10*16;
   int p[]={alley_x(a,side*AW,v),alley_y(a,47,v),alley_x(a,side*AW,u),alley_y(a,47,u),
            alley_x(a,side*(AW-out),u),alley_y(a,40,u),alley_x(a,side*(AW-out),v),alley_y(a,40,v)};
   poly_edges(ctx,p,4,i&1?16:4,4);
   line(ctx,p[6],p[7],p[6],alley_y(a,38,v),0);
  }
 }
 /* A sign belongs to a business, not to every patch of blank wall. */
 if(side==l.side&&q>=3){
  const char *name=l.event==ELOTES?"ELOTES":l.event==CHURROS?"CHURROS":
       l.event==FRANELERO?"AIRE":l.event==BICI?"BICI":
       l.event!=CALMA?NULL:face==TIENDA?((l.seed&4)?"PAN":"HIELO"):face==CORTINA?"COPIAS":NULL;
  if(name){
   struct mx_actor m={ctx,alley_x(a,side*(a->f==85?23:16),z),alley_y(a,53,z),fd_clamp(q*3/4,3,24),0};
   int w=6*(int)strlen(name)+2;
   if(m.q==11&&w<32)w+=2; /* A margin beyond the last 3-pixel letter. */
   line(ctx,m.x,m.y,alley_x(a,side*AW,z),alley_y(a,58,z),0);
   mx_box(&m,-w/2-1,-6,w+2,12,0);mx_box(&m,-w/2,-5,w,10,1);
   if(m.q<11){
    for(int i=2-w/2;i<w/2-1;i+=6)mx_box(&m,i,-2,3,4,0);
   }else if(m.q<16)mx_small_name(m,name,-3,0);
   else for(int j=0;name[j];++j){
    const char *glyph=strchr(flan_font_chars,name[j]);if(!glyph)continue;
    for(int y=0;y<7;++y)for(int x=0;x<5;++x)
     if(flan_font[glyph-flan_font_chars][y]&(16>>x))mx_box(&m,-w/2+2+6*j+x,y-4,1,1,0);
   }
  }
 }
 if(q>=2&&l.event==SIMI&&side==l.side){
  struct mx_actor m={ctx,alley_x(a,side*26,z),alley_y(a,43,z),q,0};
  mx_box(&m,-3,-16,6,16,0);mx_box(&m,-8,-11,16,6,0);
  mx_box(&m,-2,-15,4,14,1);mx_box(&m,-7,-10,14,4,1);
 }
}
#include "barrio_vida.h"
/* Lateral positions are world coordinates, independent of LCD count.
 * Keep large props in the open bays even on a single panel. */
static int mx_lane(int event){
 switch(event){
 case GAS:case FIERRO:return 59;
 case RUEDA:return 66;
 case KIOSCO:case TEMPLO:case FUENTE:return 55;
 case PALMERA:case AHUEJOTE:return 32;
 case VOCHO:case MOTOR:case ARRANCA:return 19;
 case BICI:case ELOTES:case CHURROS:case PANADERO:case TAMAL:case VAPOR:
 case ANDAS:case FIESTA:case BANCA:case APARTADO:case PESCADO:return 23;
 case PORTERIA:return MX_CENTRE;
 case ENREDADO:return AW;
 default:return 19;
 }
}
/* Draw until the entire silhouette has passed. Screen-space detail is
 * based on depth plus a setback, while the feet stay on the ground plane.
 * Tall landmarks stay on the outside. */
static void mx_encounter(struct alley *a,struct mx_lot l,int z,int beat){
 if(z<=10*16||!l.event)return;
 struct flan_panorama *ctx=a->ctx;
 int side=l.side,wide=a->f==85,base=alley_y(a,0,z);
 int lane=mx_lane(l.event),unit=wide?1664:1280,back=40;
 bool landmark=l.event==RUEDA||l.event==KIOSCO||l.event==FUENTE;
 if(landmark){
  unit=l.event==RUEDA?(wide?3000:2340):(wide?2440:1820);
  back=54;
 }else if(l.event==TEMPLO){
  unit=wide?2350:1810;back=54;
 }else if(l.event==AHUEJOTE||l.event==PALMERA){
  unit=wide?1840:1500;back=49;
 }else if(l.event==GAS||l.event==FIERRO){
  unit=wide?1776:1264;back=43;
 }else if(l.event==VOCHO||l.event==MOTOR||l.event==ARRANCA){
  unit=wide?1632:1168;back=53;
 }else if(l.event==ANDAS||l.event==FIESTA){
  back=48;
 }
 /* New objects enter the vanishing point as a few pixels. A future
  * block entering the draw list must not reveal a full distant sprite. */
 if(z>436*16)return;
 int q=unit*16/(z+16*back);
 if(z>320*16)q=fd_clamp(q,0,(448*16-z)/192);
 if(!q)return;
 /* A narrow outline at reading distance keeps dark windows out of faces. */
 for(int edge=q>=7&&l.event!=TEMPLO;edge>=0;--edge){
  struct mx_actor m={ctx,alley_x(a,side*lane,z),base,q,edge};
  if(landmark&&!edge&&q>=6){
   oval(ctx,m.x,m.y,q,2,8);
   line(ctx,m.x-q,m.y,m.x+q,m.y,ctx->ink);
  }
  switch(l.event){
  case BICI:case ELOTES:case CHURROS:mx_triciclo(m,l.event,beat);break;
  case TACOS:case DOGOS:mx_cart(m,l.event==TACOS,beat,side);break;
  case TEMPLO:
   mx_temple(m,beat,side);break;
  case ANDAS:
   m.x=alley_x(a,side*lane+wave(beat*2,2),z);
   mx_procesion(m,beat);break;
  case SIMI:mx_simi(m,beat);break;
  case AMIGOS:mx_person(m,2,beat);m.x-=side*q*13/16;mx_person(m,2,beat+1);break;
  case FRANELERO:mx_person(m,1,beat);break;
  case CORREDOR:m.x=alley_x(a,side*13+wave(beat*5,5),z);mx_person(m,3,beat);break;
  case GATOS:
   m.x=alley_x(a,side*33,z);m.y=alley_y(a,34,z);mx_cats(m,beat);break;
  case BRONCA:
   for(int d=-1;d<=1;d+=2){
    m.x=alley_x(a,d*(8+wave(beat*23,3)),z);m.y=base;
    mx_dog(m,-d,beat,0,beat*46+d*64);
    mx_box(&m,12*d,-2-(beat%3),2,1,ctx->ink);
   }
   break;
  case SOMBRA:case PERRITO:{
   int rise=l.event==SOMBRA&&a->night?fd_clamp((128-z/16)/3,0,24):0;
   m.x=alley_x(a,side*11+wave(beat*6,3),z);mx_dog(m,-side,beat,rise,beat*13);break;
  }
  case KIOSCO:case FUENTE:case BANCA:case BANDADA:
   if(l.event!=BANDADA)mx_plaza(m,l.event,beat,side);
   if(l.event==BANCA||l.event==BANDADA){
    /* After takeoff the camera travels under the flock. */
    int flight=fd_clamp(105-z/16,0,105);
    if(flight){
     m.x=alley_x(a,side*lane,105*16);m.y=alley_y(a,0,105*16)-flight;
     m.q=unit/(105+back);
    }
    mx_birds(m,beat,flight);
   }
   break;
  case PORTERIA:case ENREDADO:case COBRO:
   mx_futbol(a,m,l.event,beat,side,z);break;
  case PALMERA:mx_palm(m,beat);break;
  case AHUEJOTE:mx_willow(m,beat);break;
  case VOCHO:case MOTOR:case ARRANCA:
   /* Pull out of the workshop without sliding across the viewer. */
   if(l.event==ARRANCA)m.x=alley_x(a,side*(lane-fd_clamp((155-z/16)/21,0,5)),z);
   m.mirror=side<0;
   mx_workshop(m,l.event,beat);break;
  case GAS:case FIERRO:
   mx_truck(m,l.event,beat);break;
  case RUEDA:mx_wheel_ride(m,beat,side);break;
  case GLOBOS:{
   int lift=fd_clamp(111-z/16,0,100);
   for(int i=0;i<5;i++)if(i!=2||!lift)mx_balloon(m,beat,i,0);
   if(lift){
    m.q=unit/(111+back);m.x=alley_x(a,side*lane,111*16)+lift/6;
    m.y=alley_y(a,0,111*16)-lift*5/4;
    mx_balloon(m,beat,2,0);
   }
   break;
  }
  case PINATA:
   m.x=alley_x(a,side*13,z);m.y=alley_y(a,58,z)+21*m.q/16;mx_pinata(m,beat);break;
  case APARTADO:case AGUA:case PANADERO:case TAMAL:case VAPOR:mx_trade(m,l.event,beat);break;
  case LADRON:case SIESTA:case PESCADO:
   if(l.event!=PESCADO){m.y=alley_y(a,34,z);m.x=alley_x(a,side*32,z);}
   mx_gato(m,l.event,beat);break;
  case FIESTA:
   m.x+=wave(beat*18,2);mx_person(m,2,beat);m.x-=side*q*15/16;mx_person(m,0,beat+1);
   mx_step(m,-22,-26,14,26);mx_wheel(m,-15,-8,5);mx_wheel(m,-15,-20,4);break;
  case CONFETI:mx_birds(m,beat,0);break;
  default:break;
  }
 }
}
/* A distant object in an open bay must pass behind the entrance wall.
 * Recast only the columns beyond that corner touched by its silhouette.
 * Street furniture on our side of the kerb is drawn later, far to near. */
static __attribute__((noinline)) void mx_hide_behind_corner(struct alley *a,struct mx_lot l,int z0,int z){
 int lane=mx_lane(l.event);
 if(lane<=AW||z<=10*16||z>436*16)return;
 int entry=z0+(1-l.index)*ACELL*16;
 if(entry<=0)return;
 int end=(lane+72)*a->f*16/z;
 int first=AW*a->f*16/entry+1;
 for(int d=first;d<=end;d++){
  int x=a->cx+l.side*d;
  if(x>=a->ctx->ox&&x<a->ctx->ox+68)mx_wall(a,l.side,d);
 }
}
static void mx_street(struct alley *a,uint32_t cell,uint32_t wall){
 int beat=(int)(wall/145);
 for(int k=8;k>=0;--k){
  unsigned n=cell+k;
  struct mx_lot l=mx_lot(n);
  int z0=(int)(n*ACELL-a->dist)*16-a->sub,z=z0+mx_spot(l)*16;
  if(l.event==LANCHA||l.event==TRAJINERA)mx_boat(a,l,z0,beat);
  if(z0+ACELL*16<=10*16)continue;
  /* The far tie of the canopy passes behind the shop sign. */
  if(l.zone==TIANGUIS&&(l.index%3==1||l.event==CHURROS))mx_lona(a,-l.side,z0);
  for(int side=-1;side<=1;side+=2)mx_front(a,l,side,z0);
  if(z>10*16&&z<450*16){
   if(l.event==TREN){
    int track=z0+32*16;
    mx_train(a,track);
    if(track>ANEAR+28*16)mx_lamp(a,-l.side,track-28*16,track<84*16?2:((beat/3)&1?1:-1));
   }
   if(l.event==TENIS||l.event==PINATA)mx_hanging(a,z,l.event,beat,alley_x(a,l.side*13,z));
   if(l.zone==PLAZA&&l.index%3==1)mx_lamp(a,-l.side,z,0);
   if(l.event==ANDAS||l.event==LUCES||l.event==FIESTA)mx_cables(a,z,beat,false);
   if(l.zone==PATIOS&&l.event==CALMA&&l.index%3==0)mx_cables(a,z,beat,true);
   if(l.event==PLATILLO&&a->night)mx_sky(a,z,beat);
  }
  mx_encounter(a,l,z,beat);
  if(l.event)mx_hide_behind_corner(a,l,z0,z);
  if(l.zone==COSTA&&l.index+1==l.len&&mx_lot(n-l.index+l.len/2).event==TRAJINERA)
   mx_pier(a,l,z0+8*16,beat);
  for(int d=-1;d<=1;d+=2)if(mx_face(l,d)!=ABIERTO)alley_pole_draw(a,n,d,z0,false);
 }
}
