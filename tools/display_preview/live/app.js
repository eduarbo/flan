// SPDX-License-Identifier: GPL-3.0-or-later
// Demo: the designs in motion, the 3D keyboard, scenarios and simulated states.
// It reads the saved configuration and never changes it; configuring happens in configure.js.
import {createModel} from '../../../viewer/home/model.js';
import {themes} from '../../../design/themes.json';
import {createDemo} from './demo.js';
import {headerWord,keysWord,keysOf} from './header.js';
import {createCompanions} from './companions.js';
import {createPorted} from './ported.js';
import {createComparison} from './comparison.js';
import {createStore} from './store.js';
import {paintPage} from './page.js';
import {DEFAULT} from '../../../viewer/home/options.js';
import {catalog,entries,activeEntries,filters,matches,badge,thumbnail,validDesignParam} from './review-catalog.js';
import {pagination} from './pagination.js';
import {createStudyControls} from './study-controls.js';
import {layerNameWords} from './customize.js';
import {renderRequest,inspectFrames} from './renderer.js';
paintPage();
const $=id=>document.getElementById(id),store=createStore(),screens={left:$('left-screen'),right:$('right-screen')};
const history=[0,10,20,32,40,55,45,50,70,64];
let model=null,modelLoad=null,busy=false,pending=false,generation=0,lastFrames=null;
let demo=null;
let displayMode=new URLSearchParams(location.search).get('display')||'ported';
if(!['companions','ported'].includes(displayMode))displayMode='firmware';
const initial=new URLSearchParams(location.search);
let workMode=initial.get('mode')==='compare'||(!initial.has('mode')&&initial.get('view')==='displays'&&displayMode==='ported')?'compare':'adjust';
let adjustmentView=workMode==='compare'?'displays':['displays','keymap'].includes(initial.get('view'))?initial.get('view'):'keyboard',adjustmentEngine=displayMode;
if(workMode==='compare')displayMode='ported';
// Each display has its own theme, as in the configuration. `polarity` in the address sets both for this visit.
const requested=initial.get('polarity'),themed=side=>['light','dark'].includes(requested)?requested:store.state[side].theme;
const polarity=Object.fromEntries(['left','right'].map(side=>[side,['light','dark'].includes(initial.get(side+'Theme'))?initial.get(side+'Theme'):themed(side)]));
let companions=null,companionLoad=null,ported=null,comparison=null;
const comparing=()=>workMode==='compare';
let catalogTarget='both',catalogPage=0,catalogFilter='all',catalogSearch='';
let studyControls=null;
const catalogSides=()=>catalogTarget==='both'?['left','right']:[catalogTarget];
for(const side of ['left','right']){
  activeEntries.forEach(({name,id})=>$(side+'-design').add(new Option(name,id)));
  const selected=new URLSearchParams(location.search).get(side);
  $(side+'-design').value=validDesignParam(selected)?selected:String(store.state[side].design);
  $(side+'-design').addEventListener('change',()=>{const url=new URL(location.href);url.searchParams.set(side,$(side+'-design').value);window.history.replaceState(null,'',url);refreshCatalog();showThemes();update();});
}
function refreshCatalog(){
  const filtered=activeEntries.filter(e=>matches(e,catalogFilter,catalogSearch));catalogPage=Math.min(catalogPage,Math.max(0,Math.ceil(filtered.length/6)-1));
  const visible=new Set(filtered.slice(catalogPage*6,catalogPage*6+6).map(e=>e.id));
  for(const button of $('design-catalog').children){
    const id=Number(button.dataset.design);button.hidden=!visible.has(id);
    button.setAttribute('aria-pressed',String(catalogSides().every(side=>id===Number($(side+'-design').value))));
    if(!button.hidden)button.querySelector('img').src=thumbnail(id,catalogSides()[0],polarity[catalogSides()[0]]==='dark');
  }
  pagination($('catalog-pages'),{count:filtered.length,size:6,page:catalogPage,change:n=>{catalogPage=n;refreshCatalog();}});
  document.querySelectorAll('[data-target]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.target===catalogTarget)));
  const chosen=['left','right'].map(side=>Number($(side+'-design').value));
  const drafts=chosen.filter(id=>entries[id].source==='study');
  $('display-provenance').textContent=drafts.length?'Borradores de arte · código C a resolución nativa · aún fuera del UF2':'Firmware experimental · mismo C y LVGL en navegador y ARM · todavía sin prueba física';
  studyControls?.show(chosen);
}
function pickDesign(id,targets=catalogSides(),mode=null){
  if(entries[id].single&&targets.length===2)targets=['left'];
  const url=new URL(location.href);
  for(const side of targets){$(side+'-design').value=id;url.searchParams.set(side,id);if(mode){polarity[side]=mode;url.searchParams.set(side+'Theme',mode);}}
  window.history.replaceState(null,'',url);refreshCatalog();showThemes();update();
}
for(const e of activeEntries){
  const {id,name}=e,button=document.createElement('button');button.type='button';button.dataset.design=id;button.title=name;
  const img=document.createElement('img');img.alt='';img.width=68;img.height=160;img.loading='lazy';
  const label=document.createElement('span');label.textContent=name;const note=document.createElement('small');note.textContent=badge(id);button.append(img,label,note);
  button.onclick=()=>pickDesign(id);$('design-catalog').append(button);
}
$('catalog-filter').replaceChildren(...filters.map(([id,name])=>new Option(name,id)));
$('catalog-filter').onchange=e=>{catalogFilter=e.target.value;catalogPage=0;refreshCatalog();};
$('catalog-search').oninput=e=>{catalogSearch=e.target.value;catalogPage=0;refreshCatalog();};
document.querySelectorAll('[data-target]').forEach(b=>b.addEventListener('click',()=>{catalogTarget=b.dataset.target;refreshCatalog();}));
comparison=createComparison({changed:()=>{if(comparing())ported?.draw();},openKeyboard:(id,mode)=>{
  pickDesign(id,entries[id].single?['left']:['left','right'],mode);adjustmentView='keyboard';adjustmentEngine='ported';setWorkMode('adjust');viewLayout();
}});
function viewLayout(){
  const compare=comparing(),focus=compare||adjustmentView!=='keyboard';
  document.body.dataset.comparing=String(compare);document.body.dataset.view=compare?'displays':adjustmentView;
  $('keymap-card').hidden=compare||adjustmentView!=='keymap';
  $('comparison').hidden=!compare;$('adjustment').hidden=$('adjustment-view').hidden=compare;
  $('mode-compare').setAttribute('aria-pressed',String(compare));$('mode-adjust').setAttribute('aria-pressed',String(!compare));
  $('show-displays').setAttribute('aria-pressed',String(adjustmentView==='displays'));$('show-keyboard').setAttribute('aria-pressed',String(adjustmentView==='keyboard'));
  $('show-keymap').setAttribute('aria-pressed',String(adjustmentView==='keymap'));
  model?.setStandby(focus);
  if(!focus&&demo)ensureModel().then(()=>{const hidden=document.body.dataset.view!=='keyboard';model?.setStandby(hidden);if(!hidden){model?.resize();for(const side of ['left','right'])model?.setDisplay(side,screens[side]);}});
  comparison.fit();
  const url=new URL(location.href);url.searchParams.set('mode',workMode);url.searchParams.set('view',compare?'displays':adjustmentView);window.history.replaceState(null,'',url);
}
function setWorkMode(mode){
  if(mode===workMode)return;
  demo.pause();
  if(mode==='compare')adjustmentEngine=displayMode;
  workMode=mode;if(mode==='adjust')demo.manual('layer');selectDisplay(comparing()?'ported':adjustmentEngine);
}
function setView(view){
  if(comparing())return;
  adjustmentView=['displays','keymap'].includes(view)?view:'keyboard';viewLayout();
}
$('mode-adjust').addEventListener('click',()=>setWorkMode('adjust'));$('mode-compare').addEventListener('click',()=>setWorkMode('compare'));
$('show-keyboard').addEventListener('click',()=>setView('keyboard'));$('show-displays').addEventListener('click',()=>setView('displays'));
$('show-keymap').addEventListener('click',()=>setView('keymap'));
viewLayout();
// Displays alone: the largest whole multiple of the 160-pixel panel that fits.
new ResizeObserver(([entry])=>{const {width,height}=entry.contentRect;if(width&&height)document.querySelector('.workbench').style.setProperty('--focus-height',Math.max(1,Math.floor(Math.min(height-90,(width-88)/.85,480)/160))*160+'px');}).observe(document.querySelector('.workbench'));
const profileStates=['connected','bonded','bonded','open','open'];
// The keyboard wears the look saved on the home page, or the site's opening one.
const look=structuredClone(DEFAULT);
try{
 const saved=JSON.parse(localStorage.getItem('flan.home.look'));
 if(saved&&themes.some(t=>t.id===saved.theme)){
   look.theme=saved.theme;
   if(saved.size==='flan36'&&['rim','solid','terrace','level'].includes(saved.case)&&['original','normal','saddle'].includes(saved.keys)&&['left','right'].every(side=>['gameboy','gba','snes','phone','ipod','hanafuda'].includes(saved.frame?.[side])&&typeof saved.own?.[side]==='boolean'))Object.assign(look,saved);
 }
}catch{}
const number=id=>Number($(id).value),checked=id=>Number($(id).checked);
function inputs(){
  const profiles=demo?.profileStates||profileStates,profile=number('profile');profiles[profile]=$('connection').value;
  let bonded=0,connected=0;profiles.forEach((v,i)=>{if(v!=='open')bonded|=1<<i;if(v==='connected')connected|=1<<i;});
  const common={ble:number('output'),profile,bonded,connected,layer:number('layer'),keymap:Number(demo?.inspect().keymap==='eduarbo'),modifiers:demo?.inspect().modifierMask||0,link:number('link'),art:number('art'),wpm:[...history],
    ...(demo?layerNameWords((store.config().keymap===demo.inspect().keymap?store.config():store.config(demo.inspect().keymap)).layers):{})};
  // With USB the scenes name the supply by its voltage; the Demo shows a sample reading.
  const half=side=>({...common,design:number(side+'-design'),battery:number(side+'-battery'),usb:checked(side+'-usb'),millivolts:checked(side+'-usb')?4180:0});
  const left=half('left'),right=half('right'),state=demo?.inspect();
  // eduarbo's GUI icon follows its Winux base layer.
  const windows=state?.keymap==='eduarbo'&&state.base===1,band=keysWord(state?keysOf({...state,layer:number('layer')}):{});
  return {left:{...left,header:headerWord(left,'left',left,{windows}),band},right:{...right,header:headerWord(right,'right',left,{windows}),band}};
}
function renderInputs(){
  if(!comparing())return inputs();
  const common={battery:76,usb:0,ble:1,profile:0,bonded:7,connected:1,layer:0,link:1,wpm:Array(10).fill(50)};
  return {left:{...common,design:0},right:{...common,design:10}};
}
function pixels(side,encoded,design=null){
  const bytes=typeof encoded==='string'?Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)):encoded,canvas=design===null?screens[side]:comparison.canvas(design,side),ctx=canvas.getContext('2d');
  const image=ctx.createImageData(68,160);
  for(let y=0;y<160;y++)for(let x=0;x<68;x++){
    const on=bytes[x*20+((159-y)>>3)]&(1<<((159-y)%8)),i=(y*68+x)*4;
    image.data[i]=image.data[i+1]=image.data[i+2]=on?255:0;image.data[i+3]=255;
  }
  ctx.putImageData(image,0,0);if(design===null&&document.body.dataset.view==='keyboard')model?.setDisplay(side,canvas);
}
async function update(){
  if(displayMode==='companions'){companions?.draw();return;}
  if(displayMode==='ported'){ported?.draw();return;}
  pending=true;if(busy)return;busy=true;
  while(pending){
    pending=false;const start=performance.now(),state=inputs();
    try{
      const data=await renderRequest('stock',state);if(displayMode!=='firmware')continue;
      for(const side of ['left','right'])pixels(side,data[side].frame);
      lastFrames=data;generation++;$('engine-status').textContent=`En vivo · ${Math.round(performance.now()-start)} ms`;$('engine-status').classList.remove('error');
      window.flanPreview={generation,state,get frames(){return inspectFrames(data);},modelReady:!!model?.live};
    }catch(e){$('engine-status').textContent='Motor desconectado';$('engine-status').classList.add('error');console.error(e);}
  }
  busy=false;
}
function labels(){for(const side of ['left','right'])$(side+'-value').textContent=number(side+'-battery')+'%';$('wpm-value').textContent=number('wpm');}
companions=createCompanions({screens,present:(side,canvas)=>model?.setDisplay(side,canvas),getState:inputs,
  getPolarity:side=>polarity[side],
  canAdvance:()=>{const s=demo?.inspect();return s&&(s.running||s.mode!=='scenario');}});
