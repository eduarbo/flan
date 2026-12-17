/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "aquarium.c"
#include <assert.h>
#include <stdlib.h>
/* Time without a cruising fish, including after each shark, with no inputs. */
static void quiet_water(void){
 for(int panel=0;panel<3;++panel){
  bool span=panel==2;
  uint32_t offset=panel==1?61000:0,quiet=0,longest=0,start=0;
  uint8_t mask=FLAN_SWIMMERS_ALL;
  for(uint32_t t=125;t<=HUNT_PERIOD*12;t+=125){
   uint32_t clock=t+offset;
   mask=flan_aquarium_admit(mask,clock-125,clock,offset,span);
   uint32_t hunt=t<HUNT_AT?HUNT_PERIOD:(t-HUNT_AT)%HUNT_PERIOD;
   uint32_t bite=hunt<BITE_MS?hunt+HUNT_PERIOD-BITE_MS:hunt-BITE_MS;
   bool visible=hunt<5050;
   for(unsigned i=0;i<2;++i)if(mask&(1u<<i)){
    uint32_t e=elapsed(i,clock,span);
    int x=rnd(across(i,e,span));
    if(t>=HUNT_AT+BITE_MS&&e>bite)x+=rounds[i].dir*95;
    if(e<crossing(i,span)&&x+widths[i]>3&&x<(span?136:68)-3)visible=true;
   }
   quiet=visible?0:quiet+125;
   if(quiet>longest){longest=quiet;start=t-quiet;}
  }
  printf("Quiet tank %d: longest gap in small fish %u ms at %u ms\n",panel,longest,start);
  assert(longest<=6000);
 }
}
/* The two fish cross at 35 s. Read the actual silhouettes over the same water. */
static void crossing_water(void){
 for(int dark=0;dark<2;++dark)for(unsigned t=34625;t<=35500;t+=125){
  uint8_t water[FLAN_FRAME_BYTES],both[FLAN_FRAME_BYTES];
  memset(water,dark?0:255,sizeof water);memcpy(both,water,sizeof water);
  struct flan_input s={.dark=dark};
  flan_aquarium_tank(water,&s,t,FLAN_FEED_MS,0,true,160,0);
  flan_aquarium_tank(both,&s,t,FLAN_FEED_MS,3,true,160,0);
  int above=0,below=0,gap=0,best=0;
  for(int y=39;y<=83;++y){
   int pixels=0;
   for(int x=23;x<59;++x){
    int bit=x*160+159-y;
    pixels+=fd_bit(both,bit)!=fd_bit(water,bit);
   }
   if(pixels){
    if(y<61)above+=pixels;else below+=pixels;
    if(above&&below&&gap>best)best=gap;
    gap=0;
   }else if(above)++gap;
  }
  if(above<30||below<30||best<2)fprintf(stderr,"tank %u theme %d: %d / %d, water %d\n",t,dark,above,below,best);
  assert(above>=30&&below>=30&&best>=2);
 }
}
/* In the solo tank the school passes a blue fish head-on. Its hunter
 * and the lowest fry need clear water all the way around their ink. */
