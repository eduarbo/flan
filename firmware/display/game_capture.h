/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdbool.h>
#include <stdint.h>
#include <string.h>

#define FLAN_GAME_CONTROL_CAPACITY 64u
/* One latch per key position: the keyboard's own count (game_zmk.h), or the largest size's. */
#ifndef FLAN_GAME_CONTROL_POSITIONS
#define FLAN_GAME_CONTROL_POSITIONS 54u
#endif
#define FLAN_GAME_CONTROL_BITS 11u
#define FLAN_GAME_CONTROL_MASK 0x7ffu
/* Matches firmware_customization.py GAME_CONTROLS, in this order. */
enum flan_game_control_bit {
    FLAN_GCTL_UP=1u<<0, FLAN_GCTL_RIGHT=1u<<1, FLAN_GCTL_DOWN=1u<<2,
    FLAN_GCTL_LEFT=1u<<3, FLAN_GCTL_P1UP=1u<<4, FLAN_GCTL_P1DOWN=1u<<5,
    FLAN_GCTL_P1LEFT=1u<<6, FLAN_GCTL_P1RIGHT=1u<<7,
    FLAN_GCTL_START=1u<<8, FLAN_GCTL_RESET=1u<<9, FLAN_GCTL_PAUSE=1u<<10
};
struct flan_game_control_event {uint32_t at;uint16_t held,changed;};
_Static_assert(sizeof(struct flan_game_control_event)==8,"fixed capture event size");
enum flan_game_control_fault {
    FLAN_GCTL_FULL=1u, FLAN_GCTL_BAD_POSITION=2u, FLAN_GCTL_BAD_MASK=4u,
    FLAN_GCTL_WAKE_FAILED=8u
};
enum flan_game_capture_result {FLAN_GCTL_NO_CHANGE,FLAN_GCTL_QUEUED,FLAN_GCTL_FAULT,FLAN_GCTL_INHIBITED};
/* The wrapper serializes producers and the single consumer. No allocation or game logic here. */
struct flan_game_capture {
    struct flan_game_control_event events[FLAN_GAME_CONTROL_CAPACITY];
    uint16_t positions[FLAN_GAME_CONTROL_POSITIONS],held;
    uint8_t refs[FLAN_GAME_CONTROL_BITS],head,count,fault;
};
static inline void flan_game_capture_fail(struct flan_game_capture *q,uint8_t fault){
    memset(q->positions,0,sizeof(q->positions));memset(q->refs,0,sizeof(q->refs));
    q->held=0;q->head=q->count=0;q->fault|=fault;
}
static inline enum flan_game_capture_result flan_game_capture_edge(struct flan_game_capture *q,
 uint32_t position,uint32_t mask,bool down,uint32_t at){
    if(q->fault)return FLAN_GCTL_INHIBITED;
    if(position>=FLAN_GAME_CONTROL_POSITIONS){flan_game_capture_fail(q,FLAN_GCTL_BAD_POSITION);return FLAN_GCTL_FAULT;}
    uint16_t previous=q->positions[position];
    if(down&&previous)return FLAN_GCTL_NO_CHANGE; /* repeated down cannot change the latched binding */
    if(!down&&!previous)return FLAN_GCTL_NO_CHANGE;
    if(down&&(!mask||(mask&~FLAN_GAME_CONTROL_MASK))){flan_game_capture_fail(q,FLAN_GCTL_BAD_MASK);return FLAN_GCTL_FAULT;}
    uint16_t next=down?(uint16_t)mask:0,before=q->held;
    for(unsigned i=0;i<FLAN_GAME_CONTROL_BITS;++i){
        unsigned bit=1u<<i;
        if((previous&bit)&&!(next&bit))--q->refs[i];
        if((next&bit)&&!(previous&bit))++q->refs[i];
        if(q->refs[i])q->held|=(uint16_t)bit;else q->held&=(uint16_t)~bit;
    }
    q->positions[position]=next;
    if(q->held==before)return FLAN_GCTL_NO_CHANGE; /* an alias still holds the same control */
    if(q->count==FLAN_GAME_CONTROL_CAPACITY){flan_game_capture_fail(q,FLAN_GCTL_FULL);return FLAN_GCTL_FAULT;}
    q->events[(q->head+q->count)&(FLAN_GAME_CONTROL_CAPACITY-1)]=(struct flan_game_control_event){at,q->held,(uint16_t)(before^q->held)};
    ++q->count;return FLAN_GCTL_QUEUED;
}
static inline bool flan_game_capture_peek(const struct flan_game_capture *q,struct flan_game_control_event *out){
    if(!out||q->fault||!q->count)return false;*out=q->events[q->head];return true;
}
static inline bool flan_game_capture_pop(struct flan_game_capture *q,const struct flan_game_control_event *expected){
    if(!expected||q->fault||!q->count)return false;
    const struct flan_game_control_event *e=&q->events[q->head];
    if(e->at!=expected->at||e->held!=expected->held||e->changed!=expected->changed)return false;
    q->head=(uint8_t)((q->head+1)&(FLAN_GAME_CONTROL_CAPACITY-1));--q->count;return true;
}
/* Consumer only, after pausing/clearing the runtime. Also repairs a known lost release.
 * Clearing source latches ignores late releases and requires a fresh down to hold again. */
static inline void flan_game_capture_reset_held(struct flan_game_capture *q,uint32_t at){
    uint16_t before=q->held;
    memset(q->positions,0,sizeof(q->positions));memset(q->refs,0,sizeof(q->refs));
    q->held=0;q->head=0;q->fault=0;q->count=1;
    q->events[0]=(struct flan_game_control_event){at,0,before};
}
