/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include "drawing.h"
#include "duo.h"
#include "scenes.h"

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
static void stamp_part(uint8_t *p,const uint8_t *bits,int x,int y,int scale,int ink,int bitten,int edge){
    bool mirror=scale<0;
    if(mirror)scale=-scale;
    x-=4*scale;y-=4*scale;
    if(x>=68+edge||x+8*scale+edge<=0)return;
    for(int pass=1;pass>=0;--pass){
        int border=pass?edge:0;
        for(int j=0;j<8;++j)for(int i=bitten;i<8;++i)
            if(bits[j]&(128>>i))fd_rect(p,x+(mirror?7-i:i)*scale-border,y+j*scale-border,scale+2*border,scale+2*border,pass?!ink:ink);
    }
}
static void stamp(uint8_t *p,const uint8_t *bits,int x,int y,int scale,int ink){
    stamp_part(p,bits,x,y,scale,ink,0,1);
}
/* The crest contracts by one pixel per side at the panel cadence. */
static void beating_heart(uint8_t *p,int x,int y,int t,int ink){
    int phase=t/125%6,r=4+(phase<=3?phase:6-phase);
    y-=r-1;
    for(int edge=2;edge>=0;edge-=2){
        int color=edge?!ink:ink;
        for(int sign=-1;sign<=1;sign+=2){
            int start=x+(sign<0?1-r:1);
            fd_rect(p,start-edge,y-edge,r-2+2*edge,1+2*edge,color);
        }
        fd_rect(p,x-r-edge,y+1-edge,2*r+2*edge,r-2+2*edge,color);
        for(int j=1;j<r;++j)
            fd_rect(p,x-r+j-edge,y+r-2+j-edge,2*(r-j+edge),1+2*edge,color);
    }
}
/* All anchors here are local projections of the same world position. */
static int glide(int a,int b,int t,int duration){
    return a+(b-a)*fd_clamp(t,0,duration)/duration;
}
static int arc(int t,int duration,int height){
    int q=glide(0,256,t,duration);
    return q*(256-q)*height/16384;
}
static void spark(uint8_t *p,int x,int y,int r,int ink){
    fd_rect(p,x-r,y,2*r+1,1,ink);fd_rect(p,x,y-r,1,2*r+1,ink);
}
static void burst(uint8_t *p,int x,int y,int t,int count,int ink){
    if(t<0||t>=800)return;
    for(int i=0;i<count;++i){
        int a=i*256/count,r=4+t/23;
        spark(p,x+fd_sin(a)*r/256,y+fd_sin(a+64)*r/256+t*t/32000,t<420,ink);
    }
}
static void hatchling(uint8_t *p,int x,int dir,int step,int pet,int ink){
    static const uint8_t baby[][8]={
        {0,6,15,11,126,188,36,66},{0,6,15,11,126,188,36,36},
        {20,20,30,27,62,124,124,102},{20,20,30,27,62,124,124,60},
        {0,0,54,127,73,62,127,65},{0,0,54,127,73,62,127,34}
    };
    stamp(p,baby[pet*2+(step&1)],x,111,dir*2,ink);
}
/* A crumb falls during the last bite. Two wingbeats to land, a peck,
 * then take off from the same patch of trail. */
static void picnic(uint8_t *p,int x,int y,int dir,int t,bool pair,int ink){
    static const uint8_t bird[][8]={
        {24,12,14,199,127,27,6,0},{0,0,6,199,127,27,14,12},
        {0,6,7,191,126,60,20,20},{0,0,128,126,63,27,23,17}
    };
    int crumb=x+dir*(pair?19:9);
    for(int i=0;i<3;++i){
        int b=fd_clamp(t-i*73,0,390);
        if(t>i*73&&t<1030+i*170)
            fd_rect(p,glide(x,crumb+i*dir*2,b,390),glide(y,116,b*b,390*390),2,2,ink);
    }
    for(int i=0;i<(pair?2:1);++i){
        int a=t-130*i;
        if(a<=0)continue;
        int flight=glide(54,0,a,830)+glide(0,64,a-1360,490);
        int u=crumb+dir*(6+14*i+(pair?flight:flight/3));
        int v=115-flight-(flight?arc(a%260,260,3):0);
        int tile=flight?(a/100)%2:2+(a/130)%2;
        stamp(p,bird[tile],u,v,-dir,ink);
    }
}
static void harvest(uint8_t *p,int x,int y,int dir,int a,int ink){
    int seed=x+dir*8;
    if(a<320){
        fd_rect(p,glide(x,seed,a,320),glide(y,116,a*a,320*320),2,2,ink);
        return;
    }
    int h=glide(0,20,a-320,480);
    fd_stroke(p,seed,118,seed,118-h,ink);
    for(int i=-1;i<=1;i+=2){
        int j=seed+i*h/3;
        fd_stroke(p,seed,117-h/2,j,117-h,ink);
        fd_stroke(p,seed,118-h/2,j,118-h,ink);
        fd_stroke(p,j,117-h,seed+i*h/4,119-h/2,ink);
    }
    if(a>720){
        int z=arc(a-720,640,28);
        stamp(p,treasures[3],seed,101-z,dir,ink);
        burst(p,seed,101,a-720,7,ink);
    }
}
/* The tether retracts into the floating prize before it enters the gate. */
static void tether(uint8_t *p,int far,int hand,int contact,int age,int lift,int end,int n,int ink){
    int u=glide(far,hand,age,1250)+fd_sin(age/8)/45;
    int v=glide(104,52,age,1350)+fd_sin(age/5)/57;
    int x=glide(u,end,lift-90,510);
    int y=glide(v,57,lift,520)-arc(lift,600,11);
    if(lift<300){
        int k=glide(glide(u,hand,age,600),x,lift,300);
        int h=glide(glide(v+6,contact,age,600),y+3,lift,300);
        fd_stroke(p,x,y+6,k,h,ink);
    }
    if(n==18&&lift>0)beating_heart(p,x,y,375+lift*375/600,ink);
    else stamp(p,treasures[n],x,y,lift<350?2:1,ink);
}
/* Reproject the original hand, even as the pet walks away from it. */
static void gate_item(uint8_t *p,int pair,int off,int dir,int origin,int pet,int age,int lift,int end,int n,int ink){
    if(lift<600&&age&&(n==2||n==18||n==23)){
        int hand=(pair?origin-off:34)+dir*(pet==0?18:pet==1?20:13);
        int far=pair?(dir>0?117:19)-off:34+dir*23;
        tether(p,far,hand,pet==0?93:pet==1?80:91,age,lift,end,n,ink);
    }else stamp(p,treasures[n],end,57,1,ink);
}
/* Use the open side of the actor. A local gate has a 15-pixel corridor. */
static int gate_start(bool pair,int dir,int off){
    return pair?(dir>0?115:20)-off:dir>0?59:8;
}
static int gate_exit(bool pair,int dir,int mark,int off){
    return pair?fd_clamp(mark+off+dir*45,15,120)-off:dir>0?60:7;
}
static int gate_radius(bool pair,int t){
    int r=pair?13:6;
    return glide(1,r,t,900)-glide(0,r,t-2700,500);
}
static void gate_ring(uint8_t *p,int x,int y,int r,int ink){
    if(r>0)fd_circle(p,x,y,r,ink);
    if(r>=5)fd_circle(p,x,y,r-3,ink);
}
enum { GATE_FOLD_MS=375 };
static bool gate_closing(const struct flan_duo *d,int t){
    return d->relay==1&&!d->catch_age&&d->first_age&&t<GATE_FOLD_MS;
}
/* On interruption, retract a short snake or let it finish entering
 * the lower ring. The first frame uses the exact position at the tap. */
