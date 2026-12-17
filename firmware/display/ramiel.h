/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Facets change their geometry, not just their angle. All workspace belongs to the existing mesh. */
enum { RAM_CLOSED, RAM_SPLIT, RAM_CROSS, RAM_HOURGLASS, RAM_PANELS,
       RAM_CROWN, RAM_FAN, RAM_STAR, RAM_LANCE, RAM_DRILL, RAM_FORMS };
static void ramiel_vertex(int form,int i,int open,int spin,int m[3]){
    int part=i/4,v=i%4,sx=part&1?-1:1,sy=part&2?-1:1,sz=part&4?-1:1;
    int base[3]={v==0?sx*60:0,v==1?sy*60:0,v==2?sz*60:0};
    int a[3]={base[0],base[1],base[2]};
    switch(form){
    case RAM_SPLIT:{int angle=sy*38;int xx=(a[0]*COS(angle)+a[2]*SIN(angle))/256;a[2]=(a[2]*COS(angle)-a[0]*SIN(angle))/256;a[0]=xx;a[1]=a[1]*3/4+sy*24;break;}
    case RAM_HOURGLASS:
        a[0]=v==0?sx*54:v==3?0:sx*20;a[2]=v==2?sz*54:v==3?0:sz*20;
        a[1]=sy*(v==3?14:v==1?82:52);break;
    case RAM_PANELS:
        for(int k=0;k<3;++k)a[k]=a[k]*3/5;
        a[0]+=sx*24;a[1]+=sy*24;a[2]+=sz*24;break;
    case RAM_CROWN:
        a[0]=v==3?sx*52:base[0]/2;a[2]=v==3?sz*52:base[2]/2;
        a[1]=sy*(v==3?60:v==1?12:36);break;
    case RAM_FAN:{int angle=part*32+spin/3;
        if(v==3){a[0]=COS(angle)*70/256;a[1]=SIN(angle)*63/256;a[2]=sz*14;}
        else{a[0]=base[0]/3;a[1]=base[1]/3;a[2]=base[2]/2;}break;}
    case RAM_STAR:
        if(v==3){a[0]=sx*49;a[1]=sy*49;a[2]=sz*49;}
        else for(int k=0;k<3;++k)a[k]=base[k]/2;break;
    case RAM_LANCE:
        a[0]=base[0]*2/5;a[2]=base[2]*2/5;a[1]=base[1]*3/2;
        if(v==3){a[0]=sx*23;a[2]=sz*23;a[1]=sy*8;}break;
    case RAM_DRILL:
        /* Turn the whole mesh. Interpolating opposite tips through the
         * centre used to erase the equator halfway through a turn. */
        a[0]=base[0]*2/3;a[2]=base[2]*2/3;a[1]=base[1]*4/3;break;
    default:break;
    }
    for(int k=0;k<3;++k)m[k]=base[k]+(a[k]-base[k])*open/256;
}
static int ramiel_face(int form,int f,uint8_t ids[4]){
    if(form==RAM_CROSS){
        static const uint8_t box[6][4]={{0,2,3,1},{4,5,7,6},{0,1,5,4},{2,6,7,3},{0,4,6,2},{1,3,7,5}};
        static const uint8_t triangle[2][3]={{0,1,2},{0,2,3}};
        int quad=f/2;
        for(int k=0;k<3;++k)ids[k]=(uint8_t)(quad/6*8+box[quad%6][triangle[f&1][k]]);return 3;
    }
    static const uint8_t tetra[4][3]={{0,1,2},{0,3,1},{1,3,2},{2,3,0}};
    for(int k=0;k<3;++k)ids[k]=(uint8_t)(f/4*4+tetra[f%4][k]);return 3;
}
static void ramiel_mesh(struct flan_stage *c,int form,int open,int spin){
    int n=form==RAM_CROSS?48:32;
    int yaw=c->yaw;
    if(form==RAM_DRILL)c->yaw+=spin;
    for(int i=0;i<n;++i){int m[3],w[3];
        if(form==RAM_CROSS){int arm=i/8,axis=arm/2,sign=arm&1?-1:1,v=i%8;
            for(int k=0;k<3;++k){int edge=v&(1<<k)?1:-1;
                int target=k==axis?sign*(edge>0?67:16):edge*19;
                /* Six pyramids meet as the same closed octahedron. Four box
                 * vertices collapse at each tip, then open into a square face. */
                int a=(axis+1)%3,b=(axis+2)%3;
                int ea=v&(1<<a)?1:-1,eb=v&(1<<b)?1:-1;
                int closed=v&(1<<axis)?(k==axis?sign*60:0):k==a?(ea+eb)*30:k==b?(ea-eb)*30:0;
                m[k]=closed+(target-closed)*open/256;}
        }else ramiel_vertex(form,i,open,spin,m);
        turn(c,m,w);w[1]+=c->bob;
        for(int k=0;k<3;++k)c->mesh->vertices[i][k]=(int8_t)fd_clamp(w[k],-127,127);
    }
    c->yaw=yaw;
}
/* CROSS unfolds non-coplanar faces. Their triangles share the same mesh as
 * the shadow; each arm's centre gives the outward normal after mirroring. */
