// SPDX-License-Identifier: GPL-3.0-or-later
// Run against the local build, or set FLAN36_EXPLORER_URL to a staged or deployed explorer.
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');

(async()=>{
 const server=await require('./serve-docs.cjs')(),base=process.env.FLAN36_EXPLORER_URL||server.base+'explore/';
 const browser=await chromium.launch({executablePath:process.env.FLAN36_BROWSER,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'flan-owned-check-'));
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('flan.lang','es'));
  await page.goto(base+'?size=flan46&diagnostics#build-solder');
  await page.waitForFunction(()=>window.flan36?.settled);await page.evaluate(()=>flan36.settled());
  const guide=page.locator('#build-assembly .solder-map');
  assert.match(await guide.locator('#face').textContent(),/Flan46.*Izquierda.*Reverso/);
  assert.equal(await guide.locator('#map text').count(),23);
  // Every diode is drawn in place with its stripe on the cathode: to the right at each position of this view.
  assert.match(await guide.locator('#instruction').textContent(),/La orientación importa/);
  const stripes=await guide.locator('#map .diode').evaluateAll(nodes=>nodes.map(g=>{const at=r=>r.getBoundingClientRect(),rects=g.querySelectorAll('rect'),body=at(rects[2]),stripe=at(rects[3]);return stripe.x+stripe.width/2-body.x-body.width/2;}));
  assert.equal(stripes.length,23);assert(stripes.every(offset=>offset>0));
  assert.equal(await guide.locator('#detail svg').count(),2);
  // A user reading the close-up must be able to advance without scrolling back to the toolbar.
  await guide.locator('#detail svg').first().evaluate(node=>node.scrollIntoView({block:'start',behavior:'instant'}));
  const nextPoint=await guide.locator('#next').evaluate(button=>{
   const box=button.getBoundingClientRect(),x=box.x+box.width/2,y=box.y+box.height/2;
   return {x,y,visible:button.contains(button.getRootNode().elementFromPoint(x,y))};   // the label is a span inside the button
  });
  assert(nextPoint.visible);await page.mouse.click(nextPoint.x,nextPoint.y);
  assert.equal(await guide.locator('#step [aria-pressed=true]').getAttribute('data-step'),'1');
  // The sockets repeat one joint, so the board marks both pads of all 23 and there is no close-up to page through.
  assert.equal(await guide.locator('#map [data-ref]').count(),23);assert.equal(await guide.locator('#map circle').count(),23*2*2);
  assert(await guide.locator('#detail').isHidden());
  for(const direction of ['prev','next']){
   const title=await guide.locator('#heading').boundingBox(),controls=await guide.locator('#controls').boundingBox();
   assert(title.y>=controls.y+controls.height&&title.y<controls.y+controls.height+65);
   await guide.locator('#'+direction).press('Enter');
  }
  await guide.locator('#side [data-side=right]').click();await guide.locator('#step [data-step="4"]').click();
  assert.match(await guide.locator('#face').textContent(),/Derecha.*Cara de teclas/);
  assert.match(await guide.locator('#detail').textContent(),/1 BAT\+.*2 GND/);
  for(const half of ['left','right']){
   await guide.locator('#side [data-side='+half+']').click();
   const padLabels=await guide.locator('#detail [data-pin]').evaluateAll(labels=>labels.map(label=>({
    text:label.textContent,x:Number(label.getAttribute('x')),y:Number(label.getAttribute('y'))
   })));
   // Compare the labels to the actual fabrication pad coordinates in the top-view bitmap.
   const pins=require('../design/solder-boards.json').flan46[half].parts.J1;
   const pads=['1','2'].map(n=>pins.find(p=>p[2]===n));
   await guide.locator('#detail svg image[href^="data:image/"]').waitFor({state:'attached'});
   for(const [i,tag] of ['1 BAT+','2 GND'].entries()){
    const label=padLabels.find(l=>l.text===tag);assert(Math.abs(label.y-pads[i][1])<.1);assert((label.x-pads[i][0])*(half==='left'?1:-1)>1);   // outside the jack, whose opening faces the keys
   }
  }
  await page.click('#nav-customize');await page.click('#editor-tabs [data-panel=themes]');await page.click('#my-spools');
  const library=page.locator('dialog.spool-library'),search=library.getByRole('searchbox');
  await library.getByRole('button',{name:'Probar temas'}).click();assert.match(await library.innerText(),/Agrega una bobina/);
  await library.getByRole('button',{name:'Elegir bobinas'}).click();
  const codes={'11102':'Ash Gray','10402':'Sunflower Yellow','10200':'Red','10501':'Bambu Green','10603':'Cyan','10502':'Mistletoe Green','10100':'Jade White','10101':'Black','33102':'Black'};
  for(const [code,name] of Object.entries(codes)){
   await search.fill('('+code+')');const row=library.locator('button[data-owned-spool]');
   assert.equal(await row.count(),1);assert.equal(await row.locator('strong').innerText(),name);
   assert.match(await row.locator('.filament-series').innerText(),new RegExp(code));
   if(['33102','10101','10402','10501'].includes(code))await row.click();
  }
  for(const [brand,line] of [['SUNLU','PETG'],['Overture','PETG'],['ELEGOO','Rapid PETG'],['Bambu Lab','PETG HF']]){
   await search.fill('Black');await library.getByRole('group',{name:'Marca',exact:true}).getByRole('button',{name:brand,exact:true}).click();
   await library.getByRole('group',{name:'Material',exact:true}).getByRole('button',{name:'PETG',exact:true}).click();
   const ranges=library.getByRole('group',{name:'Línea de filamento'});
   if(await ranges.isVisible())await ranges.getByRole('button',{name:line,exact:true}).click();
   const row=library.locator('[data-owned-spool]').first();assert.match(await row.innerText(),/Black/);
   const badge=await row.locator('.filament-series b').evaluate(el=>getComputedStyle(el,'::before').backgroundImage);
   assert.match(badge,/data:image\/png/);
   await library.getByRole('button',{name:'Limpiar filtros'}).click();
  }
  await library.getByRole('button',{name:'Probar temas'}).click();
  const choices=page.locator('#owned-theme-grid');
  await library.waitFor({state:'detached'});
  assert.equal(await choices.locator('[data-recipe]').count(),6);
  await choices.locator('img[src^="data:image/png"]').first().waitFor({state:'visible'});
  await choices.locator('[data-recipe=PLA]').first().click();
  assert.equal(await choices.locator('[data-recipe=PLA]').first().getAttribute('aria-pressed'),'true');
  for(const part of ['base','plate','frame','keycaps','thumbs']){
   await page.click('#theme-parts [data-theme-part='+part+'] .theme-part-spool');await page.click('dialog.part-picker [data-spool="Bambu PETG HF/Black"]');
  }
  assert.equal(await page.locator('dialog[open]').count(),0);
  const config=()=>page.evaluate(()=>flan36.snapshot().configuration);
  const black=await config(),petg='Bambu PETG HF/Black',bound=(half,slot,hex,c=black)=>c.part_filaments?.[half]?.[slot]||c.filaments[half][hex];
  for(const half of ['left','right']){
   const cs=black.cases[half],frame=black.frames[half];
   for(const [slot,hex] of [['base',cs.base_color],['plate',cs.plate_color],['frame',frame.color],...Object.entries(frame.accents),...Object.entries(black.keycaps[half]).map(([ref,key])=>[ref,key.color])])assert.equal(bound(half,slot,hex),petg,slot);
  }
  await page.click('#quick-print-open');await page.click('#print-printer [data-value="X2D"]');await page.click('#print-scope [data-value=shells]');
  const download=page.waitForEvent('download');await page.click('#print-project');const file=path.join(scratch,'shells.3mf');
  await (await download).saveAs(file);
  const cfg=JSON.parse(cp.execFileSync('unzip',['-p',file,'Metadata/project_settings.config'],{encoding:'utf8'}));
  assert.deepEqual(cfg.filament_type,['PETG']);assert.deepEqual(cfg.filament_settings_id,['Bambu PETG HF @BBL X2D 0.4 nozzle']);
  await page.keyboard.press('Escape');
  if(!await page.locator('#theme-filaments').evaluate(el=>el.open))await page.click('#theme-filaments > summary');
  await page.click('#theme-spool-list button:first-child');const picker=page.locator('dialog.filament-picker');
  assert.equal((await picker.locator('h3').first().innerText()).toLowerCase(),'mis bobinas');
  const ids=await picker.locator('[data-spool]').evaluateAll(rows=>rows.map(r=>r.dataset.spool));
  assert.equal(ids.length,new Set(ids).size);assert.equal(await picker.locator('h3 + .spool-grid').first().locator('button').count(),4);
  await picker.getByRole('searchbox').fill('Black Bambu PETG HF');assert.equal(await picker.locator('[data-spool]').count(),1);
  await picker.locator('[data-spool]').click();
  await page.reload();await page.waitForFunction(()=>window.flan36?.settled);
  assert.equal(bound('left','base','#000000',await config()),petg);
  await page.click('#nav-customize');await page.click('#editor-tabs [data-panel=themes]');await page.click('#my-spools');
  for(const code of ['10200','10100']){
   await library.getByRole('searchbox').fill(code);await library.locator('[data-owned-spool]').click();
  }
  await library.getByRole('button',{name:'Probar temas'}).click();
  // The locked parts survive the reload.
  assert.equal(await page.locator('#theme-parts .locked').count(),5);await page.click('#free-parts');await page.click('#owned-next');
  const recipe=choices.locator('[data-recipe=PLA]').first();await recipe.click();
  const themeName=await page.locator('#theme-current').innerText(),saved=(await config()).filaments;
  assert.equal(themeName,'Mis bobinas');
  await page.click('#owned-previous');
  assert.equal(await choices.locator('[aria-pressed=true]').count(),0);
  assert.equal(await page.locator('#theme-current').innerText(),themeName);
  await page.reload();await page.waitForFunction(()=>window.flan36?.settled);await page.evaluate(()=>flan36.settled());
  assert.deepEqual((await config()).filaments,saved);assert.equal(await page.locator('#theme-current').innerText(),themeName);
  assert.deepEqual(errors,[]);console.log('PASS: integrated solder maps, product codes, logos, owned filters and recipes, PETG HF X2D 3MF and reload.');
 }finally{await browser.close();server.close();fs.rmSync(scratch,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