static void gate_snake(uint8_t *p,bool pair,int start,int goal,int age,int fold,
                       int cargo,int target,int ink){
    int head=(age-900)*80/2300;
    int tail=fd_clamp(head-35,0,44);
    if(fold){
        if(head<22)head=glide(head,-1,fold,300);
        else{
            tail=glide(tail,44,fold,350);
            if(head<44)head=glide(head,44,fold,275);
        }
    }
    for(int y=tail;y<=head&&y<=43;y++){
        int x=glide(start,goal,y,43)+fd_sin(y*256/43)/(pair?40:110);
        int length=head-y,w=length>31?0:length>21?1:2;
        fd_rect(p,x-w-1,57+y,2*w+3,1,!ink);
        fd_rect(p,x-w,57+y,2*w+1,1,ink);
        if(w&&length%5==2)fd_pixel(p,x,57+y,!ink);
        if(!length){
            fd_rect(p,x-4,54+y,9,7,!ink);
            fd_rect(p,x-3,55+y,7,5,ink);
            fd_pixel(p,x-2,57+y,!ink);fd_pixel(p,x+2,57+y,!ink);
            if(cargo>=0&&y<37)stamp(p,treasures[cargo],x,64+y,1,ink);
        }
    }
    if(head<28&&fold<190)stamp(p,treasures[target],goal,100,1,ink);
    else if(head<33&&fold<255)spark(p,goal,100,1,ink);
}
static __attribute__((noinline)) void prize_draw(uint8_t *p,const struct flan_duo *d,
    const struct flan_pet_place *pos,uint32_t now,int off,int ink,int pet,int mx,int my){
    int t=(int)(now-d->toss_ms),n=d->prize,rank=n/8,dir=pos->dir;
    bool pair=off>=0;
    if(!pair)off=0;
    int x=pos->x-off,mark=pos->mark-off,edge=(dir>0?(pair?136:68)+9:-9)-off;
    int goal=mark+dir*(pair?26:23),far=pair?edge-dir*28:goal;
    int hand=x+dir*(pet==0?18:pet==1?20:13),contact=pet==0?93:pet==1?80:91;
    int u=goal,v=111,scale=2,alt=d->last.toss&1;
    /* Six rank marks, a draining timer and the result of another tap. */
    int choice=d->encore?d->encore:(int)flan_encore_window(t);
    fd_rect(p,1,135,66,9,!ink);
    for(int i=0;i<=rank;++i)spark(p,4+6*i,139,2,ink);
    if(!d->relay)fd_rect(p,40,138,16-t/200,2,ink);
    if(pos->trick==FLAN_RELAY){
        /* Let the two mouths collapse as the sky portal opens. The local
         * pet may already be turning towards a different neighbour. */
        if(gate_closing(d,t)){
            int prev=pair?d->previous_from:34,facing=pair?(flan_gate_left(d,prev)?-1:1):pet==1?-1:1;
            int range=(flan_world_center(facing>0)-prev)*facing;
            int mark=prev-off+facing*(range>16?(range-16)/3:0);
            int lower=gate_exit(pair,facing,mark,off);
            int upper=gate_start(pair,facing,off);
            int r=glide(gate_radius(pair,d->visit_age),0,t,GATE_FOLD_MS);
            gate_ring(p,upper,57,r,ink);
            gate_ring(p,lower,100,r,ink);
            if(d->visit_age>=900){
                gate_snake(p,pair,upper,lower,d->visit_age,t,d->first_prize,d->previous_prize,ink);
            }else{
                int lift=glide(d->visit_age,600,t,300);
                if(t<190||d->visit_age<600)
                    gate_item(p,pair,off,facing,prev,pet,d->first_age,lift,upper,d->first_prize,ink);
                if(t<190)stamp(p,treasures[d->previous_prize],lower,100,1,ink);
            }
        }
        /* A lit return arrow replaces the passenger as the prize approaches. */
        static const uint8_t turn[8]={0,16,32,126,161,33,18,0};
        bool ready=t>=FLAN_CATCH_MS;
        if(ready)fd_rect(p,39,135,28,9,ink);
        for(int i=0;i<3;++i){
            fd_rect(p,41+i*5,141,3,1,ready?!ink:ink);
            if(i<d->streak)spark(p,42+i*5,138,1,ready?!ink:ink);
        }
        if(ready)stamp(p,turn,62,139,1,!ink);
        else stamp(p,treasures[d->relay==1?34:d->relay==2?35:42],62,139,1,ink);
        return;
    }
    stamp(p,treasures[choice==1?39:choice==2?21:29],62,139,1,ink);
    switch(pos->trick){
    case BITE:{
        /* Three bites, a real tongue for the frog and a different aftertaste. */
        int bite=fd_clamp((t-850)/330,0,3),chew=t<850?0:(t-850)%330;
        u=glide(edge,mx+dir*5,t-100,900);
        v=glide(57,my,t,1000)-arc(t,1000,13);
        if(pet==2&&t>400&&t<1100){
            int reach=glide(mx,u,t-400,300);
            fd_stroke(p,mx,my,reach,glide(my,v,t-400,300),ink);
            fd_stroke(p,mx,my+1,reach,glide(my,v,t-400,300)+1,ink);
        }
        if(t>850&&t<1850){
            u+=dir*arc(chew,330,4);
            for(int i=0;i<3;++i)fd_rect(p,mx+dir*(3+chew*(i+1)/55),my+chew*chew/4000+i,2,2,ink);
        }
        if(n==4&&t>=1330)picnic(p,mx,my,dir,t-1330,pair,ink);
        if(t<1850){
            stamp_part(p,treasures[n],u,v,dir*2,ink,bite*2,1);return;
        }
        int a=t-1850;
        if(n==4)return;
        if(n==3){
            harvest(p,mx,my,dir,a,ink);
        }else if(n==11){
            int target=mx+dir*9;
            int inbound=glide(edge,target,a,625),outbound=glide(target,edge,a-850,490);
            int k=a<850?inbound:outbound;
            hatchling(p,k,a<850?-dir:dir,a/118,0,ink);
            if(a>460&&a<1100)stamp(p,treasures[18],k,97-(a-460)/31,1,ink);
        }else if(n==8){
            for(int i=0;i<7;++i){
                int q=a-i*86;
                if(q<0||q>=730)continue;
                int px=mx+dir*(3+q/(pair?12:46));
                int py=my-arc(q,730,12+i*4)+(114-my)*q/730;
                fd_circle(p,px,py,1+(i%3),ink);
            }
        }else if(n==28){
            int y=pet==0?69:pet==1?36:63;
            int crown=glide(37,y,a,570)-arc(a-570,370,5);
            stamp(p,treasures[30],x,crown,2,ink);
            if(a>500)burst(p,x,crown,a-500,10,ink);
        }else if(n==12||n==20){
            for(int i=0;i<9;++i){
                int q=(a+i*91)%690;
                int px=mx+dir*(4+q/(pair?8:23)),py=my-q*q/11000+fd_sin(t/4+47*i)/45;
                if(n==12)stamp(p,treasures[36],px,py,1,ink);
                else fd_circle(p,px,py,1+q/210,ink);
            }
        }else{
            /* Hot salsa. */
            for(int i=0;i<3;++i){
                int q=a-220*i;if(q<0||q>=950)continue;
                stamp(p,treasures[i==2?18:12],mx+dir*(5+q/(pair?22:90))+fd_sin(q/4+i*45)/64,
                      my-7-q/22,i?1:2,ink);
            }
        }
        return;
    }
    case BAT:case GLIDE:{
        /* Meet the incoming parabola at its low point. The dog heads it,
         * the rabbit kicks, the frog bats with its tongue after a flip. */
        bool fly=pos->trick==GLIDE;
        int hit=fly?1550:1350,a=t-hit;
        int cx=mark+dir*(pet==0?21:pet==1?23:pair?43:24);
        int cy=pet==0?80:pet==1?99:78;
        if(a<=0){
            u=glide(edge,cx,t,hit);
            v=fly?glide(54,cy,t,hit)-fd_sin(t*256/hit)/18:glide(91,cy,t,hit)-arc(t,hit,33);
        }else{
            u=glide(cx,edge,a,1750);
            if(fly)v=glide(cy,42,a,1750)-arc(a,1750,12);
            else if(a<820)v=glide(cy,111,a,820)-arc(a,820,34);
            else if(a<1370)v=111-arc(a-820,550,20);
            else v=111-arc(a-1370,380,9);
        }
        if(pet==2&&a>=-200&&a<=200){
            fd_stroke(p,x,cy,u,v,ink);fd_stroke(p,x,cy+1,u,v+1,ink);
        }
        if(a>=0&&a<400)burst(p,cx,cy,a,6,ink);
        if(fly){
            int trail=a<0?dir:-dir;
            for(int i=1;i<=4;++i)spark(p,u+trail*i*6,v+fd_sin(i*24+t/5)/64,i%2,ink);
            scale=trail*2;
        }
        break;
    }
    case BEAT:{
        if(n==14){
            /* Shake on the way in, flick it into the air before turning. */
            int a=t-2110,shake=fd_sin(t/2)/68;
            int palm=x+dir*(pair?25:21);
            u=glide(edge,palm,t,450)+dir*shake;
            v=glide(45,92,t,450)+fd_sin(t/2+64)/38-arc(t-1450,600,14);
            if(a>=0){
                u=glide(mark+dir*(pair?25:21),edge,a,1030);
                v=glide(92,66,a,1030)-arc(a,1030,37);
            }else if(t>360){
                for(int j=-1;j<=1;j+=2){
                    int r=10+(t/16)%7;
                    fd_stroke(p,u+j*r,v-6,u+j*(r+4),v-10,ink);
                    fd_stroke(p,u+j*r,v,u+j*(r+4),v,ink);
                }
            }
            scale=dir*2;
            break;
        }
        if(n==16){
            /* Bell on a short pendulum. A single leap rings it. */
            int a=t-1560,h=glide(0,48,t,600)-glide(0,53,t-2460,740);
            int swing=fd_sin(t/5)*fd_clamp(10-a/180,3,10)/256;
            u=mark+dir*(pair?17:13)+swing;v=h+16-swing*swing/36;
            fd_stroke(p,u-swing,h,u,v-4,ink);
            for(int j=0;j<3;j++)if(a>j*220&&a<j*220+665)
                fd_circle(p,u,v,(a-j*220)/18,ink);
            break;
        }
        if(n==22){
            /* The cassette unspools a ribbon, then winds it back in. */
            int a=t-590,span=pair?50:30;
            u=glide(edge,goal,t,590);v=glide(45,108,t,590);
            if(t>2540){u=glide(goal,edge,t-2540,650);v=glide(108,52,t-2540,650);}
            int length=glide(0,span,a,800)-glide(0,span,a-1260,690);
            for(int i=0;i<length;i++){
                int py=v-i*50/span+fd_sin(i*12-t/4)/37;
                fd_rect(p,u-dir*i,py,1,2,ink);
                if(i%14==12)stamp(p,treasures[6],u-dir*i,py-5,1,ink);
            }
            break;
        }
        /* The instrument lands on the downbeat. Pulses radiate from it. */
        int q=(t+400)%900;
        u=glide(edge,goal,t,500);v=glide(47,100,t,500)-arc(q,900,24);
        if(t>=500){
            int r=q/21;
            for(int i=0;i<20;++i){
                int a=i*12;
                int px=goal+fd_sin(a)*r/256;
                if((px-x)*dir>20)fd_pixel(p,px,100+fd_sin(a+64)*r/256,ink);
            }
            for(int i=0;i<4;++i){
                int a=(q+225*i)%900;
                int px=goal+dir*(a/(pair?18:54))+fd_sin(t/7+i*50)/46;
                stamp(p,treasures[(i+pet+alt)%2?6:n],px,98-a/15,1,ink);
            }
            if(n==24)for(int i=0;i<5;++i)fd_stroke(p,u,v,goal+fd_sin(t/7+i*51)/4,118,ink);
        }
        break;
    }
    case TETHER:{
        int a=t-1680;
        if(a<0){
            tether(p,far,hand,contact-pos->jump/44,t,0,0,n,ink);
            return;
        }else{
            u=glide(mark+dir*18,edge,a,1450);v=55-a/55;
            if(n==2){
                fd_stroke(p,u,v+6,u-dir*5,v+23,ink);
                stamp(p,treasures[alt?10:35],u-dir*5,v+25,1,ink);
            }else for(int i=1;i<=4;++i)stamp(p,treasures[n==23?32:18],u-dir*i*8,v+i*6,1,ink);
        }
        break;
    }
    case DIG:case HATCH:{
        int a=t-1300;
        u=glide(far,goal,t,900);v=glide(48,111,t,900)-arc(t,900,12);
        if(a<0)break;
        if(a<690){
            u+=fd_sin(t/3)/86;
            if(pos->trick==DIG){
                /* Scrape from the front paw towards the buried prize. */
                int q=a%230;
                fd_stroke(p,hand-dir*7,106,goal-dir*q/11,117,ink);
                for(int i=0;i<5;++i){
                    int b=(a+80*i)%400;
                    fd_rect(p,goal+dir*b/20,116-arc(b,400,12+i*2),2,2,ink);
                }
                v+=a/130;scale=a>=350?1:2;
            }else fd_stroke(p,goal-9,110,goal+9,108+(a/100)%4,!ink);
            break;
        }
        a-=690;
        burst(p,goal,107,a,9,ink);
        if(n==1&&alt){u=goal;v=111-arc(a,1200,45);n=17;break;}
        if(n==25){
            fd_box(p,goal-11,104,23,15,ink);fd_rect(p,goal-11,107,23,2,ink);
            fd_stroke(p,goal-11,104,goal+10,104-glide(0,15,a,320),ink);
            u=goal;v=99-glide(0,32,a,600);n=30;break;
        }
        /* A pup digs back out, or the egg hatches and follows the runner. */
        int speed=pair?19:66;
        for(int i=0;i<=(n==41?2:0);++i){
            int q=a-i*250;if(q<0)continue;
            int k=pair?goal-dir*(q/speed):goal+dir*(q/speed);
            hatchling(p,k,pair?-dir:dir,q/130,n==41?i:(pet+1+alt)%3,ink);
        }
        return;
    }
    case FETCH:{
        /* A visible hand-off above the head while turning, then carry home. */
        int turn=t-1250;
        u=glide(far,goal,t,900);v=glide(53,111,t,900);
        if(turn>0){
            int tx=n==30?x:mx,ty=n==30?(pet==1?42:my-25):my;
            if(turn<=900){
                u=glide(goal,n==30?mark:pair?mark-dir*21:tx,turn,900);
                v=glide(111,ty,turn,900)-arc(turn,900,n==30?12:pet==1?23:43);
            }else{
                u=tx;v=ty;
            }
            if(turn>620)scale=1;
        }
        break;
    }
    case THREAD:{
        /* A loose thread becomes a segmented pursuer at the far end. */
        int a=t-1460;
        u=glide(x+dir*20,goal,t,1350);v=111;
        if(a<0){
            for(int i=1;i<=5;++i)fd_pixel(p,u-dir*(8+i*3),116-i%2,ink);
            break;
        }
        u=pair?glide(goal,x+dir*29,a,500):glide(goal,edge,a,1600);
        for(int i=0;i<12;++i){
            int q=a-i*82;if(q<0)continue;
            int px=u+(pair?dir:-dir)*(10+5*i),py=113-fd_sin(q/5)/65;
            fd_rect(p,px-1,py-1,6,6,!ink);fd_rect(p,px,py,4,4,ink);
            if(!i)fd_pixel(p,px+1,py+1,!ink);
        }
        if(n==13){v=112;scale=1;}
        break;
    }
    case DIVE:{
        int a=t-1450;
        u=glide(edge,goal,t,1450);v=105-arc(t,1450,51);
        if(a>=0){
            u=glide(goal,edge,a,1650);v=110-arc(a,1650,45);
            for(int i=0;i<5;++i){
                int b=a-120*i;if(b<0||b>950)continue;
                fd_circle(p,goal+fd_sin(b/6+i*30)/24,116-b/13,1+b/330,ink);
            }
            for(int i=0;i<=(n==42?4:1);++i){
                int b=a-i*210;if(b<0)continue;
                stamp(p,treasures[i%2?26:10],glide(goal,edge,b,1500),112-arc(b,1500,26+i*9),dir,ink);
            }
        }
        scale=(a>=0?dir:-dir)*(n==42?3:2);
        break;
    }
    case LAUNCH:{
        int a=t-1300;
        if(d->encore==2&&a<0){
            int px=glide(pair?d->toss_from-off:34,goal,t,1300);
            stamp(p,treasures[d->previous_prize],px,97-arc(t,1300,50),2,ink);
        }
        u=glide(far,goal,t,1050);v=glide(46,110,t,1050);
        if(a<0)break;
        int height=glide(0,57,a*a,580*580);
        v=110-height;
        if(a<580){
            for(int i=1;i<5;++i)spark(p,u+fd_sin(t/2+i*49)/95,v+i*3,i%2,ink);
            break;
        }
        burst(p,goal,55,a-580,16,ink);
        for(int i=0;i<3;++i){
            int b=a-740-i*200;if(b<0)continue;
            int px=goal-dir*(17+i*(pair?30:10)),py=67+i%2*13;
            burst(p,px,py,b,8+i*3,ink);
            int star=d->encore==2?(i&1?n:d->previous_prize):n==36?12:n==21?32:23;
            if(b<540)stamp(p,treasures[star],px,py,1,ink);
        }
        return;
    }
    case VISIT:{
        /* A visitor steals a different bait from the path, then departs. */
        int a=t-1160;
        u=glide(edge,goal,t,1050);v=54+fd_sin(t/8)/50;
        if(a>980)u=glide(goal,edge,a-980,940);
        if(a<980){
            int h=glide(0,54,a,350);
            if(a>0){
                h-=glide(0,54,a-490,490);
                for(int i=-1;i<=1;i+=2)fd_stroke(p,u+i*3,v+8,u+i*(3+h/7),v+8+h,ink);
            }
            int y=glide(111,v+8,a-430,550);
            stamp(p,treasures[d->encore==3?d->previous_prize:pet==0?1:pet==1?3:10],goal,y,1,ink);
        }
        if(n==45||n==40)for(int i=0;i<8;++i){
            int a0=t/5+i*32;
            spark(p,u+fd_sin(a0)/12,v+fd_sin(a0+64)/16,1,ink);
        }
        if(d->encore==3){
            if(a>980)stamp(p,treasures[n],u,v+17,1,ink);
            n=29;
        }
        scale=3;break;
    }
    case GATE:{
        /* Two mouths of one portal. A snake emerges one segment at a time. */
        int a=t-900,r=gate_radius(pair,t);
        int start=gate_start(pair,dir,off);
        goal=gate_exit(pair,dir,mark,off);
        gate_ring(p,start,57,r,ink);
        gate_ring(p,goal,100,r,ink);
        if(a<0){
            int old=d->encore?d->previous_prize:n;
            gate_item(p,pair,off,dir,d->toss_from,pet,d->visit_age,t,start,old,ink);
            stamp(p,treasures[n],goal,100,1,ink);
        }else gate_snake(p,pair,start,goal,t,0,d->encore?d->previous_prize:-1,n,ink);
        return;
    }
    }
    stamp(p,treasures[n],u,v,scale,ink);
}

