// SPDX-License-Identifier: GPL-3.0-or-later
// The key editor. Every choice is a button in view and takes effect at once: no lists to open, no
// separate step to apply. It stays docked under the map, so choosing the next key never means
// scrolling away from it.
import {actionCatalog,actions,withLayers,defaultLayers,gameLabels,customBinding,maxLayers,holdMods,holdLabels} from './customize.js';
import {keymap,baseProfile} from './keymap.js';
import {legend,layerNames} from './legend.js';
import {armed} from './confirm.js';
import {tr} from './i18n.js';
const $=id=>document.getElementById(id);
// Actions that are not a key, in sections: what each does, then its choices. One press assigns.
const sections={
  typing:[
    {title:tr('Mayúsculas por palabra','Caps Word'),note:tr('Escribe en mayúsculas hasta que termina la palabra: un espacio o un signo la apagan.','Types in capitals until the word ends: a space or a punctuation mark turns it off.'),choices:[[tr('Activar','Turn on'),{type:'capsword'}]]},
    {title:tr('Modificador pegajoso','Sticky modifier'),note:tr('Un toque lo deja puesto para la siguiente tecla, sin mantenerlo.','One tap keeps it on for the next key, without holding it.'),choices:[['Shift',{type:'sticky',mod:'LSHFT'}],['Ctrl',{type:'sticky',mod:'LCTRL'}],['Alt',{type:'sticky',mod:'LALT'}],['⌘ / Win',{type:'sticky',mod:'LGUI'}]]},
    {title:tr('Repetir','Repeat'),note:tr('Vuelve a enviar la última tecla pulsada, con sus modificadores.','Sends the last key pressed again, with its modifiers.'),choices:[[tr('Repetir la última','Repeat the last key'),{type:'repeat'}]]}],
  system:[
    {title:tr('Juegos de pantalla','Display games'),note:tr('Controles del juego sin enviar teclas al equipo. Asígnalos en una capa dedicada. En Pong con las dos pantallas, J1 mueve la pala izquierda y J2 la derecha; en los demás juegos las dos flechas hacen lo mismo.','Game controls that send no keys to the computer. Assign them on a layer of their own. In Pong across both displays, P1 moves the left paddle and P2 the right one; in the other games both sets of arrows do the same.'),choices:Object.entries(gameLabels).map(([control,label])=>[label,{type:'game',control}])},
    {title:tr('Pantalla: claro / oscuro','Display: light / dark'),note:tr('La invierte al pulsar, sin reinstalar; el teclado lo recuerda. A la derecha le llega por el enlace entre mitades.','Inverts it on each press, without reinstalling; the keyboard remembers it. The right one gets it through the link between the halves.'),choices:[[tr('Izquierda','Left'),{type:'display',target:'left'}],[tr('Derecha','Right'),{type:'display',target:'right'}],[tr('Ambas','Both'),{type:'display',target:'both'}]]},
    {title:tr('Pantalla: siguiente diseño','Display: next design'),note:tr('Recorre tus diseños elegidos sin reinstalar.','Goes through your chosen designs without reinstalling.'),choices:[[tr('Izquierda','Left'),{type:'design',target:'left'}],[tr('Derecha','Right'),{type:'design',target:'right'}],[tr('Ambas','Both'),{type:'design',target:'both'}]]},
    {title:tr('Pantalla: anterior diseño','Display: previous design'),note:tr('Recorre tus diseños elegidos sin reinstalar.','Goes through your chosen designs without reinstalling.'),choices:[[tr('Izquierda','Left'),{type:'designprev',target:'left'}],[tr('Derecha','Right'),{type:'designprev',target:'right'}],[tr('Ambas','Both'),{type:'designprev',target:'both'}]]},
    {title:tr('Pantalla: lanzar sorpresa','Display: toss a surprise'),note:tr('Ocurre algo propio de lo que esté en pantalla: un eclipse en Callejón, una mantarraya en Acuario, una votación en MAGI, la pelota de Luna. Las sorpresas también llegan solas de vez en cuando mientras usas el teclado; esta tecla trae la siguiente ya. En los juegos se respeta el tablero.','Something that belongs to whatever is on screen: an eclipse in Alley, a manta ray in Aquarium, a vote in MAGI, Luna and her ball. Surprises also come by themselves now and then while you use the keyboard; this key brings the next one now. Games keep their field in sight.'),choices:[[tr('Lanzar','Throw'),{type:'toss'}]]},
    {title:tr('Perfil Bluetooth','Bluetooth profile'),note:tr('Cambia al dispositivo emparejado en ese perfil. Borrar libera el perfil en uso para emparejar otro.','Switches to the device paired on that profile. Clear frees the profile in use to pair another one.'),choices:[...[0,1,2,3,4].map(profile=>[String(profile+1),{type:'bt',profile}]),[tr('Borrar el actual','Clear the current one'),{type:'btclear'}]]},
    {title:tr('Salida','Output'),note:tr('Por dónde salen las teclas cuando hay USB y Bluetooth a la vez.','Where the keys go when USB and Bluetooth are both connected.'),choices:[['USB',{type:'output',to:'usb'}],['Bluetooth',{type:'output',to:'ble'}],[tr('Alternar','Toggle'),{type:'output',to:'toggle'}]]},
    {title:tr('Apagar el teclado','Power off the keyboard'),note:tr('Mantenla 2 s: se apaga la derecha y, al soltar, la izquierda. También con USB. Cada mitad se enciende con su tecla interior del pulgar.','Hold it 2 s: the right half turns off and, on release, the left one. Also on USB. Each half turns on with its inner thumb key.'),choices:[[tr('Apagar al mantener','Power off on hold'),{type:'poweroff'}]]},
    {title:tr('Energía de las pantallas','Display power'),note:tr('Un toque alterna Eco y Normal en ambas mitades. En reposo, Eco pausa ambos diseños si alguna mitad usa batería. La izquierda guarda tu elección.','Tap to switch both halves between Eco and Normal. At idle, Eco pauses both designs if either half is on battery. The left half saves your choice.'),choices:[['Eco / Normal',{type:'pmode'}]]},
    {title:tr('Modo de arranque','Bootloader'),note:tr('Para instalar firmware. Mantenla 2 s y la mitad donde está la tecla entra en modo de arranque: aparece NICENANO. También puedes pulsar el reset físico dos veces.','To install firmware. Hold it 2 s and the half with the key enters the bootloader: NICENANO appears. You can also double-tap the physical reset.'),choices:[[tr('Boot al mantener','Boot on hold'),{type:'bootloader'}]]},
    {title:'Reset',note:tr('Reinicia la mitad donde está la tecla, como desconectarla y volver a conectarla. No borra tu configuración ni los emparejamientos.','Restarts the half with the key, like unplugging it and plugging it back in. It does not erase your configuration or pairings.'),choices:[['Reset',{type:'reset'}]]},
    {title:tr('Base macOS / Winux','macOS / Winux base'),note:tr('Cambia la capa base entre macOS y Winux. Dura hasta que el teclado se reinicia: al encender vuelve a macOS.','Switches the base layer between macOS and Winux. It lasts until the keyboard restarts: at power-on it goes back to macOS.'),layout:'eduarbo',choices:[[tr('Alternar','Toggle'),{type:'basetoggle'}]]}],
  mouse:[
    {title:tr('Botones','Buttons'),note:tr('Un clic mientras la tecla está pulsada: sirve para arrastrar.','A click held while the key is down: it works for dragging.'),choices:[[tr('Izquierdo','Left'),{type:'click',button:'left'}],[tr('Derecho','Right'),{type:'click',button:'right'}],[tr('Central','Middle'),{type:'click',button:'middle'}]]},
    {title:tr('Puntero','Pointer'),note:tr('Mueve el puntero mientras la mantienes, cada vez más rápido.','Moves the pointer while you hold it, faster and faster.'),choices:[['↑',{type:'pointer',dir:'up'}],['↓',{type:'pointer',dir:'down'}],['←',{type:'pointer',dir:'left'}],['→',{type:'pointer',dir:'right'}]]},
    {title:tr('Rueda','Scroll'),note:tr('Desplaza mientras la mantienes.','Scrolls while you hold it.'),choices:[['↑',{type:'scroll',dir:'up'}],['↓',{type:'scroll',dir:'down'}],['←',{type:'scroll',dir:'left'}],['→',{type:'scroll',dir:'right'}]]},
    {title:tr('Antes de usarlas','Before using them'),note:tr('Con la primera tecla de ratón el teclado se presenta también como ratón. Si el ordenador no lo reconoce tras instalar, olvida el teclado en Bluetooth y vuelve a emparejarlo.','With the first mouse key, the keyboard also presents itself as a mouse. If the computer does not recognize it after installing, forget the keyboard in Bluetooth and pair it again.'),choices:[]}],
  empty:[
    {title:tr('Nada','Nothing'),note:tr('La tecla no hace nada en esta capa.','The key does nothing on this layer.'),choices:[[tr('Dejar sin acción','Leave without an action'),{type:'none'}]]},
    {title:tr('Heredar','Inherit'),note:tr('Usa lo que tenga esta posición en la capa inferior activa.','Uses whatever this position has on the active layer below.'),choices:[[tr('Heredar de la capa inferior','Inherit from the layer below'),{type:'trans'}]]}]};
