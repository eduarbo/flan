// SPDX-License-Identifier: GPL-3.0-or-later
import {frameParts,partOf,partOrder,themeParts} from './owned-themes.js';
import {themeSpace} from './theme-space.js';
import {themeHistory,pageSlots} from './theme-history.js';
import {spoolById} from './filament-swatches.js';
import {filamentReel,filamentLabel} from './filament-identity.js';
import {spoolRows} from './filament-picker.js';
import {skipSpools,watchSpools} from './owned-spools.js';
import {themePins,recipeId,pinnedStrip} from './pinned-themes.js';
import {t,language,onLanguage} from './i18n.js';

const padlock='<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.6"/><path class="open" d="M5.2 7V4.9a2.8 2.8 0 0 1 5.4-1"/><path class="closed" d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2"/></svg>';
function element(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node;}

export function ownedThemeChoices({$,apply,scope,currentRecipe,matches,partSlots,partSpools,assignSlots,preview,onChange}){
 const section=$('owned-themes'),grid=$('owned-theme-grid'),previous=$('owned-previous'),next=$('owned-next'),detail=$('owned-theme-detail'),free=$('free-parts'),mix=$('theme-mix'),numbers=$('owned-page-list');
 const history=themeHistory();
 let page=0,inventory='',mixKey='',cards=[],visible=false,frame=0,spools=[],ownedIds=new Set(),skipped=new Set(),locks=history.locks(),space=themeSpace([]);
 const pins=themePins(onChange),renderPins=pinnedStrip($('pinned-themes'),$('pinned-theme-grid'),apply);
 const pin=$('pin-theme'),remove=$('unpin-theme'),partName=part=>t('spool.role.'+part),number=n=>new Intl.NumberFormat(language()==='es'?'es-MX':'en').format(n);
 function togglePin(){
  const recipe=shownRecipe();if(!recipe)return;
  const ok=pins.toggle(recipe);
  $('pin-status').textContent=ok?'':t('pins.failed');
  if(ok&&document.activeElement===document.body)(section.hidden?$('my-spools'):pin).focus({preventScroll:true});
 }
 pin.onclick=remove.onclick=togglePin;
 // Each part shows its spool in the current design. Locked, it keeps that spool in every proposal.
 // A lock covers a whole part, or single slots when halves or keys differ; those get tiles of their own.
 const fixed=$('theme-parts'),tiles=partOrder.map(makeTile),rows=new Set();let apart=[];
 fixed.append(...tiles.map(x=>x.tile));
 function makeTile(part){
  const tile=element('div','theme-part'),choose=element('button','theme-part-spool'),words=element('span'),name=element('b'),role=element('small'),lock=lockButton();
  const view={part,tile,choose,lock,role,name,words,slots:[],title:''};
  if(part)tile.dataset.themePart=part;choose.type='button';choose.setAttribute('aria-haspopup','dialog');
  words.append(role,name);tile.append(choose,lock);
  choose.onclick=()=>chooseSpool(view,choose);
  lock.onclick=()=>{
   if(view.locked)release(view);
   else if(view.slots.every(x=>x.spool))lockSlots(view.slots);
   else chooseSpool(view,lock);
   if(!lock.isConnected||tile.hidden)fixed.querySelector('.theme-part:not([hidden]) .theme-part-lock').focus({preventScroll:true});
  };
  return view;
 }
 function lockButton(){const lock=element('button','theme-part-lock');lock.type='button';lock.innerHTML=padlock;return lock;}
 function drawLock(lock,locked,part){lock.setAttribute('aria-pressed',String(locked));lock.title=t(locked?'parts.unlock':'parts.lock',{part});lock.setAttribute('aria-label',lock.title);}
 free.onclick=()=>{locks={};restart();fixed.querySelector('.theme-part-lock').focus({preventScroll:true});};
 const isLocked=(slots,spool)=>slots.every(x=>(locks[x.key]||locks[x.part])===spool);
 // Lock some slots to one spool, or each to the one it has now.
 function lockSlots(slots,spool){
  const all=partSlots(),keys=new Set(slots.map(x=>x.key)),next={...locks},given=new Set();
  const set=(key,value)=>{next[key]=value;given.add(key);};
  for(const part of themeParts){
   const whole=all.filter(x=>x.part===part),mine=slots.filter(x=>x.part===part),first=spool||mine[0]?.spool;
   if(whole.every(x=>keys.has(x.key))&&(spool||mine.every(x=>x.spool===first))){for(const x of whole)delete next[x.key];set(part,first);}
   else for(const x of mine)set(x.key,spool||x.spool);
  }
  // The frame is one print: a new polymer on one of its parts releases the locks of another polymer on the rest.
  const side=scope(),inFrame=key=>{const [half,slot]=key.includes('/')?key.split('/'):[null,key];return frameParts.includes(slot)&&(!half||side==='both'||half===side);};
  const polymer=[...given].filter(inFrame).map(key=>next[key].material)[0];
  if(polymer)for(const key of Object.keys(next))if(inFrame(key)&&!given.has(key)&&next[key].material!==polymer)delete next[key];
  locks=next;restart();
 }
 function release({part,slots}){
  const next={...locks};
  if(part)delete next[part];
  else for(const x of slots){if(next[x.key])delete next[x.key];else delete next[x.part];}
  locks=next;restart();
 }
 function chooseSpool(view,trigger){
  const {dialog,body,show}=spoolDialog(view.title,trigger),{slots}=view;
  const pick=spool=>{dialog.close();if(spool){lockSlots(slots,spool);assignSlots(slots,spool);}else release(view);};
  const any=element('button','part-any',t('parts.any'));any.type='button';any.dataset.spool='';any.setAttribute('aria-pressed',String(!view.locked));any.onclick=()=>pick(null);
  const {grid:rows}=spoolRows(byMaterial(),spool=>{
   const button=element('button');button.type='button';button.dataset.spool=spool.id;button.setAttribute('aria-pressed',String(view.locked&&view.spool===spool));
   button.append(filamentReel(spool),filamentLabel(spool));button.onclick=()=>pick(spool);return button;
  });
  body.append(any,rows);show();
 }
 // The locks of the rows in the list of filaments, which groups the same slots its own way.
 const slotsOf=members=>members.map(([side,slot])=>({key:side+'/'+slot,side,slot,part:partOf(slot)}));
 const rowLocks={
  clear:()=>rows.clear(),
  button(members,spool,name,assign){
   if(!spools.length)return null;
   const lock=lockButton(),slots=slotsOf(members),draw=()=>drawLock(lock,isLocked(slots,spool),name);
   lock.dataset.lock=slots[0].key;rows.add(draw);draw();
   lock.onclick=()=>{
    if(isLocked(slots,spool))release({slots});else{lockSlots(slots,spool);assign();}
    if(!lock.isConnected)document.querySelector('[data-lock="'+slots[0].key+'"]')?.focus({preventScroll:true});
   };
   return lock;
  },
  follow(members,from,to){const slots=slotsOf(members);if(isLocked(slots,from))lockSlots(slots,to);}
 };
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
   if(!on)locks=Object.fromEntries(Object.entries(locks).filter(([,spool])=>!list.includes(spool)));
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
 // The slots locked on their own, one group per part and half, or per spool for the keys.
 function heldGroups(held){
  const groups=new Map();
  for(const [key,spool] of Object.entries(held)){
   const [side,slot]=key.split('/'),part=partOf(slot),id=[part===slot?side+part:'',spool.id].join('|');
   if(!groups.has(id))groups.set(id,{id,part,side,spool,keys:[],own:part===slot});
   groups.get(id).keys.push(key);
  }
  return [...groups.values()].sort((a,b)=>partOrder.indexOf(a.part)-partOrder.indexOf(b.part)).map(group=>({...group,
   title:group.own?partName(group.part)+' · '+t('side.'+group.side):group.keys.length===1?t('parts.key'):t('parts.keys',{n:group.keys.length})}));
 }
 function describe(recipe){
  const {parts,keys}=recipe,spoolsOf={...parts,keycaps:keys.base,thumbs:keys.thumbs[0]};
  return [...partOrder.map(part=>partName(part)+' · '+spoolsOf[part].name),...heldGroups(recipe.held).map(({title,spool})=>title+' · '+spool.name)].join(' / ');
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
 function drawTile(view,title,locked,shown,mixed){
  const {tile,choose,lock,role,name,words}=view,key=[title,mixed,shown?.id].join();
  Object.assign(view,{title,locked:Boolean(locked),spool:shown});tile.classList.toggle('locked',view.locked);
  role.textContent=title;name.textContent=mixed?t('mixed'):shown?shown.name:t('parts.any');
  if(tile.dataset.key!==key){tile.dataset.key=key;choose.replaceChildren(shown&&!mixed?filamentReel(shown):element('i','part-any-mark'),words);}
  choose.title=shown&&!mixed?shown.series+' · '+shown.name:'';
  choose.setAttribute('aria-label',t('parts.choose',{part:title})+' · '+name.textContent);drawLock(lock,view.locked,title);
 }
 const frameOrCase=part=>part!=='keycaps'&&part!=='thumbs';
 function syncParts(){
  const all=partSlots(),groups=heldGroups(heldNow());
  for(const view of tiles){
   // Slots with a lock of their own leave the tile of their part, which goes away once it has none.
   const slots=all.filter(x=>x.part===view.part),rest=slots.filter(x=>!locks[x.key]),locked=locks[view.part];
   view.tile.hidden=!rest.length;view.slots=rest;
   const half=rest.length<slots.length&&frameOrCase(view.part)&&new Set(rest.map(x=>x.side)).size===1;
   if(rest.length)drawTile(view,partName(view.part)+(half?' · '+t('side.'+rest[0].side):''),locked,locked||rest[0].spool,!locked&&rest.some(x=>x.spool!==rest[0].spool));
  }
  const ids=groups.map(group=>group.id).join();
  if(fixed.dataset.apart!==ids){fixed.dataset.apart=ids;for(const view of apart)view.tile.remove();apart=groups.map(()=>makeTile(null));fixed.append(...apart.map(x=>x.tile));}
  for(const [i,group] of groups.entries()){apart[i].slots=all.filter(x=>group.keys.includes(x.key));drawTile(apart[i],group.title,true,group.spool,false);}
  for(const draw of rows)draw();
  free.hidden=!Object.keys(locks).length;
  mix.hidden=spools.length<2;mix.querySelector('b').textContent=t('mix.count',{n:used().length,total:spools.length});
 }
 const heldNow=()=>Object.fromEntries(partSlots().filter(x=>locks[x.key]).map(x=>[x.key,locks[x.key]]));
 // What the proposals depend on: the spools, the parts locked and the slots locked on their own.
 function plan(){
  const held=heldNow(),all=partSlots(),whole={};
  for(const part of themeParts){const slots=all.filter(x=>x.part===part);whole[part]=slots.every(x=>held[x.key])?held[slots[0].key]:locks[part]||null;}
  return {held,whole,key:JSON.stringify([used().map(s=>s.id).sort(),themeParts.map(part=>whole[part]?.id||0),Object.entries(held).map(([key,spool])=>key+'='+spool.id).sort()])};
 }
 const shownRecipe=()=>currentRecipe(heldNow())||pins.all().find(matches)||null;
 function sync(){
  if(plan().key!==mixKey)return restart();
  const side=scope(),target=t(side==='both'?'seg.both':'side.'+side),kept=new Set(Object.values(locks));
  const applied=shownRecipe(),id=applied&&recipeId(applied),pinned=pins.has(id);
  const selected=applied&&(pinned||applied.spools.every(spool=>ownedIds.has(spool.id)||kept.has(spool)))?applied:null;
  renderPins(pins.all(),id);syncParts();
  pin.disabled=!selected;
  pin.setAttribute('aria-pressed',String(pinned));pin.textContent=t(pinned?'pins.on':'pins.pin');
  remove.hidden=!pinned;
  for(const {button,recipe} of cards){
   const active=Boolean(selected&&recipeId(recipe)===id);
   button.setAttribute('aria-pressed',String(active));
   const label=recipe.material+' · '+describe(recipe)+', '+target;
   button.title=label;button.setAttribute('aria-label',label);
  }
  detail.textContent=selected?describe(selected):'';
  schedule();
  return selected?t('library.title'):null;
 }
 function show(){
  const mixed=new Set(spools.map(s=>s.material)).size>1;
  cards=space.page(page).map(recipe=>{
   const button=element('button','preview-card'),image=element('img'),colors=element('span','theme-colors');
   button.type='button';button.dataset.recipe=recipe.material;
   image.width=240;image.height=160;image.alt='';
   colors.append(...[...new Set(recipe.spools.map(s=>s.hex))].map(hex=>{const dot=element('i');dot.style.background=hex;return dot;}));
   button.append(image,colors);if(mixed)button.append(element('small','',recipe.material));
   button.onclick=()=>apply(recipe);
   return {button,image,recipe};
  });
  grid.replaceChildren(...cards.map(card=>card.button));
  if(!cards.length){const empty=element('p','micro',t('mix.none'));empty.dataset.t='mix.none';grid.append(empty);}
  previous.disabled=page===0;next.disabled=page>=space.pages-1;
  $('owned-pages').hidden=$('owned-total').hidden=space.pages<2;
  if(spools.length)history.save(mixKey,locks,page);
  drawPages();
  return sync();
 }
 function pageButton(at){
  const button=element('button','',at===null?'…':number(at+1));button.type='button';
  if(at===null){button.title=t('library.goto');button.onclick=askPage;}
  else{
   button.dataset.page=at+1;if(at===page)button.setAttribute('aria-current','page');
   button.onclick=()=>open(at);
  }
  button.setAttribute('aria-label',at===null?t('library.goto'):t('library.page',{n:number(at+1)}));return button;
 }
 function drawPages(){
  numbers.replaceChildren(...pageSlots(page,Math.max(1,space.pages),numbers.clientWidth||270).map(pageButton));
  $('owned-total').textContent=t('library.combinations',{n:number(space.total)+(space.more?'+':'')});
 }
 let room=0;
 new ResizeObserver(()=>{if(numbers.clientWidth!==room&&!numbers.querySelector('input')){room=numbers.clientWidth;drawPages();}}).observe(numbers);
 onLanguage(drawPages);
 function open(at,focus=true){page=Math.max(0,Math.min(space.pages-1,at));show();if(focus)numbers.querySelector('[aria-current]').focus({preventScroll:true});}
 // A gap turns into a field for the page number, between the first page and the last.
 function askPage(){
  const field=element('input');field.type='text';field.inputMode='numeric';field.enterKeyHint='go';field.setAttribute('aria-label',t('library.goto'));
  const close=(go,focus)=>{
   const at=Number(field.value.replace(/\D/g,''));field.onblur=null;
   if(go&&at)open(at-1,focus);else{drawPages();if(focus)numbers.querySelector('[aria-current]').focus({preventScroll:true});}
  };
  field.onkeydown=event=>{if(event.key==='Enter'||event.key==='Escape'){event.preventDefault();event.stopPropagation();close(event.key==='Enter',true);}};
  field.onblur=()=>close(true,false);numbers.replaceChildren(pageButton(0),field,pageButton(space.pages-1));field.focus({preventScroll:true});
 }
 const used=()=>spools.filter(spool=>!skipped.has(spool.id));
 function restart(){
  const {held,whole,key}=plan();mixKey=key;
  space=themeSpace(used(),whole,{held});page=Math.min(Math.max(0,space.pages-1),history.page(key));return show();
 }
 function turn(step,button,other){page+=step;show();if(button.disabled)other.focus({preventScroll:true});}
 previous.onclick=()=>turn(-1,previous,next);
 next.onclick=()=>turn(1,next,previous);
 return {
  locks:rowLocks,
  update(owned,left){
   const ids=JSON.stringify([[...owned].sort(),[...left].sort()]);
   if(ids!==inventory){
    locks=Object.fromEntries(Object.entries(locks).filter(([,spool])=>owned.has(spool.id)||!ownedIds.has(spool.id)));
    inventory=ids;ownedIds=new Set(owned);skipped=left;spools=[...owned].map(spoolById);
    section.hidden=!spools.length;
    return restart();
   }
   return sync();
  },
  focus(){const button=grid.querySelector('[aria-pressed=true]')||grid.querySelector('button');button?.focus();}
 };
}
