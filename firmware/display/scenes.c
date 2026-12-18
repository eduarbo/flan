/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "aquarium.h"
#include "scenes.h"
#include "city.h"
#include "solid.h"
#include "assets.h"
#include "drawing.h"
#include "acts.h"
#include <stdio.h>
#include <string.h>

/* A four-pointed star, its arms lit only while it glints. */
static void spark(uint8_t *p,int x,int y,bool glint,int ink){
    fd_pixel(p,x,y,ink);
    if(glint){fd_rect(p,x-1,y,3,1,ink);fd_rect(p,x,y-1,1,3,ink);}
}
static bool right_panel(const struct flan_input *s) {
#if defined(CONFIG_ZMK_SPLIT_ROLE_CENTRAL)
    (void)s; return false;
#elif defined(CONFIG_ZMK_SPLIT)
    (void)s; return true;
#else
    return s->side;
#endif
}
static void poly(uint8_t *p,const int points[][2],int n,int ink){
    for(int i=0;i<n;++i)fd_stroke(p,points[i][0],points[i][1],points[(i+1)%n][0],points[(i+1)%n][1],ink);
}
/* The WPM, large, over its unit: what the scenes whose box once held the layer now show in it. */
static void wpm_readout(uint8_t *p,const struct flan_input *s,int y,int sy,int fg){
    char b[8];snprintf(b,sizeof(b),"%u",s->wpm);fd_tall(p,b,y,2,sy,fg);fd_center(p,"WPM",y+7*sy+5,1,fg);
}
/* The designs that show the layer in their own way, on the left half (render.c leaves them the band). */
bool flan_design_owns_layer(const struct flan_input *s){
    return !right_panel(s)&&(s->design==FLAN_MAGI||s->design==FLAN_TOPO);
}
int flan_content_bottom(const struct flan_input *s){(void)s;return FLAN_CONTENT_END;}
/* Not the base layer: a design shows it filled, as the band's ticket does. */
static bool layer_held(const struct flan_input *s){return s->layer!=s->layer_base;}
static bool layer_locked(const struct flan_input *s){return s->layer_mark==FLAN_LAYER_LOCKED;}
static void slashes(uint8_t *p,int x,int y,int w,int h,int fg){for(int j=y;j<y+h;++j)for(int i=x;i<x+w;++i)if((i+j)%5<2)fd_pixel(p,i,j,fg);}
bool flan_design_is_pet(unsigned id){return id==FLAN_LUNA||id==FLAN_BUNNY||id==FLAN_FROG;}
bool flan_design_rests(unsigned id){return id==FLAN_BONGO||id==FLAN_SEESAW||id==FLAN_HEAT;}
bool flan_design_spans(unsigned id){return id==FLAN_FRACTALS||flan_design_is_game(id)||flan_design_is_habitat(id)||flan_design_is_pet(id)||id==FLAN_AQUARIUM||id==FLAN_LIFE||id==FLAN_FIELD||id==FLAN_SOLID;}
/* Eight-pixel landscape tiles, in ink on the panel's paper. The little landmarks sit
 * in world coordinates so a running pet crosses one continuous trail. */
static const uint8_t landmarks[][8] = {
    {0x10,0x38,0x10,0x7c,0x38,0xfe,0x10,0x10}, /* pine */
    {0x08,0x14,0x2a,0x14,0x08,0x49,0x2a,0x1c}, /* meadow flower */
    {0x42,0x66,0x66,0x42,0x4a,0x5a,0x66,0x42}, /* reeds */
    {0x0c,0x18,0x30,0x30,0x31,0x1e,0x0c,0x00}, /* crescent */
    {0x00,0x1c,0x22,0x61,0x80,0x7e,0x00,0x00}, /* cloud */
    {0x00,0x00,0x28,0x54,0x00,0x00,0x00,0x00}, /* distant bird */
};
static void landmark(uint8_t *p, int tile, int x, int y, int scale, int ink) {
    for (int row=0; row<8; ++row) for (int col=0; col<8; ++col)
        if (landmarks[tile][row] & (128u >> col)) fd_rect(p,x+col*scale,y+row*scale,scale,scale,ink);
}
enum { TRAIL_Y = 119 };
static int terrain_ridge(int world,unsigned id){int wx=world+200000;return 83+fd_sin(wx*2+id*39)*6/256+fd_sin(wx*5)*2/256;}
static void terrain(uint8_t *p, unsigned id, unsigned side, int ink, int camera, bool span, uint32_t clock) {
    int world = flan_world_x(side) + camera;
    for (int x=0; x<68; ++x) {
        int wx = x+world+200000;
        int ridge = terrain_ridge(x+world,id);
        if ((wx%6)<4) fd_pixel(p,x,ridge,ink);
        if (id == 0 && (wx&3)==0) fd_pixel(p,x,ridge+2,ink);
        /* A trail of stone, a grassy lip, or the tops of stepping stones on water. */
        int seam = wx % (id == 0 ? 18 : id == 1 ? 11 : 22);
        fd_pixel(p,x,TRAIL_Y,ink);
        if (id == 2 ? seam > 3 : seam < 3) fd_pixel(p,x,TRAIL_Y+2+(seam&1),ink);
        if (id == 2 && (wx+4)%19<7) fd_pixel(p,x,TRAIL_Y+5,ink);
        for(int row=0;row<4;++row)if(((wx+row*8)*13)%19<3){
            int y=140+row*5+(wx/9+row)%3;
            fd_pixel(p,x,y,ink);
            if(id==2)fd_rect(p,x-1,y,4,1,ink);
            else if(id==1)fd_pixel(p,x+1,y-1,ink);
        }
    }
    /* The far bank scrolls more slowly than the trail. A motif is
     * anchored in one world, including when it straddles the bezel. */
    int off=span?flan_world_x(side):0,width=span?136:68;
    int sky_x=40-off-(camera/4+16000+(id==1?(int)(clock/235u):0))%160;
    if(sky_x < -20)sky_x+=160;
    if(id==0){
        if(ink)landmark(p,3,sky_x,39,2,ink);
        else{
            fd_circle(p,sky_x+7,46,5,ink);
            for(int a=0;a<256;a+=32)
                fd_stroke(p,sky_x+7+fd_sin(a)*7/256,46+fd_sin(a+64)*7/256,
                            sky_x+7+fd_sin(a)*9/256,46+fd_sin(a+64)*9/256,ink);
        }
        if(ink)for(int i=0;i<12;++i){
            int x=(i*41+12)%width-off,y=33+i*31%32;
            if(x<sky_x-2||x>sky_x+17)spark(p,x,y,fd_sin(clock/19+i*53)>201,ink);
        }
    }else if(id==1){
        landmark(p,4,sky_x,45,2,ink);
        /* Keep the full 8 px cloud in the wrap margin as it leaves. */
        landmark(p,4,(sky_x+off+85+8)%160-8-off,55,1,ink);
    }
    for(int tile=(world+74000)/37-1;tile<=(world+74068)/37;tile++){
        unsigned seed=(unsigned)tile*2654435761u;
        int x=tile*37-74000-world+3+(seed>>24)%13;
        int base=id==0?terrain_ridge(x+3+world,id):TRAIL_Y;
        landmark(p,id,x,base-7,1,ink);
        if(id==0){
            int step=7+(seed>>15)%8,sz=(seed&2)?2:1;
            int foot=terrain_ridge(x+step+3*sz+world,id);
            landmark(p,id,x+step,foot+1-8*sz,sz,ink);
        }
    }
    /* Birds fly over Luna, butterflies visit the flowers and the pond
     * has dragonflies. Each visits a different lane and at its own pace. */
    unsigned pass=clock/11200u,age=clock%11200u;
    int dir=(pass+id)&1?-1:1;
    int progress=-28+(int)age*(width+56)/11200;
    for(int i=0;i<1+(int)(pass%3);++i){
        int x=(dir>0?progress:width-progress)-off-dir*10*i;
        if(x < -5||x >= 73)continue;
        int y=39+(pass*13+id*21)%25+i*4+fd_sin(clock/(id?14:45)+i*53)*(id?8:3)/256;
        int beat=(clock/(id?137:216)+i)%3;
        if(id==0){
            /* The wings pass in front of the crescent or sun. */
            int tilt=beat-1;
            if(tilt){
                fd_rect(p,x-1,y-1,3,3,!ink);
                fd_rect(p,x-3,y+tilt-1,7,3,!ink);
                for(int k=-1;k<=1;k+=2)fd_rect(p,x+3*k-1,y+2*tilt-1,3,3,!ink);
            }else fd_rect(p,x-4,y-1,9,3,!ink);
            for(int k=-1;k<=1;k+=2)fd_stroke(p,x,y,x+k*3,y+tilt*2,ink);
        }else if(id==1){
            fd_rect(p,x-2-beat,y-3,5+beat*2,6,!ink);
            fd_rect(p,x-1,y+2,3,2,!ink);
            fd_rect(p,x,y-1,1,4,ink);
            for(int k=-1;k<=1;k+=2){
                fd_stroke(p,x,y,x+k*(1+beat),y-2,ink);
                fd_stroke(p,x,y,x+k*(1+beat),y+1,ink);
            }
        }else{
            fd_rect(p,x-dir-4,y-2,9,4,!ink);
            fd_rect(p,x-dir-2,y-beat-2,5,5+2*beat,!ink);
            fd_stroke(p,x-4*dir,y,x+2*dir,y,ink);
            fd_rect(p,x+dir,y-1,2,2,ink);
            for(int k=-1;k<=1;k+=2)fd_stroke(p,x,y,x-2*dir,y+k*(beat+1),ink);
        }
    }
}
/* Read the packed source columns once per layer. A strip of paper just
 * outside the silhouette keeps clouds, pines and insects behind the pet.
 * Stop that strip at the trail so the feet still touch the ground. */