static void school_crossing(void){
 for(int dark=0;dark<2;++dark)for(unsigned t=33750;t<=35125;t+=25){
  uint8_t p[FLAN_FRAME_BYTES],shape[FLAN_FRAME_BYTES]={0};
  struct flan_input s={.dark=dark};
  memset(p,dark?0:255,sizeof p);
  flan_aquarium_tank(p,&s,t,FLAN_FEED_MS,(1u<<FLAN_SCHOOL)|(1u<<FLAN_BLUE),false,160,0);
  if(t>=34375){
   /* The pursuer must also leave the approaching fish intact. */
   uint8_t blue[FLAN_FRAME_BYTES];
   memset(blue,dark?0:255,sizeof blue);
   flan_aquarium_tank(blue,&s,t,FLAN_FEED_MS,1u<<FLAN_BLUE,false,160,0);
   for(int i=40;i<68;++i)for(int j=69;j<=85;++j){
    int bit=i*160+159-j;
    assert(fd_bit(blue,bit)==fd_bit(p,bit));
   }
  }
  struct view v={.p=shape,.top=28,.bottom=160};
  int age=elapsed(FLAN_SCHOOL,t,false),run=age-5000;
  int x=rnd(across(FLAN_SCHOOL,age,false)),y=FLAN_HEADER_ROWS+40+rnd(swing(age,6000,6));
  art(&v,&hunter,x-32+run*32/1000,y-12,false,1);
  art(&v,&fry,x+6+fd_smooth(run*256/1100)*48/256,y+6+rnd(swing(age+4*370,1100,1)),false,1);
  for(int i=0;i<68;++i)for(int j=50;j<90;++j){
   if(!fd_bit(shape,i*160+159-j))continue;
   for(int u=i-1;u<=i+1;++u)for(int w=j-1;w<=j+1;++w)if(u>=0&&u<68){
    int bit=u*160+159-w;
    if((fd_bit(p,bit)==dark)!=fd_bit(shape,bit))
     fprintf(stderr,"school %u theme %d at %d,%d\n",t,dark,u,w);
    assert((fd_bit(p,bit)==dark)==fd_bit(shape,bit));
   }
  }
 }
}
/* Once fully visible, each fry must be a single silhouette, even as the
 * school rounds the bend. Only the eye may cut into the middle. */
static void flood_ink(uint8_t *p,int x,int y){
 if(x<0||x>=68||y<28||y>=160||!fd_bit(p,x*160+159-y))return;
 fd_pixel(p,x,y,0);
 for(int u=-1;u<=1;u++)for(int w=-1;w<=1;w++)flood_ink(p,x+u,y+w);
}
static void fry_turn(void){
 uint8_t p[1360];
 struct view v={.p=p,.ox=68,.top=28,.bottom=160,.ink=1};
 for(int lap=0;lap<12;lap++){
  int span=9300+(lap%4)*730;
  for(int t=3000;t<=span-900;t+=25){
   memset(p,0,sizeof p);
   tide_fry(&v,lap*20500u+t);
   int fish=0;
   for(int x=0;x<68;x++)for(int y=65;y<125;y++)if(fd_bit(p,x*160+159-y)){
    flood_ink(p,x,y);++fish;
   }
   assert(fish==(lap%3==1?1:2));
  }
 }
}
/* Run the tide school behind a rolling muzzle. Compare with the same
 * otter alone. Any surviving fish pixel needs a pixel of water around it
 * on the otter side, including at the ends of the whiskers. */
static void otter_fry(void) {
    unsigned poses = 0, surviving = 0;
    uint8_t art[2][FLAN_FRAME_BYTES], tile[FLAN_OTTER_TILE_BYTES];
    for (int ink = 0; ink <= 1; ++ink) for (int n = 0; n < 96; ++n) {
        uint32_t t = 45000 + 25 * n;
        int depth = 25 + n*3/4, scale = 440 - 258*depth/100;
        otter_tile(tile, t, t - 44125, depth, false);
        for (int fish = 0; fish < 2; ++fish) {
            struct view v = {.p = art[fish], .ox = 68, .top = 28, .bottom = 160, .ink = ink};
            memset(v.p, ink ? 0 : 255, sizeof art[fish]);
            if (fish) tide_fry(&v, t);
            otter_draw(&v, tile, 65+n/2, 95-n/4, 20+n, scale, depth, true);
        }
        ++poses;
        for (int x = 1; x < 67; ++x) for (int y = 65; y < 125; ++y) {
            int bit = x*160+159-y;
            if (fd_bit(art[0], bit) == fd_bit(art[1], bit)) continue;
            ++surviving;
            for (int i = -1; i <= 1; ++i) for (int j = -1; j <= 1; ++j)
                assert(fd_bit(art[0], bit+i*160+j) != ink);
        }
    }
    assert(surviving > 2000);
    printf("Tide school: %u pixels clear of the otter in %u poses\n", surviving, poses);
}
/* Fixed fur stays the same colour in both themes. Require a strip of
 * water between the returning muzzle and the pup on all three arcs. */
