/* SPDX-License-Identifier: GPL-3.0-or-later */
/* What the toss key sets off in the instruments: each one does, for a few seconds, the thing it
 * always hinted at. The acts only read the instrument; no count, history or balance changes.
 * Ages are milliseconds on the clock both halves share, so nothing is kept between frames. */
#pragma once
#include "acts.h"

/* ---- Sonar: the two scopes join into one, and what swims under the keyboard shows up. ---- */
static void sonar_scope(uint8_t *p,int cx,int cy,int r,int ink){
    fd_circle(p,cx,cy,r/3,ink);fd_circle(p,cx,cy,r*9/14,ink);fd_circle(p,cx,cy,r,ink);
    fd_stroke(p,cx-r,cy,cx+r,cy,ink);fd_stroke(p,cx,cy-r,cx,cy+r,ink);
}
#define SONAR_TURN 2000
static __attribute__((noinline)) bool sonar_hunt(uint8_t *p,const struct flan_input *s,const struct flan_duo *duo,uint32_t now){
    const struct flan_act *a;int t=act_age(duo,1,now,&a);
    if(t<0)t=act_age(duo,2,now,&a);
    if(t<0)return false;
    int w=act_width(s),ox=act_left(s),ink=s->dark,mid=w/2;
    int q=act_held(t,700,a->length,700),r=28+((w>68?47:33)-28)*q/256,cy=80-4*q/256,cx=mid-ox;
    if(w>68)for(int h=0;h<2;++h)sonar_scope(p,flan_world_center(h)+(h?-34:34)*q/256-ox,cy,r,ink);
    else sonar_scope(p,cx,cy,r,ink);
    int u=t-700;
    if(u<0||t>=a->length-700)return true;
    int turn=u/SONAR_TURN,angle=u%SONAR_TURN*256/SONAR_TURN;
    for(int k=0;k<12;++k)for(int d=2;d<r;++d)if(k<2||(d+k)%4==0)
        fd_pixel(p,cx+fd_sin(angle-k+64)*d/256,cy+fd_sin(angle-k)*d/256,ink);
    /* Each echo stands where the animal was when the beam passed, until the beam comes round. */
    bool sub=a->kind==2;
    const uint32_t *art=sub?act_submarine[0]:act_whale[a->seed>>1&1];
    int dir=a->seed&1?-1:1,pitch=w>68?3:2,x=0,y=0;
    for(int k=turn?turn-1:0;k<=turn;++k){
        x=dir*(k-1)*(w>68?9:4);y=(k&1?2:-1);
        for(int j=0;j<14;++j)for(int i=0;i<28;++i)if(art[j]>>(31-i)&1){
            int dx=x+dir*(2*i-27)*pitch/2,dy=y+(j-7)*pitch;
            if(dx*dx+dy*dy>(r-2)*(r-2))continue;
            int since=u-k*SONAR_TURN-act_bearing(dx,dy)*SONAR_TURN/256;
            if(since<0||since>=SONAR_TURN)continue;
            int level=since<1000?16:16-(since-1000)/125,ending=(a->length-700-t)/40;
            if(act_bayer[j&3][i&3]>=(level<ending?level:ending))continue;
            fd_rect(p,cx+dx-1,cy+dy-1,2,2,ink);
        }
    }
    /* The submarine heard us: its own ping comes back. */
    if(sub)for(int k=0;k<2;++k){int age=u-2*SONAR_TURN-900-k*330,g=age/11;
        if(age<0)continue;
        for(int i=0;i<128;i+=1+g/24){int X=x+fd_sin(2*i+64)*g/256,Y=y+fd_sin(2*i)*g/256;
            if(X*X+Y*Y<r*r)fd_pixel(p,cx+X,cy+Y,ink);}
    }
    return true;
}
/* The light one: both scopes ping at once and a shoal around them answers. */
static __attribute__((noinline)) void sonar_ping(uint8_t *p,const struct flan_input *s,const struct flan_duo *duo,uint32_t now){
    static const uint8_t shoal[][2]={{9,38},{60,40},{33,36},{11,117},{58,118},{77,37},{128,40},{102,35},{80,119},{125,121},{104,127}};
    const struct flan_act *a;int t=act_age(duo,0,now,&a);
    if(t<0)return;
    int ox=act_left(s),w=act_width(s),ink=s->dark,dir=a->seed&1?-1:1;
    for(int h=0;h<(w>68?2:1);++h)for(int k=0;k<2;++k){
        int r=28+(t-k*260)*90/1500;
        if(t<k*260||r>118)continue;
        for(int i=0;i<256;i+=1+k+r/40)fd_pixel(p,34+68*h-ox+fd_sin(i+64)*r/256,80+fd_sin(i)*r/256,ink);
    }
    for(unsigned i=0;i<sizeof shoal/sizeof *shoal;++i){
        int x=shoal[i][0],y=shoal[i][1];
        if(x>=w)continue;
        int dx=x-flan_world_center(x>=68),dy=y-80,d=dx<0?-dx:dx;if(dy<0)dy=-dy;
        d=d>dy?d+dy*3/8:dy+d*3/8;
        int since=t-(d-28)*1500/90;
        if(since<0||since>1300)continue;
        int X=x-ox+dir*since/170;
        for(int j=-2;j<=2;++j)for(int k=-5;k<=4;++k){
            int half=k<-2?-k-3:k<3?2-(k<0?0:k/2):k==3?1:0;
            if((j<0?-j:j)<=half&&act_tone(k,j,since<500?16:16-(since-500)/50))fd_pixel(p,X+dir*k,y+j,ink);
        }
    }
}

