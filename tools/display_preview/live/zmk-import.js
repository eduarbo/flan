// SPDX-License-Identifier: GPL-3.0-or-later
// A ZMK .keymap read into a layout of one's own: every key of every layer, as the page's actions. One of 36 keys
// (Corne, Piantor, Ferris-style with six thumbs) is Flan36's; one of 42, 46 or 54, that Flan's, in ZMK's order.
// What has no counterpart here (combos, macros, other behaviors) becomes a key that does nothing, and is listed.
import {actions,defaultSettings,maxLayers} from './customize.js';
import {LAYOUT_SCHEMA} from './store.js';
import {keyboards,keyCount} from './sizes.js';
import {tr} from './i18n.js';
// ZMK names the page's catalog calls otherwise.
const alias={RET:'ENTER',RETURN:'ENTER',ENTER:'ENTER',SPC:'SPACE',BACKSPACE:'BSPC',ESCAPE:'ESC',SQT:'SQT',APOS:'SQT',APOSTROPHE:'SQT',SINGLE_QUOTE:'SQT',
  QUOTE:'SQT',DQT:'DQT',DOUBLE_QUOTES:'DQT',SEMICOLON:'SEMI',SEMI:'SEMI',COMMA:'COMMA',PERIOD:'DOT',DOT:'DOT',SLASH:'FSLH',FSLH:'FSLH',BACKSLASH:'BSLH',
  MINUS:'MINUS',EQUAL:'EQUAL',GRAVE:'GRAVE',TILDE:'TILDE',LEFT_BRACKET:'LBKT',RIGHT_BRACKET:'RBKT',LBKT:'LBKT',RBKT:'RBKT',LBRC:'LBRC',RBRC:'RBRC',
  LEFT_BRACE:'LBRC',RIGHT_BRACE:'RBRC',LPAR:'LPAR',RPAR:'RPAR',LEFT_PARENTHESIS:'LPAR',RIGHT_PARENTHESIS:'RPAR',EXCLAMATION:'EXCL',EXCL:'EXCL',AT_SIGN:'AT',AT:'AT',
  HASH:'HASH',POUND:'HASH',DOLLAR:'DLLR',DLLR:'DLLR',PERCENT:'PRCNT',PRCNT:'PRCNT',CARET:'CARET',AMPERSAND:'AMPS',AMPS:'AMPS',ASTERISK:'STAR',STAR:'STAR',ASTRK:'STAR',
  UNDERSCORE:'UNDER',UNDER:'UNDER',PLUS:'PLUS',PIPE:'PIPE',DEL:'DEL',DELETE:'DEL',TAB:'TAB',CAPS:'CAPS',CAPSLOCK:'CAPS',HOME:'HOME',END:'END',PG_UP:'PG_UP',PAGE_UP:'PG_UP',
  PG_DN:'PG_DN',PAGE_DOWN:'PG_DN',UP:'UP',DOWN:'DOWN',LEFT:'LEFT',RIGHT:'RIGHT',UP_ARROW:'UP',DOWN_ARROW:'DOWN',LEFT_ARROW:'LEFT',RIGHT_ARROW:'RIGHT',
  LSHIFT:'LSHFT',LSHFT:'LSHFT',RSHIFT:'RSHFT',RSHFT:'RSHFT',LCTRL:'LCTRL',LEFT_CONTROL:'LCTRL',RCTRL:'RCTRL',LALT:'LALT',RALT:'RALT',LGUI:'LGUI',RGUI:'RGUI',LCMD:'LGUI',RCMD:'RGUI',
  LWIN:'LGUI',RWIN:'RGUI',LMETA:'LGUI',RMETA:'RGUI',C_VOL_UP:'C_VOL_UP',C_VOL_DN:'C_VOL_DN',C_MUTE:'C_MUTE',C_PP:'C_PP',C_PLAY_PAUSE:'C_PP',C_NEXT:'C_NEXT',C_PREV:'C_PREV'};
