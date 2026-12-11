// SPDX-License-Identifier: GPL-3.0-or-later
// Flan Keyboard home: a live, simplified configurator that opens the explorer on the same look.
import {themeFromId,themePins,pinnedStrip,recipeChip} from '../pinned-themes.js';
import finishes from '../../design/frame-finishes.json';
import {pageTokens} from './tokens.js';
import {createDesignURL,designKeys} from '../design-url.js';
import {CASES,KEYS,DEFAULT,TAB,themeName,labelThemeButton} from './options.js';
import {createDisplays} from './displays.js';

const data=JSON.parse(document.getElementById('home-data').textContent);
const $=id=>document.getElementById(id);
// a theme that names its filaments brings their spools along
const themes=new Map(data.themes.map(t=>[t.id,t.recipe?{...themeFromId(t.recipe),...t}:t])),frameIds=data.frames.map(f=>f.id);
const designs=new Map(data.displays.designs.map(d=>[d.id,d])),designCount=data.displays.designs.length,SIDES=['left','right'];
const T={
  en:{'pins.example':'Try a PLA filament palette','pins.title':'Favorites','pins.create':'Create a theme with your 3D printing filaments →','f.credits':'Credits & licenses','nav.explore':'Explore in 3D','nav.build':'Build guide','hero.eyebrow':'Open-source wireless keyboard','hero.title':'Homemade, like a good flan.','hero.sub':`Four sizes, ${data.themes.length} themes and six display frames. Turn it, take it apart, make it yours.`,
    'page.title':'Flan Keyboard · open-source low-profile wireless split keyboard','page.description':'Flan is an open-source, low-profile wireless split keyboard you print, solder and make your own: four sizes, Choc v1 hot-swap, ZMK and {themes} themes.','stage.label':'3D keyboard','stage.canvas':'Drag to turn the keyboard','stage.poster':'Flan36 in the EVA-01 theme, layers apart','stage.hint':'Drag to turn · pinch to zoom','stage.hintMouse':'Drag to turn · ⌘/Ctrl + scroll to zoom','stage.pause':'Pause the standby motion','stage.play':'Resume the standby motion','stage.reset':'Reset the view',
    'stage.loading':'Loading 3D keyboard…','stage.nogl':'The live 3D view needs WebGL. The explorer shows every part.','stage.failed':'The 3D model could not load. Check the connection and reload.',
    'layers.apart':'Apart','layers.together':'Together','layers.label':'Separate the layers','rail.label':'Make it yours','g.size':'Size','g.theme':'Theme','g.case':'Case','g.keys':'Keycaps','g.frame':'Frame','g.frames':'Frames',
    'frame.browse':'Browse 6','frame.count':'· 6 designs','frame.cancel':'Cancel','frame.apply':'Apply {name}','frame.from':'Colors from {theme}','frame.own':'Use {name}’s own palette','frame.ownOn':'Use the {theme} colors','frame.current':'Current','frame.previewing':'Previewing {name} · not applied yet',
    'side.both':'Both halves','side.left':'Left','side.right':'Right','cta.open':'Customize this look','cta.resume':'Continue my saved design →','keys':'keys','specs.eyebrow':'Spec sheet','specs.title':'What’s under the frame',
    'f.flash':'Flash the firmware','f.pcbs':'Order PCBs','f.support':'Support Flan on Ko-fi','nav.support':'Support','f.media':'Media kit','f.experiments':'More experiments at @eduarbo.lab ↗','f.by':'by',
    'role.body':'Body','role.detail':'Detail','role.accent':'Accent','role.secondary':'Secondary',
    'g.display':'Display','g.displays':'Displays','display.browse':`Browse ${designCount}`,'display.count':`· ${designCount} designs`,'display.all':'designs','display.halves':'Halves',
    'display.theme':'Display theme','display.dark':'Dark','display.light':'Light',
    'display.apply':'Apply','display.previewing':'Previewing {name} · not applied yet','display.screen':'{name}, {side} display'},
  es:{'pins.example':'Prueba una paleta de filamentos PLA','pins.title':'Favoritos','pins.create':'Crea un tema con tus filamentos de impresión 3D →','f.credits':'Créditos y licencias','nav.explore':'Explorar en 3D','nav.build':'Guía de armado','hero.eyebrow':'Teclado inalámbrico de código abierto','hero.title':'Hecho en casa, como el buen flan.','hero.sub':`Cuatro tamaños, ${data.themes.length} temas y seis marcos de pantalla. Gíralo, sepáralo y hazlo tuyo.`,
    'page.title':'Flan Keyboard · teclado dividido inalámbrico, de perfil bajo y código abierto','page.description':'Flan es un teclado dividido inalámbrico, de perfil bajo y código abierto que imprimes, sueldas y haces tuyo: cuatro tamaños, Choc v1 hot-swap, ZMK y {themes} temas.','stage.label':'Teclado en 3D','stage.canvas':'Arrastra para girar el teclado','stage.poster':'Flan36 con el tema EVA-01, capas separadas','stage.hint':'Arrastra para girar · pellizca para acercar','stage.hintMouse':'Arrastra para girar · ⌘/Ctrl + rueda para acercar','stage.pause':'Pausar el movimiento en reposo','stage.play':'Reanudar el movimiento en reposo','stage.reset':'Restablecer la vista',
    'stage.loading':'Cargando el teclado 3D…','stage.nogl':'La vista 3D necesita WebGL. El explorador muestra cada pieza.','stage.failed':'No se pudo cargar el modelo 3D. Revisa la conexión y recarga.',
    'layers.apart':'Separado','layers.together':'Unido','layers.label':'Separar las capas','rail.label':'Hazlo tuyo','g.size':'Tamaño','g.theme':'Tema','g.case':'Caja','g.keys':'Keycaps','g.frame':'Marco','g.frames':'Marcos',
    'frame.browse':'Ver los 6','frame.count':'· 6 diseños','frame.cancel':'Cancelar','frame.apply':'Aplicar {name}','frame.from':'Colores de {theme}','frame.own':'Usar la paleta propia de {name}','frame.ownOn':'Usar los colores de {theme}','frame.current':'Actual','frame.previewing':'Vista previa: {name} · sin aplicar',
    'side.both':'Ambas mitades','side.left':'Izquierda','side.right':'Derecha','cta.open':'Personalizar esta selección','cta.resume':'Continuar mi diseño guardado →','keys':'teclas','specs.eyebrow':'Ficha técnica','specs.title':'Lo que hay bajo el marco',
    'f.flash':'Carga el firmware','f.pcbs':'Pide las PCB','f.support':'Apoya Flan en Ko-fi','nav.support':'Apoyar','f.media':'Kit de medios','f.experiments':'Más experimentos en @eduarbo.lab ↗','f.by':'por',
    'role.body':'Cuerpo','role.detail':'Detalle','role.accent':'Acento','role.secondary':'Secundario',
    'g.display':'Pantalla','g.displays':'Pantallas','display.browse':`Ver las ${designCount}`,'display.count':`· ${designCount} diseños`,'display.all':'diseños','display.halves':'Mitades',
    'display.theme':'Tema de la pantalla','display.dark':'Oscura','display.light':'Clara',
    'display.apply':'Aplicar','display.previewing':'Vista previa: {name} · sin aplicar','display.screen':'{name}, pantalla {side}'},
};
const SHAPES={
  talavera:['Four teardrop petals in quadrants around a concave star.','Cuatro pétalos en gota alrededor de una estrella cóncava.'],
  gameboy:['Pocket-console bezel, cross pad and two buttons.','Bisel de consola portátil, cruceta y dos botones.'],
  snes:['Console face with a cross pad and four round buttons.','Frente de consola con cruceta y cuatro botones redondos.'],
  phone:['Faceplate with a full keypad and call key.','Carcasa con teclado completo y tecla de llamada.'],
  ipod:['A complete click wheel and a continuous screen border.','Click wheel completa y un marco continuo de pantalla.'],
  hanafuda:['Lacquer-card landscape: sun, mountain, snowcap and foothills.','Paisaje de carta lacada: sol, montaña, nieve y faldas.'],
};
// Illustrations follow the order of the spec sheet in the initial HTML.
const ART=[['profile',300,128],['layout',250,128],['controller'],['display',210,128],['sizes'],['stack',250,128],['frames'],['pcb',250,128]];
let lang='en';
const t=(key,vars={})=>(T[lang][key]??T.en[key]??key).replace(/\{(\w+)\}/g,(_,k)=>vars[k]??'');
const store={get(k){try{return localStorage.getItem(k);}catch{return null;}},set(k,v){try{localStorage.setItem(k,v);}catch{}}};

