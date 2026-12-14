// SPDX-License-Identifier: GPL-3.0-or-later
// Scripted visual behavior, driven by the attested keymap. No host HID actions.
import {LayerLock} from './layer-lock.js';
import {customizeProfile,actions,powerHoldMs,bootHoldMs} from './customize.js';
import {eduarboScenarios} from './eduarbo.js';
import {tr} from './i18n.js';
export const profiles=__PREVIEW_PROFILES__;
// Each size's keys where they sit, and what its added keys do in each layout (keymap-sizes.json from export_keymap.py).
const sizes=typeof __PREVIEW_SIZES__==='undefined'?{}:__PREVIEW_SIZES__;
// The pages start on the layout as the configurator builds it; the attested stock map is the fallback.
const stock=__PREVIEW_KEYMAP__;
export let keymap=profiles[stock.id]||stock;
// A layout on one of the sizes (sized in tools/keyboard_sizes.py): Flan36's 36 keys where the size has them, and
// the keys it adds. `core` is where each of Flan36's keys is; `coreOf`, the Flan36 key of each position, or -1.
const sizedCache=new Map();
export function sizedProfile(id,keyboard='flan36'){
  if(keyboard==='flan36'||!profiles[id])return profiles[id];
  const name=id+'/'+keyboard;if(sizedCache.has(name))return sizedCache.get(name);
  const size=sizes[keyboard];if(!size)throw Error(tr('Tamaño desconocido','Unknown size'));
  const p=structuredClone(profiles[id]),coreOf=size.keys.map(()=>-1);size.core.forEach((at,i)=>{coreOf[at]=i;});
  p.layers.forEach((layer,l)=>{
    const bindings=Array(size.keys.length);layer.bindings.forEach((b,i)=>{bindings[size.core[i]]=b;});
    for(const [at,b]of Object.entries(size.extras[id][l]))bindings[Number(at)]=structuredClone(b);
    layer.bindings=bindings;
  });
  Object.assign(p,{keys:size.keys,core:size.core,coreOf});sizedCache.set(name,p);return p;
}
// The layout the chosen one starts from, on its size, before the configuration's changes.
let base=keymap;
export const baseProfile=()=>base;
// A Flan36 position as the current size numbers it, and back (-1: a key Flan36 does not have).
export const fromCore=position=>keymap.core?keymap.core[position]:position;
export const toCore=position=>keymap.coreOf?keymap.coreOf[position]:position;
export function selectKeymap(id,config){if(!profiles[id])throw Error(tr('Perfil desconocido','Unknown profile'));base=sizedProfile(id,config?.keyboard);keymap=customizeProfile(base,config);return keymap;}
const modifiers=new Set(['LCTRL','RCTRL','LSHFT','RSHFT','LGUI','RGUI','LALT','RALT']);
const shifted=new Set(['EXCL','AT','HASH','DLLR','PRCNT','CARET','AMPS','STAR','LPAR','RPAR','LBRC','RBRC','UNDER','PLUS','PIPE','TILDE','DQT']);
export const modifierBits={LCTRL:1,LSHFT:2,LALT:4,LGUI:8,RCTRL:16,RSHFT:32,RALT:64,RGUI:128};
export const keyId=i=>keymap.keys[i].side+':'+keymap.keys[i].ref;
export function findKey(layer,behavior,...args){
  const i=(base?.id===keymap.id?base:profiles[keymap.id]||keymap).layers[layer].bindings.findIndex(b=>b.behavior===behavior&&b.args.join(' ')==args.join(' '));
  if(i<0)throw Error(`Keymap changed: ${layer} ${behavior} ${args.join(' ')}`);return i;
}
export class KeySimulation{
  constructor(onChange=()=>{}){this.onChange=onChange;this.reset();}
  reset(){this.lock=new LayerLock(layer=>{if(this.latched)this.toggled.delete(this.latched);this.latched=layer;if(layer)this.toggled.add(layer);});this.latched=0;this.held=new Map();this.toggled=new Set();this.manualLayer=0;this.directMods=new Set();this.implicitShift=false;this.lastTap=new Map();this.volume=50;this.action=tr('Lista para empezar','Ready to start');this.releases=0;this.wpmTicks=0;this.wpm=0;this.sticky=new Set();this.capsWord=false;this.last=null;this.changed();}
  get activeLayers(){return [...new Set([0,this.manualLayer,...this.toggled,...[...this.held.values()].filter(h=>h.binding.behavior==='mo'||h.binding.behavior==='lt'&&h.mode==='hold').map(h=>Number(h.binding.args[0]))])].sort((a,b)=>b-a);}
  get layer(){return this.activeLayers[0];}
  resolve(i){for(const l of this.activeLayers){const b=keymap.layers[l].bindings[i];if(b.behavior!=='trans')return b;}return {behavior:'none',args:[]};}
  get mods(){return new Set([...this.directMods,...this.sticky,...[...this.held.values()].flatMap(h=>h.binding.custom?.type==='key'?[...Object.keys(modifierBits).filter(m=>(h.binding.custom.mods|(actions[h.binding.custom.key]?.mods||0))&modifierBits[m]),...(modifiers.has(h.binding.custom.key)?[h.binding.custom.key]:[])]:[]),...(this.implicitShift?['LSHFT']:[]),...[...this.held.values()].filter(h=>h.mode==='hold'||h.binding.behavior==='kp'&&modifiers.has(h.binding.args[0])).map(h=>h.binding.args[0])]);}
  get pressed(){
    const keys=new Set(this.held.keys());
    for(const mod of this.directMods){
      const i=keymap.layers[0].bindings.findIndex(b=>b.behavior==='mt'&&b.args[0]===mod);
      if(i>=0)keys.add(i);
    }
    return [...keys];
  }
  directModifier(mod,down){this.lock.cancel();if(down)this.directMods.add(mod);else this.directMods.delete(mod);this.action=down?mod:tr(`Soltar ${mod}`,`Release ${mod}`);this.changed();}
  changed(event=null){this.onChange({layer:this.layer,pressed:this.pressed,modifiers:[...this.mods],modifierMask:[...this.mods].reduce((mask,mod)=>mask|modifierBits[mod],0),action:this.action,volume:this.volume,event,
    // for the displays: the sticky modifiers still to be used, Caps Word, the layers toggled on
    pending:[...this.sticky].reduce((mask,mod)=>mask|modifierBits[mod],0),capsWord:this.capsWord,toggled:[...this.toggled]});}
  hold(h){if(h.mode!=='pending')return;h.mode='hold';const held=h.binding.args[0];this.action=h.binding.behavior==='lt'?tr(`Mantener capa ${held}`,`Hold layer ${held}`):tr(`Mantener: ${held}`,`Hold: ${held}`);}
  down(i,time){
    if(this.held.has(i))return;
    for(const h of this.held.values())if(h.mode==='pending'&&!h.quick)this.hold(h);
    this.lock.edge(this,time);
    const binding=this.resolve(i);
    if(this.lock.press(this,keymap,i,binding,time))return;
    const h={binding,time,mode:['mt','lt'].includes(binding.behavior)?'pending':binding.behavior==='pwr'?'power':binding.behavior==='bth'?'boot':'key',quick:time-(this.lastTap.get(i)??-Infinity)<keymap.quickTap};
    this.held.set(i,h);const [a,b]=binding.args;
    this.action=binding.behavior==='mt'?tr(`Tocar ${b} / mantener ${a}`,`Tap ${b} / hold ${a}`):binding.behavior==='lt'?tr(`Tocar ${b} / mantener capa ${a}`,`Tap ${b} / hold layer ${a}`):binding.behavior==='mo'?tr(`Mantener capa ${a}`,`Hold layer ${a}`):a||binding.behavior;
    if(binding.behavior==='kp')this.code(binding.custom?.type==='key'?binding.custom.key:a);
    if(binding.behavior==='tog')this.toggled.has(Number(a))?this.toggled.delete(Number(a)):this.toggled.add(Number(a));
    // ZMK's own typing aids, as its behaviors act: a modifier that lasts one key, capitals until the
    // word ends, and the last key again.
    if(binding.behavior==='sk'){this.sticky.add(a);this.action=tr('Pegajoso: ','Sticky: ')+a;}
    if(binding.behavior==='caps_word'){this.capsWord=!this.capsWord;this.action=tr('Mayúsculas por palabra: ','Caps Word: ')+(this.capsWord?tr('sí','on'):tr('no','off'));}
    if(binding.behavior==='key_repeat'&&this.last){h.repeated=true;this.code(this.last);}
    if(binding.behavior==='pwr'){this.action=tr('Apagar: mantén 2 s','Power off: hold 2 s');this.changed();}
    else if(binding.behavior==='pmode'){this.action='Eco / Normal';this.changed({type:'pmode'});}
    else if(binding.behavior==='bth'){this.action=tr('Boot: mantén 2 s','Boot: hold 2 s');this.changed();}
    else if(binding.behavior==='dth'){this.action=tr('Pantalla: claro/oscuro','Display: light/dark');this.changed({type:'theme',target:Number(a)});}
    else if(binding.behavior==='dds'){this.action=Number(a)&4?tr('Pantalla: diseño anterior','Display: previous design'):tr('Pantalla: siguiente diseño','Display: next design');this.changed({type:'design',target:Number(a)&3,direction:Number(a)&4?-1:1});}
    else if(binding.behavior==='gctl'){this.action=tr('Juego de pantalla','Display game');this.changed({type:'game',control:Number(a),down:true});}
    else if(binding.behavior==='toss'){this.action=tr('Pantalla: lanzar sorpresa','Display: toss a surprise');this.changed({type:'toss'});}
    else if(['mkp','mmv','msc'].includes(binding.behavior)){this.action={mkp:tr('Ratón: clic','Mouse: click'),mmv:tr('Ratón: puntero','Mouse: pointer'),msc:tr('Ratón: rueda','Mouse: scroll')}[binding.behavior]+' '+a;this.changed({type:'mouse',what:a});}
    else if(binding.behavior==='bt')this.changed({type:a,profile:Number(b)});
    else if(binding.behavior==='out')this.changed({type:a});
    else if(['bootloader','sys_reset'].includes(binding.behavior))this.changed({type:binding.behavior});
    else this.changed();
  }
  advance(time){let changed=false;for(const h of this.held.values())if(h.mode==='pending'&&!h.quick&&time-h.time>=keymap.tappingTerm){this.hold(h);changed=true;}if(changed)this.changed();this.power(time);}
  // As on the keyboard: held long enough, the right half goes off; the left follows on release.
  power(time){
    for(const [i,h]of this.held)
      if(h.mode==='power'&&!h.off&&time-h.time>=powerHoldMs){h.off=true;this.action=tr('Apagar','Power off');this.changed({type:'power',half:'right'});}
      // The half the key is on is the one that restarts into its bootloader.
      else if(h.mode==='boot'&&!h.done&&time-h.time>=bootHoldMs){h.done=true;this.action=tr('Modo de arranque','Bootloader');this.changed({type:'bootloader',half:keymap.keys[i].side});}
  }
  up(i,time){
    const h=this.held.get(i);if(!h)return;const b=h.binding;
    if(h.mode==='unlock'){this.held.delete(i);this.changed();return;}
    if(h.mode==='pending'&&!h.quick&&time-h.time>=keymap.tappingTerm)this.hold(h);
    this.lock.edge(this,time);
    if(b.behavior==='mt'||b.behavior==='lt'){
      if(h.mode==='pending'){this.code(b.args[1]);this.lastTap.set(i,time);}
      this.releases++;
    }else if(b.behavior==='kp'||h.repeated){this.implicitShift=false;this.releases++;}
    // A sticky modifier is spent by the key it accompanied.
    if(b.behavior==='kp'&&!modifiers.has(b.custom?.type==='key'?b.custom.key:b.args[0])||b.behavior==='mt'&&h.mode!=='hold'||h.repeated)this.sticky.clear();
    this.held.delete(i);if(b.behavior==='gctl')this.changed({type:'game',control:Number(b.args[0]),down:false});this.changed(h.off?{type:'power',half:'left'}:null);
  }
  releaseAll(time){this.lock.clear();for(const i of [...this.held.keys()])this.up(i,time);this.directMods.clear();this.implicitShift=false;this.changed();}
  code(code){
    this.last=code;
    // Capitals last while letters, digits, hyphens and corrections follow; anything else ends the word.
    if(this.capsWord&&!modifiers.has(code)&&!/^([A-Z]|N\d|MINUS|UNDER|BSPC|DEL)$/.test(code))this.capsWord=false;
    this.implicitShift=shifted.has(code)||this.capsWord&&/^[A-Z]$/.test(code);
    this.action=[...this.mods,...(modifiers.has(code)?[]:[code])].join(' + ');
    if(code==='C_VOL_UP'||code==='C_VOL_DN')this.volume=Math.max(0,Math.min(100,this.volume+(code==='C_VOL_UP'?5:-5)));
  }
  tickWpm(){
    // Mirrors app/src/wpm.c's 1-second samples and 5-second reset window.
    this.wpmTicks++;const value=Math.floor(this.releases*12/this.wpmTicks),changed=value!==this.wpm;
    this.wpm=value;if(this.wpmTicks===5){this.releases=0;this.wpmTicks=0;}return {value,changed};
  }
}

