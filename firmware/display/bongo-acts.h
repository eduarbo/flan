/* SPDX-License-Identifier: GPL-3.0-or-later */
/* What the toss key sets off at the cat's keyboard and at the pinball next to it: a fury of typing
 * that knocks keys loose and tilts the table, a ball both of them play, and a jam with every ball
 * out. The table's own game goes on underneath: its lamps are lit on a copy. */
#pragma once
#include "acts.h"
#include "pinball.h"

/* The rally: where the ball is met, when, and how high it flies on the way there. World pixels;
 * `lamp` names the bumper (1..3), paw (4, 5), flipper (6, 7) or scoop (8) that meets it. */
struct rally { uint8_t x, y; uint16_t ms; uint8_t lift, lamp; };
static const struct rally rally[]={
    {106,124,0,0,7},{111,81,260,0,2},{90,63,560,4,1},{52,78,1400,26,5},{108,62,2250,30,0},{91,98,2650,4,3},
    {95,124,2950,0,6},{111,81,3250,0,2},{90,63,3550,4,1},{14,72,4650,30,4},{52,78,5100,16,5},{90,63,5900,24,1},
    {111,81,6200,4,2},{91,98,6500,2,3},{78,91,6750,3,8}};
enum { RALLIES=sizeof rally/sizeof *rally };
static int beat_of(int t,unsigned hand,int every,int until){
    int age=t-(int)hand*every;
    return age<0||t>=until?-1:age%(2*every);
}
/* Milliseconds since a paw last struck in an act, or -1. */
static int rally_lead(const struct flan_input *s){return s->side||s->shared==2?0:560;}   /* the cat alone: straight to its ball */
static int bongo_strike(const struct flan_input *s,const struct flan_duo *duo,uint32_t now,unsigned hand){
    const struct flan_act *a;int t,found=-1;
    if((t=act_age(duo,0,now,&a))>=0)found=beat_of(t,hand,130,a->length-900);
    if(found<0&&(t=act_age(duo,2,now,&a))>=0)found=beat_of(t,hand,t%1600<1200?200:100,a->length-700);
    if(found<0&&(t=act_age(duo,1,now,&a))>=0&&(t+=rally_lead(s))>=0)for(int k=0;k<RALLIES;++k)if(rally[k].lamp==4+hand&&t>=rally[k].ms&&t<rally[k].ms+400)found=t-rally[k].ms;
    return found;
}
static bool rally_ball(int t,int *x,int *y){
    if(t>=rally[RALLIES-1].ms)return false;
    int k=0;while(t>=rally[k+1].ms)++k;
    const struct rally *a=&rally[k],*b=a+1;
    int q=(t-a->ms)*256/(b->ms-a->ms);
    *x=a->x+(b->x-a->x)*q/256;*y=a->y+(b->y-a->y)*q/256-4*b->lift*q/256*(256-q)/256;
    return true;
}
static void steel_ball(uint8_t *p,int x,int y,int ink){
    for(int r=3;r>=2;--r)for(int dx=-r;dx<=r;++dx){int h=r==3?abs(dx)==3?1:3-(abs(dx)==2):abs(dx)==2?1:2;fd_rect(p,x+dx,y-h,1,2*h+1,r==3?!ink:ink);}
    fd_pixel(p,x-1,y-1,!ink);
}
static void bongo_note(uint8_t *p,int x,int y,unsigned kind,int ink){
    static const uint8_t notes[2][8]={{0x08,0x0c,0x0a,0x0a,0x08,0x38,0x78,0x30},{0x1f,0x1f,0x11,0x11,0x11,0x33,0x77,0x66}};
    for(int hem=1;hem>=0;--hem)for(int j=0;j<8;++j)for(int i=0;i<7;++i)if(notes[kind&1][j]>>(6-i)&1)
        fd_rect(p,x-3+i-hem,y-4+j-hem,1+2*hem,1+2*hem,hem?!ink:ink);
}
/* Over the cat, which `bob` has already nodded. */
static void bongo_cat_acts(uint8_t *p,const struct flan_input *s,const struct flan_duo *duo,uint32_t now){
    const struct flan_act *a;int t,ink=s->dark;
    if((t=act_age(duo,0,now,&a))>=0)for(int n=0;n<16;++n){
        /* Keys spring out from under the paw that struck them, and drop back in. */
        int u=t-n*130,hand=n&1,vx=(n*53%29)-14,flight=700+(n*37&127);
        if(u<0||u>=flight||n*130>=a->length-900)continue;
        int x=(hand?50:16)+vx*u/700,y=(hand?80:74)-(34+(n*7&7))*4*u/flight*(flight-u)/flight;
        fd_rect(p,x-4,y-4,9,8,!ink);fd_box(p,x-3,y-3,7,6,ink);
        if((u/90+n)%3)fd_rect(p,x-1,y-2,3,2,ink);else fd_rect(p,x-2,y-1,5,1,ink);
    }
    if((t=act_age(duo,1,now,&a))>=0){int x,y;if(rally_ball(t+rally_lead(s),&x,&y))steel_ball(p,x,y,ink);}
    if((t=act_age(duo,2,now,&a))>=0){
        for(int n=0;n<14;++n){
            int u=t-200-n*430;if(u<0||u>=1900)continue;
            int side=n&1,x=(side?59:8)+fd_sin(u/6+n*40)*4/256,y=80-u*54/1900;
            if(y>32)bongo_note(p,x,y,(unsigned)(n*7/3),ink);
        }
        /* The shades come down on the second bar. They are black, and so is the glare's surround. */
        int drop=act_held(t-900,900,a->length-900,600),y=56-(256-drop)*44/256;
        if(drop>0)for(int k=0;k<2;++k){
            int x=k?35:21,yy=y+k*8;
            for(int i=0;i<10;++i){int top=yy+i/2,h=i==0||i==9?3:5;if(top<FLAN_HEADER_ROWS)continue;fd_rect(p,x+i,top,1,h,0);}
            fd_pixel(p,x+2,yy+2,1);fd_pixel(p,x+3,yy+3,1);
            if(!k)fd_stroke(p,x+10,yy+5,x+14,yy+8,0);
        }
    }
}
static int bongo_bob(const struct flan_duo *duo,uint32_t now){
    const struct flan_act *a;int t=act_age(duo,2,now,&a);
    return t>=0&&t<a->length-600&&t%400<140;
}
static void pinball_acts(uint8_t *p,const struct flan_input *s,const struct flan_pinball *game,const struct flan_duo *duo,uint32_t now){
    struct flan_pinball q=*game;const struct flan_act *a;int ink=s->dark,t,x,y;const char *glass=NULL;
    if((t=act_age(duo,0,now,&a))>=0){
        for(int i=0;i<3;++i)if((t/130)%3==i)q.lit[i]=now-(uint32_t)(t%130);
        for(unsigned h=0;h<2;++h){int age=beat_of(t,h,130,a->length-900);if(age>=0)q.flip[h]=now-(uint32_t)age;}
        if(t/260&1||t>a->length-900)glass="TILT";
    }
    int rallying=act_age(duo,1,now,&a);
    if(rallying>=0)for(int k=0;k<RALLIES;++k){int age=rallying-rally[k].ms,lamp=rally[k].lamp;
        if(age<0||age>900)continue;
        if(lamp>=1&&lamp<=3&&age<260)q.lit[lamp-1]=now-(uint32_t)age;
        if(lamp==6||lamp==7)q.flip[lamp-6]=now-(uint32_t)age;
        if(lamp==8){q.targets=7;q.chain=age/120%4;q.bonus=now;if(age/130&1)glass="JACKPOT";}
    }
    if((t=act_age(duo,2,now,&a))>=0){
        for(int i=0;i<3;++i)if((t/200+i)%3==0)q.lit[i]=now-(uint32_t)(t%200);
        for(unsigned h=0;h<2;++h){int age=beat_of(t,h,200,a->length-500);if(age>=0)q.flip[h]=now-(uint32_t)age;}
        q.targets=(uint8_t)(1u<<t/200%3);q.chain=t/200%4;
        glass=t/400&1?"MULTIBALL":"JACKPOT";
    }
    flan_pinball_draw(p,&q,now,ink);
    if(glass){fd_rect(p,5,31,58,8,ink);fd_center(p,glass,32,1,!ink);}
    if(rallying>=0&&rally_ball(rallying,&x,&y))steel_ball(p,x-68,y,ink);
    if((t=act_age(duo,2,now,&a))>=0)for(int n=0;n<5;++n){
        /* Each ball drops in from the orbit, keeps its own bounce and drains at the end. */
        int u=t-n*260,period=1500+n*130,span=900+n*170;
        if(u<0||t>=a->length-200-n*120)continue;
        int wide=u*38/span%76,low=u<300?49+u*u/2200:0;
        x=12+(n*11+wide)%76;if(x>50)x=100-x;
        int f=(u+n*170)%period*256/period;y=low?low:128-4*(60+n*4)*f/256*(256-f)/256;
        if(t>a->length-900)y=fd_clamp(y+(t-a->length+900)*60/700,48,138);
        steel_ball(p,x,y,ink);
    }
}
