/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "game_sync.h"
#include <limits.h>

static int32_t elapsed(uint32_t a,uint32_t b){return (int32_t)(a-b);}
static unsigned distance(uint8_t a,uint8_t b){return (uint8_t)(a-b);}
static unsigned type(struct gs_packet p){return p.p2>>29;}
static enum gs_result gap(struct gs_context *c,enum gs_result result){
 c->desynced=1;c->game.held=0;return result;
}
static const struct gs_event *event(const struct gs_context *c,uint8_t seq){
 unsigned i=seq%GS_CAP;
 return (c->valid&(UINT64_C(1)<<i))&&c->journal[i].seq==seq?&c->journal[i]:NULL;
}
uint32_t gs_ceil_tick(uint32_t ms){return (ms+7u)&~7u;}
bool gs_init(struct gs_context *c,unsigned mode,bool pair,uint16_t epoch,uint32_t at){
 if(mode>2||epoch>1023||(at&7))return false;
 memset(c,0,sizeof(*c));c->epoch=epoch;c->now=at;
 flan_game_init(&c->game,mode,pair,at);return true;
}
static enum gs_result enqueue(struct gs_context *c,struct gs_event e,uint16_t epoch,uint32_t oldest){
 if(epoch!=c->epoch)return GS_STALE;
 if((e.at&7)||(e.held&~GS_INPUT_MASK))return GS_INVALID;
 const struct gs_event *old=event(c,e.seq);
 if(old){
  if(old->at==e.at&&old->held==e.held)return GS_DUPLICATE;
  return gap(c,GS_INVALID);
 }
 unsigned d=distance(e.seq,c->applied);
 if(!d||d>=128)return GS_STALE;
 if(d>GS_CAP)return gap(c,GS_FULL);
 if(!c->awaiting&&elapsed(e.at,oldest)<0)return gap(c,GS_GAP);
 unsigned i=e.seq%GS_CAP;
 if(c->valid&(UINT64_C(1)<<i)){
  unsigned prior=distance(c->journal[i].seq,c->applied);
  if(prior&&prior<128)return gap(c,GS_FULL);
 }
 e.reserved=0;c->journal[i]=e;c->valid|=UINT64_C(1)<<i;
 return GS_OK;
}
enum gs_result gs_enqueue(struct gs_context *c,struct gs_event e,uint16_t epoch){
 return enqueue(c,e,epoch,c->now);
}
enum gs_result gs_advance(struct gs_context *c,uint32_t target){
 target&=~7u;
 if(c->desynced||c->awaiting)return GS_GAP;
 int32_t delta=elapsed(target,c->now);
 if(delta<0||delta>4096)return GS_INVALID;
 for(;;){
  const struct gs_event *next=event(c,(uint8_t)(c->applied+1));
  if(next&&elapsed(next->at,c->now)<=0){
   if(next->at!=c->now)return gap(c,GS_GAP);
   flan_game_input(&c->game,next->held,c->now);++c->applied;continue;
  }
  for(unsigned i=0;i<GS_CAP;++i)if(c->valid&(UINT64_C(1)<<i)){
   const struct gs_event *e=&c->journal[i];unsigned d=distance(e->seq,c->applied);
   if(d&&d<128&&elapsed(e->at,c->now)<=0)return gap(c,GS_GAP);
  }
  if(c->now==target)return GS_OK;
  c->now+=8;flan_game_advance(&c->game,c->now);
 }
}
enum gs_result gs_heartbeat(struct gs_context *c,uint32_t at,uint16_t held,
                           uint8_t applied,uint16_t epoch){
 if(epoch!=c->epoch)return GS_STALE;
 if(c->desynced||c->awaiting)return GS_GAP;
 if((at&7)||(held&~GS_INPUT_MASK))return GS_INVALID;
 if(elapsed(at,c->now)>0){enum gs_result r=gs_advance(c,at);if(r!=GS_OK)return r;}
 unsigned d=distance(applied,c->applied);
 if(d&&d<128)return gap(c,GS_GAP);
 if(!d&&held!=c->game.held)return gap(c,GS_GAP);
 return GS_OK;
}
void gs_disconnect(struct gs_context *c){
 c->game.held=0;c->game.running=0;c->valid=0;c->desynced=c->awaiting=1;
}
bool gs_new_epoch(struct gs_context *c,uint16_t epoch,bool awaiting_snapshot){
 if(epoch>1023||epoch==c->epoch)return false;
 c->epoch=epoch;c->applied=0;c->valid=0;c->game.held=0;c->game.running=0;
 c->desynced=c->awaiting=awaiting_snapshot;return true;
}

