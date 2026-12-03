// Home page: the live model loads, every control changes the look and its previews, the frame and display browsers
// preview without applying, the firmware draws the displays, the explorer and the configurator open on the same look,
// and phones get the tabbed rail. Also how the page
// starts with a single keyboard, loads each mesh pack once and retains a static fallback if 3D is unavailable.
// FLAN36_PLAYWRIGHT_MODULE=/path/to/playwright-core FLAN36_BROWSER=/path/to/chromium node viewer/home-check.cjs
const fs=require('fs'),path=require('path'),assert=require('assert'),serve=require('./serve-docs.cjs');
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),shots=path.join(root,'build/home-check');fs.mkdirSync(shots,{recursive:true});
(async()=>{
  const server=await serve(),base=server.base;
  const browser=await chromium.launch({executablePath:process.env.FLAN36_BROWSER,args:process.env.FLAN36_BROWSER_ANGLE?['--use-angle='+process.env.FLAN36_BROWSER_ANGLE]:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const errors=[],out={};
  const watch=(p,name)=>{p.on('pageerror',e=>errors.push(name+': '+e.message));p.on('console',m=>{if(m.type()==='error')errors.push(name+': '+m.text());});p.on('requestfailed',r=>errors.push(name+': failed '+r.url()));};
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});watch(page,'desktop');
  await page.goto(base,{timeout:120000});await page.waitForSelector('#stage.live',{timeout:120000});
  await page.waitForFunction(()=>[...document.querySelectorAll('.opt img')].every(i=>i.src),null,{timeout:180000});
  // the spec sheet renders once it nears the viewport
  await page.evaluate(()=>document.querySelector('.specs').scrollIntoView());
  await page.waitForFunction(()=>[...document.querySelectorAll('.art img')].every(i=>i.src),null,{timeout:180000});
  await page.evaluate(()=>scrollTo(0,0));
  await page.waitForTimeout(2200);await page.screenshot({path:path.join(shots,'desktop-snes.png'),fullPage:true});
  out.start=await page.evaluate(()=>{const count=part=>performance.getEntriesByType('resource').filter(r=>r.name.includes('/assets/'+part)).length;
    return {poster:count('home-poster'),engine:count('home-engine-'),common:count('home-common-'),size:count('home-flan36-')};});
  assert.deepEqual(out.start,{poster:0,engine:1,common:1,size:1});
  const state=()=>page.evaluate(()=>({href:document.getElementById('open').getAttribute('href'),bg:getComputedStyle(document.documentElement).getPropertyValue('--bg1').trim(),
    pressed:[...document.querySelectorAll('#rail [aria-pressed=true]')].map(b=>b.dataset.value),explode:+document.getElementById('explode').getAttribute('aria-valuenow')}));
  out.initial=await state();
  assert.equal(out.initial.href,'explore/?size=flan36&theme=eva-01&case=rim&keys=original&frame=snes%2Cphone');
  assert(out.initial.explode>=70,'the intro separates the layers');
  // every control
  await page.click('#o-theme [data-value=gameboy]');await page.click('#o-case [data-value=solid]');await page.click('#o-keys [data-value=saddle]');await page.click('#o-size [data-value=flan54]');
  await page.waitForTimeout(1600);out.changed=await state();
  assert.equal(out.changed.href,'explore/?size=flan54&theme=gameboy&case=solid&keys=saddle&frame=gameboy');
  assert.notEqual(out.changed.bg,out.initial.bg,'page colours follow the theme');
  await page.screenshot({path:path.join(shots,'desktop-gameboy.png')});
  // layers slider: keyboard and pointer
  await page.focus('#explode');await page.keyboard.press('Home');await page.waitForTimeout(600);
  assert.equal(await page.getAttribute('#explode','aria-valuenow'),'0');
  // and its two ends
  await page.click('#layers-apart');await page.waitForTimeout(600);assert.equal(await page.getAttribute('#explode','aria-valuenow'),'100');
  await page.click('#layers-together');await page.waitForTimeout(600);assert.equal(await page.getAttribute('#explode','aria-valuenow'),'0');
  // the frame browser previews, cancels and applies
  await page.click('#browse');await page.hover('#f-grid [data-value=talavera]');await page.waitForTimeout(500);
  out.previewTag=await page.textContent('.preview-tag');assert(/Talavera/.test(out.previewTag));
  await page.screenshot({path:path.join(shots,'desktop-frames.png')});
  assert.equal((await state()).href.includes('frame=gameboy'),true,'hover does not apply');
  await page.click('#sides [data-side=left]');await page.click('#f-apply');
  out.applied=await state();assert(out.applied.href.endsWith('frame=talavera%2Cgameboy'),out.applied.href);
  // the displays: the firmware draws them once the model is up, and they move (a still would not). Where the model
  // renders on the CPU (SwiftShader, this check's default) it keeps still, and the displays keep their stills.
  const screen=()=>page.evaluate(()=>{const d=document.getElementById('d-left').getContext('2d').getImageData(0,0,68,160).data;let h=0;for(let i=0;i<d.length;i+=4)h=(h*31+d[i])|0;return h;});
  out.software=await page.evaluate(()=>document.getElementById('canvas').classList.contains('flat-light'));
  if(out.software){
    await page.waitForFunction(()=>{const d=document.getElementById('d-left').getContext('2d').getImageData(0,0,68,160).data;for(let i=0;i<d.length;i+=4)if(d[i])return true;return false;},null,{timeout:60000});
    out.moving=await screen()!==await page.waitForTimeout(1500).then(screen);assert(!out.moving,'software rendering keeps the stills');
    assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('wasm-worker')).length),0,'no firmware on the CPU renderer');
  }else{
    for(const at of [await screen()])await page.waitForFunction(old=>{const d=document.getElementById('d-left').getContext('2d').getImageData(0,0,68,160).data;let h=0;for(let i=0;i<d.length;i+=4)h=(h*31+d[i])|0;return h!==old;},at,{timeout:120000});
    out.moving=await screen()!==await page.waitForTimeout(1500).then(screen);assert(out.moving,'the displays keep moving');
  }
  // the display browser previews on hover, picks per half and theme, and applies
  await page.click('#browse-display');await page.hover('#d-grid [data-value="24"]');await page.waitForTimeout(400);
  out.displayTag=await page.textContent('.preview-tag');assert(/Canals/.test(out.displayTag),out.displayTag);
  assert(!(await state()).href.includes('display='),'hover does not apply');
  await page.screenshot({path:path.join(shots,'desktop-displays.png')});
  await page.click('#d-sides [data-side=right]');await page.click('#d-grid [data-value="26"]');await page.click('#d-theme [data-theme=light]');await page.click('#d-apply');
  out.displays=await page.evaluate(()=>({href:document.getElementById('open').getAttribute('href'),firmware:[...document.querySelectorAll('[data-firmware]')].map(a=>a.getAttribute('href')),value:document.getElementById('v-display').textContent}));
  assert(out.displays.href.endsWith('&display=0%2C26&polarity=dark%2Clight'),out.displays.href);
  assert.deepEqual([...new Set(out.displays.firmware)],['/configure/?left=0&leftTheme=dark&right=58&rightTheme=light#displays']);
  assert.equal(out.displays.value,'Bongo Cat / Snake');
  // Spanish
  await page.click('[data-lang=es]');out.es=await page.textContent('#open');assert(/Personalizar/.test(out.es));await page.click('[data-lang=en]');
  // the explorer opens on this look and retains a copyable address
  const href=await page.getAttribute('#open','href');
  const viewer=await browser.newPage({viewport:{width:1440,height:900}});watch(viewer,'explore');
  await viewer.goto(base+href+'&diagnostics');await viewer.waitForSelector('#loading',{state:'hidden',timeout:400000});
  await viewer.waitForFunction(()=>window.flan36&&document.getElementById('size-current')?.textContent==='Flan54',null,{timeout:300000});
  const c=await viewer.evaluate(()=>window.flan36.snapshot().configuration);
  out.explore={variant:c.variant,cases:[c.cases.left.style,c.cases.right.style],frames:[c.frames.left.style,c.frames.right.style],base:c.cases.left.base_color,url:viewer.url()};
  assert.deepEqual(out.explore.cases,['solid','solid']);assert.deepEqual(out.explore.frames,['talavera','gameboy']);assert.equal(c.cases.left.base_color,'#dcd6ba');
  assert(/theme=|design=/.test(out.explore.url),'the design remains in the address');
  out.homeLink=await viewer.getAttribute('#nav-home','href');assert.equal(out.homeLink,'../');
  await viewer.screenshot({path:path.join(shots,'explore.png')});
  // software rendering is slow: free the CPU before the next layouts
  await page.close();await viewer.close();
  // phone
  const phone=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});watch(phone,'phone');
  await phone.goto(base,{timeout:120000});await phone.waitForSelector('#stage.live',{timeout:120000});await phone.waitForTimeout(2200);
  const drawn=()=>phone.evaluate(()=>Object.fromEntries(['case','keys'].map(g=>[g,[...document.querySelectorAll(`#o-${g} img`)].filter(i=>i.src).length])));
  out.phone=await phone.evaluate(()=>({tabs:[...document.querySelectorAll('#tabs button')].length,scroll:document.documentElement.scrollWidth,visible:[...document.querySelectorAll('.grp')].filter(g=>getComputedStyle(g).display!=='none').length,
    posterVisible:document.getElementById('poster').getClientRects().length>0}));
  assert.equal(out.phone.tabs,6);assert.equal(out.phone.visible,1);assert(out.phone.scroll<=390,'no sideways scroll');
  assert.equal(out.phone.posterVisible,false);
  await phone.screenshot({path:path.join(shots,'phone.png'),fullPage:true});
  // pictures are drawn for the strip that shows: none for Case or Keycaps until its tab opens
  out.phone.drawn=await drawn();assert.deepEqual(out.phone.drawn,{case:0,keys:0});
  await phone.click('#tabs [data-tab=case]');await phone.waitForFunction(()=>[...document.querySelectorAll('#o-case img')].every(i=>i.src),null,{timeout:180000});
  out.phone.opened=await drawn();assert.deepEqual(out.phone.opened,{case:3,keys:0});
  // a look chosen there redraws them in its colours
  const before=await phone.getAttribute('#o-case [data-value=solid] img','src');await phone.click('#o-case [data-value=solid]');
  await phone.waitForFunction(old=>{const i=document.querySelector('#o-case [data-value=rim] img');return i.src&&document.querySelector('#o-case [data-value=solid] img').src!==old;},before,{timeout:180000});
  // the displays' strip ends with every design; their browser opens in the rail's place, its actions on screen
  await phone.click('#tabs [data-tab=display]');await phone.click('#more-displays');
  out.phone.displays=await phone.evaluate(()=>({open:document.getElementById('d-browser').getClientRects().length>0,designs:document.querySelectorAll('#d-grid .opt').length,
    actions:getComputedStyle(document.querySelector('#d-browser .actions')).position,wide:document.documentElement.scrollWidth<=390}));
  assert.deepEqual(out.phone.displays,{open:true,designs:28,actions:'fixed',wide:true});
  await phone.screenshot({path:path.join(shots,'phone-displays.png')});await phone.click('#d-cancel');
  // a look chosen while the meshes are still on their way is the one the model opens on
  const early=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});watch(early,'early');
  let release;
  const meshesHeld=new Promise(resolve=>{release=resolve;});
  await early.route('**/home-common-*.bin',async r=>{await meshesHeld;await r.continue();});
  await early.goto(base+'?diagnostics',{timeout:120000});await early.waitForFunction(()=>window.flanHome,null,{timeout:120000});
  assert.equal(await early.locator('#poster').isVisible(),false,'no placeholder keyboard during loading');
  assert.equal(await early.locator('#canvas').isVisible(),false,'the 3D scene is still being prepared');
  await early.click('#o-theme [data-value=gameboy]');await early.click('#o-case [data-value=solid]');
  out.early={waiting:await early.evaluate(()=>!document.getElementById('stage').classList.contains('live'))};assert(out.early.waiting,'chosen before the model was live');
  release();
  await early.waitForSelector('#stage.live',{timeout:120000});
  out.early.look=await early.evaluate(()=>{const l=window.flanHome.info().look;return [l.theme,l.case];});assert.deepEqual(out.early.look,['gameboy','solid']);await early.close();
  // without the engine: the poster, the note and a rail that still changes the page
  const bare=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});await bare.route('**/home-engine-*.js',r=>r.abort());
  await bare.goto(base,{timeout:120000});await bare.waitForSelector('#note:not([hidden])',{timeout:60000});
  const page0=()=>bare.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--bg1').trim());const bg=await page0();await bare.click('#o-theme [data-value=gameboy]');
  // the page eases to the theme's colours: wait for them to move rather than read the same instant
  const recoloured=await bare.waitForFunction(old=>getComputedStyle(document.documentElement).getPropertyValue('--bg1').trim()!==old,bg,{timeout:10000}).then(()=>true,()=>false);
  await bare.waitForFunction(()=>{const img=document.getElementById('poster');return img.complete&&img.naturalWidth>0;});
  out.bare={note:await bare.textContent('#note'),live:await bare.evaluate(()=>document.getElementById('stage').classList.contains('live')),poster:await bare.locator('#poster').isVisible(),image:await bare.locator('#poster').evaluate(img=>img.currentSrc.split('/').pop()),recoloured};
  assert.deepEqual(out.bare,{note:'The 3D model could not load. Check the connection and reload.',live:false,poster:true,image:'home-poster-800.webp',recoloured:true});await bare.close();
  // tablet: the rail moves below the model; Spanish; reduced motion skips the intro and the standby
  const tablet=await browser.newPage({viewport:{width:1024,height:900},reducedMotion:'reduce'});watch(tablet,'tablet');
  await tablet.addInitScript(()=>{try{localStorage.setItem('flan.lang','es');}catch{}});
  await phone.close();await tablet.goto(base,{timeout:120000});await tablet.waitForSelector('#stage.live',{timeout:120000});await tablet.waitForTimeout(1500);
  out.tablet=await tablet.evaluate(()=>({lang:document.documentElement.lang,cta:document.getElementById('open').textContent.trim(),standby:document.getElementById('standby').getAttribute('aria-pressed'),
    explode:+document.getElementById('explode').getAttribute('aria-valuenow'),scroll:document.documentElement.scrollWidth,railBelow:document.getElementById('rail').getBoundingClientRect().top>document.getElementById('stage').getBoundingClientRect().bottom-1}));
  assert.equal(out.tablet.lang,'es');assert(/Personalizar/.test(out.tablet.cta));assert.equal(out.tablet.standby,'false');assert.equal(out.tablet.explode,75);
  assert(out.tablet.railBelow,'rail below the model');assert(out.tablet.scroll<=1024,'no sideways scroll');
  await tablet.screenshot({path:path.join(shots,'tablet-es.png'),fullPage:true,timeout:180000});
  assert.deepEqual(errors,[]);
  await browser.close();server.close();console.log(JSON.stringify(out,null,1));console.log('home ok');
})().catch(e=>{console.error(e);process.exit(1);});