static void pet_sprite(uint8_t *p,const struct flan_pet *art,const uint8_t *plane,
                       const uint8_t *mask,int ox,int oy,bool flip,bool dark){
    int scale=art->scale;
    for(int layer=dark?2:1;layer>=0;--layer){
        for(int col=0;col<art->w;++col){
            int x=ox+scale*(flip?art->w-1-col:col);
            if(x+scale+layer<=0||x-layer>=68)continue;
            int start=-1;
            for(int row=0,bit=col;row<=art->h;++row,bit+=art->w){
                if(row<art->h&&fd_bit(mask,bit)&&(layer||!fd_bit(plane,bit))){
                    if(start<0)start=row;
                    continue;
                }
                if(start<0)continue;
                int y=oy+start*scale,h=(row-start)*scale;
                if(layer==2){
                    int bottom=y+h+2;
                    if(bottom>TRAIL_Y)bottom=TRAIL_Y;
                    fd_rect(p,x-2,y-2,scale+4,bottom-y+2,0);
                }else if(layer==1&&dark){
                    /* One pixel along each normal, leaving the corners open. */
                    fd_rect(p,x-1,y,scale+2,h,1);
                    fd_rect(p,x,y-1,scale,h+2,1);
                }else if(layer==1){
                    int bottom=y+h<TRAIL_Y?y+h+1:y+h;
                    fd_rect(p,x-1,y-1,scale+2,bottom-y+1,1);
                }else fd_rect(p,x,y,scale,h,0);
                start=-1;
            }
        }
    }
}
#include "pet-acts.h"
static __attribute__((noinline)) void pet(uint8_t *p,const struct flan_input *s,uint32_t t,uint32_t key_age,uint32_t action_age,const struct flan_duo *duo,uint32_t now,uint8_t *plane,uint32_t travel){
    unsigned id=s->design==FLAN_LUNA?0:s->design==FLAN_BUNNY?1:2;
    const struct flan_pet *art=&flan_pets[id];
    _Static_assert(FLAN_ART_BUNNY==FLAN_ART_LUNA+1&&FLAN_ART_FROG==FLAN_ART_LUNA+2,"the pets' art groups follow flan_pets");
    flan_art_need((enum flan_art_group)(FLAN_ART_LUNA+id));
    bool awake=s->usb||s->battery>=10,span=duo&&s->shared==2;
    struct flan_pet_place place={.x=34,.left=id==1};
    struct pet_part part;
    bool playing=awake&&pet_play(&part,id,s,duo,now);
    if(playing){
        place=(struct flan_pet_place){.x=part.dir>0?part.u:FLAN_WORLD-part.u,.pose=part.pose==3?0:part.pose,.left=part.face*part.dir<0};
    }else if(span){
        place=flan_duo_pet(duo,now);
        if(!awake||(!s->active&&!place.pose))
            place=(struct flan_pet_place){.x=flan_world_center(duo->home),.left=duo->home};
    }
    bool staged=span||playing;
    bool moving=staged?place.pose:awake&&s->active&&key_age<1200;
    unsigned jump_ms = id == 0 ? 600 : id == 1 ? 450 : 660;
    bool trick=playing&&part.pose==3,jumping = !staged && moving&&action_age<jump_ms;
    unsigned gait=id==0?(staged?place.pose:s->wpm>=40?2:1):1;
    unsigned pose=jumping||trick?3:moving?gait:0;
    uint32_t clock=span?flan_duo_phase(duo,now):t;
    uint32_t stride=staged?(uint32_t)(place.left?FLAN_WORLD-place.x:place.x):travel>>8;
    /* Advance the gait in the direction of travel, including the return. */
    unsigned index=trick?part.index:jumping?action_age*art->counts[pose]/jump_ms:
        moving?((id?5u:0u)+stride*art->counts[pose]/(id==0?18u:32u))%art->counts[pose]:
        (clock/(id?125:200))%art->counts[pose];
    if(playing){if(part.look&&!pose)index=0;part.index=(uint8_t)index;}
    unsigned frame=art->starts[pose]+(awake?index:0);
    size_t bytes=(art->w*art->h+7)/8;
    fd_decode(art->data,art->offsets,frame,plane,bytes*2);
    if(playing&&part.look)pet_face(plane,art,id,frame,part.look);
    int width=art->w*art->scale;
    int jump=jumping?fd_sin((int)(action_age*128/jump_ms))*(id==0?11:id==1?10:17)/256:playing?part.lift:0;
    /* The running sheets include up to 12 px of air. Keep a small spring
     * between footfalls, not a second jump on top of the first. */
    static const uint8_t air[2][12]={{3,6,6,3,0,0,3,5,5,2,0,0},{3,4,4,2,0,0,3,4,4,2,0,0}};
    int sole=id==0?21:id==1?(pose==3?36:42):(pose==3?23+(int)index/2*2:29);
    int drop=pose==1&&id?air[id-1][index]:0;
    int off=span?flan_world_x(right_panel(s)):0,centre=playing?place.x-part.camera+part.nudge*part.face*part.dir:place.x-off;
    int ox=centre-width/2,oy=TRAIL_Y-(sole+1)*art->scale-jump+drop;
    int camera=span?0:(int)((travel>>8)%50000)*(id==1?-1:1)+(playing?(part.u-HOME_U)*part.dir:0);
    terrain(p,id,right_panel(s),s->dark,camera,span,awake?clock:0);
    bool flip=place.left!=(id==1);
    if(playing)pet_props(p,s,&part,id,false);
    if(playing&&part.gone){pet_props(p,s,&part,id,true);return;}
    if(ox+width<=0||ox>=68){
        if(!playing){
            /* Between the far ridge and the flowers along the trail. */
            int y = TRAIL_Y - 17;
            fd_rect(p,22,y,24,1,s->dark);
            for(int i=0;i<5;++i)fd_rect(p,ox<0?22+i:45-i,y-i,1,2*i+1,s->dark);
        }
    }else{
        int shadow=14-(jump+drop)/2;
        fd_rect(p,centre-shadow,TRAIL_Y+1,2*shadow,1,s->dark);
    }
    pet_sprite(p,art,plane,plane+bytes,ox,oy,flip,s->dark);
    if(!playing)return;
    if(id==0&&part.act->kind==2&&part.t<5200)snow_cap(p,art,plane+bytes,ox,oy,flip,act_eased(part.t,900,3800)*6/256,s->dark);
    pet_props(p,s,&part,id,true);
    pet_heard(p,&part,id,duo);
}
static unsigned isqrt(unsigned n){
    unsigned root=0,bit=1u<<20;while(bit>n)bit>>=2;
    while(bit){if(n>=root+bit){n-=root+bit;root=(root>>1)+bit;}else root>>=1;bit>>=2;}return root;
}
#include "instrument-acts.h"
/* A filled ellipse, from row `top` down. */
static void ellipse(uint8_t *p,int cx,int cy,int rx,int ry,int top,int ink){
    for(int y=-ry;y<=ry;++y)if(cy+y>=top){int w=(int)isqrt((unsigned)(rx*rx*(ry*ry-y*y)/(ry*ry)));fd_rect(p,cx-w,cy+y,2*w+1,1,ink);}
}
/* One eye: open, looking (dx, dy) from its centre, or closed with its lashes; a low cell droops its lid. */
static void eye(uint8_t *p,const struct flan_input *s,int cx,int cy,int rx,int ry,struct look look,uint32_t now){
    int fg=s->dark,bg=!fg,w=rx-3,depth=ry/3;
    int dx=look.dx,dy=look.dy,blink=look.blink,squint=look.squint,focus=look.focus;
    if(blink>=8){
        for(int x=-w;x<=w;++x)fd_rect(p,cx+x,cy+2+(w*w-x*x)*depth/(w*w),1,rx>20?3:2,fg);
        for(int i=-2;i<=2;++i){int x=i*w*3/8,y=cy+2+(rx>20?3:2)+(w*w-x*x)*depth/(w*w);fd_stroke(p,cx+x,y,cx+x+i,y+ry/8,fg);}
        return;
    }
    ellipse(p,cx,cy,rx,ry,0,fg);ellipse(p,cx,cy,rx-2,ry-2,0,1);
    int px=rx*(12-focus)/27,py=ry*(13-focus)/40,hl=rx>20?4:2;
    ellipse(p,cx+dx,cy+dy,px,py,0,0);fd_rect(p,cx+dx-px/2,cy+dy-py/2-1,hl,hl,1);fd_rect(p,cx+dx+px/4,cy+dy+py/3,hl/2,hl/2,1);
    if(look.spiral)eye_spiral(p,cx,cy,rx,ry,look.spiral,(int)(now&0xffffffu));
    /* a modifier held: the lids come down, a sideways look */
    if(blink>squint)squint=blink;
    if(squint)for(int x=-rx;x<=rx;++x){
        int half=(int)isqrt((unsigned)(ry*ry*(rx*rx-x*x)/(rx*rx)));
        int target=cy+2+(w*w-(x*x>w*w?w*w:x*x))*depth/(w*w);
        int upper=cy-half+(target-cy+half)*squint/8;
        int lower=cy+half+(target-cy-half)*squint/8;
        fd_rect(p,cx+x,cy-ry-1,1,upper-cy+ry+1,bg);
        fd_rect(p,cx+x,lower+1,1,cy+ry-lower+1,bg);
        if(x>=-w&&x<=w){fd_pixel(p,cx+x,upper,fg);fd_pixel(p,cx+x,lower,fg);}
    }
    if(s->battery<10&&!s->usb){
        int edge=cy-ry+ry*34/40,h=edge-(cy-ry),half=(int)isqrt((unsigned)(rx*rx*(ry*ry-(edge-cy)*(edge-cy))/(ry*ry)));
        fd_rect(p,cx-rx-1,cy-ry-1,2*rx+3,h+1,bg);fd_rect(p,cx-half,edge,2*half+1,2,fg);
    }
}
/* The eyes track the physical key, blink together on the clock they share, droop when the
 * cell is low and close when the keyboard rests. One eye on each display when both show them; both
 * eyes on one display otherwise. */
