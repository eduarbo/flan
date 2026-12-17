/* SPDX-License-Identifier: GPL-3.0-or-later */
/* The toss key (duo.h): both halves choose the same act, every design answers with one of its own,
 * it grows out of the scene and leaves it as it was, and a pet plays its part without a jump. */
#include "theme.h"
#include "render.h"
#include "scenes.h"
#include "drawing.h"
#include "assets.h"
#include "pet-acts.h"
#include "void-act.h"
#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

enum { W=68,TOP=FLAN_HEADER_ROWS };
static int at(const uint8_t *p,int x,int y){return fd_bit(p,x*160+159-y);}
static unsigned kinds_of(unsigned design){unsigned n=0;while(n<FLAN_ACTS&&flan_act_length(design,n))++n;return n;}
static bool game(unsigned design){return design>=FLAN_SNAKE&&design<=FLAN_PONG;}
static bool same(const struct flan_act *a,const struct flan_act *b){
    return a->ms==b->ms&&a->kind==b->kind&&a->length==b->length&&a->seed==b->seed&&a->hollow==b->hollow&&a->from==b->from;
}

/* Presses at every rhythm, through the radio packet and the clock wrap. */
static void choice(void){
    unsigned voids=0,presses=0;
    for(unsigned design=0;design<FLAN_DESIGN_COUNT;++design)if(flan_design_exists(design)){
        struct flan_duo left={0},right={0};
        struct flan_sync m={.ms=UINT32_MAX-400000u,.peer_design=design};
        struct flan_link link={design,design,design};
        unsigned kinds=kinds_of(design),seen=0;int last=-1;bool hollow=false;
        flan_duo_apply(&left,&m,design);flan_duo_apply(&right,&m,design);
        for(unsigned i=1;i<400;++i){
            m.ms+=12000+i*37%9000;m.toss=i&7;m.hand[i&1]=(m.hand[i&1]+i)&1023;
            struct flan_sync packet;struct flan_link back;
            flan_sync_unpack(flan_sync_pack(&m,&link),&packet,&back);
            assert(back.design==design&&flan_toss_voids(&packet)==flan_toss_voids(&m));
            flan_duo_apply(&left,&m,design);
            flan_duo_apply(&right,&packet,design);
            for(int k=0;k<FLAN_ACTS;++k)assert(same(&left.acts[k],&right.acts[k]));
            const struct flan_act *act=flan_act_next(&left,m.ms),*empty=flan_void_find(&left,m.ms);
            assert(act||empty);                          /* every press answers */
            assert(!empty||!game(design));               /* never over a game */
            assert(!(empty&&hollow)||!kinds);            /* never twice running, if there is anything else */
            if(act){
                seen|=1u<<act->kind;
                if(kinds>1&&last>=0&&!empty&&!hollow&&(i&7))assert(act->kind!=last);
                last=act->kind;
                assert(act->length==flan_act_length(design,act->kind));
            }
            voids+=empty!=NULL&&kinds;presses+=kinds&&!game(design);
            hollow=empty!=NULL;
        }
        assert(seen==(1u<<kinds)-1);
    }
    assert(voids*100/presses>=10&&voids*100/presses<=25);
    printf("PASS: 400 presses in each of %u designs agree on both halves; %u%% of them the Void\n",(unsigned)__builtin_popcountll(FLAN_ACTIVE_DESIGNS),voids*100/presses);
}
/* A burst of presses fills the four places at most, and a missed message never splits the halves. */
static void bursts(void){
    for(unsigned design=0;design<FLAN_DESIGN_COUNT;++design)if(flan_design_exists(design))for(unsigned gap=60;gap<4000;gap=gap*3/2){
        struct flan_duo left={0},right={0};struct flan_sync m={.ms=UINT32_MAX-9000u};
        flan_duo_apply(&left,&m,design);flan_duo_apply(&right,&m,design);
        for(unsigned i=1;i<40;++i){
            m.ms+=gap;m.toss=i&7;flan_duo_apply(&left,&m,design);
            unsigned live=0,light[4]={0};
            for(int k=0;k<FLAN_ACTS;++k)if(left.acts[k].length){++live;if(!left.acts[k].hollow)++light[left.acts[k].kind];}
            assert(live&&live<=FLAN_ACTS);
            if(!flan_acts_queue(design))for(int k=1;k<4;++k)assert(light[k]<=1);
            if(i%5)flan_duo_apply(&right,&m,design);     /* one in five is lost */
        }
        m.ms+=60000;++m.toss;m.toss&=7;
        flan_duo_apply(&left,&m,design);flan_duo_apply(&right,&m,design);
        for(int k=0;k<FLAN_ACTS;++k)assert(same(&left.acts[k],&right.acts[k]));
    }
    puts("PASS: bursts stay within four acts and the halves meet again after lost messages");
}