/* ---- MAGI: a honeycomb closes over the console and opens on the three computers. ---- */
#define COMB_HOLD 500
#define COMB_MS 1480
/* Cells close from the seam outwards, stay shut for `hold` and open like shutters. */
static void honeycomb(uint8_t *p,const struct flan_input *s,int t,int hold,unsigned seed){
    int ox=act_left(s),mid=act_width(s)/2,ink=s->dark;
    if(t<0)return;
    for(int y=FLAN_HEADER_ROWS;y<FLAN_CONTENT_END;++y)for(int x=0;x<68;++x){
        int wx=x+ox+160,best=99,cell=0,delay=0;
        for(int row=y/14;row<=y/14+1;++row){
            int shift=(row&1)*8,cx=(wx-shift+8)/16*16+shift,dx=wx-cx,dy=y-row*14;
            if(dx<0)dx=-dx;
            if(dy<0)dy=-dy;
            int d=dx/2+dy*7/8;if(dx>d)d=dx;
            if(d<best){best=d;cell=cx*7+row*29;delay=cx-160-mid;if(delay<0)delay=-delay;delay=delay*5+(row*14>86?row*14-86:86-row*14)*2;}
        }
        int age=t-delay,in=age*9/220,out=(age-220-hold)*9/260;
        if(age<0||best>=in||best<out)continue;
        bool solid=(unsigned)(cell*2654435761u+seed*977u)>>30==0;
        fd_pixel(p,x,y,best>=7||best==in-1||(best==out&&out>0)||(solid&&best<5)?ink:!ink);
    }
}
static const uint16_t magi_kanji[2][11]={
    {0xfff,0x004,0x004,0x7e4,0x424,0x424,0x424,0x7e4,0x004,0x004,0x01c}, /* can be */
    {0x420,0x2fc,0x024,0x824,0x424,0x1ff,0x020,0x250,0x488,0x904,0x203}  /* decided */
};
static void magi_kanji_draw(uint8_t *p,int k,int cx,int cy,int scale,int half,int ink){
    for(int y=-half;y<half;++y){int row=(y+scale*11/2+scale*8)/scale-8;
        if(row<0||row>10)continue;
        for(int i=0;i<12;++i)if(magi_kanji[k][row]>>(11-i)&1)fd_rect(p,cx-6*scale+i*scale,cy+y,scale,1,ink);}
}
/* A console plate with its corners cut: 1 top right, 2 top left, 4 bottom right, 8 bottom left. */
static void magi_plate(uint8_t *p,int x0,int x1,int y0,int y1,int cuts,int level,int ink){
    for(int y=y0;y<=y1;++y){
        int top=10-(y-y0),low=10-(y1-y),l=x0,r=x1;
        if(top>0){if(cuts&1)r-=top;if(cuts&2)l+=top;}
        if(low>0){if(cuts&4)r-=low;if(cuts&8)l+=low;}
        for(int x=l<0?0:l;x<=r&&x<68;++x){
            bool edge=y<y0+2||y>y1-2||x<l+2||x>r-2;
            fd_pixel(p,x,y,edge||act_tone(x,y,level)?ink:!ink);
        }
    }
}
static __attribute__((noinline)) bool magi_acts(uint8_t *p,const struct flan_input *s,const struct flan_duo *duo,uint32_t now){
    const struct flan_act *a;int t=act_age(duo,1,now,&a);
    if(t<0)t=act_age(duo,2,now,&a);
    if(t<0)return false;
    int length=a->length,w=act_width(s),ox=act_left(s),ink=s->dark;
    if(t<710||t>=length-COMB_MS+710)return false;
    bool pair=w>68;char b[8];
    if(a->kind==2){
        /* Three readings drift apart, lean towards each other and lock. */
        int u=t-710,apart=256-act_eased(u,500,2500),lock=u-3000;
        int beat=lock>0?fd_sin(lock*128/420&127)*8*(lock<1260)/256:0;
        for(int y=44;y<=128;y+=12)for(int x=2+(ox&7);x<68;x+=8)fd_pixel(p,x,y,ink);
        for(int k=-1;k<=1;++k){
            int last=0;
            for(int x=-1;x<68;++x){
                int wx=x+ox,v=fd_sin((wx*(768+k*apart)>>8)+(int)(now/7)+k*apart*80/256);
                int y=86+k*apart*17/256+v*(19+k*apart*5/256+beat)/256;
                if(x>=0)for(int d=lock>0?-1:0;d<=(lock>0);++d)fd_stroke(p,x-1,last+d,x,y+d,ink);
                last=y;
            }
        }
        unsigned ratio=apart?41+(unsigned)(256-apart)*(256-apart)/1110:400;
        snprintf(b,sizeof b,"%u%%",ratio);
        if(!pair||s->side)fd_center(p,b,128,lock>0||!pair?2:2,ink);
        else fd_center(p,"SYNC",128,2,ink);
        return true;
    }
    /* Each votes in its own time; now and then one is not convinced, and is outvoted. */
    static const char *const names[]={"MELCHIOR","BALTHASAR","CASPER"};
    static const uint8_t order[6][3]={{0,1,2},{0,2,1},{1,0,2},{1,2,0},{2,0,1},{2,1,0}};
    int dissent=a->seed%5==4?a->seed%3:-1;
    for(int i=0;i<3;++i){
        int x0,x1,y0,y1,cuts;
        if(pair){x0=i==1?8:i?74:4;x1=i==1?127:i?131:61;y0=i==1?33:84;y1=i==1?67:118;cuts=i==1?12:i?2:1;}
        else{x0=3;x1=64;y0=32+i*35;y1=y0+29;cuts=i==1?12:i?2:1;}
        int vote=2300+850*order[a->seed%6][i],age=t-vote,level=0;
        bool yes=age>=0&&i!=dissent;
        if(age<0)level=(t/180+i*3)%4==0?5:(t/180+i*3)%4==2?2:0;
        else if(yes)level=age<110?0:16;
        if(pair&&i!=1){int X=(i?102:34)-ox;fd_rect(p,X-1,66,3,20,ink);}
        magi_plate(p,x0-ox,x1-ox,y0,y1,cuts,level,ink);
        int fg=level>8?!ink:ink,nx=pair?(i==1?11:i?84-ox:9):6,ny=pair&&i==1?46:y0+6;
        if(!(pair&&i==1&&s->side)&&!(pair&&i!=1&&(i==2)!=!!s->side)){
            if(level&&level<8)fd_rect(p,nx-2,ny-2,(int)strlen(names[i])*6+3,11,!ink);
            fd_text(p,names[i],nx,ny,1,fg);
        }
        b[0]=(char)('1'+i);b[1]=0;
        int dx=pair?(i==1?96:i?98:30)-ox:29,dy=pair&&i==1?40:y0+(pair?16:14),size=pair&&i==1?3:2;
        if(dx>-20&&dx<68){if(level&&level<8)fd_rect(p,dx-2,dy-2,5*size+4,7*size+4,!ink);fd_text(p,b,dx,dy,size,fg);}
        if(age>=0&&!yes)fd_stroke(p,x0+4-ox,y1-4,x1-4-ox,y0+4,ink);
    }
    if(pair){fd_rect(p,62-ox,100,12,3,ink);
        /* The question, streaming through all three. */
        for(int x=0;x<68;x+=3){unsigned n=(unsigned)((x+ox)/3+t/70)*2654435761u;
            if(t<4400&&n>>30)fd_rect(p,x,134-(n>>29),2,2*(n>>29),ink);}
    }
    int half=(pair?43:54)*act_eased(t,4450,260)/256,centre=pair?76:81;
    if(half){
        fd_rect(p,0,centre-half,68,2*half,ink);
        if(half>3){fd_rect(p,0,centre-half+2,68,1,!ink);fd_rect(p,0,centre+half-3,68,1,!ink);}
        int size=5,clip=half-4;
        if(pair)magi_kanji_draw(p,!!s->side,34,centre,size,clip,!ink);
        else for(int k=0;k<2;++k)magi_kanji_draw(p,k,34,centre-24+48*k,4,clip<22?clip:22,!ink);
    }
    return true;
}
static void magi_comb(uint8_t *p,const struct flan_input *s,const struct flan_duo *duo,uint32_t now){
    const struct flan_act *a;int t=act_age(duo,0,now,&a);
    if(t>=0){honeycomb(p,s,t,70,a->seed);honeycomb(p,s,t-1250,70,a->seed+5u);}
    for(int k=1;k<3;++k)if((t=act_age(duo,k,now,&a))>=0){
        honeycomb(p,s,t,COMB_HOLD,a->seed);honeycomb(p,s,t-(a->length-COMB_MS),COMB_HOLD,a->seed+9u);
    }
}

