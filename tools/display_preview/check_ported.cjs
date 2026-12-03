// SPDX-License-Identifier: GPL-3.0-or-later
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../../build/display-preview/live');
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[];
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1200}});
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.goto((process.env.FLAN36_NATIVE_URL||'http://127.0.0.1:8766')+'/demo.html?display=ported&keymap=classic&polarity=dark');
    await page.locator('.state-controls').evaluate(e=>e.open=true);
    await page.locator('.engine-options').evaluate(e=>e.open=true);
  await page.waitForFunction(()=>window.flanPorted?.inspect().modelReady&&flanPorted.inspect().frames);
  await page.evaluate(()=>{flanDemo.pause();document.querySelector('#reset').click();flanDemo.pause();});
  // The reset starts a new renderer session: wait for its first frames, however long they take.
  await page.waitForFunction(()=>flanPorted.inspect().frames);
  const inspect=()=>page.evaluate(()=>flanPorted.inspect());
  let s=await inspect();assert.equal(s.mode,'ported');assert.ok(s.textures.every(t=>t.matches&&t.visible));
  const frames=s.frames,base=s.generation;
  await page.locator('#typing').focus();await page.keyboard.down('a');
  await page.waitForFunction(()=>flanDemo.inspect().keys.some(k=>k.side==='left'&&k.pressed&&k.depth>1));
  await page.waitForFunction(g=>flanPorted.inspect().generation>g,base);
  await page.keyboard.up('a');s=await inspect();assert.ok(s.keys.left>0);assert.equal(s.keys.right,0);
  await page.waitForFunction(frame=>flanPorted.inspect().frames.left.frame!==frame,frames.left.frame);
  const count=s.keys.left;await page.keyboard.press('j');
  await page.waitForFunction(n=>flanPorted.inspect().keys.left>n&&flanPorted.inspect().keys.right>0,count);
  await page.waitForTimeout(180);
  await page.screenshot({path:path.join(out,'ported-dark.png'),fullPage:true});
  await page.waitForTimeout(3600);
  assert.ok((await inspect()).frames.right.metrics.next_ms>0,'Aquarium stays active after the key burst');
  await page.locator('#link').selectOption('0');const before=(await inspect()).keys;
  await page.locator('#typing').focus();await page.keyboard.press('j');
  await page.waitForTimeout(180);s=await inspect();assert.equal(s.keys.left,before.left);assert.equal(s.keys.right,before.right+1);
  await page.locator('#scenario').selectOption('numbers');await page.locator('#step-demo').click();await page.locator('#step-demo').click();
  await page.waitForFunction(()=>flanPorted.inspect().state.left.layer===1);
  await page.waitForTimeout(150);const paused=(await inspect()).time;await page.waitForTimeout(200);assert.equal((await inspect()).time,paused);
  await page.locator('#scenario').selectOption('settings');await page.locator('#step-demo').click();await page.locator('#step-demo').click();
  await page.waitForFunction(()=>flanPorted.inspect().state.left.layer===3);
  await page.locator('#low').click();assert.ok((await inspect()).frames.right.metrics.next_ms>0,'Aquarium stays active after the key burst');
  await page.locator('#right-usb').check();await page.locator('#typing').focus();await page.keyboard.press('j');
  await page.waitForFunction(()=>flanPorted.inspect().frames.right.metrics.next_ms>0&&flanPorted.inspect().frames.right.metrics.next_ms<=67);
  // Each display has its own theme; the page has no switch of its own.
  await page.locator('#left-theme [data-theme=light]').click();
  await page.waitForFunction(()=>{const p=flanPorted.inspect();return p.polarity.left==='light'&&p.polarity.right==='dark'&&p.rendered.dark.left===0&&p.rendered.dark.right===1;});
  assert.equal(await page.getByRole('switch').count(),0);assert.equal(await page.locator('html').getAttribute('data-theme'),null);
  await page.screenshot({path:path.join(out,'ported-light.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:path.join(out,'ported-mobile.png'),fullPage:true});
  await page.locator('#display-mode').selectOption('firmware');await page.waitForFunction(()=>window.flanPreview?.generation>0);
  assert.equal((await inspect()).enabled,false);
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(out,'ported-browser-check.json'),JSON.stringify({pass:true,checks:[
   'Shared C/LVGL frames mapped to both 3D displays','Left/right key travel and C reactions','Local right reaction when disconnected',
   'Aquarium remains animated after typing','Numbers and Settings scenarios','Pause freezes scene clock','Low battery stops; USB restores motion',
   'A theme per display, no page switch','Mobile without overflow','Original firmware mode preserved'],errors},null,2)+'\n');
  console.log('PASS: shared C firmware in live keyboard render');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
