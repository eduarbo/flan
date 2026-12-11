// SPDX-License-Identifier: GPL-3.0-or-later
// Themes from owned spools: independent parts, locks, pages without repeats, reload and the 3MF of a mixed design.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');
const silver='Bambu ABS/Silver',yellow='Bambu PLA Basic/Sunflower Yellow';
const owned=[silver,yellow,'Bambu PLA Basic/Jade White','Bambu PLA Basic/Red','Bambu PLA Basic/Cocoa Brown','Bambu PETG HF/Black'];

(async()=>{
 const {themeStream,themeParts}=await import('./owned-themes.js'),{spoolById}=await import('./filament-swatches.js'),{recipeId,themeFromId}=await import('./pinned-themes.js');
 const spools=owned.map(spoolById),looks=new Set(),locks={base:spools[0],plate:spools[1]};
 for(const [fixed,pages] of [[{},40],[locks,20]]){
  const stream=themeStream(spools,fixed);
  for(let i=0;i<pages;i++)for(const recipe of stream(i)){
   const [base,plate,frame,accent]=recipe.roles,look=[fixed.base?1:0,...recipe.roles.map(s=>s.hex)].join();
   assert(!looks.has(look),'a proposal repeats');looks.add(look);
   assert.notEqual(base.hex,plate.hex,'case and plate differ');assert.equal(frame.material,accent.material,'the frame is one print');
   if(fixed.base){assert.equal(base,fixed.base);assert.equal(plate,fixed.plate);}
   assert.deepEqual(themeFromId(recipeId(recipe)).spools.map(s=>s.id),recipe.spools.map(s=>s.id));
  }
 }
 // A spool left out appears only on the part locked to it, also when nothing else shares its polymer.
 for(const part of themeParts){
  const stream=themeStream(spools.slice(1),{[part]:spools[0]}),at=themeParts.indexOf(part),pair=[2,3].includes(at)?[2,3]:[at];
  for(let i=0;i<5;i++){assert.equal(stream(i).length,6,part);for(const {roles} of stream(i))roles.forEach((spool,j)=>assert.equal(spool===spools[0],pair.includes(j),part));}
 }
 assert.equal(themeStream([])(0).length,0);
 const ids=page=>page.map(recipe=>recipeId(recipe)),whole=themeStream(spools),resumed=themeStream(spools,{},[0,1,2].map(i=>whole(i).map(recipe=>recipe.roles)));
 for(const i of [0,2,3,6])assert.deepEqual(ids(resumed(i)),ids(whole(i)),'a reload continues the same pages');
 assert.equal(looks.size,60*6);assert.equal(themeStream([spools[0]])(0).length,1);
 const server=await require('./serve-docs.cjs')(),base=process.env.FLAN36_EXPLORER_URL||server.base+'explore/';
 const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'flan-owned-check-'));
 const browser=await chromium.launch({executablePath:process.env.FLAN36_BROWSER,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(ids=>{localStorage.setItem('flan.lang','es');for(const id of ids)localStorage.setItem('flan.spools.v1/'+id,'1');},owned);
  const ready=async()=>{await page.waitForFunction(()=>window.flan36?.settled);await page.evaluate(()=>flan36.settled());};
  await page.goto(base+'?diagnostics');await ready();
  await page.click('#nav-customize');await page.click('#editor-tabs [data-panel=themes]');
  const cards=page.locator('#owned-theme-grid .preview-card'),part=id=>page.locator('#theme-parts [data-theme-part='+id+']');
  const titles=()=>cards.evaluateAll(list=>list.map(card=>card.title)),conf=()=>page.evaluate(()=>flan36.snapshot().configuration);
  const idOf=(c,side,slot,hex)=>c.part_filaments?.[side]?.[slot]||c.filaments?.[side]?.[hex.toLowerCase()];
  assert.equal(await cards.count(),6);assert.equal(await part('base').locator('b').innerText(),'Cualquiera');
  // Numbered pages keep their themes, also after a reload and after locking a part and unlocking it.
  const number=n=>page.locator('#owned-page-list [data-page="'+n+'"]'),current=()=>page.locator('#owned-page-list [aria-current]').innerText(),pages={1:await titles()};
  for(const n of [2,3,4]){await page.click('#owned-next');pages[n]=await titles();assert.equal(await current(),String(n));}
  await number(2).click();assert.deepEqual(await titles(),pages[2]);assert(await number(2).evaluate(node=>node===document.activeElement));
  await page.reload();await ready();await page.click('#nav-customize');await page.click('#editor-tabs [data-panel=themes]');
  assert.equal(await current(),'2');assert.equal(await page.locator('#owned-page-list button').count(),4);assert.deepEqual(await titles(),pages[2]);
  await number(4).click();assert.deepEqual(await titles(),pages[4]);
  await cards.first().click();await page.evaluate(()=>flan36.settled());await part('base').locator('.theme-part-lock').click();assert.equal(await current(),'1');
  await page.click('#free-parts');assert.equal(await current(),'4');assert.deepEqual(await titles(),pages[4]);
  for(let n=5;n<=12;n++)await page.click('#owned-next');
  assert.equal(await page.locator('#owned-page-list button').count(),7);assert(await page.locator('#owned-pages').evaluate(node=>node.scrollWidth<=node.clientWidth));
  await number(1).click();assert.deepEqual(await titles(),pages[1]);
  // Choosing a spool puts it on the part and keeps it in every proposal.
  for(const [id,spool] of [['base',silver],['plate',yellow]]){
   await part(id).locator('.theme-part-spool').click();
   assert.equal(await page.locator('dialog.part-picker [data-spool]').count(),owned.length+1);
   await page.locator('dialog.part-picker [data-spool="'+spool+'"]').click();await page.evaluate(()=>flan36.settled());
   assert.equal(await part(id).locator('.theme-part-lock').getAttribute('aria-pressed'),'true');
  }
  let c=await conf();
  for(const side of ['left','right']){assert.equal(idOf(c,side,'base',c.cases[side].base_color),silver);assert.equal(idOf(c,side,'plate',c.cases[side].plate_color),yellow);assert.equal(c.cases[side].match_frame,false);}
  const first=await titles();assert(first.every(title=>title.includes('Base · Silver / Placa · Sunflower Yellow')));
  await page.click('#owned-next');const second=await titles();assert(second.every(title=>title.includes('Base · Silver')&&!first.includes(title)));
  await page.click('#owned-previous');assert.deepEqual(await titles(),first);
  await cards.first().click();await page.evaluate(()=>flan36.settled());assert.equal(await cards.first().getAttribute('aria-pressed'),'true');
  // Locking a part as it is, without opening the list.
  const keys=await part('keycaps').locator('b').innerText();await part('keycaps').locator('.theme-part-lock').click();
  assert((await titles()).every(title=>title.includes('Keycaps · '+keys)));
  await page.click('#free-parts');assert.equal(await page.locator('#theme-parts .locked').count(),0);assert(await page.locator('#free-parts').isHidden());
  // The frame prints in one piece: a new polymer on its accent brings the rest of the frame along.
  await part('accent').locator('.theme-part-spool').click();await page.locator('dialog.part-picker [data-spool="Bambu PETG HF/Black"]').click();await page.evaluate(()=>flan36.settled());
  c=await conf();
  for(const side of ['left','right'])for(const [slot,hex] of [['frame',c.frames[side].color],...Object.entries(c.frames[side].accents)])assert.equal(spoolById(idOf(c,side,slot,hex)).material,'PETG',slot);
  // Leaving spools out of the proposals keeps them in My spools and on the keyboard, and survives a reload.
  await part('plate').locator('.theme-part-lock').click();const plate=await part('plate').locator('b').innerText();
  const mix=page.locator('#theme-mix'),mixer=page.locator('dialog.mix-picker'),spoolRow=id=>mixer.locator('[data-spool="'+id+'"]');
  assert.match(await mix.innerText(),/6 de 6/);await mix.click();
  for(const id of [yellow,'Bambu PLA Basic/Red'])await spoolRow(id).click();
  assert.equal(await spoolRow(yellow).getAttribute('aria-pressed'),'false');await mixer.getByRole('button',{name:'Listo'}).click();
  assert.match(await mix.innerText(),/4 de 6/);assert.equal(plate,'Sunflower Yellow');assert.equal(await page.locator('#theme-parts .locked').count(),1,'the accent stays locked, the plate does not');
  for(let i=0;i<4;i++){assert((await titles()).every(title=>!/Sunflower Yellow|Red/.test(title)));await page.click('#owned-next');}
  assert.equal(await page.locator('#library-count').innerText(),'6');assert.deepEqual(await conf(),c);
  await page.reload();await ready();assert.deepEqual(await conf(),c);
  await page.click('#nav-customize');await page.click('#editor-tabs [data-panel=themes]');assert.match(await mix.innerText(),/4 de 6/);
  // By hand it can still go on one part.
  await part('plate').locator('.theme-part-spool').click();await page.locator('dialog.part-picker [data-spool="'+yellow+'"]').click();await page.evaluate(()=>flan36.settled());
  assert((await titles()).every(title=>(title.match(/Sunflower Yellow/g)||[]).length===1&&title.includes('Placa · Sunflower Yellow')));
  await mix.click();for(const id of owned)if(await spoolRow(id).getAttribute('aria-pressed')==='true')await spoolRow(id).click();
  await mixer.getByRole('button',{name:'Listo'}).click();assert.match(await page.locator('#owned-theme-grid').innerText(),/al menos una bobina/);
  await mix.click();await mixer.getByRole('button',{name:'Usar todas'}).click();await mixer.getByRole('button',{name:'Listo'}).click();
  assert.match(await mix.innerText(),/6 de 6/);assert.equal(await cards.count(),6);c=await conf();
  await page.reload();await ready();assert.deepEqual(await conf(),c);
  await page.click('#nav-customize');await page.click('#quick-print-open');await page.click('#print-printer [data-value="P1S"]');await page.click('#print-scope [data-value=complete]');
  const event=page.waitForEvent('download');await page.click('#print-project');const file=path.join(scratch,'mixed.3mf');await (await event).saveAs(file);
  const read=entry=>cp.execFileSync('unzip',['-p',file,'Metadata/'+entry],{encoding:'utf8',maxBuffer:80e6});
  const cfg=JSON.parse(read('project_settings.config'));assert.deepEqual([...new Set(cfg.filament_type)].sort(),['ABS','PETG','PLA']);
  assert(cfg.filament_settings_id.some(name=>name.startsWith('Bambu ABS @BBL')));
  const plates=new Map();
  for(const row of read('Flan/Filaments.csv').trim().split('\n').slice(1)){const [plate]=row.split(',');if(!plates.has(plate))plates.set(plate,[]);plates.get(plate).push(row);}
  assert(plates.size>1);
  for(const rows of plates.values())assert.equal(new Set(rows.map(row=>/Bambu ABS/.test(row))).size,1,'ABS never shares a plate with PLA or PETG');
  assert.deepEqual(errors,[]);console.log('PASS: '+looks.size+' proposals without repeats, numbered pages that last, locked parts, one polymer per frame, spools left out, reload and separate ABS plates in the 3MF.');
 }finally{await browser.close();server.close();fs.rmSync(scratch,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});
