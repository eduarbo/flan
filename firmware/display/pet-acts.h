/* SPDX-License-Identifier: GPL-3.0-or-later */
/* What the toss key sets off around a pet. The pet plays a part in it: it starts from where it
 * stands, moves along one eased path at a pace its legs can keep, and is home again at the end.
 * Places are counted from the outer edge of its home towards the other half: 34 is home, 102 the
 * middle of the other. One panel alone follows the pet instead, like the rest of its trail. */
#pragma once
#include "acts.h"
#include "face-art.h"

struct pet_part {
    int u, lift, nudge;              /* place, height over the trail, lean the way it faces */
    int8_t face;                     /* 1 towards the other half, -1 back */
    uint8_t pose, index;             /* 0 rests, 1 walks, 2 runs, 3 the trick, whose frame is index */
    bool gone;
    const struct flan_act *act; int t;
    int dir, camera;                 /* the way "towards" points on the panel; its left edge, in the world */
    uint8_t look;                    /* the face it makes (face-art.h); at rest, its first frame wears it */
};
enum { HOME_U=34, GROUND=119, LOG_WAIT=300 };
static int pet_x(const struct pet_part *q,int u){return (q->dir>0?u:FLAN_WORLD-u)-q->camera;}
static int pet_between(int t,int from,int until,int a,int b){return a+(b-a)*act_eased(t,from,until-from)/256;}
/* A hop of `high` pixels between two moments. */
static int pet_hop(int t,int from,int until,int high){return t<=from||t>=until?0:high*4*((t-from)*256/(until-from))/256*(until-t)/(until-from);}
static void pet_legs(struct pet_part *q,int t,int from,int until,int a,int b,int pose){
    if(t<from)return;
    q->u=pet_between(t,from,until,a,b);q->face=b<a?-1:1;q->pose=t<until&&a!=b?pose:0;
}
/* From wherever its walk had taken it, in step with the distance. */
static void pet_back(struct pet_part *q,int t,int start){
    int far=abs(start-HOME_U),span=250+far*13;
    pet_legs(q,t,0,span,start,HOME_U,far>24?2:1);
    if(t>=span)q->face=1;
}
static void luna_part(struct pet_part *q,unsigned kind,int start){
    int t=q->t;
    if(kind==0){                     /* fetch */
        pet_legs(q,t,400,2100,start,84,2);
        if(t>=2100){q->pose=3;q->lift=pet_hop(t,2100,2400,9);q->u+=pet_between(t,2100,2400,0,3);}
        pet_legs(q,t,2600,4500,87,HOME_U,2);
        if(t>=4500&&t<4900)q->pose=3;
        if(t>=4900)q->face=1;
        if((t>=5200&&t<5500)||(t>=5750&&t<6050)){q->pose=3;q->index=t%300<160;q->lift=t%300<160?3:0;}
        if(t>=2300&&t<4650)q->look=LOOK_JAW;   /* the ball in her open mouth */
    }else if(kind==1){               /* a butterfly on her nose */
        pet_back(q,t,start);
        if(t>=3700&&t<4200)q->nudge=-pet_between(t,3700,4100,0,5);
        if(t>=4200&&t<4650){q->pose=3;q->index=1;q->nudge=pet_between(t,4200,4300,-5,6);q->lift=pet_hop(t,4200,4500,5);}
        pet_legs(q,t,4900,5700,HOME_U,54,2);
        if(t>=5000)q->lift=pet_hop(t,5250,5750,16);
        if(t>=5700&&t<6100)q->pose=3;
        pet_legs(q,t,6100,7100,54,HOME_U,1);
        if(t>=7100)q->face=1;
        /* Up at it as it comes, cross-eyed at it on her nose, and screwed up before the sneeze. */
        q->look=t>=600&&t<1900?LOOK_UP:t>=2000&&t<3700?LOOK_CROSS:t>=3700&&t<4200?LOOK_SHUT:0;
    }else{                           /* snow, until she shakes it off */
        pet_back(q,t,start);
        if(t>=4900&&t<6000){q->pose=1;q->index=0;if(t>=5100&&t<5900)q->nudge=t/125&1?3:-3;}
        if(t>=6000&&t<6600){q->pose=3;q->index=t%300<160;q->lift=t%300<160?3:0;}
        q->look=(t>=900&&t<2400)||(t>=3000&&t<3800)?LOOK_UP:t>=4900&&t<6000?LOOK_SHUT:0;
    }
}
static void bunny_part(struct pet_part *q,unsigned kind,int start){
    int t=q->t;
    if(kind==0){                     /* a carrot */
        pet_back(q,t,start);
        if(t>=1200&&t<2700)q->nudge=2-(t>=1500?pet_hop((t-1500)%400,0,300,5+(t-1500)/400*2):0);
        if(t>=2700&&t<3150){q->pose=3;q->nudge=-pet_hop(t,2700,3150,9);q->lift=pet_hop(t,2700,3100,10);}
        if(t>=3500&&t<7000)q->lift=(t-3500)%380<140;
        if(t>=7200)q->lift=pet_hop(t,7200,7650,11)+pet_hop(t,7650,8100,11);
        /* It sniffs the leaves, screws its eyes up to pull, opens wide for the carrot and then
         * bites, nine times, chewing between bites. */
        int bite=(t-3500)%380;
        q->look=t>=500&&t<1150?(t/90&1?LOOK_SNIFF:0):t>=1200&&t<2700?LOOK_SHUT:t>=3250&&t<3500?LOOK_OPEN:
            t>=3500&&t<6920?(bite<110?LOOK_OPEN:bite/90&1?LOOK_CHEW:0):t>=7100?LOOK_SHUT:0;
    }else if(kind==1){               /* a dandelion */
        pet_back(q,t,start);
        if(t>=1400)q->nudge=t<2000?-pet_between(t,1400,1900,0,4):t<3000?pet_between(t,2000,2150,-4,1):pet_between(t,3000,3400,1,0);
        q->lift=pet_hop(t,4300,4750,9);
        /* Sniffs it, fills its cheeks and blows, follows the seeds up and is glad. */
        q->look=t>=500&&t<1400?(t/100&1?LOOK_SNIFF:0):t>=1550&&t<2950?LOOK_BLOW:t>=3000&&t<4250?LOOK_UP:t>=4250&&t<4900?LOOK_SHUT:0;
    }else{                           /* a cloud after it */
        pet_back(q,t,start);
        q->lift=pet_hop(t,1700,2050,8);
        pet_legs(q,t,2150,4100,HOME_U,102,1);
        if(t>=4100&&t<5000)q->face=t>=4700?-1:1;
        if(t>=5000)pet_legs(q,t,5000,7000,102,HOME_U,1);
        if(t>=7100)q->face=1;
        /* Up at the cloud, eyes shut in the rain, up again when it catches up, glad of the flowers. */
        q->look=t>=900&&t<1700?LOOK_UP:t>=1700&&t<2150?LOOK_SHUT:t>=4100&&t<4700?LOOK_UP:t>=7100&&t<7800?LOOK_SHUT:0;
    }
}
/* The fly: in from the far side, once around the frog's head and to a stop, out of reach. */
static void fly_at(int t,int far,int *u,int *y){
    if(t<1000){*u=pet_between(t,-400,1000,far+20,HOME_U+26);*y=52+fd_sin(t/5)*7/256;}
    else if(t<1900){int a=(t-1000)*256/900;*u=HOME_U+fd_sin(a+64)*(26+(t-1000)/225)/256;*y=52-fd_sin(a)*16/256;}
    else{*u=HOME_U+30+fd_sin(t/9)*3/256;*y=52+act_eased(t,1900,300)*10/256+fd_sin(t/6)*3/256;}
}
static void frog_part(struct pet_part *q,unsigned kind,int start,bool pair){
    if(kind==1)q->t-=LOG_WAIT;
    int t=q->t;
    if(kind==0){                     /* a fly */
        pet_back(q,t,start);
        if(t>=2500&&t<2650)q->nudge=2;
        if(t>=3000)q->lift=pet_hop(t,3050,3350,6);
        /* Its eyes follow the fly; it gapes for the tongue, gulps it down and is content. */
        int u,y;fly_at(t,pair?146:80,&u,&y);
        q->look=t<2450?(u>HOME_U+6?LOOK_RIGHT:u<HOME_U-6?LOOK_LEFT:0):t<3020?LOOK_GAPE:t<3350?LOOK_GULP:t<3950?LOOK_SHUT:0;
    }else if(kind==1){               /* a log in its place */
        int back=pair?1700:2000;
        pet_back(q,t+LOG_WAIT,start);
        q->gone=t>=900&&t<back;
        if(t>=back&&pair){q->u=102;q->face=-1;}
        if(t>=back&&t<back+500){q->pose=3;q->index=(uint8_t)fd_clamp((t-back)*6/500,0,5);q->lift=(500-t+back)*(t-back+500)/2500;}
        if(pair){pet_legs(q,t,3100,5000,102,HOME_U,1);if(t>=5000)q->face=1;}
        else if(t>=3400&&t<4060){q->pose=3;q->index=(uint8_t)((t-3400)/110);q->lift=pet_hop(t,3400,4060,20);}
        /* It watches the star come, and is smug once back. */
        q->look=t>=200&&t<900?LOOK_RIGHT:(pair?t>=5000&&t<5600:t>=4100&&t<4700)?LOOK_SHUT:0;
    }else{                           /* bamboo, twice through */
        pet_back(q,t,start);
        if(t>=1150&&t<1600)q->nudge=-pet_between(t,1150,1500,0,4);
        for(int pass=0;pass<2;++pass){int at=pass?3200:1600;
            if(t<at)break;
            q->u=pass?pet_between(t,at,at+600,106,HOME_U):pet_between(t,at,at+600,HOME_U,106);q->face=pass?-1:1;
            if(t<at+600){q->pose=3;q->index=(uint8_t)((t-at)/100);q->lift=pet_hop(t,at,at+600,18);}
        }
        if(t>=2800&&t<3200)q->face=-1;
        if(t>=4300)q->face=1;
        q->look=t>=200&&t<1150?LOOK_RIGHT:(t>=1150&&t<1600)||(t>=4400&&t<5000)?LOOK_SHUT:0;
    }
}
/* Lays the look's patches for this frame over the decoded frame and its mask, so the outline the
 * sprite draws goes round the new face too. */
