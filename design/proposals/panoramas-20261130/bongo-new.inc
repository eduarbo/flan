/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Three distinct companions, drawn on the same native 68 x 160 canvas. */
static void puppet_fill(int cx,int cy,int rx,int ry,int color){
 for(int y=-ry;y<=ry;++y)for(int x=-rx;x<=rx;++x)if(x*x*ry*ry+y*y*rx*rx<=rx*rx*ry*ry)fd_pixel(p,cx+x,cy+y,color);
}
static void puppet_polygon(const int *a,int n,int color){
 for(int y=43;y<128;++y)for(int x=8;x<60;++x){int in=0;for(int i=0,j=n-1;i<n;j=i++){
  int ax=a[i*2],ay=a[i*2+1],bx=a[j*2],by=a[j*2+1];
  if((ay>y)!=(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)in=!in;
 }if(in)fd_pixel(p,x,y,color);}
}
static unsigned theatre_act,theatre_old;static uint32_t theatre_at,theatre_time;
static void shadows(uint32_t t,uint32_t age,unsigned hits){
 /* A lit paper stage retains its white paper and black silhouettes in either environment. */
 fd_rect(p,6,39,56,93,1);fd_box(p,5,38,58,96,fg);fd_box(p,3,35,62,102,fg);
 for(int x=8;x<61;++x){int depth=6+(x%13<7?x%13:13-x%13);fd_rect(p,x,39,1,depth,0);}
 for(int side=0;side<2;++side)for(int y=43;y<126;++y){int w=4+(y<75?(75-y)/9:0),x=side?61-w:6;fd_rect(p,x,y,w,1,0);if(y%4<2)fd_pixel(p,side?60:7,y,1);}
 unsigned requested=(hits/14)%3;
 if(t<theatre_time){theatre_act=theatre_old=requested;theatre_at=t-800;}
 if(requested!=theatre_act){theatre_old=theatre_act;theatre_act=requested;theatre_at=t-age;}
 theatre_time=t;uint32_t curtain=t-theatre_at;
 unsigned act=curtain<200?theatre_old:theatre_act;int sway=hits&&age<1400?fd_sin((int)(age*256/1400))*3/256:0;
 int x=34+sway,y=105;
 if(act==0){
  /* Jointed hare: separate feet, chest, long ears and a tiny white eye. */
  puppet_fill(x,y,10,14,0);puppet_fill(x+4,y-17,8,7,0);
  int ear[8]={x+1,y-19,x-2+sway,y-39,x+3+sway,y-40,x+6,y-20};puppet_polygon(ear,4,0);
  int ear2[8]={x+6,y-20,x+10-sway,y-37,x+14-sway,y-35,x+10,y-17};puppet_polygon(ear2,4,0);
  puppet_fill(x-10,y+3,4,4,0);puppet_fill(x-6,y+13,7,3,0);puppet_fill(x+8,y+12,7,3,0);fd_pixel(p,x+7,y-19,1);
  fd_stroke(p,x+7,y-4,x+14,y-8-sway,0);fd_stroke(p,x+8,y-3,x+14,y-7-sway,0);
 }else if(act==1){
  /* Paper swallow: feather tips follow its hinged wings. */
  int lift=hits&&age<1800?fd_sin((int)(age*256/900))*6/256:0;
  int bird[]={14,86-lift,28,88,31,85,37,88,52,79-lift,45,95,39,99,45,112,34,106,26,114,29,99,20,96};
  for(int i=0;i<24;i+=2)bird[i]+=sway;puppet_polygon(bird,12,0);
  puppet_fill(33+sway,83,4,5,0);fd_pixel(p,34+sway,81,1);fd_stroke(p,37+sway,83,40+sway,84,0);
 }else{
  /* A long-tailed dragon steps behind the paper hills. */
  int dragon[]={13,110,21,106,24,96,30,92,34,79,42,76,43,69,47,76,51,78,52,84,43,86,40,95,45,104,52,109,46,110,39,105,34,105,29,113,23,113,26,106};for(int i=0;i<40;i+=2){dragon[i]+=sway;dragon[i+1]+=8;}puppet_polygon(dragon,20,0);
  fd_pixel(p,45+sway,87,1);int wing[]={29+sway,105,21+sway,88-sway,35+sway,96,37+sway,106};puppet_polygon(wing,4,0);
  int tail[]={26+sway,114,23+sway,118,14+sway,123,10+sway,116,15+sway,119};puppet_polygon(tail,5,0);
 }
 for(int xx=10;xx<59;++xx){int yy=122+fd_sin(xx*6)*2/256;fd_stroke(p,xx,yy,xx,131,0);}
 /* Rods are visible stage mechanics, not decorative scan lines. */
 fd_stroke(p,x,act==0?117:act==1?106:113,x,121,0);fd_stroke(p,x,123,x,130,1);
 if(curtain<700){int closed=curtain<200?(int)curtain*83/200:83-(int)(curtain-200)*83/500;
  fd_rect(p,10,43,48,closed,0);for(int xx=14;xx<58;xx+=8)fd_stroke(p,xx,44,xx,42+closed,1);}
 stroke(2,138,65,138);stroke(7,140,60,140);
}
struct marble {int32_t x,y,vx,vy;uint32_t at,born;uint8_t alive;};
static struct {struct marble ball[4];uint32_t last,flip[2];unsigned hits;} pin;
static void marbles(uint32_t t,uint32_t age,unsigned hits){
 static const int pegs[3][3]={{22,71,7},{46,88,8},{25,107,6}};
 if(t<pin.last||hits<pin.hits){memset(&pin,0,sizeof pin);}
 if(hits!=pin.hits){
  for(unsigned i=0;i<4;++i)if(!pin.ball[i].alive){struct marble *m=&pin.ball[i];*m=(struct marble){.x=58*256,.y=58*256,.vx=0,.vy=-100,.at=(t-age)/8*8,.born=t-age,.alive=2};break;}
  pin.hits=hits;
 }
 pin.last=t;
 for(int i=0;i<4;++i){struct marble *m=&pin.ball[i];unsigned steps=0;
  while(m->alive&&m->at+8<=t&&steps++<1500){m->at+=8;m->vy+=1;m->x+=m->vx;m->y+=m->vy;
   if(m->alive==2&&m->y<40*256){m->alive=1;m->vx=-48-(i%3)*9;}
   if(m->x<9*256){m->x=9*256;m->vx=abs(m->vx);}if(m->x>58*256){m->x=58*256;m->vx=-abs(m->vx);}
   for(int k=0;k<3;++k){int dx=m->x/256-pegs[k][0],dy=m->y/256-pegs[k][1],r=pegs[k][2]+2,d=dx*dx+dy*dy,dot=dx*m->vx+dy*m->vy;
    if(d&&d<=r*r&&dot<0){m->vx-=2*dot*dx/d;m->vy-=2*dot*dy/d;m->vx=fd_clamp(m->vx*7/8,-150,150);m->vy=fd_clamp(m->vy*7/8,-150,150);}
   }
   int fx=m->x/256,fy=m->y/256,side=fx>=39,ly=124+(side?56-fx:fx-11)*6/17;
   if(m->vy>0&&fx>=11&&fx<=56&&(fx<=28||side)&&fy>=ly-2&&fy<=ly+2){
    m->y=(ly-2)*256;if(m->at-m->born<9000){m->vy=-135;m->vx=side?-64:64;pin.flip[side]=m->at;}
    else{m->vy=0;m->vx=side?-48:48;}
   }
   if(m->y>140*256)m->alive=0;
  }
 }
 box(3,34,62,109);stroke(5,36,62,36);stroke(6,40,6,134);stroke(61,40,61,134);stroke(8,137,27,137);stroke(40,137,59,137);
 stroke(54,41,54,60);stroke(54,60,49,64);stroke(55,60,60,60);
 for(int k=0;k<3;++k){int x=pegs[k][0],y=pegs[k][1],r=pegs[k][2];
  fd_circle(p,x,y,r,fg);fd_circle(p,x,y,r-2,fg);fd_rect(p,x-1,y-2,3,5,fg);fd_stroke(p,x-r+2,y-r+1,x-2,y-r+1,bg);
 }
 for(int k=0;k<4;++k){int x=12+k*13,y=51+(k&1)*3;stroke(x-2,y,x,y-3);stroke(x,y-3,x+2,y);stroke(x+2,y,x,y+3);stroke(x,y+3,x-2,y);}
 int left=pin.flip[0]&&t-pin.flip[0]<160?10:0,right=pin.flip[1]&&t-pin.flip[1]<160?10:0;stroke(11,124,28,130-left);stroke(11,125,28,131-left);stroke(56,124,39,130-right);stroke(56,125,39,131-right);
 for(int i=0;i<4;++i)if(pin.ball[i].alive){int x=pin.ball[i].x/256,y=pin.ball[i].y/256;fd_rect(p,x-2,y-2,5,5,bg);fd_rect(p,x-1,y-1,3,3,fg);fd_pixel(p,x-1,y-1,bg);}
 stroke(6,40,6,134);stroke(61,40,61,134);
 stroke(11,124,28,130-left);stroke(11,125,28,131-left);stroke(56,124,39,130-right);stroke(56,125,39,131-right);
}
static void leaf(int x,int y,int dir,int rise){
 /* Round the two continuous edges once, so the tips stay attached. */
 for(int k=0;k<11;++k){int c=y*16-rise*k*8/5,h=k*(10-k)*4/3,xx=x+dir*k;
  fd_stroke(p,xx,(c-h+8)/16,xx,(c+h+8)/16,fg);
  if(k>2&&k<8)fd_pixel(p,xx,(c+8)/16,bg);
 }
}
static struct {unsigned hits;uint32_t last,drop[4],growth;uint8_t wet[4];int from,target;} garden_state;
static void garden(uint32_t t,uint32_t age,unsigned hits){
 /* Four bounded drops finish their journey even during continuous typing. */
 if(t<garden_state.last||hits<garden_state.hits)memset(&garden_state,0,sizeof garden_state);
 if(hits!=garden_state.hits){
  for(unsigned i=0;i<4;++i)if(!garden_state.wet[i]||t-garden_state.drop[i]>=1150){garden_state.drop[i]=t-age;garden_state.wet[i]=1;break;}
  garden_state.hits=hits;
 }
 garden_state.last=t;
 unsigned grown=hits/12;if(grown>6)grown=6;
 int target=25+(int)grown*4+(grown<6?(hits%12)/3:0);
 int elapsed=fd_clamp((int)(t-garden_state.growth),0,2200);
 int height=garden_state.from+(garden_state.target-garden_state.from)*elapsed/2200;
 if(!garden_state.target)height=25;
 if(target!=garden_state.target){garden_state.from=height;garden_state.target=target;garden_state.growth=t;}
 int sway=fd_sin((int)(t/30))*2/256,bounce=hits&&age<700?fd_sin((int)(age*256/700))*2/256:0;
 fd_circle(p,48,48,9,fg);puppet_fill(51,45,7,7,bg);
 for(int k=0;k<8;++k){int x=8+(k*19)%53,y=39+(k*13)%30;fd_pixel(p,x,y,fg);if(k==2){stroke(x-1,y,x+1,y);stroke(x,y-1,x,y+1);}}
 /* A light ceramic rim with a shaded wall, rather than a solid block. */
 for(int y=117;y<136;++y){int w=20-(y-117)/5;fd_pixel(p,34-w,y,fg);fd_pixel(p,34+w,y,fg);fd_pixel(p,36-w,y,fg);}
 puppet_fill(34,116,22,5,fg);puppet_fill(34,115,19,3,bg);
 for(int k=0;k<11;++k)fd_pixel(p,17+k*3,115+(k%3)-1,fg);
 stroke(17,136,51,136);stroke(22,139,46,139);fd_rect(p,20,136,4,3,fg);fd_rect(p,44,136,4,3,fg);
 for(int y=0;y<height;++y){int x=34+fd_sin(y*3)*3/256+(sway+bounce)*y/height;fd_rect(p,x,114-y,2,1,fg);}
 for(int k=0;k<(height-6)/6;++k){int yy=110-k*6,dir=k&1?1:-1,x=35+fd_sin(k*18)*3/256+(sway+bounce)*(114-yy)/height;leaf(x,yy,dir,4+k%3);}
 int tip=34+fd_sin(height*3)*3/256+sway+bounce,flower_y=113-height;
 if(grown>=4){
  static const int petal[6][2]={{0,-5},{4,-3},{4,2},{0,5},{-4,2},{-4,-3}};
  for(int k=0;k<6;++k)puppet_fill(tip+petal[k][0],flower_y+petal[k][1],2,2,fg);
  puppet_fill(tip,flower_y,2,2,bg);fd_pixel(p,tip,flower_y,fg);
 }else if(grown>=3)puppet_fill(tip,flower_y,2,3,fg);
 else leaf(tip,114-height,1,6);
 for(int i=0;i<4;++i)if(garden_state.wet[i]){
  uint32_t a=t-garden_state.drop[i];int x=19+i%2*3;
  if(a<900){int q=(int)a*256/900,y=47+68*q*q/65536;fd_rect(p,x,y,1,a<100?1:2,fg);}
  else if(a<1150){int w=(int)(a-900)/70;stroke(x-w,115,x+w,115);}
  else garden_state.wet[i]=0;
 }
 if(grown>=5){
  /* Approach, settle on the flower, then reopen the wings and depart. */
  uint32_t phase=t%26000;int land=phase<11000?0:phase<14000?(int)(phase-11000)*256/3000:phase<19000?256:phase<22000?256-(int)(phase-19000)*256/3000:0;
  int ox=fd_sin((int)(t/60))*17/256,oy=82+fd_sin((int)(t/95))*9/256;
  int x=tip+ox*(256-land)/256,y=(oy*(256-land)+(flower_y-3)*land)/256;
  int wing=land==256?1:1+abs(fd_sin((int)(t/6)))*2/256;
  fd_stroke(p,x,y-2,x,y+2,fg);
  puppet_fill(x-3,y-2,1,wing,fg);puppet_fill(x+3,y-2,1,wing,fg);
  puppet_fill(x-3,y+2,1,1,fg);puppet_fill(x+3,y+2,1,1,fg);
 }
}
