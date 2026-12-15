// SPDX-License-Identifier: GPL-3.0-or-later
// Firmware: four steps over one saved configuration. Both displays are drawn by the firmware's own C, compiled to WebAssembly; this page only carries state to it
// and pixels back.
import {createComparison} from './comparison.js';
import {createStudyControls} from './study-controls.js';
import {paintPage} from './page.js';
import {catalog,spans,sides,sideName,themeName} from './catalog.js';
import {entries,activeEntries,available,matches,thumbnail,nativeId,reviewId} from './review-catalog.js';
import {createStore} from './store.js';
import {createKeys} from './keys.js';
import {keymap,fromCore} from './keymap.js';
import {createEditor} from './editor.js';
import {createPorted} from './ported.js';
import {createFirmware} from './firmware.js';
import {wakeKeys,layerNameWords,bootTreatments} from './customize.js';
import {headerWord,keysWord,keysOf} from './header.js';
import {translate,languageButtons,tr} from './i18n.js';
paintPage();translate();
const $=id=>document.getElementById(id),store=createStore({owner:true}),screens={left:$('left-screen'),right:$('right-screen')};
let currentStep='keys';
let editing='both',reviewOpen=false,comparison=null,studyControls=null;
const initial=new URLSearchParams(location.search),initialStep=window.flanStep??location.hash.slice(1);if(['keys','displays','settings','install'].includes(initialStep))currentStep=initialStep;
const comparing=()=>reviewOpen;
const trial={left:null,right:null};
const chosen=side=>trial[side]||{...store.state[side],design:reviewId(store.state[side].design)};
const isTrial=()=>sides.some(side=>trial[side]);
const previewSide=()=>editing==='both'?'left':editing;
const onTargets=test=>(editing==='both'?sides:[editing]).every(side=>test(chosen(side)));
// Batch the chosen pair and visible thumbnails only; hidden pages never request a renderer.
const frame=new ImageData(68,160);
let designSearch='',pairVisible=true;
// Outside the comparison the pair is one firmware pair that changes design as the keyboard does,
// so state the firmware keeps across designs, such as Life's world, survives a change.
const visibleDesigns=()=>comparing()?comparison.visibleIds():null;
// The previews loop on sample typing, as on the Demo wall; in Probar your own keys drive them.
// With reduced motion they only answer to keys and rest after the configured time.
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,sampleWpm=Array(10).fill(50);
const looping=()=>!still&&preview!=='rest'&&(comparing()?comparison.running():keys.inspect().mode!=='test');
// What the firmware would read from the hardware. Keys change it as they would on the keyboard.
const device={battery:76,usb:0,usbData:1,ble:1,profile:0,profiles:['connected','bonded','bonded','open','open'],link:1,wpm:Array(10).fill(0)};
// Trying the shortcut flips a display for the test only; editing again shows the saved theme.
const toggled={left:false,right:false};
const theme=side=>(chosen(side).theme==='dark')!==toggled[side]?'dark':'light';
// The same for the design key: how many designs ahead of the saved one each display is, while testing.
const advanced={left:0,right:0};
const firmwareEntries=activeEntries.filter(e=>e.source==='firmware');
const cycle=side=>store.state[side].favorites?.map(reviewId)||firmwareEntries.map(e=>e.id);
const design=side=>{const list=cycle(side),i=Math.max(0,list.indexOf(reviewId(store.state[side].design)));return trial[side]?.design??list[((i+advanced[side])%list.length+list.length)%list.length];};
// The power-off key turns the halves off in turn; here that only blanks their displays.
const off={left:false,right:false};
let keys=null,ported=null,firmware=null,editor=null,shown=structuredClone(store.state);
// The language switch waits while a half is being written: a reload would cut it.
languageButtons($('language'),()=>!!firmware?.installing());

// States to preview on both displays and every thumbnail at once, to see them and compare designs in
// them. Only the preview changes; nothing is saved.
const previews=[
  ['use',tr('En uso','In use'),tr('Bluetooth · perfil 1 · batería al 76 %.','Bluetooth · profile 1 · battery at 76%.'),s=>s],
  ['rest',tr('En reposo','Idle'),tr('Tras el tiempo de reposo de Ajustes sin teclas: las escenas descansan.','After the idle time set in Settings without keys: the scenes rest.'),s=>({...s,active:0,wpm:Array(10).fill(0)})],
  ['usb',tr('Con USB','On USB'),tr('Cable a un equipo y salida USB: las teclas van por USB. Con USB, el nivel de la pila y el rayo de carga salen del voltaje del cargador, que queda abajo.','Cable to a computer and USB output: keys go over USB. On USB, the battery level and the charging bolt come from the charger\'s voltage, shown below.'),s=>({...s,usb:1,ble:0,millivolts:4180})],
  ['power',tr('Solo carga','Charging only'),tr('Cable a un cargador: USB solo da corriente, ningún equipo lo usa, y las teclas siguen por Bluetooth.','Cable to a charger: USB only supplies power, no computer uses it, and keys stay on Bluetooth.'),s=>({...s,usb:1,usbData:0,millivolts:4180})],
  ['low',tr('Batería baja','Low battery'),tr('Por debajo del 10 %: un segmento, y las animaciones se detienen para ahorrar lo que queda.','Below 10%: one segment, and the animations stop to save what is left.'),s=>({...s,battery:6})],
  ['empty',tr('Pila agotada','Battery empty'),tr('Bajo 3,3 V sin USB: la mitad avisa y se apaga a los 10 s para no descargar más la pila.','Below 3.3 V without USB: the half warns and turns off after 10 s so the battery is not drained further.'),s=>({...s,battery:1,cell:2})],
  ['stalled',tr('Carga detenida','Charging stalled'),tr('Con USB, la carga lleva 40 min sin avanzar: el cargador se detuvo y hay que desconectar y conectar el USB.','On USB, charging has not moved for 40 min: the charger stopped, and USB must be unplugged and plugged in again.'),s=>({...s,usb:1,millivolts:3390,battery:0,cell:1})],
  ['host',tr('Sin equipo','No computer'),tr('El perfil Bluetooth elegido espera a su equipo (o se está emparejando): tres puntos y ningún ticket relleno.','The chosen Bluetooth profile is waiting for its computer (or pairing): three dots and no ticket filled.'),s=>({...s,connected:0})],
  ['link',tr('Mitades separadas','Halves apart'),tr('La derecha no encuentra a la izquierda: no sabe por dónde van las teclas y lo marca con «?».','The right half cannot find the left: it does not know where the keys go and marks it with “?”.'),(s,side)=>side==='right'?{...s,link:0}:s],
  ['layer',tr('Otra capa','Another layer'),tr('Otra capa activa: su ticket se rellena en la izquierda. La derecha muestra solo lo que está en efecto: Shift y ⌘ pulsados y Bloq Mayús.','Another layer active: its ticket fills on the left. The right shows only what is in effect: Shift and ⌘ held, and Caps Lock.'),s=>({...s,layer:Math.min(2,store.config().layers.length-1),modifiers:0x0a,locks:2,mark:0})]];
