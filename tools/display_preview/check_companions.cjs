// SPDX-License-Identifier: GPL-3.0-or-later
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const root=path.resolve(__dirname,'../..'),out=path.join(root,'build/display-preview/live');
(async()=>{
  const browser=await chromium.launch({headless:true}),errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1440,height:1200}});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
    await page.goto((process.env.FLAN36_NATIVE_URL||'http://127.0.0.1:8766')+'/demo.html?display=companions&polarity=light');
    await page.locator('.state-controls').evaluate(e=>e.open=true);
    await page.locator('.engine-options').evaluate(e=>e.open=true);
    await page.waitForFunction(()=>window.flanCompanions?.inspect().ready&&flanCompanions.inspect().modelReady);
    const inspect=()=>page.evaluate(()=>flanCompanions.inspect());
    const reset=()=>page.evaluate(()=>{document.querySelector('#restart-demo').click();flanDemo.pause();});
    const screens=()=>page.evaluate(()=>Object.fromEntries(['left','right'].map(side=>[side,document.querySelector('#'+side+'-screen').toDataURL()])));
    await reset();let state=await inspect();
    assert.equal(state.textures.length,2);assert.ok(state.textures.every(t=>t.visible&&t.matches&&t.width===68&&t.height===160),'Both 3D materials use the live screen canvases');
    // A reaction lasts 280 ms. On a busy machine a look from outside can arrive after it, so the page
    // itself reports the state at the first frame in which the reaction is running.
    const reacting=id=>page.evaluate(id=>new Promise(seen=>{(function look(){const s=flanCompanions.inspect();if(s.active[id]>0)seen(s);else requestAnimationFrame(look);})();}),id);
    const before=await screens();await page.locator('#typing').focus();
    const posed=page.waitForFunction(still=>document.querySelector('#left-screen').toDataURL()!==still,before.left,{polling:16});
    let seen=reacting('bongo');await page.keyboard.down('a');state=await seen;await posed;
    assert.ok(state.active.bongo>0);assert.equal(state.active.aquarium,0);assert.equal(state.reactions.aquarium,0);
    assert.equal(state.bongo.paw,'left','Left key lowers the left paw while active');
    await page.waitForFunction(()=>flanDemo.inspect().keys.some(k=>k.side==='left'&&k.pressed&&k.depth>1));await page.keyboard.up('a');
    await reset();await page.locator('#typing').focus();seen=reacting('aquarium');await page.keyboard.down('j');state=await seen;
    assert.ok(state.active.bongo>0&&state.active.aquarium>0);assert.ok(state.aquarium.feed);assert.equal(state.bongo.paw,'right');
    await page.waitForFunction(()=>flanDemo.inspect().keys.some(k=>k.side==='right'&&k.pressed&&k.depth>1));
    await page.keyboard.up('j');
    // A long burst must finish its current animation instead of restarting every key.
    for(let i=0;i<7;i++){await page.keyboard.press('j');await page.waitForTimeout(100);}
    assert.ok((await inspect()).active.aquarium>.5);
    await reset();await page.locator('#link').selectOption('0');await page.locator('#typing').focus();seen=reacting('aquarium');await page.keyboard.press('j');
    state=await seen;assert.equal(state.active.bongo,0);assert.ok(state.active.aquarium>0,'Disconnected right still reacts locally');
    await reset();await page.locator('#scenario').selectOption('numbers');await page.locator('#step-demo').click();await page.locator('#step-demo').click();
    state=await inspect();assert.equal(state.state.left.layer,1);assert.equal(await page.locator('#key-action').textContent(),'N1');
    const paused=state.time;await page.waitForTimeout(180);assert.equal((await inspect()).time,paused,'Pause freezes both character clocks');
    await page.locator('#view-top').click();await page.waitForTimeout(200);await page.screenshot({path:path.join(out,'companions-numbers.png'),fullPage:true});
    await page.locator('#scenario').selectOption('settings');await page.locator('#step-demo').click();await page.locator('#step-demo').click();
    assert.equal((await inspect()).state.left.layer,3);
    await page.locator('#low').click();state=await inspect();assert.equal(state.state.left.battery,8);assert.equal(state.state.right.battery,5);
    await page.locator('#right-usb').check();assert.equal((await inspect()).state.right.usb,1);
    await reset();
    const light=await page.evaluate(()=>['left','right'].map(side=>Array.from(document.querySelector('#'+side+'-screen').getContext('2d').getImageData(0,0,68,160).data)));
    // A theme per display; the page has no switch of its own.
    const theme=async name=>{for(const side of ['left','right'])await page.locator(`#${side}-theme [data-theme=${name}]`).click();};
    await theme('dark');
    const dark=await page.evaluate(()=>['left','right'].map(side=>Array.from(document.querySelector('#'+side+'-screen').getContext('2d').getImageData(0,0,68,160).data)));
    for(let side=0;side<2;side++)for(let i=0;i<68*15*4;i++)assert.equal(dark[side][i],i%4===3?255:255-light[side][i]);
    let retainedBlack=0,retainedWhite=0;for(let i=38*68*4;i<102*68*4;i+=4)if(light[0][i]===dark[0][i])light[0][i]===0?retainedBlack++:retainedWhite++;
    assert.ok(retainedBlack>100&&retainedWhite>100,'Bongo keeps black features and white body in the dark');
    assert.equal(await page.getByRole('switch').count(),0);
    assert.equal(await page.locator('html').getAttribute('data-theme'),null);
    assert.deepEqual((await inspect()).polarity,{left:'dark',right:'dark'});
    await page.screenshot({path:path.join(out,'companions-dark.png'),fullPage:true});
    assert.ok((await inspect()).textures.every(t=>t.matches));
    await theme('light');
    await page.locator('#right-usb').check();
    await page.locator('#display-mode').selectOption('firmware');
    await page.waitForFunction(()=>window.flanPreview?.modelReady&&flanPreview.state.right.usb===1);
    assert.equal((await inspect()).enabled,false);
    assert.ok(await page.locator('#display-provenance').textContent().then(t=>t.includes('original ZMK/LVGL')));
    const native=await page.evaluate(()=>flanPreview.frames);
    assert.equal(Buffer.from(native.left.frame,'base64').length,1360);assert.equal(Buffer.from(native.right.frame,'base64').length,1360);
    await page.locator('#display-mode').selectOption('companions');await page.waitForFunction(()=>flanCompanions.inspect().enabled);
    await reset();await page.locator('#view-3d').click();await page.waitForTimeout(200);
    // Move the ordinary demo until a right key is held, then capture the actual render.
    await page.locator('#scenario').selectOption('typing');
    for(let i=0;i<3;i++)await page.locator('#step-demo').click();
    await page.waitForFunction(()=>flanDemo.inspect().keys.some(k=>k.side==='right'&&k.pressed&&k.depth>1));
    await page.screenshot({path:path.join(out,'companions-desktop.png'),fullPage:true});
    const binary=await page.evaluate(()=>['left','right'].every(side=>{
      const data=document.querySelector('#'+side+'-screen').getContext('2d').getImageData(0,0,68,160).data;
      for(let i=0;i<data.length;i+=4)if(![0,255].includes(data[i])||data[i]!==data[i+1]||data[i]!==data[i+2]||data[i+3]!==255)return false;return true;
    }));assert.ok(binary,'Native-sized two-color panels');
    await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await page.screenshot({path:path.join(out,'companions-mobile.png'),fullPage:true});
    const previous=JSON.parse(fs.readFileSync(path.join(root,'build/display-concepts/characters/verification.json')));
    for(const f of previous.files)assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'build/display-concepts/characters/gifs',f.id+'.gif'))).digest('hex'),f.sha256,'Preserved '+f.id);
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(out,'companions-check.json'),JSON.stringify({pass:true,checks:[
      'Both visible 3D display textures use native screen canvases','Left key moves its cap and wakes Bongo Cat without feeding the right',
      'Right key moves its cap, wakes Bongo Cat and feeds the window; local reaction remains when disconnected','Bongo Cat left/right paw response and continuous typing','Pause freezes animation; Numbers and Settings preserved',
      'Battery and charging follow controls','Native firmware mode returns original 1360-byte frames','Binary 68x160 panels; character-aware dark theme reaches both 3D textures',
      'All prior character GIF hashes preserved','Desktop and mobile without overflow'
    ],errors},null,2)+'\n');console.log('PASS companions on keyboard, key reactions and native switch');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
