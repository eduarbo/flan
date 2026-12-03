// SPDX-License-Identifier: GPL-3.0-or-later
// One flat comparison, one live pair; previewing preserves the saved firmware.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const out=path.resolve(__dirname,'../../build/review-ui-20261201'),base=process.env.FLAN36_PREVIEW_URL||'http://127.0.0.1:8770';fs.mkdirSync(out,{recursive:true});
const retained=require('../../design/proposals/panoramas-20261130/catalog.json').filter(e=>e.shortlisted).map(e=>e.id+19),active=[...Array(19).keys()].filter(i=>![9,17,18].includes(i)).concat(retained);
(async()=>{const browser=await chromium.launch(),errors=[];try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.on('pageerror',e=>errors.push(e.message));
 const ready=()=>page.waitForFunction(()=>document.body.dataset.ready==='true');
 const wait=()=>page.waitForFunction(()=>{const s=window.flanPorted?.inspect();return s?.frames?.designs&&Object.keys(s.frames.designs).sort().join(',')===[...document.querySelectorAll('.comparison-card:not([hidden])')].map(e=>e.dataset.compareDesign).sort().join(',');});
 await page.goto(base+'/configure/demo.html?mode=compare&group=shortlist&perPage=6');await ready();await wait();
 assert.equal(new URL(page.url()).pathname,'/configure/');assert.equal(await page.locator('iframe,#keyboard,[data-filter]').count(),0);assert.equal(await page.locator('.bench').isVisible(),false);
 assert.equal(await page.locator('.comparison-card').count(),active.length);
 const seen=[];for(let i=0;i<Math.ceil(active.length/6);i++){await wait();seen.push(...await page.locator('.comparison-card:visible').evaluateAll(cs=>cs.map(c=>Number(c.dataset.compareDesign))));if(i+1<Math.ceil(active.length/6))await page.locator('#comparison-pages [aria-label="Página siguiente"]').click();}assert.deepEqual(seen,active);
 await page.locator('#compare-search').fill('Órbita');await wait();assert.equal(await page.locator('.comparison-card:visible').count(),1);
 await page.locator('#comparison-play').click();await page.waitForTimeout(300);
 const before=await page.evaluate(()=>({frame:flanPorted.inspect().frames.designs[19].left.frame,time:flanPorted.inspect().time,bg:getComputedStyle(document.documentElement).getPropertyValue('--bg0')}));
 await page.locator('[data-theme-for="19"]').click();await page.waitForFunction(f=>flanPorted.inspect().frames.designs[19].left.frame!==f,before.frame);
 assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--bg0')),before.bg);assert.equal(await page.evaluate(()=>flanPorted.inspect().time),before.time);
 await page.locator('#comparison-play').click();const moving=await page.evaluate(()=>flanPorted.inspect().frames.designs[19].right.frame);await page.waitForFunction(f=>flanPorted.inspect().frames.designs[19].right.frame!==f,moving);
 await page.locator('#compare-all').click();for(const size of [1,2,6,12]){await page.locator(`#comparison-quantity [data-size="${size}"]`).click();await wait();assert.equal(await page.locator(`#comparison-quantity [data-size="${size}"]`).getAttribute('aria-pressed'),'true');assert.equal(await page.locator('.comparison-card:visible').count(),size);}
 await page.locator('#compare-search').fill('Órbita');await wait();await page.screenshot({path:path.join(out,'comparison-desktop.png')});
 const saved=await page.evaluate(()=>flanFirmware.config());await page.getByRole('button',{name:'Probar Órbita',exact:true}).click();
 await page.waitForFunction(()=>flanFirmware.displays().shown.left===19&&flanFirmware.displays().frames?.left);
 assert.equal(await page.locator('#comparison').isVisible(),false);assert.equal(await page.locator('.bench').isVisible(),true);assert.equal(await page.locator('.bench canvas').count(),2);assert.deepEqual(await page.evaluate(()=>flanFirmware.config()),saved);
 assert.equal(await page.locator('#trial-notice').isVisible(),true);for(const id of ['generate-firmware','save-configuration','export-configuration'])assert.equal(await page.locator('#'+id).isDisabled(),true);
 await page.locator('[data-jump=keys]').click();await page.locator('#keys-mode [data-mode=test]').click();await page.locator('#typing').focus();await page.keyboard.down('Shift');
 await page.waitForFunction(()=>flanFirmware.displays().state.left.modifiers!==0);await page.keyboard.up('Shift');
 await page.keyboard.down('Digit5');await page.waitForFunction(()=>flanFirmware.keys().layer===4);await page.keyboard.up('Digit5');await page.keyboard.press('a');
 await page.locator('#restore-firmware-preview').click();assert.deepEqual(await page.evaluate(()=>flanFirmware.config()),saved);
 await page.locator('[data-jump=displays]').click();await page.locator('#design-search').fill('deriva');await page.locator('#designs [data-design="36"]').click();
 await page.waitForFunction(()=>flanFirmware.displays().shown.left===36);assert.equal(await page.locator('#study-controls select').inputValue(),'255');
 const progress=await page.evaluate(()=>localStorage.getItem('flan.otter.growth.v1'));await page.locator('#study-controls select').selectOption('3');await page.waitForTimeout(1000);assert.equal(await page.evaluate(()=>localStorage.getItem('flan.otter.growth.v1')),progress);
 assert.deepEqual(await page.evaluate(()=>flanFirmware.config()),saved);await page.locator('#restore-firmware-preview').click();
 await page.goto(base+'/configure/?left=16&right=16#displays');await ready();await page.waitForFunction(()=>flanFirmware.displays().shown.left===16);assert.deepEqual(await page.evaluate(()=>flanFirmware.config()),saved);
 await page.reload();await ready();assert.deepEqual(await page.evaluate(()=>flanFirmware.config()),saved);
 await page.locator('#restore-firmware-preview').click();assert.equal(new URL(page.url()).searchParams.has('left'),false);
 await page.goto(base+'/configure/demo.html?mode=compare&compare=9,17,18,28,38,48,51,52,53,54,56&left=51&right=28');await ready();await wait();
 for(const id of [9,17,18,28,38,48,51,52,53,54,56])assert.equal(await page.locator(`[data-compare-design="${id}"],#designs [data-design="${id}"]`).count(),0);
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'integration.json'),JSON.stringify({pass:true,catalog:active,retained},null,2)+'\n');
 console.log(`PASS: ${active.length} designs, flat search, 1–12/page, per-combo themes, exclusive compare/edit, live keymap and preserved configuration/pet age`);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