static bool ramiel_cross_face(const struct flan_stage *c,int f,int normal[3],int centre[3]){
    uint8_t ids[4];ramiel_face(RAM_CROSS,f,ids);
    const int8_t *a=c->mesh->vertices[ids[0]],*b=c->mesh->vertices[ids[1]],*d=c->mesh->vertices[ids[2]];
    int u[3],v[3],arm[3]={0,0,0};
    for(int k=0;k<3;++k){u[k]=b[k]-a[k];v[k]=d[k]-a[k];centre[k]=(a[k]+b[k]+d[k])/3;}
    normal[0]=u[1]*v[2]-u[2]*v[1];normal[1]=u[2]*v[0]-u[0]*v[2];normal[2]=u[0]*v[1]-u[1]*v[0];
    if(!normal[0]&&!normal[1]&&!normal[2])return false;
    for(int i=0;i<8;++i)for(int k=0;k<3;++k)arm[k]+=c->mesh->vertices[f/12*8+i][k];
    int outward=0;for(int k=0;k<3;++k)outward+=normal[k]*(centre[k]-arm[k]/8);
    if(outward<0)for(int k=0;k<3;++k)normal[k]=-normal[k];
    /* Reduce only enough to keep normalization squared products bounded. */
    int largest=0;for(int k=0;k<3;++k){int a=normal[k]<0?-normal[k]:normal[k];if(a>largest)largest=a;}
    while(largest>8191){for(int k=0;k<3;++k)normal[k]/=2;largest/=2;}
    normalize(normal,64);return true;
}
static void ramiel_cross_facets(uint8_t *p,struct flan_stage *c,int ink){
    uint8_t *order=c->mesh->order;int8_t *shade=c->mesh->depth;int shown=0;
    for(int f=0;f<72;++f){int normal[3],centre[3],view[3],direction[3];
        if(!ramiel_cross_face(c,f,normal,centre))continue;
        camera(c,centre[0],centre[1],centre[2],view);
        camera(c,normal[0],normal[1],normal[2],direction);direction[2]-=c->dist;
        if(direction[0]*view[0]+direction[1]*view[1]+direction[2]*view[2]>=0)continue;
        int light=(normal[0]*c->light[0]+normal[1]*c->light[1]+normal[2]*c->light[2])/64;
        /* Six closed convex arms have fewer front triangles than this capacity. */
        if(shown<(int)sizeof c->mesh->order){order[shown]=(uint8_t)f;shade[shown++]=(int8_t)fd_clamp(4+light/23,2,15);}
    }
    int top=c->bottom,bottom=c->top;
    for(int i=0;i<48;++i){int x,y;int8_t *v=c->mesh->vertices[i];screen(c,v[0],v[1],v[2],&x,&y);
        if((y>>4)<top)top=y>>4;
        if(((y+15)>>4)>bottom)bottom=(y+15)>>4;}
    top=fd_clamp(top,c->top,c->bottom);bottom=fd_clamp(bottom,c->top,c->bottom);
    /* Intersecting arms cannot be ordered by their average distance. A band of
     * reciprocal depth occupies the existing gallery blend buffer, 68*20 bytes.
     * Only the crystal's projected rows are traversed. */
    for(int band=top;band<bottom;band+=20){
        int end=band+20;if(end>bottom)end=bottom;
        memset(c->mesh->blend,0,(size_t)(end-band)*68);
        for(int f=0;f<shown;++f){uint8_t ids[4];int face_id=order[f],xs[3],ys[3],inverse[3];
            ramiel_face(RAM_CROSS,face_id,ids);
            for(int k=0;k<3;++k){int view[3];int8_t *v=c->mesh->vertices[ids[k]];
                camera(c,v[0],v[1],v[2],view);project(c,view,&xs[k],&ys[k]);inverse[k]=49152/view[2];}
            int area=(xs[1]-xs[0])*(ys[2]-ys[0])-(ys[1]-ys[0])*(xs[2]-xs[0]);
            if(!area)continue;
            int sign=area<0?-1:1;area*=sign;
            int lo=ys[0],hi=ys[0],left=xs[0],right=xs[0];
            for(int k=1;k<3;++k){if(ys[k]<lo)lo=ys[k];if(ys[k]>hi)hi=ys[k];if(xs[k]<left)left=xs[k];if(xs[k]>right)right=xs[k];}
            int y0=fd_clamp(lo>>4,band,end),y1=fd_clamp((hi+15)>>4,band,end);
            int x0=fd_clamp(left>>4,0,68),x1=fd_clamp((right+15)>>4,0,68),edge[3];
            for(int k=0;k<3;++k){int a=(k+1)%3,b=(k+2)%3,dx=xs[b]-xs[a],dy=ys[b]-ys[a];
                edge[k]=((dx<0?-dx:dx)+(dy<0?-dy:dy))*8;}
            int level=shade[f],diagonal=(face_id&1)?2:1;
            for(int y=y0;y<y1;++y)for(int x=x0;x<x1;++x){int px=x*16+8,py=y*16+8,w[3];
                w[0]=sign*((xs[1]-px)*(ys[2]-py)-(ys[1]-py)*(xs[2]-px));
                w[1]=sign*((xs[2]-px)*(ys[0]-py)-(ys[2]-py)*(xs[0]-px));w[2]=area-w[0]-w[1];
                if(w[0]<0||w[1]<0||w[2]<0)continue;
                int depth=(w[0]*inverse[0]+w[1]*inverse[1]+w[2]*inverse[2])/area,index=(y-band)*68+x;
                if(depth<c->mesh->blend[index])continue;
                c->mesh->blend[index]=(uint8_t)depth;
                int outline=0;for(int k=0;k<3;++k)if(k!=diagonal&&w[k]<=edge[k])outline=1;
                raster_pixel(p,x,y,outline?ink:lit(x,y,level));
            }
        }
    }
}
static void ramiel_facets(uint8_t *p,struct flan_stage *c,int form,int ink){
    if(form==RAM_CROSS){ramiel_cross_facets(p,c,ink);return;}
    int count=32;uint8_t *order=c->mesh->order;int8_t *depth=c->mesh->depth;
    for(int f=0;f<count;++f){uint8_t ids[4];int n=ramiel_face(form,f,ids),z=0;
        for(int k=0;k<n;++k)z+=c->mesh->vertices[ids[k]][2];
        depth[f]=(int8_t)(z/n);order[f]=(uint8_t)f;}
    for(int i=1;i<count;++i)for(int j=i;j>0&&depth[j]>depth[j-1];--j){int8_t z=depth[j];depth[j]=depth[j-1];depth[j-1]=z;uint8_t f=order[j];order[j]=order[j-1];order[j-1]=f;}
    for(int f=0;f<count;++f){uint8_t ids[4];int n=ramiel_face(form,order[f],ids),x,y;
        int16_t *xs=c->mesh->hx,*ys=c->mesh->hy;
        for(int k=0;k<n;++k){int8_t *v=c->mesh->vertices[ids[k]];screen(c,v[0],v[1],v[2],&x,&y);xs[k]=(int16_t)x;ys[k]=(int16_t)y;}
        int8_t *a=c->mesh->vertices[ids[0]],*b=c->mesh->vertices[ids[1]],*d=c->mesh->vertices[ids[2]];
        int u[3],v[3],normal[3];for(int k=0;k<3;++k){u[k]=b[k]-a[k];v[k]=d[k]-a[k];}
        normal[0]=u[1]*v[2]-u[2]*v[1];normal[1]=u[2]*v[0]-u[0]*v[2];normal[2]=u[0]*v[1]-u[1]*v[0];
        /* Only the direction matters; reduce before squared normalization. */
        for(int k=0;k<3;++k)normal[k]/=32;
        normalize(normal,64);if(normal[2]>0)for(int k=0;k<3;++k)normal[k]=-normal[k];
        int light=(normal[0]*c->light[0]+normal[1]*c->light[1]+normal[2]*c->light[2])/64;
        int level=fd_clamp(4+light/23,2,15);
        fill(p,xs,ys,n,level,-1,c->top,c->bottom,NULL);
        for(int k=0;k<n;++k){int j=(k+1)%n;line(p,(xs[k]+8)>>4,(ys[k]+8)>>4,(xs[j]+8)>>4,(ys[j]+8)>>4,level>9?0:1,c->top,c->bottom);}
    }
    (void)ink;
}
/* A shared encounter clock drives shape, flight, contact and retaliation together.
 * Unequal rounds, six tactics and changing geometry avoid a fixed repeating duel. */
