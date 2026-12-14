// SPDX-License-Identifier: GPL-3.0-or-later
// Match the physical edge filter in firmware/display/layer_lock.c.
import {tr} from './i18n.js';

function action({behavior:b,args:[a,k],qmk:q}){
 if(b==='et')return {layer:q>>12===4?q>>8&15:0,escape:(q&255)===41};
 if(b==='ek')return {layer:[0x5220,0x5260].includes(q&~31)?q&31:0,toggle:(q&~31)===0x5260,escape:q===41};
 const tap=b==='kp'?a:['lt','mt'].includes(b)?k:null;
 return {layer:['mo','lt','tog'].includes(b)?Number(a):0,toggle:b==='tog',escape:tap==='ESC'||Number(tap)===0x70029};
}

export class LayerLock{
 constructor(set){this.set=set;}
 cancel(){this.pending=null;}
 clear(){this.cancel();if(this.locked)this.set(0);this.locked=null;}
 edge(sim,time){
  const h=this.pending;
  this.cancel();
  if(!h||time<h.due||!sim.activeLayers.includes(h.layer))return;
  this.locked=h;this.set(h.layer);sim.action=tr('Capa bloqueada','Layer locked');
 }
 press(sim,profile,pos,binding,time){
  const {layer,toggle,escape}=action(binding);
  if(this.locked&&(pos===this.locked.pos||escape||layer===this.locked.layer)){
   this.clear();sim.action=tr('Capa desbloqueada','Layer unlocked');
   sim.held.set(pos,{mode:'unlock',binding:{behavior:'none',args:[]},time});
   sim.changed();return true;
  }
  const ms=profile.layerLockMs??3000;
  if(ms&&layer&&!toggle&&!sim.held.size&&!sim.directMods.size&&!sim.activeLayers.includes(layer))
   this.pending={pos,layer,due:time+ms};
  return false;
 }
}
