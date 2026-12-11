// SPDX-License-Identifier: GPL-3.0-or-later
// A recipe gives one owned spool to each part. Case, plate and keys are separate prints, so they may use
// different polymers; the frame is one multicolor print, so its three inlays share the polymer of its body.
// Saved pins list their spools in the order of themeParts: new parts go at the end.
export const themeParts=['base','plate','frame','accent','keycaps','thumbs','detail','secondary'];
export const partOrder=['base','plate','frame','detail','accent','secondary','keycaps','thumbs'];
export const frameParts=['frame','detail','accent','secondary'];
const hexOf=spool=>spool.hex.toLowerCase();
export const frameMate=(frame,others)=>others.find(s=>s&&s.material===frame.material&&s.hex!==frame.hex)||frame;
// The part a slot of one half belongs to; keys use their reference.
export const partOf=slot=>themeParts.includes(slot)?slot:slot[1]==='3'?'thumbs':'keycaps';
// The spool a recipe gives to one slot of a half.
export const recipeSpool=(recipe,slot,side)=>recipe.held[side+'/'+slot]||recipe.parts[slot]||(slot[1]==='3'?recipe.keys.thumbs[Number(slot[2])]:recipe.keys.base);

// Eight spools in the order of themeParts. Earlier pins hold six, with the detail and secondary following the rest,
// or three: case, keys and accent, with the plate and frame in the case color.
// `apart` keeps its own spool on single slots, as {'left/base':spool}.
export function ownedRecipe(given,apart={}){
 const old=given.length===3;
 let [base,plate,frame,accent,keycaps,thumbs,detail,secondary]=old?[given[0],given[0],given[0],given[2],given[1],given[2]]:given;
 detail||=old?keycaps:frameMate(frame,[keycaps,accent,base,plate,thumbs]);secondary||=accent;
 const thumbRow=old?[accent,keycaps,accent]:[thumbs,thumbs,thumbs];
 const recipe={roles:old?given:[base,plate,frame,accent,keycaps,thumbs,detail,secondary],held:{},
  parts:{base,plate,frame,detail,accent,secondary},keys:{base:keycaps,thumbs:thumbRow},
  base:hexOf(base),plate:hexOf(plate),frame:{body:hexOf(frame),accent:hexOf(accent),detail:hexOf(detail),secondary:hexOf(secondary)},
  keycaps:{base:hexOf(keycaps),thumbs:thumbRow.map(hexOf)}};
 recipe.held=Object.fromEntries(Object.entries(apart).filter(([key,spool])=>{const [side,slot]=key.split('/');return recipeSpool(recipe,slot,side)!==spool;}).sort(([a],[b])=>a<b?-1:1));
 recipe.spools=[...new Set([base,plate,frame,accent,detail,secondary,keycaps,...thumbRow,...Object.values(recipe.held)])];
 recipe.material=[...new Set(recipe.spools.map(s=>s.material))].join(' + ');
 return recipe;
}
// Level's raised shell continues the frame in a preset; a recipe gives it its own spool, as any other plate.
export const plateColor=(theme,style)=>style==='level'&&!theme.roles?theme.frame.body:theme.plate;
export const printableFrame=recipe=>['left','right'].every(side=>new Set(frameParts.map(slot=>recipeSpool(recipe,slot,side).material)).size===1);
