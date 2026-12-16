/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "render.h"
#include "drawing.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static unsigned checks,failures;
#define CHECK(x) do{++checks;if(!(x)){++failures;fprintf(stderr,"FAIL line%d: %s\n",__LINE__,#x);}}while(0)
struct pixels {uint16_t byte;uint8_t mask;};
static struct pixels map[160][68];
static void mapping(void){uint8_t p[1360];for(int y=0;y<160;++y)for(int x=0;x<68;++x){
 memset(p,0,sizeof p);fd_pixel(p,x,y,1);for(unsigned b=0;b<sizeof p;++b)if(p[b]){map[y][x]=(struct pixels){b,p[b]};break;}}}
static bool pixel(const uint8_t *p,int x,int y){struct pixels v=map[y][x];return !!(p[v.byte]&v.mask);}
struct lab {struct flan_display d[2];struct flan_input s[2];uint32_t wall,sent;bool drop;};
static void init(struct lab *l,unsigned id){memset(l,0,sizeof(*l));l->wall=8000;
 for(unsigned i=0;i<2;++i)l->s[i]=(struct flan_input){.side=i,.battery=76,.battery_known=1,.show_percent=1,
  .active=1,.design=id,.shared=2,.link=1,.game_pair=2,.clock=i?1000:0};}
static void draw(struct lab *l){for(unsigned i=0;i<2;++i)flan_display_step(&l->d[i],&l->s[i],l->wall-l->s[i].clock);}
static void pump(struct lab *l){draw(l);struct gr_runtime *a=&l->d[0].scene.art.game,*b=&l->d[1].scene.art.game;
 const struct flan_wire *p=gr_peek(a);if(p){struct flan_wire copy=*p;
  CHECK(gr_commit(a,true));++l->sent;l->d[0].game_dirty=true;
  if(l->drop&&copy.param2>>29==GS_SNAP_DATA){l->drop=false;return;}
  enum gs_result result=gr_receive(b,copy,l->wall);(void)result;l->d[1].game_dirty=true;}
 draw(l);}
static void until(struct lab *l,uint32_t to){while(l->wall<to){pump(l);l->wall+=8;}pump(l);}
static void pulse(struct lab *l,unsigned held){CHECK(gr_pulse(&l->d[0].scene.art.game,l->wall,(uint16_t)held));l->d[0].game_dirty=true;}
static bool same(const struct lab *l){uint8_t a[128],b[128];size_t n=gs_encode(gr_game(&l->d[0].scene.art.game),a),m=gs_encode(gr_game(&l->d[1].scene.art.game),b);
 return n&&n==m&&!memcmp(a,b,n);}
static void exact_game_art(struct lab *l){
 for(unsigned side=0;side<2;++side){uint8_t expected[1360];l->d[side].game_dirty=true;
  flan_display_step(&l->d[side],&l->s[side],l->wall-l->s[side].clock);
  memset(expected,l->s[side].dark?0:255,sizeof expected);
  const struct gr_runtime *r=&l->d[side].scene.art.game;flan_game_draw(expected,gr_game(r),side,l->s[side].dark,gr_clock(r));
  unsigned ink=0;for(int y=45;y<=140;++y)for(int x=0;x<68;++x){
   bool actual=pixel(l->d[side].image+8,x,y);CHECK(actual==pixel(expected,x,y));ink+=actual==!!l->s[side].dark;}
  CHECK(ink>40);
 }
}
static void pgm(const struct lab *l,const char *path){FILE *f=fopen(path,"wb");CHECK(f!=NULL);if(!f)return;
 fprintf(f,"P5\n136 160\n255\n");for(unsigned y=0;y<160;++y)for(unsigned side=0;side<2;++side)for(unsigned x=0;x<68;++x)
  fputc(pixel(l->d[side].image+8,x,y)?255:0,f);
 fclose(f);}
