// SPDX-License-Identifier: GPL-3.0-or-later
import {KeySimulation,keymap,scenarios,browserBinding,selectKeymap,profiles,toCore} from './keymap.js';
import {EduardoSimulation,loadEduardo} from './eduarbo.js';
import {keyLabels,keyButton,paintKey,layerName} from './legend.js';
export function createDemo({getModel,redraw,history,labels,onPress=()=>{},onActivity=()=>{},isActive=()=>true,onProfile=()=>{},getCustomization=()=>null,onTheme=()=>{},onToss=()=>{},initialProfile='eduarbo'}){
  const $=id=>document.getElementById(id);let catalog=scenarios(),eduardoModule=null,profileLoading=null;
  let sim,running=false,ready=false,index=0,remaining=0,virtualTime=0,last=performance.now(),mode='scenario';
  let selected='all',steps=catalog.all.steps,caption='Preparando el recorrido…',lastSnapshot;
  const value=(id,v)=>{const e=$(id);if(e.type==='checkbox')e.checked=!!v;else e.value=v;};
  const profileStates=['connected','bonded','bonded','open','open'];
  function bluetoothProfile(p){value('profile',p);value('connection',profileStates[p]);}
  function sync(snapshot){
    const before=new Set(lastSnapshot?.pressed||[]);
    const added=snapshot.pressed.filter(i=>!before.has(i));
    if(added.length)onPress(added.map(i=>({...keymap.keys[i],position:i,core:toCore(i),count:keymap.keys.length})));
    lastSnapshot=snapshot;value('layer',snapshot.layer);
    getModel()?.setKeys(snapshot.pressed.map(i=>keymap.keys[i]));
    const action=snapshot.action.replace(/\b[LR](CTRL|SHFT|ALT|GUI)\b/g,(_,mod)=>({CTRL:'Ctrl',SHFT:'Shift',ALT:'Alt',GUI:'⌘'}[mod]));
    $('key-action').textContent=snapshot.pressed.length||snapshot.modifiers.length?action:'Sin teclas pulsadas';
    $('layer-badge').textContent=layerName(snapshot);
    document.querySelectorAll('[data-layer-key]').forEach(b=>b.setAttribute('aria-pressed',String(snapshot.pressed.includes(browserBinding(b.dataset.layerKey)?.position))));
    renderMap(snapshot);
    $('volume-badge').hidden=snapshot.volume===50;
    $('volume-badge').textContent=`Volumen ${snapshot.volume}%`;
    const event=snapshot.event;
    if(event){
      if(event.type==='BT_SEL')bluetoothProfile(event.profile);
      if(event.type==='BT_CLR'){profileStates[Number($('profile').value)]='open';value('connection','open');}
      if(event.type==='OUT_USB')value('output',0);
      if(event.type==='OUT_BLE')value('output',1);
      if(event.type==='theme')onTheme(event.target);
      if(event.type==='toss')onToss();
      if(event.type==='power'){caption=`Apagar · simulado: en el teclado se apaga la mitad ${event.half==='right'?'derecha':'izquierda'}`;$('demo-caption').textContent=caption;}
      if(event.type==='bootloader'||event.type==='sys_reset'){
        caption=(event.type==='bootloader'?'Solicitud de bootloader':'Solicitud de reinicio')+' · simulada; no se ejecuta sobre un dispositivo';
        $('demo-caption').textContent=caption;
      }
    }
    labels();redraw();
  }
  sim=new KeySimulation(sync);
  function renderMap(snapshot){
    const board=$('keymap-board');if(!board)return;
    if(board.children.length!==36)board.replaceChildren(...Array.from({length:36},(_,i)=>keyButton(i)));
    const labels=keyLabels(sim,snapshot);
    for(const [i,button]of [...board.children].entries())paintKey(button,labels[i],snapshot.pressed.includes(i));
    $('keymap-layer').textContent=layerName(snapshot);
    $('keymap-mode').textContent=snapshot.capsWord?'Caps Word':snapshot.oneshot?'Modificador preparado':'';
  }
  function controls(){
    $('play-demo').textContent=running?'Pausar':'Reproducir';$('play-demo').setAttribute('aria-pressed',String(running));
    document.body.dataset.input=mode;
    $('animate').checked=running;$('demo-progress').value=steps.length?index/steps.length*100:0;
    $('demo-position').textContent=`${Math.min(index,steps.length)} / ${steps.length}`;
  }
  function baseline(){
    sim.reset();history.splice(0,10,...Array(10).fill(0));
    for(const [id,v] of Object.entries({'output':1,'profile':0,'connection':'connected','layer':0,
      'left-battery':76,'right-battery':76,'left-usb':false,'right-usb':false,'link':1,'art':1,'wpm':0}))value(id,v);
    profileStates.splice(0,5,'connected','bonded','bonded','open','open');labels();
  }
  function restart(play=true){
    baseline();steps=catalog[selected].steps;index=0;remaining=0;virtualTime=0;mode='scenario';
    running=play&&ready;caption=catalog[selected].title;$('demo-caption').textContent=caption;controls();redraw();
  }
  function execute(step){
    if(step.type==='down')sim.down(step.key,virtualTime);
    else if(step.type==='up')sim.up(step.key,virtualTime);
    else if(step.type==='caption'||step.type==='section'){caption=step.text;$('demo-caption').textContent=caption;}
    else if(step.type==='external'){for(const [id,v] of Object.entries(step.values))value(id,v);caption=step.text;$('demo-caption').textContent=caption;labels();redraw();}
    else if(step.type==='wait')remaining=step.ms;
    controls();
  }
  function finish(){restart(true);}
  function advance(ms){
    let budget=ms;
    while(budget>=0&&running){
      if(remaining>0){const elapsed=Math.min(budget,remaining);remaining-=elapsed;budget-=elapsed;virtualTime+=elapsed;sim.advance(virtualTime);if(remaining>0||budget<=0)break;}
      if(index>=steps.length){finish();break;}
      execute(steps[index++]);
    }
  }
  function pause(){running=false;controls();}
  function play(){if(mode!=='scenario'){releaseTyping();restart(false);}if(index>=steps.length)restart(false);mode='scenario';running=ready;last=performance.now();controls();}
  function step(){
    if(mode!=='scenario'){releaseTyping();restart(false);}pause();mode='scenario';if(index>=steps.length){restart(false);}
    if(remaining){virtualTime+=remaining;sim.advance(virtualTime);remaining=0;}
    while(index<steps.length){const s=steps[index++];execute(s);if(s.type==='wait'){virtualTime+=remaining;sim.advance(virtualTime);remaining=0;}else if(['down','up','external'].includes(s.type))break;}
    controls();
  }
  function manual(id){
    const e=$(id),v=e.type==='checkbox'?e.checked:e.value;
    const retainedLayer=mode==='manual'?Number($('layer').value):null;
    pause();sim.releaseAll(virtualTime);
    if(retainedLayer!==null&&id!=='layer'){sim.manualLayer=retainedLayer;sim.changed();}
    value(id,v);mode='manual';
    if(id==='layer'){sim.manualLayer=Number(v);sim.changed();}
    if(id==='connection')profileStates[Number($('profile').value)]=v;
    if(id==='profile')value('connection',profileStates[Number(v)]);
    caption='Control manual';$('demo-caption').textContent=caption;controls();
  }
  function refreshScenarios(){$('scenario').replaceChildren(...['all',...Object.keys(catalog).filter(k=>k!=='all')].map(id=>{const o=document.createElement('option');o.value=id;o.textContent=catalog[id].title;return o;}));}
  refreshScenarios();
  $('scenario').addEventListener('change',()=>{selected=$('scenario').value;restart(running);});
  $('play-demo').addEventListener('click',()=>running?pause():play());
  $('step-demo').addEventListener('click',step);
  $('restart-demo').addEventListener('click',()=>restart(true));
  $('animate').addEventListener('change',()=>$('animate').checked?play():pause());
  // Suspend virtual time while the page is hidden, preserving the selected step.
  function frame(now){const dt=Math.min(100,now-last);last=now;if(mode==='typing'&&!document.hidden&&isActive())sim.advance(now);if(running&&!document.hidden&&isActive())advance(dt*Number($('demo-speed').value));requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
  setInterval(()=>{
    if(document.hidden||!isActive())return;
    if(mode==='manual'){history.shift();history.push(Number($('wpm').value));labels();redraw();return;}
    if(!running&&mode!=='typing')return;
    const sample=sim.tickWpm();value('wpm',sample.value);
    if(sample.changed){history.shift();history.push(sample.value);labels();redraw();}
  },1000);
  const heldCodes=new Map();
  function startTyping(){
    if(mode==='typing')return;
    pause();sim.releaseAll(virtualTime);if(mode!=='manual')sim.manualLayer=0;mode='typing';
    caption='Teclas en vivo';$('demo-caption').textContent=caption;controls();
  }
  function input(code,down){
    const binding=down?browserBinding(code):heldCodes.get(code);if(!binding)return false;
    if(down){if(heldCodes.has(code))return true;startTyping();if(binding.modifier)onActivity();heldCodes.set(code,binding);}
    else heldCodes.delete(code);
    if(binding.modifier)sim.directModifier(binding.modifier,down);
    else if(down)sim.down(binding.position,performance.now());else sim.up(binding.position,performance.now());
    return true;
  }
  function releaseTyping(){heldCodes.clear();if(mode==='typing')sim.releaseAll(performance.now());}
  function typedKey(e,down){
    if(e.isComposing||e.code==='Tab')return;
    // Captured keys are probes; never keep text or execute page shortcuts.
    if(input(e.code,down))e.preventDefault();
    if(!down&&e.key==='Meta')releaseTyping(); // macOS can omit keyup during Command chords.
  }
  $('typing').addEventListener('keydown',e=>typedKey(e,true));$('typing').addEventListener('keyup',e=>typedKey(e,false));
  $('typing').addEventListener('focus',()=>{startTyping();$('typing-status').textContent='Escuchando tus teclas';});
  $('typing').addEventListener('blur',()=>{releaseTyping();$('typing-status').textContent='Haz clic y prueba tus teclas';});
  window.addEventListener('blur',releaseTyping);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseTyping();});
  function bindThumbs(){for(const button of document.querySelectorAll('[data-layer-key]')){
    const code=button.dataset.layerKey;
    button.addEventListener('pointerdown',e=>{e.preventDefault();$('typing').focus();button.setPointerCapture(e.pointerId);input(code,true);});
    for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,()=>input(code,false));
    button.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();input(code,true);}});
    button.addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();input(code,false);}});
    button.addEventListener('blur',()=>input(code,false));
  }}
  bindThumbs();
  const board=$('keymap-board');
  board?.addEventListener('pointerdown',event=>{const b=event.target.closest('[data-position]');if(!b)return;event.preventDefault();$('typing').focus();b.setPointerCapture(event.pointerId);startTyping();sim.down(Number(b.dataset.position),performance.now());});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])board?.addEventListener(type,event=>{const b=event.target.closest('[data-position]');if(b)sim.up(Number(b.dataset.position),performance.now());});
  board?.addEventListener('keydown',event=>{const b=event.target.closest('[data-position]');if(b&&['Space','Enter'].includes(event.code)){event.preventDefault();startTyping();sim.down(Number(b.dataset.position),performance.now());}});
  board?.addEventListener('keyup',event=>{const b=event.target.closest('[data-position]');if(b&&['Space','Enter'].includes(event.code)){event.preventDefault();sim.up(Number(b.dataset.position),performance.now());}});
  board?.addEventListener('focusout',event=>{const b=event.target.closest('[data-position]');if(b)sim.up(Number(b.dataset.position),performance.now());});
  async function loadProfile(id){
    if(!profiles[id])id='classic';
    pause();releaseTyping();const wasReady=ready;ready=false;
    $('keymap-profile').disabled=true;
    try{
      if(id==='eduarbo'&&!eduardoModule)eduardoModule=await loadEduardo();
      selectKeymap(id,getCustomization(id));$('keymap-profile').value=id;
      $('layer').replaceChildren(...keymap.layers.map((l,i)=>new Option(l.title||(id==='eduarbo'?l.name:['Base','Números','Símbolos','Ajustes'][i])||'Capa '+i,i)));
      const edu=id==='eduarbo',thumbs=edu?['Esc · Super','Espacio · Shift','Enter · ⌘','Enter · ⌘','Tab · Símbolos','F16 · Ctrl']:['Números','Símbolos'];
      $('thumb-controls').replaceChildren(...thumbs.map((name,i)=>{const b=document.createElement('button');b.type='button';b.dataset.layerKey='Digit'+(i+1);b.setAttribute('aria-pressed','false');const k=document.createElement('kbd');k.textContent=i+1;b.append(k,document.createTextNode(' '+name));return b;}));bindThumbs();
      $('typing-help').querySelector('summary').textContent=edu?'1–6: tus pulgares · Ayuda de teclas':'Ajustes: 2 → 1 · Ayuda de teclas';
      $('typing-help').querySelector('p').textContent=edu?'Mantén 1 para Super, 5 para Símbolos; 1 + 5 para Hyper; 1 + 6 para funciones. Las letras son posiciones físicas QWERTY. Shift, Ctrl, Alt y ⌘ responden directamente. Tab sale.':'Mantén 1 o 2 y pulsa letras. Ajustes: 2 y luego 1. Las letras son posiciones físicas QWERTY. Shift, Ctrl, Alt y ⌘ responden directamente. Tab sale.';
      $('keymap-description').textContent=edu?'Tu QMK: navegación H/J/K/L, números a la izquierda y atajos en los pulgares.':id==='colemak-dh'?'Letras Colemak-DH para matriz; conserva las cuatro capas y los pulgares de Flan.':'QWERTY sencillo: Base, Números, Símbolos y Ajustes.';
      sim=edu?new EduardoSimulation(eduardoModule,keymap,sync):new KeySimulation(sync);
      catalog=scenarios();selected='all';refreshScenarios();ready=wasReady;restart(wasReady);
      const url=new URL(location.href);url.searchParams.set('keymap',id);window.history.replaceState(null,'',url);onProfile(id);
    }finally{$('keymap-profile').disabled=false;}
  }
  $('keymap-profile').addEventListener('change',()=>{profileLoading=loadProfile($('keymap-profile').value).catch(error=>{$('demo-caption').textContent='No se pudo cargar el perfil. '+error.message;throw error;});});
  const api={pause,manual,step,restart,profileStates,selectProfile:loadProfile,profile:()=>keymap,
    manualLayer(layer){$('layer').value=layer;manual('layer');},
    syncModel(){getModel()?.setKeys((lastSnapshot?.pressed||[]).map(i=>keymap.keys[i]));},
    async ready(){await profileLoading;ready=true;restart(!matchMedia('(prefers-reduced-motion: reduce)').matches);},
    inspect(){return {running,index,remaining,selected,mode,caption,...lastSnapshot,keys:getModel()?.keyState()||[],keymap:keymap.id,keymapHash:keymap.source_sha256,keymapMemoryBytes:eduardoModule?.HEAPU8.byteLength||0};}};
  profileLoading=loadProfile(new URLSearchParams(location.search).get('keymap')||initialProfile);
  window.flanDemo=api;controls();return api;
}
