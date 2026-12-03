// SPDX-License-Identifier: GPL-3.0-or-later
// Reproduce concurrent module/cache requests that reset local server connections.
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.env.FLAN36_PREVIEW_URL||'http://127.0.0.1:8770';
(async()=>{
 const browser=await chromium.launch(),views=[];
 try{
  await Promise.all([0,1,2].map(async tab=>{
   const page=await browser.newPage(),errors=[],failed=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('requestfailed',r=>failed.push({url:r.url(),error:r.failure()?.errorText}));
   await page.goto(base+'/configure/demo.html?display=ported&view=displays');
   await page.waitForFunction(()=>Object.keys(window.flanPorted?.inspect().frames?.designs||{}).length===19);
   await page.waitForFunction(()=>document.querySelector('.local-label').textContent.includes('sin conexión'));
   const generation=await page.evaluate(()=>flanPorted.inspect().generation);
   await page.waitForFunction(n=>flanPorted.inspect().generation>n,generation);
   views.push({tab,errors,failed});assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
  }));
  fs.writeFileSync(path.resolve(__dirname,'../../build/display-preview/startup-check.json'),JSON.stringify({pass:true,views},null,2)+'\n');
  console.log('PASS: three concurrent simulator tabs, Wasm animation and complete offline caches without failed requests');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
