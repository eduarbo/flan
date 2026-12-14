// SPDX-License-Identifier: GPL-3.0-or-later
// The finite firmware configuration. tools/firmware_configuration.py and firmware_customization.py
// hold the same rules; check_binding_parity.cjs compares the bindings both generate.
import {catalog as nativeDesigns} from './catalog.js';
import catalog from '../../../firmware/keymaps/actions.json';
import {tr,language} from './i18n.js';
import {isKeyboard,keyCount,sizeName} from './sizes.js';
// Names for people: the catalog labels modifier keys with their ZMK identifiers.
const names={LCTRL:'Ctrl',LSHFT:'Shift',LALT:'Alt',LGUI:'⌘ / Win',RCTRL:tr('Ctrl der.','Right Ctrl'),RSHFT:tr('Shift der.','Right Shift'),RALT:tr('Alt der.','Right Alt'),RGUI:tr('⌘ der.','Right ⌘')};
// The catalog's Spanish labels in English, by action id. They live here, not in actions.json: that file is an input
// of every configured firmware (tools/firmware_inputs.py), and a label for people must not change a build's identity.
const english={BSPC:'Backspace',SPACE:'Space',HOME:'Home',PG_UP:'Page ↑',DEL:'Delete',END:'End',PG_DN:'Page ↓',PSCRN:'Print Screen',
  SLCK:'Scroll Lock',PAUSE_BREAK:'Pause',C_VOL_UP:'Volume +',C_VOL_DN:'Volume −',C_MUTE:'Mute',C_PP:'Play / pause',C_BRI_UP:'Brightness +',
  C_BRI_DN:'Brightness −',C_FF:'Fast-forward',C_RW:'Rewind'};
const labels={...(language()==='es'?{}:english),...names};
export const actionCatalog=catalog.map(a=>labels[a.id]?{...a,label:labels[a.id]}:a);
export const actions=Object.fromEntries(actionCatalog.map(a=>[a.id,a]));
export const SCHEMA='flan-firmware-5';
// Layers (MAX_LAYERS, SHORT_NAME, DEFAULT_LAYERS in tools/firmware_customization.py). Each is one of the
// layout's (`source`) or a new one whose keys fall through (`source: null`), with a name and the short
// name the displays show. Eduardo's are his userspace's: renamed, not removed or moved.
export const maxLayers=8;
export const shortName=/^[A-Z0-9!%+./:>\[\]-][A-Z0-9 !%+./:>\[\]-]{0,4}$/;
export const defaultLayers=keymap=>({
 eduarbo:[['macOS','MAC'],['Winux','WIN'],['F-Keys','FN'],['Ajustes','CFG'],['Símbolos','SYM'],['Gamepad','GAME']],
 classic:[['Base','BASE'],['Números','NUM'],['Símbolos','SYM'],['Ajustes','SET']],
 'colemak-dh':[['Base','BASE'],['Números','NUM'],['Símbolos','SYM'],['Ajustes','SET']]}[keymap].map(([name,short],source)=>({source,name,short})));
