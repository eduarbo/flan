/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Inspect the authored sprite pixels without approximating a character's anchors. */
#include "assets.h"
#include "drawing.h"
#include <stdio.h>
#include <stdlib.h>
int main(int argc,char **argv){
    unsigned id=argc>1?(unsigned)atoi(argv[1]):0,pose=argc>2?(unsigned)atoi(argv[2]):1;
    if(id>=3||pose>=4)return 1;
    const struct flan_pet *art=&flan_pets[id];
    unsigned bytes=(art->w*art->h+7)/8;unsigned char pixels[2048];
    for(unsigned f=0;f<art->counts[pose];++f){
        fd_decode(art->data,art->offsets,art->starts[pose]+f,pixels,bytes*2);
        printf("FRAME %u\n",f);
        for(unsigned y=0;y<art->h;++y){
            printf("%02u ",y);
            for(unsigned x=0;x<art->w;++x){
                unsigned bit=y*art->w+x;
                putchar(!fd_bit(pixels+bytes,bit)?'.':fd_bit(pixels,bit)?' ':'#');
            }
            puts("");
        }
    }
}