let preview='use',bootStart=null,mode='eco',power='none',noticeTimer=null;
// Use the renderer's clock. A paused tab cannot run down a combo.
const tossButton=$('display-toss');
const cues=[tr('Lanzar sorpresa','Toss a surprise'),tr('Abrir portal','Open a portal'),
  tr('Fuegos artificiales','Fireworks'),tr('Llamar al ovni','Call a UFO'),tr('Pasar el premio','Pass the prize'),
  tr('Invitar al ajolote','Invite the axolotl'),tr('Invitar al murciélago','Invite the bat'),tr('Invitar al pulpo','Invite the octopus'),
  tr('Invitar a otro','Invite another'),tr('Fusionar','Merge'),tr('Lanzar destellos','Sparkle'),tr('¡Devolver!','Return it!')];
// Match flan_duo_apply, including a missed serial and a 32-bit clock wrap.
// Only a catch starts a new flight. Inviting a visitor leaves its clock alone.
const catchAt=2350,flightMs=3200;
let serial=0,lastToss=null,encore=0,guest=0,escorts=0,streak=0;
function previewToss(now,sync){
  if(now===0){serial=sync.toss;lastToss=null;encore=guest=escorts=streak=0;}
  if(sync.toss!==serial){
    const age=(sync.ms-lastToss)>>>0;
    const next=lastToss!==null&&age<flightMs&&sync.toss===((serial+1)&7);
    if(next&&guest&&age<catchAt)escorts=Math.min(3,escorts+1);
    else{
      streak=next&&guest?1+streak%3:0;
      guest=!next?0:guest?1+guest%3:encore;
      encore=!next?0:age<1200?1:age<2200?2:3;
      lastToss=sync.ms;
      escorts=0;
    }
    serial=sync.toss;
  }
  if(document.body.dataset.step!=='displays'||comparing())return;
  const age=lastToss===null?flightMs:(now-lastToss)>>>0;
  let at=0;
  if(age<flightMs){
    const ids=sides.map(side=>nativeId(design(side)));
    if(guest&&ids.some(id=>id<26||id>28))at=age>=catchAt?11:escorts?7+escorts:4+guest;
    else if(encore&&ids.some(id=>id<26||id>28))at=4;
    else if(ids.some(id=>[2,4,6].includes(id)))at=age<1200?1:age<2200?2:3;
  }
  const label=tossButton.querySelector('span'),returning=at===11;
  const text=returning?cues[at]+' '+streak+'/3':cues[at];
  if(label.textContent!==text)label.textContent=text;
  tossButton.classList.toggle('returning',returning);
  const remaining=returning?(flightMs-age)/(flightMs-catchAt):guest?(catchAt-age)/catchAt:(flightMs-age)/flightMs;
  if(at)tossButton.style.setProperty('--remaining',(100*remaining)+'%');
  else if(tossButton.style.length)tossButton.style.removeProperty('--remaining');
  const paused=off.left||off.right||['rest','low','empty'].includes(preview)||!!booting;
  if(tossButton.disabled!==paused)tossButton.disabled=paused;
}
tossButton.onclick=()=>{ported?.activity();ported?.toss();};
const hasSwitch=()=>keymap.layers.some(layer=>layer.bindings.some(b=>b.behavior==='pmode'));
function chooseMode(value,feedback=false){
  mode=value;
  clearTimeout(noticeTimer);
  noticeTimer=feedback?setTimeout(()=>{noticeTimer=null;status();ported?.draw();},1500):null;
  stateNote();status();ported?.draw();
}
$('rest-controls').addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(button?.dataset.modePreview)chooseMode(button.dataset.modePreview);
  if(button?.dataset.usb){power=button.dataset.usb;stateNote();ported?.draw();}
});
$('boot-replay').onclick=()=>{bootStart=ported.inspect().time;ported.draw();};
function bootPreview(){const variant=bootTreatments.indexOf(store.config().settings.boot);if(bootStart===null||variant<0||comparing())return null;const elapsed=Math.floor(ported.inspect().time-bootStart);if(elapsed>900){bootStart=null;return null;}return {variant,elapsed};}
$('display-state').replaceChildren(...previews.map(([id,label])=>{const b=document.createElement('button');b.type='button';b.dataset.preview=id;b.textContent=label;return b;}));
$('display-state').addEventListener('click',event=>{const b=event.target.closest('[data-preview]');if(b){preview=b.dataset.preview;stateNote();ported?.draw();}});
function stateNote(){
  $('display-state-note').textContent=previews.find(p=>p[0]===preview)[2];
  const controls=$('rest-controls');
  controls.hidden=preview!=='rest'||!hasSwitch();
  if(!controls.hidden){
    for(const b of controls.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.usb===power||b.dataset.modePreview===mode));
    $('display-state-note').textContent=mode==='eco'&&power!=='both'
      ?tr('Eco pausa ambas pantallas en reposo si alguna usa batería. Cada una muestra su propia carga.','Eco pauses both displays at idle when either half runs on battery. Each shows its own charge.')
      :tr('Cada diseño conserva su animación habitual. Con una batería al 15 % o menos, ambos se pausan en reposo.','Each design keeps its usual animation. Both pause at idle if either battery is at 15% or less.');
  }
  for(const b of $('display-state').children)b.setAttribute('aria-pressed',String(b.dataset.preview===preview));
}
function inputs(){
  const k=keys.inspect();let bonded=0,connected=0;
  device.profiles.forEach((state,i)=>{if(state!=='open')bonded|=1<<i;if(state==='connected')connected|=1<<i;});
  const common={battery:device.battery,usb:device.usb,usbData:device.usbData,ble:device.ble,profile:device.profile,bonded,connected,link:device.link,wpm:looping()?sampleWpm:device.wpm,
    layer:k.layer||0,keymap:Number(k.keymap==='eduarbo'),modifiers:k.modifierMask||0,...keysOf(k),...layerNameWords(store.config().layers)};
  const shown=previews.find(p=>p[0]===preview)[3],left=shown({...common,design:design('left')},'left'),right=shown({...common,design:design('right')},'right');
  if(preview==='rest'&&!$('rest-controls').hidden){
    for(const [side,s] of Object.entries({left,right}))if(power==='both'||power===side)Object.assign(s,{usb:1,usbData:0,millivolts:4180});
  }
  if(noticeTimer)Object.assign(left,layerNameWords(store.config().layers.map((l,i)=>i===left.layer?{...l,short:mode==='eco'?'ECO':'NORM'}:l)));
  // eduarbo's GUI icon follows its Winux base layer; the others', the setting.
  const windows=k.keymap==='eduarbo'?k.base===1:store.config().settings.gui==='windows';
  const word=(s,side)=>headerWord(s,side,left,{showPercent:store.state[side].percent!==false,windows});
  return {left:{...left,header:word(left,'left'),band:keysWord(left)},right:{...right,header:word(right,'right'),band:keysWord(right)}};
}
function pixels(side,bytes,id){
  for(let y=0;y<160;y++)for(let x=0;x<68;x++){
    const on=bytes[x*20+((159-y)>>3)]&(1<<((159-y)%8)),i=(y*68+x)*4;
    frame.data[i]=frame.data[i+1]=frame.data[i+2]=on?255:0;frame.data[i+3]=255;
  }
  if(comparing()){comparison.canvas(id,side)?.getContext('2d').putImageData(frame,0,0);return;}
  if(id==null||Number(id)===design(side)){screens[side].getContext('2d').putImageData(frame,0,0);}
}
function snapshot(s){
  const event=s.event;
  if(s.pressed?.length)bootStart=null;
  if(event?.type==='BT_SEL')device.profile=event.profile;
  if(event?.type==='BT_CLR')device.profiles[device.profile]='open';
  if(event?.type==='OUT_USB')device.ble=0;
  if(event?.type==='OUT_BLE')device.ble=1;
  if(event?.type==='OUT_TOG')device.ble^=1;
  if(event?.type==='pmode')chooseMode(mode==='eco'?'normal':'eco',true);
  if(event?.type==='bootloader'){booting=event.half;status();}
  if(event?.type==='theme'){sides.forEach((side,i)=>{if(event.target===2||event.target===i)toggled[side]=!toggled[side];});displays();}
  if(event?.type==='design'){
    sides.forEach((side,i)=>{if(event.target===2||event.target===i)advanced[side]+=event.direction||1;});
    // Same rule as flan_design_step: one joint target unless the playlists differ.
    if(event.target===2&&store.state.left.design===store.state.right.design&&
       cycle('left').join(',')===cycle('right').join(','))advanced.right=advanced.left;
    displays();
  }
  if(event?.type==='game')studyControls?.binding(event.control,event.down);
  if(event?.type==='toss')ported?.toss();
  if(event?.type==='power'){off[event.half]=true;displays();}
  // An off half comes back with its own wake key, as on the keyboard.
  else for(const side of sides)if(off[side]&&s.pressed?.includes(fromCore(wakeKeys[side]))){off[side]=false;displays();}
  ported?.draw();
}

