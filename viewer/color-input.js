// SPDX-License-Identifier: GPL-3.0-or-later
// A swatch button opens a palette in the page (no system colour dialog); every colour is also plain copyable text.
// The original input stays hidden and keeps the value and its input/change events for the rest of the page.
import {chooseFilament} from './filament-picker.js';
import {t,onLanguage} from './i18n.js';
const byte=n=>Math.round(n*255).toString(16).padStart(2,'0');
function hsl(h,s,l){const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1));};return '#'+byte(f(0))+byte(f(8))+byte(f(4));}
// Eight hues in four tones, then eight neutrals: one row each in an eight-column grid.
const swatches=[...[[.7,.85],[.65,.65],[.6,.45],[.55,.28]].flatMap(([s,l])=>[0,25,48,100,165,210,265,325].map(h=>hsl(h,s,l))),
 '#ffffff','#e9e4d8','#c8c3b8','#9a968e','#6b6862','#45433f','#25231f','#000000'];
let palettes=0;
export function normalizeHex(value){
 const hex=value.trim().replace(/^#/,'');
 if(/^[0-9a-f]{3}$/i.test(hex))return '#'+[...hex].map(c=>c+c).join('').toLowerCase();
 return /^[0-9a-f]{6}$/i.test(hex)?'#'+hex.toLowerCase():null;
}
// name: what the swatch colours, in the page's language
export function enhanceColorInput(swatch,name=()=>swatch.getAttribute('aria-label'),selectSpool,currentSpool){
 const editor=document.createElement('div');editor.className='color-editor';
 swatch.before(editor);editor.append(swatch);swatch.classList.add('native-color');swatch.tabIndex=-1;swatch.setAttribute('aria-hidden','true');
 const open=document.createElement('button');open.type='button';open.className='swatch-button';open.setAttribute('aria-expanded','false');
 const pop=document.createElement('div');pop.className='swatch-popover';pop.id=(swatch.id||'color')+'-palette-'+(++palettes);pop.setAttribute('role','group');
 const floating=typeof pop.togglePopover==='function';if(floating)pop.popover='auto';else pop.hidden=true;
 open.setAttribute('aria-controls',pop.id);
 for(const color of swatches){
  const b=document.createElement('button');b.type='button';b.dataset.color=color;b.style.background=color;b.setAttribute('aria-label',color);b.title=color;
  b.onclick=()=>{hex.value=color;commit();close();open.focus({preventScroll:true});};pop.append(b);
 }
 const close=()=>{if(floating)pop.hidePopover();else{pop.hidden=true;open.setAttribute('aria-expanded','false');}};
 function place(){
  const r=open.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight;
  pop.style.left=Math.min(Math.max(8,r.left),innerWidth-w-8)+'px';
  pop.style.top=(r.bottom+6+h>innerHeight-8?Math.max(8,r.top-h-6):r.bottom+6)+'px';
 }
 function shown(){open.setAttribute('aria-expanded','true');place();(pop.querySelector(`[data-color="${swatch.value.toLowerCase()}"]`)||pop.firstElementChild).focus({preventScroll:true});}
 if(floating)pop.addEventListener('toggle',event=>{if(event.newState==='open')shown();else open.setAttribute('aria-expanded','false');});
 open.onclick=()=>{if(floating)pop.togglePopover();else{pop.hidden=!pop.hidden;if(pop.hidden)open.setAttribute('aria-expanded','false');else shown();}};
 // Arrow keys move through the grid; Escape closes only the grid (marked handled, so the panel's Escape skips it).
 pop.addEventListener('keydown',event=>{
  const columns=getComputedStyle(pop).gridTemplateColumns.split(' ').length;
  const items=[...pop.children],i=items.indexOf(document.activeElement),step={ArrowRight:1,ArrowLeft:-1,ArrowDown:columns,ArrowUp:-columns}[event.key];
  if(step&&i>=0){event.preventDefault();items[Math.min(items.length-1,Math.max(0,i+step))].focus();}
  else if(event.key==='Escape'){event.preventDefault();if(floating)pop.hidePopover();else close();open.focus();}
 });
 swatch.after(open,pop);
 function paint(values){
  const distinct=[...new Set(values.map(v=>v.toLowerCase()))];
  // Several colours at once show as slices of each, never as one solid swatch.
  open.style.background=distinct.length>1?`conic-gradient(${distinct.slice(0,6).map((c,i,a)=>`${c} ${i/a.length*360}deg ${(i+1)/a.length*360}deg`).join(',')})`:distinct[0];
  open.classList.toggle('mixed',distinct.length>1);
  open.setAttribute('aria-label',distinct.length>1?t('swatch.mixed',{name:name()}):t('swatch.open',{name:name()})+' · '+distinct[0]);
 }
 let painted=[swatch.value];
 const hex=document.createElement('input');hex.id=swatch.id+'-hex';hex.type='text';hex.className='hex-input';hex.spellcheck=false;hex.autocomplete='off';hex.setAttribute('autocapitalize','off');
 const copy=document.createElement('button');copy.type='button';copy.className='copy-color';
 const notice=document.createElement('small');notice.id=hex.id+'-notice';notice.className='color-notice';notice.setAttribute('role','status');hex.setAttribute('aria-describedby',notice.id);
 const spoolButton=document.createElement('button');spoolButton.type='button';spoolButton.className='choose-spool';
 spoolButton.onclick=()=>chooseFilament(swatch.value,selectSpool,mixed?undefined:currentSpool?.(swatch.value));
 editor.append(hex,copy);if(selectSpool)editor.append(spoolButton);editor.append(notice);
 let mixed=false,committing=false,last='';
 function label(){paint(painted);pop.setAttribute('aria-label',t('swatch.open',{name:name()}));spoolButton.textContent=t('spool.pick');spoolButton.setAttribute('aria-label',name()+' · '+t('spool.pick'));hex.setAttribute('aria-label',t('hex.label',{name:name()}));copy.textContent=t('hex.copyText');copy.setAttribute('aria-label',t('hex.copy',{name:name()}));hex.placeholder=mixed?t('hex.mixed'):'#RRGGBB';}
 label();onLanguage(label);
 function clear(){hex.removeAttribute('aria-invalid');notice.textContent='';}
 function commit(){
  const color=normalizeHex(hex.value);if(!color){if(!mixed||hex.value){hex.setAttribute('aria-invalid','true');notice.textContent=t('hex.invalid');}return false;}
  clear();committing=true;hex.value=color;swatch.value=color;painted=[color];paint(painted);
  swatch.dispatchEvent(new Event('input',{bubbles:true}));swatch.dispatchEvent(new Event('change',{bubbles:true}));committing=false;return true;
 }
 hex.addEventListener('focus',()=>hex.select());
 hex.addEventListener('input',()=>{clear();copy.disabled=swatch.disabled||!normalizeHex(hex.value);if(/^#?[0-9a-f]{6}$/i.test(hex.value.trim()))commit();});
 hex.addEventListener('change',commit);
 hex.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();commit();}else if(event.key==='Escape'){const restored=mixed?'':swatch.value;if(hex.value===restored&&!hex.hasAttribute('aria-invalid'))return;event.preventDefault();clear();hex.value=restored;copy.disabled=mixed;hex.select();}});
 copy.onclick=async()=>{
  const color=normalizeHex(hex.value);if(!color)return;
  try{await navigator.clipboard.writeText(color);notice.textContent=t('hex.copied');}
  catch{hex.focus();hex.select();notice.textContent=t('hex.selected');}
 };
 return {sync(values,disabled=swatch.disabled){
  mixed=new Set(values.map(v=>v.toLowerCase())).size>1;swatch.disabled=disabled;hex.disabled=disabled;spoolButton.disabled=disabled;open.disabled=disabled;
  painted=values;paint(values);
  const current=JSON.stringify(values);
  if(committing||current!==last||document.activeElement!==hex){hex.value=mixed?'':values[0].toLowerCase();clear();}last=current;
  hex.placeholder=mixed?t('hex.mixed'):'#RRGGBB';copy.disabled=disabled||!normalizeHex(hex.value);
 }};
}