static void eyes(uint8_t *p,const struct flan_input *s,const struct flan_duo *duo,uint32_t now,const struct flan_motion *motion){
    int fg=s->dark;
    bool awake=s->active,pair=duo&&s->shared==2;
    int dx = motion->x, dy = motion->y;
    uint32_t beat = now % 5200;
    if ((now / 5200) % 3 == 0 && beat >= 2300) beat -= 2300;
    /* Hold the closed pose for one full battery frame, rather than a single millisecond. */
    int blink = !awake ? 8 : beat < 128 ? (int)beat / 16 : beat < 256 ? 8 : beat < 384 ? (384 - (int)beat) / 16 : 0;
    if (awake && s->battery < 10 && !s->usb) blink = 0;
    int squint=flan_modifiers_merged(s->modifiers)?3:0,focus=s->wpm>=80?4:s->wpm>=50?2:0;
    for(int k=0;k<(pair?1:2);++k){
        int cx=pair?34:17+34*k;
        struct look look={dx,dy,blink,squint,focus,0};
        if(awake)eyes_look(s,duo,now,cx+act_left(s),&look);
        if(!pair){look.dx/=2;look.dy/=2;}
        eye(p,s,cx,86,pair?27:14,pair?40:30,look,now);
    }
    if(awake)eyes_actors(p,s,duo,now);
    if(!awake)fd_center(p,"ZZZ",pair?120:122,2,fg);
    else if (!right_panel(s)) flan_sparkline(p,s,8,133,52,10,fg);
}
static int balance_round(int value,int divisor){return (value+(value<0?-divisor/2:divisor/2))/divisor;}
/* Sand keeps a horizontal surface under gravity while the beam changes angle. */
static void sand_pan(uint8_t *p,const struct flan_sand *sand,unsigned mass,int hand,int cx,int cy,int scale,uint32_t now,int fg){
    int half=22/scale,height=(int)isqrt(mass)/scale,bg=!fg;
    /* A shallow, open brass pan and the load-bearing pin below it. */
    fd_stroke(p,cx-half,cy-2,cx-half+3,cy+2,fg);fd_stroke(p,cx-half+3,cy+2,cx+half-3,cy+2,fg);
    fd_stroke(p,cx+half-3,cy+2,cx+half,cy-2,fg);fd_rect(p,cx-1,cy+3,3,4,fg);
    for(int x=-height;x<=height;++x){int h=height-(x<0?-x:x);
        for(int y=0;y<h;++y)fd_pixel(p,cx+x,cy-1-y,((x*17+y*11)&7)==0&&y+2<h?bg:fg);
    }
    /* Drops start at the nozzle; their acceleration, not a growing rectangle, fills the pan. */
    int top=scale==1?58:69;
    fd_stroke(p,cx-4,top-5,cx-1,top-1,fg);fd_stroke(p,cx+4,top-5,cx+1,top-1,fg);
    for(unsigned i=0;i<sand->count;++i){const struct flan_grains *g=&sand->drops[(sand->head+i)&7];uint32_t age=now-g->ms;
        if(age>=FLAN_SAND_FLIGHT)continue;
        unsigned n=g->amount[hand]<6?g->amount[hand]:6;
        for(unsigned j=0;j<n;++j){unsigned delay=j*37;if(age<delay)continue;
            int q=(int)((age-delay)*256/(FLAN_SAND_FLIGHT-delay));
            int x=cx+(int)((g->ms/37+j*13)%7)-3;
            int y=top+(cy-height-1-top)*q*q/65536;
            fd_pixel(p,x,y,fg);if(q>120&&j%2==0)fd_pixel(p,x,y-1,fg);
        }
    }
    /* One grain leaves the narrow outlet every 1.5 s. The pile loses that same grain. */
    if(mass){int q=(int)((now-sand->ms)%1500u)*256/1500;
        int x=cx+half-4,y=cy+4+(141-cy-4)*q*q/65536;
        fd_pixel(p,x,y,fg);
    }
}
/* One decimal in at most five columns, even for a full pan. */
static unsigned balance_label(char *b, unsigned tenths) {
    unsigned n = 0;
    if (tenths >= 1000) {
        memcpy(b, "100%", 4);
        return 4;
    }
    if (tenths >= 100) b[n++] = '0' + tenths / 100;
    b[n++] = '0' + tenths / 10 % 10;
    b[n++] = '.';
    b[n++] = '0' + tenths % 10;
    b[n++] = '%';
    return n;
}

