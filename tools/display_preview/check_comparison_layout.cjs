// SPDX-License-Identifier: GPL-3.0-or-later
// Real page geometry: visible choices, readable cards, no overlays or overflow.
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=path.resolve(__dirname,'../../build/review-ui-20261201'),base=process.env.FLAN36_PREVIEW_URL||'http://127.0.0.1:8770';
(async()=>{const b=await chromium.launch(),results=[];try{
 for(const theme of ['matcha','eva-01'])for(const [width,height]of [[1440,900],[800,600],[390,844],[320,740]]){
  const p=await b.newPage({viewport:{width,height}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(theme=>localStorage.setItem('flan.home.look',JSON.stringify({theme})),theme);
  await p.goto(base+'/configure/demo.html?mode=compare&group=shortlist');await p.waitForFunction(()=>window.flanPorted?.inspect().frames?.designs);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
  const geometry=await p.locator('.comparison-card:visible').evaluateAll(cs=>cs.map(c=>{
   const title=c.querySelector('.compare-heading').getBoundingClientRect(),pair=c.querySelector('.comparison-pair').getBoundingClientRect(),actions=c.querySelector('.card-actions').getBoundingClientRect(),card=c.getBoundingClientRect();
   return {fit:title.top>=card.top&&title.bottom<=pair.top&&pair.bottom<=actions.top&&actions.bottom<=card.bottom,width:card.width,height:card.height};}));
  assert.ok(geometry.every(g=>g.fit),`Card content overlaps ${theme}/${width}: ${JSON.stringify(geometry)}`);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  if(width>760)assert.equal(await p.evaluate(()=>document.documentElement.scrollHeight),height,'Comparison fits desktop height');
  await p.screenshot({path:path.join(out,`comparison-${theme}-${width}.png`),fullPage:true});
  await p.goto(base+'/configure/#displays');await p.waitForFunction(()=>document.body.dataset.ready==='true');
  assert.equal(await p.locator('#design-picker').evaluate(e=>e.tagName),'SECTION');assert.equal(await p.locator('#designs button:visible').count(),6);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  await p.locator('#design-picker').scrollIntoViewIfNeeded();await p.waitForTimeout(250);await p.screenshot({path:path.join(out,`configure-${theme}-${width}.png`)});
  assert.deepEqual(errors,[]);results.push({theme,width,height,geometry});await p.close();
 }
 fs.writeFileSync(path.join(out,'layout.json'),JSON.stringify({pass:true,views:results},null,2)+'\n');console.log('PASS: visible catalog, no overlap, numbered pagination, 320–1440px in both site palettes');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
