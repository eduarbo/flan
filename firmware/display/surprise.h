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
static void stamp_part(uint8_t *p,const uint8_t *bits,int x,int y,int scale,int ink,int bitten){
    bool mirror=scale<0;
    if(mirror)scale=-scale;
    x-=4*scale;y-=4*scale;
    if(x>=68||x+8*scale<0)return;
    for(int border=1;border>=0;--border)for(int j=0;j<8;++j)for(int i=0;i<8;++i)
        if(i>=bitten&&(bits[j]&(128>>i)))fd_rect(p,x+(mirror?7-i:i)*scale-border,y+j*scale-border,scale+2*border,scale+2*border,border?!ink:ink);
}
static void stamp(uint8_t *p,const uint8_t *bits,int x,int y,int scale,int ink){
    stamp_part(p,bits,x,y,scale,ink,0);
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
            stamp_part(p,treasures[n],u,v,dir*2,ink,bite*2);return;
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
        u=glide(far,hand,t,1250)+fd_sin(t/8)/45;
        v=glide(104,52,t,1350)+fd_sin(t/5)/57;
        if(a<0){
            int k=glide(u,hand,t,600);
            fd_stroke(p,u,v+6,k,glide(v+6,contact,t,600)-pos->jump/44,ink);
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
        int a=t-900,r=glide(1,13,t,900)-glide(0,13,t-2700,500);
        int start=pair?(dir>0?20:115)-off:goal;
        for(int i=-1;i<=1;i+=2){
            int px=i<0?start:goal,py=i<0?57:100;
            fd_circle(p,px,py,r,ink);
            if(r>=5)fd_circle(p,px,py,r-3,ink);
            if(a<0)stamp(p,treasures[d->encore&&i<0?d->previous_prize:n],px,py,1,ink);
        }
        for(int i=0;i<16;++i){
            int q=a-i*74;if(q<0||q>=1250)continue;
            int px=glide(start,goal,q,1250)+fd_sin(q/6)/22,py=glide(57,100,q,1250);
            fd_rect(p,px-1,py-1,7,7,!ink);fd_rect(p,px,py,5,5,ink);
            if(!i){
                fd_pixel(p,px+2,py+1,!ink);
                if(d->encore)stamp(p,treasures[q<625?d->previous_prize:n],px+dir*5,py-5,1,ink);
            }
        }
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
    int y=89-arc(out,900,kind==1?21:kind==2?43:30)
            -arc(back,900,kind==1?38:kind==2?22:32);
    return (struct relay_point){x,y};
}
/* Two frames per visitor. At 16 pixels wide a one-pixel negative edge
 * keeps the silhouettes legible over foliage, stars and inverse themes. */
static void escort(uint8_t *p,int x,int y,int kind,int size,int t,int ink){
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
    if(x>68||x+16*size<0)return;
    for(int edge=1;edge>=0;--edge)for(int j=0;j<12;j++){
        unsigned row=art[j];
        for(int i=0;row;++i,row>>=1)if(row&1)
            fd_rect(p,x+i*size-edge,y+j*size-edge,size+2*edge,size+2*edge,edge?!ink:ink);
    }
}

static __attribute__((noinline)) void company(uint8_t *p,const struct flan_duo *d,
                                               int x,int y,int t,int off,int ink){
    int age=t+1-d->boost_ms,count=d->escorts;
    if(d->streak==3){
        /* Three consecutive catches earn a travelling coronation. */
        for(int i=0;i<10;i++){
            int q=(t+i*271)%1480;
            if(q>t||q>1080)continue;
            int k=(i*53+17+q/62)%136-off;
            spark(p,k,31+q/11,q<200||q>850?1:2,ink);
        }
        if(t<2900)stamp(p,treasures[30],x,glide(39,fd_clamp(y-15,38,76),t,460),t<460?1:2,ink);
    }
    if(!count||age<0||t>=3080)return;
    int large=count==3&&age>=160&&t<2840;
    int base=(large?104:107)+fd_sin(t/5)/86;
    int h=count==1?glide(y,base,age,310):base;
    if(t>=2940){spark(p,x,h,1+(3080-t)/48,ink);return;}
    int spread=count==2?glide(0,10,age,260):0;
    if(age<320){
        for(int i=0;i<5;++i){
            int a=51*i+t/8,r=3+age/19;
            spark(p,x+fd_sin(a)*r/256,h+fd_sin(a+64)*r/256,1,ink);
        }
    }
    for(int i=0;i<(spread?2:1);++i)
        escort(p,x+(i?-spread:spread),h+i*fd_sin(t/3)/80,d->relay,1+large,t+97*i,ink);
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
static __attribute__((noinline)) void relay_draw(uint8_t *p,const struct flan_input *s,
                                                  const struct flan_duo *d,uint32_t now){
    int t=(int)(now-d->toss_ms),kind=d->relay,ink=s->dark;
    int dir=d->toss_from<68?1:-1,off=flan_world_x(s->side);
    int from=flan_world_center(dir<0)+dir*17;
    int to=flan_world_center(dir>0)-(s->shared==2?0:dir*17);
    int dest=to-off,age=t-1450;
    struct relay_point token=in_flight(d,from,to,t);
    int u=token.x-off,v=token.y,prize=age<200?d->previous_prize:d->prize;
    if(t<550){
        int size=glide(1,9,t,380);
        if(!d->catch_age||t+d->catch_age>=2750)fd_circle(p,from-off,89,size,ink);
        if(d->catch_age||t>220)stamp(p,treasures[prize],u,v,d->catch_age&&t+d->catch_age<=2580?2:1,ink);
    }
    /* An independent guest at the far end telegraphs the catch. */
    if(kind==1){
        int r=glide(0,13,t-550,620)-glide(0,13,t-2050,600);
        if(r>0){
            fd_circle(p,dest,89,r,ink);
            if(r>4)fd_circle(p,dest,89,r-4,ink);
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
            spark(p,a.x-off,a.y+i/2,i<3?2:1,ink);
        }
        if(age<0&&t>450){
            int y=glide(45,89,t-450,1000);
            stamp(p,treasures[32],dest,y,1,ink);
        }
        burst(p,dest,89,age,13,ink);
        burst(p,dest+dir*14,63,age-260,9,ink);
        burst(p,from-off,84,t-2680,10,ink);
    }else{
        int ship=dest+dir*(glide(55,0,t-300,850)+glide(0,55,t-2070,900));
        int y=52+fd_sin(t/7)/77;
        if(t>=1120&&t<2060){
            int depth=glide(0,29,t-1120,330)-glide(0,29,t-1850,210);
            for(int i=-1;i<=1;i+=2)fd_stroke(p,dest+i*3,y+8,dest+i*(3+depth/4),y+8+depth,ink);
        }
        stamp(p,treasures[29],ship,y,3,ink);
    }
    /* Release bubbles at the actual point of passage. Once released they
     * rise independently, even after the prize leaves this panel. */
    if(s->design==FLAN_AQUARIUM||s->design==FLAN_ABYSS||s->design==FLAN_PARADISE){
        for(int i=0;i<10;++i){
            int then=700+i*185,q=t-then;
            if(q<0||q>700)continue;
            struct relay_point b=in_flight(d,from,to,then);
            int k=b.x-off+fd_sin(q/7+i*36)/49;
            if(b.x-off>=0&&b.x-off<68&&b.y-q/19>32)
                fd_circle(p,k,b.y-q/19,1+q/310,ink);
        }
    }
    if(d->escorts||d->streak==3)company(p,d,u,v,t,off,ink);
    if(t>=550&&t<2930){
        int scale=(t<710||t>2580||(age>=0&&age<400))?1:2;
        stamp(p,treasures[prize],u,v,scale,ink);
    }
    if(t>=(int)FLAN_CATCH_MS){
        int r=glide(15,6,t-FLAN_CATCH_MS,400);
        for(int i=-1;i<=1;i+=2){
            int k=from-off+i*r;
            fd_rect(p,k,85,1,9,ink);
            for(int j=-1;j<=1;j+=2)fd_rect(p,k-(i>0?3:0),89+j*4,4,1,ink);
        }
    }
    if(t>=2750){
        int a=t-2750;
        for(int i=-1;i<=1;i+=2)spark(p,u+i*(5+a/26),v-a/14,1,ink);
    }
}

/* Scene-specific effects are composited before the header and key chips.
 * No writes to the simulation, controls, power readings, heat map or scores. */
static inline void scene_surprise(uint8_t *p,const struct flan_input *s,const struct flan_duo *d,uint32_t now){
    int t=(int)(now-d->toss_ms),n=d->prize,id=s->design,ink=s->dark;
    int off=s->shared==2?flan_world_x(s->side):0,w=s->shared==2?136:68;
    /* A formation leaves by its last member. Use world space on the two
     * panels, including the instant one actor straddles the bezel. */
    int tail=15;
    switch(id){
    case FLAN_LIFE:tail=72;break;
    case FLAN_BONGO:tail=56;break;
    case FLAN_FOREST:tail=40;break;
    case FLAN_SNAKE:tail=50;break;
    case FLAN_FIELD:case FLAN_ORBIT:case FLAN_CITY:tail=52;break;
    case FLAN_ALLEY:case FLAN_RIDE:case FLAN_EXPRESS:tail=28;break;
    case FLAN_NUTRIA:case FLAN_OTTER:case FLAN_OTTER_PORTRAIT:case FLAN_OTTER_FAMILY:tail=23;break;
    }
    int life=fd_clamp(t<1600?t:3200-t,0,480);
    int x=t*(w+tail+22)/3200-off-22,y=52+fd_sin(t/6+n*11)/20;
    int hand=n&1?1:-1,beat=t/135;
    if(flan_design_is_game(id)){
        /* A tiny encore below the playing field, including paused games. */
        int u=hand>0?x:w-1-2*off-x;
        /* Leave the band alone outside the passing effect. */
        if(id==FLAN_SNAKE){
            int food=w/2+hand*12-off,ate=hand*(u-food)>=-2;
            for(int i=0;i<5+n%5+3*ate;++i)
                fd_rect(p,u-hand*4*i,151+fd_sin(t/7-i*22)/76,3,3,ink);
            if(!ate)stamp_part(p,treasures[n],food,152,1,ink,8-fd_clamp(t/42,0,8));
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
                if(height&&(t<when||arc((when+delay)%period,period,6)<5))fd_rect(p,i-off,145,6,height,ink);
            }
        }
        return;
    }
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
            fd_rect(p,3+k*8,128+fd_sin(beat*20+k*18+n)/23,4,strength,ink);
        }
        break;
    case FLAN_SEESAW:
        stamp(p,treasures[n],x,94-fd_sin((x+off+15)*128/(w+30))*41/256,2,ink);break;
    case FLAN_BONGO:
        for(int i=0;i<4;++i){
            /* Alternate notes and balls by position in the train, never by panel. */
            stamp(p,treasures[(n+i)%2?0:6],x-i*16,y+i*6,1,ink);
        }
        break;
    /* Coastal fish are drawn behind the scenery in panoramas.c. */
    case FLAN_CANALS:case FLAN_PARADISE:break;
    case FLAN_ABYSS:case FLAN_AQUARIUM:case FLAN_NUTRIA:
    case FLAN_OTTER:case FLAN_OTTER_PORTRAIT:case FLAN_OTTER_FAMILY:
        if(flan_design_is_otter(id)||id==FLAN_NUTRIA){
            /* Drift along the water below the animal. */
            stamp(p,treasures[n%3==1?18:10],x,132+fd_sin(t/6+n*11)/60,hand,ink);
            for(int i=0;i<3;++i)fd_circle(p,x-7-i*5,129-i*4,1+i%2,ink);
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
                int v=64+lane*6+fd_sin(t/(6+lane)-i*28)/18+i*4;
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
        for(int i=0;i<8;++i){
            int u=x-5*i,v=67+fd_sin(t/8-i*35+n*11)/10;
            spark(p,u,v,(i+beat)%3,ink);
        }
        break;
    case FLAN_ALLEY:case FLAN_RIDE:case FLAN_EXPRESS:
        /* Flight stays above the road. Vary the wind, payload and climb. */
        if(n%3==0){
            int dir=(n/3)&1?1:-1,u=dir>0?x:w-1-2*off-x;
            int v=93-t/(55+n/6*4)+fd_sin(t/9+n*7)/74;
            int sway=fd_sin(t/8+n*19)/38;
            stamp(p,treasures[2],u,v,2,ink);
            fd_stroke(p,u,v+6,u+sway,v+19,ink);
            stamp(p,treasures[id==FLAN_EXPRESS?20:18],u+sway,v+21,1,ink);
        }else if(n%3==1){
            for(int i=-2;i<=2;++i){
                int a=i<0?-i:i,u=x-a*10,v=56+i*8+fd_sin(t/8-a*24+n*5)/46;
                for(int j=-1;j<=1;j+=2)fd_stroke(p,u,v,u+j*4,v-1+fd_sin(t/3-a*18)/75,ink);
            }
        }else{
            int dir=(n/3)&1?1:-1,u=dir>0?x:w-1-2*off-x;
            int height=23+n/6*4,base=89+n/6;
            stamp(p,treasures[5],u,base-arc(t,3200,height),2*dir,ink);
            for(int i=1;i<5;++i)fd_pixel(p,u-dir*i*4,base-arc(t-i*85,3200,height),ink);
        }
        break;
    }
    /* Legendary crossovers travel through the shared coordinate system. */
    if(n>=32)stamp(p,treasures[n>=40?42:29],w+14-off-t*(w+30)/3200,46+fd_sin(t/14)/20,2,ink);
}