static __attribute__((noinline)) void seesaw(uint8_t *p,const struct flan_input *s,const struct flan_duo *duo,const struct flan_motion *motion,const struct flan_sand *sand,uint32_t now){
    int fg=s->dark,pair=duo&&s->shared==2,origin=pair?flan_world_x(right_panel(s)):0;
    unsigned mass[2];flan_sand_mass(sand,now,mass);
    /* Even 400 vs 399 grains moves the wide beam. Tenths distinguish
     * every unequal load without rounding the two halves separately. */
    unsigned total = mass[0] + mass[1];
    unsigned share = total ? (mass[0] * 1000 + total / 2) / total : 500;
    int pivot=pair?68:34,span=pair?68:31,drop=balance_round(((int)motion->tilt-50)*(pair?16:8),50)+seesaw_lean(duo,now,pair?FLAN_WORLD:68),beam=108;
    {int x=0;const struct flan_act *a;int t=act_age(duo,2,now,&a);
        if(t>=0)x=seesaw_walker(a,t,pair?FLAN_WORLD:68);
        seesaw_walk(p,s,duo,now,beam+balance_round(drop*(pivot-x),span)-1);}
    for(int hand=0;hand<2;++hand){int wx=pair?flan_world_center(hand):hand?52:15;
        int cy=beam+balance_round(drop*(pivot-wx),span)-7;
        sand_pan(p,sand,mass[hand],hand,wx-origin,cy,pair?1:2,now,fg);
        seesaw_riders(p,s,duo,now,hand,wx-origin,cy-(int)isqrt(mass[hand])/(pair?1:2));
    }
    for(int x=pair?0:3;x<(pair?68:65);++x)fd_rect(p,x,beam+balance_round(drop*(pivot-x-origin),span)-1,1,3,fg);
    for(int y=beam+2;y<=137;++y){int half=(y-beam-2)*(pair?17:11)/27;fd_rect(p,pivot-origin-half,y,2*half+1,1,fg);}
    fd_stroke(p,pivot-origin-20,140,pivot-origin+20,140,fg);
    char b[12];
    if (pair) {
        unsigned n = balance_label(b, right_panel(s) ? 1000 - share : share);
        b[n] = 0;
        fd_center(p, b, 33, 2, fg);
    } else {
        /* Keep both percentages above their pans on either physical screen. */
        memset(b, ' ', 11);
        balance_label(b + (share < 100 || share == 1000), share);
        balance_label(b + 6, 1000 - share);
        b[11] = 0;
        fd_tall(p, b, 33, 1, 2, fg);
        fd_text(p, "L", 10, 56, 1, fg);
        fd_text(p, "R", 53, 56, 1, fg);
    }
}
/* Each of this half's keys where it sits, shaded by how much it has been used, and under them each
 * finger's load: pinky, ring, middle, index (two columns) and thumb, from the outside in. 12 px keys,
 * the layout's stagger (design/layout.json) at that size, centred on the display. */