// A layer's name as the page shows it. The default names are stored in Spanish (DEFAULT_LAYERS, and 'Capa N' for a
// new layer); in English they show in English. Any other name, and every name in Spanish, shows as it is stored.
const layerWords={Base:'Base','Números':'Numbers','Símbolos':'Symbols',Ajustes:'Settings'};
export function layerLabel(name){
 if(language()==='es'||typeof name!=='string')return name;
 const n=/^Capa (\d+)$/.exec(name);
 return n?'Layer '+n[1]:Object.hasOwn(layerWords,name)?layerWords[name]:name;
}
const layerBehaviors=['mo','tog','to','sl','lt'];
// Parameter of the flan,display-theme behavior (firmware/display/theme.h).
export const gameControls={up:1,right:2,down:4,left:8,p1up:16,p1down:32,p1left:64,p1right:128,start:256,reset:512,pause:1024};
export const gameLabels={p1up:tr('J1 ↑','P1 ↑'),p1down:tr('J1 ↓','P1 ↓'),p1left:tr('J1 ←','P1 ←'),p1right:tr('J1 →','P1 →'),up:tr('J2 ↑','P2 ↑'),down:tr('J2 ↓','P2 ↓'),left:tr('J2 ←','P2 ←'),right:tr('J2 →','P2 →'),start:tr('Jugar','Play'),reset:tr('Reiniciar','Restart'),pause:tr('Pausa','Pause')};
export const themeTargets=['left','right','both'];
// The power-off and Boot keys act after this hold (POWER_HOLD_MS, BOOT_HOLD_MS in tools/firmware_customization.py).
export const powerHoldMs=2000,bootHoldMs=2000;
export const outputs={usb:'OUT_USB',ble:'OUT_BLE',toggle:'OUT_TOG'};
// ZMK's pointing behaviors (CLICKS, MOVES, SCROLLS in tools/firmware_customization.py).
export const clicks={left:'LCLK',right:'RCLK',middle:'MCLK'},moves={up:'MOVE_UP',down:'MOVE_DOWN',left:'MOVE_LEFT',right:'MOVE_RIGHT'},scrolls={up:'SCRL_UP',down:'SCRL_DOWN',left:'SCRL_LEFT',right:'SCRL_RIGHT'};
// The key of each half that wakes it after the power-off key: its innermost thumb (WAKE in tools/firmware_configuration.py),
// as Flan36 numbers it.
export const wakeKeys={left:32,right:33};
// In the order of the firmware's CONFIG_FLAN_DISPLAY_BOOT, which counts them from 1.
export const bootTreatments=['seal','flash','meet'];
export const defaultSettings=(profile,keyboard='flan36')=>({name:sizeName(keyboard),tappingTerm:profile==='eduarbo'?250:200,quickTap:profile==='eduarbo'?0:175,idleMs:30000,sleepMs:900000});
const mods={LCTRL:1,LSHFT:2,LALT:4,LGUI:8};
// What a tap-hold key holds, as QMK's MT() bits (0x10 marks the right side): a modifier of either side or, on
// Eduardo's layout, his Super (Ctrl+Alt+⌘, SUPER_MOD in his userspace). HOLD_MODS in tools/firmware_customization.py.
export const holdMods={...mods,RCTRL:0x11,RSHFT:0x12,RALT:0x14,RGUI:0x18,SUPER:0x0d};
export const holdLabels={LSHFT:'Shift',LCTRL:'Ctrl',LALT:'Alt',LGUI:'⌘',RSHFT:tr('Shift der.','Right Shift'),RCTRL:tr('Ctrl der.','Right Ctrl'),RALT:tr('Alt der.','Right Alt'),RGUI:tr('⌘ der.','Right ⌘'),SUPER:'Super'};
// The QMK codes of Eduardo's layout for its macOS/Winux switch (TG_BASE, the first user keycode, which only his
// userspace runs) and for a reboot (QK_USER_0 and QK_REBOOT in firmware/keymaps/eduarbo/qmk/keycodes.h).
const qmkCodes={basetoggle:0x7e40,reset:0x7c01};
const fields=object=>Object.keys(object).sort().join(',');
const versions={'flan-display-1':'keyboard,left,right,schema,theme','flan-firmware-2':'keyboard,keymap,left,right,schema,theme',
  'flan-firmware-3':'bindings,keyboard,keymap,left,right,schema,settings,theme','flan-firmware-4':'bindings,keyboard,keymap,left,right,schema,settings',
  'flan-firmware-5':'bindings,keyboard,keymap,layers,left,right,schema,settings'};
