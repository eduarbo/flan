/* SPDX-License-Identifier: GPL-3.0-or-later */
/* The cat between surprises, as typing itself moves it: each paw's hit flashes where it meets the
 * keys, the sound of the keys is written beside it in manga letters, a fast burst brings the shades
 * down onto its eyes, a long one the focus lines and the rumble, and the pause after it a last slam
 * before the shades go. All of it is drawn on the left half only, from this half's own keys. */
#pragma once
#include "drawing.h"
#include "face-art.h"

enum { CAT_HOT = 1840, CAT_COOL = 900, CAT_DROP = 650, CAT_X = 17, CAT_EYES = 21, CAT_GONE = -100 };
/* The keys typed since the last frame, by the paw that typed last. `heat` is the keys of about the
 * last 1.2 s, of 256: 6 keys a second keep it at CAT_HOT. */
static void cat_hear(struct flan_bongo *b,uint32_t now,unsigned typed,unsigned paw,uint32_t dt){
    b->heat=(uint16_t)(dt>=1200?0:b->heat*(1200-dt)/1200);
    uint32_t key=b->hit_ms[b->last];
    if(typed){
        bool pause=now-key>1000;
        b->heat=(uint16_t)(b->heat+typed*256>60000?60000:b->heat+typed*256);
        b->run=(uint16_t)(pause?typed:b->run+typed);
        /* A sound is written on one side until it has four letters or the keys stop; the next one
         * answers from the other side. */
        unsigned k=b->side;
        if(now-b->word_ms[k]>450||b->word[k]>=4){if(b->word[k])k^=1;b->side=(uint8_t)k;b->word[k]=0;b->fast[k]=b->worn==1;}
        b->word[k]=(uint8_t)(b->word[k]+typed>4?4:b->word[k]+typed);b->word_ms[k]=now;
        b->last=(uint8_t)paw;key=now;
    }
    if(!b->worn&&b->heat>=CAT_HOT&&b->run>=12){b->worn=1;b->on_ms=now;++b->bursts;}
    else if(b->worn==1&&now-b->on_ms>2600){
        /* A long run ends on a slam; a slowing one lets them go quietly. */
        if(now-key>=900){b->worn=b->run>=40?3:2;b->off_ms=now;}
        else if(b->heat<CAT_COOL){b->worn=2;b->off_ms=now;}
    }else if(b->worn>1&&now-b->off_ms>2400)b->worn=0;
}
/* How far above its place on the eyes the pair is now, or CAT_GONE. Down they fall
 * straight, as anything dropped does; up they are lifted away, or they slip down the nose for a
 * look over them first, every other time. */
static int cat_shades_lift(const struct flan_bongo *b,uint32_t now){
    int t=(int)(now-b->on_ms),high=CAT_EYES+44;
    if(!b->worn)return CAT_GONE;
    if(b->worn==1||(int)(now-b->off_ms)<0)
        return t<CAT_DROP?high-high*t/CAT_DROP*t/CAT_DROP:t<CAT_DROP+110?-1:0;
    t=(int)(now-b->off_ms)-(b->worn==3?450:0);
    if(t<0)return 0;
    if(b->bursts&1){
        if(t<900)return -fd_clamp(t/40,0,6);
        t-=900;
        if(t<500)return -6+(high+6)*t/500*t/500;
    }else if(t<500)return high*t/500*t/500;
    return CAT_GONE;
}
/* Columns of the shades, rows 0-5: the bar, then two lenses, wide at the top. */
static const uint8_t shade_cols[28]={1,7,15,31,31,63,63,63,63,63,31,31,15,1,1,1,7,15,31,31,63,63,63,63,63,31,31,15};
/* Black on both themes with a rim of paper, sloped as the face is, a row down every three columns.
 * `sweep` is the column a glint is crossing, or less than -6 for none. */