// the look: what the rail shows and what the explorer opens
const resolveTheme=id=>themes.get(id)||themeFromId(id);
const pins=themePins(()=>syncRail());
const renderPins=pinnedStrip($('home-pins'),$('home-pin-grid'),recipe=>choose('theme',recipe.id));
const example=themeFromId('spools:Bambu PLA Matte/Ash Gray|Bambu PLA Basic/Jade White|Bambu PLA Basic/Sunflower Yellow');
const exampleChip=recipeChip(example,recipe=>choose('theme',recipe.id));
$('example-chip').append(exampleChip);
function valid(l){
  return l&&data.sizes.some(s=>s.id===l.size)&&resolveTheme(l.theme)&&CASES.some(c=>c[0]===l.case)&&KEYS.some(k=>k[0]===l.keys)
    &&['left','right'].every(s=>frameIds.includes(l.frame?.[s])&&typeof l.own?.[s]==='boolean'&&designs.has(l.display?.[s])&&['dark','light'].includes(l.polarity?.[s]));
}
let look=structuredClone(DEFAULT);
// a look saved before the displays joined the rail opens on the firmware's own pair
try{const saved=JSON.parse(store.get('flan.home.look'));if(saved&&typeof saved==='object'){saved.display??=structuredClone(DEFAULT.display);saved.polarity??=structuredClone(DEFAULT.polarity);}if(valid(saved))look=saved;}catch{}
const incoming=new URLSearchParams(location.search),DISPLAY_KEYS=['display','polarity'];
// one value for both halves, or the left's and the right's
const pairParam=(key,ok,fallback)=>{const v=(incoming.get(key)||'').split(','),pair={left:ok(v[0])?v[0]:null,right:ok(v[1]??v[0])?v[1]??v[0]:null};return pair.left!==null&&pair.right!==null?pair:structuredClone(fallback);};
if(designKeys.some(key=>key!=='design'&&incoming.has(key))||DISPLAY_KEYS.some(key=>incoming.has(key))){
 const next=structuredClone(DEFAULT);
 for(const key of ['size','theme','case','keys'])if(incoming.has(key))next[key]=incoming.get(key);
 const fallback=resolveTheme(next.theme)?.recommended_frame,frames=(incoming.get('frame')||(frameIds.includes(fallback)?fallback:'snes')).split(','),palette=(incoming.get('palette')||'').split(',');
 for(const [i,side] of ['left','right'].entries()){next.frame[side]=frames[i]||frames[0];next.own[side]=(palette[i]||palette[0])==='frame';}
 const shown=pairParam('display',v=>/^\d+$/.test(v??'')&&designs.has(Number(v)),DEFAULT.display);for(const side of SIDES)next.display[side]=Number(shown[side]);
 next.polarity=pairParam('polarity',v=>v==='dark'||v==='light',DEFAULT.polarity);
 if(valid(next))look=next;
}
const theme=()=>resolveTheme(look.theme);
const sizeOf=id=>data.sizes.find(s=>s.id===id);
function exploreUrl(l=look){
  const q=new URLSearchParams({size:l.size,theme:l.theme,case:l.case,keys:l.keys,frame:l.frame.left===l.frame.right?l.frame.left:`${l.frame.left},${l.frame.right}`});
  if(l.own.left||l.own.right)q.set('palette',l.own.left===l.own.right?'frame':`${l.own.left?'frame':'theme'},${l.own.right?'frame':'theme'}`);
  // the displays travel too, when they are not the firmware's own pair
  const pair=v=>v.left===v.right?String(v.left):`${v.left},${v.right}`;
  if(!sameDisplays(l,DEFAULT)){q.set('display',pair(l.display));q.set('polarity',pair(l.polarity));}
  return 'explore/?'+q;
}
const sameDisplays=(a,b)=>SIDES.every(s=>a.display[s]===b.display[s]&&a.polarity[s]===b.polarity[s]);
// The firmware configurator opens on the displays chosen here, as a trial it does not save; untouched, on its own.
function firmwareUrl(l=look){
  if(sameDisplays(l,DEFAULT))return '/configure/';
  const q=new URLSearchParams();for(const s of SIDES){q.set(s,designs.get(l.display[s]).worker);q.set(s+'Theme',l.polarity[s]);}
  return '/configure/?'+q+'#displays';
}
// the keyboard's displays: their stills at once, the firmware once the model is on screen (start())
const screens=createDisplays({canvases:{left:$('d-left'),right:$('d-right')},designs:data.displays.designs,worker:'configure/wasm-worker.js'});
screens.show(look);
if(incoming.has('diagnostics'))window.flanHomeDisplays=screens;
const address=createDesignURL({encode:l=>new URL(exploreUrl(l),location.href).href,onLink:()=>{},onError:()=>{},keys:[...designKeys,...DISPLAY_KEYS]});
// The home look is a selection to customize; advanced saved choices have their own entry.
let hasSavedDesign=false;
try{const c=JSON.parse(store.get('flan36.configuration.v1'));hasSavedDesign=c?.schema==='flan36-config-1'&&data.sizes.some(s=>s.id===c.variant);}catch{}
$('resume-design').hidden=!hasSavedDesign;

