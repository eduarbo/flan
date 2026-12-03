// SPDX-License-Identifier: GPL-3.0-or-later
import {concepts,duration,draw,sample} from './motion.js';
const $=id=>document.getElementById(id),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let time=0,playing=!reduced,last=0;
for(const [i,c] of concepts.entries()){
 const card=document.createElement('article');card.className='card';card.style.setProperty('--accent',c.color);
 card.innerHTML=`<div class="card-heading"><h2>${c.name}</h2><span>0${i+1}</span></div><p class="tag">${c.tag}</p><div class="pair"><figure><canvas data-id="${c.id}" data-side="left" width="68" height="160"></canvas><figcaption>IZQUIERDA</figcaption></figure><figure><canvas data-id="${c.id}" data-side="right" width="68" height="160"></canvas><figcaption>DERECHA</figcaption></figure></div><p class="idea">${c.idea}</p><a href="gifs/${c.id}.gif">Ver GIF ampliado ↗</a>`;$('cards').append(card);
}
const panels=[...document.querySelectorAll('canvas')];
function render(t){time=((t%duration)+duration)%duration;for(const c of panels)draw(c,c.dataset.id,c.dataset.side,time);$('action').textContent=sample(time).label;$('timeline').value=time;$('clock').textContent=time.toFixed(1)+' / 16 s';}
function playLabel(){$('play').textContent=playing?'Pausar':'Reproducir';$('play').setAttribute('aria-pressed',String(playing));}
$('play').addEventListener('click',()=>{playing=!playing;playLabel();});
$('timeline').addEventListener('input',()=>{playing=false;playLabel();render(Number($('timeline').value));});
$('restart').addEventListener('click',()=>render(0));
for(const [t,label] of [[0,'Escritura'],[3,'Números'],[5,'Símbolos'],[7,'Perfil 2'],[9,'Sin conexión'],[11,'Batería baja'],[13,'USB']]){const b=document.createElement('button');b.textContent=label;b.type='button';b.addEventListener('click',()=>{render(t);playing=true;playLabel();});$('states').append(b);}
function tick(now){if(now-last>=100){if(playing&&!document.hidden)render(time+Math.min((now-last)/1000,.15));last=now;}requestAnimationFrame(tick);}
render(0);playLabel();requestAnimationFrame(tick);

// Export graphics are drawn from the same tiny canvases as the live page.
function panel(id,side,t){const c=document.createElement('canvas');c.width=68;c.height=160;return draw(c,id,side,t);}
export function board(id,t){
 const all=id==='all',canvas=document.createElement('canvas');canvas.width=all?1040:600;canvas.height=all?1000:700;
 const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;const W=canvas.width,H=canvas.height;
 ctx.fillStyle='#eee9e0';ctx.fillRect(0,0,W,H);const text=(s,x,y,size=14,color='#382f2a',font='sans-serif')=>{ctx.fillStyle=color;ctx.font=`${size}px ${font}`;ctx.fillText(s,x,y);};
 if(all){
  text('flan / motion studies',24,32,12,'#736153','monospace');text('Seis interfaces, en movimiento.',24,74,34,'#382f2a','Fraunces,serif');text('68 × 160 píxeles · blanco y negro · conceptos visuales',24,99,12,'#736153');
  concepts.forEach((c,i)=>{const x=16+(i%3)*340,y=118+Math.floor(i/3)*414;
   ctx.fillStyle='#faf7f0';ctx.fillRect(x,y,328,400);ctx.fillStyle=c.color;ctx.fillRect(x,y,328,3);
   text(c.name,x+18,y+31,23,'#382f2a','Fraunces,serif');text('0'+(i+1),x+290,y+29,10,c.color,'monospace');
   for(const [j,side] of ['left','right'].entries()){const xx=x+18+j*154;ctx.fillStyle='#2b2928';ctx.fillRect(xx-3,y+49,142,326);ctx.drawImage(panel(c.id,side,t),xx,y+52,136,320);text(j?'DERECHA':'IZQUIERDA',xx+35,y+390,8,'#857568','monospace');}
  });
  text(sample(t).label,24,970,16);text('DEMO / 16 S',900,970,10,'#736153','monospace');
 }else{
  const c=concepts.find(c=>c.id===id);ctx.fillStyle=c.color;ctx.fillRect(0,0,W,5);
  text('flan / motion studies',28,33,11,'#736153','monospace');text(c.name,28,77,40,'#382f2a','Fraunces,serif');text(c.tag,28,101,10,'#736153','monospace');
  for(const [j,side] of ['left','right'].entries()){const x=76+j*244;ctx.fillStyle='#2b2928';ctx.fillRect(x-5,121,214,490);ctx.drawImage(panel(id,side,t),x,126,204,480);text(j?'DERECHA':'IZQUIERDA',x+62,631,11,'#736153','monospace');}
  text(sample(t).label,28,669,17);text('68 × 160 / 1 BIT',425,669,10,'#736153','monospace');
 }
 ctx.fillStyle='#d8cbb9';ctx.fillRect(24,H-14,W-48,3);ctx.fillStyle='#6c5145';ctx.fillRect(24,H-14,(W-48)*(t%duration)/duration,3);
 return canvas;
}
window.motionPreview={concepts,duration,sample,draw,board,render,pause:()=>{playing=false;playLabel();},inspect:()=>({time,playing,state:sample(time)})};
