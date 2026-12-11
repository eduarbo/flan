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
  assert.deepEqual(errors,[]);console.log('PASS: '+looks.size+' proposals without repeats, locked parts, one polymer per frame, reload and separate ABS plates in the 3MF.');
 }finally{await browser.close();server.close();fs.rmSync(scratch,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});
