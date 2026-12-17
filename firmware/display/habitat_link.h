/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include <string.h>
#include "duo.h"

#define FLAN_HABITAT_DATA 0xc0u
#define FLAN_HABITAT_BEGIN 0xf5u
#define FLAN_HABITAT_END 0xf6u
#define FLAN_HABITAT_INPUT 0xf7u
#define FLAN_HABITAT_RUNNING 1u
#define FLAN_HABITAT_PAIR 2u
/* Otter command in bits 5..12: 1 care, 2 dive, and the same plus 2 for the view from the
 * waterline; bits 13..16 must be zero. Reserved design tag; old receivers reject it
 * instead of treating it as input. */
#define FLAN_HABITAT_NUTRIA 23u
#define FLAN_HABITAT_TIDES 9u
#define FLAN_HABITAT_COMMAND_TAG 31u

/* Serial comparisons require fewer than 2^31 outstanding values. */
static inline bool flan_habitat_after(uint32_t a,uint32_t b){return a!=b && a-b<0x80000000u;}
static inline bool flan_habitat_atleast(uint32_t a,uint32_t b){return a==b || flan_habitat_after(a,b);}
struct flan_habitat_event {uint32_t world_ms,word;};
struct flan_habitat_snapshot {
    uint8_t version,design,flags,payload_len;
    uint32_t wall_ms,world_ms,cutoff_seq;
    uint8_t payload[48];
};
_Static_assert(sizeof(struct flan_habitat_event)==8,"event FIFO contract");
_Static_assert(sizeof(struct flan_habitat_snapshot)==64,"snapshot RAM contract");
static inline bool flan_habitat_otter(unsigned design){return design==FLAN_HABITAT_NUTRIA||design==FLAN_HABITAT_TIDES;}
static inline bool flan_habitat_design_valid(unsigned design){return (design>=19&&design<=25)||design==29||design==30||design==31||design==FLAN_HABITAT_TIDES;}
/* Input 31 is already Nutria's command. Use unused input 18 for the
 * Mexican alley. Snapshots keep the real catalog id, including 31. */
