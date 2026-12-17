#include "render.h"
#include "drawing.h"
#include <assert.h>
#include <stdio.h>
#include <string.h>
static const unsigned designs[]={FLAN_TIDES,19,20,21,22,23,24,25,FLAN_ALLEY,FLAN_RIDE,FLAN_ALLEY_MX};
static struct flan_display left,right;
static unsigned checks,packets,pixels;
static uint8_t image_a[FLAN_FRAME_BYTES],image_b[FLAN_FRAME_BYTES];
static void equal(unsigned design,uint32_t now) {
    assert(left.habitat.ready&&right.habitat.ready);
    assert(left.phase_ms==right.phase_ms);
    uint8_t a[48]={0},b[48]={0};
    if(flan_design_is_otter(design)){
        assert(flan_otter_checkpoint(&left.scene.art.nutria,left.phase_ms,a));
        assert(flan_otter_checkpoint(&right.scene.art.nutria,right.phase_ms,b));
    }else{
        assert(flan_panorama_checkpoint(&left.scene.art.panorama,flan_habitat_study(design),a));
        assert(flan_panorama_checkpoint(&right.scene.art.panorama,flan_habitat_study(design),b));
        assert(left.habitat.activity_world==right.habitat.activity_world);
        assert(flan_panorama_time(&left.scene.art.panorama,flan_habitat_study(design),left.phase_ms)==
               flan_panorama_time(&right.scene.art.panorama,flan_habitat_study(design),right.phase_ms));
    }
    if(memcmp(a,b,48)){fprintf(stderr,"canonical differs design%u @%u\n",design,now);assert(0);}
    struct flan_input frame={.design=design,.battery=76,.active=1,.shared=2,.wpm=50,.show_percent=1};
    for(unsigned dark=0;dark<2;++dark){frame.dark=dark;
      flan_display_render(image_a,&frame,left.phase_ms,left.phase_ms-left.habitat.activity_world,0,NULL,0,NULL,now,&left.scene);
      flan_display_render(image_b,&frame,right.phase_ms,right.phase_ms-right.habitat.activity_world,0,NULL,0,NULL,now,&right.scene);
      assert(!memcmp(image_a,image_b,sizeof(image_a)));++pixels;
    }
    ++checks;
}
static unsigned pump(uint32_t now,bool failure,bool loss){
    struct flan_wire w;unsigned n=0;
    while(flan_display_habitat_peek(&left,now,&w)){
        if(failure){uint32_t seq=left.habitat.seq,word=left.habitat.accepted_word;
            flan_display_habitat_commit(&left,now,false);
            assert(seq==left.habitat.seq&&word==left.habitat.accepted_word);return n;}
        assert(loss||flan_display_habitat_receive(&right,w,now));
        flan_display_habitat_commit(&left,now,true);++n;++packets;
        if(n>12)assert(0);
    }return n;
}
static void scenario(unsigned design,unsigned lc,unsigned rc){
    memset(&left,0,sizeof(left));memset(&right,0,sizeof(right));
    struct flan_input l={.design=design,.battery=76,.active=1,.shared=2,.show_percent=1,.dark=1};
    struct flan_input r=l;r.side=1;r.keys=345;r.wpm=211;r.pet_stage=3;
    for(uint32_t now=0;now<=90000;now+=5){
        l.wpm=now<5000?20:now<15000?120:now<31000?0:now<50000?75:20;
        l.active=now<15000||now>=31000;
        l.keys=now<15000?now/90:now<31000?15000/90:15000/90+(now-31000)/130;
        l.pet_stage=now<45000?0:now<70000?1:2;
        l.sync.ms=r.sync.ms=now;l.sync.hand[0]=l.keys&1023;r.sync=l.sync;
        if(now%lc==0)flan_display_step(&left,&l,now);
        unsigned emitted=pump(now,now==4000,false);
        if(now>=20000&&now<30000)assert(emitted==0);
        if(now%rc==0)flan_display_step(&right,&r,now);
        if(now>1000&&now%1000==0){
            flan_display_step(&left,&l,now);pump(now,false,false);
            flan_display_step(&left,&l,now);flan_display_step(&right,&r,now);
            if(!left.habitat.tx.kind)equal(design,now);
        }
    }
    // Suspend both for30seconds. Clock must exclude it on wake, then resynchronize.
    uint32_t world=left.phase_ms;
    flan_display_suspend(&left,90000);flan_display_suspend(&right,90000);
    for(unsigned now=90000;now<=91000;now+=50)pump(now,false,false);
    assert(flan_scene_now(&left.habitat_clock,120000)==world);
    l.sync.ms=r.sync.ms=120000;
    flan_display_step(&left,&l,120000);flan_display_step(&right,&r,120000);
    for(unsigned now=120000;now<=121000;now+=50){pump(now,false,false);flan_display_step(&left,&l,now);flan_display_step(&right,&r,now);}
    equal(design,121000);assert(left.phase_ms==world+1000);
    // Lose one admitted input. The replica notes the gap and goes on as it was; a full copy recovers.
    l.keys+=1;l.wpm=90;flan_display_step(&left,&l,122000);pump(122000,false,true);
    l.keys+=1;l.wpm=91;flan_display_step(&left,&l,122500);pump(122500,false,false);
    flan_display_step(&right,&r,122500);assert(right.habitat.failed&&right.habitat.ready&&right.running);
    world=right.phase_ms;flan_display_step(&right,&r,122700);assert(right.phase_ms==world+200);
    left.habitat.need_snapshot=true;
    for(unsigned now=123000;now<=124000;now+=50){pump(now,false,false);flan_display_step(&left,&l,now);flan_display_step(&right,&r,now);}
    equal(design,124000);
    // Explicit care is a sequenced event, not a hidden local mutation.
    if(flan_design_is_otter(design)){l.pet_command=1;l.pet_command_serial=1;flan_display_step(&left,&l,125000);
      for(unsigned now=125000;now<=126000;now+=50){pump(now,false,false);flan_display_step(&left,&l,now);flan_display_step(&right,&r,now);}equal(design,126000);}
}
static void first_and_failures(unsigned design){
    memset(&left,0,sizeof(left));memset(&right,0,sizeof(right));
    struct flan_input l={.design=design,.battery=76,.active=1,.shared=2,.wpm=40};
    struct flan_input r=l;r.side=1;
    flan_display_step(&left,&l,0);
    for(unsigned now=0;now<=450;now+=50)pump(now,false,false);
    // All ten wires arrive before replica's first step, then imported after scene reset.
    assert(right.habitat.count==10);flan_display_step(&right,&r,500);flan_display_step(&left,&l,500);equal(design,500);
    // A repeated enqueue failure consumes neither seq nor stimulus, stops after3 attempts.
    l.keys=10;flan_display_step(&left,&l,1000);uint32_t seq=left.habitat.seq;
    for(unsigned now=1000;now<1150;now+=50)pump(now,true,false);
    struct flan_wire wire;assert(left.habitat.seq==seq&&left.habitat.failures==3&&!flan_display_habitat_peek(&left,2000,&wire));
    l.keys=11;flan_display_step(&left,&l,2000);assert(left.habitat.failures==0);
    for(unsigned now=2000;now<=2500;now+=50){pump(now,false,false);flan_display_step(&right,&r,now);flan_display_step(&left,&l,now);}
    equal(design,2500);
    // Overflow is explicit, bounded, and cannot silently apply an arbitrary tail.
    for(unsigned i=0;i<16;++i)assert(flan_display_habitat_receive(&right,(struct flan_wire){0,0,FLAN_HABITAT_INPUT},2600));
    assert(!flan_display_habitat_receive(&right,(struct flan_wire){0,0,FLAN_HABITAT_INPUT},2600));
    assert(right.habitat.failed&&right.habitat.ready&&right.habitat.count==0);
    left.habitat.need_snapshot=true;
    for(unsigned now=2700;now<=3300;now+=50){pump(now,false,false);flan_display_step(&right,&r,now);flan_display_step(&left,&l,now);}
    equal(design,3300);
    // Disconnect returns each half to local ownership; reconnect rebuilds one authority.
    l.shared=r.shared=0;l.pet_stage=2;r.pet_stage=3;
    flan_display_step(&left,&l,3500);flan_display_step(&right,&r,3500);
    l.shared=r.shared=2;
    flan_display_step(&left,&l,4000);flan_display_step(&right,&r,4000);
    for(unsigned now=4000;now<=4600;now+=50){pump(now,false,false);flan_display_step(&right,&r,now);flan_display_step(&left,&l,now);}
    equal(design,4600);assert(right.scene.art.nutria.pet.stage==2);
}
static void critical_inputs(void) {
    for(unsigned di=0;di<sizeof designs/sizeof *designs;++di){unsigned design=designs[di];
        struct flan_display d={0};struct flan_input s={.design=design,.battery=76,.active=1,.dark=1};
        flan_display_step(&d,&s,0);flan_display_step(&d,&s,1000);
        s.battery=5;flan_display_step(&d,&s,2000);
        uint8_t frame[FLAN_FRAME_BYTES];memcpy(frame,d.image+8,sizeof frame);
        s.keys=9;s.pet_command=2;s.pet_command_serial=1;
        flan_display_step(&d,&s,3000);
        assert(!d.next_ms&&!memcmp(frame,d.image+8,sizeof frame));
    }
}
/* Until a whole copy of the left's scene arrives, the right half shows its own, for one panel: what it
 * was already showing, if it was on. The left half's goes on as the pair's. */