/* The same projected token crosses both panels, even over unrelated
 * designs. At the far end it is exchanged for the new prize. */
struct relay_point { int x,y; };
static struct relay_point relay_point(int from,int to,int t,int kind){
    int out=fd_clamp(t-550,0,900),back=fd_clamp(t-1850,0,900);
    int x=glide(from,to,out-back,900);
    int y=89-arc(out,900,kind==1?21:kind==2?32:30)
            -arc(back,900,kind==1?31:kind==2?22:32);
    return (struct relay_point){x,y};
}
/* A wider negative edge separates visitors from high-frequency textures.
 * Draw just one outline pass for either thickness. */
static void escort(uint8_t *p,int x,int y,int kind,int size,int t,int ink,int margin){
    static const uint16_t sprites[][12]={
        /* Axolotl */
        {0x2004,0x33cc,0x9ff9,0x7ffe,0x1bd8,0x7ffe,0x9e79,0x07e0,0x03c0,0x0db0,0x0240,0x0000},
        {0x0000,0x4002,0x33cc,0x1ff8,0x7ffe,0x9bd9,0x7ffe,0x3e7c,0x47e4,0x07e0,0x0240,0x0000},
        /* Bat */
        {0x0000,0x8001,0xe427,0xf66f,0xbffd,0x399c,0x2ff4,0x0db0,0x03c0,0x0240,0x0000,0x0000},
        {0x0000,0x0000,0x0420,0x0660,0x0ff0,0x399c,0x7ffe,0xf5af,0xd3cb,0x8241,0x0000,0x0000},
        /* Octopus */
        {0x03c0,0x0ff0,0x1ff8,0x1998,0x1998,0x1ff8,0x7dbe,0xcff3,0x9999,0x1248,0x324c,0x0000},
        {0x0000,0x03c0,0x0ff0,0x1ff8,0x1998,0x1998,0x1ff8,0x1db8,0x3ffc,0x6e76,0x4422,0x2244},
    };
    const uint16_t *art=sprites[(kind-1)*2+(t/160)%2];
    x-=8*size;y-=6*size;
    if(x>=68+margin||x+16*size+margin<=0)return;
    for(int pass=1;pass>=0;--pass)for(int j=0;j<12;j++){
        int edge=pass?margin:0;
        unsigned row=art[j];
        for(int i=0;row;++i,row>>=1)if(row&1)
            fd_rect(p,x+i*size-edge,y+j*size-edge,size+2*edge,size+2*edge,edge?!ink:ink);
    }
}

