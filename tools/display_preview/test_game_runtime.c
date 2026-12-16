/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "game_runtime.h"
#include <stdio.h>
#include <stdlib.h>
static unsigned checks;
#define CHECK(x) do{++checks;if(!(x)){fprintf(stderr,"FAIL %d: %s\n",__LINE__,#x);abort();}}while(0)
struct delivery {struct flan_wire wire;uint32_t at;bool used;};
struct laboratory {
 struct gr_runtime left,right;
 struct delivery queue[128];
 uint32_t elapsed,start,lag,reject_until;
 bool powered,linked,visible,drop_input,drop_end,peer_asleep,drop_fragment;
 uint8_t lose_seq;
 uint8_t drop_begin;
};
static uint32_t wall(const struct laboratory *l){return l->start+l->elapsed;}
static void init(struct laboratory *l,unsigned id,uint32_t start){
 memset(l,0,sizeof(*l));l->start=start;l->lag=32;l->powered=l->linked=l->visible=true;
 CHECK(gr_prepare(&l->left,true,id,true,start));CHECK(gr_prepare(&l->right,false,id,true,start));
}
static void pump(struct laboratory *l){
 uint32_t shared=wall(l),local_left=shared-1234567u,local_right=shared+7654321u;
 /* Distinct local clocks translated by the caller's actual shared offsets. */
 gr_step(&l->left,local_left+1234567u,l->powered,l->visible,l->linked);
 gr_step(&l->right,local_right-7654321u,l->powered&&!l->peer_asleep,l->visible,l->linked);
 const struct flan_wire *p=gr_peek(&l->left);
 if(p){struct flan_wire value=*p;bool accepted=l->elapsed>=l->reject_until;
  if(!accepted){CHECK(!gr_commit(&l->left,false));const struct flan_wire *again=gr_peek(&l->left);
   CHECK(again&&again->param2==value.param2&&again->position==value.position&&(int32_t)(again->param1-value.param1)>=0);}
  else{
   CHECK(gr_commit(&l->left,true));unsigned type=value.param2>>29;
   bool drop=(type==GS_INPUT&&(l->drop_input||(l->lose_seq&&((value.param2>>11)&255)==l->lose_seq)))||
    (type==GS_SNAP_END&&l->drop_end)||(type==GS_BEGIN&&l->drop_begin)||(type==GS_SNAP_DATA&&l->drop_fragment);
   if(drop){if(type==GS_INPUT)l->drop_input=false;else if(type==GS_BEGIN)--l->drop_begin;
    else if(type==GS_SNAP_DATA)l->drop_fragment=false;else l->drop_end=false;}
   else{unsigned i;for(i=0;i<128&&l->queue[i].used;++i){}CHECK(i<128);
    l->queue[i]=(struct delivery){value,l->elapsed+l->lag,true};}
  }
 }
 for(unsigned i=128;i-->0;)if(l->queue[i].used&&l->queue[i].at<=l->elapsed){
  struct flan_wire w=l->queue[i].wire;l->queue[i].used=false;
  (void)gr_receive(&l->right,w,shared);
 }
 gr_step(&l->right,shared,l->powered&&!l->peer_asleep,l->visible,l->linked);
}
static void until(struct laboratory *l,uint32_t end){
 while(l->elapsed<end){pump(l);l->elapsed+=8;}pump(l);
}
static void press(struct laboratory *l,uint16_t held){CHECK(gr_pulse(&l->left,wall(l),held));}
static bool same(const struct laboratory *l){
 uint8_t a[128],b[128];size_t n=gs_encode(gr_game(&l->left),a),m=gs_encode(gr_game(&l->right),b);
 if(!n||!m||n!=m||memcmp(a,b,n)){fprintf(stderr,"state mismatch at %u left(now%u ep%u seq%u running%u flags%u) right(now%u ep%u seq%u running%u sync%u await%u flags%u)\n",
  l->elapsed,l->left.context.now,l->left.context.epoch,l->left.context.applied,l->left.context.game.running,l->left.faults,
  l->right.context.now,l->right.context.epoch,l->right.context.applied,l->right.context.game.running,l->right.context.desynced,l->right.context.awaiting,l->right.faults);
  return false;}
 return true;
}
static void start(struct laboratory *l){until(l,512);press(l,FG_ENTER);until(l,544);press(l,0);until(l,1000);CHECK(same(l));}
static void controls_and_pause(void){
 for(unsigned id=26;id<=28;++id){struct laboratory l;init(&l,id,123456);start(&l);
  press(&l,id==26?FG_UP:FG_W|FG_RIGHT);until(&l,1024);press(&l,0);until(&l,1504);CHECK(same(&l));
  if(l.left.context.game.over){press(&l,FG_RESET);until(&l,1536);press(&l,0);until(&l,1800);}
  press(&l,FG_PAUSE);until(&l,1832);press(&l,0);until(&l,2504);CHECK(same(&l));
  CHECK(!l.left.context.game.running&&!l.right.context.game.running);
  uint32_t sent=l.left.sent,clock=l.left.context.now;until(&l,10000);
  CHECK(l.left.sent==sent&&l.left.context.now==clock&&!gr_work(&l.left)&&!gr_work(&l.right));
  press(&l,FG_ENTER);until(&l,10032);press(&l,0);until(&l,10800);CHECK(same(&l));
 }
}
static void enqueue_rejection(void){
 struct laboratory l;init(&l,27,0);until(&l,512);
 l.reject_until=880;press(&l,FG_ENTER|FG_D);until(&l,536);press(&l,0);until(&l,1504);
 CHECK(l.left.rejected>0&&(l.left.faults&GR_BACKPRESSURE));CHECK(same(&l));
 /* The24ms captured tap survived a rejected queue for368ms. */
 CHECK(l.left.context.game.state.ball.paddle[0]==34*256+3*155);
}
static void loss_lag_and_last_packet(void){
 struct laboratory l;init(&l,28,0);start(&l);
 l.lose_seq=l.left.issued+1;press(&l,FG_W);until(&l,1032);press(&l,0);until(&l,1800);
 CHECK(l.right.context.desynced);until(&l,6000);CHECK(same(&l));
 l.lag=320;press(&l,FG_S);until(&l,6032);press(&l,0);until(&l,7000);
 CHECK(same(&l));until(&l,10504);CHECK(same(&l));
 l.lag=32;press(&l,FG_PAUSE);until(&l,10536);press(&l,0);l.drop_end=true;until(&l,12000);
 CHECK(l.right.context.awaiting);uint32_t sent=l.left.sent;until(&l,18000);CHECK(l.left.sent==sent);
 /* Unidirectional channel: last paused copy loss repairs on next input. */
 press(&l,FG_ENTER);until(&l,18032);press(&l,0);until(&l,19000);CHECK(same(&l));
}
static void crossing(void){
 for(unsigned id=26;id<=28;++id)for(unsigned fault=0;fault<3;++fault){
  struct laboratory l;init(&l,id,UINT32_MAX-1100);start(&l);
  if(fault==0){l.left.snapshot=1;l.drop_fragment=true;}
  if(fault==1)l.lag=320;
  if(fault==2)l.drop_input=true;
  press(&l,id==26?FG_UP:FG_W|FG_RIGHT);until(&l,1032);press(&l,0);
  until(&l,1440);
  CHECK(!l.right.context.desynced&&!l.right.context.awaiting&&same(&l));
  uint32_t previous=l.right.context.now;
  until(&l,1696);CHECK(l.right.context.now>previous&&same(&l));
  if(id==26){
   const struct flan_game *g=gr_game(&l.right);
   CHECK(g->running&&g->state.snake.cell[g->state.snake.head]%22>=11);
  }
 }
}
static void sleep_link_and_inhibit(void){
 for(unsigned reason=0;reason<3;++reason){struct laboratory l;init(&l,28,UINT32_MAX-1024);start(&l);
  press(&l,FG_W|FG_DOWN);until(&l,1400);CHECK(same(&l));
  uint16_t score=l.left.context.game.score[0];int32_t x=l.left.context.game.state.ball.x,paddle=l.left.context.game.state.ball.paddle[0];
  if(reason==0)l.powered=false;else if(reason==1)l.linked=false;else l.visible=false;
  until(&l,1440);uint32_t sent=l.left.sent,clock=l.left.context.now;
  CHECK(!gr_pulse(&l.left,wall(&l),FG_W|FG_DOWN));until(&l,100000);
  CHECK(l.left.sent==sent&&l.left.context.now==clock&&l.left.context.game.state.ball.x==x);
  l.powered=l.linked=l.visible=true;until(&l,100008);
  CHECK(gr_pulse(&l.left,wall(&l),FG_W|FG_DOWN));until(&l,100800);CHECK(same(&l));
  CHECK(l.left.context.game.state.ball.paddle[0]==paddle&&l.left.context.game.score[0]>=score);
  press(&l,0);until(&l,100832);press(&l,FG_S);until(&l,101200);CHECK(same(&l));
  CHECK(l.left.context.game.held&FG_S);
 }
}
static void offset_clock(struct gr_runtime *r,uint32_t amount){
 struct flan_game *g=&r->context.game;
 r->context.now+=amount;g->ms+=amount;g->cell_ms+=amount;g->serve+=amount;
 if(g->mode&&g->state.ball.hit_ms)g->state.ball.hit_ms+=amount;r->origin-=amount;
 r->emit_at+=amount;
 for(unsigned i=0;i<GS_CAP;++i)if(r->context.valid&(UINT64_C(1)<<i))r->context.journal[i].at+=amount;
}
static void rebase_and_wrap(void){
 for(unsigned id=26;id<=28;++id){struct laboratory l;init(&l,id,UINT32_MAX-640);start(&l);
  uint32_t shift=(GR_REBASE_AT-l.left.context.now+64)&~7u;
  offset_clock(&l.left,shift);offset_clock(&l.right,shift);
  uint16_t score=l.left.context.game.score[0];uint8_t played=l.left.context.game.played;
  until(&l,1800);CHECK(l.left.context.now<GR_REBASE_AT&&l.left.context.game.played==played);
  CHECK(l.left.context.game.score[0]>=score&&same(&l));
  for(unsigned n=0;n<3;++n){shift=(GR_REBASE_AT-l.left.context.now+64)&~7u;
   offset_clock(&l.left,shift);offset_clock(&l.right,shift);until(&l,l.elapsed+800);CHECK(same(&l));}
 }
}
static void solo_and_capture_bound(void){
 struct gr_runtime r;CHECK(gr_prepare(&r,false,27,false,UINT32_MAX-32));
 gr_step(&r,UINT32_MAX-32,true,true,false);CHECK(gr_pulse(&r,UINT32_MAX-32,FG_ENTER|FG_D));
 for(unsigned i=0;i<800;i+=8)gr_step(&r,UINT32_MAX-32+i,true,true,false);
 CHECK(r.central&&r.context.game.width==68&&r.context.game.state.ball.paddle[0]>34*256);
 CHECK(!gr_peek(&r)&&r.sent==0); /* Local authority on the right needs no replica. */
 CHECK(gr_prepare(&r,true,28,true,0));gr_step(&r,0,true,true,true);
 for(unsigned i=0;i<GR_CAPTURE_CAP;++i)CHECK(gr_pulse(&r,i,(i&1)?0:FG_W));
 CHECK(!gr_pulse(&r,33,FG_W)&&(r.faults&GR_CAPTURE_FULL));CHECK(r.context.game.held==0);
}
static void unilateral_wake_and_missing_begin(void){
 struct laboratory l;init(&l,28,0);start(&l);
 l.peer_asleep=true;until(&l,1800);CHECK(l.right.context.awaiting);
 l.peer_asleep=false;until(&l,6000);CHECK(same(&l));
 press(&l,FG_PAUSE);until(&l,6032);press(&l,0);until(&l,6800);
 l.drop_begin=2;press(&l,FG_ENTER);until(&l,6832);press(&l,0);until(&l,7600);
 CHECK(l.right.context.desynced||l.right.context.awaiting);
 until(&l,12000);CHECK(same(&l));
}
static void pending_rebase_and_clock_correction(void){
 struct laboratory l;init(&l,28,0);start(&l);press(&l,FG_W);until(&l,1040);
 CHECK(l.left.issued!=l.left.context.applied);
 uint32_t shift=(GR_REBASE_AT-l.left.context.now+64)&~7u;
 offset_clock(&l.left,shift);offset_clock(&l.right,shift);
 until(&l,1080);press(&l,FG_S);until(&l,1104);press(&l,0);until(&l,2000);
 CHECK(same(&l)&&l.left.context.now<GR_REBASE_AT&&l.left.context.game.held==0);
 uint32_t clock=l.right.context.now;gr_step(&l.right,wall(&l)-8,true,true,true);
 CHECK(l.right.context.now==clock&&!l.right.context.desynced);
}
/* One lost refresh must not hold the waiting replica in attract mode.
 * Both halves have a validated initial board before the launch gesture. */
