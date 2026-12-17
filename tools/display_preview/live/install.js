// SPDX-License-Identifier: GPL-3.0-or-later
// One half at a time, in the order its owner chooses. The bootloader cannot tell left from right,
// so each copy is confirmed. A half reaches its bootloader with its own Boot key or the reset button.
// Every copy ends in one stated outcome: installed, still in its bootloader, or interrupted.
import {normalizeConfig,withLayers,layerLabel} from './customize.js';
import {keymap,sizedProfile} from './keymap.js';
import {legend,layerNames} from './legend.js';
import {tr,language} from './i18n.js';
const halfName={left:tr('izquierda','left'),right:tr('derecha','right')};
// The local service (firmware_jobs.py, serve.py, flash_device.py) answers in Spanish. An English page says each
// of its messages in English by its exact text, or shows it as it came; a build's stage goes by its code
// (firmware.js). check_service_messages.py fails when a message of the service is missing here.
const serviceMessages={
  'Compilación local disponible':'Local build available',
  'El servidor necesita el entorno local de compilación':'The server needs the local build environment',
  'Los archivos o las fuentes cambiaron. Genera de nuevo.':'The files or the sources changed. Build again.',
  'El servidor se está cerrando':'The server is shutting down',
  'Hay otra compilación en curso. Espera a que termine.':'Another build is in progress. Wait for it to finish.',
  'Falta espacio local para compilar':'Not enough local space to build',
  '. Puedes volver a generar.':'. You can build again.',
  'No se pudo completar el acceso a la unidad. Comprueba el teclado antes de reintentar.':'The drive could not be fully accessed. Check the keyboard before trying again.',
  'Configuración no válida':'Invalid configuration',
  'Vuelve a abrir el instalador local.':'Open the local installer again.',
  'Selecciona la mitad que conectaste.':'Choose the half you connected.',
  'Conecta solo un nice!nano en modo de arranque y vuelve a detectar.':'Connect only one nice!nano in its bootloader and detect again.',
  'Solicitud de instalación no válida.':'Invalid installation request.',
  'La preparación caducó. Detecta el controlador de nuevo.':'The preparation expired. Detect the controller again.',
  'El firmware cambió. Genera de nuevo.':'The firmware changed. Build again.',
  'El archivo cambió.':'The file changed.',
  'El firmware ocupa más de lo que admite el controlador.':'The firmware is larger than the controller accepts.',
  'El controlador cambió o se desconectó.':'The controller changed or was disconnected.',
  'La unidad cambió.':'The drive changed.',
  'Pulsa dos veces seguidas el reset de esta mitad antes de volver a copiar.':'Press this half’s reset twice in a row before copying again.',
  'El controlador recibió el firmware y se reinició.':'The controller received the firmware and restarted.',
  'La copia terminó, pero el controlador sigue en modo de arranque.':'The copy finished, but the controller is still in its bootloader.',
  'La copia se interrumpió antes de terminar.':'The copy was interrupted before it finished.'
};
export const serviceText=(text,otherwise=text)=>language()==='es'||typeof text!=='string'?text:Object.hasOwn(serviceMessages,text)?serviceMessages[text]:otherwise;
// The keys that put each half in its bootloader once this configuration is installed.
export function bootKeys(config){
  const found={left:[],right:[]};
  // The layout's layers as the configuration keeps them: one that was removed has no Boot key left.
  const layout=sizedProfile(config.keymap,config.keyboard);
  withLayers(layout,config.layers).layers.forEach((layer,index)=>layer.bindings.forEach((binding,position)=>{
    const edit=config.bindings.find(e=>e.layer===index&&e.position===position);
    if(edit?edit.action.type==='bootloader':binding.behavior==='bth')found[layout.keys[position].side].push({layer:index,position});
  }));
  return found;
}
// A receipt as the local service writes it. Ones from before it watched the restart said 'copied',
// or 'uncertain' when macOS reported an error on the block that made the controller restart.
function outcome(receipt){
  if(!receipt||['installed','unconfirmed','interrupted'].includes(receipt.stage))return receipt||null;
  const whole=receipt.stage==='copied'||receipt.bytes_expected-receipt.bytes_sent<=16384;
  return {...receipt,stage:whole?'installed':'interrupted',started:null,drive_gone:true,earlier:true};
}
export function createInstaller({getJob,getConfig,assignBoot=()=>{}}){
  const $=id=>document.getElementById(id),steps=[...document.querySelectorAll('[data-install-step]')];
  let side='left',build=null,device=null,token=null,busy=false,searching=false,poll=null,runs=0,session={};
  // Per half, for this visit only: a request that failed, and the choice to install it again.
  const failure={},again={};
  const matches=()=>{const job=getJob();return job?.stage==='ready'&&JSON.stringify(normalizeConfig(job.configuration))===JSON.stringify(normalizeConfig(getConfig()));};
  async function request(path,data){
    const response=await fetch('/api/flash'+path,{method:data?'POST':'GET',headers:data?{'Content-Type':'application/json','X-Flan-Token':token}:{},body:data?JSON.stringify(data):undefined});
    let value;try{value=await response.json();}catch{throw Error(tr('El servicio local no está disponible. Abre Iniciar Flan.command y vuelve a detectar.','The local service is not available. Open Iniciar Flan.command and detect again.'));}
    if(!response.ok)throw Error(serviceText(value.error)||tr('No se pudo acceder al controlador.','The controller could not be reached.'));
    return value;
  }
  function save(){if(build)try{localStorage.setItem('flan.install.'+build,JSON.stringify(session));}catch{}}
  function close(){clearTimeout(poll);poll=null;}
  function restoreCheck(){
    const done=!!session.ownerCheck;
    document.querySelectorAll('[data-hardware-check]').forEach(e=>e.checked=done);$('finish-install').disabled=!done;
    $('hardware-result').textContent=done?tr('Ya registraste tu comprobación para estos archivos en este navegador.','You already recorded your check for these files in this browser.'):'';
    $('hardware-key').textContent=tr('Se muestra solo la última tecla; no se guarda texto.','Only the last key is shown; no text is kept.');
  }
  const result=half=>outcome(session[half+'Receipt']);
  const installed=half=>result(half)?.stage==='installed';
  // What the selected half shows: a copy in flight, how the last one ended, or the controls to start one.
  const view=()=>busy?'busy':failure[side]?'failed':again[side]||!result(side)?'ready':installed(side)?'done':'failed';
  // The suggested order is right, left, test; any of the three can be chosen at any time.
  const pendingStep=()=>['left','right'].find(half=>!installed(half))||'test';
  function select(next){
    side=next;device=null;delete failure[side];delete again[side];$('install-confirm').checked=false;$('device-status').textContent='';
    changed();if(side==='test'){close();runs++;}else detect();
  }
  // What this configuration leaves on the half, so its next update needs no reset button.
  function boot(){
    const config=getConfig(),found=bootKeys(config)[side],names=layerNames().map(name=>layerLabel(name));
    const label=k=>`${names[k.layer]} · ${legend(sizedProfile(config.keymap,config.keyboard).layers[0].bindings[k.position],0).tap||tr('tecla ','key ')+(k.position+1)}`;
    $('install-boot-text').textContent=found.length?tr(`Con esta configuración, su tecla Boot queda en ${found.map(label).join(', ')}.`,`With this configuration, its Boot key is on ${found.map(label).join(', ')}.`)
      :tr(`Esta configuración no deja tecla Boot en la ${halfName[side]}: su próxima instalación necesitará el botón de reset.`,`This configuration leaves no Boot key on the ${halfName[side]} half: its next installation will need the reset button.`);
    $('add-boot-key').hidden=!!found.length||config.keymap==='eduarbo';
  }
  // The outcome says what happened, whether the half can be unplugged, and what comes next.
  function report(state){
    const name=halfName[side],title=name[0].toUpperCase()+name.slice(1),receipt=result(side),kb=bytes=>Math.round(bytes/1024);
    let heading='',detail='';
    if(state==='busy'){
      heading=tr(`Copiando a la ${name}…`,`Copying to the ${name} half…`);
      detail=tr('No la desconectes ni cierres esta página. Son unos segundos: al recibir el firmware completo, el controlador se reinicia solo.','Do not unplug it or close this page. It takes a few seconds: once it has the whole firmware, the controller restarts on its own.');
    }else if(state==='done'){
      heading=tr(`${title} instalada`,`${title} half installed`);
      detail=receipt.earlier?tr('Recibió el firmware. Ya puedes desconectarla; su pantalla debe mostrar el diseño.','It received the firmware. You can unplug it now; its display should show the design.')
        :receipt.started?tr(`Recibió el firmware completo, se reinició sola y el equipo ya la ve por USB como el teclado «${getConfig().settings.name}». Ya puedes desconectarla.`,`It received the whole firmware, restarted on its own and the computer already sees it over USB as the keyboard “${getConfig().settings.name}”. You can unplug it now.`)
        :side==='left'?tr('Recibió el firmware completo y se reinició sola, pero el equipo no la ha visto aún como teclado por USB. Ya puedes desconectarla; si su pantalla no muestra el diseño, instálala de nuevo.','It received the whole firmware and restarted on its own, but the computer has not seen it as a USB keyboard yet. You can unplug it now; if its display does not show the design, install it again.')
        :tr('Recibió el firmware completo y se reinició sola: su unidad NICENANO se retiró, como hace al aceptarlo. Ya puedes desconectarla. Su pantalla debe mostrar el diseño; la derecha no se anuncia por USB.','It received the whole firmware and restarted on its own: its NICENANO drive went away, as it does when it accepts it. You can unplug it now. Its display should show the design; the right half does not announce itself over USB.');
    }else if(failure[side]){
      heading=tr(`No se instaló la ${name}`,`The ${name} half was not installed`);detail=failure[side];
    }else if(receipt.stage==='unconfirmed'){
      heading=tr(`La ${name} sigue en modo de arranque`,`The ${name} half is still in its bootloader`);
      detail=tr('La copia terminó, pero el controlador no se reinició: no aplicó el firmware. Deja el cable puesto y pulsa dos veces seguidas su reset. NICENANO desaparece y vuelve a aparecer; entonces instala de nuevo.','The copy finished, but the controller did not restart: it did not apply the firmware. Leave the cable in and press its reset twice in a row. NICENANO goes away and comes back; then install again.');
    }else{
      heading=tr(`La copia a la ${name} se interrumpió`,`The copy to the ${name} half was interrupted`);
      detail=tr(`Llegaron ${kb(receipt.bytes_sent)} de ${kb(receipt.bytes_expected)} KB: no recibió el firmware completo y puede no arrancar. `,`${kb(receipt.bytes_sent)} of ${kb(receipt.bytes_expected)} KB arrived: it did not receive the whole firmware and may not start. `)
        +(receipt.drive_gone?tr('Ponla otra vez en modo de arranque e instala de nuevo.','Put it in its bootloader again and install again.'):tr('Deja el cable puesto, pulsa dos veces seguidas su reset y, cuando vuelva NICENANO, instala de nuevo.','Leave the cable in, press its reset twice in a row and, when NICENANO is back, install again.'));
    }
    $('install-outcome-title').textContent=heading;$('install-result').textContent=detail;
    const next=pendingStep();
    $('install-next').hidden=$('install-again').hidden=state!=='done';
    $('install-next').textContent=next==='test'?tr('Probar el teclado','Test the keyboard'):tr(`Instalar la ${halfName[next]}`,`Install the ${halfName[next]} half`);
  }
  function changed(){
    const ready=matches(),job=getJob();
    if(ready&&job.id!==build){
      build=job.id;device=null;$('install-confirm').checked=false;$('device-status').textContent='';
      for(const half of ['left','right']){delete failure[half];delete again[half];}
      try{session=JSON.parse(localStorage.getItem('flan.install.'+build)||'{}');}catch{session={};}
      restoreCheck();side=pendingStep();close();poll=setTimeout(detect,100);
    }
    $('installation').dataset.ready=String(ready);
    for(const step of steps){
      const id=step.dataset.installStep;
      step.setAttribute('aria-pressed',String(ready&&id===side));step.disabled=!ready||busy;
      step.dataset.done=String(ready&&(id==='test'?!!session.ownerCheck:installed(id)));
    }
    $('install-connect').hidden=ready&&side==='test';$('install-test').hidden=!ready||side!=='test';
    const state=ready&&side!=='test'?view():'ready';
    $('install-outcome').hidden=state==='ready';$('install-outcome').dataset.state=state;
    $('install-controls').hidden=state==='busy'||state==='done';
    if(ready&&side!=='test'){
      const name=halfName[side];
      $('install-instructions').textContent=bootKeys(getConfig())[side].length
        ?tr(`Conecta solo la mitad ${name} por USB y ponla en modo de arranque: con su tecla Boot o pulsando reset dos veces. Aparece la unidad NICENANO.`,`Connect only the ${name} half over USB and put it in its bootloader: with its Boot key or by pressing reset twice. The NICENANO drive appears.`)
        :tr(`Conecta solo la mitad ${name} por USB y pulsa dos veces su reset físico. Aparece la unidad NICENANO.`,`Connect only the ${name} half over USB and double-tap its reset button. The NICENANO drive appears.`);
      $('install-confirm-label').textContent=tr(`Conecté solo la mitad ${name}.`,`I connected only the ${name} half.`);
      $('install-half').textContent=tr(`Instalar ${name}`,`Install ${name} half`);
      boot();if(state!=='ready')report(state);
    }
    $('install-half').disabled=!ready||!device||!$('install-confirm').checked||busy||side==='test';
    $('install-confirm').disabled=!ready||busy;$('detect-controller').disabled=!ready||busy||searching||side==='test';
    $('install-next').disabled=$('install-again').disabled=$('restart-install').disabled=busy;
    if(!ready){device=null;close();runs++;}
  }
  // Looks for the controller every two seconds while a half is waiting for it; the button looks at
  // once and always shows that it did, even when the answer has not changed.
  async function detect(manual=false){
    close();if(busy||!matches()||side==='test'||view()==='done')return;
    const run=++runs,started=performance.now();let message;
    if(manual===true){searching=true;$('device-status').textContent=tr('Buscando el controlador…','Looking for the controller…');changed();}
    try{
      const found=await request('');if(run!==runs)return;
      token=found.token;device=found.available&&found.devices.length===1?found.devices[0]:null;
      // A bootloader that did not finish a copy finishes no other until it restarts.
      const reset=!!device?.reset;if(reset)device=null;
      const other=found.unsupported?.[0];
      message=reset?tr('NICENANO espera el final de la copia anterior. Con el cable puesto, pulsa dos veces seguidas su reset: la unidad desaparece y vuelve a aparecer.','NICENANO is waiting for the rest of the previous copy. With the cable in, press its reset twice in a row: the drive goes away and comes back.')
        :device?tr(`${device.name} detectado · nice!nano v2. Listo para recibir la mitad ${halfName[side]}.`,`${device.name} found · nice!nano v2. Ready to receive the ${halfName[side]} half.`)
        :found.devices.length>1?tr('Hay varios controladores en modo de arranque. Deja conectado solo el de esta mitad.','Several controllers are in their bootloader. Leave only this half’s connected.')
        :other?tr(`Veo la unidad ${other.name}, pero se identifica como «${other.board||'desconocido'}», no como un nice!nano v2. No se instalará ahí.`,`I see the ${other.name} drive, but it identifies as “${other.board||'unknown'}”, not as a nice!nano v2. Nothing will be installed there.`)
        :bootKeys(getConfig())[side].length?tr('No veo un nice!nano en modo de arranque. Usa su tecla Boot o pulsa reset dos veces, y comprueba que el cable transmite datos.','I do not see a nice!nano in its bootloader. Use its Boot key or press reset twice, and check that the cable carries data.')
        :tr('No veo un nice!nano en modo de arranque. Pulsa reset dos veces y comprueba que el cable transmite datos.','I do not see a nice!nano in its bootloader. Press reset twice and check that the cable carries data.');
    }catch(error){if(run!==runs)return;device=null;message=error.message;}
    if(manual===true){await new Promise(done=>setTimeout(done,Math.max(0,450-(performance.now()-started))));searching=false;if(run!==runs){changed();return;}}
    $('device-status').textContent=message;changed();
    if(!document.hidden)poll=setTimeout(detect,2000);
  }
  for(const step of steps)step.addEventListener('click',()=>{if(!busy&&matches())select(step.dataset.installStep);});
  $('detect-controller').addEventListener('click',()=>detect(true));
  $('add-boot-key').addEventListener('click',()=>assignBoot(side));
  $('install-confirm').addEventListener('change',changed);
  $('install-half').addEventListener('click',async()=>{
    if(busy||!matches()||!device||!$('install-confirm').checked)return;
    const current=side,currentBuild=build;let copying=false;
    busy=true;close();runs++;delete failure[current];changed();
    // Nothing else on the page changes while a copy is in flight.
    const locked=[...document.querySelectorAll('button,input,select')].filter(e=>!e.closest('#installation')).map(e=>[e,e.disabled]);locked.forEach(([e])=>e.disabled=true);
    try{
      const prepared=await request('/prepare',{build,side:current,device:device.id});
      if(!matches()||getJob().id!==currentBuild)throw Error(tr('La configuración cambió. Genera el firmware de nuevo.','The configuration changed. Build the firmware again.'));
      copying=true;
      const receipt=await request('/write',{ticket:prepared.ticket});
      session[current]=receipt.stage;session[current+'Receipt']=receipt;delete again[current];save();
    }catch(error){
      // Before the copy started nothing reached the controller; once it did, only the half itself can tell.
      failure[current]=error.message+(copying?tr(' No sé cómo quedó la copia: mira si esta mitad arrancó antes de repetir.',' I cannot tell how the copy ended: check whether this half started before trying again.'):tr(' No se copió nada.',' Nothing was copied.'));
    }
    finally{
      locked.forEach(([e,disabled])=>e.disabled=disabled);busy=false;device=null;$('install-confirm').checked=false;$('device-status').textContent='';
      changed();if(view()!=='done')detect();
    }
  });
  $('install-next').addEventListener('click',()=>{if(!busy)select(pendingStep());});
  $('install-again').addEventListener('click',()=>{if(busy)return;again[side]=true;changed();detect();});
  $('restart-install').addEventListener('click',()=>{if(busy)return;session={};restoreCheck();save();select('left');});
  $('hardware-typing').addEventListener('keydown',event=>{
    if(event.code==='Tab')return;event.preventDefault();
    $('hardware-key').textContent=[event.ctrlKey?'Ctrl':'',event.altKey?'Alt':'',event.metaKey?'⌘':'',event.shiftKey?'Shift':'',event.code].filter(Boolean).join(' + ');
  });
  document.querySelectorAll('[data-hardware-check]').forEach(e=>e.addEventListener('change',()=>{$('finish-install').disabled=![...document.querySelectorAll('[data-hardware-check]')].every(c=>c.checked);}));
  $('finish-install').addEventListener('click',()=>{
    if($('finish-install').disabled)return;session.ownerCheck={at:new Date().toISOString(),reportedBy:'owner'};save();changed();
    $('hardware-result').textContent=tr('Comprobación registrada por ti en este navegador.','Check recorded by you in this browser.');
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!poll)detect();});
  window.addEventListener('pagehide',close);
  return {changed,close,busy:()=>busy};
}
