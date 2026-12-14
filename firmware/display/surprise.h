/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include "drawing.h"
#include "duo.h"

/* Eight silhouettes per tier, leftmost pixel first. One bit per pixel. */
static const uint8_t treasures[48][8]={
 /* Pelota, hueso, globo, zanahoria, pan, avión, nota, ovillo. */
 {60,66,153,189,189,153,66,60},{0,102,153,129,153,102,0,0},
 {60,126,94,126,60,24,8,16},{5,11,30,50,60,72,112,128},
 {0,126,129,165,129,66,126,0},{0,1,7,31,254,52,40,16},
 {15,9,9,9,57,55,6,0},{60,90,181,173,213,106,60,3},
 /* Limón, taco, pez, dogo, chile, patín, maraca, dona. */
 {2,60,90,189,165,90,60,64},{0,40,86,169,255,129,126,0},
 {0,28,190,235,254,156,0,0},{0,7,13,26,52,104,224,0},
 {4,14,31,31,14,28,56,192},{0,0,8,28,129,126,36,0},
 {28,62,42,62,28,16,32,64},{60,126,219,231,103,253,126,60},
 /* Cascabel, hueso fósil, corazón, hongo, café, cohete, cinta, luna. */
 {24,60,102,66,90,126,24,24},{7,5,14,24,48,116,232,64},
 {0,102,255,255,126,60,24,0},{60,90,189,255,126,36,36,60},
 {20,40,0,254,131,134,124,0},{3,7,13,62,124,40,64,128},
 {0,255,129,165,153,189,255,0},{28,48,96,96,96,115,62,28},
 /* Bola disco, llave, medusa, dado, flan, platillo, corona, vinilo. */
 {24,60,90,165,90,165,126,60},{112,136,136,116,10,7,2,0},
 {60,126,219,255,126,74,82,164},{126,195,219,195,195,219,195,126},
 {24,60,126,66,66,129,255,126},{0,24,60,102,255,90,60,0},
 {0,153,189,255,126,66,126,0},{60,126,247,219,219,239,126,60},
 /* Estrella, diente de dragón, ajolote, fantasma, volcán, satélite, máscara, portal. */
 {16,56,56,254,124,56,108,68},{0,254,114,52,44,24,16,0},
 {129,90,255,165,255,189,102,0},{60,126,219,219,255,255,165,129},
 {42,20,8,28,42,102,195,255},{192,224,116,58,92,46,7,3},
 {195,231,255,153,255,90,60,24},{60,66,157,165,169,145,66,60},
 /* Sol negro, huevo cósmico, kraken, cubo, cometa, singularidad, ojo, infinito. */
 {153,90,60,231,231,60,90,153},{24,60,102,126,219,189,126,60},
 {60,126,255,165,255,90,165,66},{24,102,153,129,153,90,60,24},
 {5,11,23,126,218,190,124,56},{0,28,34,127,254,68,56,0},
 {0,60,102,219,219,102,60,0},{0,0,102,153,153,102,0,0}
};
static void stamp(uint8_t *p,const uint8_t *bits,int x,int y,int scale,int ink){
    x-=4*scale;y-=4*scale;
    if(x>=68||x+8*scale<0)return;
    for(int border=1;border>=0;--border)for(int j=0;j<8;++j)for(int i=0;i<8;++i)
        if(bits[j]&(128>>i))fd_rect(p,x+i*scale-border,y+j*scale-border,scale+2*border,scale+2*border,border?!ink:ink);
}
static void prize_draw(uint8_t *p,const struct flan_duo *d,unsigned side,unsigned ink,
                       struct flan_pet_place pos,uint32_t now){
    if(!pos.stick)return;
    int t=(int)flan_since(now,d->toss_ms),off=flan_world_x(side),x=pos.x-off;
    unsigned n=d->prize,rank=n/8,kind=n%8;
    /* A guest dog can chase into a different scene without replacing it. */
    static const uint8_t pup[][8]={{0,6,15,11,126,188,36,66},{0,6,15,11,126,188,36,36}};
    int y=108-pos.lift;
    /* Star count stays outside the playfield and away from the badges. */
    for(int i=0;i<=(int)rank;++i){
        int u=34-4*(int)rank+8*i;
        fd_rect(p,u-3,32,7,7,!ink);
        fd_stroke(p,u-2,35,u+2,35,ink);fd_stroke(p,u,33,u,37,ink);
        if((t/130)%6==i)fd_box(p,u-1,34,3,3,ink);
    }
    if(rank){
        /* Taco run, aquarium, lost satellites, dance party, ghost train. */
        static const uint8_t guest[8]={24,11,10,35,12,37,6,21};
        int start=d->toss_from<68?0:136,dir=start?-1:1;
        for(int i=0;i<(int)rank+1;++i){
            int u=start+dir*((t*7/100-i*24)-10)-off;
            if(kind==1)stamp(p,pup[((t/150)+i)&1],u,111-i*3,1,ink);
            else stamp(p,treasures[guest[kind]],u,57+i*7+fd_sin(t/6+45*i)/23,1,ink);
        }
    }
    /* Larger encounters borrow visual motifs from the other worlds. */
    if(rank>=2){
        for(int i=0;i<6;++i){
            int a=t/5+i*43,r=14+kind;
            int u=x+fd_sin(a)*r/256,v=y-26+fd_sin(a+64)*r/256;
            if(kind==2||kind==4)fd_circle(p,u,v,1+i%3,ink);
            else fd_rect(p,u,v,2,2,ink);
        }
    }
    if(rank>=3){
        /* A segmented snake hunts the item across the seam. */
        for(int i=0;i<17;++i){
            int u=(t/14+230-5*i)%230-24-off,v=64+fd_sin(t/10-11*i)/17;
            fd_rect(p,u-1,v-1,6,6,!ink);fd_rect(p,u,v,4,4,ink);
            if(!i)fd_pixel(p,u+2,v+1,!ink);
        }
    }
    if(rank>=4){
        int u=68-off+fd_sin(t/11)/9,v=55+fd_sin(t/9)/29;
        stamp(p,treasures[rank==4?29:42],u,v,3,ink);
        for(int i=-1;i<=1;i+=2)fd_stroke(p,u+4*i,v+12,u+17*i,99,ink);
    }
    if(rank==5)for(int i=0;i<8;++i){
        int a=t/5+32*i;
        stamp(p,treasures[40+((kind+i)&7)],68-off+fd_sin(a)/4,87+fd_sin(a+64)/6,1,ink);
    }
    int sx=pos.stick_x-off,sy=112-pos.stick_y;
    if(pos.carrying)sy+=5;
    stamp(p,treasures[n],sx,sy,pos.carrying?1:2,ink);
}

