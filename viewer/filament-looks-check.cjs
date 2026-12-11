// SPDX-License-Identifier: GPL-3.0-or-later
// Each kind of filament has its own surface, and a see-through case shows what it holds.
// FLAN36_SITE_URL=https://flankbd.com/ checks the live site, where the page's policy blocks the analytics script Cloudflare adds.
// FLAN36_PLAYWRIGHT_MODULE=... FLAN36_BROWSER=... FLAN36_BROWSER_ANGLE=metal node viewer/filament-looks-check.cjs
const assert=require('node:assert/strict');
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');
const serve=require('./serve-docs.cjs');
const LOOKS={
 'Bambu PC/Transparent':'clear','Bambu PETG Translucent/Clear':'clear','Overture PETG/Transparent Blue':'clear',
 'Bambu PLA Translucent/Teal':'translucent','Bambu PETG Translucent/Translucent Purple':'translucent',
 'Bambu PLA Glow/Glow Green':'glow','Bambu PLA Silk+/Gold':'silk','Bambu PLA Metal/Cobalt Blue Metallic':'metallic',
 'Bambu PLA Sparkle/Onyx Black Sparkle':'sparkle','Bambu PLA Galaxy/Purple':'sparkle','Bambu PLA Marble/White Marble':'stone',
 'Bambu PLA Wood/Classic Birch':'wood','Bambu PETG-CF/Titan Gray':'fiber','Bambu PLA Matte/Charcoal':'matte',
 'Bambu PETG HF/Orange':'gloss','Bambu PLA Basic/Red':'basic',
};
(async()=>{
 const {catalogSpools,spoolById}=await import('./filament-swatches.js'),{printThemes}=await import('./preset-filaments.js');
 const {printableFrame,recipeSpool}=await import('./owned-themes.js'),{themeFromId,recipeId}=await import('./pinned-themes.js');
 for(const [id,look] of Object.entries(LOOKS))assert.equal(spoolById(id)?.look,look,id);
 const kinds=new Set(Object.values(LOOKS));kinds.add('satin');
 for(const spool of catalogSpools)assert(kinds.has(spool.look),spool.id+': '+spool.look);
 // The colors written beside a theme's spools are theirs, and its frame prints in one piece.
 const named=require('../design/themes.json').themes.filter(theme=>theme.spools);assert.equal(named.length,3);
 for(const source of named){
  const theme=printThemes.find(x=>x.id===source.id);assert(printableFrame(theme),source.id);assert.equal(theme.name,source.name);
  for(const key of ['base','plate','frame','keycaps'])assert.deepEqual(theme[key],source[key],source.id+' '+key);
  for(const [part,id] of Object.entries(source.spools))assert.equal(recipeSpool(theme,part==='keycaps'?'K11':part==='thumbs'?'K31':part,'left').id,id);
  assert.equal(recipeId(themeFromId(recipeId(theme))),recipeId(theme),'the home page opens the same spools');
 }

 const server=await serve(),base=process.env.FLAN36_SITE_URL||server.base,angle=process.env.FLAN36_BROWSER_ANGLE,errors=[];
 const browser=await chromium.launch({executablePath:process.env.FLAN36_BROWSER,args:[...(angle?['--use-angle='+angle]:[]),'--enable-gpu','--ignore-gpu-blocklist']});
 try{
  // Shares of the keyboard that change from below when the board, and then the case, are hidden.
  async function seen(theme,extra=''){
   const page=await browser.newPage({viewport:{width:1300,height:850},reducedMotion:'reduce'});page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('static.cloudflareinsights.com'))errors.push(m.text().slice(0,300));});
   await page.goto(base+'explore/?diagnostics&size=flan36&case=solid&keys=original&frame=gameboy&theme='+encodeURIComponent(theme)+extra);
   await page.waitForFunction(()=>window.flan36?.settled,null,{timeout:90000});await page.evaluate(()=>flan36.settled());
   await page.click('[data-view=bottom]');await page.evaluate(()=>flan36.settled());await page.waitForTimeout(500);
   await page.evaluate(()=>flan36.ground(false));
   const picture=()=>page.evaluate(()=>{const canvas=document.getElementById('canvas'),copy=document.createElement('canvas');flan36.still();copy.width=canvas.width;copy.height=canvas.height;
    const at=copy.getContext('2d',{willReadFrequently:true});at.drawImage(canvas,0,0);window.shots=[...(window.shots||[]),at.getImageData(0,0,copy.width,copy.height).data].slice(-2);});
   await picture();
   const changed=async layer=>{
    await page.locator('#layer-'+layer).evaluate(input=>{input.checked=false;input.dispatchEvent(new Event('change'));});await page.evaluate(()=>flan36.settled());await picture();
    return page.evaluate(()=>{const [a,b]=window.shots;let drawn=0,changed=0;for(let i=0;i<a.length;i+=4)if(a[i+3]>127){drawn++;if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])+Math.abs(a[i+3]-b[i+3])>24)changed++;}return +(changed/drawn).toFixed(2);});};
   const share={board:await changed('pcb'),case:await changed('base')};await page.close();return share;
  }
  const clear=await seen('x-ray'),tinted=await seen('atomic-purple'),solid=await seen('flan'),flat=await seen('x-ray','&render=flat');
  console.log(JSON.stringify({clear,tinted,solid,flat}));
  assert(clear.board>.6,'the board shows through a clear case');assert(tinted.board>.3,'and through a translucent one');
  assert(solid.board<.12,'an opaque case hides it');assert(flat.board>.4,'also without hardware acceleration');
  for(const [name,share] of Object.entries({clear,tinted,solid,flat}))assert(share.case>.5,name+': the case itself is drawn');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();await server.close?.();}
})().catch(error=>{console.error(error);process.exit(1);});