function checkLayers(layers,keymap){
 const count=defaultLayers(keymap).length,seen=new Set();
 if(!Array.isArray(layers)||layers.length<1||layers.length>maxLayers)throw Error(tr(`De 1 a ${maxLayers} capas`,`1 to ${maxLayers} layers`));
 for(const l of layers){
  if(!l||fields(l)!=='name,short,source')throw Error(tr('Capa no compatible','Unsupported layer'));
  if(l.source!==null&&(!Number.isInteger(l.source)||l.source<0||l.source>=count||seen.has(l.source)))throw Error(tr('Capa no compatible','Unsupported layer'));
  seen.add(l.source);
  if(typeof l.name!=='string'||!/^\S(.{0,14}\S)?$/.test(l.name))throw Error(tr('El nombre de una capa tiene de 1 a 16 caracteres','A layer name has 1 to 16 characters'));
  if(typeof l.short!=='string'||!shortName.test(l.short))throw Error(tr('El nombre corto tiene de 1 a 5 mayúsculas, cifras o ! % + - . / : > [ ]','The short name has 1 to 5 capitals, digits or ! % + - . / : > [ ]'));
 }
 if(layers[0].source!==0)throw Error(tr('La capa base va primero','The base layer comes first'));
 if(keymap==='eduarbo'&&layers.some((l,i)=>l.source!==i))throw Error(tr('Este layout no permite reordenar sus capas','This layout does not allow reordering its layers'));
}
// Any supported version opens as schema 5. Versions 1–3 shared one theme between both displays; before 5,
// a configuration kept all of its layout's layers and was Flan36's: schema 5 names any size.
export function normalizeConfig(data){
 const version=data?.schema,current=version===SCHEMA;
 if(!data||Array.isArray(data)||!versions[version]||fields(data)!==versions[version]||!isKeyboard(data.keyboard)||data.keyboard!=='flan36'&&!current||!['classic','eduarbo','colemak-dh'].includes(data.keymap||'classic'))throw Error(tr('Configuración no compatible','Unsupported configuration'));
 const keyboard=data.keyboard,keys=keyCount(keyboard);
 const displays={};
 for(const side of ['left','right']){
  const value=data[side];
  // A display of schema 5 may hide its battery percentage: "percent": false.
  const keys=['design','theme',...(version==='flan-firmware-5'&&value?.percent===false?['percent']:[]),...(version==='flan-firmware-5'&&value?.favorites!==undefined?['favorites']:[])].sort().join(',');
  if(['flan-firmware-4','flan-firmware-5'].includes(version)&&(!value||Array.isArray(value)||typeof value!=='object'||fields(value)!==keys))throw Error(tr('Configuración no compatible','Unsupported configuration'));
  const perDisplay=['flan-firmware-4','flan-firmware-5'].includes(version);
  const display=perDisplay?{design:value.design,theme:value.theme,...(value.favorites!==undefined?{favorites:value.favorites}:{}),...(value.percent===false?{percent:false}:{})}:{design:value,theme:data.theme};
  if(!Number.isInteger(display.design)||display.design<0||display.design>=nativeDesigns.length||!['light','dark'].includes(display.theme))throw Error(tr('Configuración no compatible','Unsupported configuration'));
  if(display.favorites!==undefined){const f=display.favorites;
   if(!Array.isArray(f)||!f.length||f.length>nativeDesigns.length||new Set(f).size!==f.length||!f.includes(display.design)||f.some(i=>!Number.isInteger(i)||i<0||i>=nativeDesigns.length))throw Error(tr('Elige al menos un diseño, incluido el inicial','Choose at least one design, including the starting one'));
   display.favorites=[...f].sort((a,b)=>a-b);
  }
  displays[side]=display;
 }
 const keymap=data.keymap||'classic',s=data.settings||defaultSettings(keymap,keyboard),bindings=data.bindings||[];
 const kept=current?data.layers:defaultLayers(keymap);checkLayers(kept,keymap);const layers=kept.length;
 // `gui: 'windows'`: GUI's icon among the keys in effect; left out, Command. eduarbo's layers give it.
 // `boot`: what the displays show while a half starts; left out, nothing.
 if(!s||fields(Object.fromEntries(Object.entries(s).filter(([k])=>k!=='gui'&&k!=='boot'&&k!=='layerLockMs')))!=='idleMs,name,quickTap,sleepMs,tappingTerm'||typeof s.name!=='string'||!/^[A-Za-z0-9][A-Za-z0-9 _-]{0,15}$/.test(s.name))throw Error(tr('Usa un nombre de 1 a 16 letras sin acentos, números, espacios, - o _','Use a name of 1 to 16 letters without accents, numbers, spaces, - or _'));
 if('layerLockMs' in s&&(!current||!Number.isInteger(s.layerLockMs)||s.layerLockMs%1000||s.layerLockMs<0||s.layerLockMs>10000))throw Error(tr('Bloqueo de capa de 0 a 10 segundos enteros','Layer lock requires 0–10 whole seconds'));
 if('gui' in s&&(s.gui!=='windows'||keymap==='eduarbo'))throw Error(tr('Configuración no compatible','Unsupported configuration'));
 if('boot' in s&&!bootTreatments.includes(s.boot))throw Error(tr('Configuración no compatible','Unsupported configuration'));
 for(const [field,low,high]of [['tappingTerm',120,400],['quickTap',0,300],['idleMs',10000,300000],['sleepMs',60000,3600000]])if(!Number.isInteger(s[field])||s[field]<low||s[field]>high)throw Error(tr('Fuera de rango: ','Out of range: ')+{tappingTerm:tr('Mantener (120–400 ms)','Hold (120–400 ms)'),quickTap:tr('Repetir toque (0–300 ms)','Quick tap (0–300 ms)'),idleMs:tr('Reposo de pantallas (10–300 s)','Display idle (10–300 s)'),sleepMs:tr('Suspensión (1–60 min)','Sleep (1–60 min)')}[field]);
 if(s.quickTap>s.tappingTerm)throw Error(tr('Repetir toque no puede superar a Mantener','Quick tap cannot exceed Hold'));
 if(s.sleepMs<=s.idleMs)throw Error(tr('La suspensión debe llegar después del reposo','Sleep must come after idle'));
 if(keymap==='eduarbo'&&s.quickTap!==0)throw Error(tr('El layout eduarbo necesita Repetir toque en 0','The eduarbo layout needs Quick tap at 0'));
 if(!Array.isArray(bindings)||bindings.length>layers*keys)throw Error(tr('Demasiadas teclas','Too many keys'));
 const seen=new Set(),shapes={key:'key,mods,type',modtap:'key,mod,type',layer:'layer,mode,type',none:'type',trans:'type'};
 if(current||version==='flan-firmware-4')Object.assign(shapes,{display:'target,type',poweroff:'type',pmode:'type',bootloader:'type',reset:'type',basetoggle:'type',bt:'profile,type',btclear:'type',output:'to,type',capsword:'type',sticky:'mod,type',repeat:'type',design:'target,type',designprev:'target,type',toss:'type',game:'control,type',layertap:'key,layer,type',click:'button,type',pointer:'dir,type',scroll:'dir,type'});
 for(const e of bindings){
  if(!e||fields(e)!=='action,layer,position'||!Number.isInteger(e.layer)||e.layer<0||e.layer>=layers||!Number.isInteger(e.position)||e.position<0||e.position>=keys||seen.has(e.layer+':'+e.position))throw Error(tr('Posición no válida','Invalid position'));
  seen.add(e.layer+':'+e.position);
  const a=e.action;
  if(!a||!shapes[a.type]||fields(a)!==shapes[a.type])throw Error(tr('Acción no compatible','Unsupported action'));
  if(['key','modtap','layertap'].includes(a.type)){
   const k=actions[a.key];if(!k)throw Error(tr('Tecla no compatible','Unsupported key'));
   if(a.type==='key'&&(!Number.isInteger(a.mods)||a.mods<0||a.mods>15||(a.mods&&(k.page!==7||k.usage>=224))))throw Error(tr('Atajo no compatible','Unsupported shortcut'));
   if(a.type==='modtap'&&(!Object.hasOwn(holdMods,a.mod)||(a.mod==='SUPER'&&keymap!=='eduarbo')))throw Error(tr('Modificador no compatible','Unsupported modifier'));
   if(['modtap','layertap'].includes(a.type)&&(k.page!==7||k.usage>=224||k.mods))throw Error(tr('Elige una tecla simple para tocar','Choose a plain key to tap'));
   if(a.type==='layertap'&&(!Number.isInteger(a.layer)||a.layer<1||a.layer>=layers))throw Error(tr('Capa no compatible','Unsupported layer'));
  }
  if(a.type==='layer'&&(!Number.isInteger(a.layer)||a.layer<1||a.layer>=layers||!['hold','toggle'].includes(a.mode)))throw Error(tr('Capa no compatible','Unsupported layer'));
  if(a.type==='game'&&!Object.hasOwn(gameControls,a.control))throw Error(tr('Control de juego no compatible','Unsupported game control'));
  if(['display','design','designprev'].includes(a.type)&&!themeTargets.includes(a.target))throw Error(tr('Pantalla no compatible','Unsupported display'));
  if(a.type==='click'&&!(a.button in clicks))throw Error(tr('Botón de ratón no compatible','Unsupported mouse button'));
  if(['pointer','scroll'].includes(a.type)&&!(a.dir in moves))throw Error(tr('Dirección no compatible','Unsupported direction'));
  if(a.type==='bt'&&(!Number.isInteger(a.profile)||a.profile<0||a.profile>4))throw Error(tr('Perfil Bluetooth no compatible','Unsupported Bluetooth profile'));
  if(a.type==='output'&&!(a.to in outputs))throw Error(tr('Salida no compatible','Unsupported output'));
  if(a.type==='sticky'&&!(a.mod in mods))throw Error(tr('Modificador no compatible','Unsupported modifier'));
  if(a.type==='basetoggle'&&keymap!=='eduarbo')throw Error(tr('Acción no compatible','Unsupported action'));
 }
 // One field order, whatever the source: two equal configurations must compare equal as text.
 return structuredClone({schema:SCHEMA,keyboard,keymap,layers:kept.map(l=>({source:l.source,name:l.name,short:l.short})),left:displays.left,right:displays.right,
  settings:{name:s.name,tappingTerm:s.tappingTerm,quickTap:s.quickTap,idleMs:s.idleMs,sleepMs:s.sleepMs,...('layerLockMs' in s?{layerLockMs:s.layerLockMs}:{}),...(s.gui==='windows'?{gui:'windows'}:{}),...(s.boot?{boot:s.boot}:{})},
  bindings:[...bindings].sort((a,b)=>a.layer-b.layer||a.position-b.position).map(e=>({layer:e.layer,position:e.position,action:Object.fromEntries(Object.keys(e.action).sort().map(k=>[k,e.action[k]]))}))});
}
export function customBinding(a,profile){
 let b={behavior:a.type,args:[],custom:a},code=0;
 if(a.type==='trans')code=1;
 if(a.type==='key'){const k=actions[a.key];code=k.qmk|(a.mods<<8);b={...b,behavior:'kp',args:[String(((k.page<<16)|k.usage|((a.mods|k.mods)<<24))>>>0)]};}
 if(a.type==='modtap'){code=0x2000|(holdMods[a.mod]<<8)|actions[a.key].usage;b={...b,behavior:'mt',args:[a.mod,a.key]};}
 if(a.type==='layertap'){code=0x4000|(a.layer<<8)|actions[a.key].usage;b={...b,behavior:'lt',args:[String(a.layer),a.key]};}
 if(a.type in qmkCodes)code=qmkCodes[a.type];
 if(a.type==='reset')b={...b,behavior:'sys_reset'};
 if(a.type==='layer'){code=(a.mode==='hold'?0x5220:0x5260)|a.layer;b={...b,behavior:a.mode==='hold'?'mo':'tog',args:[String(a.layer)]};}
 if(a.type==='display')b={...b,behavior:'dth',args:[String(themeTargets.indexOf(a.target))]};
 if(a.type==='poweroff')b={...b,behavior:'pwr',args:['0','0']};
 if(a.type==='bootloader')b={...b,behavior:'bth',args:['0','0']};
 if(a.type==='bt')b={...b,behavior:'bt',args:['BT_SEL',String(a.profile)]};
 if(a.type==='btclear')b={...b,behavior:'bt',args:['BT_CLR']};
 if(a.type==='output')b={...b,behavior:'out',args:[outputs[a.to]]};
 if(a.type==='capsword')b={...b,behavior:'caps_word'};
 // Eduardo's macOS/Winux switch exists only in his userspace (normalizeConfig keeps it to his layout).
 if(a.type==='basetoggle')b={...b,behavior:'ek',args:[String(code)]};
 if(a.type==='sticky')b={...b,behavior:'sk',args:[a.mod]};
 if(a.type==='repeat')b={...b,behavior:'key_repeat'};
 if(['design','designprev'].includes(a.type))b={...b,behavior:'dds',args:[String(themeTargets.indexOf(a.target)+(a.type==='designprev'?4:0))]};
 if(a.type==='toss')b={...b,behavior:'toss'};
 if(a.type==='game')b={...b,behavior:'gctl',args:[String(gameControls[a.control])]};
 if(a.type==='click')b={...b,behavior:'mkp',args:[clicks[a.button]]};
 if(a.type==='pointer')b={...b,behavior:'mmv',args:[moves[a.dir]]};
 if(a.type==='scroll')b={...b,behavior:'msc',args:[scrolls[a.dir]]};
 // Keys, tap-holds and layers go through the Eduardo userspace; everything else is plain ZMK.
 if(profile==='eduarbo'){b.qmk=code;if(['key','modtap','layertap','layer'].includes(a.type)){b.behavior=['modtap','layertap'].includes(a.type)?'et':'ek';b.args=Array(b.behavior==='et'?2:1).fill(String(code));}}
 return b;
}
// The layout's layers as a configuration keeps them (with_layers in tools/firmware_customization.py).
export function withLayers(base,layers){
 const p=structuredClone(base);
 if(layers.every((l,i)=>l.source===i)&&layers.length===p.layers.length){p.layers.forEach((layer,i)=>Object.assign(layer,{display:layers[i].short,title:layers[i].name}));return p;}
 const where=new Map(layers.flatMap((l,i)=>l.source===null?[]:[[l.source,i]]));
 p.layers=layers.map((kept,i)=>{
  const layer=kept.source===null?{id:`layer${i}`,name:`layer${i}`,bindings:base.layers[0].bindings.map(()=>({behavior:'trans',args:[]}))}:structuredClone(base.layers[kept.source]);
  if(kept.source!==null)for(const b of layer.bindings)if(layerBehaviors.includes(b.behavior)&&/^\d+$/.test(b.args[0]??'')){
   const target=where.get(Number(b.args[0]));if(target===undefined){b.behavior='none';b.args=[];}else b.args=[String(target),...b.args.slice(1)];
  }
  return Object.assign(layer,{display:kept.short,title:kept.name});
 });
 return p;
}
// The short names as the display's input carries them (layer_names_words in tools/firmware_customization.py).
export function layerNameWords(layers){
 const bytes=new Uint8Array(40);
 layers.slice(0,maxLayers).forEach((l,i)=>[...l.short].forEach((ch,c)=>{bytes[i*5+c]=ch.charCodeAt(0);}));
 return Object.fromEntries(Array.from({length:10},(_,w)=>['names'+w,(bytes[w*4]|bytes[w*4+1]<<8|bytes[w*4+2]<<16|bytes[w*4+3]<<24)>>>0]));
}
export function customizeProfile(base,config){
 let p=structuredClone(base);if(!config)return p;
 p=withLayers(p,config.layers||defaultLayers(p.id));
 for(const e of config.bindings)p.layers[e.layer].bindings[e.position]=customBinding(e.action,p.id);
 p.tappingTerm=config.settings.tappingTerm;p.quickTap=config.settings.quickTap;p.layerLockMs=config.settings.layerLockMs??3000;return p;
}
export function customLegend(a){
 if(a.type==='none')return {tap:'',hold:''};if(a.type==='trans')return {tap:'↓',hold:''};
 if(a.type==='layer')return {tap:tr('Capa ','Layer ')+a.layer,hold:a.mode==='hold'?tr('Mantener','Hold'):tr('Alternar','Toggle')};
 if(a.type==='display')return {tap:'◐',hold:{left:tr('Izq','Left'),right:tr('Der','Right'),both:tr('Ambas','Both')}[a.target]};
 if(a.type==='pmode')return {tap:'Eco',hold:'Normal'};
 if(a.type==='poweroff')return {tap:tr('Apagar','Power off'),hold:'2 s'};
 if(a.type==='bootloader')return {tap:'Boot',hold:'2 s'};
 if(a.type==='reset')return {tap:'Reset',hold:''};
 if(a.type==='basetoggle')return {tap:'macOS ⇄ Winux',hold:''};
 if(a.type==='bt')return {tap:'BT '+(a.profile+1),hold:''};
 if(a.type==='btclear')return {tap:tr('Borrar BT','Clear BT'),hold:''};
 if(a.type==='output')return {tap:{usb:'USB',ble:'Bluetooth',toggle:'USB ⇄ BT'}[a.to],hold:''};
 if(a.type==='capsword')return {tap:tr('MAYÚS','CAPS'),hold:tr('palabra','word')};
 if(a.type==='sticky')return {tap:{LCTRL:'Ctrl',LSHFT:'Shift',LALT:'Alt',LGUI:'⌘'}[a.mod],hold:tr('1 tecla','1 key')};
 if(a.type==='repeat')return {tap:tr('Repetir','Repeat'),hold:''};
 if(['design','designprev'].includes(a.type))return {tap:a.type==='designprev'?tr('‹ Diseño','‹ Design'):tr('Diseño ›','Design ›'),hold:{left:tr('Izq','Left'),right:tr('Der','Right'),both:tr('Ambas','Both')}[a.target]};
 if(a.type==='toss')return {tap:tr('Azar','Toss'),hold:''};
 if(a.type==='game')return {tap:gameLabels[a.control],hold:tr('Juego','Game')};
 if(a.type==='click')return {tap:{left:tr('Clic','Click'),right:tr('Clic der.','Right click'),middle:tr('Clic central','Middle click')}[a.button],hold:''};
 if(a.type==='pointer')return {tap:tr('Puntero ','Pointer ')+{up:'↑',down:'↓',left:'←',right:'→'}[a.dir],hold:''};
 if(a.type==='scroll')return {tap:tr('Rueda ','Scroll ')+{up:'↑',down:'↓',left:'←',right:'→'}[a.dir],hold:''};
 return {tap:(a.type==='key'?['Ctrl','Shift','Alt','⌘'].filter((_,i)=>a.mods&(1<<i)).join('+'):'')+(a.type==='key'&&a.mods?'+':'')+actions[a.key].label,hold:a.type==='modtap'?({LCTRL:'Ctrl',LSHFT:'Shift',LALT:'Alt',LGUI:'⌘',RCTRL:'Ctrl',RSHFT:'Shift',RALT:'Alt',RGUI:'⌘',SUPER:'Super'}[a.mod]):''};
}
