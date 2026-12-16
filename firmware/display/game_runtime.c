/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "game_runtime.h"
#define GR_CHECKPOINT_MS 512u
#define GR_ECHO 7u /* local acknowledgement only, still GS_INPUT on the wire */
static int32_t delta(uint32_t a,uint32_t b){return (int32_t)(a-b);}
static unsigned distance(uint8_t a,uint8_t b){return (uint8_t)(a-b);}
static unsigned kind(struct flan_wire w){return w.param2>>29;}
static bool pending(const struct gr_runtime *r){return r->issued!=r->context.applied;}
static bool live(const struct gr_runtime *r){return r->context.game.running||r->count||pending(r);}
static void clear_controls(struct gr_runtime *r){
 r->inhibited|=r->physical;r->effective=0;r->context.game.held=0;
 r->count=r->head=0;r->context.valid=0;r->echoed=r->issued=r->context.applied;
}
static void epoch(struct gr_runtime *r,uint32_t now,bool rebasing){
 struct gs_context *c=&r->context;
 c->epoch=(uint16_t)((c->epoch+1)&1023);c->applied=0;c->valid=0;c->desynced=c->awaiting=0;
 r->echoed=r->issued=0;r->origin=now-c->now;r->emit_wall=now;r->emit_at=c->now;
 r->begin=r->snapshot=r->pair;r->tx_busy=r->wire_valid=0;r->rebase_begin=rebasing;
 r->have_begin=1;r->last_heart=r->last_snapshot=now;++r->recoveries;
}
/* Shift relative timers, never the game itself. The1024ms anchor retains all
 * meaningful past times (snake pace<=180, impact350, serve future<=800). */
