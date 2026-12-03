/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Compatibility entrypoints. All artwork and mutable scene state live in the portable core. */
#include "otter_native.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static struct flan_otter otter;
#ifdef FLAN_STUDIES_LIBRARY
unsigned otter_current_stage(void);
#else
static unsigned otter_current_stage(void){return 2;}
#endif
void otter_native_viewport(unsigned side,unsigned pair){flan_otter_viewport(&otter,side,pair);}
void otter_native_care(uint32_t t){flan_otter_care(&otter,t);}
void otter_native_dive(uint32_t t){flan_otter_dive(&otter,t);}
void otter_native_motion(uint8_t *p,unsigned dark,uint32_t t,uint32_t age,unsigned hits){(void)age;flan_otter_input(&otter,t,hits,otter_current_stage(),otter.view_width==136);flan_otter_draw(&otter,p,dark,t);}
void otter_native_snapshot(uint8_t *p,unsigned dark){memset(p,dark?0:255,1360);otter_native_motion(p,dark,0,10000,0);}
#ifndef FLAN_STUDIES_LIBRARY
int main(int n,char **v){uint8_t p[1360];otter_native_snapshot(p,n>1?atoi(v[1]):0);fwrite(p,1,sizeof p,stdout);return 0;}
#endif
