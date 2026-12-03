#include "../../../tools/display_preview/input_packet.h"
/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Art studies on the exact MONO01 canvas. They do not add code to the UF2. */
#include "drawing.h"
#include "render.h"
#include "games.h"
#include <string.h>
#include <stdlib.h>
#include <stdio.h>
#ifndef FLAN_CAPTURE_STEP_MS
#define FLAN_CAPTURE_STEP_MS 125
#endif
static uint8_t pixels[FLAN_FRAME_BYTES];
#include "panoramas.h"
static struct flan_panorama panorama;
void bongo_companion(uint8_t *,unsigned,unsigned,uint32_t,uint32_t,unsigned);
static uint32_t key_age=UINT32_MAX;
void proposal_key_age(uint32_t age){key_age=age;}
void otter_study(uint8_t *,unsigned,unsigned,uint32_t,unsigned);
void otter_native_viewport(unsigned,unsigned);
void otter_lateral_viewport(unsigned,unsigned);
void otter_native_motion(uint8_t *,unsigned,uint32_t,uint32_t,unsigned);
void otter_perspective(uint8_t *,unsigned,unsigned,uint32_t,unsigned);
/* Browser studies own two last-presented frames, not additional ARM buffers. */
static struct study_preview_clock {uint32_t last,phase,activity,hits;unsigned next,mode;bool ready,powered;} preview_clock;
static unsigned preview_power_mask=4,preview_valid,preview_pet_command,preview_dive_kind;
static uint8_t preview_frame[2][FLAN_FRAME_BYTES],preview_theme[2];
void proposal_world_power(unsigned mask){preview_power_mask=mask&3u;}
void otter_preview_stage(unsigned);
void proposal_pet_stage(unsigned s){otter_preview_stage(s);}
void otter_preview_dive(unsigned,uint32_t);
void otter_native_dive(uint32_t);
void proposal_pet_dive(unsigned kind,uint32_t t){
 if(preview_power_mask<4){if(preview_power_mask){preview_pet_command=2;preview_dive_kind=kind;}return;}
 if(kind==5){otter_preview_stage(2);otter_native_dive(t);}else otter_preview_dive(kind,t);
}
void otter_preview_care(uint32_t);
void otter_native_care(uint32_t);
void proposal_pet_care(uint32_t t){
 if(preview_power_mask<4){if(preview_power_mask)preview_pet_command=1;return;}
 otter_preview_care(t);otter_native_care(t);
}
void otter_growth_restore(uint32_t,uint32_t);void otter_growth_tick(uint32_t,uint32_t);
uint32_t otter_growth_age(void);uint32_t otter_growth_active(void);unsigned otter_growth_stage(void);
void proposal_pet_restore(uint32_t age,uint32_t active){otter_growth_restore(age,active);}
void proposal_pet_tick(uint32_t elapsed,uint32_t active){otter_growth_tick(elapsed,active);}
uint32_t proposal_pet_age(void){return otter_growth_age();}
uint32_t proposal_pet_active(void){return otter_growth_active();}
unsigned proposal_pet_phase(void){return otter_growth_stage();}
uint8_t *proposal_pixels(void){return pixels;}
static struct flan_game game;
static unsigned game_input,game_edges;
void proposal_game_input(unsigned bits){game_input=bits&2047u;}
void proposal_game_edges(unsigned edges){game_edges|=edges&2047u;}
unsigned proposal_game_status(void){return game.running|(unsigned)game.over<<8|(unsigned)game.played<<16;}
static const struct flan_input *live_state;
static uint32_t live_input[45];
uint32_t *proposal_live_input(void){return live_input;}
void proposal_render(unsigned id,unsigned side,unsigned dark,uint32_t t,unsigned hits){
 struct flan_input s={.side=side,.dark=dark,.design=FLAN_BONGO,.battery=76,.battery_known=1,.show_percent=1,.active=1,.link=1,.shared=2,.wpm=48,.keys=hits};
 s.route=(struct flan_route){.usb=FLAN_USB_OFF,.bt=FLAN_BT_READY,.active=FLAN_ROUTE_BT};
 if(live_state)s=*live_state;
 uint32_t age=key_age==UINT32_MAX?t:key_age;

 memset(pixels,dark?0:255,sizeof pixels);
 switch(id){
  case 0:case 1:case 2:case 3:case 36:case 38:
   flan_panorama_input(&panorama,id,t,s.wpm,s.active);
   flan_panorama_draw(&panorama,pixels,&s,id,t,age);break;
  case 39:case 40:case 41:
   if(!live_state||s.usb||s.battery>=10){
    unsigned mask=2047u;
    if(live_state&&s.shared==2&&preview_power_mask<4)mask=1792u|
        (preview_power_mask&1?240u:0u)|(preview_power_mask&2?15u:0u);
    game.held&=~(game_edges&mask);game_edges=0;
    flan_game_step(&game,id-39,s.shared==2,t,game_input&mask);
   }else if(!game.ready)flan_game_init(&game,id-39,s.shared==2,t);
   flan_game_draw(pixels,&game,side,dark,t);break;
  case 17:otter_native_viewport(side,s.shared==2);otter_native_motion(pixels,dark,t,age,hits);break;
  case 29:otter_lateral_viewport(side,s.shared==2);otter_perspective(pixels,1,dark,t,hits);break;
  default:return;
 }
 struct flan_header h=flan_header_of(&s);flan_header_draw(pixels,&h,dark);if(!side){struct flan_layer l=flan_layer_of(&s);flan_layer_draw(pixels,&l,dark);}else{struct flan_keys k=flan_keys_of(&s);flan_keys_draw(pixels,&k,dark);}
}
unsigned proposal_next_ms(void){return preview_clock.next;}
unsigned proposal_activity(void){return preview_clock.mode;}
void proposal_render_live(unsigned id,unsigned side,uint32_t t,unsigned hits){
 struct flan_input s=flan_preview_input(live_input,side);
 bool local_power=s.usb||s.battery>=10;
 bool world_power=preview_power_mask<4?preview_power_mask!=0:local_power;
 if(!preview_clock.ready)preview_clock=(struct study_preview_clock){.last=t,.phase=t,.activity=t,.hits=hits,.ready=true,.powered=world_power};
 if(hits!=preview_clock.hits){if(world_power)preview_clock.activity=t;preview_clock.hits=hits;}
 uint32_t dt=t-preview_clock.last;preview_clock.last=t;
 /* Both panels receive the same complete power snapshot. Charge the elapsed interval
  * to its previous state, once; waking never charges time spent fully suspended. */
 if(preview_clock.powered&&dt<5000)preview_clock.phase+=dt;
 preview_clock.powered=world_power;
 unsigned mode=flan_activity_mode(s.battery,s.usb,s.active,t-preview_clock.activity);
 preview_clock.mode=mode;
 preview_clock.next=local_power?(id==17||id>=39?50:s.usb?67:125):0;
 if(!world_power){game_input=game_edges=0;preview_pet_command=0;}
 s.design=FLAN_BONGO;live_state=&s;
 if(local_power){
  if(preview_pet_command==1){otter_preview_care(preview_clock.phase);otter_native_care(preview_clock.phase);}
  else if(preview_pet_command==2){if(preview_dive_kind==5){otter_preview_stage(2);otter_native_dive(preview_clock.phase);}else otter_preview_dive(preview_dive_kind,preview_clock.phase);}
  preview_pet_command=0;
  proposal_render(id,side,s.dark,preview_clock.phase,hits);
  memcpy(preview_frame[side],pixels,FLAN_FRAME_BYTES);preview_valid|=1u<<side;preview_theme[side]=s.dark;
 }else{
  /* Initialize an unseen panel once without accepting game commands. A known panel
   * holds its own last picture, even while the peer advances the shared world. */
  if(!(preview_valid&(1u<<side))||preview_theme[side]!=s.dark){proposal_render(id,side,s.dark,preview_clock.phase,preview_clock.hits);memcpy(preview_frame[side],pixels,FLAN_FRAME_BYTES);preview_valid|=1u<<side;preview_theme[side]=s.dark;}
  else memcpy(pixels,preview_frame[side],FLAN_FRAME_BYTES);
  /* Status stays current; only the artwork is held. */
  fd_rect(pixels,0,0,68,FLAN_HEADER_ROWS,!s.dark);
  struct flan_header h=flan_header_of(&s);flan_header_draw(pixels,&h,s.dark);
  fd_rect(pixels,0,FLAN_CONTENT_END,68,160-FLAN_CONTENT_END,!s.dark);
  if(!side){struct flan_layer l=flan_layer_of(&s);flan_layer_draw(pixels,&l,s.dark);}
  else{struct flan_keys k=flan_keys_of(&s);flan_keys_draw(pixels,&k,s.dark);}
 }
 if(id>=39)preview_clock.next=local_power&&game.running?50:0;
 live_state=NULL;
}