/* ---- Map and drops: the readouts step down out of the way when the whole field performs. ---- */
static int plate_shift(const struct flan_input *s,const struct flan_duo *duo,uint32_t now){
    const struct flan_act *a;int t=act_age(duo,0,now,&a);
    if(s->design==FLAN_TOPO&&t>=0&&t<1500)return t/70%2?1:-1;
    t=act_age(duo,1,now,&a);
    if(t<0&&s->design==FLAN_PLASMA)t=act_age(duo,2,now,&a);
    return t<0?0:112*act_held(t,560,a->length,560)/256;
}
/* The contours stand up: the same country seen from the ground, range behind range. */
static __attribute__((noinline)) void topo_relief(uint8_t *p,const struct flan_input *s,const struct flan_act *a,int t){
    int ox=act_left(s),w=act_width(s),ink=s->dark;
    int edge=FLAN_HEADER_ROWS+(FLAN_CONTENT_END-FLAN_HEADER_ROWS)*act_held(t,900,a->length,900)/256;
    int rise=act_held(t-350,1500,a->length-500,1300);
    uint8_t low[68];memset(low,edge,sizeof low);
    fd_rect(p,0,FLAN_HEADER_ROWS,68,edge-FLAN_HEADER_ROWS,!ink);
    int into=t%640*7/640,first=t/640+a->seed;
    for(int k=0;k<16;++k){
        int base=155-k*7+into,n=first+k,last=base;
        if(base-FLAN_HEADER_ROWS<12)break;
        for(int x=0;x<68;++x){
            int wx=x+ox,d=(wx-w/2)*256/(w*9/20),e=65536-d*d;
            int h=0;
            if(e>0){
                int v=fd_sin(wx*5+n*19)+fd_sin(wx*9-n*31+40)/2+fd_sin(wx*23+n*47)/6+300;
                h=v>0?v*(e>>8)/256*(14+base/4)/700:0;
            }
            int y=base-h*rise/256;
            if(y<FLAN_HEADER_ROWS+2)y=FLAN_HEADER_ROWS+2;
            if(y<low[x]){
                int from=last<y?last:y,to=last<y?y:last;
                if(x==0||to-from<2)from=to=y;
                for(int Y=from;Y<=to;++Y)if(Y<low[x]&&Y<edge)fd_pixel(p,x,Y,ink);
                low[x]=(uint8_t)y;
            }
            last=y;
        }
    }
}
/* A little sail over the drowned lowlands. */
static void topo_boat(uint8_t *p,const struct flan_input *s,const struct flan_act *a,int t){
    int w=act_width(s),span=a->length-2600,u=t-1300;
    if(u<0||u>=span)return;
    int dir=a->seed&1?-1:1,along=-12+(w+24)*u/span;
    int x=(dir>0?along:w-along)-act_left(s),y=152+fd_sin(t/9)*2/256,ink=s->dark;
    for(int pass=1;pass>=0;--pass)for(int j=0;j<13;++j){
        int l=j<9?-j*2/3:j-9-6,r=j<9?j/3+1:6-(j-9);
        if(j==9)continue;
        fd_rect(p,x+(dir>0?l:-r)-pass,y-12+j-pass,r-l+1+2*pass,1+2*pass,pass?!ink:ink);
    }
}

