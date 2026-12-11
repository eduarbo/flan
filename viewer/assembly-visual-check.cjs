// SPDX-License-Identifier: GPL-3.0-or-later
// Browser acceptance for the bench guide. FLAN36_EXPLORER_URL also exercises the published files.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');
const expected=[['diode','tweezers'],['socket','switch'],['reset'],['power'],['jack','plug','301230','meter'],['strip','pins','nano'],['view-socket','header','view']];
// Two witness points on the display board test the motion sent to the renderer.
// A parallel lift moves both ends by the same amount and fails this check.
async function checkRimPath(){
 const {createBuildViews}=await import('./build-views.js');
 for(const side of ['left','right']){
  const x=side==='left'?123:198;
  const mesh=(group,base,extra={})=>({name:group,rotation:{y:0},material:{userData:{}},userData:{side,group,base,...extra}});
  const objects=[mesh('display',[x,14.2,16.05]),mesh('display',[x,14.2,52.15]),
   mesh('lid',[x,14.85,16.05],{frame_style:'talavera'}),mesh('connectors',[x,5.4,50.85],{part_id:side+'-display-socket'})];
  let poses,poseAt;
  const preview={begin(){},end(){},sequence(frames,direction,options){poses=frames;poseAt=options.poseAt;return {};}};
  const draw=createBuildViews({objects,preview,settled:async()=>{},design:()=>1,restore(){}});
  await draw('rim-display-assembly',side,true);
  const point=(i,t)=>poseAt(i,t).position;
  const distance=(a,b)=>Math.hypot(...a.map((n,i)=>n-b[i]));
  assert(point(0,0)[2]>point(0,.28)[2]+4,'flex approaches the USB ledges');
  assert(point(1,.28)[1]>point(0,.28)[1]+5,'pin end is still raised');
  assert(distance(point(0,.28),point(0,.46))<.5,'the USB edge stays tucked as the five pins pivot');
  assert(Math.abs(point(1,.46)[1]-point(0,.46)[1])<.01,'display latches flat');
  assert.equal(Math.abs(poseAt(2,0).roll),Math.PI,'the frame starts face down');
  assert(Math.abs(Math.abs(poseAt(2,.59).roll)-Math.PI/2)<.01,'the frame turns edge-on');
  for(let i=0;i<=50;i++){
   const t=.46+.54*i/50;
   for(const j of [0,1])assert(Math.abs(distance(point(j,t),point(2,t))-distance(point(j,.46),point(2,.46)))<.001,'screen and pins stay attached to the frame');
   assert.equal(poseAt(0,t).roll,poseAt(2,t).roll);
   assert.deepEqual(point(3,t),objects[3].userData.base,'J2 remains on the PCB');
  }
  for(const i of [0,1,2]){
   assert.equal(Math.abs(poseAt(i,.78).roll),0);
   const a=point(i,.78),b=point(i,1);
   assert(a[1]>b[1]+20 && a[0]===b[0] && a[2]===b[2],'the face-up assembly lowers vertically');
  }
  assert.deepEqual(poses[1][2].position,objects[2].userData.base);
 }
}
(async()=>{
 await checkRimPath();
 const server=await require('./serve-docs.cjs')(),base=process.env.FLAN36_EXPLORER_URL||server.base+'explore/';
 const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'flan-assembly-'));
 const browser=await chromium.launch({executablePath:process.env.FLAN36_BROWSER,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  context.on('weberror',e=>errors.push(e.error().message));
  const page=await context.newPage();await page.addInitScript(()=>localStorage.setItem('flan.lang','es'));
  await page.goto(base+'?diagnostics#build-close-display');
  const cases=await page.waitForFunction(()=>window.flan36?.snapshot().configuration.cases);
  for(const half of Object.values(await cases.jsonValue()))assert(half.style==='rim'&&half.cover,'fresh guide starts with a framed Color rim');
  await page.locator('#build-final .assembly-step:visible canvas[data-build-view=rim-display-assembly]').waitFor();
  assert.equal(await page.locator('#build-final .assembly-step:visible .fit-motion').count(),1);
  for(const width of [320,390,1220]){
   await page.setViewportSize({width,height:844});
   for(const bar of [page.locator('#build-nav'),page.locator('#build-final .assembly-nav')]){
    assert(await bar.evaluate(el=>{
     const box=el.getBoundingClientRect(),first=el.querySelector('button');
     return el.scrollWidth===el.clientWidth && first.getBoundingClientRect().left>=box.left+4
      && el.lastElementChild.getBoundingClientRect().right<=box.right-4;
    }),'step navigation keeps its controls inside the available width');
   }
  }
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+'?size=flan46&diagnostics#build-solder-u1');await page.waitForFunction(()=>window.flan36?.settled);
  const guide=page.locator('.solder-map');assert.equal(await guide.locator('#step [aria-pressed=true]').getAttribute('data-step'),'5');
  assert(await guide.locator('#workbench-tools').isHidden());assert(await guide.locator('#final-inspection').isHidden());
  assert.equal(await guide.locator('#part figure').count(),3);
  assert.match(await guide.locator('#part').innerText(),/2 × Zócalo Samtec SL · 12 contactos.*2 × Tira macho BBL · 12 pines fijos/s);
  assert.match(await guide.locator('#instruction').innerText(),/No compres aún.*Si al soltarlo.*no lo sueldes.*BBL-112-G-E.*2°.*sostenerse rectas sin ayuda.*Si rozan, detente/s);
  assert.equal(await guide.locator('.fit-motion').getAttribute('data-pose'),'seated');
  await guide.getByRole('button',{name:'Repetir',exact:true}).click();
  assert.notEqual(await guide.locator('.fit-viewport img').evaluate(el=>getComputedStyle(el).animationName),'none');
  await guide.getByRole('button',{name:'Pausar',exact:true}).click();
  assert.equal(await guide.locator('.fit-viewport img').evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
  await guide.getByRole('button',{name:'Separado',exact:true}).click();
  assert.equal(await guide.locator('.fit-viewport img').evaluate(el=>getComputedStyle(el).animationName),'none');
  assert.equal(await guide.locator('.fit-motion').getAttribute('data-pose'),'open');
  const asym=await page.evaluate(()=>flan36.snapshot().configuration);
  asym.batteries.left='adafruit-1570';asym.batteries.right='301230';asym.cases.left.style='rim';asym.cases.left.cover=true;asym.cases.right.style='solid';asym.cases.right.cover=false;
  await page.locator('#load-config').setInputFiles({name:'asymmetric.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(asym))});
  await page.waitForFunction(()=>flan36.snapshot().configuration.cases.right.cover===false);
  await page.waitForFunction(()=>document.querySelector('#save-state').dataset.state==='saved');
  const storedHalves=await page.evaluate(()=>localStorage.getItem('flan36.configuration.v1'));
  await page.goto(new URL('../',base).href);
  const homeGuide=page.locator('footer [data-build-step=build-buy]');
  await page.waitForFunction(()=>document.querySelector('footer [data-build-step=build-buy]').href.includes('guideLook'));
  await homeGuide.click();
  await page.click('#build-nav [data-target=build-close]');
  assert.equal(await page.evaluate(()=>localStorage.getItem('flan36.configuration.v1')),storedHalves,'entering from the home guide preserves the saved halves');
  const final=page.locator('#build-final'),nav=final.locator('.assembly-nav'),step=final.locator('.assembly-step:not([hidden])');
  const previous=nav.locator('[data-move="-1"]'),next=nav.locator('[data-move="1"]');
  const views=side=>[['battery-stack'],['board-screws','plate-screws'],['key-stack'],['battery-port'],side==='left'?['rim-display-assembly']:['display-stack'],['base-feet']];
  for(const side of ['left','right']){
   await final.locator('[data-assembly-side='+side+']').click();
   await nav.locator('.step-pills [data-step="0"]').click();assert(await previous.isDisabled());
   for(const [i,ids] of views(side).entries()){
    assert.equal(await step.count(),1);assert.equal(await step.getAttribute('data-assembly-step'),String(i));
    const current=nav.locator('.step-pills [aria-pressed=true]');assert.equal(await current.getAttribute('data-step'),String(i));assert.match(await current.getAttribute('aria-label'),new RegExp('^'+(i+1)+'/6 · '));
    // Moving on leaves the bar pinned and the new title in view below it.
    if(i)assert(await step.locator('h4').evaluate(h=>{const bar=h.closest('#build-final').querySelector('.assembly-nav').getBoundingClientRect(),box=h.getBoundingClientRect();return box.top>=bar.bottom-1&&box.bottom<innerHeight;}));
    const still=ids[0]==='battery-port',pictures=step.locator('.assembly-preview');
    assert.deepEqual(await pictures.evaluateAll(list=>list.map(img=>img.dataset.buildView)),ids);
    assert.equal(await step.locator('.fit-motion').count(),still?0:ids.length);
    for(const img of await pictures.all()){
     await img.scrollIntoViewIfNeeded();assert.equal(await img.getAttribute('data-side'),side);
     if(still){await img.locator('xpath=self::img[starts-with(@src,"data:image/")]').waitFor();await img.evaluate(el=>el.decode());}
     // Sample the displayed CAD in both fixed poses, including when movement is reduced.
     const pixels=()=>img.evaluate(el=>{
      const canvas=document.createElement('canvas');canvas.width=170;canvas.height=132;
      const ctx=canvas.getContext('2d');ctx.drawImage(el,0,0,170,132);
      const data=ctx.getImageData(0,0,170,132).data;let solid=0,hash=1;
      for(let i=0;i<data.length;i+=4){if(data[i+3]>200)solid++;hash=(31*hash+data[i]+data[i+3])|0;}
      return {solid,hash};
     });
     await page.waitForFunction(el=>el.tagName==='IMG'||el.getContext('2d').getImageData(0,0,el.width,el.height).data.some((v,i)=>i%4===3&&v>200),await img.elementHandle());
     const seated=await pixels();assert(seated.solid>1100,'the picture shows parts');
     if(!still){
      const figure=img.locator('xpath=ancestor::figure');
      await figure.locator('[data-mode=open]').click();await img.scrollIntoViewIfNeeded();
      assert.notEqual((await pixels()).hash,seated.hash,'the parts move between the open and seated poses');
      await figure.locator('[data-mode=seated]').click();
     }
    }
    if(i===0){
     assert(await step.locator('[data-guide-part="'+(side==='left'?'adafruit-1570':'301230')+'"]').isVisible());
     const motion=step.locator('.fit-motion');assert.equal(await motion.getAttribute('data-pose'),'seated');
     await motion.getByRole('button',{name:'Separado',exact:true}).click();assert.equal(await motion.getAttribute('data-pose'),'open');
    }
    if(i===3)assert(await step.locator('[data-guide-part=meter]').isVisible(),'the polarity check has its multimeter');
    if(i===4)assert.equal(await step.locator('[data-guide-part=frame]').count(),side==='left'?1:0);
    assert.equal(await final.locator('.assembly-finish').isVisible(),i===5);
    if(i<5)await next.click();
   }
   assert(await next.isDisabled());
  }
  await final.getByRole('button',{name:'Probar el teclado completo'}).click();
  assert.match(await final.locator('.keyboard-test').innerText(),/46 teclas/);
  await final.getByRole('button',{name:'Ensambla la otra mitad'}).click();
  assert.equal(await final.locator('[data-assembly-side][aria-pressed=true]').getAttribute('data-assembly-side'),'left');
  assert.equal(await nav.locator('.step-pills [aria-pressed=true]').getAttribute('data-step'),'0');
  await page.locator('#build-more').evaluate(el=>el.open=true);
  const planEvent=page.waitForEvent('download');await page.click('#build-plan');
  const planFile=path.join(scratch,'plan.html');await (await planEvent).saveAs(planFile);
  const plan=await context.newPage();await plan.route(/^https?:/,route=>route.abort());await plan.goto(pathToFileURL(planFile).href);
  for(const side of ['left','right']){
   const section=plan.locator('#build-final [data-guide-half="'+side+'"]');
   assert.equal(await section.locator('.assembly-step').count(),6);
   assert.equal(await plan.locator('.solder-steps [data-solder-half="'+side+'"] .solder-step').count(),7);
   assert.equal(await section.locator('[data-guide-part="'+(side==='left'?'adafruit-1570':'301230')+'"]').count(),1);
   assert.equal(await section.locator('[data-guide-part=frame]').count(),side==='left'?1:0);
   assert.equal(await section.locator('.fit-controls').count(),0);
   const stills=section.locator('.assembly-preview');
   assert.deepEqual(await stills.evaluateAll(imgs=>imgs.map(img=>img.dataset.buildView)),views(side).flat());
   assert(await stills.evaluateAll(async imgs=>{await Promise.all(imgs.map(img=>img.decode()));return imgs.every(img=>img.src.startsWith('data:image/')&&img.naturalWidth===680);}));
  }
  assert.equal(await plan.locator('.keyboard-test img[src^="data:image/"]').count(),2);
  const standalone=await context.newPage();
  await standalone.goto(base+'solder.html?size=flan36&lang=en&leftBattery=301230&rightBattery=301230');
  const root=standalone.locator('#guide');
  for(const size of ['flan36','flan42','flan46','flan54']){
   await root.locator('#size [data-size="'+size+'"]').click();
   for(const side of ['left','right']){
    await root.locator('#side [data-side="'+side+'"]').click();
    for(const [i,ids] of expected.entries()){
     await root.locator('#step [data-step="'+i+'"]').click();
     assert.equal(await root.locator('#workbench-tools summary').isVisible(),i===0);
     assert.equal(await root.locator('#bench').isVisible(),i===expected.length-1);
     assert.equal(await root.locator('#checks').isVisible(),i===expected.length-1);
     const cards=root.locator('#part figure');
     assert.deepEqual(await cards.evaluateAll(rows=>rows.map(r=>r.dataset.guidePart)),ids);
     await cards.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
     await root.locator('#map image[href^="data:image/"]').waitFor({state:'attached'});
     if([1,5,6].includes(i)){
      const sprite=root.locator('.fit-viewport img');
      const areas=await sprite.evaluate(async img=>{
       await img.decode();const canvas=document.createElement('canvas');canvas.width=340;canvas.height=264;
       const ctx=canvas.getContext('2d',{willReadFrequently:true});
       if(img.naturalWidth!==7*340||img.naturalHeight!==7*264)throw Error('Incomplete 7 × 7 solder atlas');
       return [0,24,48].map(f=>{ctx.clearRect(0,0,340,264);ctx.drawImage(img,-340*(f%7),-264*Math.floor(f/7));
        const rgba=ctx.getImageData(0,0,340,264).data;let area=0,first=264;
        for(let j=3;j<rgba.length;j+=4)if(rgba[j]>128){area++;first=Math.min(first,Math.floor(j/4/340));}
        return [area,first];});
      });
      assert(areas.every(([n])=>n>2600),side+' '+i+' contains the CAD at every sampled pose');
      assert(areas[0][1]<areas[2][1]-10,side+' '+i+' separates and seats');
     }
    }
   }
  }
  await root.locator('#next').click();assert(await root.locator('#bench').evaluate(el=>el===el.getRootNode().activeElement));
  await root.locator('#other-side').click();
  const tools=root.locator('#workbench-tools');assert.equal(await tools.evaluate(el=>el.open),false);
  await tools.locator('summary').click();assert.equal(await tools.locator('figure:visible').count(),3);
  await root.locator('#next').click();assert(await tools.isHidden());assert(await root.locator('#checks').isHidden());
  await root.locator('#step [data-step="5"]').click();
  const event=standalone.waitForEvent('download');await root.locator('#portable').click();
  const file=path.join(scratch,'guide.html');await (await event).saveAs(file);
  const offline=await context.newPage();
  await offline.route(/^https?:/,route=>route.abort());await offline.goto(pathToFileURL(file).href);
  const saved=offline.locator('#guide');await saved.locator('#side [data-side=left]').click();await saved.locator('#step [data-step="6"]').click();
  assert(await saved.locator('#tools-list').isHidden());assert(await saved.locator('#checks').isVisible());
  assert.equal(await saved.locator('#part img[src^="data:image/webp"]').count(),3);
  await saved.locator('.fit-viewport img[src^="data:image/webp"]').evaluate(img=>img.decode());
  assert.deepEqual(errors,[]);console.log('PASS: all six steps, four sizes and both halves, named parts and nonempty CAD animation frames, motion controls, configured assembly and offline guide.');
 }finally{await browser.close();server.close();fs.rmSync(scratch,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});