/* Scene-specific effects are composited before the header and key chips.
 * No writes to the simulation, controls, power readings, heat map or scores. */
static inline void scene_surprise(uint8_t *p,const struct flan_input *s,const struct flan_duo *d,uint32_t now){
    int t=(int)(now-d->toss_ms),n=d->prize,id=s->design,ink=s->dark;
    int off=s->shared==2?flan_world_x(s->side):0,w=s->shared==2?136:68;
    int x=t*(w+30)/3200-off-15,y=52+fd_sin(t/6+n*11)/20;
    int hand=n&1?1:-1,beat=t/135;
    if(flan_design_is_game(id)){
        /* A tiny encore below the playing field, including paused games. */
        int u=hand>0?x:67-x;
        fd_rect(p,0,145,68,15,!ink);
        if(id==FLAN_SNAKE){
            for(int i=0;i<5+n%6;++i)fd_rect(p,u-hand*4*i,151+fd_sin(t/7-i*22)/76,3,3,ink);
            stamp(p,treasures[n],u+hand*9,152,1,ink);
        }else{
            int v=150+fd_sin(t/4)/80;
            fd_circle(p,u,v,2,ink);
            if(id==FLAN_PONG)fd_rect(p,u-5,157,11,2,ink);
            else for(int i=0;i<8;++i)if(i*8>u||hand<0)fd_rect(p,i*8,145,6,2,ink);
        }
        return;
    }
    switch(id){
    case FLAN_EYES:case FLAN_SOLID:case FLAN_FRACTALS:return;
    case FLAN_MAGI:
        for(int k=0;k<8;++k)fd_rect(p,3+k*8,146,5,1+((k*7+beat+n)%12),ink);
        break;
    case FLAN_FIELD:case FLAN_ORBIT:case FLAN_CITY:
        for(int k=0;k<4;++k){
            int u=x-k*12,v=48+k*13+(x+off)/4;
            fd_stroke(p,u,v,u-12,v-4,ink);fd_rect(p,u,v,3,3,ink);
        }
        stamp(p,treasures[n%2?21:29],x,48+(x+off)/4,2,ink);break;
    case FLAN_LIFE:
        for(int k=0;k<6;++k)stamp(p,treasures[k%2?35:18],x-k*13,64+(x+off)/4+k*5,1,ink);
        break;
    case FLAN_SONAR:case FLAN_TOPO:
        for(int k=0;k<3;++k)fd_circle(p,16+n%35,75+n%21,(beat*3+k*17)%48,ink);
        break;
    case FLAN_HEAT:
        for(int k=0;k<8;++k)fd_rect(p,3+k*8,128+(int)(fd_sin(beat*20+k*18+n)/23),4,3,ink);
        break;
    case FLAN_SEESAW:
        stamp(p,treasures[n],x,94-fd_sin((x+off+15)*128/(w+30))*41/256,2,ink);break;
    case FLAN_BONGO:
        for(int i=0;i<4;++i)stamp(p,treasures[s->side?0:6],x-i*16,y+i*6,1,ink);
        break;
    case FLAN_ABYSS:case FLAN_AQUARIUM:case FLAN_NUTRIA:case FLAN_CANALS:
    case FLAN_OTTER:case FLAN_OTTER_PORTRAIT:case FLAN_OTTER_FAMILY:case FLAN_PARADISE:
        for(int i=0;i<5;++i){
            int v=164-(t/20+i*17)%133;
            fd_circle(p,20+fd_sin(t/14+i*23)/14,v,1+(i+n)%3,ink);
        }
        stamp(p,treasures[id==FLAN_ABYSS?26:n%3?10:18],x,y+40,2,ink);
        break;
    case FLAN_PLASMA:
        for(int i=0;i<5;++i){
            int a=t/6+i*51;
            fd_circle(p,34+fd_sin(a)/12,85+fd_sin(a+64)/7,3+n%8,ink);
        }
        break;
    case FLAN_FOREST:
        for(int i=0;i<6;++i)stamp(p,treasures[32],x-10*i,y+i*8,1,ink);
        break;
    case FLAN_ALLEY:case FLAN_ALLEY_MX:case FLAN_RIDE:case FLAN_EXPRESS:
        /* A roadside cameo follows the same pass across the two viewports. */
        stamp(p,treasures[id==FLAN_ALLEY_MX?(n&1?9:11):id==FLAN_RIDE?13:id==FLAN_EXPRESS?20:34],x,122+fd_sin(t/6)/24,2,ink);
        break;
    }
    /* Legendary crossovers travel through the shared coordinate system. */
    if(n>=32)stamp(p,treasures[n>=40?42:29],w-1-x-2*off,46+fd_sin(t/14)/20,2,ink);
}
