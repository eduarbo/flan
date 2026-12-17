/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Inspect the projected geometry through the same renderer, across all gallery transitions. */
#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#include "../../firmware/display/solid.c"
static void bounds(const struct flan_stage *c,int n,int box[4]){
    box[0]=box[1]=100000;box[2]=box[3]=-100000;
    for(int i=0;i<n;++i){int x,y;const int8_t *v=c->mesh->vertices[i];screen(c,v[0],v[1],v[2],&x,&y);
        if(x<box[0])box[0]=x;if(y<box[1])box[1]=y;if(x>box[2])box[2]=x;if(y>box[3])box[3]=y;}
}
/* Typing and the idle clock drive different axes. Cover their combinations,
 * including the nearest-pixel rounding used for wire edges. */
static void gallery_angles(void){
    for(int side=0;side<2;++side)for(int shape=TESSERACT;shape<=MOBIUS;shape++){
        struct flan_mesh mesh={0};
        struct flan_input s={.side=side,.dark=1};
        uint8_t pixels[FLAN_FRAME_BYTES]={0};
        int low=160,high=0;
        for(unsigned phase=0;phase<256;phase+=shape==TESSERACT?1:4){
            memset(pixels,0,sizeof pixels);
            gallery_view(pixels,&s,(phase*7000+255)/256,0,160,shape,&mesh,-1);
            /* Even on the darkest side of the shadow, separate the mesh, the
             * back and front rims, and the top of the typing graph. */
            for(int x=0;x<68;x++){
                assert(!fd_bit(pixels,x*160+159-108));
                assert(!fd_bit(pixels,x*160+159-132));
            }
            assert(fd_bit(pixels,34*160+159-109));
            assert(fd_bit(pixels,34*160+159-131));
            for(int yaw=0;yaw<256;yaw+=shape==TESSERACT?1:4){
                mesh.stage.yaw=yaw;
                place(&mesh.stage,shape);
                int box[4];bounds(&mesh.stage,corners(shape),box);
                assert((box[0]+8)/16>=1&&(box[2]+8)/16<67);
                assert((box[1]+8)/16>=40&&(box[3]+8)/16<108);
                int h=(box[3]-box[1])/16;
                if(h<low)low=h;if(h>high)high=h;
            }
        }
        if(shape==TORUS)assert(high-low>=16);
    }
    puts("Gallery: independent tilt and spin stay clear of the label, shadow and typing graph");
}
/* The same crystal over an empty sky and a solid block must agree at
 * each ink pixel and its immediate neighbours, even when the arms part. */
static void crystal_contrast(void) {
    static const int adj[] = {-160, 160, -1, 1};
    for (int form = 0; form < RAM_FORMS; ++form)
    for (int dark = 0; dark <= 1; ++dark)
    for (int spin = 0; spin < 256; spin += 4) {
        struct flan_mesh mesh = {0};
        struct flan_stage *c = &mesh.stage;
        *c = (struct flan_stage){.mesh=&mesh, .top=FLAN_HEADER_ROWS, .bottom=119,
            .cx=34, .cy=73, .dist=300, .focal=102, .pitch=-7, .yaw=spin, .tilt=6,
            .scale=256, .ambient=40, .diffuse=200, .gloss=230};
        lights(c,-120,165,-150);
        int open = 64 + (spin / 4 % 4) * 64;
        if (form == RAM_CLOSED) place(c, OCTA);
        else ramiel_mesh(c, form, open, spin);
        uint8_t empty[FLAN_FRAME_BYTES], full[FLAN_FRAME_BYTES];
        memset(empty, dark ? 0 : 255, sizeof empty);
        memset(full, dark ? 255 : 0, sizeof full);
        ramiel_body(empty, c, form, dark);
        ramiel_body(full, c, form, dark);
        int ink = 0;
        for (int x = 1; x < 67; ++x) for (int y = c->top+1; y < c->bottom-1; ++y) {
            int k = x*160+159-y;
            if (fd_bit(empty, k) != dark) continue;
            ++ink;
            for (int d = 0; d < 4; ++d) {
                int q = k + adj[d];
                if (fd_bit(empty, q) != fd_bit(full, q)) {
                    fprintf(stderr, "Crystal contrast form %d tone %d spin %d at %d,%d dir %d\n",
                            form, dark, spin, x, y, d);
                    assert(0);
                }
            }
        }
        assert(ink > 20);
    }
    puts("Crystal: 1280 silhouettes stay clear of the city in both themes");
}
/* Keep the equator while the crystal spins, and close before a change
 * of shape. At 443965 and 570105 ms the old equator vanished entirely. */
