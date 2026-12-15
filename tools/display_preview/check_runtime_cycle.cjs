// SPDX-License-Identifier: GPL-3.0-or-later
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright')),assert=require('node:assert/strict');
const h=require('./firmware_page.cjs');
(async()=>{const b=await chromium.launch();try{
 const p=await b.newPage({viewport:{width:1440,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await h.open(p);
 const config=h.config('eduarbo',[0,'light'],[0,'dark'],{bindings:[{layer:0,position:0,action:{type:'designprev',target:'both'}},{layer:0,position:1,action:{type:'design',target:'both'}}]});config.left.favorites=config.right.favorites=[0,2,16];
 assert.equal(await h.load(p,config),'Configuración importada.');await p.reload();await p.waitForFunction(()=>document.body.dataset.ready==='true');assert.deepEqual(await h.current(p),config);
 await h.mode(p,'test');const press=async pos=>{const key=p.locator(`#keymap-board [data-position="${pos}"]`);await key.dispatchEvent('pointerdown',{pointerId:1,pointerType:'mouse',button:0});await key.dispatchEvent('pointerup',{pointerId:1,pointerType:'mouse',button:0});};
 await press(0);await p.waitForFunction(()=>flanFirmware.displays().shown.left===16&&flanFirmware.displays().shown.right===16);
 await press(0);await p.waitForFunction(()=>flanFirmware.displays().shown.left===2&&flanFirmware.displays().shown.right===2);
 await press(1);await p.waitForFunction(()=>flanFirmware.displays().shown.left===16&&flanFirmware.displays().shown.right===16);
 assert.deepEqual(await h.current(p),config);assert.deepEqual(await p.evaluate(()=>flanFirmware.displays().themes),{left:'light',right:'dark'});
 await p.locator('[data-jump=settings]').click();
 const lock=p.locator('#setting-layerLockMs');
 assert.equal(await lock.inputValue(),'3');
 const setLock=async s=>{
  await lock.fill(String(s));await lock.dispatchEvent('change');
  await p.waitForFunction(s=>(flanFirmware.config().settings.layerLockMs??3000)===s*1000,s);
 };
 await setLock(1);await p.reload();await p.waitForFunction(()=>document.body.dataset.ready==='true');
 assert.equal(await lock.inputValue(),'1');
 await p.locator('[data-jump=keys]').click();await h.mode(p,'test');
 const thumb=p.locator('#keymap-board [data-position="34"]');
 const thumbDown=async()=>thumb.dispatchEvent('pointerdown',{pointerId:1,pointerType:'mouse',button:0});
 const thumbUp=async()=>thumb.dispatchEvent('pointerup',{pointerId:1,pointerType:'mouse',button:0});
 for(const exit of [34,30]){
  await thumbDown();await p.waitForTimeout(1100);await thumbUp();
  assert.equal((await h.keys(p)).layer,4);
  await press(16);assert.equal((await h.keys(p)).layer,4);
  await press(exit);assert.equal((await h.keys(p)).layer,0);
 }
 await thumbDown();await press(16);await p.waitForTimeout(1100);await thumbUp();
 assert.equal((await h.keys(p)).layer,0);
 await p.locator('[data-jump=settings]').click();await setLock(0);await setLock(3);
 assert.deepEqual(await h.current(p),config);
 // The boot treatment is a saved setting: choosing one stores it and plays it; none stores nothing.
 assert.ok(await p.locator('#boot-replay').isDisabled());
 await p.evaluate(()=>{window.replays=0;document.getElementById('boot-replay').addEventListener('click',()=>window.replays++);});
 for(const [played,variant] of ['seal','flash','meet'].entries()){
  await p.locator(`#setting-boot [data-boot=${variant}]`).click();await p.waitForFunction(v=>flanFirmware.config().settings.boot===v,variant);
  // Saved, it plays once by itself, without pressing Ver arranque.
  await p.waitForFunction(n=>window.replays===n,played+1);
  const images=new Set();for(let i=0;i<5;i++){await p.waitForTimeout(130);images.add(await p.locator('#left-screen').evaluate(c=>c.toDataURL()));}assert.ok(images.size>1,'Animated boot '+variant);
  await p.waitForTimeout(450);assert.deepEqual(await h.current(p),{...config,settings:{...config.settings,boot:variant}});
 }
 // A treatment that could not be saved is not played: the saved one stays pressed and nothing replays.
 await p.evaluate(()=>{window.replays=0;document.getElementById('setting-tappingTerm').value='5';});
 await p.locator('#setting-boot [data-boot=seal]').click();await p.waitForFunction(()=>document.getElementById('settings-status').classList.contains('error'));
 assert.equal(await p.locator('#setting-boot [aria-pressed=true]').getAttribute('data-boot'),'meet');assert.equal(await p.evaluate(()=>window.replays),0);
 assert.deepEqual(await h.current(p),{...config,settings:{...config.settings,boot:'meet'}});
 await p.locator('#setting-boot [data-boot=""]').click();await p.waitForFunction(()=>!('boot' in flanFirmware.config().settings));
 assert.ok(await p.locator('#boot-replay').isDisabled());assert.deepEqual(await h.current(p),config);
 // Native IDs 25–27 have historical preview IDs 57–59.
 const sample=h.config('eduarbo',[25,'light'],[25,'dark'],{bindings:[
   ...config.bindings,{layer:0,position:2,action:{type:'design',target:'right'}},
   {layer:0,position:3,action:{type:'designprev',target:'left'}}]});
 sample.left.favorites=sample.right.favorites=[25,26,27];
 const loadPair=async pair=>{
   assert.equal(await h.load(p,pair),'Configuración importada.');
   await p.locator('[data-jump=keys]').click();await h.mode(p,'test');
 };
 const expectPair=async(left,right)=>assert.deepEqual(await p.evaluate(()=>flanFirmware.displays().shown),{left,right});
 await loadPair(sample);
 await press(2);await expectPair(57,58);
 await press(1);await expectPair(58,58);
 await press(3);await expectPair(57,58);
 await press(0);await expectPair(59,59);
 assert.deepEqual(await h.current(p),sample);
 await loadPair({...sample,right:{...sample.right,design:26}});
 await press(1);await expectPair(58,59);
 await loadPair({...sample,right:{...sample.right,favorites:[25,27]}});
 await press(1);await expectPair(58,59);
 const extra=h.config('eduarbo',[31,'light'],[31,'dark'],{bindings:[
   ...config.bindings,{layer:0,position:4,action:{type:'toss'}}]});
 extra.left.favorites=extra.right.favorites=[0,31,32];
 await loadPair(extra);await expectPair(63,63);
 await press(1);await expectPair(64,64);await press(1);await expectPair(0,0);
 await press(0);await expectPair(64,64);
 await p.waitForFunction(()=>flanPorted.inspect().sync!==null);
 const before=await p.evaluate(()=>flanPorted.inspect().sync.toss);
 await press(4);await p.waitForFunction(old=>flanPorted.inspect().sync.toss!==old,before,{timeout:5000});
 assert.deepEqual(await h.current(p),extra);
 // Rehearse on a temporary pair without saving it or assigning the key.
 await p.goto(h.base+'/configure/?left=4&right=6#displays');
 await p.waitForFunction(()=>document.body.dataset.ready==='true'&&flanPorted.inspect().sync);
 const dice=p.locator('#display-toss');
 const cue=label=>p.waitForFunction(text=>document.querySelector('#display-toss span').textContent===text,label,{timeout:6000});
 const serial=()=>p.evaluate(()=>flanPorted.inspect().sync.toss);
 const first=await serial();
 await dice.click();await cue('Abrir portal');
 await dice.click();await cue('Pasar el premio');
 await dice.click();await cue('Invitar al ajolote');
 await p.waitForFunction(n=>flanPorted.inspect().sync.toss===n,(first+3)&7,{timeout:2000});
 await dice.click();await cue('Invitar a otro');
 await dice.click();await cue('Fusionar');
 await dice.click();await cue('Lanzar destellos');
 for(const [i,next] of ['Invitar al murciélago','Invitar al pulpo','Invitar al ajolote'].entries()){
   await cue('¡Devolver! '+i+'/3');
   await dice.click();await cue(next);
 }
 assert.equal(await serial(),(first+9)&7);
 await cue('¡Devolver! 3/3');
 await cue('Lanzar sorpresa');
 await dice.click();await cue('Fuegos artificiales');await cue('Llamar al ovni');
 await p.locator('[data-preview="low"]').click();
 await p.waitForFunction(()=>document.querySelector('#display-toss').disabled);
 await p.locator('[data-preview="use"]').click();
 await p.waitForFunction(()=>!document.querySelector('#display-toss').disabled);
 assert.deepEqual(await h.current(p),extra);
 for(const id of [63,64]){
   await p.goto(h.base+'/configure/?left='+id+'&right='+id+'#displays');
   await p.waitForFunction(()=>document.body.dataset.ready==='true'&&flanFirmware.displays().frames?.left?.frame);
   await expectPair(id,id);
   assert.deepEqual(await h.current(p),extra);
 }
 // Check what the user sees. A blink must not count as a pupil.
 for(const mixed of [false,true]){
   const eyes=h.config('eduarbo',[mixed?10:12,'light'],[12,'light']);
   assert.equal(await h.load(p,eyes),'Configuración importada.');
   await h.mode(p,'test');
   await p.waitForFunction(m=>flanFirmware.displays().shown.left===(m?10:12)&&flanFirmware.displays().shown.right===12,mixed);
   for(const [pos,x,y] of [[0,-10,-4],[4,-2,-7],[9,10,-4],[24,-2,9]]){
     await press(pos);
     await p.waitForFunction(({mixed,x,y})=>(mixed?['right']:['left','right']).every(side=>{
       const pixels=document.querySelector('#'+side+'-screen').getContext('2d').getImageData(0,0,68,160).data;
       return (mixed?[17,51]:[34]).every(cx=>{
         let n=0,dx=0,dy=0;
         const a=mixed?12:25,b=mixed?28:38;
         for(let j=1-b;j<b;j++)for(let i=1-a;i<a;i++){
           if((i*i)/(a*a)+(j*j)/(b*b)>=.95||pixels[4*((86+j)*68+cx+i)]>127)continue;
           n++;dx+=i;dy+=j;
         }
         const expected=v=>mixed?Math.trunc(v/2):v;
         return n>(mixed?100:250)&&Math.abs(dx/n-expected(x))<1.25&&Math.abs(dy/n-expected(y))<1.25;
       });
     }),{mixed,x,y},{timeout:4000});
   }
 }
 console.log('PASS: key positions in paired and mixed Eyes canvases');
 assert.deepEqual(errors,[]);console.log('PASS: extended cycle, surprise and deep links, favorites, one-sided Snake recovery, mixed presets, independent themes and boot treatment');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
