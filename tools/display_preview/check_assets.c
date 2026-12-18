/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Decode every authored pose for byte comparison with the source artwork. */
#include "assets.h"
#include "drawing.h"
#include <stdio.h>
int main(void) {
    uint8_t out[512];
    flan_art_need(FLAN_ART_BONGO);
    for(unsigned f=0;f<8;++f){fd_decode(flan_bongo_data,flan_bongo_offsets,f,out,512);if(fwrite(out,1,512,stdout)!=512)return 1;}
    for(unsigned id=0;id<3;++id){
        flan_art_need((enum flan_art_group)(FLAN_ART_LUNA+id));
        const struct flan_pet *p=&flan_pets[id];size_t size=2*((p->w*p->h+7)/8);
        unsigned count=id? p->starts[2]+p->counts[2]:p->starts[3]+p->counts[3];
        for(unsigned f=0;f<count;++f){fd_decode(p->data,p->offsets,f,out,size);if(fwrite(out,1,size,stdout)!=size)return 1;}
    }
    return 0;
}
