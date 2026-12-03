// SPDX-License-Identifier: GPL-3.0-or-later
// The four sizes in the configurator: it starts on the home page's size and lets the visitor pick another; each
// shows its keys where they sit (tools/keyboard_sizes.py), lets any key be changed, the one Flan36 lacks too, keeps
// the displays running, and names its files by the size. A size change keeps every change, aside while the size
// lacks its key, also when its layers move; old Flan36 saves open as they were; a configuration of another size
// brings its size.
// With the local compiler (not --quick), Flan42, Flan46 and Flan54 build a pair each, one per layout, with a
// change on an added key and on a Flan36 key, checked in the receipt and in the compiled keymap. Never flashes.
// Screenshots of the Keys step, desktop and phone, go to FLAN36_SIZES_OUT (build/review-ui-sizes).
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),h=require('./firmware_page.cjs');
const root=path.resolve(__dirname,'../..'),out=process.env.FLAN36_SIZES_OUT||path.join(root,'build/review-ui-sizes'),quick=process.argv.includes('--quick');
fs.mkdirSync(out,{recursive:true});
const python=(code,input)=>JSON.parse(execFileSync('python3',['-c','import json,sys\nsys.path.insert(0,"tools")\n'+code],{cwd:root,encoding:'utf8',input,maxBuffer:1<<26}));
const sizes=python(`from keyboard_sizes import KEYBOARDS,keys,core,added
print(json.dumps({kb:{'keys':keys(kb),'core':core(kb),'added':added(kb)} for kb in KEYBOARDS}))`);
const keyboards=Object.keys(sizes);
// The layout each size builds with, and what a change becomes in its firmware.
const layouts={flan42:'eduarbo',flan46:'colemak-dh',flan54:'classic'};
const firmwareBinding=(action,profile)=>python('from firmware_customization import binding\na,p=json.load(sys.stdin)\nprint(json.dumps(binding(a,p)))',JSON.stringify([action,profile]));
// The compiled keymap of a built half: each key's behavior and cells, by layer (the build's zephyr.dts).
function compiled(job,side){
  const dts=path.join(root,'build/firmware-configurations',job,'firmware',side,'zephyr/zephyr.dts');
  return python(`import struct
sys.path.insert(0,${JSON.stringify(path.join(process.env.FLAN36_ZMK_WORKSPACE||'','zephyr/scripts/dts/python-devicetree/src'))})
from devicetree import dtlib
dt=dtlib.DT(${JSON.stringify(dts)})
handles={n.props['phandle'].to_num():n for n in dt.node_iter() if 'phandle' in n.props}
layers=[]
for layer in dt.get_node('/keymap').nodes.values():
    v=layer.props['bindings'].value;cells=struct.unpack('>'+'I'*(len(v)//4),v);keys=[];i=0
    while i<len(cells):
        n=handles[cells[i]];k=n.props['#binding-cells'].to_num() if '#binding-cells' in n.props else 0
        keys.append([n.labels[0] if n.labels else n.name,*cells[i+1:i+1+k]]);i+=1+k
    layers.append(keys)
print(json.dumps(layers))`);
}
const board=page=>page.locator('#keymap-board');
async function chooseSize(page,kb){
  await page.locator('[data-jump=keys]').click();
  await page.locator(`#keyboard-size [data-keyboard=${kb}]`).click();
  await page.waitForFunction(([kb,n])=>{const b=document.getElementById('keymap-board');return flanFirmware.config().keyboard===kb&&b.dataset.keyboard===kb&&b.children.length===n;},[kb,sizes[kb].keys.length]);
}
// Every key where the size has it, in its frame (legend.js frame()): on a desk, or each half on its own row on a phone.
async function geometry(page,kb,phone){
  const keys=sizes[kb].keys,ox=Math.max(0,30-Math.min(...keys.map(k=>k.previewX))),oy=Math.max(0,12-Math.min(...keys.map(k=>k.previewY)));
  const [w,hgt]=phone?[114+ox,200+2*oy]:[280+2*ox,104+oy];
  const shown=await board(page).evaluate(b=>{const r=b.getBoundingClientRect();return {w:r.width,h:r.height,keys:[...b.children].map(k=>{const c=k.getBoundingClientRect();
    return {position:Number(k.dataset.position),side:k.dataset.side,row:Number(k.dataset.row),column:Number(k.dataset.column),x:c.x+c.width/2-r.x,y:c.y+c.height/2-r.y,left:c.x-r.x,top:c.y-r.y,right:c.right-r.x,bottom:c.bottom-r.y};})};});
  assert.equal(shown.keys.length,keys.length,kb);
  assert.ok(Math.abs(shown.w/shown.h-w/hgt)<0.01,`${kb} frame ${shown.w}×${shown.h}`);
  const scale=shown.w/w;
  shown.keys.forEach((k,i)=>{
    const e=keys[i];assert.deepEqual([k.position,k.side,k.row,k.column],[i,e.side,e.row,e.column],`${kb} key ${i}`);
    const x=phone?e.previewX-(e.side==='right'?155.5:20-ox):e.previewX+ox,y=phone?e.previewY+oy+(e.side==='right'?100+oy:0):e.previewY+oy;
    assert.ok(Math.hypot(k.x-x*scale,k.y-y*scale)<1.5,`${kb}${phone?' phone':''} key ${i} at ${k.x},${k.y}, expected ${x*scale},${y*scale}`);
    assert.ok(k.left>-2&&k.top>-2&&k.right<shown.w+2&&k.bottom<shown.h+2,`${kb}${phone?' phone':''} key ${i} outside the map`);
  });
  // No two keys on top of each other.
  for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++)assert.ok(Math.hypot(shown.keys[i].x-shown.keys[j].x,shown.keys[i].y-shown.keys[j].y)>15*scale,`${kb} keys ${i} and ${j} overlap`);
}
// The store alone (live/store.js): a change waiting aside for a key of another size moves with its layer, and so does
// the layer it reaches; one reaching a removed layer does nothing, as on a shared key; a reset clears them.
function storeRules(){
 const {buildSync}=require(path.join(root,'viewer/node_modules/esbuild')),dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'flan-sizes-')),file=path.join(dir,'store.cjs');
 try{
  buildSync({stdin:{contents:"export {createStore} from './live/store.js';export {reorder,remove} from './live/layers.js';",resolveDir:__dirname},bundle:true,platform:'node',outfile:file,logLevel:'error'});
  const memory=new Map();globalThis.localStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
  globalThis.location={search:'',hash:'',pathname:'/configure/'};
  const {createStore,reorder,remove}=require(file),store=createStore({owner:true});
  store.setKeymap('classic');store.setKeyboard('flan54');
  store.setLayout({bindings:[{layer:0,position:1,action:{type:'layer',layer:3,mode:'hold'}},{layer:3,position:0,action:{type:'key',key:'F4',mods:0}}]});
  store.setKeyboard('flan36');assert.equal(store.away(),2);assert.deepEqual(store.config().bindings,[]);
  store.setLayout(reorder(store.config(),3,1));
  store.setKeyboard('flan54');
  assert.deepEqual(h.sorted(store.config()).bindings,[{layer:0,position:1,action:{type:'layer',layer:1,mode:'hold'}},{layer:1,position:0,action:{type:'key',key:'F4',mods:0}}]);
  store.setKeyboard('flan36');store.setLayout(remove(store.config(),1));store.setKeyboard('flan54');
  assert.deepEqual(store.config().bindings,[{layer:0,position:1,action:{type:'none'}}]);
  store.setKeyboard('flan36');store.setLayout({bindings:[],layers:store.config().layers,away:[]});assert.equal(store.away(),0);
  store.setKeyboard('flan54');assert.deepEqual(store.config().bindings,[]);
 }finally{fs.rmSync(dir,{recursive:true,force:true});delete globalThis.localStorage;delete globalThis.location;}
}
const labelOf=(page,position)=>page.locator(`#keymap-board [data-position="${position}"] span`).textContent();
async function newPage(browser,viewport={width:1440,height:1000},init){
  const context=await browser.newContext({viewport,acceptDownloads:true});if(init)await context.addInitScript(init);
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await h.open(page);return {page,errors,context};
}
(async()=>{storeRules();const browser=await chromium.launch();try{
 // The home page's size is where the configurator starts.
 {const {page,errors,context}=await newPage(browser,undefined,()=>localStorage.setItem('flan.home.look',JSON.stringify({size:'flan54'})));
  assert.equal((await h.current(page)).keyboard,'flan54');await page.locator('[data-jump=keys]').click();
  assert.equal(await board(page).locator('[data-position]').count(),54);
  assert.equal(await page.locator('#keyboard-size [data-keyboard=flan54]').getAttribute('aria-pressed'),'true');
  assert.deepEqual(errors,[]);await context.close();}
 // An old Flan36 save (before the sizes) opens as it was, and so does an old configuration file.
 {const {page,errors,context}=await newPage(browser);
  const old={keymap:'classic',left:{design:2,theme:'dark'},right:{design:9,theme:'light'},layouts:{classic:{settings:h.settings('classic'),layers:h.config('classic').layers,
   bindings:[{layer:0,position:0,action:{type:'key',key:'F9',mods:0}},{layer:2,position:35,action:{type:'trans'}}]}},library:{}};
  await page.evaluate(old=>localStorage.setItem('flan.firmware.working.v1',JSON.stringify(old)),old);await h.open(page);
  assert.deepEqual(h.sorted(await h.current(page)),h.sorted(h.config('classic',[2,'dark'],[9,'light'],{bindings:old.layouts.classic.bindings})));
  const file=h.config('eduarbo',[3,'light'],[13,'dark'],{bindings:[{layer:1,position:20,action:{type:'key',key:'F2',mods:2}}]});
  assert.equal(await h.load(page,file),'Configuración importada.');assert.deepEqual(h.sorted(await h.current(page)),h.sorted(file));
  // A configuration of another size brings its size, with its keys.
  const flan42=h.config('classic',[0,'dark'],[10,'dark'],{keyboard:'flan42',settings:{...h.settings('classic'),name:'Flan42'},bindings:[{layer:0,position:41,action:{type:'key',key:'F3',mods:0}}]});
  assert.equal(await h.load(page,flan42),'Configuración importada.');assert.deepEqual(h.sorted(await h.current(page)),h.sorted(flan42));
  await page.locator('[data-jump=keys]').click();assert.equal(await board(page).locator('[data-position]').count(),42);
  assert.equal(await page.locator('#keyboard-size [data-keyboard=flan42]').getAttribute('aria-pressed'),'true');
  // Positions past the size's keys are refused.
  assert.notEqual(await h.load(page,{...flan42,bindings:[{layer:0,position:42,action:{type:'key',key:'F3',mods:0}}]}),'Configuración importada.');
  assert.deepEqual(errors,[]);await context.close();}
 // A size change keeps each change on the same key; one on a key the size lacks waits and comes back.
 {const {page,errors,context}=await newPage(browser);await h.profile(page,'classic');
  await h.assign(page,0,0,{type:'key',key:'F7',mods:0});
  await chooseSize(page,'flan54');
  let c=await h.current(page);assert.deepEqual(c.bindings,[{layer:0,position:sizes.flan54.core[0],action:{type:'key',key:'F7',mods:0}}]);assert.equal(c.settings.name,'Flan54');
  await h.assign(page,0,1,{type:'key',key:'F8',mods:0});
  await chooseSize(page,'flan36');
  assert.match(await page.locator('#keys-status').textContent(),/Un cambio queda aparte/);
  assert.deepEqual((await h.current(page)).bindings,[{layer:0,position:0,action:{type:'key',key:'F7',mods:0}}]);
  await chooseSize(page,'flan46');
  assert.deepEqual(h.sorted(await h.current(page)).bindings,[{layer:0,position:0,action:{type:'key',key:'F8',mods:0}},{layer:0,position:10,action:{type:'key',key:'F7',mods:0}}]);
  assert.equal(await labelOf(page,0),'F8');
  assert.deepEqual(errors,[]);await context.close();}
 // Each size: its keys where they sit, desktop and phone; an added key and a Flan36 key changed; the displays run;
 // its files named by the size; with the compiler, its pair built and checked.
 const results={};
 for(const kb of keyboards){
  const {page,errors,context}=await newPage(browser);
  const profile=layouts[kb]||'classic';await h.profile(page,profile);await chooseSize(page,kb);
  await geometry(page,kb,false);
  const {added,core}=sizes[kb];
  const base=await Promise.all(added.map(p=>labelOf(page,p)));assert.ok(base.every(Boolean),`${kb} added keys have no label: ${base}`);
  await page.locator('#keys').screenshot({path:path.join(out,`keys-${kb}-1440.png`)});
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(300);
  await geometry(page,kb,true);await h.noOverflow(page);
  await page.locator('#keys').screenshot({path:path.join(out,`keys-${kb}-390.png`)});
  await page.setViewportSize({width:1440,height:1000});await page.waitForTimeout(300);
  // A key Flan36 has, and one it does not (when the size adds any): each takes its change and shows it.
  const edits=[{layer:0,position:core[0],action:{type:'key',key:'F6',mods:0}},...(added.length?[{layer:0,position:added[0],action:{type:'key',key:'F5',mods:0}}]:[])];
  for(const e of edits){await h.assign(page,e.layer,e.position,e.action);await page.locator('#edit-close').click();
   assert.equal(await labelOf(page,e.position),e.action.key);assert.match(await page.locator(`#keymap-board [data-position="${e.position}"]`).getAttribute('class'),/custom/);}
  const config=await h.current(page);assert.equal(config.keyboard,kb);assert.deepEqual(h.sorted(config).bindings,[...edits].sort((a,b)=>a.position-b.position));
  // Pressing the keys in the trial plays them; both displays keep moving.
  await h.mode(page,'test');for(const e of edits){const key=page.locator(`#keymap-board [data-position="${e.position}"]`);await key.dispatchEvent('pointerdown');await key.dispatchEvent('pointerup');}
  assert.deepEqual((await h.poses(page,'#left-screen, #right-screen')).map(n=>n>1),[true,true],`${kb} displays still`);
  await h.mode(page,'edit');
  // The configuration file is named by the size.
  await page.locator('#saved-options').evaluate(e=>e.open=true);
  const exported=page.waitForEvent('download');await page.locator('#export-configuration').click();const file=await exported;
  assert.equal(file.suggestedFilename(),`${kb}-configuration.json`);
  const saved=JSON.parse(fs.readFileSync(await file.path(),'utf8'));assert.deepEqual(h.sorted(saved),h.sorted(config));
  await page.locator('#saved-options').evaluate(e=>e.open=false);
  if(!quick&&kb!=='flan36'){
   const {submitted,receipt,href}=await h.generate(page,config);
   assert.equal(receipt.configuration.keyboard,kb);assert.equal(receipt.configuration.keymap,profile);
   assert.deepEqual(h.sorted(receipt.configuration).bindings,h.sorted(config).bindings);
   for(const name of [`${kb}-left.uf2`,`${kb}-right.uf2`,`${kb}-firmware.zip`]){
    const response=await page.request.get(h.base+await href(name));assert.equal(response.status(),200);
    assert.match(response.headers()['content-disposition'],new RegExp(`filename="?${name}`));
   }
   await h.saveZip(page,path.join(out,`${kb}-firmware.zip`),kb);
   const job=(await href(`${kb}-left.uf2`)).match(/[0-9a-f]{64}/)[0],keymap=compiled(job,'left');
   assert.deepEqual(keymap,compiled(job,'right'));
   for(const e of edits){
    const wanted=firmwareBinding(e.action,profile),got=keymap[e.layer][e.position];
    assert.equal(got[0],wanted.behavior,`${kb} ${e.position}`);
    if(wanted.behavior==='kp')assert.equal(got[1],0x70000+{F5:0x3e,F6:0x3f}[e.action.key]);
   }
   assert.equal(keymap[0].length,sizes[kb].keys.length);
   results[kb]={job,profile,pass:receipt.pass,files:receipt.files,edits:edits.map(e=>({...e,compiled:keymap[e.layer][e.position]}))};
   fs.writeFileSync(path.join(out,`${kb}-verification.json`),JSON.stringify(receipt,null,2)+'\n');
  }
  assert.deepEqual(errors,[],kb);await context.close();
  console.log('PASS',kb);
 }
 if(!quick)fs.writeFileSync(path.join(out,'builds.json'),JSON.stringify(results,null,2)+'\n');
 console.log(`PASS: the four sizes start from the home page and switch keeping every change; each shows its keys where they sit, edits an added and a Flan36 key, runs both displays and names its files${quick?'':'; Flan42, Flan46 and Flan54 each built a verified pair with both changes compiled'}; old Flan36 saves open unchanged`);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
