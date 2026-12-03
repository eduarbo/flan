// SPDX-License-Identifier: GPL-3.0-or-later
// The keymap step. One map, two uses: choose a key to change it, or press keys to try the layout.
// The simulation is the one the Demo plays; nothing is typed into the page or kept.
import {KeySimulation,keymap,browserBinding,selectKeymap,profiles,toCore} from './keymap.js';
import {EduardoSimulation,loadEduardo} from './eduarbo.js';
import {keyLabels,keyButton,paintKey,layerNames,refit,frame} from './legend.js';
import {add,move,reorder,remove,rename,canReshape,validShort} from './layers.js';
import {maxLayers,layerLabel} from './customize.js';
import {openMenu,closeMenu,menuOpen,editInPlace,icon} from './menu.js';
import {own} from './store.js';
import {importZmk} from './zmk-import.js';
import {keyboards,sizeName} from './sizes.js';
import {tr} from './i18n.js';
// A layout in a link: compressed JSON in the address's fragment, which never reaches a server.
async function pack(data){
  const stream=new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const bytes=new Uint8Array(await new Response(stream).arrayBuffer());let text='';for(const b of bytes)text+=String.fromCharCode(b);
  return btoa(text).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
export async function unpack(text){
  const binary=atob(text.replace(/-/g,'+').replace(/_/g,'/')),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return JSON.parse(await new Response(stream).text());
}
const $=id=>document.getElementById(id);
const descriptions={eduarbo:tr('Navegación en H/J/K/L, números a la izquierda y atajos en los pulgares.','Navigation on H/J/K/L, numbers on the left and shortcuts on the thumbs.'),
  classic:tr('QWERTY con las capas y los pulgares de Flan.','QWERTY with Flan’s layers and thumbs.'),'colemak-dh':tr('Letras Colemak-DH para matriz, con las capas y los pulgares de Flan.','Colemak-DH matrix letters, with Flan’s layers and thumbs.')};
const hints={edit:tr('Elige una tecla para cambiarla.','Choose a key to change it.'),
  eduarbo:tr('Pulsa teclas en el mapa, o haz clic en él y escribe: 1–6 son tus pulgares y las letras, sus posiciones QWERTY. Tab sale.','Press keys on the map, or click it and type: 1–6 are your thumbs and the letters their QWERTY positions. Tab leaves.'),
  classic:tr('Pulsa teclas en el mapa, o haz clic en él y escribe: 1 y 2 mantienen Números y Símbolos. Tab sale.','Press keys on the map, or click it and type: 1 and 2 hold Numbers and Symbols. Tab leaves.')};
export function createKeys({store,onSnapshot=()=>{},onSelect=()=>{},onPress=()=>{},onWpm=()=>{},onMode=()=>{}}){
  const board=$('keymap-board'),stage=$('typing'),tabs=$('layer-tabs'),held=new Map(),touch=matchMedia('(hover: none)');
  let sim=null,engine=null,mode='edit',viewLayer=0,selected=null,snapshot=null,labels=[],loading=Promise.resolve();
  // The map of the chosen size: its keys where they sit, in a frame that holds them all.
  function placeKeys(keyboard){
    if(board.dataset.keyboard===keyboard&&board.children.length===keymap.keys.length)return;
    // On the stage, whose width on a phone follows the half's (configure.css); outer: a column beyond Flan36's.
    const f=frame();board.dataset.keyboard=keyboard;board.dataset.outer=String(f.ox>0);
    for(const [name,value]of Object.entries({'--board-w':f.width,'--board-h':f.height,'--half-w':f.halfWidth,'--halves-h':f.halvesHeight}))stage.style.setProperty(name,value);
    board.replaceChildren(...keymap.keys.map((_,i)=>keyButton(i,f)));
  }
  placeKeys('flan36');
  new ResizeObserver(()=>refit(board)).observe(board);
  function render(){
    if(!snapshot)return;
    labels=keyLabels(sim,snapshot);
    for(const [i,button]of [...board.children].entries()){
      paintKey(button,labels[i],mode==='test'&&snapshot.pressed.includes(i));
      button.classList.toggle('custom',labels[i].custom);button.classList.toggle('editing-key',mode==='edit'&&selected===i);
    }
    for(const tab of tabs.querySelectorAll('.tab[data-tab]')){const on=Number(tab.dataset.tab)===snapshot.layer;tab.classList.toggle('chosen',on);tab.querySelector('.tab-main').setAttribute('aria-pressed',String(on));}
    const hint=$('layer-hint');hint.hidden=mode!=='edit';hint.textContent=touch.matches?tr('Toca ⋯ en la capa elegida para renombrarla','Tap ⋯ on the chosen layer to rename it')+(canReshape(store.config())?tr(' u ordenarla',' or reorder it'):''):canReshape(store.config())?tr('Doble clic para renombrar · arrastra para ordenar','Double-click to rename · drag to reorder'):tr('Doble clic para renombrar','Double-click to rename');
    const busy=snapshot.pressed.length||snapshot.modifiers.length;
    $('key-action').textContent=mode==='edit'?(selected===null?hints.edit:''):busy?pretty(snapshot.action):hints[keymap.id==='eduarbo'?'eduarbo':'classic'];
    for(const button of $('keys-mode').children)button.setAttribute('aria-pressed',String(button.dataset.mode===mode));

  }
  const pretty=action=>action.replace(/\b[LR](CTRL|SHFT|ALT|GUI)\b/g,(_,mod)=>({CTRL:'Ctrl',SHFT:'Shift',ALT:'Alt',GUI:'⌘'}[mod]));
  function sync(next){
    const before=new Set(snapshot?.pressed||[]),added=next.pressed.filter(i=>!before.has(i));
    snapshot=next;render();
    if(added.length)onPress(added.map(i=>({...keymap.keys[i],position:i,core:toCore(i)})));
    onSnapshot(next);
  }
  function release(){held.clear();sim?.releaseAll(performance.now());}
  // Showing a layer is holding it in the simulation, so the displays follow the map.
  function showLayer(layer){viewLayer=layer;release();sim.manualLayer=layer;sim.changed();}
  async function load(layout=store.state.keymap){
    const config=store.config(layout);let id=config.keymap;
    if(!profiles[id])id='classic';
    held.clear();
    if(id==='eduarbo'&&!engine)engine=await loadEduardo();
    // On another size the same number is another key: nothing stays chosen.
    const resized=board.dataset.keyboard!==config.keyboard;
    selectKeymap(id,config);if(selected!==null&&(resized||selected>=keymap.keys.length)){selected=null;onSelect(null);}
    placeKeys(config.keyboard);
    layouts();
    let next;next=id==='eduarbo'?new EduardoSimulation(engine,keymap,s=>{if(sim===next)sync(s);}):new KeySimulation(s=>{if(sim===next)sync(s);});
    sim=next;snapshot=null;
    layerTabs(config);
    $('keymap-description').textContent=own(layout)?tr(`Tuyo, a partir de ${store.layoutName(id)}. ${descriptions[id]}`,`Yours, based on ${store.layoutName(id)}. ${descriptions[id]}`):descriptions[id];
    showLayer(mode==='edit'?Math.min(viewLayer,keymap.layers.length-1):0);
  }
  const reload=id=>loading=loading.catch(()=>{}).then(()=>load(id));
  // A tab: the main button chooses; the ⋯ button, shown on the chosen one, opens what can be done with it.
  function tab({data,name,short,label,more,chosen,own:mine}){
    const wrap=document.createElement('div');wrap.className='tab'+(chosen?' chosen':'')+(mine?' own':'');
    const main=document.createElement('button');main.type='button';main.className='tab-main';Object.assign(main.dataset,data);main.setAttribute('aria-pressed',String(chosen));
    const text=document.createElement('span');text.className='tab-name';text.textContent=name;main.append(text);
    if(short){const badge=document.createElement('span');badge.className='tab-short';badge.textContent=short;badge.title=tr('Lo que muestran tus pantallas en esta capa','What your displays show on this layer');main.append(badge);}
    const extra=document.createElement('button');extra.type='button';extra.className='tab-more';extra.setAttribute('aria-haspopup','menu');extra.setAttribute('aria-expanded','false');extra.setAttribute('aria-label',label);
    extra.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="6" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="18" cy="12" r="1.7" fill="currentColor"/></svg>';
    extra.addEventListener('click',event=>{event.stopPropagation();if(menuOpen(extra))closeMenu(true);else more(extra);});
    wrap.append(main,extra);return wrap;
  }
  function addButton(label,text,onClick){
    const b=document.createElement('button');b.type='button';b.className='tab-add';b.setAttribute('aria-label',label);b.title=label;
    b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'+(text?`<span>${text}</span>`:'');
    b.addEventListener('click',()=>onClick(b));return b;
  }
  // Layers: one tab each, with its short name as the displays show it; + adds one. Eduardo's layers are
  // his QMK's: they are renamed, not added, moved or removed.
  function layerTabs(config=store.config()){
    const reshape=canReshape(config),names=layerNames().map(name=>layerLabel(name));
    const list=config.layers.map((layer,i)=>{
      const t=tab({data:{layer:i},name:names[i],short:layer.short,label:tr(`Opciones de la capa ${names[i]}`,`Options for layer ${names[i]}`),chosen:i===viewLayer,more:anchor=>layerMenu(anchor,i)});
      t.dataset.tab=i;if(reshape&&i>0)t.dataset.drag='true';
      t.querySelector('.tab-main').addEventListener('dblclick',()=>renameLayer(i,'name'));
      t.querySelector('.tab-short').addEventListener('click',event=>{if(i===viewLayer&&mode==='edit'){event.stopPropagation();renameLayer(i,'short');}});
      return t;
    });
    if(reshape&&config.layers.length<maxLayers)list.push(addButton(tr('Añadir una capa','Add a layer'),tr('Nueva','New'),async()=>{
      await reshape_(add,config.layers.length);status(tr('Capa nueva: ponle nombre. Sus teclas dejan pasar las de las capas de abajo.','New layer: give it a name. Its keys let the layers below show through.'));renameLayer(viewLayer,'name');
    }));
    tabs.replaceChildren(...list);
  }
  function layerMenu(anchor,i){
    const config=store.config(),layer=config.layers[i],reshape=canReshape(config),last=config.layers.length-1,name=layerLabel(layerNames()[i]);
    const items=[{id:'rename',label:tr('Renombrar','Rename'),icon:'rename',action:()=>renameLayer(i,'name')},
      {id:'short',label:tr('Nombre en pantalla','Name on the displays'),hint:layer.short,icon:'screen',action:()=>renameLayer(i,'short')}];
    if(reshape&&i>0)items.push('-',{id:'left',label:tr('Mover a la izquierda','Move left'),icon:'left',disabled:i<=1,action:()=>reshape_(c=>move(c,i,-1),i-1)},
      {id:'right',label:tr('Mover a la derecha','Move right'),icon:'right',disabled:i>=last,action:()=>reshape_(c=>move(c,i,1),i+1)},
      '-',{id:'remove',label:tr('Quitar capa','Remove layer'),icon:'trash',danger:true,confirm:tr('Pulsa otra vez para quitarla','Press again to remove it'),action:async()=>{await reshape_(c=>remove(c,i),Math.max(0,i-1));status(tr(`Capa «${name}» quitada.`,`Layer “${name}” removed.`));}});
    if(!reshape)items.push({note:tr('Este layout fija sus capas: aquí cambias cómo se llaman.','This layout fixes its layers: here you change what they are called.')});
    else if(i===0)items.push({note:tr('La capa base va primero y no se quita.','The base layer comes first and stays.')});
    openMenu(anchor,items);
  }
  // A layer's name, or its short name on the displays, edited on its own tab. A new layer's short name
  // (L4, L5…) follows the name it is given; one chosen by hand stays.
  const abbreviation=name=>{const t=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');return t.length<=5?t:t.slice(0,4);};
  function renameLayer(i,field){
    showLayer(i);if(selected!==null)onSelect(selected);
    const host=tabs.querySelector(`.tab[data-tab="${i}"]`),layer=store.config().layers[i];if(!host)return;
    editInPlace(host,field==='short'?{value:layer.short,label:tr('Nombre en pantalla','Name on the displays'),maxLength:5,mono:true,upper:true,
        check:v=>validShort(v)?null:tr('En pantalla caben de 1 a 5 mayúsculas, cifras o ! % + - . / : > [ ]','The displays fit 1 to 5 capitals, digits or ! % + - . / : > [ ]'),
        save:async(v,reason)=>{if(reason)return status(reason,true);await reshape_(c=>rename(c,i,{short:v}),i);status(tr(`Tus pantallas mostrarán ${v} en esta capa.`,`Your displays will show ${v} on this layer.`));},cancel:()=>layerTabs()}
      :{value:layerLabel(layer.name),label:tr('Nombre de la capa','Layer name'),maxLength:16,
        check:v=>/^\S(.{0,14}\S)?$/.test(v)?null:tr('El nombre de una capa tiene de 1 a 16 caracteres','A layer name has 1 to 16 characters'),
        save:async(v,reason)=>{
          if(reason)return status(reason,true);
          const short=/^L\d$/.test(layer.short)&&validShort(abbreviation(v))?abbreviation(v):undefined;
          await reshape_(c=>rename(c,i,{name:v,short}),i);
          status(short?tr(`Capa «${v}»; tus pantallas mostrarán ${short}. Púlsalo en la pestaña para cambiarlo.`,`Layer “${v}”; your displays will show ${short}. Press it on the tab to change it.`):tr(`Capa «${v}».`,`Layer “${v}”.`));
        },cancel:()=>layerTabs()});
  }
  async function reshape_(change,layer=viewLayer){
    try{store.setLayout(change(store.config()));viewLayer=layer;await reload();}catch(error){status(error.message,true);}
  }
  // Dragging a layer's tab among the others (the base stays first): it follows the pointer and the
  // others make room, row by row when they wrap.
  tabs.addEventListener('pointerdown',event=>{
    const t=event.target.closest('.tab[data-drag]');if(!t||event.target.closest('.tab-more')||t.classList.contains('editing')||mode!=='edit'||event.button!==0)return;
    const from=Number(t.dataset.tab),start={x:event.clientX,y:event.clientY};let dragging=false;
    const grab={x:event.clientX-t.offsetLeft,y:event.clientY-t.offsetTop},movable=()=>[...tabs.querySelectorAll('.tab[data-drag]')];
    const follow=e=>{t.style.transform=`translate(${e.clientX-grab.x-t.offsetLeft}px,${e.clientY-grab.y-t.offsetTop}px)`;};
    const moveAt=e=>{
      if(!dragging&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<6)return;
      if(!dragging){dragging=true;t.classList.add('dragging');closeMenu();try{t.setPointerCapture(e.pointerId);}catch{}}
      // Positions without transforms: where each tab sits, not where it is gliding to.
      const x=e.clientX-grab.x+t.offsetWidth/2,y=e.clientY-grab.y+t.offsetHeight/2;
      const over=movable().find(o=>o!==t&&x>=o.offsetLeft&&x<=o.offsetLeft+o.offsetWidth&&y>=o.offsetTop-3&&y<=o.offsetTop+o.offsetHeight+3);
      if(over){
        const list=movable(),before=new Map(list.map(o=>[o,[o.offsetLeft,o.offsetTop]]));
        tabs.insertBefore(t,list.indexOf(over)>list.indexOf(t)?over.nextSibling:over);
        for(const o of list){if(o===t)continue;const [l,top]=before.get(o),dx=l-o.offsetLeft,dy=top-o.offsetTop;if(!dx&&!dy)continue;
          o.style.transition='none';o.style.transform=`translate(${dx}px,${dy}px)`;o.getBoundingClientRect();o.style.transition='';o.style.transform='';}
      }
      follow(e);
    };
    const end=async()=>{
      removeEventListener('pointermove',moveAt);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);
      if(!dragging)return;
      tabs.dataset.dragged='true';setTimeout(()=>delete tabs.dataset.dragged,0);
      const to=1+movable().indexOf(t);t.classList.remove('dragging');t.style.transform='';
      if(to!==from){await reshape_(c=>reorder(c,from,to),to);status(tr(`«${layerLabel(layerNames()[to])}» ahora es la capa ${to+1}.`,`“${layerLabel(layerNames()[to])}” is now layer ${to+1}.`));}
    };
    addEventListener('pointermove',moveAt);addEventListener('pointerup',end);addEventListener('pointercancel',end);
  });
  // What an action did, said once under the tabs; a problem stays until the next action.
  let quiet=0;
  function status(text,error=false){
    const line=$('keys-status');line.textContent=text;line.classList.toggle('error',error);line.hidden=false;clearTimeout(quiet);
    if(!error)quiet=setTimeout(()=>{line.hidden=true;},6000);
  }
  function setMode(next){
    mode=next==='test'?'test':'edit';
    if(mode==='test'){selected=null;onSelect(null);stage.tabIndex=0;}else stage.removeAttribute('tabindex');
    onMode(mode);showLayer(mode==='edit'?viewLayer:0);
  }
  function select(position){selected=position;if(position!==null&&mode!=='edit'){setMode('edit');selected=position;}render();onSelect(position);}
  const position=event=>{const b=event.target.closest('[data-position]');return b?Number(b.dataset.position):null;};
  board.addEventListener('pointerdown',event=>{
    const p=position(event);if(p===null)return;event.preventDefault();
    if(mode==='edit'){select(p);return;}
    stage.focus({preventScroll:true});sim.down(p,performance.now());
    try{event.target.closest('[data-position]').setPointerCapture(event.pointerId);}catch{}   // a release outside the key still ends the press
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(type,event=>{const p=position(event);if(p!==null&&mode==='test')sim.up(p,performance.now());});
  board.addEventListener('keydown',event=>{
    const p=position(event);if(p===null||!['Space','Enter'].includes(event.code)||mode!=='edit')return;
    event.preventDefault();event.stopPropagation();select(p);
  });
  // Captured keys are probes: never text, never page shortcuts.
  function input(code,down){
    const binding=down?browserBinding(code):held.get(code);if(!binding)return false;
    if(down){if(held.has(code))return true;held.set(code,binding);}else held.delete(code);
    if(binding.modifier)sim.directModifier(binding.modifier,down);
    else if(down)sim.down(binding.position,performance.now());else sim.up(binding.position,performance.now());
    return true;
  }
  function typed(event,down){
    if(mode!=='test'||event.isComposing||event.code==='Tab')return;
    if(input(event.code,down))event.preventDefault();
    if(!down&&event.key==='Meta')release();   // macOS can omit keyup during Command chords
  }
  stage.addEventListener('keydown',event=>typed(event,true));stage.addEventListener('keyup',event=>typed(event,false));
  stage.addEventListener('focusout',event=>{if(mode==='test'&&!stage.contains(event.relatedTarget))release();});
  window.addEventListener('blur',()=>{if(mode==='test')release();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='test')release();});
  tabs.addEventListener('click',event=>{const tab=event.target.closest('.tab-main[data-layer]');if(!tab||tabs.dataset.dragged)return;showLayer(Number(tab.dataset.layer));if(selected!==null)onSelect(selected);});
  $('keys-mode').addEventListener('click',event=>{const b=event.target.closest('[data-mode]');if(b)setMode(b.dataset.mode);});
  $('keymap-profile').addEventListener('click',event=>{const b=event.target.closest('.tab-main[data-profile]');if(!b||b.dataset.profile===store.state.keymap)return;selected=null;onSelect(null);$('keys-status').hidden=true;store.setKeymap(b.dataset.profile);});
  // The size: every layout moves to it; a change on a key it lacks waits for a size that has the key.
  const sizes=$('keyboard-size');
  // Its keys, as the home page names its sizes: 36, 42, 46, 54.
  sizes.replaceChildren(...keyboards.map(id=>{const b=document.createElement('button');b.type='button';b.dataset.keyboard=id;b.textContent=id.slice(4);b.title=sizeName(id);return b;}));
  sizes.addEventListener('click',event=>{
    const b=event.target.closest('[data-keyboard]');if(!b||b.dataset.keyboard===store.state.keyboard)return;
    selected=null;onSelect(null);$('keys-status').hidden=true;store.setKeyboard(b.dataset.keyboard);
    if(store.away())status(aside());
  });
  // What a change of size left aside, said after what changed it.
  function aside(){
    const waiting=store.away();if(!waiting)return '';
    return tr(`${waiting===1?'Un cambio queda':waiting+' cambios quedan'} aparte: ${waiting===1?'vuelve':'vuelven'} al elegir un tamaño con ${waiting===1?'esa tecla':'esas teclas'}.`,`${waiting===1?'One change waits':waiting+' changes wait'} aside: ${waiting===1?'it returns':'they return'} with a size that has ${waiting===1?'that key':'those keys'}.`);
  }
  // A layout that arrives on another size brings the keyboard to it: the message names the size.
  function resized(before){
    if(store.state.keyboard===before)return {es:'',en:'',aside:''};
    const size=sizeName(store.state.keyboard),waiting=aside();
    return {es:`, para ${size}`,en:`, for ${size}`,aside:waiting?' '+waiting:''};
  }
  if(store.fromHome)status([tr(`${sizeName(store.fromHome)}, el tamaño elegido en Diseño.`,`${sizeName(store.fromHome)}, the size chosen in Design.`),aside()].filter(Boolean).join(' '));
  // Layouts: one tab each; the chosen one's ⋯ opens what can be done with it, and + makes or opens one.
  const say=(text,error=false)=>status(text,error);
  function layouts(){
    for(const b of sizes.children)b.setAttribute('aria-pressed',String(b.dataset.keyboard===store.state.keyboard));
    const chosen=store.state.keymap;
    const list=store.layouts().map(l=>{
      const t=tab({data:{profile:l.id},name:l.name,label:tr(`Opciones del layout ${l.name}`,`Options for layout ${l.name}`),chosen:l.id===chosen,own:l.own,more:anchor=>layoutMenu(anchor,l.id)});
      if(l.own){t.title=tr(`Tuyo, a partir de ${store.layoutName(l.base)}`,`Yours, based on ${store.layoutName(l.base)}`);t.querySelector('.tab-main').addEventListener('dblclick',()=>renameLayout(l.id));}
      return t;
    });
    list.push(addButton(tr('Nuevo layout: una copia del elegido, o uno de un archivo','New layout: a copy of the chosen one, or one from a file'),tr('Nuevo','New'),anchor=>openMenu(anchor,[
      {id:'copy',label:tr(`Copia de «${store.layoutName()}»`,`Copy of “${store.layoutName()}”`),hint:tr('Con tus cambios','With your changes'),icon:'copy',action:newLayout},
      {id:'import',label:tr('Importar archivo…','Import file…'),hint:tr('Layout de Flan (.json) o keymap de ZMK de 36, 42, 46 o 54 teclas','Flan layout (.json) or ZMK keymap of 36, 42, 46 or 54 keys'),icon:'upload',action:()=>$('layout-file').click()},
      {note:tr('También puedes soltar el archivo sobre este paso.','You can also drop the file on this step.')}])));
    $('keymap-profile').replaceChildren(...list);
  }
  function layoutMenu(anchor,id){
    const mine=own(id),name=store.layoutName(id);
    openMenu(anchor,[
      ...(mine?[{id:'rename',label:tr('Renombrar','Rename'),icon:'rename',action:()=>renameLayout(id)}]:[]),
      {id:'copy',label:mine?tr('Duplicar','Duplicate'):tr('Hacer una copia mía','Make my own copy'),icon:'copy',action:newLayout},
      '-',
      {id:'export',label:tr('Exportar archivo','Export file'),hint:'.flan-layout.json',icon:'download',action:exportLayout},
      {id:'link',label:tr('Copiar enlace','Copy link'),hint:tr('Quien lo abra lo tiene','Whoever opens it gets it'),icon:'link',action:copyLink},
      ...(mine?['-',{id:'remove',label:tr('Borrar layout','Delete layout'),icon:'trash',danger:true,confirm:tr('Pulsa otra vez para borrarlo','Press again to delete it'),action:()=>{store.remove(id);say(tr(`«${name}» borrado.`,`“${name}” deleted.`));}}]:[])]);
  }
  function renameLayout(id){
    const host=$('keymap-profile').querySelector(`.tab-main[data-profile="${id}"]`)?.parentElement;if(!host)return;
    editInPlace(host,{value:store.layoutName(id),label:tr('Nombre del layout','Layout name'),maxLength:32,
      check:v=>/^\S(.{0,30}\S)?$/.test(v)?null:tr('El nombre tiene de 1 a 32 caracteres','The name has 1 to 32 characters'),
      save:(v,reason)=>{if(reason)return say(reason,true);store.rename(id,v);layouts();},cancel:()=>layouts()});
  }
  // A copy of the chosen layout, with its changes, ready to be named.
  async function newLayout(){store.duplicate();await reload();say(tr(`Layout tuyo: «${store.layoutName()}». Ponle nombre.`,`Your layout: “${store.layoutName()}”. Give it a name.`));renameLayout(store.state.keymap);}
  const fileName=()=>(store.layoutName()||'layout').normalize('NFD').replace(/[^\w -]/g,'').trim().replace(/\s+/g,'-').toLowerCase()||'layout';
  function exportLayout(){
    const url=URL.createObjectURL(new Blob([JSON.stringify(store.exported(),null,2)+'\n'],{type:'application/json'})),a=document.createElement('a');
    a.href=url;a.download=fileName()+'.flan-layout.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    say(tr(`Guardado como ${a.download}. Quien lo importe tendrá este layout.`,`Saved as ${a.download}. Whoever imports it gets this layout.`));
  }
  async function copyLink(){
    const url=`${location.origin}${location.pathname}#layout=${await pack(store.exported())}`;
    try{await navigator.clipboard.writeText(url);say(tr('Enlace copiado: quien lo abra tendrá este layout entre los suyos.','Link copied: whoever opens it gets this layout among theirs.'));}
    catch{say(tr('No se pudo copiar el enlace: el navegador no lo permitió.','The link could not be copied: the browser did not allow it.'),true);}
  }
  // A shared layout or configuration (.json), or the ZMK keymap of another keyboard of one of the sizes (.keymap).
  async function opened(file){
    try{
      if(file.size>262144)throw Error(tr('El archivo es demasiado grande para ser un layout','The file is too large to be a layout'));
      const text=await file.text();
      if(/\.keymap$/i.test(file.name)||/zmk,keymap/.test(text)){
        const {layout,warnings}=importZmk(text,file.name.replace(/\.keymap$/i,'').slice(0,32)||'Importado');
        const before=store.state.keyboard;store.import(layout);
        const more=warnings.length>3?tr(` Y ${warnings.length-3} avisos más.`,` And ${warnings.length-3} more warnings.`):'',notes=warnings.length?' '+warnings.slice(0,3).join(' ')+more:'',size=resized(before);
        say(tr(`Keymap importado como «${store.layoutName()}»${size.es}.${notes}`,`Keymap imported as “${store.layoutName()}”${size.en}.${notes}`)+size.aside);
        return;
      }
      const before=store.state.keyboard;store.import(JSON.parse(text));const size=resized(before);
      say(tr(`Layout importado: «${store.layoutName()}»${size.es}.`,`Layout imported: “${store.layoutName()}”${size.en}.`)+size.aside);
    }
    catch(error){say(error instanceof SyntaxError?tr('El archivo no es un JSON válido.','The file is not valid JSON.'):error.message,true);}
  }
  $('layout-file').addEventListener('change',event=>{const file=event.target.files[0];event.target.value='';if(file)opened(file);});
  const step=$('keys');
  step.addEventListener('dragover',event=>{if([...event.dataTransfer.types].includes('Files')){event.preventDefault();step.classList.add('dropping');}});
  step.addEventListener('dragleave',event=>{if(!step.contains(event.relatedTarget))step.classList.remove('dropping');});
  step.addEventListener('drop',event=>{step.classList.remove('dropping');const file=event.dataTransfer.files[0];if(!file)return;event.preventDefault();opened(file);});
  // A layout shared as a link arrives in the address: it is added, and the address is cleaned.
  (async()=>{
    const shared=new URLSearchParams(location.hash.slice(1)).get('layout');if(!shared)return;
    history.replaceState(null,'',location.pathname+location.search);
    try{
      const before=store.state.keyboard;store.import(await unpack(shared));const size=resized(before);
      say(tr(`Layout recibido por enlace: «${store.layoutName()}»${size.es}.`,`Layout received by link: “${store.layoutName()}”${size.en}.`)+size.aside);
    }catch{say(tr('El enlace no trae un layout que esta página pueda abrir.','The link does not bring a layout this page can open.'),true);}
  })();
  (function frame(){if(mode==='test'&&sim&&!document.hidden)sim.advance(performance.now());requestAnimationFrame(frame);})();
  setInterval(()=>{if(mode!=='test'||!sim||document.hidden)return;const sample=sim.tickWpm();if(sample.changed)onWpm(sample.value);},1000);
  return {reload,select,setMode,showLayer,
    labelAt:i=>labels[i],
    inspect:()=>({mode,viewLayer,selected,keymap:keymap.id,layers:keymap.layers.length,...snapshot})};
}
