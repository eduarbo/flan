// SPDX-License-Identifier: GPL-3.0-or-later
// Original one-bit character drawings; Bongo Cat is a visual inspiration, not an imported sprite.
import {painter} from '../display-interfaces-r1/pixels.js';
import {sample,duration} from '../display-interfaces-r2/motion.js';
import {polygon} from '../display-interfaces-r3/motion.js';
export {sample,duration};
export const concepts=[
 {id:'bongo',name:'Bongo Cat',tag:'PATITAS / PERCUSIÓN',color:'#a37e88',idea:'Patitas alternadas sobre los bongos. Su compañero parpadea, se adormece y recibe un pescadito al cargar.'},
 {id:'dino',name:'Dino',tag:'CARRERA / PIXEL ARCADE',color:'#7c8c68',idea:'Un pequeño dinosaurio corre y salta cactus. A la derecha, otro descansa y celebra cuando llega energía.'},
 {id:'flanito',name:'Flanito',tag:'MASCOTA / CARAMELO',color:'#b67b45',idea:'Un flan que baila y tiembla al escribir. Con USB recibe gotas de caramelo; con poca batería se queda dormidito.'},
 {id:'frog',name:'Rana Zen',tag:'ESTANQUE / PAUSA',color:'#718c62',idea:'Una rana infla los cachetes, parpadea y hace ondas en el agua. Al cargar, atrapa una mosquita.'},
 {id:'robot',name:'Robotito',tag:'COMPAÑERO / HOJALATA',color:'#6e8f9c',idea:'Un robot diminuto teclea contigo. Su compañero conecta un cable para cargar y baja los párpados al agotarse.'},
 {id:'aquarium',name:'Acuario',tag:'PECERA / BURBUJAS',color:'#728f9d',idea:'Peces, plantas y burbujas. La pecera derecha expresa la reserva de energía y burbujea más al conectar USB.'}
];
const names=['BASE','NUM','SYM','SET'];
function ellipse(p,cx,cy,rx,ry,fill=p.fg,outline=null){
 if(fill)for(let y=-Math.ceil(ry);y<=Math.ceil(ry);y++){const r=rx*Math.sqrt(Math.max(0,1-y*y/(ry*ry)));p.rect(cx-r,cy+y,Math.floor(r*2)+1,1,fill);}
 if(outline)for(let a=0;a<Math.PI*2;a+=.025)p.rect(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,1,1,outline);
}
function heart(p,x,y,scale=1){['01010','11111','11111','01110','00100'].forEach((r,j)=>[...r].forEach((b,i)=>{if(b==='1')p.rect(x+i*scale,y+j*scale,scale,scale);}));}
function face(p,x,y,{blink=false,tired=false,happy=false,space=9,col=p.fg}={}){
 if(blink||tired){p.line(x-space-2,y,x-space+2,y,col);p.line(x+space-2,y,x+space+2,y,col);}
 else if(happy){p.poly([[x-space-2,y+1],[x-space,y-1],[x-space+2,y+1]],col,false);p.poly([[x+space-2,y+1],[x+space,y-1],[x+space+2,y+1]],col,false);}
 else{p.rect(x-space-1,y-1,3,4,col);p.rect(x+space-1,y-1,3,4,col);}
 p.poly([[x-4,y+8],[x-2,y+10],[x,y+8],[x+2,y+10],[x+4,y+8]],col,false);
}
function cat(p,x,y,s,t,{right=false}={}){
 const points=[[x-25,y+3],[x-24,y-17],[x-12,y-11],[x-3,y-13],[x+11,y-11],[x+24,y-19],[x+25,y+3],[x+22,y+14],[x+12,y+22],[x-10,y+22],[x-21,y+16]];
 polygon(p,points,p.bg);p.poly(points);p.line(x-20,y-12,x-16,y-8);p.line(x+20,y-13,x+16,y-9);
 face(p,x,y+1,{blink:t%3.1>2.8,tired:s.low&&!s.usb,happy:s.usb,space:10});
 for(const side of [-1,1]){p.line(x+side*17,y+8,x+side*23,y+7);p.line(x+side*17,y+11,x+side*22,y+12);}
 if(right){ellipse(p,x,y+32,22,11,p.bg,p.fg);p.circle(x+21,y+29,6);p.line(x+21,y+35,x+12,y+37);}
}
function fish(p,x,y,dir=1){
 polygon(p,[[x-dir*10,y],[x-dir*19,y-7],[x-dir*19,y+7]]);ellipse(p,x,y,12,8);ellipse(p,x+dir*6,y-2,2,2,p.bg);p.rect(x+dir*11,y+3,2,1,p.bg);p.line(x-2*dir,y-2,x-5*dir,y+4,p.bg);
}
const dinoBody=[
 '        ####### ', '       #########','       #####o###','       #########','       #########','       ####     ',
 '      #######   ','#    ########   ','##  #########   ','############    ',' ##########     ','  ########      ','   ######       ','    #####       '
];
function dino(p,x,y,t,{tired=false,happy=false}={}){
 dinoBody.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='#')p.rect(x+i*2,y+j*2,2,2);if(v==='o')p.rect(x+i*2,y+j*2,2,2,p.bg);}));
 const step=tired?0:Math.floor(t*6)%2;
 p.rect(x+8,y+27,3,step?4:7);p.rect(x+8,y+(step?30:33),7,2);
 p.rect(x+17,y+27,3,step?7:4);p.rect(x+17,y+(step?33:30),6,2);
 if(tired)p.line(x+24,y+4,x+28,y+4,p.bg);
 if(happy)heart(p,x+20,y-13);
}
function flan(p,x,y,t,s){
 const lean=(s.low&&!s.usb?1:3)*Math.sin(t*5),points=[[x-14+lean,y],[x+14+lean,y],[x+23,y+34],[x+19,y+40],[x-19,y+40],[x-23,y+34]];
 polygon(p,points,p.bg);p.poly(points);ellipse(p,x+lean,y,15,4,p.fg);for(let i=0;i<4;i++)p.rect(x-12+i*8+lean,y+1,3,5+(i%2)*3);
 face(p,x+lean*.5,y+17,{blink:t%3.8>3.5,tired:s.low&&!s.usb,happy:s.usb,space:8});
 p.poly([[x-21,y+23],[x-28,y+19+Math.sin(t*4)*3],[x-30,y+23]],p.fg,false);p.poly([[x+21,y+23],[x+28,y+19-Math.sin(t*4)*3],[x+30,y+23]],p.fg,false);
 p.line(x-10,y+41,x-14,y+45);p.line(x+10,y+41,x+14,y+45);p.line(x-14,y+45,x-18,y+45);p.line(x+14,y+45,x+18,y+45);
}
function footer(p,right,s,word){
 if(!right)p.center(String(s.wpm)+' WPM',116);
 p.rect(0,128,68,17,p.bg);p.center(right?word:names[s.layer],129,2);
 if(s.low){p.rect(0,129,68,15,p.fg);p.center(s.usb?'USB POWER':'LOW CELL',133,1,p.bg);}
 p.rect(0,146,68,14,p.bg);p.line(2,146,65,146);p.center(right?(s.link?'LINK OK':'NO LINK'):(s.usb?'USB':s.link?'BT '+s.profile:'BT OFF'),151);
}
export function draw(canvas,id,side,time){
 const s=sample(time),right=side==='right',battery=s.low?(right?5:8):(right?82:76),p=painter(canvas,['bongo','flanito'].includes(id)),{fg,bg,rect,text,center,line,poly,circle,box}=p;
 const t=s.t,blink=t%3.1>2.8;let word='IDLE';
 if(id==='bongo'){
  if(!right){
   for(const x of [18,50]){rect(x-12,95,25,17,bg);box(x-12,95,25,17);ellipse(p,x,95,12,4,bg,fg);line(x-7,101,x-7,109);line(x+7,101,x+7,109);}
   cat(p,34,53,s,t);
   const beat=Math.floor(t*4)%2;
   for(const [j,x] of [18,50].entries()){const y=s.low&&!s.usb?91:(beat===j?95:83);line(j?44:24,74,x,y);ellipse(p,x,y,8,4,bg,fg);if(beat===j&&!s.low){line(x-11,86,x-13,82);line(x+11,86,x+13,82);}}
   if(s.usb)heart(p,31,23);
  }else{
   cat(p,34,64,s,t,{right:true});
   if(s.usb){fish(p,35,108,1);heart(p,32,25);word='YUM';}
   else{word=s.low?'NAP':s.link?'PURR':'WAIT';if(s.low||t%4>2.6){text('Z',48,28);text('Z',56,20);}else ellipse(p,24,100,7,3,bg,fg);}
  }
 }
 if(id==='dino'){
  if(!right){
   const phase=(t*24)%96,jump=phase>30&&phase<65?Math.sin((phase-30)/35*Math.PI)*23:0;
   dino(p,9,72-jump,t,{tired:s.low&&!s.usb,happy:s.usb});
   const x=70-phase;rect(x,91,4,17);line(x-5,96,x,96);line(x-5,96,x-5,90);line(x+8,100,x+4,100);line(x+8,100,x+8,94);
   line(2,109,65,109);for(let i=0;i<5;i++)rect((i*19-t*15+160)%68,112,4,1);
  }else{
   const bounce=s.usb?Math.abs(Math.sin(t*4))*7:0;dino(p,13,71-bounce,s.low?0:t*.35,{tired:s.low&&!s.usb,happy:s.usb});line(5,110,63,110);word=s.usb?'YAY':s.low?'NAP':s.link?'HI':'WAIT';
   if(blink)rect(39,75-bounce,2,1,fg);
  }
 }
 if(id==='flanito'){
  ellipse(p,34,105,29,5,bg,fg);flan(p,34,55+Math.sin(t*3)*(s.low&&!s.usb?0:2),right?t*.7:t,s);
  if(s.usb){for(let i=0;i<3;i++){const yy=22+(t*16+i*9)%28;ellipse(p,22+i*12,yy,2,3,fg);}}
  else if(!right&&s.age<.7&&s.layer!==s.previous){text('!',9,33);text('!',53,33);}
  else if(s.low){text('Z',52,36);}
  word=s.usb?'YUM':s.low?'NAP':'JIG';
 }
 if(id==='frog'){
  const puff=(s.low&&!s.usb)?0:Math.max(0,Math.sin(t*(right?2:4))),cy=75-puff;
  ellipse(p,34,105,29,6,null,fg);line(35,105,56,109);line(34,105,57,102);
  ellipse(p,34,cy,22+puff*2,17);ellipse(p,22,53,8,9);ellipse(p,46,53,8,9);
  for(const x of [22,46]){if(blink||s.low&&!s.usb)line(x-4,53,x+4,53,bg);else ellipse(p,x+Math.sin(t)*1.5,53,3,4,bg);}
  poly([[25,cy+2],[29,cy+5],[39,cy+5],[43,cy+2]],bg,false);
  ellipse(p,17,94,10,4);ellipse(p,51,94,10,4);ellipse(p,12,84,5,4);ellipse(p,56,84,5,4);
  const fx=34+Math.sin(t*1.6)*22,fy=29+Math.cos(t)*5;rect(fx,fy,2,2);line(fx-2,fy-2,fx,fy);line(fx+3,fy-2,fx+1,fy);
  if(s.usb&&t%1.6<.3)line(34,cy+5,fx,fy);
  for(let i=0;i<3;i++){const r=12+(t*7+i*11)%24;ellipse(p,34,109,r,Math.max(1,r/9),null,fg);}
  word=s.usb?'NOM':s.low?'ZZZ':'ZEN';
 }
 if(id==='robot'){
  const sag=s.low&&!s.usb?4:0;line(34,43+sag,34,30+sag);ellipse(p,34,28+sag,3,3);if(Math.floor(t*3)%2)rect(33,27+sag,2,2,bg);
  rect(14,44+sag,40,30);rect(10,52+sag,4,13);rect(54,52+sag,4,13);
  for(const x of [22,40]){if(blink||s.low&&!s.usb)rect(x-2,58+sag,9,2,bg);else{rect(x-2,51+sag,9,11,bg);rect(x+1,52+sag,2,3);}}
  if(s.usb)poly([[28,66+sag],[31,69+sag],[38,69+sag],[41,66+sag]],bg,false);else rect(29,68+sag,11,2,bg);
  box(23,79,23,19);line(34,74+sag,34,78);heart(p,30,84);rect(23,99,6,6);rect(40,99,6,6);rect(20,104,10,3);rect(39,104,10,3);
  if(!right){const beat=Math.floor(t*4)%2;poly([[23,81],[11,89],[17,98+beat*3]],fg,false);poly([[45,81],[56,89],[50,101-beat*3]],fg,false);rect(14,96+beat*3,6,4);rect(47,99-beat*3,6,4);box(5,108,58,6);for(let i=0;i<8;i++)rect(9+i*7,110,3,1);}
  else{poly([[23,81],[13,87],[13,100]],fg,false);poly([[45,81],[59,88],[59,106]],fg,false);if(s.usb){box(55,105,9,6);line(57,111,57,114);line(62,111,62,114);rect(58,89+(t*10)%14,3,3);}word=s.usb?'PLUG':s.low?'ZZZ':s.link?'BEEP':'WAIT';}
 }
 if(id==='aquarium'){
  const water=right?34+(100-battery)*.5:38;box(3,28,62,83);
  p.c.save();p.c.beginPath();p.c.rect(5,30,58,79);p.c.clip();
  for(let x=5;x<63;x++)rect(x,water+Math.sin(x*.3+t*2)*1.2,1,1);
  for(const x of [10,56]){let previous=[x,108];for(let y=106;y>84;y-=2){const next=[x+Math.sin(y*.3+t)*3,y];line(...previous,...next);previous=next;}}
  const cx=34+Math.sin(t*(right?.6:1.1))*9,cy=Math.max(water+11,76+Math.sin(t*1.4)*5),dir=Math.cos(t*(right?.6:1.1))>=0?1:-1;fish(p,cx,cy,dir);
  for(let i=0;i<(s.usb?6:3);i++){const yy=106-((t*(s.usb?18:9)+i*17)%(104-water));ellipse(p,13+(i*19)%43,yy,1+(i%2),2,null,fg);}
  p.c.restore();word=s.usb?'BUBB':s.low?'NAP':'SWIM';
 }
 rect(0,0,68,14,bg);text(right?'R':'L',3,3);text((s.usb?'+':' ')+String(battery).padStart(2,'0')+'%',42,3);line(2,13,65,13);
 footer(p,right,s,word);return canvas;
}