/* One panel, stepped as the keyboard steps it. The same run without the press is its measure. */
struct run { struct flan_display d;struct flan_input s; };
static struct run runs[4];
static void start(struct run *r,unsigned design,unsigned peer,int side,int dark){
    memset(r,0,sizeof *r);
    r->s=(struct flan_input){.design=design,.side=side,.battery=76,.active=1,.dark=dark,.link=1,.last_key=255,.battery_known=1,
        .show_percent=1,.route={.usb=FLAN_USB_OFF,.bt=FLAN_BT_READY,.active=FLAN_ROUTE_BT},.pet_stage=3,.keymap=1,.shared=design==peer?2:1};
    r->s.sync.peer_design=peer;
    r->s.sync.life=(side?peer:design)==FLAN_LIFE?FLAN_LIFE_LEFT:0;
    if((side?design:peer)==FLAN_LIFE)r->s.sync.life|=FLAN_LIFE_RIGHT;
}
static unsigned differ(const struct run *a,const struct run *b,int from,int until){
    unsigned n=0;for(int x=0;x<W;++x)for(int y=from;y<until;++y)n+=at(a->d.image+8,x,y)!=at(b->d.image+8,x,y);
    return n;
}
static void step(struct run *r,int count,uint32_t t,unsigned toss_at,unsigned serial){
    struct flan_wire wire;
    for(int k=0;k<count;++k){
        bool pressed=toss_at&&t>=toss_at;
        unsigned toss=pressed?serial:serial-1;
        if(r[k].s.sync.toss!=toss||t%4000==0){r[k].s.sync.ms=t;r[k].s.sync.toss=toss&7;}
        /* The two runs compare only when both draw the same instant. */
        r[k].d.drawn_ms=t-5000;
        flan_display_step(&r[k].d,&r[k].s,t);
    }
    if(count==2&&flan_design_is_habitat(r[0].s.design)&&r[0].s.shared==2)for(int h=0;h<2;++h)
        if(flan_display_habitat_peek(&r[h].d,t,&wire)){bool ok=flan_display_habitat_receive(&r[1-h].d,wire,t);flan_display_habitat_commit(&r[h].d,t,ok);}
}
/* Answers: something is seen to happen soon, wherever the act runs, on a pair or on one panel,
 * in both themes; and once it is over nothing of it is left. */
