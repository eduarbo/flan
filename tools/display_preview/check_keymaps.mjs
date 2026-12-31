// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),require=createRequire(root+'/viewer/package.json');
const {build}=require('esbuild'),out=root+'/build/display-preview/keymaps';
const profiles=JSON.parse(fs.readFileSync(root+'/build/display-preview/live/keymap-profiles.json'));
await build({stdin:{contents:"export * from './tools/display_preview/live/keymap.js';export * from './tools/display_preview/live/eduarbo.js';export {customBinding} from './tools/display_preview/live/customize.js';export {scenarios} from './tools/display_preview/keymap_scenarios.js';",resolveDir:root},bundle:true,platform:'node',format:'cjs',outfile:out+'/keymap-test.cjs',define:{__PREVIEW_KEYMAP__:JSON.stringify(profiles.classic),__PREVIEW_PROFILES__:JSON.stringify(profiles)}});
const {KeySimulation,EduardoSimulation,customBinding,selectKeymap,scenarios,browserBinding,usageLabel}=require(out+'/keymap-test.cjs');
const config=(keymap,bindings)=>({settings:{tappingTerm:keymap==='eduarbo'?250:200,quickTap:keymap==='eduarbo'?0:175},bindings});
assert.equal(usageLabel(104),'F13');assert.equal(usageLabel(115),'F24');assert.equal(usageLabel(76),'Del');
const factory=(await import(pathToFileURL(root+'/build/display-preview/wasm/keymap-eduarbo.mjs'))).default;
const module=await factory();assert.equal(module.HEAPU8.byteLength,65536);
// The C core supplies the raw QMK table. The settings row actions live above
// that table, in the ZMK map and browser. Check both sources at every position.
execFileSync('python3',['-B','tools/keymap_profiles.py','--check'],{cwd:root});
const raw=JSON.parse(execFileSync(out+'/dump-eduarbo'));
for(let l=0;l<6;l++)for(let p=0;p<36;p++){
 const b=profiles.eduarbo.layers[l].bindings[p],where='layer '+l+' position '+p;
 assert.equal(module._ek_binding(l,p),raw[l][p],where);
 if(b.own)assert.deepEqual(b,{...customBinding(b.custom,'eduarbo'),own:true},where);
 else assert.equal(raw[l][p],b.qmk,where);
}
assert.equal(profiles.eduarbo.layers[3].bindings[20].behavior,'pmode');
const checks=[];
for(const profile of ['eduarbo','classic','colemak-dh']){
 const edu=profile==='eduarbo',pos=edu?34:31,target=edu?4:1;
 for(const ms of [3000,1000,10000,0]){
  const c=config(profile,[]);if(ms!==3000)c.settings.layerLockMs=ms;
  const p=selectKeymap(profile,c),s=edu?new EduardoSimulation(module,p):new KeySimulation();
  let now=100;
  const press=(i,duration)=>{s.down(i,now);s.advance(now+duration);s.up(i,now+duration);now+=duration+500;};
  if(!ms){press(pos,15000);assert.equal(s.layer,0);continue;}
  press(pos,ms-1);assert.equal(s.layer,0);
  for(const exit of [pos,30]){
   press(pos,ms);assert.equal(s.layer,target);
   press(16,60);assert.equal(s.layer,target);
   const gen=module._ek_generation(),releases=s.releases;
   s.down(exit,now);assert.equal(s.layer,0);s.up(exit,now+30);now+=500;
   assert.equal(s.layer,0);assert.equal(module._ek_generation(),gen);
   assert.equal(s.releases,releases);assert.equal(s.mods.size,0);
  }
  s.down(pos,now);s.advance(now+500);s.down(16,now+ms-1);s.up(16,now+ms+1);
  s.up(pos,now+ms+500);assert.equal(s.layer,0);
  s.down(pos,now+ms+1000);s.advance(now+ms+1500);s.down(16,now+2*ms+1000);
  s.up(pos,now+2*ms+1100);s.up(16,now+2*ms+1200);assert.equal(s.layer,target);
  s.releaseAll(now+2*ms+1250);assert.equal(s.layer,0);
  checks.push(profile+'/layer-lock-'+ms);
 }
 // A custom trigger stays the exit even if that slot has a different action on the locked layer.
 const c=config(profile,[{layer:0,position:0,action:{type:'layertap',layer:target,key:'A'}},
  {layer:target,position:0,action:{type:'key',key:'B',mods:0}}]);
 const p=selectKeymap(profile,c),s=edu?new EduardoSimulation(module,p):new KeySimulation();
 s.down(0,0);s.advance(3000);s.up(0,3000);assert.equal(s.layer,target);
 s.down(0,3001);assert.equal(s.layer,0);s.up(0,3002);assert.equal(s.layer,0);
 checks.push(profile+'/edited-layer-lock');
}
for(const profile of ['classic','colemak-dh','eduarbo']){
 selectKeymap(profile);
 const sim=profile==='eduarbo'?new EduardoSimulation(module,profiles.eduarbo):new KeySimulation();
 for(const [id,scenario]of Object.entries(scenarios())){
  sim.reset();let time=0;
  for(const step of scenario.steps){if(step.type==='down')sim.down(step.key,time);else if(step.type==='up')sim.up(step.key,time);else if(step.type==='wait'){time+=step.ms;sim.advance(time);}}
  assert.equal(sim.held.size,0,`${profile}/${id}: held keys`);assert.equal(sim.mods.size,0,`${profile}/${id}: modifiers`);assert.equal(sim.layer,0,`${profile}/${id}: layer`);
  checks.push(`${profile}/${id}`);
 }
 if(profile==='colemak-dh'){sim.down(browserBinding('KeyE').position,0);assert.equal(sim.action,'F');sim.up(2,80);}
}
selectKeymap('eduarbo');const sim=new EduardoSimulation(module,profiles.eduarbo);
sim.down(34,0);sim.advance(250);assert.equal(sim.layer,4);sim.down(16,300);assert.equal(sim.action,'↓');sim.up(16,400);sim.up(34,450);
assert.equal(sim.layer,0);assert.equal(module.HEAPU8.byteLength,65536);
// The runtime theme shortcut is one press event for the page, outside the QMK core, in every profile.
for(const profile of ['classic','eduarbo']){
 const events=[];selectKeymap(profile,config(profile,[{layer:0,position:5,action:{type:'display',target:'right'}},{layer:0,position:6,action:{type:'display',target:'both'}}]));
 const themed=profile==='eduarbo'?new EduardoSimulation(module,selectKeymap(profile,config(profile,[{layer:0,position:5,action:{type:'display',target:'right'}},{layer:0,position:6,action:{type:'display',target:'both'}}])),s=>s.event&&events.push(s.event)):new KeySimulation(s=>s.event&&events.push(s.event));
 themed.down(5,0);themed.up(5,50);themed.down(6,100);themed.up(6,150);themed.down(0,200);themed.up(0,250);
 assert.deepEqual(events,[{type:'theme',target:1},{type:'theme',target:2}],profile+': theme events');assert.equal(themed.held.size,0);
 checks.push(profile+'/theme-shortcut');
}
// The power-off key: a tap does nothing; held two seconds the right half goes off, the left on release.
for(const profile of ['classic','eduarbo']){
 const events=[],keys=config(profile,[{layer:0,position:7,action:{type:'poweroff'}}]),listen=s=>s.event&&events.push(s.event);selectKeymap(profile,keys);
 const power=profile==='eduarbo'?new EduardoSimulation(module,selectKeymap(profile,keys),listen):new KeySimulation(listen);
 power.down(7,0);power.advance(500);power.up(7,500);assert.deepEqual(events,[],profile+': a tap does not power off');
 power.down(7,1000);power.advance(2999);assert.deepEqual(events,[],profile+': not before two seconds');
 power.down(3,1500);power.up(3,1600);power.advance(3500);power.up(7,3600);assert.deepEqual(events.filter(e=>e.type==='power'),[],profile+': another key cancels the hold');
 power.down(7,4000);power.advance(5999);assert.deepEqual(events.filter(e=>e.type==='power'),[],profile+': a new hold counts from its own press');
 power.advance(6000);power.advance(6500);assert.deepEqual(events.filter(e=>e.type==='power'),[{type:'power',half:'right'}],profile+': right half first, once');
 power.up(7,6600);assert.deepEqual(events.filter(e=>e.type==='power'),[{type:'power',half:'right'},{type:'power',half:'left'}],profile+': left half on release');
 power.down(7,7000);power.directModifier('LSHFT',true);power.advance(9500);power.up(7,9600);power.directModifier('LSHFT',false);
 assert.equal(events.filter(e=>e.type==='power').length,2,profile+': nor does a modifier of the computer\'s keyboard let it go on');
 assert.equal(power.held.size,0);checks.push(profile+'/power-off');
}
// Boot is the same hold, once, for the half the key is on.
for(const profile of ['classic','eduarbo']){
 const events=[],keys=config(profile,[{layer:0,position:7,action:{type:'bootloader'}}]),listen=s=>s.event?.type==='bootloader'&&events.push(s.event.half);selectKeymap(profile,keys);
 const boot=profile==='eduarbo'?new EduardoSimulation(module,selectKeymap(profile,keys),listen):new KeySimulation(listen);
 boot.down(7,0);boot.advance(1000);boot.down(3,1000);boot.up(3,1100);boot.advance(2500);boot.up(7,2600);assert.deepEqual(events,[],profile+': another key cancels Boot');
 boot.down(7,3000);boot.advance(4999);assert.deepEqual(events,[],profile+': Boot not before two seconds');
 boot.advance(5000);boot.advance(5500);boot.up(7,5600);assert.deepEqual(events,['right'],profile+': Boot once');
 assert.equal(boot.held.size,0);checks.push(profile+'/boot');
}
selectKeymap('eduarbo');
fs.writeFileSync(out+'/keymap-check.json',JSON.stringify({pass:true,scenarios:checks.length,checks,memory_bytes:65536,physical_acceptance:false},null,2)+'\n');
console.log('PASS:',checks.length,'complete keymap scenarios, compiled bindings, physical Colemak positions, fixed 64 KiB');
