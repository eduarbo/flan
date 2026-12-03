// SPDX-License-Identifier: GPL-3.0-or-later
import {characters as priorCharacters,load as loadPrior,drawCharacter as drawPrior,sample,duration} from '../display-characters-r8/render.js';
import {painter} from '../display-interfaces-r1/pixels.js';
export {sample,duration};
const revised=[
 {id:'neko',art:'kitten-play',name:'Gatito negro',tag:'ACECHO / SALTITOS / COLA',color:'#766d89',idea:'Se agacha, da un saltito y juega con su propia cola. Un gatito pequeño, curioso y de ojos redondos.',action:'Jugar',credit:'Arte propuesto · image_gen',actionDuration:3.6,interactionProbe:1.05},
 {id:'otter',art:'otter-dive',name:'Nutria marina',tag:'FLOTA / BUCEA / REAPARECE',color:'#779f9d',idea:'Se mece panza arriba con su piedra, come, se gira y bucea. Deja burbujas y vuelve a asomar la cabeza.',action:'Sumergirse',credit:'Nutria conservada + nuevas poses · image_gen',actionDuration:6.2,interactionProbe:.45},
 {id:'aquarium',art:'aquarium-fish',name:'Acuario',tag:'PECES / PLANTAS / BURBUJAS',color:'#6d9e9e',idea:'Tres peces nadan entre plantas que se mecen. Al escribir, se acercan al alimento que cae desde la superficie.',action:'Alimentar',credit:'Peces · image_gen / escena animada',actionDuration:3.2,interactionProbe:.45}
];
export const characters=[...priorCharacters.map(c=>revised.find(r=>r.id===c.id)||c),revised[2]];
const sheets={};
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
async function sheet(url,columns,rows,maxW,maxH,kind,alignment='common'){
 const image=new Image();image.src=url;await image.decode();const cw=image.width/columns,ch=image.height/rows;
 if(!Number.isInteger(cw)||!Number.isInteger(ch))throw Error('Invalid sprite grid '+url);
 const raw=[],bounds=[];let x0=cw,y0=ch,x1=0,y1=0;
 for(let i=0;i<columns*rows;i++){
  const can=canvas(cw,ch),ctx=can.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,(i%columns)*cw,Math.floor(i/columns)*ch,cw,ch,0,0,cw,ch);
  const d=ctx.getImageData(0,0,cw,ch);let a=cw,b=ch,c=0,e=0;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const k=(y*cw+x)*4;
   if(d.data[k+3]>=160){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);e=Math.max(e,y);d.data[k+3]=255;}else d.data[k+3]=0;
  }
  if(c<a||e<b)throw Error('Empty pose '+url);bounds.push([a,b,c-a+1,e-b+1]);x0=Math.min(x0,a);y0=Math.min(y0,b);x1=Math.max(x1,c);y1=Math.max(y1,e);ctx.putImageData(d,0,0);raw.push(can);
 }
 const sw=alignment==='common'?x1-x0+1:Math.max(...bounds.map(b=>b[2])),sh=alignment==='common'?y1-y0+1:Math.max(...bounds.map(b=>b[3]));
 const ratio=Math.min(maxW/sw,maxH/sh),w=Math.round(sw*ratio),h=Math.round(sh*ratio);
 const frames=raw.map((can,i)=>{
  const color=canvas(w,h),ctx=color.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
  const [sx,sy,rw,rh]=alignment==='common'?[x0,y0,sw,sh]:bounds[i],dw=Math.round(rw*ratio),dh=Math.round(rh*ratio);
  ctx.drawImage(can,sx,sy,rw,rh,Math.floor((w-dw)/2),alignment==='ground'?h-dh:Math.floor((h-dh)/2),dw,dh);
  const mono=canvas(w,h),mc=mono.getContext('2d'),d=ctx.getImageData(0,0,w,h);
  for(let k=0;k<d.data.length;k+=4){if(d.data[k+3]<128){d.data[k+3]=0;continue;}const [r,g,b]=d.data.slice(k,k+3),luma=.2126*r+.7152*g+.0722*b;
   const otter=kind==='otter',stone=otter&&Math.max(r,g,b)-Math.min(r,g,b)<25&&luma<145,water=otter&&g>r*1.3&&b>r*1.3;
   const ink=luma<(kind==='cat'?58:otter?65:175)||stone||water;d.data[k]=d.data[k+1]=d.data[k+2]=ink?0:255;d.data[k+3]=255;
  }
  mc.putImageData(d,0,0);return {color,mono};
 });return {frames,w,h};
}
export async function load(){
 await loadPrior();
 const [cat,otter,dive,fish]=await Promise.all([
  sheet('./art/r9/kitten-play-sheet.png',3,2,56,58,'cat','ground'),
  sheet('./art/r8/otter-floating-sheet.png',3,2,60,76,'otter'),
  sheet('./art/r9/otter-dive-sheet.png',2,2,56,70,'otter'),
  sheet('./art/r9/aquarium-fish-sheet.png',3,2,30,22,'fish','center')
 ]);Object.assign(sheets,{cat,otter,dive,fish});
}
export function behavior(id,t,mode='demo',active=0){
 const asleep=(mode==='sleep'||mode==='demo'&&sample(t).low&&!sample(t).usb)&&!active;
 if(id==='otter'){
  if(asleep)return {phase:'rest',sheet:'otter',frame:5};
  const q=active?active+3.4:t%16;
  if(q<1.2)return {phase:'float',sheet:'otter',frame:0};
  if(q<3.4){const f=[2,3,2,3,4,4][Math.min(5,Math.floor((q-1.2)*6/2.2))];return {phase:f===4?'eat':f===2?'lift':'strike',sheet:'otter',frame:f};}
  if(q<4.2)return {phase:'roll',sheet:'dive',frame:0};
  if(q<5.4)return {phase:'dive',sheet:'dive',frame:1,depth:(q-4.2)/1.2};
  if(q<6.6)return {phase:'submerged',frame:-1};
  if(q<7.3)return {phase:'surface',sheet:'dive',frame:2};
  if(q<8.2)return {phase:'groom',sheet:'dive',frame:3};
  return {phase:'float',sheet:'otter',frame:0};
 }
 if(id==='aquarium')return {phase:active||mode==='action'||mode==='demo'&&t%8>3&&t%8<5?'feed':asleep?'rest':'swim',frame:Math.floor((active||t)*(asleep?2:6))%3,age:active||t%4};
 if(asleep)return {phase:'sleep',frame:5,jump:0};
 const q=active||t%6;
 if(mode==='idle'&&!active)return {phase:q>4.6?'roll':'watch',frame:q>4.6?4:0,jump:0};
 if(q<.7)return {phase:'watch',frame:0,jump:0};
 if(q<1.2)return {phase:'bow',frame:1,jump:0};
 if(q<1.8)return {phase:'pounce',frame:2,jump:Math.round(Math.sin((q-1.2)/.6*Math.PI)*12)};
 if(q<2.1)return {phase:'land',frame:3,jump:0};
 if(q<3.4)return {phase:'roll',frame:4,jump:0};
 return {phase:'watch',frame:0,jump:0};
}
function pixel(ctx,x,y,w=1,h=1){ctx.fillRect(Math.round(x),Math.round(y),w,h);}
function line(ctx,x0,y0,x1,y1){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;let e=dx+dy;for(;;){pixel(ctx,x0,y0);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}}
function ring(ctx,x,y){pixel(ctx,x+1,y,2);pixel(ctx,x,y+1,1,2);pixel(ctx,x+3,y+1,1,2);pixel(ctx,x+1,y+3,2);}
function water(ctx,t,mono){
 ctx.fillStyle=mono?'#000':'#80b8b3';
 for(const [x,y]of [[3,13],[57,25],[3,49],[54,72]]){const drift=Math.round(Math.sin(t*1.6+y)*2);pixel(ctx,x+drift,y,5);pixel(ctx,x+2+drift,y+2,4);}
}
function sprite(ctx,key,frame,x,y,mono,flip=false){const s=sheets[key];ctx.save();if(flip){ctx.translate(x+s.w,y);ctx.scale(-1,1);ctx.drawImage(s.frames[frame][mono?'mono':'color'],0,0);}else ctx.drawImage(s.frames[frame][mono?'mono':'color'],x,y);ctx.restore();}
function otterScene(ctx,t,b,mono){
 water(ctx,t,mono);let visible=b.phase!=='submerged';
 if(b.sheet==='otter'){const s=sheets.otter,x=Math.floor((68-s.w)/2)+Math.round(Math.sin(t*.9)*2),y=5+Math.round(Math.sin(t*1.8)*2);sprite(ctx,'otter',b.frame,x,y,mono);}
 else if(b.sheet==='dive'){
  const s=sheets.dive,x=Math.floor((68-s.w)/2),y=b.phase==='dive'?12+Math.round(b.depth*58):12;
  ctx.save();if(b.phase==='dive'){ctx.beginPath();ctx.rect(0,0,68,67);ctx.clip();visible=y<67;}sprite(ctx,'dive',b.frame,x,y,mono);ctx.restore();
 }
 if(['dive','submerged','surface','groom'].includes(b.phase)){
  ctx.fillStyle=mono?'#000':'#397e80';pixel(ctx,19,67,11);pixel(ctx,35,67,13);pixel(ctx,23,70,21);
  for(let i=0;i<4;i++){const age=(t*.65+i*.27)%1,x=27+Math.round(Math.sin(i*2+t)*8),y=64-Math.round(age*28);ring(ctx,x,y);}
 }return visible;
}
function aquariumScene(ctx,t,b,mono){
 const clock=b.phase==='rest'?t*.25:t;ctx.fillStyle=mono?'#000':'#407e6d';
 for(const [root,height,seed]of [[5,28,0],[11,19,1],[61,38,2],[55,23,3]]){
  const tip=root+Math.round(Math.sin(clock*1.2+seed)*3);line(ctx,root,81,tip,81-height);
  for(let j=5;j<height;j+=6){const x=root+(tip-root)*j/height,y=81-j;line(ctx,x,y,x+(j%12?4:-4),y-5);}
 }
 ctx.fillStyle=mono?'#000':'#b9aa89';pixel(ctx,0,83,68);for(let i=0;i<15;i++)pixel(ctx,(i*17)%68,85+(i%2),2);
 const actors=[];
 for(let i=0;i<3;i++){
  const phase=clock*.7+i*2.2,feeding=b.phase==='feed',x=Math.round(feeding?19+(i-1)*11:19+Math.sin(phase)*15),y=Math.round(feeding?15+i*19+Math.sin(clock*2+i)*2:13+i*21+Math.sin(clock+i)*3);
  const right=Math.cos(phase)>0,keyframe=(i===0?0:3)+((b.frame+i)%3);sprite(ctx,'fish',keyframe,x,y,mono,i===0?!right:right);actors.push({x,y,w:sheets.fish.w,h:sheets.fish.h});
 }
 ctx.fillStyle=mono?'#000':'#73b8cb';for(let i=0;i<5;i++){const x=3+(i*13)%61,y=78-((clock*9+i*17)%66);ring(ctx,x,y);}
 if(b.phase==='feed'){ctx.fillStyle=mono?'#000':'#cb8c32';for(let i=0;i<5;i++)pixel(ctx,27+i*3,7+((b.age*14+i*6)%38),2,2);}
 return actors;
}
export function drawCharacter(target,id,t,{mono=false,mode='demo',active=0}={}){
 if(!revised.some(c=>c.id===id))return drawPrior(target,id,t,{mono,mode,active});
 const ctx=target.getContext('2d'),b=behavior(id,t,mode,active);ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,68,88);ctx.fillStyle=mono?'#fff':id==='neko'?'#fff':id==='otter'?'#eff9f6':'#eaf6f9';ctx.fillRect(0,0,68,88);
 let animalVisible=true,actors=[];
 if(id==='neko'){const s=sheets.cat,x=Math.floor((68-s.w)/2)+(b.phase==='pounce'?Math.round(Math.sin((active||t%6)*3)*2):0),y=82-s.h-b.jump;sprite(ctx,'cat',b.frame,x,y,mono);actors=[{x,y,w:s.w,h:s.h}];}
 else if(id==='otter')animalVisible=otterScene(ctx,active?active+3.4:t,b,mono);
 else actors=aquariumScene(ctx,active?active:t,b,mono);
 return {pose:b.phase,frame:b.frame,x:0,y:0,w:68,h:88,scale:1,animalVisible,actors,sourceKind:'native scene with generated sprites'};
}
const scene=canvas(68,88);
export function drawPanel(target,id,side,t,{mode='demo',active=0}={}){
 const s=sample(t),right=side==='right',p=painter(target,true),battery=s.low?(right?5:8):(right?82:76);
 drawCharacter(scene,id,t,{mono:true,mode:right?(s.low&&!s.usb?'sleep':'idle'):mode,active:right?0:active});p.c.drawImage(scene,0,26);
 p.text(right?'R':'L',3,3);p.text(String(battery)+'%',43,3);p.line(2,13,65,13);
 p.center(right?(s.link?'LINK OK':'NO LINK'):s.usb?'USB':s.link?'BT '+s.profile:'BT OFF',18);
 if(right){p.center('LOCAL CELL',117);p.center(s.usb?'CHARGING':s.low?'LOW CELL':'STAND BY',132);}
 else{p.center(String(s.wpm)+' WPM',117);p.center(['BASE','NUM','SYM','SET'][s.layer],131,2);}
 p.line(2,148,65,148);p.center(s.low?'LOW CELL':s.usb?'USB POWER':right?'FLAN / R':'FLAN / L',152);return target;
}
