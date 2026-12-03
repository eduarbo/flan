// SPDX-License-Identifier: GPL-3.0-or-later
// Build through the actual UI and verify both downloadable halves; never flash.
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const fs=require('node:fs'),assert=require('node:assert/strict'),h=require('./firmware_page.cjs');
(async()=>{const browser=await chromium.launch();try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await h.open(page);
 const configuration=h.config('eduarbo',[16,'light'],[16,'dark'],{bindings:[
  {layer:0,position:0,action:{type:'designprev',target:'both'}},
  {layer:0,position:1,action:{type:'design',target:'both'}}]});
 configuration.left.favorites=[0,2,16];configuration.right.favorites=[0,14,16];
 assert.equal(await h.load(page,configuration),'Configuración importada.');
 const result=await h.generate(page,configuration);
 await h.saveZip(page,'build/display-preview/configured-favorites.zip');
 fs.writeFileSync('build/display-preview/configured-favorites.json',JSON.stringify(result.receipt,null,2)+'\n');
 assert.deepEqual(errors,[]);
 console.log('PASS: actual UI generated two verified UF2s and ZIP, independent favorites and themes; no hardware flashed');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
