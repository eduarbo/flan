// SPDX-License-Identifier: GPL-3.0-or-later
// Typing sequences for check_keymaps.mjs and check_scenarios.mjs: presses, releases and waits on the chosen layout.
import {keymap,findKey} from './live/keymap.js';
import {bootHoldMs} from './live/customize.js';
function recorder({held,released,tapped,between,ending}){
  const result={};let steps;
  const wait=ms=>steps.push({type:'wait',ms}),down=key=>steps.push({type:'down',key}),up=key=>steps.push({type:'up',key});
  return {result,wait,down,up,tap:key=>{down(key);wait(tapped);up(key);wait(between);},hold:key=>{down(key);wait(held);},release:key=>{up(key);wait(released);},
    create(id,build){steps=[];build();wait(ending);result[id]={steps};},
    all(){result.all={steps:Object.values(result).flatMap(s=>s.steps)};return result;}};
}
function eduarbo(){
  const {create,tap,hold,release,all}=recorder({held:300,released:180,tapped:90,between:200,ending:600}),taps=(...keys)=>keys.forEach(tap);
  create('typing',()=>{taps(13,18,10,25,31);hold(31);tap(13);release(31);taps(32,35);});
  create('symbols',()=>{hold(34);taps(21,22,23,11,12,13,15,16,17,18,10);release(34);tap(10);hold(34);hold(31);taps(6,7);release(31);release(34);});
  create('super',()=>{hold(30);taps(12,13,11,14,2,3,4);release(30);});
  create('hyper',()=>{hold(30);hold(34);taps(13,18);release(30);release(34);});
  create('fkeys',()=>{hold(30);hold(35);taps(12,17,18,6);release(35);release(30);});
  create('oneshot',()=>{hold(30);tap(35);release(30);tap(22);});
  create('caps',()=>{hold(34);tap(20);release(34);taps(13,18,10,25,31);});
  create('settings',()=>{hold(30);hold(32);taps(6,11,10,17);release(32);release(30);hold(32);tap(22);release(32);hold(30);hold(32);tap(17);release(32);release(30);});
  create('gamepad',()=>{hold(30);hold(32);tap(16);release(32);release(30);taps(1,2,11,12,13,31);hold(30);hold(33);tap(16);release(33);release(30);});
  return all();
}
export function scenarios(){
  if(keymap.id==='eduarbo')return eduarbo();
  const {create,wait,down,up,tap,hold,release,all}=recorder({held:340,released:250,tapped:125,between:210,ending:750});
  const base=(...binding)=>findKey(0,...binding),number=base('mo','1'),symbol=base('mo','2'),settings=findKey(2,'mo','3');
  const type=(layer,...codes)=>{for(const c of codes)tap(findKey(layer,'kp',c));};
  const enter=()=>{hold(symbol);hold(settings);},exit=()=>{release(settings);release(symbol);};
  const shift=base('mt','LSHFT','SPACE'),enterKey=base('mt','RSHFT','ENTER'),ctrl=base('mt','LCTRL','ESC'),gui=base('mt','LGUI','BSPC');
  create('typing',()=>{type(0,...'FLAN');tap(shift);type(0,...'KEYBOARD');tap(enterKey);});
  create('numbers',()=>{hold(number);type(1,'N1','N2','N3','N4','N5','N6','N7','N8','N9','N0','HOME','UP','LEFT','DOWN','RIGHT','END','PG_UP','PG_DN','F1','F10');release(number);});
  create('symbols',()=>{hold(symbol);type(2,'LBRC','EXCL','AT','HASH','EQUAL','PLUS','RBRC','C_VOL_DN','C_VOL_DN','C_VOL_UP','F11','F12');release(symbol);});
  create('holdtap',()=>{tap(ctrl);hold(shift);type(0,...'FLAN');release(shift);tap(shift);hold(ctrl);type(0,'C');release(ctrl);tap(enterKey);tap(gui);hold(gui);type(0,'L');release(gui);});
  create('settings',()=>{enter();for(const p of '01234')tap(findKey(3,'bt','BT_SEL',p));tap(findKey(3,'bt','BT_SEL','1'));tap(findKey(3,'bt','BT_CLR'));tap(findKey(3,'out','OUT_USB'));tap(findKey(3,'out','OUT_BLE'));tap(findKey(3,'bt','BT_SEL','0'));exit();});
  create('system',()=>{enter();const boot=findKey(3,'bth','0','0');down(boot);wait(bootHoldMs+200);up(boot);wait(1000);tap(findKey(3,'sys_reset'));exit();});
  return all();
}
