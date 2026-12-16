/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include "drawing.h"
#include <stdint.h>
#include <stdbool.h>
#include <string.h>
#include <stdlib.h>
/* Native monochrome games: one bounded state, integer physics and no allocations.
 * Input bits: arrows U/R/D/L, W/S/A/D, Enter, R, Space. On the keyboard W/S/A/D are player 1's
 * keys and the arrows player 2's. Pong across both displays gives W/S the left paddle and the
 * arrows the right one; every other game takes either set. */
enum {FG_UP=1,FG_RIGHT=2,FG_DOWN=4,FG_LEFT=8,FG_W=16,FG_S=32,FG_A=64,FG_D=128,FG_ENTER=256,FG_RESET=512,FG_PAUSE=1024};
struct flan_game {
 uint32_t ms,cell_ms,serve,seed;
 uint16_t held,score[2];
 uint8_t mode,width,ready,running,over,owner,lives[2],played;
 union {
  struct {uint16_t cell[384],head,length,food;uint8_t dir,next;} snake;
  struct {int32_t x,y,vx,vy,paddle[2];uint16_t bricks[5];uint8_t combo;uint32_t hit_ms;int16_t hit_x,hit_y;} ball;
 } state;
};
static inline unsigned fg_rand(struct flan_game *g){g->seed^=g->seed<<13;g->seed^=g->seed>>17;g->seed^=g->seed<<5;return g->seed;}
static inline int fg_cols(const struct flan_game *g){return (g->width-4)/6;}
static inline void fg_food(struct flan_game *g){
 unsigned count=fg_cols(g)*16,start=fg_rand(g)%count;
 for(unsigned n=0;n<count;++n){unsigned c=(start+n)%count;bool occupied=false;
  for(unsigned k=0;k<g->state.snake.length;++k)if(g->state.snake.cell[(g->state.snake.head+k)%384]==c){occupied=true;break;}
  if(!occupied){g->state.snake.food=c;return;}}
 g->over=2;g->running=0;
}
static inline void fg_serve(struct flan_game *g,uint32_t now,unsigned side){
 int width=g->width;g->serve=now+800;g->owner=side;
 if(g->mode==2){g->state.ball.x=width*128;g->state.ball.y=94*256;g->state.ball.vx=side?-80:80;g->state.ball.vy=(fg_rand(g)&1)?43:-43;}
 else{g->state.ball.x=g->state.ball.paddle[side];g->state.ball.y=128*256;g->state.ball.vx=side?-45:45;g->state.ball.vy=-65;}
}
static inline void flan_game_init(struct flan_game *g,unsigned mode,unsigned pair,uint32_t now){
 *g=(struct flan_game){.ms=now,.cell_ms=now,.seed=0x96534a1u,.mode=mode,.width=pair?136:68,.ready=1,.lives={3,3}};
 if(!mode){int cols=fg_cols(g),head=8*cols+cols/2;g->state.snake.length=8;g->state.snake.dir=g->state.snake.next=1;
  static const int8_t path[8][2]={{0,0},{-1,0},{-2,0},{-2,1},{-2,2},{-3,2},{-4,2},{-4,3}};
  for(int k=0;k<8;++k)g->state.snake.cell[k]=(uint16_t)(head+path[k][0]+path[k][1]*cols);fg_food(g);
 }else{g->state.ball.paddle[0]=mode==2?94*256:34*256;g->state.ball.paddle[1]=mode==2?94*256:(pair?102:34)*256;
  int cols=(g->width-8)/8;
  for(int row=0;row<5;++row)for(int col=0;col<cols;++col){
   int edge=col<cols/2?col:cols-1-col;
   if(row<2||edge>=row-2)g->state.ball.bricks[row]|=(uint16_t)(1u<<col);
  }
  fg_serve(g,now,0);}
}
static inline void flan_game_input(struct flan_game *g,unsigned bits,uint32_t now){
 unsigned down=bits&~g->held;g->held=(uint16_t)bits;
 if(down&FG_RESET){unsigned mode=g->mode,pair=g->width==136;flan_game_init(g,mode,pair,now);g->held=(uint16_t)bits;g->running=g->played=1;return;}
 if(down&FG_ENTER){if(g->over){unsigned mode=g->mode,pair=g->width==136;flan_game_init(g,mode,pair,now);g->held=(uint16_t)bits;}g->running=g->played=1;g->cell_ms=now;}
 if(down&FG_PAUSE){
  g->running=!g->running&&!g->over;
  if(g->running&&!g->played){g->played=1;g->cell_ms=now;}
 }
 if(!g->mode){int dir=(down&(FG_UP|FG_W))?0:(down&(FG_RIGHT|FG_D))?1:(down&(FG_DOWN|FG_S))?2:(down&(FG_LEFT|FG_A))?3:-1;
  if(dir>=0&&!g->over){if((dir+2)%4!=g->state.snake.dir)g->state.snake.next=(uint8_t)dir;if(!g->running&&!(bits&FG_PAUSE))g->running=g->played=1;}}
}
static inline void fg_snake_step(struct flan_game *g){
 int cols=fg_cols(g),dir=g->state.snake.next,old=g->state.snake.cell[g->state.snake.head],x=old%cols,y=old/cols;
 static const int8_t dx[]={0,1,0,-1},dy[]={-1,0,1,0};x+=dx[dir];y+=dy[dir];
 if(x<0||x>=cols||y<0||y>=16){g->over=1;g->running=0;return;}
 unsigned c=y*cols+x,eat=c==g->state.snake.food,len=g->state.snake.length;
 for(unsigned k=0;k<len-(eat?0:1);++k)if(g->state.snake.cell[(g->state.snake.head+k)%384]==c){g->over=1;g->running=0;return;}
 g->state.snake.head=(g->state.snake.head+383)%384;g->state.snake.cell[g->state.snake.head]=(uint16_t)c;g->state.snake.dir=(uint8_t)dir;
 if(eat){g->score[0]++;if(len<384)g->state.snake.length++;fg_food(g);}
}
static inline void fg_pong_step(struct flan_game *g){
 for(int i=0;i<2;++i){int up=i?(g->held&FG_UP):(g->held&FG_W),down=i?(g->held&FG_DOWN):(g->held&FG_S);
  /* In solo, arrows control the left paddle and the right is a bounded opponent. */
  if(g->width==68){if(!i){up|=g->held&FG_UP;down|=g->held&FG_DOWN;}else{up=g->state.ball.y<g->state.ball.paddle[1]-512;down=g->state.ball.y>g->state.ball.paddle[1]+512;}}
  g->state.ball.paddle[i]=fd_clamp(g->state.ball.paddle[i]+(!!down-!!up)*(g->width==68&&i?80:150),54*256,132*256);
 }
 if(g->ms<g->serve)return;
 int32_t old=g->state.ball.x;g->state.ball.x+=g->state.ball.vx;g->state.ball.y+=g->state.ball.vy;
 if(g->state.ball.y<47*256){g->state.ball.y=47*256;g->state.ball.vy=abs(g->state.ball.vy);}
 if(g->state.ball.y>141*256){g->state.ball.y=141*256;g->state.ball.vy=-abs(g->state.ball.vy);}
 for(int i=0;i<2;++i){int plane=(i?g->width-9:10)*256;
  bool crosses=i?(old<plane&&g->state.ball.x>=plane):(old>plane&&g->state.ball.x<=plane);
  if(crosses&&abs(g->state.ball.y-g->state.ball.paddle[i])<=12*256){
   g->state.ball.x=plane;g->state.ball.vx=(i?-1:1)*fd_clamp(abs(g->state.ball.vx)+7,80,190);
   g->state.ball.vy=fd_clamp((g->state.ball.y-g->state.ball.paddle[i])/27,-115,115);g->owner=i;g->state.ball.hit_ms=g->ms;g->state.ball.hit_x=plane/256;g->state.ball.hit_y=g->state.ball.y/256;
  }
 }
 if(g->state.ball.x<0||g->state.ball.x>=g->width*256){int winner=g->state.ball.x<0?1:0;g->score[winner]++;
  if(g->score[winner]>=7){g->over=winner+1;g->running=0;}else fg_serve(g,g->ms,1-winner);}
}
static inline void fg_bricks_step(struct flan_game *g){
 /* One continuous paddle. Either hand can steer it; opposing directions cancel. */
 int left=!!(g->held&(FG_LEFT|FG_A)),right=!!(g->held&(FG_RIGHT|FG_D));
 g->state.ball.paddle[0]=fd_clamp(g->state.ball.paddle[0]+(right-left)*155,14*256,(g->width-15)*256);
 if(g->ms<g->serve){g->state.ball.x=g->state.ball.paddle[0];return;}
 int32_t oldx=g->state.ball.x,oldy=g->state.ball.y;g->state.ball.x+=g->state.ball.vx;g->state.ball.y+=g->state.ball.vy;
 if(g->state.ball.x<3*256){g->state.ball.x=3*256;g->state.ball.vx=abs(g->state.ball.vx);}
 if(g->state.ball.x>(g->width-4)*256){g->state.ball.x=(g->width-4)*256;g->state.ball.vx=-abs(g->state.ball.vx);}
 if(g->state.ball.y<46*256){g->state.ball.y=46*256;g->state.ball.vy=abs(g->state.ball.vy);}
 bool struck=false;int cols=(g->width-8)/8;
 for(int row=0;row<5&&!struck;++row)for(int col=0;col<cols&&!struck;++col){
  if(!(g->state.ball.bricks[row]&(1u<<col)))continue;
  int x=(4+col*8)*256,y=(49+row*7)*256;
  if(g->state.ball.x>=x-2*256&&g->state.ball.x<=x+8*256&&g->state.ball.y>=y-2*256&&g->state.ball.y<=y+6*256){
   g->state.ball.bricks[row]&=~(1u<<col);g->state.ball.hit_ms=g->ms;g->state.ball.hit_x=4+col*8+3;g->state.ball.hit_y=49+row*7+2;g->score[0]=(g->score[0]+5-row)%10000;
   if(oldy<y-2*256||oldy>y+6*256)g->state.ball.vy=-g->state.ball.vy;else if(oldx<x-2*256||oldx>x+8*256)g->state.ball.vx=-g->state.ball.vx;
   struck=true;
  }
 }
 if(g->state.ball.vy>0&&oldy<135*256&&g->state.ball.y>=135*256){
  if(abs(g->state.ball.x-g->state.ball.paddle[0])<=13*256){g->owner=0;g->state.ball.y=135*256;
   g->state.ball.vy=-fd_clamp(abs(g->state.ball.vy)+2,65,140);g->state.ball.vx=(g->state.ball.x-g->state.ball.paddle[0])/30;}}
 if(g->state.ball.y>=144*256){
  if(g->lives[0])--g->lives[0];
  if(!g->lives[0]){g->running=0;g->over=1;}else fg_serve(g,g->ms,0);
 }
 unsigned remaining=0;for(int i=0;i<5;++i)remaining|=g->state.ball.bricks[i];if(!remaining){g->over=2;g->running=0;}
}
static inline void flan_game_step(struct flan_game *g,unsigned mode,unsigned pair,uint32_t now,unsigned bits){
 if(!g->ready||g->mode!=mode||g->width!=(pair?136:68))flan_game_init(g,mode,pair,now);
 flan_game_input(g,bits,now);
 if(now<g->ms||now-g->ms>1000){g->ms=g->cell_ms=now;return;}
 if(!g->running){g->ms=g->cell_ms=now;return;}
 if(!mode){unsigned pace=fd_clamp(180-(int)g->score[0]*3,75,180);
  while(g->running&&now-g->cell_ms>=pace){g->cell_ms+=pace;fg_snake_step(g);}g->ms=now;
 }else{unsigned n=0;while(g->running&&g->ms+8<=now&&n++<125){g->ms+=8;if(mode==2)fg_pong_step(g);else fg_bricks_step(g);}}
}
/* Ordered input uses a common 8 ms timeline. Advance the PREVIOUS controls
 * to the event boundary; only then admit the new down/up state. Drawing never
 * calls this helper. The owner supplies monotonically increasing ticks. */
