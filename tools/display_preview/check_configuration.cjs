// SPDX-License-Identifier: GPL-3.0-or-later
// Real local build/download acceptance: one automatic copy, named copies, and a theme per display.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const {base,config,open,thumbnail,keys,current,displays,shown,lit,pick,design,theme,profile,load,generate,saveZip,noOverflow,noPageSwitch}=require('./firmware_page.cjs');
const out=path.resolve(__dirname,'../../build/display-preview');
// Luna and Nutria, once with each display dark and the other light.
const pairs=[config('classic',[2,'dark'],[9,'light']),config('classic',[2,'light'],[9,'dark'])];
const legacy={schema:'flan-firmware-3',keyboard:'flan36',keymap:'classic',left:2,right:9,theme:'dark',settings:pairs[0].settings,bindings:[]};
(async()=>{
 const browser=await chromium.launch(),errors=[],jobs=[],builds=[];
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
  page.on('pageerror',e=>errors.push(e.message));
  await open(page);await noPageSwitch(page);
  // The working copy is automatic: choices survive a plain reload of the launcher's address.
  await profile(page,'classic');await design(page,'left',2);await design(page,'right',9);
  await theme(page,'right','light');await page.waitForFunction(()=>{const d=flanFirmware.displays().rendered;return d&&d.left===2&&d.right===9&&d.dark.left===1&&d.dark.right===0;});
  assert.deepEqual(await current(page),pairs[0]);
  assert.equal(await page.locator('#left-caption').textContent(),'Luna · oscuro');assert.equal(await page.locator('#right-caption').textContent(),'Nutria · claro');
  // Thumbnails are live frames of the display being edited, in its theme; the chosen one is the display itself.
  for(const [side,dark,chosen]of [['left',true,2],['right',false,9]]){
   await pick(page,side);
   for(const id of [0,2,9,11]){await thumbnail(page,id);const share=await lit(page,`#designs [data-design="${id}"] canvas`);assert.ok(dark?share<.5:share>.5,`Thumbnails of the ${side} display follow its theme`);}
   await thumbnail(page,chosen);const live=await shown(page);assert.equal(live.thumbs[chosen],live[side]);
  }
  await open(page);assert.deepEqual(await current(page),pairs[0],'Reopening keeps keymap, designs and themes');
  // Displays are drawn at a whole-number scale of the 68 x 160 panel.
  assert.deepEqual(await page.locator('#left-screen').evaluate(e=>[e.getBoundingClientRect().width%68,e.getBoundingClientRect().height%160]),[0,0]);
  assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.screen-pair figure')].every(f=>{const b=f.querySelector('.bezel').getBoundingClientRect(),c=f.querySelector('canvas').getBoundingClientRect();return c.left>=b.left&&c.right<=b.right;})),'Each display sits inside its frame');
  await page.locator('#saved-options').evaluate(e=>e.open=true);
  await page.locator('#configuration-name').fill('Luna y Nutria');await page.locator('#save-configuration').click();
  assert.equal(await page.locator('#configuration-save-status').textContent(),'Guardada en este navegador.');
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('flan.display.configurations.v1'))[0]),{name:'Luna y Nutria',configuration:pairs[0]});
  const jsonDownload=page.waitForEvent('download');await page.locator('#export-configuration').click();const downloaded=await jsonDownload;
  const exported=path.join(out,'configuration-export.json');await downloaded.saveAs(exported);assert.deepEqual(JSON.parse(fs.readFileSync(exported,'utf8')),pairs[0]);
  await design(page,'left',1);await theme(page,'left','light');
  assert.match(await page.locator('#saved-configurations li').textContent(),/Luna y Nutria.*Flan clásico · Luna oscuro \/ Nutria claro/);
  await page.locator('#saved-configurations [data-load="Luna y Nutria"]').click();
  await page.waitForFunction(()=>document.querySelector('#configuration-save-status').textContent==='Configuración cargada.');assert.deepEqual(await current(page),pairs[0]);
  // A saved configuration is removed with a second press in place, not a system dialog.
  const remove=page.locator('#saved-configurations [data-remove]');await remove.click();assert.match(await remove.textContent(),/Pulsa otra vez/);assert.equal(await page.locator('#saved-configurations li').count(),1);
  await remove.click();assert.equal(await page.locator('#saved-configurations li').count(),0);assert.equal(await page.evaluate(()=>localStorage.getItem('flan.display.configurations.v1')),'[]');
  assert.match(await load(page,{...pairs[0],wpm:99},'bad.json'),/no es una configuración/);assert.deepEqual(await current(page),pairs[0]);
  assert.match(await load(page,{...pairs[0],theme:'dark'},'bad.json'),/no es una configuración/);
  // Versions before 4 had one theme: it opens on both displays.
  assert.match(await load(page,legacy,'legacy.json'),/importada/);assert.deepEqual(await current(page),config('classic',[2,'dark'],[9,'dark']));
  for(const pair of pairs){
   assert.match(await load(page,pair),/importada/);
   const themes=[pair.left.theme,pair.right.theme];
   await page.waitForFunction(([left,right])=>{const d=flanFirmware.displays();return d.themes.left===left&&d.themes.right===right&&d.rendered.dark.left===Number(left==='dark')&&d.rendered.dark.right===Number(right==='dark');},themes);
   const {submitted,receipt}=await generate(page,pair);jobs.push(submitted.id);
   builds.push({left:pair.left.theme,right:pair.right.theme,id:submitted.id,reused_verified_cache:submitted.stage==='ready'});
   assert.equal(receipt.runtime_theme_toggle,false);assert.deepEqual([receipt.halves.left.theme,receipt.halves.right.theme],themes);
   // The compiled theme of each half comes from its own overlay.
   const name=`${pair.left.theme}-${pair.right.theme}`;await saveZip(page,path.join(out,`configured-${name}.zip`));
   await page.locator('#install').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,`configuration-${name}.png`)});
  }
  assert.notEqual(jobs[0],jobs[1]);
  // Every layout is built with a Boot key on each half: classic's own on the right, one added on the left.
  assert.match(await page.locator('#install-boot-text').textContent(),/Boot queda en Ajustes · O\./);
  await page.locator('[data-install-step=left]').click();assert.match(await page.locator('#install-boot-text').textContent(),/Boot queda en Ajustes · B\./);assert.equal(await page.locator('#add-boot-key').isVisible(),false);
  await design(page,'left',3);
  assert.equal(await page.locator('#artifact-options').isVisible(),false,'Old pair cannot be downloaded as current selection');
  assert.equal(await page.locator('#installation').isVisible(),false);
  assert.match(await page.locator('#firmware-build-status').textContent(),/cambió/);
  await design(page,'left',2);assert.equal(await page.locator('#artifact-options').isVisible(),true,'Returning to the built selection offers its files again');
  await page.setViewportSize({width:390,height:844});await noOverflow(page);
  await page.locator('[data-jump="displays"]').click();
  await page.waitForFunction(()=>{const p=document.querySelector('.screen-pair').getBoundingClientRect(),bar=document.querySelector('.jumps').getBoundingClientRect();return p.top>=bar.bottom&&p.bottom<=innerHeight&&document.querySelector('[data-jump=displays]').getAttribute('aria-current')==='step';});
  assert.equal(await page.locator('[data-jump="displays"]').getAttribute('aria-current'),'step');
  await page.screenshot({path:path.join(out,'configuration-mobile.png'),fullPage:true});
  await page.setViewportSize({width:320,height:740});await noOverflow(page);
  for(const bad of [{...pairs[0],wpm:1},{...pairs[0],left:2},{...pairs[0],right:{design:19,theme:'dark'}},{...pairs[0],keyboard:'flan42'},{...pairs[0],left:{design:2,theme:'auto'}},{...pairs[0],theme:'dark'}]){
   const r=await page.request.post(base+'/api/firmware-build',{data:{configuration:bad}});assert.equal(r.status(),400);
  }
  const denied=await page.request.post(base+'/api/firmware-build',{data:{configuration:pairs[0]},headers:{Origin:'https://example.com'}});assert.equal(denied.status(),403);
  // A browser that used the previous configurator keeps its keys, times and theme, read once
  // from the old storage and the old launcher address; the old entries are left in place.
  const old=await browser.newContext({viewport:{width:1440,height:900}}),before=await old.newPage();before.on('pageerror',e=>errors.push(e.message));
  const layouts={eduarbo:{settings:{name:'Mi Flan',tappingTerm:230,quickTap:0,idleMs:45000,sleepMs:1200000},bindings:[{layer:0,position:0,action:{type:'key',key:'A',mods:8}}]}};
  await before.addInitScript(layouts=>{if(!localStorage.getItem('flan.custom.layouts.v1')){localStorage.setItem('flan.custom.layouts.v1',JSON.stringify(layouts));localStorage.setItem('flan.display.polarity','light');}},layouts);
  await before.goto(base+'/configure/?display=ported&mode=adjust&view=keymap&keymap=eduarbo&left=2&right=9');
  await before.waitForFunction(()=>document.body.dataset.ready==='true'&&window.flanFirmware.displays().frames?.left);
  assert.deepEqual(await before.evaluate(()=>flanFirmware.config()),config('eduarbo',[2,'light'],[9,'light'],{settings:layouts.eduarbo.settings,bindings:[{layer:0,position:0,action:{key:'A',mods:8,type:'key'}}]}));
  assert.equal(await before.evaluate(()=>localStorage.getItem('flan.display.polarity')),'light');
  await before.goto(base+'/configure/');await before.waitForFunction(()=>document.body.dataset.ready==='true');
  assert.deepEqual(await before.evaluate(()=>[flanFirmware.config().left,flanFirmware.config().settings.name]),[{design:2,theme:'light'},'Mi Flan'],'Migrated once; later visits read the new store');
  await old.close();
  const otters=config('classic',[17,'light'],[18,'dark']);
  assert.match(await load(page,otters),/importada/);
  const otterBuild=await generate(page,otters);
  assert.deepEqual([otterBuild.receipt.halves.left.design,otterBuild.receipt.halves.right.design],[17,18]);
  jobs.push(otterBuild.submitted.id);
  assert.deepEqual(errors,[]);await page.close();
  fs.writeFileSync(path.join(out,'configuration-check.json'),JSON.stringify({pass:true,jobs,builds,checks:['Automatic working copy survives reopening','Earlier browser storage and launcher address migrate once','Named save and reload','Strict JSON import/export; versions 1-3 open with one theme on both displays','One theme per display in simulator, thumbnails, UF2 overlays and receipt','Verified downloads and resource budgets','Stale selection hides downloads and the installer','No page-level light/dark switch','Mobile widths','Invalid inputs and foreign origins rejected'],errors},null,2)+'\n');
  console.log('PASS: automatic and named configurations, a compiled theme per display, verified downloads');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
