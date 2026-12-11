// SPDX-License-Identifier: GPL-3.0-or-later
// Themes from owned spools: independent parts, locks, pages without repeats, reload and the 3MF of a mixed design.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');
const silver='Bambu ABS/Silver',yellow='Bambu PLA Basic/Sunflower Yellow';
const owned=[silver,yellow,'Bambu PLA Basic/Jade White','Bambu PLA Basic/Red','Bambu PLA Basic/Cocoa Brown','Bambu PETG HF/Black'];

(async()=>{
 const {themeParts}=await import('./owned-themes.js'),{themeProposals}=await import('./theme-proposals.js'),{spoolById}=await import('./filament-swatches.js'),{recipeId,themeFromId}=await import('./pinned-themes.js');
 const spools=owned.map(spoolById),[silverSpool,yellowSpool,white]=spools,black=spoolById('Bambu PLA Basic/Black'),lookOf=roles=>roles.map(s=>s.hex).join();
 // Every look the parts allow, found the slow way. The frame and its three inlays are one print.
 const frame=[2,3,6,7];
 function everyLook(list,locks){
  const fixed=themeParts.map(part=>locks[part]),anchor=frame.map(i=>fixed[i]).find(Boolean);
  if(anchor&&!list.some(s=>s.material===anchor.material))for(const i of frame)fixed[i]||=anchor;
  let rows=[[]];
  for(const [i,only] of fixed.entries())rows=rows.flatMap(row=>(only?[only]:list).filter(s=>!frame.includes(i)||i===2||s.material===row[2].material).map(s=>[...row,s]));
  const apart=rows.filter(roles=>roles[0].hex!==roles[1].hex);
  return new Set((apart.length?apart:rows).map(lookOf));
 }
 // A short list of looks that differ, whatever the collection: all of them when the locks leave thirty or fewer.
 let checked=0;
 const all=[...spools,black],some=[white,black,spools[5],silverSpool],three={base:silverSpool,plate:yellowSpool,thumbs:white},narrow={...three,keycaps:black,frame:white,accent:yellowSpool,detail:black};
 for(const [list,sets] of [[[white],[{}]],[[white,black],[{},{base:white}]],[some,[{},{frame:silverSpool},{detail:spools[5],keycaps:white},{base:yellowSpool,secondary:black}]],[all,[three,{...three,accent:silverSpool},narrow,{...narrow,secondary:white}]],[spools.slice(1),[{...three,frame:silverSpool},three]]])for(const locks of sets){
  const proposals=themeProposals(list,locks),expected=everyLook(list,locks),seen=new Set();
  assert(expected.size<=30?proposals.length===expected.size:proposals.length>=30&&proposals.length<=120,[proposals.length,expected.size].join(' of '));
  for(const recipe of proposals){
   const look=lookOf(recipe.roles);assert(expected.has(look)&&!seen.has(look),'a proposal repeats or breaks a lock');seen.add(look);
   for(const [part,spool] of Object.entries(locks))assert.equal(recipe.roles[themeParts.indexOf(part)],spool);
  }
  checked+=seen.size;
 }
 const {catalogSpools}=await import('./filament-swatches.js');
 for(const list of [all,catalogSpools.slice(0,400)]){
  const proposals=themeProposals(list),big=new Set(proposals.map(({roles:[base,plate,,,keys]})=>lookOf([base,plate,keys])));
  assert(proposals.length<=120);assert.equal(big.size,proposals.length,'each one differs in its case, plate or keys');
  assert(proposals.every(({roles})=>new Set(roles.map(s=>s.hex)).size<=4),'four spools at most');
  if(list===all)for(const i of [0,1,4])assert.equal(new Set(proposals.map(({roles})=>roles[i].hex)).size,new Set(all.map(s=>s.hex)).size,'every color gets its turn');
 }
 const steps=[{},{base:black},{base:black,plate:white},{base:black,plate:white,keycaps:spools[3],thumbs:white,frame:black,accent:white,detail:white},narrow].map(locks=>themeProposals(all,locks).length);
 assert.deepEqual(steps,[...steps].sort((a,b)=>b-a),'locks never add themes');
 // Earlier pins keep their id; a pin also carries the slots with a spool of their own.
 const six='spools:'+[0,1,2,3,4,2].map(i=>owned[i]).join('|');assert.equal(recipeId(themeFromId(six)),six);
 for(const recipe of themeProposals(spools,{},{'left/base':silverSpool,'right/accent':spools[5]})){
  const again=themeFromId(recipeId(recipe));assert.deepEqual([again.roles,again.held],[recipe.roles,recipe.held]);assert.equal(recipe.parts.frame.material,'PETG','the frame follows the inlay held on one half');
 }
 assert.equal(themeProposals([]).length,0);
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
  assert.equal(await cards.count(),6);assert.equal(await part('base').locator('b').innerText(),'Purple','a part shows what it has now, also when that spool is not owned');
  // Numbered pages keep their themes, also after a reload and after locking a part and unlocking it.
  const whole=themeProposals(spools).length,last=Math.ceil(whole/6),total=()=>page.locator('#owned-total').innerText(),lastSlot=()=>page.locator('#owned-page-list button').last().innerText();
  assert.equal(await total(),whole+' temas');assert.equal(await lastSlot(),String(last));
  const number=n=>page.locator('#owned-page-list [data-page="'+n+'"]'),current=()=>page.locator('#owned-page-list [aria-current]').innerText(),pages={1:await titles()};
  for(const n of [2,3,4]){await page.click('#owned-next');pages[n]=await titles();assert.equal(await current(),String(n));assert.equal(await lastSlot(),String(last),'the total never grows');}
  await number(2).click();assert.deepEqual(await titles(),pages[2]);assert(await number(2).evaluate(node=>node===document.activeElement));
  await page.reload();await ready();await page.click('#nav-customize');await page.click('#editor-tabs [data-panel=themes]');
  assert.equal(await current(),'2');assert.deepEqual(await titles(),pages[2]);
  await number(4).click();assert.deepEqual(await titles(),pages[4]);
  await cards.first().click();await page.evaluate(()=>flan36.settled());await part('base').locator('.theme-part-lock').click();assert.equal(await current(),'1');assert.notEqual(await lastSlot(),String(last));
  await page.click('#free-parts');assert.equal(await current(),'4');assert.deepEqual(await titles(),pages[4]);
  // The gap takes a page number; the last page is one tap away.
  const gap=page.getByRole('button',{name:'Ir a la página…'}),field=page.getByRole('textbox',{name:'Ir a la página…'}),fits=()=>page.locator('#owned-page-list').evaluate(node=>[...node.children].reduce((sum,child)=>sum+child.offsetWidth,0)<=node.clientWidth);
  await gap.first().click();await field.fill('9');await field.press('Enter');assert.equal(await current(),'9');assert(await fits());
  await gap.first().click();await field.press('Escape');assert.equal(await current(),'9');
  await gap.first().click();await field.fill('999');await field.press('Enter');assert.equal(await current(),String(last));
  await number(last).click();assert.equal(await current(),String(last));assert(await page.locator('#owned-next').isDisabled());assert(await fits());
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
  const first=await titles();assert(first.every(title=>title.includes('Base · Silver / Placa · Sunflower Yellow / Marco · ')&&/Detalle · .* Secundario · /.test(title)));
  await page.click('#owned-next');const second=await titles();assert(second.every(title=>title.includes('Base · Silver')&&!first.includes(title)));
  await page.click('#owned-previous');assert.deepEqual(await titles(),first);
  await cards.first().click();await page.evaluate(()=>flan36.settled());assert.equal(await cards.first().getAttribute('aria-pressed'),'true');
  // Locking a part as it is, without opening the list.
  const keys=await part('keycaps').locator('b').innerText();await part('keycaps').locator('.theme-part-lock').click();
  assert((await titles()).every(title=>title.includes('Keycaps · '+keys)));
  await page.click('#free-parts');assert.equal(await page.locator('#theme-parts .locked').count(),0);assert(await page.locator('#free-parts').isHidden());
  // Every row of the list locks too: each part on its own, one half, or the keys that share a spool.
  const list=page.locator('#theme-spool-list'),rowLock=key=>list.locator('[data-lock="'+key+'"]'),pressed=async x=>await x.getAttribute('aria-pressed')==='true';
  await page.click('#theme-filaments > summary');await list.locator('.spool-row').first().waitFor();
  assert.equal(await list.locator('.spool-row').count(),await list.locator('.theme-part-lock').count());
  for(const id of ['base','plate','frame','detail','accent','secondary']){
   await rowLock('left/'+id).click();assert(await pressed(rowLock('left/'+id)),id);assert(await pressed(part(id).locator('.theme-part-lock')),id);
   assert(await rowLock('left/'+id).evaluate(node=>node===document.activeElement));
  }
  for(const lock of await list.locator('.theme-part-lock').all())if(!await pressed(lock))await lock.click();
  assert.equal(await page.locator('#theme-parts .locked').count(),8);assert.equal(await cards.count(),1,'with every part locked one theme is left');assert(await page.locator('#owned-pages').isHidden());
  await rowLock('left/detail').click();assert(!await pressed(part('detail').locator('.theme-part-lock')));assert(await cards.count()>1);
  await page.click('#free-parts');assert.equal(await list.locator('.theme-part-lock[aria-pressed=true]').count(),0);
  // One half locked on its own keeps its spool while the other changes, also in a pin and after a reload.
  await page.evaluate(()=>document.querySelector('#theme-target [data-side=right]').click());await cards.nth(1).click();await page.evaluate(()=>document.querySelector('#theme-target [data-side=both]').click());
  const leftBase=idOf(await conf(),'left','base',(await conf()).cases.left.base_color);await rowLock('left/base').click();
  assert.match((await page.locator('#theme-parts .locked').innerText()),/Base · Izquierda/);
  await cards.nth(2).click();await page.evaluate(()=>flan36.settled());let half=await conf();
  assert.equal(idOf(half,'left','base',half.cases.left.base_color),leftBase);assert.notEqual(half.cases.right.base_color,half.cases.left.base_color);assert.equal(half.cases.left.plate_color,half.cases.right.plate_color);
  assert.equal(await cards.nth(2).getAttribute('aria-pressed'),'true');
  await cards.nth(2).locator('xpath=..').locator('.like').click();await page.reload();await ready();await page.click('#nav-customize');await page.click('#editor-tabs [data-panel=themes]');
  assert.equal(await cards.nth(2).getAttribute('aria-pressed'),'true');await page.click('#free-parts');await cards.nth(4).click();
  await page.locator('#pinned-theme-grid [data-pinned-theme]').first().click();await page.evaluate(()=>flan36.settled());assert.deepEqual(await conf(),half);
  await page.locator('#pinned-theme-grid .like').click();await part('plate').locator('.theme-part-spool').click();await page.locator('dialog.part-picker [data-spool="'+yellow+'"]').click();await page.click('#free-parts');
  // The frame prints in one piece: a new polymer on its accent brings the rest of the frame along.
  await part('accent').locator('.theme-part-spool').click();await page.locator('dialog.part-picker [data-spool="Bambu PETG HF/Black"]').click();await page.evaluate(()=>flan36.settled());
  c=await conf();
  for(const side of ['left','right'])for(const [slot,hex] of [['frame',c.frames[side].color],...Object.entries(c.frames[side].accents)])assert.equal(spoolById(idOf(c,side,slot,hex)).material,'PETG',slot);
  // Leaving spools out of the proposals keeps them in My spools and on the keyboard, and survives a reload.
  await part('plate').locator('.theme-part-lock').click();const plate=await part('plate').locator('b').innerText();
  const shelf=page.locator('#mix-spools'),spoolTile=id=>shelf.locator('[data-mix-spool="'+id+'"]'),use=id=>spoolTile(id).locator('.theme-part-spool'),says=id=>spoolTile(id).locator('small').innerText(),red='Bambu PLA Basic/Red';
  // The list starts hidden; its button opens it, stays in view over the rows and hides it again.
  const toggle=page.locator('#mix-toggle'),openList=async()=>{if(await toggle.getAttribute('aria-expanded')==='false')await toggle.click();};
  assert(await shelf.isHidden());assert.match(await toggle.innerText(),/6 de 6 en uso\s+Mostrar/);await toggle.click();assert(await shelf.isVisible());assert.match(await toggle.innerText(),/Ocultar/);
  await shelf.locator('.mix-spool').last().scrollIntoViewIfNeeded();assert(await toggle.evaluate(node=>{const box=node.getBoundingClientRect();return node.contains(document.elementFromPoint(box.x+20,box.y+box.height/2));}));
  await toggle.click();assert(await shelf.isHidden());await toggle.click();
  assert.equal(await shelf.locator('.mix-spool').count(),owned.length,'every spool is in view');assert.equal(await shelf.locator('[aria-pressed=true]:not(.theme-part-lock)').count(),owned.length);
  const where=id=>spoolTile(id).evaluate(node=>node.getBoundingClientRect().top);await use(red).scrollIntoViewIfNeeded();const at=await where(red);
  await use(red).click();assert(Math.abs(await where(red)-at)<2);assert.equal(await says(red),'Sin usar');assert.equal(await use(red).getAttribute('aria-pressed'),'false');assert.match(await toggle.innerText(),/5 de 6 en uso/);
  // A spool locked to a part can be kept to it alone; its lock stays.
  assert.equal(plate,'Sunflower Yellow');assert.equal(await says(yellow),'Placa y otras');await use(yellow).click();assert.equal(await says(yellow),'Solo en Placa');
  const onlyPlate=async()=>assert((await titles()).every(title=>(title.match(/Sunflower Yellow/g)||[]).length===1&&title.includes('Placa · Sunflower Yellow')&&!title.includes('Red')));
  for(let i=0;i<4;i++){await onlyPlate();if(await page.locator('#owned-next').isEnabled())await page.click('#owned-next');}
  assert.equal(await page.locator('#library-count').innerText(),'6');assert.deepEqual(await conf(),c);
  await page.reload();await ready();assert.deepEqual(await conf(),c);
  await page.click('#nav-customize');await page.click('#editor-tabs [data-panel=themes]');await openList();assert.equal(await says(yellow),'Solo en Placa');assert.equal(await says(red),'Sin usar');
  // By hand, one left out can still go on one part; without that lock it is left out again, and the yellow is free again.
  await part('plate').locator('.theme-part-spool').click();await page.locator('dialog.part-picker [data-spool="'+red+'"]').click();await page.evaluate(()=>flan36.settled());
  assert.equal(await says(red),'Solo en Placa');assert.equal(await says(yellow),'PLA Basic');assert((await titles()).every(title=>(title.match(/Red/g)||[]).length===1));
  await page.click('#free-parts');assert.equal(await says(red),'Sin usar');
  // From its padlock a color takes the parts chosen and stays off the rest; the others keep changing.
  const gray='Bambu PLA Basic/Cocoa Brown',picker=page.locator('dialog.place-picker'),place=id=>picker.locator('[data-place='+id+']');
  await spoolTile(gray).locator('.theme-part-lock').click();await place('keycaps').click();await page.evaluate(()=>flan36.settled());
  assert.equal(await place('keycaps').getAttribute('aria-pressed'),'true');assert((await titles()).every(title=>(title.match(/Cocoa Brown/g)||[]).length===1&&title.includes('Keycaps · Cocoa Brown')));
  await place('thumbs').click();await page.evaluate(()=>flan36.settled());assert((await titles()).every(title=>(title.match(/Cocoa Brown/g)||[]).length===2&&title.includes('Pulgares · Cocoa Brown')));
  await place('thumbs').click();await picker.getByRole('button',{name:'Listo'}).click();assert(await spoolTile(gray).locator('.theme-part-lock').evaluate(node=>node===document.activeElement));
  assert.equal(await says(gray),'Solo en Keycaps');assert(new Set((await titles()).map(title=>title.match(/Base · (.*?) \//)[1])).size>1);
  c=await conf();for(const side of ['left','right'])assert.equal(spoolById(idOf(c,side,'K01',c.keycaps[side].K01.color)).name,'Cocoa Brown');
  await page.reload();await ready();await page.click('#nav-customize');await page.click('#editor-tabs [data-panel=themes]');await openList();assert.equal(await says(gray),'Solo en Keycaps');
  await page.click('#free-parts');assert.equal(await says(gray),'PLA Basic','without its lock it is one more spool');assert.equal(await use(gray).getAttribute('aria-pressed'),'true');
  for(const id of owned)if(await use(id).getAttribute('aria-pressed')==='true')await use(id).click();
  assert.match(await page.locator('#owned-theme-grid').innerText(),/al menos una bobina/);
  await page.click('#mix-all');assert(await page.locator('#mix-all').isHidden());assert.equal(await cards.count(),6);
  for(const [id,spool] of [['base',silver],['accent','Bambu PETG HF/Black'],['plate',yellow]]){await part(id).locator('.theme-part-spool').click();await page.locator('dialog.part-picker [data-spool="'+spool+'"]').click();await page.evaluate(()=>flan36.settled());}
  c=await conf();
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
  assert.deepEqual(errors,[]);console.log('PASS: '+checked+' proposals, few and without repeats, every color in turn, fewer with each lock, locked parts, one polymer per frame, spools left out or kept to some parts, reload and separate ABS plates in the 3MF.');
 }finally{await browser.close();server.close();fs.rmSync(scratch,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});