/* ---- Drops. ---- */
static void plasma_drop(unsigned side,int i,uint32_t t,int c[3]){
    uint32_t time=t+(side?3100u:0u);
    /* Leave room for the combined contour when a keystroke pulls
     * two drops against the same edge. Keep all work per frame. */
    if(i==0){c[0]=32+11*fd_sin((int)(time/38u&255u))/256;c[1]=56+9*fd_sin((int)(time/42u&255u)+64)/256;c[2]=289;}
    else if(i==1){c[0]=35+10*fd_sin((int)(time/51u&255u)+81)/256;c[1]=125+14*fd_sin((int)(time/36u&255u)+64)/256;c[2]=361;}
    else{c[0]=33+14*fd_sin((int)(time/70u&255u)+64)/256;c[1]=89+43*fd_sin((int)(time/61u&255u))/256;c[2]=169;}
}
static __attribute__((noinline)) void plasma(uint8_t *p,const struct flan_input *s,uint32_t t,const struct flan_motion *motion,const struct flan_duo *duo,uint32_t now){
    const struct flan_act *a=NULL;int age=-1,kind=-1,ink=s->dark,ox=act_left(s),w=act_width(s);
    for(int k=0;k<3&&age<0;++k)if((age=act_age(duo,k,now,&a))>=0)kind=k;
    int c[7][3],n=0,first=1,last=67;
    if(kind<0)for(;n<3;++n)plasma_drop(right_panel(s),n,t,c[n]);
    else{
        /* Every drop of both panels takes part, from wherever it was. */
        int total=w>68||kind==2?6:3,q=act_held(age,kind?900:600,a->length,kind?1300:800);
        first=0;last=68;
        for(;n<total;++n){
            unsigned side=w>68?n&1:right_panel(s);int i=w>68?n/2:n,x,y,m;
            if(i<3){plasma_drop(side,i,t,c[n]);if(w>68)c[n][0]+=flan_world_x(side);}
            else{c[n][0]=w/2;c[n][1]=90;c[n][2]=0;}   /* one panel condenses the rest of its heart */
            if(kind==0){
                /* Round and round, faster, then let go. */
                int spin=3*256*act_eased(age,0,a->length)/256+n*256/total;
                if(a->seed&1)spin=-spin;
                x=w/2+fd_sin(spin+64)*(w>68?46:20)/256;y=90+fd_sin(spin)*38/256;m=c[n][2]*7/8;
            }else if(kind==1){
                /* One heavy drop that trembles, gathers itself and bursts. */
                int burst=age-3400,out=burst<0?0:256-(256-act_linear(burst,0,900))*(256-act_linear(burst,0,900))/256;
                int angle=n*256/total+20,wobble=burst<0?fd_sin(age/5+n*85)*(4+act_eased(age,1200,2000)*4/256)/256+3:0;
                int r=wobble+out*(w>68?84:62)/256;
                x=w/2+fd_sin(angle+64)*r/256;y=90+fd_sin(angle)*r/256;
                m=c[n][2]*(burst<-260?256:burst<0?256-(burst+260)*120/260:136+out*60/256)/256;
                if(w<=68)m=m*3/4;
            }else{
                /* A heart: two lobes, two flanks and the point. It beats. */
                static const int8_t heart[6][2]={{-17,-12},{17,-12},{-10,5},{10,5},{0,17},{0,26}};
                static const uint16_t mass[6]={300,300,190,190,120,46};
                int phase=(age-900)%980,pulse=age>900&&age<a->length-1100?(phase<150?phase*40/150:phase<300?(300-phase)*40/150:phase<440?(phase-300)*24/140:phase<700?(700-phase)*24/260:0):0;
                int grow=(w>68?256:176)+pulse;
                x=w/2+heart[n][0]*grow/256;y=88+heart[n][1]*grow/256;
                m=mass[n]*(w>68?256+pulse*2:121+pulse)/256;
            }
            c[n][0]+=(x-c[n][0])*q/256-ox;c[n][1]+=(y-c[n][1])*q/256;c[n][2]+=(m-c[n][2])*q/256;
        }
    }
    int pull=motion->level*6;
    if(pull){c[n][0]=34+(motion->x-34)*7/12;c[n][1]=motion->y;c[n++][2]=pull;}
    for(int y=FLAN_HEADER_ROWS;y<FLAN_CONTENT_END;++y)for(int x=first;x<last;++x){unsigned value=0;
        for(int i=0;i<n;++i){int dx=x-c[i][0],dy=y-c[i][1];value+=(unsigned)(c[i][2]*256)/(unsigned)(8+dx*dx+dy*dy);}
        if((value>486&&value<1075)||(value>=1075&&(x+y)%4==0))fd_pixel(p,x,y,ink);
    }
    /* What the burst throws off. */
    if(kind==1&&age>3400&&age<4700)for(int i=0;i<26;++i){
        unsigned h=(unsigned)(i+a->seed)*2654435761u;int u=age-3400,r=(int)(30+h%50)*(256-(256-act_linear(u,0,1300))*(256-act_linear(u,0,1300))/256)/256;
        if(u>600+(int)(h>>22))continue;
        int x=w/2-ox+fd_sin(i*10+64)*r/256,y=90+fd_sin(i*10)*r/256+u*u/90000,size=u<450?3:u<800?2:1;
        fd_rect(p,x,y,size,size,ink);
    }
}

