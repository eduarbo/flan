// SPDX-License-Identifier: GPL-3.0-or-later
import {spoolById} from './filament-swatches.js';
import {ownedRecipe,printableFrame} from './owned-themes.js';

const prefix='flan.pinned-theme.v1/';
// Three, six or eight spools, then the single slots with their own: spools:a|b|…~spool@left/base,right/K01.
// The detail and secondary are written only when they do not follow the rest, so earlier pins keep their id.
export function recipeId({roles,held,parts}){
 const follows=roles.length===8&&(({detail,secondary})=>detail===parts.detail&&secondary===parts.secondary)(ownedRecipe(roles.slice(0,6)).parts);
 const apart=new Map();
 for(const [slot,spool] of Object.entries(held))apart.set(spool.id,[...apart.get(spool.id)||[],slot]);
 return 'spools:'+(follows?roles.slice(0,6):roles).map(spool=>spool.id).join('|')+[...apart].map(([id,slots])=>'~'+id+'@'+slots.join()).join('');
}

export function themeFromId(id){
 if(typeof id!=='string'||!id.startsWith('spools:')||id.length>6000)return null;
 const [main,...apart]=id.slice(7).split('~'),spools=main.split('|').map(spoolById),held={};
 if(!spools.every(Boolean)||![3,6,8].includes(spools.length))return null;
 for(const group of apart){
  const [name,slots]=group.split('@'),spool=spoolById(name);if(!spool||!slots)return null;
  for(const slot of slots.split(',')){if(!/^(left|right)\/\w+$/.test(slot))return null;held[slot]=spool;}
 }
 const recipe=ownedRecipe(spools,held);
 if(spools.length===3&&spools.some(spool=>spool.material!==spools[0].material)||!printableFrame(recipe))return null;
 recipe.id=id;
 const named=spools.length===3?spools:[recipe.parts.base,recipe.parts.plate,recipe.keys.base];
 recipe.name=recipe.material+' · '+[...new Set(named.map(spool=>spool.name))].join(' / ');
 return recipe;
}

// A separate key per pin keeps simultaneous edits to different themes independent.
export function themePins(onChange){
 let entries=new Map();
 function read(){
  const rows=[];
  try{
   for(let i=0;i<localStorage.length;i++){
    const key=localStorage.key(i);if(!key?.startsWith(prefix))continue;
    const recipe=themeFromId(key.slice(prefix.length));
    if(recipe)rows.push([Number(localStorage.getItem(key))||0,recipe]);
   }
  }catch{return;}
  rows.sort(([ta,a],[tb,b])=>tb-ta||a.id.localeCompare(b.id));
  entries=new Map(rows.map(([,recipe])=>[recipe.id,recipe]));
 }
 read();
 window.addEventListener('storage',event=>{
  if(event.key!==null&&!event.key.startsWith(prefix))return;
  read();onChange();
 });
 return {
  all:()=>[...entries.values()],
  has:id=>entries.has(id),
  toggle(recipe){
   const id=recipeId(recipe),key=prefix+id;
   try{
    if(localStorage.getItem(key)!==null)localStorage.removeItem(key);
    else localStorage.setItem(key,String(Date.now()));
   }catch{return false;}
   read();onChange();return true;
  }
 };
}

export function recipeChip(recipe,apply){
 const button=document.createElement('button'),swatch=document.createElement('i'),label=document.createElement('span');
 button.type='button';button.title=recipe.name;
 swatch.setAttribute('aria-hidden','true');swatch.style.cssText='--a:'+recipe.keycaps.base+';--b:'+recipe.base+';--c:'+recipe.frame.accent;
 label.textContent=recipe.name;button.append(swatch,label);button.onclick=()=>apply(recipe);
 return button;
}

export function likeButton(){
 const button=document.createElement('button');button.type='button';button.className='like';
 button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3C6.4 16.3 3.2 13 3.2 9.2a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3c0 3.8-3.2 7.1-8.8 11.1Z"/></svg>';
 return button;
}

// More pins than fit page with the arrows beside the title (or a swipe); the edge that hides some fades.
const PAGER={en:['Previous favorites','Next favorites'],es:['Favoritos anteriores','Favoritos siguientes']};
function pager(section,grid){
 let head=section.querySelector('.owned-theme-head');
 if(!head){
  const title=section.querySelector('.lab');head=document.createElement('div');head.className='pin-head';
  title.replaceWith(head);head.append(title);
 }
 const nav=document.createElement('span');nav.className='pin-pager';nav.hidden=true;
 const arrows=[-1,1].map(step=>{
  const button=document.createElement('button');button.type='button';button.dataset.step=String(step);
  button.innerHTML=`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${step<0?'M10 3 5 8l5 5':'M6 3l5 5-5 5'}"/></svg>`;
  button.onclick=()=>grid.scrollBy({left:step*Math.max(grid.clientWidth-24,60),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  nav.append(button);return button;
 });
 head.append(nav);
 const label=()=>{const words=PAGER[document.documentElement.lang==='es'?'es':'en'];arrows.forEach((button,i)=>button.setAttribute('aria-label',words[i]));};
 let queued=0;
 const update=()=>{
  queued=0;
  const max=grid.scrollWidth-grid.clientWidth,at=grid.scrollLeft;
  nav.hidden=max<=1;arrows[0].disabled=at<=1;arrows[1].disabled=at>=max-1;
  grid.classList.toggle('fade-start',max>1&&at>1);grid.classList.toggle('fade-end',max>1&&at<max-1);
 };
 const later=()=>{if(!queued)queued=requestAnimationFrame(update);};
 grid.addEventListener('scroll',later,{passive:true});
 new ResizeObserver(later).observe(grid);
 new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 label();
 return later;
}

// `like` makes the heart that takes a theme out of the strip; without it the strip only applies themes.
export function pinnedStrip(section,grid,apply,like){
 let list='';const paged=pager(section,grid);
 return (recipes,active)=>{
  const ids=JSON.stringify(recipes.map(theme=>theme.id));
  if(ids!==list){
   list=ids;
   grid.replaceChildren(...recipes.map(recipe=>{
    const button=recipeChip(recipe,apply);button.dataset.pinnedTheme=recipe.id;
    if(!like)return button;
    const chip=document.createElement('div');chip.className='pin-chip';chip.append(button,like(recipe));return chip;
   }));
  }
  section.hidden=!recipes.length;
  for(const button of grid.querySelectorAll('[data-pinned-theme]'))button.setAttribute('aria-pressed',String(button.dataset.pinnedTheme===active));
  paged();
 };
}