static void answers(void){
    unsigned acts=0,slow=0,residue=0,silent=0;
    for(unsigned design=0;design<FLAN_DESIGN_COUNT;++design)for(unsigned kind=0;kind<kinds_of(design);++kind)
    for(int dark=0;dark<2;++dark)for(int mode=0;mode<3;++mode){
        unsigned peer=mode?design==FLAN_HEAT?FLAN_TOPO:FLAN_HEAT:design,kinds=kinds_of(design);
        int panels=mode?1:2;
        unsigned serial=kind?kind:kinds,press=8000;
        /* Find the moment at which this serial is not the Void's. */
        for(struct flan_sync m={.toss=serial&7};;press+=125){m.ms=press;if(!flan_toss_voids(&m))break;}
        for(int k=0;k<panels;++k){int side=mode?mode-1:k;
            start(&runs[k],design,peer,side,dark);start(&runs[2+k],design,peer,side,dark);}
        unsigned length=flan_act_length(design,kind),first=0,peak=0,left=0;
        bool state=design==FLAN_LIFE||design==FLAN_SOLID||design==FLAN_FRACTALS||flan_design_is_pet(design);
        for(uint32_t t=0;t<=press+length+2000;t+=125){
            step(runs,panels,t,press,serial);step(runs+2,panels,t,0,serial);
            unsigned n=0;
            for(int k=0;k<panels;++k)n+=differ(&runs[k],&runs[2+k],TOP,160);
            if(t<press)assert(!n);
            else{
                if(n>=12&&!first)first=t-press+1;
                if(n>peak)peak=n;
                if(t>=press+length+1000)left+=n;
            }
        }
        if(!first||first>900){++slow;printf("slow: design %u kind %u dark %d mode %d first %u peak %u\n",design,kind,dark,mode,first,peak);}
        if(!state&&left){++residue;printf("residue: design %u kind %u dark %d mode %d left %u\n",design,kind,dark,mode,left);}
        if(!first)printf("silent: design %u kind %u dark %d mode %d\n",design,kind,dark,mode);
        silent+=!first;
        ++acts;
    }
    assert(!residue&&!silent);
    printf("PASS: %u acts answer on pairs and single panels in both themes and leave no trace (%u later than 0.9 s)\n",acts,slow);
}
/* The Void grows from nothing in one piece, takes a good part of the picture and gives it back. */
static void voids(void){
    for(unsigned design=0;design<FLAN_DESIGN_COUNT;++design)if(flan_design_exists(design)&&!game(design))for(int dark=0;dark<2;++dark){
        struct flan_input s={.design=design,.battery=76,.active=1,.dark=dark,.link=1,.shared=2,.sync={.peer_design=design}};
        unsigned most=0;
        for(unsigned seed=0;seed<128;seed+=9){
            struct flan_duo d={.started=true,.design=design};
            d.acts[0]=(struct flan_act){.ms=1000,.length=FLAN_VOID_MS,.seed=seed,.hollow=1};
            for(unsigned t=0;t<FLAN_VOID_MS;t+=250){
                unsigned eaten=0;uint8_t both[2][FLAN_FRAME_BYTES];
                for(int side=0;side<2;++side){
                    uint8_t white[FLAN_FRAME_BYTES],black[FLAN_FRAME_BYTES];
                    memset(white,255,sizeof white);memset(black,0,sizeof black);
                    s.side=side;void_act(white,&s,&d,1000+t);void_act(black,&s,&d,1000+t);
                    for(int x=0;x<W;++x)for(int y=0;y<160;++y){
                        bool drawn=at(white,x,y)==at(black,x,y);
                        if(y<TOP)assert(!drawn);
                        eaten+=drawn;
                    }
                    memcpy(both[side],white,sizeof white);
                }
                if(!t)assert(eaten<120);
                if(t==FLAN_VOID_MS-250)assert(eaten<600);
                if(eaten>most)most=eaten;
            }
        }
        assert(most>5000&&most<2*W*132);
        if(design)break;                                  /* it is the same over every scene */
    }
    puts("PASS: the Void starts small, takes the picture and hands it back, under the header");
}
/* The part a pet plays, from any place it may be in when the key goes down. */
static void parts(void){
    const unsigned pets[]={FLAN_LUNA,FLAN_BUNNY,FLAN_FROG};
    /* No faster than a dash of the frog; the others at a gait their legs can keep. */
    static const int fastest[3][3]={{3,3,3},{3,3,3},{3,3,5}};
    for(unsigned id=0;id<3;++id)for(unsigned kind=0;kind<3;++kind)for(int pair=0;pair<2;++pair)
    for(int home=0;home<2;++home)for(int from=34;from<=102;from+=pair?4:200){
        struct flan_duo d={.started=true,.home=home,.walk_from=flan_world_center(home),.walk_to=flan_world_center(home),.design=pets[id]};
        unsigned length=flan_act_length(pets[id],kind);
        d.acts[0]=(struct flan_act){.ms=UINT32_MAX-3000u,.kind=kind,.length=length,.from=from};
        struct flan_input s={.design=pets[id],.shared=1+pair,.side=home};
        struct pet_part q,old={0};
        assert(pet_play(&q,id,&s,&d,d.acts[0].ms));
        int place=q.dir>0?q.u:FLAN_WORLD-q.u;
        if(pair)assert(abs(place-from)<=1);else assert(q.u==HOME_U);
        assert(!q.lift&&!q.nudge&&!q.gone);
        int top=0;
        for(unsigned t=0;t<length;t+=25){
            assert(pet_play(&q,id,&s,&d,d.acts[0].ms+t));
            assert(q.u>=HOME_U-4&&q.u<=110&&q.lift>=0&&q.lift<=110&&abs(q.nudge)<=10);
            assert(q.pose<=3&&(q.pose!=3||q.index<flan_pets[id].counts[3]));
            assert((q.dir>0)==(pair?!home:id!=1));
            if(t&&!q.gone&&!old.gone){
                int moved=abs(q.u-old.u);if(moved>top)top=moved;
                if(abs(q.lift-old.lift)>10||abs(q.nudge-old.nudge)>6)
                    printf("pet %u kind %u at %u: lift %d to %d, lean %d to %d\n",id,kind,t,old.lift,q.lift,old.nudge,q.nudge);
                assert(abs(q.lift-old.lift)<=10&&abs(q.nudge-old.nudge)<=6);   /* a shake or a sneeze */
            }
            /* Neither foot slides: it only travels while it walks, runs or leaps. */
            if(t&&q.u!=old.u&&!q.gone&&!old.gone)assert(q.pose||old.pose);
            old=q;
        }
        if(top>fastest[id][kind])printf("pet %u kind %u moves %d px in 25 ms\n",id,kind,top);
        assert(top<=fastest[id][kind]);
        /* Home, at rest and facing as it will stay. */
        assert(q.u==HOME_U&&!q.lift&&!q.nudge&&!q.pose&&q.face==1&&!q.gone);
        assert(!pet_play(&q,id,&s,&d,d.acts[0].ms+length));
    }
    /* Pressed in the middle of a walk, at every step of it, on both sides of the clock wrap. */
    for(unsigned id=0;id<3;++id)for(int home=0;home<2;++home)for(unsigned walked=0;walked<3400;walked+=100){
        struct flan_duo d={0};struct flan_sync m={.ms=UINT32_MAX-2500u};
        flan_duo_apply(&d,&m,pets[id]);
        d.home=home;d.walk_from=flan_world_center(!home);d.walk_to=flan_world_center(home);d.walk_ms=m.ms;d.pace=24;
        m.ms+=walked;
        do{++m.ms;m.toss=(m.toss+1)&7;}while(flan_toss_voids(&m));
        d.last.toss=(m.toss+7)&7;
        struct flan_input s={.design=pets[id],.shared=2,.side=home};
        int before=flan_duo_pet(&d,m.ms).x;
        flan_duo_apply(&d,&m,pets[id]);
        struct pet_part q;assert(pet_play(&q,id,&s,&d,m.ms));
        assert(abs((q.dir>0?q.u:FLAN_WORLD-q.u)-before)<=1);
        /* Called twice more while busy: the first waits, and shows the pet heard it. */
        uint32_t first=d.acts[0].ms,length=d.acts[0].length;
        do{m.ms+=640;m.toss=(m.toss+1)&7;}while(flan_toss_voids(&m));
        d.last.toss=(m.toss+7)&7;
        flan_duo_apply(&d,&m,pets[id]);
        assert(d.acts[1].ms==first+length&&d.acts[1].seed==1&&d.acts[1].from==(m.ms-first)/FLAN_CALL_UNIT);
        uint8_t paper[FLAN_FRAME_BYTES]={0},heart[FLAN_FRAME_BYTES]={0};
        pet_play(&q,id,&s,&d,m.ms+250);
        if(!q.gone){pet_heard(heart,&q,id,&d);assert(memcmp(paper,heart,sizeof paper));}
        assert(pet_play(&q,id,&s,&d,first+length)&&q.u==HOME_U);
        struct flan_pet_place rest=flan_duo_pet(&d,first+length+d.acts[1].length);
        assert(rest.x==flan_world_center(home)&&!rest.pose&&rest.left==(home==1));
    }
    puts("PASS: nine parts leave from where the pet is, keep a gait it can walk and bring it home");
}
/* A prop that starts on one panel goes on, pixel for pixel, on the other. */
static void seams(void){
    const unsigned pets[]={FLAN_LUNA,FLAN_BUNNY,FLAN_FROG};unsigned crossings=0;
    for(unsigned id=0;id<3;++id)for(unsigned kind=0;kind<3;++kind)for(int home=0;home<2;++home)
    for(unsigned t=0;t<flan_act_length(pets[id],kind);t+=125){
        struct flan_duo d={.started=true,.home=home,.design=pets[id]};
        d.acts[0]=(struct flan_act){.ms=500,.kind=kind,.length=flan_act_length(pets[id],kind),.from=flan_world_center(home)};
        uint8_t one[2][FLAN_FRAME_BYTES]={{0}},moved[FLAN_FRAME_BYTES]={0};
        struct flan_input s={.design=pets[id],.shared=2};struct pet_part q;
        for(int side=0;side<2;++side){s.side=side;pet_play(&q,id,&s,&d,500+t);
            pet_props(one[side],&s,&q,id,false);pet_props(one[side],&s,&q,id,true);}
        /* The same scene through a window half a panel along. */
        q.camera=32;pet_props(moved,&s,&q,id,false);pet_props(moved,&s,&q,id,true);
        if(id==0&&kind==2)continue;                       /* snow wraps each panel on its own */
        for(int x=0;x<W;++x)for(int y=TOP;y<150;++y){
            int world=x+32,expected=at(one[world/W],world%W,y);
            if(at(moved,x,y)!=expected)printf("pet %u kind %u home %d at %u: world %d row %d\n",id,kind,home,t,world,y);
            assert(at(moved,x,y)==expected);
            crossings+=expected&&abs(world-68)<3;
        }
    }
    assert(crossings>200);
    printf("PASS: props cross the seam whole (%u lit pixels beside it)\n",crossings);
}
int main(void){
    setbuf(stdout,NULL);
    choice();bursts();parts();seams();voids();answers();
}
