// SPDX-License-Identifier: GPL-3.0-or-later
// ZMK resolves hold/tap on the device. The browser drives that boundary in the
// same C userspace with the profile's 250 ms / hold-on-other-press policy.
import {LayerLock} from './layer-lock.js';
import {scriptBase} from './base.js';
import {powerHoldMs,bootHoldMs,layerLabel as layerWord} from './customize.js';
import {tr} from './i18n.js';
export async function loadEduardo(){
  const url=new URL('./wasm/keymap-eduarbo.mjs',scriptBase);
  const factory=(await import(/* @vite-ignore */ url.href)).default;
  return factory();
}
const bits={LCTRL:1,LSHFT:2,LALT:4,LGUI:8,RCTRL:16,RSHFT:32,RALT:64,RGUI:128};
const usages={40:'Enter',41:'Esc',42:'⌫',43:'Tab',45:'−',46:'=',47:'[',48:']',49:'\\',51:';',52:"'",53:'`',54:',',55:'.',56:'/',74:'Home',75:'PgUp',77:'End',78:'PgDn',79:'→',80:'←',81:'↓',82:'↑',107:'F16'};
export function usageLabel(code){
  if(code>=4&&code<=29)return String.fromCharCode(61+code);
  if(code>=30&&code<=39)return String((code-29)%10);
  if(code>=58&&code<=69)return 'F'+(code-57);
  if(code>=104&&code<=115)return 'F'+(code-91);
  return usages[code]||({57:'Caps Lock',73:'Ins',76:'Del',101:tr('Menú','Menu'),224:'Ctrl',227:'⌘',228:'Ctrl',230:'Alt',231:'⌘',70:'PrtSc',71:'ScrLk',72:tr('Pausa','Pause'),44:tr('Espacio','Space'),225:'Shift',229:'Shift',226:'Alt',0xa8:'Mute',0xa9:'Vol+',0xaa:'Vol−',0xae:tr('Reprod.','Play'),0xbb:tr('Avanzar','Forward'),0xbc:tr('Rebob.','Rewind'),0xbd:tr('Brillo+','Bright+'),0xbe:tr('Brillo−','Bright−'),0xc1:'Mission',0x7c73:'Caps Word'}[code])||'·';
}
const modifierNames=mask=>Object.entries(bits).filter(([,bit])=>mask&bit).map(([name])=>name);
function outputLabel(page,code){return page===12?({0xe9:'Vol+',0xea:'Vol−',0xe2:'Mute',0xcd:tr('Play/Pausa','Play/Pause'),0xb4:tr('Rebobinar','Rewind'),0xb3:tr('Avanzar','Forward'),0x70:tr('Brillo−','Bright−'),0x6f:tr('Brillo+','Bright+'),0x29f:'Mission Control'}[code]||tr('Multimedia','Media')):usageLabel(code);}
export function qmkLegend(code,layer=0){
  if(code===0)return {tap:'',hold:''};if(code===1)return {tap:'↓',hold:''};
  if(code>=0x2000&&code<=0x3fff){const packed=(code>>8)&31,mask=packed&16?(packed&15)<<4:packed&15;
    let hold=mask===13?'Super':modifierNames(mask).map(m=>({LSHFT:'Shift',RGUI:'⌘',RCTRL:'Ctrl',LALT:'Alt'}[m]||m)).join('+');
    return {tap:layer===4&&[8,17].includes(code&255)?(code&255)===8?'´':'~':usageLabel(code&255),hold};}
  if(code>=0x4000&&code<=0x4fff)return {tap:usageLabel(code&255),hold:layerWord('Símbolos')};
  return {tap:code===0x7e40?'macOS/Win':code>=0x5260&&code<=0x527f?'Gamepad':usageLabel(code),hold:''};
}
export class EduardoSimulation{
 constructor(module,profile,onChange=()=>{}){this.m=module;this.profile=profile;this.onChange=onChange;this.reset();}
 reset(){this.lock=new LayerLock(layer=>this.m._ek_lock_layer(layer));this.held=new Map();this.directMods=new Set();this.sticky=new Set();this.volume=50;this.action=tr('Lista para empezar','Ready to start');this.releases=0;this.wpmTicks=0;this.wpm=0;this._manualLayer=0;this.m._ek_init();this.lastGeneration=this.m._ek_generation();this.changed();}
 get manualLayer(){return this._manualLayer;}
 set manualLayer(layer){this.lock.clear();this._manualLayer=layer;this.m._ek_select_layer(layer);}
 get layer(){return this.m._ek_layer();}
 get activeLayers(){const mask=this.m._ek_layers();return [5,4,3,2,1,0].filter(l=>mask&(1<<l));}
 resolve(position){for(const layer of this.activeLayers){const b=this.profile.layers[layer].bindings[position];if(b.behavior!=='trans')return b;}return {behavior:'none',args:[],qmk:0};}
 get mods(){return new Set(modifierNames(this.m._ek_modifiers()));}
 get pressed(){return [...this.held.keys()];}
 event(binding,down,tap,time){
  if(binding.behavior==='none'||binding.behavior==='trans')return;
  const [a,b]=binding.args;
  if(binding.behavior==='pwr'||binding.behavior==='bth')return;
  // ZMK's own typing aids sit outside the userspace: the sticky modifier is held for one key here,
  // the other two are only named.
  if(binding.behavior==='sk'){if(down&&!tap){const index=Object.keys(bits).indexOf(a);this.m._ek_event(224+index,1,0,Math.floor(time)>>>0);this.sticky.add(index);this.action=tr('Pegajoso: ','Sticky: ')+a;}return;}
  if(binding.behavior==='caps_word'||binding.behavior==='key_repeat'){if(down&&!tap)this.action=binding.behavior==='caps_word'?tr('Mayúsculas por palabra (ZMK)','Caps Word (ZMK)'):tr('Repetir la última tecla (ZMK)','Repeat the last key (ZMK)');return;}
  if(binding.behavior==='pmode'){if(down&&!tap){this.action='Eco / Normal';this.changed({type:'pmode'});}return;}
  if(binding.behavior==='dth'){if(down&&!tap){this.action=tr('Pantalla: claro/oscuro','Display: light/dark');this.changed({type:'theme',target:Number(a)});}return;}
  if(binding.behavior==='dds'){if(down&&!tap){this.action=Number(a)&4?tr('Pantalla: diseño anterior','Display: previous design'):tr('Pantalla: siguiente diseño','Display: next design');this.changed({type:'design',target:Number(a)&3,direction:Number(a)&4?-1:1});}return;}
  if(binding.behavior==='gctl'){this.action=tr('Juego de pantalla','Display game');this.changed({type:'game',control:Number(a),down});return;}
  if(binding.behavior==='toss'){if(down&&!tap){this.action=tr('Pantalla: lanzar sorpresa','Display: toss a surprise');this.changed({type:'toss'});}return;}
  if(['mkp','mmv','msc'].includes(binding.behavior)){if(down&&!tap){this.action={mkp:tr('Ratón: clic','Mouse: click'),mmv:tr('Ratón: puntero','Mouse: pointer'),msc:tr('Ratón: rueda','Mouse: scroll')}[binding.behavior]+' '+a;this.changed({type:'mouse',what:a});}return;}
  if(binding.behavior==='bt'||binding.behavior==='out'||['bootloader','sys_reset'].includes(binding.behavior)){
   if(down)this.changed({type:binding.behavior==='bt'||binding.behavior==='out'?a:binding.behavior,profile:Number(b)});return;
  }
  this.m._ek_event(binding.qmk,Number(down),Number(tap),Math.floor(time)>>>0);
  const generation=this.m._ek_generation();
  if(generation!==this.lastGeneration){this.lastGeneration=generation;const encoded=this.m._ek_action(),code=encoded&65535,page=encoded>>>16;
   this.action=[...modifierNames(this.m._ek_action_mods()),outputLabel(page,code)].join(' + ');
   if(page===12&&[0xe9,0xea].includes(code))this.volume=Math.max(0,Math.min(100,this.volume+(code===0xe9?5:-5)));
  }
 }
 changed(event=null){
  const modifierMask=this.m._ek_modifiers(),layer=this.layer;
  const layerLabel=layer<2&&(modifierMask&13)===13?(modifierMask&34?'Hyper':'Super'):this.profile.layers[layer].name;
  this.onChange({layer,layerLabel,base:this.m._ek_base(),pressed:this.pressed,modifiers:[...this.mods],modifierMask,action:this.action,volume:this.volume,event,capsWord:!!this.m._ek_caps_word(),oneshot:this.m._ek_oneshot()});
 }
 hold(h,time){if(h.mode!=='pending')return;h.mode='hold';this.event(h.binding,true,false,time);this.action=tr('Mantener: ','Hold: ')+qmkLegend(h.binding.qmk).hold;}
 down(position,time){
  if(this.held.has(position))return;
  for(const h of this.held.values())if(h.mode==='pending')this.hold(h,time);
  this.lock.edge(this,time);
  const binding=this.resolve(position);
  if(this.lock.press(this,this.profile,position,binding,time))return;
  const h={binding,time,mode:binding.behavior==='et'?'pending':binding.behavior==='pwr'?'power':binding.behavior==='bth'?'boot':'key'};
  this.held.set(position,h);
  if(h.mode==='key')this.event(binding,true,false,time);
  else if(h.mode==='power')this.action=tr('Apagar: mantén 2 s','Power off: hold 2 s');
  else if(h.mode==='boot')this.action=tr('Boot: mantén 2 s','Boot: hold 2 s');
  else {const label=qmkLegend(binding.qmk);this.action=tr(`Tocar ${label.tap} / mantener ${label.hold}`,`Tap ${label.tap} / hold ${label.hold}`);}
  this.changed();
 }
 up(position,time){const h=this.held.get(position);if(!h)return;
  if(h.mode==='unlock'){this.held.delete(position);this.changed();return;}
  if(h.mode==='pending'&&time-h.time>=this.profile.tappingTerm)this.hold(h,time);
  this.lock.edge(this,time);
  if(h.mode==='pending'){this.event(h.binding,true,true,time);this.event(h.binding,false,true,time);}
  else this.event(h.binding,false,false,time);
  // A sticky modifier is spent by the next key that is not another one.
  if(h.binding.behavior!=='sk'&&this.sticky.size){for(const index of this.sticky)this.m._ek_event(224+index,0,0,Math.floor(time)>>>0);this.sticky.clear();}
  this.held.delete(position);this.releases++;this.changed(h.off?{type:'power',half:'left'}:null);
 }
 advance(time){let changed=false;for(const h of this.held.values())if(h.mode==='pending'&&time-h.time>=this.profile.tappingTerm){this.hold(h,time);changed=true;}
  const before=this.m._ek_modifiers()+256*this.m._ek_caps_word();this.m._ek_advance(Math.floor(time)>>>0);
  if(changed||before!==this.m._ek_modifiers()+256*this.m._ek_caps_word())this.changed();
  for(const [position,h]of this.held)
   if(h.mode==='power'&&!h.off&&time-h.time>=powerHoldMs){h.off=true;this.action=tr('Apagar','Power off');this.changed({type:'power',half:'right'});}
   else if(h.mode==='boot'&&!h.done&&time-h.time>=bootHoldMs){h.done=true;this.action=tr('Modo de arranque','Bootloader');this.changed({type:'bootloader',half:this.profile.keys[position].side});}
 }
 directModifier(mod,down){this.lock.cancel();const index=Object.keys(bits).indexOf(mod);if(index<0)return;
  if(down)this.directMods.add(mod);else this.directMods.delete(mod);
  this.m._ek_event(224+index,Number(down),0,Math.floor(performance.now())>>>0);this.action=mod;this.changed();
 }
 releaseAll(time){this.lock.clear();for(const p of [...this.held.keys()])this.up(p,time);for(const mod of [...this.directMods])this.directModifier(mod,false);this.m._ek_cancel();this.changed();}
 tickWpm(){this.wpmTicks++;const value=Math.floor(this.releases*12/this.wpmTicks),changed=value!==this.wpm;this.wpm=value;if(this.wpmTicks===5){this.releases=0;this.wpmTicks=0;}return {value,changed};}
}

