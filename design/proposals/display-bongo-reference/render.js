// SPDX-License-Identifier: GPL-3.0-or-later
import {painter} from '../display-interfaces-r1/pixels.js';
import {sample} from '../display-interfaces-r2/motion.js';
import {drawDarkSprite} from '../display-theme.js';

const files={
 body:'body/standardbody1',ear:'body/bodyeartwitch',
 face:'face/stock_face',blink:'face/blink_face',sleep:'face/sleepy_face',happy:'face/happy_face',
 up:'paws/twopawsup',left:'paws/leftpawdown',right:'paws/rightpawdown',
 table:'table/table1',clickLeft:'effects/left_click_effect',clickRight:'effects/right_click_effect',
 z1:'effects/sleepy1',z2:'effects/sleepy2',z3:'effects/sleepy3'
};
const sprites={};
export async function loadSprites(){
 await Promise.all(Object.entries(files).map(async([name,file])=>{
  const img=new Image();img.src='./vendor/vostoklabs/Sprites/'+file+'.png';await img.decode();
  if(img.width!==64||img.height!==64)throw Error('Unexpected sprite dimensions: '+name);
  sprites[name]=img;
 }));
}
export function stateAt(t){
 const s=sample(t);
 return {...s,battery:s.low?8:76,rightBattery:s.low?5:82,
  mode:s.low&&!s.usb?'sleep':s.t>14?'idle':s.t<3?'typing':s.t<5?'fast':'typing'};
}

// Only upstream poses are used; no anatomy or face is redrawn.
export function poseAt(t,mode='typing',forcedPaw=null,wpm=60){
 let face=t%4.1>3.93?'blink':'face',paw='up',effect=null;
 if(mode==='sleep'){face='sleep';paw=null;effect=['z1','z2','z3'][Math.floor(t*1.5)%3];}
 else if(mode==='idle'){paw=t%8>4?null:'up';}
 else {
  const cycle=['left','up','right','up'];
  paw=cycle[Math.floor(t*(mode==='fast'?12:Math.max(2,wpm/10)))%4];
  if(mode==='fast')effect=paw==='left'?'clickLeft':paw==='right'?'clickRight':null;
 }
 if(forcedPaw){paw=forcedPaw;effect=null;face='face';}
 return {body:mode==='idle'&&t%7>6.7?'ear':'body',face,paw,effect};
}
const art=document.createElement('canvas');art.width=art.height=64;
export function drawSprite(canvas,pose,mono=false,polarity='light'){
 if(mono&&polarity==='dark'){
  drawSprite(art,pose,true,'transparent');
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,64,64);drawDarkSprite(ctx,art);return canvas;
 }
 const c=canvas.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=false;
 c.clearRect(0,0,64,64);if(polarity!=='transparent'){c.fillStyle='#fff';c.fillRect(0,0,64,64);}
 for(const key of [pose.body,pose.face,'table',pose.paw,pose.effect])if(key)c.drawImage(sprites[key],0,0);
 if(mono){
  const image=c.getImageData(0,0,64,64),data=image.data;
  for(let i=0;i<data.length;i+=4){
   if(polarity==='transparent'&&data[i+3]<128){data[i+3]=0;continue;}
   // Keep black outlines and the pink paw pads; light keycaps become white.
   const ink=data[i]<128||(data[i]>230&&data[i+1]<200&&data[i+2]<220);
   data[i]=data[i+1]=data[i+2]=ink?0:255;data[i+3]=255;
  }
  c.putImageData(image,0,0);
 }
 return canvas;
}
const scratch=document.createElement('canvas');scratch.width=scratch.height=64;
export function drawPanel(canvas,side,t,state=stateAt(t),forcedPaw=null,polarity='light'){
 const right=side==='right',p=painter(canvas,polarity==='light'),battery=right?state.rightBattery:state.battery;
 const mode=right?(state.low&&!state.usb?'sleep':'idle'):state.mode;
 drawSprite(scratch,poseAt(t,mode,right?null:forcedPaw,state.wpm),true,polarity);
 // Native 64×64 sprite in the 68×160 mounted display: no resampling.
 p.c.drawImage(scratch,2,38);
 p.text(right?'R':'L',3,3);p.text(String(battery)+'%',43,3);p.line(2,13,65,13);
 p.center(right?(state.link?'LINK OK':'NO LINK'):state.usb?'USB':state.link?'BT '+state.profile:'BT OFF',20);
 if(right){p.center('LOCAL CELL',113);p.center(state.usb?'CHARGING':state.low?'LOW CELL':'STAND BY',127);}
 else {p.center(String(state.wpm)+' WPM',110);p.center(['BASE','NUM','SYM','SET'][state.layer],127,2);}
 p.line(2,146,65,146);p.center(state.low?(state.usb?'USB POWER':'LOW CELL'):state.usb?'CHARGING':right?'FLAN / R':'FLAN / L',151);
 return canvas;
}
