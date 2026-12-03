/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdint.h>
#include <stdbool.h>
#include <stdlib.h>
#include "drawing.h"
/* Fixed-step Q8 playfield; the table shares storage with inactive scene artwork. */
struct flan_pinball {
    int32_t x,y,vx,vy;
    uint32_t ms,pressed,flip[2],lit[3],sling[2],bonus,orbit_at,last_bump;
    uint16_t hand[2],score;
    uint8_t ball,started,targets,chain,last_target;
};
static inline void flan_pinball_init(struct flan_pinball *q,uint32_t t,unsigned left,unsigned right){
    *q=(struct flan_pinball){.ms=t,.pressed=t-12000,.flip={t-1000,t-1000},.lit={t-1000,t-1000,t-1000},.sling={t-1000,t-1000},.bonus=t-4000,.last_bump=t-4000,.hand={left,right},.last_target=255,.started=1};
}
static inline int flan_pin_lift(const struct flan_pinball *q,unsigned hand,uint32_t t){
    unsigned a=t-q->flip[hand];
    return a<48?(int)a*12/48:a<180?12:a<260?(int)(260-a)*12/80:0;
}
static inline void flan_pinball_step(struct flan_pinball *q,uint32_t now,unsigned left,unsigned right,bool powered){
    static const int bump[3][3]={{22,63,7},{43,81,8},{23,98,6}};
    if(!q->started||now-q->ms>60000)flan_pinball_init(q,now,left,right);
    if(!powered){q->ms=now;q->hand[0]=left;q->hand[1]=right;return;}
    /* Finish the old interval before admitting new presses: no retroactive flipper hits. */
    unsigned n=0;
    while(q->ms+8<=now&&n++<125){q->ms+=8;
        if(!q->ball)continue;
        if(q->ball==3){
            unsigned a=q->ms-q->orbit_at;
            if(a<300){q->x=10*256;q->y=91*256;}
            else if(a<850){q->x=10*256;q->y=(91*256)-(int)(a-300)*40*256/550;}
            else if(a<1350){int phase=(int)(a-850)*128/500;q->x=(30*256)-fd_sin(phase+64)*20;q->y=51*256-fd_sin(phase)*6;}
            else if(a<1800){q->x=50*256;q->y=51*256+(int)(a-1350)*34*256/450;}
            else{q->ball=1;q->x=50*256;q->y=85*256;q->vx=-95;q->vy=75;}
            continue;
        }
        q->vy+=1;q->x+=q->vx;q->y+=q->vy;
        if(q->ball==2){
            int curve=fd_clamp((61*256-q->y)/12,0,256);
            q->x=58*256-7*fd_smooth(curve);
            if(q->y<49*256){q->ball=1;q->y=49*256;q->vx=-73;q->vy=-20;}
            else continue;
        }
        if(q->targets==7&&q->vx<0&&q->x<13*256&&q->y>88*256&&q->y<95*256){
            q->ball=3;q->orbit_at=q->bonus=q->ms;q->score=(q->score+250)%10000;q->targets=0;continue;
        }
        if(q->x<9*256){q->x=9*256;q->vx=abs(q->vx)*7/8;}
        if(q->x>52*256){q->x=52*256;q->vx=-abs(q->vx)*7/8;}
        if(q->y<46*256){q->y=46*256;q->vy=abs(q->vy);}
        if(q->y<53*256&&q->vy<0){int x=q->x/256,i=(x-8)/15;
            if(i>=0&&i<3&&x>=8&&!(q->targets&(1u<<i))){q->targets|=1u<<i;q->score=(q->score+25)%10000;q->bonus=q->ms;}}
        for(int i=0;i<3;++i){int dx=q->x/256-bump[i][0],dy=q->y/256-bump[i][1],r=bump[i][2]+2,d=dx*dx+dy*dy,dot=dx*q->vx+dy*q->vy;
            if(d&&d<=r*r&&dot<0){q->vx-=2*dot*dx/d;q->vy-=2*dot*dy/d;
                q->vx=fd_clamp(q->vx+dx*2,-150,150);q->vy=fd_clamp(q->vy+dy*2,-160,160);
                q->chain=q->ms-q->last_bump<1900&&q->last_target!=i?(q->chain<3?q->chain+1:3):1;
                q->last_bump=q->lit[i]=q->ms;q->last_target=(uint8_t)i;q->score=(q->score+10*q->chain)%10000;
            }
        }
        int x=q->x/256,y=q->y/256;
        /* Slingshots send a descending ball toward the flippers. */
        if(y>106&&y<120){int edge=10+(y-106)/2;
            if(x<edge){q->x=edge*256;q->vx=75;q->vy+=15;q->sling[0]=q->ms;}
            if(x>60-edge){q->x=(60-edge)*256;q->vx=-75;q->vy+=15;q->sling[1]=q->ms;}}
        for(unsigned h=0;h<2;++h){int local=h?50-x:x-11,lift=flan_pin_lift(q,h,q->ms),line=124+local*(7-lift)/(h?12:16);
            if(local>=0&&local<=(h?12:16)&&q->vy>=0&&y>=line-2&&y<=line+3){
                q->y=(line-2)*256;
                if(lift>5){q->vy=-145-local*2;q->vx=h?-65:65;}
                else{q->vy=10;q->vx=h?-46:46;}
            }
        }
        if(q->y>143*256)q->ball=0;
    }
    if(now-q->ms>1000)q->ms=now;
    unsigned hand[2]={left,right};bool hit=false;
    for(unsigned i=0;i<2;++i)if(hand[i]!=q->hand[i]){q->flip[i]=now;q->hand[i]=hand[i];hit=true;}
    if(hit){q->pressed=now;if(!q->ball){q->ball=2;q->x=58*256;q->y=115*256;q->vx=0;q->vy=-220;}}
}
/* Solid caps, rubber edges and metal rails share the physical collision coordinates. */
static inline void flan_pinball_draw(uint8_t *p,const struct flan_pinball *q,uint32_t t,int ink){
    static const int bump[3][3]={{22,63,7},{43,81,8},{23,98,6}};
    int paper=!ink;bool attract=t-q->pressed>=8000&&!q->ball;
    /* Cabinet and score glass: one frame, with weight at the sides. */
    fd_rect(p,2,30,64,115,ink);fd_rect(p,5,42,58,99,paper);
    char score[5];unsigned value=q->score;
    for(int i=3;i>=0;--i){score[i]='0'+value%10;value/=10;}score[4]=0;
    fd_center(p,attract&&(t/2200)%2?"FLAN":score,32,1,paper);
    fd_stroke(p,7,40,60,40,paper);
    for(int y=47;y<141;y+=15){fd_pixel(p,3,y,paper);fd_pixel(p,64,y,paper);}
    /* The upper orbit runs behind the raised rollover guides. */
    for(int a=0;a<=128;++a){int x=30-fd_sin(a+64)*23/256,y=55-fd_sin(a)*11/256;
        fd_pixel(p,x,y,ink);fd_pixel(p,x,y+2,ink);}
    fd_stroke(p,7,55,7,104,ink);fd_stroke(p,9,56,9,83,ink);
    fd_stroke(p,53,55,53,103,ink);fd_rect(p,55,51,2,87,ink);
    fd_stroke(p,61,47,61,137,ink);
    for(int y=125;y<137;y+=3){fd_stroke(p,58,y,60,y+1,ink);fd_stroke(p,60,y+1,58,y+3,ink);}
    fd_rect(p,57,119,5,3,ink);fd_pixel(p,58,119,paper);
    for(int i=0;i<3;++i){int x=14+i*14;bool light=(q->targets&(1u<<i))||(attract&&(t/350)%3==(unsigned)i);
        fd_rect(p,x-3,47,7,7,ink);fd_pixel(p,x-3,47,paper);fd_pixel(p,x+3,47,paper);
        fd_rect(p,x-2,49,5,3,light?ink:paper);if(light)fd_pixel(p,x,50,paper);
        fd_stroke(p,x-3,55,x-3,58,ink);fd_stroke(p,x+3,55,x+3,58,ink);}
    for(int i=0;i<3;++i){int x=bump[i][0],y=bump[i][1],r=bump[i][2];unsigned age=t-q->lit[i];
        bool glow=age<260||(attract&&(t/480)%3==(unsigned)i);
        /* Lower shadow, rubber lip, raised opaque cap and one specular edge. */
        for(int yy=-r;yy<=r+2;++yy)for(int xx=-r;xx<=r;++xx){
            int d=xx*xx+yy*yy;
            if(xx*xx+(yy-2)*(yy-2)<=r*r)fd_pixel(p,x+xx,y+yy,ink);
            if(d<=r*r)fd_pixel(p,x+xx,y+yy,paper);
            if(d<=(r-1)*(r-1))fd_pixel(p,x+xx,y+yy,ink);
            if(d<=(r-3)*(r-3))fd_pixel(p,x+xx,y+yy,glow?ink:paper);
        }
        fd_stroke(p,x-r+3,y-r+2,x+1,y-r+2,paper);fd_pixel(p,x-r+2,y-r+3,paper);
        if(glow){fd_stroke(p,x-2,y,x+2,y,ink);fd_stroke(p,x,y-2,x,y+2,ink);
            for(int a=0;a<256;a+=64){int d=r+2;fd_pixel(p,x+fd_sin(a)*d/256,y+fd_sin(a+64)*d/256,ink);}}
        else{fd_rect(p,x-1,y-1,3,3,ink);fd_pixel(p,x-1,y-1,paper);}
    }
    /* Recessed scoop and illuminated inserts belong to real game state. */
    fd_rect(p,6,86,9,12,ink);fd_rect(p,8,88,5,8,paper);fd_rect(p,9,90,3,5,ink);
    if(q->targets==7||q->ball==3||(attract&&(t/600)%2)){fd_pixel(p,10,91,paper);fd_pixel(p,10,94,paper);}
    for(int k=0;k<3;++k){int x=39,y=94+k*6;bool on=q->chain>k||(attract&&(t/300)%3==(unsigned)k);
        fd_rect(p,x,y,6,4,ink);if(!on)fd_stroke(p,x+1,y+1,x+4,y+1,paper);}
    /* Rubber triangles and the in/out lanes leave an open path to each flipper. */
    for(int k=0;k<2;++k){int x=k?50:10,dir=k?-1:1;
        for(int y=107;y<=120;++y){int edge=(y-107)*6/13;fd_stroke(p,x,y,x+dir*edge,y,ink);}
        fd_stroke(p,x+dir,112,x+dir*4,118,paper);
        if(t-q->sling[k]<180)fd_stroke(p,x+dir*3,110,x+dir*8,118,ink);
        fd_stroke(p,k?52:8,122,k?49:11,136,ink);}
    for(unsigned h=0;h<2;++h){int x=h?50:11,end=h?38:27,lift=flan_pin_lift(q,h,t),y=131-lift;
        for(int k=-1;k<=2;++k)fd_stroke(p,x,124+k,end,y+k,ink);
        fd_circle(p,x,125,2,ink);fd_circle(p,end,y+1,2,ink);
        fd_stroke(p,x+(h?-3:3),124,end+(h?1:-1),y,paper);fd_pixel(p,x,124,paper);}
    fd_rect(p,6,137,20,4,ink);fd_rect(p,39,137,15,4,ink);
    fd_stroke(p,7,138,24,138,paper);fd_stroke(p,40,138,52,138,paper);
    /* A diamond in the open lower field flashes on a scored bonus. */
    int r=t-q->bonus<800?4:2;
    fd_stroke(p,31-r,113,31,113-r,ink);fd_stroke(p,31,113-r,31+r,113,ink);
    fd_stroke(p,31+r,113,31,113+r,ink);fd_stroke(p,31,113+r,31-r,113,ink);
    if(q->ball){int x=(q->x+128)/256,y=(q->y+128)/256;
        if(q->ball==1&&abs(q->vx)+abs(q->vy)>120)for(int k=1;k<3;++k)fd_pixel(p,x-q->vx*k/150,y-q->vy*k/150,ink);
        fd_rect(p,x-3,y-3,7,7,paper);
        for(int yy=-2;yy<=2;++yy)for(int xx=-2;xx<=2;++xx)if(xx*xx+yy*yy<=5)fd_pixel(p,x+xx,y+yy,ink);
        fd_pixel(p,x-1,y-1,paper);}
}
