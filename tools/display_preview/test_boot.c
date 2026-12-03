/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <assert.h>
#include <string.h>
#include <stdio.h>
#include "boot.h"
int main(void){uint8_t p[1360],before[1360];
 for(unsigned variant=0;variant<3;++variant)for(unsigned dark=0;dark<2;++dark)for(unsigned t=0;t<=900;t+=25){
  memset(p,0x5a,sizeof p);memcpy(before,p,sizeof p);
  assert(!flan_boot_draw(p,variant,t,dark,false));assert(!memcmp(p,before,sizeof p));
  assert(flan_boot_draw(p,variant,t,dark,true));assert(memcmp(p,before,sizeof p));
 }
 /* A half that is ready on its first frame never shows the treatment. */
 struct flan_boot b={0};memset(p,0x5a,sizeof p);memcpy(before,p,sizeof p);
 assert(!flan_boot_step(&b,p,1,5000,1,true)&&b.done&&!memcmp(p,before,sizeof p));
 assert(!flan_boot_step(&b,p,1,5067,1,false)&&!memcmp(p,before,sizeof p));
 /* Otherwise it has every frame until the half is ready, and never comes back. */
 for(unsigned variant=0;variant<3;++variant){
  b=(struct flan_boot){0};unsigned frames=0;
  for(uint32_t t=UINT32_MAX-200;frames<5;t+=FLAN_BOOT_FRAME_MS,++frames){memcpy(p,before,sizeof p);assert(flan_boot_step(&b,p,variant,t,0,false)&&memcmp(p,before,sizeof p));}
  memcpy(p,before,sizeof p);assert(!flan_boot_step(&b,p,variant,UINT32_MAX-200+5*FLAN_BOOT_FRAME_MS,0,true)&&!memcmp(p,before,sizeof p));
  assert(!flan_boot_step(&b,p,variant,UINT32_MAX-200+6*FLAN_BOOT_FRAME_MS,0,false)&&!memcmp(p,before,sizeof p));
  /* A half that never becomes ready gets its display at FLAN_BOOT_MS, across a clock wrap. */
  b=(struct flan_boot){0};uint32_t start=UINT32_MAX-400,t=start;
  while(flan_boot_step(&b,p,variant,t,1,false)){assert(t-start<FLAN_BOOT_MS);t+=FLAN_BOOT_FRAME_MS;}
  assert(t-start>=FLAN_BOOT_MS&&t-start<FLAN_BOOT_MS+FLAN_BOOT_FRAME_MS&&b.done);
 }
 /* An unknown treatment gives the display back at once. */
 b=(struct flan_boot){0};memcpy(p,before,sizeof p);assert(!flan_boot_step(&b,p,3,0,0,false)&&b.done&&!memcmp(p,before,sizeof p));
 puts("PASS: boot treatments draw from frame zero, relinquish without modifying the frame when ready, last 0.9 s at most and never return");}
