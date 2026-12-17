/* SPDX-License-Identifier: GPL-3.0-or-later */
/* The toss key at a game: never over the field, only on the strip under it, as on the panel of an
 * arcade cabinet. The lamps race, each game has its own small show, or a coin rolls in. */
#pragma once
#include "acts.h"

/* Eight rows of up to sixteen columns, the first in the highest bit, with a hem of paper. */
static void strip_art(uint8_t *p,const uint16_t *art,int x,int y,bool flip,int ink){
    for(int hem=1;hem>=0;--hem)for(int j=0;j<8;++j)for(int i=0;i<16;++i)if(art[j]>>(flip?i:15-i)&1){
        if(hem)fd_rect(p,x+i-1,y+j,3,1,!ink);else fd_pixel(p,x+i,y+j,ink);
    }
}
/* True when the strip is taken and its resting lamps are not to be drawn. */
static bool arcade_acts(uint8_t *p,const struct flan_input *s,const struct flan_duo *duo,uint32_t now){
    static const uint16_t eater[2][8]={{0x3c00,0x7f00,0xfc00,0xf000,0xf000,0xfc00,0x7f00,0x3c00},{0x3c00,0x7e00,0xff00,0xff00,0xff00,0xff00,0x7e00,0x3c00}};
    static const uint16_t ghost[2][8]={{0x3c00,0x7e00,0xdb00,0xdb00,0xff00,0xff00,0xff00,0xa500},{0x3c00,0x7e00,0xdb00,0xff00,0xdb00,0xa500,0xff00,0x5a00}};
    static const uint16_t invader[2][8]={{0x2080,0x1100,0x3f80,0x6ec0,0xffe0,0xbfa0,0xa0a0,0x1b00},{0x2080,0x9120,0xbfa0,0xeee0,0xffe0,0x7fc0,0x2080,0x4040}};
    static const uint16_t cannon[8]={0x0400,0x0e00,0x0e00,0x7fc0,0xffe0,0xffe0,0xffe0,0};
    const struct flan_act *a=NULL;int t=-1,kind=3,ink=s->dark,off=act_left(s),width=act_width(s);
    while(t<0&&kind--)t=act_age(duo,(unsigned)kind,now,&a);
    if(t<0)return false;
    fd_rect(p,0,147,68,13,!ink);fd_stroke(p,0,148,67,148,ink);
    if(kind==0){
        /* Lamps chase each other out from the middle, in twos. */
        for(int x=3;x<width;x+=7){
            int far=abs(x-width/2)/7,on=(t/70-far)%4;
            if(t<far*35||t>a->length-400+far*30)on=3;
            fd_rect(p,x-2-off,151,5,5,ink);
            if(on!=0&&on!=1)fd_rect(p,x-1-off,152,3,3,!ink);
        }
    }else if(kind==2){
        /* The coin: it rolls in, turning, and drops through the slot; the credit lights up. */
        static const uint8_t round[6]={5,5,5,4,3,2};
        int slot=width-10,roll=a->length*9/20,x=t<roll?-6+(slot+6)*fd_sin(t*64/roll)/256:slot;
        int drop=t>roll?(t-roll)*(t-roll)/9000:0,wide=abs(fd_sin(x*5+64))*5/256;
        fd_rect(p,slot-7-off,157,15,2,ink);
        if(drop<14)for(int dy=-5;dy<=5;++dy){
            int y=153+dy+drop,h=wide*round[abs(dy)]/5;
            if(y>=158||y<149)continue;
            fd_rect(p,x-h-1-off,y,2*h+3,1,!ink);fd_rect(p,x-h-off,y,2*h+1,1,ink);
            if(h>2&&abs(dy)<3)fd_rect(p,x-off,y,1,1,!ink);
        }
        if(t>roll+500&&(t/260&1)){
            if(s->side)fd_text(p,"CREDITO",4,151,1,ink);
            for(int k=0;k<3;++k)fd_rect(p,slot-5+k*5-off,150,2,5,ink);
        }
    }else if(s->design==FLAN_SNAKE){
        /* Out it runs from three ghosts; back it comes after them, the dots behind it eaten. */
        int half=a->length/2,out=t<half,run=width+74,x=out?-10+run*t/half:width+10-run*(t-half)/half;
        for(int k=4;k<width;k+=8)if(out&&k>x+4)fd_rect(p,k-off,153,2,2,ink);
        strip_art(p,eater[t/110&1],x-off,150,!out,ink);
        if(!out)for(int j=0;j<8;++j)fd_pixel(p,x-off+15,150+j,!ink);
        for(int k=0;k<3;++k){int gx=x-20-k*14;
            if(!out&&t<half+300)continue;
            strip_art(p,ghost[!out],gx-off,150+((t/130+k)&1),false,ink);}
    }else if(s->design==FLAN_ARKANOID){
        /* A rank of invaders steps across; the cannon under them picks them off from the front. */
        int gun=width-16-fd_sin(t/22)*10/256;
        for(int k=0;k<(width==68?3:6);++k){
            int hit=1500+k*(a->length-2200)/(width==68?3:6),x=width==68?40-k*17:100-k*18;
            x+=t/300*2-12-width*(256-act_eased(t,-200,1100))/256;
            if(t<hit){strip_art(p,invader[t/300&1],x-off,150,false,ink);
                if(t>hit-260){int q=(t-hit+260)*256/260,sx=gun+(x+10-gun)*q/256;fd_rect(p,sx-off,153,5,1,ink);}}
            else if(t<hit+260)for(int r=0;r<8;++r){int b=r*32,d=2+(t-hit)/60;fd_pixel(p,x+6+fd_sin(b+64)*d/200-off,154+fd_sin(b)*d/256,ink);}
        }
        strip_art(p,cannon,gun-5-off,151,false,ink);
    }else{
        /* The stand behind the court does the wave. */
        for(int k=0;k<width/6+1;++k){
            int x=k*6+2,u=t-x*1500/width,rise=0;
            for(int turn=0;turn<3;++turn){int v=u-turn*1700;if(v>0&&v<520)rise=fd_sin(v*128/520)*4/256;}
            int y=154-rise+(k&1);
            fd_rect(p,x-1-off,y,3,3,ink);fd_rect(p,x-2-off,y+3,5,6,ink);
            if(rise>1){fd_stroke(p,x-2-off,y+3,x-3-off,y-2,ink);fd_stroke(p,x+2-off,y+3,x+3-off,y-2,ink);}
            if(k%3==1)fd_rect(p,x-1-off,y+5,3,1,!ink);
        }
    }
    return true;
}