/* ---- Eyes. ---- */
struct look { int dx,dy,blink,squint,focus,spiral; };
static void eye_towards(int wx,int wy,int x,int y,int *dx,int *dy){
    int ex=x-wx,ey=y-wy,d=act_distance(ex,ey);
    if(d<26)d=26;
    *dx=ex*13/d;*dy=ey*13/d;
}
static bool eyes_fly(const struct flan_act *a,int t,int w,int *x,int *y){
    int nose=w/2,q=act_eased(t,2500,700),loop=act_eased(t,0,500);
    int fx=nose+fd_sin(t/11+a->seed)*(w/2-8)/256,fy=78+fd_sin(t/7+a->seed*3)*34/256;
    fx+=((a->seed&1?-8:w+8)-fx)*(256-loop)/256;
    *x=fx+(nose-fx)*q/256;*y=fy+(95-fy)*q/256;
    if(t>3300&&t<4700)*x+=(t/450)%3-1;
    if(t>=4780){int u=t-4780;*x+=(a->seed&1?1:-1)*u/9+fd_sin(u/2)*4/256;*y-=u*u/3600+u/14;}
    return t<5700&&*y>20;
}
static void eyes_look(const struct flan_input *s,const struct flan_duo *duo,uint32_t now,int cx,struct look *l){
    const struct flan_act *a;int t=act_age(duo,0,now,&a),w=act_width(s);
    if(t>=0){
        /* Startled wide, then a glance to each side. */
        int q=act_held(t,110,2000,450);
        int aim=t<700?0:t<1250?-12*act_eased(t,700,130)/256:-12+24*act_eased(t,1250,170)/256;
        l->dx=aim*act_held(t,60,2000,300)/256+l->dx*(256-q)/256;l->dy=l->dy*(256-q)/256;
        l->focus+=(7-l->focus)*q/256;l->squint=0;
        l->blink=t<60?0:t>1950&&t<2250?(t<2050?(t-1950)*8/100:t<2130?8:(2250-t)*8/120):0;
    }
    if((t=act_age(duo,1,now,&a))>=0){
        int x,y;bool here=eyes_fly(a,t,w,&x,&y);
        int q=act_held(t,250,5900,500),dx=l->dx,dy=l->dy;
        if(here||t<5900)eye_towards(cx,86,x,y,&dx,&dy);
        l->dx+=(dx-l->dx)*q/256;l->dy+=(dy-l->dy)*q/256;
        l->blink=t>4660&&t<5050?(t<4740?(t-4660)/10:t<4920?8:(5050-t)*8/130):t>5500&&t<5680?8-(t>5590?t-5590:5590-t)*8/90:0;
        l->squint=t>3500&&t<4700?5*act_eased(t,3500,900)/256:0;
        l->focus=t>2600&&t<4700?3:0;
    }
    if((t=act_age(duo,2,now,&a))>=0){
        /* Under the spell; afterwards it takes a moment for the world to hold still. */
        l->spiral=act_held(t,700,4200,500);
        int dizzy=t<3700?0:(256-act_linear(t,4200,1500))*(256-l->spiral)/256,q=act_held(t,400,6000,500);
        int dx=fd_sin(t*256/620+64)*11*dizzy/65536,dy=fd_sin(t*256/620)*8*dizzy/65536;
        l->dx+=(dx-l->dx)*q/256;l->dy+=(dy-l->dy)*q/256;
        l->blink=t>5500&&t<6100?((t-5500)%300<180?8:2):0;l->squint=0;
    }
    if(l->blink<0)l->blink=0;
}
static void eye_spiral(uint8_t *p,int cx,int cy,int rx,int ry,int grown,int t){
    rx-=3;ry-=3;
    for(int y=-ry;y<=ry;++y)for(int x=-rx;x<=rx;++x){
        int u=x*ry/rx,r=act_distance(u,y);
        if(r>ry*grown/256||u*u+y*y>ry*ry)continue;
        fd_pixel(p,cx+x,cy+y,(act_bearing(u,y)*2+r*(rx>20?15:20)-t/3)&128?1:0);
    }
}
static void eyes_actors(uint8_t *p,const struct flan_input *s,const struct flan_duo *duo,uint32_t now){
    const struct flan_act *a;int t=act_age(duo,1,now,&a),x,y;
    if(t<0||!eyes_fly(a,t,act_width(s),&x,&y))return;
    bool sits=t>3200&&t<4780;
    /* Against whatever lies behind it: dark on the white of the eye, light on the pupil. */
    const uint32_t *art=act_housefly[sits?t/90%11==0?0:2:t/60&1];
    for(int j=0;j<8;++j)for(int i=0;i<9;++i)if(art[j]>>(31-i)&1){
        int X=x-act_left(s)+i-4,Y=y+j-5;
        if(X>=0&&X<68&&Y>=FLAN_HEADER_ROWS&&Y<FLAN_CONTENT_END)fd_pixel(p,X,Y,!fd_bit(p,X*160+159-Y));
    }
}