/* Carry the same one-pixel margin through each route, even over the
 * plasma highlights. The pinball table occupies the row above the strip. */
static void relay_spark(uint8_t *p,int x,int y,int r,int ink,bool strip){
    if(x+r+1<0||x-r-1>=68)return;
    int top=strip&&y-r<=145?145:y-r-1;
    fd_rect(p,x-r-1,y-1,2*r+3,3,!ink);
    fd_rect(p,x-1,top,3,y+r+2-top,!ink);
    spark(p,x,y,r,ink);
}
static __attribute__((noinline)) void company(uint8_t *p,const struct flan_duo *d,
                                               int x,int y,int t,int off,int ink,int margin){
    int age=t+1-d->boost.ms,first=age+d->boost.lead,count=d->escorts;
    if(d->streak==3){
        /* Three consecutive catches earn a travelling coronation. */
        for(int i=0;i<10;i++){
            int q=(t+i*271)%1480;
            if(q>t||q>1080)continue;
            int k=(i*53+17+q/62)%136-off;
            relay_spark(p,k,51+q/14,q<200||q>850?1:2,ink,false);
        }
        /* Move alongside a high toss to clear the caption and the prize. */
        int slide=fd_clamp((73-y)*2,0,17);
        if(t<2900)stamp_part(p,treasures[30],x+slide,glide(56,fd_clamp(y-16,56,76),t,460),t<460?1:2,ink,0,margin);
    }
    if(!count||first<=0||t>=3080)return;
    /* Let the first guest finish its drop, open the pair on the second
     * tap and bring them back together before the large pose. */
    int large=count==3&&age>=230&&t<2840;
    int h=glide(y,107+fd_sin(t/5)/86,first,310);
    if(t>=2940){relay_spark(p,x,h,1+(3080-t)/48,ink,false);return;}
    int spread=count>=2?glide(0,10,age+d->boost.second,260):0;
    if(count==3){
        spread=glide(spread,0,age,230);
        h-=glide(0,3,age,230)-glide(0,3,t-2790,150);
    }else spread=glide(spread,0,t-2650,280);
    if(first<320){
        for(int i=0;i<5;++i){
            int a=51*i+t/8,r=3+first/19;
            relay_spark(p,x+fd_sin(a)*r/256,h+fd_sin(a+64)*r/256,1,ink,false);
        }
    }
    for(int i=0;i<d->boost.sparks;i++){
        int a=85*i+t/6;
        relay_spark(p,x+fd_sin(a)*20/256,h+fd_sin(a+64)*14/256,1,ink,false);
    }
    for(int i=0;i<(spread?2:1);++i)
        escort(p,x+(i?-spread:spread),h+i*spread*fd_sin(t/3)/800,d->relay,1+large,t+97*i,ink,margin);
}
/* Use this projection for the prize, the eyes tracking it and a catch
 * before the return arc finishes. The incoming guest precedes this one. */
