// SPDX-License-Identifier: GPL-3.0-or-later
// Shared steps for the browser checks of the Firmware page (live/index.html, served at /configure/).
const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
// The local site under test: FLAN36_PREVIEW_URL, or this checkout's usual port.
const base=process.env.FLAN36_PREVIEW_URL||'http://127.0.0.1:8770';
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const settings=keymap=>({name:'Flan36',tappingTerm:keymap==='eduarbo'?250:200,quickTap:keymap==='eduarbo'?0:175,idleMs:30000,sleepMs:900000});
// A schema 5 configuration with all of its layout's layers; each display is [design, theme].
const layers=keymap=>({eduarbo:[['macOS','MAC'],['Winux','WIN'],['F-Keys','FN'],['Ajustes','CFG'],['Símbolos','SYM'],['Gamepad','GAME']],
  classic:[['Base','BASE'],['Números','NUM'],['Símbolos','SYM'],['Ajustes','SET']],'colemak-dh':[['Base','BASE'],['Números','NUM'],['Símbolos','SYM'],['Ajustes','SET']]}[keymap]
  .map(([name,short],source)=>({source,name,short})));
const config=(keymap,left=[0,'dark'],right=[10,'dark'],extra={})=>({schema:'flan-firmware-5',keyboard:'flan36',keymap,layers:layers(keymap),
  left:{design:left[0],theme:left[1]},right:{design:right[0],theme:right[1]},settings:settings(keymap),bindings:[],...extra});
const sorted=c=>({...c,bindings:[...c.bindings].sort((a,b)=>a.layer-b.layer||a.position-b.position)});
// The designs of the catalog, as the page has them: `id` in its addresses, `native` in the firmware.
const names=Function('return '+fs.readFileSync(path.join(__dirname,'live/catalog.js'),'utf8').match(/^export const catalog=(.+);$/m)[1])();
const scenes=JSON.parse(fs.readFileSync(path.join(__dirname,'../../design/proposals/panoramas-20261130/catalog.json'),'utf8'));
const designs=[];names.forEach((name,native)=>designs.push({id:scenes.find(s=>s.native===native)?.address??native,native,name}));
designs.sort((a,b)=>a.id-b.id);
async function open(page){
  await page.goto(base+'/configure/');
  await page.waitForFunction(()=>document.body.dataset.ready==='true'&&window.flanFirmware.displays().frames?.left);
}
const keys=page=>page.evaluate(()=>flanFirmware.keys());
const current=page=>page.evaluate(()=>flanFirmware.config());
const displays=page=>page.evaluate(()=>{const d=flanFirmware.displays();return {themes:d.themes,rendered:d.rendered};});
// What is on screen, as image data: both displays and the live thumbnails of the one being edited.
const shown=page=>page.evaluate(()=>({left:document.getElementById('left-screen').toDataURL(),right:document.getElementById('right-screen').toDataURL(),
  editing:flanFirmware.displays().editing,thumbs:[...document.querySelectorAll('#designs canvas')].map(canvas=>canvas.toDataURL())}));