static void path_and_idle(void){
 for(unsigned id=26;id<=28;++id){struct lab l;init(&l,id);until(&l,8512);pulse(&l,FG_ENTER);until(&l,8544);pulse(&l,0);until(&l,8904);
  CHECK(same(&l));CHECK(l.d[0].scene.art.game.context.game.running);
  exact_game_art(&l);for(unsigned i=0;i<2;++i)l.s[i].dark=1;draw(&l);exact_game_art(&l);
  char file[48];snprintf(file,sizeof file,"game-%u-combo.pgm",id);pgm(&l,file);
  /* IDLE/eco must not suspend a running game. */
  for(unsigned i=0;i<2;++i)l.s[i].active=0;
  uint32_t clock=l.d[0].scene.art.game.context.now;until(&l,9200);
  CHECK(l.d[0].scene.art.game.context.now>clock&&l.d[0].scene.art.game.allowed);
  CHECK(l.d[0].next_ms&&l.d[0].next_ms<=50&&same(&l));
  pulse(&l,FG_PAUSE);until(&l,9232);pulse(&l,0);until(&l,9800);
  CHECK(!l.d[0].scene.art.game.context.game.running);uint32_t sent=l.sent,renders=l.d[0].renders;
  until(&l,14000);CHECK(l.sent==sent&&l.d[0].renders==renders&&l.d[0].next_ms==0&&l.d[1].next_ms==0);
 }
}
/* At the first playable tick neither panel may still draw its demonstration.
 * A disconnected board survives under a status line, without a pause prompt. */