// A binding no choice builds (none in the published layouts; an imported or future one could) still opens
// the editor on its family of actions, and a tap-hold on its tap key's group.
const family={et:'modtap',mt:'modtap',lt:'modtap',mo:'layer',tog:'layer',to:'layer',sl:'layer',mkp:'mouse',mmv:'mouse',msc:'mouse',
  caps_word:'typing',sk:'typing',key_repeat:'typing',none:'empty',trans:'empty',kp:'key',ek:'key'};
function tapKey(b){
  const id=b.behavior==='mt'||b.behavior==='lt'?b.args[1]:b.behavior==='kp'?b.args[0]:null;if(id&&actions[id])return actions[id];
  // QMK codes below 0x5000 keep their tap key in the low byte (plain, with modifiers, mod-tap, layer-tap); layer and user codes do not
  const code=Number(b.args[0]);if(!['et','ek'].includes(b.behavior)||!Number.isFinite(code)||code>=0x5000)return null;
  return actionCatalog.find(k=>k.page===7&&!k.mods&&k.usage===(code&0xff))||null;
}
const kindOf=action=>({key:'key',modtap:'modtap',layertap:'modtap',layer:'layer',none:'empty',trans:'empty',capsword:'typing',sticky:'typing',repeat:'typing',click:'mouse',pointer:'mouse',scroll:'mouse'})[action.type]||'system';
const detail=action=>action.target??action.profile??action.to??action.mod??action.button??action.dir??action.control;
const sameAction=(a,b)=>!!a&&a.type===b.type&&detail(a)===detail(b);
// Two actions that are the same in every field.
const canon=a=>JSON.stringify(a,Object.keys(a).sort());
const identical=(a,b)=>!!a&&!!b&&canon(a)===canon(b);
// A tap-hold, and a shortcut with modifiers, can only carry a plain keyboard key.
const plain=key=>key.page===7&&key.usage<224&&!key.mods;
const fold=text=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
// The key under a finger, as the HID usage it sends: the catalog is indexed by it.
const usages={Enter:40,Escape:41,Backspace:42,Tab:43,Space:44,Minus:45,Equal:46,BracketLeft:47,BracketRight:48,Backslash:49,Semicolon:51,Quote:52,Backquote:53,Comma:54,Period:55,Slash:56,CapsLock:57,
  Home:74,PageUp:75,Delete:76,End:77,PageDown:78,ArrowRight:79,ArrowLeft:80,ArrowDown:81,ArrowUp:82,ControlLeft:224,ShiftLeft:225,AltLeft:226,MetaLeft:227,ControlRight:228,ShiftRight:229,AltRight:230,MetaRight:231};