static inline void flan_game_advance(struct flan_game *g,uint32_t now){
 flan_game_step(g,g->mode,g->width==136,now,g->held);
}
static inline bool flan_game_event(struct flan_game *g,uint32_t at,uint16_t held){
 if((at&7u)||(held&~2047u)||(int32_t)(at-g->ms)<0)return false;
 flan_game_advance(g,at);
 flan_game_input(g,held,at);
 return true;
}
/* Native arcade artwork: silhouettes first, highlights second, one-pixel separation. */
static inline void fg_number(uint8_t *p,unsigned n,int x,int y,int scale,int ink){
 char b[6];unsigned len=1,power=10;while(n>=power&&len<5){++len;power*=10;}
 b[len]=0;for(int k=(int)len-1;k>=0;--k){b[k]='0'+n%10;n/=10;}fd_text(p,b,x,y,scale,ink);
}
static inline void fg_apple(uint8_t *p,int x,int y,int ink){
 static const uint8_t rows[]={0x08,0x14,0x36,0x7f,0x7f,0x7f,0x3e,0x14};
 for(int yy=0;yy<8;++yy)for(int xx=0;xx<7;++xx)if(rows[yy]&(1u<<(6-xx)))fd_pixel(p,x+xx,y+yy,ink);
 fd_pixel(p,x+2,y+3,!ink);
}
static inline void fg_paddle(uint8_t *p,int x,int y,int vertical,int ink){
 int w=vertical?5:25,h=vertical?21:5;
 fd_rect(p,x,y,w,h,ink);fd_pixel(p,x,y,!ink);fd_pixel(p,x+w-1,y,!ink);
 fd_pixel(p,x,y+h-1,!ink);fd_pixel(p,x+w-1,y+h-1,!ink);
 if(vertical)fd_stroke(p,x+1,y+3,x+1,y+h-4,!ink);
 else{fd_stroke(p,x+5,y+1,x+w-6,y+1,!ink);fd_stroke(p,x+3,y+1,x+3,y+3,!ink);fd_stroke(p,x+w-4,y+1,x+w-4,y+3,!ink);}
}
/* While a game waits for Enter it plays by itself. The demonstration is a pure
 * function of the shared clock, drawn in place of the waiting state and never
 * written to it: both halves agree and the first real move starts from the
 * state every test already knows. */
