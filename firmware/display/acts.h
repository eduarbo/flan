/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Small tools the acts of the toss key share (duo.h): the stage both panels form, easing,
 * ordered dither and packed sprites. The landscapes keep their own over struct flan_panorama. */
#pragma once
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include "drawing.h"
#include "duo.h"
#include "render.h"
#include "act-sprites.h"

static const uint8_t act_bayer[4][4]={{0,8,2,10},{12,4,14,6},{3,11,1,9},{15,7,13,5}};
static inline bool act_tone(int x,int y,int level){return act_bayer[y&3][x&3]<level;}
/* With both halves on this design the stage is their 136 px; alone, the panel itself. */
static inline int act_width(const struct flan_input *s){return s->shared==2?FLAN_WORLD:68;}
static inline int act_left(const struct flan_input *s){return s->shared==2?flan_world_x(s->side):0;}
/* Milliseconds into the newest act of a kind, or -1. */
static inline int act_age(const struct flan_duo *duo,unsigned kind,uint32_t now,const struct flan_act **a){
    *a=flan_act_find(duo,kind,now);
    return *a?flan_act_age(*a,now):-1;
}
static inline int act_linear(int t,int from,int span){return fd_clamp((t-from)*256/span,0,256);}
static inline int act_eased(int t,int from,int span){return fd_smooth(act_linear(t,from,span));}
/* In over `in`, out over the last `out` of the length: 0 at both ends. */
static inline int act_held(int t,int in,int length,int out){
    int a=act_eased(t,0,in),b=256-act_eased(t,length-out,out);
    return a<b?a:b;
}
/* Within 4% of the Euclidean length. */
static inline int act_distance(int x,int y){
    if(x<0)x=-x;
    if(y<0)y=-y;
    int hi=x>y?x:y,lo=x>y?y:x,a=hi+lo/8,b=hi*55/64+lo/2;
    return a>b?a:b;
}
/* The direction of (x, y) in the 256 steps fd_sin uses: 0 right, 64 down. */
static inline int act_bearing(int x,int y){
    int X=x<0?-x:x,Y=y<0?-y:y;
    if(!X&&!Y)return 0;
    int q=X>Y?Y*256/X:X*256/Y,a=(q*32+11*q*(256-q)/256)/256;
    if(Y>X)a=64-a;
    if(x<0)a=128-a;
    return (y<0?-a:a)&255;
}
/* A packed drawing centred on x with its top at y, each of its cells `scale` pixels wide; dir -1
 * mirrors it. A rim of paper keeps it whole over the scene. */
static __attribute__((unused)) void act_sprite(uint8_t *p,const uint32_t *art,int w,int h,int x,int y,int dir,int scale,int rim,int ink){
    for(int pass=rim?0:1;pass<2;++pass)for(int j=0;j<h;++j)for(int i=0;i<w;++i){
        if(!(art[h+j]>>(31-i)&1))continue;
        int X=x+(dir>0?i-w/2:w-1-i-w/2)*scale,Y=y+j*scale;
        if(pass)fd_rect(p,X,Y,scale,scale,art[j]>>(31-i)&1?ink:!ink);
        else{fd_rect(p,X-rim,Y,2*rim+scale,scale,!ink);fd_rect(p,X,Y-rim,scale,2*rim+scale,!ink);}
    }
}