// page colours follow the theme
function paint(){
  const k=pageTokens(theme()),root=document.documentElement;
  for(const name of ['bg0','bg1','bg2','glow','ink','muted','accent','on'])root.style.setProperty('--'+name,k[name]);
  root.dataset.scheme=k.scheme;document.querySelector('meta[name=theme-color]').content=k.bg1;
}

// rail
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);for(const [k,v] of Object.entries(props.dataset||{}))e.dataset[k]=v;e.append(...kids);return e;};
const previews=new Map();
// The rail's buttons are already in the page (viewer/home-build.mjs writes them), so its height is final
// before this script runs; here they get their pictures' slots and their actions.
function buildRail(){
  for(const group of ['size','case','keys','frame'])for(const b of $('o-'+group).children){
    previews.set(`${group}:${b.dataset.value}`,b.querySelector('img'));b.addEventListener('click',()=>choose(group,b.dataset.value));}
  for(const b of $('o-theme').children)b.addEventListener('click',()=>choose('theme',b.dataset.value));
  for(const b of $('o-display').querySelectorAll('.display'))b.addEventListener('click',()=>choose('display',Number(b.dataset.value)));
  for(const b of $('tabs').children)b.addEventListener('click',()=>tab(b.dataset.tab));
  tab(store.get('flan.home.tab')||TAB);
}
function tab(g){
  for(const b of $('tabs').children)b.setAttribute('aria-selected',String(b.dataset.tab===g));
  for(const grp of document.querySelectorAll('.grp'))grp.classList.toggle('active',grp.dataset.group===g);
  store.set('flan.home.tab',g);if(opened)reveal();   // as the page opens, the strip is placed once, after its text and colours
  catchUp();
}
const caseName=id=>CASES.find(c=>c[0]===id)[1],keysName=id=>KEYS.find(k=>k[0]===id)[1],frameName=id=>data.frames.find(f=>f.id===id).label;
const displayName=id=>designs.get(id)[lang==='es'?'es':'en'],displayPair=d=>d.left===d.right?displayName(d.left):`${displayName(d.left)} / ${displayName(d.right)}`;
function syncRail(){
  const s=sizeOf(look.size),frames=look.frame.left===look.frame.right?frameName(look.frame.left):`${frameName(look.frame.left)} / ${frameName(look.frame.right)}`;
  $('v-size').innerHTML=`${s.title} <i>· ${s.grid}</i>`;$('v-theme').innerHTML=`${themeName(theme(),lang)} <i>· ${data.themes.length}</i>`;
  $('v-case').textContent=caseName(look.case);$('v-keys').innerHTML=`${keysName(look.keys)} <i>· KLP Lamé</i>`;$('v-frame').textContent=frames;
  const saved=pins.all();
  renderPins(saved,look.theme);$('home-filament-example').hidden=Boolean(saved.length);
  exampleChip.setAttribute('aria-pressed',String(look.theme===example.id));
  $('create-spool-theme').href=exploreUrl()+'#spool-themes';
  const current={size:look.size,case:look.case,keys:look.keys,theme:look.theme};
  for(const [g,v] of Object.entries(current))for(const b of $('o-'+g).children)b.setAttribute('aria-pressed',String(b.dataset.value===v));
  for(const b of $('o-frame').children)b.setAttribute('aria-pressed',String(b.dataset.value===look.frame.left||b.dataset.value===look.frame.right));
  // each featured design as the pair would show it, in the displays' own themes
  $('v-display').textContent=displayPair(look.display);
  for(const b of $('o-display').querySelectorAll('.display')){
    const id=Number(b.dataset.value);b.setAttribute('aria-pressed',String(id===look.display.left||id===look.display.right));
    b.querySelectorAll('img').forEach((img,i)=>{const src=`previews/${id}-${SIDES[i]}-${look.polarity[SIDES[i]]}.png`;if(img.getAttribute('src')!==src)img.src=src;});
  }
  for(const a of document.querySelectorAll('[data-firmware]'))a.href=firmwareUrl();
  const small={size:s.keys,theme:themeName(theme(),lang),case:caseName(look.case),keys:keysName(look.keys),frame:frames,display:displayPair(look.display)};
  for(const b of $('tabs').children){const [one,two]=String(small[b.dataset.tab]).split(' / '),value=el('small',{textContent:two?one+' /':one});if(two)value.append(el('br'),two);b.replaceChildren(t('g.'+b.dataset.tab),value);}
  $('open').href=exploreUrl();
  for(const a of document.querySelectorAll('[data-explore]'))a.href=exploreUrl();
  for(const a of document.querySelectorAll('[data-build-step]'))a.href=exploreUrl()+'&guideLook=1#'+a.dataset.buildStep;
  address.schedule(look);
}
// phones: keep the chosen option in the visible part of its strip. As the page opens it is placed there at once: nothing
// moves under the reader, and a browser stops timing the page's largest picture at the first animated scroll.
let opened=false;
function reveal(){
  for(const b of document.querySelectorAll('.grp.active [aria-pressed=true]')){
    const strip=b.parentElement,left=b.offsetLeft-strip.clientWidth/2+b.offsetWidth/2;if(strip.scrollWidth<=strip.clientWidth)continue;
    if(opened)strip.scrollTo({left,behavior:'smooth'});else strip.scrollLeft=left;
  }
}
function choose(group,value){
  const next=structuredClone(look);
  if(group==='theme'){
    // a frame that came with the old theme follows the new one when that theme has an installed frame
    const old=theme().recommended_frame,rec=resolveTheme(value).recommended_frame;
    if(themeFromId(value))next.own={left:false,right:false};
    for(const s of ['left','right'])if(frameIds.includes(rec)&&(look.frame[s]===old||!frameIds.includes(old)))next.frame[s]=rec;
    next.theme=value;
  }else if(group==='frame'){next.frame={left:value,right:value};next.own={left:false,right:false};}
  else if(group==='display')next.display={left:value,right:value};
  else next[group]=value;
  commit(next);
}
let model=null,previewTimer=0,sizesNear=false;
// An option's picture is drawn where it can be seen: every strip beside the model, only the open tab's strip on a
// phone, and the spec sheet's cards that repeat the sizes and the frames once they are near. `fresh` holds the
// groups whose pictures are in the current look's colours; the sizes also need each size's own pack.
const PICTURED={size:()=>data.sizes.map(s=>s.id),case:()=>CASES.map(c=>c[0]),keys:()=>KEYS.map(k=>k[0]),frame:()=>frameIds};
const PICTURE={size:{width:128,height:88},case:{width:140,height:92},keys:{width:184,height:88},frame:{width:68,height:168}},fresh=new Set();
const wanted=group=>!$('browser').hidden||$('o-'+group).getClientRects().length>0||group==='size'&&sizesNear||group==='frame'&&specsNear;
// draws what has come into view since the last pass: a tab opened, the rail back from the frame browser, a phone turned
function catchUp(){if(model?.live&&Object.keys(PICTURED).some(g=>wanted(g)&&!fresh.has(g))){clearTimeout(previewTimer);previewTimer=setTimeout(renderPreviews,60);}}
// what the model is made of; the displays alone change only their screens
const SHAPE=['size','theme','case','keys','frame','own'];
function commit(next,{animate=true}={}){
  const themeChanged=next.theme!==look.theme,shape=SHAPE.some(k=>JSON.stringify(next[k])!==JSON.stringify(look[k]));
  look=next;store.set('flan.home.look',JSON.stringify(look));screens.show(look);
  if(themeChanged)paint();syncRail();
  if(!shape)return;
  fresh.clear();looks++;
  model?.apply(look,theme(),{animate}).then(()=>{if(model.live)$('note').hidden=true;}).catch(failed);   // a look that arrives on a running model clears an earlier failure's note
  clearTimeout(previewTimer);previewTimer=setTimeout(renderPreviews,themeChanged?650:120);
}
// previews in the current colours; a size's own pack may still be arriving
let previewSeq=0,looks=0;
async function renderPreviews(){
  if(!model?.live)return;const seq=++previewSeq,drawing=looks,groups=Object.keys(PICTURED).filter(wanted),missed=new Set();
  const jobs=groups.flatMap(g=>PICTURED[g]().map(value=>[g,value,PICTURE[g]]));
  // the spec sheet's own renders wait until it is about to be read
  if(specsNear){
    const ink=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
    await document.fonts?.load('500 11px "JetBrains Mono"').catch(()=>{});
    for(const [kind,w,h] of ART)if(w)jobs.push([kind,'spec',{...artSize(kind,w,h),ink}]);
  }
  for(const [kind,value,size] of jobs){
    // one at a time, only while the model is still
    await model.quiet();if(seq!==previewSeq)return;
    try{
      const url=await model.preview(kind,value,size);if(seq!==previewSeq){URL.revokeObjectURL(url);return;}
      const img=previews.get(value==='spec'?'spec:'+kind:`${kind}:${value}`),old=img.getAttribute('src');img.src=url;
      if(old?.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(old),5000);
    }catch(e){console.warn(kind,value,e);missed.add(kind);}
    if(kind==='frame'||kind==='size')for(const [img,key] of mirror)setSrc(img,previews.get(key).getAttribute('src'));
  }
  // A group left out keeps its pictures in the earlier colours until it is seen. So does one drawn while the look
  // changed, or missing a picture (its pack did not arrive): neither counts as current.
  if(drawing===looks)for(const g of groups)if(!missed.has(g))fresh.add(g);
  if(!$('browser').hidden)focusFrame(browsing.focus);
}