static inline unsigned flan_habitat_tag(unsigned id){return id==31?18:id;}
static inline unsigned flan_habitat_design(uint32_t word){return word&31u;}
static inline unsigned flan_habitat_wpm(uint32_t word){return word>>5&255u;}
static inline unsigned flan_habitat_stage(uint32_t word){return word>>13&3u;}
static inline bool flan_habitat_active(uint32_t word){return (word>>15&1u)!=0;}
static inline unsigned flan_habitat_stimulus(uint32_t word){return word>>16&1u;}
static inline unsigned flan_habitat_seq(uint32_t word){return word>>17&255u;}
static inline unsigned flan_habitat_epoch(uint32_t word){return word>>25&127u;}
static inline unsigned flan_habitat_command(uint32_t word){return flan_habitat_design(word)==FLAN_HABITAT_COMMAND_TAG?flan_habitat_wpm(word):0;}
/* 1 care, 2 dive, in either view. */
static inline unsigned flan_habitat_action(unsigned command){return command>2?command-2:command;}
static inline unsigned flan_habitat_event_design(uint32_t word){return flan_habitat_design(word)==FLAN_HABITAT_COMMAND_TAG?(flan_habitat_wpm(word)>2?FLAN_HABITAT_TIDES:FLAN_HABITAT_NUTRIA):flan_habitat_design(word)==18?31u:flan_habitat_design(word);}
static inline bool flan_habitat_event_valid(uint32_t word){
    unsigned design=flan_habitat_design(word),command=flan_habitat_command(word);
    if(design==FLAN_HABITAT_COMMAND_TAG)return command>=1&&command<=4&&
        (word&0x1ffffu)==(FLAN_HABITAT_COMMAND_TAG|command<<5);
    return flan_habitat_design_valid(flan_habitat_event_design(word));
}
static inline bool flan_habitat_command_make(struct flan_habitat_event *e,uint32_t world_ms,unsigned command){
    if(!e||command<1||command>4)return false;
    *e=(struct flan_habitat_event){world_ms,FLAN_HABITAT_COMMAND_TAG|command<<5};return true;
}
static inline bool flan_habitat_event_make(struct flan_habitat_event *e,uint32_t world_ms,
 unsigned design,unsigned wpm,unsigned stage,bool active,unsigned stimulus){
    if(!e||!flan_habitat_design_valid(design)||wpm>255||stage>3||stimulus>1)return false;
    *e=(struct flan_habitat_event){world_ms,flan_habitat_tag(design)|wpm<<5|stage<<13|(uint32_t)active<<15|stimulus<<16};return true;
}
static inline uint32_t flan_habitat_u32(const uint8_t *p){return (uint32_t)p[0]|(uint32_t)p[1]<<8|(uint32_t)p[2]<<16|(uint32_t)p[3]<<24;}
static inline void flan_habitat_put(uint8_t *p,uint32_t v){for(unsigned i=0;i<4;++i)p[i]=(uint8_t)(v>>(i*8));}
static inline unsigned flan_habitat_size(unsigned design){return flan_habitat_otter(design)?64:flan_habitat_design_valid(design)?44:0;}
static inline unsigned flan_habitat_payload_study(unsigned design){static const uint8_t map[]={0,1,2,3,17,36,38};return design==31?44:design==30?43:design==29?42:design>=19&&design<=25?map[design-19]:255;}
static inline bool flan_habitat_snapshot_valid(const struct flan_habitat_snapshot *s){
    if(!s||s->version!=1||(s->flags&~3u)||!flan_habitat_size(s->design)||s->payload_len!=flan_habitat_size(s->design)-16||s->payload[0]!=1)return false;
    if(flan_habitat_otter(s->design))return s->payload[1]==((s->flags&FLAN_HABITAT_PAIR)!=0);
    return s->payload[1]==flan_habitat_payload_study(s->design)&&!s->payload[2]&&!s->payload[3];
}
static inline bool flan_habitat_encode(uint8_t out[64],const struct flan_habitat_snapshot *s){
    if(!out||!flan_habitat_snapshot_valid(s))return false;
    memset(out,0,64);out[0]=s->version;out[1]=s->design;out[2]=s->flags;out[3]=s->payload_len;
    flan_habitat_put(out+4,s->wall_ms);flan_habitat_put(out+8,s->world_ms);flan_habitat_put(out+12,s->cutoff_seq);
    memcpy(out+16,s->payload,s->payload_len);return true;
}
static inline bool flan_habitat_decode(struct flan_habitat_snapshot *out,const uint8_t *p,unsigned size){
    if(!out||!p||size<16||size>64||size!=flan_habitat_size(p[1])||p[3]!=size-16)return false;
    struct flan_habitat_snapshot s={.version=p[0],.design=p[1],.flags=p[2],.payload_len=p[3],
      .wall_ms=flan_habitat_u32(p+4),.world_ms=flan_habitat_u32(p+8),.cutoff_seq=flan_habitat_u32(p+12)};
    memcpy(s.payload,p+16,s.payload_len);if(!flan_habitat_snapshot_valid(&s))return false;*out=s;return true;
}
/* CRC-32/ISO-HDLC; corruption detection, not authentication. */
static inline uint32_t flan_habitat_crc_byte(uint32_t c,uint8_t b){c^=b;for(unsigned i=0;i<8;++i)c=(c>>1)^(0xedb88320u& (0u-(c&1u)));return c;}
static inline uint32_t flan_habitat_crc(uint32_t epoch,uint32_t seq,unsigned kind,const uint8_t *p,unsigned len){
    uint32_t c=UINT32_MAX;for(unsigned i=0;i<4;++i)c=flan_habitat_crc_byte(c,(uint8_t)(epoch>>(8*i)));
    for(unsigned i=0;i<4;++i)c=flan_habitat_crc_byte(c,(uint8_t)(seq>>(8*i)));
    c=flan_habitat_crc_byte(c,(uint8_t)kind);c=flan_habitat_crc_byte(c,(uint8_t)len);
    for(unsigned i=0;i<len;++i)c=flan_habitat_crc_byte(c,p[i]);return c^UINT32_MAX;
}
/* One immutable transaction. Snapshot parts and inputs must not interleave.
 * INPUT is one 9-byte wire packet. Its integrity belongs to BLE, not this codec.
 * Sequence/stimulus are committed by the caller only after successful enqueue. */