struct ramiel_battle {
    uint32_t start,span,serial,seed;
    int phase,kind,round,missile_at,missiles,spacing,flight,gun_at,gun_hold;
    int first_hit,last_hit,charge_at,fire_at,shots,shot_gap,beam_hold;
};
static struct ramiel_battle ramiel_encounter(uint32_t clock){
    static const uint16_t lengths[]={14600,19300,17400,21800,16200,20100};
    unsigned local=clock%109400u,era=clock/109400u,slot=0;
    while(local>=lengths[slot])local-=lengths[slot++];
    unsigned seed=(era*6u+slot+1u)*2654435761u;seed^=seed>>16;
    struct ramiel_battle b={.start=clock-local,.span=lengths[slot],.serial=era*6u+slot,.seed=seed,.phase=(int)(local*12000u/lengths[slot]),.kind=(int)((seed>>5)%6),.round=(int)((seed>>12)%3)};
    static const uint8_t count[]={4,0,3,5,2,4};b.missiles=count[b.kind];
    b.missile_at=(b.kind==2?3100:1100)+(int)(seed%1700);b.spacing=160+(int)((seed>>8)%220);b.flight=700+(int)((seed>>16)%500);
    b.gun_at=(b.kind==1||b.kind==3||b.kind==4)?2000+(int)((seed>>4)%2600):-1;
    b.gun_hold=b.kind==1?950:b.kind==3?650:350;
    b.first_hit=b.missiles?b.missile_at+b.flight:b.gun_at+200;
    b.last_hit=b.missiles?b.first_hit+(b.missiles-1)*b.spacing:b.first_hit;
    if(b.gun_at>=0&&b.gun_at+200<b.first_hit)b.first_hit=b.gun_at+200;
    if(b.gun_at>=0&&b.gun_at+b.gun_hold>b.last_hit)b.last_hit=b.gun_at+b.gun_hold;
    b.charge_at=b.last_hit+280+(int)((seed>>12)%1200);
    b.fire_at=b.charge_at+650+(int)((seed>>20)%600);
    b.shots=b.kind==2?2:1+b.kind%3;b.shot_gap=780+(int)((seed>>24)%180);b.beam_hold=b.kind==5?1100:b.kind==1?600:360;
    return b;
}
static int ramiel_hit_age(const struct ramiel_battle *b){
    int latest=-10000;
    for(int i=0;i<b->missiles;++i){int at=b->missile_at+i*b->spacing+b->flight;if(at<=b->phase&&at>latest)latest=at;}
    if(b->gun_at>=0&&b->phase>=b->gun_at+200&&b->gun_at+200>latest)latest=b->gun_at+200;
    return b->phase-latest;
}
static int ramiel_form(const struct ramiel_battle *b,int *open,int *spin){
    static const uint8_t opening[]={RAM_SPLIT,RAM_CROSS,RAM_HOURGLASS};
    static const uint8_t defense[]={RAM_PANELS,RAM_CROWN,RAM_FAN};
    static const uint8_t attack[]={RAM_STAR,RAM_LANCE,RAM_DRILL};
    int start,end,form,fold=350;
    int intro=b->kind==2?2250:300;
    int recover=b->last_hit+500;
    if(recover>b->charge_at)recover=b->charge_at;
    int finish=b->fire_at+(b->shots-1)*b->shot_gap+b->beam_hold+650;
    *spin=b->phase/20;
    if(b->kind==2&&b->phase>=700&&b->phase<2250){
        form=attack[b->round];start=700;end=2250;
    }else if(b->phase>=intro&&b->phase<b->first_hit-700){
        form=opening[(b->seed>>22)%3];start=intro;end=b->first_hit-700;
    }else if(b->phase>=b->first_hit-650&&b->phase<recover){
        form=defense[(b->seed>>18)%3];start=b->first_hit-650;end=recover;
        if(end-b->last_hit<400)fold=end-b->last_hit-50;
    }else if(b->phase>=b->charge_at&&b->phase<finish){
        form=attack[b->round];start=b->charge_at;end=finish;
    }else{
        *open=0;
        return RAM_CLOSED;
    }
    /* Each pose leaves the same octahedron the next one starts from. */
    int rise=(b->phase-start)*256/550,fall=(end-b->phase)*256/fold;
    *open=fd_smooth(rise<fall?rise:fall);
    if(form==RAM_DRILL){
        int duration=end-start,quarters=(duration+640)/1280;
        *spin=((b->phase-start)*quarters*64+duration/2)/duration;
    }
    return form;
}
/* Prepare once: the same posed vertices cast the shadow and draw the crystal. */
static int ramiel_prepare(struct flan_stage *c,const struct ramiel_battle *b){
    int open,spin,form=ramiel_form(b,&open,&spin);
    if(form==RAM_CLOSED)place(c,OCTA);
    else ramiel_mesh(c,form,open,spin);
    /* Keep every form whole in its panel. The camera tracks its centre. */
    int radius=0,n=form==RAM_CLOSED?6:form==RAM_CROSS?48:32;
    for(int i=0;i<n;++i){int x,y;int8_t *v=c->mesh->vertices[i];
        screen(c,v[0],v[1],v[2],&x,&y);int dx=(x+8)/16-c->cx;if(dx<0)dx=-dx;if(dx>radius)radius=dx;}
    if(radius>29)c->focal=c->focal*29/radius;
    return form;
}
static void ramiel_shadow(uint8_t *p,struct flan_stage *c,int form,int dark){
    int count=form==RAM_CLOSED?8:form==RAM_CROSS?72:32;
    for(int f=0;f<count;++f){uint8_t ids[16];int n;
        if(form==RAM_CLOSED){int normal[3],albedo;n=face(OCTA,f,ids,normal,&albedo);}
        else n=ramiel_face(form,f,ids);
        for(int k=0;k<n;++k){int8_t *v=c->mesh->vertices[ids[k]];int rise=v[1]-c->floor,x,y;
            screen(c,v[0]-c->sun[0]*rise/c->sun[1],c->floor,v[2]-c->sun[2]*rise/c->sun[1],&x,&y);
            c->mesh->hx[k]=(int16_t)x;c->mesh->hy[k]=(int16_t)y;}
        /* Union of projected faces preserves the gaps between separated pieces. */
        fill(p,c->mesh->hx,c->mesh->hy,n,dark?0:3,-1,c->top,c->bottom,NULL);
    }
}
/* Separate each moving piece from the skyline. Mark each edge once in
 * the idle blend buffer, then clear a narrow border before shading.
 * The depth pass is free to reuse that same buffer for the cross. */
