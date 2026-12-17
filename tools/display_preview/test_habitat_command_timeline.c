/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "render.h"
#include <assert.h>
#include <stdio.h>
#include <string.h>

static struct flan_display left,right;
static struct flan_input l,r;
static unsigned design=FLAN_NUTRIA;
static unsigned command_packets,latencies,max_first_age;
static bool wire_equal(struct flan_wire a,struct flan_wire b){
    return a.param1==b.param1&&a.param2==b.param2&&a.position==b.position;
}
static unsigned pump(uint32_t now){
    struct flan_wire w;unsigned count=0;
    while(flan_display_habitat_peek(&left,now,&w)){
        assert(flan_display_habitat_receive(&right,w,now));
        if(w.position==FLAN_HABITAT_INPUT&&(w.param2&31u)==31u)++command_packets;
        flan_display_habitat_commit(&left,now,true);
        assert(++count<=12);
    }
    return count;
}
static void boot(void){
    memset(&left,0,sizeof left);memset(&right,0,sizeof right);command_packets=0;
    l=(struct flan_input){.design=design,.battery=76,.active=1,.shared=2,.wpm=40,.dark=1};
    r=l;r.side=1;
    for(unsigned now=0;now<=1000;now+=50){
        flan_display_step(&left,&l,now);pump(now);flan_display_step(&right,&r,now);
    }
    assert(left.habitat.ready&&right.habitat.ready&&!left.habitat.tx.kind);
}
static void same(uint32_t now){
    uint8_t a[48],b[48];
    flan_display_step(&left,&l,now);flan_display_step(&right,&r,now);
    assert(left.phase_ms==right.phase_ms);
    assert(flan_otter_checkpoint(&left.scene.art.nutria,left.phase_ms,a));
    assert(flan_otter_checkpoint(&right.scene.art.nutria,right.phase_ms,b));
    assert(!memcmp(a,b,sizeof a));
}
static void first_frame(unsigned lc,unsigned rc,unsigned command){
    boot();unsigned first_left=0,first_right=0;
    unsigned expected=command==1?4:2;l.pet_command=command;l.pet_command_serial=1;l.pet_stage=command==1?3:2;
    for(unsigned now=1005;now<=3000;now+=5){
        if(now%lc==0){
            unsigned renders=left.renders;flan_display_step(&left,&l,now);
            if(!first_left&&left.renders!=renders&&left.scene.art.nutria.projected.event==expected){
                unsigned age=left.phase_ms-left.scene.art.nutria.projected.start;
                if(age>lc)fprintf(stderr,"first frame skipped: left cadence=%u right=%u command=%u age=%u\n",lc,rc,command,age);
                assert(age<=lc);if(age>max_first_age)max_first_age=age;first_left=now;
            }
            pump(now);
        }
        if(now%rc==0){
            unsigned renders=right.renders;flan_display_step(&right,&r,now);
            if(!first_right&&right.renders!=renders&&right.scene.art.nutria.projected.event==expected){
                unsigned age=right.phase_ms-right.scene.art.nutria.projected.start;
                if(age>rc)fprintf(stderr,"first frame skipped: replica cadence=%u left=%u command=%u age=%u\n",rc,lc,command,age);
                assert(age<=rc);if(age>max_first_age)max_first_age=age;first_right=now;
            }
        }
    }
    assert(first_left&&first_right&&command_packets==1&&left.habitat.command_serial==1);
    assert(first_left<=1000+lc*2&&first_right<=1000+lc+rc);
    same(3000);++latencies;
}
static void snapshots_keep_motion_and_pending_command(bool pending_at_begin){
    boot();flan_display_step(&left,&l,3000);flan_display_step(&right,&r,3000);
    uint32_t phase=left.phase_ms;left.habitat.need_snapshot=true;
    if(pending_at_begin){l.pet_command=2;l.pet_command_serial=1;l.pet_stage=2;flan_display_step(&left,&l,3000);}
    uint8_t before[FLAN_FRAME_BYTES];memcpy(before,left.image+8,sizeof before);bool changed=false;
    pump(3000);assert(left.habitat.tx.kind==1);
    for(unsigned now=3125;now<=4125;now+=125){
        if(now==3250){l.pet_command=2;l.pet_command_serial=1;l.pet_stage=2;}
        flan_display_step(&left,&l,now);pump(now);flan_display_step(&right,&r,now);
        assert(left.phase_ms==phase+now-3000&&right.phase_ms==phase+now-3000);
        changed|=memcmp(before,left.image+8,sizeof before)!=0;
        if(now<4125)assert(left.habitat.command_serial==0&&command_packets==0);
    }
    assert(changed&&command_packets==1&&left.habitat.command_serial==1);
    flan_display_step(&left,&l,4250);pump(4250);flan_display_step(&right,&r,4250);
    assert(left.scene.art.nutria.projected.event==2&&right.scene.art.nutria.projected.event==2);
    assert(left.phase_ms-left.scene.art.nutria.projected.start<=125);
    same(4250);
}
static void immutable_retry_and_serial(void){
    boot();l.pet_command=1;l.pet_command_serial=1;l.pet_stage=3;
    flan_display_step(&left,&l,1100);struct flan_wire first,retry;
    assert(flan_display_habitat_peek(&left,1100,&first));
    assert(first.position==FLAN_HABITAT_INPUT&&(first.param2&31u)==31u);
    uint32_t seq=left.habitat.seq,keys=left.habitat.keys;
    flan_display_habitat_commit(&left,1100,false);
    assert(left.habitat.seq==seq&&left.habitat.command_serial==0&&left.habitat.keys==keys);
    l.pet_command=2;l.pet_command_serial=2;l.pet_stage=2;flan_display_step(&left,&l,1125);
    assert(!flan_display_habitat_peek(&left,1125,&retry));
    assert(flan_display_habitat_peek(&left,1150,&retry)&&wire_equal(first,retry));
    assert(left.habitat.offered_command_serial==1);
    flan_display_habitat_commit(&left,1150,false);
    assert(flan_display_habitat_peek(&left,1200,&retry)&&wire_equal(first,retry));
    assert(flan_display_habitat_receive(&right,retry,1200));flan_display_habitat_commit(&left,1200,true);
    assert(left.habitat.command_serial==1&&left.habitat.seq==seq+1&&left.habitat.keys==keys);
    assert(left.scene.art.nutria.pet.event==4);
    assert(flan_display_habitat_peek(&left,1200,&retry));
    assert((retry.param2&31u)==31u&&((retry.param2>>5)&255u)==(design==FLAN_TIDES?4u:2u));
    assert(retry.param1!=first.param1&&left.habitat.offered_command_serial==2);
    assert(flan_display_habitat_receive(&right,retry,1200));flan_display_habitat_commit(&left,1200,true);
    assert(left.habitat.command_serial==2&&left.habitat.seq==seq+2&&left.habitat.keys==keys);
    same(1250);
}
static void command_checkpoint_replay(void){
    boot();uint32_t now=1100;flan_display_step(&left,&l,now);flan_display_step(&right,&r,now);
    struct flan_habitat_snapshot before={.version=1,.design=design,.flags=3,.payload_len=48,
        .wall_ms=now,.world_ms=left.phase_ms,.cutoff_seq=left.habitat.seq};
    assert(flan_otter_checkpoint(&left.scene.art.nutria,left.phase_ms,before.payload));
    l.pet_command=1;l.pet_command_serial=1;l.pet_stage=3;
    flan_display_step(&left,&l,now);pump(now);flan_display_step(&right,&r,now);same(1200);
    assert(command_packets==1);uint8_t expected[48];
    assert(flan_otter_checkpoint(&left.scene.art.nutria,left.phase_ms,expected));
    for(unsigned round=0;round<2;++round){
        struct flan_habitat_tx copy;assert(flan_habitat_tx_snapshot(&copy,left.habitat.epoch,&before));
        for(unsigned i=0;i<flan_habitat_tx_steps(&copy);++i){struct flan_wire w;assert(flan_habitat_tx_wire(&copy,i,&w));assert(flan_display_habitat_receive(&right,w,1200));}
        flan_display_step(&right,&r,1200);uint8_t actual[48];
        assert(right.habitat.ready&&!right.habitat.failed&&right.scene.art.nutria.pet.event==4);
        assert(flan_otter_checkpoint(&right.scene.art.nutria,right.phase_ms,actual));
        assert(!memcmp(actual,expected,sizeof actual));
    }
    assert(left.habitat.command_serial==1&&command_packets==1);
}
static void rejected_command_limit(void){
    boot();l.pet_command=2;l.pet_command_serial=1;l.pet_stage=2;
    flan_display_step(&left,&l,1100);uint32_t seq=left.habitat.seq;
    struct flan_wire first,retry;assert(flan_display_habitat_peek(&left,1100,&first));
    for(unsigned now=1100;now<=1200;now+=50){
        assert(flan_display_habitat_peek(&left,now,&retry)&&wire_equal(first,retry));
        flan_display_habitat_commit(&left,now,false);
        assert(left.habitat.seq==seq&&left.habitat.command_serial==0);
    }
    assert(left.habitat.failures==3&&!flan_display_habitat_peek(&left,1300,&retry));
    /* Existing key activity releases the failure latch; the pending command follows recovery. */
    l.keys=1;
    for(unsigned now=1400;now<=2100;now+=50){
        flan_display_step(&left,&l,now);pump(now);flan_display_step(&right,&r,now);
    }
    assert(left.habitat.command_serial==1&&command_packets==1);same(2100);
}
int main(void){
    const unsigned cadence[]={50,125,250},views[]={FLAN_NUTRIA,FLAN_TIDES};
    for(unsigned v=0;v<2;++v){
        design=views[v];
        for(unsigned i=0;i<3;++i)for(unsigned j=0;j<3;++j)for(unsigned command=1;command<=2;++command)
            first_frame(cadence[i],cadence[j],command);
        snapshots_keep_motion_and_pending_command(false);snapshots_keep_motion_and_pending_command(true);
        immutable_retry_and_serial();command_checkpoint_replay();rejected_command_limit();
    }
    printf("PASS: %u command first-frame cases; maximum age %ums; snapshots advance; immutable retries; canonical replay. RAM session=%zu display=%zu event=%zu\n",
        latencies,max_first_age,sizeof(struct flan_habitat_session),sizeof(struct flan_display),sizeof(struct flan_habitat_event));
}