// One catalog sets the initial design and the designs available to its shortcut.
$('designs').append(...activeEntries.map(({name,id,source})=>{
  const row=document.createElement('div'),button=document.createElement('button'),label=document.createElement('span');
  row.className='design-choice';row.dataset.entry=id;button.type='button';button.dataset.design=id;label.textContent=name;button.append(label);row.append(button);
  const pair=document.createElement('span');pair.className='design-preview';
  for(const side of sides){const img=document.createElement('img');img.width=68;img.height=160;img.loading='lazy';img.decoding='async';img.dataset.side=side;img.alt=tr(name+', pantalla '+sideName[side].toLowerCase(),name+', '+sideName[side].toLowerCase()+' display');pair.append(img);}
  button.append(pair);
  if(source==='firmware'){const input=document.createElement('input');input.type='checkbox';input.dataset.favorite=id;input.setAttribute('aria-label',tr('Incluir '+name+' en anterior / siguiente','Include '+name+' in previous / next'));input.title=tr('Incluir en anterior / siguiente','Include in previous / next');
    input.onchange=()=>{for(const side of editing==='both'?sides:[editing]){const f=new Set(cycle(side));if(input.checked)f.add(id);else f.delete(id);f.add(reviewId(store.state[side].design));store.setDisplay(side,{favorites:[...f].map(nativeId).sort((a,b)=>a-b)});}};row.append(input);}
  return row;
}));
function pageDesigns(){
  const shown=new Set(activeEntries.filter(e=>matches(e,'all',designSearch)).map(e=>e.id));
  $('design-hint').hidden=!shown.size;
  $('design-status').textContent=shown.size?'':tr('Ningún diseño coincide con tu búsqueda.','No designs match your search.');
  for(const button of $('designs').children){const id=Number(button.dataset.entry);button.hidden=!shown.has(id);
    if(!button.hidden)for(const img of button.querySelectorAll('img'))img.src=thumbnail(id,img.dataset.side,theme(img.dataset.side)==='dark');
  }
  ported?.draw();
}
$('design-search').oninput=e=>{designSearch=e.target.value;pageDesigns();};
const visibility=new IntersectionObserver(list=>{pairVisible=list[0].isIntersecting;ported?.draw();},{threshold:.05});
visibility.observe(document.querySelector('.screen-pair'));
pageDesigns();
function chooseDesign(id,targets=editing==='both'?sides:[editing]){
  if(!available(id))return;
  if(entries[id].single&&targets.length===2)targets=['left'];
  for(const side of targets){
    if(nativeId(id)!==null){trial[side]=null;store.setDisplay(side,{design:nativeId(id)});}
    else trial[side]={...chosen(side),design:id};
  }
  const url=new URL(location.href);for(const side of targets)url.searchParams.set(side,id);history.replaceState(null,'',url);
  displays();firmware?.changed();ported?.draw();
}
$('designs').addEventListener('click',event=>{const b=event.target.closest('[data-design]');if(b)chooseDesign(Number(b.dataset.design));});
$('display-theme').addEventListener('click',event=>{
  const b=event.target.closest('[data-theme]');if(!b)return;
  for(const side of editing==='both'?sides:[editing]){
    if(trial[side])trial[side].theme=b.dataset.theme;
    else store.setDisplay(side,{theme:b.dataset.theme});
  }
  displays();ported?.draw();
});
function leaveTrial(){trial.left=trial.right=null;const url=new URL(location.href);for(const key of ['left','right','leftTheme','rightTheme'])url.searchParams.delete(key);history.replaceState(null,'',url);displays();firmware?.changed();ported?.draw();}
$('restore-firmware-preview').onclick=leaveTrial;
// A previewed pair becomes the configuration's, with its themes, when every previewed design is in the firmware.
const keepable=()=>isTrial()&&sides.every(side=>!trial[side]||nativeId(trial[side].design)!==null);
function keepTrial(){
  if(!keepable())return;
  for(const side of sides)if(trial[side]){const {design,theme}=trial[side];trial[side]=null;store.setDisplay(side,{design:nativeId(design),theme});}
  leaveTrial();
}
$('keep-trial').onclick=keepTrial;
// One document and one render session: comparing pauses editing, never opens another app.
function workMode(compare){
  reviewOpen=compare;document.body.dataset.comparing=String(compare);
  document.querySelector('.bench').hidden=compare;document.querySelector('.jumps').hidden=compare;
  $('comparison').hidden=!compare;
  $('mode-adjust').setAttribute('aria-pressed',String(!compare));$('mode-compare').setAttribute('aria-pressed',String(compare));
  const url=new URL(location.href);if(compare)url.searchParams.set('mode','compare');else url.searchParams.delete('mode');history.replaceState(null,'',url);
  window.scrollTo({top:0,behavior:'instant'});comparison.fit();ported?.draw();
}
comparison=createComparison({changed:()=>ported?.draw(),openDesign:(id,theme)=>{
  const targets=entries[id].single?['left']:sides;
  for(const side of targets)trial[side]={...chosen(side),design:id,theme};
  const url=new URL(location.href);for(const side of sides){url.searchParams.set(side,design(side));url.searchParams.set(side+'Theme',chosen(side).theme);}history.replaceState(null,'',url);
  displays();firmware?.changed();
  workMode(false);topHeight();stepTarget('displays').scrollIntoView({block:'start'});
}});
studyControls=createStudyControls({node:$('study-controls'),changed:()=>ported?.draw(),now:()=>ported?.inspect().time??0});
$('mode-adjust').onclick=()=>workMode(false);$('mode-compare').onclick=()=>workMode(true);
$('display-percent').addEventListener('change',event=>store.setDisplay(editing,{percent:event.target.checked}));
function edit(side){editing=side;designSearch='';$('design-search').value='';pageDesigns();displays();centerChosen();ported?.draw();}
for(const dir of ['previous','next'])$('assign-'+dir).onclick=()=>{stepTarget('keys');editor.prepare({type:dir==='previous'?'designprev':'design',target:editing},tr('Elige la tecla para recorrer tus pantallas.','Choose the key that cycles through your displays.'));};
$('display-side').addEventListener('click',event=>{const b=event.target.closest('[data-side]');if(b)edit(b.dataset.side);});
// Choosing a display on the pair opens the step that edits it.
let returnStep=null;
for(const pick of document.querySelectorAll('[data-pick]'))pick.addEventListener('click',()=>{if(currentStep!=='displays')returnStep=currentStep;edit(pick.dataset.pick);stepTarget('displays').scrollIntoView({block:'start'});});
// Listo ends the displays step: back to the step its display was chosen from, otherwise on to Ajustes.
// While a preview is shown it asks first whether to keep it.
$('displays-done').onclick=()=>{
  if(isTrial()){if(keepable())keepTrial();else leaveTrial();return;}
  const next=returnStep||'settings';returnStep=null;
  stepTarget(next).scrollIntoView({block:'start',behavior:'instant'});steps.find(b=>b.dataset.jump===next).focus({preventScroll:true});
};
$('displays-discard').onclick=leaveTrial;
function displays(){
  for(const side of sides){
    const figure=screens[side].closest('figure');
    const caption=$(side+'-caption'),themeWord=document.createElement('span');themeWord.className='caption-theme';themeWord.textContent=` · ${themeName[theme(side)]}`;
    if(off[side])caption.textContent=tr('Apagada','Off');
    else caption.replaceChildren(entries[design(side)].name,themeWord,toggled[side]||advanced[side]?tr(' (atajo)',' (shortcut)'):'');
    caption.title=caption.textContent;
    figure.dataset.off=String(off[side]);
    for(const control of [figure.querySelector('[data-pick]'),$('display-side').querySelector(`[data-side=${side}]`)])control.setAttribute('aria-pressed',String(side===editing));
  }
  $('display-side').querySelector('[data-side=both]').setAttribute('aria-pressed',String(editing==='both'));
  stateNote();
  const selectedDesign=design(previewSide());
  // Some designs are one scene across both displays when both show them.
  $('display-shared').hidden=!entries[selectedDesign].combo || !onTargets(s=>s.design===selectedDesign);
  $('display-shared').textContent=design('left')===design('right')?tr('Animación coordinada entre ambas pantallas.','Animation coordinated across both displays.'):tr('Elige el mismo diseño en ambas para coordinar la animación.','Choose the same design on both to coordinate the animation.');
  $('designs').setAttribute('aria-label',editing==='both'?tr('Diseño de ambas pantallas','Design for both displays'):tr('Diseño de la pantalla '+sideName[editing].toLowerCase(),'Design for the '+sideName[editing].toLowerCase()+' display'));
  for(const button of $('display-theme').children)button.setAttribute('aria-pressed',String(onTargets(s=>button.dataset.theme===s.theme)));
  $('display-percent').checked=onTargets(s=>s.percent!==false);
  $('display-percent').indeterminate=editing==='both'&&(chosen('left').percent!==false)!==(chosen('right').percent!==false);
  for(const button of $('designs').querySelectorAll('[data-design]'))button.setAttribute('aria-pressed',String(onTargets(s=>Number(button.dataset.design)===s.design)));
  for(const row of $('designs').children)if(!row.hidden)for(const img of row.querySelectorAll('img'))img.src=thumbnail(Number(row.dataset.entry),img.dataset.side,theme(img.dataset.side)==='dark');
  for(const input of $('designs').querySelectorAll('[data-favorite]')){input.checked=(editing==='both'?sides:[editing]).every(side=>cycle(side).includes(Number(input.dataset.favorite)));input.indeterminate=editing==='both'&&cycle('left').includes(Number(input.dataset.favorite))!==cycle('right').includes(Number(input.dataset.favorite));input.disabled=(editing==='both'?sides:[editing]).some(side=>reviewId(store.state[side].design)===Number(input.dataset.favorite));}
  $('trial-notice').hidden=!isTrial();studyControls?.show(sides.map(design));pageDesigns();status();saveState();
}
// What is kept: the working configuration saves itself in this browser at each change; a preview is not kept until chosen.
function saveState(){
  const state=isTrial()?'trial':store.saved?'saved':'error',keep=keepable();
  const [long,short]={trial:[tr('Vista previa sin guardar','Unsaved preview'),tr('Sin guardar','Not saved')],saved:[tr('Guardado en este navegador','Saved in this browser'),tr('Guardado','Saved')],error:[tr('No se pudo guardar en este navegador','Could not save in this browser'),tr('Sin guardar','Not saved')]}[state];
  const node=$('save-state');node.dataset.state=state;node.querySelector('.long').textContent=long;node.querySelector('.short').textContent=short;node.title=long;
  $('open-saves').title=state==='trial'?tr('Elegir: esta vista previa o tu configuración','Choose: this preview or your configuration'):tr('Copias con nombre, exportar o importar','Named copies, export or import');
  $('keep-trial').hidden=!keep;
  $('trial-note').textContent=keep?tr('Tu configuración guardada sigue intacta hasta que uses estos diseños.','Your saved configuration stays intact until you use these designs.'):tr('Puedes ver este diseño aquí; para instalar, vuelve a tu configuración.','You can view this design here; to install, go back to your configuration.');
  $('displays-saved').textContent=state==='error'?long:'';
  $('displays-saved').classList.toggle('error',state==='error');
  $('displays-done').textContent=state!=='trial'?tr('Listo','Done'):keep?tr('Usar estos diseños','Use these designs'):tr('Volver a mi configuración','Back to my configuration');
  $('displays-discard').hidden=!(state==='trial'&&keep);
  if($('saved-options').open)fillSaves();
}
// One line under the displays: off wins over the firmware's own activity state.
// The half a held Boot key would restart into its bootloader, until the next change.
let lastActivity='',booting=null;
function status(){
  $('engine-status').textContent=lastActivity==='error'?tr('El simulador no pudo cargar. Recarga la página.','The simulator could not load. Reload the page.'):noticeTimer?(mode==='eco'?'Eco':'Normal'):booting?tr(`La mitad ${sideName[booting].toLowerCase()} entraría en modo de arranque: aparecería NICENANO.`,`The ${sideName[booting].toLowerCase()} half would enter its bootloader: NICENANO would appear.`):off.left&&off.right?tr('Apagado. Cada mitad se enciende con su tecla interior del pulgar.','Off. Each half turns on with its inner thumb key.'):off.right?tr('Derecha apagada; al soltar se apaga la izquierda.','Right half off; releasing turns off the left.'):
    // The activity is ported.js's word for the firmware's state; either language is accepted here.
    ['Reposo','Idle'].includes(lastActivity)?tr('En reposo: pulsa una tecla en Probar.','Idle: press a key in Test.'):['Batería baja','Low battery'].includes(lastActivity)?tr('Batería baja','Low battery'):'';
  $('engine-status').classList.toggle('error',lastActivity==='error');$('power-on').hidden=!(off.left||off.right);
}
function awake(){off.left=off.right=false;displays();ported?.draw();}
$('power-on').addEventListener('click',awake);
// On a phone the picker is one row that scrolls sideways: it opens on the chosen design.
function centerChosen(){
  const row=$('designs'),chosen=row.querySelector('[aria-pressed=true]');
  if(chosen&&row.scrollWidth>row.clientWidth)row.scrollLeft=chosen.offsetLeft-row.offsetLeft-(row.clientWidth-chosen.offsetWidth)/2;
}

