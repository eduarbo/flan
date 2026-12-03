/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "pinball.h"
#include "theme.h"
#include <assert.h>
#include <stdio.h>
int main(void){
 struct flan_pinball q;flan_pinball_init(&q,0,0,0);
 flan_pinball_step(&q,100,1,0,true);assert(q.ball==2);assert(q.flip[0]==100);assert(flan_pin_lift(&q,1,150)==0);assert(flan_pin_lift(&q,0,150)==12);
 flan_pinball_step(&q,200,1,1,true);assert(q.flip[1]==200);assert(q.flip[0]==100);assert(q.ball);
 int drains=0;for(unsigned t=208;t<60000;t+=8){unsigned ball=q.ball;flan_pinball_step(&q,t,1,1,true);if(ball&&!q.ball)drains++;assert(q.score<10000);}
 assert(drains==1);assert(!q.ball);assert(flan_pin_lift(&q,0,60000)==0);assert(flan_pin_lift(&q,1,60000)==0);
 q.hand[0]=1023;flan_pinball_step(&q,60008,0,1,true);assert(q.flip[0]==60008&&q.ball);
 int32_t x=q.x,y=q.y;flan_pinball_step(&q,61008,3,4,false);assert(q.x==x&&q.y==y);assert(q.hand[0]==3&&q.hand[1]==4);
 /* A real lane pass lights a target; all three enable a physically continuous scoop/orbit. */
 flan_pinball_init(&q,0,0,0);q.ball=1;q.x=28*256;q.y=52*256;q.vy=-40;
 flan_pinball_step(&q,8,0,0,true);assert(q.targets==2&&q.score==25);
 q.targets=7;q.x=11*256;q.y=91*256;q.vx=-50;q.vy=0;
 flan_pinball_step(&q,16,0,0,true);assert(q.ball==3&&q.score==275&&q.targets==0);
 int32_t lastx=q.x,lasty=q.y;
 for(unsigned t=24;t<=1824;t+=8){flan_pinball_step(&q,t,0,0,true);assert(abs(q.x-lastx)<3*256&&abs(q.y-lasty)<3*256);lastx=q.x;lasty=q.y;}
 assert(q.ball==1);
 uint32_t mask=(1u<<0)|(1u<<10)|(1u<<15);assert(flan_design_cycle(0,mask,false)==10);assert(flan_design_cycle(0,mask,true)==15);assert(flan_design_cycle(10,1u<<10,true)==10);
 puts("PASS: independent hand flippers, wraparound, continuous ball, drain, low battery freeze, bounded score, previous/next favorites");
}