const setSrc=(img,src)=>{if(src)img.src=src;else img.removeAttribute('src');};
// frame browser: hover previews on the model, nothing changes until Apply
const browsing={focus:'snes',sides:'both',own:false,before:null};
function openBrowser(){
  closeDisplays(false);
  browsing.before=structuredClone(look);browsing.sides='both';browsing.focus=look.frame.left;browsing.own=look.own.left;
  $('rail').hidden=true;$('browser').hidden=false;
  $('f-grid').replaceChildren(...data.frames.map(f=>{
    const b=el('button',{type:'button',className:'opt'});b.dataset.value=f.id;
    const img=el('img',{alt:''});setSrc(img,previews.get('frame:'+f.id).getAttribute('src'));
    b.append(img,el('span',{textContent:f.label}));
    if(f.id===look.frame.left||f.id===look.frame.right)b.append(el('span',{className:'cur',textContent:t('frame.current')}));
    b.addEventListener('pointerenter',()=>focusFrame(f.id,true));b.addEventListener('focus',()=>focusFrame(f.id,true));
    b.addEventListener('click',()=>focusFrame(f.id,true));return b;}));
  syncSides();focusFrame(browsing.focus);$('back').focus();
}
function browseLook(){
  const l=structuredClone(browsing.before),sides=browsing.sides==='both'?['left','right']:[browsing.sides];
  for(const s of sides){l.frame[s]=browsing.focus;l.own[s]=browsing.own;}return l;
}
function focusFrame(id,show=false){
  browsing.focus=id;const f=data.frames.find(x=>x.id===id),th=theme(),own=browsing.own,colors=own?finishes.styles[id].colors:th.frame;
  setSrc($('f-img'),previews.get('frame:'+id).getAttribute('src'));
  for(const b of $('f-grid').children)setSrc(b.querySelector('img'),previews.get('frame:'+b.dataset.value).getAttribute('src'));$('f-name').textContent=f.label;$('f-desc').textContent=SHAPES[id]?.[lang==='es'?1:0]||'';
  $('f-from').textContent=own?finishes.styles[id].label:t('frame.from',{theme:themeName(th,lang)});
  $('f-pal').replaceChildren(...finishes.roles.map(r=>el('span',{},el('i',{style:`background:${colors[r]}`}),own?finishes.styles[id].labels[r]:t('role.'+r))));
  $('f-own').textContent=own?t('frame.ownOn',{theme:themeName(th,lang)}):t('frame.own',{name:f.label});$('f-own').setAttribute('aria-pressed',String(own));
  $('f-apply').textContent=t('frame.apply',{name:f.label});
  for(const b of $('f-grid').children)b.classList.toggle('hover',b.dataset.value===id);
  if(show&&model){const l=browseLook();model.apply(l,th,{animate:false}).catch(failed);tag(l.frame.left===look.frame.left&&l.frame.right===look.frame.right&&l.own.left===look.own.left&&l.own.right===look.own.right?'':t('frame.previewing',{name:f.label}));}
}
function syncSides(){for(const b of $('sides').children)b.setAttribute('aria-pressed',String(b.dataset.side===browsing.sides));}
function closeBrowser(apply){
  if($('browser').hidden)return;
  $('browser').hidden=true;$('rail').hidden=false;tag('');
  if(apply)commit(browseLook(),{animate:true});else{model?.apply(look,theme(),{animate:false}).catch(failed);catchUp();}
  $('browse').focus({preventScroll:true});
}
let tagEl=null;
function tag(text){
  if(!text){tagEl?.remove();tagEl=null;return;}
  tagEl??=$('stage').appendChild(el('span',{className:'chip preview-tag'}));tagEl.textContent=text;
}

