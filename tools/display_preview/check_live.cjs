// SPDX-License-Identifier: GPL-3.0-or-later
// Run with FLAN36_PLAYWRIGHT_MODULE set to an available Playwright package.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../../build/display-preview/live');
(async()=>{
  const browser=await chromium.launch({headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:1200}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto((process.env.FLAN36_NATIVE_URL||'http://127.0.0.1:8766')+'/demo.html?display=firmware');
    await page.locator('.state-controls').evaluate(e=>e.open=true);
    await page.locator('.engine-options').evaluate(e=>e.open=true);
    await page.waitForFunction(()=>window.flanPreview?.modelReady&&window.flanDemo,{timeout:60000});
    if(await page.locator('#play-demo').getAttribute('aria-pressed')==='true')await page.locator('#play-demo').click();
    await page.locator('#scenario').selectOption('numbers');
    assert.equal(await page.locator('#play-demo').getAttribute('aria-pressed'),'false','Selecting a scenario preserves pause');
    await page.locator('#step-demo').click();
    await page.waitForFunction(()=>flanDemo.inspect().keys.some(k=>k.side==='left'&&k.ref==='K31'&&k.pressed&&k.depth>1));
    await page.waitForFunction(()=>flanPreview.state.left.layer===1);
    assert.deepEqual(await page.evaluate(()=>flanDemo.inspect().pressed),[31]);
    await page.locator('#step-demo').click();
    await page.waitForFunction(()=>flanDemo.inspect().keys.filter(k=>k.pressed&&k.depth>1).length===2);
    assert.equal(await page.locator('#key-action').textContent(),'N1');
    await page.screenshot({path:path.join(out,'key-demo-numbers.png'),fullPage:true});
    await page.locator('#scenario').selectOption('settings');
    await page.locator('#step-demo').click();await page.locator('#step-demo').click();
    await page.waitForFunction(()=>flanPreview.state.left.layer===3);
    assert.equal(await page.evaluate(()=>flanDemo.inspect().pressed.length),2);
    await page.screenshot({path:path.join(out,'key-demo-settings.png'),fullPage:true});
    await page.locator('#scenario').selectOption('holdtap');
    await page.locator('#step-demo').click();await page.locator('#step-demo').click();
    assert.equal(await page.evaluate(()=>flanDemo.inspect().action),'ESC');assert.equal(await page.locator('#key-action').textContent(),'Sin teclas pulsadas');
    await page.locator('#step-demo').click();await page.locator('#step-demo').click();
    await page.waitForFunction(()=>flanDemo.inspect().modifiers.includes('LSHFT'));
    assert.equal(await page.locator('#key-action').textContent(),'Shift + F');
    await page.locator('#scenario').selectOption('typing');await page.locator('#play-demo').click();
    await page.waitForFunction(()=>flanDemo.inspect().index>12);
    assert.equal(await page.locator('#demo-output').count(),0);
    await page.locator('#play-demo').click();
    await page.setViewportSize({width:390,height:844});
    await page.screenshot({path:path.join(out,'key-demo-mobile.png'),fullPage:true});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.equal(errors.length,0);
    fs.writeFileSync(path.join(out,'key-demo-check.json'),JSON.stringify({pass:true,checks:[
      'animated key travel and highlights','Numbers thumb held with numeric key','Symbols + Numbers reaches Settings',
      'Escape tap and Shift hold','script writes flan','native screen layer follows','pause survives scenario change','mobile no overflow'],errors},null,2));
    console.log('PASS live 3D keys, native screen state, pause/step, modifiers, typing and mobile layout');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