static void paired_transition(void){
 for(unsigned id=26;id<=28;++id)for(unsigned ink=0;ink<=1;ink++){
  struct lab l;init(&l,id);
  for(unsigned i=0;i<2;i++)l.s[i].dark=ink;
  until(&l,8512);pulse(&l,FG_ENTER);until(&l,8552);pulse(&l,0);
  unsigned mismatch=0;
  for(;l.wall<=8904;l.wall+=8){
   pump(&l);
   const struct gr_runtime *a=&l.d[0].scene.art.game,*b=&l.d[1].scene.art.game;
   mismatch+=gr_waiting(a)!=gr_waiting(b);
   if(!gr_waiting(a)){
    uint8_t expected[1360];memset(expected,ink?0:255,sizeof expected);
    flan_game_draw(expected,gr_game(a),1,ink,gr_clock(a));
    for(int y=29;y<=42;y++)for(int x=0;x<68;x++)
     mismatch+=pixel(expected,x,y)!=pixel(l.d[1].image+8,x,y);
   }
  }
  CHECK(!mismatch&&same(&l)&&gr_game(&l.d[0].scene.art.game)->running);
  for(unsigned i=0;i<2;++i)l.s[i].link=l.s[i].shared=0;
  until(&l,9120);
  for(unsigned side=0;side<=1;side++){
   uint8_t p[1360];memset(p,ink?0:255,sizeof p);
   fd_center(p,"SIN ENLACE",32,1,ink);
   unsigned wrong=0;
   for(int y=29;y<=42;y++)for(int x=0;x<68;x++)wrong+=pixel(p,x,y)!=pixel(l.d[side].image+8,x,y);
   CHECK(!wrong);
  }
  for(unsigned i=0;i<2;++i){l.s[i].link=1;l.s[i].shared=2;}
  until(&l,9600);CHECK(same(&l)&&gr_game(&l.d[0].scene.art.game)->running);
  until(&l,10600);
  pulse(&l,FG_PAUSE);until(&l,10640);pulse(&l,0);until(&l,11000);
  CHECK(!gr_game(&l.d[1].scene.art.game)->running&&same(&l));exact_game_art(&l);
  struct flan_game g;flan_game_init(&g,id-26,1,0);
  flan_game_input(&g,FG_PAUSE,8);flan_game_input(&g,0,16);flan_game_input(&g,FG_PAUSE,24);
  CHECK(g.played&&!g.running);
 }
}
static void loss_sleep_cell(void){struct lab l;init(&l,28);until(&l,8512);pulse(&l,FG_ENTER|FG_W);until(&l,9000);CHECK(same(&l));
 struct flan_game before=l.d[0].scene.art.game.context.game;
 for(unsigned i=0;i<2;++i){l.s[i].shared=0;l.s[i].link=0;}
 until(&l,20000);
 CHECK(l.d[0].scene.art.game.pair&&l.d[1].scene.art.game.pair);
 CHECK(l.d[0].scene.art.game.context.game.width==136&&l.d[1].scene.art.game.context.game.width==136);
 CHECK(!l.d[0].scene.art.game.allowed&&l.d[0].scene.art.game.context.game.state.ball.x==before.state.ball.x);
 CHECK(l.d[0].scene.art.game.context.game.score[0]==before.score[0]);
 for(unsigned i=0;i<2;++i){l.s[i].shared=2;l.s[i].link=1;}
 until(&l,20800);CHECK(same(&l));
 /* A sleep event suspends before the owner timer stops. Do not render during sleep. */
 for(unsigned i=0;i<2;++i)flan_display_suspend(&l.d[i],l.wall-l.s[i].clock);
 uint32_t frozen=l.d[0].scene.art.game.context.now;l.wall+=90000;draw(&l);
 CHECK(l.d[0].scene.art.game.context.now==frozen);until(&l,l.wall+800);CHECK(same(&l));
 for(unsigned i=0;i<2;++i){l.s[i].battery=9;l.s[i].usb=0;}
 until(&l,l.wall+400);frozen=l.d[0].scene.art.game.context.now;until(&l,l.wall+400);
 CHECK(l.d[0].scene.art.game.context.now==frozen&&!l.d[0].scene.art.game.allowed);
 for(unsigned i=0;i<2;++i){l.s[i].battery=76;l.s[i].cell=FLAN_CELL_EMPTY;}
 until(&l,l.wall+800);
 CHECK(!l.d[0].scene.art.game.allowed&&!l.d[1].scene.art.game.allowed);
}
static void moving_seam(void){
 struct lab l;init(&l,26);draw(&l);
 struct gr_runtime *r=&l.d[0].scene.art.game;struct flan_game *g=&r->context.game;
 g->running=g->played=1;g->ms=g->cell_ms=r->context.now;r->frozen=0;
 g->state.snake.head=0;g->state.snake.length=6;g->state.snake.dir=g->state.snake.next=1;
 for(unsigned k=0;k<6;++k)g->state.snake.cell[k]=(uint16_t)(8*22+8-k);
 g->state.snake.food=351;r->snapshot=1;until(&l,8384);CHECK(same(&l));
 CHECK(g->state.snake.cell[g->state.snake.head]%22==10);
 l.drop=true;r->snapshot=1;
 for(unsigned x=11;x<=16;++x){
  until(&l,8000+(x-8)*180+96);CHECK(same(&l));
  CHECK(g->state.snake.cell[g->state.snake.head]%22==x);
  /* Inspect the right panel's actual body and eye without forcing redraws. */
  int u=(int)x*6-66;
  CHECK(!pixel(l.d[1].image+8,u+2,97));CHECK(pixel(l.d[1].image+8,u+3,96));
 }
 CHECK(!l.drop);
}
static void seam(void){
 for(unsigned id=26;id<=28;++id){struct lab l;init(&l,id);draw(&l);struct gr_runtime *r=&l.d[0].scene.art.game;struct flan_game *g=&r->context.game;
  if(id==26){g->running=g->played=1;g->state.snake.head=0;g->state.snake.length=12;g->state.snake.dir=g->state.snake.next=1;
   for(unsigned k=0;k<12;++k)g->state.snake.cell[k]=(uint16_t)(3*22+11-k);g->state.snake.food=351;}
  else if(id==27){g->running=g->played=1;g->state.ball.paddle[0]=68*256;g->serve=r->context.now+100000;}
  else{g->running=g->played=1;g->state.ball.x=68*256;g->state.ball.y=94*256;g->serve=r->context.now+100000;}
  r->snapshot=1;until(&l,8400);CHECK(same(&l));exact_game_art(&l);
  if(id==26){CHECK(!pixel(l.d[0].image+8,67,68));CHECK(!pixel(l.d[1].image+8,0,68));}
  if(id==27){CHECK(!pixel(l.d[0].image+8,67,139));CHECK(!pixel(l.d[1].image+8,0,139));CHECK(pixel(l.d[1].image+8,34,139));}
  if(id==28){CHECK(!pixel(l.d[0].image+8,67,94));CHECK(!pixel(l.d[1].image+8,0,94));}
 }
}
/* A game nobody started shows itself: both halves draw the same moment of the
 * shared clock, frames keep coming at the panel cadence, and the state a player
 * will start from is never touched. Starting, pausing or losing power ends it. */