// Pantallas edits one display, chosen in the step or on the pair; its thumbnails follow with the next frame.
async function pick(page,side){
  await page.locator("[data-jump=displays]").click();
  await page.locator(`#display-side [data-side=${side}]`).click();
  // Count frames from after the choice: one that arrived just before it painted the other display.
  const chosen=await page.evaluate(()=>flanFirmware.displays().generation);
  await page.waitForFunction(([side,chosen])=>{const d=flanFirmware.displays();return d.editing===side&&d.generation>chosen;},[side,chosen]);
}
async function thumbnail(page,id){
  await page.locator('#design-search').fill('');
  await page.locator(`#designs [data-design="${id}"]`).scrollIntoViewIfNeeded();
}
async function design(page,side,id){await pick(page,side);await thumbnail(page,id);await page.locator(`#designs [data-design="${id}"]`).click();}
async function theme(page,side,name){await pick(page,side);await page.locator(`#display-theme [data-theme=${name}]`).click();}
// How many different images each canvas shows over a while. Two instants are not enough to tell a
// loop from a still: a periodic animation can show the same pose at both.
const poses=(page,selector,ms=1500)=>page.evaluate(async([selector,ms])=>{
  const canvases=[...document.querySelectorAll(selector)],seen=canvases.map(()=>new Set()),end=performance.now()+ms;
  while(performance.now()<end){canvases.forEach((canvas,i)=>seen[i].add(canvas.toDataURL()));await new Promise(done=>setTimeout(done,50));}
  return seen.map(images=>images.size);
},[selector,ms]);
// Share of lit pixels in a canvas: a dark display is mostly black, a light one mostly white.
const lit=(page,selector)=>page.locator(selector).evaluate(canvas=>{const d=canvas.getContext('2d').getImageData(0,0,68,160).data;let n=0;for(let i=0;i<d.length;i+=4)n+=d[i]>127;return n/10880;});
async function profile(page,id){
  await page.locator("[data-jump=keys]").click();
  await page.locator(`#keymap-profile [data-profile="${id}"]`).click();await page.waitForFunction(id=>flanFirmware.keys().keymap===id,id);
}
async function mode(page,name){
  await page.locator("[data-jump=keys]").click();
  await page.locator(`#keys-mode [data-mode=${name}]`).click();if(name==='test')await page.locator('#typing').focus();
}
async function layer(page,index){await page.locator(`#layer-tabs [data-layer="${index}"]`).click();await page.waitForFunction(i=>flanFirmware.keys().layer===i,index);}
// Choose a key in a layer: the editor opens docked under the map.
async function choose(page,layerIndex,position){
  await mode(page,'edit');await layer(page,layerIndex);await page.locator(`#keymap-board [data-position="${position}"]`).click();
  await page.locator('#key-editor').waitFor({state:'visible'});
}
// Give a key an action with the editor's own buttons; each choice takes effect at once.
async function assign(page,layerIndex,position,action){
  await choose(page,layerIndex,position);
  const kind={key:'key',modtap:'modtap',layer:'layer',none:'empty',trans:'empty',capsword:'typing',sticky:'typing',repeat:'typing',click:'mouse',pointer:'mouse',scroll:'mouse'}[action.type]||'system',detail=action.target??action.profile??action.to??action.mod??action.button??action.dir??action.control;
  await page.locator(`#edit-kind [data-kind=${kind}]`).click();
  const key=async id=>{
    // Every key is in view inside its group; no list is opened.
    for(const tab of await page.locator('#edit-groups button:visible').all()){await tab.click();if(await page.locator(`#edit-palette [data-key="${id}"]`).count())break;}
    await page.locator(`#edit-palette [data-key="${id}"]`).click();
  };
  if(action.type==='key'){for(const bit of [1,2,4,8])if(action.mods&bit)await page.locator(`#edit-mods [data-mod="${bit}"]`).click();await key(action.key);}
  else if(action.type==='modtap'){await page.locator(`#edit-hold [data-hold=${action.mod}]`).click();await key(action.key);}
  else if(action.type==='layer'){await page.locator(`#edit-layer-mode [data-layer-mode=${action.mode}]`).click();await page.locator(`#edit-target-layer [data-target-layer="${action.layer}"]`).click();}
  else await page.locator(`#edit-${kind} [data-option="${action.type}${detail===undefined?'':':'+detail}"]`).click();
  await page.waitForFunction(([l,p,wanted])=>{const e=flanFirmware.config().bindings.find(e=>e.layer===l&&e.position===p);return e&&Object.entries(wanted).every(([k,v])=>e.action[k]===v)&&document.querySelector('#custom-status').textContent!=='';},[layerIndex,position,action]);
}
// The page draws its own controls: nothing opens a system list, spinner or dialog.
async function noNativeControls(page){assert.deepEqual(await page.evaluate(()=>['input[type=number]','progress','input[type=range]'].map(q=>document.querySelectorAll(q).length)),[0,0,0]);}
async function load(page,configuration,name='configuration.json'){
  await page.locator('#saved-options').evaluate(e=>e.open=true);await page.locator('#configuration-save-status').evaluate(e=>e.textContent='');
  await page.locator('#import-configuration').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(configuration))});
  await page.waitForFunction(()=>document.querySelector('#configuration-save-status').textContent!=='');
  return page.locator('#configuration-save-status').textContent();
}
// Build the page's configuration with the real local compiler and check every download against its receipt.
async function generate(page,expected){
  await page.locator("[data-jump=install]").click();
  await page.waitForFunction(()=>!document.querySelector('#generate-firmware').disabled);
  const response=page.waitForResponse(r=>r.url()===base+'/api/firmware-build'&&r.request().method()==='POST');
  await page.locator('#generate-firmware').click();const submitted=await(await response).json();
  if(expected)assert.deepEqual(sorted(submitted.configuration),sorted(expected));
  await page.waitForFunction(()=>document.querySelector('#firmware-progress').hidden
    &&!document.querySelector('#generate-firmware').disabled,null,{timeout:300000});
  assert.equal(await page.locator('#artifact-options').isVisible(),true,
    await page.locator('#firmware-build-status').textContent());
  const href=file=>page.locator(`[data-file="${file}"]`).getAttribute('href');
  const receipt=await(await page.request.get(base+await href('verification.json'))).json();
  assert.equal(receipt.pass,true);assert.equal(receipt.physical_acceptance,false);assert.deepEqual(sorted(receipt.configuration),sorted(submitted.configuration));
  // Each size names its downloads: flan36-left.uf2, flan54-right.uf2…
  const keyboard=submitted.configuration.keyboard;
  for(const side of ['left','right']){
    const file=await page.request.get(base+await href(`${keyboard}-${side}.uf2`));
    assert.equal(file.status(),200);assert.match(file.headers()['content-disposition'],/attachment/);assert.equal(sha(await file.body()),receipt.files[`${keyboard}-${side}.uf2`]);
    assert.equal(receipt.halves[side].design,submitted.configuration[side].design);assert.equal(receipt.halves[side].theme,submitted.configuration[side].theme);
    // Stock RAM; stock flash plus fixed amounts: the display's supply readout and refresh in every build, and each optional key.
    const half=receipt.halves[side];assert.ok(half.resources.ram<=half.stock_resources.ram);assert.ok(half.resources.flash<=half.budget.flash);
    assert.ok(Number.isInteger(receipt.display_flash_allowance)&&receipt.display_flash_allowance>0);
    assert.equal(half.budget.flash-half.stock_resources.flash,receipt.display_flash_allowance+(receipt.rev_i?6144:0)+(receipt.power_mode?4096:0)+(receipt.runtime_theme_toggle?512:0)+(receipt.runtime_design_key?512:0)+(receipt.power_off_key?1024:0)+(receipt.game_controls?2048:0)+(receipt.boot_treatment?768:0));
  }
  return {submitted,receipt,href};
}
async function saveZip(page,target,keyboard='flan36'){
  await page.locator('#artifact-options').evaluate(e=>e.open=true);const event=page.waitForEvent('download');
  await page.locator(`[data-file="${keyboard}-firmware.zip"]`).click();await(await event).saveAs(target);
}
// No page may scroll sideways; the page itself has no light/dark switch.
async function noOverflow(page){assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Horizontal overflow');}
async function noPageSwitch(page){assert.equal(await page.locator('[role=switch],#theme-toggle').count(),0);assert.equal(await page.locator('html').getAttribute('data-theme'),null);}
// The checks read the configurator in Spanish, the language their texts are written in: the page follows the
// site's 'flan.lang' (live/i18n.js), which every page these browsers open finds set to 'es'. check_language.cjs
// reads both languages.
function inSpanish(playwright){
  const launch=playwright.chromium.launch.bind(playwright.chromium);
  playwright.chromium.launch=async(...args)=>{
    const browser=await launch(...args),spanish=async target=>{await target.addInitScript(()=>{
      // A check that clears the storage for a clean start still runs in Spanish.
      try{localStorage.setItem('flan.lang','es');const clear=Storage.prototype.clear;Storage.prototype.clear=function(){clear.call(this);if(this===localStorage)this.setItem('flan.lang','es');};}catch{}
    });return target;};
    const newContext=browser.newContext.bind(browser),newPage=browser.newPage.bind(browser);
    browser.newContext=async(...a)=>spanish(await newContext(...a));
    browser.newPage=async(...a)=>spanish(await newPage(...a));
    return browser;
  };
  return playwright;
}
module.exports={inSpanish,designs,thumbnail,base,sha,settings,config,sorted,open,keys,current,displays,shown,poses,lit,pick,design,theme,profile,mode,layer,choose,assign,noNativeControls,load,generate,saveZip,noOverflow,noPageSwitch};
