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
 assert.deepEqual(errors,[]);console.log('PASS: saved favorites, previous/next wrap through real keymap, independent themes and the boot treatment as a saved setting, played only once saved');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
