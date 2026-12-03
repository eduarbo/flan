// SPDX-License-Identifier: GPL-3.0-or-later
// Layouts of one's own on the Firmware page: made from the chosen one, renamed, edited apart from the
// published ones, shared as a file and as a link, opened again, and removed. A tap-hold key that holds a
// layer. And the displays previewed in each state, the thumbnails with them.
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE));
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {open,profile,layer,noNativeControls,noOverflow}=require('./firmware_page.cjs');
const root=path.resolve(__dirname,'../..');
const validate=config=>execFileSync('python3',['-c','import json,sys;sys.path.insert(0,"tools");from firmware_configuration import validate;validate(json.load(sys.stdin));print("ok")'],{cwd:root,input:JSON.stringify(config),encoding:'utf8'}).trim();
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.FLAN36_BROWSER||undefined});
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'flan-layouts-'));
 try{
  const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block',acceptDownloads:true});
  await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:(process.env.FLAN36_PREVIEW_URL||'http://127.0.0.1:8770')});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{if(!sessionStorage.getItem('flan-layouts-check')){localStorage.clear();sessionStorage.setItem('flan-layouts-check','1');}});
  await open(page);await noNativeControls(page);
  const config=()=>page.evaluate(()=>flanFirmware.config());
  const chips=()=>page.locator('#keymap-profile .tab-name').allTextContents();
  const chosen=()=>page.locator('#keymap-profile [aria-pressed=true] .tab-name').textContent();
  // What a menu offers, and choosing in it.
  const offered=()=>page.locator('.menu [data-item]').evaluateAll(all=>all.map(e=>e.dataset.item));
  const menu=async()=>{await page.locator('#keymap-profile .tab.chosen .tab-more').click();await page.locator('.menu').waitFor();return offered();};
  const pick=item=>page.locator(`.menu [data-item=${item}]`).click();
  const said=pattern=>page.waitForFunction(source=>new RegExp(source).test(document.getElementById('keys-status').textContent),pattern.source);
  await profile(page,'classic');
  assert.deepEqual(await chips(),['eduarbo','Flan clásico','Colemak-DH']);
  // A published layout is copied, shared or saved, not renamed or removed.
  assert.deepEqual(await menu(),['copy','export','link']);
  await page.keyboard.press('Escape');
  // A layout of one's own, from Flan clásico, asks for its name at once.
  await page.locator('#keymap-profile .tab-add').click();
  assert.deepEqual(await offered(),['copy','import']);
  await pick('copy');
  await page.waitForFunction(()=>document.querySelectorAll('#keymap-profile [data-profile]').length===4);
  assert.equal(await chosen(),'Flan clásico (mío)');
  const field=page.locator('#keymap-profile .in-place');await field.waitFor();
  assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('in-place')),true);
  await field.fill('Mi Flan');await field.press('Enter');
  assert.equal(await page.locator('#keymap-profile .in-place').count(),0);
  assert.deepEqual(await chips(),['eduarbo','Flan clásico','Colemak-DH','Mi Flan']);
  assert.deepEqual(await menu(),['rename','copy','export','link','remove']);
  await page.keyboard.press('Escape');
  // A tap-hold key that holds a layer, on the own layout only.
  await layer(page,0);await page.locator('#keymap-board [data-position="32"]').click();
  await page.locator('#edit-kind [data-kind="modtap"]').click();
  await page.locator('#edit-hold [data-hold="layer:2"]').click();
  await page.locator('#edit-palette [data-key="SPACE"]').click().catch(async()=>{await page.locator('#edit-search').fill('space');await page.locator('#edit-palette [data-key="SPACE"]').click();});
  await page.waitForFunction(()=>flanFirmware.config().bindings.some(b=>b.position===32&&b.action.type==='layertap'));
  let c=await config();
  assert.deepEqual(c.bindings.find(b=>b.position===32).action,{type:'layertap',key:'SPACE',layer:2});
  assert.equal(validate(c),'ok');
  await page.locator('#edit-close').click();
  await profile(page,'classic');
  assert.equal((await config()).bindings.length,0,'The published layout keeps its own keys');
  await page.locator('#keymap-profile [data-profile^="mine-"]').click();
  await page.waitForFunction(()=>flanFirmware.config().bindings.length===1);
  // Shared as a file and opened again: a second layout with the same keys.
  await menu();const download=page.waitForEvent('download');await pick('export');
  const file=path.join(dir,(await download).suggestedFilename());await (await download).saveAs(file);
  assert.equal(path.basename(file),'mi-flan.flan-layout.json');
  const shared=JSON.parse(fs.readFileSync(file,'utf8'));
  assert.equal(shared.schema,'flan-layout-1');assert.equal(shared.name,'Mi Flan');assert.equal(shared.keymap,'classic');
  await page.locator('#layout-file').setInputFiles(file);
  await page.waitForFunction(()=>document.querySelectorAll('#keymap-profile [data-profile]').length===5);
  assert.equal(await chosen(),'Mi Flan 2');
  assert.deepEqual((await config()).bindings,c.bindings);
  // Something that is not a layout says so and changes nothing.
  const bad=path.join(dir,'bad.json');fs.writeFileSync(bad,'{"schema":"flan-layout-1","keymap":"qwerty"}');
  await page.locator('#layout-file').setInputFiles(bad);
  await page.locator('#keys-status.error').waitFor();
  assert.equal((await chips()).length,5);
  // Shared as a link: another browser opens it and has the layout.
  await menu();await pick('link');await said(/Enlace copiado/);
  const link=await page.evaluate(()=>navigator.clipboard.readText());
  assert.match(link,new RegExp('^'+(process.env.FLAN36_PREVIEW_URL||'http://127.0.0.1:8770').replace(/[.:/]/g,'\\$&')+'/configure/#layout=[\\w-]+$'));
  const other=await (await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'block'})).newPage();
  await other.goto(link);await other.waitForFunction(()=>document.body.dataset.ready==='true');
  await other.waitForFunction(()=>flanFirmware.config().bindings.length===1);
  assert.equal(await other.locator('#keymap-profile [aria-pressed=true] .tab-name').textContent(),'Mi Flan 2');
  // The layout leaves the address; the step the page stands on may stay there.
  assert.match(await other.evaluate(()=>location.hash),/^(#(keys|displays|settings|install))?$/,'The address is cleaned');
  await other.context().close();
  // Renamed from its menu; removed with a second press, and the page goes back to the layout it started from.
  await menu();await pick('rename');
  await page.locator('#keymap-profile .in-place').fill('Prestado');await page.locator('#keymap-profile .in-place').press('Enter');
  assert.deepEqual(await chips(),['eduarbo','Flan clásico','Colemak-DH','Mi Flan','Prestado']);
  await menu();await pick('remove');
  assert.equal(await page.locator('.menu [data-item=remove]').textContent(),'Pulsa otra vez para borrarlo');
  await pick('remove');
  await page.waitForFunction(()=>document.querySelectorAll('#keymap-profile [data-profile]').length===4);
  assert.equal(await chosen(),'Flan clásico');
  await said(/Prestado.*borrado/);
  // Every state to preview: the pair and the thumbnails show it, and nothing is saved.
  await page.locator('.jumps [data-jump=displays]').click();
  const before=JSON.stringify(await config());
  // The header's word (live/header.js): bits 8-9 USB, 13-14 the way keys go (1 USB, 2 Bluetooth).
  const usbWay=s=>s.header>>8&3,keysBy=s=>s.header>>13&3;
  const states={use:s=>s.left.usb===0&&keysBy(s.left)===2,rest:s=>s.left.active===0&&s.right.active===0,usb:s=>s.left.usb===1&&s.right.usb===1&&keysBy(s.left)===1&&keysBy(s.right)===1,
    power:s=>usbWay(s.left)===2&&keysBy(s.left)===2,low:s=>s.left.battery===6,
    empty:s=>s.left.cell===2,stalled:s=>s.right.cell===1&&s.right.usb===1,host:s=>s.left.connected===0&&keysBy(s.left)===0,link:s=>s.right.link===0&&s.left.link===1&&usbWay(s.right)===3,layer:s=>s.left.layer===2&&s.right.modifiers===0x0a&&(s.right.band>>4&7)===2};
  // The list of designs shows stills; a state is previewed on the pair.
  const pair=()=>page.evaluate(()=>['left-screen','right-screen'].map(id=>document.getElementById(id).toDataURL()));
  let previous=await pair();
  for(const [id,shown]of Object.entries(states)){
   const generation=await page.evaluate(()=>flanFirmware.displays().generation);
   await page.locator(`#display-state [data-preview=${id}]`).click();assert.equal(await page.locator(`#display-state [data-preview=${id}]`).getAttribute('aria-pressed'),'true');
   await page.waitForFunction(g=>flanFirmware.displays().generation>g+1,generation);
   const d=await page.evaluate(()=>flanFirmware.displays());
   assert.equal(d.preview,id);assert.ok(shown(d.state),id);
   assert.ok((await page.locator('#display-state-note').textContent()).length>20,id);
   if(['usb','power','stalled','empty','link'].includes(id)){const now=await pair();assert.ok(now.some((t,i)=>t!==previous[i]),`${id}: the pair changes`);previous=now;}
  }
  assert.equal(JSON.stringify(await config()),before,'Previews save nothing');
  await page.locator('#display-state [data-preview=use]').click();
  // The percentage hides on the display being edited, and is saved with it; showing it leaves no key.
  await page.locator('#display-side [data-side=left]').click();
  const word=side=>page.evaluate(side=>flanFirmware.displays().state[side].header,side);
  await page.locator('#display-percent').uncheck();
  await page.waitForFunction(()=>flanFirmware.config().left.percent===false);
  await page.waitForFunction(()=>flanFirmware.displays().state.left.header&4);
  assert.equal((await word('right'))&4,0);assert.equal(validate(await config()),'ok');
  await page.locator('#display-percent').check();
  await page.waitForFunction(()=>!('percent' in flanFirmware.config().left));
  // The GUI icon of the modifier bar: a setting, except on eduarbo, whose layers give it.
  await page.locator('.jumps [data-jump=settings]').click();
  await page.locator('#setting-gui [data-gui="windows"]').click();
  await page.waitForFunction(()=>flanFirmware.config().settings.gui==='windows');
  await page.waitForFunction(()=>flanFirmware.displays().state.left.header&16);
  assert.equal(validate(await config()),'ok');
  await page.locator('#setting-gui [data-gui="command"]').click();
  await page.waitForFunction(()=>!('gui' in flanFirmware.config().settings));
  // The boot treatment: named in the settings of any layout, left out for none.
  await page.locator('#setting-boot [data-boot=flash]').click();
  await page.waitForFunction(()=>flanFirmware.config().settings.boot==='flash');
  assert.equal(validate(await config()),'ok');
  await page.locator('#setting-boot [data-boot=""]').click();
  await page.waitForFunction(()=>!('boot' in flanFirmware.config().settings));
  assert.equal(validate(await config()),'ok');
  await profile(page,'eduarbo');assert.ok(await page.locator('#setting-gui').isHidden());
  await profile(page,'classic');
  await page.screenshot({path:path.join(root,'build/display-preview/layouts-check.png')});
  await noOverflow(page);assert.deepEqual(errors,[]);
  console.log('PASS: own layouts made and named in place, renamed, edited apart, exported, imported, linked and removed from their menus; layer-tap keys; ten display states previewed on the pair; the battery percentage per display, the GUI icon and the boot treatment');
 }finally{fs.rmSync(dir,{recursive:true,force:true});await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