static void demo_motion(void){
 for(int w=68;w<=136;w+=68){
  int cols=(w-4)/6,dir=0;
  unsigned straight=0,longest=0;
  for(unsigned step=100;step<10100;step++){
   int a=fg_route(cols,step-1,&dir),b=fg_route(cols,step,&dir);
   CHECK(abs(a%cols-b%cols)+abs(a/cols-b/cols)==1);
   CHECK(b>=0&&b<16*cols);
   straight=a%cols==b%cols?straight+1:0;
   if(straight>longest)longest=straight;
   int meal=fg_route(cols,step+13-step%13,&dir);
   for(unsigned i=0;i<9;i++){
    int c=fg_route(cols,step-i,&dir);
    CHECK(c!=meal);
    if(i)CHECK(c!=b);
   }
   if(step%13==0)CHECK(b==(int)fg_route(cols,(step-1)+13-(step-1)%13,&dir));
  }
  CHECK(longest<=7);
  /* Each apple holds the tail in place for one step. Follow the contrast
   * mark along the body until the last segment, across both displays. */
  struct flan_game snake;flan_game_init(&snake,0,w==136,0);
  for(int ink=0;ink<=1;ink++)for(unsigned step=13*12;step<13*44;step++){
   unsigned age=step%13;
   int tail=fg_route(cols,step-8,&dir),food=fg_route(cols,step-age,&dir);
   for(int side=0;side<(w/68);side++){
    uint8_t p[1360];memset(p,ink?0:255,sizeof p);
    flan_game_draw(p,&snake,side,ink,(step-4*(cols+15))*160u);
    int tx=2+tail%cols*6+4-side*68,ty=47+tail/cols*6+3;
    if(tx>=0&&tx<68)CHECK((pixel(p,tx,ty)==ink)==(age<=8));
    int x=2+food%cols*6+2-side*68,y=47+food/cols*6+2;
    if(x>=0&&x<68&&age>=1&&age<=8)CHECK(pixel(p,x,y)!=ink);
   }
  }
  int x,y,bat[2]={0},last_x=-1,last_y=-1,old=-1;
  unsigned apart=0;
  uint16_t gone[5]={0};
  for(unsigned t=0;t<20000;t+=8){
   fg_demo_ball(w,1,t,&x,&y,bat,gone);
   if(x==10||x==w-11)CHECK(abs(y-bat[x!=10])<=10);
   apart+=abs(bat[0]-bat[1])>4;
  }
  CHECK(apart>500);
  struct flan_game g;flan_game_init(&g,1,w==136,0);
  int count=5*((w-8)/8)-6;
  int filled=0;
  for(unsigned t=0;t<1600u*count;t+=8){
   memset(gone,0,sizeof gone);
   fg_demo_ball(w,0,t,&x,&y,bat,gone);
   if(t)CHECK(abs(x-last_x)<=2&&abs(y-last_y)<=2&&abs(bat[0]-old)<=3);
   last_x=x;last_y=y;old=bat[0];
   if(t%1600==800)CHECK(y==134&&abs(bat[0]-x)<=12);
   if(t/1600==count-1){
    int next=0;
    for(int k=0;k<5;++k){
     int mask=g.state.ball.bricks[k]&~gone[k];
     if(mask)CHECK(49+k*7+5<y-2);
     next+=__builtin_popcount(mask);
    }
    CHECK(next>=filled&&next<=filled+2);
    filled=next;
    if(t%1600==1592)CHECK(filled==count);
   }
   if(t%1600==0){
    int omitted=0;
    for(int k=0;k<5;k++)omitted+=__builtin_popcount(gone[k]&g.state.ball.bricks[k]);
    CHECK(omitted==(int)(1+t/1600));
    CHECK(gone[(y-56)/7]&(1u<<((x-7)/8)));
   }
  }
 }
}
/* During the attract loop the prompt must stay above the court. A player
 * sees the actual score and no prompt as soon as the game starts. */
