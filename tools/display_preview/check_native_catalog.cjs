// SPDX-License-Identifier: GPL-3.0-or-later
// Local-only verification of independent C instances and their real wire transport.
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),origin=(process.env.FLAN36_PREVIEW_URL||'http://127.0.0.1:8770');
const workerURL=process.env.FLAN_WORKER_URL||'/configure/wasm-worker.js';
const out=path.resolve(process.env.FLAN36_NATIVE_REVIEW_OUT||path.join(root,'build/display-preview/native-catalog'));
const mapped={0:19,1:20,2:21,3:22,17:23,36:24,38:25,39:26,40:27,41:28,42:29,43:30,44:31,45:32};
const studies=JSON.parse(fs.readFileSync(path.join(root,'design/proposals/panoramas-20261130/catalog.json')));
const catalog=fs.readFileSync(path.join(root,'tools/display_preview/live/catalog.js'),'utf8');
const labels=JSON.parse(catalog.match(/export const catalog=(\[[^\n]+\]);/)[1].replaceAll("'",'"'));
const entries=[...labels.slice(0,19).flatMap((name,id)=>[9,17,18].includes(id)?[]:[{id,native:id,name}]),
 ...studies.filter(s=>mapped[s.id]!==undefined).map(s=>({id:s.id+19,native:mapped[s.id],name:s.name}))];
assert.equal(entries.length,30);assert.equal(new Set(entries.map(e=>e.native)).size,30);
const sourceMap=fs.readFileSync(path.join(root,'tools/display_preview/live/review-catalog.js'),'utf8').match(/const ported=\{([^}]+)\}/)[1];
assert.deepEqual(Object.fromEntries(sourceMap.split(',').map(p=>p.split(':').map(Number))),mapped);
fs.mkdirSync(out,{recursive:true});
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const report={started:new Date().toISOString(),entries,checks:[],captures:[],requests:[],errors:[]};
function base(now=0,id=19,dark=1){return {battery:76,usb:0,ble:1,profile:0,bonded:1,connected:1,layer:0,link:1,wpm:50,dark,active:1,keys:0,paw:0,now,design:id,shared:2,
 syncMs:now,handLeft:0,handRight:0,syncLayer:0,toss:0,clock:0,heat0:0,heat1:0,heat2:0,lastKey:255,life:0,cell:0};}