export function eduarboScenarios(){
 const result={};let steps;const wait=ms=>steps.push({type:'wait',ms}),caption=text=>steps.push({type:'caption',text});
 const down=key=>steps.push({type:'down',key}),up=key=>steps.push({type:'up',key});
 const hold=key=>{down(key);wait(300);},release=key=>{up(key);wait(180);},tap=key=>{down(key);wait(90);up(key);wait(200);};
 const create=(id,title,build)=>{steps=[];caption(title);build();wait(600);result[id]={title,steps};};
 create('typing',tr('Tu base · escribir y usar los pulgares','Your base · typing and the thumbs'),()=>{for(const p of [13,18,10,25])tap(p);tap(31);hold(31);tap(13);release(31);tap(32);tap(35);});
 create('symbols',tr('Números, navegación y español','Numbers, navigation and Spanish'),()=>{caption(tr('Tab/Símbolos: números en la izquierda, flechas en H/J/K/L','Tab/Symbols: numbers on the left, arrows on H/J/K/L'));hold(34);for(const p of [21,22,23,11,12,13,15,16,17,18])tap(p);caption(tr('Acento agudo: Alt+E en macOS, después la vocal','Acute accent: Alt+E on macOS, then the vowel'));tap(10);release(34);tap(10);hold(34);hold(31);tap(6);tap(7);release(31);release(34);});
 create('super',tr('Super · atajos del navegador','Super · browser shortcuts'),()=>{hold(30);for(const p of [12,13,11,14,2,3,4])tap(p);release(30);});
 create('hyper',tr('Hyper · una combinación para tus apps','Hyper · one combination for your apps'),()=>{caption(tr('Esc + Tab: ⌘⌥⌃⇧; el lanzador se configura en el ordenador','Esc + Tab: ⌘⌥⌃⇧; the launcher is set up on the computer'));hold(30);hold(34);tap(13);tap(18);release(30);release(34);});
 create('fkeys',tr('Funciones y multimedia','Function keys and media'),()=>{hold(30);hold(35);for(const p of [12,17,18,6])tap(p);release(35);release(30);});
 create('oneshot',tr('Modificador de un solo uso','One-shot modifier'),()=>{caption(tr('Super + toque en F16 prepara Ctrl para la siguiente tecla','Super + a tap on F16 readies Ctrl for the next key'));hold(30);tap(35);release(30);tap(22);});
 create('caps',tr('Caps Word · nombres y constantes','Caps Word · names and constants'),()=>{hold(34);tap(20);release(34);for(const p of [13,18,10,25])tap(p);tap(31);});
 create('settings',tr('Ajustes · Bluetooth y macOS/Winux','Settings · Bluetooth and macOS/Winux'),()=>{hold(30);hold(32);tap(6);tap(11);tap(10);tap(17);release(32);release(30);caption(tr('Winux: Return mantiene Ctrl; el cambio dura esta sesión','Winux: Return holds Ctrl; the change lasts this session'));hold(32);tap(22);release(32);hold(30);hold(32);tap(17);release(32);release(30);});
 create('gamepad',tr('Gamepad · entrada y salida','Gamepad · in and out'),()=>{hold(30);hold(32);tap(16);release(32);release(30);for(const p of [1,2,11,12,13,31])tap(p);hold(30);hold(33);tap(16);release(33);release(30);});
 result.all={title:tr('Recorrido de tu layout','Tour of your layout'),steps:Object.values(result).flatMap(s=>[{type:'section',text:s.title},...s.steps])};return result;
}
