/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdint.h>
#include <stdbool.h>
#define FLAN_SAND_FLIGHT 900u
struct flan_grains { uint32_t ms; uint8_t amount[2]; };
/* Occupies the scene's existing scratch union; no extra display RAM. */
struct flan_sand {
    uint32_t ms;
    uint16_t hand[2], mass[2];
    struct flan_grains drops[8];
    uint8_t head, count;
};
static inline void flan_sand_drain(struct flan_sand *s,uint32_t to) {
    uint32_t n=(to-s->ms)/1500u;
    for(int h=0;h<2;++h)s->mass[h]=n>s->mass[h]?0:s->mass[h]-n;
    s->ms+=n*1500u;
}
static inline void flan_sand_advance(struct flan_sand *s,uint32_t now) {
    while(s->count){
        struct flan_grains *g=&s->drops[s->head];
        if(now-g->ms<FLAN_SAND_FLIGHT)break;
        flan_sand_drain(s,g->ms+FLAN_SAND_FLIGHT);
        for(int h=0;h<2;++h){unsigned n=s->mass[h]+g->amount[h];s->mass[h]=n>400?400:n;}
        s->head=(s->head+1)&7;--s->count;
    }
    flan_sand_drain(s,now);
}
static inline void flan_sand_hear(struct flan_sand *s,uint32_t ms,unsigned left,unsigned right) {
    unsigned counts[2]={left,right},n[2];
    flan_sand_advance(s,ms);
    for(int h=0;h<2;++h){n[h]=((counts[h]-s->hand[h])&1023u)*3u;s->hand[h]=counts[h]&1023u;}
    if(!(n[0]|n[1]))return;
    unsigned i=(s->head+s->count)&7;
    if(s->count==8)i=(i+7)&7;else{++s->count;s->drops[i]=(struct flan_grains){.ms=ms};}
    for(int h=0;h<2;++h){unsigned v=s->drops[i].amount[h]+n[h];s->drops[i].amount[h]=v>255?255:v;}
}
static inline void flan_sand_mass(const struct flan_sand *s,uint32_t now,unsigned mass[2]) {
    struct flan_sand prediction=*s;flan_sand_advance(&prediction,now);
    mass[0]=prediction.mass[0];mass[1]=prediction.mass[1];
}
