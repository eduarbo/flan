/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "render.h"
#include "scenes.c"
#include <assert.h>
#include <stdio.h>
#include <string.h>
int main(void){
 _Static_assert(sizeof(struct otter_growth)==8,"Persistent progress stays eight bytes");
 struct otter_growth p={0};otter_grow(&p,7199,0);assert(otter_stage(&p)==0);
 otter_grow(&p,1,0);assert(otter_stage(&p)==1);otter_grow(&p,36000,0);assert(otter_stage(&p)==2);
 otter_grow(&p,129600,0);assert(otter_stage(&p)==3);
 p=(struct otter_growth){0};otter_grow(&p,5399,UINT32_MAX);assert(otter_stage(&p)==0);
 otter_grow(&p,1,100);assert(otter_stage(&p)==1&&p.active_seconds==p.seconds);
 p=(struct otter_growth){UINT32_MAX-1,UINT32_MAX-1};otter_grow(&p,500,500);assert(p.seconds==UINT32_MAX&&p.active_seconds==UINT32_MAX);
 for(unsigned stage=0;stage<4;++stage)for(unsigned kind=0;kind<5;++kind){
  repertoire[kind]=(struct repertoire){0};unsigned previous=0,count=0;int idle=1;
  for(uint32_t t=0;t<600000;t+=125){uint32_t age;unsigned event=otter_event(kind,stage,t,&age);
   assert(!event||age<event_duration(event));
   if(kind==1)assert(event!=2&&event!=4);
   if(kind>=2)assert(event!=1);
   if(kind<3&&stage<2)assert(event!=2);
   if(kind<4&&stage<3)assert(event!=4);
   if(event&&idle){unsigned choices[4];if(event_choices(kind,stage,choices)>1)assert(event!=previous);previous=event;count++;}
   idle=event==0;
  }assert(count>=10);
 }
 uint8_t frame[FLAN_FRAME_BYTES]={0};
 memset(repertoire,0,sizeof repertoire);memset(interaction,0,sizeof interaction);
 otter_preview_stage(2);
 otter_perspective(frame,0,1,0,0);otter_perspective(frame,0,1,6000,1);
 assert(repertoire[0].event==1&&repertoire[0].started==6000);
 otter_perspective(frame,0,1,7100,2);assert(repertoire[0].event==1&&repertoire[0].started==6000);
 otter_perspective(frame,0,1,11000,2);assert(repertoire[0].event==0);
 repertoire[0].event=1;repertoire[0].started=12000;
 otter_perspective(frame,0,1,12000,3);otter_perspective(frame,0,1,13000,4);assert(repertoire[0].started==12000);
 otter_preview_care(15000);assert(preview_stage==3);
 otter_perspective(frame,0,1,16000,5);assert(repertoire[0].event==4&&interaction[0].last_feed==12000);
 otter_perspective(frame,0,1,33000,5);assert(repertoire[0].event==0&&interaction[0].last_feed==12000);

 for(unsigned kind=0;kind<5;++kind)for(unsigned dark=0;dark<2;++dark){otter_preview_stage(3);
  for(uint32_t t=0;t<180000;t+=125){for(unsigned i=0;i<sizeof frame;++i)frame[i]=dark?0:255;
   otter_perspective(frame,kind,dark,t,t<60000?t/100:600);
  }
 }
 printf("PASS: 8-byte progress, autonomous stages, capped activity bonus, nonrepeating repertoire, 3-minute native cycles; transient state %zu bytes\n",sizeof(repertoire)+sizeof(interaction));
}
