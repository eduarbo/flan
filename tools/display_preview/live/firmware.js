// SPDX-License-Identifier: GPL-3.0-or-later
// The install step: named copies of the configuration, one verified local build, then the installer.
import {normalizeConfig} from './customize.js';
import {designName,themeName} from './catalog.js';
import {createInstaller,serviceText} from './install.js';
import {armed} from './confirm.js';
import {tr,language} from './i18n.js';
import {sizeName} from './sizes.js';
const profileName={classic:tr('Flan clásico','Flan classic'),eduarbo:'eduarbo','colemak-dh':'Colemak-DH'};
const finished=['ready','failed','interrupted'];
export const describe=c=>[sizeName(c.keyboard),profileName[c.keymap],c.bindings.length&&tr(`${c.bindings.length} ${c.bindings.length===1?'tecla cambiada':'teclas cambiadas'}`,`${c.bindings.length} ${c.bindings.length===1?'key changed':'keys changed'}`),
  `${designName(c.left.design)} ${themeName[c.left.theme]} / ${designName(c.right.design)} ${themeName[c.right.theme]}`].filter(Boolean).join(' · ');
// A build's stage as the local service reports it (STAGES in firmware_jobs.py), said in English by its code; a
// build that stopped adds that it can be generated again. Its other messages go through serviceText (install.js),
// and check_service_messages.py keeps both tables complete.
const serviceStages={queued:'Preparing',left:'Building the left half',right:'Building the right half',
  checking:'Verifying both UF2s',preview:'Building the preview',verifying:'Checking pixels and resources',
  ready:'Firmware verified',failed:'The build did not finish',interrupted:'The build was interrupted'};