export function browserBinding(code){
  const mods={ControlLeft:'LCTRL',ControlRight:'RCTRL',ShiftLeft:'LSHFT',ShiftRight:'RSHFT',AltLeft:'LALT',AltRight:'RALT',MetaLeft:'LGUI',MetaRight:'RGUI'};
  if(mods[code])return {modifier:mods[code]};
  if(keymap.id==='eduarbo'){
    const special={Escape:30,Space:31,Enter:32,Backspace:29,Digit1:30,Digit2:31,Digit3:32,Digit4:33,Digit5:34,Digit6:35};
    if(code in special)return {position:fromCore(special[code])};
  }
  const physical=['KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP','KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL','Semicolon','KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN','KeyM','Comma','Period','Slash'];
  const position=physical.indexOf(code);if(position>=0)return {position:fromCore(position)};
  if(keymap.id==='eduarbo')return null;
  const special={Space:['mt','LSHFT','SPACE'],Enter:['mt','RSHFT','ENTER'],Backspace:['mt','LGUI','BSPC'],Escape:['mt','LCTRL','ESC'],Digit1:['mo','1'],Digit2:['mo','2'],Semicolon:['kp','SEMI'],Comma:['kp','COMMA'],Period:['kp','DOT'],Slash:['kp','FSLH']};
  const args=special[code]||(/^Key[A-Z]$/.test(code)?['kp',code.slice(3)]:null);
  return args?{position:findKey(0,...args)}:null;
}