// display browser: a draft of both displays, shown live on the model; hovering only previews, a click picks for the
// halves chosen, and nothing is kept until Apply
const draft={display:null,polarity:null,sides:'both'};
const targets=()=>draft.sides==='both'?SIDES:[draft.sides];
function openDisplays(){
  closeBrowser(false);
  draft.display=structuredClone(look.display);draft.polarity=structuredClone(look.polarity);draft.sides='both';
  $('rail').hidden=true;$('d-browser').hidden=false;
  $('d-grid').replaceChildren(...data.displays.designs.map(d=>{
    const b=el('button',{type:'button',className:'opt'});b.dataset.value=d.id;
    b.append(el('span',{className:'pair'},...SIDES.map(()=>el('img',{alt:'',width:68,height:160,loading:'lazy',decoding:'async'}))),el('span',{className:'name'}));
    b.addEventListener('pointerenter',()=>previewDisplay(d.id));b.addEventListener('focus',()=>previewDisplay(d.id));b.addEventListener('blur',()=>screens.show(draft));
    b.addEventListener('click',()=>{for(const s of targets())draft.display[s]=d.id;syncDisplays();});return b;}));
  syncDisplays();fadeGrid();$('d-back').focus();
}
// the list's hidden edges fade, as the favorites' do
function fadeGrid(){const g=$('d-grid');g.classList.toggle('fade-start',g.scrollTop>2);g.classList.toggle('fade-end',g.scrollTop+g.clientHeight<g.scrollHeight-2);}
function previewDisplay(id){
  const shown={display:{...draft.display},polarity:draft.polarity};for(const s of targets())shown.display[s]=id;
  screens.show(shown);tag(sameDisplays(shown,look)?'':t('display.previewing',{name:displayPair(shown.display)}));
}
function syncDisplays(){
  const name=displayPair(draft.display);
  $('d-name').textContent=name;$('d-apply').textContent=t('display.apply');
  for(const [i,side] of SIDES.entries())$('d-'+side).setAttribute('aria-label',t('display.screen',{name:displayName(draft.display[side]),side:t('side.'+side).toLowerCase()}));
  for(const b of $('d-sides').children)b.setAttribute('aria-pressed',String(b.dataset.side===draft.sides));
  for(const b of $('d-theme').children)b.setAttribute('aria-pressed',String(b.dataset.theme===draft.polarity[targets()[0]]));
  for(const b of $('d-grid').children){
    const id=Number(b.dataset.value);b.setAttribute('aria-pressed',String(targets().some(s=>draft.display[s]===id)));b.querySelector('.name').textContent=displayName(id);
    b.querySelectorAll('img').forEach((img,i)=>{const src=`previews/${id}-${SIDES[i]}-${draft.polarity[SIDES[i]]}.png`;if(img.getAttribute('src')!==src)img.src=src;});
  }
  screens.show(draft);tag(sameDisplays(draft,look)?'':t('display.previewing',{name}));
}
function closeDisplays(apply){
  if($('d-browser').hidden)return;
  $('d-browser').hidden=true;$('rail').hidden=false;tag('');
  if(apply)commit({...structuredClone(look),display:{...draft.display},polarity:{...draft.polarity}});else screens.show(look);
  ($('browse-display').getClientRects().length?$('browse-display'):$('more-displays')).focus({preventScroll:true});
}