ported=createPorted({getState:renderInputs,present:pixels,getPolarity:side=>polarity[side],getThemes:()=>comparing()?comparison.themes():null,getPets:()=>studyControls?.state(),getGames:()=>studyControls?.games()||0,onFrames:data=>studyControls?.report(data),
  getDesigns:()=>comparing()?comparison.visibleIds():null,autoKeys:comparing,getIdleMs:()=>store.config(demo?.inspect().keymap).settings.idleMs,
  canAdvance:()=>{if(comparing())return comparison.running()&&comparison.visibleIds().length>0;const s=demo?.inspect();return s&&(s.running||s.mode!=='scenario');},
  status:(message,error=false)=>{$('engine-status').textContent=message;$('engine-status').classList.toggle('error',error);}});
// The original widgets and the reference pair know only the classic four layers.
// The Demo plays the layout chosen on the Firmware page, one's own included, or a published one as it is there.
demo=createDemo({initialProfile:displayMode==='ported'?store.config().keymap:'classic',getCustomization:id=>store.config(store.config().keymap===id?store.state.keymap:id,'flan36'),onToss:()=>ported.toss(),onTheme:target=>{['left','right'].forEach((side,i)=>{if(target===2||target===i)polarity[side]=polarity[side]==='dark'?'light':'dark';});showThemes();},getModel:()=>model,redraw:update,history,labels,isActive:()=>!comparing(),onActivity:()=>ported.activity(),onProfile:id=>{if(id==='eduarbo'&&displayMode!=='ported')selectDisplay('ported');else if(displayMode==='ported')ported.enable(true);update();},onPress:keys=>{if(!comparing()){studyControls?.activity();companions.press(keys);ported.press(keys);}}});
async function selectDisplay(mode){
  if(mode!=='ported'&&demo?.inspect().keymap==='eduarbo')await demo.selectProfile('classic');
  // The original widgets draw their own pixels; the reference pair has fixed designs and a theme each.
  $('design-selectors').hidden=mode==='firmware';$('design-selectors').dataset.fixed=String(mode!=='ported');$('catalog-browser').hidden=mode!=='ported';
  $('boot-art').hidden=mode!=='firmware';
  displayMode=mode;companions.enable(mode==='companions');ported.enable(mode==='ported');$('display-mode').value=mode;
  viewLayout();
  const proposed=mode==='companions',url=new URL(location.href);
  if(mode!=='firmware')url.searchParams.set('display',mode);else url.searchParams.delete('display');
  window.history.replaceState(null,'',url);
  $('display-detail').textContent=proposed?'Bongo Cat + Acuario':'Las pantallas';
  $('display-provenance').textContent=proposed?'Propuesta visual · sprites y movimiento de la galería · aún no incorporada al firmware':'Pantallas: código original ZMK/LVGL · Teclas: secuencias del keymap actual';
  $('left-screen').setAttribute('aria-label',proposed?'Bongo Cat: propuesta para la izquierda':'Pantalla izquierda: salida del firmware');
  $('right-screen').setAttribute('aria-label',proposed?'Acuario: propuesta para la derecha':'Pantalla derecha: salida del firmware');
  $('keyboard').setAttribute('aria-label',proposed?'Teclado Flan36 en 3D con Bongo Cat y Acuario':'Teclado Flan36 en 3D con pantallas del firmware');
  $('engine-status').classList.remove('error');
  if(mode==='ported'){
    $('display-detail').textContent='Tus nice!view';
    refreshCatalog();
    $('left-screen').setAttribute('aria-label','Pantalla izquierda: firmware C experimental');
    $('right-screen').setAttribute('aria-label','Pantalla derecha: firmware C experimental');
    return;
  }
  if(proposed){
    $('engine-status').textContent='Cargando compañeros…';
    try{await (companionLoad??=companions.load());if(displayMode===mode){companions.draw();$('engine-status').textContent='Propuesta en vivo';}}
    catch(e){companionLoad=null;$('engine-status').textContent='No se pudieron cargar los compañeros';$('engine-status').classList.add('error');console.error(e);}
  }else update();
}
$('display-mode').addEventListener('change',()=>selectDisplay($('display-mode').value));
// The page palette stays fixed; only the chosen display or combo changes.
function showThemes(){
  const combo=$('left-design').value===$('right-design').value&&entries[Number($('left-design').value)].combo;
  $('combo-theme').hidden=!combo;
  for(const side of ['left','right'])$(side+'-theme').hidden=combo;
  for(const b of $('combo-theme').querySelectorAll('button'))b.setAttribute('aria-pressed',String(polarity.left===b.dataset.theme&&polarity.right===b.dataset.theme));
  for(const side of ['left','right'])for(const b of $(side+'-theme').children)b.setAttribute('aria-pressed',String(b.dataset.theme===polarity[side]));
  refreshCatalog();companions.draw();ported?.draw();
}
for(const side of ['left','right'])$(side+'-theme').addEventListener('click',event=>{const b=event.target.closest('[data-theme]');if(b){polarity[side]=b.dataset.theme;showThemes();}});
$('combo-theme').onclick=event=>{const b=event.target.closest('[data-theme]');if(b){polarity.left=polarity.right=b.dataset.theme;showThemes();}};
studyControls=createStudyControls({node:$('study-controls'),changed:()=>ported?.draw()});
showThemes();
for(const id of ['restart-demo','reset','scenario'])$(id).addEventListener(id==='scenario'?'change':'click',()=>{companions.enable(displayMode==='companions');ported.enable(displayMode==='ported');});
window.flanCompanions={inspect:()=>({...companions.inspect(),state:inputs(),modelReady:!!model?.live,mode:displayMode,textures:model?.displayState(screens)||[]})};
window.flanPorted={inspect:()=>({...ported.inspect(),state:renderInputs(),adjustmentState:inputs(),polarity:{...polarity},comparisonThemes:comparison.themes(),workMode,modelReady:!!model?.live,mode:displayMode,textures:model?.displayState(screens)||[]})};
for(const id of ['output','connection','layer','left-battery','right-battery','left-usb','right-usb','link','art'])
  $(id).addEventListener('input',()=>{demo.manual(id);labels();update();});
