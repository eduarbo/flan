/* SPDX-License-Identifier: GPL-3.0-or-later */
/* The Void, after the one that crept over r/place in 2017: a single black mass, every part of it
 * joined to the rest, that eats whatever the canvas shows. It belongs to no scene, so any of them can
 * meet it. It starts as one spot and reaches out by a rule, one of three: roots that fork, arms that
 * coil, or a lattice, every branch at right angles and the same on both sides. Then the art takes its
 * place back, from the tips in. Both panels are one canvas of 136 px, whatever each of them shows;
 * the header, the readouts and the keys held stay above it.
 *
 * Nothing is kept between frames: where the Void stands follows from the age of the act alone. */
#pragma once
#include "acts.h"

struct flan_void {
    uint8_t *p;
    int off, t, length;
    unsigned rule, seed;
};
enum { VOID_STEP = 118, VOID_STRIDE = 3, VOID_ARM = 31, VOID_BACK = 2600 };

static unsigned void_hash(unsigned a){a^=a>>9;a*=0x9e3779b1u;a^=a>>15;return a*0x85ebca6bu>>24;}
/* A disc of nothing. Its hem is white, so that it reads as a hole on a dark scene too. */
static void void_spot(const struct flan_void *v,int x,int y,int r,int hem){
    x-=v->off;
    if(x+r<-1||x-r>68)return;
    r+=hem;
    for(int dx=-r;dx<=r;++dx){
        int h=0;
        if(v->rule==2)h=r;
        else while((h+1)*(h+1)+dx*dx<=r*r+r/2)++h;
        int top=y-h,bottom=y+h;
        if(top<FLAN_HEADER_ROWS)top=FLAN_HEADER_ROWS;
        if(bottom>=FLAN_CONTENT_END)bottom=FLAN_CONTENT_END-1;
        if(top<=bottom)fd_rect(v->p,x+dx,top,1,bottom-top+1,hem);
    }
}
/* One arm and everything that forks from it, three levels deep, without recursion: the display's
 * stack is small and its depth is checked. `born` is when a limb left its parent and `far` how many
 * strides lie behind it, which is also the order in which the art comes back. */
struct void_limb {
    int x, y, heading, born, far, strides, k, turn, forks;
    unsigned mark;
};
static void void_creep(const struct flan_void *v,int x,int y,int heading,int born,int strides,unsigned mark,int hem){
    static const uint8_t girth[3]={7,5,3},every[3]={6,4,9};
    struct void_limb limbs[3]={{.x=x,.y=y,.heading=heading,.born=born,.strides=strides,.mark=mark}};
    for(int level=0;level>=0;){
        struct void_limb *b=&limbs[level];
        if(b->forks){
            /* Its last stride put out one fork, or one to each side; k already counts that stride. */
            --b->forks;
            limbs[level+1]=(struct void_limb){.x=b->x,.y=b->y,.heading=b->heading+b->turn,.born=b->born+b->k*VOID_STEP,.far=b->far+b->k,
                .strides=(b->strides-b->k+1)*(level?3:5)/8+1,.mark=void_hash(b->mark*13+(unsigned)b->k-1)};
            b->turn=-b->turn;++level;
            continue;
        }
        int k=b->k++,age=v->t-b->born-k*VOID_STEP,side=b->mark&1?1:-1;
        if(k>b->strides||age<0){--level;continue;}
        int wide=v->rule==2?girth[level]-2+level/2:girth[level];
        int left=(v->length-250-(b->far+k)*(VOID_BACK-250)/(VOID_ARM*2)-v->t)/45;
        int r=wide*(2*b->strides-k)/(2*b->strides)*act_eased(age,-260,3400)/256;
        if(r>left)r=left;
        if(r>0)void_spot(v,b->x>>8,b->y>>8,r,hem);
        if(v->rule==1)b->heading+=side*(level?9:5);
        else if(v->rule==0)b->heading+=fd_sin((int)(b->mark*37)+k*23)*7/256;
        b->x+=fd_sin(b->heading+64)*VOID_STRIDE;b->y+=fd_sin(b->heading)*VOID_STRIDE;
        if(level<2&&k%every[level]==every[level]-1){
            b->forks=v->rule==2?2:1;
            b->turn=v->rule==2?64:v->rule==1?side*-44:44;
            if(v->rule!=1&&(k/every[level]&1))b->turn=-b->turn;
        }
    }
}
static __attribute__((noinline)) void void_act(uint8_t *p,const struct flan_input *s,const struct flan_duo *duo,uint32_t now){
    const struct flan_act *a=flan_void_find(duo,now);
    if(!a)return;
    struct flan_void v={.p=p,.off=flan_world_x(s->side),.t=flan_act_age(a,now),.length=a->length,.rule=a->seed%3u,.seed=a->seed};
    int x=(44+(int)(void_hash(v.seed+3)%49))*256+128,y=(72+(int)(void_hash(v.seed+71)%40))*256+128,arms=v.rule==2?4:v.rule?5:7;
    for(int hem=1;hem>=0;--hem){
        int r=6*act_eased(v.t,-200,700)/256,left=(v.length-v.t)/60;
        void_spot(&v,x>>8,y>>8,r<left?r:left,hem);
        for(int i=0;i<arms;++i)
            void_creep(&v,x,y,i*256/arms+(v.rule==2?0:(int)(void_hash(v.seed+(unsigned)i*7)&15)+(int)v.seed),120+(v.rule==2?0:(int)(void_hash(v.seed+(unsigned)i*31)&127)*3),
                       VOID_ARM-(v.rule==2?i&1?10:0:(int)(void_hash(v.seed+(unsigned)i*19)%9)),v.seed+(unsigned)(v.rule==1?v.seed&1:(unsigned)i)*(v.rule==1?1u:11u),hem);
    }
}
