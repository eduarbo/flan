// SPDX-License-Identifier: GPL-3.0-or-later
// Real browser keys drive shared native C games; choosing one preserves saved firmware.
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const assert=require('node:assert/strict'),fs=require('node:fs');
const out='build/art-review-20261130/revision-20261202/interaction';
(async()=>{const browser=await chromium.launch();try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const [id,name,keys]of [[58,'Snake',['ArrowUp','ArrowLeft']],[59,'Arkanoid',['ArrowRight']],[60,'Pong',['KeyW','ArrowDown']]]){
  await page.goto(`${process.env.FLAN36_PREVIEW_URL||'http://127.0.0.1:8770'}/configure/?left=${id}&right=${id}#displays`);await page.waitForFunction(()=>document.body.dataset.ready==='true');
  const controls=page.locator('.game-controls');await controls.waitFor();await controls.focus();
  const config=await page.evaluate(()=>flanFirmware.config());await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('[data-game-status]')?.textContent==='En juego');
  const before=await page.locator('#left-screen,#right-screen').evaluateAll(cs=>cs.map(c=>c.toDataURL()));
  for(const key of keys)await page.keyboard.down(key);await page.waitForTimeout(650);for(const key of keys)await page.keyboard.up(key);
  const after=await page.locator('#left-screen,#right-screen').evaluateAll(cs=>cs.map(c=>c.toDataURL()));assert.notDeepEqual(after,before,name+' responds to controls');
  await page.keyboard.press('Space');await page.waitForFunction(()=>document.querySelector('[data-game-status]')?.textContent==='En pausa');
  await page.waitForFunction(()=>flanFirmware.displays().frames.left.metrics.next_ms===0,{timeout:3000});
  await page.waitForTimeout(120);const paused=await page.locator('#left-screen,#right-screen').evaluateAll(cs=>cs.map(c=>c.toDataURL()));await page.waitForTimeout(450);
  assert.deepEqual(await page.locator('#left-screen,#right-screen').evaluateAll(cs=>cs.map(c=>c.toDataURL())),paused,name+' pause freezes play');
  await page.keyboard.press('KeyR');await page.waitForFunction(()=>document.querySelector('[data-game-status]')?.textContent==='En juego');
  assert.deepEqual(await page.evaluate(()=>flanFirmware.config()),config);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.locator('.bench').screenshot({path:`${out}/${name.toLowerCase()}-browser.png`});
  console.log('PASS',name,'keyboard control, combo, pause, restart and unchanged saved config');
 }
 await page.setViewportSize({width:390,height:844});await page.reload();await page.waitForFunction(()=>document.body.dataset.ready==='true');await page.locator('.game-controls').waitFor();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.locator('.preview').screenshot({path:out+'/pong-mobile.png'});
 assert.deepEqual(errors,[]);fs.writeFileSync(out+'/games-browser.json',JSON.stringify({games:3,keyboard:true,combo:true,pause:true,restart:true,mobile:true,errors},null,2));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