static void otter_return(void) {
    uint8_t art[2][FLAN_FRAME_BYTES], tile[FLAN_OTTER_TILE_BYTES];
    for (uint32_t dive = 0; dive < 36; ++dive) {
        for (uint32_t age = 6350; age <= 6900; age += 25) {
            for (int dark = 0; dark <= 1; ++dark) {
                struct flan_input s = {.design = FLAN_OTTER_FAMILY, .dark = dark};
                memset(art[dark], dark ? 0 : 255, sizeof art[dark]);
                flan_otter_render(art[dark], &s, 16125 + dive * 14000 + age, age, true, tile);
            }
            int gap = 0;
            for (int y = 97; y < 117; ++y) {
                int clear = 1;
                for (int x = 43; x < 65; ++x) {
                    int bit = x * 160 + 159 - y;
                    if (fd_bit(art[0], bit) == fd_bit(art[1], bit)) clear = 0;
                }
                gap += clear;
            }
            assert(gap > 0);
        }
    }
}
/* Render the two strips just outside the full-body view. Both must stay
 * blank, even as the tail sweeps past the flippers on the way home. */
static void otter_borders(void) {
    uint8_t art[FLAN_FRAME_BYTES], tile[FLAN_OTTER_TILE_BYTES];
    unsigned poses = 0;
    for (int width = 68; width <= FLAN_WORLD; width += 68)
        for (int angle = -100; angle <= 60; ++angle)
            for (int n = 0; n < 8; ++n) {
                int depth = (n / 2) * 33;
                int scale = 272 - depth * 90 / 100;
                int wx = otter_fit(n % 2 ? width - 27 : 25, angle, &scale, width);
                assert(scale >= 182 && scale <= 272);
                if (width == FLAN_WORLD) assert(scale == 272 - depth * 90 / 100);
                otter_tile(tile, 960 + n * 1920, 7100, depth, false);
                for (int ink = 0; ink <= 1; ++ink) {
                    struct view v = {.p = art, .top = 0, .bottom = 160, .ink = ink};
                    memset(art, ink ? 0 : 255, sizeof art);
                    for (v.ox = -68; v.ox <= width; v.ox += width + 68)
                        otter_draw(&v, tile, wx, 86, angle, scale, depth, false);
                    for (unsigned j = 0; j < sizeof art; ++j) assert(art[j] == (ink ? 0 : 255));
                }
                ++poses;
            }
    printf("Otter: %u full-body poses within the outer borders in both themes\n", poses);
}
/* Keep the pup legible where the adult's tail passes behind it. */
static void otter_reunion(void) {
    uint8_t family[FLAN_FRAME_BYTES], pup[FLAN_FRAME_BYTES], tile[FLAN_OTTER_TILE_BYTES];
    unsigned poses = 0;
    for (int ink = 0; ink <= 1; ++ink) for (int pair = 0; pair <= 1; ++pair) {
        struct flan_input s = {.design = FLAN_OTTER_FAMILY, .dark = ink};
        struct view v = {.p = pup, .top = FLAN_HEADER_ROWS, .bottom = FLAN_CONTENT_END, .ink = ink};
        for (int dive = 0; dive < 6; ++dive) for (int age = 7450; age <= 8650; age += 50) {
            uint32_t t = 16125 + dive * 14000 + age;
            memset(family, ink ? 0 : 255, sizeof family);
            memset(pup, ink ? 0 : 255, sizeof pup);
            flan_otter_render(family, &s, t, age, pair, tile);
            otter_pup(&v, tile, t, age);
            int visible = 0;
            for (int x = 32; x < 68; ++x) for (int y = 78; y < 154; ++y) {
                int bit = x * 160 + 159 - y;
                if (fd_bit(pup, bit) != ink) continue;
                ++visible;
                for (int i = -1; i <= 1 && x+i < 68; ++i) for (int j = -1; j <= 1; ++j) {
                    int at = bit + i*160 + j;
                    assert(fd_bit(pup, at) == fd_bit(family, at));
                }
            }
            assert(visible > 50);
            ++poses;
        }
    }
    printf("Otter: pup visible in front of the tail in %u poses\n", poses);
}
/* The complete crab cycle includes both coral and anemone crossings.
 * Compare every intended mark and its immediate neighbours with bare art. */