static void rebase(struct gs_context *c,uint32_t target){
 uint32_t old=c->now,age=old-c->game.cell_ms;
 c->game.cell_ms=c->game.mode?0:target-(age<1024?age:0);
 int32_t remaining=delta(c->game.serve,old);
 c->game.serve=remaining>0?target+(uint32_t)remaining:0;
 if(c->game.mode){age=old-c->game.state.ball.hit_ms;
  c->game.state.ball.hit_ms=c->game.state.ball.hit_ms&&age<350?target-age:0;}
 c->now=c->game.ms=target;
}
static void suspend(struct gr_runtime *r){
 r->pristine=0;r->resume_running=r->context.game.running;r->context.game.running=0;
 clear_controls(r);r->frozen=1;r->tx_busy=r->wire_valid=r->snapshot=r->begin=0;
 r->stop=r->central&&r->pair&&r->linked;
 if(!r->central){r->context.awaiting=r->context.desynced=1;r->have_begin=0;}
}
static void freeze(struct gr_runtime *r){
 r->frozen=1;clear_controls(r);
 if(r->central&&r->pair){r->stop=1;r->snapshot=1;r->wire_valid=0;r->tx_busy=0;}
}
bool gr_prepare(struct gr_runtime *r,bool central,unsigned design,bool pair,uint32_t now){
 if(design<26||design>28)return false;
 memset(r,0,sizeof(*r));r->central=central||!pair;r->design=(uint8_t)design;r->pair=pair;
 r->ready=1;r->wall=now;r->origin=now-GR_BASE;r->frozen=1;r->pristine=!r->central;
 return gs_init(&r->context,design-26,pair,(uint16_t)((now/8)&1023),GR_BASE);
}
bool gr_pulse(struct gr_runtime *r,uint32_t now,uint16_t held){
 if(!r->ready||!r->central||(held&~GS_INPUT_MASK))return false;
 r->physical=held;r->inhibited&=held;
 if(!r->allowed){r->inhibited|=held;r->effective=0;return false;}
 uint16_t effective=held&~r->inhibited;
 if(effective==r->effective)return true;
 if(r->count==GR_CAPTURE_CAP){r->faults|=GR_CAPTURE_FULL;suspend(r);return false;}
 if(r->frozen){epoch(r,now,false);r->frozen=0;r->stop=0;}
 unsigned slot=(r->head+r->count)%GR_CAPTURE_CAP;
 r->capture[slot]=(struct gr_capture){now,effective,0};++r->count;r->effective=effective;
 return true;
}
static struct gs_event capture_event(struct gr_runtime *r){
 const struct gr_capture *e=&r->capture[r->head];uint32_t lead=r->pair?GR_LEAD_MS:0;
 uint32_t at=gs_ceil_tick(e->wall-r->origin+lead),minimum=r->context.now+lead;
 /* The countdown itself supplies the input lead. Start queued gestures
  * on the first live tick, preserving the spacing of down/up edges. */
 if(r->pair&&delta(r->wall-r->origin,r->context.now)<0){
  uint32_t ready=gs_ceil_tick(r->wall-r->origin+lead);
  minimum=delta(ready,r->context.now)>0?ready:r->context.now+GS_TICK_MS;
 }
 /* Backpressure shifts the entire captured gesture: a queued down/up tap
  * retains its duration instead of being collapsed into a latest bitmap. */
 if(delta(e->wall,r->emit_wall)>=0){uint32_t after=r->emit_at+(e->wall-r->emit_wall);
  if(delta(after,at)>0)at=gs_ceil_tick(after);}
 if(delta(at,minimum)<0){at=gs_ceil_tick(minimum);++r->late;}
 return (struct gs_event){at,e->held,(uint8_t)(r->issued+1),0};
}
static bool admit(struct gr_runtime *r,struct gs_event e){
 if(gs_enqueue(&r->context,e,r->context.epoch)!=GS_OK){r->faults|=GR_CAPTURE_FULL;return false;}
 r->emit_wall=r->capture[r->head].wall;r->emit_at=e.at;r->issued=e.seq;
 r->head=(uint8_t)((r->head+1)%GR_CAPTURE_CAP);--r->count;return true;
}
static void checkpoint(struct gr_runtime *r){
 struct gs_context *c=&r->context;
 struct gs_checkpoint *a=&r->past[0],*b=&r->past[1];
 if((a->length&&c->now-a->tick<GR_CHECKPOINT_MS)||(b->length&&c->now-b->tick<GR_CHECKPOINT_MS))return;
 struct gs_checkpoint *slot=!a->length||(b->length&&a->tick<b->tick)?a:b;
 slot->length=(uint8_t)gs_encode(&c->game,slot->bytes);
 slot->tick=c->now;slot->applied=c->applied;
}
bool gr_step(struct gr_runtime *r,uint32_t now,bool powered,bool visible,bool linked){
 if(!r->ready)return false;
 bool allowed=powered&&visible&&(!r->pair||linked);
 bool rejoined=r->pair&&!r->linked&&linked;
 if(r->allowed&&allowed&&delta(now,r->wall)<0)now=r->wall;
 r->wall=now;r->powered=powered;r->visible=visible;r->linked=linked;
 if(!allowed){bool changed=r->allowed;if(changed)suspend(r);r->allowed=0;return changed;}
 if(!r->allowed){r->allowed=1;
  if(r->central){
   r->context.game.running=r->resume_running;epoch(r,now,false);r->frozen=!live(r);
   if(rejoined&&r->resume_running){
    /* The link is one-way. Allow two bounded copies before the shared
     * timeline restarts, even if a fragment in the first one is lost.
     * Each fragment holds seven bytes and scene polling can take 50 ms. */
    unsigned parts=(gs_encode(&r->context.game,r->io.tx.bytes)+6u)/7u;
    uint32_t delay=gs_ceil_tick((2u*(parts+2u)+1u)*50u+GR_LEAD_MS);
    r->origin+=delay;r->emit_wall+=delay;
    r->snapshot=2;
   }
  }
  else{r->context.awaiting=r->context.desynced=1;r->have_begin=0;r->last_rx=now;}
 }
 if(r->central&&r->context.now>=GR_REBASE_AT)r->rebase_pending=1;
 if(r->central&&r->rebase_pending&&!pending(r)&&!(r->wire_valid&&r->wire_kind==GS_INPUT)){
  rebase(&r->context,GR_BASE);epoch(r,now,true);r->rebase_pending=0;
 }
 if(!r->pair)while(r->count){if(!admit(r,capture_event(r)))break;}
 if(!r->central&&r->pair&&r->context.game.running&&delta(now,r->last_rx)>1500){
  gs_disconnect(&r->context);r->frozen=1;r->faults|=GR_LATE;return true;
 }
 if(r->context.desynced||r->context.awaiting||!live(r))return false;
 if(!r->central)checkpoint(r);
 uint32_t target=(now-r->origin)&~7u;
 /* The sender may acknowledge on another work queue. Keep its offered INPUT
  * immutable, and do not integrate beyond that undecided transition. */
 if(r->central&&r->wire_valid&&r->wire_kind==GS_INPUT&&delta(target,r->wire.param1)>0)
  target=r->wire.param1;
 int32_t dt=delta(target,r->context.now);
 if(dt<0)return false;
 if(dt>4096){r->faults|=GR_CLOCK_GAP;
  if(r->central)epoch(r,now,false);else gs_disconnect(&r->context);
  return true;
 }
 bool changed=r->context.game.running||pending(r);
 if(gs_advance(&r->context,target)!=GS_OK){r->faults|=GR_LATE;return true;}
 if(!live(r)&&!r->frozen)freeze(r);
 return changed;
}
static const struct flan_wire *publish(struct gr_runtime *r,struct gs_packet p){
 r->wire=(struct flan_wire){p.p1,p.p2,GR_POSITION};r->wire_kind=(uint8_t)(p.p2>>29);r->wire_valid=1;return &r->wire;
}
static const struct flan_wire *announce(struct gr_runtime *r){
 uint32_t version=GS_VERSION|(r->rebase_begin?128u:0);r->begin=1;
 return publish(r,(struct gs_packet){r->origin,version<<21|(uint32_t)r->context.epoch<<3|(uint32_t)r->pair<<2|r->context.game.mode});
}
const struct flan_wire *gr_peek(struct gr_runtime *r){
 if(!r->ready||!r->central||!r->pair||!r->linked)return NULL;
 if(r->wire_valid)return &r->wire;
 struct gs_context *c=&r->context;
 if(r->stop)return publish(r,(struct gs_packet){c->now,(uint32_t)GS_STOP<<29|(uint32_t)c->epoch<<19|(uint32_t)c->applied<<11});
 if(!r->allowed)return NULL;
 if(r->begin)return announce(r);
 if(r->count&&!r->rebase_pending&&distance(r->issued,c->applied)<GS_CAP)
  return publish(r,gs_input_packet(capture_event(r),c->epoch));
 /* One extra copy per paired input, using the existing journal. New input
  * takes priority. Neither a held key nor an idle screen produces repeats. */
 if(r->echoed!=r->issued){
  uint8_t seq=(uint8_t)(r->echoed+1);
  const struct gs_event *e=&c->journal[seq%GS_CAP];
  if(e->seq!=seq||!(c->valid&(UINT64_C(1)<<(seq%GS_CAP))))r->echoed=r->issued;
  else if(delta(e->at,c->now)<=(int32_t)GR_LEAD_MS-24){
   publish(r,gs_input_packet(*e,c->epoch));r->wire_kind=GR_ECHO;return &r->wire;
  }
 }
 if(c->game.running&&r->wall-r->last_heart>=500&&delta(r->wall-r->origin,c->now)>=0)
  return publish(r,(struct gs_packet){c->now,(uint32_t)GS_HEART<<29|(uint32_t)c->epoch<<19|(uint32_t)c->applied<<11|c->game.held});
 if(r->tx_busy&&r->wall-r->last_snapshot>2500){r->tx_busy=0;r->snapshot=1;}
 if(!r->tx_busy&&(r->snapshot||(c->game.running&&r->wall-r->last_snapshot>=4000))){
  if(!gs_tx_begin(&r->io.tx,c,++r->snapshot_id)){r->faults|=GR_BAD_WIRE;return NULL;}
  r->tx_busy=1;if(r->snapshot)--r->snapshot;r->last_snapshot=r->wall;
  /* Repeat the mapping once per copy, so a missed BEGIN or unilateral peer
   * wake can recover without an uplink or perpetual idle traffic. */
  return announce(r);
 }
 if(r->tx_busy&&r->wall-r->last_fragment>=16){
  struct gs_packet p;uint8_t index=r->io.tx.index;
  if(gs_tx_next(&r->io.tx,&p)){r->io.tx.index=index;return publish(r,p);}
  r->tx_busy=0;
 }
 return NULL;
}
bool gr_commit(struct gr_runtime *r,bool accepted){
 if(!r->wire_valid)return false;
 if(!accepted){
  ++r->rejected;r->faults|=GR_BACKPRESSURE;
  /* A rejected enqueue did not send the packet. Release only this offer;
   * capture and snapshot index stay intact for a newly scheduled retry. */
  r->wire_valid=0;return false;
 }
 struct flan_wire w=r->wire;r->wire_valid=0;++r->sent;
 switch(r->wire_kind){
 case GS_BEGIN:r->begin=0;break;
 case GR_ECHO:r->echoed=(uint8_t)(w.param2>>11);break;
 case GS_INPUT:{struct gs_event e={w.param1,(uint16_t)(w.param2&GS_INPUT_MASK),(uint8_t)((w.param2>>11)&255),0};
  if(!admit(r,e))return false;break;}
 case GS_HEART:r->last_heart=r->wall;break;
 case GS_STOP:r->stop=0;break;
 case GS_SNAP_BEGIN:case GS_SNAP_DATA:case GS_SNAP_END:
  ++r->io.tx.index;r->last_fragment=r->wall;if(r->wire_kind==GS_SNAP_END)r->tx_busy=0;break;
 default:return false;
 }
 return true;
}
static enum gs_result bad(struct gr_runtime *r,enum gs_result result){
 if(result==GS_STALE)return result;
 r->faults|=result==GS_GAP?GR_LATE:GR_BAD_WIRE;
 if(result!=GS_STALE){r->context.desynced=1;r->context.game.held=0;}
 return result;
}
enum gs_result gr_receive(struct gr_runtime *r,struct flan_wire w,uint32_t now){
 if(!r->ready||r->central||!r->pair||w.position!=GR_POSITION)return GS_INVALID;
 if(!r->allowed)return GS_STALE;
 if(delta(now,r->wall)<0)now=r->wall;
 r->wall=now;struct gs_packet p={w.param1,w.param2};unsigned t=kind(w);
 if(t==GS_BEGIN){
  unsigned mode=w.param2&3,pair=(w.param2>>2)&1,ep=(w.param2>>3)&1023,version=(w.param2>>21)&255;
  bool shifting=version&128;version&=127;
  if(version!=GS_VERSION||mode!=r->context.game.mode||pair!=r->pair||((w.param2>>13)&255))return bad(r,GS_INVALID);
  if(r->have_begin&&ep==r->context.epoch)return w.param1==r->origin?GS_DUPLICATE:bad(r,GS_INVALID);
  unsigned distance_epoch=(ep-r->context.epoch)&1023;
  if(r->have_begin&&distance_epoch>=512)return GS_STALE;
  if(shifting||(r->have_begin&&distance_epoch!=1))r->pristine=0;
  bool continuous=shifting&&r->have_begin&&r->context.game.running&&!r->context.desynced&&!r->context.awaiting;
  if(continuous){uint32_t target=(now-r->origin)&~7u;
   if(delta(target,r->context.now)<0||gs_advance(&r->context,target)!=GS_OK)continuous=false;}
  uint32_t new_tick=(now-w.param1)&~7u;
  /* The attract animation only reads wall time. Keep the validated,
   * untouched board across its first gesture instead of waiting for a
   * redundant multi-packet copy. Gaps still require a full snapshot. */
  bool launch=!shifting&&distance_epoch==1&&r->have_begin&&r->frozen&&
   gr_waiting(r)&&!r->context.desynced&&!r->context.awaiting&&!pending(r)&&
   new_tick-r->context.now<=GR_LEAD_MS;
  if(continuous)rebase(&r->context,new_tick);
  r->context.epoch=(uint16_t)ep;r->context.applied=0;r->context.valid=0;r->issued=0;
  r->context.awaiting=r->context.desynced=!(continuous||launch);r->origin=w.param1;r->have_begin=1;
  r->last_rx=now;r->frozen=!continuous;memset(&r->io,0,sizeof(r->io));
  r->past[0].length=r->past[1].length=0;return GS_OK;
 }
 if(!r->have_begin)return GS_STALE;
 enum gs_result result=GS_INVALID;
 if(t==GS_INPUT){
  const struct gs_checkpoint *base=NULL;
  for(unsigned i=0;i<2;++i){
   const struct gs_checkpoint *s=&r->past[i];
   if(s->length&&s->tick<=p.p1&&(!base||s->tick>base->tick))base=s;
  }
  result=gs_replay_input(&r->context,p,base);
  if(result==GS_OK){
   uint8_t seq=(w.param2>>11)&255;
   /* Enter can beat the initial copy. The first scheduled tick follows
    * BEGIN by one input lead plus queueing. Only a pristine replica can
    * use the deterministic initial board while its copy is in flight. */
   if(r->pristine&&gr_waiting(r)&&seq==1&&r->context.now==GR_BASE&&
      w.param1-GR_BASE-GR_LEAD_MS<=GR_LEAD_MS&&now-r->origin-GR_BASE<=GR_LEAD_MS)
    r->context.awaiting=r->context.desynced=0;
   r->pristine=0;
   if(distance(seq,r->issued)<128)r->issued=seq;
   r->frozen=0;
  }
 }else if(t==GS_HEART){
  r->pristine=0;
  result=gs_heartbeat(&r->context,w.param1,w.param2&GS_INPUT_MASK,(w.param2>>11)&255,(w.param2>>19)&1023);
 }else if(t==GS_STOP){
  if(((w.param2>>19)&1023)!=r->context.epoch)return GS_STALE;
  r->pristine=0;
  if(!r->context.desynced&&delta(w.param1,r->context.now)>=0)result=gs_advance(&r->context,w.param1);
  else result=GS_OK;
  gs_disconnect(&r->context);r->issued=r->context.applied;r->frozen=1;
 }else if(t==GS_SNAP_BEGIN||t==GS_SNAP_DATA||t==GS_SNAP_END){
  result=gs_rx_packet(&r->io.rx,&r->context,p);
  /* Missing both BEGIN messages is different from losing a fragment. A
   * newer session needs its clock mapping before play can continue. */
  if(t==GS_SNAP_BEGIN&&result==GS_STALE&&((p.p2-r->context.epoch)&1023)<512&&
     ((p.p2>>26)&3)==r->context.game.mode&&((p.p2>>28)&1)==r->pair){
   gs_disconnect(&r->context);r->frozen=1;
  }
  /* A broken optional refresh is not evidence of a missing input. Discard
   * the copy without disabling a healthy, independently running replica. */
  if(result==GS_INVALID){r->faults|=GR_BAD_WIRE;return result;}
  if(result==GS_OK){
   r->pristine=r->resume_running=0;
   struct gs_checkpoint *s=&r->past[0];r->past[1].length=0;
   s->tick=r->io.rx.tick;s->length=r->io.rx.length;s->applied=(uint8_t)(w.param2>>18);
   memcpy(s->bytes,r->io.rx.bytes,s->length);
   if(distance(r->context.applied,r->issued)<128)r->issued=r->context.applied;
   r->frozen=!live(r);uint32_t target=(now-r->origin)&~7u;
   if(live(r)&&delta(target,r->context.now)>=0)result=gs_advance(&r->context,target);
  }
 }
 if(result==GS_OK||result==GS_DUPLICATE){
  /* A valid long Snake snapshot may arrive over 1500 ms before play.
   * Count silence from the scheduled start, never from a future wire
   * until the board has actually been restored. */
  uint32_t start=r->origin+r->context.now;
  bool countdown=r->context.game.running&&!r->context.awaiting&&!r->context.desynced&&
                 start-now<=2500u;
  r->last_rx=countdown?start:now;
  return result;
 }
 return bad(r,result);
}
bool gr_work(const struct gr_runtime *r){
 if(!r->ready)return false;
 if(r->central&&r->pair&&r->linked&&r->stop)return true;
 if(!r->allowed)return false;
 return live(r)||(r->central&&r->pair&&(r->begin||r->snapshot||r->tx_busy||r->wire_valid));
}
const struct flan_game *gr_game(const struct gr_runtime *r){return &r->context.game;}
bool gr_waiting(const struct gr_runtime *r){
 const struct flan_game *g=&r->context.game;return r->ready&&r->allowed&&!g->running&&!g->played&&!g->over;
}
uint32_t gr_clock(const struct gr_runtime *r){return gr_waiting(r)?r->wall:r->context.now;}