const again='. Puedes volver a generar.';
// Jobs this page made itself (a recovered build, a lost one): their message is already in the page's language.
const madeHere=new WeakSet();
function jobMessage(job){
  const text=job.message;
  if(language()==='es'||madeHere.has(job)||typeof text!=='string')return text;
  const known=serviceText(text,null);if(known!==null)return known;
  if(!Object.hasOwn(serviceStages,job.stage))return text;
  return serviceStages[job.stage]+(text.endsWith(again)?serviceText(again):'');
}
export function createFirmware({getConfig,applyConfig,assignBoot,canBuild=()=>true}){
  const $=id=>document.getElementById(id);
  const presetsKey='flan.display.configurations.v1',buildKey='flan.display.lastBuild.v1';
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  let available=false,job=null,timer=null,pending=false,notice=local?tr('Preparando el compilador local…','Preparing the local compiler…'):tr('Para generar e instalar los UF2, exporta la configuración y ábrela en el configurador local.','To build and install the UF2s, export the configuration and open it in the local configurator.');
  const key=data=>JSON.stringify(normalizeConfig(data));
  function presets(){
    try{const data=JSON.parse(localStorage.getItem(presetsKey)||'[]');return Array.isArray(data)?data.filter(p=>{
      try{return typeof p.name==='string'&&p.name.length>0&&p.name.length<=64&&normalizeConfig(p.configuration);}catch{return false;}
    }):[];}catch{return [];}
  }
  // Each saved configuration says what it holds and carries its own two actions.
  function refreshPresets(){
    const list=presets();
    $('saved-configurations').replaceChildren(...list.map(p=>{
      const item=document.createElement('li'),text=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('small');
      const load=document.createElement('button'),remove=document.createElement('button');
      name.textContent=p.name;detail.textContent=describe(normalizeConfig(p.configuration));text.append(name,detail);
      load.type=remove.type='button';load.className='soft';load.textContent=tr('Cargar','Load');load.dataset.load=p.name;
      remove.className='link';remove.textContent=tr('Eliminar','Delete');remove.dataset.remove=p.name;
      item.append(text,load,remove);return item;
    }));
    $('saved-configurations').hidden=!list.length;
  }
  const installer=createInstaller({getJob:()=>canBuild()?job:null,getConfig,assignBoot});
  function changed(){
    installer.changed();
    const allowed=canBuild();
    $('save-configuration').disabled=$('export-configuration').disabled=!allowed;
    const current=getConfig(),busy=pending||job&&!finished.includes(job.stage),matches=job&&key(current)===key(job.configuration),ready=allowed&&job?.stage==='ready'&&matches;
    $('configuration-summary').textContent=describe(current);
    $('generate-firmware').disabled=!allowed||!available||busy;$('generate-firmware').hidden=!!ready||!local;
    $('generate-firmware').textContent=busy?tr('Compilando…','Building…'):tr('Generar los UF2','Build the UF2s');
    const stage=Math.max(0,['queued','left','right','checking','preview','verifying','ready'].indexOf(job?.stage));
    $('firmware-progress').hidden=!busy;$('firmware-progress').setAttribute('aria-valuenow',stage);$('firmware-progress').style.setProperty('--done',stage/6);
    $('artifact-options').hidden=!ready;
    $('firmware-build-status').textContent=!allowed?tr('Estás revisando un diseño sin modificar tu configuración. Vuelve a ella para generar sus UF2.','You are reviewing a design without changing your configuration. Go back to it to build its UF2s.'):!job?notice:job.stage==='ready'&&!matches?tr('La configuración cambió desde la última compilación.','The configuration changed since the last build.'):jobMessage(job);
    if(ready){
      // Each file is named by the size it was built for: flan42-left.uf2, flan42-firmware.zip…
      for(const link of $('firmware-downloads').querySelectorAll('[data-file]')){link.dataset.file=link.dataset.file.replace(/^flan\d\d-/,job.configuration.keyboard+'-');link.href=job.downloads[link.dataset.file];}
      const left=job.resources.left,right=job.resources.right;
      const flash=`${Math.round(left.flash/1024)} / ${Math.round(right.flash/1024)}`,ram=`${Math.round(left.ram/1024)} / ${Math.round(right.ram/1024)}`;
      $('firmware-resources').textContent=tr(`Flash ${flash} KiB · RAM ${ram} KiB (izquierda / derecha), dentro del presupuesto verificado.`,`Flash ${flash} KiB · RAM ${ram} KiB (left / right), within the verified budget.`);
    }
  }
  function storeJob(){try{if(job)localStorage.setItem(buildKey,JSON.stringify({id:job.id,configuration:job.configuration}));}catch{}}
  async function poll(){
    clearTimeout(timer);if(!job||document.hidden)return;
    const id=job.id;
    try{
      const response=await fetch(`/api/firmware-build/${id}`);if(!response.ok)throw Error(tr('Esa compilación ya no está disponible.','That build is no longer available.'));
      const data=await response.json();normalizeConfig(data.configuration);if(job?.id!==id)return;
      job=data;changed();if(!finished.includes(job.stage))timer=setTimeout(poll,1000);
    }catch(error){if(job?.id===id){job={...job,stage:'failed',message:error.message};madeHere.add(job);changed();}}
  }
  async function start(){
    // Off this Mac nothing is built or installed: the public page links the local setup instead of the install help.
    refreshPresets();$('local-build-help').hidden=local;$('install-help').hidden=!local;changed();
    if(!local)return;
    try{const response=await fetch('/api/firmware-build');if(!response.ok)throw Error();const data=await response.json();available=data.available;notice=available?tr('Compila y verifica las dos mitades en este equipo.','Builds and verifies both halves on this computer.'):serviceText(data.message);}
    catch{available=false;notice=tr('El compilador local no responde. Abre Iniciar Flan.command.','The local compiler does not respond. Open Iniciar Flan.command.');}
    changed();if(job)poll();
  }
  $('save-configuration').addEventListener('click',()=>{
    if(!canBuild())return;
    const name=$('configuration-name').value.trim();
    if(!name){$('configuration-save-status').textContent=tr('Escribe un nombre para guardarla.','Type a name to save it.');$('configuration-name').focus();return;}
    try{
      const list=presets().filter(p=>p.name!==name);list.push({name,configuration:getConfig()});
      localStorage.setItem(presetsKey,JSON.stringify(list));
      if(!presets().some(p=>p.name===name&&key(p.configuration)===key(getConfig())))throw Error();
      refreshPresets();$('configuration-name').value='';$('configuration-save-status').textContent=tr('Guardada en este navegador.','Saved in this browser.');
    }catch{$('configuration-save-status').textContent=tr('No se pudo guardar en este navegador. Puedes exportar el JSON.','It could not be saved in this browser. You can export the JSON.');}
  });
  $('saved-configurations').addEventListener('click',async event=>{
    const load=event.target.closest('[data-load]'),remove=event.target.closest('[data-remove]');
    if(load){
      const saved=presets().find(p=>p.name===load.dataset.load);if(!saved)return;
      const config=normalizeConfig(saved.configuration),size=sizeName(config.keyboard);
      await applyConfig(config);changed();$('configuration-save-status').textContent=tr(`Configuración cargada, para ${size}.`,`Configuration loaded, for ${size}.`);
    }
    if(remove&&armed(remove,tr('Pulsa otra vez para eliminarla','Press again to delete it'))){
      try{localStorage.setItem(presetsKey,JSON.stringify(presets().filter(p=>p.name!==remove.dataset.remove)));}catch{}
      refreshPresets();$('configuration-save-status').textContent=tr('Eliminada de este navegador.','Deleted from this browser.');
    }
  });
  $('export-configuration').addEventListener('click',()=>{
    if(!canBuild())return;
    const url=URL.createObjectURL(new Blob([JSON.stringify(getConfig(),null,2)+'\n'],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=`${getConfig().keyboard}-configuration.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  $('import-configuration').addEventListener('change',async event=>{
    const file=event.target.files[0];if(!file)return;
    try{if(file.size>65536)throw Error();const data=normalizeConfig(JSON.parse(await file.text()));await applyConfig(data);changed();$('configuration-save-status').textContent=tr('Configuración importada.','Configuration imported.');}
    catch{$('configuration-save-status').textContent=tr('El archivo no es una configuración de Flan compatible.','The file is not a compatible Flan configuration.');}
    event.target.value='';
  });
  $('generate-firmware').addEventListener('click',async()=>{
    if(pending||!available||!canBuild())return;pending=true;changed();
    try{
      const response=await fetch('/api/firmware-build',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({configuration:getConfig()})});
      const data=await response.json();if(!response.ok)throw Error(serviceText(data.error)||tr('No se pudo iniciar la compilación.','The build could not start.'));
      normalizeConfig(data.configuration);job=data;storeJob();
      if(!finished.includes(job.stage))timer=setTimeout(poll,1000);
    }catch(error){notice=error.message;job=null;}
    finally{pending=false;changed();}
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&job&&!finished.includes(job.stage))poll();});
  window.addEventListener('pagehide',()=>clearTimeout(timer));
  try{const saved=JSON.parse(localStorage.getItem(buildKey));if(saved&&/^[0-9a-f]{64}$/.test(saved.id)){job={id:saved.id,configuration:normalizeConfig(saved.configuration),stage:'queued',message:tr('Recuperando la última compilación…','Recovering the last build…')};madeHere.add(job);}}catch{}
  return {changed,start,inspect:()=>({available,job}),installing:()=>installer.busy()};
}