static struct relay_point in_flight(const struct flan_duo *d,int from,int to,int t){
    if(d->catch_age&&t<550)
        return relay_point(from,to,d->catch_age+t,d->relay==1?3:d->relay-1);
    struct relay_point a=relay_point(from,to,t,d->relay);
    if(d->relay==3)a.y-=arc(t-1450,400,27);
    return a;
}
/* Both halves choose the same route from the two design IDs already on
 * the link. Keep the normal arc for open scenes. Instruments and faces
 * may leave room above or below. Dense consoles have just the bottom strip. */
enum route_height { LANE_OPEN, LANE_LOW, LANE_STRIP, LANE_SKY, LANE_SURFACE, LANE_KEYS };
static int lane_for(int a,int b){
    bool low=false,caption=false,high=false;
    for(int j=0;j<2;++j){
        int id=j?b:a;
        if(id==FLAN_MAGI||id==FLAN_HEAT||flan_design_is_game(id))return LANE_STRIP;
        low|=id==FLAN_TOPO||id==FLAN_PLASMA||id==FLAN_SEESAW||
             id==FLAN_NUTRIA||flan_design_is_otter(id);
        high|=id==FLAN_EYES||id==FLAN_RIDE||id==FLAN_ABYSS||flan_design_is_pet(id);
        caption|=id==FLAN_EYES||id==FLAN_RIDE||id==FLAN_FIELD||id==FLAN_SONAR||
                 id==FLAN_LIFE||id==FLAN_BONGO||flan_design_is_pet(id);
    }
    if(low)return caption?LANE_STRIP:LANE_LOW;
    if(high){
        if(a==FLAN_BONGO||b==FLAN_BONGO||a==FLAN_SOLID||b==FLAN_SOLID)return LANE_STRIP;
        return a==FLAN_AQUARIUM||b==FLAN_AQUARIUM?LANE_SURFACE:LANE_SKY;
    }
    if(a==FLAN_BONGO||b==FLAN_BONGO)return LANE_KEYS;
    return LANE_OPEN;
}
static int relay_lane(const struct flan_input *s){
    return lane_for(s->design,s->shared==1&&s->link?s->sync.peer_design:s->design);
}
struct relay_path { int from,to,lane; };
enum { BUNNY_WEST=66, BUNNY_EAST=136-BUNNY_WEST };
static struct relay_path relay_path(const struct flan_input *s,int dir){
    int lane=relay_lane(s),from=68-dir*17,to=68+dir*(s->shared==2?34:17);
    int left=s->side&&s->shared==1&&s->link?s->sync.peer_design:s->design;
    if(s->design==FLAN_BUNNY&&s->shared==2){
        /* Allow for both ears when the runner turns under the comet. */
        from=dir>0?BUNNY_WEST:BUNNY_EAST;
        to=68+dir*42;
    }
    if((lane==LANE_SKY||lane==LANE_SURFACE)&&s->shared!=2){
        /* A local bunny turns its long ears towards the seam. Keep the
         * returning prize and its companions on the open side of the ears. */
        int right=!s->side&&s->shared==1&&s->link?s->sync.peer_design:s->design;
        int a=left==FLAN_BUNNY?BUNNY_WEST:56,b=right==FLAN_BUNNY?BUNNY_EAST:80;
        from=dir>0?a:b;to=dir>0?b:a;
    }
    if(lane==LANE_STRIP&&left!=FLAN_MAGI&&left!=FLAN_TOPO){
        /* Keep the token beside the left layer chip, even on its return. */
        if(dir>0)from=60;else to=60;
    }
    return (struct relay_path){from,to,lane};
}
static int relay_y(int y,int lane){
    if(lane==LANE_KEYS)return 93-(89-y)/6;
    if(lane==LANE_SKY)return 46-(89-y)/4;
    if(lane==LANE_SURFACE)return 50-(89-y)/6;
    return lane==LANE_STRIP?153-(89-y)/12:lane==LANE_LOW?131-(89-y)*3/8:y;
}
/* Keep the thinner rim visible as it crosses a bright disc or facade. */
static void portal(uint8_t *p,int x,int y,int r,int ink){
    if(x+r+1<0||x-r-1>=68)return;
    fd_circle(p,x,y,r+1,!ink);
    if(r>1)fd_circle(p,x,y,r-1,!ink);
    fd_circle(p,x,y,r,ink);
}
/* Keep the receiving marks visible against bright artwork. Leave room
 * for the eight-pixel prize and its outline when the jaws close. */
