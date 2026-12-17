// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
const here=path.dirname(fileURLToPath(import.meta.url)),out=path.resolve(here,'../../build/display-preview/live');
const require=createRequire(path.resolve(here,'../../viewer/package.json'));
await require('esbuild').build({stdin:{contents:"export * from './live/keymap.js';export {scenarios} from './keymap_scenarios.js';",resolveDir:here},bundle:true,format:'esm',platform:'node',outfile:path.join(out,'scenario-engine.mjs'),define:{__PREVIEW_KEYMAP__:fs.readFileSync(path.join(out,'keymap.json'),'utf8'),__PREVIEW_PROFILES__:fs.readFileSync(path.join(out,'keymap-profiles.json'),'utf8')}});
const {KeySimulation,scenarios,findKey,browserBinding}=await import(pathToFileURL(path.join(out,'scenario-engine.mjs')));
const reports={};
for(const [id,scenario] of Object.entries(scenarios())){
  const events=[],layers=new Set(),mods=new Set();
  const sim=new KeySimulation(s=>{layers.add(s.layer);for(const m of s.modifiers)mods.add(m);if(s.event)events.push(s.event);});
  let time=0,maxHeld=0;
  for(const step of scenario.steps){
    if(step.type==='down'){sim.down(step.key,time);maxHeld=Math.max(maxHeld,sim.held.size);}
    if(step.type==='up')sim.up(step.key,time);
    if(step.type==='wait'){time+=step.ms;sim.advance(time);}
  }
  assert.equal(sim.held.size,0,id);assert.equal(sim.layer,0,id);
  if(id==='numbers')assert.ok(layers.has(1));
  if(id==='symbols'){assert.ok(layers.has(2));assert.equal(sim.volume,45);}
  if(id==='settings'){
    assert.ok(layers.has(3));assert.deepEqual(events.filter(e=>e.type==='BT_SEL').slice(0,5).map(e=>e.profile),[0,1,2,3,4]);
    for(const type of ['BT_CLR','OUT_USB','OUT_BLE'])assert.ok(events.some(e=>e.type===type));
  }
  if(id==='holdtap'){for(const m of ['LSHFT','LCTRL','LGUI'])assert.ok(mods.has(m));assert.equal('output' in sim,false);}
  if(id==='typing')assert.equal('output' in sim,false);
  if(id==='system')assert.deepEqual(events.map(e=>[e.type,e.half]),[['bootloader','right'],['sys_reset',undefined]]);
  reports[id]={layers:[...layers],modifiers:[...mods],maxHeld,events,steps:scenario.steps.length};
}
const sim=new KeySimulation();let t=0;
for(let i=0;i<5;i++){const k=findKey(0,'kp','A');sim.down(k,t);sim.up(k,t+80);t+=100;}
assert.deepEqual(Array.from({length:6},()=>sim.tickWpm().value),[60,30,20,15,12,0]);
let snapshot;const manual=new KeySimulation(s=>snapshot=s),space=browserBinding('Space').position;
manual.down(space,0);manual.advance(200);assert.equal(snapshot.modifierMask,2);
manual.directModifier('LSHFT',true);manual.up(space,250);assert.equal(snapshot.modifierMask,2,'Another Shift owner remains held');
manual.directModifier('LSHFT',false);assert.equal(snapshot.modifierMask,0);
manual.down(browserBinding('Digit2').position,1000);manual.down(browserBinding('Digit1').position,1100);
assert.equal(snapshot.layer,3);manual.down(browserBinding('KeyW').position,1200);assert.equal(snapshot.event.profile,1);
manual.releaseAll(1300);assert.equal(snapshot.layer,0);assert.deepEqual(snapshot.pressed,[]);assert.equal('output' in snapshot,false);
fs.writeFileSync(path.join(out,'scenarios-check.json'),JSON.stringify({pass:true,scenarios:reports,wpm_window:true},null,2));
console.log(`PASS ${Object.keys(reports).length} scenarios: layers, held keys, modifiers, profiles, outputs, system markers and WPM window`);
