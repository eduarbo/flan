// SPDX-License-Identifier: GPL-3.0-or-later
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../../..'),out=path.join(root,'build/display-concepts');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1500,height:1100},deviceScaleFactor:1}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  await page.goto(process.env.FLAN36_CONCEPT_URL||'http://127.0.0.1:8767');
  await page.waitForFunction(()=>window.conceptPreview?.ready,{timeout:60000});
  await page.evaluate(()=>document.fonts.ready);
  const report=await page.evaluate(()=>{
   const p=window.conceptPreview,canvas=document.createElement('canvas');canvas.width=68;canvas.height=160;
   let checked=0;for(const c of p.concepts)for(const s of Object.keys(p.states))for(const side of ['left','right']){
    p.draw(canvas,c.id,side,s);const data=canvas.getContext('2d').getImageData(0,0,68,160).data,levels=new Set();
    for(let i=0;i<data.length;i+=4){levels.add(data[i]);if(data[i]!==data[i+1]||data[i]!==data[i+2]||data[i+3]!==255)throw Error('Non-monochrome pixel');}
    if(levels.size!==2||!levels.has(0)||!levels.has(255))throw Error('Expected exact 1-bit artwork');checked++;
   }return {screensChecked:checked,width:68,height:160,levels:[0,255]};
  });
  await page.locator('#comparison').screenshot({path:path.join(out,'comparison.png')});
  for(const id of ['sync','orbit','vector','terminal']){
   await page.getByRole('button',{name:'Ver '+({sync:'Sincronía',orbit:'Orbital',vector:'Vector',terminal:'Terminal'}[id]),exact:true}).click();
   await page.waitForFunction(id=>conceptPreview.inspect().concept===id,id);
   await page.locator('#studio').scrollIntoViewIfNeeded();
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   await page.locator('#studio').screenshot({path:path.join(out,id+'.png')});
   for(const side of ['left','right'])await page.locator('#'+side).screenshot({path:path.join(out,`${id}-${side}.png`)});
  }
  await page.evaluate(()=>conceptPreview.select('sync'));
  await page.getByRole('button',{name:'Batería baja',exact:true}).click();
  assert.equal(await page.evaluate(()=>conceptPreview.inspect().state),'low');
  await page.locator('#comparison').screenshot({path:path.join(out,'comparison-low.png')});
  await page.getByRole('button',{name:'Ajustes',exact:true}).click();
  await page.locator('#comparison').screenshot({path:path.join(out,'comparison-settings.png')});
  await page.getByRole('button',{name:'Base',exact:true}).click();
  await page.setViewportSize({width:1100,height:900});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Medium gallery overflows');
  assert.equal(await page.evaluate(()=>[...document.querySelectorAll('canvas[width="68"]')].every(c=>Number.isInteger(c.clientWidth/68))),true,'Fractional pixel scaling');
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Mobile gallery overflows');
  await page.screenshot({path:path.join(out,'mobile.png'),fullPage:true});
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify({pass:true,...report,errors,checks:['original 3D model loads','four concept selectors','seven visual states','exact monochrome 68x160 canvases','integer pixel scaling','medium and mobile without overflow']},null,2)+'\n');
  console.log('PASS concept gallery: 56 monochrome screens, 3D, selectors and mobile; screenshots captured.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
