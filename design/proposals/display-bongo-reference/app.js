// SPDX-License-Identifier: GPL-3.0-or-later
import {loadSprites,drawSprite,drawPanel,poseAt,stateAt} from './render.js';
const $=s=>document.querySelector(s),canvases={source:$('#source'),left:$('#left'),right:$('#right')};
let time=0,playing=true,mode='demo',last=performance.now(),forcedPaw=null,pawUntil=0,taps=0;
const manual={...stateAt(0),mode:'typing',layer:0,link:true,usb:false,profile:1,low:false};
function state(){return mode==='demo'?stateAt(time):{...manual,t:time,mode:mode==='sleep'?'sleep':manual.low&&!manual.usb?'sleep':mode,battery:manual.low?8:76,rightBattery:manual.low?5:82};}
function setMode(value){mode=value;for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));}
function draw(){
 const s=state(),paw=performance.now()<pawUntil?forcedPaw:null;
 drawSprite(canvases.source,poseAt(time,s.mode,paw,s.wpm));
 for(const side of ['left','right'])drawPanel(canvases[side],side,time,s,paw);
 $('#timeline').value=time;$('#readout').textContent=`${mode==='demo'?'Demo · ':''}${({typing:'Tecleo',fast:'Rápido',sleep:'Dormido',idle:'Reposo'})[s.mode]} · ${time.toFixed(1)} s`;
 $('#play').textContent=playing?'Pausar':'Reproducir';
 if(mode==='demo'){$('#layer').value=s.layer;$('#profile').value=s.profile;$('#connection').value=s.usb?'usb':s.link?'ble':'off';$('#low').checked=s.low;}
 for(const side of ['left','right'])$('#paw-'+side).classList.toggle('active',paw===side);
}
function tap(side){setMode('idle');forcedPaw=side;pawUntil=performance.now()+180;draw();}
$('#play').onclick=()=>{playing=!playing;last=performance.now();draw();};
$('#timeline').oninput=e=>{time=Number(e.target.value);playing=false;draw();};
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{setMode(b.dataset.mode);playing=true;last=performance.now();draw();};
for(const name of ['layer','profile','connection','low'])$('#'+name).onchange=()=>{
 if(mode==='demo')setMode('typing');
 manual.layer=Number($('#layer').value);manual.profile=Number($('#profile').value);
 manual.low=$('#low').checked;manual.link=$('#connection').value!=='off';manual.usb=$('#connection').value==='usb';draw();
};
for(const side of ['left','right'])$('#paw-'+side).onclick=()=>tap(side);
$('#typing').onkeydown=e=>{if(!e.isComposing&&!['Tab','Shift','Control','Alt','Meta','Escape'].includes(e.key))tap(++taps%2?'left':'right');};

function board(t){
 const canvas=document.createElement('canvas');canvas.width=880;canvas.height=650;const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
 c.fillStyle='#eee9e0';c.fillRect(0,0,880,650);c.fillStyle='#382f2a';c.font='34px Fraunces';c.fillText('flan / Bongo Cat',35,52);
 c.font='12px sans-serif';c.fillStyle='#827161';c.fillText('SPRITES ORIGINALES · PROPUESTA MONOCROMA',35,78);
 const s=stateAt(t),sprite=document.createElement('canvas');sprite.width=sprite.height=64;
 drawSprite(sprite,poseAt(t,s.mode,null,s.wpm));c.drawImage(sprite,28,193,320,320);
 c.fillStyle='#827161';c.fillText('Referencia · 64 × 64',78,548);
 for(const [side,x] of [['left',425],['right',658]]){
  const panel=document.createElement('canvas');panel.width=68;panel.height=160;drawPanel(panel,side,t,s);
  c.fillStyle='#d4c9b7';c.fillRect(x-10,107,190,420);c.drawImage(panel,x,117,170,400);
  c.fillStyle='#827161';c.fillText(side==='left'?'Izquierda · 68 × 160':'Derecha · 68 × 160',x+14,548);
 }
 c.fillStyle='#827161';c.font='12px sans-serif';c.fillText('Arte: VostokLabs / Bongo Cat Monitor · MIT',35,594);c.fillText('Estudio visual local · aún no implementado en firmware',35,617);
 return canvas;
}
async function init(){
 await loadSprites();await document.fonts.ready;draw();
 window.bongoPreview={seek:t=>{time=t;playing=false;setMode('demo');draw();},inspect:()=>({time,playing,mode,state:state(),forcedPaw:performance.now()<pawUntil?forcedPaw:null}),drawPanel,drawSprite,poseAt,stateAt,board};
 function frame(now){if(playing)time=(time+(now-last)/1000)%16;last=now;draw();requestAnimationFrame(frame);}requestAnimationFrame(frame);
}
init().catch(e=>{$('#readout').textContent='No se pudieron cargar los sprites.';console.error(e);});