static inline int fg_sweep(uint32_t now,unsigned per_second,int range){
 int v=(int)((uint64_t)now*per_second/1000u%(unsigned)(2*range));return v<range?v:2*range-v;
}
/* Each side takes a different detour into its own part of the court.
 * Opposite depths add to a constant. Even over a lap boundary the head,
 * a fading tail and the next apple can be found from the clock alone. */
static inline unsigned fg_route(int cols,unsigned step,int *dir){
 int span=cols-3,reach=cols>10?8:4,lap=2*(span+13+5+reach);
 unsigned round=step/lap;
 int i=(int)(step%lap),top=2+(round&1),right=1+(round*2+1)%(reach-1);
 for(int edge=0;edge<4;edge++){
  int vertical=edge&1,length=vertical?13:span;
  int h=edge==0?top:edge==1?right:edge==2?5-top:reach-right;
  if(i>=length+2*h){i-=length+2*h;continue;}
  unsigned seed=(round+edge*37u)*2654435761u;
  int run=vertical?2+(int)(seed>>31):cols>10?5+(int)((seed>>16)%5):2+(int)(seed>>31);
  int turn=vertical?5+(run==2&&((seed>>23)&1)):2+(int)((seed>>8)%(span-run-3));
  int along=i,in=0,heading=edge+1;
  if(i>=turn){
   if(i<turn+h){along=turn;in=i-turn;heading++;}
   else if(i<turn+h+run){along=i-h;in=h;}
   else if(i<turn+2*h+run){along=turn+run;in=turn+2*h+run-i;heading--;}
   else along=i-2*h;
  }
  *dir=heading&3;
  int x=vertical?(edge==1?cols-2-in:1+in):(edge==0?1+along:cols-2-along);
  int y=vertical?(edge==1?1+along:14-along):(edge==0?1+in:14-in);
  return (unsigned)(y*cols+x);
 }
 return 0;
}
/* Visit a permutation of each row, bottom up. The entire demonstration
 * is reconstructed from a single clock, even after a skipped frame. */