export function scenarios(){
  if(keymap.id==='eduarbo')return eduarboScenarios();
  const base=(behavior,...args)=>findKey(0,behavior,...args),number=base('mo','1'),symbol=base('mo','2'),settings=findKey(2,'mo','3');
  const result={};let steps;
  const wait=ms=>steps.push({type:'wait',ms}),caption=text=>steps.push({type:'caption',text});
  const down=key=>steps.push({type:'down',key}),up=key=>steps.push({type:'up',key});
  const tap=(key,label)=>{if(label)caption(label);down(key);wait(125);up(key);wait(210);};
  const kp=(layer,code)=>tap(findKey(layer,'kp',code));
  const hold=key=>{down(key);wait(340);};const release=key=>{up(key);wait(250);};
  const enterSettings=()=>{hold(symbol);hold(settings);};const exitSettings=()=>{release(settings);release(symbol);};
  const create=(id,title,build)=>{steps=[];caption(title);build();wait(750);result[id]={title,steps};};
  create('typing',tr('Escritura · ambas mitades','Typing · both halves'),()=>{for(const c of 'FLAN')kp(0,c);tap(base('mt','LSHFT','SPACE'));for(const c of 'KEYBOARD')kp(0,c);tap(base('mt','RSHFT','ENTER'));});
  create('numbers',tr('Números, navegación y F1–F10','Numbers, navigation and F1–F10'),()=>{caption(tr('Mantén el pulgar de Números → capa 1','Hold the Numbers thumb → layer 1'));hold(number);for(const c of ['N1','N2','N3','N4','N5','N6','N7','N8','N9','N0'])kp(1,c);caption(tr('Navegación: Home, flechas, End y páginas','Navigation: Home, arrows, End and pages'));for(const c of ['HOME','UP','LEFT','DOWN','RIGHT','END','PG_UP','PG_DN'])kp(1,c);caption(tr('Teclas de función','Function keys'));kp(1,'F1');kp(1,'F10');release(number);});
  create('symbols',tr('Símbolos, volumen y F11/F12','Symbols, volume and F11/F12'),()=>{caption(tr('Mantén el pulgar de Símbolos → capa 2','Hold the Symbols thumb → layer 2'));hold(symbol);for(const c of ['LBRC','EXCL','AT','HASH','EQUAL','PLUS','RBRC'])kp(2,c);caption(tr('Volumen: el control afecta solo a la demo','Volume: the control only affects the demo'));kp(2,'C_VOL_DN');kp(2,'C_VOL_DN');kp(2,'C_VOL_UP');kp(2,'F11');kp(2,'F12');release(symbol);});
  create('holdtap',tr('Tocar y mantener · modificadores','Tap and hold · modifiers'),()=>{caption(tr('Ctrl/Esc: toque corto → Escape','Ctrl/Esc: short tap → Escape'));tap(base('mt','LCTRL','ESC'));caption(tr('Shift/Espacio: mantener → mayúsculas','Shift/Space: hold → capitals'));hold(base('mt','LSHFT','SPACE'));for(const c of 'FLAN')kp(0,c);release(base('mt','LSHFT','SPACE'));caption(tr('El mismo pulgar, tocado → espacio','The same thumb, tapped → space'));tap(base('mt','LSHFT','SPACE'));caption(tr('Ctrl + C: atajo simulado, sin tocar el portapapeles','Ctrl + C: a simulated shortcut, the clipboard is left alone'));hold(base('mt','LCTRL','ESC'));kp(0,'C');release(base('mt','LCTRL','ESC'));caption(tr('Shift/Enter: toque → salto de línea','Shift/Enter: tap → new line'));tap(base('mt','RSHFT','ENTER'));caption(tr('GUI/Backspace: toque → borrar','GUI/Backspace: tap → delete'));tap(base('mt','LGUI','BSPC'));caption(tr('GUI + L: solo se representa el atajo','GUI + L: the shortcut is only shown'));hold(base('mt','LGUI','BSPC'));kp(0,'L');release(base('mt','LGUI','BSPC'));});
  create('settings',tr('Perfiles Bluetooth y salida USB','Bluetooth profiles and USB output'),()=>{caption(tr('Símbolos + pulgar izquierdo → capa 3','Symbols + left thumb → layer 3'));enterSettings();for(let p=0;p<5;p++){caption(tr(`Seleccionar perfil ${p+1}`,`Select profile ${p+1}`));tap(findKey(3,'bt','BT_SEL',String(p)));wait(350);}caption(tr('Borrar el emparejamiento simulado del perfil 2','Clear the simulated pairing of profile 2'));tap(findKey(3,'bt','BT_SEL','1'));tap(findKey(3,'bt','BT_CLR'));steps.push({type:'external',values:{'left-usb':true},text:tr('Evento externo: USB conectado','External event: USB connected')});caption(tr('Seleccionar salida USB desde el keymap','Select USB output from the keymap'));tap(findKey(3,'out','OUT_USB'));wait(800);caption(tr('Volver a Bluetooth y al perfil 1','Back to Bluetooth and profile 1'));tap(findKey(3,'out','OUT_BLE'));tap(findKey(3,'bt','BT_SEL','0'));exitSettings();});
  create('power',tr('Batería, carga y enlace entre mitades','Battery, charging and the link between halves'),()=>{steps.push({type:'external',values:{'left-battery':8,'right-battery':5,'left-usb':false,'right-usb':false},text:tr('Evento externo: batería baja; no se pulsa una tecla','External event: low battery; no key is pressed')});wait(1500);steps.push({type:'external',values:{link:0},text:tr('Evento externo: se pierde el enlace de la derecha','External event: the right half loses its link')});wait(1500);steps.push({type:'external',values:{'left-usb':true,'right-usb':true,link:1},text:tr('USB alimenta ambas mitades; enlace recuperado','USB powers both halves; link restored')});wait(1500);});
  create('system',tr('Bootloader y reinicio · solo demostración','Bootloader and reset · demo only'),()=>{caption(tr('La acción de sistema se representa, no se ejecuta','The system action is shown, not run'));enterSettings();caption(tr('Boot: mantenida 2 s, esa mitad entra en modo de arranque','Boot: held 2 s, that half enters its bootloader'));const boot=findKey(3,'bth','0','0');down(boot);wait(bootHoldMs+200);up(boot);wait(1000);tap(findKey(3,'sys_reset'));exitSettings();});
  result.all={title:tr('Recorrido completo','Full tour'),steps:Object.values(result).flatMap(s=>[{type:'section',text:s.title},...s.steps])};return result;
}