static __attribute__((noinline)) int ramiel_gap(uint8_t *p, struct flan_stage *c, int form, int ink) {
    uint8_t *mask = c->mesh->blend;
    memset(mask, 0, FLAN_FRAME_BYTES);
    int outer = 0;
    int left = 68, right = -1, top = c->bottom, bottom = c->top;
    if (form == RAM_CLOSED) {
        outer = hull(c, 0, corners(OCTA), c->mesh->hx, c->mesh->hy);
        trace_hull(mask, c, outer, 1);
        for (int i = 0; i < outer; ++i) {
            int x = (c->mesh->hx[i]+8)>>4, y = (c->mesh->hy[i]+8)>>4;
            if (x < left) left = x;
            if (x > right) right = x;
            if (y < top) top = y;
            if (y > bottom) bottom = y;
        }
    } else {
        int count = form == RAM_CROSS ? 6 : 8;
        int size = form == RAM_CROSS ? 8 : 4;
        for (int piece = 0; piece < count; ++piece) {
            int16_t *xs = c->mesh->hx, *ys = c->mesh->hy;
            for (int i = 0; i < size; ++i) {
                const int8_t *v = c->mesh->vertices[piece*size+i];
                int x, y;
                screen(c, v[0], v[1], v[2], &x, &y);
                xs[i] = (x+8)>>4;
                ys[i] = (y+8)>>4;
                if (xs[i] < left) left = xs[i];
                if (xs[i] > right) right = xs[i];
                if (ys[i] < top) top = ys[i];
                if (ys[i] > bottom) bottom = ys[i];
                for (int j = 0; j < i; ++j) {
                    /* Tetrahedra need all six edges. Boxes also need their face diagonals. */
                    int bits = i ^ j;
                    if (size == 8 && (bits == 7 || (i & j) != j)) continue;
                    line(mask, xs[j], ys[j], xs[i], ys[i], 1, c->top, c->bottom);
                }
            }
        }
        if (form == RAM_PANELS || form == RAM_HOURGLASS || form == RAM_CROWN) {
            int x, y;
            screen(c, 0, c->bob, 0, &x, &y);
            x >>= 4; y >>= 4;
            fd_circle(mask, x, y, 2, 1);
            if (x-2 < left) left = x-2;
            if (x+2 > right) right = x+2;
            if (y-2 < top) top = y-2;
            if (y+2 > bottom) bottom = y+2;
        }
    }
    /* A fill samples pixel centres, so its top and left can extend
     * one pixel past the rounded wire. Expand an extra pixel there. */
    left = fd_clamp(left-2, 0, 67);
    right = fd_clamp(right+1, 0, 67);
    int first = (159-fd_clamp(bottom, c->top, c->bottom-1))/8;
    int last = (159-fd_clamp(top, c->top, c->bottom-1))/8;
    for (int x = left; x <= right; ++x) {
        for (int j = first; j <= last; ++j) {
            int i = x*20+j;
            unsigned v = mask[i] | (x ? mask[i-20] : 0)
                         | (x < 67 ? mask[i+20] : 0) | (x < 66 ? mask[i+40] : 0);
            if (!v) continue;
            unsigned span = v | (v << 1) | (v << 2) | (v << 3);
            int row = 152 - 8*j;
            /* Bit zero covers row-2. A partial byte can share the header. */
            if (row-2 < c->top) span &= ~((1u << (c->top-row+2))-1);
            if (row+9 > c->bottom) span &= (1u << (c->bottom-row+2))-1;
            if (ink) p[i] &= ~(span >> 2);
            else p[i] |= span >> 2;
            if (span&3) {
                if (ink) p[i+1] &= ~(span << 6);
                else p[i+1] |= span << 6;
            }
            if (span&1024) fd_set(p, i*8-1, !ink);
        }
    }
    return outer;
}
static void ramiel_body(uint8_t *p,struct flan_stage *c,int form,int ink){
    int outer = ramiel_gap(p, c, form, ink);
    if (form == RAM_CLOSED) {
        /* Shading leaves the projected outline of the mask in hx and hy. */
        faces_of(p, c, OCTA, true);
        trace_hull(p, c, outer, ink);
        return;
    }
    ramiel_facets(p,c,form,ink);
    if(form==RAM_PANELS||form==RAM_HOURGLASS||form==RAM_CROWN){int sx,sy;screen(c,0,c->bob,0,&sx,&sy);
        fd_circle(p,sx>>4,sy>>4,2,ink);fd_pixel(p,sx>>4,sy>>4,!ink);}
}
/* World positions are pure functions of the shared clock. Wrecks remain at their
 * impact position while the camera moves on; no second mesh or entity pool. */
static uint32_t ramiel_time(const struct ramiel_battle *b,int phase){
    return b->start+(uint32_t)fd_clamp(phase,0,12000)*b->span/12000u;
}
static int ramiel_camera(uint32_t clock){return (int)(clock/180u);}
static int ramiel_centre(uint32_t clock,int width){
    return (width>68?102:34)+(2*SIN(clock%7300u*256u/7300u)>>8);
}
static int ramiel_shot_target(const struct ramiel_battle *b,int shot){
    if(shot<0)return 0;
    if(b->kind==2)return shot+1;
    int first=b->gun_at<0?1:0;
    return shot==0?first:shot==1?2:1-first;
}
static int ramiel_destroyed_at(const struct ramiel_battle *b,int id){
    for(int shot=-1;shot<b->shots;++shot){
        if(shot<0&&b->kind!=2)continue;
        if(ramiel_shot_target(b,shot)==id)return (shot<0?1500:b->fire_at+shot*b->shot_gap)+200;
    }
    return 20000;
}
#include "../../design/proposals/ramiel-native-20261202/fighters.h"
static void ramiel_unit_at(const struct ramiel_battle *b,int id,int phase,int width,int *x,int *y){
    int cam0=ramiel_camera(b->start);
    if(id==2){
        /* Separate sorties have a real airspeed. Each crosses the entire scene
         * in about two seconds; the later interception belongs to another jet. */
        int attack=b->missile_at+(b->missiles>3?2:1)*b->spacing;
        int intercept=ramiel_destroyed_at(b,2),centre=attack;
        int distinct=intercept<12000&&(int64_t)(intercept-attack)*b->span>3500LL*12000;
        if(distinct&&phase>(attack+intercept)/2)centre=intercept;
        int target=width>68?48:21,elapsed=(int)((int64_t)(phase-centre)*b->span/12000);
        int speed=70+(int)((b->seed>>21)%17);
        *x=ramiel_camera(ramiel_time(b,centre))+target-elapsed*speed/1000;
        int q=fd_clamp((elapsed+1700)*256/3400,0,256);
        int shape=(b->seed>>17)%3;
        *y=shape==0?40+SIN(q/2)*19/256:shape==1?62-fd_smooth(q)*22/256:39+fd_smooth(q)*24/256;
        /* Clearance is spatial, independent of airspeed and render cadence. */
        int clock=ramiel_time(b,phase),dx=abs(*x-ramiel_camera(clock)-ramiel_centre(clock,width));
        int inner=fd_clamp(dx-16,0,32);
        int ceiling=68-(int)isqrt((unsigned)(1024-inner*inner));
        if(*y>ceiling)*y=ceiling;
    }else{
        int park=ramiel_camera(ramiel_time(b,b->fire_at+200))+17+id*28;
        int entry=cam0-26-id*24,arrive=fd_clamp(b->missile_at-350,800,3000);
        int q=fd_smooth(fd_clamp(phase*256/arrive,0,256));
        *x=entry+(park-entry)*q/256;*y=112;
    }
}
static int ramiel_round_q8(int value){return value<0?-((-value+128)/256):(value+128)/256;}
static void ramiel_core_at(const struct flan_stage *c,uint32_t clock,int width,int *x,int *y){
    int sx,sy,bob=8*SIN(clock%4000u*256u/4000u)>>8;screen(c,0,bob,0,&sx,&sy);
    *x=ramiel_camera(clock)+ramiel_centre(clock,width);*y=sy>>4;
}
/* Contact belongs to the hemisphere facing the emitter, including a solo
 * display where a vehicle can stand on either side of the crystal. */
