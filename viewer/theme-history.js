// SPDX-License-Identifier: GPL-3.0-or-later
// The pages of proposals already seen, for each mix of spools and locked parts, so a reload opens on the same page.
import {spoolById} from './filament-swatches.js';
import {themeParts,printableFrame} from './owned-themes.js';

const slot='flan.theme-pages.v1',kept=12;
function read(){
 try{
  const saved=JSON.parse(localStorage.getItem(slot));
  if(saved&&typeof saved.locks==='object'&&saved.locks&&Array.isArray(saved.mixes))return saved;
 }catch{/* Unreadable or unavailable: start again. */}
 return {locks:{},mixes:[]};
}
// Pages hold positions in the mix's own list of spools.
const listOf=(spools,locks)=>[...new Set([...spools.map(s=>s.id).sort(),...themeParts.map(part=>locks[part]?.id).filter(Boolean)])];
const keyOf=(spools,locks)=>JSON.stringify([spools.map(s=>s.id).sort(),themeParts.map(part=>locks[part]?.id||0)]);
export function themeHistory(){
 const state=read();
 return {
  locks:()=>Object.fromEntries(themeParts.map(part=>[part,spoolById(state.locks[part])]).filter(([,spool])=>spool)),
  open(spools,locks){
   const mix=state.mixes.find(m=>m?.key===keyOf(spools,locks)),list=listOf(spools,locks).map(spoolById);
   try{
    const pages=mix.pages.map(page=>page.map(roles=>roles.map(i=>list[i])));
    if(pages.every(page=>page.length&&page.every(roles=>roles.length===themeParts.length&&roles.every(Boolean)&&printableFrame(roles))))return {pages,at:Math.max(0,Math.min(pages.length-1,mix.at|0))};
   }catch{/* Nothing saved for this mix. */}
   return {pages:[],at:0};
  },
  save(spools,locks,pages,at){
   const key=keyOf(spools,locks),list=listOf(spools,locks);
   state.locks=Object.fromEntries(themeParts.filter(part=>locks[part]).map(part=>[part,locks[part].id]));
   state.mixes=[{key,at,pages:pages.map(page=>page.map(recipe=>recipe.roles.map(s=>list.indexOf(s.id))))},...state.mixes.filter(m=>m?.key!==key)].slice(0,kept);
   try{localStorage.setItem(slot,JSON.stringify(state));}catch{/* The pages still last for this tab. */}
  }
 };
}
// First, last and the pages around the current one. A gap jumps to its middle.
export function pageSlots(at,total){
 if(total<=7)return Array.from({length:total},(_,i)=>({page:i}));
 const from=Math.max(1,Math.min(at-1,total-5)),to=Math.min(total-2,Math.max(at+1,4));
 const gap=(a,b)=>({page:Math.round((a+b)/2),gap:b-a>2});
 const middle=Array.from({length:to-from+1},(_,i)=>({page:from+i}));
 return [{page:0},...(from>1?[gap(0,from)]:[]),...middle,...(to<total-2?[gap(to,total-1)]:[]),{page:total-1}];
}
