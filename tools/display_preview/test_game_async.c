/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "game_runtime.h"
#include <stdio.h>
#include <stdlib.h>
static unsigned checks,failures;
#define CHECK(x) do{++checks;if(!(x)){++failures;fprintf(stderr,"FAIL %d: %s\n",__LINE__,#x);}}while(0)
static bool equal_wire(struct flan_wire a,struct flan_wire b){return a.param1==b.param1&&a.param2==b.param2&&a.position==b.position;}
static bool equal_game(struct gr_runtime *a,struct gr_runtime *b){uint8_t x[128],y[128];size_t n=gs_encode(gr_game(a),x),m=gs_encode(gr_game(b),y);return n&&n==m&&!memcmp(x,y,n);}
static void step(struct gr_runtime *a,struct gr_runtime *b,uint32_t now){
 gr_step(a,now,true,true,true);gr_step(b,now,true,true,true);
 const struct flan_wire *w=gr_peek(a);if(w){struct flan_wire copy=*w;CHECK(gr_commit(a,true));(void)gr_receive(b,copy,now);}
 gr_step(b,now,true,true,true);
}
static void setup(struct gr_runtime *a,struct gr_runtime *b){
 CHECK(gr_prepare(a,true,28,true,0));CHECK(gr_prepare(b,false,28,true,0));
 for(unsigned t=0;t<=1000;t+=8){
  if(t==512)CHECK(gr_pulse(a,t,FG_ENTER));if(t==536)CHECK(gr_pulse(a,t,0));step(a,b,t);
 }
 CHECK(equal_game(a,b)&&a->context.game.running);
}
static void input_ack(bool accepted){
 struct gr_runtime a,b;setup(&a,&b);CHECK(gr_pulse(&a,1000,FG_W));
 const struct flan_wire *offered=gr_peek(&a);CHECK(offered&&(offered->param2>>29)==GS_INPUT);if(!offered)return;
 struct flan_wire frozen=*offered;unsigned old_count=a.count;
 for(unsigned t=1008;t<=1400;t+=8){
  gr_step(&a,t,true,true,true);gr_step(&b,t,true,true,true);
  if(accepted&&t==1024)CHECK(gr_receive(&b,frozen,t)==GS_OK);
  if(t==1080)CHECK(gr_pulse(&a,t,FG_W|FG_DOWN));
  const struct flan_wire *same=gr_peek(&a);CHECK(same&&equal_wire(*same,frozen));
 }
 CHECK(a.context.now==frozen.param1&&a.count==old_count+1);
 CHECK(gr_commit(&a,accepted)==accepted);
 if(!accepted){CHECK(a.count==old_count+1&&!a.wire_valid);gr_step(&a,1400,true,true,true);
  const struct flan_wire *retry=gr_peek(&a);CHECK(retry&&(retry->param2>>29)==GS_INPUT&&retry->param1>frozen.param1);}
 for(unsigned t=1400;t<=2400;t+=8)step(&a,&b,t);
 CHECK(equal_game(&a,&b)&&!a.context.desynced&&!b.context.desynced);
}
static void snapshot_ack(bool accepted){
 struct gr_runtime a,b;setup(&a,&b);a.snapshot=1;struct flan_wire saved={0};bool got=false;
 for(unsigned t=1008;t<1300;t+=8){gr_step(&a,t,true,true,true);gr_step(&b,t,true,true,true);
  const struct flan_wire *w=gr_peek(&a);if(!w)continue;
  if((w->param2>>29)==GS_SNAP_DATA){saved=*w;got=true;break;}
  struct flan_wire v=*w;CHECK(gr_commit(&a,true));(void)gr_receive(&b,v,t);
 }
 CHECK(got);if(!got)return;unsigned index=a.io.tx.index;
 uint32_t start=a.wall;CHECK(gr_pulse(&a,start,FG_S));
 for(unsigned t=start+8;t<=start+400;t+=8){gr_step(&a,t,true,true,true);gr_step(&b,t,true,true,true);
  const struct flan_wire *w=gr_peek(&a);CHECK(w&&equal_wire(*w,saved)&&a.io.tx.index==index);}
 if(accepted)CHECK(gr_receive(&b,saved,start+400)==GS_DUPLICATE);
 CHECK(gr_commit(&a,accepted)==accepted);CHECK(a.io.tx.index==index+(accepted?1:0));
 for(unsigned t=start+400;t<=start+1800;t+=8)step(&a,&b,t);
 CHECK(equal_game(&a,&b));
}
static void caller_generation(void){
 struct gr_runtime a,b;setup(&a,&b);uint32_t generation=5;
 CHECK(gr_pulse(&a,1000,FG_W));const struct flan_wire *w=gr_peek(&a);CHECK(w);uint32_t ticket=generation;
 /* The wrapper owns this token outside scene.art. An old ACK must not be
  * passed to gr_commit after suspend/prepare invalidated that runtime. */
 gr_step(&a,1008,false,true,true);++generation;
 gr_step(&a,2000,true,true,true);const struct flan_wire *fresh=gr_peek(&a);CHECK(fresh);struct flan_wire next=*fresh;
 if(ticket==generation)(void)gr_commit(&a,true);
 CHECK(a.wire_valid&&equal_wire(*gr_peek(&a),next));
}
int main(void){input_ack(true);input_ack(false);snapshot_ack(true);snapshot_ack(false);caller_generation();
 printf("%s %u asynchronous-offer checks, %u failures; runtime %zuB\n",failures?"FAIL":"PASS",checks,failures,sizeof(struct gr_runtime));return !!failures;}