static void joining(void){
    static struct flan_display half,solo;
    for(unsigned i=0;i<sizeof designs/sizeof *designs;i++)for(unsigned dark=0;dark<2;dark++)for(unsigned before=0;before<2;before++){
        memset(&half,0,sizeof half);memset(&solo,0,sizeof solo);
        struct flan_input s={.design=designs[i],.battery=76,.side=1,.active=1,.dark=dark,.modifiers=3,.wpm=40,.shared=before?1:2},o=s;
        o.shared=1;
        for(unsigned now=0;now<30000;now+=50){
            if(now>=20000)s.shared=2;
            s.keys=o.keys=now/400;
            half.drawn_ms=solo.drawn_ms=now-1000;  /* both due, whatever each drew last */
            flan_display_step(&half,&s,now);flan_display_step(&solo,&o,now);
            assert(half.running&&half.habitat.ready==(now<20000&&before));
            assert(half.phase_ms==solo.phase_ms&&!memcmp(half.image,solo.image,sizeof half.image));
        }
    }
    for(unsigned i=0;i<sizeof designs/sizeof *designs;i++){
        memset(&left,0,sizeof left);memset(&right,0,sizeof right);
        struct flan_input l={.design=designs[i],.battery=76,.active=1,.shared=1,.wpm=40},r=l;r.side=1;r.shared=0;
        /* Started at different moments, on clocks of their own. */
        for(unsigned now=0;now<20000;now+=50){if(now==15000)l.active=r.active=0;flan_display_step(&left,&l,now);if(now>=8000)flan_display_step(&right,&r,now-8000);}
        uint32_t world=left.phase_ms;
        l.shared=r.shared=2;r.clock=8000;
        /* The first copy loses a part on its way. The second comes without a key or a return channel. */
        unsigned sent=0;
        for(unsigned now=20000;now<25000;now+=50){
            struct flan_wire w;flan_display_step(&left,&l,now);
            assert(left.habitat.ready&&left.phase_ms==world+now-19950);
            while(flan_display_habitat_peek(&left,now,&w)){if(++sent!=3)assert(flan_display_habitat_receive(&right,w,now-8000));flan_display_habitat_commit(&left,now,true);}
            flan_display_step(&right,&r,now-8000);
            assert(right.running&&(now<23400?!right.habitat.ready:now<24200||right.habitat.ready));
        }
        equal(designs[i],25000);
        for(unsigned now=25000;now<60000;now+=50){struct flan_wire w;flan_display_step(&left,&l,now);assert(!flan_display_habitat_peek(&left,now,&w));}
        /* The link goes: each half keeps on from the moment both had. */
        flan_display_step(&right,&r,52000);world=right.phase_ms;
        r.shared=0;r.clock=0;flan_display_step(&right,&r,52050);assert(right.phase_ms==world+50&&right.habitat.ready&&right.running);
    }
}
int main(void){joining();critical_inputs();
    first_and_failures(FLAN_NUTRIA);first_and_failures(FLAN_TIDES);
    for(unsigned di=0;di<sizeof designs/sizeof *designs;++di)for(unsigned i=0;i<3;++i){unsigned cadence[]={50,125,250};scenario(designs[di],cadence[i],cadence[2-i]);}
    printf("PASS: %u two-context checkpoints, %u packets, %u pixel comparisons; session=%zu display=%zu\n",checks,packets,pixels,sizeof(struct flan_habitat_session),sizeof(struct flan_display));
}
