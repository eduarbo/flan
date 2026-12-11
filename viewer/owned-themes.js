// SPDX-License-Identifier: GPL-3.0-or-later
// A recipe gives one owned spool to each part. Case, plate and keys are separate prints, so they may use
// different polymers; the frame is one multicolor print, so its accents share the polymer of its body.
export const themeParts=['base','plate','frame','accent','keycaps','thumbs'];
const hexOf=spool=>spool.hex.toLowerCase();
export const frameMate=(frame,others)=>others.find(s=>s&&s.material===frame.material&&s.hex!==frame.hex)||frame;

// Six spools in the order of themeParts. Pins saved before the parts were independent hold three:
// case, keys and accent, with the plate and frame in the case color.
export function ownedRecipe(...roles){
 const old=roles.length===3,[base,plate,frame,accent,keycaps,thumbs]=old?[roles[0],roles[0],roles[0],roles[2],roles[1],roles[2]]:roles;
 const detail=old?keycaps:frameMate(frame,[keycaps,accent,base,plate,thumbs]);
 const thumbRow=old?[accent,keycaps,accent]:[thumbs,thumbs,thumbs];
 const spools=[...new Set([base,plate,frame,accent,detail,keycaps,...thumbRow])];
 return {roles,spools,material:[...new Set(spools.map(s=>s.material))].join(' + '),
  parts:{base,plate,frame,detail,accent,secondary:accent},keys:{base:keycaps,thumbs:thumbRow},
  base:hexOf(base),plate:hexOf(plate),frame:{body:hexOf(frame),accent:hexOf(accent),detail:hexOf(detail),secondary:hexOf(accent)},
  keycaps:{base:hexOf(keycaps),thumbs:thumbRow.map(hexOf)}};
}
// Level's raised shell continues the frame in a preset; a recipe gives it its own spool, as any other plate.
export const plateColor=(theme,style)=>style==='level'&&!theme.roles?theme.frame.body:theme.plate;
export const printableFrame=([,,frame,accent])=>frame.material===accent.material;