static void ramiel_shield_face(int dx,int dy,int *nx,int *ny){
    int ax=dx<0?-dx:dx,ay=dy<0?-dy:dy;
    *nx=(ax>=ay?19:8)*(dx<0?-1:1);*ny=(ax>=ay?8:19)*(dy<0?-1:1);
}
static void ramiel_contact(int cx,int cy,int source_x,int source_y,int *x,int *y){
    int dx=source_x-cx,dy=source_y-cy,nx,ny;if(!dx&&!dy)dy=1;
    ramiel_shield_face(dx,dy,&nx,&ny);
    /* The drawn radius-27 octagon has diagonal vertices (+/-19,+/-19). */
    int divisor=nx*dx+ny*dy;
    *x=cx+ramiel_round_q8(dx*513*256/divisor);*y=cy+ramiel_round_q8(dy*513*256/divisor);
}
struct ramiel_gun {int px,py,mx,my,nx,ny;};
static struct ramiel_gun ramiel_gun_at(const struct flan_stage *c,const struct ramiel_battle *b,int phase,int width){
    struct ramiel_gun g;int tx,ty;
    ramiel_unit_at(b,0,phase,width,&g.px,&g.py);g.py-=11;
    ramiel_core_at(c,ramiel_time(b,phase),width,&tx,&ty);
    int dx=tx-g.px,dy=ty-g.py,d=(int)isqrt((unsigned)(dx*dx+dy*dy));if(!d)d=1;
    int recoil=b->gun_at>=0&&phase>=b->gun_at?fd_clamp((b->gun_at+230-phase)*2/230,0,2):0;
    /* In solo view the short tube clears the nearby shield instead of entering it. */
    int length=fd_clamp(d-30,4,15)-recoil;
    g.mx=g.px+ramiel_round_q8(dx*length*256/d);g.my=g.py+ramiel_round_q8(dy*length*256/d);
    g.nx=ramiel_round_q8(-dy*256/d);g.ny=ramiel_round_q8(dx*256/d);return g;
}
static unsigned ramiel_block(unsigned x){x^=x>>16;x*=0x7feb352du;x^=x>>15;return x;}
/* Piecewise escarpments make a broad caldera rather than a repeated sine wave. */
static int ramiel_ridge(int x,int near){
    static const uint8_t far[]={57,48,47,58,64,72,79,77,69,56,48,43,53,62,68,74,71};
    static const uint8_t close[]={72,63,60,67,73,81,89,86,80,71,62,60,69,76,82,86,82};
    const uint8_t *a=near?close:far;unsigned u=(unsigned)x%272u,k=u/16;
    return a[k]+(a[(k+1)%17]-a[k])*(int)(u%16)/16;
}
static void ramiel_city(uint8_t *p,const struct flan_stage *c,uint32_t clock,int off,int dark){
    int camera=ramiel_camera(clock),ink=dark;
    struct ramiel_battle battle=ramiel_encounter(clock);
    /* Two quiet ridges enclose the dense valley. Sparse marks stay fixed on the
     * rock; moving the camera never makes its texture shimmer. */
    for(int x=0;x<68;++x){int wx=x+off+camera/14;
        int far=ramiel_ridge(wx,0),near=ramiel_ridge(wx+camera/28,1);
        for(int y=far;y<104;++y){
            fd_pixel(p,x,y,lit(wx,y,y>=near?(dark?2:14):(dark?1:15)));
        }
        if((wx%17)<12)fd_pixel(p,x,far,ink);
        if((wx%11)<7)fd_pixel(p,x,near,ink);
    }
    /* Permanent far city: tightly grouped slabs, not individual suburban roofs. */
    int pan=camera/7,step=7;
    for(int col=(pan+off)/step-1;col<=(pan+off+68)/step+1;++col){
        unsigned h=ramiel_block((unsigned)col+331u);int x=col*step-pan-off,w=5+(h%4),top=78-(int)((h>>4)%14);
        fd_rect(p,x,top,w,104-top,!ink);
        line(p,x,top,x+w-2,top,ink,c->top,c->bottom);
        line(p,x,top,x,103,ink,c->top,c->bottom);
        for(int y=top+4;y<101;y+=5)for(int xx=x+2;xx<x+w-1;xx+=3)fd_pixel(p,xx,y,ink);
    }
    /* Unequal overlapping tower clusters with four identities: armoured towers
     * with chamfered crowns and ribs (the only ones that retract), glazed blocks
     * with a flat roof, dark slabs with lit windows, and one stepped landmark
     * under a mast. Every face keeps its dark side towards the same light. */
    static const uint8_t widths[]={10,12,8,15,8,13,7,10,9,6,11,8};
    static const uint8_t heights[]={33,51,40,62,24,46,28,17,20,14,22,19};
    static const uint8_t styles[]={1,0,2,3,0,1,0,2,1,2,1,2};
    pan=camera/3;step=12;
    for(int col=(pan+off)/step-2;col<=(pan+off+68)/step+1;++col){
        unsigned h=ramiel_block((unsigned)col+709u),k=(unsigned)(col+84)%12,style=styles[k];
        int x=col*step-pan-off,w=widths[k],height=heights[k],base=105;
        int alarm=battle.first_hit-1000+(int)(h%500),age=battle.phase-alarm;
        int lift=age<0?256:age<2400?256-fd_smooth(age*256/2400):
            battle.phase<9700?0:fd_smooth((battle.phase-9700)*256/2300);
        if(!style)height=height*lift/256;
        int top=base-height,side=2+(w>11);
        if(height>2&&style==3){
            /* Three setbacks narrow towards a mast with a slow beacon. */
            for(int tier=0;tier<3;++tier){int tx=x+tier*2,tw=w-tier*4,ty=top+(2-tier)*height/5;
                fd_rect(p,tx,ty,tw,base-ty,!ink);fd_rect(p,tx+tw-2,ty+1,2,base-ty-1,ink);
                line(p,tx,ty,tx+tw-1,ty,ink,c->top,c->bottom);line(p,tx,ty,tx,base,ink,c->top,c->bottom);
                for(int xx=tx+2;xx<tx+tw-3;xx+=2)line(p,xx,ty+3,xx,tier?ty+height/5-1:base-2,ink,c->top,c->bottom);
            }
            line(p,x+w/2,top-9,x+w/2,top,ink,c->top,c->bottom);line(p,x+w/2-2,top-4,x+w/2+2,top-4,ink,c->top,c->bottom);
            if(clock/700&1)fd_pixel(p,x+w/2,top-10,ink);
        }else if(height>2&&style==2){
            fd_rect(p,x,top,w,height,ink);
            for(int y=top+3;y<base-2;y+=4)for(int xx=x+1;xx<x+w-1;xx+=2)
                if(ramiel_block(h+(unsigned)(xx-x)*7u+(unsigned)(y-top)*13u)%3==0)fd_pixel(p,xx,y,!ink);
            if(k==2){line(p,x+2,top-5,x+2,top,ink,c->top,c->bottom);line(p,x+5,top-3,x+5,top,ink,c->top,c->bottom);}
        }else if(height>2&&style==1){
            fd_rect(p,x,top,w,height,!ink);fd_rect(p,x+w-side,top+1,side,height-1,ink);
            line(p,x,top,x+w-1,top,ink,c->top,c->bottom);line(p,x,top,x,base,ink,c->top,c->bottom);
            for(int y=top+3;y<base-2;y+=3)for(int xx=x+2;xx<x+w-side-1;xx+=2)fd_pixel(p,xx,y,ink);
            if(w>9){fd_rect(p,x+2,top-2,4,2,!ink);line(p,x+2,top-2,x+5,top-2,ink,c->top,c->bottom);fd_pixel(p,x+2,top-1,ink);fd_pixel(p,x+5,top-1,ink);}
        }else if(height>2){
            fd_rect(p,x,top+2,w,height-2,!ink);
            fd_rect(p,x+2,top,w-4,2,!ink);
            fd_rect(p,x+w-side,top+3,side,base-top-3,ink);
            line(p,x,top+2,x+2,top,ink,c->top,c->bottom);
            line(p,x+2,top,x+w-3,top,ink,c->top,c->bottom);
            line(p,x+w-3,top,x+w-1,top+2,ink,c->top,c->bottom);
            line(p,x,top+2,x,base,ink,c->top,c->bottom);
            if(w>=10){
                line(p,x+3,top+4,x+3,base-2,ink,c->top,c->bottom);
                line(p,x+w-side-2,top+4,x+w-side-2,base-2,ink,c->top,c->bottom);
                for(int y=top+6;y<base-2;y+=6)line(p,x+5,y,x+w-side-4,y,ink,c->top,c->bottom);
            }else for(int y=top+5;y<base-2;y+=5)line(p,x+2,y,x+w-side-2,y,ink,c->top,c->bottom);
        }
        if(lift<256&&!style)line(p,x-1,104,x+w,104,ink,c->top,c->bottom);
    }
    /* Raised defence road, with occasional expansion joints. */
    for(int y=106;y<c->bottom;++y)for(int x=0;x<68;++x)fd_pixel(p,x,y,!ink);
    for(int x=0;x<68;++x){int wx=x+off+camera;
        if((wx%18)<8)fd_pixel(p,x,116,ink);
        if(wx%61==0)line(p,x,107,x-3,114,ink,c->top,c->bottom);
    }
    line(p,0,105,67,105,ink,c->top,c->bottom);
    if(c->bottom>125){
        /* The deck and its ribs travel with the road, including at the bezel. */
        line(p,0,122,67,122,ink,c->top,c->bottom);
        line(p,0,129,67,129,ink,c->top,c->bottom);
        for(int x=-(camera+off)%41-41;x<68;x+=41){
            line(p,x,123,x-3,128,ink,c->top,c->bottom);
            line(p,x+5,125,x+25,125,ink,c->top,c->bottom);
            line(p,x+5,127,x+17,127,ink,c->top,c->bottom);
            for(int i=0;i<=1;i++){
                int foot=x+6*i;
                line(p,foot+(i?13:-13),130,foot,143,ink,c->top,c->bottom);
                line(p,foot,143,foot,159,ink,c->top,c->bottom);
            }
            line(p,x+4,140,x+4,159,ink,c->top,c->bottom);
            line(p,x-6,133,x+12,133,ink,c->top,c->bottom);
        }
    }
}
#include "../../design/proposals/ramiel-native-20261202/people.h"
static void ramiel_shelters(uint8_t *p,const struct flan_stage *c,int camera,int off,int ink){
    for(int cell=(camera+off)/76-1;cell<=(camera+off+68)/76+1;++cell){int x=cell*76+12-camera-off;
        /* A recessed subway entrance is attached to a raised pavement. */
        fd_rect(p,x-5,103,12,15,!ink);fd_rect(p,x-2,106,5,12,ink);
        line(p,x-5,104,x-3,102,ink,c->top,c->bottom);line(p,x-3,102,x+5,102,ink,c->top,c->bottom);
        line(p,x+5,102,x+7,104,ink,c->top,c->bottom);line(p,x+7,104,x+7,118,ink,c->top,c->bottom);
        line(p,x+4,106,x+4,118,ink,c->top,c->bottom);
        line(p,x-8,118,x+10,118,ink,c->top,c->bottom);
        line(p,x-2,115,x+2,115,!ink,c->top,c->bottom);
        line(p,x-2,117,x+2,117,!ink,c->top,c->bottom);
    }
}
static void ramiel_crowd(uint8_t *p,const struct flan_stage *c,const struct ramiel_battle *b,int phase,int width,int camera,int off,int ink){
    static const uint8_t *const body[]={person_run_contact_ink,person_run_passing_ink,person_run_opposite_ink,person_run_recover_ink,person_stumble_ink,person_crouch_ink,person_rise_ink};
    static const uint8_t *const mask[]={person_run_contact_mask,person_run_passing_mask,person_run_opposite_mask,person_run_recover_mask,person_stumble_mask,person_crouch_mask,person_rise_mask};
    int door=((ramiel_camera(b->start)+width)/76)*76+12,refuge=door-76;
    int start=b->first_hit-1100,gag=(b->seed>>3)%5;
    int count=2+(int)(b->seed%2);
    for(int i=0;i<count;++i){int age=phase-start-i*900;
        if(age<0||age>6200)continue;
        int stumble=1200,delay=i==count-1&&gag==1?fd_clamp(age-stumble,0,650):0;
        int distance=(age-delay)*76/4800,x=door-distance,pose=(distance/2)%4;
        if(i==count-1&&gag==1&&age>=stumble&&age<stumble+650){int u=age-stumble;pose=u<160?4:u<410?5:6;}
        for(int pass=0;pass<2;++pass)for(int row=0;row<PERSON_H;++row)for(int col=0;col<PERSON_W;++col){
            int wx=x+col-4,X=wx-camera-off,Y=117+row-11;
            if(wx>=door-2||wx<=refuge+3||!fd_bit(mask[pose],row*PERSON_W+col))continue;
            if(!pass)line(p,X-1,Y,X+1,Y,!ink,c->top,c->bottom);
            else if(Y>=c->top&&Y<c->bottom)fd_pixel(p,X,Y,fd_bit(body[pose],row*PERSON_W+col)?ink:!ink);
        }
        if(i==0&&gag==2&&phase<b->first_hit&&x<door-6&&x>refuge+6){
            int X=x-camera-off;line(p,X-3,105,X+1,105,ink,c->top,c->bottom);line(p,X-2,104,X,104,ink,c->top,c->bottom);
        }
    }
    /* A previously visible hat is blown off by the impact, lands and stays put. */
    if(gag==2&&phase>=b->first_hit){int u=phase-b->first_hit,flight=fd_clamp(u,0,2300);
        int x=door-(b->first_hit-start)*76/4800-flight/100-camera-off;
        int y=fd_clamp(105-flight/100+flight*flight/180000,93,117);
        line(p,x-2,y,x+2,y,ink,c->top,c->bottom);line(p,x-1,y-1,x+1,y-1,ink,c->top,c->bottom);
    }
}
static void ramiel_polygon(uint8_t *p,struct flan_stage *c,const int8_t *points,int n,int x,int y,int level,int ink){
    for(int i=0;i<n;++i){c->mesh->hx[i]=(int16_t)((x+points[2*i])*16);c->mesh->hy[i]=(int16_t)((y+points[2*i+1])*16);}
    fill(p,c->mesh->hx,c->mesh->hy,n,level,-1,c->top,c->bottom,NULL);
    for(int i=0;i<n;++i){int j=(i+1)%n;line(p,x+points[2*i],y+points[2*i+1],x+points[2*j],y+points[2*j+1],ink,c->top,c->bottom);}
}
static void ramiel_smoke(uint8_t *p,const struct flan_stage *c,int x,int y,int age,int ink){
    if(age<0)return;
    for(int i=0;i<3;++i){int a=(age+i*211)%1300;
        int xx=x+a/300+(SIN(a/9+i*35)*2>>8),yy=y-a/100;
        if(yy>=c->top+3&&yy<c->bottom-3)fd_circle(p,xx,yy,1+(a<650),ink);}
}
static void ramiel_unit(uint8_t *p,struct flan_stage *c,const struct ramiel_battle *b,int id,int phase,int width,int camera,int off,int ink,bool remnants){
    int killed=ramiel_destroyed_at(b,id),age=phase-killed;
    if(remnants&&age<0)return;
    int x,y;ramiel_unit_at(b,id,age<0?phase:killed,width,&x,&y);x-=camera+off;
    if(id==2&&age>=0){y+=age/35; x-=age/80;}
    if(x<-24||x>91||y>c->bottom+12)return;
    if(age>=0){
        if(id==2){
            for(int k=0;k<4;++k){int dx=(k-2)*fd_clamp(age/75,1,9),dy=(k&1?1:-1)*age/130;
                line(p,x+dx,y+dy,x+dx+(k&1?3:-3),y+dy+2,ink,c->top,c->bottom);}
            ramiel_smoke(p,c,x,y-3,age,ink);
        }else{
            static const int8_t wreck[]={-12,0,-10,-3,-4,-4,0,-2,5,-5,9,-2,12,0};
            ramiel_polygon(p,c,wreck,7,x,y,ink?2:5,ink);
            fd_circle(p,x-7,y,2,ink);fd_circle(p,x+7,y,2,ink);
            line(p,x-4,y-4,x+1,y-7,ink,c->top,c->bottom);
            ramiel_smoke(p,c,x,y-5,age,ink);
        }
        battle_burst(p,x,y-4,age,ink);return;
    }
    if(id==2){
        int before_x,before_y,after_x,after_y;
        ramiel_unit_at(b,id,phase-400,width,&before_x,&before_y);
        ramiel_unit_at(b,id,phase+400,width,&after_x,&after_y);
        int slope=after_y-before_y,pose=y<45?0:slope>4?2:slope< -4?3:abs(slope)>1?1:0;
        int dx=after_x-before_x,pitch=y<45?0:fd_clamp(slope*8/(dx?dx:-1),-2,2);
        int flank=abs(x+off-ramiel_centre(ramiel_time(b,phase),width));
        int maneuver=phase-(b->missile_at+b->spacing-650);
        if(flank>46&&y>=40&&maneuver>=0&&maneuver<1900){
            pose=maneuver<300||maneuver>1600?1:2;
        }
        static const uint8_t *const body[]={jet_profile_ink,jet_bank_mid_ink,jet_bank_toward_ink,jet_bank_away_ink};
        static const uint8_t *const masks[]={jet_profile_mask,jet_bank_mid_mask,jet_bank_toward_mask,jet_bank_away_mask};
        for(int pass=0;pass<2;++pass)for(int row=0;row<JET_H;++row)for(int col=0;col<JET_W;++col){
            if(!fd_bit(masks[pose],row*JET_W+col))continue;
            int X=x+col-15,Y=y+row-8+(col-15)*pitch/8;if(Y<c->top||Y>=c->bottom)continue;
            if(!pass){line(p,X-1,Y,X+1,Y,!ink,c->top,c->bottom);line(p,X,Y-1,X,Y+1,!ink,c->top,c->bottom);}
            else fd_pixel(p,X,Y,fd_bit(body[pose],row*JET_W+col)?ink:!ink);
        }
        int flame=2+(phase/65)%3;
        line(p,x+16,y,x+16+flame,y,ink,c->top,c->bottom);
        return;
    }
    static const int8_t chassis[]={-13,-2,-12,-6,-6,-8,7,-8,12,-5,13,-2};
    ramiel_polygon(p,c,chassis,6,x,y,0,ink);
    fd_rect(p,x+4,y-6,3,2,1);
    fd_rect(p,x-11,y-2,23,2,ink);
    for(int k=-8;k<=8;k+=8){fd_circle(p,x+k,y,2,ink);fd_pixel(p,x+k,y,!ink);}
    if(id==0){
        static const int8_t turret[]={-7,-8,-5,-12,3,-13,7,-9};
        ramiel_polygon(p,c,turret,4,x,y,0,ink);
        struct ramiel_gun g=ramiel_gun_at(c,b,phase,width);int dx=g.mx-g.px,dy=g.my-g.py;
        int8_t tube[8]={(int8_t)-g.nx,(int8_t)-g.ny,(int8_t)(dx-g.nx),(int8_t)(dy-g.ny),
            (int8_t)(dx+g.nx),(int8_t)(dy+g.ny),(int8_t)g.nx,(int8_t)g.ny};
        ramiel_polygon(p,c,tube,4,g.px-camera-off,g.py,0,ink);
    }else{
        static const int8_t rack[]={-8,-8,6,-17,9,-13,-5,-4};
        ramiel_polygon(p,c,rack,4,x,y,0,ink);
        for(int k=0;k<3;++k)line(p,x-6+k*4,y-8-k*2,x-1+k*4,y-12-k*2,!ink,c->top,c->bottom);
    }
}
/* ---- What the toss key sets off: the field, the positron rifle and the beam that walks the city. ---- */
/* One ring of the AT field, whole octagons spreading in the plane of the glass. */
static void field_ring(uint8_t *p,const struct flan_stage *c,int x,int y,int r,int level,int ink){
    if(r<3)return;
    for(int k=0;k<8;++k){int a=k*32+16,X0=SIN(a)*r,Y0=COS(a)*r,X1=SIN(a+32)*r,Y1=COS(a+32)*r,n=r;
        for(int i=0;i<n;++i){
            int px=x+((X0+(X1-X0)*i/n)>>8),py=y+((Y0+(Y1-Y0)*i/n)>>8);
            if(py<c->top||py>=c->bottom||!act_tone(px+k,py,level))continue;
            fd_pixel(p,px,py,ink);
            if(r<26&&py+1<c->bottom)fd_pixel(p,px,py+1,ink);
        }}
}
/* A bar of light with a hem of shade: across whichever way it is thin. */
static void ray(uint8_t *p,const struct flan_stage *c,int x0,int y0,int x1,int y1,int half,int ink){
    int flat=abs(x1-x0)>abs(y1-y0);
    for(int hem=1;hem>=0;--hem)for(int j=-half-hem;j<=half+hem;++j)
        if(!hem||j==-half-1||j==half+1)line(p,x0+(flat?0:j),y0+(flat?j:0),x1+(flat?0:j),y1+(flat?j:0),hem?!ink:ink,c->top,c->bottom);
}
/* The cross of light every Angel's blow leaves: up at once, then thinner until it is gone. */
static void cross_blast(uint8_t *p,const struct flan_stage *c,int x,int base,int tall,int age,int length,int ink){
    if(age<0||age>=length)return;
    int up=tall*act_eased(age,-40,320)/256,thin=256-act_linear(age,360,length-360),half=1+tall*thin/4600;
    int level=thin>110?16:16*thin/110,arm=tall*act_eased(age,90,330)/256/4,bar=base-up+up*5/16;
    for(int hem=1;hem>=0;--hem)for(int y=base-up-hem;y<=base;++y){
        int taper=half*act_linear(y-(base-up)+3,0,14)/256;
        int wide=abs(y-bar)<=half*3/4+hem?arm:taper;
        if(y<c->top||y>=c->bottom)continue;
        if(hem){fd_rect(p,x-wide-1,y,2*wide+3,1,!ink);continue;}
        if(abs(y-bar)>half*3/4)wide=taper;
        for(int dx=-wide;dx<=wide;++dx)if(act_tone(x+dx,y,level))fd_pixel(p,x+dx,y,ink);
    }
    for(int dx=-half*3;dx<=half*3;++dx){int h=half+1-abs(dx)/3;for(int k=0;k<=h;++k)if(base-k<c->bottom&&act_tone(x+dx,base-k,level))fd_pixel(p,x+dx,base-k,ink);}
}
/* The rifle takes the whole country's power: the city behind the crystal goes faint until it has fired. */
static void ramiel_outage(uint8_t *p,const struct flan_stage *c,const struct flan_duo *duo,uint32_t now,int ink){
    const struct flan_act *a;int t=act_age(duo,1,now,&a);
    if(t<0)return;
    int level=12*act_held(t-150,1300,a->length-500,1500)/256;
    for(int x=0;x<68;++x)for(int y=c->top;y<105;++y)if(act_tone(x+1,y+1,level))fd_pixel(p,x,y,!ink);
}
static __attribute__((noinline)) void ramiel_acts(uint8_t *p,struct flan_stage *c,const struct flan_duo *duo,uint32_t now,int cx,int cy,int width,int off,int ink){
    const struct flan_act *a;int t,ground=111;
    if((t=act_age(duo,0,now,&a))>=0)for(int k=0;k<5;++k){
        int u=t-k*230;if(u<0)continue;
        field_ring(p,c,cx,cy,14+u/17,fd_clamp(16-(u-500)/75,0,16),ink);
    }
    if((t=act_age(duo,1,now,&a))>=0){
        /* Every light of the city runs along the ground to one rifle beyond the left edge. */
        int muzzle=-off,my=104,fire=2300,through=3500,blast=3750;
        if(t<fire+900)for(int k=0;k<26;++k){
            int from=(k*61+19)%(width+20),u=t-(k*67&511),span=500+from*6;
            if(u<0)continue;
            int q=u%1000*256/1000,x=from-(from*q>>8);
            if(u/1000*1000+span/2>fire+500)continue;
            int y=ground-1-(k&1)-((from-x)*(ground-my)/(from+1));
            fd_rect(p,x-off,y,3,1,ink);fd_rect(p,x-off,y-1,3,1,!ink);fd_rect(p,x-off,y+1,3,1,!ink);
        }
        int charge=act_eased(t,300,fire-300)*(t<fire?256:256-act_eased(t,fire+1500,400))/256;
        for(int r=charge*11/256;r>=0;r-=r>6?3:2)fd_circle(p,muzzle,my,r+((t/90)&1),r==charge*11/256?!ink:ink);
        if(t>=fire&&t<fire+1900){
            int half=t<fire+120?1:t>fire+1600?1+(fire+1900-t)/100:3+((t/70)&1),reach=act_linear(t,fire,160);
            int sx=cx-25,sy=cy+6;
            if(t<through){
                int ex=muzzle+(sx-muzzle)*reach/256,ey=my+(sy-my)*reach/256;
                ray(p,c,muzzle,my,ex,ey,half,ink);
                /* The field holds for a moment: the beam splits round it. */
                if(reach==256){
                    for(int k=0;k<3;++k)field_ring(p,c,cx,cy,27+k*9+((t/60+k)&1),16-k*4,ink);
                    for(int k=-1;k<=1;k+=2)ray(p,c,sx,sy+k*3,cx+(k<0?34:6),cy+k*(k<0?62:54),1,ink);
                }
            }else{
                ray(p,c,muzzle,my,cx,cy,half,ink);
                ray(p,c,cx,cy,cx+120,cy+(cy-my)*120/(cx-muzzle+1),half,ink);
            }
        }
        cross_blast(p,c,cx,ground,ground-c->top-2,t-blast,a->length-blast,ink);
    }
    if((t=act_age(duo,2,now,&a))>=0){
        /* The crystal gathers, then draws its beam over the streets; a cross rises behind each step. */
        enum{GATHER=900,SWEEP=2100};
        int blasts=width>68?4:3;
        int from=width>68?width-58:62,to=6;
        if(t<GATHER)for(int k=0;k<10;++k){int a1=k*26+t/9,r=34*(GATHER-t)/GATHER+4;
            line(p,cx+(SIN(a1)*r>>8),cy+(COS(a1)*r>>8),cx+(SIN(a1)*(r+5)>>8),cy+(COS(a1)*(r+5)>>8),ink,c->top,c->bottom);}
        for(int k=0;k<blasts;++k){
            int at=GATHER+250+k*SWEEP/blasts,x=from+(to-from)*k/(blasts-1);
            cross_blast(p,c,x-off,ground,46+(k*29&31),t-at-120,2500,ink);
        }
        if(t>=GATHER&&t<GATHER+SWEEP+300){
            int x=from+(to-from)*act_linear(t,GATHER+200,SWEEP)/256-off;
            ray(p,c,cx,cy,x,ground,t<GATHER+150||t>GATHER+SWEEP+150?0:1,ink);
            fd_circle(p,cx,cy,3+(t/80&1),ink);battle_burst(p,x,ground,t%300,ink);
        }
    }
}
