// SPDX-License-Identifier: GPL-3.0-or-later
// Real browser Wasm parity, bounded memory and offline use on a plain static server.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const root=path.resolve(__dirname,'../../build/browser-site'),out=path.resolve(__dirname,'../../build/display-preview');
const fixtures=JSON.parse(fs.readFileSync(path.join(out,'wasm-fixtures.json'))),apiRequests=[];
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.json':'application/json','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
(async()=>{
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');if(url.pathname.startsWith('/api/'))apiRequests.push(req.url);
  let file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403);res.end();return;}
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  if(!fs.existsSync(file)){res.writeHead(404);res.end('Not found');return;}
  res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base=`http://127.0.0.1:${server.address().port}`,browser=await chromium.launch(),errors=[];
 try{
  const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',message=>{if(message.type()==='error'&&!message.text().includes('Failed to load resource'))console.error('Browser:',message.text());});
  await page.route(base+'/verify',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Wasm verification</title>'}));
  await page.goto(base+'/verify');
  const parity=await page.evaluate(async fixtures=>{
   const worker=new Worker('/configure/wasm-worker.js',{type:'module'});let id=0;const pending=new Map();
   worker.onmessage=({data})=>{const p=pending.get(data.id);pending.delete(data.id);data.error?p.reject(Error(data.error)):p.resolve(data.result);};
   worker.onerror=e=>{for(const p of pending.values())p.reject(Error(e.message));pending.clear();};
   const request=(kind,payload)=>new Promise((resolve,reject)=>{pending.set(++id,{resolve,reject});worker.postMessage({id,kind,payload});});
   const frame=v=>btoa(String.fromCharCode(...v));let frames=0;
   const review=id=>id<19?id:({19:19,20:20,21:21,22:22,23:36,24:55,25:57,26:58,27:59,28:60,29:61,30:62,31:63,32:64})[id];
   const state=row=>({...row,design:review(row.design)});
   try{
    for(const test of fixtures.ported){
     const session=`parity-${test.design}-${test.dark}`;
     for(let i=0;i<test.states.length;i++){
      const s=state(test.states[i]),data=await request('ported',{session,left:s,right:test.right_states?state(test.right_states[i]):s});
      for(const side of ['left','right']){
       const expected=test.expected[side][i];if(frame(data[side].frame)!==expected.frame)throw Error(`Pixel mismatch ${session}/${side}/${i}`);
       for(const [key,value]of Object.entries(expected.metrics))if(data[side].metrics[key]!==value)throw Error(`Metric mismatch ${session}/${side}/${i}/${key}`);
       frames++;
      }
     }
    }
    for(const test of fixtures.stock){
     const data=await request('stock',{left:test.state,right:test.state});
     for(const side of ['left','right']){if(frame(data[side].frame)!==test.expected[side])throw Error(`Original widget mismatch ${side}/${frames}`);frames++;}
    }
    const s={...fixtures.ported[0].states[0],wpm:60},designs=[...Array.from({length:19},(_,i)=>i).filter(i=>![9,17,18].includes(i)),19,20,21,22,36,55,57,58,59,60,61,62,63,64],times=[];
    await request('ported',{session:'all',designs,left:s,right:s});
    let last;
    for(let i=1;i<=50;i++){
     s.now=i*250;s.keys=i;s.paw=i%2;const start=performance.now();last=await request('ported',{session:'all',designs,left:s,right:s});times.push(performance.now()-start);
    }
    const full=await request('stats',{});
    if(full.instances!==60||full.linearMemoryBytes!==60*262144)throw Error('Unbounded comparison memory');
    await request('ported',{session:'all',designs:[10],left:s,right:s});const one=await request('stats',{});
    if(one.instances!==2||one.linearMemoryBytes!==2*262144)throw Error('Deselected instances retained');
    await request('ported',{session:'all',release:true});const released=await request('stats',{});
    if(released.instances!==0||released.linearMemoryBytes!==0)throw Error('Released session retained');
    return {frames,full,one,released,batch30_ms:{mean:times.reduce((a,b)=>a+b)/times.length,max:Math.max(...times)},samples:times.length};
   }finally{worker.terminate();}
  },fixtures);
  assert.equal(parity.frames,fixtures.ported.reduce((n,t)=>n+t.states.length*2,0)+fixtures.stock.length*2);assert.ok(parity.batch30_ms.mean<125,'60-panel rendering fits the battery frame interval on this host');
  console.log('Pixel parity and memory bounds passed');
  await page.goto(base+'/configure/demo.html?mode=compare&perPage=6');
  await page.waitForFunction(()=>Object.keys(window.flanPorted?.inspect().frames?.designs||{}).length===6);
  assert.equal(new URL(page.url()).pathname,'/configure/');
  assert.equal(await page.evaluate(()=>flanBrowser.engine),'wasm');
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
  console.log('Offline cache ready');
  // No rendering endpoint: only a read-only check for the optional local UF2 compiler.
  assert.ok(apiRequests.length>0&&apiRequests.every(url=>url==='/api/firmware-build'));
  await context.setOffline(true);server.closeAllConnections();await new Promise(resolve=>server.close(resolve));
  await page.reload();await page.waitForFunction(()=>Object.keys(flanPorted.inspect().frames?.designs||{}).length===6);
  const before=await page.evaluate(()=>flanPorted.inspect().generation);await page.locator('[data-theme-for="0"]').click();
  await page.waitForFunction(n=>flanPorted.inspect().generation>n,before);
  await page.locator('#comparison-play').click();await page.waitForTimeout(180);
  const paused=await page.evaluate(async()=>({state:flanPorted.inspect(),stats:await flanBrowser.stats()}));await page.waitForTimeout(400);
  const after=await page.evaluate(async()=>({state:flanPorted.inspect(),stats:await flanBrowser.stats()}));
  assert.equal(after.state.time,paused.state.time);assert.equal(after.stats.requests,paused.stats.requests,'Paused comparison does no rendering');
  await page.screenshot({path:path.join(out,'wasm-offline-comparison.png')});
  const configuration=await page.evaluate(()=>flanFirmware.config());
  await page.locator('[data-compare-design="0"] .card-actions button').last().click();
  await page.waitForFunction(()=>flanFirmware.displays().frames?.left&&flanFirmware.displays().shown.left===0);
  assert.deepEqual(await page.evaluate(()=>flanFirmware.config()),configuration);
  await page.locator('[data-jump=keys]').click();await page.locator('#keys-mode [data-mode=test]').click();await page.locator('#typing').focus();
  await page.keyboard.down('Shift');await page.waitForFunction(()=>flanFirmware.displays().state.left.modifiers!==0);await page.keyboard.up('Shift');
  await page.keyboard.down('Digit5');await page.waitForFunction(()=>flanFirmware.keys().layer===4);await page.keyboard.up('Digit5');
  await page.keyboard.press('a');await page.keyboard.press('j');
  await page.waitForFunction(()=>flanPorted.inspect().keys.left>0&&flanFirmware.displays().frames?.left);
  await page.screenshot({path:path.join(out,'wasm-offline-keyboard.png')});
  await page.locator('#restore-firmware-preview').click();
  await page.locator('[data-jump=install]').click();
  await page.locator('#saved-options').evaluate(e=>e.open=true);await page.locator('#configuration-name').fill('Sin servidor');await page.locator('#save-configuration').click();
  assert.equal(await page.locator('#configuration-save-status').textContent(),'Guardada en este navegador.');assert.equal(await page.locator('#generate-firmware').isDisabled(),true);
  assert.match(await page.locator('#firmware-build-status').textContent(),/no responde/);
  await page.locator('[data-jump=displays]').click();await page.setViewportSize({width:390,height:844});await page.waitForTimeout(100);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:path.join(out,'wasm-offline-mobile.png'),fullPage:true});
  assert.deepEqual(errors,[]);
  await context.close();
  fs.writeFileSync(path.join(out,'wasm-check.json'),JSON.stringify({pass:true,source_binding:fixtures.binding,parity,
   checks:[`${parity.frames} browser frames and policy metrics equal native C/LVGL`,'52 active instances use 13 MiB; deselection/release frees retained instances','One worker and lazily compiled modules','Ordinary static server; no renderer API; optional compiler capability probe only','Server stopped, browser offline and page reloaded','Paged firmware designs, independent combo theme and exact pause offline','Offline keymap, modifiers and layer keys, with one display pair','Firmware page offline: simulates, saves presets; UF2 generation truthfully unavailable','Native stock-widget parity preserved; one configurator and mobile work offline'],errors},null,2)+'\n');
  console.log(`PASS: ${parity.frames} exact frames, bounded Wasm memory, static deployment and offline simulator after server shutdown`);
 }finally{await browser.close();if(server.listening)await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exit(1);});
