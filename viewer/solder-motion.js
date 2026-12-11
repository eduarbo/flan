// SPDX-License-Identifier: GPL-3.0-or-later
import {partURL} from './guide-parts.js';

// The portable solder guide carries a 7 × 7 atlas. Assembly samples its configured CAD live.
export const atlasSide=7;
const travelMs=1800,cycleMs=2150;
export function playAssembly(canvas){
 const figure=canvas.closest('figure');
 let paint,duration=travelMs,visible=false,request=0,last=null,elapsed=0,previous=-1;
 function stop(){cancelAnimationFrame(request);request=0;last=null;}
 function frame(now){
  request=0;
  const loop=figure.dataset.pose==='loop',running=loop&&figure.dataset.paused!=='true';
  if(running&&last!==null)elapsed=(elapsed+Math.min(now-last,100))%(duration+cycleMs-travelMs);
  const t=loop?Math.min(1,elapsed/duration):Number(figure.dataset.pose==='seated');
  if(t!==previous){paint(canvas,t);previous=t;}
  if(running){last=now;request=requestAnimationFrame(frame);}
 }
 function refresh(){stop();if(visible&&paint)frame(performance.now());}
 function select(){if(figure.dataset.pose!=='loop')elapsed=0;refresh();}
 figure.addEventListener('posechange',select);
 return {attach(view){paint=view.draw;duration=view.duration??travelMs;refresh();},show(on){visible=on;refresh();},
  print(on){if(on){stop();if(paint&&visible){paint(canvas,1);previous=1;}}else refresh();},
  dispose(){stop();figure.removeEventListener('posechange',select);}};
}
export function fitMotion(lang,{title,alt,caption,live=false}){
 const es=lang==='es',figure=document.createElement('figure');figure.className='fit-motion';
 const viewport=document.createElement('div');viewport.className='fit-viewport';
 const strip=document.createElement(live?'canvas':'img');
 if(live){strip.width=680;strip.height=528;strip.setAttribute('role','img');strip.setAttribute('aria-label',alt);}
 else strip.alt=alt;
 viewport.append(strip);
 const controls=document.createElement('div');controls.className='fit-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label',title||alt);
 const labels=es?['Separado','Ensamblado','Repetir']:['Exploded','Assembled','Loop'];
 function select(mode){
  figure.dataset.pose=mode;figure.dataset.paused='false';
  for(const b of controls.children){
   b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
   if(b.dataset.mode==='loop')b.textContent=mode==='loop'?(es?'Pausar':'Pause'):labels[2];
  }
 }
 ['open','seated','loop'].forEach((mode,i)=>{const b=document.createElement('button');b.type='button';b.dataset.mode=mode;b.textContent=labels[i];b.onclick=()=>{
  if(mode==='loop'&&figure.dataset.pose==='loop'){
   const pause=figure.dataset.paused!=='true';figure.dataset.paused=String(pause);b.textContent=pause?(es?'Continuar':'Resume'):(es?'Pausar':'Pause');
  }else select(mode);
  figure.dispatchEvent(new Event('posechange'));
 };controls.append(b);});
 select(matchMedia('(prefers-reduced-motion: reduce)').matches?'seated':'loop');
 const text=document.createElement('figcaption');text.textContent=caption;
 if(title){const heading=document.createElement('h3');heading.textContent=title;figure.append(heading);}
 figure.append(viewport,controls,text);return {figure,strip};
}
// What the "How it fits" pictures of a soldering step show.
export function fitCaption(prefix,lang){
 const es=lang==='es';
 if(prefix==='K')return es?'El zócalo se suelda por el reverso. El switch entra desde la cara contraria después de colocar la placa de switches. Aquí se ve solo la unión con la PCB.':'Solder the socket underneath. Insert the switch from the opposite face after fitting the switch plate. This cutaway shows the PCB connection.';
 if(prefix==='U1')return es?'Las dos barras negras mantienen los pines alineados. El lado corto entra en los zócalos y el largo atraviesa el nice!nano. Aquí se ven las puntas antes de recortarlas.':'The two black bars keep the pins aligned. Short posts enter the sockets and long tails pass through the nice!nano. Tails shown before trimming.';
 if(prefix==='J2')return es?'Suelda las colas cortas a la pantalla. Deja libres los cinco postes largos. Aquí el zócalo queda en la PCB y el cabezal queda en la pantalla, lista para el paso de ensamble.':'Solder the short tails to the display. Leave the five long posts free. This step ends with the socket on the PCB and the header on the separate display, ready for assembly.';
 return '';
}
export const fitArt=(prefix,side)=>side+'-'+prefix.toLowerCase()+'-motion';
export function solderMotion(prefix,side,lang){
 const es=lang==='es';
 const {figure,strip}=fitMotion(lang,{title:es?'Cómo encaja':'How it fits',
  alt:prefix==='K'?(es?'Zócalo por debajo de la PCB y switch por encima.':'Socket below the PCB and switch above it.'):prefix==='U1'?(es?'Dos tiras de 12 pines entre los zócalos U1 y el controlador.':'Two 12-pin headers between the U1 sockets and the controller.')
   :(es?'Cabezal soldado a la pantalla y separado del zócalo J2 de la PCB.':'Header soldered to the display and held clear of J2 on the PCB.'),
  caption:fitCaption(prefix,lang)});
 strip.dataset.guideArt=fitArt(prefix,side);strip.src=partURL(strip.dataset.guideArt);
 return figure;
}
const atlasPosition=i=>'translate('+(-100*(i%atlasSide)/atlasSide)+'%,'+(-100*Math.floor(i/atlasSide)/atlasSide)+'%)';
const lastCell=atlasSide**2-1;
const atlasFrames=Array.from({length:lastCell+1},(_,i)=>
 `${100*travelMs/cycleMs*i/lastCell}%{transform:${atlasPosition(i)}}`).join('');
export const motionStyles=`
.fit-motion{margin:14px 0}.fit-viewport{width:100%;max-width:420px;aspect-ratio:340/264;overflow:hidden;background:#e7eae5;border-radius:9px}
.fit-viewport{position:relative}.fit-viewport canvas{display:block;width:100%;height:100%}
.fit-viewport img{position:absolute;top:0;left:0;display:block;width:${100*atlasSide}%;height:${100*atlasSide}%;max-width:none;transform:${atlasPosition(lastCell)}}
[data-pose=open] .fit-viewport img{transform:none}
[data-pose=loop] .fit-viewport img{animation:guide-fit ${cycleMs}ms steps(1,end) infinite}
[data-paused=true] .fit-viewport img{animation-play-state:paused}
@keyframes guide-fit{${atlasFrames}100%{transform:${atlasPosition(lastCell)}}}
.fit-controls{display:flex;gap:4px;flex-wrap:wrap;margin:5px 0}.fit-controls button{min-height:36px;font-size:13px}
@media (pointer:coarse){.fit-controls button{min-height:44px}}
.fit-controls button[aria-pressed=true]{background:var(--ink,#21332d);color:var(--bg0,#fff)}
.fit-motion figcaption{font-size:14px;line-height:1.45}
@media print{.fit-controls{display:none}.fit-viewport img{animation:none!important;transform:${atlasPosition(lastCell)}!important}}
`;
