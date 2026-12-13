// SPDX-License-Identifier: GPL-3.0-or-later
// What each key shows for one simulation snapshot; Firmware and Demo draw the same map.
import {keymap,toCore} from './keymap.js';
import {customLegend,layerLabel} from './customize.js';
import {qmkLegend} from './eduarbo.js';
import {tr} from './i18n.js';
// The classic layouts' default names as stored (DEFAULT_LAYERS); layerLabel shows them in the page's language.
const classicLayers=['Base','Números','Símbolos','Ajustes'];
const pretty={SPACE:tr('Espacio','Space'),ENTER:'Enter',BSPC:'⌫',LSHFT:'Shift',RSHFT:'Shift',LCTRL:'Ctrl',LGUI:'⌘',SEMI:';',COMMA:',',DOT:'.',FSLH:'/',ESC:'Esc',UP:'↑',DOWN:'↓',LEFT:'←',RIGHT:'→',LBRC:'{',RBRC:'}',LBKT:'[',RBKT:']',EXCL:'!',AT:'@',HASH:'#',DLLR:'$',PRCNT:'%',CARET:'^',AMPS:'&',STAR:'*',LPAR:'(',RPAR:')',EQUAL:'=',MINUS:'−',PLUS:'+',UNDER:'_',BSLH:'\\',PIPE:'|',TILDE:'~',GRAVE:'`',DQT:'"',SQT:"'",C_VOL_UP:'Vol+',C_VOL_DN:'Vol−'};
const shifted={'1':'!','2':'@','3':'#','4':'$','5':'%','6':'^','7':'&','8':'*','9':'(','0':')','−':'_','=':'+','[':'{',']':'}','\\':'|','/':'?',';':':',"'":'"','`':'~',',':'<','.':'>'};
// As the configuration names them (withLayers in customize.js); the layout's own names otherwise.
export const layerNames=()=>keymap.layers.map((l,i)=>layerLabel(l.title||(keymap.id==='eduarbo'?l.name:classicLayers[i])||'Capa '+i));
export const layerName=snapshot=>snapshot.layerLabel?layerLabel(snapshot.layerLabel):layerNames()[snapshot.layer];
export function legend(binding,layer){
  if(binding.custom?.type==='layertap')return {tap:legend({behavior:'kp',args:[binding.custom.key]},layer).tap,hold:layerNames()[binding.custom.layer]||tr('Capa ','Layer ')+binding.custom.layer};
  if(binding.custom?.type==='layer')return {tap:layerNames()[binding.custom.layer]||tr('Capa ','Layer ')+binding.custom.layer,hold:binding.custom.mode==='hold'?tr('Mantener','Hold'):tr('Alternar','Toggle')};
  if(binding.custom)return customLegend(binding.custom);
  if(binding.behavior==='trans')return {tap:'↓',hold:''};
  if(binding.behavior==='none')return {tap:'',hold:''};
  if(['ek','et'].includes(binding.behavior))return qmkLegend(binding.qmk,layer);
  const [a,b]=binding.args,label=s=>pretty[s]||(/^N\d$/.test(s)?s.slice(1):s||'');
  if(binding.behavior==='bt')return {tap:a==='BT_SEL'?'BT '+(Number(b)+1):tr('Borrar BT','Clear BT'),hold:''};
  if(binding.behavior==='out')return {tap:a==='OUT_USB'?'USB':a==='OUT_TOG'?'USB ⇄ BT':'Bluetooth',hold:''};
  if(binding.behavior==='pmode')return {tap:'Eco',hold:'Normal'};
  if(binding.behavior==='bth')return {tap:'Boot',hold:'2 s'};
  if(binding.behavior==='bootloader'||binding.behavior==='sys_reset')return {tap:binding.behavior==='bootloader'?'Boot':'Reset',hold:''};
  if(binding.behavior==='lt')return {tap:label(b),hold:layerNames()[a]||tr('Capa ','Layer ')+a};
  return {tap:binding.behavior==='mo'?layerNames()[a]||tr('Capa ','Layer ')+a:label(binding.behavior==='mt'?b:a),hold:binding.behavior==='mt'?label(a):''};
}
// One entry per position: the legend of the snapshot's layer, resolved through transparent keys.
export function keyLabels(sim,snapshot){
  return keymap.keys.map((_,i)=>{
    let b=keymap.layers[snapshot.layer].bindings[i];const inherited=b.behavior==='trans';
    if(inherited)b=sim.resolve(i);
    let label=legend(b,snapshot.layer);
    if(keymap.id==='eduarbo'&&!b.custom){
      // Eduardo's userspace names Flan36's keys; on a larger size, the same keys.
      const win=snapshot.base===1,c=toCore(i);
      if(snapshot.layer===4&&[30,31,32,33].includes(c))label={...label,tap:c===30?'⇧Esc':c===31?'⇧Space':win?'⌃Enter':'⌘Enter',hold:c===30?'Hyper':label.hold};
      if(snapshot.layerLabel==='Super'){
        const shortcuts={2:['DevTools',win?'⌃⇧I':'⌘⌥I'],3:[tr('Inspección','Inspect'),win?'⌃⇧C':'⌘⌥C'],4:[tr('Pausa JS','Pause JS'),win?'⌃\\':'⌘\\'],11:['Tab ←','⌃⇧Tab'],12:[tr('Atrás','Back'),win?'Alt ←':'⌘['],13:[tr('Adelante','Forward'),win?'Alt →':'⌘]'],14:['Tab →','⌃Tab'],30:['Super',''],31:['F16','Fn'],32:[win?'Ctrl · 1×':'⌘ · 1×',tr('Ajustes','Settings')],33:[win?'Ctrl · 1×':'⌘ · 1×',tr('Ajustes','Settings')],34:['Alt · 1×','Hyper'],35:[win?'⌘ · 1×':'Ctrl · 1×','Fn']};
        if(shortcuts[c])label={tap:shortcuts[c][0],hold:shortcuts[c][1]};
      }
    }
    if(snapshot.modifierMask&34&&!b.custom)label={...label,tap:shifted[label.tap]||label.tap};
    // The dot marks the owner's edits, not a layout's own keys written as editor actions (`own`).
    const kb=keymap.layers[snapshot.layer].bindings[i];
    return {...label,inherited,toggle:b.behavior==='pmode',custom:!!kb.custom&&!kb.own};
  });
}
// The map's frame, in mm: Flan36's is 280 × 104, or 114 wide and 200 tall with each half on its own row. The
// outer column widens it by its pitch (`ox`) and the number row raises it by its own (`oy`).
export function frame(keys=keymap.keys){
  const ox=Math.max(0,30-Math.min(...keys.map(k=>k.previewX))),oy=Math.max(0,12-Math.min(...keys.map(k=>k.previewY)));
  return {ox,oy,width:280+2*ox,height:104+oy,halfWidth:114+ox,halvesHeight:200+2*oy};
}
// A key button placed by its CAD position; narrow screens stack the halves with the second pair.
// A key where it sits on the PCB (design/layout.json and design/variants.json, in mm, as the 3D model places it).
// Its angle there turns counterclockwise, as KiCad's and the model's do; CSS rotate() turns clockwise, hence the sign.
// On a phone each half has its own row, 114 mm wide: the turned thumbs fit whole.
export function keyButton(i,f=frame()){
  const b=document.createElement('button'),k=keymap.keys[i];b.type='button';b.dataset.position=i;b.dataset.side=k.side;b.dataset.row=k.row;b.dataset.column=k.column;
  b.style.setProperty('--key-x',k.previewX+f.ox);b.style.setProperty('--key-y',k.previewY+f.oy);b.style.setProperty('--key-angle',-k.previewAngle+'deg');
  b.style.setProperty('--half-x',k.previewX-(k.side==='right'?155.5:20-f.ox));b.style.setProperty('--half-y',k.previewY+f.oy+(k.side==='right'?100+f.oy:0));
  b.append(document.createElement('span'),document.createElement('small'));return b;
}
// A hold label wider than its key is hidden (the key's name still says it): checked when it changes and when the map
// is resized (refit), once per frame.
const unfit=new Set();let fitting=0;
function fit(small){
  unfit.add(small);
  fitting||=requestAnimationFrame(()=>{fitting=0;for(const s of unfit){s.dataset.overflow='false';s.dataset.overflow=String(s.scrollWidth>s.clientWidth+1);}unfit.clear();});
}
export const refit=board=>{for(const small of board.querySelectorAll('small'))fit(small);};
export function paintKey(button,label,pressed){
  button.firstChild.textContent=label.tap;button.dataset.long=String(label.tap.length>6);
  if(button.lastChild.textContent!==label.hold){button.lastChild.textContent=label.hold;fit(button.lastChild);}
  button.classList.toggle('inherited',label.inherited);button.setAttribute('aria-pressed',String(pressed));
  const action=label.toggle?tr('Alternar Eco y Normal con un toque','Tap to switch Eco and Normal')
    :`${label.tap||tr('Sin función','No function')}${label.hold?tr(', mantener ',', hold ')+label.hold:''}`;
  button.setAttribute('aria-label',`${action} · ${button.dataset.side==='left'?tr('izquierda','left'):tr('derecha','right')}${label.custom?tr(' · cambiada',' · changed'):''}`);
  if(label.toggle)button.title=action;else if(label.custom)button.title=tr('El punto: la cambiaste respecto al original','The dot: you changed it from the original');else button.removeAttribute('title');
}