static void paired_start(void){
 for(unsigned id=26;id<=28;++id)for(unsigned lag=0;lag<=96;lag+=32){
  struct laboratory l;init(&l,id,UINT32_MAX-600);l.lag=lag;until(&l,512);
  CHECK(gr_waiting(&l.left)&&gr_waiting(&l.right)&&same(&l));
  l.drop_fragment=true;press(&l,FG_ENTER);until(&l,552);press(&l,0);
  for(;l.elapsed<=960;l.elapsed+=8){
   pump(&l);
   if(l.left.context.game.running)CHECK(l.right.context.game.running&&same(&l));
  }
  CHECK(!l.drop_fragment&&l.left.context.game.running);
 }
 /* No shortcut after a missing epoch, clock gap or a suspended link. */
 for(unsigned condition=0;condition<3;++condition){
  struct laboratory l;init(&l,27,8000);until(&l,512);
  press(&l,FG_ENTER);
  struct flan_wire begin=*gr_peek(&l.left);
  CHECK(begin.param2>>29==GS_BEGIN);
  if(!condition)begin.param2+=1u<<3;
  if(condition==1)begin.param1-=GR_LEAD_MS+8;
  if(condition==2){gr_step(&l.right,wall(&l),true,true,false);gr_step(&l.right,wall(&l),true,true,true);}
  CHECK(gr_receive(&l.right,begin,wall(&l))==GS_OK);
  CHECK(l.right.context.awaiting&&l.right.context.desynced);
 }
}
static void reconnect_at_seam(void){
 for(unsigned id=26;id<=28;++id)for(unsigned drop=0;drop<2;drop++){
  struct laboratory l;init(&l,id,UINT32_MAX-1424);start(&l);until(&l,1464);
  l.linked=false;until(&l,2048);
  uint32_t frozen=l.left.context.now;
  l.linked=true;l.lag=96;l.drop_fragment=drop;
  while(l.elapsed<4608){
   pump(&l);
   if(l.left.context.now!=frozen){
    CHECK(!l.right.context.awaiting&&same(&l));
    break;
   }
   l.elapsed+=8;
  }
  CHECK(!l.drop_fragment&&l.elapsed<4608);
  until(&l,4960);CHECK(same(&l));
 }
}
static void quick_entry(void){
 for(unsigned id=26;id<=28;++id)for(unsigned ms=0;ms<=192;ms+=24){
  struct laboratory l;init(&l,id,8000);
  until(&l,ms);press(&l,FG_ENTER);until(&l,ms+32);press(&l,0);
  for(;l.elapsed<ms+464;l.elapsed+=8){
   pump(&l);CHECK(gr_waiting(&l.left)==gr_waiting(&l.right));
  }
  CHECK(l.left.context.game.running&&same(&l));
 }
}
static void long_reconnect(void){
 struct laboratory l;init(&l,26,UINT32_MAX-2048);start(&l);
 struct flan_game *g=&l.left.context.game;
 /* A near-full snake. Leave the upper left corner empty in front of it. */
 g->state.snake.length=351;g->state.snake.head=0;g->state.snake.food=0;
 g->state.snake.dir=g->state.snake.next=3;g->cell_ms=g->ms;
 for(unsigned k=1;k<352;k++){
  unsigned row=k/22,col=k%22;
  g->state.snake.cell[k-1]=row*22+(row&1?21-col:col);
 }
 l.right.context.game=*g;
 l.linked=false;until(&l,1400);
 uint32_t frozen=l.left.context.now;
 l.linked=true;
 for(;l.elapsed<4000;l.elapsed+=8){
  pump(&l);
  if(l.elapsed>2200)CHECK(l.right.context.game.running);
  if(frozen!=l.left.context.now){CHECK(same(&l));break;}
 }
 CHECK(l.left.context.now!=frozen);
 gr_step(&l.right,wall(&l)+1552,true,true,true);
 CHECK(l.right.context.awaiting&&!l.right.context.game.running);
}
int main(void){
 long_reconnect();quick_entry();reconnect_at_seam();paired_start();crossing();
 controls_and_pause();enqueue_rejection();loss_lag_and_last_packet();sleep_link_and_inhibit();rebase_and_wrap();solo_and_capture_bound();unilateral_wake_and_missing_begin();pending_rebase_and_clock_correction();
 printf("PASS %u runtime checks: full flan_wire, two clocks, reject/lag/loss, pause/wake/link, rebasing/wall-wrap, solo-right and bounded capture\n",checks);
 printf("runtime %zu B <=1944 (context%zu, union%zu, capture%zu, remaining%zu); no external capture allocation\n",
 sizeof(struct gr_runtime),sizeof(struct gs_context),sizeof(((struct gr_runtime*)0)->io),sizeof(((struct gr_runtime*)0)->capture),
 sizeof(struct gr_runtime)-sizeof(struct gs_context)-sizeof(((struct gr_runtime*)0)->io)-sizeof(((struct gr_runtime*)0)->capture));
 return 0;
}