static void put16(uint8_t *p,uint16_t n){p[0]=(uint8_t)n;p[1]=(uint8_t)(n>>8);}
static void put32(uint8_t *p,uint32_t n){put16(p,(uint16_t)n);put16(p+2,(uint16_t)(n>>16));}
static uint16_t get16(const uint8_t *p){return (uint16_t)(p[0]|(uint16_t)p[1]<<8);}
static uint32_t get32(const uint8_t *p){return get16(p)|(uint32_t)get16(p+2)<<16;}
static bool basic(const struct flan_game *g){
 return g->ready&&g->mode<=2&&(g->width==68||g->width==136)&&!(g->held&~GS_INPUT_MASK)
  &&g->running<=1&&g->played<=1&&g->over<=2&&g->owner<=1
  &&g->lives[0]<=3&&g->lives[1]<=3&&!(g->ms&7)&&!(g->running&&g->over);
}
static int direction(unsigned a,unsigned b,unsigned cols){
 if(a>=cols&&b==a-cols)return 0;
 if(a%cols+1<cols&&b==a+1)return 1;
 if(b==a+cols)return 2;
 if(a%cols&&b+1==a)return 3;
 return -1;
}
static bool snake_valid(const struct flan_game *g){
 unsigned cols=(unsigned)fg_cols(g),count=cols*16,len=g->state.snake.length;
 if(!len||len>count||g->state.snake.head>=384||g->state.snake.food>=count
    ||g->state.snake.dir>3||g->state.snake.next>3)return false;
 uint8_t seen[44]={0};unsigned old=0;
 for(unsigned k=0;k<len;++k){unsigned c=g->state.snake.cell[(g->state.snake.head+k)%384];
  if(c>=count||(seen[c/8]&(1u<<(c%8)))||(k&&direction(old,c,cols)<0))return false;
  seen[c/8]|=(uint8_t)(1u<<(c%8));old=c;
 }
 if(g->over!=2&&(seen[g->state.snake.food/8]&(1u<<(g->state.snake.food%8))))return false;
 return true;
}
static bool ball_valid(const struct flan_game *g){
 const int32_t limit=160*256;
 if(g->state.ball.x<-256||g->state.ball.x>(g->width+1)*256||g->state.ball.y<0||g->state.ball.y>limit
  ||g->state.ball.vx<INT16_MIN||g->state.ball.vx>INT16_MAX
  ||g->state.ball.vy<INT16_MIN||g->state.ball.vy>INT16_MAX)return false;
 for(unsigned i=0;i<2;++i)if(g->state.ball.paddle[i]<0||g->state.ball.paddle[i]>limit)return false;
 if(g->mode==1){unsigned cols=(g->width-8)/8;unsigned mask=(1u<<cols)-1u;
  for(unsigned i=0;i<5;++i)if(g->state.ball.bricks[i]&~mask)return false;}
 return true;
}
size_t gs_encode(const struct flan_game *g,uint8_t out[GS_SNAPSHOT_MAX]){
 if(!basic(g)||(!g->mode?!snake_valid(g):!ball_valid(g)))return 0;
 memset(out,0,GS_SNAPSHOT_MAX);
 out[0]=GS_VERSION;out[1]=g->mode;
 out[2]=(uint8_t)((g->width==136)|(g->running<<1)|(g->played<<2)|(g->over<<3)|(g->owner<<5));
 out[3]=(uint8_t)(g->lives[0]|g->lives[1]<<4);put16(out+4,g->held);
 put16(out+6,g->score[0]);put16(out+8,g->score[1]);put32(out+10,g->seed);
 put32(out+14,g->ms);put32(out+18,g->cell_ms);put32(out+22,g->serve);
 if(!g->mode){
  unsigned len=g->state.snake.length,cols=(unsigned)fg_cols(g),old=g->state.snake.cell[g->state.snake.head];
  put16(out+26,(uint16_t)len);put16(out+28,g->state.snake.food);put16(out+30,(uint16_t)old);
  out[32]=(uint8_t)(g->state.snake.dir|(g->state.snake.next<<2));
  for(unsigned k=1;k<len;++k){unsigned c=g->state.snake.cell[(g->state.snake.head+k)%384];
   out[33+(k-1)/4]|=(uint8_t)(direction(old,c,cols)<<(((k-1)%4)*2));old=c;}
  return 33+(len-1+3)/4;
 }
 put32(out+26,(uint32_t)g->state.ball.x);put32(out+30,(uint32_t)g->state.ball.y);
 put16(out+34,(uint16_t)g->state.ball.vx);put16(out+36,(uint16_t)g->state.ball.vy);
 put16(out+38,(uint16_t)g->state.ball.paddle[0]);put16(out+40,(uint16_t)g->state.ball.paddle[1]);
 put32(out+42,g->state.ball.hit_ms);put16(out+46,(uint16_t)g->state.ball.hit_x);put16(out+48,(uint16_t)g->state.ball.hit_y);
 if(g->mode==2)return 50;
 out[50]=g->state.ball.combo;for(unsigned i=0;i<5;++i)put16(out+51+2*i,g->state.ball.bricks[i]);return 61;
}
static bool decode_into(struct flan_game *v,const uint8_t *p,size_t n){
 if(n<26||n>GS_SNAPSHOT_MAX||p[0]!=GS_VERSION||p[1]>2||(p[2]&0xc0))return false;
 memset(v,0,sizeof(*v));v->ready=1;v->mode=p[1];v->width=(p[2]&1)?136:68;
 v->running=(p[2]>>1)&1;v->played=(p[2]>>2)&1;v->over=(p[2]>>3)&3;v->owner=(p[2]>>5)&1;
 v->lives[0]=p[3]&15;v->lives[1]=p[3]>>4;v->held=get16(p+4);v->score[0]=get16(p+6);v->score[1]=get16(p+8);
 v->seed=get32(p+10);v->ms=get32(p+14);v->cell_ms=get32(p+18);v->serve=get32(p+22);
 if(!basic(v))return false;
 if(!v->mode){
  if(n<33||(p[32]&0xf0))return false;
  unsigned len=get16(p+26),cols=(unsigned)fg_cols(v);
  if(!len||len>cols*16||n!=33+(len-1+3)/4)return false;
  v->state.snake.length=(uint16_t)len;v->state.snake.food=get16(p+28);v->state.snake.cell[0]=get16(p+30);
  v->state.snake.dir=p[32]&3;v->state.snake.next=(p[32]>>2)&3;
  for(unsigned k=1;k<len;++k){unsigned d=(p[33+(k-1)/4]>>(((k-1)%4)*2))&3;
   int c=v->state.snake.cell[k-1];static const int dx[4]={0,1,0,-1};static const int dy[4]={-1,0,1,0};
   c+=dx[d]+dy[d]*(int)cols;if(c<0||c>=(int)cols*16)return false;v->state.snake.cell[k]=(uint16_t)c;}
  if(!snake_valid(v))return false;
 }else{
  if(n!=(v->mode==2?50u:61u))return false;
  v->state.ball.x=(int32_t)get32(p+26);v->state.ball.y=(int32_t)get32(p+30);
  v->state.ball.vx=(int16_t)get16(p+34);v->state.ball.vy=(int16_t)get16(p+36);
  v->state.ball.paddle[0]=get16(p+38);v->state.ball.paddle[1]=get16(p+40);
  v->state.ball.hit_ms=get32(p+42);v->state.ball.hit_x=(int16_t)get16(p+46);v->state.ball.hit_y=(int16_t)get16(p+48);
  if(v->mode==1){v->state.ball.combo=p[50];for(unsigned i=0;i<5;++i)v->state.ball.bricks[i]=get16(p+51+2*i);}
  if(!ball_valid(v))return false;
 }
 return true;
}
bool gs_decode(struct flan_game *g,const uint8_t *p,size_t n){
 struct flan_game next;if(!decode_into(&next,p,n))return false;
 *g=next;return true;
}
static uint32_t crc_update(uint32_t crc,const uint8_t *p,size_t n){
 for(size_t i=0;i<n;++i){crc^=p[i];for(unsigned b=0;b<8;++b)crc=(crc>>1)^(0xedb88320u&-(crc&1u));}return crc;
}
uint32_t gs_crc32(const uint8_t *p,size_t n){return ~crc_update(~0u,p,n);}
static uint32_t snapshot_crc(const uint8_t *p,uint8_t n,uint32_t tick,uint16_t epoch,
                             uint8_t id,uint8_t seq,uint8_t mode,uint8_t pair){
 uint8_t meta[11];put32(meta,tick);put16(meta+4,epoch);meta[6]=id;meta[7]=seq;
 meta[8]=mode;meta[9]=pair;meta[10]=n;
 return ~crc_update(crc_update(~0u,meta,sizeof meta),p,n);
}
bool gs_restore(struct gs_context *c,const uint8_t *data,size_t length,
                uint16_t epoch,uint8_t applied,uint32_t base){
 if(epoch!=c->epoch||(base&7))return false;
 struct flan_game next;if(!decode_into(&next,data,length)||next.ms!=base
  ||next.mode!=c->game.mode||next.width!=c->game.width)return false;
 uint32_t target=c->awaiting||elapsed(base,c->now)>0?base:c->now;
 if(elapsed(target,base)>4096)return false;
 unsigned old_steps=distance(c->applied,applied);
 if(!c->awaiting&&old_steps&&old_steps<128){
  if(old_steps>GS_CAP)return false;
  for(unsigned d=1;d<=old_steps;++d)if(!event(c,(uint8_t)(applied+d)))return false;
 }
 /* Validate the replay chain before modifying the live state. */
 uint8_t seq=applied;uint32_t previous=base;uint64_t valid=0;
 for(unsigned d=1;d<=GS_CAP;++d){const struct gs_event *e=event(c,(uint8_t)(applied+d));
  if(!e)continue;
  if(elapsed(e->at,previous)<0)return false;
  if(elapsed(e->at,target)<=0){if(e->seq!=(uint8_t)(seq+1))return false;seq=e->seq;}
  previous=e->at;valid|=UINT64_C(1)<<(e->seq%GS_CAP);
 }
 c->game=next;c->now=base;c->applied=applied;c->valid=valid;c->awaiting=c->desynced=0;
 return gs_advance(c,target)==GS_OK;
}