static const int8_t heat_stagger[2][5] = {{12, 4, 0, 4, 5}, {5, 4, 0, 4, 12}};
static const int8_t heat_thumb[2][3][2] = {{{27, 0}, {40, 0}, {53, 4}}, {{2, 4}, {15, 0}, {28, 0}}};
static bool heat_texture(unsigned level, int u, int v) {
    if (level >= 12) return true;
    if (level >= 8) return ((u + v) & 1) == 0;
    if (level >= 4) return (u & 1) == 0 && (v & 1) == 0;
    return level && u % 3 == 1 && v % 3 == 1;
}
static int heat_finger(int key, int hand) {
    int c = key % 5;
    return key >= 15 ? 4 : hand ? (c < 2 ? 3 : 4-c) : (c > 3 ? 3 : c);
}
static void heat(uint8_t *p, const struct flan_input *s, uint32_t age, const struct flan_duo *duo, uint32_t now) {
    bool both = s->shared != 2;
    int fg=s->dark, size=both?9:12, pitch=size+1;
    for (int hand=0; hand<2; ++hand) {
        bool local = hand == right_panel(s);
        if (!both && !local) continue;
        int x0 = both ? (hand ? 15 : 2) : 2, y0 = both ? 32+hand*56 : 31;
        unsigned fingers[5] = {0}, peak = 1;
        for (int i=0; i<18; ++i) {
            int col=i%5, x=x0+col*pitch, y=y0+heat_stagger[hand][col]*size/12+i/5*pitch;
            if (i>=15) {
                x=x0+(heat_thumb[hand][i-15][0]-2)*size/12;
                y=y0+(44+heat_thumb[hand][i-15][1])*size/12;
            }
            unsigned level=local ? s->heat[i] : flan_peer_level(&s->peer_heat,i);
            struct key_show show=heat_show(duo,now,hand,i,(both?x+size/2:x+size/2+act_left(s)),act_width(s)/2);
            y-=show.lift;
            fd_box(p,x,y,size,size,fg);
            for(int v=1;v<size-1;++v)for(int u=1;u<size-1;++u)
                if(heat_texture(level,u-1,v-1)!=show.lit)fd_pixel(p,x+u,y+v,fg);
            if(local && age<300 && i==s->last_key){
                fd_box(p,x+1,y+1,size-2,size-2,!fg); fd_box(p,x+2,y+2,size-4,size-4,fg);
            }
            fingers[heat_finger(i,hand)]+=level;
        }
        for(int f=0;f<5;++f)if(fingers[f]>peak)peak=fingers[f];
        if(both) {
            int edge=hand?2:54;
            fd_text(p,!local && !s->shared?"?":hand?"R":"L",edge+3,y0+1,1,fg);
            for(int f=0;f<5;++f)fd_rect(p,edge,y0+15+f*4,(int)(fingers[f]*11/peak),2,fg);
        } else {
            for(int f=0;f<5;++f){
                int x=3+13*(hand?4-f:f), h=(int)(fingers[f]*38/peak);
                fd_rect(p,x,141-h,10,h,fg);
                if(age<300 && s->last_key<18 && f==heat_finger(s->last_key,hand))fd_box(p,x,136-h,10,3,fg);
            }
        }
    }
}
/* Mirrored console panels: active layer beside its real typing history. */
static void magi_left(uint8_t *p,const struct flan_input *s,const struct flan_motion *m,uint32_t age){
    int fg=s->dark,bg=!fg;char b[12];
    const int shape[][2]={{2,34},{58,34},{65,41},{65,100},{9,100},{2,93}};
    poly(p,shape,6,fg);
    const char *name=flan_layer_label(s);int sx=strlen(name)>5?1:2;
    fd_tall(p,name,41,sx,4,fg);
    fd_text(p,"MODE",7,80,1,fg);snprintf(b,sizeof b,"%02u",s->layer);fd_text(p,b,36,75,2,fg);
    if(layer_locked(s))flan_padlock_draw(p,54,89,fg);
    if(layer_held(s)){fd_rect(p,5,37,52,2,fg);fd_rect(p,10,96,52,2,fg);}
    slashes(p,3,105,62,5,fg);
    if(age<560)fd_rect(p,3+(int)age*57/560,104,5,7,bg);
    fd_text(p,"WPM",4,121,1,fg);snprintf(b,sizeof b,"%u",s->wpm);
    int scale=s->wpm>=100?2:3;
    fd_text(p,b,65-((int)strlen(b)*6-1)*scale,137-7*scale,scale,fg);
    for(int i=0;i<8;++i){fd_box(p,4+i*8,140,5,4,fg);if(i*16<m->meter)fd_rect(p,4+i*8,140,5,4,fg);}
}
static void magi_right(uint8_t *p,const struct flan_input *s){
    int fg=s->dark;unsigned sum=0;char b[12];
    for(unsigned i=0;i<s->history_len;++i)sum+=s->history[i];
    unsigned average=s->history_len?sum/s->history_len:0;
    unsigned ceiling=s->peak+s->peak/4+8;
    const int shape[][2]={{9,34},{65,34},{65,93},{58,100},{2,100},{2,41}};
    poly(p,shape,6,fg);
    fd_text(p,"PEAK",7,38,1,fg);snprintf(b,sizeof b,"%u",s->peak);
    fd_text(p,b,62-((int)strlen(b)*6-1),38,1,fg);fd_rect(p,6,47,56,1,fg);
    /* A fixed minute window scrolls actual samples; headroom keeps a steady
     * speed visibly inside the plot instead of merging with its top border. */
    for(int y=58;y<=90;y+=16)for(int x=8;x<=60;x+=13)fd_pixel(p,x,y,fg);
    int previous_x=61,previous_y=94;
    for(unsigned i=0;i<s->history_len;++i){
        int x=61-(int)(s->history_len-1-i)*54/(FLAN_HISTORY-1);
        int y=94-fd_clamp((int)s->history[i]*41/(int)ceiling,0,41);
        if(i)fd_stroke(p,previous_x,previous_y,x,y,fg);
        previous_x=x;previous_y=y;
    }
    if(s->history_len){
        int live_y=94-fd_clamp((int)s->wpm*41/(int)ceiling,0,41);
        fd_stroke(p,previous_x,previous_y,61,live_y,fg);
        fd_rect(p,60,live_y-1,3,3,fg);
    }
    fd_text(p,"AVG",4,104,1,fg);snprintf(b,sizeof b,"%u",average);
    fd_text(p,b,63-((int)strlen(b)*6-1),104,1,fg);
    fd_text(p,s->keys==1?"KEY":"KEYS",s->keys==1?47:41,116,1,fg);
    unsigned val=s->keys;
    if(val<10000u)snprintf(b,sizeof b,"%u",val);
    else{unsigned unit=0;while(val>=1000u){val/=1000u;++unit;}snprintf(b,sizeof b,"%u%c",val,"KMG"[unit-1]);}
    fd_text(p,b,3,123,2,fg);
    for(int i=0;i<8;++i){int at=(int)s->history_len-8+i;fd_box(p,4+i*8,140,5,4,fg);
        if(at>=0&&s->history[at]>0&&s->history[at]>=average)fd_rect(p,4+i*8,140,5,4,fg);}
}