for(let i=0;i<10;i++){alias['N'+i]=alias['NUMBER_'+i]=alias['NUM_'+i]='N'+i;}
for(let i=1;i<=24;i++)alias['F'+i]='F'+i;
for(const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')alias[c]=c;
const modBit={LCTRL:1,RCTRL:1,LSHFT:2,RSHFT:2,LSHIFT:2,RSHIFT:2,LALT:4,RALT:4,LGUI:8,RGUI:8,LCMD:8,RCMD:8,LWIN:8,RWIN:8};
const modFn={LC:1,RC:1,LS:2,RS:2,LA:4,RA:4,LG:8,RG:8};
const leftMod={1:'LCTRL',2:'LSHFT',4:'LALT',8:'LGUI'};
// A tap-hold keeps the side of its modifier; a sticky modifier is always the left one.
const holdMod=name=>modBit[name]&&(/^R/.test(name)?{1:'RCTRL',2:'RSHFT',4:'RALT',8:'RGUI'}:leftMod)[modBit[name]];
const keyId=name=>{const id=alias[name]||name;return actions[id]?id:null;};
// "LC(LS(A))" → key A with Ctrl and Shift.
function chord(expression){
  let mods=0,text=expression.trim(),m;
  while((m=/^(LC|RC|LS|RS|LA|RA|LG|RG)\((.*)\)$/.exec(text))){mods|=modFn[m[1]];text=m[2].trim();}
  const key=keyId(text);return key?{key,mods}:null;
}
function strip(text){return text.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/gm,'');}
// The bindings of one layer as [behavior, ...arguments]; parentheses keep a chord as one argument.
function bindingsOf(body){
  const out=[];let current=null,depth=0,word='';
  const flush=()=>{if(word){current?.push(word);word='';}};
  for(const ch of body){
    if(ch==='('){depth++;word+=ch;continue;}
    if(ch===')'){depth--;word+=ch;continue;}
    if(depth===0&&ch==='&'){flush();current=[];out.push(current);continue;}
    if(depth===0&&/\s/.test(ch)){flush();continue;}
    word+=ch;
  }
  flush();return out;
}
export function importZmk(source,name=tr('Importado','Imported')){
  const warnings=new Set(),text=strip(source);
  const defines=Object.fromEntries([...text.matchAll(/^\s*#define\s+(\w+)\s+(\d+)\s*$/gm)].map(m=>[m[1],Number(m[2])]));
  const number=value=>value in defines?defines[value]:/^\d+$/.test(value)?Number(value):NaN;
  // Hold-taps the keymap defines for itself: what they tap and hold, to read their keys.
  const holdTaps={};
  for(const m of text.matchAll(/(\w+)\s*:\s*[\w-]+\s*\{([^{}]*compatible\s*=\s*"zmk,behavior-hold-tap"[^{}]*)\}/g)){
    const b=/bindings\s*=\s*<&(\w+)>\s*,\s*<&(\w+)>/.exec(m[2]);if(b)holdTaps[m[1]]={hold:b[1],tap:b[2]};
  }
  const keymap=/compatible\s*=\s*"zmk,keymap"\s*;([\s\S]*)/.exec(text);
  if(!keymap)throw Error(tr('No es un keymap de ZMK: falta el nodo "zmk,keymap".','Not a ZMK keymap: the "zmk,keymap" node is missing.'));
  const layers=[...keymap[1].matchAll(/(\w+)\s*\{([^{}]*?)bindings\s*=\s*<([\s\S]*?)>\s*;[^{}]*?\}/g)].map(m=>({id:m[1],display:/display-name\s*=\s*"([^"]*)"/.exec(m[2]+m[0])?.[1],bindings:bindingsOf(m[3])}));
  if(!layers.length)throw Error(tr('El keymap no tiene capas.','The keymap has no layers.'));
  if(layers.length>maxLayers){warnings.add(tr(`Solo se importan las primeras ${maxLayers} capas.`,`Only the first ${maxLayers} layers are imported.`));layers.length=maxLayers;}
  const keyboard=keyboards.find(k=>keyCount(k)===layers[0].bindings.length);
  for(const layer of layers)if(layer.bindings.length!==layers[0].bindings.length||!keyboard)throw Error(tr(`La capa «${layer.id}» tiene ${layer.bindings.length} teclas: este importador lee keymaps de 36, 42, 46 o 54.`,`Layer “${layer.id}” has ${layer.bindings.length} keys: this importer reads keymaps of 36, 42, 46 or 54.`));
  if(/combos\s*\{/.test(text))warnings.add(tr('Los combos no se importan.','The combos are not imported.'));
  if(/macros\s*\{|zmk,behavior-macro/.test(text))warnings.add(tr('Las macros no se importan.','The macros are not imported.'));
  const count=layers.length,layerOk=n=>Number.isInteger(n)&&n>0&&n<count;
  function action([behavior,...args],where){
    const unsupported=()=>{warnings.add(tr(`&${behavior} no tiene equivalente aquí (${where}): queda sin acción.`,`&${behavior} has no counterpart here (${where}): left without an action.`));return {type:'none'};};
    if(behavior==='trans')return {type:'trans'};
    if(behavior==='none')return {type:'none'};
    if(behavior==='kp'){const c=chord(args.join(' '));return c?{type:'key',key:c.key,mods:actions[c.key].page===7&&actions[c.key].usage<224?c.mods:0}:unsupported();}
    if(behavior==='mt'||holdTaps[behavior]?.hold==='kp'&&holdTaps[behavior]?.tap==='kp'){
      const mod=holdMod(args[0]),key=keyId(args[1]);
      if(behavior!=='mt')warnings.add(tr(`&${behavior} se importa como tocar · mantener con los tiempos del layout.`,`&${behavior} is imported as tap · hold with the layout's timing.`));
      return mod&&key&&actions[key].page===7&&actions[key].usage<224&&!actions[key].mods?{type:'modtap',key,mod}:unsupported();
    }
    if(behavior==='lt'||holdTaps[behavior]?.hold==='mo'&&holdTaps[behavior]?.tap==='kp'){
      const n=number(args[0]),key=keyId(args[1]);
      return layerOk(n)&&key&&actions[key].page===7&&actions[key].usage<224&&!actions[key].mods?{type:'layertap',key,layer:n}:unsupported();
    }
    if(behavior==='mo'||behavior==='tog'){const n=number(args[0]);return layerOk(n)?{type:'layer',layer:n,mode:behavior==='mo'?'hold':'toggle'}:unsupported();}
    if(behavior==='bt'){if(args[0]==='BT_CLR')return {type:'btclear'};const n=number(args[1]);return args[0]==='BT_SEL'&&n>=0&&n<=4?{type:'bt',profile:n}:unsupported();}
    if(behavior==='out'){const to={OUT_USB:'usb',OUT_BLE:'ble',OUT_TOG:'toggle'}[args[0]];return to?{type:'output',to}:unsupported();}
    if(behavior==='caps_word')return {type:'capsword'};
    if(behavior==='key_repeat')return {type:'repeat'};
    if(behavior==='sk'){const bit=modBit[args[0]];return bit?{type:'sticky',mod:leftMod[bit]}:unsupported();}
    if(behavior==='pmode')return {type:'pmode'};
    if(behavior==='bootloader')return {type:'bootloader'};
    if(behavior==='sys_reset')return {type:'reset'};
    if(behavior==='mkp'){const button={LCLK:'left',RCLK:'right',MCLK:'middle'}[args[0]];return button?{type:'click',button}:unsupported();}
    if(behavior==='mmv'||behavior==='msc'){const dir={MOVE_UP:'up',MOVE_DOWN:'down',MOVE_LEFT:'left',MOVE_RIGHT:'right',SCRL_UP:'up',SCRL_DOWN:'down',SCRL_LEFT:'left',SCRL_RIGHT:'right'}[args[0]];return dir?{type:behavior==='mmv'?'pointer':'scroll',dir}:unsupported();}
    return unsupported();
  }
  const used=new Set(),short=(layer,i)=>{
    // A name of up to five letters is kept; a longer one is shortened to its first three (NUMBERS: NUM).
    let s=(layer.display||layer.id).toUpperCase().replace(/[^A-Z0-9!%+./:>\[\]-]/g,'');s=(s.length>5?s.slice(0,3):s)||'L'+i;
    for(let n=2;used.has(s);n++)s=(s.slice(0,4)+n).slice(0,5);used.add(s);return s;
  };
  const title=(layer,i)=>{const t=(layer.display||layer.id).replace(/_/g,' ').trim().slice(0,16).trim();return t||tr('Capa ','Layer ')+i;};
  const bindings=[];
  layers.forEach((layer,l)=>layer.bindings.forEach((b,position)=>bindings.push({layer:l,position,action:action(b,tr(`capa ${title(layer,l)}, tecla ${position+1}`,`layer ${title(layer,l)}, key ${position+1}`))})));
  return {layout:{schema:LAYOUT_SCHEMA,name,...(keyboard!=='flan36'?{keyboard}:{}),keymap:'classic',layers:layers.map((layer,i)=>({source:i===0?0:null,name:title(layer,i),short:short(layer,i)})),bindings,settings:defaultSettings('classic',keyboard)},warnings:[...warnings]};
}
