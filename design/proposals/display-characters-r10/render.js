// SPDX-License-Identifier: GPL-3.0-or-later
import {characters as priorCharacters,load as loadPrior,drawCharacter as drawPrior,drawPanel as panelPrior,behavior as behaviorPrior,sample,duration} from '../display-characters-r9/render.js';
import {painter} from '../display-interfaces-r1/pixels.js';
import {canvas,loadSheet} from './sprites.js';
import {aquaticState,drawAquaticActor} from './aquatic-motion.js';
import {drawCharacter as drawBaseCharacter} from '../display-characters-r6/render.js';
import {applyPolarity,drawDarkSprite} from '../display-theme.js';
export {sample,duration};
const alternatives=[
 {id:'bolita',name:'Bolita',art:'bolita',tag:'REDONDO / PATITAS CORTAS',color:'#85768e',idea:'Una bolita negra de ojos grandes y gestos sencillos. Se agacha, salta y rueda con su cola.',action:'Jugar',credit:'Alternativa · image_gen',actionDuration:3.6,interactionProbe:1.05},
 {id:'orejitas',name:'Orejitas',art:'orejitas',tag:'OREJAS GRANDES / MUCHA CURIOSIDAD',color:'#8e8069',idea:'Orejas grandes, cabeza inclinada y cola flexible. Más expresivo y travieso.',action:'Jugar',credit:'Alternativa · image_gen',actionDuration:3.6,interactionProbe:1.05},
 {id:'calcetines',name:'Calcetines',art:'calcetines',tag:'PATITAS BLANCAS / GATITO BICOLOR',color:'#b58b62',idea:'Negro con patitas blancas y un pequeño babero. Ojos cálidos y juego de gatito.',action:'Jugar',credit:'Alternativa · image_gen',actionDuration:3.6,interactionProbe:1.05}
];
const aquatic={id:'aquarium',art:'marine',name:'Ventana acuática',tag:'ESPECIES DE PASO / ENCUENTROS',color:'#6b9d9c',idea:'Peces, pez globo, tortuga, medusa y pulpo atraviesan la ventana. Se siguen, se esquivan y reaccionan al acercarse.',action:'Alimentar',credit:'Especies · image_gen / mundo animado',actionDuration:3.2,interactionProbe:.45,sceneHeight:160};
export const catIds=['neko',...alternatives.map(c=>c.id)];
export const characters=[priorCharacters[0],...alternatives,...priorCharacters.slice(1).map(c=>c.id==='aquarium'?aquatic:c)];
const sheets={};
export async function load(){
 await loadPrior();const base='./art/r10/';
 await Promise.all(alternatives.map(async c=>{sheets[c.id]=await loadSheet(base+c.id+'-sheet.png',3,2,56,58,'cat',null,true);}));
 const marine=base+'marine-sheet.png',fish='./art/r9/aquarium-fish-sheet.png';
 for(const [id,url,cols,rows,w,h,kind,indices]of [
  ['gold',fish,3,2,24,17,'fish',[0,1,2]],['blue',fish,3,2,20,14,'fish',[3,4,5]],
  ['puffer',marine,4,2,30,29,'puffer',[0,1]],['turtle',marine,4,2,40,30,'turtle',[2,3]],
  ['jelly',marine,4,2,24,34,'jelly',[4,5]],['octopus',marine,4,2,31,28,'octopus',[6,7]]
 ])sheets[id]=await loadSheet(url,cols,rows,w,h,kind,indices);
}
const mod=(x,n)=>(x%n+n)%n;
// Offline firmware packer: the original, native-sized sprite planes.
export function nativeAquaticSprites(){return Object.fromEntries(['gold','blue','turtle','puffer','jelly','octopus'].map(id=>[id,sheets[id]]));}
export function worldState(t,height=160,options={}){return aquaticState(t,height,sheets,options);}
export function behavior(id,t,mode='demo',active=0){return id==='aquarium'?worldState(t,160,{active,mode}):behaviorPrior(alternatives.some(c=>c.id===id)?'neko':id,t,mode,active);}
function px(ctx,x,y,w=1,h=1){ctx.fillRect(Math.round(x),Math.round(y),w,h);}
function line(ctx,x0,y0,x1,y1){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;let e=dx+dy;for(;;){px(ctx,x0,y0);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}}
function ring(ctx,x,y){px(ctx,x+1,y,2);px(ctx,x,y+1,1,2);px(ctx,x+3,y+1,1,2);px(ctx,x+1,y+3,2);}
function drawWorld(target,t,{mono=false,mode='demo',active=0,polarity='light'}={}){
 const dark=mono&&polarity==='dark',ink=dark?'#fff':'#000';
 const ctx=target.getContext('2d'),h=target.height,state=worldState(t,h,{active,mode});ctx.imageSmoothingEnabled=false;ctx.fillStyle=mono?(dark?'#000':'#fff'):'#e5f2f3';ctx.fillRect(0,0,68,h);
 ctx.fillStyle=mono?ink:'#7baba1';for(const [x,high,seed]of [[-1,26,0],[66,36,1]]){const tip=x+Math.round(Math.sin(t*Math.PI/4+seed)*3);line(ctx,x,h,tip,h-high);for(let j=6;j<high;j+=7)line(ctx,x,h-j,tip+(x<30?5:-5),h-j-6);}
 ctx.fillStyle=mono?ink:'#98c3c4';for(let i=0;i<5;i++){const x=8+i*12+Math.sin(t*Math.PI/8+i)*2,y=h+8-mod(t*(h+16)/16+i*(h+16)/5,h+16);if(i%2)ring(ctx,x,y);else px(ctx,x,y);}
 for(const a of state.actors)if(a.visible)drawAquaticActor(ctx,a,sheets[a.id],mono,dark);
 if(state.feed){ctx.fillStyle=mono?ink:'#b98a4f';for(let i=0;i<5;i++){const age=state.age-i*.12;if(age>0&&age<2.5)px(ctx,27+i*3+Math.sin(age*2+i),15+age*13,1,1);}}
 return {pose:state.phase,frame:0,x:0,y:0,w:68,h,scale:1,actors:state.actors,interactions:state.interactions,clipToViewport:true,sourceKind:'open aquatic window'};
}
const petArt=canvas(68,88);
export function drawCharacter(target,id,t,{mono=false,mode='demo',active=0,polarity='light'}={}){
 if(id==='aquarium')return drawWorld(target,t,{mono,mode,active,polarity});
 if(mono&&polarity==='dark'&&['luna','bunny','frog'].includes(id)){
  const pose=drawBaseCharacter(petArt,id,t,{mono:true,mode,active,transparent:true}),ctx=target.getContext('2d');
  ctx.fillStyle='#000';ctx.fillRect(0,0,target.width,target.height);drawDarkSprite(ctx,petArt);return pose;
 }
 if(!alternatives.some(c=>c.id===id))return drawPrior(target,id,t,{mono,mode,active});
 const b=behaviorPrior('neko',t,mode,active),s=sheets[id],ctx=target.getContext('2d'),x=Math.floor((68-s.w)/2)+(b.phase==='pounce'?Math.round(Math.sin((active||t%6)*3)*2):0),y=82-s.h-b.jump;
 ctx.imageSmoothingEnabled=false;ctx.fillStyle='#fff';ctx.fillRect(0,0,68,88);ctx.drawImage(s.frames[b.frame][mono?'mono':'color'],x,y);
 return {pose:b.phase,frame:b.frame,x:0,y:0,w:68,h:88,scale:1,actors:[{x,y,w:s.w,h:s.h}],sourceKind:'kitten alternative'};
}
const scene=canvas(68,88);
export function drawPanel(target,id,side,t,{mode='demo',active=0,polarity='light'}={}){
 const right=side==='right',s=sample(t),battery=s.low?(right?5:8):(right?82:76),localMode=right?(s.low&&!s.usb?'sleep':'idle'):mode;
 if(id==='aquarium'){
  drawWorld(target,t,{mono:true,mode:localMode,active:right?0:active,polarity});
  const ctx=target.getContext('2d');ctx.fillStyle=polarity==='dark'?'#000':'#fff';ctx.fillRect(0,0,68,15);ctx.fillRect(0,140,68,20);
  // The painter resets its canvas, so use an isolated overlay and copy only the status bands.
  const overlay=canvas(68,160),p=painter(overlay,polarity==='light');p.text(right?'R':'L',3,3);p.text(right?(s.link?'OK':'OFF'):s.usb?'USB':s.link?'B'+s.profile:'OFF',17,3);p.text(battery+'%',43,3);p.line(2,13,65,13);
  p.center(right?'LOCAL CELL':['BASE','NUM','SYM','SET'][s.layer],143);p.center(right?(s.usb?'CHARGING':s.low?'LOW CELL':'STAND BY'):s.wpm+' WPM',152);
  ctx.drawImage(overlay,0,0,68,15,0,0,68,15);ctx.drawImage(overlay,0,140,68,20,0,140,68,20);return target;
 }
 if(polarity==='dark'&&['luna','bunny','frog'].includes(id)){
  panelPrior(target,id,side,t,{mode,active});applyPolarity(target,'dark');
  drawCharacter(scene,id,t,{mono:true,mode:localMode,active:right?0:active,polarity});
  target.getContext('2d').drawImage(scene,0,26);return target;
 }
 if(!alternatives.some(c=>c.id===id))return panelPrior(target,id,side,t,{mode,active});
 const p=painter(target,true);drawCharacter(scene,id,t,{mono:true,mode:localMode,active:right?0:active});p.c.drawImage(scene,0,26);
 p.text(right?'R':'L',3,3);p.text(battery+'%',43,3);p.line(2,13,65,13);p.center(right?(s.link?'LINK OK':'NO LINK'):s.usb?'USB':s.link?'BT '+s.profile:'BT OFF',18);
 if(right){p.center('LOCAL CELL',117);p.center(s.usb?'CHARGING':s.low?'LOW CELL':'STAND BY',132);}else{p.center(s.wpm+' WPM',117);p.center(['BASE','NUM','SYM','SET'][s.layer],131,2);}
 p.line(2,148,65,148);p.center(s.low?'LOW CELL':s.usb?'USB POWER':right?'FLAN / R':'FLAN / L',152);return target;
}