static void tank_residents(void){
 unsigned count=0;
 for(int ink=0;ink<=1;++ink)for(int span=0;span<=1;++span)
 for(unsigned t=0;t<20000;t+=125){
  uint8_t tank[FLAN_FRAME_BYTES],shape[FLAN_FRAME_BYTES]={0};
  memset(tank,ink?0:255,sizeof tank);
  struct flan_input s={.side=1,.dark=ink};
  flan_aquarium_tank(tank,&s,t,FLAN_FEED_MS,0,span,160,0);
  struct view v={.p=shape,.top=28,.bottom=160};
  unsigned a=t+7300;
  int x=rnd(crab_position(82,a));
  art(&v,&crab[a%2500<700&&a/120%2],x-68,sand_top(160,x+7)-9,false,1);
  art(&v,&horse,7+rnd(swing(t+1300,5300,1)),92+rnd(swing(t+1300,3600,2)),false,1);
  for(int col=1;col<67;++col)for(int y=88;y<154;++y){
   int at=col*160+159-y;
   if(!fd_bit(shape,at))continue;
   for(int dx=-1;dx<=1;++dx)for(int dy=-1;dy<=1;++dy){
    int bit=at+dx*160+dy;
    assert((fd_bit(tank,bit)==ink)==fd_bit(shape,bit));
   }
  }
  s.side=0;
  memset(shape,0,sizeof shape);
  memset(tank,ink?0:255,sizeof tank);
  flan_aquarium_tank(tank,&s,t,FLAN_FEED_MS,0,span,160,0);
  flan_layer_draw(tank,&(struct flan_layer){.name="LAYER",.mark=FLAN_LAYER_LOCKED},ink);
  art(&v,&star,38,sand_top(160,43)-9,false,1);
  art(&v,&clam,25,sand_top(160,30)-3,false,1);
  for(int col=25;col<=48;++col)for(int y=130;y<FLAN_BAND_Y;++y){
   int at=col*160+159-y;
   if(!fd_bit(shape,at))continue;
   for(int dx=-1;dx<=1;++dx)for(int dy=-1;dy<=1;++dy){
    int bit=at+dx*160+dy;
    assert((fd_bit(tank,bit)==ink)==fd_bit(shape,bit));
   }
  }
  ++count;
 }
 printf("Tank: %u poses per side with clear crab, seahorse, star and clam\n",count);
}
/* The bottom may split a packed byte. Keep both ends of each column
 * intact, including the last pane of the world and alternating dunes. */
static void sand_edges(void){
 for(int side=0;side<2;++side)for(int bottom=145;bottom<=160;++bottom){
  uint8_t a[FLAN_FRAME_BYTES]={0},b[FLAN_FRAME_BYTES],light[FLAN_FRAME_BYTES]={0};
  memset(b,255,sizeof b);
  struct view v={.p=a,.ox=68*side,.top=28,.bottom=bottom,.ink=1};
  sand(&v,bottom);
  v.p=b;sand(&v,bottom);
  v.p=light;v.ink=0;sand(&v,bottom);
  int grains=0;
  for(int x=0;x<68;x++){
   int floor=sand_top(bottom,x+v.ox);
   assert(floor<FLAN_BAND_Y);
   for(int y=0;y<160;y++){
    int bit=x*160+159-y;
    if(y<floor||y>=bottom)assert(!fd_bit(a,bit)&&fd_bit(b,bit)&&!fd_bit(light,bit));
    else {
     assert(fd_bit(a,bit)==fd_bit(b,bit)&&fd_bit(a,bit)!=fd_bit(light,bit));
     if(y==floor)assert(fd_bit(a,bit));
     if(y==bottom-1)grains+=fd_bit(a,bit);
    }
   }
  }
  assert(grains>0&&grains<68);
 }
}
/* A grain stays on the sand until the nearer claw closes around it.
 * Locate the contact on the actual frame and follow it to the mouth. */
