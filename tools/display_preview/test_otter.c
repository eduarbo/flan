/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <assert.h>
#include <stdio.h>
#include <string.h>
#define FLAN_STUDIES_LIBRARY 1
#include "../../design/proposals/otter-perspectives-20261201/scenes.c"
int main(void){
 uint8_t p[1360];
 for(unsigned trip=0;trip<2;++trip){unsigned start=1000+trip*14000;otter_preview_dive(1,start);
  for(unsigned t=start;t<=start+13000;t+=125){
   for(unsigned side=0;side<2;++side){memset(p,0,sizeof p);otter_lateral_viewport(side,1);otter_perspective(p,1,1,t,0);}
   if(t>=start+1000)assert(repertoire[1].facing==trip);
  }
  assert(repertoire[1].crossings==trip+1);
 }
 unsigned at=repertoire[1].crossings;otter_preview_stage(255);otter_growth_restore(43199,0);
 otter_lateral_viewport(0,1);otter_perspective(p,1,1,30000,0);at=repertoire[1].crossings;
 otter_growth_tick(2,0);otter_perspective(p,1,1,30125,0);assert(repertoire[1].crossings==at);
 puts("PASS: otter crosses both directions head-first, retains facing and grows without resetting habitat");
}
