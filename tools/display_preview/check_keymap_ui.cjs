// SPDX-License-Identifier: GPL-3.0-or-later
// The same C gestures in both pages: tried in the Firmware page, played on the 3D keyboard in the Demo.
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {config,open,keys,current,shown,poses,pick,profile,mode,load,noOverflow,noPageSwitch}=require('./firmware_page.cjs');
const out=path.resolve(__dirname,'../../build/display-preview/keymaps');
(async()=>{const browser=await chromium.launch();const errors=[];
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>errors.push(e.message));
  // Firmware page: Probar drives the shared userspace C with the physical keyboard.
  await open(page);await noPageSwitch(page);
  // Editar: the pair and the thumbnails of the display being edited loop on sample typing,
  // drawn by the firmware C; none is a still image.
  assert.deepEqual([await page.locator('#designs canvas').count(),await page.locator('#designs img').count()],[19,0]);
  assert.deepEqual(await page.evaluate(()=>{const d=flanFirmware.displays();return [d.looping,d.state.left.wpm.at(-1),Object.keys(d.designs).length,d.engine];}),[true,50,19,'wasm']);
  assert.equal(await page.locator('[data-side=both]').getAttribute('aria-pressed'),'true');
  const initial=await current(page);
  await pick(page,'right');await page.locator('#display-theme [data-theme=light]').click();
  await pick(page,'both');
  for(const [id,name] of [[9,'Nutria'],[17,'Nutria · Retrato'],[18,'Nutria · Madre y cría']]){
   const choice=page.locator(`#designs [data-design="${id}"]`);
   assert.equal(await choice.textContent(),name);await choice.click();
   const pair=await current(page);
   assert.deepEqual([pair.left.design,pair.right.design],[id,id]);
   assert.deepEqual([pair.left.theme,pair.right.theme],[initial.left.theme,'light']);
  }
  await pick(page,'left');await page.locator(`#designs [data-design="${initial.left.design}"]`).click();
  await pick(page,'right');await page.locator(`#designs [data-design="${initial.right.design}"]`).click();
  await page.locator(`#display-theme [data-theme=${initial.right.theme}]`).click();
  for(const side of ['right','left']){
   await pick(page,side);const motion=await poses(page,'#designs canvas');
   assert.ok(motion[0]>1,'Bongo Cat taps along');assert.ok(motion.filter(count=>count>1).length>=8,'The picker is in motion');
   assert.ok((await poses(page,`#${side}-screen`))[0]>1,'The display itself is in motion');
   const live=await shown(page);assert.equal(live.editing,side);assert.equal(live.thumbs[(await current(page))[side].design],live[side],'The chosen thumbnail is the display');
  }
  // One picker: the display is chosen in the step or on the pair, which also opens the step.
  assert.equal(await page.locator('#display-side [aria-pressed=true]').textContent(),'IzquierdaBongo');
  await page.locator('[data-pick=right]').click();await page.waitForFunction(()=>flanFirmware.displays().editing==='right');
  assert.deepEqual(await page.locator('[data-pick]').evaluateAll(all=>all.map(e=>e.getAttribute('aria-pressed'))),['false','true']);
  assert.equal(await page.locator('#display-side [aria-pressed=true]').textContent(),'DerechaAcuario');assert.equal(await page.locator('#designs').getAttribute('aria-label'),'Diseño de la pantalla derecha');
  await page.waitForFunction(()=>{const r=document.querySelector('#displays').getBoundingClientRect();return r.top>=0&&r.top<innerHeight/2;});
  await pick(page,'left');
  // On a wide screen the editor sits beside the map, under the displays: the whole map and the chosen key
  // stay in view, whichever kind of action is open (they differ in height).
  await page.locator('#layer-tabs [data-layer="3"]').click();await page.locator('#keymap-board [data-position="20"]').click();
  assert.equal(await page.evaluate(()=>document.body.classList.contains('editor-beside')&&document.getElementById('key-editor').closest('.preview')!==null),true);
  for(const kind of ['key','typing','mouse','system','empty']){
   await page.locator(`#edit-kind [data-kind=${kind}]`).click();
   await page.waitForFunction(()=>{const k=document.querySelector('[data-position="20"]').getBoundingClientRect(),e=document.querySelector('#key-editor').getBoundingClientRect(),b=document.querySelector('#keymap-board').getBoundingClientRect();
     return k.top>=document.querySelector('.jumps').getBoundingClientRect().bottom&&k.bottom<=innerHeight&&e.right<=b.left&&e.width>0;});
  }
  await page.keyboard.press('Escape');await page.locator('#layer-tabs [data-layer="0"]').click();
  // Probar: the sample stops and your own keys drive every preview. Bongo Cat waits for a key.
  await mode(page,'test');
  assert.equal((await keys(page)).base,0);
  await page.waitForFunction(()=>{const d=flanFirmware.displays();return !d.looping&&d.state.left.wpm.at(-1)===0;});await page.waitForTimeout(700);
  assert.deepEqual(await poses(page,'#designs [data-design="0"] canvas',800),[1]);const waiting=await shown(page);
  await page.keyboard.press('KeyJ');await page.waitForFunction(before=>document.querySelector('#designs [data-design="0"] canvas').toDataURL()!==before,waiting.thumbs[0]);
  await page.keyboard.down('Digit5');await page.waitForFunction(()=>flanFirmware.keys().layer===4);
  assert.equal(await page.locator('#layer-tabs [aria-pressed=true] .tab-name').textContent(),'Símbolos');
  await page.keyboard.press('KeyJ');assert.equal((await keys(page)).action,'↓');
  await page.keyboard.down('Digit2');await page.waitForFunction(()=>flanFirmware.keys().modifierMask===2);
  assert.equal(await page.locator('[data-position="6"] span').textContent(),'{');
  await page.screenshot({path:path.join(out,'symbols.png')});
  await page.keyboard.up('Digit2');await page.keyboard.up('Digit5');
  await page.keyboard.down('Digit1');await page.waitForFunction(()=>flanFirmware.keys().layerLabel==='Super');
  await page.keyboard.down('Digit5');await page.waitForFunction(()=>flanFirmware.keys().layerLabel==='Hyper');
  await page.keyboard.press('KeyF');assert.equal((await keys(page)).modifierMask,45);
  await page.keyboard.up('Digit1');assert.equal((await keys(page)).layer,4);await page.keyboard.up('Digit5');assert.equal((await keys(page)).modifierMask,0);
  await page.keyboard.down('Space');await page.waitForFunction(()=>flanFirmware.keys().modifierMask===2);
  await page.keyboard.down('ShiftLeft');await page.keyboard.up('Space');assert.equal((await keys(page)).modifierMask,2);await page.keyboard.up('ShiftLeft');assert.equal((await keys(page)).modifierMask,0);
  // Keys change what the displays read, as on the keyboard: Bluetooth profile 2, then Winux.
  await page.keyboard.down('Digit1');await page.keyboard.down('Digit3');await page.waitForFunction(()=>flanFirmware.keys().layer===3);
  await page.keyboard.press('KeyU');assert.equal(await page.evaluate(()=>flanFirmware.device.profile),1);
  await page.keyboard.press('KeyK');await page.keyboard.up('Digit3');await page.keyboard.up('Digit1');assert.equal((await keys(page)).base,1);
  await page.keyboard.down('Enter');await page.waitForFunction(()=>flanFirmware.keys().modifierMask===16);await page.keyboard.up('Enter');
  await page.keyboard.press('Tab');assert.deepEqual((await keys(page)).pressed,[]);assert.equal((await keys(page)).modifierMask,0);
  // Holding a key in the map with the pointer is the same input.
  await page.locator('[data-position="34"]').hover();await page.mouse.down();await page.waitForFunction(()=>flanFirmware.keys().layer===4);await page.mouse.up();
  await page.waitForFunction(()=>flanFirmware.keys().layer===1&&flanFirmware.keys().pressed.length===0);   // back to Winux, this session's base
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.setViewportSize({width:1280,height:720});await page.screenshot({path:path.join(out,'map-compact.png')});await noOverflow(page);
  assert.ok(await page.evaluate(()=>{const b=document.querySelector('#keymap-board').getBoundingClientRect(),p=document.querySelector('.screen-pair').getBoundingClientRect();return b.bottom<=innerHeight&&p.bottom<=innerHeight&&p.top>=0;}),'Map and both displays fit a laptop viewport together');
  for(const width of [390,320]){
   await page.setViewportSize({width,height:width===390?844:740});await noOverflow(page);
   assert.ok(await page.locator('[data-position="0"]').evaluate(el=>el.getBoundingClientRect().width)>=40,'Touch-sized keys');
  }
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(out,'map-mobile.png'),fullPage:true});
  await page.setViewportSize({width:1440,height:900});
  await profile(page,'colemak-dh');await mode(page,'test');await page.keyboard.press('KeyE');assert.equal((await keys(page)).action,'F');
  assert.match(await page.locator('#configuration-summary').textContent(),/Colemak-DH/);
  await page.locator('#saved-options').evaluate(e=>e.open=true);const downloadPromise=page.waitForEvent('download');await page.locator('#export-configuration').click();const download=await downloadPromise;
  assert.deepEqual(JSON.parse(fs.readFileSync(await download.path())),config('colemak-dh'));
  assert.match(await load(page,{schema:'flan-display-1',keyboard:'flan36',left:2,right:9,theme:'light'},'legacy.json'),/importada/);
  await page.waitForFunction(()=>flanFirmware.keys().keymap==='classic');assert.match(await page.locator('#configuration-summary').textContent(),/Flan clásico · Luna claro \/ Nutria claro/);
  assert.deepEqual(await current(page),config('classic',[2,'light'],[9,'light']));
  // The previews never rest: past the idle time, untouched, Probar is in eco, not standby. With
  // reduced motion there is no sample typing and the displays rest as the keyboard would.
  const idle=async(reducedMotion,test)=>{
   const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion}),view=await context.newPage();view.on('pageerror',e=>errors.push(e.message));
   await open(view);await view.locator('#setting-idleMs').fill('10');await view.locator('#setting-idleMs').dispatchEvent('change');
   await view.waitForFunction(()=>flanFirmware.config().settings.idleMs===10000);if(test)await mode(view,'test');
   await view.waitForFunction(()=>flanFirmware.displays().time>=10600,null,{timeout:60000});await view.waitForTimeout(300);
   const result=await view.evaluate(()=>{const d=flanFirmware.displays();return {looping:d.looping,activity:[...new Set(Object.values(d.designs).flatMap(pair=>[pair.left.metrics.activity,pair.right.metrics.activity]))],status:document.querySelector('#engine-status').textContent};});
   await context.close();return result;
  };
  const [awake,resting]=await Promise.all([idle('no-preference',true),idle('reduce',false)]);
  assert.deepEqual(awake,{looping:false,activity:[1],status:''});
  assert.equal(resting.looping,false);assert.deepEqual(resting.activity,[2]);assert.match(resting.status,/En reposo/);
  // Demo page: the same simulation on the 3D keyboard, with a theme per display and no page switch.
  await page.goto((process.env.FLAN36_PREVIEW_URL||'http://127.0.0.1:8770')+'/configure/demo.html?display=ported&mode=adjust&view=keymap&keymap=eduarbo&polarity=dark');
  await page.waitForFunction(()=>window.flanDemo?.inspect().keymap==='eduarbo'&&window.flanPorted?.inspect().frames?.left);await noPageSwitch(page);
  const state=()=>page.evaluate(()=>flanDemo.inspect());
  await page.evaluate(()=>flanDemo.restart(false));await page.locator('#typing').focus();
  assert.equal((await state()).base,0);assert.equal((await state()).keymapMemoryBytes,65536);
  await page.keyboard.down('Digit1');await page.keyboard.down('Digit3');await page.waitForFunction(()=>flanDemo.inspect().layer===3);
  await page.keyboard.press('KeyU');assert.equal(await page.locator('#profile').inputValue(),'1');await page.keyboard.up('Digit3');await page.keyboard.up('Digit1');
  await page.evaluate(()=>flanDemo.restart(false));
  await page.locator('#left-theme [data-theme=light]').click();
  await page.waitForFunction(()=>{const p=flanPorted.inspect();return p.polarity.left==='light'&&p.polarity.right==='dark'&&p.rendered.dark.left===0&&p.rendered.dark.right===1;});
  await page.screenshot({path:path.join(out,'demo-map.png')});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight),false);
  await page.setViewportSize({width:1280,height:720});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight),false);
  assert.equal(await page.locator('#configuration').evaluate(el=>el.scrollHeight>el.clientHeight+1),false);
  await page.setViewportSize({width:390,height:844});await noOverflow(page);
  await page.setViewportSize({width:1440,height:900});await page.locator('#show-keyboard').click();await page.waitForFunction(()=>flanPorted.inspect().modelReady);
  await page.locator('#typing').focus();await page.keyboard.down('Digit5');await page.waitForFunction(()=>flanDemo.inspect().keys.some(k=>k.pressed&&k.depth>1));await page.keyboard.up('Digit5');
  await page.locator('#keymap-profile').selectOption('colemak-dh');await page.waitForFunction(()=>flanDemo.inspect().keymap==='colemak-dh');
  await page.evaluate(()=>flanDemo.restart(false));await page.locator('#typing').focus();await page.keyboard.press('KeyE');assert.equal((await state()).action,'F');
  // The Demo never writes the configuration.
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('flan.firmware.working.v1')).keymap),'classic');
  await page.locator('#mode-compare').click();await page.waitForFunction(()=>Object.keys(flanPorted.inspect().frames?.designs||{}).length===19);
  assert.equal(await page.locator('#adjustment').isVisible(),false);
  assert.equal(await page.locator('#key-editor,#generate-firmware,#installation,#firmware-dialog').count(),0,'Configuring lives in the Firmware page only');
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(out,'browser-check.json'),JSON.stringify({pass:true,checks:['One picker for the display chosen on the pair or in the step','Pair and thumbnails loop on sample typing; own keys in Probar; no standby unless reduced motion','Shared C keys and layer/modifier pixels in the Firmware page','Symbols, Shift, Hyper and both release orders','Overlapping modifier ownership','Winux session','36 CAD-positioned keys, pointer holds and 3D travel','Three profiles and physical Colemak mapping','Versioned JSON and legacy import','No page-level theme switch; a theme per display','Demo separate from configuration and read-only','Desktop, compact, mobile >=40 px keys'],errors},null,2)+'\n');
  console.log('PASS: layouts, live C gestures, 3D, saved profiles, per-display themes and responsive map');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
