// SPDX-License-Identifier: GPL-3.0-or-later
import {characters as oldCharacters,load as loadOld,drawCharacter as drawOld,sample,duration} from '../display-characters-r6/render.js';
import {painter} from '../display-interfaces-r1/pixels.js';
export {sample,duration};
const proposed=[
 {id:'neko',art:'kitty',name:'Kitty negro',tag:'PATITA / PARPADEO / SIESTA',color:'#766d89',idea:'Más redondito, con pelaje negro y una patita que saluda. Al descansar se hace bolita.',action:'Saludar',credit:'Arte propuesto · image_gen',cutoff:103},
 {id:'ghost',art:'ghost',name:'Fantasma',tag:'UN SUSTO MUY AMABLE',color:'#8fa8b9',idea:'Más grande y expresivo: flota, parpadea y levanta los bracitos para hacer «buu».',action:'Buu',credit:'Arte propuesto · image_gen',cutoff:125},
 {id:'otter',art:'otter',name:'Nutria',tag:'BIGOTITOS / APLAUSO',color:'#a47755',idea:'Una nutria con hocico crema, cola larga y patitas que se juntan para aplaudir.',action:'Aplaudir',credit:'Arte propuesto · image_gen',cutoff:85},
 {id:'chameleon',art:'chameleon',name:'Camaleón',tag:'COLA EN ESPIRAL / LENGÜITA',color:'#83a34f',idea:'Mira de reojo, parpadea y saca una lengüita. Su cola conserva la espiral.',action:'Lengüita',credit:'Arte propuesto · image_gen',cutoff:104},
 {id:'capybara',art:'capybara',name:'Capibara',tag:'SALUDO TRANQUILO / DESCANSO',color:'#b58a58',idea:'Hocico ancho, patas cortas y toda la calma: saluda y después se echa a descansar.',action:'Saludar',credit:'Arte propuesto · image_gen',cutoff:104}
];
export const characters=[proposed[0],oldCharacters.find(c=>c.id==='luna'),oldCharacters.find(c=>c.id==='frog'),proposed[1],oldCharacters.find(c=>c.id==='bunny'),...proposed.slice(2)];
const frames={};
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
export async function load(){
 await loadOld();
 await Promise.all(proposed.map(async c=>{
  const image=new Image();image.src='./art/'+c.art+'-sheet.png';await image.decode();
  if(image.width!==image.height||image.width%2)throw Error('Expected a square 2×2 sprite sheet');
  const cell=image.width/2,raw=[];let x0=cell,y0=cell,x1=0,y1=0;
  for(let i=0;i<4;i++){
   const can=canvas(cell,cell),ctx=can.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,(i%2)*cell,Math.floor(i/2)*cell,cell,cell,0,0,cell,cell);
   const d=ctx.getImageData(0,0,cell,cell);
   for(let y=0;y<cell;y++)for(let x=0;x<cell;x++){const k=(y*cell+x)*4;
    if(d.data[k+3]>=160){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);d.data[k+3]=255;}
    else d.data[k+3]=0;
   }
   ctx.putImageData(d,0,0);raw.push(can);
  }
  const sw=x1-x0+1,sh=y1-y0+1,ratio=Math.min(62/sw,70/sh),w=Math.round(sw*ratio),h=Math.round(sh*ratio);
  c.native={w,h,sourceCrop:[x0,y0,sw,sh],sourceCell:cell};
  frames[c.id]=raw.map(can=>{
   const color=canvas(w,h),ctx=color.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;ctx.drawImage(can,x0,y0,sw,sh,0,0,w,h);
   const mono=canvas(w,h),mc=mono.getContext('2d'),d=ctx.getImageData(0,0,w,h);
   for(let k=0;k<d.data.length;k+=4){if(d.data[k+3]<128){d.data[k+3]=0;continue;}const v=.2126*d.data[k]+.7152*d.data[k+1]+.0722*d.data[k+2]<c.cutoff?0:255;d.data[k]=d.data[k+1]=d.data[k+2]=v;d.data[k+3]=255;}
   mc.putImageData(d,0,0);return {color,mono};
  });
 }));
}
function pose(t,mode,active){
 if(active)return [0,2,0,2,1,0][Math.min(5,Math.floor(active*5))];
 if(mode==='sleep')return 3;
 if(mode==='action')return [0,2,0,2][Math.floor(t*4)%4];
 if(mode==='demo'){
  const s=sample(t);if(s.low&&!s.usb)return 3;
  if(t>=2&&t<8||s.usb&&t<15)return [0,2,0,2,1,0][Math.floor(t*5)%6];
 }else if(mode==='run')return [0,2,0,2,1,0][Math.floor(t*5)%6];
 if(t%7>6.8)return 1;
 return t%10>8?3:0;
}
export function drawCharacter(target,id,t,{mono=false,mode='demo',active=0}={}){
 const c=proposed.find(c=>c.id===id);if(!c)return drawOld(target,id,t,{mono,mode,active});
 const index=pose(t,mode,active),ctx=target.getContext('2d'),{w,h}=c.native;
 const x=Math.floor((target.width-w)/2),float=c.id==='ghost'?Math.round(Math.sin(t*2)*2):0,y=Math.floor((target.height-h)/2)+float;
 ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,target.width,target.height);ctx.fillStyle='#fff';ctx.fillRect(0,0,target.width,target.height);ctx.drawImage(frames[id][index][mono?'mono':'color'],x,y);
 return {pose:index,frame:index,x,y,w,h,scale:1,sourceKind:'generated sheet converted to native pixel frame'};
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
