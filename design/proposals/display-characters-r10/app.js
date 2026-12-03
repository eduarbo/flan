// SPDX-License-Identifier: GPL-3.0-or-later
import {characters,load,drawCharacter,drawPanel,sample,duration,behavior,catIds,worldState} from './render.js';
const $=id=>document.getElementById(id);let time=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,last=0,mode='demo',actionTimes={};
for(const [i,c] of characters.entries()){
 const card=document.createElement('article');card.className='card';card.id='concept-'+c.id;card.style.setProperty('--accent',c.color);
 card.innerHTML=`<div class="card-heading"><h2>${c.name}</h2><span>${String(i+1).padStart(2,'0')}</span></div><p class="tag">${c.tag}</p><figure class="reference ${c.sceneHeight?'reference--window':''}"><canvas width="68" height="${c.sceneHeight||88}" data-id="${c.id}" data-kind="original" aria-label="${c.name}, arte a color"></canvas><figcaption>${c.art?'ARTE PROPUESTO':'SPRITE ORIGINAL'}</figcaption></figure><div class="pair"><figure><canvas width="68" height="160" data-id="${c.id}" data-kind="left" aria-label="${c.name}, pantalla izquierda"></canvas><figcaption>IZQUIERDA</figcaption></figure><figure><canvas width="68" height="160" data-id="${c.id}" data-kind="right" aria-label="${c.name}, pantalla derecha"></canvas><figcaption>DERECHA</figcaption></figure></div><p class="idea">${c.idea}</p><div class="card-actions"><button data-action="${c.id}">${c.action}</button><a href="gifs/${c.id}.gif">Ver GIF ↗</a></div>`;$('cards').append(card);
}
const panels=[...document.querySelectorAll('canvas')];
function playLabel(){$('play').textContent=playing?'Pausar':'Reproducir';}
function setMode(m){mode=m;for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===m));}
function active(id){const elapsed=(performance.now()-(actionTimes[id]??-10000))/1000;return elapsed<(characters.find(c=>c.id===id).actionDuration||1.2)?Math.max(.001,elapsed):0;}
function render(t){
 time=((t%duration)+duration)%duration;
 for(const c of panels){const options={mode,active:active(c.dataset.id)};if(c.dataset.kind==='original')drawCharacter(c,c.dataset.id,time,options);else drawPanel(c,c.dataset.id,c.dataset.kind,time,options);}
 $('timeline').value=time;$('clock').textContent=time.toFixed(1)+' / 16 s';$('action').textContent=sample(time).label;playLabel();
}
function trigger(id){if(!active(id)||!characters.find(c=>c.id===id).actionDuration)actionTimes[id]=performance.now();render(time);}
$('play').onclick=()=>{playing=!playing;playLabel();};$('restart').onclick=()=>{actionTimes={};render(0);};
$('timeline').oninput=()=>{playing=false;actionTimes={};render(Number($('timeline').value));};
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{setMode(b.dataset.mode);playing=true;render(time);};
for(const b of document.querySelectorAll('[data-action]'))b.onclick=()=>trigger(b.dataset.action);
for(const [t,label] of [[0,'Base'],[3,'Números'],[5,'Símbolos'],[7,'Ajustes / perfil 2'],[9,'Sin conexión'],[11,'Batería baja'],[13,'USB']]){
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>{setMode('demo');actionTimes={};render(t);};$('states').append(b);
}
$('typing').onkeydown=e=>{if(!e.isComposing&&!['Tab','Shift','Alt','Control','Meta','Escape'].includes(e.key))for(const c of characters)trigger(c.id);};
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
export function board(id,t){
 const grouped=['all','cats','revised'].includes(id),list=id==='cats'?characters.filter(c=>catIds.includes(c.id)):id==='revised'?characters.filter(c=>catIds.includes(c.id)||c.id==='aquarium'):id==='all'?characters:characters.filter(c=>c.id===id);
 const columns=id==='revised'?3:4,rows=Math.ceil(list.length/columns),width=grouped?columns*340+20:820,height=grouped?rows*415+175:700,can=canvas(width,height),ctx=can.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.fillStyle='#eee9e0';ctx.fillRect(0,0,width,height);
 const text=(s,x,y,size=12,color='#382f2a',font='sans-serif')=>{ctx.fillStyle=color;ctx.font=`${size}px ${font}`;ctx.fillText(s,x,y);};
 const title=id==='cats'?'Cuatro gatitos para elegir.':id==='revised'?'Gatitos y una ventana al agua.':id==='all'?'Doce opciones en movimiento.':list[0].name;
 text('flan / character studies',24,31,12,'#827161');text(title,24,76,grouped?34:42,'#382f2a','Fraunces');text('Propuestas animadas · aún no están en el firmware',24,100,12,'#827161');
 for(const [i,c]of list.entries()){
  const x=grouped?16+i%columns*340:18,y=grouped?119+Math.floor(i/columns)*415:119;ctx.fillStyle='#faf7f0';ctx.fillRect(x,y,grouped?328:784,grouped?399:515);ctx.fillStyle=c.color;ctx.fillRect(x,y,grouped?328:784,3);if(grouped)text(c.name+(id==='cats'&&c.id==='neko'?' · actual':''),x+17,y+32,25,'#382f2a','Fraunces');
  const original=canvas(68,c.sceneHeight||88);drawCharacter(original,c.id,t);
  const rw=c.sceneHeight?(grouped?75:136):(grouped?136:204),rh=c.sceneHeight?(grouped?176:320):(grouped?176:264);
  ctx.drawImage(original,x+(grouped?13+(136-rw)/2:19+(204-rw)/2),y+(grouped?107:c.sceneHeight?34:88),rw,rh);text(c.art?'COLOR':'ORIGINAL',x+(grouped?55:88),y+(grouped?312:382),9,'#827161');
  for(const [j,side]of (grouped?['left']:['left','right']).entries()){
   const p=canvas(68,160);drawPanel(p,c.id,side,t);const xx=x+(grouped?170:296+j*225),yy=y+(grouped?53:34),scale=grouped?2:2.5;ctx.fillStyle='#d4c9b7';ctx.fillRect(xx-5,yy-5,68*scale+10,160*scale+10);ctx.drawImage(p,xx,yy,68*scale,160*scale);text(side==='left'?'IZQUIERDA':'DERECHA',xx+(grouped?41:55),yy+160*scale+22,9,'#827161');
  }
  if(!grouped)text(c.credit,x+22,y+490,12,'#827161');
 }
 text(sample(t).label,24,height-29,14);text('Arte y créditos en la demo',width-190,height-29,10,'#827161');return can;
}
async function init(){await load();await document.fonts.ready;render(0);
 window.characterPreview={characters,drawCharacter,drawPanel,board,render,behavior,worldState,catIds,inspect:()=>({time,playing,mode,state:sample(time),active:Object.fromEntries(characters.map(c=>[c.id,active(c.id)]))}),seek:t=>{playing=false;actionTimes={};setMode('demo');render(t);}};
 function tick(now){if(now-last>=50){if(playing&&!document.hidden)time+=Math.min((now-last)/1000,.1);last=now;render(time);}requestAnimationFrame(tick);}requestAnimationFrame(tick);
}
init().catch(e=>{$('action').textContent='No se pudieron cargar los sprites.';console.error(e);});
