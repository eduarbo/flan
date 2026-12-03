#include "render.h"
#include "drawing.h"
#include <stdlib.h>
#include <stdio.h>
#include <string.h>
#ifndef FLAN_CAPTURE_STEP_MS
#define FLAN_CAPTURE_STEP_MS 125
#endif
static struct flan_display d[2];
static unsigned presses[2][18];
static const uint8_t key_order[20]={6,7,8,1,2,11,12,3,13,6,7,16,0,5,9,15,4,10,14,17};
int main(int n,char **v){if(n<6)return 1;unsigned design=atoi(v[1]),side=atoi(v[2]),dark=atoi(v[3]),paired=atoi(v[4]),end=atoi(v[5]);
 int patterns=n>6&&!strcmp(v[6],"patterns");
 int care=n>6&&!strcmp(v[6],"care"),dive=n>6&&!strcmp(v[6],"dive");
 /* family: a dive that crosses to the other display, then care there, mirrored. */
 int family=n>6&&!strcmp(v[6],"family");
 int pets=n>6&&!strcmp(v[6],"pets"),states=n>6&&!strcmp(v[6],"states");
 /* play: Enter after one second, then a fixed script of the game's own controls. */
 int play=n>6&&!strcmp(v[6],"play");unsigned pressed=0;
 int stream=patterns||pets||states||care||dive||family||play||(n>6&&(!strcmp(v[6],"all")||!strcmp(v[6],"film"))),steady=pets||states||care||dive||family||play||(n>6&&(!strcmp(v[6],"steady")||!strcmp(v[6],"film")));
 struct flan_input s={.design=design,.side=side,.battery=80,.active=1,.dark=dark,.link=1,.wpm=55,.last_key=7,.battery_known=1,.show_percent=1,.route={.usb=FLAN_USB_OFF,.bt=FLAN_BT_READY,.active=FLAN_ROUTE_BT}};
 struct flan_sync m={.life=design==FLAN_LIFE?FLAN_LIFE_LEFT|FLAN_LIFE_RIGHT:0};
 if(patterns){
  static const uint8_t cells[][2]={{4,3},{5,3},{6,3},{11,12},{12,13},{10,14},{11,14},{12,14},{21,23},{22,24},{20,25},{21,25},{22,25}};
  d[side].world.begun=true;d[side].world.flags=FLAN_LIFE_LEFT|FLAN_LIFE_RIGHT;
  for(unsigned i=0;i<sizeof cells/sizeof*cells;++i)fd_set(d[side].world.cells,cells[i][1]*44+cells[i][0],1);
 }
 for(unsigned t=0;t<=end;t+=25){
 if(care||dive){s.pet_stage=3;if(t>=1000){s.pet_command=care?1:2;s.pet_command_serial=1;}}
 if(family){s.pet_stage=3;if(t>=1000){s.pet_command=t<12000?2:1;s.pet_command_serial=t<12000?1:2;}}
 if(!patterns&&(t<6500||steady)&&t%250==0){
 unsigned hand=pets?(t/6500)%2:(t%1000==0?1:0),key=key_order[m.hand[hand]%20];m.hand[hand]++;presses[hand][key]++;s.paw=hand;
 if(hand==side)s.last_key=key;s.keys=side?m.hand[1]:m.hand[0]+m.hand[1];
 unsigned peak[2]={1,1};for(int h=0;h<2;++h)for(int k=0;k<18;++k)if(presses[h][k]>peak[h])peak[h]=presses[h][k];
 s.peer_heat.word[0]=s.peer_heat.word[1]=0;
 for(int k=0;k<18;++k){s.heat[k]=flan_heat_level(presses[side][k],peak[side]);unsigned level=(flan_heat_level(presses[1-side][k],peak[1-side])+1)/2;s.peer_heat.word[k/9]|=(level>7?7:level)<<(3*(k%9));}
 }if(states){unsigned stage=t/2000%8;s.wpm=stage==0?0:stage==7?255:30+stage*17;s.keymap=1;s.layer=stage%6;s.modifiers=stage==1?2:stage==2?1:stage==3?8:stage==4?4:0;s.layer_mark=stage==5?FLAN_LAYER_LOCKED:0;
 static const uint32_t bases[]={0,9998,10000,999980,1000000,999999980,1000000000,4294967200u};s.keys=bases[stage]+t/250%20;
 }if(!steady&&t>=14500)m.life|=FLAN_LIFE_REST;if(pets&&t&&t%14000==0)m.toss++;m.ms=t;s.sync=m;s.shared=paired==2?1:paired?2:0;
 if(patterns){
  flan_world_live(&d[side].world,t/FLAN_TICK_MS,!side);
  flan_display_render(d[side].image+8,&s,t,3200,40000,&d[side].world,0,&d[side].duo,t,&d[side].scene);
 }else if(play&&flan_design_is_game(design)){
  /* The left half owns the game: its held controls travel to the right as wires. */
  unsigned turn=t/700%4,held=t<1000?0:t<1100?FG_ENTER:
   design==FLAN_SNAKE?(turn==0?FG_DOWN:turn==1?FG_LEFT:turn==2?FG_UP:FG_RIGHT):
   design==FLAN_ARKANOID?(t/900%2?FG_A:FG_D):(t/800%2?FG_W|FG_DOWN:FG_S|FG_UP);
  for(unsigned h=0;h<(paired==1?2u:1u);++h){struct flan_input half=s;half.side=paired==1?h:side;flan_display_step(&d[half.side],&half,t);}
  struct gr_runtime *owner=&d[paired==1?0:side].scene.art.game;
  if(held!=pressed&&gr_pulse(owner,t,(uint16_t)held))pressed=held;
  if(paired==1){const struct flan_wire *offered=gr_peek(owner);
   if(offered){struct flan_wire wire=*offered;gr_commit(owner,true);(void)gr_receive(&d[1].scene.art.game,wire,t);}}
 }else if(flan_design_is_habitat(design)&&paired==1){
  for(unsigned h=0;h<2;++h){struct flan_input half=s;half.side=h;
   half.keys=h?m.hand[1]:m.hand[0]+m.hand[1];flan_display_step(&d[h],&half,t);}
  for(unsigned h=0;h<2;++h){struct flan_wire wire;
   if(flan_display_habitat_peek(&d[h],t,&wire)){
    bool accepted=flan_display_habitat_receive(&d[1-h],wire,t);
    flan_display_habitat_commit(&d[h],t,accepted);
   }}
 }else flan_display_step(&d[side],&s,t);
 if(states&&design==FLAN_LIFE){
  static const uint32_t gen[]={0,99999,100000,9999999,10000000,999999999,1000000000,UINT32_MAX};
  d[side].world.generation=gen[t/2000%8];
  if(t/2000%8==7)memset(d[side].world.cells,255,sizeof d[side].world.cells);
  flan_display_render(d[side].image+8,&s,t,0,40000,&d[side].world,0,&d[side].duo,t,&d[side].scene);
 }if(states&&design==FLAN_SEESAW){
  static const uint8_t tilt[]={50,0,1,25,50,75,99,100};
  d[side].scene.motion.tilt=tilt[t/2000%8];
  flan_display_render(d[side].image+8,&s,t,0,40000,NULL,0,&d[side].duo,t,&d[side].scene);
 }if(stream&&t%FLAN_CAPTURE_STEP_MS==0)fwrite(d[side].image+8,1,1360,stdout);}
 if(n>7){d[side].scene.motion.tilt=(unsigned)atoi(v[7]);flan_display_render(d[side].image+8,&s,end,0,40000,NULL,0,&d[side].duo,end,&d[side].scene);}
 if(!stream)fwrite(d[side].image+8,1,1360,stdout);return 0;}
