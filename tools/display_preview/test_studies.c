/* SPDX-License-Identifier: GPL-3.0-or-later */
#define main proposal_original_main
#define otter_native_care review_native_care
#define otter_preview_care review_preview_care
#include "../../design/proposals/panoramas-20261130/scenes.c"
#undef main
#undef otter_native_care
#undef otter_preview_care
static uint32_t care_stamp=UINT32_MAX;
void otter_native_care(uint32_t);
void otter_preview_care(uint32_t);
void review_native_care(uint32_t t){care_stamp=t;otter_native_care(t);}
void review_preview_care(uint32_t t){otter_preview_care(t);}
static void power(unsigned mask){
 proposal_world_power(mask);
}
static void reset_preview(void){memset(live_input,0,sizeof(live_input));live_input[0]=76;live_input[8]=48;live_input[10]=1;live_input[18]=2;preview_clock=(struct study_preview_clock){0};memset(&panorama,0,sizeof(panorama));game=(struct flan_game){0};game_input=0;
 preview_valid=0;preview_power_mask=4;preview_pet_command=0;game_edges=0;
}
static unsigned art_delta(const uint8_t *before){unsigned count=0;for(int x=0;x<68;++x)for(int y=FLAN_HEADER_ROWS;y<FLAN_CONTENT_END;++y){int bit=x*160+159-y;count+=fd_bit(before,bit)!=fd_bit(pixels,bit);}return count;}
static unsigned header_delta(const uint8_t *before){unsigned count=0;for(int x=0;x<68;++x)for(int y=0;y<FLAN_HEADER_ROWS;++y){int bit=x*160+159-y;count+=fd_bit(before,bit)!=fd_bit(pixels,bit);}return count;}
static int failed;
#define CHECK(label,condition) do{int ok=!!(condition);printf("%s %s\n",ok?"PASS":"FAIL",label);failed+=!ok;}while(0)
int main(void){
 reset_preview();power(3);proposal_render_live(40,0,0,0);proposal_game_input(FG_ENTER);proposal_render_live(40,0,1000,0);game.score[0]=1234;
 power(0);live_input[0]=6;proposal_game_edges(FG_RESET);proposal_game_input(FG_RESET);proposal_render_live(40,0,1100,0);
 CHECK("critical Reset leaves score unchanged",game.score[0]==1234);CHECK("critical timer stopped",proposal_next_ms()==0&&proposal_activity()==FLAN_LOW_CELL);
 for(int reverse=0;reverse<2;++reverse){reset_preview();power(2);for(unsigned t=0;t<=1000;t+=125){for(int i=0;i<2;++i){unsigned side=reverse?1-i:i;live_input[0]=side?76:6;proposal_render_live(0,side,t,0);}}CHECK(reverse?"shared clock reverse order":"shared clock left first",preview_clock.phase==1000);}
 reset_preview();power(3);proposal_render_live(0,0,0,0);proposal_render_live(0,1,0,0);uint8_t before[1360];memcpy(before,pixels,sizeof before);power(1);
 for(unsigned t=125;t<=1000;t+=125){live_input[0]=76;proposal_render_live(0,0,t,0);live_input[0]=6;proposal_render_live(0,1,t,0);}
 CHECK("critical panel keeps art while peer animates",art_delta(before)==0);CHECK("critical header reflects new battery",header_delta(before)>0);
 live_input[9]=1;proposal_render_live(0,1,1000,0);CHECK("explicit theme redraws critical art without waking",art_delta(before)>0&&proposal_next_ms()==0);
 power(3);live_input[0]=76;proposal_render_live(0,1,1125,0);CHECK("recovered panel rejoins world",preview_clock.phase==1125&&art_delta(before)>0);
 reset_preview();power(0);live_input[0]=6;proposal_render_live(17,0,0,0);proposal_render_live(17,0,10000,0);power(3);live_input[0]=76;proposal_render_live(17,0,11000,0);CHECK("wake excludes suspended interval",preview_clock.phase==0);
 care_stamp=UINT32_MAX;proposal_pet_care(11000);proposal_render_live(17,0,11000,0);CHECK("otter care uses scene clock",care_stamp==preview_clock.phase);
 reset_preview();power(3);proposal_render_live(41,0,0,0);proposal_game_input(FG_ENTER);proposal_render_live(41,0,0,0);int left=game.state.ball.paddle[0],right=game.state.ball.paddle[1];power(2);proposal_game_input(FG_W|FG_DOWN);proposal_render_live(41,1,100,0);
 CHECK("critical player cannot move paddle",game.state.ball.paddle[0]==left);CHECK("healthy player can move paddle",game.state.ball.paddle[1]>right);
 printf("failures=%d\n",failed);return failed?1:0;
}
