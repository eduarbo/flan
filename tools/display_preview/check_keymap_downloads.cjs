// SPDX-License-Identifier: GPL-3.0-or-later
// Select real profiles in the Firmware page and verify the resulting local downloads.
const allowance=Number(/^DISPLAY_ALLOWANCE = ([\d_]+)$/m.exec(require('node:fs').readFileSync(require('node:path').join(__dirname,'check_ported.py'),'utf8'))[1].replace(/_/g,''));
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {base,config,open,profile,generate,saveZip}=require('./firmware_page.cjs');
const out=path.resolve(__dirname,'../../build/display-preview/keymaps');
(async()=>{const browser=await chromium.launch(),errors=[],results=[];
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}});page.on('pageerror',e=>errors.push(e.message));
  await open(page);
  for(const keymap of ['eduarbo','colemak-dh']){
   if(keymap!=='eduarbo')await profile(page,keymap);
   const {submitted,receipt}=await generate(page,config(keymap));
   assert.equal(receipt.runtime_theme_toggle,false);assert.equal(receipt.power_off_key,false);
   const downloaded=await(await page.request.get(`${base}/api/firmware-build/${submitted.id}/configuration.json`)).json();assert.deepEqual(downloaded,config(keymap));
   // Without the optional keys the budget is stock flash plus what the display module adds in every build.
   for(const side of ['left','right']){const half=receipt.halves[side];assert.ok(half.resources.flash<=half.budget.flash);assert.equal(half.budget.flash-half.stock_resources.flash,allowance);}
   await saveZip(page,path.join(out,keymap+'-firmware.zip'));
   results.push({keymap,id:submitted.id,resources:receipt.halves});
  }
  assert.notEqual(results[0].id,results[1].id);
  await profile(page,'classic');
  assert.equal(await page.locator('#artifact-options').isVisible(),false,'Changing layout invalidates downloads');
  assert.equal(await page.locator('#installation').isVisible(),false,'The installer needs files for this configuration');
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(out,'downloads-check.json'),JSON.stringify({pass:true,results,errors},null,2)+'\n');
  console.log('PASS: both keymaps generate verified UF2/ZIP downloads; profile changes invalidate stale downloads');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