static void catch_marks(uint8_t *p,int x,int y,int t,int ink){
    if(t<(int)FLAN_CATCH_MS)return;
    int r=glide(14,8,t-FLAN_CATCH_MS,400);
    for(int i=-1;i<=1;i+=2){
        int k=x+i*r,a=k-(i>0?3:0);
        fd_rect(p,k-1,y-5,3,11,!ink);
        for(int j=-1;j<=1;j+=2)fd_rect(p,a-1,y+j*4-1,6,3,!ink);
        fd_rect(p,k,y-4,1,9,ink);
        for(int j=-1;j<=1;j+=2)fd_rect(p,a,y+j*4,4,1,ink);
    }
}
static __attribute__((noinline)) void compact_relay(uint8_t *p,const struct flan_duo *d,
    int t,int from,int to,int off,int lane,int ink,struct relay_point token,int prize,int margin){
    int dir=to>from?1:-1,shift=t<550?token.x-from:0;
    int x=token.x-off,y=relay_y(token.y,lane);
    /* Sizes and centres of the portal, sparks, saucer, companions and
     * crown. The aquarium leaves only rows 39..55 below its readout. */
    static const struct clearance {
        uint8_t start,radius,trail,burst,ship,beam,crew,star,crown;
    } routes[]={
        [LANE_LOW]    ={9,10,18,16,117,12,136,112,115},
        [LANE_STRIP]  ={5, 5, 5, 5,150, 0,152,146,151},
        [LANE_SKY]    ={7, 8,12,12, 37, 6, 49, 34, 38},
        [LANE_SURFACE]={5, 5, 8, 8, 44, 3, 49, 41, 44},
        [LANE_KEYS]   ={7, 8,11,11, 84, 8, 98, 78, 80}
    };
    const struct clearance *c=routes+lane;
    bool strip=lane==LANE_STRIP,small=strip||lane==LANE_SURFACE;
    int base=relay_y(89,lane),scale=small||t<710||t>2580?1:2;
    /* A bunny can turn on either side while the first gate closes.
     * Let its ears clear the second rim before opening it. */
    int opening=t;
    if((from==BUNNY_WEST||to==BUNNY_WEST||from==BUNNY_EAST||to==BUNNY_EAST)&&
       gate_closing(d,0)){
        if(gate_closing(d,t))return;
        opening=(t-GATE_FOLD_MS)*3;
    }
    /* Energy enters the portal, a comet sheds stars, a saucer takes
     * the prize aboard. Every trail uses the position at release. */
    if(t<550&&(!d->catch_age||d->catch_age+t>=2750))
        portal(p,x,base,glide(1,c->start,opening,380),ink);
    int end=to-off;
    if(d->relay==1){
        int radius=c->radius;
        int r=glide(0,radius,t-540,670)-glide(0,radius,t-2050,600);
        if(r>0)portal(p,end,base,r,ink);
        for(int j=6;j>0;j--){
            int at=t-j*76;
            if(at<550||at>=2750)continue;
            struct relay_point past=in_flight(d,from,to,at);
            int u=past.x-off,v=relay_y(past.y,lane);
            fd_rect(p,u-2,v-2,5,5,!ink);fd_rect(p,u-1,v-1,3,3,ink);
        }
    }else if(d->relay==2){
        for(int j=0;j<5;j++){
            int at=t-640-90*j;
            if(at<0||at>2200)continue;
            int u=glide(from,to,at,900)-off+glide(0,from-to,at-1300,900);
            relay_spark(p,u,base-fd_clamp(arc(at%1100,1100,c->trail)-j,0,18),1,ink,strip);
        }
        if(t>1400&&t<2130)for(int i=-1;i<=1;i+=2)
            relay_spark(p,end+i*glide(6,18,t-1400,730),base-arc(t-1400,730,c->burst),2,ink,strip);
    }else if(t>300&&t<2930){
        /* Enter from the clear side, even when the prize crosses towards
         * a bunny. Start and finish with the entire saucer out of frame. */
        int heading=to==BUNNY_WEST||to==BUNNY_EAST?-dir:dir;
        int approach=heading>0?146-to:to+10;
        int ship=end+heading*(glide(approach,0,t-300,850)+glide(0,approach,t-2070,860));
        int h=c->ship+(small?0:fd_sin(t/7)/130);
        if(!strip&&t>=1120&&t<2060)
            for(int i=-1;i<=1;i+=2)fd_stroke(p,end+3*i,h+4,end+6*i,h+4+arc(t-1120,940,c->beam),ink);
        stamp_part(p,treasures[29],ship,h,small?1:2,ink,0,margin);
    }
    if(d->escorts&&t<2950){
        int age=t+1-d->boost.ms;
        for(int i=0;i<(d->escorts>=2?2:1);++i){
            int elapsed=age+(i?d->boost.second:d->boost.lead);
            if(elapsed<=0)continue;
            int spread=glide(0,strip?13:18,elapsed,380);
            spread=glide(spread,0,t-2680,260);
            int at=token.x+(i?spread:-spread);
            if(lane==LANE_SKY||lane==LANE_SURFACE){
                if((from==BUNNY_WEST||to==BUNNY_WEST)&&at<54+shift)at=54+shift;
                if((from==BUNNY_EAST||to==BUNNY_EAST)&&at>82+shift)at=82+shift;
            }
            /* Twelve rows leave a single pixel above the gills before
             * the bottom rail of the pinball table at row 144. */
            if(t>=2800)relay_spark(p,at-off,c->crew,1+(2950-t)/58,ink,strip);
            else escort(p,at-off,c->crew,d->relay,1,t+i*97,ink,strip?1:margin);
        }
        if(d->escorts==3&&age>0){
            relay_spark(p,x,c->star,1,ink,strip);
            for(int i=0;i<d->boost.sparks;i++)
                relay_spark(p,x+(i&1?-1:1)*(5+3*i+(t/125)%3),c->star,1,ink,strip);
        }
    }
    if(d->streak==3&&t<2850)
        stamp_part(p,treasures[30],x+dir*(strip?10:12),c->crown,1,ink,0,margin);
    catch_marks(p,from-off,base,t,ink);
    if((opening>220||d->catch_age)&&t<2930)stamp_part(p,treasures[prize],x,y,scale,ink,0,strip?2:margin);
}
static __attribute__((noinline)) void relay_frame(uint8_t *p,const struct flan_input *s,
                                                  const struct flan_duo *d,uint32_t now){
    int t=(int)(now-d->toss_ms),kind=d->relay,ink=s->dark;
    int dir=d->toss_from<68?1:-1,off=flan_world_x(s->side);
    struct relay_path path=relay_path(s,dir);
    int from=path.from,to=path.to,lane=path.lane;
    int dest=to-off,age=t-1450;
    struct relay_point token=in_flight(d,from,to,t);
    /* A shared bunny can still be walking back from the middle.
     * Keep the departure over the same shoulder on the way home. */
    if(s->design==FLAN_BUNNY&&s->shared==2&&t<550&&!d->catch_age)
        token.x+=flan_duo_pet(d,now).x-flan_world_center(dir<0);
    int u=token.x-off,v=token.y,prize=age<200?d->previous_prize:d->prize;
    /* Release bubbles at the actual point of passage. Once released they
     * rise independently, even after the prize leaves this panel. */
    if((lane==LANE_OPEN||lane==LANE_SKY||lane==LANE_SURFACE)&&
       (s->design==FLAN_AQUARIUM||s->design==FLAN_ABYSS||s->design==FLAN_PARADISE)){
        for(int i=0;i<10;++i){
            int then=700+i*185,q=t-then;
            if(q<0||q>700)continue;
            struct relay_point b=in_flight(d,from,to,then);
            int k=b.x-off+fd_sin(q/7+i*36)/49,y=relay_y(b.y,lane)-q/19;
            if(b.x-off>=0&&b.x-off<68&&y>(lane==LANE_SURFACE?40:32))
                fd_circle(p,k,y,1+q/310,ink);
        }
    }
    int margin=(s->design==FLAN_FOREST||s->design==FLAN_FRACTALS||s->design==FLAN_RIDE||
                s->design==FLAN_FIELD||s->design==FLAN_PLASMA||s->design==FLAN_CANALS||
                s->design==FLAN_ALLEY||s->design==FLAN_ALLEY_MX||s->design==FLAN_BONGO)?2:1;
    if(lane!=LANE_OPEN){compact_relay(p,d,t,from,to,off,lane,ink,token,prize,margin);return;}
    if(t<550){
        int size=glide(1,9,t,380);
        if(!d->catch_age||t+d->catch_age>=2750)portal(p,from-off,89,size,ink);
        if(d->catch_age||t>220)stamp_part(p,treasures[prize],u,v,d->catch_age&&t+d->catch_age<=2580?2:1,ink,0,margin);
    }
    /* An independent guest at the far end telegraphs the catch. */
    if(kind==1){
        int r=glide(0,13,t-550,620)-glide(0,13,t-2050,600);
        if(r>0){
            portal(p,dest,89,r,ink);
            if(r>4)portal(p,dest,89,r-4,ink);
        }
        /* Segments follow the actual flight path through the bezel. */
        for(int i=8;i>0;--i){
            int past=t-i*73;
            if(!((past>=550&&past<1450)||(past>=1850&&past<2750)))continue;
            struct relay_point a=relay_point(from,to,past,kind);
            fd_rect(p,a.x-off-3,a.y-3,6,6,!ink);
            fd_rect(p,a.x-off-2,a.y-2,4,4,ink);
            if(i==1)fd_pixel(p,a.x-off,a.y-1,!ink);
        }
    }else if(kind==2){
        for(int i=1;i<=6;++i){
            int past=t-i*52;
            if(past<550||past>2750)continue;
            struct relay_point a=relay_point(from,to,past,kind);
            relay_spark(p,a.x-off,a.y+i/2,i<3?2:1,ink,false);
        }
        if(age<0&&t>450){
            int y=glide(54,89,t-450,1000);
            stamp_part(p,treasures[32],dest,y,1,ink,0,margin);
        }
        burst(p,dest,89,age,13,ink);
        burst(p,dest+dir*14,70,age-260,9,ink);
        burst(p,from-off,84,t-2680,10,ink);
    }else{
        int approach=dir>0?150-to:to+14;
        int ship=dest+dir*(glide(approach,0,t-300,850)+glide(0,approach,t-2070,900));
        int y=63+fd_sin(t/7)/77;
        if(t>=1120&&t<2060){
            int depth=glide(0,18,t-1120,330)-glide(0,18,t-1850,210);
            for(int i=-1;i<=1;i+=2)fd_stroke(p,dest+i*3,y+8,dest+i*(3+depth/4),y+8+depth,ink);
        }
        stamp_part(p,treasures[29],ship,y,3,ink,0,margin);
    }
    if(d->escorts||d->streak==3)company(p,d,u,v,t,off,ink,margin);
    catch_marks(p,from-off,89,t,ink);
    if(t>=550&&t<2930){
        int scale=(t<710||t>2580||(age>=0&&age<400))?1:2;
        stamp_part(p,treasures[prize],u,v,scale,ink,0,margin);
    }
    if(t>=2750){
        int a=t-2750;
        for(int i=-1;i<=1;i+=2)relay_spark(p,u+i*(5+a/26),v-a/14,1,ink,false);
    }
}

/* When a catch starts another relay, let the last guest complete its
 * return. Until landing, the incoming prize is the only one on screen.
 * Recompute the tail from the existing clock without another radio event. */