// Settings are saved as they are edited; an invalid value says why and is not saved.
const units={idleMs:1000,sleepMs:60000,layerLockMs:1000},settingFields=['name','tappingTerm','quickTap','layerLockMs','idleMs','sleepMs'];
function settings(){
  const s=store.config().settings,fixed=store.config().keymap==='eduarbo';
  for(const field of settingFields)$('setting-'+field).value=field==='name'?s.name:(s[field]??3000)/(units[field]||1);
  $('quick-tap-note').textContent=fixed?tr('Fijo en 0: los gestos de este layout lo necesitan.','Fixed at 0: this layout’s gestures need it.'):tr('Un segundo toque dentro de este tiempo repite la tecla en vez de mantenerla; 0 lo desactiva. Hasta 300 ms.','A second tap within this time repeats the key instead of holding it; 0 turns it off. Up to 300 ms.');
  // The keyboard cannot tell which system the computer runs; eduarbo's layers say it.
  $('gui-note').textContent=tr('Cómo se ve GUI en la pantalla derecha, con las teclas en efecto.','How GUI looks on the right display, with the keys in effect.');
  $('gui-row').hidden=fixed;
  for(const b of $('setting-gui').children)b.setAttribute('aria-pressed',String(b.dataset.gui===(s.gui||'command')));
  for(const b of $('setting-boot').children)b.setAttribute('aria-pressed',String(b.dataset.boot===(s.boot||'')));$('boot-replay').disabled=!s.boot;
  for(const stepper of document.querySelectorAll('.stepper')){
    const input=stepper.querySelector('input'),value=Number(input.value),off=fixed&&input.id==='setting-quickTap';
    input.disabled=off;stepper.dataset.off=String(off);
    stepper.querySelector('[data-step="-1"]').disabled=off||value<=Number(stepper.dataset.min);
    stepper.querySelector('[data-step="1"]').disabled=off||value>=Number(stepper.dataset.max);
  }
}
// − and + move to the next multiple of the step, whatever was typed, and stay inside the range.
for(const stepper of document.querySelectorAll('.stepper'))stepper.addEventListener('click',event=>{
  const b=event.target.closest('button[data-step]');if(!b)return;
  const input=stepper.querySelector('input'),by=Number(stepper.dataset.by),value=Number(input.value)||0;
  const next=b.dataset.step==='1'?Math.floor(value/by+1)*by:Math.ceil(value/by-1)*by;
  input.value=Math.min(Number(stepper.dataset.max),Math.max(Number(stepper.dataset.min),next));input.dispatchEvent(new Event('change'));
});
async function saveSettings({gui=store.config().settings.gui,boot=store.config().settings.boot}={}){
  const next=Object.fromEntries(settingFields.map(f=>[f,f==='name'?$('setting-name').value.trim():Math.round(Number($('setting-'+f).value)*(units[f]||1))]));
  if(next.layerLockMs===3000)delete next.layerLockMs;
  if(gui==='windows')next.gui='windows';
  if(boot)next.boot=boot;
  try{store.setLayout({settings:next});$('settings-status').textContent=tr('Guardado.','Saved.');$('settings-status').classList.remove('error');await keys.reload();}
  catch(error){$('settings-status').textContent=tr(error.message+'. No se guardó.',error.message+'. Not saved.');$('settings-status').classList.add('error');}
  settings();
}
for(const field of settingFields)$('setting-'+field).addEventListener('change',()=>saveSettings());
$('setting-gui').addEventListener('click',event=>{const b=event.target.closest('[data-gui]');if(b)saveSettings({gui:b.dataset.gui});});
// Choosing a treatment saves it and plays it once. A save that fails plays nothing: the saved one stays pressed.
$('setting-boot').addEventListener('click',async event=>{const b=event.target.closest('[data-boot]');if(!b)return;const chosen=b.dataset.boot;await saveSettings({boot:chosen});if(chosen&&store.config().settings.boot===chosen)$('boot-replay').click();});