function state(session,now,id,dark=1,extra={}){return {session,left:base(now,id,dark),right:base(now,id,dark),...extra};}
let browser,context,page;
async function call(kind,payload){return page.evaluate(async({kind,payload})=>window.nativeCheck.send(kind,payload),{kind,payload});}
async function frames(payload){return call('ported',payload);}
async function png(name,slot='pair'){
 const value=await page.evaluate(slot=>window.nativeCheck.png(slot),slot);
 const file=path.join(out,name+'.png');fs.writeFileSync(file,Buffer.from(value.split(',')[1],'base64'));
 report.captures.push({file:path.relative(root,file),slot,width:136,height:160});
}
function check(condition,label,detail){report.checks.push({label,pass:!!condition,...(detail?{detail}: {})});if(!condition)console.error('FAILED:',label,detail||'');}
async function release(session){await call('ported',{session,release:true});const stats=await call('stats',{});assert.equal(stats.instances,0);return stats;}
async function gallery(){
 const session='native-gallery',ids=entries.map(e=>e.id);let earlier,last;
 for(let now=0;now<=3500;now+=125){
  const payload=state(session,now,0,1,{designs:ids,together:true});
  for(const side of ['left','right'])Object.assign(payload[side],{keys:Math.floor(now/60),handLeft:Math.floor(now/90),handRight:Math.floor(now/110),heat0:now>1700?0x77777777:0x11111111,lastKey:now>1700?7:3});
  payload.games={events:now===250?[{at:200,held:256,serial:1},{at:210,held:0,serial:2}]:[]};
  last=await frames(payload);if(now===1500)earlier=last;
 }
 const stats=await call('stats',{});
 check(stats.instances===60,'30 active designs use 60 independent C instances',stats);
 check(stats.compiledModules===2,'Only left/right native companion modules compiled',stats);
 for(const entry of entries){
  const pair=last.designs[entry.id];
  for(const side of ['left','right'])check(pair[side].bytes===1360&&pair[side].scenePixels>8,`${entry.name}/${side}: nonempty native1360B frame`);
  if((entry.native>=19&&entry.native<=25)||(entry.native>=29&&entry.native<=31))check(['left','right'].some(side=>pair[side].sceneHash!==earlier.designs[entry.id][side].sceneHash),`${entry.name}: habitat scene moves`);
  if(entry.native>=26&&entry.native<=28)for(const side of ['left','right'])check(Number.isInteger(pair[side].metrics.gameState),`${entry.name}/${side}: native gameState exposed`);
 }
 const lightPayload=state(session,3500,0,0,{designs:ids,together:true});
 for(const side of ['left','right'])Object.assign(lightPayload[side],{keys:Math.floor(3500/60),handLeft:Math.floor(3500/90),handRight:Math.floor(3500/110),heat0:0x77777777,lastKey:7});
 const light=await frames(lightPayload);
 for(const e of entries){check(light.designs[e.id].left.hash!==last.designs[e.id].left.hash,`${e.name}: light/dark frame differs`);if(e.native>=19)await png(`gallery-${e.native}-light`,e.id);}
 // One frame per current habitat/game in its opposite polarity, same simulation time.
 const darkPayload={...lightPayload,left:{...lightPayload.left,dark:1},right:{...lightPayload.right,dark:1}};
 const dark=await frames(darkPayload);for(const e of entries.filter(e=>e.native>=19))await png(`gallery-${e.native}-dark`,e.id);
 const mixed=await frames({...darkPayload,themes:{19:'light'}});
 check(mixed.designs[19].left.hash===light.designs[19].left.hash,'Per-combo light theme selects the same native frame');
 for(const e of entries.filter(e=>e.id!==19))for(const side of ['left','right'])check(mixed.designs[e.id][side].hash===dark.designs[e.id][side].hash,`${e.name}/${side}: another combo theme does not leak`);
 await release(session);
}
async function game(entry,solo=false,dark=1){
 const session=`game-${entry.native}-${solo?'right':'combo'}-${dark}`;
 let now=0,serial=0,latest;
 const make=(at,events=[])=>{const p=state(session,at,entry.id,dark,{games:{events}});if(solo){p.left.design=0;p.left.shared=1;p.right.shared=1;}return p;};
 for(now=0;now<=600;now+=50)latest=await frames(make(now));
 const side=solo?'right':'left';
 latest=await frames(make(650,[{at:608,held:256,serial:++serial},{at:609,held:0,serial:++serial}]));
 for(now=700;now<=900;now+=50)latest=await frames(make(now));
 check((latest[side].metrics.gameState&255)!==0,`${entry.name}/${solo?'right solo':'combo'}: start down/up enters play`);
 const before=latest[side].sceneHash;
 if(entry.native===28&&solo)await png('pong-solo-before-900');
 const held=entry.native===26?1:entry.native===27?128:solo?4:16|4;
 latest=await frames(make(950,[{at:904,held,serial:++serial}]));
 for(now=1000;now<=1300;now+=50)latest=await frames(make(now));
 latest=await frames(make(1350,[{at:1304,held:0,serial:++serial}]));
 check(latest[side].sceneHash!==before,`${entry.name}/${solo?'right solo':'combo'}: held movement changes scene`,{before,after:latest[side].sceneHash,metrics:latest[side].metrics});
 if(entry.native===28&&solo)await png('pong-solo-after-1350');
 // Two transitions between rendered frames must survive; no reinterpreted bitmap in JS.
 const quick=entry.native===26?8:entry.native===27?64:solo?32:32|1;
 latest=await frames(make(1400,[{at:1360,held:quick,serial:++serial},{at:1361,held:0,serial:++serial}]));
 for(now=1450;now<=1600;now+=50)latest=await frames(make(now));
 check(Number.isInteger(latest[side].metrics.gameState),`${entry.name}: rapid down/up accepted without worker error`);
 await png(`${entry.native}-${solo?'right-solo':'combo'}-${dark?'dark':'light'}-play`);
 // Pause/restart edges have visible state evidence, beyond a changing picture.
 latest=await frames(make(1650,[{at:1608,held:1024,serial:++serial},{at:1609,held:0,serial:++serial}]));
 let settled=false;
 const owned=solo?['right']:['left','right'];
 for(now=1700;now<=3650;now+=50){latest=await frames(make(now));
  if(owned.every(s=>(latest[s].metrics.gameState&0x10000)&&latest[s].metrics.next_ms===0)){settled=true;break;}}
 check((latest[side].metrics.gameState&0x10000)!==0,`${entry.name}: pause edge observed`);
 check(settled,`${entry.name}/${solo?'right solo':'combo'}: finite pause checkpoint settles`,{now,metrics:Object.fromEntries(owned.map(s=>[s,latest[s].metrics]))});
 const pauseEnd=now,paused=latest[side].sceneHash;
 latest=await frames(make(pauseEnd+300));check(latest[side].sceneHash===paused,`${entry.name}: paused scene stays identical`);
 latest=await frames(make(pauseEnd+350,[{at:pauseEnd+308,held:512,serial:++serial},{at:pauseEnd+309,held:0,serial:++serial}]));
 let restarted=(latest[side].metrics.gameState&255)!==0;
 for(now=pauseEnd+400;now<=pauseEnd+1800;now+=50){latest=await frames(make(now));restarted||=(latest[side].metrics.gameState&255)!==0;}
 check(restarted,`${entry.name}: reset down/up restarts`);
 if(!solo)check(latest.left.metrics.gameState===latest.right.metrics.gameState,`${entry.name}: both independent C game states agree`,{left:latest.left.metrics.gameState,right:latest.right.metrics.gameState,now});
 const stats=await call('stats',{});check(stats.instances===2,`${entry.name}: independent left/right instances retained`,stats);
 await release(session);
}
async function otter(){
 const e=entries.find(e=>e.native===23),session='nutria-stage3-care';let early,last;
 for(let now=0;now<=20000;now+=125){
  const pet={age:0,active:0,stage:3,action:now>=1000?1:0,kind:'care'};
  const p=state(session,now,e.id,1,{pets:{[e.id]:pet}});
  // Quiet observation of one admitted care command, rather than repeated fake feeding.
  p.left.wpm=p.right.wpm=0;p.left.keys=p.right.keys=0;
  last=await frames(p);
  if(now===2000)early=last;
  if(now>=1000&&now%125===0)await png(`nutria-care-${String(now).padStart(5,'0')}`);
 }
 for(const side of ['left','right']){
  check(last[side].metrics.petStage===0,`Nutria/${side}: stage3 preview does not advance natural age`,last[side].metrics);
  check(last[side].sceneHash!==early[side].sceneHash,`Nutria/${side}: care sequence moves`);
 }
 await release(session);
 const feeding='nutria-natural-feeding';
 for(let now=0;now<=16000;now+=125){
  const p=state(feeding,now,e.id,1,{pets:{[e.id]:{age:0,active:0,stage:3,action:0}}});p.left.wpm=p.right.wpm=0;
  await frames(p);if(now>=5000&&now%125===0)await png(`nutria-feed-${String(now).padStart(5,'0')}`);
 }
 await release(feeding);
}
(async()=>{
 browser=await chromium.launch({headless:true});context=await browser.newContext({viewport:{width:320,height:320}});
 await context.route('**/*',async route=>{
  const u=new URL(route.request().url());
  if(u.origin!==origin){report.errors.push('Blocked nonlocal request '+u.origin);return route.abort();}
  if(u.pathname==='/__native_check__')return route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><title>Native display check</title>'});
  return route.continue();
 });
 context.on('request',r=>report.requests.push(r.url()));
 page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));
 await page.goto(origin+'/__native_check__');
 const served=await context.request.get(origin+workerURL);assert.equal(served.status(),200);
 const bundled=path.join(root,'build/display-preview/live/wasm-worker.js');
 report.worker={url:origin+workerURL,sha256:sha(await served.body()),localSha256:sha(fs.readFileSync(bundled))};
 assert.equal(report.worker.sha256,report.worker.localSha256,'served worker matches the freshly built local bundle');
 await page.evaluate(workerURL=>{
  const worker=new Worker(workerURL,{type:'module'}),pending=new Map();let seq=0,last;
  const hash=bytes=>{let h=2166136261;for(const b of bytes)h=Math.imul(h^b,16777619);return (h>>>0).toString(16);};
  function portrait(frame){const pixels=new Uint8Array(68*160);for(let y=0;y<160;y++)for(let x=0;x<68;x++)pixels[y*68+x]=frame[x*20+((159-y)>>3)]&(1<<((159-y)&7))?255:0;return pixels;}
  function summaryRow(row){const p=portrait(row.frame),scene=p.slice(28*68,145*68);let min=255,max=0,edges=0;for(let i=1;i<scene.length;i++){min=Math.min(min,scene[i]);max=Math.max(max,scene[i]);if(scene[i]!==scene[i-1])edges++;}return {bytes:row.frame.length,hash:hash(row.frame),sceneHash:hash(scene),scenePixels:edges,range:max-min,metrics:row.metrics};}
  function summarize(result){if(result.designs)return {designs:Object.fromEntries(Object.entries(result.designs).map(([id,p])=>[id,Object.fromEntries(Object.entries(p).map(([s,r])=>[s,summaryRow(r)]))]))};if(result.left)return Object.fromEntries(Object.entries(result).map(([s,r])=>[s,summaryRow(r)]));return result;}
  worker.onmessage=({data})=>{const p=pending.get(data.id);if(!p)return;pending.delete(data.id);clearTimeout(p.timer);if(data.error)p.reject(Error(data.error));else {last=data.result;p.resolve(summarize(last));}};
  worker.onerror=e=>{for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error(e.message||'worker failed'));}pending.clear();};
  window.nativeCheck={send(kind,payload){return new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error('worker timeout '+kind));},30000);pending.set(id,{resolve,reject,timer});worker.postMessage({id,kind,payload});});},
   png(slot){const pair=slot==='pair'?last:last.designs[slot],c=document.createElement('canvas');c.width=136;c.height=160;const ctx=c.getContext('2d'),image=ctx.createImageData(136,160);for(const [i,side]of ['left','right'].entries()){const px=portrait(pair[side].frame);for(let y=0;y<160;y++)for(let x=0;x<68;x++){let k=(y*136+x+i*68)*4,v=px[y*68+x];image.data[k]=image.data[k+1]=image.data[k+2]=v;image.data[k+3]=255;}}ctx.putImageData(image,0,0);return c.toDataURL('image/png');},close(){worker.terminate();}};
 },origin+workerURL);
 await gallery();
 for(const entry of entries.filter(e=>e.native>=26&&e.native<=28)){await game(entry,false,1);await game(entry,true,0);}
 await otter();
 check(!report.requests.some(u=>/\/studies(?:\/|\.)/.test(u)),'No active design loads the studies module');
 check(report.requests.some(u=>/companions-left\.wasm/.test(u))&&report.requests.some(u=>/companions-right\.wasm/.test(u)),'Both native companion Wasm modules requested');
 assert.deepEqual(report.errors,[]);const failed=report.checks.filter(c=>!c.pass);if(failed.length)throw Error(`${failed.length} checks failed: ${failed.map(c=>c.label).join('; ')}`);report.status='pass';console.log(`PASS: ${report.checks.length} checks, ${report.captures.length} native PNGs; no studies module`);
})().catch(error=>{report.status='failed';report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(async()=>{
 report.finished=new Date().toISOString();if(page)await page.evaluate(()=>window.nativeCheck?.close()).catch(()=>{});if(context)await context.close();if(browser)await browser.close();
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
});