static void crystal_motion(void) {
    int previous = RAM_CLOSED, extent = 0, rotation = 0;
    for (unsigned t = 0; t < 1094000; ++t) {
        struct ramiel_battle b = ramiel_encounter(t);
        int open, spin, form = ramiel_form(&b, &open, &spin);
        assert(open >= 0 && open <= 256);
        assert(abs(open-extent) <= 3);
        if (form != previous) assert(open == 0 && extent == 0);
        if (form == RAM_DRILL) {
            int v[3];
            ramiel_vertex(form, 0, open, spin, v);
            assert(v[0]*v[0] + v[2]*v[2] >= 40*40);
            if (previous == form) assert(spin >= rotation && spin-rotation <= 1);
            else assert(spin == 0);
        } else if (previous == RAM_DRILL) {
            assert(rotation > 0 && rotation%64 == 0);
        }
        previous = form;
        extent = open;
        rotation = spin;
    }
    puts("Crystal: 60 encounters keep a full equator and fold before changing shape");
}
int main(void){
    crystal_motion();
    crystal_contrast();
    gallery_angles();
    for(unsigned dark=0;dark<2;++dark)for(unsigned t=0;t<64000;t+=125){
        uint8_t pixels[2][FLAN_FRAME_BYTES];struct flan_mesh mesh[2]={0};
        for(int side=0;side<2;++side){
            struct flan_input s={.side=side,.shared=2,.dark=dark};
            memset(pixels[side],dark?0:255,sizeof pixels[side]);
            flan_solid_render(pixels[side],&s,t,1234,160,&mesh[side],NULL,t);
        }
        assert(mesh[0].stage.cx==34&&mesh[1].stage.cx==34);
        assert(mesh[0].stage.yaw==mesh[1].stage.yaw);
        assert(memcmp(mesh[0].vertices,mesh[1].vertices,sizeof mesh[0].vertices));
        for(int side=0;side<2;++side){
            unsigned shape=(t/16000u+side*2u+(t%16000u>14000u))%GALLERY_SIZE;
            for(int i=0;i<corners(shape);++i){int x,y;
                screen(&mesh[side].stage,mesh[side].vertices[i][0],mesh[side].vertices[i][1],mesh[side].vertices[i][2],&x,&y);
                if(!(x>=0&&x<68*16&&y>=FLAN_HEADER_ROWS*16&&y<133*16)){fprintf(stderr,"clipped t=%u side=%d shape=%u vertex=%d x=%d y=%d\n",t,side,shape,i,x,y);return 1;}
            }
        }
    }
    for(int form=RAM_SPLIT;form<RAM_FORMS;++form)for(int spin=0;spin<256;spin+=3)for(int q=0;q<=256;q+=32){
        struct flan_mesh mesh={0};struct flan_stage *c=&mesh.stage;
        *c=(struct flan_stage){.mesh=&mesh,.cx=34,.cy=65,.dist=300,.focal=110,.pitch=-7,.yaw=spin,.tilt=6};
        ramiel_mesh(c,form,q,spin);int n=form==RAM_CROSS?48:32;
        for(int i=0;i<n;++i){int x,y;screen(c,mesh.vertices[i][0],mesh.vertices[i][1],mesh.vertices[i][2],&x,&y);
            assert(x>=0&&x<68*16&&y>=FLAN_HEADER_ROWS*16&&y<119*16);}
    }
    for(unsigned t=0;t<219000;t+=125){
        struct flan_mesh mesh={0};uint8_t frame[FLAN_FRAME_BYTES]={0};struct flan_input s={.side=1,.shared=2,.dark=1};
        flan_ramiel_render(frame,&s,t,0,145,&mesh,NULL,t);
        struct ramiel_battle b=ramiel_encounter(t);int open,spin,form=ramiel_form(&b,&open,&spin);
        int n=form==RAM_CLOSED?6:form==RAM_CROSS?48:32;
        for(int i=0;i<n;++i){int x,y;screen(&mesh.stage,mesh.vertices[i][0],mesh.vertices[i][1],mesh.vertices[i][2],&x,&y);
            if(!(x>=0&&x<68*16&&y>=FLAN_HEADER_ROWS*16&&y<145*16)){fprintf(stderr,"Ramiel clipped %u vertex%d x%d y%d\n",t,i,x,y);return 1;}}
    }
    /* A closing CROSS must reach the same octahedral silhouette, not shrink
     * into six small boxes before the renderer changes shape families. */
    for(int spin=0;spin<256;spin+=7){struct flan_mesh mesh={0};struct flan_stage *c=&mesh.stage;
        *c=(struct flan_stage){.mesh=&mesh,.cx=34,.cy=65,.dist=300,.focal=102,.pitch=-7,.yaw=spin,.tilt=6,.scale=256};
        int closed[4],folded[4];place(c,OCTA);bounds(c,6,closed);
        ramiel_mesh(c,RAM_CROSS,0,spin);bounds(c,48,folded);
        for(int k=0;k<4;++k)assert(abs(closed[k]-folded[k])<=32);
    }
    /* Separated panels leave a hole in their footprint. The old fixed OCTA
     * shadow incorrectly filled it even when the actual pieces were apart. */
    for(int dark=0;dark<2;++dark){struct flan_mesh mesh={0};struct flan_stage *c=&mesh.stage;
        *c=(struct flan_stage){.mesh=&mesh,.top=FLAN_HEADER_ROWS,.bottom=145,.cx=34,.cy=65,.dist=300,
            .focal=102,.pitch=-7,.scale=256,.floor=-126,.sun={0,256,0}};
        uint8_t frame[FLAN_FRAME_BYTES];int x,y;screen(c,0,c->floor,0,&x,&y);x>>=4;y>>=4;
        for(int form=0;form<2;++form){memset(frame,dark?0:255,sizeof frame);
            /* Ground ink: the shadow darkens an already lit surface at night. */
            if(dark)for(int yy=y-2;yy<=y+2;++yy)for(int xx=x-2;xx<=x+2;++xx)fd_pixel(frame,xx,yy,1);
            if(form)ramiel_mesh(c,RAM_PANELS,256,0);else place(c,OCTA);
            int8_t posed[sizeof mesh.vertices];memcpy(posed,mesh.vertices,sizeof posed);
            ramiel_shadow(frame,c,form?RAM_PANELS:RAM_CLOSED,dark);
            assert(!memcmp(posed,mesh.vertices,sizeof posed));
            int clear=0;for(int yy=y-1;yy<=y+1;++yy)for(int xx=x-1;xx<=x+1;++xx)
                clear+=!fd_bit(frame,xx*160+159-yy);
            assert(form?clear==0:clear>0);
        }
    }
    /* A shot must touch the hemisphere facing its emitter. Its barrel axis,
     * muzzle and recoil must agree when the emitter is on either side. */
    unsigned gun_sides=0;
    for(int width=68;width<=136;width+=68){struct flan_mesh mesh={0};struct flan_stage *c=&mesh.stage;
        *c=(struct flan_stage){.mesh=&mesh,.cx=width>68?102:34,.cy=73,.dist=300,.focal=102,.pitch=-7};
        for(unsigned clock=0;clock<219000;){struct ramiel_battle b=ramiel_encounter(clock);
            for(int i=0;i<b.missiles;++i){int phase=b.missile_at+i*b.spacing,id=i&1?2:1,fx,fy,cx,cy,x,y;
                ramiel_unit_at(&b,id,phase,width,&fx,&fy);if(id==1){fx+=6;fy-=17;}else{fx+=2;fy+=2;}
                uint32_t contact=ramiel_time(&b,phase+b.flight);ramiel_core_at(c,contact,width,&cx,&cy);
                ramiel_contact(cx,cy,fx,fy,&x,&y);
                int dx=fx-cx,dy=fy-cy;
                assert(dx*dx+dy*dy>=28*28); /* No launch from inside the defense. */
                assert((x-cx)*dx+(y-cy)*dy>0);
                int ax=abs(x-cx),ay=abs(y-cy),edge=ax>=ay?19*ax+8*ay:8*ax+19*ay;
                assert(abs(edge-513)<=14); /* At most half a pixel per coordinate from the drawn edge. */
                int local=x-ramiel_camera(contact);assert(local>=(width>68?68:0)&&local<width);
            }
            if(b.gun_at>=0)for(int phase=b.gun_at;phase<b.gun_at+b.gun_hold;phase+=50){
                struct ramiel_gun g=ramiel_gun_at(c,&b,phase,width);int cx,cy,x,y;
                ramiel_core_at(c,ramiel_time(&b,phase),width,&cx,&cy);
                ramiel_contact(cx,cy,g.mx,g.my,&x,&y);
                int ux=g.mx-g.px,uy=g.my-g.py,dx=cx-g.px,dy=cy-g.py,d=(int)isqrt((unsigned)(dx*dx+dy*dy));
                assert(ux*dx+uy*dy>0);assert(abs(ux*dy-uy*dx)<=d*2);
                assert((x-cx)*(g.mx-cx)+(y-cy)*(g.my-cy)>0);
                gun_sides|=g.mx<cx?1u:2u;
            }
            clock=b.start+b.span;
        }
    }
    assert(gun_sides==3);
    unsigned tactics=0,forms=0;
    /* Ten varied encounter blocks cover the seeded repertoire, not a short loop. */
    for(unsigned t=0;t<1094000;t+=25){struct ramiel_battle b=ramiel_encounter(t);int open;
        int spin,form=ramiel_form(&b,&open,&spin);forms|=1u<<form;tactics|=1u<<b.kind;
        assert(b.fire_at>b.last_hit&&b.fire_at>b.charge_at);
        unsigned victims=0;
        for(int shot=-1;shot<b.shots;++shot){if(shot<0&&b.kind!=2)continue;
            int id=ramiel_shot_target(&b,shot);assert(id>=0&&id<3);assert(!(victims&(1u<<id)));victims|=1u<<id;
            assert(ramiel_destroyed_at(&b,id)==(shot<0?1500:b.fire_at+shot*b.shot_gap)+200);}

        assert(b.fire_at+(b.shots-1)*b.shot_gap+b.beam_hold+650<12000);
        if(ramiel_hit_age(&b)<100){assert(form>=RAM_PANELS&&form<=RAM_FAN);assert(open>180);}
        if(b.phase>=b.fire_at&&b.phase<b.fire_at+b.beam_hold){assert(form>=RAM_STAR&&form<=RAM_DRILL);assert(open>220);}
    }
    assert(tactics==63&&forms==(1u<<RAM_FORMS)-1);
    puts("PASS: every impact has an open defensive form; charge precedes retaliation; six tactics and all ten forms occur");
    puts("PASS: ten Ramiel forms retain complete native silhouettes through opening and rotation");
    puts("PASS: 3D combo keeps complete distinct sculptures in each viewport, synchronized turns/transitions, both themes");
}