#ifndef __EMSCRIPTEN__
int main(int argc,char **argv){
 if(argc<5)return 1;
 uint32_t end=(uint32_t)strtoul(argv[4],NULL,10),start=argc>5?0:end;
 for(uint32_t t=start;t<=end;t+=FLAN_CAPTURE_STEP_MS){unsigned phase=t%8000u,id=(unsigned)atoi(argv[1]),hits=(id>=33&&id<=35)?t/8000u*9u+(phase<5400?phase/600u+1u:9u):0;if(argc>5&&!strcmp(argv[5],"care")&&(id==17||id==29||id==28)){proposal_pet_stage(3);if(t==1000u)proposal_pet_care(t);}if(argc>5&&!strcmp(argv[5],"dive")&&t==1000u&&(id==17||id==28||id==29||id==30))proposal_pet_dive(id==17?5:id-28,t);if(argc>5&&!strcmp(argv[5],"play")){unsigned a=t%10000u;static const unsigned directions[]={FG_UP,FG_LEFT,FG_DOWN,FG_RIGHT};proposal_game_input(a<125?(t?FG_RESET:FG_ENTER):id==39?directions[(a/900)%4]:(a/1400)%2?FG_W|FG_A|FG_DOWN|FG_RIGHT:FG_S|FG_D|FG_UP|FG_LEFT);}proposal_key_age(phase<5400?phase%600u:phase-4800u);proposal_render(atoi(argv[1]),atoi(argv[2]),atoi(argv[3]),t,hits);fwrite(pixels,1,sizeof pixels,stdout);if(argc==5)break;}
 return 0;
}
#endif