static void crab_meal(void){
 const struct {unsigned born,site,arrival; int dir;} path[]={
  {0,1,24625,-1},{11200,1,24625,1},{11200,0,29250,-1}
 };
 unsigned poses=0,joins=0;
 for(unsigned i=0;i<3;++i)for(int ink=0;ink<2;++ink)
 for(int span=!path[i].site;span<=1;++span)for(int bottom=145;bottom<=160;bottom+=15){
  unsigned site=path[i].site,first=path[i].arrival;
  int food=32+68*site,dir=path[i].dir,center=food-dir*10;
  int base=sand_top(bottom,center),floor=sand_top(bottom,food);
  int px=food,py=floor-1;
  for(int n=-2;n<18;++n){
   uint8_t p[FLAN_FRAME_BYTES]={0},tank[FLAN_FRAME_BYTES];
   struct view v={.p=p,.ox=site*68,.top=28,.bottom=bottom,.ink=1};
   unsigned age=first+n*125,phase=path[i].born+age;
   bool taken=crab_walk(&v,82,bottom,phase+7300,age,food);
   assert(taken==(n>=5));
   struct flan_input s={.side=site,.dark=ink};
   memset(tank,ink?0:255,sizeof tank);
   flan_aquarium_tank(tank,&s,phase,age,0,span,bottom,site);
   if(site)flan_keys_draw(tank,&(struct flan_keys){.modifiers=15},ink);
   else flan_layer_draw(tank,&(struct flan_layer){.name="LAYER",.mark=FLAN_LAYER_LOCKED},ink);
   if(n>=5&&n<15){
    const int8_t dx[]={10,10,10,9,8,6,4,2,1,1},dy[]={1,1,3,4,5,6,6,5,4,4};
    int x=center+dir*dx[n-5],y=(n<8?floor:base)-dy[n-5];
    assert(abs(x-px)<=2&&abs(y-py)<=2);
    px=x;py=y;
    assert(fd_bit(p,(px-v.ox)*160+159-py));
   }
   if(n<15){
    assert(py<FLAN_BAND_Y);
    assert(fd_bit(tank,(px-v.ox)*160+159-py)==ink);
   }
   if(n>=0){
    flood_ink(p,center-v.ox,base-2);
    for(unsigned j=0;j<sizeof p;++j)assert(!p[j]);
   }
   ++poses;
  }
 }
 /* Both windows must agree on the pickup even when the crab crosses
  * the join to collect a portion and walks back to its own half. */
 int previous=-1;
 for(unsigned age=22000;age<=40000;age+=125){
  uint8_t p[2*FLAN_FRAME_BYTES]={0};
  for(int side=0;side<2;++side){
   struct view v={.p=p+side*FLAN_FRAME_BYTES,.ox=side*68,.top=28,.bottom=160,.ink=1};
   bool ate=crab_walk(&v,82,160,18500+age,age,32);
   assert(ate==(age>=29875&&age<40000));
  }
  int first=136,last=0;
  for(int x=0;x<136;++x)for(int y=130;y<155;++y)if(fd_bit(p,x*160+159-y)){
   if(x<first)first=x;
   last=x;
  }
  int mid=(first+last)/2;
  assert(last-first>=12&&last-first<=20);
  if(previous>=0)assert(abs(mid-previous)<=3);
  previous=mid;
  if(first<=67&&last>=68)++joins;
 }
 assert(joins>=10);
 printf("Tank: %u claw poses from sand to mouth, %u seam frames\n",poses,joins);
}
/* Flood the plant from its root. A detached blade would remain lit. */
static void plant_roots(void){
 const int heights[]={50,56,70,74,0};
 unsigned poses=0;
 for(int k=0;k<5;++k)for(unsigned t=0;t<(heights[k]?5200u:2300u);t+=25){
  uint8_t p[FLAN_FRAME_BYTES]={0};
  struct view v={.p=p,.top=28,.bottom=160,.ink=1};
  if(heights[k])kelp(&v,34,151,heights[k],t,0);
  else anemone(&v,34,151,t);
  assert(fd_bit(p,34*160+159-151));
  flood_ink(p,34,151);
  for(unsigned i=0;i<sizeof p;++i)assert(!p[i]);
  ++poses;
 }
 printf("Tank: %u connected kelp and anemone poses\n",poses);
}
/* The same approach over black and white water reveals every opaque pixel.
 * Old fish cannot reach the eight neighbours of the outline, even at x=68. */