// vertical layers slider
function slider(){
  const track=$('explode');let drag=false;
  const set=v=>{model?.setExplode(v);show(v);};
  const show=v=>{track.style.setProperty('--v',v);track.setAttribute('aria-valuenow',String(Math.round(v*100)));track.setAttribute('aria-valuetext',`${Math.round(v*100)} %`);};
  const at=e=>{const r=track.getBoundingClientRect();return Math.min(1,Math.max(0,(r.bottom-e.clientY)/r.height));};
  track.addEventListener('pointerdown',e=>{drag=true;track.classList.remove('glide');track.setPointerCapture(e.pointerId);set(at(e));});
  // Apart and Together take the layers all the way, the knob gliding with them
  for(const end of [$('layers-apart'),$('layers-together')])end.addEventListener('click',()=>{track.classList.add('glide');set(Number(end.dataset.v));});
  track.addEventListener('pointermove',e=>{if(drag)set(at(e));});
  track.addEventListener('pointerup',()=>{drag=false;});track.addEventListener('pointercancel',()=>{drag=false;});
  track.addEventListener('keydown',e=>{
    track.classList.remove('glide');const v=model?.explode??0,step={ArrowUp:.05,ArrowRight:.05,ArrowDown:-.05,ArrowLeft:-.05,PageUp:.2,PageDown:-.2}[e.key];
    if(step!==undefined){e.preventDefault();set(Math.min(1,Math.max(0,v+step)));}
    else if(e.key==='Home'){e.preventDefault();set(0);}else if(e.key==='End'){e.preventDefault();set(1);}
  });
  return show;
}