/* ---- Balance: visitors that weigh something. ---- */
/* 0 to 256 with the overshoot of a beam that has just been loaded. */
static int beam_settle(int t){
    if(t<=0)return 0;
    return t>=1400?256:256-fd_sin(t*256/560+64)*(256-act_linear(t,0,1400))/256;
}
#define FROG_BEAT 900
/* Where the rope walker is: across, with a long breath over the pivot. */
static int seesaw_walker(const struct flan_act *a,int t,int w){
    int half=(a->length-1400)/2,u=t<half?t:t<half+1400?half:t-1400;
    int x=-8+(w+16)*u/(2*half);
    return a->seed&1?w-x:x;
}
/* Extra lean of the beam in pixels at its ends, left down; the sand itself never moves. */
static int seesaw_lean(const struct flan_duo *duo,uint32_t now,int w){
    const struct flan_act *a;int t=act_age(duo,0,now,&a),lean=0,unit=w>68?256:128;
    if(t>=0)lean+=(a->seed&1?-5:5)*(beam_settle(t-760)-beam_settle(t-3150));
    if((t=act_age(duo,1,now,&a))>=0){
        int u=t-700,beat=u<0?0:u/FROG_BEAT,into=u-beat*FROG_BEAT;
        /* Each landing throws the beam over in a tenth of a second. */
        int to=u<0?0:beat>6?0:beat&1?-9:9,from=beat==0||beat>7?0:-(beat&1?-9:9);
        lean+=u<0?0:from*256+(to-from)*beam_settle(beat>6?into:into*2);
    }
    if((t=act_age(duo,2,now,&a))>=0){
        int x=seesaw_walker(a,t,w);
        lean+=(w/2-x)*6*256/(w/2)*act_held(t,900,a->length,900)/256;
    }
    return lean*unit/65536;
}
/* Behind the pans: the walker and the pole that keeps it level. */
static void seesaw_walk(uint8_t *p,const struct flan_input *s,const struct flan_duo *duo,uint32_t now,int y){
    const struct flan_act *a;int t=act_age(duo,2,now,&a),w=act_width(s),ink=s->dark;
    if(t<0)return;
    int x=seesaw_walker(a,t,w)-act_left(s),half=(a->length-1400)/2,pause=t-half;
    bool still=pause>=0&&pause<1400;
    int sway=still?fd_sin(pause*256/470)*(256-act_linear(pause,0,1400))*7/65536:fd_sin(t/5)*2/256;
    int size=w>68?2:1,reach=w>68?27:13,grip=y-8*size;
    act_sprite(p,ACROBAT(still?0:t/210&1),x,y-14*size,a->seed&1?-1:1,size,1,ink);
    for(int pass=1;pass>=0;--pass)for(int d=-pass;d<=pass;++d)fd_stroke(p,x-reach,grip+sway+d,x+reach,grip-sway+d,pass?!ink:ink);
    for(int k=-1;k<=1;k+=2)fd_rect(p,x+k*reach-1,grip-k*sway-1,3,3,ink);
}
/* On the pans: a finch that pecks, or two frogs that send each other up. */
static void seesaw_riders(uint8_t *p,const struct flan_input *s,const struct flan_duo *duo,uint32_t now,int hand,int x,int y){
    const struct flan_act *a;int t=act_age(duo,0,now,&a),ink=s->dark,size=act_width(s)>68?2:1;
    if(t>=0&&(a->seed&1)==hand){
        int in=t<760?256-act_linear(t,0,760):0,out=t>3150?t-3150:0,dir=hand?-1:1;
        bool fly=in||out;
        bool peck=!fly&&t>1250&&t<2750&&(t-1250)%420<170;
        int X=x-dir*in*52/256+dir*out*out/9000+dir*out/30,Y=y-in*in*40/65536-fd_sin(in/2)*14/256-out/17-out*out/26000;
        act_sprite(p,FINCH(fly?2+(t/80&1):peck),X,Y-9*size+1,t>2850&&t<3150?-dir:dir,size,1,ink);
    }
    if((t=act_age(duo,1,now,&a))>=0){
        /* This hand's frog rides while the other is up; a landing here sends that one off. */
        int u=t-700,Y=y,X=x,dir=hand?-1:1;bool air;
        int beat=u<0?-1:u/FROG_BEAT,into=u-beat*FROG_BEAT;
        if(beat>=7){into=u-7*FROG_BEAT;air=into<900;if(!air)return;
            X=x-dir*into*70/900;Y=y-(int)(fd_sin(into*128/900)*34/256)+into*into/30000;dir=-dir;
        }else if(hand){                           /* falls in at beat 0's end, flies on odd turns */
            air=beat<0||beat==0?true:!(beat&1);
            if(beat<=0){int q=act_linear(u,-200,FROG_BEAT+200);X=x+46-46*q/256;Y=y-fd_sin(q/2)*36/256;if(u<-200)return;}
            else if(air)Y=y-fd_sin(into*128/FROG_BEAT)*28/256;
        }else{
            air=beat<0||(beat&1);
            if(beat<0){int q=act_linear(t,0,700);X=x-40+40*q/256;Y=y-fd_sin(q/2)*18/256;}
            else if(air)Y=y-fd_sin(into*128/FROG_BEAT)*28/256;
        }
        act_sprite(p,TREEFROG(air&&Y<y-6),X,Y-15,dir,1,1,ink);
    }
}