struct gs_packet gs_input_packet(struct gs_event e,uint16_t epoch){
 return (struct gs_packet){e.at,(uint32_t)GS_INPUT<<29|(uint32_t)epoch<<19|(uint32_t)e.seq<<11|e.held};
}
enum gs_result gs_replay_input(struct gs_context *c,struct gs_packet p,const struct gs_checkpoint *base){
 if(type(p)!=GS_INPUT)return GS_INVALID;
 struct gs_event e={.at=p.p1,.held=p.p2&GS_INPUT_MASK,.seq=(p.p2>>11)&255};
 uint16_t epoch=(p.p2>>19)&1023;
 if(!base||!base->length||c->awaiting||elapsed(e.at,c->now)>=0)return gs_enqueue(c,e,epoch);
 /* Admit a delayed transition only when the saved state predates it. Restore
  * validates the chain and replays every transition up to the current tick. */
 enum gs_result result=enqueue(c,e,epoch,base->tick);
 if(result!=GS_OK)return result;
 return gs_restore(c,base->bytes,base->length,epoch,base->applied,base->tick)?GS_OK:gap(c,GS_GAP);
}
enum gs_result gs_receive_input(struct gs_context *c,struct gs_packet p){
 return gs_replay_input(c,p,NULL);
}
bool gs_tx_begin(struct gs_tx *tx,const struct gs_context *c,uint8_t id){
 if(c->desynced||c->awaiting)return false;
 size_t n=gs_encode(&c->game,tx->bytes);if(!n||c->game.ms!=c->now)return false;
 tx->length=(uint8_t)n;tx->tick=c->now;tx->epoch=c->epoch;tx->id=id;tx->seq=c->applied;
 tx->mode=c->game.mode;tx->pair=c->game.width==136;tx->index=0;tx->crc=snapshot_crc(tx->bytes,tx->length,tx->tick,tx->epoch,tx->id,tx->seq,tx->mode,tx->pair);return true;
}
bool gs_tx_next(struct gs_tx *tx,struct gs_packet *p){
 unsigned parts=(tx->length+6)/7,i=tx->index;
 if(i>parts+1)return false;
 if(!i){*p=(struct gs_packet){tx->tick,(uint32_t)GS_SNAP_BEGIN<<29|(uint32_t)tx->pair<<28|(uint32_t)tx->mode<<26
   |(uint32_t)tx->length<<18|(uint32_t)tx->id<<10|tx->epoch};}
 else if(i<=parts){uint8_t bytes[7]={0};unsigned off=(i-1)*7,n=tx->length-off;if(n>7)n=7;
  memcpy(bytes,tx->bytes+off,n);*p=(struct gs_packet){get32(bytes),(uint32_t)GS_SNAP_DATA<<29|(i-1)<<24
   |(uint32_t)bytes[4]|(uint32_t)bytes[5]<<8|(uint32_t)bytes[6]<<16};}
 else *p=(struct gs_packet){tx->crc,(uint32_t)GS_SNAP_END<<29|(uint32_t)tx->seq<<18|(uint32_t)tx->id<<10|tx->epoch};
 ++tx->index;return true;
}
enum gs_result gs_rx_packet(struct gs_rx *rx,struct gs_context *c,struct gs_packet p){
 unsigned kind=type(p);
 if(kind==GS_SNAP_BEGIN){
  unsigned epoch=p.p2&1023,len=(p.p2>>18)&255,mode=(p.p2>>26)&3,pair=(p.p2>>28)&1;
  if(epoch!=c->epoch)return GS_STALE;
  if((p.p1&7)||len<26||len>GS_SNAPSHOT_MAX||mode!=c->game.mode||pair!=(c->game.width==136))return GS_INVALID;
  if(rx->active&&rx->epoch==epoch&&rx->id==((p.p2>>10)&255)&&rx->tick==p.p1){
   if(rx->length!=len||rx->mode!=mode||rx->pair!=pair){rx->bad=1;return GS_INVALID;}
   return GS_DUPLICATE;
  }
  memset(rx,0,sizeof(*rx));rx->tick=p.p1;rx->epoch=(uint16_t)epoch;rx->id=(p.p2>>10)&255;
  rx->length=(uint8_t)len;rx->mode=(uint8_t)mode;rx->pair=(uint8_t)pair;rx->active=1;return GS_DUPLICATE;
 }
 if(!rx->active)return GS_INVALID;
 if(kind==GS_SNAP_DATA){
  unsigned index=(p.p2>>24)&31,parts=(rx->length+6)/7;if(index>=parts){rx->bad=1;return GS_INVALID;}
  uint8_t data[7];put32(data,p.p1);data[4]=(uint8_t)p.p2;data[5]=(uint8_t)(p.p2>>8);data[6]=(uint8_t)(p.p2>>16);
  unsigned off=index*7,n=rx->length-off;if(n>7)n=7;
  if(rx->received&(1u<<index)){if(memcmp(rx->bytes+off,data,n)){rx->bad=1;return GS_INVALID;}return GS_DUPLICATE;}
  memcpy(rx->bytes+off,data,n);rx->received|=1u<<index;return GS_DUPLICATE;
 }
 if(kind!=GS_SNAP_END)return GS_INVALID;
 unsigned epoch=p.p2&1023,id=(p.p2>>10)&255,applied=(p.p2>>18)&255,parts=(rx->length+6)/7;
 if(epoch!=rx->epoch||id!=rx->id)return GS_STALE;
 uint32_t crc=snapshot_crc(rx->bytes,rx->length,rx->tick,rx->epoch,rx->id,(uint8_t)applied,rx->mode,rx->pair);
 if(rx->active==2)return p.p1==crc?GS_DUPLICATE:GS_INVALID;
 rx->active=0;
 if((p.p2&0x1c000000u)||rx->bad||rx->received!=((1u<<parts)-1u)||crc!=p.p1)return GS_INVALID;
 if(!gs_restore(c,rx->bytes,rx->length,(uint16_t)epoch,(uint8_t)applied,rx->tick))return GS_INVALID;
 rx->active=2;return GS_OK;
}