static void shark_clearance(void){
 unsigned samples=0,joins=0;
 for(int ink=0;ink<=1;++ink)for(int span=0;span<=1;++span)
 for(unsigned age=0;age<=5050;age+=50){
  uint8_t black[2*FLAN_FRAME_BYTES]={0},white[2*FLAN_FRAME_BYTES];
  memset(white,255,sizeof white);
  for(int side=0;side<=span;++side){
   int offset=side*FLAN_FRAME_BYTES;
   struct view v={.p=black+offset,.ox=side*68,.top=28,.bottom=160,.ink=ink,.dark=ink};
   shark(&v,age,span);
   v.p=white+offset;
   shark(&v,age,span);
  }
  for(int x=1;x<(span?135:67);++x)for(int y=29;y<159;++y){
   int at=x*160+159-y;
   if(fd_bit(black,at)!=ink||fd_bit(white,at)!=ink)continue;
   for(int i=-1;i<=1;++i)for(int j=-1;j<=1;++j){
    int bit=at+i*160+j;
    assert(fd_bit(black,bit)==fd_bit(white,bit));
   }
   joins+=x==68;
  }
  ++samples;
 }
 assert(joins);
 printf("Tank: shark isolated on %u frames including %u seam pixels\n",samples,joins);
}
/* Follow the individual crumbs in front of the clam, the star and the sand,
 * up to the start of the grab. The other crumbs pass behind the legs. */
