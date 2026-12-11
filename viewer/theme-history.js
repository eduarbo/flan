// SPDX-License-Identifier: GPL-3.0-or-later
// The locks, the spools kept to the parts they are locked to, and the page open for each mix of spools and locks,
// so a reload or an undone lock returns to it.
// A lock holds a whole part ('plate') or one slot of a half ('left/plate', 'right/K01').
import {spoolById} from './filament-swatches.js';
import {themeParts} from './owned-themes.js';

const slot='flan.theme-pages.v1',kept=12;
function read(){
 try{
  const saved=JSON.parse(localStorage.getItem(slot));
  if(saved&&typeof saved.locks==='object'&&saved.locks&&Array.isArray(saved.mixes))return saved;
 }catch{/* Unreadable or unavailable: start again. */}
 return {locks:{},mixes:[]};
}
export function themeHistory(){
 const state=read();
 return {
  locks:()=>Object.fromEntries(Object.entries(state.locks).map(([key,id])=>[key,spoolById(id)]).filter(([key,spool])=>spool&&(themeParts.includes(key)||/^(left|right)\/\w+$/.test(key)))),
  only:()=>new Set(Array.isArray(state.only)?state.only.filter(spoolById):[]),
  page:key=>Math.max(0,Math.floor(Number(state.mixes.find(m=>m?.key===key)?.at)||0)),
  save(key,locks,only,at){
   state.only=[...only];
   state.locks=Object.fromEntries(Object.entries(locks).map(([key,spool])=>[key,spool.id]));
   state.mixes=[{key,at},...state.mixes.filter(m=>m?.key!==key)].slice(0,kept);
   try{localStorage.setItem(slot,JSON.stringify(state));}catch{/* The page still lasts for this tab. */}
  }
 };
}
// The first page, the last and as many around the open one as fit in `room` pixels; null stands for a gap.
export function pageSlots(at,total,room){
 let slots;
 for(const reach of [2,1,0]){
  const from=Math.max(0,Math.min(at-reach,total-1-2*reach)),around=Array.from({length:Math.min(total,2*reach+1)},(_,i)=>from+i);
  // A gap that would hide a single page shows that page.
  slots=[...new Set([0,...around,total-1])].flatMap((page,i,all)=>{const jump=i?page-all[i-1]:1;return jump===2?[page-1,page]:jump>2?[null,page]:[page];});
  if(slots.length*36<=room)break;
 }
 return slots;
}