static void cat_shades(uint8_t *p,int x0,int y0,int sweep){
    for(int pass=0;pass<2;++pass)for(int u=0;u<28;++u)for(int v=0;v<6;++v){
        int x=x0+u,y=y0+(u+1)/3+v;
        if(!(shade_cols[u]>>v&1)||y<FLAN_HEADER_ROWS+1)continue;
        bool light=v&&((u%15==3&&v==2)||(u%15==4&&v==1)||(u+v-sweep>=0&&u+v-sweep<3));
        if(pass)fd_pixel(p,x,y,light);else fd_rect(p,x-1,y-1,3,3,1);
    }
}
/* Inverts what is there: a star shows on paper and on the lens alike. */
static void cat_flip(uint8_t *p,int x,int y){
    if(x>=0&&x<68&&y>=FLAN_HEADER_ROWS&&y<FLAN_CONTENT_END)fd_pixel(p,x,y,!fd_bit(p,x*160+159-y));
}
static void cat_star(uint8_t *p,int x,int y,int r){
    cat_flip(p,x,y);
    for(int k=1;k<=r;++k){cat_flip(p,x-k,y);cat_flip(p,x+k,y);cat_flip(p,x,y-k);cat_flip(p,x,y+k);}
}
/* A paw's hit: three streaks on the way it came down, gone in 120 ms, and at its tip a small star
 * that opens and is gone in 180 ms. `big` is the last slam's. */
static void cat_spark(uint8_t *p,int h,int desk,int age,int big,int ink){
    if(age<0||age>=180)return;
    int x=h?47:13,y=desk+(h?33:24),dir=h?1:-1;
    /* The streaks cross the cat and the dark alike: they invert what they pass over. */
    if(age<120)for(int k=0;k<3;++k)for(int j=0;j<5+big;++j)cat_flip(p,x+dir*(k*3-j/3),y-(k==1)-big+j);
    int r=2+age/60+big,cx=h?58:3,cy=desk+(h?49:31);
    for(int pass=0;pass<2;++pass)for(int a=0;a<4;++a)for(int k=age<60?0:r-2;k<=r;++k){
        int X=cx+(a==0?k:a==2?-k:0),Y=cy+(a==1?k:a==3?-k:0);
        if(pass)fd_pixel(p,X,Y,ink);else fd_rect(p,X-1,Y-1,3,3,!ink);
    }
}
/* A word of manga letters, slanted, rising `rise` a letter; rims first, so no letter cuts another. */
static void cat_word(uint8_t *p,const uint8_t *word,int n,int x,int y,int step,int rise,int ink){
    for(int pass=0;pass<2;++pass)for(int k=0;k<n;++k)for(int j=0;j<10;++j)for(int i=0;i<12;++i){
        if(!(cat_glyphs[word[k]][j]>>(15-i)&1))continue;
        int X=x+k*step+i+(9-j)/4,Y=y-k*rise+j;
        if(Y<FLAN_HEADER_ROWS+1)continue;
        if(pass)fd_pixel(p,X,Y,ink);else fd_rect(p,X-1,Y-1,3,3,!ink);
    }
}
static const uint8_t cat_kata[4]={G_KA,G_TA,G_KA,G_TA},cat_dada[4]={G_DA,G_DA,G_DA,G_DA},cat_slam[5]={G_TSU,G_TA,G_CHO,G_N,G_BANG},
    cat_sucha[3]={G_SU,G_CHI,G_YA},cat_kira[3]={G_KI,G_RA,G_TSU},cat_gogo[3]={G_GO,G_GO,G_GO};
/* Long at full speed: lines from the edges of the art towards the cat, drawn behind it, broad where
 * they start, redrawn each tenth of a second. */
static void cat_focus(uint8_t *p,uint32_t now,int ink){
    unsigned seed=now/100*2654435761u;
    for(int k=0;k<16;++k){
        seed=seed*1103515245u+12345u;
        int x=k<4?6+k*16+(int)(seed>>9&7):k&1?67:0,y=k<4?FLAN_HEADER_ROWS+1:FLAN_HEADER_ROWS+3+(k-4)/2*12+(int)(seed>>12&7);
        int dx=34-x,dy=64-y,len=90+(int)(seed>>16&63);
        fd_stroke(p,x,y,x+dx*len/256,y+dy*len/256,ink);
        fd_stroke(p,x+(k<4),y+(k>=4),x+dx*len/700,y+dy*len/700,ink);
    }
}
/* The cat at its keyboard: its sprite, the paws that struck, their flashes, the shades and the
 * sound. `low`: asleep on a low cell, with none of it. */
