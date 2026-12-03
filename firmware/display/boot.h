/* SPDX-License-Identifier: GPL-3.0-or-later */
#pragma once
#include <stdbool.h>
#include "drawing.h"
#include "boot_mark.h"
/* Three treatments of the Flan mark; the build picks one, or none (CONFIG_FLAN_DISPLAY_BOOT).
 * No timer, allocation or minimum hold. The caller owns readiness; false means normal firmware
 * must take the display immediately. */
static inline bool flan_boot_draw(uint8_t *p,unsigned variant,uint32_t elapsed,bool dark,bool preparing) {
    if (!preparing || variant > 2) return false;
    int ink=dark,age=elapsed>900?900:(int)elapsed;
    fd_rect(p,0,0,68,160,!ink);
    int y=57+(variant==0&&age<240?-(240-age)/80:0);
    for(int row=0;row<32;++row)for(int x=0;x<40;++x)
        if(fd_bit(flan_boot_mark,row*40+x))fd_pixel(p,14+x,y+row,ink);
    fd_text(p,"FLAN",11,102,2,ink);
    if(variant==0&&age<540){
        int radius=20+age/45;
        for(int a=20;a<110;a+=3){int dx=fd_sin(a)*radius/256,dy=fd_sin(a+64)*radius/512;
            fd_pixel(p,34+dx,82+dy,ink);fd_pixel(p,34-dx,82+dy,ink);}
    }else if(variant==1&&age<720){
        int x=8+age*52/720;
        /* A travelling shine outside the mark keeps its silhouette intact. */
        int yy=50-(fd_sin(age*128/720)*3/256);
        fd_stroke(p,x-2,yy,x+2,yy,ink);fd_stroke(p,x,yy-2,x,yy+2,ink);
        if(age>120&&age<600)fd_pixel(p,68-x,94,ink);
    }else if(variant==2&&age<760){
        int q=fd_smooth(age*256/760),gap=(256-q)*20/256;
        fd_stroke(p,12-gap,95,31-gap,95,ink);fd_stroke(p,37+gap,95,56+gap,95,ink);
        if(age>400){fd_pixel(p,33,94,ink);fd_pixel(p,34,95,ink);fd_pixel(p,35,94,ink);}
    }
    return true;
}
/* The treatment has the display from its first frame until the half is ready, for FLAN_BOOT_MS
 * at most. A half that is ready on its first frame never shows it; once over, it stays over.
 * false leaves the frame as it was. */
#define FLAN_BOOT_MS 900u
#define FLAN_BOOT_FRAME_MS 67u
struct flan_boot { uint32_t started; uint8_t begun, done; };
static inline bool flan_boot_step(struct flan_boot *b,uint8_t *p,unsigned variant,uint32_t now,bool dark,bool ready) {
    if (b->done) return false;
    if (!b->begun) { b->begun = 1; b->started = now; }
    uint32_t elapsed = now - b->started;
    if (ready || elapsed >= FLAN_BOOT_MS || !flan_boot_draw(p, variant, elapsed, dark, true)) { b->done = 1; return false; }
    return true;
}