static __attribute__((noinline)) void relay_draw(uint8_t *p,const struct flan_input *s,
                                                 const struct flan_duo *d,uint32_t now){
    unsigned age=now-d->toss_ms,returning=d->catch_age+age;
    /* Clear the last sparks before the next departure, even for a
     * catch at 2350 ms. Keep the original trajectory up to landing. */
    if(d->catch_age&&d->catch_age<2500&&returning>2750)
        returning+=fd_clamp(returning-2750,0,2500-d->catch_age);
    if(d->catch_age&&returning<FLAN_SURPRISE_MS){
        struct flan_duo old=*d;
        old.toss_ms-=d->catch_age;
        old.toss_from=d->previous_from;
        old.prize=d->previous_prize;
        old.relay=d->relay==1?3:d->relay-1;
        old.streak=d->prior_streak;
        old.escorts=d->prior_escorts;
        old.boost=d->prior;
        old.first_age=old.visit_age=0;
        old.catch_age=0;
        relay_frame(p,s,&old,old.toss_ms+returning);
        if(!age||returning<2750)return;
    }
    relay_frame(p,s,d,now);
}

/* A single axial body and two pairs of wings. Negative space between
 * the antennae and wing tips stays open even against the canopy. */
static void butterfly(uint8_t *p,int x,int y,int fold,int ink){
    static const uint16_t pose[3][12]={
        {0x0220,0x7147,0x788f,0x6c9b,0x3ffe,0x3dde,0x1ffc,0x07f0,0x1ebc,0x1aac,0x1ebc,0x0c18},
        {0x0220,0x194c,0x1c9c,0x16b4,0x1ffc,0x0ff8,0x0ff8,0x03e0,0x0eb8,0x0aa8,0x0eb8,0x0410},
        {0x0220,0x0550,0x0490,0x06b0,0x07f0,0x07f0,0x03e0,0x03e0,0x02a0,0x02a0,0x02a0,0x0000}};
    /* Horizontal extent of the two-pixel halo. Paint each pixel once. */
    static const int8_t radius[3][16]={
        {4,9,9,9,9,9,9,9,8,8,7,7,7,7,7,6},
        {4,7,7,7,7,7,7,7,7,6,6,6,6,6,6,5},
        {4,5,5,5,5,5,5,5,5,5,4,4,4,4,4,-1}};
    if(x<-9||x>76)return;
    for(int j=0;j<16;++j){
        int r=radius[fold][j];
        unsigned row=j>=2&&j<14?(unsigned)pose[fold][j-2]<<2:0;
        for(int i=-r;i<=r;++i)if(j!=15||i)
            fd_pixel(p,x+i,y+j-8,(row&(1u<<(9+i)))?ink:!ink);
    }
}

/* Scene-specific effects are composited before the header and key chips.
 * No writes to the simulation, controls, power readings, heat map or scores. */
