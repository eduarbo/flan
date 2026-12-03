// SPDX-License-Identifier: GPL-3.0-or-later
import {characters,load,drawCharacter,drawPanel,sample,duration,behavior} from './render.js';
const $=id=>document.getElementById(id);let time=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,last=0,mode='demo',actionTimes={};
for(const [i,c] of characters.entries()){
 const card=document.createElement('article');card.className='card';card.style.setProperty('--accent',c.color);
 card.innerHTML=`<div class="card-heading"><h2>${c.name}</h2><span>${String(i+1).padStart(2,'0')}</span></div><p class="tag">${c.tag}</p><figure class="reference"><canvas width="68" height="88" data-id="${c.id}" data-kind="original" aria-label="${c.name}, arte a color"></canvas><figcaption>${c.art?'ARTE PROPUESTO':'SPRITE ORIGINAL'}</figcaption></figure><div class="pair"><figure><canvas width="68" height="160" data-id="${c.id}" data-kind="left" aria-label="${c.name}, pantalla izquierda"></canvas><figcaption>IZQUIERDA</figcaption></figure><figure><canvas width="68" height="160" data-id="${c.id}" data-kind="right" aria-label="${c.name}, pantalla derecha"></canvas><figcaption>DERECHA</figcaption></figure></div><p class="idea">${c.idea}</p><div class="card-actions"><button data-action="${c.id}">${c.action}</button><a href="gifs/${c.id}.gif">Ver GIF ↗</a></div>`;$('cards').append(card);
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
 const all=id==='all'||id==='revised',revised=id==='revised',can=canvas(revised?700:all?1380:820,revised?590:all?1000:700),ctx=can.getContext('2d');ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='#eee9e0';ctx.fillRect(0,0,can.width,can.height);
 const text=(s,x,y,size=12,color='#382f2a',font='sans-serif')=>{ctx.fillStyle=color;ctx.font=`${size}px ${font}`;ctx.fillText(s,x,y);};
 text('flan / character studies',24,31,12,'#827161');text(revised?'Neko y nutria marina.':all?'Ocho pequeños compañeros.':characters.find(c=>c.id===id).name,24,76,all?34:42,'#382f2a','Fraunces');
 text('Arte a color y propuesta monocroma · aún no están en el firmware',24,100,12,'#827161');
 for(const [i,c] of (revised?characters.filter(c=>['neko','otter'].includes(c.id)):all?characters:characters.filter(c=>c.id===id)).entries()){
  const x=all?16+(i%4)*340:18,y=all?119+Math.floor(i/4)*415:119;
  ctx.fillStyle='#faf7f0';ctx.fillRect(x,y,all?328:784,all?399:515);ctx.fillStyle=c.color;ctx.fillRect(x,y,all?328:784,3);
  if(all)text(c.name,x+17,y+32,25,'#382f2a','Fraunces');
  const original=canvas(68,88);drawCharacter(original,c.id,t);ctx.drawImage(original,x+(all?13:19),y+(all?107:88),all?136:204,all?176:264);
  text(c.art?'COLOR':'ORIGINAL',x+(all?55:88),y+(all?312:382),9,'#827161');
  for(const [j,side] of (all?['left']:['left','right']).entries()){
   const p=canvas(68,160);drawPanel(p,c.id,side,t);const xx=x+(all?170:296+j*225),yy=y+(all?53:34),scale=all?2:2.5;
   ctx.fillStyle='#d4c9b7';ctx.fillRect(xx-5,yy-5,68*scale+10,160*scale+10);ctx.drawImage(p,xx,yy,68*scale,160*scale);
   text(side==='left'?'IZQUIERDA':'DERECHA',xx+(all?41:55),yy+160*scale+22,9,'#827161');
  }
  if(!all)text(c.credit,x+22,y+490,12,'#827161');
 }
 text(sample(t).label,24,revised?553:all?971:668,14);text(revised?'Seis poses · flotar, alimentarse y acicalarse':'Arte propuesto + sprites conservados | Créditos en la demo',revised?456:all?1005:447,revised?576:all?971:668,10,'#827161');return can;
}
async function init(){await load();await document.fonts.ready;render(0);
 window.characterPreview={characters,drawCharacter,drawPanel,board,render,behavior,inspect:()=>({time,playing,mode,state:sample(time),active:Object.fromEntries(characters.map(c=>[c.id,active(c.id)]))}),seek:t=>{playing=false;actionTimes={};setMode('demo');render(t);}};
 function tick(now){if(now-last>=50){if(playing&&!document.hidden)time+=Math.min((now-last)/1000,.1);last=now;render(time);}requestAnimationFrame(tick);}requestAnimationFrame(tick);
}
init().catch(e=>{$('action').textContent='No se pudieron cargar los sprites.';console.error(e);});
