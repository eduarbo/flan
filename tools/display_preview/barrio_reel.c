/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Host contact sheet. Force each prize once, without changing the sampler.
 * Same clock and projection in both rows, no header or key overlays. */
#include "drawing.h"
#include "render.h"
#include <stdio.h>

enum { COLS=4, GAP=4, W=136, H=132, LABEL=14,
       WIDTH=COLS*W+(COLS-1)*GAP, HEIGHT=LABEL+2*H+GAP };
static uint8_t sheet[HEIGHT][WIDTH];

static const char *name(unsigned n) {
    static const char *const streets[]={"PARVADA","PELOTA","GLOBOS","PANADERO",
                                        "AGUACERO","REBOTES","SE SUELTA","FIERRO"};
    static const char *const frames[]={"GIRO","CONTRAGIRO","PULSO","PENDULO"};
    if(n<16)return streets[(n/8)*4+n%4];
    if(n<24)return n&1?"COHETES":"PINATA";
    if(n<32)return n&1?"SERPIENTE":"MIRADA";
    if(n<40)return frames[n%4];
    return n&1?"INUNDACION":n&2?"ABDUCCION":"TINACO";
}

static void panel(unsigned n, unsigned side, unsigned tick) {
    struct flan_input s={.side=side,.shared=2,.dark=1};
    struct flan_panorama p={0};
    uint8_t street[FLAN_FRAME_BYTES]={0}, action[FLAN_FRAME_BYTES]={0};
    unsigned t=tick*125, left=(n%COLS)*(W+GAP)+68*side;
    flan_panorama_input(&p,44,0,36,true);
    flan_barrio_enter(&p,flan_barrio_start(173*n));
    flan_panorama_draw(&p,street,&s,44,t,0);
    if(t<3200){
        flan_barrio_action(&p,action,true,t,n);
        flan_barrio_action(&p,street,true,t,n);
    }
    char number[12];
    snprintf(number,sizeof number,"%02u / 48",n+1);
    fd_center(action,side?name(n):number,17,1,1);
    for(int x=0;x<68;++x){
        for(int y=0;y<LABEL+H;++y)
            sheet[y][left+x]=fd_bit(action,160*x+159-(28-LABEL+y))?255:0;
        for(int y=0;y<H;++y)
            sheet[LABEL+H+GAP+y][left+x]=fd_bit(street,160*x+H-1-y)?255:0;
    }
}
int main(void) {
    for(int y=0;y<HEIGHT;++y)for(int x=0;x<WIDTH;++x)
        sheet[y][x]=y==LABEL+H+1||x%(W+GAP)==W+1?99:0;
    for(unsigned group=0;group<48;group+=COLS)for(unsigned t=0;t<28;++t){
        for(unsigned n=group;n<group+COLS;++n)
            for(unsigned side=0;side<2;++side)panel(n,side,t);
        if(fwrite(sheet,1,sizeof sheet,stdout)!=sizeof sheet)return 1;
    }
    return fflush(stdout)!=0;
}