static void falling_grains(void){
 unsigned samples=0;
 for(unsigned site=0;site<2;++site)for(int ink=0;ink<2;++ink)
 for(int span=0;span<2;++span)for(int bottom=145;bottom<=160;bottom+=15)
 for(unsigned age=0;age<24625;age+=125){
  struct flan_input s={.side=site,.dark=ink};
  uint8_t tank[FLAN_FRAME_BYTES];
  memset(tank,ink?0:255,sizeof tank);
  flan_aquarium_tank(tank,&s,age,age,0,span,bottom,site);
  uint8_t legs[FLAN_FRAME_BYTES]={0};
  struct view v={.p=legs,.ox=68,.top=28,.bottom=bottom,.ink=1};
  if(site)crab_walk(&v,82,bottom,age+7300,age,100);
  if(site)flan_keys_draw(tank,&(struct flan_keys){.modifiers=15},ink);
  else flan_layer_draw(tank,&(struct flan_layer){.name="LAYER",.mark=FLAN_LAYER_LOCKED},ink);
  for(int n=0;n<4;++n){
   if(age<(unsigned)n*180)continue;
   int x,y;
   grain(34+68*site,age,n,bottom,&x,&y);
   x-=68*site;
   for(int dx=-1;dx<=2;++dx)for(int dy=-1;dy<=1;++dy){
    int bit=(x+dx)*160+159-y-dy;
    bool expected=dy==0&&(dx==0||dx==1);
    if(site && n!=2){
     bool rim=false;
     for(int a=-1;a<=1;++a)for(int b=-1;b<=1;++b)rim|=fd_bit(legs,bit+a*160+b);
     if(rim)expected=fd_bit(legs,bit);
    }
    assert((fd_bit(tank,bit)==ink)==expected);
   }
   ++samples;
  }
 }
 printf("Tank: %u grain positions with outlines and passing legs\n",samples);
}
int main(void){
 setbuf(stdout,NULL);
 tank_residents();plant_roots();shark_clearance();crab_meal();sand_edges();falling_grains();
 otter_fry();otter_return();otter_borders();otter_reunion();
 fry_turn();crossing_water();school_crossing();
 quiet_water();
 for(int q=1;q<=256;++q)assert(fd_smooth(q)>=fd_smooth(q-1));
 /* Quiet admissions change only off-screen. A key and the next radio message
  * cannot resurrect a fish already excluded from its current crossing. */
 _Static_assert(sizeof(struct flan_duo)==92,"Admissions must use existing padding");
 struct flan_duo d={0};struct flan_sync m={0};flan_duo_apply(&d,&m,FLAN_AQUARIUM);
 uint8_t previous=d.marine_mask;unsigned reduced=0;
 for(uint32_t t=25;t<=240000;t+=25){
  uint8_t mask=flan_aquarium_admit(d.marine_mask,d.last.ms,t,d.active_ms,true);
  assert(!((previous^mask)&~flan_aquarium_arrivals(t-25,t,true)));
  if(mask!=FLAN_SWIMMERS_ALL)++reduced;
  if(t%1000==0||t==60125){
   m.ms=t;if(t==60125)++m.hand[0];flan_duo_apply(&d,&m,FLAN_AQUARIUM);
   assert(d.marine_mask==mask);
   if(t==60125)assert(d.feed_mask==mask);
   assert(flan_aquarium_admit(mask,t,t-1,d.active_ms,true)==mask);
  }
  previous=mask;
 }
 assert(reduced>4000);
 /* A coalesced receiver recovers the exact portion, including its original fish set. */
 for(unsigned gap=200;gap<=4000;gap+=200){
  struct flan_duo left={0},right={0};struct flan_sync message={0};
  flan_duo_apply(&left,&message,FLAN_AQUARIUM);flan_duo_apply(&right,&message,FLAN_AQUARIUM);
  message.ms=60000;message.hand[0]=1;flan_duo_apply(&left,&message,FLAN_AQUARIUM);
  struct flan_feed authoritative=flan_feed_of(&left);
  message.ms+=gap;message.hand[0]=3;flan_duo_apply(&left,&message,FLAN_AQUARIUM);flan_duo_apply(&right,&message,FLAN_AQUARIUM);
  assert(left.fed_ms!=right.fed_ms);flan_feed_restore(&right,authoritative);
  assert(left.fed_ms==right.fed_ms&&left.fed==right.fed&&left.feed_mask==right.feed_mask);
  for(unsigned now=message.ms;now<100000;now+=125){for(unsigned fish=0;fish<2;++fish){
   struct meal a=meal(fish,now,now-left.fed_ms,34,145,1,1),b=meal(fish,now,now-right.fed_ms,34,145,1,1);
   assert(a.x==b.x&&a.y==b.y&&a.eaten==b.eaten);
  }}
  for(unsigned side=0;side<2;++side)for(unsigned dark=0;dark<2;++dark)for(unsigned now=message.ms;now<100000;now+=2000){
   uint8_t a[FLAN_FRAME_BYTES],b[FLAN_FRAME_BYTES];memset(a,0,sizeof a);memset(b,0,sizeof b);
   struct flan_input input={.side=side,.dark=dark,.battery=76};
   flan_aquarium_render(a,&input,now,now-left.fed_ms,FLAN_SWIMMERS_ALL,true,145,left.fed|(unsigned)left.feed_mask<<8);
   flan_aquarium_render(b,&input,now,now-right.fed_ms,FLAN_SWIMMERS_ALL,true,145,right.fed|(unsigned)right.feed_mask<<8);
   assert(!memcmp(a,b,sizeof a));
  }
 }
 for(int j=0;j<4;++j){int last=0;for(uint32_t t=0;t<33000;t+=125){int x,y;grain(34,t,j,FLAN_CONTENT_END,&x,&y);assert(y>=last);assert(y<=sand_top(FLAN_CONTENT_END,34+grain_x[j]));last=y;}assert(last>=133);}
 for(int bottom=145;bottom<=FLAN_CONTENT_END;bottom+=15){
 for(unsigned i=0;i<2;++i){unsigned start=i?7500:2000;struct meal previous=meal(i,start,0,34,bottom,0,1);assert(previous.bite>0);unsigned bite=previous.bite;
  for(unsigned age=125;age<=bite;age+=125){struct meal m=meal(i,start+age,age,34,bottom,0,1);assert(abs(m.x-previous.x)<=4);assert(abs(m.y-previous.y)<=4);assert(!m.eaten);previous=m;}
  struct meal m=meal(i,start+bite,bite,34,bottom,0,1);int x,y;grain(34,bite,i,bottom,&x,&y);assert(m.eaten);assert(m.x+(i==0?22:1)==x&&m.y+(i==0?8:6)==y);
  assert(meal(i,start+30000,30000,34,bottom,0,1).eaten);
 }
 /* A loop may wrap only outside the window; visible pursuit cannot teleport. */
 for(unsigned i=0;i<2;++i){struct meal old=meal(i,6000,0,34,bottom,0,1);
  for(unsigned a=125;a<16000;a+=125){struct meal m=meal(i,6000+a,a,34,bottom,0,1);
   if((old.x<68&&old.x+widths[i]>0)||(m.x<68&&m.x+widths[i]>0))assert(abs(m.x-old.x)<=6);
   old=m;
  }
 }
 /* Every feeding path advances head-first, including its departure after eating.
  * A portion behind a cruising fish must not pull its tail toward the grain. */
 unsigned meals=0;
 for(int pair=0;pair<2;++pair)for(unsigned i=0;i<2;++i)for(unsigned born=0;born<60000;born+=500){
  int food=pair?102:34;struct meal old=meal(i,born,0,food,bottom,pair,1);
  if(!old.bite)continue;
  ++meals;
  for(unsigned a=25;a<FLAN_FEED_MS;a+=25){
   struct meal m=meal(i,born+a,a,food,bottom,pair,1);
   int world=pair?FLAN_WORLD:68;
   bool visible=(old.x<world&&old.x+widths[i]>0)||(m.x<world&&m.x+widths[i]>0);
   if(visible){if((m.x-old.x)*m.facing<0)fprintf(stderr,"reverse pair=%d fish=%u born=%u age=%u old=%d x=%d chasing=%d bite=%u\n",pair,i,born,a,old.x,m.x,m.chasing,m.bite);assert((m.x-old.x)*m.facing>=0);assert(abs(m.x-old.x)<=2);}
   old=m;
  }
 }
 assert(meals>40);
 /* At the bite every scene pixel is covered, regardless of its old value.
  * Residents may disappear only while this opaque silhouette hides them. */
 for(int pair=0;pair<2;++pair)for(int side=0;side<2;++side)for(int dark=0;dark<2;++dark){
  uint8_t black[1360]={0},white[1360];memset(white,255,sizeof white);
  struct view v={.p=black,.ox=pair?flan_world_x(side):0,.top=28,.bottom=bottom,.ink=dark,.dark=dark};
  shark(&v,BITE_MS,pair);v.p=white;shark(&v,BITE_MS,pair);
  for(int y=28;y<bottom;++y)for(int x=0;x<68;++x){int bit=x*160+159-y;assert(fd_bit(black,bit)==fd_bit(white,bit));}
 }
 }
 puts("Food: sinking, pursuit, mouth contact; paired eco admits off-screen without key/message pop-in");
}