function buildSpecs(){
  ART.forEach(([kind],index)=>{
    const art=el('div',{className:'art '+kind});
    if(kind==='controller')art.append(el('img',{src:'assets/spec-nice-nano-v2.webp',alt:'',width:768,height:672,loading:'lazy',decoding:'async'}));
    else if(kind==='sizes')art.append(...data.sizes.map(z=>{const img=el('img',{alt:''});mirror.push([img,'size:'+z.id]);return img;}));
    else if(kind==='frames')art.append(...frameIds.map(f=>{const img=el('img',{alt:''});mirror.push([img,'frame:'+f]);return img;}));
    else{const img=el('img',{alt:''});previews.set('spec:'+kind,img);art.append(img);}
    $('specs').children[index].prepend(art);
  });
}
// spec art that shows option thumbnails again
const mirror=[];
let specsNear=false;
new IntersectionObserver(([e],o)=>{if(e.isIntersecting){specsNear=true;o.disconnect();renderPreviews();}},{rootMargin:'600px 0px'}).observe(document.querySelector('.specs'));
// Each spec render matches the box it is shown in, so its lines and labels stay crisp at 1:1 (a phone's box is
// about 152 × 84); a box that changes size, on rotation or across a breakpoint, gets new renders.
function artSize(kind,w,h){const box=previews.get('spec:'+kind).parentElement;return {width:Math.max(96,Math.min(w,Math.floor(box.clientWidth))),height:Math.floor(box.clientHeight)||h};}
let artSizes='';
new ResizeObserver(()=>{if(!previews.has('spec:layout'))return;const now=JSON.stringify(ART.filter(a=>a[1]).map(([k,w,h])=>artSize(k,w,h)));if(now===artSizes)return;const first=!artSizes;artSizes=now;
  if(!first&&specsNear&&model?.live){clearTimeout(previewTimer);previewTimer=setTimeout(renderPreviews,250);}}).observe($('specs'));
