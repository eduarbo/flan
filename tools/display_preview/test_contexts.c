/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "render.h"
#include "panoramas.h"
#include "otter_native.h"
#include "games.h"
#include <assert.h>
#include <stdio.h>
#include <string.h>
int main(void){
 struct flan_panorama a={0},b={0},reference={0};
 struct flan_otter animal={0},visitor={0},animal_reference={0};
 struct flan_input s={.side=0,.dark=1,.active=1,.wpm=48},other=s;
 uint8_t p[1360],q[1360],noise[1360];
 for(unsigned t=0;t<=150000;t+=125){
  s.wpm=t/9000%2?16:100;s.dark=t/17000%2;s.side=t/125%2;
  other.wpm=255;other.dark=!s.dark;other.side=!s.side;
  memset(p,s.dark?0:255,sizeof p);memset(q,s.dark?0:255,sizeof q);
  flan_panorama_input(&a,2,t,s.wpm,s.active);flan_panorama_input(&b,38,t+800000,other.wpm,other.active);flan_panorama_input(&reference,2,t,s.wpm,s.active);
  flan_panorama_draw(&a,p,&s,2,t,t%500);
  flan_panorama_draw(&b,noise,&other,38,t+800000,t%300);
  flan_panorama_draw(&reference,q,&s,2,t,t%500);
  assert(!memcmp(p,q,sizeof p)&&!memcmp(&a,&reference,sizeof a));
  memset(p,s.dark?0:255,sizeof p);memset(q,s.dark?0:255,sizeof q);
  flan_otter_viewport(&animal,s.side,1);flan_otter_viewport(&animal_reference,s.side,1);
  flan_otter_viewport(&visitor,other.side,1);
  flan_otter_input(&animal,t,t/380,2,true);flan_otter_input(&visitor,t+900000,t/70,3,true);flan_otter_input(&animal_reference,t,t/380,2,true);
  flan_otter_draw(&animal,p,s.dark,t);
  flan_otter_draw(&visitor,noise,other.dark,t+900000);
  flan_otter_draw(&animal_reference,q,s.dark,t);
  assert(!memcmp(p,q,sizeof p)&&!memcmp(&animal,&animal_reference,sizeof animal));
 }
 printf("PASS isolated contexts; host sizes panorama=%zu otter=%zu game=%zu mesh=%zu\n",sizeof a,sizeof animal,sizeof(struct flan_game),sizeof(struct flan_mesh));
}
