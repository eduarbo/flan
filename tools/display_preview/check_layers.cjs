// SPDX-License-Identifier: GPL-3.0-or-later
// Layers on the Firmware page: name one in place and give it the short name the displays show; add, move
// (from its menu or by dragging its tab) and remove layers on a layout that allows it; eduarbo's stay as his QMK has them. What the page saves is
// a schema 5 configuration that the firmware rules accept.
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE));
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {open,profile,layer,noNativeControls,noOverflow}=require('./firmware_page.cjs');
const root=path.resolve(__dirname,'../..');
const validate=config=>execFileSync('python3',['-c','import json,sys;sys.path.insert(0,"tools");from firmware_configuration import validate;validate(json.load(sys.stdin));print("ok")'],{cwd:root,input:JSON.stringify(config),encoding:'utf8'}).trim();
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.FLAN36_BROWSER||undefined});
 try{
  const page=await (await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'})).newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{if(!sessionStorage.getItem('flan-layers-check')){localStorage.clear();sessionStorage.setItem('flan-layers-check','1');}});
  await open(page);await noNativeControls(page);
  const config=()=>page.evaluate(()=>flanFirmware.config());
  const tabs=()=>page.locator('#layer-tabs .tab-name').allTextContents();
  // What the chosen layer's ⋯ menu offers; Escape closes it and gives the focus back to its button.
  const menu=async()=>{await page.locator('#layer-tabs .tab.chosen .tab-more').click();await page.locator('.menu').waitFor();return page.locator('.menu [data-item]').evaluateAll(all=>all.map(e=>e.dataset.item));};
  const pick=async item=>{await page.locator(`.menu [data-item=${item}]`).click();};
  // Editing in place: the field takes the tab's place; Enter saves.
  const type=async(text,wait)=>{const field=page.locator('#layer-tabs .in-place');await field.waitFor();assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('in-place')),true);
    await field.fill(text);await field.press('Enter');if(wait)await page.waitForFunction(wait);};
  // eduarbo: six layers named as his QMK; they can be named here, nothing more.
  await profile(page,'eduarbo');
  assert.deepEqual(await tabs(),['macOS','Winux','F-Keys','Ajustes','Símbolos','Gamepad']);
  assert.deepEqual(await page.locator('#layer-tabs .tab-short').allTextContents(),['MAC','WIN','FN','CFG','SYM','GAME'],'Each tab shows what the displays show');
  assert.equal((await config()).schema,'flan-firmware-5');
  assert.equal(await page.locator('#layer-tabs .tab-add, #layer-tabs [data-drag]').count(),0,'No layer is added or dragged');
  await layer(page,4);
  assert.deepEqual(await menu(),['rename','short']);
  assert.match(await page.locator('.menu-note').textContent(),/fija sus capas/);
  await page.keyboard.press('Escape');await page.locator('.menu').waitFor({state:'detached'});
  assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('tab-more')),true);
  await menu();await pick('short');
  await type('sim',()=>flanFirmware.config().layers[4].short==='SIM');
  // Double-click a tab to rename it.
  await page.locator('#layer-tabs .tab-main[data-layer="4"]').dblclick();
  await type('Signos',()=>flanFirmware.config().layers[4].name==='Signos');
  assert.deepEqual((await config()).layers[4],{source:4,name:'Signos',short:'SIM'});
  await page.waitForFunction(()=>document.querySelector('#layer-tabs .tab-main[data-layer="4"] .tab-name')?.textContent==='Signos');
  // The displays get the names: what the simulator is sent carries "SIM" in the fifth slot.
  await page.waitForFunction(()=>{const s=flanFirmware.displays().state.left,bytes=[];for(let w=0;w<10;w++)for(let b=0;b<4;b++)bytes.push(s['names'+w]>>>(b*8)&255);return String.fromCharCode(...bytes.slice(20,23))==='SIM';});
  // A short name the display font cannot draw is refused and says why; Escape keeps the saved one.
  await page.locator('#layer-tabs .tab.chosen .tab-short').click();
  await type('SÍ');
  assert.equal(await page.locator('#layer-tabs .in-place').getAttribute('aria-invalid'),'true');
  assert.match(await page.locator('#keys-status.error').textContent(),/mayúsculas/);
  await page.locator('#layer-tabs .in-place').press('Escape');
  assert.equal(await page.locator('#layer-tabs .in-place').count(),0);
  assert.equal((await config()).layers[4].short,'SIM');
  assert.equal(validate(await config()),'ok');
  // Flan clásico: add a layer and name it, move it, drag another, then remove one; key edits follow their layer.
  await profile(page,'classic');
  assert.deepEqual(await tabs(),['Base','Números','Símbolos','Ajustes']);
  await page.locator('#layer-tabs .tab-add').click();
  await page.waitForFunction(()=>flanFirmware.keys().layers===5);
  let c=await config();
  assert.deepEqual(c.layers[4],{source:null,name:'Capa 4',short:'L4'});
  assert.equal((await page.evaluate(()=>flanFirmware.keys())).viewLayer,4,'The new layer is the one shown');
  assert.equal(await page.locator('#layer-tabs .in-place').inputValue(),'Capa 4','The new layer asks for its name');
  // Its name gives its short name, until one is chosen.
  await type('Juego',()=>flanFirmware.config().layers[4].name==='Juego');
  assert.equal((await config()).layers[4].short,'JUEGO');
  await page.locator('#layer-tabs .tab.chosen .tab-short').click();
  await type('game',()=>flanFirmware.config().layers[4].short==='GAME');
  // A key on the new layer, then move the layer left: the edit goes with it.
  await page.locator('#keymap-board [data-position="0"]').click();
  await page.locator('#edit-kind [data-kind="empty"]').click();
  await page.locator('#edit-empty [data-option="none"]').click();
  await page.waitForFunction(()=>flanFirmware.config().bindings.some(b=>b.layer===4&&b.position===0));
  await page.locator('#edit-close').click();
  assert.deepEqual(await menu(),['rename','short','left','right','remove']);
  assert.equal(await page.locator('.menu [data-item=right]').isDisabled(),true,'The last layer goes no further right');
  await pick('left');
  await page.waitForFunction(()=>flanFirmware.config().layers[3].short==='GAME');
  c=await config();
  assert.deepEqual(c.layers.map(l=>l.short),['BASE','NUM','SYM','GAME','SET']);
  assert.ok(c.bindings.some(b=>b.layer===3&&b.position===0&&b.action.type==='none'));
  assert.deepEqual(await tabs(),['Base','Números','Símbolos','Juego','Ajustes']);
  // A tap · hold that holds Juego follows it as well.
  await layer(page,0);await page.locator('#keymap-board [data-position="1"]').click();
  await page.locator('#edit-kind [data-kind="modtap"]').click();await page.locator('#edit-hold [data-hold="layer:3"]').click();
  await page.locator('#edit-palette [data-key="A"]').click();
  const held=to=>page.waitForFunction(to=>flanFirmware.config().bindings.some(b=>b.layer===0&&b.position===1&&Object.keys(to).length===Object.keys(b.action).length&&Object.entries(to).every(([k,v])=>b.action[k]===v)),to);
  await held({type:'layertap',key:'A',layer:3});
  await page.locator('#edit-close').click();await layer(page,3);
  // Drag Ajustes before Números: the others make room and it lands there.
  const from=await page.locator('#layer-tabs .tab[data-tab="4"] .tab-name').boundingBox(),to=await page.locator('#layer-tabs .tab[data-tab="1"]').boundingBox();
  await page.mouse.move(from.x+4,from.y+from.height/2);await page.mouse.down();
  for(let i=1;i<=10;i++)await page.mouse.move(from.x+4+(to.x+6-from.x-4)*i/10,from.y+from.height/2);
  await page.mouse.up();
  await page.waitForFunction(()=>flanFirmware.config().layers[1].short==='SET');
  c=await config();
  assert.deepEqual(c.layers.map(l=>l.short),['BASE','SET','NUM','SYM','GAME']);
  assert.ok(c.bindings.some(b=>b.layer===4&&b.position===0),'The edit follows its layer');
  assert.ok(c.bindings.some(b=>b.layer===0&&b.position===1&&b.action.type==='layertap'&&b.action.layer===4),'The tap · hold follows its layer');
  assert.match(await page.locator('#keys-status').textContent(),/Ajustes.*capa 2/);
  // The layout's own thumb that holds Números keeps reaching it; remove Números and it does nothing.
  await layer(page,2);
  await menu();await pick('remove');
  assert.equal(await page.locator('.menu [data-item=remove]').textContent(),'Pulsa otra vez para quitarla');
  await pick('remove');
  await page.waitForFunction(()=>flanFirmware.keys().layers===4);
  c=await config();
  assert.deepEqual(c.layers.map(l=>l.short),['BASE','SET','SYM','GAME']);
  assert.ok(c.bindings.some(b=>b.layer===3&&b.position===0),'Edits on later layers move down with them');
  assert.ok(c.bindings.some(b=>b.layer===0&&b.position===1&&b.action.type==='layertap'&&b.action.layer===3),'So does the tap · hold');
  assert.equal(validate(c),'ok');
  // The base layer stays first: not dragged, moved or removed.
  await layer(page,0);
  assert.equal(await page.locator('#layer-tabs .tab[data-tab="0"]').getAttribute('data-drag'),null);
  assert.deepEqual(await menu(),['rename','short']);
  assert.match(await page.locator('.menu-note').textContent(),/base/);
  await page.keyboard.press('Escape');
  // Kept after reloading.
  await page.reload();await page.waitForFunction(()=>document.body.dataset.ready==='true');
  assert.deepEqual((await config()).layers.map(l=>l.short),['BASE','SET','SYM','GAME']);
  // Remove Juego: the tap · hold keeps its tap.
  await layer(page,3);await menu();await pick('remove');await pick('remove');
  await page.waitForFunction(()=>flanFirmware.keys().layers===3);
  await held({type:'key',key:'A',mods:0});
  assert.equal(validate(await config()),'ok');
  await page.screenshot({path:path.join(root,'build/display-preview/layers-check.png')});
  await noOverflow(page);
  assert.deepEqual(errors,[]);
  console.log('PASS: layers named in place on eduarbo; added, named, moved by menu and by dragging, and removed on Flan clásico; edits and tap · holds follow; schema 5 accepted by the firmware rules');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
