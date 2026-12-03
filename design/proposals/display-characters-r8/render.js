// SPDX-License-Identifier: GPL-3.0-or-later
import {characters as priorCharacters,load as loadPrior,drawCharacter as drawPrior,sample,duration} from '../display-characters-r7/render.js';
import {painter} from '../display-interfaces-r1/pixels.js';
export {sample,duration};
const revised=[
 {id:'neko',art:'cat-classic',name:'Neko negro',tag:'MASCOTA CLÁSICA / ACICALADO',color:'#766d89',idea:'Un gato esbelto: mueve la cola, lame su patita, se limpia la cara y se hace bolita para dormir.',action:'Acicalarse',credit:'Arte propuesto · image_gen',cutoff:58,actionDuration:2.8,interactionProbe:.45},
 {id:'otter',art:'otter-floating',name:'Nutria marina',tag:'PANZA ARRIBA / PIEDRA Y CONCHA',color:'#a47755',idea:'Flota de espaldas. Levanta una concha, la golpea contra la piedra sobre el vientre, come y vuelve a descansar.',action:'Abrir concha',credit:'Arte propuesto · image_gen',cutoff:65,actionDuration:4.8,interactionProbe:.45}
];
export const characters=priorCharacters.map(c=>revised.find(r=>r.id===c.id)||c);
const frames={};
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
export async function load(){
 await loadPrior();
 await Promise.all(revised.map(async c=>{
  const image=new Image();image.src='./art/r8/'+c.art+'-sheet.png';await image.decode();
  const columns=3,rows=2,cw=image.width/columns,ch=image.height/rows,raw=[];
  if(!Number.isInteger(cw)||!Number.isInteger(ch))throw Error('Expected a 3×2 sprite sheet');
  let x0=cw,y0=ch,x1=0,y1=0;
  for(let i=0;i<6;i++){
   const can=canvas(cw,ch),ctx=can.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,(i%columns)*cw,Math.floor(i/columns)*ch,cw,ch,0,0,cw,ch);
   const d=ctx.getImageData(0,0,cw,ch);
   for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const k=(y*cw+x)*4;
    if(d.data[k+3]>=160){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);d.data[k+3]=255;}
    else d.data[k+3]=0;
   }
   ctx.putImageData(d,0,0);raw.push(can);
  }
  const sw=x1-x0+1,sh=y1-y0+1,ratio=Math.min(60/sw,76/sh),w=Math.round(sw*ratio),h=Math.round(sh*ratio);
  c.native={w,h,sourceCrop:[x0,y0,sw,sh],sourceCell:[cw,ch]};
  frames[c.id]=raw.map(can=>{
   const color=canvas(w,h),ctx=color.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;ctx.drawImage(can,x0,y0,sw,sh,0,0,w,h);
   const mono=canvas(w,h),mc=mono.getContext('2d'),d=ctx.getImageData(0,0,w,h);
   for(let k=0;k<d.data.length;k+=4){if(d.data[k+3]<128){d.data[k+3]=0;continue;}
    const [r,g,b]=d.data.slice(k,k+3),luma=.2126*r+.7152*g+.0722*b;
    const stone=c.id==='otter'&&Math.max(r,g,b)-Math.min(r,g,b)<25&&luma<145;
    const water=c.id==='otter'&&g>r*1.3&&b>r*1.3;
    const ink=luma<c.cutoff||stone||water;d.data[k]=d.data[k+1]=d.data[k+2]=ink?0:255;d.data[k+3]=255;
   }
   mc.putImageData(d,0,0);return {color,mono};
  });
 }));
}
export function behavior(id,t,mode='demo',active=0){
 const s=sample(t),rest=mode==='sleep'||mode==='demo'&&s.low&&!s.usb;
 if(rest&&!active)return {frame:5,phase:'sleep'};
 const engaged=active>0||mode==='action'||mode==='run'||mode==='demo'&&(t>=2&&t<8||s.usb&&t<15);
 if(engaged){
  const q=active||t%(id==='otter'?6.2:4);
  if(id==='otter'){
   const steps=[[.15,0,'prepare'],[.65,2,'lift'],[1.05,3,'strike'],[1.55,2,'lift'],[1.95,3,'strike'],[2.45,2,'lift'],[2.85,3,'strike'],[4.1,4,'eat'],[4.8,5,'rest']];
   for(const [until,frame,phase] of steps)if(q<until)return {frame,phase};
   return {frame:0,phase:'float'};
  }
  const steps=[[.25,4,'tail'],[.75,2,'lick'],[1.15,3,'wash'],[1.65,2,'lick'],[2.05,3,'wash'],[2.8,4,'tail']];
  for(const [until,frame,phase] of steps)if(q<until)return {frame,phase};
  return {frame:0,phase:'sit'};
 }
 if(t%6>5.65&&t%6<5.9)return {frame:1,phase:'blink'};
 if(id==='neko'&&t%9>7)return {frame:4,phase:'tail'};
 return {frame:t%16>13?5:0,phase:t%16>13?'rest':id==='otter'?'float':'sit'};
}
export function drawCharacter(target,id,t,{mono=false,mode='demo',active=0}={}){
 const c=revised.find(c=>c.id===id);if(!c)return drawPrior(target,id,t,{mono,mode,active});
 const b=behavior(id,t,mode,active),ctx=target.getContext('2d'),{w,h}=c.native;
 const x=Math.floor((target.width-w)/2),drift=id==='otter'?Math.round(Math.sin(t*1.4)):0,y=Math.floor((target.height-h)/2)+drift;
 ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,target.width,target.height);ctx.fillStyle='#fff';ctx.fillRect(0,0,target.width,target.height);ctx.drawImage(frames[id][b.frame][mono?'mono':'color'],x,y);
 return {pose:b.phase,frame:b.frame,x,y,w,h,scale:1,sourceKind:'generated sheet converted to native pixel frame'};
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