static inline int fg_target(int cols,int step,int *y,uint16_t *removed){
 int wave=cols*5-6;
 step%=wave;
 for(int row=4;row>=0;--row){
  int edge=row>2?row-2:0,n=cols-2*edge;
  if(step<n){
   int stride=n==5?3:5;
   for(int j=0;j<=step;++j){
    int col=edge+(j*stride+row+1)%n;
    if(removed)removed[row]|=1u<<col;
    if(j==step){*y=56+7*row;return 7+8*col;}
   }
  }
  if(removed)removed[row]=0xffff;
  step-=n;
 }
 return 0;
}
static inline void fg_demo_ball(int w,int pong,uint32_t now,int *x,int *y,int bat[2],uint16_t removed[5]){
 if(pong){
  int dist=w-21;
  *x=10+fg_sweep(now,80,dist);
  *y=50+fg_sweep(now,43,88);
  /* The receiving player anticipates the intercept. The far player
   * recovers toward centre. Both meet the ball on the paddle face. */
  for(int i=0;i<2;++i){
   int gap=i?w-11-*x:*x-10;
   int target=50+fg_sweep(now+gap*7,43,88);
   bat[i]=fd_clamp(target+(94-target)*gap/(dist*2),58,130);
  }
 }else{
  int cols=(w-8)/8,step=now/1600u+cols*5-6,t=now%1600u;
  int a=0,b=0,c=0,x0=fg_target(cols,step,&a,removed);
  int x1=fg_target(cols,step+1,&b,NULL),prev=fg_target(cols,step-1,&c,NULL);
  *x=x0+(x1-x0)*t/1600;
  *y=t<800?a+(134-a)*t/800:134+(b-134)*(t-800)/800;
  /* Rebuild behind the descending ball. A finished wall used to flash
   * back in a single frame exactly when the next brick was hit. */
  if(step%(cols*5-6)==cols*5-7){
   for(int row=0;row<5;++row){
    int k=fd_clamp((t-310-row*154)/29,0,cols);
    unsigned fill=(1u<<k)-1;
    removed[row]&=~(row&1?fill<<(cols-k):fill);
   }
  }
  int target=(x0+x1)/2,old=(prev+x0)/2;
  bat[0]=fd_clamp(old+(target-old)*fd_smooth(fd_clamp(t*256/730,0,256))/256,14,w-15);
 }
}
static inline void fg_draw_ball(uint8_t *p,int x,int y,int ink){
 fd_rect(p,x-3,y-3,7,7,!ink);
 for(int yy=-2;yy<=2;++yy)for(int xx=-2;xx<=2;++xx)if(xx*xx+yy*yy<=5)fd_pixel(p,x+xx,y+yy,ink);
 fd_pixel(p,x-1,y-1,!ink);
}
/* Keep the moving court clear. In solo the whole prompt fits in one header. */
static inline void fg_prompt(uint8_t *p,int mode,int pair,int side,int ink){
 if(!pair||!side){
  const char *name=!mode?"SNAKE":mode==1?"REBOTE":"PONG";
  int start=((pair?68:39)-((int)strlen(name)*6-1))/2;
  fd_text(p,name,start,32,1,ink);
  if(pair)for(int i=0;i<5;i++)fd_rect(p,start-9+i,31+i,1,9-2*i,ink);
 }
 if(!pair||side){
  int x=pair?15:39,w=pair?37:27;
  fd_rect(p,x+1,30,w-2,11,ink);fd_rect(p,x,31,w,9,ink);
  if(pair)fd_text(p,"ENTER",x+4,32,1,!ink);
  else{
   /* 23-pixel ENTER, with narrower E and T on the single panel. */
   static const uint32_t enter[]={0x745dde,0x444911,0x464911,0x65499e,0x44c914,0x444912,0x7449d1};
   for(int y=0;y<7;++y)for(int i=0;i<23;++i)if(enter[y]&(1u<<(22-i)))fd_pixel(p,x+2+i,32+y,!ink);
  }
 }
}
static inline void fg_draw_status(uint8_t *p,const struct flan_game *g,unsigned side,unsigned dark,uint32_t now,const char *status){
 int off=g->width==136?side*68:0,ink=dark,paper=!ink,w=g->width,demo=!g->running&&!g->played&&!g->over;
 int ball_x=0,ball_y=0;
 /* Low rim and corner brackets leave the playing field open. */
 fd_stroke(p,3-off,44,w-4-off,44,ink);fd_stroke(p,3-off,144,w-4-off,144,ink);
 for(int k=0;k<2;++k){int x=(k?w-2:1)-off;
  fd_stroke(p,x,46,x,142,ink);fd_stroke(p,x+(k?-1:1),45,x+(k?-1:1),49,ink);
  fd_stroke(p,x+(k?-1:1),139,x+(k?-1:1),143,ink);}
 if(demo)fg_prompt(p,g->mode,w==136,side,ink);
 if(!g->mode){
  if(!demo&&w==136&&side){fd_text(p,"LONG",3,32,1,ink);fg_number(p,g->state.snake.length,35,32,1,ink);}
  else if(!demo){fg_apple(p,3,32,ink);fg_number(p,g->score[0],15,32,1,ink);}
  int cols=fg_cols(g),unused=0;
  /* Start partway around the circuit so the tail has a history at t=0. */
  unsigned step=demo?now/160u+4*(cols+15):0;
  /* The demo retains a ninth segment as the apple travels to the tail. */
  unsigned age=demo?step%13:13,length=g->state.snake.length+(age<=8);
  for(unsigned k=length;k-->0;){int heading=g->state.snake.dir;
   unsigned c=demo?fg_route(cols,step-k,&heading):g->state.snake.cell[(g->state.snake.head+k)%384];int x=2+(c%cols)*6-off,y=47+(c/cols)*6;
   fd_rect(p,x,y,6,6,ink);fd_pixel(p,x,y,paper);fd_pixel(p,x+5,y+5,paper);
   if(k){
    if(demo&&k==age)fd_rect(p,x+2,y+2,2,2,paper);
    else if(k%3==1)fd_stroke(p,x+1,y+1,x+3,y+1,paper);
   }
   else{int d=heading;
    if(d%2){int eye_x=x+(d==1?3:1);fd_stroke(p,eye_x,y+1,eye_x+1,y+1,paper);fd_stroke(p,eye_x,y+4,eye_x+1,y+4,paper);}
    else{int eye_y=y+(d==2?3:1);fd_stroke(p,x+1,eye_y,x+1,eye_y+1,paper);fd_stroke(p,x+4,eye_y,x+4,eye_y+1,paper);}}
  }
  unsigned c=demo?fg_route(cols,step+13-age,&unused):g->state.snake.food;int x=2+c%cols*6-off,y=47+c/cols*6;
  fd_rect(p,x-1,y-1,8,9,paper);fg_apple(p,x,y-1,ink);
 }else{
  int bat[2]={g->state.ball.paddle[0]/256,g->state.ball.paddle[1]/256};
  uint16_t removed[5]={0};
  ball_x=g->state.ball.x/256;ball_y=g->state.ball.y/256;
  if(demo)fg_demo_ball(w,g->mode==2,now,&ball_x,&ball_y,bat,removed);
  if(g->mode==2){
   if(!demo){
    if(w==136){
     fd_text(p,side?"J2":"J1",4,32,1,ink);fg_number(p,g->score[side],45,29,2,ink);
    }else{
     fd_text(p,"J1",2,32,1,ink);fg_number(p,g->score[0],17,32,1,ink);
     fd_text(p,"CPU",35,32,1,ink);fg_number(p,g->score[1],57,32,1,ink);
    }
   }
   for(int y=48;y<141;y+=8)fd_rect(p,w/2-1-off,y,2,3,ink);
   for(int a=0;a<256;a+=2){if((a/8)%2)continue;fd_pixel(p,w/2-off+fd_sin(a)*20/256,94+fd_sin(a+64)*20/256,ink);}
   for(int side=0;side<2;++side)for(int y=65;y<125;y+=13)fd_stroke(p,(side?w-3:2)-off,y,(side?w-5:4)-off,y,ink);
   for(int i=0;i<2;++i)fg_paddle(p,(i?w-7:3)-off,bat[i]-10,1,ink);
  }else{
   if(!demo&&(w!=136||!side))fg_number(p,g->score[0],4,32,1,ink);
   if(!demo&&(w!=136||side)){
    if(g->width==136)fd_text(p,"VIDAS",3,32,1,ink);
    for(int k=0;k<g->lives[0];++k){int x=48+k*6;fd_circle(p,x,34,2,ink);fd_pixel(p,x-1,33,ink);}
   }

   int cols=(w-8)/8;
   for(int row=0;row<5;++row)for(int col=0;col<cols;++col)if((g->state.ball.bricks[row]&~removed[row])&(1u<<col)){
    int x=4+col*8-off,y=49+row*7;
    fd_rect(p,x,y,7,5,ink);fd_pixel(p,x,y,paper);fd_pixel(p,x+6,y+4,paper);
    fd_stroke(p,x+1,y+1,x+4,y+1,paper);if(row&1)fd_pixel(p,x+5,y+2,paper);
   }
   fg_paddle(p,bat[0]-12-off,137,0,ink);
  }
  unsigned impact=now-g->state.ball.hit_ms;
  if(g->state.ball.hit_ms&&impact<350){int r=2+(int)impact/65,x=g->state.ball.hit_x-off,y=g->state.ball.hit_y;
   for(int k=0;k<4;++k){int a=k*64+32,dx=fd_sin(a)*r/256,dy=fd_sin(a+64)*r/256;fd_stroke(p,x+dx,y+dy,x+dx+(dx>0?1:-1),y+dy+(dy>0?1:-1),ink);}}
  int x=ball_x-off,y=ball_y;
  if(g->running&&g->ms>=g->serve){fd_pixel(p,x-g->state.ball.vx/60,y-g->state.ball.vy/60,ink);fd_pixel(p,x-g->state.ball.vx/32,y-g->state.ball.vy/32,ink);}
  fg_draw_ball(p,x,y,ink);
 }
 if(status&&!g->over&&!demo){
  fd_rect(p,0,28,68,16,paper);fd_center(p,status,32,1,ink);
 }else if(!g->running&&!demo){
  const char *text=w==136&&side?"ESPACIO":"PAUSA";
  if(g->over){
   if(g->mode==2)text=g->over==1?"J1 GANA":w==68?"CPU GANA":"J2 GANA";
   else text=g->over==2?"GANASTE":"FIN";
  }
  int len=(int)strlen(text),box=len*6+8,x=(68-box)/2;
  fd_rect(p,x-1,92,box+2,15,paper);fd_rect(p,x,93,box,13,ink);fd_text(p,text,x+4,96,1,paper);
 }
}
static inline void flan_game_draw(uint8_t *p,const struct flan_game *g,unsigned side,unsigned dark,uint32_t now){
 fg_draw_status(p,g,side,dark,now,NULL);
}