static void pet_face(uint8_t *plane,const struct flan_pet *art,unsigned id,unsigned frame,unsigned look){
    size_t bytes=(art->w*art->h+7)/8;
    for(unsigned n=0;n<sizeof pet_faces/sizeof pet_faces[0];++n){
        const uint8_t *f=pet_faces[n];
        if(f[0]!=id||f[1]!=frame||f[2]!=look)continue;
        for(int j=0;j<f[6];++j){uint32_t row=pet_face_rows[f[7]+j];
            for(int i=0;i<f[5];++i){unsigned c=row>>(2*i)&3;int bit=(f[4]+j)*art->w+f[3]+i;
                if(c){fd_set(plane+bytes,bit,c>1);fd_set(plane,bit,c==2);}}}
    }
}
/* True while an act is on: where the pet is in it and how it is drawn. */
static bool pet_play(struct pet_part *q,unsigned id,const struct flan_input *s,const struct flan_duo *duo,uint32_t now){
    const struct flan_act *a=flan_act_next(duo,now);
    if(!a)return false;
    int t=flan_act_age(a,now);if(t<0)t=0;
    bool pair=s->shared==2,right=pair?duo->home:id==1;
    int from=!pair||a->seed?HOME_U:right?FLAN_WORLD-a->from:a->from;
    *q=(struct pet_part){.u=from,.face=1,.act=a,.t=t,.dir=right?-1:1};
    if(id==0)luna_part(q,a->kind,from);else if(id==1)bunny_part(q,a->kind,from);else frog_part(q,a->kind,from,pair);
    q->camera=pair?flan_world_x(s->side):(right?FLAN_WORLD-q->u:q->u)-34;
    return true;
}

