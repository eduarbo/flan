/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "game_sync.h"
#include <assert.h>
#include <stdio.h>

static unsigned checks;
#define CHECK(x) do {++checks;if(!(x)){fprintf(stderr,"FAIL %s:%d: %s\n",__FILE__,__LINE__,#x);abort();}}while(0)
static void init(struct gs_context *c,unsigned mode,bool pair){CHECK(gs_init(c,mode,pair,7,0));}
static void input(struct gs_context *c,uint32_t at,unsigned held,unsigned seq){
 struct gs_event e={.at=at,.held=(uint16_t)held,.seq=(uint8_t)seq};
 CHECK(gs_receive_input(c,gs_input_packet(e,c->epoch))==GS_OK);
}
static void advance(struct gs_context *c,uint32_t at){CHECK(gs_advance(c,at)==GS_OK);}
static bool same(const struct flan_game *a,const struct flan_game *b){
 uint8_t x[GS_SNAPSHOT_MAX],y[GS_SNAPSHOT_MAX];size_t n=gs_encode(a,x),m=gs_encode(b,y);
 CHECK(n&&m);return n==m&&!memcmp(x,y,n);
}
static unsigned packets(struct gs_context *c,struct gs_packet p[24],uint8_t id){
 struct gs_tx tx;CHECK(gs_tx_begin(&tx,c,id));unsigned n=0;
 while(gs_tx_next(&tx,&p[n])){++n;CHECK(n<24);}return n;
}
static void deliver(struct gs_context *from,struct gs_context *to,uint8_t id){
 struct gs_packet p[24];struct gs_rx rx={0};unsigned n=packets(from,p,id);
 for(unsigned i=0;i<n;++i)CHECK(gs_rx_packet(&rx,to,p[i])==(i+1==n?GS_OK:GS_DUPLICATE));
}

