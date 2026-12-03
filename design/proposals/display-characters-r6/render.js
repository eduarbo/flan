// SPDX-License-Identifier: GPL-3.0-or-later
import {painter} from '../display-interfaces-r1/pixels.js';
import {sample,duration} from '../display-interfaces-r2/motion.js';
import {removePaperBackground} from '../display-theme.js';
export {sample,duration};
const base='./vendor/pixel-frog/PixelAdventure/';
export const characters=[
 {id:'neko',name:'Neko',tag:'EL GATITO DEL ESCRITORIO',color:'#8c8278',idea:'Corre, se acicala, bosteza y se hace bolita para dormir.',action:'Despertar',credit:'Juan Gotoh · oneko',w:32,h:32,scale:2},
 {id:'luna',name:'Luna',tag:'TU PERRITA DE TECLADO',color:'#b88c63',idea:'Camina, corre, salta y ladra. La mascota clásica de los teclados QMK.',action:'Saltar',credit:'HellSingCoder · comunidad QMK',w:32,h:24,scale:2},
 {id:'frog',name:'Ninja Frog',tag:'PEQUEÑO NINJA / GRAN SALTO',color:'#7e9450',idea:'Se prepara, corre y gira en el aire al saltar.',action:'Salto doble',credit:'Pixel Frog · Pixel Adventure',w:32,h:32,scale:2,folder:'Main Characters/Ninja Frog',sheets:{idle:'Idle (32x32)',run:'Run (32x32)',action:'Double Jump (32x32)'}},
 {id:'ghost',name:'Fantasma',tag:'AHORA ESTÁ / AHORA NO',color:'#70a0ad',idea:'Flota y cambia de expresión; aparece y desaparece con cada acción.',action:'Desaparecer',credit:'Pixel Frog · Pixel Adventure',w:44,h:30,scale:1,folder:'Enemies/Ghost',sheets:{idle:'Idle (44x30)',run:'Idle (44x30)',action:'Desappear (44x30)',appear:'Appear (44x30)'}},
 {id:'bunny',name:'Conejito',tag:'OREJAS INQUIETAS',color:'#b8849f',idea:'Mueve las orejas, corre y salta con un impulso de las patas.',action:'Saltar',credit:'Pixel Frog · Pixel Adventure',w:34,h:44,scale:2,folder:'Enemies/Bunny',sheets:{idle:'Idle (34x44)',run:'Run (34x44)',action:'Jump'}},
 {id:'mushroom',name:'Champiñón',tag:'EL MÁS PEQUEÑO DEL BOSQUE',color:'#bc7969',idea:'Un hongo con patitas que respira, pestañea y sale corriendo.',action:'Correr',credit:'Pixel Frog · Pixel Adventure',w:32,h:32,scale:2,folder:'Enemies/Mushroom',sheets:{idle:'Idle (32x32)',run:'Run (32x32)',action:'Run (32x32)'}}
];
const images={},luna={},nekoSets={idle:[[3,3]],alert:[[7,3]],groom:[[5,0],[6,0],[7,0]],tired:[[3,2]],sleep:[[2,0],[2,1]],run:[[3,0],[3,1]],west:[[4,2],[4,3]]};
async function image(url){const img=new Image();img.src=url;await img.decode();return img;}
export async function load(){
 const data=await fetch('./luna.json').then(r=>{if(!r.ok)throw Error('Luna data missing');return r.json();});
 for(const [pose,frames] of Object.entries(data))luna[pose]=frames.map(bytes=>{
  const c=document.createElement('canvas');c.width=32;c.height=24;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,32,24);ctx.fillStyle='#000';
  bytes.forEach((byte,i)=>{for(let b=0;b<8;b++)if(byte&(1<<b))ctx.fillRect(i%32,Math.floor(i/32)*8+b,1,1);});return c;
 });
 images.neko=await image('./vendor/oneko/oneko.gif');
 await Promise.all(characters.filter(c=>c.sheets).flatMap(c=>Object.entries(c.sheets).map(async([state,file])=>{
  const img=await image(base+c.folder+'/'+file+'.png');if(img.height!==c.h||img.width%c.w)throw Error('Sprite sheet size: '+c.id);images[c.id+':'+state]=img;
 })));
 // Trim only transparent padding, with one shared rectangle across all poses.
 for(const c of characters.filter(c=>c.sheets)){
  let x0=c.w,y0=c.h,x1=0,y1=0;
  for(const state of Object.keys(c.sheets)){
   const img=images[c.id+':'+state],can=document.createElement('canvas');can.width=img.width;can.height=img.height;
   const ctx=can.getContext('2d');ctx.drawImage(img,0,0);const d=ctx.getImageData(0,0,can.width,can.height).data;
   for(let y=0;y<can.height;y++)for(let x=0;x<can.width;x++)if(d[(y*can.width+x)*4+3]){x0=Math.min(x0,x%c.w);x1=Math.max(x1,x%c.w);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  }
  c.crop=[x0,y0,x1-x0+1,y1-y0+1];c.scale=Math.min(2,Math.floor(68/c.crop[2]),Math.floor(88/c.crop[3]));
 }
}
function motion(c,t,mode,active){
 if(active)return {pose:'action',time:active};
 if(mode==='idle')return {pose:'idle',time:t};
 if(mode==='action')return {pose:'action',time:t%1.2};
 if(mode==='demo'){
  const s=sample(t);
  if(s.low&&!s.usb)return {pose:'sleep',time:t};
  if(t<2||t>14)return {pose:'idle',time:t};
  if((t>=4&&t<5.2)||(t>=7&&t<8.2))return {pose:'action',time:t%1.2};
 }
 return {pose:mode==='sleep'?'sleep':'run',time:t};
}
export function sprite(c,t,mode='demo',active=0){
 const m=motion(c,t,mode,active),frame=document.createElement('canvas');frame.width=c.w;frame.height=c.h;
 const ctx=frame.getContext('2d');ctx.imageSmoothingEnabled=false;let frameNumber=0,pose=m.pose,jump=0;
 if(c.id==='luna'){
  pose=m.pose==='sleep'||m.pose==='idle'?'sit':m.pose==='action'?'bark':t%6<3?'walk':'run';frameNumber=Math.floor(m.time*5)%2;
  ctx.drawImage(luna[pose][frameNumber],0,0);if(m.pose==='action')jump=Math.round(Math.sin(Math.min(m.time/1.2,1)*Math.PI)*8);
 }else if(c.id==='neko'){
  pose=m.pose==='action'?'alert':m.pose==='sleep'?'sleep':m.pose==='idle'?(t%8<3?'idle':t%8<6?'groom':'tired'):t%8<4?'run':'west';
  const frames=nekoSets[pose];frameNumber=Math.floor(m.time*6)%frames.length;const [x,y]=frames[frameNumber];ctx.drawImage(images.neko,x*32,y*32,32,32,0,0,32,32);
 }else{
  pose=m.pose==='sleep'?'idle':m.pose;
  if(c.id==='ghost'&&pose==='action'&&m.time%1.2>.6)pose='appear';
  const img=images[c.id+':'+pose],count=img.width/c.w;
  frameNumber=Math.floor(m.time*(m.pose==='sleep'?3:pose==='idle'?10:20))%count;
  ctx.drawImage(img,frameNumber*c.w,0,c.w,c.h,0,0,c.w,c.h);
  if(m.pose==='action'&&['frog','bunny'].includes(c.id))jump=Math.round(Math.sin(m.time/1.2*Math.PI)*7);
 }
 return {frame,pose,frameNumber,jump};
}
export function drawCharacter(canvas,id,t,{mono=false,mode='demo',active=0,transparent=false}={}){
 const c=characters.find(x=>x.id===id),{frame,pose,frameNumber,jump}=sprite(c,t,mode,active),ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,canvas.width,canvas.height);if(!transparent){ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);}
 if(mono){
  const fc=frame.getContext('2d'),data=fc.getImageData(0,0,c.w,c.h);
  for(let i=0;i<data.data.length;i+=4){const [r,g,b,a]=data.data.slice(i,i+4);if(!a)continue;
   const ink=c.id==='ghost'?r<80:0.2126*r+0.7152*g+0.0722*b<112;
   data.data[i]=data.data[i+1]=data.data[i+2]=ink?0:255;data.data[i+3]=255;
  }
  fc.putImageData(data,0,0);
 }
 if(transparent&&id==='luna')removePaperBackground(frame);
 const crop=c.crop||[0,0,c.w,c.h],w=crop[2]*c.scale,h=crop[3]*c.scale,x=Math.floor((canvas.width-w)/2),y=Math.max(0,Math.floor((canvas.height-h)/2)-jump);
 ctx.drawImage(frame,...crop,x,y,w,h);
 return {pose,frame:frameNumber,crop,scale:c.scale,x,y,w,h};
}
const scene=document.createElement('canvas');scene.width=68;scene.height=88;
// Offline export of native art, before scaling or movement. Same monochrome rule.
export function nativeFirmwarePets(){
 return ['luna','bunny','frog'].map(id=>{
  const c=characters.find(c=>c.id===id),poses={};
  for(const pose of id==='luna'?['sit','walk','run','bark']:['idle','run','action']){
   const img=id==='luna'?null:images[id+':'+pose],count=id==='luna'?2:img.width/c.w;
   poses[pose]=Array.from({length:count},(_,i)=>{
    const frame=document.createElement('canvas');frame.width=c.w;frame.height=c.h;
    const ctx=frame.getContext('2d');if(id==='luna')ctx.drawImage(luna[pose][i],0,0);else ctx.drawImage(img,i*c.w,0,c.w,c.h,0,0,c.w,c.h);
    const pixels=ctx.getImageData(0,0,c.w,c.h);
    for(let k=0;k<pixels.data.length;k+=4){const d=pixels.data;if(!d[k+3])continue;const white=.2126*d[k]+.7152*d[k+1]+.0722*d[k+2]>=112;d[k]=d[k+1]=d[k+2]=white?255:0;d[k+3]=255;}
    ctx.putImageData(pixels,0,0);if(id==='luna')removePaperBackground(frame);
    const [x,y,w,h]=c.crop||[0,0,c.w,c.h];return Array.from(ctx.getImageData(x,y,w,h).data);
   });
  }
  return {id,w:c.crop?.[2]||c.w,h:c.crop?.[3]||c.h,scale:c.scale,poses};
 });
}
export function drawPanel(canvas,id,side,t,{mode='demo',active=0}={}){
 const s=sample(t),right=side==='right',p=painter(canvas,true),battery=s.low?(right?5:8):(right?82:76);
 const actualMode=right?(s.low&&!s.usb?'sleep':'idle'):mode;
 drawCharacter(scene,id,t,{mono:true,mode:actualMode,active:right?0:active});p.c.drawImage(scene,0,26);
 p.text(right?'R':'L',3,3);p.text(String(battery)+'%',43,3);p.line(2,13,65,13);
 p.center(right?(s.link?'LINK OK':'NO LINK'):s.usb?'USB':s.link?'BT '+s.profile:'BT OFF',18);
 if(right){p.center('LOCAL CELL',117);p.center(s.usb?'CHARGING':s.low?'LOW CELL':'STAND BY',132);}
 else {p.center(String(s.wpm)+' WPM',117);p.center(['BASE','NUM','SYM','SET'][s.layer],131,2);}
 p.line(2,148,65,148);p.center(s.low?'LOW CELL':s.usb?'USB POWER':right?'FLAN / R':'FLAN / L',152);
 return canvas;
}
