// SPDX-License-Identifier: GPL-3.0-or-later
const { chromium } = require(process.env.FLAN36_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');

(async () => {
  const out = path.resolve(__dirname,'../../../build/flan-v2');
  const browser = await chromium.launch({args:['--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({viewport:{width:1190,height:890}});
    page.setDefaultTimeout(120000);
    const errors = [];
    page.on('console', m=>{if(m.type()==='error') console.error(m.text().slice(0,180))});
    page.on('pageerror', e=>{ errors.push(e.message); console.error(e.message) });
    page.on('request', r=>{ if(!r.url().startsWith('file:')) errors.push(r.url()) });
    await page.goto(pathToFileURL(path.join(out,'Flan36-V2.html')).href);
    await page.waitForSelector('#loading',{state:'hidden', timeout:120000});
    const shows = new Set();
    async function snap(file){
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const result=await page.screenshot({path:path.join(out,file+'.png'),fullPage:true});
      assert(result.length>26000);
      console.log(file,result.length);
      shows.add(require('node:crypto').createHash('sha256').update(result).digest('hex'));
    }
    const pick = async (id,i)=>{
      const b=page.locator('#'+id+' button').nth(i);
      await b.click();
      assert.equal(await b.getAttribute('aria-pressed'),'true');
    };
    await snap('pantalla');
    await pick('choice',1); await pick('theme',2); await snap('touchpad');
    assert.match(await page.locator('#estimate').textContent(), /Pinnacle.*Exceso de 262/);
    assert(await page.locator('#portrait').isHidden());
    await pick('side',1);
    assert(await page.locator('#portrait').isVisible());
    const states=new Set();
    for(const i of [1,2,0]){
      await pick('leftPower',i);
      states.add(await page.locator('#mini').evaluate(el=>el.toDataURL()));
    }
    assert.equal(states.size,3);
    assert.match(await page.locator('#estimate').textContent(), /Quedan 378/);
    await page.locator('#detail').click();
    assert.equal(await page.locator('#detail').getAttribute('aria-pressed'),'true');
    await page.locator('#overhead summary').click();
    assert.match(await page.locator('#extra').textContent(), /Izquierda, margen de 173.*Derecha, margen de 328/);
    await page.locator('#radio').fill('1200');
    assert.match(await page.locator('#extra').textContent(), /Izquierda, exceso de 27/);
    await page.locator('#fast').fill('1200');
    assert.match(await page.locator('#comparison').textContent(), /30[.]0.*160[.]0/);
    assert.match(await page.locator('#extra').textContent(), /Izquierda, exceso de 57/);
    await page.locator('#slow').fill('1200');
    assert.match(await page.locator('#extra').textContent(), /Izquierda, exceso de 627/);
    await page.locator('#minutes').fill('0');
    assert.match(await page.locator('#extra').textContent(), /Izquierda, margen de 173.*Derecha, margen de 813/);
    await page.locator('#minutes').fill('10');
    await page.locator('#slow').fill('0');
    await snap('flex');
    await page.locator('#anchorView').click();
    assert.equal(await page.locator('#anchorView').getAttribute('aria-pressed'),'true');
    assert.match(await page.locator('#routing').textContent(), /adhesivo/);
    await snap('anclaje');
    await page.locator('#contacts').click();
    assert.match(await page.locator('#routing').textContent(), /GND · V_AUX · AUX_SDA · AUX_SCL · AUX_IRQ/);
    await snap('contactos');
    await pick('side',0);
    assert.equal(await page.locator('#contacts').getAttribute('aria-pressed'),'true');
    await page.locator('#indexView').click();
    assert.equal(await page.locator('#indexView').getAttribute('aria-pressed'),'true');
    assert.match(await page.locator('#routing').textContent(), /1[.]75 mm/);
    await snap('centrado');
    await pick('side',1);
    await page.locator('#detail').click();
    await pick('side',0);
    assert.match(await page.locator('#routing').textContent(), /21\.86 mm/);
    await page.setViewportSize({width:360,height:800});
    await snap('flex-movil');
    await page.locator('#indexView').click();
    await pick('side',1);
    await snap('centrado-movil');
    await pick('side',0);
    await page.locator('#anchorView').click();
    await pick('theme',1);
    await snap('anclaje-movil');
    await page.setViewportSize({width:1190,height:890});
    await pick('side',1);
    await pick('steps',4);
    assert.equal(await page.locator('#anchorView').getAttribute('aria-pressed'),'false');
    assert.match(await page.locator('#action').textContent(), /marco y la guía/);
    await pick('steps',0);
    await pick('sensor',0);
    assert(await page.locator('#flexInfo').isHidden());
    assert.match(await page.locator('#estimate').textContent(), /Gen6s.*Exceso de 928/);
    await page.locator('#minutes').fill('1');
    assert.match(await page.locator('#estimate').textContent(), /Quedan 639/);
    await pick('choice',2); await pick('theme',1); await pick('side',1); await snap('extension');
    const readLcd=()=>page.locator('#lcd').evaluate(el=>el.toDataURL());
    const frames=new Set();
    for (const side of [1,0]){
      await pick('side',side);
      for (let i=0;i<3;i++){
        await pick('supply',i);
        frames.add(await readLcd());
      }
    }
    assert.equal(frames.size,6);
    await pick('supply',1);
    const leftUsb=await readLcd();
    await pick('side',1);
    assert.equal(await page.locator('#supply button').nth(2).getAttribute('aria-pressed'),'true');
    await pick('supply',0);
    await pick('side',0);
    assert.equal(await readLcd(),leftUsb);
    await snap('estado');
    await pick('side',1);
    for (let i=1;i<=4;i++) await pick('steps',i);
    await snap('desmontaje');
    await page.setViewportSize({width:360,height:800});
    await page.locator('#reset').click(); await snap('movil');
    await pick('route',1);
    assert.equal(await page.locator('#steps button').first().getAttribute('aria-pressed'),'true');
    await pick('choice',1);await pick('sensor',1);await pick('theme',1);
    await pick('steps',3);await pick('focus',1);
    await snap('pestana-movil');
    await page.setViewportSize({width:1190,height:890});
    await pick('side',0);await pick('focus',2);await snap('pestana');
    await pick('focus',0);
    await pick('steps',4);
    assert.match(await page.locator('#action').textContent(), /flex/);
    await snap('cambio');
    await pick('choice',2);await pick('side',1);await snap('cambio-lateral');
    await pick('route',0);
    assert(await page.locator('#tabsView').isHidden());
    assert.equal(await page.locator('#steps button').last().textContent(),'Marco');
    assert.equal(shows.size,17);
    assert.deepEqual(errors,[]);
    console.log('Offline · both halves, three assemblies, five positions, three finishes, nine LCD frames, separate USB, desktop and mobile');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