/* Drawn like the pets: black lines, white inside and, on black, a white rim. */
static void prop(uint8_t *p,const uint32_t *art,int w,int h,int x,int bottom,int dir){
    act_sprite(p,art,w,h,x,bottom-2*h,dir,2,1,0);
}
/* A round puff of smoke or dust: white, with a broken black edge that thins as it opens. */
static void puff(uint8_t *p,int x,int y,int r,int thin){
    for(int dy=-r;dy<=r;++dy)for(int dx=-r;dx<=r;++dx){
        int d=dx*dx+dy*dy;if(d>r*r||!act_tone(x+dx,y+dy,16-thin))continue;
        fd_pixel(p,x+dx,y+dy,d<(r-2)*(r-2)||r<3);
    }
}
static void smoke(uint8_t *p,int x,int y,int t){
    if(t<0||t>=900)return;
    for(int k=0;k<7;++k){int a=k*37+11,far=act_eased(t,0,500)*(10+k*3)/256,r=5+(k*5&3)+act_eased(t,0,400)*5/256-(t>500?(t-500)/90:0);
        if(r>1)puff(p,x+fd_sin(a+64)*far/256,y+fd_sin(a)*far/256-t/90,r,t<350?0:(t-350)/36);}
}
static void ball_at(int t,int *u,int *y){
    static const struct {int16_t t,u,high;} leap[]={{0,-8,0},{950,84,50},{1400,98,20},{1700,106,7},{2000,110,0}};
    if(t>=2000){*u=110;*y=GROUND;return;}
    int k=0;while(t>=leap[k+1].t)++k;
    int q=(t-leap[k].t)*256/(leap[k+1].t-leap[k].t);
    *u=leap[k].u+(leap[k+1].u-leap[k].u)*q/256;
    *y=GROUND-4*leap[k+1].high*q/256*(256-q)/256-(k?0:30*(256-q)/256);
}
static void butterfly(uint8_t *p,int x,int y,int open,int dir){prop(p,BUTTERFLY(open),x,y,dir);}
/* Snow on the pet: a white cap that follows its back, drawn over the sprite. */
static void snow_cap(uint8_t *p,const struct flan_pet *art,const uint8_t *mask,int ox,int oy,bool flip,int deep,bool dark){
    for(int edge=1;edge>=0;--edge)for(int col=0;col<art->w;++col){
        int row=0;while(row<art->h&&!fd_bit(mask,row*art->w+col))++row;
        if(row>17)continue;
        int x=ox+2*(flip?art->w-1-col:col),y=oy+2*row,h=deep-((col*7&3)==0);
        if(h<1)continue;
        if(edge){if(dark)fd_rect(p,x-1,y-h-2,4,h+2,1);fd_rect(p,x-1,y-h-1,4,h+1,0);}
        else fd_rect(p,x,y-h,2,h+1,1);
    }
}
static void seed_at(uint8_t *p,int x,int y,int ink){
    for(int k=-2;k<=2;++k)fd_pixel(p,x+k,y+(k==2||k==-2),ink);
    fd_stroke(p,x,y,x,y+4,ink);fd_pixel(p,x-1,y+4,ink);fd_pixel(p,x+1,y+4,ink);
}
/* Wing beats and the tumble of the ball read the time; everything else its own place. */
static void luna_props(uint8_t *p,const struct flan_input *s,const struct pet_part *q,bool front){
    int t=q->t,ink=s->dark,u,y;
    if(q->act->kind==0){
        bool held=t>=2300&&t<4650;
        if(front!=held||t>=5600)return;
        if(held){u=q->u+q->face*(q->pose==3?20:26);y=GROUND-15-q->lift+(q->pose==2&&q->index?2:0);}
        else if(t<2300)ball_at(t,&u,&y);
        else{                        /* she lets it go, and it runs on the way she came */
            int d=t-4650;u=8-d*24/950;y=d<220?GROUND-17+17*d*d/48400:GROUND-pet_hop(d,220,500,6);
        }
        prop(p,BALL(held?0:u/4&1),pet_x(q,u),y,q->dir);
    }else if(q->act->kind==1){
        int far=s->shared==2?150:70,nose=HOME_U+22,wob=fd_sin(t/7),open=t/125&1,dir=-1;
        if(!front)return;
        if(t<2000){int w=256-act_eased(t,0,2000);u=nose+(far-nose)*w/256+fd_sin(t/11)*w*12/65536;y=91-w*38/256+wob*w*9/65536;}
        else if(t<4200){u=nose+q->nudge;y=91;open=t<2300?open:(t-2000)/450&1;}
        else{int w=t-4200;dir=1;u=nose+act_eased(w,0,350)*16/256+(w>900?(w-900)*(far-nose-10)/2000:0);y=90-act_eased(w,0,450)*34/256+wob*8/256;
            if(w<400)for(int k=0;k<6;++k){int d=w/25+4;fd_rect(p,pet_x(q,nose+6+d+k%3*3),92+(k-3)*(d/3+2)/2,2,1+(k&1),ink);}}
        butterfly(p,pet_x(q,u),y,open,q->dir*dir);
    }else{
        int deep=act_held(t-700,4300,7700,1900)*5/256;
        if(!front){
            for(int x=0;deep&&x<68;++x){int wx=x+q->camera+200,h=deep+((wx/5*13&7)<3)-((wx/3*7&7)<2);
                fd_rect(p,x,GROUND-h,1,h+1,1);if(!ink)fd_pixel(p,x,GROUND-h,0);}
            for(int k=0;k<44;++k){
                unsigned h=(unsigned)(k*167+59)*2654435761u;h^=h>>15;
                int pace=24+(int)(h&7),turn=t+(int)(h>>8&4095)-4095,y0=turn*pace/1000,loops=y0>=0?y0/92:-1;
                if(loops<0||t-(y0%92)*1000/pace>5300)continue;
                int x=(int)(((h>>4)%140u+(unsigned)(fd_sin(t/18+k*31)*3/256)-(unsigned)q->camera+1400u)%140u),Y=28+y0%92;
                if(Y>GROUND-deep)continue;
                fd_rect(p,x,Y,2,2,ink);if(k%3==0){fd_rect(p,x-1,Y,4,1,ink);fd_rect(p,x,Y-1,1,4,ink);}
            }
        }else{
            for(int x=0;deep>1&&x<68;++x){int h=deep/2-((x+q->camera+200)*5%7<3);if(h>0)fd_rect(p,x,GROUND-h+1,1,h,1);}
            int w=t-5100;
            if(w>=0&&w<900)for(int k=0;k<22;++k){int d=w-k%4*150;if(d<0||d>420)continue;
                int a=136+k*113%112,r=14+d*30/420;fd_rect(p,pet_x(q,q->u)+fd_sin(a+64)*r/256,92+fd_sin(a)*r/256+d*d/14000,2+(k&1),2,ink);}
        }
    }
}
/* The carrot lies in the paws with its leaves outward; `eaten` columns are gone from the tip. */
static void carrot(uint8_t *p,int x,int y,int dir,int eaten){
    static const uint8_t tall[13]={1,2,2,3,3,3,4,4,4,0,0,0,0};
    for(int pass=0;pass<3;++pass)for(int i=eaten;i<9;++i){
        int X=x+dir*2*(i-eaten),h=tall[i];
        if(pass==0)fd_rect(p,X-3,y-h-3,7,2*h+6,1);
        else if(pass==1)fd_rect(p,X-2,y-h-1,5,2*h+2,0);
        else if(i>eaten||eaten==0){fd_rect(p,X-(dir<0),y-h+1,2,2*h-2>0?2*h-2:1,1);if(i%3==2)fd_rect(p,X-(dir<0),y-h+1,2,2,0);}
    }
    if(eaten<9)prop(p,LEAVES(1),x+dir*(2*(9-eaten)+6),y+5,dir);
}
static void bunny_props(uint8_t *p,const struct flan_input *s,const struct pet_part *q,bool front){
    int t=q->t,ink=s->dark;
    if(q->act->kind==0){
        int bed=HOME_U+21,mouth=HOME_U+15+q->nudge;
        if(front!=(t>=2700))return;
        if(t>=2700&&t<3220)for(int k=0;k<10;++k){int d=t-2700;
            int a=140+k*11,r=d/9;fd_rect(p,pet_x(q,bed+fd_sin(a+64)*r/256),GROUND-2+fd_sin(a)*r/256+d*d/9000,2,2,ink);}
        if(t<2700){                  /* behind its paw, which grips the leaves */                  /* the leaves break through; each tug draws it out a little */
            int up=t<1500?pet_between(t,200,1000,0,16):16+(t-1500)/400*2+((t-1500)%400<250);
            int x=pet_x(q,bed+(q->nudge<0?q->nudge/2:0)),top=GROUND-up;
            for(int rim=1;rim>=0;--rim)for(int j=0;j<up;++j)for(int i=0;i<14;++i){
                int cx=i/2,cy=j/2;bool root=cy>=6;
                if(root?i<3||i>10:!(act_leaves[0][6+cy]>>(31-cx)&1))continue;
                int X=x-7+i,Y=top+j;
                if(rim)fd_rect(p,X-1,Y-1,3,Y+2>GROUND?GROUND-Y+1:3,1);
                else fd_pixel(p,X,Y,root?i>3&&i<10:!(act_leaves[0][cy]>>(31-cx)&1));
            }
            if(t>250)for(int k=-1;k<=1;k+=2)fd_stroke(p,x+k*4,GROUND-2,x+k*9,GROUND,ink);
        }else{
            /* Each bite closes 110 ms after the mouth opens, and the carrot is that much shorter. */
            int in=act_eased(t,2700,450),eaten=t<3610?0:(t-3230)/380,bite=(t-3610)%380;
            int u=bed+(mouth-bed)*in/256,y=GROUND-10+(88-GROUND+10)*in/256-pet_hop(t,2700,3150,22);
            if(eaten<9)carrot(p,pet_x(q,u),y-q->lift,q->dir,eaten);
            if(t>=3610&&t<6800&&bite<200)for(int k=0;k<3;++k)fd_rect(p,pet_x(q,mouth-1+k*3),89+k%2*3+bite*bite/1600-q->lift,2,2,ink);
        }
    }else if(q->act->kind==1){
        int root=HOME_U+31,tall=act_held(t-100,1000,7300,1500)*36/256,x=pet_x(q,root),top=GROUND-tall,width=s->shared==2?136:68;
        /* The flower stands just past its nose, so its face is in front of the seed head. */
        if(!front&&tall>=2){
            for(int j=0;j<tall;++j){int sway=fd_sin(t/13)*j/(36*128);fd_rect(p,x-2+sway,GROUND-j,4,1,!ink);fd_rect(p,x-1+sway,GROUND-j,2,1,ink);}
            if(tall>10)for(int k=-1;k<=1;k+=2){fd_stroke(p,x,GROUND-1,x+k*6,GROUND-5,ink);fd_stroke(p,x+k*6,GROUND-5,x+k*10,GROUND-3,ink);}
        }
        for(int k=0;k<26;++k){
            int ring=k<8?0:1,a=k*256/(ring?18:8),r=(ring?8:4)*tall/36,d=t-2050-(k*53%26)*55;
            int sx=x+q->dir*fd_sin(a+64)*r/256,sy=top-r/3+fd_sin(a)*r/256;
            if(d<0){if(tall>8&&!front){fd_stroke(p,x,top,sx,sy,ink);fd_rect(p,sx-1,sy-1,ring?2:1,2,ink);}continue;}
            if(!front)continue;
            int pace=(18+k*7%13)*width/136+6;
            int X=sx+q->dir*(d*pace/1000+act_eased(d,0,500)*8/256),Y=sy-act_eased(d,0,2600)*(4+k*11%30)/256+d/260+fd_sin(d/10+k*40)*3/256;
            if(Y>FLAN_HEADER_ROWS&&Y<GROUND-5)seed_at(p,X,Y,ink);
        }
        if(front&&t>=2000&&t<2900)for(int k=0;k<3;++k){int d=(t/4+k*9)%22;fd_rect(p,pet_x(q,HOME_U+24+d),78+k*3-q->lift,4,1,ink);}
    }else{
        /* It drifts in, catches up late, and rains itself out on the way back. */
        int at=t<2500?pet_between(t,0,1600,s->shared==2?156:92,HOME_U+4):t<5500?pet_between(t,2700,4600,HOME_U+4,100):pet_between(t,5500,7300,100,62);
        int size=256-act_eased(t,5400,1900),x=pet_x(q,at);
        if(!front){
            for(int k=0;k<8;++k){
                int u=22+k*12+(k*7&7),wet=(u<46?1500:2700+(u-38)*31)+700+k*37%200,grown=act_held(t-wet,700,8500-wet,700)*(10+(k*11&7))/256;
                if(grown<3)continue;
                int X=pet_x(q,u);fd_stroke(p,X,GROUND-1,X,GROUND-grown,ink);fd_stroke(p,X,GROUND-2,X+3,GROUND-5,ink);
                if(grown>8)prop(p,BLOSSOM(k&1),X,GROUND-grown+6,1);
            }
            return;
        }
        if(size<24)return;
        if(t>1300)for(int k=0;k<20;++k){
            int lane=(k*29%37)-18,d=(t/5+k*23)%78;if(abs(lane)>17*size/256||k*12>size)continue;
            int y=45+d;if(y<GROUND-4)fd_stroke(p,x+lane,y,x+lane-1,y+4,ink);else fd_stroke(p,x+lane-3,GROUND-1,x+lane+2,GROUND-1,ink);
        }
        static const int8_t lobes[5][3]={{-14,3,5},{-6,-1,7},{4,-2,8},{13,2,6},{0,4,6}};
        for(int pass=0;pass<3;++pass)for(int k=0;k<5;++k){
            int r=lobes[k][2]*(128+size/2)/256+(pass==0?2:pass==1?1:0),cx=x+lobes[k][0]*size/256,cy=39+lobes[k][1]*size/256;
            for(int dy=-r;dy<=r;++dy){int w=0;while((w+1)*(w+1)+dy*dy<=r*r)++w;if(cy+dy>28&&cy+dy<47)fd_rect(p,cx-w,cy+dy,2*w+1,1,pass!=1);}
        }
        for(int k=0;k<9;++k)fd_rect(p,x+(k*4-16)*size/256,44-(k&1)*2,2,1,0);
    }
}
static void frog_tongue(uint8_t *p,int x0,int y0,int x1,int y1,int dark){
    for(int pass=dark?0:1;pass<3;++pass){int r=4-pass;
        for(int d=-r;d<=r;++d)fd_stroke(p,x0,y0+d,x1,y1+d,pass!=1);
        for(int d=-r-2;d<=r+2;++d){int w=r+2-(abs(d)+1)/2;fd_rect(p,x1-w,y1+d,2*w+1,1,pass!=1);}
    }
}
static void frog_props(uint8_t *p,const struct flan_input *s,const struct pet_part *q,bool front){
    int t=q->t,ink=s->dark;
    if(q->act->kind==0){
        /* In from the far side, once around the frog's head and to a stop, as it thinks, out of reach. */
        int u,y,hover=HOME_U+30;
        fly_at(t,s->shared==2?146:80,&u,&y);
        bool behind=t>=1250&&t<1650;
        int mx=pet_x(q,HOME_U+4+q->nudge),my=93-q->lift;
        int out=t<2500?0:t<2800?act_eased(t,2500,100):256-act_eased(t,2800,220);
        if(out&&front){int tx=pet_x(q,hover),ty=62;
            tx=mx+(tx-mx)*out/256;ty=my+(ty-my)*out/256;frog_tongue(p,mx,my,tx,ty,ink);
            if(t>=2600)prop(p,FLY(0),tx,ty+3,q->dir);
        }
        if(t<2600&&behind==!front)prop(p,FLY(t/62&1),pet_x(q,u),y+4,-q->dir);
        if(front&&t>=3050&&t<3700)for(int k=-1;k<=1;++k){int d=(t-3050)/60+3;fd_stroke(p,pet_x(q,HOME_U)+k*d,52-d/2+abs(k)*3,pet_x(q,HOME_U)+k*(d+3),49-d/2+abs(k)*3,ink);}
    }else if(q->act->kind==1){
        bool pair=s->shared==2;int leave=pair?2600:1700,x=pet_x(q,HOME_U);
        if(!front){
            if(t>=900&&t<leave+150){int tremble=t<1150?(t/62&1)*2-1:0;
                prop(p,LOG(0),x+tremble,GROUND,q->dir);prop(p,SHURIKEN(0),x+tremble+q->dir*10,94,q->dir);}
            return;
        }
        if(t>=250&&t<900){int u=(pair?150:90)+(HOME_U+12-(pair?150:90))*(t-250)/650;
            prop(p,SHURIKEN(t/62&1),pet_x(q,u),94,q->dir);
            for(int k=0;k<3;++k)fd_stroke(p,pet_x(q,u+10+k*2),82+k*5,pet_x(q,u+20+k*5),82+k*5,ink);}
        smoke(p,x,92,t-880);smoke(p,x,96,t-leave);
        if(pair)smoke(p,pet_x(q,102),70,t-1600);
        int land=pair?2200:2500;
        if(t>=land&&t<land+350)for(int k=-1;k<=1;k+=2){int d=(t-land)/25;fd_stroke(p,pet_x(q,q->u)+k*(16+d),GROUND-1-d/3,pet_x(q,q->u)+k*(20+d),GROUND-3-d/3,ink);}
    }else{
        static const uint8_t stand[3]={63,73,83};
        if(!front){
            for(int k=0;k<3;++k){
                int tall=act_eased(t,k*130,900)*(84-k*5)/256-act_eased(t,4900,900)*90/256;
                int X=pet_x(q,stand[k]);
                int high=74+k,low=98-k,first=1600+170+k*60,second=3200+230+(2-k)*60;
                /* Cut at once, it only slides when the blade is home; the tops go down behind the trail. */
                int d1=t-first-750-k*110,d2=t-second-550-k*90;
                for(int j=0;j<tall;++j){
                    int y=GROUND-j,x=X;
                    for(int i=-3;i<=3;++i){
                        int edge=q->dir*i,yy=y,xx=x+i;
                        if(t>=first&&y<high-edge){if(d1>0){yy+=d1*d1/5200;xx+=q->dir*d1/60;}if(y==high-1-edge)continue;}
                        else if(t>=second&&y<low+edge){if(d2>0){yy+=d2*d2/5200;xx-=q->dir*d2/60;}if(y==low-1+edge)continue;}
                        if(yy>=GROUND||yy<FLAN_HEADER_ROWS)continue;
                        bool line=abs(i)==2||j==tall-1||(j%17==0&&abs(i)<3);
                        fd_pixel(p,xx,yy,abs(i)==3?1:!line);
                    }
                    if(j%17==9&&j>20&&t<first)prop(p,LEAF(k&1),X+(j/17&1?7:-7),y,j/17&1?1:-1);
                }
            }
            return;
        }
        for(int k=0;k<12;++k){
            int d=t-1900-k*130;if(d<0||d>2600)continue;
            int y=44+k*17%30+d/42,u=58+k*23%40+fd_sin(d/9+k*50)*7/256;
            if(y<GROUND-3)prop(p,LEAF((d/180+k)&1),pet_x(q,u),y,k&1?1:-1);
        }
        for(int pass=0;pass<2;++pass){int d=t-(pass?3200:1600),y=pass?98:74,tip,tail;
            if(d<60||d>850)continue;
            tip=pass?112-act_eased(d,0,420)*84/256:28+act_eased(d,0,420)*84/256;tail=pass?112-act_eased(d,250,600)*84/256:28+act_eased(d,250,600)*84/256;
            for(int w=-2;w<=2;++w)fd_stroke(p,pet_x(q,tail),y+w/2+(pass?-4:4),pet_x(q,tip),y+w/2+(pass?4:-4),abs(w)>1);
            fd_stroke(p,pet_x(q,tail),y+(pass?-4:4),pet_x(q,tip),y+(pass?4:-4),0);
        }
    }
}
/* Called while it was busy: a heart, and the next act waits its turn. */
static void pet_heard(uint8_t *p,const struct pet_part *q,unsigned id,const struct flan_duo *duo){
    static const int8_t head[3][2]={{16,72},{22,56},{2,56}};
    for(int i=0;i<FLAN_ACTS;++i){const struct flan_act *b=&duo->acts[i];
        int d=q->t+(id==2&&q->act->kind==1?LOG_WAIT:0)-(int)(b->from*FLAN_CALL_UNIT);
        if(b==q->act||!b->length||!b->seed||d<0||d>=900)continue;
        prop(p,HEART(d<160),pet_x(q,q->u+q->face*head[id][0]),head[id][1]-q->lift-d/110,1);
    }
}
static void pet_props(uint8_t *p,const struct flan_input *s,const struct pet_part *q,unsigned id,bool front){
    if(id==0)luna_props(p,s,q,front);else if(id==1)bunny_props(p,s,q,front);else frog_props(p,s,q,front);
}
