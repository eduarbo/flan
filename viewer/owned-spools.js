// SPDX-License-Identifier: GPL-3.0-or-later
import {catalogSpools} from './filament-swatches.js';

const listeners=new Set();
const notify=()=>{for(const listener of listeners)listener();};
// A set of spools kept in this browser, one key per spool so two tabs can edit it at once.
function savedSpools(prefix){
 const ids=new Set(),unsaved=new Map();
 let initialized=false,tabOnly=false;
 function read(){
  try{
   const saved=catalogSpools.filter(spool=>localStorage.getItem(prefix+spool.id)==='1');
   ids.clear();for(const spool of saved)ids.add(spool.id);
   for(const [id,has] of unsaved){if(has)ids.add(id);else ids.delete(id);}
   tabOnly=unsaved.size>0;
  }catch{tabOnly=true;}
 }
 function all(){
  if(!initialized){
   read();initialized=true;
   window.addEventListener('storage',event=>{
    if(event.key!==null&&!event.key.startsWith(prefix))return;
    read();notify();
   });
  }
  return ids;
 }
 function set(spool,add){
  if(all().has(spool.id)===add)return;
  try{
   if(add)localStorage.setItem(prefix+spool.id,'1');else localStorage.removeItem(prefix+spool.id);
   unsaved.delete(spool.id);tabOnly=unsaved.size>0;
  }catch{tabOnly=true;unsaved.set(spool.id,add);}
  if(add)ids.add(spool.id);else ids.delete(spool.id);
 }
 return {all,set,onlyInTab:()=>tabOnly};
}
const owned=savedSpools('flan.spools.v1/'),skipped=savedSpools('flan.spools-skipped.v1/');
export const ownedSpools=owned.all,onlyInTab=owned.onlyInTab;
// Owned spools the theme generator leaves out.
export const skippedSpools=skipped.all;
export function watchSpools(listener){listeners.add(listener);return ()=>listeners.delete(listener);}
export function toggleSpool(spool){
 owned.set(spool,!owned.all().has(spool.id));
 if(!owned.all().has(spool.id))skipped.set(spool,false);
 notify();
}
export function skipSpools(spools,skip){for(const spool of spools)skipped.set(spool,skip);notify();}
