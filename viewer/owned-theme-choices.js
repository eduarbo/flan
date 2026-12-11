// SPDX-License-Identifier: GPL-3.0-or-later
import {themeParts,themeStream} from './owned-themes.js';
import {themeHistory,pageSlots} from './theme-history.js';
import {spoolById} from './filament-swatches.js';
import {filamentReel,filamentLabel} from './filament-identity.js';
import {spoolRows} from './filament-picker.js';
import {skipSpools,watchSpools} from './owned-spools.js';
import {themePins,recipeId,pinnedStrip} from './pinned-themes.js';
import {t} from './i18n.js';

const padlock='<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.6"/><path class="open" d="M5.2 7V4.9a2.8 2.8 0 0 1 5.4-1"/><path class="closed" d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2"/></svg>';
function element(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node;}

export function ownedThemeChoices({$,apply,scope,currentRecipe,partSpools,assignPart,preview,onChange}){
 const section=$('owned-themes'),grid=$('owned-theme-grid'),previous=$('owned-previous'),next=$('owned-next'),detail=$('owned-theme-detail'),free=$('free-parts'),mix=$('theme-mix'),numbers=$('owned-page-list');
 const history=themeHistory();
 let page=0,visited=0,inventory='',cards=[],visible=false,frame=0,spools=[],ownedIds=new Set(),skipped=new Set(),locks=history.locks(),stream=()=>[];
 const pins=themePins(onChange),renderPins=pinnedStrip($('pinned-themes'),$('pinned-theme-grid'),apply);
 const pin=$('pin-theme'),remove=$('unpin-theme'),partName=part=>t('spool.role.'+part);
 function togglePin(){
  const recipe=currentRecipe();if(!recipe)return;
  const ok=pins.toggle(recipe);
  $('pin-status').textContent=ok?'':t('pins.failed');
  if(ok&&document.activeElement===document.body)(section.hidden?$('my-spools'):pin).focus({preventScroll:true});
 }
 pin.onclick=remove.onclick=togglePin;
 // Each part shows its spool in the current design. Locked, it keeps that spool in every proposal.
 const tiles=themeParts.map(part=>{
  const tile=element('div','theme-part'),choose=element('button','theme-part-spool'),words=element('span'),name=element('b'),lock=element('button','theme-part-lock');
  tile.dataset.themePart=part;choose.type=lock.type='button';choose.setAttribute('aria-haspopup','dialog');lock.innerHTML=padlock;
  const role=element('small');words.append(role,name);tile.append(choose,lock);
  choose.onclick=()=>choosePart(part,choose);
  lock.onclick=()=>{
   const spool=tile.spool;
   if(locks[part])setLock(part,null);else if(spool)setLock(part,spool);else choosePart(part,lock);
  };
  return {part,tile,choose,lock,role,name,words};
 });
 $('theme-parts').append(...tiles.map(x=>x.tile));
 free.onclick=()=>{locks={};restart();$('theme-parts').querySelector('.theme-part-lock').focus({preventScroll:true});};
 const frameParts={frame:'accent',accent:'frame'};
 function setLock(part,spool){
  locks={...locks,[part]:spool};
  // The frame is one print: a new polymer on its body releases a lock on its accent, and the other way round.
  const other=frameParts[part];if(spool&&locks[other]&&locks[other].material!==spool.material)locks[other]=null;
  restart();
 }
 function choosePart(part,trigger){
  const {dialog,body,show}=spoolDialog(partName(part),trigger),pick=spool=>{dialog.close();setLock(part,spool);if(spool)assignPart(part,spool);};
  const any=element('button','part-any',t('parts.any'));any.type='button';any.dataset.spool='';any.setAttribute('aria-pressed',String(!locks[part]));any.onclick=()=>pick(null);
  const {grid:rows}=spoolRows(byMaterial(),spool=>{
   const button=element('button');button.type='button';button.dataset.spool=spool.id;button.setAttribute('aria-pressed',String(locks[part]===spool));
   button.append(filamentReel(spool),filamentLabel(spool));button.onclick=()=>pick(spool);return button;
  });
  body.append(any,rows);show();
 }
 // The owned spools the proposals may use. One left out stays in My spools, and can still be put on a part by hand.
 mix.onclick=()=>{
  const {dialog,body,show}=spoolDialog(t('mix.title'),mix),all=element('button','part-any',t('mix.all'));
  dialog.classList.add('mix-picker');all.type='button';
  const {grid:rows}=spoolRows(byMaterial(),spool=>{
   const button=element('button'),mark=element('span','library-mark');button.type='button';button.dataset.spool=spool.id;mark.setAttribute('aria-hidden','true');
   button.append(filamentReel(spool),filamentLabel(spool),mark);
   button.onclick=()=>use([spool],skipped.has(spool.id));return button;
  },spools.length);
  function use(list,on){
   // Leaving a spool out also takes it off the parts locked to it.
   if(!on)for(const part of themeParts)if(list.includes(locks[part]))locks={...locks,[part]:null};
   skipSpools(list,!on);
  }
  all.onclick=()=>use(spools.filter(spool=>skipped.has(spool.id)),true);
  function marks(){
   for(const button of rows.children){const on=!skipped.has(button.dataset.spool);button.setAttribute('aria-pressed',String(on));button.lastChild.textContent=on?'✓':'+';}
   all.setAttribute('aria-pressed',String(!spools.some(spool=>skipped.has(spool.id))));
  }
  marks();const unwatch=watchSpools(marks);dialog.addEventListener('close',unwatch,{once:true});
  body.append(all,rows);show();
 };
 const byMaterial=()=>[...spools].sort((a,b)=>a.material.localeCompare(b.material)||a.lab[0]-b.lab[0]);
 function spoolDialog(name,trigger){
  const dialog=element('dialog','filament-picker part-picker'),header=element('div','dialog-heading'),title=element('h2','title',name),close=element('button','',t('library.done')),body=element('div','dialog-body');
  title.id='part-picker-title';title.tabIndex=-1;dialog.setAttribute('aria-labelledby',title.id);close.type='button';close.onclick=()=>dialog.close();header.append(title,close);
  dialog.addEventListener('close',()=>{dialog.remove();trigger.focus({preventScroll:true});},{once:true});
  return {dialog,body,show(){dialog.append(header,body);document.body.append(dialog);dialog.showModal();title.focus({preventScroll:true});}};
 }
 function describe(recipe){
  const [base,plate,frame,accent,keycaps,thumbs]=recipe.roles.length===3?[recipe.roles[0],recipe.roles[0],recipe.roles[0],recipe.roles[2],recipe.roles[1],recipe.roles[2]]:recipe.roles;
  return themeParts.map((part,i)=>partName(part)+' · '+[base,plate,frame,accent,keycaps,thumbs][i].name).join(' / ');
 }
 function draw(){
  frame=0;if(!visible||section.hidden)return;
  const side=scope()==='right'?'right':'left',shape=preview.shape(side);
  if(!shape)return;
  const pending=cards.filter(card=>card.shape!==shape);
  if(!pending.length)return;
  preview.batch(()=>{
   for(const card of pending){
    card.image.src=preview.image(card.recipe,side);
    card.shape=shape;
   }
  });
 }
 function schedule(){if(visible&&!frame)frame=requestAnimationFrame(draw);}
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();}).observe(section);
 function syncParts(){
  const now=partSpools();
  for(const {part,tile,choose,lock,role,name,words} of tiles){
   const locked=locks[part],shown=locked||(ownedIds.has(now[part]?.id)?now[part]:null),key=[part,shown?.id].join();
   tile.spool=shown;tile.classList.toggle('locked',Boolean(locked));
   role.textContent=partName(part);name.textContent=shown?shown.name:t('parts.any');
   if(tile.dataset.key!==key){tile.dataset.key=key;choose.replaceChildren(shown?filamentReel(shown):element('i','part-any-mark'),words);}
   choose.title=shown?shown.series+' · '+shown.name:'';
   choose.setAttribute('aria-label',t('parts.choose',{part:partName(part)})+' · '+name.textContent);
   lock.setAttribute('aria-pressed',String(Boolean(locked)));lock.title=t(locked?'parts.unlock':'parts.lock',{part:partName(part)});lock.setAttribute('aria-label',lock.title);
  }
  free.hidden=!Object.values(locks).some(Boolean);
  mix.hidden=spools.length<2;mix.querySelector('b').textContent=t('mix.count',{n:used().length,total:spools.length});
 }
 function sync(){
  const side=scope(),target=t(side==='both'?'seg.both':'side.'+side);
  const applied=currentRecipe(),id=applied&&recipeId(applied),pinned=pins.has(id);
  const selected=applied&&(pinned||applied.spools.every(spool=>ownedIds.has(spool.id)))?applied:null;
  renderPins(pins.all(),id);syncParts();
  pin.disabled=!selected;
  pin.setAttribute('aria-pressed',String(pinned));pin.textContent=t(pinned?'pins.on':'pins.pin');
  remove.hidden=!pinned;
  for(const {button,recipe} of cards){
   const active=Boolean(selected&&recipe.roles.every((spool,i)=>spool===selected.roles[i]));
   button.setAttribute('aria-pressed',String(active));
   const label=recipe.material+' · '+describe(recipe)+', '+target;
   button.title=label;button.setAttribute('aria-label',label);
  }
  for(const button of numbers.children)button.setAttribute('aria-label',t('library.page',{n:button.dataset.page}));
  detail.textContent=selected?describe(selected):'';
  schedule();
  return selected?t('library.title'):null;
 }
 function show(){
  const mixed=new Set(spools.map(s=>s.material)).size>1;
  cards=stream(page).map(recipe=>{
   const button=element('button','preview-card'),image=element('img'),colors=element('span','theme-colors');
   button.type='button';button.dataset.recipe=recipe.material;
   image.width=240;image.height=160;image.alt='';
   colors.append(...[...new Set(recipe.roles.map(s=>s.hex))].map(hex=>{const dot=element('i');dot.style.background=hex;return dot;}));
   button.append(image,colors);if(mixed)button.append(element('small','',recipe.material));
   button.onclick=()=>apply(recipe);
   return {button,image,recipe};
  });
  grid.replaceChildren(...cards.map(card=>card.button));
  if(!cards.length){const empty=element('p','micro',t('mix.none'));empty.dataset.t='mix.none';grid.append(empty);}
  previous.disabled=page===0;next.disabled=!stream(page+1).length;
  $('owned-pages').hidden=previous.disabled&&next.disabled;
  if(cards.length){visited=Math.max(visited,page+1);history.save(used(),locks,Array.from({length:visited},(_,i)=>stream(i)),page);}
  numbers.replaceChildren(...pageSlots(page,visited).map(slot=>{
   const button=element('button','',slot.gap?'…':String(slot.page+1));button.type='button';button.dataset.page=slot.page+1;
   if(slot.page===page)button.setAttribute('aria-current','page');
   button.onclick=()=>{page=slot.page;show();numbers.querySelector('[aria-current]').focus({preventScroll:true});};
   return button;
  }));
  return sync();
 }
 const used=()=>spools.filter(spool=>!skipped.has(spool.id));
 function restart(){
  const past=history.open(used(),locks);
  page=past.at;visited=past.pages.length;stream=themeStream(used(),locks,past.pages);return show();
 }
 function turn(step,button,other){page+=step;show();if(button.disabled)other.focus({preventScroll:true});}
 previous.onclick=()=>turn(-1,previous,next);
 next.onclick=()=>turn(1,next,previous);
 return {
  update(owned,left){
   const ids=JSON.stringify([[...owned].sort(),[...left].sort()]);
   if(ids!==inventory){
    inventory=ids;ownedIds=owned;skipped=left;spools=[...owned].map(spoolById);
    for(const [part,spool] of Object.entries(locks))if(spool&&!owned.has(spool.id))locks[part]=null;
    section.hidden=!spools.length;
    return restart();
   }
   return sync();
  },
  focus(){const button=grid.querySelector('[aria-pressed=true]')||grid.querySelector('button');button?.focus();}
 };
}