const distance=(a,b)=>Math.hypot(...a.lab.map((v,i)=>v-b.lab[i]));
const chroma=s=>Math.hypot(s.lab[1],s.lab[2]),hue=s=>Math.atan2(s.lab[2],s.lab[1])*180/Math.PI;
const pairs=list=>list.flatMap((a,i)=>list.slice(i+1).map(b=>[a,b]));
// How well six spools go together: parts that touch stay apart, a few colors repeat, and hues do not fight.
function score([base,plate,frame,accent,keycaps,thumbs]){
 const apart=(a,b,weight,enough=.22)=>weight*Math.min(1,distance(a,b)/enough),same=(a,b)=>distance(a,b)<.035;
 let total=apart(base,plate,1)+apart(keycaps,plate,1)+apart(keycaps,base,.6)+apart(accent,frame,.8,.18)+apart(thumbs,plate,.4);
 if(same(base,plate))total-=6;
 if(same(keycaps,plate))total-=2;
 if(same(accent,frame))total-=2;
 if([base,plate,keycaps].some(s=>same(s,frame)))total+=.5;
 if(same(thumbs,keycaps))total+=.3;else if(same(thumbs,accent)||same(thumbs,base))total+=.45;
 if([base,keycaps,thumbs].some(s=>same(s,accent)))total+=.3;
 const colors=[...new Map([base,plate,frame,accent,keycaps,thumbs].map(s=>[s.hex,s])).values()];
 total+=[0,0,.2,.9,1,.55,.1][colors.length];
 for(const [a,b] of pairs(colors))if(distance(a,b)<.06)total-=.5;
 const vivid=colors.filter(s=>chroma(s)>.07);
 for(const [a,b] of pairs(vivid)){const turn=Math.abs(((hue(a)-hue(b))%360+540)%360-180);if(turn>45&&turn<95)total-=.25;}
 total-=.5*Math.max(0,vivid.length-3);
 return total-.15*(new Set(colors.map(s=>s.material)).size-1);
}
// Deterministic, so the same spools open on the same proposals.
function seeded(text){
 let state=2166136261;for(const c of text)state=Math.imul(state^c.charCodeAt(0),16777619);
 return ()=>{state=state+0x6D2B79F5|0;let t=Math.imul(state^state>>>15,1|state);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
}
// Pages of proposals without repeats, for as long as the spools give new combinations. `locks` fixes parts,
// also to a spool that is not among the others. `past` holds the pages already seen, and the rest continue from them.
export function themeStream(spools,locks={},past=[]){
 const size=6,seed=JSON.stringify([spools.map(s=>s.id).sort(),themeParts.map(part=>locks[part]?.id)]);let random;
 const pick=list=>list[Math.floor(random()*list.length)];
 const mates={frame:'accent',accent:'frame'},locked=new Set(Object.values(locks).filter(Boolean));
 const choices=themeParts.map(part=>{
  if(locks[part])return [locks[part]];
  const mate=locks[mates[part]],fits=mate?spools.filter(s=>s.material===mate.material):spools;
  return fits.length?fits:mate?[mate]:[];
 });
 const look=roles=>roles.map(s=>s.hex).join(),pages=past.map(page=>page.map(roles=>ownedRecipe(...roles))),shown=past.flat(),seen=new Set(shown.map(look));
 const count=choices.reduce((n,list)=>n*list.length,1);
 let every=null;
 if(count<=5000){
  every=choices.reduce((rows,list)=>rows.flatMap(row=>list.map(s=>[...row,s])),[[]]).filter(printableFrame);
 }
 // With many spools, draw small palettes: six loose picks would rarely share a color.
 function sample(){
  const from=spools.filter(s=>locked.has(s)),goal=from.length+Math.max(1,pick([2,3,3,3,4,4,5])-locked.size);
  for(let i=0;from.length<goal&&i<20;i++){const spool=pick(spools);if(!from.includes(spool))from.push(spool);}
  const roles=themeParts.map((part,i)=>{const fits=from.filter(s=>choices[i].includes(s));return pick(fits.length?fits:choices[i]);}),[,,frame,accent]=roles;
  if(frame.material!==accent.material){
   const part=locks.accent?2:3,mate=roles[part===2?3:2];
   roles[part]=pick(from.filter(s=>s.material===mate.material&&s!==mate))||pick(choices[part].filter(s=>s.material===mate.material));
  }
  return roles;
 }
 function next(){
  random=seeded(seed+pages.length);
  const pool=new Map();
  for(const roles of every||Array.from({length:700},sample)){
   const key=look(roles);if(!seen.has(key)&&!pool.has(key))pool.set(key,{roles,key,value:score(roles)+.5*random()});
  }
  const alike=(a,b)=>themeParts.reduce((sum,part,i)=>sum+(locks[part]||a[i].hex!==b[i].hex?0:[.5,.3,.15,.1,.5,.15][i]),0)
   +(new Set(a.map(s=>s.hex)).size===new Set([...a,...b].map(s=>s.hex)).size?.4:0);
  const page=[],recent=shown.slice(-12);
  for(const item of pool.values())item.rank=item.value-.25*Math.max(0,...recent.map(roles=>alike(item.roles,roles)));
  while(page.length<size&&pool.size){
   let best=null;
   for(const item of pool.values())if(!best||item.rank>best.rank)best=item;
   // Plates in the case color only appear when nothing else is left to propose.
   if(best.value<-3&&(page.length||pages.length))break;
   pool.delete(best.key);seen.add(best.key);page.push(best.roles);
   for(const item of pool.values())item.rank-=alike(item.roles,best.roles);
  }
  shown.push(...page);return page.map(roles=>ownedRecipe(...roles));
 }
 return index=>{
  while(pages.length<=index&&(!pages.length||pages.at(-1).length))pages.push(next());
  return pages[index]||[];
 };
}