static void temporal_input(void){
 struct gs_context c;init(&c,1,true);c.game.running=c.game.played=1;
 input(&c,80,FG_D,1);advance(&c,80);CHECK(c.game.state.ball.paddle[0]==34*256);
 advance(&c,88);CHECK(c.game.state.ball.paddle[0]==34*256+155);
 input(&c,96,0,2);advance(&c,128);CHECK(c.game.state.ball.paddle[0]==34*256+310);
 struct flan_game old;flan_game_init(&old,1,1,0);old.running=1;
 flan_game_step(&old,1,1,80,FG_D);CHECK(old.state.ball.paddle[0]==34*256+10*155);
 /* Public helper also advances the prior held state to the exact boundary. */
 flan_game_init(&old,1,1,0);old.running=1;CHECK(flan_game_event(&old,80,FG_D));
 CHECK(old.state.ball.paddle[0]==34*256);flan_game_advance(&old,88);CHECK(old.state.ball.paddle[0]==34*256+155);
 CHECK(!flan_game_event(&old,87,0));CHECK(!flan_game_event(&old,80,0));
 CHECK(gs_ceil_tick(17)==24&&gs_ceil_tick(24)==24);
}
static void independent_cadences(void){
 const uint16_t pattern[]={FG_ENTER,0,FG_W|FG_RIGHT,0,FG_S|FG_LEFT,FG_UP|FG_D,0,FG_DOWN|FG_A,FG_PAUSE,0,FG_PAUSE,0,FG_RESET,0};
 for(unsigned mode=0;mode<3;++mode)for(unsigned pair=0;pair<2;++pair){
  struct gs_context a,b;init(&a,mode,pair);init(&b,mode,pair);unsigned seq=0,frame=0;
  const unsigned periods[]={50,125,250};uint32_t next_render=50;
  for(uint32_t wall=0;wall<=120000;++wall){
   if(wall%160==0){unsigned bits=pattern[(wall/160)%14];++seq;
    input(&a,wall+128,bits,seq);input(&b,wall+128,bits,seq);
   }
   if(wall%8==0)advance(&a,wall);
   /* Replica renders at alternating50/125/250 ms; each floors to tick8. */
   if(wall==next_render||wall==120000){advance(&b,wall);CHECK(same(&a.game,&b.game));
    next_render+=periods[(++frame)%3];}
  }
  CHECK(a.applied>0&&!a.desynced&&!b.desynced);
 }
}
static void taps_pause_restart(void){
 struct gs_context c;init(&c,1,true);
 input(&c,8,FG_ENTER,1);input(&c,16,FG_D,2);input(&c,24,0,3);advance(&c,32);
 CHECK(c.game.state.ball.paddle[0]==34*256+155); /* An 8 ms tap survives. */
 input(&c,40,FG_D|FG_PAUSE,4);input(&c,48,FG_D,5);advance(&c,72);
 CHECK(!c.game.running&&c.game.state.ball.paddle[0]==34*256+155);
 input(&c,80,FG_D|FG_PAUSE,6);input(&c,88,FG_D,7);advance(&c,96);
 CHECK(c.game.running&&c.game.state.ball.paddle[0]==34*256+3*155);
 CHECK(gs_heartbeat(&c,96,FG_D,7,7)==GS_OK);CHECK(c.game.running);
 c.game.score[0]=123;input(&c,104,FG_D|FG_RESET,8);advance(&c,104);
 CHECK(c.game.score[0]==0&&c.game.running&&c.game.state.ball.paddle[0]==34*256);
 advance(&c,128);CHECK(c.game.state.ball.paddle[0]==34*256+3*155);
 CHECK(gs_heartbeat(&c,128,FG_D|FG_RESET,8,7)==GS_OK);
 CHECK(c.game.state.ball.paddle[0]==34*256+3*155); /* Held Reset is not repeated. */
}
static void reorder_duplicate_loss(void){
 struct gs_context a,b;init(&a,2,true);init(&b,2,true);
 struct gs_event events[]={{8,FG_ENTER,1,0},{24,FG_W|FG_DOWN,2,0},{48,0,3,0}};
 for(unsigned i=0;i<3;++i)CHECK(gs_enqueue(&a,events[i],7)==GS_OK);
 CHECK(gs_enqueue(&b,events[2],7)==GS_OK);CHECK(gs_enqueue(&b,events[0],7)==GS_OK);
 CHECK(gs_enqueue(&b,events[0],7)==GS_DUPLICATE);CHECK(gs_enqueue(&b,events[1],7)==GS_OK);
 advance(&a,80);advance(&b,80);CHECK(same(&a.game,&b.game));
 CHECK(a.game.state.ball.paddle[0]<94*256&&a.game.state.ball.paddle[1]>94*256);
 CHECK(gs_enqueue(&b,events[1],6)==GS_STALE);
 /* Lose a release: heart detects missing sequence and clears stuck controls. */
 input(&a,96,FG_W,4);input(&b,96,FG_W,4);input(&a,120,0,5);
 advance(&a,144);advance(&b,144);CHECK(!same(&a.game,&b.game));
 CHECK(gs_heartbeat(&b,144,0,5,7)==GS_GAP);CHECK(b.desynced&&b.game.held==0);
 uint8_t before[128],after[128];size_t n=gs_encode(&b.game,before);CHECK(n);
 CHECK(gs_advance(&b,200)==GS_GAP);CHECK(gs_encode(&b.game,after)==n&&!memcmp(before,after,n));
 deliver(&a,&b,9);CHECK(!b.desynced&&same(&a.game,&b.game));
 /* A known sequence hole freezes at its deadline, not retroactive input. */
 init(&b,2,true);CHECK(gs_enqueue(&b,events[0],7)==GS_OK);CHECK(gs_enqueue(&b,events[2],7)==GS_OK);
 CHECK(gs_advance(&b,80)==GS_GAP);CHECK(b.now==48&&b.game.held==0);
 CHECK(gs_enqueue(&b,events[1],7)==GS_GAP);
}
static void queue_bounds_wrap(void){
 struct gs_context c;init(&c,1,true);
 for(unsigned i=1;i<=GS_CAP;++i)input(&c,i*8,(i&1)?FG_ENTER:0,i);
 struct gs_event e={520,0,65,0};CHECK(gs_enqueue(&c,e,7)==GS_FULL);CHECK(c.desynced);
 init(&c,1,true);
 for(unsigned i=1;i<=800;++i){input(&c,i*8,(i&1)?FG_D:0,i);advance(&c,i*8);}
 CHECK(c.applied==(uint8_t)800&&!c.desynced); /* Multiple seq wraps. */
 struct gs_event bad={c.now+7,0,(uint8_t)(c.applied+1),0};CHECK(gs_enqueue(&c,bad,7)==GS_INVALID);
 bad.at=c.now+8;bad.held=4096;CHECK(gs_enqueue(&c,bad,7)==GS_INVALID);
 uint32_t now=c.now;CHECK(gs_advance(&c,now+8192)==GS_INVALID);CHECK(c.now==now);
}
static void single_paddle(void){
 struct gs_context c;init(&c,1,true);input(&c,0,FG_ENTER|FG_RIGHT,1);
 int second=c.game.state.ball.paddle[1];advance(&c,600);
 CHECK(c.game.state.ball.paddle[0]>68*256&&c.game.state.ball.paddle[1]==second);
 int first=c.game.state.ball.paddle[0];input(&c,600,FG_A|FG_D,2);advance(&c,680);
 CHECK(c.game.state.ball.paddle[0]==first&&c.game.state.ball.paddle[1]==second);
}
static void codec_max_and_fuzz(void){
 struct gs_context c;init(&c,0,true);struct flan_game *g=&c.game;
 g->state.snake.length=352;g->state.snake.head=381;g->running=0;g->over=2;g->score[0]=344;
 for(unsigned k=0;k<352;++k){unsigned row=k/22,col=k%22;if(row&1)col=21-col;
  g->state.snake.cell[(381+k)%384]=(uint16_t)(row*22+col);}
 uint8_t data[128];size_t n=gs_encode(g,data);CHECK(n==121);
 struct gs_packet full[24];CHECK(packets(&c,full,80)==20);
 struct flan_game decoded;CHECK(gs_decode(&decoded,data,n));CHECK(same(g,&decoded));CHECK(decoded.state.snake.head==0);
 struct flan_game saved=decoded;
 CHECK(!gs_decode(&decoded,data,n-1));CHECK(!memcmp(&decoded,&saved,sizeof saved));
 uint8_t corrupt[128];memcpy(corrupt,data,n);corrupt[32]=255;CHECK(!gs_decode(&decoded,corrupt,n));
 memcpy(corrupt,data,n);corrupt[33]=255;CHECK(!gs_decode(&decoded,corrupt,n));
 uint32_t random=0x12345678;
 for(unsigned mode=0;mode<3;++mode)for(unsigned pair=0;pair<2;++pair){
  init(&c,mode,pair);unsigned seq=0;
  for(unsigned t=0;t<60000;t+=8){
   random=random*1664525u+1013904223u;
   if(t%80==0){unsigned bits=(random>>16)&255;if(t%2000==0)bits|=FG_RESET;
    input(&c,t,bits,++seq);}
   advance(&c,t);
   if(t%400==0){n=gs_encode(&c.game,data);CHECK(n);CHECK(gs_decode(&decoded,data,n));CHECK(same(&c.game,&decoded));
    if(mode)CHECK(n==(mode==1?61u:50u));}
  }
 }
 /* Bounds/malformed packets are rejected or decode to a bounded valid state. */
 for(unsigned trial=0;trial<10000;++trial){
  random=random*1664525u+1013904223u;size_t len=random%129;
  for(size_t k=0;k<len;++k){random=random*1664525u+1013904223u;data[k]=(uint8_t)(random>>24);}
  if(gs_decode(&decoded,data,len))CHECK(gs_encode(&decoded,corrupt)>0);
 }
 CHECK(gs_crc32((const uint8_t *)"123456789",9)==0xcbf43926u);
 /* Reach every real payload field, rather than mostly failing a random header. */
 for(unsigned mode=0;mode<3;++mode){init(&c,mode,true);n=gs_encode(&c.game,data);CHECK(n);
  if(mode)CHECK(packets(&c,full,(uint8_t)(81+mode))==(mode==1?11u:10u));
  for(size_t byte=0;byte<n;++byte)for(unsigned bit=0;bit<8;++bit){memcpy(corrupt,data,n);corrupt[byte]^=(uint8_t)(1u<<bit);
   struct flan_game original=decoded;
   if(gs_decode(&decoded,corrupt,n)){uint8_t again[128];CHECK(gs_encode(&decoded,again)>0);}
   else CHECK(!memcmp(&decoded,&original,sizeof original));
  }
 }
}
static void checkpoint_packets(void){
 struct gs_context a,b;init(&a,1,true);init(&b,1,true);
 input(&a,8,FG_ENTER|FG_D,1);advance(&a,400);
 struct gs_packet p[24];unsigned n=packets(&a,p,42);CHECK(n==11);
 struct gs_rx rx={0};CHECK(gs_rx_packet(&rx,&b,p[0])==GS_DUPLICATE);
 /* Reverse data order and duplicate BEGIN midway: neither loses data. */
 for(unsigned i=n-2;i>=1;--i){CHECK(gs_rx_packet(&rx,&b,p[i])==GS_DUPLICATE);
  CHECK(gs_rx_packet(&rx,&b,p[i])==GS_DUPLICATE);if(i==4)CHECK(gs_rx_packet(&rx,&b,p[0])==GS_DUPLICATE);}
 CHECK(gs_rx_packet(&rx,&b,p[n-1])==GS_OK);CHECK(same(&a.game,&b.game));
 CHECK(gs_rx_packet(&rx,&b,p[n-1])==GS_DUPLICATE);
 /* Missing/corrupt fragments never touch the model. */
 struct flan_game saved=b.game;uint32_t now=b.now;
 for(unsigned test=0;test<4;++test){memset(&rx,0,sizeof rx);CHECK(gs_rx_packet(&rx,&b,p[0])==GS_DUPLICATE);
  for(unsigned i=1;i<n-1;++i){if(test==0&&i==3)continue;struct gs_packet packet=p[i];
   if(test==1&&i==3)packet.p1^=1;CHECK(gs_rx_packet(&rx,&b,packet)==GS_DUPLICATE);}
  struct gs_packet end=p[n-1];if(test==2)end.p1^=1;if(test==3)end.p2^=1u<<18;
  CHECK(gs_rx_packet(&rx,&b,end)==GS_INVALID);CHECK(!memcmp(&saved,&b.game,sizeof saved)&&b.now==now);
 }
 /* Different snapshot identity cannot finish the currently staged data. */
 memset(&rx,0,sizeof rx);CHECK(gs_rx_packet(&rx,&b,p[0])==GS_DUPLICATE);
 struct gs_packet wrong=p[n-1];wrong.p2^=1u<<10;CHECK(gs_rx_packet(&rx,&b,wrong)==GS_STALE);
 wrong=p[0];wrong.p2=(wrong.p2&~1023u)|6;CHECK(gs_rx_packet(&rx,&b,wrong)==GS_STALE);
 /* Conflicting duplicate data poisons this assembly, even if the original
  * correct fragment is retransmitted later. The next copy can recover. */
 memset(&rx,0,sizeof rx);CHECK(gs_rx_packet(&rx,&b,p[0])==GS_DUPLICATE);
 CHECK(gs_rx_packet(&rx,&b,p[1])==GS_DUPLICATE);wrong=p[1];wrong.p1^=2;
 CHECK(gs_rx_packet(&rx,&b,wrong)==GS_INVALID);
 for(unsigned i=1;i<n-1;++i)CHECK(gs_rx_packet(&rx,&b,p[i])==GS_DUPLICATE);
 CHECK(gs_rx_packet(&rx,&b,p[n-1])==GS_INVALID);CHECK(!memcmp(&saved,&b.game,sizeof saved));
}
static void checkpoint_replay_reconnect(void){
 struct gs_context a,b;init(&a,2,true);init(&b,2,true);
 input(&a,8,FG_ENTER,1);input(&b,8,FG_ENTER,1);advance(&a,80);advance(&b,80);
 struct gs_packet p[24];unsigned n=packets(&a,p,50);struct gs_rx rx={0};
 CHECK(gs_rx_packet(&rx,&b,p[0])==GS_DUPLICATE);
 input(&a,96,FG_W|FG_DOWN,2);input(&b,96,FG_W|FG_DOWN,2);
 input(&a,120,0,3);input(&b,120,0,3);advance(&a,160);advance(&b,160);
 for(unsigned i=1;i<n;++i)CHECK(gs_rx_packet(&rx,&b,p[i])==(i+1==n?GS_OK:GS_DUPLICATE));
 CHECK(b.now==160&&same(&a.game,&b.game)); /* Post-base history replayed. */
 a.game.score[0]=3;a.game.score[1]=2;a.game.state.ball.x=68*256;
 input(&a,168,FG_W|FG_DOWN,4);input(&b,168,FG_W|FG_DOWN,4);advance(&a,176);advance(&b,176);
 gs_disconnect(&a);gs_disconnect(&b);CHECK(a.game.held==0&&b.game.held==0);
 CHECK(gs_advance(&a,2000)==GS_GAP&&a.now==176);
 CHECK(gs_new_epoch(&a,8,false));CHECK(gs_new_epoch(&b,8,true));
 CHECK(gs_receive_input(&b,gs_input_packet((struct gs_event){184,FG_RESET,5,0},7))==GS_STALE);
 deliver(&a,&b,51);CHECK(same(&a.game,&b.game)&&b.game.width==136&&!b.game.running);
 CHECK(b.game.score[0]==3&&b.game.score[1]==2&&b.game.held==0);
 input(&a,184,FG_ENTER,1);input(&b,184,FG_ENTER,1);advance(&a,208);advance(&b,208);
 CHECK(same(&a.game,&b.game)&&b.game.running);
}
static void missing_history(void){
 struct gs_context a,b;init(&a,1,true);init(&b,1,true);
 input(&a,8,FG_ENTER,1);input(&b,8,FG_ENTER,1);advance(&a,80);advance(&b,80);
 struct gs_packet p[24];unsigned n=packets(&a,p,60);struct gs_rx rx={0};
 CHECK(gs_rx_packet(&rx,&b,p[0])==GS_DUPLICATE);
 input(&a,96,FG_D,2);input(&a,120,0,3);input(&b,120,0,3);advance(&a,160);
 CHECK(gs_advance(&b,160)==GS_GAP);struct flan_game saved=b.game;
 for(unsigned i=1;i<n-1;++i)CHECK(gs_rx_packet(&rx,&b,p[i])==GS_DUPLICATE);
 CHECK(gs_rx_packet(&rx,&b,p[n-1])==GS_INVALID);CHECK(!memcmp(&saved,&b.game,sizeof saved));
 deliver(&a,&b,61);CHECK(same(&a.game,&b.game)&&!b.desynced);
}
int main(void){
 temporal_input();independent_cadences();taps_pause_restart();reorder_duplicate_loss();queue_bounds_wrap();
 single_paddle();codec_max_and_fuzz();checkpoint_packets();checkpoint_replay_reconnect();missing_history();
 printf("PASS %u assertions: independent contexts, event time/8 ms, taps, pause/reset, ordering/loss, codec/CRC, replay/reconnect, one Arkanoid paddle\n",checks);
 printf("sizeof: game=%zu event=%zu context=%zu tx=%zu rx=%zu packet=%zu; max snapshots Snake121/Arkanoid61/Pong50 bytes\n",
  sizeof(struct flan_game),sizeof(struct gs_event),sizeof(struct gs_context),sizeof(struct gs_tx),sizeof(struct gs_rx),sizeof(struct gs_packet));
 printf("payload+position: INPUT9 B, HEART18 B/s at2 Hz; full Snake180/Arkanoid99/Pong90 B; no scheduler or idle traffic in pure core\n");
 return 0;
}
