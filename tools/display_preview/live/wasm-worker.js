// SPDX-License-Identifier: GPL-3.0-or-later
// All rasterization, character poses and animation policy run in the firmware C.
import {entries,available,firmwareCount,nativeId} from './review-catalog.js';
const compiled=new Map(),pairs=new Map(),stock=new Map();
let activeSession=null,requests=0,instancesCreated=0;
// After the first eighteen: what the left half tells the right (firmware/display/duo.h) and each half's
// own key heat. Callers that leave them out get two displays that know nothing of each other. Last, the
// header (header.js): 0 lets the firmware C read it from the fields before it; and the bottom band's
// word, the keys in effect and the layer's mark (header.js keysWord).
const fields=['battery','usb','ble','profile','bonded','connected','layer','link','wpm','dark','active','keys','paw','now','design','modifiers','keymap','millivolts',
  'shared','syncMs','handLeft','handRight','syncLayer','toss','clock','heat0','heat1','heat2','lastKey','life','cell',
  'names0','names1','names2','names3','names4','names5','names6','names7','names8','names9','header','band','peerHeat0','peerHeat1'];
const designCount=entries.length;
// Hidden legacy firmware IDs remain renderable for native parity and saved configurations.
const renderable=id=>id<firmwareCount||available(id);
const limits=[100,1,1,4,31,31,5,1,255,1,1,0xffffffff,1,0xffffffff,designCount-1,255,1,6000,2,0xffffffff,1023,1023,5,7,0xffffffff,0xffffffff,0xffffffff,255,255,15,2,...Array(10).fill(0xffffffff),0x3ffff,0xffffff,0x7ffffff,0x7ffffff];
const absent={modifiers:0,keymap:0,millivolts:0,shared:0,syncMs:0,handLeft:0,handRight:0,syncLayer:0,toss:0,clock:0,heat0:0,heat1:0,heat2:0,lastKey:255,life:0,cell:0,names0:0,names1:0,names2:0,names3:0,names4:0,names5:0,names6:0,names7:0,names8:0,names9:0,header:0,band:0,peerHeat0:0,peerHeat1:0};
const at=Object.fromEntries(fields.map((name,i)=>[name,i])),automaton=5;
// A half that has the left's messages shares a scene with the other when both show the same design,
// and the automaton's lands live where it is shown: as the firmware works both out from the designs.
function linked(values,left,right){
  if(values[at.shared]){values[at.shared]=left===right&&values[at.link]?2:1;values[at.life]=values[at.life]&12|(left===automaton?1:0)|(right===automaton?2:0);}
  return values;
}
const metricNames=['next_ms','renders','changes','flushes','bytes','heap_peak_host_bytes','allocations','activity'];
function validate(values){
  if(values.length!==fields.length||values.some((v,i)=>!Number.isInteger(v)||v<0||v>limits[i]))throw Error('Estado de pantalla inválido');
  if(!renderable(values[at.design]))throw Error('Diseño retirado del catálogo');
}
async function instance(profile,side,art=1){
  const name=profile==='studies'?'studies':`${profile}-${side}`,base=profile==='studies'?'studies':'wasm',extension=profile==='studies'?'js':'mjs';
  if(!compiled.has(name))compiled.set(name,(async()=>{
    const moduleURL=`./${base}/${name}.${extension}`;
    const [factory,response]=await Promise.all([import(moduleURL),fetch(new URL(`./${base}/${name}.wasm`,import.meta.url))]);
    if(!response.ok)throw Error('No se pudo cargar el firmware WebAssembly');
    return {factory:factory.default,code:await WebAssembly.compile(await response.arrayBuffer())};
  })());
  const {factory,code}=await compiled.get(name);
  const module=await factory({instantiateWasm(imports,receive){const result=new WebAssembly.Instance(code,imports);receive(result,code);return result.exports;}});
  if(profile==='companions')module._flan_ported_init();else if(profile!=='studies')module._flan_preview_init(art);
  instancesCreated++;return {module,art,profile,lastHits:0,lastHit:-10000,action:0};
}
function bytes(module,pointer){return module.HEAPU8.slice(pointer,pointer+1360);}
async function ported(data){
  if(data.release){if(data.session===activeSession){pairs.clear();activeSession=null;}return {};}
  const designs=data.designs;
  if(designs&&(!Array.isArray(designs)||!designs.length||designs.length>designCount||new Set(designs).size!==designs.length||designs.some(i=>!Number.isInteger(i)||!renderable(i))))throw Error('Selección inválida');
  const slots=designs||['pair'],commands={};
  for(const side of ['left','right']){
    commands[side]=fields.map(name=>name==='design'?(data[side][name]??(side==='left'?0:10)):(data[side][name]??absent[name]));
    validate(commands[side]);
  }
  stock.clear();
  if(data.session!==activeSession){pairs.clear();activeSession=data.session;}
  for(const slot of pairs.keys())if(!slots.includes(slot))pairs.delete(slot);
  const result={};
  for(const slot of slots){
    if(!pairs.has(slot))pairs.set(slot,{});
    const pair=pairs.get(slot);result[slot]={};
    for(const side of ['left','right']){
      // Each design of a batch is tried on this display beside what the other one really shows; with
      // `together`, on both at once.
      const values=commands[side].slice(),other=commands[side==='left'?'right':'left'][at.design];
      if(designs)values[at.design]=slot;
      const mine=values[at.design],beside=designs&&data.together?slot:other;
      linked(values,side==='left'?mine:beside,side==='left'?beside:mine);
      const isStudy=!data.boot&&nativeId(mine)===null,profile=isStudy?'studies':'companions';
      if(isStudy)pair[side]=Object.values(pair).find(e=>e.profile==='studies'&&e.design===mine)||await instance(profile,side);
      else if(!pair[side]||pair[side].profile!==profile)pair[side]=await instance(profile,side);
      pair[side].design=mine;
      if(data.themes?.[slot])values[at.dark]=Number(data.themes[slot]==='dark');
      const entry=pair[side],module=entry.module,start=performance.now();
      if(isStudy){
        const powered=c=>!!c[at.usb]||c[at.battery]>=10;
        const peer=side==='left'?'right':'left';
        // Same snapshot for either draw order. Other designs have independent worlds.
        const powerMask=(powered(values)?(side==='left'?1:2):0)|
          (mine===beside&&powered(commands[peer])?(peer==='left'?1:2):0);
        module._proposal_world_power(powerMask);
      }
      let pointer,metrics;
      if(data.boot){
        const {variant,elapsed}=data.boot;
        if(!Number.isInteger(variant)||variant<0||variant>2||!Number.isInteger(elapsed)||elapsed<0||elapsed>900)throw Error('Arranque inválido');
        pointer=module._flan_ported_boot(variant,elapsed,values[at.dark],1);
        metrics={next_ms:50,activity:0,renders:1,allocations:0};
      }else if(isStudy){
        const id=mine-firmwareCount,now=values[at.now],hits=(commands.left[at.keys]+(commands.left[at.link]?0:commands.right[at.keys]))>>>0;
        if(hits!==entry.lastHits){entry.lastHits=hits;entry.lastHit=now;}
        module.HEAPU32.set(values,module._proposal_live_input()>>>2);
        module._proposal_key_age(Math.min(10000,Math.max(0,now-entry.lastHit)));
        const pet=data.pets?.[mine];
        if(pet){
          module._proposal_pet_restore(pet.age>>>0,pet.active>>>0);
          module._proposal_pet_stage(pet.stage??255);
          if(pet.action&&pet.action!==entry.action){
            entry.action=pet.action;
            if(pet.kind==='dive')module._proposal_pet_dive(id===17?5:id-28,now);
            else if(pet.kind==='care')module._proposal_pet_care(now);
          }
        }
        if(id>=39&&id<=41){const game=data.games||{},fresh=game.serial!==entry.gameSerial;entry.gameSerial=game.serial;
          const pressed=fresh?(game.pressed||0)&2047:0;module._proposal_game_edges(pressed);module._proposal_game_input(((game.held||0)|pressed)&2047);}
        module._proposal_render_live(id,Number(side==='right'),now,hits);
        pointer=module._proposal_pixels();
        const gameState=id>=39&&id<=41?module._proposal_game_status():null;
        metrics={next_ms:entries[mine].static?0:module._proposal_next_ms(),activity:module._proposal_activity(),renders:1,allocations:0,studyId:mine,petAge:module._proposal_pet_age(),petActive:module._proposal_pet_active(),petStage:module._proposal_pet_phase(),gameState};
      }else{
        const pet=data.pets?.[mine];
        let petStage;
        if(pet)petStage=module._flan_ported_pet(pet.age>>>0,pet.active>>>0,pet.stage??255,pet.kind==='care'?1:pet.kind==='dive'?2:0,pet.action||0);
        values[at.design]=nativeId(mine);
        if(values[at.shared])values[at.syncLayer]|=(nativeId(beside)??0)<<8;
        module._flan_ported_game_pair(values[at.shared]?(mine===beside?2:1):0);
        module.HEAPU32.set(values,module._flan_ported_input()>>>2);
        pointer=module._flan_ported_render(0);
        if(values[at.design]>=26&&values[at.design]<=28){
          if(data.games?.overflow)module._flan_ported_game_pause(values[at.now]);
          else for(const event of data.games?.events||[]){
            if(Number.isInteger(event.at)&&Number.isInteger(event.held)&&event.held>=0&&event.held<=2047)
              module._flan_ported_game_input((event.at+values[at.clock])>>>0,event.held);
          }
          if(data.games?.overflow||data.games?.events?.length)pointer=module._flan_ported_render(0);
        }
        const offset=module._flan_ported_metrics()>>>2;
        metrics=Object.fromEntries(metricNames.map((name,i)=>[name,module.HEAPU32[offset+i]]));
        if(values[at.design]>=26&&values[at.design]<=28)metrics.gameState=module._flan_ported_game_status();
        if(pet)Object.assign(metrics,{studyId:mine,petAge:pet.age,petActive:pet.active,petStage});
      }
      metrics.host_us=(performance.now()-start)*1000;
      const frame=bytes(module,pointer);
      // Raw C studies are MSB-first; LVGL's display transport is LSB-first.
      if(isStudy)for(let i=0;i<frame.length;i++){let b=frame[i];b=(b>>>4)|(b<<4&240);b=(b>>>2&51)|(b<<2&204);frame[i]=(b>>>1&85)|(b<<1&170);}
      result[slot][side]={frame,metrics};
    }
    // Transport only the firmware's bounded wire records between independent C instances.
    // The C codec owns timing, snapshots, sequencing, admission and recovery.
    const left=pair.left,right=pair.right;
    if(!data.boot&&left?.profile==='companions'&&right?.profile==='companions'){
      const a=left.module,b=right.module;
      let delivered=false;
      for(let n=0;n<16;n++){
        const p=a._flan_ported_link_peek(commands.left[at.now]);if(!p)break;
        const wire=a.HEAPU32.slice(p>>>2,(p>>>2)+3);
        const ok=b._flan_ported_link_receive(commands.right[at.now],...wire);
        a._flan_ported_link_commit(commands.left[at.now],ok);
        delivered=true;if(!ok)break;
      }
      if(delivered)for(const side of ['left','right']){
        const m=pair[side].module,frame=bytes(m,m._flan_ported_render(0)),offset=m._flan_ported_metrics()>>>2;
        Object.assign(result[slot][side].metrics,Object.fromEntries(metricNames.map((name,i)=>[name,m.HEAPU32[offset+i]])));
        if(nativeId(pair[side].design)>=26&&nativeId(pair[side].design)<=28)result[slot][side].metrics.gameState=m._flan_ported_game_status();
        result[slot][side].frame=frame;
      }
    }
  }
  return designs?{designs:result}:result.pair;
}
async function original(data){
  pairs.clear();activeSession=null;
  const result={};
  for(const side of ['left','right']){
    const s=data[side],values=fields.map(name=>({dark:0,active:1,keys:0,paw:0,now:0,design:0,...absent,...s,wpm:s.wpm.at(-1)})[name]);validate(values);
    if(s.layer>3)throw Error('Los widgets originales usan el perfil Flan clásico');
    if(!Array.isArray(s.wpm)||s.wpm.length!==10||s.wpm.some(v=>!Number.isInteger(v)||v<0||v>255)||![0,1].includes(s.art))throw Error('Historial inválido');
    if(!stock.has(side)||stock.get(side).art!==s.art)stock.set(side,await instance('stock',side,s.art));
    const module=stock.get(side).module;
    module._flan_preview_state(s.battery,s.usb,s.ble,s.profile,s.bonded,s.connected,s.layer,s.link);
    for(const wpm of s.wpm)module._flan_preview_wpm(wpm);
    result[side]={frame:bytes(module,module._flan_preview_render())};
  }
  return result;
}
function stats(){
  const modules=[...new Set([...pairs.values()].flatMap(p=>Object.values(p).map(e=>e.module)).concat([...stock.values()].map(s=>s.module)))];
  return {engine:'wasm',workerCount:1,instances:modules.length,linearMemoryBytes:modules.reduce((n,m)=>n+m.HEAPU8.byteLength,0),
    compiledModules:compiled.size,instancesCreated,requests};
}
let queue=Promise.resolve();
self.onmessage=({data:{id,kind,payload}})=>{
  queue=queue.then(async()=>{
    try{
      const result=kind==='stats'?stats():kind==='stock'?await original(payload):await ported(payload);
      if(kind!=='stats'&&!payload.release)requests++;
      const values=result.designs?Object.values(result.designs).flatMap(Object.values):Object.values(result);
      const transfer=values.filter(v=>v?.frame instanceof Uint8Array).map(v=>v.frame.buffer);
      self.postMessage({id,result},transfer);
    }catch(error){self.postMessage({id,error:error.message});}
  });
};
