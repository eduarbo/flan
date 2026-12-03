// SPDX-License-Identifier: GPL-3.0-or-later
// Third visual study: same panel constraints, six new motion languages.
import {painter,glyphs} from '../display-interfaces-r1/pixels.js';
import {sample,duration} from '../display-interfaces-r2/motion.js';
export {sample,duration};
export const concepts=[
 {id:'sonar',name:'Sonar',tag:'INSTRUMENTACIÓN / BARRIDO',color:'#648073',idea:'Un barrido que revela puntos y deja una estela. A la izquierda, el ritmo de escritura mueve una traza.'},
 {id:'plasma',name:'Plasma',tag:'BIOMORFISMO / MATERIA VIVA',color:'#93748d',idea:'Gotas luminosas que se atraen, se unen y se separan. La información permanece quieta entre formas líquidas.'},
 {id:'shutter',name:'Obturador',tag:'ÓPTICA / MECANISMO',color:'#a87943',idea:'Un iris cambia de apertura con cada capa. El de la derecha representa su reserva de batería.'},
 {id:'metro',name:'Metro',tag:'CARTOGRAFÍA / RUTAS',color:'#b36851',idea:'Las capas son estaciones; un marcador viaja entre ellas. El enlace se dibuja como una ruta que puede interrumpirse.'},
 {id:'life',name:'Autómata',tag:'VIDA ARTIFICIAL / PÍXELES',color:'#6d8353',idea:'Pequeñas colonias de píxeles nacen y cambian de forma. Cada capa descubre otra semilla visual.'},
 {id:'warp',name:'Hyperspace',tag:'ARCADE ESPACIAL / PROFUNDIDAD',color:'#647c9c',idea:'Estrellas que se acercan y una nave de alambre. Una interfaz con sensación de profundidad y velocidad.'}
];
const names=['BASE','NUM','SYM','SET'],TAU=Math.PI*2;
function large(p,str,y,sx=2,sy=3,col=p.fg){const x=Math.floor((68-(str.length*6-1)*sx)/2);[...str].forEach((ch,i)=>(glyphs[ch]||glyphs[' ']).split('/').forEach((row,j)=>[...row].forEach((v,k)=>{if(v==='1')p.rect(x+(i*6+k)*sx,y+j*sy,sx,sy,col);})));}
function header(p,right,battery,s){p.rect(0,0,68,14,p.bg);p.text(right?'R':'L',3,3);p.text((s.usb?'+':' ')+String(battery).padStart(2,'0')+'%',42,3);p.line(2,13,65,13);}
function footer(p,right,s,battery){
 if(s.low){p.rect(0,132,68,14,p.fg);p.center((s.usb?'USB ':'LOW ')+String(battery).padStart(2,'0')+'%',135,1,p.bg);const x=Math.floor(s.t*17)%60;p.rect(x,144,8,1,p.bg);}
 p.rect(0,146,68,14,p.bg);p.line(2,146,65,146);p.center(right?(s.link?'LINK OK':'NO LINK'):(s.usb?'USB':s.link?'BT '+s.profile:'BT OFF'),151);
}
export function polygon(p,points,col=p.fg){
 // Integer scanlines keep filled mechanical shapes strictly one-bit.
 const lo=Math.max(0,Math.ceil(Math.min(...points.map(v=>v[1])))),hi=Math.min(159,Math.floor(Math.max(...points.map(v=>v[1]))));
 for(let y=lo;y<=hi;y++){const xs=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)p.rect(Math.ceil(xs[i]),y,Math.floor(xs[i+1])-Math.ceil(xs[i])+1,1,col);}
}
function iris(p,cx,cy,r,open,angle){
 p.circle(cx,cy,r);p.circle(cx,cy,r-2);
 for(let i=0;i<8;i++){
  const a=i*TAU/8+angle,b=a+TAU/8;
  const points=[[cx+Math.cos(a)*(r-3),cy+Math.sin(a)*(r-3)],[cx+Math.cos(b)*(r-3),cy+Math.sin(b)*(r-3)],[cx+Math.cos(b+.6)*open,cy+Math.sin(b+.6)*open],[cx+Math.cos(a+.6)*open,cy+Math.sin(a+.6)*open]];
  if(i%2===0)polygon(p,points);else p.poly(points);
 }
}
const lifeCache=new Map();
function life(seed){
 if(lifeCache.has(seed))return lifeCache.get(seed);
 const w=22,h=40,frames=[],rand=n=>{const v=Math.sin(n*127.1+seed*311.7)*43758.5453;return v-Math.floor(v);};
 let g=new Uint8Array(w*h);for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++)g[y*w+x]=rand(y*w+x)>.72?1:0;
 for(let step=0;step<90;step++){
  frames.push(g);const next=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)n+=g[((y+dy+h)%h)*w+(x+dx+w)%w];next[y*w+x]=n===3||g[y*w+x]&&n===2?1:0;}
  g=next;
 }
 lifeCache.set(seed,frames);return frames;
}
export function nativeLifeSeeds(){return [2,3,4,5,9].map(seed=>Array.from(life(seed)[0]));}
export function draw(canvas,id,side,time){
 const s=sample(time),right=side==='right',battery=s.low?(right?5:8):(right?82:76),light=['shutter','metro'].includes(id),p=painter(canvas,light),{fg,bg,rect,text,center,line,poly,circle,box}=p;
 if(id==='sonar'){
  center(right?'SCAN':'WRITE',20);
  const cx=34,cy=72,r=28;
  for(const rr of [9,18,28])circle(cx,cy,rr);line(cx-r,cy,cx+r,cy);line(cx,cy-r,cx,cy+r);
  if(right){
   const a=s.t*(s.link?1.4:2.4);
   for(let k=0;k<10;k++){const aa=a-k*.05;for(let rr=2;rr<28;rr++)if(k<2||(rr+k)%4===0)rect(cx+Math.cos(aa)*rr,cy+Math.sin(aa)*rr,1,1);}
   for(const [i,aa,rr] of [[0,.6,17],[1,2.7,23],[2,4.8,14]]){const age=((a-aa)%TAU+TAU)%TAU;if(s.link&&age<2.2){const x=cx+Math.cos(aa)*rr,y=cy+Math.sin(aa)*rr;rect(x-1,y-1,3,3);if(age<.35)circle(x,y,4);}}
   center(s.link?'ACQUIRED':'SEARCHING',112);for(let i=0;i<12;i++)rect(5+i*5,126,3,3,(i<=battery/8)?fg:bg);
  }else{
   let previous=null;for(let x=8;x<=60;x++){const y=cy+Math.sin(x*.26+s.t*4)*Math.sin(x*.11-s.t)*s.wpm*.23;if(previous)line(...previous,x,y);previous=[x,y];}
   rect(0,104,68,25,bg);large(p,names[s.layer],107,2,3);text(String(s.wpm)+' WPM',17,136);
  }
 }
 if(id==='plasma'){
  const t=s.t+(right?3.1:0),centres=[[24+12*Math.sin(t*.8),53+23*Math.cos(t*.7),18],[41+12*Math.sin(t*.61+2),96+23*Math.cos(t*.9),21],[32+20*Math.cos(t*.4),76+45*Math.sin(t*.5),13]];
  for(let y=16;y<145;y++)for(let x=1;x<67;x++){
   const value=centres.reduce((n,[a,b,r])=>n+r*r/(8+(x-a)**2+(y-b)**2),0);
   if(value>1.9&&value<4.2||value>=4.2&&(x+y)%4===0)rect(x,y,1,1);
  }
  if(!right){rect(3,63,62,35,bg);large(p,names[s.layer],67,2,3);center('LAYER '+s.layer,91);}
  else{rect(8,70,52,22,bg);center(s.link?'FLOW':'HOLD',75,2);}
 }
 if(id==='shutter'){
  center(right?'RESERVE':'APERTURE',21);
  const target=right?5+battery*.19:[20,12,7,15][s.layer],from=right?target:[20,12,7,15][s.previous],ease=Math.min(1,s.age*2),open=from+(target-from)*(1-(1-ease)**3);
  iris(p,34,76,30,open+Math.sin(s.t*2)*.6,s.t*.17);
  if(right){large(p,String(battery)+'%',111,2,3);}
  else{large(p,names[s.layer],111,2,3);}
  line(3,39,10,39);line(3,39,3,46);line(65,39,58,39);line(65,39,65,46);
  line(3,112,10,112);line(3,112,3,105);line(65,112,58,112);line(65,112,65,105);
 }
 if(id==='metro'){
  if(!right){
   center('LAYER MAP',20);line(11,43,11,121);line(12,43,12,121);
   const travel=s.previous+(s.layer-s.previous)*Math.min(1,s.age/.8),yTrain=43+travel*24;
   for(let i=0;i<4;i++){const y=43+i*24;circle(11,y,4);rect(9,y-2,5,5,bg);text(names[i],22,y-3);if(i===s.layer){line(21,y+7,62,y+7);text('>',57,y-3);}}
   rect(7,yTrain-3,10,7);rect(10,yTrain-1,4,3,bg);text(String(s.wpm)+' WPM',15,135);
  }else{
   center('LOCAL GRID',20);box(16,33,36,23);center(String(battery)+'%',41);
   const route=[[34,57],[34,65],[13,65],[13,86],[54,86],[54,111],[34,111],[34,128]];
   poly(route,fg,false);line(13,86,13,112);circle(13,116,4);line(54,86,54,65);circle(54,61,4);
   for(let j=0;j<3;j++){const f=(s.t*.8+j*2)%7,k=Math.floor(f),a=route[k],b=route[k+1],x=a[0]+(b[0]-a[0])*(f-k),y=a[1]+(b[1]-a[1])*(f-k);rect(x-2,y-2,5,5);rect(x-1,y-1,3,3,bg);}
   if(!s.link){rect(28,82,13,9,bg);line(29,83,33,89);line(36,83,40,89);}
   rect(23,119,23,13);center(s.link?'ON':'OFF',122,1,bg);
  }
 }
 if(id==='life'){
  const seed=right?9:s.layer+2,t=right&&!s.link?9:s.t,g=life(seed)[Math.floor(t*5)%90];
  for(let y=0;y<40;y++)for(let x=0;x<22;x++)if(g[y*22+x])rect(1+x*3,18+y*3,2,2);
  rect(0,61,68,39,bg);line(3,61,64,61);line(3,99,64,99);
  if(right){large(p,s.link?'LIFE':'PAUSE',66,s.link?2:2,3);center('CELLULAR',90);}
  else{large(p,names[s.layer],66,2,3);center('LAYER '+s.layer,90);}
 }
 if(id==='warp'){
  const t=right?(s.t<9?s.t:s.t<11?9+(s.t-9)*.2:s.t-1.6):s.t;
  for(let i=0;i<64;i++){
   const angle=i*2.39996,seed=Math.sin(i*78.233)*43758.5453,z=(seed-Math.floor(seed)+t*.19)%1,r=2+z*z*100,x=34+Math.cos(angle)*r,y=77+Math.sin(angle)*r*1.9;
   const r0=Math.max(1,r-z*8);if(y>16&&y<144)line(34+Math.cos(angle)*r0,77+Math.sin(angle)*r0*1.9,x,y);
  }
  if(!right){rect(18,56,32,43,bg);center(String(s.layer),60,5);rect(7,111,54,22,bg);large(p,names[s.layer],114,2,2);}
  else{
   const verts=[[0,-25,0],[-18,19,0],[0,8,8],[18,19,0],[0,2,-7],[0,26,0]],a=Math.sin(s.t*.7)*.5;
   const projected=verts.map(([x,y,z])=>[34+x*Math.cos(a)+z*Math.sin(a),75+y+z*.45]);
   polygon(p,[projected[0],projected[1],projected[5],projected[3]],bg);
   for(const [a,b] of [[0,1],[0,3],[0,2],[1,2],[2,3],[1,5],[3,5],[2,5],[0,4],[4,5]])line(...projected[a],...projected[b]);
   if(s.link){line(31,102,31,106+Math.sin(s.t*8)*4);line(37,102,37,106+Math.cos(s.t*8)*4);}
   rect(3,117,62,17,bg);center(s.link?'CRUISE':'DRIFT',122);
  }
 }
 header(p,right,battery,s);footer(p,right,s,battery);return canvas;
}