static int sin16(uint16_t a){
    int n=a>>8,lo=fd_sin(n);
    return lo*256+(fd_sin(n+1)-lo)*(a&255);
}
static int topo_height(int x, int y, int offset) {
    /* All Q4 squared radii here are below 2^22. Three integer Newton
     * steps from the next power of two leave at most one unit to correct. */
    unsigned n = (unsigned)(x*x+y*y);
    if (!n) return offset;
    unsigned r = 1u << ((33u - __builtin_clz(n)) / 2u);
    r = (r+n/r)/2;
    r = (r+n/r)/2;
    r = (r+n/r)/2;
    return (int)(r - (r*r > n)) + offset;
}
/* Original radial contours from the first C port (a7dec15). Keep their broad
 * bands and central readouts; use continuous time rather than a 16-second reset. */
static __attribute__((noinline)) void topo(uint8_t *p,const struct flan_input *s,uint32_t phase,const struct flan_duo *duo,uint32_t now){
    int fg=s->dark,side=right_panel(s),bottom=flan_content_bottom(s);
    int shift=(int)(phase/67u%256u)+side*57;
    /* Q4 coordinates keep the original field continuous between native pixels. */
    int cx=34*16+10*fd_sin(shift)/16;
    int cy=8*fd_sin((int)(phase/96u)+side*40+64)/16;
    int drift=(int)((phase%3020u)*16u/302u)+side*42;
    int16_t column[68];
    uint8_t previous[68];
    /* Fractional steps keep nearly vertical or horizontal curves from
     * sprouting teeth as they move through the edge of a panel. */
    for(int x=0;x<68;++x)column[x]=7*sin16(x*1147+shift*256)/4096+480-drift;
    /* Overlap the two hills at the common edge and ease between their
     * heights across 16 columns on each side, before drawing contours. */
    bool pair=s->shared==2;
    int turn=shift+(side?-57:57);
    int peer_x=34*16+10*fd_sin(turn)/16;
    int peer_y=8*fd_sin((int)(phase/96u)+(1-side)*40+64)/16;
    int16_t peer_col[16];
    uint8_t weight[16];
    if(pair)for(int d=0;d<16;++d){
        int u=side?67+d:-d,k=16-d;
        peer_col[d]=7*sin16(u*1147+turn*256)/4096+480-drift+(side?42:-42);
        weight[d]=(k*k*(48-k)+32)/64; /* smoothstep, Q8 */
    }
    /* The acts: a tremor runs through the ground, or the sea comes in and leaves the summits. */
    const struct flan_act *quake,*tide;
    int tremor=act_age(duo,0,now,&quake),flood=act_age(duo,2,now,&tide),sea=1<<20;
    if(flood>=0)sea=1650-(1650-820)*act_held(flood,2200,tide->length,2000)/256+12*fd_sin(flood/7)/256;
    bool moved=plate_shift(s,duo,now)!=0;
    /* Adjacent level crossings form connected native contours, including steep slopes. */
    for(int y=FLAN_HEADER_ROWS-1;y<bottom;++y){
        int yy=(y-80)*288/25-cy,left=0;
        int vertical=5*sin16(y*940+(64-shift)*256)/4096;
        int peer_v=pair?5*sin16(y*940+(64-turn)*256)/4096:0;
        /* Skip the opaque plate interior. Keep its last row and column
         * for the next crossing test outside the plate. */
        bool covered=!moved&&(side?(y>=66&&y<91):(y>=54&&y<107));
        for(int x=0;x<68;++x){
            if(covered&&x==(side?8:4))x=side?59:63;
            int h=topo_height(x*16-cx,yy,column[x]+vertical);
            int d=side?x:67-x;
            if(pair&&d<16){
                int peer=topo_height((x+(side?67:-67))*16-peer_x,
                                     (y-80)*288/25-peer_y,peer_col[d]+peer_v);
                h=(h*256+(peer-h)*weight[d]+128)/256;
            }
            if(tremor>=0){
                int r=act_distance(x+act_left(s)-act_width(s)/2,y-92),into=tremor/9-r;
                if(into>0&&into<96)h+=fd_sin(into*8)*(96-into)*(256-act_eased(tremor,1500,900))/65536*2;
            }
            bool wet=h>sea;
            int level=wet?99:h/160;
            if(wet&&(y&3)==0&&((unsigned)(x+act_left(s)+(y>>2)*5+200-flood/170)%11u<4))fd_pixel(p,x,y,fg);
            if(y>=FLAN_HEADER_ROWS&&((x&&level!=left)||level!=previous[x]))fd_pixel(p,x,y,fg);
            previous[x]=left=level;
        }
    }
}
/* Contours, bubbles and visiting actors pass behind the instrument. */
void flan_instrument_draw(uint8_t *p,const struct flan_input *s,const struct flan_duo *duo,uint32_t now){
    int side=right_panel(s),fg=s->dark,bg=!fg;
    if(s->design!=FLAN_PLASMA&&s->design!=FLAN_TOPO)return;
    int down=plate_shift(s,duo,now);
    if(s->design==FLAN_PLASMA&&!side){
        int width=s->wpm>=100?42:s->wpm>=10?30:26,x=34-width/2;
        fd_rect(p,x-2,65+down,width+4,43,bg);fd_box(p,x,67+down,width,39,fg);
        wpm_readout(p,s,70+down,3,fg);
    }
    if(s->design!=FLAN_TOPO)return;
    if(!side){
        fd_rect(p,4,54+down,60,54,bg);fd_box(p,4,54+down,60,54,fg);
        const char *name=flan_layer_label(s);fd_tall(p,name,61+down,strlen(name)>5?1:2,4,fg);
        char b[12];snprintf(b,sizeof b,"LAYER %u",s->layer);fd_center(p,b,94+down,1,fg);
        if(layer_locked(s))flan_padlock_draw(p,55,94+down,fg);
    }else{
        fd_rect(p,8,66+down,52,26,bg);fd_box(p,8,66+down,52,26,fg);
        char b[12];snprintf(b,sizeof b,"%u WPM",s->wpm);fd_center(p,b,75+down,1,fg);
    }
}
static bool life_cell(const struct flan_world *world,unsigned side,int x,int y){
    if(y>=40)return false;
    return world?fd_bit(world->cells,y*44+side*22+x):fd_bit(flan_life_seeds[side?4:0],y*22+x);
}
/* Dive into a repelling fixed point p of z²+c. At each depth replace the
 * first iteration with its local magnification L=2p, preserving the angle
 * and escape bands. F(v)=p+v+v²/(L²-L) makes f(F(v/L)) agree with F(v)
 * through second order. No shrinking pixel increments or frame history. */
