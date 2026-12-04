/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "games.h"
#include <assert.h>
#include <stdio.h>
int main(void){
 struct flan_game g;uint8_t p[1360];
 flan_game_init(&g,0,1,0);g.running=1;g.state.snake.length=4;int cols=fg_cols(&g);
 g.state.snake.cell[0]=8*cols+10;for(int k=1;k<4;++k)g.state.snake.cell[k]=g.state.snake.cell[0]-k;
 flan_game_step(&g,0,1,180,FG_RIGHT);assert(g.state.snake.cell[g.state.snake.head]%cols==11);
 flan_game_step(&g,0,1,360,FG_RIGHT);assert(g.state.snake.cell[g.state.snake.head]%cols==12&&!g.over);
 flan_game_step(&g,0,1,540,FG_LEFT);assert(g.state.snake.dir==1); /* No reversal through the body. */
 g.state.snake.food=g.state.snake.cell[g.state.snake.head]+1;flan_game_step(&g,0,1,720,0);assert(g.score[0]==1&&g.state.snake.length==5);
 /* Player 1's keys (W/S/A/D) steer Snake as the arrows do. */
 {struct flan_game w;flan_game_init(&w,0,1,0);w.running=1; /* heading right */
  flan_game_step(&w,0,1,1,FG_S);assert(w.state.snake.next==2);flan_game_step(&w,0,1,2,0);
  flan_game_step(&w,0,1,3,FG_W);assert(w.state.snake.next==0);flan_game_step(&w,0,1,4,0);
  flan_game_step(&w,0,1,5,FG_D);assert(w.state.snake.next==1);flan_game_step(&w,0,1,6,0);
  flan_game_step(&w,0,1,7,FG_A);assert(w.state.snake.next==1); /* no reversal, as with the arrow */
  w.state.snake.dir=0;flan_game_step(&w,0,1,8,0);flan_game_step(&w,0,1,9,FG_A);assert(w.state.snake.next==3);}
 unsigned head=g.state.snake.head;flan_game_step(&g,0,1,721,FG_PAUSE);flan_game_step(&g,0,1,950,0);assert(g.state.snake.head==head);
 flan_game_init(&g,2,1,0);flan_game_step(&g,2,1,8,FG_ENTER|FG_W|FG_DOWN);assert(g.state.ball.paddle[0]<94*256&&g.state.ball.paddle[1]>94*256);
 g.serve=0;g.state.ball.x=11*256;g.state.ball.y=g.state.ball.paddle[0];g.state.ball.vx=-160;
 for(unsigned t=16;t<=40;t+=8)flan_game_step(&g,2,1,t,0);assert(g.state.ball.vx>0);
 g.state.ball.x=-100;g.state.ball.vx=-100;flan_game_step(&g,2,1,48,0);assert(g.score[1]==1);
 flan_game_init(&g,1,1,0);flan_game_step(&g,1,1,8,FG_ENTER|FG_RIGHT);assert(g.state.ball.paddle[0]>34*256);
 for(unsigned t=16;t<1000;t+=8)flan_game_step(&g,1,1,t,FG_RIGHT);assert(g.state.ball.paddle[0]>68*256);
 flan_game_step(&g,1,1,1000,FG_A);assert(g.state.ball.paddle[0]<(34*256+125*155));
 flan_game_init(&g,1,1,0);g.running=1;
 g.serve=0;g.state.ball.x=8*256;g.state.ball.y=55*256;g.state.ball.vx=0;g.state.ball.vy=-256;
 flan_game_step(&g,1,1,8,0);assert(!(g.state.ball.bricks[0]&1)&&g.score[0]==5);
 for(unsigned mode=0;mode<3;++mode)for(unsigned pair=0;pair<2;++pair){flan_game_init(&g,mode,pair,0);
  for(unsigned t=0;t<180000;t+=50){unsigned keys=t%5000<50?FG_ENTER:((t/1000)%2?FG_W|FG_RIGHT:FG_S|FG_LEFT);flan_game_step(&g,mode,pair,t,keys);
   for(unsigned dark=0;dark<2;++dark)for(unsigned side=0;side<2;++side){memset(p,dark?0:255,sizeof p);flan_game_draw(p,&g,side,dark,t);}assert(g.state.snake.length<=384||mode);}
 }
 printf("PASS: Snake seam/food/reversal/pause; independent Pong players, one Arkanoid paddle across seam, paddle/brick collisions, scoring; %zu fixed bytes\n",sizeof g);
}