/* ---- Keys: the keyboard plays by itself. ---- */
struct key_show { int lift; bool lit; };
static struct key_show heat_show(const struct flan_duo *duo,uint32_t now,int hand,int i,int wx,int mid){
    struct key_show show={0,false};
    const struct flan_act *a;int t=act_age(duo,0,now,&a);
    int col=hand*5+i%5,row=i/5;
    if(t>=0)for(int k=0;k<2;++k){
        /* The caps ripple out from the seam, and back in. */
        int d=wx-mid;if(d<0)d=-d;
        int u=t-(k?1050+(68-d)*9:d*9)-row*45;
        if(u>0&&u<480)show.lift+=fd_sin(u*128/480)*4/256;
    }
    if((t=act_age(duo,1,now,&a))>=0){
        /* A light wriggles through every key and grows with what it eats. */
        int at=i<15?row*10+(row&1?9-col:col):35-(hand*3+i-15);
        int head=t*48/a->length-1,eaten=(head>=9)+(head>=18)+(head>=27),body=4+2*eaten;
        if(a->seed&1)at=35-at;
        show.lit=at<=head&&at>head-body;
        if(at==head)show.lift=2;
        if((at==9||at==18||at==27)&&at>head&&t/160%2)show.lit=true;
    }
    if((t=act_age(duo,2,now,&a))>=0){
        /* Ten bars dance on the beat; the thumbs keep it. */
        int beat=t%460,swell=act_held(t,500,a->length,600);
        int kick=beat<90?beat*256/90:256-(beat-90)*200/370;
        if(i>=15){show.lit=beat<150;show.lift=beat<150?2:0;}
        else{
            int v=(fd_sin(t/6+col*41+a->seed)+fd_sin(t/11-col*67)+512)*kick/256*swell/256;
            show.lit=v>(2-row)*215+95;
        }
    }
    return show;
}