struct flan_habitat_tx {uint8_t bytes[64];uint32_t epoch,seq,crc;uint8_t size,kind;};
static inline bool flan_habitat_tx_snapshot(struct flan_habitat_tx *t,uint32_t epoch,const struct flan_habitat_snapshot *s){
    if(!t||epoch>127||!flan_habitat_encode(t->bytes,s))return false;t->epoch=epoch;t->seq=s->cutoff_seq;t->size=(uint8_t)(16+s->payload_len);t->kind=1;
    t->crc=flan_habitat_crc(epoch,t->seq,1,t->bytes,t->size);return true;
}
static inline bool flan_habitat_tx_input(struct flan_habitat_tx *t,uint32_t epoch,uint32_t seq,struct flan_habitat_event e){
    if(!t||epoch>127||!flan_habitat_event_valid(e.word))return false;
    memset(t,0,sizeof(*t));t->epoch=epoch;t->seq=seq;t->size=8;t->kind=2;
    e.word=(e.word&0x1ffffu)|(seq&255u)<<17|epoch<<25;
    flan_habitat_put(t->bytes,e.world_ms);flan_habitat_put(t->bytes+4,e.word);return true;
}
static inline unsigned flan_habitat_tx_steps(const struct flan_habitat_tx *t){return !t?0:t->kind==1?2+(t->size+7)/8:t->kind==2?1:0;}
static inline bool flan_habitat_tx_wire(const struct flan_habitat_tx *t,unsigned step,struct flan_wire *w){
    unsigned n=flan_habitat_tx_steps(t);if(!w||step>=n)return false;
    if(t->kind==1&&step==n-1){*w=(struct flan_wire){t->seq,t->crc,FLAN_HABITAT_END};return true;}
    if(t->kind==1&&step==0){*w=(struct flan_wire){t->epoch,t->seq,FLAN_HABITAT_BEGIN};return true;}
    unsigned part=t->kind==1?step-1:0;*w=(struct flan_wire){flan_habitat_u32(t->bytes+part*8),flan_habitat_u32(t->bytes+part*8+4),
       (uint8_t)(t->kind==1?FLAN_HABITAT_DATA+part:FLAN_HABITAT_INPUT)};return true;
}

typedef bool (*flan_habitat_import_fn)(void *,const struct flan_habitat_snapshot *);
typedef bool (*flan_habitat_input_fn)(void *,struct flan_habitat_event);
enum flan_habitat_result {FLAN_HABITAT_IGNORED=0,FLAN_HABITAT_PENDING=1,FLAN_HABITAT_EVENT=2,FLAN_HABITAT_RESTORED=3,FLAN_HABITAT_RESYNC=-1};
struct flan_habitat_rx {
    uint8_t bytes[64];
    struct flan_habitat_event fifo[16];
    uint32_t epoch,copy_seq,first_seq,last_seq,last_world,import_seq,import_wall;
    uint8_t head,count,part,size,kind,design,last_design;
    bool epoch_valid,have_seq,have_snapshot,receiving,resync;
};
static inline void flan_habitat_rx_reset(struct flan_habitat_rx *r){memset(r,0,sizeof(*r));r->resync=true;}
static inline void flan_habitat_rx_abort(struct flan_habitat_rx *r){r->receiving=false;r->kind=0;r->resync=true;}
static inline struct flan_habitat_event flan_habitat_fifo_at(const struct flan_habitat_rx *r,unsigned i){return r->fifo[(r->head+i)&15u];}
static inline void flan_habitat_fifo_clear(struct flan_habitat_rx *r){r->head=r->count=0;}
static inline enum flan_habitat_result flan_habitat_fail(struct flan_habitat_rx *r){flan_habitat_rx_abort(r);return FLAN_HABITAT_RESYNC;}
/* Serialized caller only. Callbacks run only after full validation. Import must itself be atomic;
 * input failure stops replay and marks resync. The caller must keep that replica frozen until
 * a new checkpoint; the codec cannot roll back an opaque scene. Equal timestamps follow seq. */
