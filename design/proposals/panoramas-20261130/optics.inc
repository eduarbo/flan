/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Bounded painter's mesh for native one-bit art studies; no heap or floating point. */
struct ov { int x,y,z; };
struct oface { int16_t xy[6],depth; uint8_t tone,edges; };
static struct oface optical_faces[144];
static unsigned optical_count;
static int optical_yaw,optical_pitch,optical_zoom;
static struct ov ov(int x,int y,int z){return (struct ov){x,y,z};}
static struct ov rotate(struct ov p,int yaw,int pitch){
 int x=(p.x*fd_sin(yaw+64)+p.z*fd_sin(yaw))/256;
 int z=(p.z*fd_sin(yaw+64)-p.x*fd_sin(yaw))/256;
 return ov(x,(p.y*fd_sin(pitch+64)-z*fd_sin(pitch))/256,
           (z*fd_sin(pitch+64)+p.y*fd_sin(pitch))/256);
}
static void optical_begin(int yaw,int pitch,int zoom){optical_count=0;optical_yaw=yaw;optical_pitch=pitch;optical_zoom=zoom;}
static void triangle_key(struct ov a,struct ov b,struct ov c,int bias,unsigned edges,int key,int tone){
 if(optical_count>=144)return;
 struct ov p[]={rotate(a,optical_yaw,optical_pitch),rotate(b,optical_yaw,optical_pitch),rotate(c,optical_yaw,optical_pitch)};
 int ux=p[1].x-p[0].x,uy=p[1].y-p[0].y,uz=p[1].z-p[0].z;
 int vx=p[2].x-p[0].x,vy=p[2].y-p[0].y,vz=p[2].z-p[0].z;
 int nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
 int norm=abs(nx)+abs(ny)+abs(nz);if(!norm)return;
 struct oface f={.depth=(int16_t)(key==INT16_MIN?p[0].z+p[1].z+p[2].z:key),.tone=(uint8_t)(tone<0?fd_clamp(8+(ny-nx-nz)*7/norm+bias,2,16):tone),.edges=(uint8_t)edges};
 for(int i=0;i<3;++i){int z=fd_clamp(200+p[i].z,80,400);f.xy[i*2]=(int16_t)(34+p[i].x*optical_zoom/z);f.xy[i*2+1]=(int16_t)(86-p[i].y*optical_zoom/z);}
 unsigned at=optical_count++;
 while(at&&optical_faces[at-1].depth<f.depth){optical_faces[at]=optical_faces[at-1];--at;}optical_faces[at]=f;
}
static void triangle_edges(struct ov a,struct ov b,struct ov c,int bias,unsigned edges){triangle_key(a,b,c,bias,edges,INT16_MIN,-1);}
static void triangle(struct ov a,struct ov b,struct ov c,int bias){triangle_edges(a,b,c,bias,7);}
static void quad(struct ov a,struct ov b,struct ov c,struct ov d,int bias){triangle_edges(a,b,c,bias,3);triangle_edges(a,c,d,bias,6);}
static void optical_finish(void){
 for(unsigned i=0;i<optical_count;++i){struct oface *f=&optical_faces[i];int xy[6];for(int k=0;k<6;++k)xy[k]=f->xy[k];poly_edges(xy,3,f->tone,f->edges);}
}
static void octahedron(struct ov o,int r,int bias){
 struct ov p[]={ov(o.x+r,o.y,o.z),ov(o.x-r,o.y,o.z),ov(o.x,o.y+r,o.z),ov(o.x,o.y-r,o.z),ov(o.x,o.y,o.z+r),ov(o.x,o.y,o.z-r)};
 for(int i=0;i<8;++i){struct ov a=p[i&1],b=p[2+(i>>1&1)],c=p[4+(i>>2&1)];if((i^(i>>1)^(i>>2))&1)triangle(a,c,b,bias);else triangle(a,b,c,bias);}
}
static void cube(struct ov o,int r,int bias){
 struct ov p[8];for(int i=0;i<8;++i)p[i]=ov(o.x+(i&1?r:-r),o.y+(i&2?r:-r),o.z+(i&4?r:-r));
 const uint8_t faces[6][4]={{0,2,3,1},{4,5,7,6},{0,1,5,4},{2,6,7,3},{0,4,6,2},{1,3,7,5}};
 for(int i=0;i<6;++i)quad(p[faces[i][0]],p[faces[i][1]],p[faces[i][2]],p[faces[i][3]],bias);
}
static void astrolabe(uint32_t t,unsigned side){
 optical_begin((int)t/150+side*50,18,130);
 for(int ringid=0;ringid<3;++ringid){int r=46-ringid*9,spin=(int)t/(120+ringid*40)*(ringid==1?-1:1);
  for(int i=0;i<16;++i){struct ov p[4];for(int k=0;k<4;++k){int a=(i+(k==1||k==2))*16,rr=r+((k<2)?3:-3);p[k]=rotate(ov(wave(a,rr),wave(a+64,rr),0),ringid*53+spin,ringid*41);}
   int key=0;for(int k=0;k<4;++k)key+=rotate(p[k],optical_yaw,optical_pitch).z;key=key*3/4;
   triangle_key(p[0],p[1],p[2],ringid==1?-3:2,1,key,-1);triangle_key(p[0],p[2],p[3],ringid==1?-3:2,2,key,-1);
  }
 }
 octahedron(ov(0,0,0),15,3);optical_finish();
 for(int a=0;a<256;a+=16){int x=34+wave(a,31),y=86+wave(a+64,48);line(x,y,x-wave(a,2),y-wave(a+64,2),ink);}
}
static void assembly(uint32_t t,unsigned side){
 int spread=(256-fd_sin((int)t/40+64))*9/256;
 optical_begin((int)t/220+side*64,21,90);
 /* Eight interlocking corner blocks reveal a small suspended core. */
 for(int k=0;k<8;++k){int d=14+spread;cube(ov((k&1?1:-1)*d,(k&2?1:-1)*d,(k&4?1:-1)*d),12,k&1?-2:1);}
 octahedron(ov(0,0,0),8,4);optical_finish();
 for(int k=0;k<4;++k){int x=k&1?62:5,y=k&2?133:39;line(x,y,x+(k&1?-5:5),y,ink);line(x,y,x,y+(k&2?-5:5),ink);}
}
static void stairs(uint32_t t,unsigned side){
 /* Four flights close in projection; depth is deliberately impossible. */
 const int8_t length[4]={9,9,3,3},dx[4]={4,-4,-4,4},dy[4]={1,1,-3,-3};
 int px[24],py[24],x=22,y=79,n=0;
 for(int e=0;e<4;++e)for(int k=0;k<length[e];++k,++n){px[n]=side?68-x:x;py[n]=y;x+=dx[e];y+=dy[e];}
 for(int row=79;row<=97;++row)for(int i=0;i<24;++i)if(py[i]==row){x=px[i];y=row;
  P(7,x-4,y,x,y+2,x,y+21,x-4,y+18);P(2,x,y+2,x+4,y,x+4,y+18,x,y+21);P(0,x-4,y,x,y-2,x+4,y,x,y+2);
 }
 unsigned q=t%250u;int a=(int)(t/250u%24u),b=(a+1)%24;
 x=px[a]+(px[b]-px[a])*(int)q/250;y=py[a]+(py[b]-py[a])*(int)q/250-4-wave((int)q*128/250,3);
 oval(x,y,3,3,16);dot(x-1,y-1,!ink);dot(x+1,y+1,!ink);
 ring(34,128,24,5,ink);line(19,109,19,127,ink);line(49,109,49,127,ink);
}
static struct ov shell_point(int ringid,int facet){
 int a=ringid*42,r=4+ringid*4,tube=4+ringid/2,rr=r+wave(facet*43,tube);
 return ov(wave(a,rr),wave(a+64,rr),wave(facet*43+64,tube));
}
static void scanner(uint32_t t,unsigned side){
 int slice=(int)((t/150)%168),phase=slice<=84?slice:168-slice;
 optical_begin(side*23+wave((int)t/180,9),8,108);
 for(int i=0;i<12;++i)for(int k=0;k<6;++k){struct ov a=shell_point(i,k),b=shell_point(i+1,k),c=shell_point(i+1,(k+1)%6),d=shell_point(i,(k+1)%6);
  quad(a,b,c,d,k%2?0:2);
 }
 int top=145,bottom=28;for(unsigned i=0;i<optical_count;++i)for(int k=1;k<6;k+=2){int y=optical_faces[i].xy[k];if(y<top)top=y;if(y>bottom)bottom=y;}
 top=fd_clamp(top,32,130);bottom=fd_clamp(bottom,top,130);int y=top+(bottom-top)*phase/84;
 art_bottom=y;optical_finish();art_bottom=145;
 line(6,y,61,y,ink);line(6,y-3,6,y+3,ink);line(61,y-3,61,y+3,ink);
 for(int i=0;i<=7;++i){int yy=top+(bottom-top)*i/7;line(2,yy,4,yy,ink);line(63,yy,65,yy,ink);}
 line(8,136,59,136,ink);for(int x=8;x<60;x+=5)line(x,136,x,138,ink);
 int marker=8+phase*51/84;line(marker,133,marker,139,ink);
}
static unsigned optic_sqrt(unsigned n){unsigned r=0,b=1u<<30;while(b>n)b>>=2;while(b){if(n>=r+b){n-=r+b;r=(r>>1)+b;}else r>>=1;b>>=2;}return r;}
static void kinetic(uint32_t t,unsigned side){
 int a=(int)t/24+side*128,cx=34,cy=104,cr=11,rod=42;
 int pinx=cx+wave(a,cr),piny=cy+wave(a+64,cr);
 int piston=piny-(int)optic_sqrt((unsigned)(rod*rod-(pinx-cx)*(pinx-cx)));
 P(5,7,127,51,127,61,134,17,134);P(0,17,134,61,134,61,140,17,140);P(12,7,127,17,134,17,140,7,133);
 for(int x=14;x<=54;x+=40){line(x,125,x,43,ink);line(x+2,125,x+2,43,ink);}
 P(0,21,40,44,40,48,44,48,74,21,74);line(23,44,44,44,ink);
 rect(26,piston-5,18,6,ink);line(27,piston-3,42,piston-3,!ink);
 line(cx,cy,cx,125,ink);P(0,25,126,34,117,42,126);
 gear(cx,cy,21,16,a);ring(cx,cy,16,16,!ink);
 line(cx,piston,pinx,piny,ink);line(cx+1,piston,pinx+1,piny,ink);
 oval(pinx,piny,3,3,0);dot(pinx,piny,ink);oval(cx,piston,2,2,0);
 oval(cx,cy,3,3,0);
}
static int cloth_height(int x,int z,int phase){return wave(x*3+phase,9)+wave(z*3-phase,7)+wave((x-z)*2+phase/2,3);}
static void cloth_quad(struct ov a,struct ov b,struct ov c,struct ov d,int bias){
 struct ov p[]={rotate(a,optical_yaw,optical_pitch),rotate(b,optical_yaw,optical_pitch),rotate(c,optical_yaw,optical_pitch),rotate(d,optical_yaw,optical_pitch)};
 int ux=p[2].x-p[0].x,uy=p[2].y-p[0].y,uz=p[2].z-p[0].z;
 int vx=p[3].x-p[1].x,vy=p[3].y-p[1].y,vz=p[3].z-p[1].z;
 int nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,norm=abs(nx)+abs(ny)+abs(nz);if(!norm)return;
 int tone=fd_clamp(8+(ny-nx-nz)*7/norm+bias,2,16),key=(p[0].z+p[1].z+p[2].z+p[3].z)*3/4;
 triangle_key(a,b,c,bias,3,key,tone);triangle_key(a,c,d,bias,6,key,tone);
}
static void engraving(uint32_t t,unsigned side){
 /* One shade per woven cell avoids a false diagonal crease between its triangles. */
 optical_begin(wave((int)t/330,13)+side*14,16,145);int phase=(int)t/60;
 for(int z=-4;z<4;++z)for(int x=-4;x<4;++x){int u=x*9,v=z*9;
  cloth_quad(ov(u,v*4/3,cloth_height(u,v,phase)),ov(u,(v+9)*4/3,cloth_height(u,v+9,phase)),ov(u+9,(v+9)*4/3,cloth_height(u+9,v+9,phase)),ov(u+9,v*4/3,cloth_height(u+9,v,phase)),-6+(((x+z)&1)?-2:2));
 }
 optical_finish();
}
static void optical_study(unsigned id,uint32_t t,unsigned side){
 switch(id){case 0:astrolabe(t,side);break;case 1:assembly(t,side);break;case 2:stairs(t,side);break;case 3:scanner(t,side);break;case 4:kinetic(t,side);break;default:engraving(t,side);}
}
