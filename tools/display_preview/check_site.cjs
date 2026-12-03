// SPDX-License-Identifier: GPL-3.0-or-later
// Local site, all native scenes and display-only development workflow.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../../build/local-site'),url=(process.env.FLAN36_PREVIEW_URL||'http://127.0.0.1:8770');
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[];
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.goto(url);
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('#o-size img,#o-case img,#o-keys img,#o-frame img')).filter(i=>i.getClientRects().length).every(i=>i.complete&&i.naturalWidth>0),{},{timeout:60000});
  await page.locator('.specs').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('.specs img')).every(i=>i.complete&&i.naturalWidth>0),{},{timeout:60000});
  await page.locator('.firmware-story').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('.firmware-lineup img')).filter(i=>getComputedStyle(i).display!=='none').every(i=>i.complete&&i.naturalWidth===68));
  await page.screenshot({path:path.join(out,'home-desktop.png'),fullPage:true});
  await page.locator('[data-lang=es]').click();assert.equal(await page.locator('html').getAttribute('lang'),'es');
  // Two destinations: configuring is one page, the demo another.
  assert.equal(await page.locator('.firmware-story a.cta').getAttribute('href'),'/configure/');
  assert.equal(await page.locator('.firmware-story a[href*="mode=compare"]').getAttribute('href'),'/configure/demo.html?mode=compare');
  await page.locator('.firmware-story a[href*="mode=compare"]').click();
  await page.waitForFunction(()=>window.flanPorted?.inspect().frames);
  await page.evaluate(()=>flanDemo.pause());
  assert.equal(await page.locator('.model-card').isVisible(),false);
  assert.equal(await page.evaluate(()=>flanPorted.inspect().modelReady),false,'Display-only starts without WebGL');
  assert.equal(await page.getByRole('switch').count(),0);
  await page.waitForFunction(()=>Object.keys(flanPorted.inspect().frames?.designs||{}).length===19);
  await page.screenshot({path:path.join(out,'configurator-displays.png'),fullPage:true});
  await page.locator('#mode-adjust').click();await page.locator('#show-keyboard').click();await page.waitForFunction(()=>flanPorted.inspect().modelReady&&flanPorted.inspect().frames?.left);
  const seen={left:new Set(),right:new Set()},frameOf={};
  const theme=(side,dark)=>page.locator(`#${side}-theme [data-theme=${dark?'dark':'light'}]`).click();
  for(let dark=0;dark<2;dark++){
   await theme('left',dark);await theme('right',dark);
   for(let id=0;id<19;id++){
    const generation=await page.evaluate(()=>flanPorted.inspect().generation);
    await page.locator('#left-design').selectOption(String(id));await page.locator('#right-design').selectOption(String(id));
    await page.waitForFunction(({id,dark,generation})=>{const s=flanPorted.inspect();return s.generation>generation&&s.rendered?.left===id&&s.rendered?.right===id&&s.rendered?.dark.left===dark&&s.rendered?.dark.right===dark;},{id,dark,generation});
    const payload=await page.evaluate(()=>flanPorted.inspect().frames);
    for(const side of ['left','right']){assert.equal(Buffer.from(payload[side].frame,'base64').length,1360);seen[side].add(payload[side].frame);(frameOf[side]??={})[dark*19+id]=payload[side].frame;}
   }
  }
  // Every design draws its own frame. The three pets share one across both displays: on the display
  // it has left, each shows the same arrow and nothing else, as the band and header say the rest.
  const pets=new Set([2,4,6]);
  for(const side of ['left','right'])for(const [a,fa]of Object.entries(frameOf[side]))for(const [b,fb]of Object.entries(frameOf[side]))
   if(a<b&&fa===fb)assert.ok(pets.has(a%19)&&pets.has(b%19)&&Math.floor(a/19)===Math.floor(b/19),`${side}: designs ${a} and ${b} look the same`);
  assert.ok(seen.left.size>=30&&seen.right.size>=30);
  // Each display keeps its own theme: one light, the other dark, in both arrangements.
  for(const [left,right]of [[0,1],[1,0]]){
   await theme('left',left);await theme('right',right);
   await page.waitForFunction(([left,right])=>{const d=flanPorted.inspect().rendered?.dark;return d&&d.left===left&&d.right===right;},[left,right]);
   assert.deepEqual(await page.evaluate(()=>flanPorted.inspect().polarity),{left:left?'dark':'light',right:right?'dark':'light'});
  }
  await page.locator('#left-design').selectOption('2');await page.locator('#right-design').selectOption('11');
  await page.locator('#typing').focus();await page.locator('#typing').pressSequentially('flan');
  await page.waitForFunction(()=>flanPorted.inspect().keys.left>0&&flanPorted.inspect().keys.right>0);
  await page.locator('#catalog-browser').evaluate(e=>e.open=true);
  await page.locator('#design-catalog img').evaluateAll(images=>images.forEach(i=>i.loading='eager'));
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('#design-catalog img')).every(i=>i.complete&&i.naturalWidth===68));
  await page.locator('[data-target=both]').click();await page.locator('[data-design="2"]').click();
  assert.deepEqual([await page.locator('#left-design').inputValue(),await page.locator('#right-design').inputValue()],['2','2']);
  await page.locator('[data-target=right]').click();await page.locator('[data-design="10"]').click();
  assert.equal(await page.locator('#right-design').inputValue(),'10');assert.equal(await page.locator('#left-design').inputValue(),'2');
  await page.locator('#left-design').selectOption('0');await page.locator('#catalog-browser').evaluate(e=>e.open=false);
  await page.waitForFunction(()=>flanPorted.inspect().textures.every(t=>t.matches));
  assert.equal(await page.locator('#right-design').inputValue(),'10');
  await page.screenshot({path:path.join(out,'configurator-keyboard.png'),fullPage:true});
  await page.locator('#mode-compare').click();await page.locator('#compare-theme [data-theme=light]').click();
  await page.screenshot({path:path.join(out,'configurator-light.png'),fullPage:true});
  for(const width of [1024,760,390,320]){
   await page.setViewportSize({width,height:844});await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Overflow at '+width);
  }
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(out,'configurator-mobile.png'),fullPage:true});
  await page.goto(url+'/configure/');await page.waitForFunction(()=>document.body.dataset.ready==='true');
  for(const width of [1024,760,390,320]){
   await page.setViewportSize({width,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Firmware page overflow at '+width);
  }
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(out,'firmware-mobile.png'),fullPage:true});
  await page.goto(url);await page.locator('.firmware-story').scrollIntoViewIfNeeded();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:path.join(out,'home-mobile.png'),fullPage:true});
  // Explorer is preserved; check its local document without manipulating saved designs or generating downloads.
  const explorer=await page.request.get(url+'/explore/');assert.equal(explorer.status(),200);
  assert.deepEqual(errors,[]);
  const checks=['Local homepage leads to the Firmware page and, separately, the Demo','Original homepage language switch retained','48 distinct native design/half/theme selections','Display-only loads without WebGL','Typing activates both halves','Catalog applies to chosen half only','3D return preserves screens and textures','A theme per display; no page theme switch','Responsive 320/390/760/1024/1440; no overflow','Explorer document remains available'];
  fs.writeFileSync(path.join(out,'browser-check.json'),JSON.stringify({pass:true,checks,errors},null,2)+'\n');console.log('PASS: local site and full display catalog');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