// Saved copies, export and import: one dialog, from the top and from Instalar. During a preview it asks first which
// designs to keep: the preview's or the configuration's.
const saves=$('saved-options'),finePointer=matchMedia('(pointer: fine)');let savesFrom=null,pressedOutside=false;
function fillSaves(){
  const preview=isTrial(),keep=keepable();
  $('saves-intro').textContent=!preview?tr('Tus cambios ya se guardan solos en este navegador. Guarda una copia con nombre para volver a ella después, o exporta el JSON.','Your changes already save themselves in this browser. Save a named copy to come back to it later, or export the JSON.')
    :keep?tr('Estás viendo una vista previa: úsala en tu configuración o vuelve a la tuya. Después puedes guardar una copia con nombre.','You are viewing a preview: use it in your configuration or go back to yours. Then you can save a named copy.')
    :tr('Vuelve a tu configuración para guardar una copia.','Go back to your configuration to save a copy.');
  $('saves-trial').hidden=!preview;$('saves-keep').hidden=!keep;
}
// The name field takes the focus only where typing does not raise a keyboard over the sheet.
const focusName=()=>(finePointer.matches&&!$('configuration-name').disabled?$('configuration-name'):$('saves-done')).focus();
function openSaves(){
  savesFrom=document.activeElement;fillSaves();
  if(!saves.open)saves.showModal();
  if(isTrial())$(keepable()?'saves-keep':'saves-leave').focus();else if(finePointer.matches&&!$('configuration-name').disabled)$('configuration-name').focus();
}
for(const [id,choose] of [['saves-keep',keepTrial],['saves-leave',leaveTrial]])$(id).onclick=()=>{choose();focusName();};
$('open-saves').onclick=openSaves;
for(const button of document.querySelectorAll('[data-open-saves]'))button.onclick=openSaves;
for(const id of ['saves-close','saves-done'])$(id).onclick=()=>saves.close();
// A click on the backdrop closes it, unless the press began inside (a text selection that ends outside).
const outside=event=>{const r=saves.getBoundingClientRect();return event.target===saves&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom);};
saves.addEventListener('pointerdown',event=>{pressedOutside=outside(event);});
saves.addEventListener('click',event=>{if(pressedOutside&&outside(event))saves.close();pressedOutside=false;});
saves.addEventListener('close',()=>{savesFrom?.focus?.({preventScroll:true});savesFrom=null;});