$('profile').addEventListener('change',()=>{demo.manual('profile');update();});
$('wpm').addEventListener('input',()=>{demo.manual('wpm');history.shift();history.push(number('wpm'));labels();update();});
$('low').addEventListener('click',()=>{demo.manual('left-battery');$('left-battery').value=8;$('right-battery').value=5;$('left-usb').checked=$('right-usb').checked=false;labels();update();});
$('reset').addEventListener('click',()=>demo.restart(true));
$('view-3d').addEventListener('click',()=>model?.resetView());$('view-top').addEventListener('click',()=>model?.topView());
selectDisplay(displayMode);
async function ensureModel(){
 if(modelLoad)return modelLoad;
 modelLoad=(async()=>{try{
  model=createModel({canvas:$('keyboard'),packs:__PREVIEW_PACKS__});
  await model.init(look,themes.find(t=>t.id===look.theme));model.setExplode(0,{immediate:true});model.setStandby(document.body.dataset.view!=='keyboard');
  for(const side of ['left','right'])model.setDisplay(side,screens[side]);
  if(displayMode!=='firmware')model.topView();demo?.syncModel();
  $('model-status').hidden=true;
}catch(e){$('model-status').textContent='El modelo 3D no pudo cargar. Las pantallas siguen disponibles.';console.error(e);}})();
 return modelLoad;
}
function ready(){demo.ready();if(comparing())demo.pause();update();}
if(document.body.dataset.view==='keyboard')ensureModel().then(ready);else ready();
window.addEventListener('pageshow',event=>{if(event.persisted&&displayMode==='firmware')update();});
// The static package can keep simulating and reload after its file server stops.
if(location.pathname.startsWith('/configure/')&&'serviceWorker' in navigator){
  navigator.serviceWorker.register('./offline-worker.js',{scope:'./'}).then(()=>navigator.serviceWorker.ready)
    .then(()=>{document.querySelector('.local-label').textContent='Simulador disponible sin conexión';})
    .catch(()=>{});
}

window.flanReview={selection:()=>Object.fromEntries(['left','right'].map(side=>[side,{design:Number($(side+'-design').value),theme:polarity[side]}]))};
if(initial.get('embedded')==='1'){document.body.dataset.embedded='true';document.querySelector('.bar').hidden=true;}