function translate(){
  document.documentElement.lang=lang;
  document.title=t('page.title');document.querySelector('meta[name=description]').content=t('page.description',{themes:data.themes.length});
  const hint=document.querySelector('[data-t="stage.hint"],[data-t="stage.hintMouse"]');if(hint)hint.dataset.t=matchMedia('(pointer: fine)').matches?'stage.hintMouse':'stage.hint';
  for(const b of document.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',String(b.dataset.lang===lang));
  for(const n of document.querySelectorAll('[data-t]'))n.textContent=t(n.dataset.t);
  for(const n of document.querySelectorAll('[data-t-label]'))n.setAttribute('aria-label',t(n.dataset.tLabel));
  for(const n of document.querySelectorAll('[data-t-title]'))n.title=t(n.dataset.tTitle);
  for(const n of document.querySelectorAll('[data-t-alt]'))n.alt=t(n.dataset.tAlt);
  for(const button of $('o-theme').children)labelThemeButton(button,themes.get(button.dataset.value),lang);
  for(const b of $('o-display').querySelectorAll('.display')){const name=displayName(Number(b.dataset.value));b.title=name;b.setAttribute('aria-label',name);b.querySelector('.name').textContent=name;}
  const i=lang==='es'?1:0;
  for(const [n,card] of [...$('specs').children].entries()){const sp=data.specs[n];card.querySelector('.lab').textContent=sp[i];card.querySelector('b').textContent=Array.isArray(sp[2])?sp[2][i]:sp[2];card.querySelector('p').textContent=sp[3+i];}
  $('standby').title=model&&!model.standby?t('stage.play'):t('stage.pause');
  syncRail();if(!$('browser').hidden)focusFrame(browsing.focus);if(!$('d-browser').hidden)syncDisplays();
}
function showNote(key){
  const note=$('note');note.dataset.t=key;note.textContent=t(key);note.hidden=false;
}
function showFallback(key){
  $('stage').classList.add('fallback');
  $('layers').hidden=true;document.querySelector('.stagebar').hidden=true;
  showNote(key);
}
function failed(error){console.error(error);showNote('stage.failed');}
// A page kept from before a later publication asks for an engine or meshes that are no longer there. Online, it
// reloads once per tab for the current page, as the explorer does; after that, or offline, it says so.
function stale(error){
  try{if(navigator.onLine!==false&&!sessionStorage.getItem('flan.home.retry')){sessionStorage.setItem('flan.home.retry','1');location.reload();return;}}catch{}
  console.error(error);showFallback('stage.failed');
}

lang=store.get('flan.lang')==='es'?'es':'en';
buildRail();buildSpecs();paint();translate();reveal();opened=true;
new IntersectionObserver(([e],o)=>{if(e.isIntersecting){sizesNear=true;o.disconnect();catchUp();}},{rootMargin:'500px 0px'}).observe(document.querySelector('.art.sizes'));
// a phone turned or a window resized across the phone layout shows strips that were hidden
matchMedia('(max-width: 720px)').addEventListener?.('change',catchUp);
for(const b of document.querySelectorAll('[data-lang]'))b.addEventListener('click',()=>{lang=b.dataset.lang;store.set('flan.lang',lang);translate();});
$('browse').addEventListener('click',openBrowser);$('back').addEventListener('click',()=>closeBrowser(false));$('f-cancel').addEventListener('click',()=>closeBrowser(false));
$('f-apply').addEventListener('click',()=>closeBrowser(true));
$('f-own').addEventListener('click',()=>{browsing.own=!browsing.own;focusFrame(browsing.focus,true);});
for(const b of $('sides').children)b.addEventListener('click',()=>{browsing.sides=b.dataset.side;syncSides();focusFrame(browsing.focus,true);});
$('f-grid').addEventListener('pointerleave',()=>{if(!$('browser').hidden)focusFrame(browsing.focus,true);});
for(const id of ['browse-display','more-displays'])$(id).addEventListener('click',openDisplays);
for(const id of ['d-back','d-cancel'])$(id).addEventListener('click',()=>closeDisplays(false));
$('d-apply').addEventListener('click',()=>closeDisplays(true));
$('d-grid').addEventListener('scroll',fadeGrid,{passive:true});new ResizeObserver(fadeGrid).observe($('d-grid'));
for(const b of $('d-sides').children)b.addEventListener('click',()=>{draft.sides=b.dataset.side;syncDisplays();});
for(const b of $('d-theme').children)b.addEventListener('click',()=>{for(const s of targets())draft.polarity[s]=b.dataset.theme;syncDisplays();});
$('d-grid').addEventListener('pointerleave',()=>{if(!$('d-browser').hidden){screens.show(draft);tag(sameDisplays(draft,look)?'':t('display.previewing',{name:displayPair(draft.display)}));}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeBrowser(false);closeDisplays(false);}});
const showSlider=slider();

const engine=()=>new Promise((resolve,reject)=>{
  const script=el('script',{src:data.engine,fetchPriority:'high'});   // ahead of the meshes: it has work to do while they arrive
  script.onload=()=>window.flanHomeEngine?resolve(window.flanHomeEngine):reject(Error('The 3D engine did not start.'));
  script.onerror=()=>reject(Error('The 3D engine did not arrive.'));document.head.append(script);
});
async function start(){
  showNote('stage.loading');
  // the meshes travel while the engine does; the model reads these same responses
  const fetched=Object.fromEntries([data.packs.common,data.packs[look.size]].map(url=>[url,fetch(url,{priority:'low'})]));
  for(const response of Object.values(fetched))response.catch(()=>{});   // a failure is reported when the model reads it
  const {createModel}=await engine();
  await new Promise(resolve=>setTimeout(resolve));   // the engine has just been evaluated: the renderer gets its own turn
  model=createModel({canvas:$('canvas'),frame:$('stage'),packs:data.packs,fetched,onChange:({explode})=>showSlider(explode)});
  await model.init(look,theme());
  $('note').hidden=true;
  $('stage').classList.add('live');$('hero').classList.add('live');if(!model.intro())showSlider(model.explode);renderPreviews();
  $('standby').setAttribute('aria-pressed',String(model.standby));translate();
  try{sessionStorage.removeItem('flan.home.retry');}catch{}
  // the firmware draws while the model or the browser's pair (the same canvases) can be seen
  screens.attach(model,{watch:[$('stage'),$('d-left').parentElement]});
}
const probe=document.createElement('canvas');
if(!probe.getContext('webgl2'))showFallback('stage.nogl');
else start().catch(stale);
$('standby').addEventListener('click',()=>{if(!model)return;model.setStandby(!model.standby);$('standby').setAttribute('aria-pressed',String(model.standby));$('standby').title=model.standby?t('stage.pause'):t('stage.play');});
$('reset').addEventListener('click',()=>model?.resetView());