// Steps: the bar stays in reach and marks where you are.
const steps=[...document.querySelectorAll('.jumps [data-jump]')];
function stepTarget(name){
  currentStep=name;document.body.dataset.step=name;if(name!=='keys')keys?.select(null);
  for(const [i,button] of steps.entries()){const active=button.dataset.jump===name;$(button.dataset.jump).hidden=!active;$(button.dataset.jump).style.setProperty('--step-label',JSON.stringify(String(i+1)));if(active)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');}
  if(editor)placeEditor();
  if(name==='displays')ported?.draw();
  // The address names the step (Teclas, the first, needs none) once the page is ready; a shared layout's hash
  // is left for keys.js to read.
  const url=new URL(location.href);
  if(document.body.dataset.ready==='true'&&(!url.hash||steps.some(b=>'#'+b.dataset.jump===url.hash))){url.hash=name==='keys'?'':name;history.replaceState(null,'',url);}
  return document.querySelector('.bench');
}
// A linked step lands where its button takes it, the same on every screen. index.html keeps the browser from
// jumping to the section on loading; within the page, a scroll of its own first stops the browser's.
function displayLink(name=location.hash.slice(1)){
  if(!steps.some(b=>b.dataset.jump===name))return;
  window.scrollTo({top:scrollY+1,behavior:'instant'});stepTarget(name).scrollIntoView({block:'start',behavior:'instant'});
}
addEventListener('hashchange',displayLink);
for(const button of steps)button.addEventListener('click',()=>{returnStep=null;stepTarget(button.dataset.jump).scrollIntoView({block:'start',behavior:'instant'});});
// Each step ends with the step before and the step after it; Pantallas only with the one before, since its Listo leads on.
for(const [i,button] of steps.entries()){
  const section=$(button.dataset.jump),pager=document.createElement('nav');pager.className='step-pager';pager.setAttribute('aria-label',tr('Paso anterior y siguiente','Previous and next step'));
  for(const [target,next] of [[steps[i-1],false],[section.id==='displays'?null:steps[i+1],true]]){
    if(!target)continue;
    const b=document.createElement('button'),label=document.createElement('small'),name=document.createElement('strong'),number=document.createElement('span'),title=target.lastChild.textContent;
    b.type='button';b.className=next?'step-next':'step-previous';label.textContent=next?tr('Siguiente','Next'):tr('Anterior','Previous');number.textContent=target.querySelector('span').textContent;
    name.append(...(next?[number,title+' →']:['←',number,title]));b.append(label,name);
    b.addEventListener('click',()=>{returnStep=null;stepTarget(target.dataset.jump).scrollIntoView({block:'start',behavior:'instant'});target.focus({preventScroll:true});});
    pager.append(b);
  }
  section.insertBefore(pager,section.id==='displays'?$('displays-done-bar'):null);
}
// The top (site, modes, what is saved and the steps) stays in view: links to a step and the sticky displays leave room for it.
const top=document.querySelector('.top'),topHeight=()=>document.documentElement.style.setProperty('--top',top.offsetHeight+'px');
topHeight();new ResizeObserver(topHeight).observe(top);
function located(){stepTarget(currentStep);}
if('scrollRestoration' in history)history.scrollRestoration='manual';stepTarget(currentStep);
addEventListener('resize',()=>centerChosen());

// On wide, tall screens the editor sits under the displays, in the column beside the map, so the whole
// map stays in view and the displays show each change. Otherwise the column would not hold both, and
// the editor docks under the map.
const wide=matchMedia('(min-width: 1081px) and (min-height: 1000px)'),displaysHeld=matchMedia('(max-width: 899px) and (min-height: 700px)'),editorHome=$('key-editor').previousElementSibling;
function placeEditor(){
  const docked=currentStep==='keys'&&wide.matches,target=docked?document.querySelector('.preview'):editorHome.parentElement;
  if(docked&&$('key-editor').parentElement!==target)target.append($('key-editor'));
  if(!docked&&$('key-editor').previousElementSibling!==editorHome)editorHome.after($('key-editor'));
  document.body.classList.toggle('editor-beside',docked);
}
wide.addEventListener('change',placeEditor);placeEditor();
// Under the map, opening it scrolls just enough to show the whole map above it where that fits, and
// always leaves the chosen key in view between the step bar and the editor.
function reveal(position){
  editor?.open(position);if(position===null)return;
  settle(position);
}
// Also when the editor changes height, as its kinds of action differ in size.
function settle(position){
  if(position===null)return;
  if(wide.matches){
    requestAnimationFrame(()=>{document.querySelector(`#keymap-board [data-position="${position}"]`).scrollIntoView({block:'nearest'});$('key-editor').scrollIntoView({block:'nearest'});});
    return;
  }
  requestAnimationFrame(()=>{
    const key=document.querySelector(`#keymap-board [data-position="${position}"]`)?.getBoundingClientRect(),sheet=$('key-editor').offsetHeight;
    if(!key)return;
    // As little as it takes, below the top bar and, in one column, the displays held under it (configure.css).
    const above=displaysHeld.matches?document.querySelector('.preview').offsetHeight:0;
    const top=document.querySelector('.top').offsetHeight+above+8,bottom=innerHeight-sheet-8;
    const by=key.bottom>bottom?Math.min(key.bottom-bottom,key.top-top):key.top<top?key.top-top:0;
    if(by)window.scrollBy({top:by,behavior:'instant'});
  });
}
keys=createKeys({store,onSnapshot:snapshot,onSelect:reveal,onPress:pressed=>{ported?.press(pressed);studyControls?.activity();},
  onWpm:value=>{device.wpm.shift();device.wpm.push(value);if(preview!=='rest')ported.draw();},
  onMode:()=>{toggled.left=toggled.right=off.left=off.right=false;advanced.left=advanced.right=0;booting=null;displays();}});
editor=createEditor({store,keys,reload:()=>keys.reload(),onLayout:settle});
// From the displays step: the next key chosen opens ready to become this display's light/dark shortcut.
$('add-theme-key').addEventListener('click',()=>{stepTarget('keys');editor.prepare({type:'display',target:editing},tr(`Elige la tecla que cambiará ${editing==='both'?'ambas pantallas':'la pantalla '+sideName[editing].toLowerCase()} entre claro y oscuro.`,`Choose the key that will switch ${editing==='both'?'both displays':'the '+sideName[editing].toLowerCase()+' display'} between light and dark.`));});
ported=createPorted({getState:inputs,getMode:()=>!comparing()&&hasSwitch()?mode:null,present:pixels,getPolarity:theme,canAdvance:()=>comparing()?comparison.running():pairVisible,getDesigns:visibleDesigns,getThemes:()=>comparing()?comparison.themes():null,getBoot:bootPreview,getPets:()=>studyControls.state(),getGames:()=>studyControls.games(),onFrames:(data,now,sync)=>{studyControls.report(data);previewToss(now,sync);},together:comparing,autoKeys:looping,keepAwake:()=>!still,getIdleMs:()=>store.config().settings.idleMs,
  isVisible:()=>comparing()?comparison.visibleIds().length>0:pairVisible,
  status(message,error=false,activity=''){
    lastActivity=error?'error':activity;status();
  }});
firmware=createFirmware({canBuild:()=>!isTrial(),getConfig:()=>store.config(),applyConfig:async config=>{trial.left=trial.right=null;store.apply(config);await keys.reload();},
  assignBoot:side=>{stepTarget('keys');editor.prepare({type:'bootloader'},tr(`Elige una tecla de la mitad ${side==='left'?'izquierda':'derecha'} para su modo de arranque.`,`Choose a key on the ${side==='left'?'left':'right'} half for its bootloader.`),3);}});
store.subscribe(async state=>{
  const before=shown;shown=structuredClone(state);
  toggled.left=toggled.right=off.left=off.right=false;advanced.left=advanced.right=0;booting=null;
  displays();settings();editor.summary();firmware.changed();
  // A newly chosen design is already moving in its thumbnail: show it at once.
  const side=previewSide();
  if(before.keymap!==state.keymap||before.keyboard!==state.keyboard){await keys.reload();settings();editor.summary();stateNote();}
  ported.draw();
});
(async()=>{
  await keys.reload();
  for(const side of sides)if(!available(reviewId(store.state[side].design)))trial[side]={...store.state[side],design:36};
  for(const side of sides)if(available(Number(initial.get(side)))&&initial.has(side)){
    trial[side]={...chosen(side),design:Number(initial.get(side))};
    if(['dark','light'].includes(initial.get(side+'Theme')))trial[side].theme=initial.get(side+'Theme');
  }
  displays();centerChosen();settings();editor.summary();located();stateNote();ported.enable(true);firmware.start();
  if(initial.get('mode')==='compare')workMode(true);
  document.body.dataset.ready='true';
  if(steps.some(b=>b.dataset.jump===initialStep))displayLink(initialStep);
})();
// Inspection for the checks in tools/display_preview; the page itself does not use it.
window.flanFirmware={config:()=>store.config(),keys:()=>keys.inspect(),theme,device,off,booting:()=>booting,
  displayMode:()=>hasSwitch()?mode:null,modeNotice:()=>!!noticeTimer,
  displays:()=>{
    const view=ported.inspect(),all=view.frames?.designs;
    return {...view,frames:all?{left:all[design('left')]?.left,right:all[design('right')]?.right}:view.frames&&{left:view.frames.left,right:view.frames.right},trial:isTrial(),reviewOpen,shown:{left:design('left'),right:design('right')},designs:all||(view.frames&&{pair:view.frames}),editing,preview,looping:looping(),state:inputs(),themes:{left:theme('left'),right:theme('right')}};
  }};

window.flanPorted={inspect:()=>({...ported.inspect(),workMode:comparing()?'compare':'adjust',comparisonThemes:comparison.themes()})};

// A page opened under an older worker reloads once the new one takes over, so it never runs an older deploy.
if('serviceWorker' in navigator){const older=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(older)location.reload();});navigator.serviceWorker.register('./offline-worker.js',{scope:'./'}).catch(()=>{});}
