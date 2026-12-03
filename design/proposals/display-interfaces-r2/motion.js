// SPDX-License-Identifier: GPL-3.0-or-later
// Animated interface studies. No code here runs the firmware widgets.
import {painter,glyphs} from '../display-interfaces-r1/pixels.js';
export const duration=16;
export const concepts=[
 {id:'magi',name:'MAGI',tag:'EVANGELION / CENTRO DE CONTROL',color:'#9b654d',idea:'Compuertas, diagnósticos y una jerarquía de emergencia. La capa entra como un nuevo modo de operación.'},
 {id:'field',name:'Campo AT',tag:'GEOMETRÍA / ENERGÍA CONTENIDA',color:'#9e7f43',idea:'Octágonos que se expanden al escribir. El enlace de la derecha sostiene un campo que colapsa al desconectarse.'},
 {id:'datafall',name:'Datafall',tag:'CYBERPUNK / FLUJO DE DATOS',color:'#547b65',idea:'La capa emerge de una lluvia de caracteres. Datos ornamentales alrededor de información que permanece legible.'},
 {id:'reel',name:'Reel',tag:'AUDIO PORTÁTIL / MECÁNICA',color:'#a56b4c',idea:'Carretes, contador segmentado y medidor de escritura. La derecha se detiene cuando pierde el enlace.'},
 {id:'topo',name:'Topografía',tag:'ARTE GENERATIVO / CAMPO VIVO',color:'#7b7898',idea:'Curvas de nivel en movimiento, como una pequeña superficie viva. Las capas se leen sobre una ventana despejada.'},
 {id:'flap',name:'Split-flap',tag:'SEÑALÉTICA / TIPOGRAFÍA CINÉTICA',color:'#6f7781',idea:'Letras enormes que se pliegan al cambiar de capa. A la derecha, batería y enlace como un tablero de estación.'}
];
const segments=[0,3,5,7,9,11,13,16],labels=['Escribiendo · Base','Capa Números','Capa Símbolos','Ajustes · perfil Bluetooth 2','Conexión perdida','Batería baja','USB conectado · cargando'];
export function sample(time){
 const t=((time%duration)+duration)%duration,i=segments.findIndex((v,j)=>j<7&&t>=v&&t<segments[j+1]);
 return {t,i,age:t-segments[i],label:labels[i],layer:[0,1,2,3,0,0,0][i],previous:[0,0,1,2,3,0,0][i],link:i!==4,low:i>=5,usb:i===6,profile:i>=3?2:1,wpm:Math.round(54+14*Math.sin(t*1.9)+8*Math.sin(t*5.1))};
}
const names=['BASE','NUM','SYM','SET'];
function stretch(p,str,x,y,sx,sy,col=p.fg){
 [...str].forEach((ch,i)=>(glyphs[ch]||glyphs[' ']).split('/').forEach((row,j)=>[...row].forEach((v,k)=>{if(v==='1')p.rect(x+(i*6+k)*sx,y+j*sy,sx,sy,col);})));}