function usageOf(code){
  if(/^Key[A-Z]$/.test(code))return code.charCodeAt(3)-61;
  if(/^Digit\d$/.test(code))return code==='Digit0'?39:29+Number(code[5]);
  const f=/^F(\d+)$/.exec(code);if(f)return Number(f[1])<=12?57+Number(f[1]):91+Number(f[1]);
  return usages[code];
}
const byUsage=new Map(actionCatalog.filter(key=>key.page===7&&!key.mods).map(key=>[key.usage,key.id]));
// Groups in the order people look for keys, not the catalog's.
const order=['Letras','Números','Símbolos','Teclas','Funciones','Modificadores','Multimedia'];
const groups=[...new Set(actionCatalog.map(key=>key.group))].sort((a,b)=>order.indexOf(a)-order.indexOf(b));
// The groups' names are identifiers (data-group, the catalog's `group`): only their label is translated.
const groupLabel=name=>tr(name,{Letras:'Letters','Números':'Numbers','Símbolos':'Symbols',Teclas:'Keys',Funciones:'Function keys',Modificadores:'Modifiers',Multimedia:'Media'}[name]??name);
function button(data,...children){
  const b=document.createElement('button');b.type='button';Object.assign(b.dataset,data);b.append(...children);return b;
}
// A section of a panel: its name, what it does, and one button per choice.
function section(item){
  const box=document.createElement('div'),title=document.createElement('strong'),note=document.createElement('small'),row=document.createElement('div');
  box.className='option';if(item.layout)box.dataset.layout=item.layout;title.textContent=item.title;note.textContent=item.note;row.className='segments';row.setAttribute('role','group');row.setAttribute('aria-label',item.title);
  row.append(...item.choices.map(([label,action])=>{const b=button({option:action.type+(detail(action)===undefined?'':':'+detail(action))},label);b.action=action;b.message=`${item.title}${item.choices.length>1?': '+label:''}`;return b;}));
  box.append(title,note,...(item.choices.length?[row]:[]));return box;
}
// Every action the editor can attach, by the binding it becomes in a layout: an original binding is shown as the
// choice that makes it, and every binding of the three layouts has one (check_binding_parity.cjs). The plainest wins
// (a key alone before a shortcut). Built once per layout.
const known=new Map();
export function editorAction(binding,layout){
  if(!binding)return null;
  if(!known.has(layout)){
    const index=new Map(),add=a=>{const b=customBinding(a,layout),sig=b.behavior+'|'+b.args.join(',');if(!index.has(sig))index.set(sig,a);};
    const plainKeys=actionCatalog.filter(plain),layers=Array.from({length:maxLayers},(_,i)=>i);
    for(const k of actionCatalog){add({type:'key',key:k.id,mods:0});if(!index.has('kp|'+k.id))index.set('kp|'+k.id,{type:'key',key:k.id,mods:0});}
    for(const list of Object.values(sections))for(const item of list)if(!item.layout||item.layout===layout)for(const [,a]of item.choices)add(a);
    for(const l of layers)for(const mode of ['hold','toggle'])add({type:'layer',layer:l,mode});
    const hold=Object.keys(holdMods).filter(mod=>mod!=='SUPER'||layout==='eduarbo');
    for(const k of plainKeys){for(const mod of hold)add({type:'modtap',key:k.id,mod});for(const l of layers)add({type:'layertap',key:k.id,layer:l});}
    // Eduardo's layout toggles its userspace's Caps Word (QK_CAPS_WORD_TOGGLE); the editor's is ZMK's, the same action.
    if(layout==='eduarbo')index.set('ek|'+0x7c73,{type:'capsword'});
    for(let mods=1;mods<16;mods++)for(const k of plainKeys)add({type:'key',key:k.id,mods});
    known.set(layout,index);
  }
  return known.get(layout).get(binding.behavior+'|'+binding.args.join(','))||null;
}
export function createEditor({store,keys,reload,onLayout=()=>{}}){
  // The key being edited, the kind of action in view, and what is chosen but not yet attached to a key.
  let position=null,kind='key',group=groups[0],query='',capturing=false,suggested=null;
  const pending={mods:0,hold:'LSHFT',mode:'hold'};
  $('edit-groups').append(...groups.map(name=>button({group:name},groupLabel(name))));
  const panels={typing:$('edit-typing'),mouse:$('edit-mouse'),system:$('edit-system'),empty:$('edit-empty')};
  for(const [name,panel]of Object.entries(panels))panel.append(...sections[name].map(section));
  const blank=panels.empty.querySelector('[data-option="none"]');
  blank.setAttribute('aria-keyshortcuts','Delete Backspace');blank.title=tr('También con Supr o ⌫ sobre la tecla','Also with Delete or ⌫ on the key');
  const layer=()=>keys.inspect().viewLayer;
  const edits=()=>store.config().bindings;
  const saved=()=>edits().find(e=>e.layer===layer()&&e.position===position)?.action;
  // The saved action, when it is of the kind in view: what the pressed buttons show.
  // What the chosen key does in this layer before any change of yours, as a binding and as the editor's action.
  const original=()=>withLayers(baseProfile(),store.config().layers).layers[layer()].bindings[position];
  const originalAction=()=>editorAction(original(),keymap.id);
  // What the key does now: yours if you changed it, else the original. The editor opens on it and marks it.
  const effective=()=>saved()||originalAction();
  const current=()=>{const a=effective();return a&&kindOf(a)===kind?a:null;};
  const say=(text,error=false)=>{$('custom-status').textContent=text;$('custom-status').classList.toggle('error',error);};
  const press=(nodes,test)=>{for(const node of nodes)node.setAttribute('aria-pressed',String(!!test(node)));};
  function summary(){
    // Keys changed and layers changed both count as changes to the layout.
    const count=edits().length,c=store.config(),layered=JSON.stringify(c.layers)!==JSON.stringify(defaultLayers(c.keymap));
    const parts=[count?`${count} ${count===1?tr('tecla cambiada','key changed'):tr('teclas cambiadas','keys changed')}`:'',layered?tr('capas cambiadas','layers changed'):''].filter(Boolean);
    // the dot the changed keys carry, beside their count
    const mark=document.createElement('span');mark.className='custom-mark';mark.setAttribute('aria-hidden','true');
    $('custom-count').replaceChildren(...(count?[mark]:[]),parts.join(' · '));$('reset-custom').hidden=!parts.length;
  }
  function palette(){
    const words=fold(query),now=current();
    const list=actionCatalog.filter(key=>(kind!=='modtap'||plain(key))&&(words?fold(key.label+' '+key.id).includes(words):key.group===group));
    $('edit-groups').hidden=!!words;
    for(const tab of $('edit-groups').children){
      tab.hidden=kind==='modtap'&&!actionCatalog.some(key=>key.group===tab.dataset.group&&plain(key));
      tab.setAttribute('aria-pressed',String(tab.dataset.group===group));
    }
    // The groups are one row that scrolls sideways: the chosen one is brought into it.
    const row=$('edit-groups'),on=row.querySelector('[aria-pressed=true]');
    if(on&&(on.offsetLeft<row.scrollLeft||on.offsetLeft+on.offsetWidth>row.scrollLeft+row.clientWidth))row.scrollLeft=on.offsetLeft-12;
    if(list.length)$('edit-palette').replaceChildren(...list.map(key=>{const b=button({key:key.id},key.label);b.setAttribute('aria-pressed',String(now?.key===key.id));return b;}));
    else{const none=document.createElement('p');none.className='micro';none.textContent=words?tr('Ninguna tecla coincide.','No key matches.'):tr('Este grupo no sirve para tocar · mantener.','This group does not work for tap · hold.');$('edit-palette').replaceChildren(none);}
    // Media and modifier keys cannot be part of a shortcut with modifiers.
    const chord=!now||plain(actions[now.key]);
    for(const b of $('edit-mods').querySelectorAll('[data-mod]')){b.setAttribute('aria-pressed',String(!!((now?now.mods:pending.mods)&Number(b.dataset.mod))));b.disabled=!chord;}
    holdChoices();
    press($('edit-hold').querySelectorAll('[data-hold]'),b=>b.dataset.hold===(now?held(now):pending.hold));
  }
  // A tap-hold key holds a modifier or a layer (ZMK's &lt, or QMK's LT() on Eduardo's layout).
  const held=a=>a.type==='layertap'?'layer:'+a.layer:a.mod;
  function holdChoices(){
    // Every layout holds a layer (ZMK's &lt, or QMK's LT() in Eduardo's userspace); only his has Super.
    const row=$('edit-hold').querySelector('.segments'),names=layerNames();
    for(const b of [...row.querySelectorAll('[data-hold^="layer:"]')])b.remove();
    row.querySelector('[data-hold="SUPER"]').hidden=keymap.id!=='eduarbo';
    row.append(...names.slice(1).map((name,i)=>button({hold:'layer:'+(i+1)},name)));
  }
  function tapHold(key,hold){
    const label=hold.startsWith('layer:')?tr('capa ','layer ')+layerNames()[Number(hold.slice(6))]:holdLabels[hold];
    const action=hold.startsWith('layer:')?{type:'layertap',key,layer:Number(hold.slice(6))}:{type:'modtap',key,mod:hold};
    return commit(action,tr(`Tocar ${actions[key].label}, mantener ${label}.`,`Tap ${actions[key].label}, hold ${label}.`));
  }
  function render(){
    if(position===null)return;
    const a=saved(),now=current(),names=layerNames(),base=original(),was=legend(base,layer()),shown=effective();
    const text=l=>[l.tap,l.hold&&tr('mantener ','hold ')+l.hold].filter(Boolean).join(' · ')||tr('sin función','no function');
    $('edit-position').textContent=`${keymap.keys[position].side==='left'?tr('Izquierda','Left'):tr('Derecha','Right')} · ${keys.labelAt(position)?.tap||tr('tecla ','key ')+(position+1)}`;
    $('edit-current').textContent=`${tr('Capa','Layer')} ${names[layer()]}${a?' · original: '+text(was):shown?'':tr(' · ahora: ',' · now: ')+text(was)}`;
    $('restore-key').hidden=!a;
    press($('edit-kind').children,b=>b.dataset.kind===kind);
    $('edit-keys').hidden=!['key','modtap'].includes(kind);$('edit-mods').hidden=kind!=='key';$('edit-hold').hidden=kind!=='modtap';
    $('edit-layer').hidden=kind!=='layer';for(const [name,panel]of Object.entries(panels))panel.hidden=kind!==name;
    for(const box of $('key-editor').querySelectorAll('.option[data-layout]'))box.hidden=box.dataset.layout!==keymap.id;
    if(!$('edit-keys').hidden)palette();
    $('edit-target-layer').replaceChildren(...names.slice(1).map((name,i)=>{const b=button({targetLayer:i+1},name);b.setAttribute('aria-pressed',String(now?.layer===i+1));return b;}));
    press($('edit-layer-mode').children,b=>b.dataset.layerMode===(now?now.mode:pending.mode));
    for(const panel of Object.values(panels))for(const b of panel.querySelectorAll('[data-option]')){
      b.setAttribute('aria-pressed',String(sameAction(shown,b.action)));b.dataset.suggested=String(!!suggested&&sameAction(suggested,b.action));
    }
  }
  function open(next){
    position=next;$('key-editor').hidden=next===null;summary();capture(false);
    if(next===null)return;
    const a=effective(),base=original(),tap=a?.key?actions[a.key]:a?null:tapKey(base);
    kind=suggested?kindOf(suggested):a?kindOf(a):family[base.behavior]||'system';
    if(tap)group=tap.group;
    Object.assign(pending,{mods:0,hold:'LSHFT',mode:'hold'});query=$('edit-search').value='';say('');render();reveal();
    if(suggested){
      const option=[...$('key-editor').querySelectorAll('[data-option]')].find(b=>sameAction(b.action,suggested));
      commit(suggested,`${tr('Asignada','Assigned')}: ${option?.message||tr('la acción elegida','the chosen action')}.`).then(reveal);
    }
  }
  // Opening a key shows its marked choice, not just its tab: the editor scrolls itself, never the page under the
  // map, unless it has no scroll of its own (beside the map on a wide screen); what the Listo bar covers is not in view.
  function reveal(){
    const editor=$('key-editor');editor.style.maxHeight='';editor.scrollTop=0;
    // Every marked part of the action: the key or option, its modifiers, what a tap-hold holds, the layer and its mode.
    const marks=[...editor.querySelectorAll('#edit-palette [aria-pressed="true"],#edit-mods [aria-pressed="true"],#edit-hold [aria-pressed="true"],#edit-target-layer [aria-pressed="true"],#edit-layer-mode [aria-pressed="true"],.edit-panel [data-option][aria-pressed="true"]')].filter(el=>el.getClientRects().length);
    if(!marks.length)return;
    const rects=marks.map(el=>el.getBoundingClientRect()),first=marks[rects.reduce((a,r,i)=>r.top<rects[a].top?i:a,0)],last=marks[rects.reduce((a,r,i)=>r.bottom>rects[a].bottom?i:a,0)];
    const done=editor.querySelector(':scope > .done-bar');
    if(editor.scrollHeight<=editor.clientHeight+1||getComputedStyle(editor).overflowY==='visible'){
      // Whatever scrolls instead, the Listo bar stays over its bottom edge. The lowest mark comes above it, then the
      // first comes back only if both do not fit ('nearest' moves nothing for a mark already in view).
      last.style.scrollMarginBottom=(done?done.offsetHeight+8:0)+'px';last.scrollIntoView({block:'nearest'});last.style.scrollMarginBottom='';
      first.scrollIntoView({block:'nearest'});return;
    }
    // A sticky bar covers the editor's bottom; a fixed one (phones) the screen's, which the page keeps clear of the
    // editor as it scrolls to it (scroll-padding-bottom), so it does not count here.
    const covered=done&&getComputedStyle(done).position==='sticky'?done.offsetHeight:0;
    const box=editor.getBoundingClientRect();let room=editor.clientHeight-covered;
    const top=Math.min(...rects.map(r=>r.top))-box.top,bottom=Math.max(...rects.map(r=>r.bottom))-box.top;
    const span=bottom-top,slack=Math.min(...rects.map(r=>r.height));
    // On a phone the editor leaves a strip of the map above it. Only when its marks need the room does it grow into
    // that strip, up to what the page shows between its top and the fixed bar (its scroll paddings), until next open.
    if(done&&getComputedStyle(done).position==='fixed'&&span+16>room){
      const page=getComputedStyle(document.documentElement);
      const free=Math.floor(innerHeight-parseFloat(page.scrollPaddingTop)-parseFloat(page.scrollPaddingBottom));
      const grown=Math.min(free,editor.offsetHeight+span+16-room);
      if(grown>editor.offsetHeight){editor.style.maxHeight=grown+'px';room=editor.clientHeight;}
    }
    // Centre the marks when they fit together, or overflow by less than a mark (each end then loses under half of
    // one); else start from the first.
    if(bottom>room)editor.scrollTop=Math.round(span-room<slack?top-(room-span)/2:top-8);
  }
  // Attach an action to the key, or with null give it back its original one. The map shows it at once.
  async function commit(next,message){
    // choosing what the key already did in the original is giving it back: no change, no dot
    if(identical(next,originalAction()))next=null;
    const bindings=edits().filter(e=>e.layer!==layer()||e.position!==position);
    if(next)bindings.push({layer:layer(),position,action:next});
    try{store.setLayout({bindings});await reload();suggested=null;render();say(message);}
    catch(error){render();say(error.message,true);}
  }
  function pick(id){
    const key=actions[id];
    // A key found by searching or by pressing it is shown afterwards in its own group.
    query=$('edit-search').value='';group=key.group;
    if(kind==='modtap')return tapHold(id,current()?held(current()):pending.hold);
    const mods=plain(key)?(current()?current().mods:pending.mods):0;
    return commit({type:'key',key:id,mods},`${tr('Asignada','Assigned')}: ${['Ctrl','Shift','Alt','⌘'].filter((_,i)=>mods&(1<<i)).concat(key.label).join(' + ')}.`);
  }
  function capture(on){
    capturing=on;$('edit-capture').setAttribute('aria-pressed',String(on));
    $('edit-capture').textContent=on?tr('Pulsa la tecla…','Press the key…'):tr('Pulsarla en mi teclado','Press it on my keyboard');
  }
  const chosen=(event,name)=>event.target.closest(`[data-${name}]`);
  $('edit-kind').addEventListener('click',event=>{const b=chosen(event,'kind');if(!b)return;kind=b.dataset.kind;say('');render();onLayout(position);});
  $('edit-groups').addEventListener('click',event=>{const b=chosen(event,'group');if(!b)return;group=b.dataset.group;palette();});
  $('edit-palette').addEventListener('click',event=>{const b=chosen(event,'key');if(b)pick(b.dataset.key);});
  $('edit-search').addEventListener('input',()=>{query=$('edit-search').value;palette();});
  $('edit-search').addEventListener('keydown',event=>{
    if(event.key!=='Enter')return;event.preventDefault();
    const first=$('edit-palette').querySelector('[data-key]');if(first&&fold(query))pick(first.dataset.key);
  });
  $('edit-mods').addEventListener('click',event=>{
    const b=chosen(event,'mod');if(!b)return;const now=current(),mods=(now?now.mods:pending.mods)^Number(b.dataset.mod);
    if(now)commit({...now,mods},tr('Atajo actualizado.','Shortcut updated.'));else{pending.mods=mods;palette();say(tr('Ahora elige la tecla del atajo.','Now choose the key for the shortcut.'));}
  });
  $('edit-hold').addEventListener('click',event=>{
    const b=chosen(event,'hold');if(!b)return;const now=current();
    if(now)tapHold(now.key,b.dataset.hold);else{pending.hold=b.dataset.hold;palette();say(tr('Ahora elige la tecla del toque.','Now choose the key to tap.'));}
  });
  $('edit-target-layer').addEventListener('click',event=>{
    const b=chosen(event,'target-layer');if(!b)return;const mode=current()?.mode||pending.mode;
    commit({type:'layer',layer:Number(b.dataset.targetLayer),mode},tr(`${mode==='hold'?'Mantiene':'Alterna'} la capa ${b.textContent}.`,`${mode==='hold'?'Holds':'Toggles'} layer ${b.textContent}.`));
  });
  $('edit-layer-mode').addEventListener('click',event=>{
    const b=chosen(event,'layer-mode');if(!b)return;const now=current();
    if(now)commit({...now,mode:b.dataset.layerMode},tr('Modo de capa actualizado.','Layer mode updated.'));else{pending.mode=b.dataset.layerMode;render();say(tr('Ahora elige la capa.','Now choose the layer.'));}
  });
  for(const panel of Object.values(panels))panel.addEventListener('click',event=>{
    const b=chosen(event,'option');if(b)commit(b.action,`${tr('Asignada','Assigned')}: ${b.message}.`);
  });
  $('restore-key').addEventListener('click',()=>commit(null,tr('Vuelve a su función original.','Back to its original function.')));
  // In one step, from any kind of action: a key blank in the original just goes back to it, so it carries no dot.
  function clear(){kind='empty';commit(original().behavior==='none'?null:{type:'none'},tr('En blanco: no hace nada en esta capa.','Blank: it does nothing on this layer.'));}
  // Supr or ⌫ on the chosen key; with nothing focused (Safari does not focus a clicked button), only when the last
  // click was on the map or the editor and one of them is in view. Held, it acts once.
  let pointedHere=false;
  document.addEventListener('pointerdown',event=>{pointedHere=!!event.target.closest?.('#typing,#key-editor');},true);
  const inView=el=>{const r=el?.getBoundingClientRect();return !!r&&r.height>0&&r.bottom>0&&r.top<innerHeight;};
  document.addEventListener('keydown',event=>{
    if(position===null||capturing||!['Delete','Backspace'].includes(event.key)||document.querySelector('dialog[open]'))return;
    const on=event.target.closest?.('#keymap-board [data-position]');
    if(on?Number(on.dataset.position)!==position:event.target!==document.body||!pointedHere||!(inView($('typing'))||inView($('key-editor'))))return;
    event.preventDefault();if(!event.repeat)clear();
  });
  // × and Listo close the editor (every choice is already saved) and give the focus back to its key.
  function close(){const at=position;suggested=null;keys.select(null);document.querySelector(`#keymap-board [data-position="${at}"]`)?.focus({preventScroll:true});}
  $('edit-close').addEventListener('click',close);$('edit-done').addEventListener('click',close);
  // The next key pressed on the keyboard in use is the one chosen. Pressing anywhere else cancels.
  $('edit-capture').addEventListener('click',()=>{capture(!capturing);if(capturing)say('');});
  document.addEventListener('pointerdown',event=>{if(capturing&&event.target!==$('edit-capture'))capture(false);});
  document.addEventListener('keydown',event=>{
    if(!capturing||position===null)return;
    event.preventDefault();event.stopPropagation();if(event.repeat)return;
    const id=byUsage.get(usageOf(event.code));
    if(!id)return say(tr('Esa tecla no está en el catálogo: elígela en la paleta.','That key is not in the catalog: choose it in the palette.'),true);
    if(kind==='modtap'&&!plain(actions[id]))return say(tr('Tocar · mantener necesita una tecla simple.','Tap · hold needs a plain key.'),true);
    capture(false);pick(id);
  },true);
  // Escape closes the editor from anywhere, except while it is emptying the search box or a dialog is open over it.
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&position!==null&&!capturing&&!document.querySelector('dialog[open]')&&!(event.target===$('edit-search')&&query)){event.preventDefault();close();}});
  $('reset-custom').addEventListener('click',async()=>{
    if(!armed($('reset-custom'),tr('Pulsa otra vez para restaurar las teclas y las capas','Press again to restore the keys and layers')))return;
    store.setLayout({bindings:[],layers:defaultLayers(store.config().keymap),away:[]});keys.showLayer(0);await reload();keys.select(null);
  });
  // From another step: the next key chosen opens on that action, marked, one press from assigned.
  // The key chosen next takes it: whatever key was selected before is let go, and the map says what to do.
  function prepare(action,hint,targetLayer=null){
    keys.select(null);suggested=action;keys.setMode('edit');if(targetLayer!==null)keys.showLayer(targetLayer);
    $('key-action').textContent=hint;$('keys').scrollIntoView({block:'start',behavior:'instant'});
  }
  return {open,summary,prepare};
}