static inline enum flan_habitat_result flan_habitat_restore(struct flan_habitat_rx *r,flan_habitat_import_fn import,flan_habitat_input_fn input,void *ctx){
    struct flan_habitat_snapshot s;
    if(!flan_habitat_decode(&s,r->bytes,r->size)||s.cutoff_seq!=r->copy_seq||!import)return flan_habitat_fail(r);
    if(r->have_snapshot&&(!flan_habitat_atleast(s.cutoff_seq,r->import_seq)||!flan_habitat_atleast(s.wall_ms,r->import_wall)))return flan_habitat_fail(r);
    unsigned skip=0;
    if(r->have_seq&&flan_habitat_after(r->last_seq,s.cutoff_seq)){
        if(!r->count||flan_habitat_after(r->first_seq,s.cutoff_seq+1u))return flan_habitat_fail(r);
        skip=s.cutoff_seq-r->first_seq+1u;
        if(skip>r->count)return flan_habitat_fail(r);
    }else skip=r->count;
    uint32_t time=s.world_ms;
    for(unsigned i=skip;i<r->count;++i){struct flan_habitat_event e=flan_habitat_fifo_at(r,i);
        if(!flan_habitat_event_valid(e.word)||flan_habitat_event_design(e.word)!=s.design||!flan_habitat_atleast(e.world_ms,time)||!input)return flan_habitat_fail(r);time=e.world_ms;}
    if(!import(ctx,&s))return flan_habitat_fail(r);
    r->head=(uint8_t)((r->head+skip)&15u);r->count=(uint8_t)(r->count-skip);r->first_seq=s.cutoff_seq+1u;
    if(!r->count){r->last_seq=s.cutoff_seq;r->last_world=s.world_ms;r->last_design=s.design;}
    r->have_seq=r->have_snapshot=true;r->design=s.design;r->import_seq=s.cutoff_seq;r->import_wall=s.wall_ms;r->resync=false;
    for(unsigned i=0;i<r->count;++i)if(!input(ctx,flan_habitat_fifo_at(r,i)))return flan_habitat_fail(r);
    return FLAN_HABITAT_RESTORED;
}
static inline enum flan_habitat_result flan_habitat_receive_input(struct flan_habitat_rx *r,uint32_t seq,flan_habitat_input_fn input,void *ctx){
    struct flan_habitat_event e={flan_habitat_u32(r->bytes),flan_habitat_u32(r->bytes+4)};unsigned design=flan_habitat_event_design(e.word);
    if(!flan_habitat_event_valid(e.word)||!r->have_snapshot||!r->have_seq||!flan_habitat_after(seq,r->last_seq))return flan_habitat_fail(r);
    if(seq!=r->last_seq+1u){r->resync=true;flan_habitat_fifo_clear(r);}
    if(r->last_design==design&&!flan_habitat_atleast(e.world_ms,r->last_world))return flan_habitat_fail(r);
    if(r->last_design!=design)flan_habitat_fifo_clear(r);
    if(design!=r->design)r->resync=true;
    if(!r->count)r->first_seq=seq;
    if(r->count==16){r->head=(uint8_t)((r->head+1)&15u);++r->first_seq;--r->count;}
    r->fifo[(r->head+r->count)&15u]=e;++r->count;r->last_seq=seq;r->last_world=e.world_ms;r->last_design=(uint8_t)design;
    if(r->resync)return FLAN_HABITAT_RESYNC;
    if(!input||!input(ctx,e))return flan_habitat_fail(r);return FLAN_HABITAT_EVENT;
}
static inline enum flan_habitat_result flan_habitat_rx_take(struct flan_habitat_rx *r,struct flan_wire w,flan_habitat_import_fn import,flan_habitat_input_fn input,void *ctx){
    if(w.position==FLAN_HABITAT_BEGIN){
        if(w.param1>127)return flan_habitat_fail(r);
        if(r->epoch_valid&&w.param1!=r->epoch&&((w.param1-r->epoch)&127u)>=64u)return flan_habitat_fail(r);
        if(!r->epoch_valid||w.param1!=r->epoch){flan_habitat_rx_reset(r);r->epoch=w.param1;r->epoch_valid=true;}
        if(r->receiving)r->resync=true;
        r->copy_seq=w.param2;r->receiving=true;r->kind=1;r->part=0;r->size=0;memset(r->bytes,0,64);return FLAN_HABITAT_PENDING;
    }
    if(w.position==FLAN_HABITAT_INPUT){
        /* The BLE transport protects this packet; there is intentionally no application CRC. */
        if(!r->epoch_valid||!r->have_snapshot||flan_habitat_epoch(w.param2)!=r->epoch)return flan_habitat_fail(r);
        if(r->receiving)flan_habitat_rx_abort(r);
        unsigned delta=(flan_habitat_seq(w.param2)-(r->last_seq&255u))&255u;
        if(!delta||delta>=128u)return flan_habitat_fail(r);
        flan_habitat_put(r->bytes,w.param1);flan_habitat_put(r->bytes+4,w.param2);
        return flan_habitat_receive_input(r,r->last_seq+delta,input,ctx);
    }
    if(w.position>=FLAN_HABITAT_DATA&&w.position<FLAN_HABITAT_DATA+8){
        unsigned part=w.position-FLAN_HABITAT_DATA;
        if(!r->receiving||r->kind!=1||part!=r->part||(r->size&&part>=(r->size+7)/8))return flan_habitat_fail(r);
        flan_habitat_put(r->bytes+part*8,w.param1);flan_habitat_put(r->bytes+part*8+4,w.param2);++r->part;
        if(part==0){r->size=(uint8_t)flan_habitat_size(r->bytes[1]);if(r->bytes[0]!=1||!r->size||r->bytes[3]!=r->size-16||(r->bytes[2]&~3u))return flan_habitat_fail(r);}
        return FLAN_HABITAT_PENDING;
    }
    if(w.position==FLAN_HABITAT_END){
        if(!r->receiving||!r->kind)return flan_habitat_fail(r);
        if(r->kind==1&&(w.param1!=r->copy_seq||r->part!=(r->size+7)/8))return flan_habitat_fail(r);
        unsigned padded=(r->size+7)&~7u;for(unsigned i=r->size;i<padded;++i)if(r->bytes[i])return flan_habitat_fail(r);
        if(w.param2!=flan_habitat_crc(r->epoch,w.param1,r->kind,r->bytes,r->size))return flan_habitat_fail(r);
        r->receiving=false;r->kind=0;
        return flan_habitat_restore(r,import,input,ctx);
    }
    return FLAN_HABITAT_IGNORED;
}
