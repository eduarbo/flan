#include "habitat_link.h"
#include <assert.h>
#include <stdio.h>

static const unsigned designs[]={9,19,20,21,22,23,24,25,29,30,31};

struct observed {unsigned imports,events;bool reject_import;unsigned reject_event;struct flan_habitat_snapshot s;struct flan_habitat_event e[128];};
static bool imported(void *v,const struct flan_habitat_snapshot *s){struct observed *o=v;if(o->reject_import)return false;++o->imports;o->s=*s;return true;}
static bool input(void *v,struct flan_habitat_event e){struct observed *o=v;if(o->reject_event&&o->events+1==o->reject_event)return false;assert(o->events<128);o->e[o->events++]=e;return true;}
static struct flan_habitat_snapshot sample(unsigned design,uint32_t seq,uint32_t ms){
    struct flan_habitat_snapshot s={.version=1,.design=(uint8_t)design,.flags=3,.payload_len=(uint8_t)(flan_habitat_size(design)-16),.wall_ms=10000+ms,.world_ms=ms,.cutoff_seq=seq};
    for(unsigned i=0;i<s.payload_len;++i)s.payload[i]=(uint8_t)(17+i*3);s.payload[0]=1;s.payload[1]=(uint8_t)(flan_habitat_otter(design)?1:flan_habitat_payload_study(design));
    if(!flan_habitat_otter(design))s.payload[2]=s.payload[3]=0;return s;
}
static enum flan_habitat_result take(struct flan_habitat_rx *r,struct flan_wire w,struct observed *o){return flan_habitat_rx_take(r,w,imported,input,o);}
static enum flan_habitat_result send_tx(struct flan_habitat_rx *r,const struct flan_habitat_tx *t,struct observed *o){enum flan_habitat_result rc=0;for(unsigned i=0;i<flan_habitat_tx_steps(t);++i){struct flan_wire w;assert(flan_habitat_tx_wire(t,i,&w));rc=take(r,w,o);}return rc;}
static enum flan_habitat_result copy(struct flan_habitat_rx *r,unsigned epoch,struct flan_habitat_snapshot s,struct observed *o){struct flan_habitat_tx t;assert(flan_habitat_tx_snapshot(&t,epoch,&s));return send_tx(r,&t,o);}
static enum flan_habitat_result event(struct flan_habitat_rx *r,unsigned epoch,uint32_t seq,uint32_t ms,unsigned design,unsigned stimulus,struct observed *o){struct flan_habitat_event e;assert(flan_habitat_event_make(&e,ms,design,72,2,true,stimulus));struct flan_habitat_tx t;assert(flan_habitat_tx_input(&t,epoch,seq,e));return send_tx(r,&t,o);}
static void boot(struct flan_habitat_rx *r,struct observed *o,unsigned design,unsigned epoch,uint32_t seq,uint32_t ms){flan_habitat_rx_reset(r);memset(o,0,sizeof(*o));assert(copy(r,epoch,sample(design,seq,ms),o)==FLAN_HABITAT_RESTORED);assert(!r->resync&&o->imports==1&&o->events==0);}
static void word_and_layout(void){
    struct flan_habitat_event e;assert(flan_habitat_event_make(&e,123,25,255,3,true,1));assert(e.word==0x1fff9u);
    assert(!flan_habitat_event_make(&e,0,18,0,0,false,0));assert(!flan_habitat_event_make(&e,0,26,0,0,false,0));assert(!flan_habitat_event_make(&e,0,23,256,0,false,0));assert(!flan_habitat_event_make(&e,0,23,2,4,false,0));assert(!flan_habitat_event_make(&e,0,23,2,1,false,2));
    assert(flan_habitat_event_make(&e,UINT32_MAX,23,183,3,true,1));struct flan_habitat_tx t;assert(flan_habitat_tx_input(&t,127,UINT32_MAX,e));struct flan_wire w;assert(flan_habitat_tx_steps(&t)==1&&flan_habitat_tx_wire(&t,0,&w));assert(w.position==FLAN_HABITAT_INPUT&&w.param1==UINT32_MAX);assert(flan_habitat_design(w.param2)==23&&flan_habitat_wpm(w.param2)==183&&flan_habitat_stage(w.param2)==3&&flan_habitat_active(w.param2)&&flan_habitat_stimulus(w.param2)==1&&flan_habitat_seq(w.param2)==255&&flan_habitat_epoch(w.param2)==127);assert(!flan_habitat_tx_wire(&t,1,&w));assert(!flan_habitat_tx_input(&t,128,0,e));
    for(unsigned di=0;di<sizeof designs/sizeof *designs;++di){unsigned d=designs[di];struct flan_habitat_snapshot s=sample(d,42,500),out={0};uint8_t raw[64];assert(flan_habitat_encode(raw,&s));assert(flan_habitat_decode(&out,raw,16+s.payload_len));assert(out.cutoff_seq==42&&out.design==d&&!memcmp(out.payload,s.payload,s.payload_len));assert(flan_habitat_tx_snapshot(&t,3,&s));assert(flan_habitat_tx_steps(&t)==(flan_habitat_otter(d)?10u:8u));s.flags|=4;assert(!flan_habitat_tx_snapshot(&t,3,&s));}
    assert(sizeof(e)==8&&sizeof(struct flan_habitat_snapshot)==64);
}
static void all_snapshot_faults(void){
    const unsigned sizes[]={9,19,23,29};
    for(unsigned di=0;di<sizeof sizes/sizeof *sizes;++di){unsigned d=sizes[di];struct flan_habitat_snapshot s=sample(d,10,500);struct flan_habitat_tx tx;assert(flan_habitat_tx_snapshot(&tx,1,&s));unsigned n=flan_habitat_tx_steps(&tx);struct flan_wire packets[10];for(unsigned i=0;i<n;++i)assert(flan_habitat_tx_wire(&tx,i,&packets[i]));
        for(unsigned pi=0;pi<n;++pi)for(unsigned b=0;b<72;++b){struct flan_habitat_rx r={0};struct observed o={0};for(unsigned i=0;i<n;++i){struct flan_wire w=packets[i];if(i==pi){if(b<32)w.param1^=1u<<b;else if(b<64)w.param2^=1u<<(b-32);else w.position^=(uint8_t)(1u<<(b-64));}(void)take(&r,w,&o);}assert(o.imports==0&&o.events==0);flan_habitat_rx_abort(&r);assert(r.resync);}
        for(unsigned missing=0;missing<n;++missing){struct flan_habitat_rx r={0};struct observed o={0};for(unsigned i=0;i<n;++i)if(i!=missing)(void)take(&r,packets[i],&o);assert(!o.imports&&!o.events);flan_habitat_rx_abort(&r);assert(r.resync);}
        for(unsigned swap=0;swap+1<n;++swap){struct flan_habitat_rx r={0};struct observed o={0};for(unsigned i=0;i<n;++i)(void)take(&r,packets[i==swap?swap+1:i==swap+1?swap:i],&o);assert(!o.imports&&!o.events);}
        for(unsigned dup=1;dup+1<n;++dup){struct flan_habitat_rx r={0};struct observed o={0};for(unsigned i=0;i<n;++i){(void)take(&r,packets[i],&o);if(i==dup)(void)take(&r,packets[i],&o);}assert(!o.imports&&!o.events&&r.resync);}
        struct flan_habitat_rx r={0};struct observed o={0};struct flan_habitat_snapshot other=s;other.payload[8]^=0x55;struct flan_habitat_tx mixed;assert(flan_habitat_tx_snapshot(&mixed,1,&other));for(unsigned i=0;i<n;++i){struct flan_wire w=packets[i];if(i==4)assert(flan_habitat_tx_wire(&mixed,i,&w));(void)take(&r,w,&o);}assert(!o.imports&&r.resync);
        memset(&r,0,sizeof r);memset(&o,0,sizeof o);o.reject_import=true;assert(send_tx(&r,&tx,&o)==FLAN_HABITAT_RESYNC);assert(!o.imports&&!o.events&&!r.have_snapshot);
        memset(&r,0,sizeof r);memset(&o,0,sizeof o);for(unsigned i=0;i<n-1;++i){assert(take(&r,packets[i],&o)==FLAN_HABITAT_PENDING);assert(!o.imports&&!o.events);}assert(take(&r,packets[n-1],&o)==FLAN_HABITAT_RESTORED);assert(o.imports==1);assert(take(&r,packets[n-1],&o)==FLAN_HABITAT_RESYNC&&o.imports==1);
    }
}
static void live_and_recovery(void){
    struct flan_habitat_rx r;struct observed o;boot(&r,&o,23,3,10,500);
    assert(event(&r,3,11,500,23,1,&o)==FLAN_HABITAT_EVENT);assert(event(&r,3,12,500,23,0,&o)==FLAN_HABITAT_EVENT);assert(o.events==2);assert(flan_habitat_stimulus(o.e[0].word)==1&&flan_habitat_stimulus(o.e[1].word)==0);
    assert(event(&r,3,14,502,23,1,&o)==FLAN_HABITAT_RESYNC);assert(o.events==2&&r.resync&&r.count==1);assert(copy(&r,3,sample(23,12,500),&o)==FLAN_HABITAT_RESYNC);assert(o.imports==1&&o.events==2);
    assert(copy(&r,3,sample(23,13,501),&o)==FLAN_HABITAT_RESTORED);assert(o.imports==2&&o.events==3&&!r.resync&&o.e[2].world_ms==502);
    assert(copy(&r,3,sample(23,13,501),&o)==FLAN_HABITAT_RESTORED);assert(o.imports==3&&o.events==4); /* checkpoint rollback replay, never incremental double-apply */
    assert(event(&r,3,14,502,23,1,&o)==FLAN_HABITAT_RESYNC);assert(o.events==4);assert(copy(&r,3,sample(23,14,502),&o)==FLAN_HABITAT_RESTORED);assert(!r.count);
    assert(event(&r,3,15,501,23,0,&o)==FLAN_HABITAT_RESYNC);assert(o.events==4);
    boot(&r,&o,23,3,10,500);flan_habitat_rx_abort(&r);assert(event(&r,3,11,500,23,1,&o)==FLAN_HABITAT_RESYNC);assert(copy(&r,3,sample(23,10,500),&o)==FLAN_HABITAT_RESTORED);assert(o.events==1); /* equal time, later seq */
    boot(&r,&o,23,3,10,500);assert(event(&r,3,11,501,19,1,&o)==FLAN_HABITAT_RESYNC);assert(copy(&r,3,sample(19,11,501),&o)==FLAN_HABITAT_RESTORED);assert(!r.count&&r.design==19);
    struct flan_habitat_snapshot stale=sample(19,10,500);assert(copy(&r,3,stale,&o)==FLAN_HABITAT_RESYNC);
}
static void fifo_and_replay_failure(void){
    struct flan_habitat_rx r;struct observed o;boot(&r,&o,23,1,10,500);
    for(uint32_t seq=11;seq<=30;++seq)assert(event(&r,1,seq,500+seq,23,seq&1u,&o)==FLAN_HABITAT_EVENT);
    assert(o.events==20&&r.count==16&&r.first_seq==15&&!r.resync);assert(copy(&r,1,sample(23,13,513),&o)==FLAN_HABITAT_RESYNC&&o.imports==1);assert(copy(&r,1,sample(23,14,514),&o)==FLAN_HABITAT_RESTORED&&o.imports==2&&o.events==36);
    boot(&r,&o,23,1,10,500);flan_habitat_rx_abort(&r);for(uint32_t seq=11;seq<=30;++seq)assert(event(&r,1,seq,500+seq,23,seq&1u,&o)==FLAN_HABITAT_RESYNC);assert(o.events==0&&r.count==16&&r.first_seq==15);assert(copy(&r,1,sample(23,10,500),&o)==FLAN_HABITAT_RESYNC);assert(copy(&r,1,sample(23,14,514),&o)==FLAN_HABITAT_RESTORED&&o.events==16);
    boot(&r,&o,23,1,10,500);o.reject_event=1;assert(event(&r,1,11,501,23,1,&o)==FLAN_HABITAT_RESYNC&&r.resync&&!o.events);
    boot(&r,&o,23,1,10,500);flan_habitat_rx_abort(&r);assert(event(&r,1,11,501,23,1,&o)==FLAN_HABITAT_RESYNC);assert(event(&r,1,12,502,23,0,&o)==FLAN_HABITAT_RESYNC);o.reject_event=2;assert(copy(&r,1,sample(23,10,500),&o)==FLAN_HABITAT_RESYNC&&r.resync&&o.events==1); /* freeze until a new authoritative checkpoint */
}
static void epochs_wrap_and_limits(void){
    struct flan_habitat_rx r={0};struct observed o={0};assert(event(&r,1,1,100,23,0,&o)==FLAN_HABITAT_RESYNC&&!o.events);
    boot(&r,&o,23,127,254,UINT32_MAX-1);assert(event(&r,127,255,UINT32_MAX,23,1,&o)==FLAN_HABITAT_EVENT);assert(event(&r,127,256,0,23,0,&o)==FLAN_HABITAT_EVENT);assert(event(&r,126,257,1,23,1,&o)==FLAN_HABITAT_RESYNC&&o.events==2);
    struct flan_habitat_snapshot s=sample(23,0,10);assert(copy(&r,0,s,&o)==FLAN_HABITAT_RESTORED&&r.epoch==0&&r.count==0);assert(event(&r,127,1,11,23,1,&o)==FLAN_HABITAT_RESYNC);assert(copy(&r,127,s,&o)==FLAN_HABITAT_RESYNC);flan_habitat_rx_reset(&r);assert(copy(&r,127,s,&o)==FLAN_HABITAT_RESTORED); /* trusted reconnect reset */
    boot(&r,&o,23,1,UINT32_MAX,100);assert(event(&r,1,0,101,23,1,&o)==FLAN_HABITAT_EVENT&&r.last_seq==0);
    boot(&r,&o,23,1,10,500);assert(event(&r,1,200,600,23,1,&o)==FLAN_HABITAT_RESYNC&&!o.events);
    boot(&r,&o,23,1,10,500);assert(event(&r,1,267,600,23,1,&o)==FLAN_HABITAT_EVENT); /* seq8 alias is a documented finite-protocol limit */
    struct flan_habitat_tx tx;struct flan_habitat_event e;struct flan_wire w;assert(flan_habitat_event_make(&e,601,23,72,2,true,0));assert(flan_habitat_tx_input(&tx,1,12,e));assert(flan_habitat_tx_wire(&tx,0,&w));w.param2^=1u<<5;assert(take(&r,w,&o)==FLAN_HABITAT_EVENT&&flan_habitat_wpm(o.e[1].word)==73); /* no application integrity claim for INPUT */
}
static void alley_events(void){
    struct flan_habitat_event e;
    for(unsigned design=26;design<=32;++design){
        bool valid=design==29||design==30||design==31;
        assert(flan_habitat_event_make(&e,501,design,72,0,true,0)==valid);
        assert(flan_habitat_event_valid(flan_habitat_tag(design))==valid);
        if(valid)assert(flan_habitat_event_design(e.word)==design&&!flan_habitat_command(e.word));
        assert(flan_habitat_size(design)==(valid?44u:0u));
        assert(flan_habitat_payload_study(design)==(design==31?44u:design==30?43u:valid?42u:255u));
    }
    struct flan_habitat_rx r;struct observed o;boot(&r,&o,29,3,10,500);
    assert(event(&r,3,11,501,29,0,&o)==FLAN_HABITAT_EVENT&&o.events==1);
    assert(copy(&r,3,sample(29,10,500),&o)==FLAN_HABITAT_RESTORED&&o.events==2);
    assert(o.e[0].word==o.e[1].word&&o.e[0].world_ms==o.e[1].world_ms);
    struct flan_habitat_snapshot wrong=sample(29,11,501);wrong.payload[1]=38;
    struct flan_habitat_tx tx;assert(!flan_habitat_tx_snapshot(&tx,3,&wrong));
    assert(flan_habitat_command_make(&e,502,1)&&flan_habitat_tx_input(&tx,3,12,e));
    assert(send_tx(&r,&tx,&o)==FLAN_HABITAT_RESYNC&&o.events==2);
}
static void command_events(void){
    struct flan_habitat_rx r;struct observed o;struct flan_habitat_tx t,unchanged;
    struct flan_habitat_event e;struct flan_wire w;
    assert(!flan_habitat_command_make(NULL,100,1));
    for(unsigned command=0;command<256;++command){
        bool valid=command>=1&&command<=4;unsigned otter=command>2?9:23;
        assert(flan_habitat_command_make(&e,501,command)==valid);
        e=(struct flan_habitat_event){501,31u|command<<5};
        memset(&t,0xa5,sizeof t);unchanged=t;
        assert(flan_habitat_tx_input(&t,3,11,e)==valid);
        if(!valid)assert(!memcmp(&t,&unchanged,sizeof t));
        boot(&r,&o,otter,3,10,500);
        w=(struct flan_wire){501,e.word|11u<<17|3u<<25,FLAN_HABITAT_INPUT};
        assert(take(&r,w,&o)==(valid?FLAN_HABITAT_EVENT:FLAN_HABITAT_RESYNC));
        assert(o.events==(unsigned)valid);
        if(!valid)assert(r.last_seq==10);
    }
    for(unsigned command=1;command<=4;++command){
        unsigned otter=command>2?9:23;
        assert(flan_habitat_command_make(&e,501,command));
        assert(flan_habitat_design(e.word)==31&&flan_habitat_event_design(e.word)==otter);
        assert(flan_habitat_command(e.word)==command&&flan_habitat_event_valid(e.word));
        assert(flan_habitat_tx_input(&t,3,11,e)&&flan_habitat_tx_steps(&t)==1);
        boot(&r,&o,otter,3,10,500);assert(send_tx(&r,&t,&o)==FLAN_HABITAT_EVENT);
        assert(o.events==1&&flan_habitat_command(o.e[0].word)==command);
        assert(copy(&r,3,sample(otter,10,500),&o)==FLAN_HABITAT_RESTORED);
        assert(o.events==2&&o.e[0].world_ms==o.e[1].world_ms&&o.e[0].word==o.e[1].word);
        assert(copy(&r,3,sample(otter,10,500),&o)==FLAN_HABITAT_RESTORED&&o.events==3);
        boot(&r,&o,19,3,10,500);assert(send_tx(&r,&t,&o)==FLAN_HABITAT_RESYNC&&!o.events);
        for(unsigned bit=13;bit<=16;++bit){
            e.word=31u|command<<5|1u<<bit;assert(!flan_habitat_event_valid(e.word));
            assert(!flan_habitat_tx_input(&t,3,11,e));
            boot(&r,&o,otter,3,10,500);
            assert(take(&r,(struct flan_wire){501,e.word|11u<<17|3u<<25,FLAN_HABITAT_INPUT},&o)==FLAN_HABITAT_RESYNC);
            assert(!o.events&&r.last_seq==10);
        }
    }
    /* Validation also covers replay, before the snapshot import callback mutates a scene. */
    boot(&r,&o,23,3,10,500);flan_habitat_rx_abort(&r);
    assert(flan_habitat_command_make(&e,501,1)&&flan_habitat_tx_input(&t,3,11,e));
    assert(send_tx(&r,&t,&o)==FLAN_HABITAT_RESYNC&&r.count==1&&!o.events);
    r.fifo[r.head].word|=1u<<15;
    assert(copy(&r,3,sample(23,10,500),&o)==FLAN_HABITAT_RESYNC&&o.imports==1&&!o.events);
    struct flan_habitat_snapshot s=sample(23,10,500);s.design=32;
    assert(!flan_habitat_tx_snapshot(&t,3,&s));
}
static void padding_and_unrelated(void){
    struct flan_habitat_rx r;struct observed o;boot(&r,&o,19,1,0,100);struct flan_habitat_tx t;struct flan_habitat_snapshot s=sample(19,0,100);assert(flan_habitat_tx_snapshot(&t,1,&s));struct flan_wire w;assert(flan_habitat_tx_wire(&t,0,&w));assert(take(&r,w,&o)==FLAN_HABITAT_PENDING);assert(take(&r,(struct flan_wire){1,2,0xf8},&o)==FLAN_HABITAT_IGNORED);assert(r.receiving);for(unsigned i=1;i<flan_habitat_tx_steps(&t);++i){assert(flan_habitat_tx_wire(&t,i,&w));if(i==6)w.param2=1;(void)take(&r,w,&o);}assert(o.imports==1&&r.resync);
}
int main(void){word_and_layout();all_snapshot_faults();live_and_recovery();fifo_and_replay_failure();epochs_wrap_and_limits();alley_events();command_events();padding_and_unrelated();printf("PASS: CRC/corruption/missing/mixed/reordered snapshots; input sequence/epoch; FIFO/replay/equal time; wrap/limits; atomic import boundary; bounded command validation/replay.\nRAM tx=%zu rx=%zu snapshot=%zu fifo=%zu; wire snapshot pano=72B otter=90B input=9B\n",sizeof(struct flan_habitat_tx),sizeof(struct flan_habitat_rx),sizeof(struct flan_habitat_snapshot),sizeof(((struct flan_habitat_rx*)0)->fifo));return 0;}