static inline void scene_effect(uint8_t *p,const struct flan_input *s,int n,int t){
    int id=s->design,ink=s->dark;
    int off=s->shared==2?flan_world_x(s->side):0,w=s->shared==2?136:68;
    /* A formation leaves by its last member. Use world space on the two
     * panels, including the instant one actor straddles the bezel. */
    int tail=15;
    switch(id){
    case FLAN_LIFE:tail=72;break;
    case FLAN_BONGO:tail=56;break;
    case FLAN_FOREST:tail=64;break;
    case FLAN_SNAKE:tail=50;break;
    case FLAN_FIELD:case FLAN_ORBIT:case FLAN_CITY:tail=52;break;
    case FLAN_RIDE:tail=34;break;
    case FLAN_ALLEY:case FLAN_EXPRESS:tail=28;break;
    case FLAN_NUTRIA:case FLAN_OTTER:case FLAN_OTTER_PORTRAIT:case FLAN_OTTER_FAMILY:tail=23;break;
    }
    int life=fd_clamp(t<1600?t:3200-t,0,480);
    int x=t*(w+tail+22)/3200-off-22;
    int hand=n&1?1:-1,beat=t/135;
    if(flan_design_is_game(id)){
        /* A tiny encore below the playing field, including paused games. */
        int u=hand>0?x:w-1-2*off-x;
        /* Leave the band alone outside the passing effect. */
        if(id==FLAN_SNAKE){
            /* Aim outside the widest locked ticket. In a panorama both
             * sides must agree on the bite, even under opposite polarity. */
            int food=w==136?(hand>0?93:63)-off:s->side?34+hand*9:34+hand*29;
            int ate=hand*(u-food)>=-2;
            for(int i=0;i<5+n%5+3*ate;++i)
                fd_rect(p,u-hand*4*i,151+fd_sin(t/7-i*22)/76,3,3,ink);
            if(!ate)stamp_part(p,treasures[n],food,152,1,ink,8-fd_clamp(t/42,0,8),1);
        }else{
            /* Eight tempos, three launch phases, either sideline. */
            int period=530+(n/2%8)*58,delay=(n/16)*period/3,phase=(t+delay)%period;
            int v=155-arc(phase,period,id==FLAN_PONG?7:6);
            fd_circle(p,u,v,2,ink);
            if(id==FLAN_PONG){
                int shift=hand*fd_sin(phase*256/period)*4/256;
                fd_rect(p,u+shift-5,158,11,2,ink);
            }
            else for(int i=0;i<w;i+=8){
                int when=(hand>0?i+25:w+18-i)*3200/(w+tail+22);
                int height=fd_clamp((life-36*(i/8%5))/90,0,3);
                if(height&&(t<when||arc((when+delay)%period,period,6)<5))fd_rect(p,i-off,146,6,height,ink);
            }
        }
        return;
    }
    /* The falling object on the beam retains the exact shared icon. */
    if(id!=FLAN_SEESAW&&id!=FLAN_CANALS&&id!=FLAN_PARADISE)n=flan_visit(id,n);
    hand=n&1?1:-1;
    switch(id){
    case FLAN_EYES:case FLAN_SOLID:case FLAN_FRACTALS:return;
    case FLAN_MAGI:
        for(int k=0;k<8;++k){
            int bar=n&1?7-k:k;
            int phase=beat*(5+n/16*3)+bar*(13+(n/2)%8*4)+n*23;
            int h=(7+fd_sin(phase)*6/256)*life/480;
            fd_rect(p,3+k*8,158-h,5,h,ink);
        }
        break;
    case FLAN_FIELD:case FLAN_ORBIT:case FLAN_CITY:{
        int variant=n/3,dir=variant&1?-1:1;
        int front=dir>0?x:w-1-2*off-x,lane=variant/2;
        if(n%3==0){
            int size=2+lane%3;
            for(int i=0;i<size;++i){
                int u=front-dir*i*12,v=42+lane*4+i*10+(x+off+22)/4;
                fd_stroke(p,u,v,u-dir*(8+lane),v-4,ink);fd_rect(p,u,v,3,3,ink);
            }
        }else if(n%3==1){
            int v=70+lane*4-arc(t,3200,16+3*lane);
            stamp(p,treasures[37],front,v,2*dir,ink);
            for(int i=0;i<3;++i){
                int a=t/(4+lane)+i*85;
                spark(p,front+fd_sin(a)/14,v+fd_sin(a+64)/20,1,ink);
            }
        }else{
            int v=105-t/(48+lane*3);
            stamp(p,treasures[21],front,v,2*dir,ink);
            for(int i=0;i<6;++i)spark(p,front-dir*(9+i*4),v+3+i*2,(i+beat)%2,ink);
        }
        break;
    }
    case FLAN_LIFE:{
        /* Mirror the cells with their path. Leave the actual world untouched. */
        static const uint8_t glider[4][3]={{2,4,7},{5,6,2},{4,5,6},{1,6,3}};
        int lane=n/6,sign=n&1?-1:1,count=3+n/2%3;
        for(int k=0;k<count;++k){
            int step=x+off-13*k,u=(sign>0?step:w-1-step)-off;
            int v=57+lane*8+fd_sin(t/(7+lane)-k*30)*12/256;
            if(!k||k==count-1)stamp(p,treasures[k?35:18],u,v,1,ink);
            else for(int j=0;j<3;++j)for(int i=0;i<3;++i){
                int lit=glider[(beat+k)&3][j]&(1<<i);
                fd_rect(p,u+sign*2*(i-1),v+2*(j-1),2,2,lit?ink:!ink);
            }
        }
        break;
    }
    case FLAN_SONAR:case FLAN_TOPO:
        /* Stagger outgoing pings. Split a fading ring into shorter arcs,
         * without restarting the outer circle in the centre. */
        for(int k=0;k<3;++k){
            int age=t-k*540,center=16+n%35,level=75+n%21;
            if(id==FLAN_TOPO)level=119+n%15;
            if(age<60||age>=2000)continue;
            int r=age/41;
            if(age<1100)fd_circle(p,center,level,r,ink);
            else for(int a=0;a<256;a+=2){
                if((a+k*7)%32>=(2000-age)*32/900)continue;
                fd_pixel(p,center+fd_sin(a)*r/256,level+fd_sin(a+64)*r/256,ink);
            }
        }
        break;
    case FLAN_HEAT:
        for(int k=0;k<8;++k){
            int strength=fd_clamp((life-k*30)/80,0,3);
            int wave=fd_sin(beat*20+k*18+n*5);
            int h=s->shared==2?96+wave/128:151+wave/64;
            if(strength){
                fd_rect(p,2+k*8,h-1,6,strength+2,!ink);
                fd_rect(p,3+k*8,h,4,strength,ink);
            }
        }
        break;
    case FLAN_SEESAW:
        /* Clear the full-size heaps. Compact pans leave more room,
         * but the L and R labels need the lower arc. */
        stamp(p,treasures[n],x,(w==136?80:103)-fd_sin((x+off+15)*128/(w+30))*(w==136?13:28)/256,2,ink);break;
    case FLAN_BONGO:
        for(int i=0;i<4;++i){
            /* Alternate notes and balls by position in the train, never by panel. */
            int v=92+fd_sin(t/6+n*11-i*43)/38;
            stamp_part(p,treasures[(n+i)%2?0:6],x-i*16,v,1,ink,0,2);
        }
        break;
    /* Coastal fish are drawn behind the scenery in panoramas.c. */
    case FLAN_CANALS:case FLAN_PARADISE:break;
    case FLAN_ABYSS:case FLAN_AQUARIUM:case FLAN_NUTRIA:
    case FLAN_OTTER:case FLAN_OTTER_PORTRAIT:case FLAN_OTTER_FAMILY:
        if(flan_design_is_otter(id)||id==FLAN_NUTRIA){
            /* Follow the current with the bubble wake behind the visitor. */
            static const uint8_t gift[]={10,18,32,26};
            int u=hand>0?x:w-1-2*off-x,depth=(id==FLAN_OTTER_FAMILY?138:132)+fd_sin(t/6+n*11)/80;
            if((n&3)==1)beating_heart(p,u,depth,t,ink);
            else stamp_part(p,treasures[gift[n&3]],u,depth,hand*(1+(n&3)/2),ink,0,2);
            for(int i=0;i<3;++i)fd_circle(p,u-hand*(10+i*5),depth-3-i*4,1+i%2,ink);
        }else if(n%3==0){
            int drift=(w==68?12:43)*(t-1600)/1600;
            int j=w/2-off+hand*drift+fd_sin(t/11+n*13)/20;
            int surface=176-t*216/3200;
            stamp(p,treasures[id==FLAN_ABYSS?42:26],j,surface,2,ink);
            for(int i=0;i<4;++i)fd_circle(p,j+fd_sin(t/6+i*28)/25,surface+9+i*7,i%3+1,ink);
        }else{
            int count=n%3==1?3:5;
            int lead=t*(w+count*13+21)/3200-10;
            for(int i=0;i<count;++i){
                int u=lead-13*i;
                int lane=n/6;
                int sway=fd_sin(t/(6+lane)-i*28);
                int v=id==FLAN_ABYSS?124+lane/2+sway/37+i*2:64+lane*6+sway/18+i*4;
                stamp(p,treasures[!i&&n%3==2?34:10],(hand>0?u:w-1-u)-off,v,i?hand:2*hand,ink);
            }
        }
        break;
    case FLAN_PLASMA:
        for(int i=0;i<5;++i){
            int a=hand*t/6+i*51+n*13,r=(3+n%8)*life/480;
            if(r)fd_circle(p,34+fd_sin(a)/12,85+fd_sin(a+64)/7,r,ink);
        }
        break;
    case FLAN_FOREST:
        /* Open, half and folded wings share a body. Keep the bank
         * shallow enough to follow the silhouette at eight frames/s. */
        for(int i=0;i<3+n%3;++i){
            static const uint8_t wings[3][8]={
                {36,219,255,189,126,60,102,66},
                {66,102,126,90,60,126,102,36},
                {36,60,60,60,24,60,36,0}};
            int lead=x+off-14*i,u=(hand>0?lead:w-1-lead)-off;
            int v=70+fd_sin(t/(11+n/12)-i*41+n*11)/16;
            int fold=abs((beat+i)%4-2);
            if((n&2)&&i){
                int r=1+(beat+i)%2;
                fd_rect(p,u-3,v-3,7,7,!ink);spark(p,u,v,r,ink);
            }else if(i)stamp_part(p,wings[fold],u,v,1,ink,0,2);
            else butterfly(p,u,v,fold,ink);
        }
        break;
    case FLAN_ALLEY:case FLAN_RIDE:case FLAN_EXPRESS:
        /* Flight stays above the road. Vary the wind, payload and climb. */
        if(n%3==0){
            int dir=(n/3)&1?1:-1,u=dir>0?x:w-1-2*off-x;
            int v=93-t/(55+n/6*4)+fd_sin(t/9+n*7)/74;
            int sway=fd_sin(t/8+n*19)/38;
            if(id==FLAN_RIDE){
                v=74-t/(99+n/6*5)+fd_sin(t/9+n*7)/90;
                for(int j=-1;j<=1;j+=2)fd_stroke(p,u+j,v+6,u+j+sway,v+19,!ink);
            }
            stamp_part(p,treasures[2],u,v,2,ink,0,id==FLAN_RIDE?2:1);
            fd_stroke(p,u,v+6,u+sway,v+19,ink);
            stamp_part(p,treasures[id==FLAN_EXPRESS?20:18],u+sway,v+21,1,ink,0,id==FLAN_RIDE?2:1);
        }else if(n%3==1){
            for(int i=-2;i<=2;++i){
                int a=i<0?-i:i,u=x-a*10,v=56+i*8+fd_sin(t/8-a*24+n*5)/46;
                if(id==FLAN_RIDE){
                    /* The fine chevron disappears into the contour bands. */
                    static const uint8_t bird[3][8]={
                        {0,192,96,51,30,8,0,0},{0,0,0,227,62,8,0,0},{0,0,0,3,30,56,96,0}
                    };
                    int phase=fd_sin(t/3-a*18);
                    stamp_part(p,bird[1+(phase>=120)-(phase<=-120)],u-3*a,v+i,a?1:2,ink,0,2);
                    continue;
                }
                int flap=v-1+fd_sin(t/3-a*18)/75;
                for(int j=-1;j<=1;j+=2){
                    fd_stroke(p,u,v-1,u+j*4,flap-1,!ink);
                    fd_stroke(p,u,v+1,u+j*4,flap+1,!ink);
                    fd_stroke(p,u,v,u+j*4,flap,ink);
                }
            }
        }else{
            int dir=(n/3)&1?1:-1,u=dir>0?x:w-1-2*off-x;
            int height=23+n/6*4,base=89+n/6;
            stamp_part(p,treasures[5],u,base-arc(t,3200,height),2*dir,ink,0,id==FLAN_RIDE?2:1);
            for(int i=1;i<5;++i)fd_pixel(p,u-dir*i*4,base-arc(t-i*85,3200,height),ink);
        }
        break;
    }
    /* Legendary crossovers travel through the shared coordinate system. */
    if(n>=32){
        int wave=fd_sin(t/14),lane=lane_for(id,id);
        int h=lane==LANE_STRIP?152+wave/128:lane==LANE_LOW?124+wave/40:id==FLAN_BONGO?88+wave/41:
              id==FLAN_ABYSS?42+wave/64:46+wave/20;
        stamp(p,treasures[n>=40?42:29],w+14-off-t*(w+30)/3200,h,lane==LANE_STRIP?1:2,ink);
    }
}