struct spiral { int16_t cr,ci,pr,pi,ar,ai,angle,end; };
/* The toss dives into another spiral: it opens from the eye of the one on screen, its rim carried
 * round by the same turn. A press in the middle of a dive waits for it to finish (duo.c). */
static bool spiral_open(int x,int y,int t){
    int far=act_distance(x,y),reach=t*t/30000+t/30,curl=act_bearing(x,y)*3+far*3-t/5;
    return far+fd_sin(curl)*(6+reach/12)/256+act_bayer[y&3][x&3]/4<reach;
}
static void julia(uint8_t *p,const struct flan_input *s,uint32_t time,bool pair,const struct flan_duo *duo,uint32_t now){
    /* c and p in Q14, quadratic term in Q10, arg L in turns/65536,
     * final pixel pitch = round(.09 * 2^22 / (68 * |L|)). */
    static const struct spiral paths[]={
        {-13681,-3803,-8970,-1815,415,-131,-30686,4969},
        {-12206,-6636,-8473,-3262,377,-237,-28935,5008},
        {-15663,4506,-9916,2038,354,115,30653,4492},
        {-14746,3277,-9444,1522,394,99,31101,4754},
    };
    const struct flan_act *act;int opening=act_age(duo,0,now,&act);
    unsigned step=time/512, progress=time%512;
    for(int route=act?0:1;route<2;++route){
    const struct spiral *f=&paths[act?route?act->seed:act->from:duo?duo->last.toss&3:0];
    int pitch=5551-(5551-f->end)*(int)progress/512;
    int ox=pair?flan_world_x(s->side)-68:-34;
    /* Switch coordinates one row at a time. Both coordinate systems see
     * the same magnification. This spreads the finite escape horizon over
     * the dive instead of letting an entire contour appear on one frame. */
    int cut=FLAN_HEADER_ROWS+progress*(FLAN_CONTENT_END-FLAN_HEADER_ROWS)/512;
    for(int plane=0;plane<2;++plane){
      unsigned depth=step+plane;
      int scale=plane?(pitch*5551+f->end/2)/f->end:pitch;
      uint16_t angle=(uint16_t)(depth*f->angle);
      int dx=sin16(angle+16384)*scale/65536,dy=sin16(angle)*scale/65536;
      int end=plane?cut:FLAN_CONTENT_END;
      for(int y=plane?FLAN_HEADER_ROWS:cut;y<end;++y){
        int u=ox*dx-(y-94)*dy,v=ox*dy+(y-94)*dx;
        for(int x=0;x<68;++x,u+=dx,v+=dy){
            if(act&&spiral_open(x+ox,y-94,opening)!=route)continue;
            int a=(u+128)>>8,b=(v+128)>>8;
            int re=(a*a-b*b)>>10,im=(a*b)>>9;
            a+=f->pr+((re*f->ar-im*f->ai+8192)>>14);
            b+=f->pi+((re*f->ai+im*f->ar+8192)>>14);
            unsigned n=0;
            while(n<38 && (unsigned)(a+32768)<65536 && (unsigned)(b+32768)<65536){
                int aa=a*a,bb=b*b;
                if((unsigned)aa+bb>=1u<<30)break;
                b=((a*b+4096)>>13)+f->ci;
                a=((aa-bb+8192)>>14)+f->cr;
                ++n;
            }
            unsigned band=(n+depth)%5;
            if(n==38 || !band || (band==1&&((x+y)&1)))fd_pixel(p,x,y,s->dark);
        }
      }
    }
    }
}
void flan_scene_render(uint8_t *p,const struct flan_input *s,uint32_t phase,uint32_t age,uint32_t action,const struct flan_world *world,
                       const struct flan_duo *duo,uint32_t now,struct flan_scene_state *scene){
    const struct flan_motion *motion = &scene->motion;
    uint32_t t=phase;int fg=s->dark,bg=!fg;char label[16];
    if(flan_design_is_pet(s->design)){pet(p,s,t,age,action,duo,now,scene->art.sprite,motion->travel_q8);return;}
    if(s->design==FLAN_FRACTALS){bool pair=duo&&s->shared==2;
        uint32_t time=pair?flan_duo_phase(duo,now):phase;
        uint32_t drive=pair?flan_duo_drive(duo,now):motion->drive_ms;
        julia(p,s,time+drive*2,pair,duo,now);return;}
    if(s->design==FLAN_EYES){eyes(p,s,duo,now,motion);return;}
    if(s->design==FLAN_SEESAW){seesaw(p,s,duo,motion,&scene->art.sand,now);return;}
    if(s->design==FLAN_HEAT){heat(p,s,age,duo,now);return;}
    if(s->design==FLAN_CITY){flan_city_render(p,s,t,age,duo,motion,flan_content_bottom(s),now);return;}
    if(s->design==FLAN_SOLID){flan_solid_render(p,s,phase,duo && s->shared == 2 ? flan_duo_drive(duo,now) : motion->drive_ms,flan_content_bottom(s),&scene->art.mesh,duo,now);return;}
    if(s->design==FLAN_FIELD){flan_ramiel_render(p,s,phase,duo && s->shared == 2 ? flan_duo_drive(duo,now) : motion->drive_ms,flan_content_bottom(s),&scene->art.mesh,duo,now);return;}
    if(s->design==FLAN_MAGI){
        if(!magi_acts(p,s,duo,now)){if(right_panel(s))magi_right(p,s);else magi_left(p,s,motion,motion->event_age);}
        magi_comb(p,s,duo,now);
    }else if(s->design==FLAN_TOPO){
        topo(p,s,phase,duo,now);
        const struct flan_act *a;int t=act_age(duo,1,now,&a);
        if(t>=0)topo_relief(p,s,a,t);
        if((t=act_age(duo,2,now,&a))>=0)topo_boat(p,s,a,t);
    }else if(s->design==FLAN_SONAR){
        if(sonar_hunt(p,s,duo,now))return;
        sonar_ping(p,s,duo,now);
        fd_circle(p,34,80,9,fg);fd_circle(p,34,80,18,fg);fd_circle(p,34,80,28,fg);
        fd_stroke(p,6,80,62,80,fg);fd_stroke(p,34,52,34,108,fg);
        if(right_panel(s)){
            int a=(int)(t / (s->link ? 18 : 12) & 255u);
            for(int k=0;k<10;++k)for(int r=2;r<28;++r)if(k<2||(r+k)%4==0)fd_pixel(p,34+fd_sin(a-k*2+64)*r/256,80+fd_sin(a-k*2)*r/256,fg);
            /* Contacts become visible when the sweep reaches them, then decay behind it. */
            for(int i=0;i<4;++i){int bearing=(i*61+23+(int)(t/290))&255,r=11+i*4,lag=(a-bearing)&255;
                if(lag>=85)continue;int x=34+fd_sin(bearing+64)*r/256,y=80+fd_sin(bearing)*r/256;
                if(lag<28)fd_rect(p,x-1,y-1,3,3,fg);else fd_pixel(p,x,y,fg);
                for(int k=1;k<5&&lag<60;++k)if(k<3||lag<30)fd_pixel(p,34+fd_sin(bearing-k*3+64)*r/256,80+fd_sin(bearing-k*3)*r/256,fg);
            }
        }else{
            /* Compress high rates and taper the trace inside the scope rim. */
            int gain=38*s->wpm/(125+s->wpm);
            int last=80;for(int x=8;x<=60;++x){
                int wave=fd_sin(x*106/10+(int)(t/6 & 255u))*fd_sin(x*448/100-(int)(t/24 & 255u))/256;
                int dx=x-34,span=gain*(729-dx*dx)/729;
                int y=80+wave*span/256;
                if(x>8)fd_stroke(p,x-1,last,x,y,fg);last=y;}
        }
        /* A key of this hand pings where it sits on the scope: columns around, rows out from the
         * centre; a blip, and a ring that thins as it spreads. */
        if(motion->event_age<700){
            int k=motion->origin, col=k<15?k%5:k-15+(right_panel(s)?0:2), row=k<15?k/5:3;
            age=motion->event_age;
            int a=(right_panel(s)?-40:168)+(right_panel(s)?1:-1)*col*20,r=row==3?5:8+row*7,bx=34+fd_sin(a+64)*r/256,by=80+fd_sin(a)*r/256;
            int ring=1+(int)age/55,step=1+(int)age/175;
            if(age<350)fd_rect(p,bx-1,by-1,3,3,fg);
            for(int k=0;k<48;k+=step){
                int a2=k*256/48,x=bx+fd_sin(a2+64)*ring/256,y=by+fd_sin(a2)*ring/256;
                if((x-34)*(x-34)+(y-80)*(y-80)<=28*28)fd_pixel(p,x,y,fg);
            }}
    }else if(s->design==FLAN_PLASMA){plasma(p,s,t,motion,duo,now);
    }else if(s->design==FLAN_LIFE){
        /* A pattern on its way gathers the cells around it: they fall in, and it stands where they met. */
        struct flan_omen o;int left=0;
        for(unsigned i=0;world&&duo&&!left&&i<8;++i)if(flan_world_omen(world,i,&o)){
            left=(int)(o.tick*FLAN_TICK_MS-now);
            if(left<0||left>(FLAN_TURN_AHEAD+1)*FLAN_TICK_MS)left=0;
        }
        int fall=left?256-fd_smooth(fd_clamp(left*256/(FLAN_TURN_AHEAD*FLAN_TICK_MS),0,256)):0;
        /* This display's land of the world: 22 of its 44 columns. Before there is a world, its first. */
        int here=right_panel(s)?22:0;
        for(int y=0;y<40;++y)for(int x=0;x<22;++x)if(life_cell(world,right_panel(s),x,y)){
            int px=(here?0:2)+x*3,py=29+y*130/40;
            int height=(29+(y+1)*130/40-py==4 && life_cell(world,right_panel(s),x,y+1))?3:2;
            if(left&&here+x>=o.left&&here+x<=o.right&&y>=o.top&&y<=o.bottom){
                int cx=(here?0:2)+(2*(o.x-here)+o.w)*3/2,cy=29+(2*o.y+o.h)*130/80;
                px+=(cx-px)*fall/256;py+=(cy-py)*fall/256;height=2;
            }
            fd_rect(p,px,py,2,height,fg);
        }
        if(left&&left<260)for(int y=0;y<o.h;++y)for(int x=0;x<o.w;++x)if(o.rows[y]>>(o.w-1-x)&1)
            fd_rect(p,(here?0:2)+(o.x+x-here)*3,29+(o.y+y)*130/40,2,2,fg);
        fd_rect(p,3,132,62,1,fg);
        fd_rect(p,1,133,66,12,bg);
        /* A pair shows the world's age and population; a single right panel counts its own land. */
        uint32_t lived=world?world->generation:0;
        if(right_panel(s))snprintf(label,sizeof(label),"POP %u",world?flan_world_count(world,s->shared==2?2:1):0);
        else if(lived<100000)snprintf(label,sizeof(label),"GEN %u",(unsigned)lived);
        else if(lived<10000000)snprintf(label,sizeof(label),"GEN %uK",(unsigned)(lived/1000));
        else if(lived<1000000000)snprintf(label,sizeof(label),"GEN %uM",(unsigned)(lived/1000000));
        else snprintf(label,sizeof(label),"GEN %u.%02uG",(unsigned)(lived/1000000000),(unsigned)(lived%1000000000/10000000));
        fd_center(p,label,136,1,fg);
    }
}