function tall(p,str,y,sx=2,sy=3,col=p.fg){stretch(p,str,Math.floor((68-(str.length*6-1)*sx)/2),y,sx,sy,col);}
function rails(p,t,y,h=5){for(let yy=y;yy<y+h;yy++)for(let x=0;x<68;x++)if((x+yy+Math.floor(t*8))%10<4)p.rect(x,yy,1,1);}
function octagon(p,x,y,r,col=p.fg,turn=0){p.poly(Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4+turn;return[x+Math.cos(a)*r,y+Math.sin(a)*r];}),col);}
function seven(p,str,x,y,w=24,h=40){
 const keys={'0':'ab cdef'.replaceAll(' ',''),'1':'bc','2':'abged','3':'abgcd','4':'fgbc','5':'afgcd','6':'afgecd','7':'abc','8':'abcdefg','9':'abfgcd'};
 [...str].forEach((v,i)=>{const xx=x+i*(w+4),th=3,half=Math.floor(h/2);for(const k of keys[v]||''){
  if(k==='a')p.rect(xx+th,y,w-2*th,th);if(k==='g')p.rect(xx+th,y+half-th/2,w-2*th,th);if(k==='d')p.rect(xx+th,y+h-th,w-2*th,th);
  if(k==='f')p.rect(xx,y+th,th,half-th*1.5);if(k==='b')p.rect(xx+w-th,y+th,th,half-th*1.5);
  if(k==='e')p.rect(xx,y+half+th/2,th,half-th*1.5);if(k==='c')p.rect(xx+w-th,y+half+th/2,th,half-th*1.5);
 }});
}
function header(p,right,battery,s){p.rect(0,0,68,13,p.bg);p.text(right?'R':'L',3,3);p.text((s.usb?'+':' ')+String(battery).padStart(2,'0')+'%',42,3);p.line(2,13,65,13);}
function footer(p,right,s){p.rect(0,146,68,14,p.bg);p.line(2,146,65,146);p.center(right?(s.link?'LINK OK':'NO LINK'):(s.usb?'USB':s.link?'BT '+s.profile:'BT OFF'),151);}
function lowFlag(p,battery,s){
 p.rect(0,103,68,42,p.bg);rails(p,s.t,103,4);p.center(s.usb?'CHARGING':'CELL LOW',114);p.center(String(battery).padStart(2,'0')+'%',127,2);
}
export function draw(canvas,id,side,time){
 const s=sample(time),right=side==='right',battery=s.low?(right?5:8):(right?82:76),p=painter(canvas,id==='reel'||id==='topo');
 const {fg,bg,rect,text,center,line,poly,circle,box,bar}=p;
 if(id==='magi'){
  header(p,right,battery,s);
  if(!right){
   center('FLAN/MAGI',19);line(3,30,64,30);
   // Opening shutter reveals a new operating mode.
   const lift=s.age<.5&&s.layer!==s.previous?Math.round((.5-s.age)*26):0;
   p.c.save();p.c.beginPath();p.c.rect(0,35,68,34);p.c.clip();
   tall(p,names[s.layer],38+lift,2,4);p.c.restore();text('MODE',4,73);text('0'+s.layer,31,71,3);
   poly([[2,34],[58,34],[65,41],[65,100],[9,100],[2,93]]);
   rails(p,s.t,104,5);text('WPM',3,116);text(String(s.wpm),31,115,3);
   for(let i=0;i<8;i++)rect(4+i*8,140,5,2,i<=Math.round(s.wpm/10)?fg:bg);
  }else{
   center('LOCAL',19);
   const nodes=[{y:49,name:'LINK',value:s.link?'OK':'LOST'},{y:88,name:'CELL',value:String(battery)+'%'},{y:127,name:'PWR',value:s.usb?'USB':'BAT'}];
   for(let i=0;i<3;i++){const n=nodes[i];poly([[11,n.y-15],[57,n.y-15],[65,n.y],[57,n.y+15],[11,n.y+15],[3,n.y]]);center(n.name,n.y-9);center(n.value,n.y+3);if(i<2)line(34,n.y+15,34,n.y+24);}
   const scan=Math.floor(s.t*17)%113;rect(1,30+scan,2,4);rect(65,30+scan,2,4);
  }
  if(s.low&&!right)lowFlag(p,battery,s);
  footer(p,right,s);
 }
 if(id==='field'){
  // Right-side motion uses its own link state and decorative clock only.
  const t=right&&!s.link?9:s.t,collapse=right&&!s.link?Math.max(.12,1-s.age*1.6):1;
  for(let i=0;i<6;i++){const radius=(10+(i*12+t*17)%75)*collapse;octagon(p,34,77,radius);}
  for(let y=19;y<143;y+=4){rect(0,y,2,1);rect(66,y,2,1);}
  rect(13,53,42,59,bg);box(13,53,42,59);
  if(right){tall(p,s.link?'AT':'--',60,3,4);center(s.link?'HOLD':'LOST',92);}
  else{center(String(s.layer),60,5);center('LAYER',101);}
  rect(4,118,60,24,bg);center(right?'FIELD':names[s.layer],121,2);
  header(p,right,battery,s);footer(p,right,s);
  if(s.low)lowFlag(p,battery,s);
 }
 if(id==='datafall'){
  for(let col=0;col<10;col++){
   const head=((s.t*(10+(col*13)%19)+col*23)%180)-15;
   for(let k=0;k<10;k++){const y=Math.floor(head-k*10);if(y<16||y>143)continue;const char='01ABCD2345EF6789'[(col*7+k*3+Math.floor(s.t*3))%16];
    if(k<4||((col+k+Math.floor(s.t*2))%3===0))text(char,4+col*6,y);
   }
  }
  rect(2,56,64,51,bg);line(2,56,65,56);line(2,106,65,106);
  if(right){tall(p,s.link?'LINK':'LOST',61,2,4);center(s.link?'ESTABLISHED':'SEARCHING',94);}
  else{tall(p,names[s.layer],61,2,4);center('LAYER / '+s.layer,94);}
  header(p,right,battery,s);footer(p,right,s);
  if(s.low)lowFlag(p,battery,s);
 }
 if(id==='reel'){
  header(p,right,battery,s);
  if(!right){
   center('WRITE RATE',21);seven(p,String(s.wpm).padStart(2,'0'),8,35,24,40);center('WPM',82);
   for(let i=0;i<9;i++){const h=Math.round(8+Math.abs(Math.sin(s.t*3-i*.7))*21);for(let y=0;y<h;y+=4)rect(4+i*7,116-y,4,2);}
   rect(0,124,68,19);center(names[s.layer],127,2,bg);
  }else{
   center('TRANSPORT',21);box(4,33,60,104);line(10,58,10,111);line(58,58,58,111);
   const t=s.link?s.t:9;
   for(const [j,y] of [58,110].entries()){
    circle(34,y,22);circle(34,y,18);circle(34,y,5);
    for(let i=0;i<3;i++){const a=t*(j?-1:1)*1.3+i*Math.PI*2/3;for(let d=7;d<15;d++)line(34+Math.cos(a-.12)*d,y+Math.sin(a-.12)*d,34+Math.cos(a+.12)*d,y+Math.sin(a+.12)*d);}
   }
   text(s.link?'>':'!',30,81);
  }
  if(s.low)lowFlag(p,battery,s);footer(p,right,s);
 }
 if(id==='topo'){
  const shift=s.t*.36+(right?1.4:0);
  for(let y=16;y<145;y++)for(let x=0;x<68;x++){
   const xx=x-34-10*Math.sin(shift),yy=(y-80)*.72-8*Math.cos(shift*.7);
   const field=Math.sqrt(xx*xx+yy*yy)+7*Math.sin(x*.11+shift)+5*Math.cos(y*.09-shift);
   if(((field-shift*9)%10+10)%10<1.3)rect(x,y,1,1);
  }
  if(!right){rect(4,54,60,54,bg);box(4,54,60,54);tall(p,names[s.layer],61,2,4);center('LAYER '+s.layer,94);}
  else{rect(8,66,52,26,bg);box(8,66,52,26);center(s.link?'LINK OK':'NO LINK',75);}
  if(s.low)lowFlag(p,battery,s);header(p,right,battery,s);footer(p,right,s);
 }
 if(id==='flap'){
  header(p,right,battery,s);
  if(!right){
   const word=names[s.layer],previous=names[s.previous],row=30;
   for(let i=0;i<4;i++){
    const y=18+i*row,delay=i*.06,age=s.age-delay,flipping=age>=0&&age<.58&&s.layer!==s.previous;
    const progress=Math.min(1,Math.max(0,age/.58));
    const ch=(flipping&&progress<.5?previous:word)[i]||' ';
    const sy=flipping?Math.max(.15,Math.abs(Math.cos(progress*Math.PI))*3.7):3.7;
    box(6,y,56,29);stretch(p,ch,19,y+Math.round((28-7*sy)/2),6,sy);line(7,y+14,60,y+14,bg);rect(3,y+12,3,4);rect(62,y+12,3,4);
   }
  }else{
   center('POWER',22);seven(p,String(battery).padStart(2,'0'),8,36,24,49);center('%',91);
   box(5,108,58,30);center(s.link?'LINK':'LINK',113);center(s.link?'ONLINE':'OFFLINE',126);
   if(s.usb)rails(p,s.t,94,5);
  }
  if(s.low&&!right)lowFlag(p,battery,s);footer(p,right,s);
 }
 return canvas;
}