static void cat_scene(uint8_t *p,const struct flan_input *s,struct flan_bongo *b,const struct flan_duo *duo,uint32_t now,bool low){
    const struct flan_act *a;
    int ink=s->dark,lift=low?CAT_GONE:cat_shades_lift(b,now),t=act_age(duo,2,now,&a);
    /* The concert brings a pair down on its second bar, unless the cat already wears one. */
    if(t>=0&&!low){int drop=act_held(t-900,900,a->length-900,600);
        if(drop>0){int high=(256-drop)*(CAT_EYES+44)/256;if(lift==CAT_GONE||high<lift)lift=high;}}
    int since=(int)(now-b->on_ms)-CAT_DROP,slam=b->worn==3?(int)(now-b->off_ms)-150:-1;
    bool worn=b->worn==1&&!low,intense=worn&&since>6500&&b->heat>=CAT_HOT;
    if(intense)cat_focus(p,now,ink);
    /* The pair lands with a nod, and the chin comes up while it glints. */
    int desk=36+bongo_bob(duo,now)+(worn&&since>=0&&since<120)-(worn&&since>=200&&since<650);
    uint8_t *sprite=b->pixels;
    flan_art_need(FLAN_ART_BONGO);
    fd_decode(flan_bongo_data,flan_bongo_offsets,(low?3:0)*2+!!s->dark,sprite,512);
    for(int y=0;y<64;++y)for(int x=0;x<64;++x)fd_pixel(p,x+2,y+desk,fd_bit(sprite,y*64+x));
    if(low)return;
    /* The artwork's pose 2 is the left paw; pose 1 is the right paw. */
    int age[2];
    for(unsigned h=0;h<2;++h){
        unsigned elapsed=now-b->hit_ms[h];
        int struck=bongo_strike(s,duo,now,h);
        if(struck>=0&&(unsigned)struck<elapsed)elapsed=(unsigned)struck;
        if(slam>=0&&h==b->last&&(unsigned)slam<elapsed)elapsed=(unsigned)slam;
        age[h]=elapsed<200?(int)elapsed:-1;
        if(elapsed<190){
            fd_decode(flan_bongo_data,flan_bongo_offsets,(h?1:2)*2+!!s->dark,sprite,512);
            int x0=h?36:4,x1=h?48:16,y0=h?29:22,y1=h?49:41;
            for(int y=y0;y<=y1;++y)for(int x=x0;x<=x1;++x)fd_pixel(p,x+2,y+desk,fd_bit(sprite,y*64+x));
        }
    }
    for(unsigned h=0;h<2;++h)cat_spark(p,(int)h,desk,age[h],slam>=0&&slam<200&&h==b->last?2:0,ink);
    if(lift!=CAT_GONE){
        int y0=desk+CAT_EYES-lift,glint=since-250,cycle=glint%3200;
        cat_shades(p,CAT_X,y0,worn&&glint>=0&&cycle<300?cycle*44/300-8:-9);
        if(worn&&glint>=0&&cycle>=300&&cycle<700)cat_star(p,CAT_X+28,y0+7,cycle<400||cycle>=600?2:3);
    }
    /* The sound: the ceremony's own while the pair lands, the rumble at length, the slam, or the keys. */
    if(worn&&since>=0&&since<450)cat_word(p,cat_sucha,3,3,40,9,1,ink);
    else if(worn&&since>=550&&since<1250)cat_word(p,cat_kira,3,36,36,9,1,ink);
    else if(intense){int k=(int)(now/90%3);cat_word(p,cat_gogo,3,8+(k==1),44-(k==2),14,4,ink);}
    else if(slam>=0&&slam<950)cat_word(p,cat_slam,5,b->last?20:2,42,9,1,ink);
    else if((!worn||since>=1250)&&b->word[b->side]&&now-b->word_ms[b->side]<420){unsigned k=b->side;
        cat_word(p,b->fast[k]?cat_dada:cat_kata,b->word[k],k?30:1,k?36:42,b->fast[k]?10:9,b->fast[k]?3:2,ink);}
}