static void clear_court(void){
 for(int mode=0;mode<3;mode++)for(int pair=0;pair<2;pair++)for(int side=0;side<2;side++)for(int ink=0;ink<2;ink++){
  struct flan_game g;flan_game_init(&g,mode,pair,0);
  uint8_t p[1360],first[1360];memset(first,!ink?255:0,sizeof first);
  flan_game_draw(first,&g,side,ink,0);
  int prompt=0,blocked=0;
  for(int y=29;y<=42;y++)for(int x=0;x<68;x++)prompt+=pixel(first,x,y)==ink;
  CHECK(prompt>75);
  for(int y=93;y<106;y++)for(int x=18;x<50;x++)blocked+=pixel(first,x,y)==ink;
  CHECK(blocked<80);
  memset(p,ink?0:255,sizeof p);flan_game_draw(p,&g,side,ink,13010);
  unsigned changed=0;
  for(int y=29;y<=42;y++)for(int x=0;x<68;x++)changed+=pixel(first,x,y)!=pixel(p,x,y);
  CHECK(!changed);
  flan_game_input(&g,FG_ENTER,13010);
  memset(p,ink?0:255,sizeof p);flan_game_draw(p,&g,side,ink,13010);
  for(int y=29;y<=42;y++)for(int x=0;x<68;x++)changed+=pixel(first,x,y)!=pixel(p,x,y);
  CHECK(changed>50);
 }
}
static void demonstration(void){
 clear_court();
 demo_motion();
 for(unsigned id=26;id<=28;++id){struct lab l;init(&l,id);until(&l,8400);
  struct gr_runtime *a=&l.d[0].scene.art.game,*b=&l.d[1].scene.art.game;
  CHECK(gr_waiting(a)&&gr_waiting(b)&&gr_clock(a)==gr_clock(b));
  CHECK(l.d[0].next_ms&&l.d[0].next_ms<=125&&l.d[1].next_ms&&l.d[1].next_ms<=125);
  struct flan_game before=*gr_game(a);uint8_t first[2][1360];unsigned sent=l.sent;
  exact_game_art(&l);for(unsigned i=0;i<2;++i)memcpy(first[i],l.d[i].image+8,1360);
  until(&l,9400);exact_game_art(&l);
  CHECK(memcmp(first[0],l.d[0].image+8,1360)||memcmp(first[1],l.d[1].image+8,1360));
  CHECK(!memcmp(&before.state,&gr_game(a)->state,sizeof before.state)&&gr_game(a)->score[0]==before.score[0]);
  CHECK(gr_waiting(a)&&same(&l)&&l.sent==sent);
  /* Resting hands slow the demonstration; they do not stop it. */
  for(unsigned i=0;i<2;++i)l.s[i].active=0;
  until(&l,40000);CHECK(gr_waiting(a)&&l.d[0].next_ms&&l.d[0].next_ms<=250);
  for(unsigned i=0;i<2;++i)l.s[i].active=1;
  pulse(&l,FG_ENTER);until(&l,l.wall+32);pulse(&l,0);until(&l,l.wall+400);
  CHECK(!gr_waiting(a)&&!gr_waiting(b)&&gr_game(a)->running&&same(&l));exact_game_art(&l);
  pulse(&l,FG_PAUSE);until(&l,l.wall+32);pulse(&l,0);until(&l,l.wall+600);
  CHECK(!gr_waiting(a)&&!gr_game(a)->running);
 }
 /* Without power for the panel there is no demonstration either. */
 struct lab l;init(&l,27);for(unsigned i=0;i<2;++i){l.s[i].battery=9;l.s[i].usb=0;}
 until(&l,9000);CHECK(!gr_waiting(&l.d[0].scene.art.game)&&!l.d[0].next_ms);
}
static void solo_right(void){struct flan_display d={0};struct flan_input s={.design=27,.side=1,.game_pair=1,.battery=76,.active=1,.dark=1};
 flan_display_step(&d,&s,8000);CHECK(d.scene.art.game.central&&!d.scene.art.game.pair&&d.scene.art.game.context.game.width==68);
 CHECK(gr_pulse(&d.scene.art.game,8000,FG_ENTER|FG_D));d.game_dirty=true;
 for(uint32_t t=8008;t<8700;t+=8)flan_display_step(&d,&s,t);
 CHECK(d.scene.art.game.context.game.state.ball.paddle[0]>34*256&&!gr_peek(&d.scene.art.game));
}
int main(void){mapping();CHECK(sizeof(struct gr_runtime)<=1944);CHECK(sizeof(((struct flan_scene_state*)0)->art)<=1944);
 path_and_idle();paired_transition();loss_sleep_cell();moving_seam();seam();demonstration();solo_right();
 printf("%s %u checks, %u failures; game%zuB union%zuB display%zuB. Actual flan_display mainpath + two independent models/wires.\n",
 failures?"FAIL":"PASS",checks,failures,sizeof(struct gr_runtime),sizeof(((struct flan_scene_state*)0)->art),sizeof(struct flan_display));return !!failures;}
