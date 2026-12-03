// SPDX-License-Identifier: GPL-3.0-or-later
// The gallery must not keep hidden firmware instances rendering during navigation.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const {open,thumbnail,design,current,noOverflow}=require('./firmware_page.cjs');
(async()=>{
 const browser=await chromium.launch(),errors=[],evidence={};
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  page.on('pageerror',e=>errors.push(e.message));await open(page);
  assert.equal(await page.locator('#design-picker').evaluate(e=>e.tagName),'SECTION');
  await page.waitForTimeout(250);evidence.closed=await page.evaluate(()=>flanBrowser.stats());
  assert.ok(evidence.closed.instances<=16,'At most the current page and selected pair are instantiated');
  const saved=await current(page);
  await thumbnail(page,0);await page.waitForTimeout(250);evidence.gallery=await page.evaluate(()=>flanBrowser.stats());
  assert.equal(await page.locator('#designs button:not([hidden])').count(),6);
  assert.ok(evidence.gallery.instances<=16,'Six visible designs plus the selected pair');
  await thumbnail(page,18);assert.ok(await page.locator('#designs [data-design="18"]').isVisible());
  await page.setViewportSize({width:1440,height:650});await page.locator('[data-jump=keys]').click();
  await page.waitForFunction(()=>[...document.querySelectorAll('#designs button:not([hidden])')].every(e=>e.getBoundingClientRect().top>=innerHeight));
  await page.waitForTimeout(300);evidence.returned=await page.evaluate(()=>flanBrowser.stats());
  assert.ok(evidence.returned.instances<=4);assert.deepEqual(await current(page),saved);await page.setViewportSize({width:1440,height:1000});
  // A design from the last page is usable and the saved pair survives navigation.
  await design(page,'right',18);assert.equal((await current(page)).right.design,18);
  await page.locator('[data-jump=settings]').click();await page.locator('[data-jump=displays]').click();
  assert.equal((await current(page)).right.design,18);
  await page.screenshot({path:path.resolve(__dirname,'../../build/display-preview/visibility-desktop.png')});
  await page.setViewportSize({width:390,height:844});await noOverflow(page);
  await page.locator('[data-jump=install]').click();
  // Smooth scrolling can keep a thumbnail visible beyond 400 ms on a long phone page.
  await page.waitForFunction(()=>document.getElementById('install').getBoundingClientRect().top<innerHeight&&
   [...document.querySelectorAll('.screen-pair,#designs button:not([hidden])')].every(e=>{
    const r=e.getBoundingClientRect();return r.bottom<=0||r.top>=innerHeight;
   }));
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const before=await page.evaluate(()=>flanBrowser.stats());await page.waitForTimeout(700);
  const after=await page.evaluate(()=>flanBrowser.stats());assert.equal(after.requests,before.requests,'Nothing visible: no render requests');
  await page.locator('[data-jump=displays]').click();await thumbnail(page,18);await noOverflow(page);
  await page.screenshot({path:path.resolve(__dirname,'../../build/display-preview/visibility-mobile.png')});
  await page.setViewportSize({width:320,height:740});await noOverflow(page);
  assert.deepEqual(errors,[]);evidence.errors=errors;evidence.pass=true;
  fs.writeFileSync(path.resolve(__dirname,'../../build/display-preview/visibility-check.json'),JSON.stringify(evidence,null,2)+'\n');
  console.log('PASS: visible catalog, six-design pages, preserved selection, offscreen suspension, 320/390/1440px');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
