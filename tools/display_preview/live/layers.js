// SPDX-License-Identifier: GPL-3.0-or-later
// Layer edits on a configuration: what a layer is called, adding one, moving one and taking one away.
// A move or removal renumbers the key edits on later layers and the keys that reach them; a key that
// reached a layer that is gone does nothing. The layout's own keys follow through their source
// (withLayers in customize.js).
import {maxLayers,shortName} from './customize.js';
import {tr} from './i18n.js';

export function canReshape(config){return config.keymap!=='eduarbo';}
export function rename(config,index,{name,short}){
  const layers=structuredClone(config.layers);
  if(name!==undefined)layers[index].name=name;
  if(short!==undefined)layers[index].short=short;
  return {layers};
}
export function add(config){
  if(!canReshape(config)||config.layers.length>=maxLayers)throw Error(tr(`Hasta ${maxLayers} capas`,`Up to ${maxLayers} layers`));
  const n=config.layers.length,taken=new Set(config.layers.map(l=>l.short));
  let short='L'+n;for(let i=n;taken.has(short);++i)short='L'+i;
  // A new layer is named in the page's language; once stored, its name stays as it was given.
  return {layers:[...structuredClone(config.layers),{source:null,name:tr('Capa ','Layer ')+n,short}]};
}
// A key that reaches a layer, alone or held under a tap, follows it to its new place (`to`: old index → new). Once
// that layer is gone, a layer key does nothing and a tap · hold keeps its tap.
export const retarget=(action,to)=>{
  if(action.type!=='layer'&&action.type!=='layertap')return action;
  if(to.has(action.layer)&&to.get(action.layer)>0)return {...action,layer:to.get(action.layer)};
  return action.type==='layer'?{type:'none'}:{type:'key',key:action.key,mods:0};
};
// `order[i]` is the old index of the layer that goes to position i; old indices left out are removed.
function renumber(config,order){
  const to=new Map(order.map((old,i)=>[old,i]));
  const bindings=[];
  for(const e of config.bindings){
    if(!to.has(e.layer))continue;
    const action=retarget(structuredClone(e.action),to);
    bindings.push({layer:to.get(e.layer),position:e.position,action});
  }
  // `order` also takes along the changes that wait for a key of another size (store.js).
  return {layers:order.map(old=>structuredClone(config.layers[old])),bindings,order};
}
export function remove(config,index){
  if(!canReshape(config)||index===0)throw Error(tr('La capa base no se quita','The base layer cannot be removed'));
  return renumber(config,config.layers.map((_,i)=>i).filter(i=>i!==index));
}
// The layer at `from` goes to `to`; the others keep their order. Dragging a tab, or one step left or right.
export function reorder(config,from,to){
  if(!canReshape(config)||from===0||to<1||to>=config.layers.length)throw Error(tr('La capa base va primero','The base layer comes first'));
  const order=config.layers.map((_,i)=>i);order.splice(to,0,...order.splice(from,1));
  return renumber(config,order);
}
export const move=(config,index,step)=>reorder(config,index,index+step);
export const validShort=value=>shortName.test(value);
