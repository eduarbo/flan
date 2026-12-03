#include "game_capture.h"
#include <assert.h>
#include <stdio.h>
static struct flan_game_control_event take(struct flan_game_capture *q){struct flan_game_control_event e;assert(flan_game_capture_peek(q,&e));assert(flan_game_capture_pop(q,&e));return e;}
static void aliases(void){
    struct flan_game_capture q={0};
    assert(flan_game_capture_edge(&q,0,FLAN_GCTL_UP,true,100)==FLAN_GCTL_QUEUED);
    assert(flan_game_capture_edge(&q,0,FLAN_GCTL_RIGHT,true,101)==FLAN_GCTL_NO_CHANGE);
    assert(q.positions[0]==FLAN_GCTL_UP&&q.refs[0]==1);
    assert(flan_game_capture_edge(&q,1,FLAN_GCTL_UP,true,102)==FLAN_GCTL_NO_CHANGE&&q.refs[0]==2);
    assert(flan_game_capture_edge(&q,0,FLAN_GCTL_RIGHT,false,103)==FLAN_GCTL_NO_CHANGE&&q.held==FLAN_GCTL_UP);
    assert(flan_game_capture_edge(&q,1,0,false,104)==FLAN_GCTL_QUEUED&&!q.held);
    struct flan_game_control_event a=take(&q),b=take(&q);assert(a.at==100&&a.held==FLAN_GCTL_UP&&a.changed==FLAN_GCTL_UP);assert(b.at==104&&!b.held&&b.changed==FLAN_GCTL_UP);
    assert(flan_game_capture_edge(&q,1,FLAN_GCTL_UP,false,105)==FLAN_GCTL_NO_CHANGE);
    for(unsigned i=0;i<36;++i)(void)flan_game_capture_edge(&q,i,FLAN_GCTL_LEFT,true,200+i);
    assert(q.refs[3]==36&&q.count==1&&q.held==FLAN_GCTL_LEFT);
    for(unsigned i=0;i<35;++i)assert(flan_game_capture_edge(&q,i,0,false,300+i)==FLAN_GCTL_NO_CHANGE);
    assert(flan_game_capture_edge(&q,35,0,false,400)==FLAN_GCTL_QUEUED&&!q.held&&q.count==2);
}
static void taps_and_masks(void){
    struct flan_game_capture q={0};
    for(unsigned i=0;i<32;++i){assert(flan_game_capture_edge(&q,0,FLAN_GCTL_START,true,1)==FLAN_GCTL_QUEUED);assert(flan_game_capture_edge(&q,0,FLAN_GCTL_START,false,1)==FLAN_GCTL_QUEUED);}
    assert(q.count==64);for(unsigned i=0;i<64;++i){struct flan_game_control_event e=take(&q);assert(e.at==1&&e.changed==FLAN_GCTL_START&&e.held==(i%2?0:FLAN_GCTL_START));}
    assert(flan_game_capture_edge(&q,0,FLAN_GCTL_UP|FLAN_GCTL_RIGHT,true,UINT32_MAX)==FLAN_GCTL_QUEUED);
    assert(flan_game_capture_edge(&q,1,FLAN_GCTL_RIGHT,true,UINT32_MAX)==FLAN_GCTL_NO_CHANGE);
    assert(flan_game_capture_edge(&q,0,0,false,0)==FLAN_GCTL_QUEUED);
    struct flan_game_control_event e=take(&q);assert(e.at==UINT32_MAX&&e.held==3);e=take(&q);assert(e.at==0&&e.held==FLAN_GCTL_RIGHT&&e.changed==FLAN_GCTL_UP);
    assert(flan_game_capture_edge(&q,1,0,false,1)==FLAN_GCTL_QUEUED);e=take(&q);assert(!e.held&&e.changed==FLAN_GCTL_RIGHT);
}
static void overflow_and_reset(void){
    struct flan_game_capture q={0};
    for(unsigned i=0;i<64;++i)assert(flan_game_capture_edge(&q,0,FLAN_GCTL_UP,!(i&1),i)==FLAN_GCTL_QUEUED);
    struct flan_game_control_event stale;assert(flan_game_capture_peek(&q,&stale));
    assert(flan_game_capture_edge(&q,0,FLAN_GCTL_UP,true,64)==FLAN_GCTL_FAULT);
    assert(q.fault==FLAN_GCTL_FULL&&!q.count&&!q.held&&!q.positions[0]&&!q.refs[0]);assert(!flan_game_capture_pop(&q,&stale));
    assert(flan_game_capture_edge(&q,0,FLAN_GCTL_UP,false,65)==FLAN_GCTL_INHIBITED);
    flan_game_capture_reset_held(&q,70);assert(!q.fault&&q.count==1);struct flan_game_control_event zero=take(&q);assert(zero.at==70&&!zero.held);
    assert(flan_game_capture_edge(&q,0,0,false,71)==FLAN_GCTL_NO_CHANGE);assert(flan_game_capture_edge(&q,0,FLAN_GCTL_UP,true,72)==FLAN_GCTL_QUEUED);
    /* Known lost UP: only explicit owner reset clears it; elapsed time never fabricates release. */
    assert(q.held==FLAN_GCTL_UP);flan_game_capture_reset_held(&q,5000);assert(!q.held&&!q.positions[0]&&q.count==1);zero=take(&q);assert(!zero.held&&zero.changed==FLAN_GCTL_UP&&zero.at==5000);
    assert(flan_game_capture_edge(&q,0,0,false,5001)==FLAN_GCTL_NO_CHANGE);
    assert(flan_game_capture_edge(&q,FLAN_GAME_CONTROL_POSITIONS,FLAN_GCTL_UP,true,6000)==FLAN_GCTL_FAULT&&q.fault==FLAN_GCTL_BAD_POSITION);flan_game_capture_reset_held(&q,6001);(void)take(&q);
    assert(flan_game_capture_edge(&q,0,2048,true,6002)==FLAN_GCTL_FAULT&&q.fault==FLAN_GCTL_BAD_MASK);flan_game_capture_reset_held(&q,6003);(void)take(&q);
    assert(flan_game_capture_edge(&q,0,0,true,6004)==FLAN_GCTL_FAULT&&q.fault==FLAN_GCTL_BAD_MASK);
}
static void ring_and_invariants(void){
    struct flan_game_capture q={0};uint32_t seed=17;
    for(uint32_t at=0;at<30000;++at){
        seed=seed*1664525u+1013904223u;
        if(q.fault){flan_game_capture_reset_held(&q,at);(void)take(&q);}
        if(seed%7==0&&q.count){struct flan_game_control_event expected;assert(flan_game_capture_peek(&q,&expected));struct flan_game_control_event wrong=expected;++wrong.at;assert(!flan_game_capture_pop(&q,&wrong));assert(flan_game_capture_pop(&q,&expected));}
        else (void)flan_game_capture_edge(&q,(seed>>3)%36,1u<<((seed>>10)%11),(seed>>20)&1u,at);
        unsigned held=0;
        for(unsigned bit=0;bit<11;++bit){unsigned refs=0;for(unsigned pos=0;pos<36;++pos)refs+=(q.positions[pos]>>bit)&1u;assert(refs==q.refs[bit]);if(refs)held|=1u<<bit;}
        assert(held==q.held&&q.count<=64);
    }
}
int main(void){aliases();taps_and_masks();overflow_and_reset();ring_and_invariants();printf("PASS capture: same-ms down/up, alias36, mask latch, combos, overflow inhibition, lost-release reset, ring invariants.\nRAM event=%zu queue=%zu\n",sizeof(struct flan_game_control_event),sizeof(struct flan_game_capture));return 0;}
