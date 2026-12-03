// SPDX-License-Identifier: GPL-3.0-or-later
// Real editor, simulation and build downloads; installation requests are intercepted, never sent to hardware.
const {chromium}=require('./firmware_page.cjs').inSpanish(require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'));
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {base,config,sorted,settings,open,keys,current,displays,theme,mode,layer,choose,assign,noNativeControls,load,generate,noOverflow}=require('./firmware_page.cjs');
const out=path.resolve(__dirname,'../../build/display-preview/assembly');
// Edited keys, times, the runtime light/dark shortcut, the power-off key, a Boot key of the owner's, ZMK's
// Bluetooth, output and typing actions, and a different theme on each display. The classic one also gives
// up the Boot key every layout gets on its left half, to see the installer say so.
const configs=['eduarbo','classic'].map(keymap=>{const symbols=keymap==='eduarbo'?4:2,adjust=3;
 return sorted(config(keymap,[0,'dark'],[10,'light'],{settings:{...settings(keymap),tappingTerm:keymap==='eduarbo'?230:220,...(keymap==='eduarbo'?{idleMs:45000,sleepMs:1200000}:{sleepMs:600000})},
  bindings:[{layer:0,position:0,action:{type:'key',key:'A',mods:8}},{layer:symbols,position:1,action:{type:'modtap',key:'ESC',mod:'LCTRL'}},
   {layer:0,position:29,action:{type:'layer',layer:symbols,mode:keymap==='eduarbo'?'hold':'toggle'}},{layer:adjust,position:0,action:{type:'poweroff'}},{layer:adjust,position:1,action:{type:'display',target:'right'}},{layer:adjust,position:3,action:{type:'display',target:'both'}},{layer:adjust,position:29,action:{type:'bootloader'}},
   {layer:adjust,position:15,action:{type:'bt',profile:2}},{layer:adjust,position:18,action:{type:'output',to:'toggle'}},{layer:adjust,position:19,action:{type:'capsword'}},
   {layer:adjust,position:26,action:{type:'sticky',mod:'LSHFT'}},{layer:adjust,position:27,action:{type:'repeat'}},{layer:adjust,position:28,action:{type:'btclear'}},
   {layer:adjust,position:13,action:{type:'design',target:'left'}},{layer:adjust,position:14,action:{type:'click',button:'left'}},{layer:adjust,position:20,action:{type:'pointer',dir:'up'}},{layer:adjust,position:21,action:{type:'scroll',dir:'down'}},
   ...(keymap==='classic'?[{layer:adjust,position:24,action:{type:'none'}}]:[])]}));});
fs.mkdirSync(out,{recursive:true});
if(process.argv.includes('--fixtures')){for(const c of configs)fs.writeFileSync(path.join(out,`custom-${c.keymap}.json`),JSON.stringify(c,null,2)+'\n');process.exit();}
(async()=>{const browser=await chromium.launch(),errors=[],builds=[],calls=[];let devices=[],unsupported=[],reads=0,refuse=null;
 // How the next mocked copy ends, as the local service reports it.
 let ending={stage:'installed',started:true,drive_gone:true,acknowledged:true,bytes_sent:624128,bytes_expected:624128};
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}});page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>{errors.push('System dialog: '+d.message());d.dismiss();});
  // Every flashing endpoint is mocked. The production build/download API remains real.
  await page.route('**/api/flash**',async route=>{const req=route.request(),url=new URL(req.url());let result;
   if(req.method()==='GET'){reads++;result={available:true,token:'test-token',devices,unsupported};}
   else {const data=req.postDataJSON();calls.push({path:url.pathname,data});assert.equal(req.headers()['x-flan-token'],'test-token');
    if(url.pathname.endsWith('/prepare')){if(refuse)return route.fulfill({status:400,json:{error:refuse}});result={ticket:'test-ticket'};}
    else {await new Promise(done=>setTimeout(done,700));result={...ending,message:'',physical_acceptance:false};}}
   await route.fulfill({json:result});
  });
  await open(page);
  // The map opens ready to edit; the editor names the key and stays under the map.
  assert.equal((await keys(page)).mode,'edit');assert.equal(await page.locator('#key-editor').isVisible(),false);
  await noNativeControls(page);await choose(page,0,0);
  assert.deepEqual([await page.locator('#edit-position').textContent(),await page.locator('#edit-current').textContent(),await page.locator('#restore-key').isVisible()],['Izquierda · Q','Capa macOS',false]);
  // A modifier chosen first waits for its key; the key then applies both at once, with no button to confirm.
  await page.locator('#edit-mods [data-mod="8"]').click();assert.equal(await page.locator('#custom-status').textContent(),'Ahora elige la tecla del atajo.');assert.equal((await current(page)).bindings.length,0);
  await page.locator('#edit-palette [data-key="A"]').click();await page.waitForFunction(()=>flanFirmware.config().bindings.length===1);
  assert.equal(await page.locator('#custom-status').textContent(),'Asignada: ⌘ + A.');assert.equal(await page.locator('#edit-palette [data-key="A"]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('#custom-count').textContent(),'1 tecla cambiada');assert.match(await page.locator('#edit-current').textContent(),/original: Q/);
  // Found by name, or by pressing it on the keyboard in use; media keys take no modifiers.
  await page.locator('#edit-search').fill('volumen');assert.deepEqual(await page.locator('#edit-palette [data-key]').evaluateAll(all=>all.map(b=>b.textContent)),['Volumen +','Volumen −']);
  await page.locator('#edit-search').press('Enter');await page.waitForFunction(()=>flanFirmware.config().bindings[0].action.key==='C_VOL_UP');assert.equal(await page.locator('#edit-mods [data-mod="8"]').isDisabled(),true);
  assert.equal(await page.locator('#edit-groups [aria-pressed=true]').textContent(),'Multimedia');
  await page.locator('#edit-capture').click();assert.equal(await page.locator('#edit-capture').textContent(),'Pulsa la tecla…');await page.keyboard.press('F5');await page.waitForFunction(()=>flanFirmware.config().bindings[0].action.key==='F5');
  assert.equal(await page.locator('#edit-capture').getAttribute('aria-pressed'),'false');
  await page.locator('#restore-key').click();await page.waitForFunction(()=>flanFirmware.config().bindings.length===0);assert.equal(await page.locator('#custom-status').textContent(),'Vuelve a su función original.');
  await assign(page,0,0,{type:'key',key:'A',mods:8});
  assert.ok(await page.locator('#key-editor').evaluate(e=>{const r=e.getBoundingClientRect(),b=document.querySelector('#keymap-board').getBoundingClientRect();return r.bottom<=innerHeight&&b.bottom>0&&b.top<innerHeight;}),'Editor and map share the viewport');
  await mode(page,'test');assert.equal(await page.locator('#key-editor').isVisible(),false);
  await page.keyboard.down('KeyQ');assert.equal((await keys(page)).modifierMask,8);assert.match((await keys(page)).action,/A/);await page.keyboard.up('KeyQ');assert.equal((await keys(page)).modifierMask,0);
  await open(page);await mode(page,'test');await page.keyboard.press('KeyQ');assert.match((await keys(page)).action,/LGUI.*A/,'The edit survives a reload');
  // Settings save as they change; an invalid value says why and is not saved.
  for(const [field,value]of [['tappingTerm','230'],['idleMs','45'],['sleepMs','20']]){await page.locator('#setting-'+field).fill(value);await page.locator('#setting-'+field).dispatchEvent('change');await page.waitForFunction(()=>document.querySelector('#settings-status').textContent==='Guardado.');}
  await page.locator('#setting-sleepMs').fill('0');await page.locator('#setting-sleepMs').dispatchEvent('change');await page.waitForFunction(()=>document.querySelector('#settings-status').textContent.includes('Suspensión'));
  assert.equal((await current(page)).settings.sleepMs,1200000);await page.locator('#setting-sleepMs').fill('20');await page.locator('#setting-sleepMs').dispatchEvent('change');
  assert.equal(await page.locator('#setting-quickTap').isDisabled(),true,'eduarbo keeps tap repeat off');assert.match(await page.locator('#quick-tap-note').textContent(),/Fijo en 0/);
  // − and + step to the next multiple and stop at the ends of the range.
  const term=page.locator('#setting-tappingTerm'),more=page.locator('.stepper:has(#setting-tappingTerm) [data-step="1"]'),less=page.locator('.stepper:has(#setting-tappingTerm) [data-step="-1"]');
  await more.click();await page.waitForFunction(()=>flanFirmware.config().settings.tappingTerm===240);await term.fill('395');await term.dispatchEvent('change');await more.click();await page.waitForFunction(()=>flanFirmware.config().settings.tappingTerm===400);
  assert.equal(await more.isDisabled(),true);await less.click();await page.waitForFunction(()=>flanFirmware.config().settings.tappingTerm===390);await term.fill('230');await term.dispatchEvent('change');await page.waitForFunction(()=>flanFirmware.config().settings.tappingTerm===230);
  await assign(page,4,1,{type:'modtap',key:'ESC',mod:'LCTRL'});assert.equal(await page.locator('#custom-status').textContent(),'Tocar Esc, mantener Ctrl.');
  assert.equal(await page.locator('#edit-groups [data-group=Multimedia]').isVisible(),false,'Tap-hold offers only plain keys');
  await assign(page,0,29,{type:'layer',layer:4,mode:'hold'});assert.equal(await page.locator('#custom-status').textContent(),'Mantiene la capa Símbolos.');
  // From the displays step, the next key chosen opens as the light/dark shortcut of the display being edited.
  await page.locator('#edit-close').click();await theme(page,'right','light');await page.locator('#add-theme-key').click();
  await choose(page,3,1);const suggestion=page.locator('#edit-system [data-option="display:right"]');
  assert.deepEqual([await page.locator('#edit-kind [aria-pressed=true]').textContent(),await suggestion.getAttribute('data-suggested'),await suggestion.getAttribute('aria-pressed')],['Teclado','true','false']);
  assert.match(await page.locator('#edit-system .option:has([data-option="display:right"])').textContent(),/claro \/ oscuro.*sin reinstalar/);await suggestion.click();await page.waitForFunction(()=>flanFirmware.config().bindings.some(e=>e.action.type==='display'));
  assert.deepEqual([await suggestion.getAttribute('aria-pressed'),await suggestion.getAttribute('data-suggested')],['true','false']);
  await assign(page,3,3,{type:'display',target:'both'});
  assert.deepEqual([await page.locator('[data-position="1"] span').textContent(),await page.locator('[data-position="1"] small').textContent()],['◐','Der']);
  await assign(page,3,0,{type:'poweroff'});assert.match(await page.locator('#edit-system .option:has([data-option=poweroff])').textContent(),/2 s.*tecla interior del pulgar/);
  assert.equal(await page.locator('#edit-keys,#edit-layer,#edit-typing,#edit-empty').evaluateAll(all=>all.some(e=>!e.hidden)),false,'Only the kind in view shows its choices');
  assert.deepEqual([await page.locator('[data-position="0"] span').textContent(),await page.locator('[data-position="0"] small').textContent()],['Apagar','2 s']);
  // A Boot key for the half that has none: one touch restarts that half into its bootloader.
  // Every layout already has a Boot key on each half, behind a hold; the owner can add more.
  assert.deepEqual(await page.locator('[data-position="4"],[data-position="25"]').evaluateAll(all=>all.map(b=>[b.firstChild.textContent,b.lastChild.textContent,b.classList.contains('custom')].join())),['Boot,2 s,false','Boot,2 s,false']);
  await assign(page,3,29,{type:'bootloader'});assert.match(await page.locator('#edit-position').textContent(),/^Derecha · /);assert.match(await page.locator('#edit-system .option:has([data-option=bootloader])').textContent(),/Mantenla 2 s.*NICENANO.*Cada mitad/);
  // ZMK's own Bluetooth, output and typing actions.
  for(const [position,action]of [[15,{type:'bt',profile:2}],[18,{type:'output',to:'toggle'}],[19,{type:'capsword'}],[26,{type:'sticky',mod:'LSHFT'}],[27,{type:'repeat'}],[28,{type:'btclear'}]])await assign(page,3,position,action);
  // The next design on a key, and ZMK's mouse keys, which say what they change for the computer.
  for(const [position,action]of [[13,{type:'design',target:'left'}],[14,{type:'click',button:'left'}],[20,{type:'pointer',dir:'up'}],[21,{type:'scroll',dir:'down'}]])await assign(page,3,position,action);
  assert.match(await page.locator('#edit-mouse').textContent(),/se presenta también como ratón.*vuelve a emparejarlo/);
  assert.deepEqual(await page.locator('[data-position="13"],[data-position="14"],[data-position="15"],[data-position="18"],[data-position="19"],[data-position="20"],[data-position="21"],[data-position="26"],[data-position="27"],[data-position="28"],[data-position="29"]').evaluateAll(all=>all.map(b=>b.firstChild.textContent)),
   ['Diseño ›','Clic','BT 3','USB ⇄ BT','MAYÚS','Puntero ↑','Rueda ↓','Shift','Repetir','Borrar BT','Boot']);
  assert.equal(await page.locator('#custom-count').textContent(),'17 teclas cambiadas');
  await page.locator('#keys').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'editor-desktop.png')});
  await mode(page,'test');await page.keyboard.down('Slash');assert.equal((await keys(page)).layer,4);await page.keyboard.down('KeyW');await page.waitForFunction(()=>flanFirmware.keys().modifierMask===1);await page.keyboard.up('KeyW');await page.keyboard.up('Slash');assert.equal((await keys(page)).layer,0);assert.equal((await keys(page)).modifierMask,0);
  // Pressing the shortcut flips only its displays in the simulator, drawn by the firmware's C.
  const themed=async(left,right)=>{await page.waitForFunction(([l,r])=>{const d=flanFirmware.displays();return d.themes.left===l&&d.themes.right===r&&d.rendered.dark.left===Number(l==='dark')&&d.rendered.dark.right===Number(r==='dark');},[left,right]);};
  await themed('dark','light');await layer(page,3);
  await page.locator('[data-position="1"]').click();await themed('dark','dark');assert.match(await page.locator('#right-caption').textContent(),/oscuro \(atajo\)/);
  await page.locator('[data-position="3"]').click();await themed('light','light');await page.locator('[data-position="3"]').click();await themed('dark','dark');
  assert.deepEqual((await current(page)).right,{design:10,theme:'light'},'Trying the shortcut does not change the saved theme');
  // The power-off key: a tap does nothing; held two seconds the right half goes off, the left on release.
  const power=page.locator('[data-position="0"]'),isOff=()=>page.evaluate(()=>({...flanFirmware.off}));
  await power.click();await page.waitForTimeout(300);assert.deepEqual(await isOff(),{left:false,right:false});
  await power.hover();await page.mouse.down();const held=Date.now();await page.waitForFunction(()=>flanFirmware.off.right);assert.ok(Date.now()-held>=1900,'Not before two seconds');
  assert.deepEqual(await isOff(),{left:false,right:true});assert.equal(await page.locator('#right-caption').textContent(),'Apagada');assert.match(await page.locator('#engine-status').textContent(),/Derecha apagada/);
  await page.mouse.up();await page.waitForFunction(()=>flanFirmware.off.left);
  assert.equal(await page.locator('#right-screen').evaluate(c=>getComputedStyle(c).filter),'brightness(0)');
  // Each half comes back with its own innermost thumb key; the button under the displays turns on what is left.
  assert.match(await page.locator('#engine-status').textContent(),/tecla interior del pulgar/);
  await page.locator('[data-position="33"]').click();await page.waitForFunction(()=>!flanFirmware.off.right);assert.deepEqual(await isOff(),{left:true,right:false});
  await page.locator('#power-on').click();assert.deepEqual(await isOff(),{left:false,right:false});assert.equal(await page.locator('#power-on').isVisible(),false);
  // The Boot key: a tap does nothing; held two seconds, the half it is on would enter its bootloader.
  await layer(page,3);   // pressing the button outside the map released its keys and the layer shown
  const boot=page.locator('[data-position="29"]');await boot.click();await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>flanFirmware.booting()),null);
  await boot.hover();await page.mouse.down();const pressed=Date.now();await page.waitForFunction(()=>flanFirmware.booting()==='right');assert.ok(Date.now()-pressed>=1900);await page.mouse.up();
  assert.match(await page.locator('#engine-status').textContent(),/mitad derecha entraría en modo de arranque/);
  // The design key moves only its display to the next design, for the test; the saved one is untouched.
  const before=await page.evaluate(()=>flanFirmware.displays().shown);await page.locator('[data-position="13"]').click();
  await page.waitForFunction(b=>{const d=flanFirmware.displays();return d.shown.left===(b.left+1)%19&&d.shown.right===b.right&&d.rendered.left===d.shown.left;},before);
  assert.match(await page.locator('#left-caption').textContent(),/Ramiel.*\(atajo\)/);assert.equal((await current(page)).left.design,0);
  // The other new keys act on what the displays read: a profile, the output, and a modifier that lasts one key.
  await page.locator('[data-position="15"]').click();assert.equal(await page.evaluate(()=>flanFirmware.device.profile),2);
  const output=await page.evaluate(()=>flanFirmware.device.ble);await page.locator('[data-position="18"]').click();assert.equal(await page.evaluate(()=>flanFirmware.device.ble),output^1);await page.locator('[data-position="18"]').click();
  await page.locator('[data-position="26"]').click();await page.waitForFunction(()=>flanFirmware.keys().modifierMask===2);await page.locator('[data-position="15"]').click();await page.waitForFunction(()=>flanFirmware.keys().modifierMask===0);
  await mode(page,'edit');await themed('dark','light');
  await page.locator('#saved-options').evaluate(e=>e.open=true);const event=page.waitForEvent('download');await page.locator('#export-configuration').click();const downloaded=JSON.parse(fs.readFileSync(await(await event).path()));
  assert.deepEqual(downloaded,configs[0]);
  for(const config of configs){
   assert.match(await load(page,config),/importada/);await page.waitForFunction(id=>flanFirmware.keys().keymap===id,config.keymap);
   const {submitted,receipt}=await generate(page,config);
   assert.equal(receipt.runtime_theme_toggle,true);assert.equal(receipt.runtime_design_key,true);assert.equal(receipt.power_off_key,true);assert.deepEqual([receipt.halves.left.theme,receipt.halves.right.theme],['dark','light']);
   const exported=await(await page.request.get(`${base}/api/firmware-build/${submitted.id}/configuration.json`)).json();
   assert.match(await load(page,exported,'roundtrip.json'),/importada/);assert.equal(await page.locator('#artifact-options').isVisible(),true,'Canonical exported JSON reuses the same verified build');
   builds.push({id:submitted.id,keymap:config.keymap,resources:receipt.halves});
  }
  // Installation, any half first; nothing reaches a device here.
  const step=name=>page.locator(`[data-install-step=${name}]`),status=text=>page.waitForFunction(text=>document.querySelector('#device-status').textContent.includes(text),text);
  await page.locator('#installation').waitFor({state:'visible'});assert.equal(await step('right').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('#install-half').isDisabled(),true);assert.equal(calls.length,0);
  // Each half is told which key will be its Boot key: classic's own on the right, the edited one on the left.
  assert.match(await page.locator('#install-instructions').textContent(),/derecha.*tecla Boot o pulsando reset dos veces/);
  assert.match(await page.locator('#install-boot-text').textContent(),/Boot queda en Ajustes · O, Ajustes · \/\./);assert.equal(await page.locator('#add-boot-key').isVisible(),false);
  // The search answers every time it is asked, and names a drive it will not use.
  await page.locator('#detect-controller').click();await status('Buscando');assert.equal(await page.locator('#detect-controller').isDisabled(),true);await status('No veo');assert.equal(await page.locator('#detect-controller').isDisabled(),false);
  unsupported=[{name:'NICENANO',board:'nRF52840-nicenano'}];await page.locator('#detect-controller').click();await status('«nRF52840-nicenano», no como un nice!nano v2');unsupported=[];
  devices=[{id:'device-1',name:'NICENANO'},{id:'device-2',name:'NICENANO 1'}];await page.locator('#detect-controller').click();await status('varios');assert.equal(await page.locator('#install-half').isDisabled(),true);
  // A controller that shows up later is found without pressing anything.
  devices=[devices[0]];await status('detectado');assert.equal(await page.locator('#install-half').isDisabled(),true);
  // The left half first: the order is the owner's.
  const outcome=page.locator('#install-outcome'),told=async()=>[await outcome.getAttribute('data-state'),await page.locator('#install-outcome-title').textContent(),await page.locator('#install-result').textContent()];
  const install=async()=>{await status('detectado');await page.locator('#install-confirm').check();await page.locator('#install-half').click();};
  await step('left').click();assert.equal(await step('left').getAttribute('aria-pressed'),'true');assert.match(await page.locator('#install-instructions').textContent(),/izquierda/);
  assert.match(await page.locator('#install-boot-text').textContent(),/no deja tecla Boot en la izquierda/);assert.equal(await page.locator('#add-boot-key').isVisible(),true);
  await status('Listo para recibir la mitad izquierda');assert.equal(await outcome.isVisible(),false);
  // While the copy is in flight the page says so and says not to unplug; nothing else is offered.
  await install();await page.waitForFunction(()=>document.querySelector('#install-outcome').dataset.state==='busy');
  assert.match((await told()).join(' | '),/^busy \| Copiando a la izquierda… \| No la desconectes/);assert.equal(await page.locator('#install-controls').isVisible(),false);assert.equal(await page.locator('#install-next').isVisible(),false);
  assert.equal(await step('right').isDisabled(),true);
  // It ends in one statement: installed, restarted on its own, seen over USB, safe to unplug, and what is next.
  await page.waitForFunction(()=>document.querySelector('#install-outcome').dataset.state==='done');
  assert.match((await told()).join(' | '),/^done \| Izquierda instalada \| Recibió el firmware completo, se reinició sola y el Mac ya la ve por USB como el teclado «Flan36»\. Ya puedes desconectarla\.$/);
  assert.equal(calls[0].data.side,'left');assert.equal(calls[0].data.build,builds[1].id);assert.equal(await step('left').getAttribute('data-done'),'true');
  assert.equal(await page.locator('#install-controls').isVisible(),false);assert.equal(await page.locator('#install-next').textContent(),'Instalar la derecha');
  // The controller has restarted and its drive is gone: that is the end, not something to search for.
  const settled=reads;devices=[];await page.waitForTimeout(2300);assert.equal(reads,settled);assert.equal((await told())[0],'done');
  await page.locator('#install').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'installer-desktop.png')});
  await page.locator('#install-next').click();assert.equal(await step('right').getAttribute('aria-pressed'),'true');assert.equal(await outcome.isVisible(),false);assert.equal(await page.locator('#install-controls').isVisible(),true);
  // A copy cut short says how far it got and what to do; the controls stay to try again.
  devices=[{id:'device-1',name:'NICENANO'}];ending={stage:'interrupted',started:null,drive_gone:true,acknowledged:false,bytes_sent:98304,bytes_expected:525824};
  await install();await page.waitForFunction(()=>document.querySelector('#install-outcome').dataset.state==='failed');
  assert.match((await told()).join(' | '),/^failed \| La copia a la derecha se interrumpió \| Llegaron 96 de 514 KB: no recibió el firmware completo y puede no arrancar\. Ponla otra vez en modo de arranque e instala de nuevo\.$/);
  assert.equal(await page.locator('#install-controls').isVisible(),true);assert.equal(await page.locator('#install-next').isVisible(),false);assert.equal(await step('right').getAttribute('data-done'),'false');
  // The whole file arrived but the controller stayed in its bootloader.
  ending={stage:'unconfirmed',started:null,drive_gone:false,acknowledged:true,bytes_sent:525824,bytes_expected:525824};
  await install();await page.waitForFunction(()=>document.querySelector('#install-outcome-title').textContent==='La derecha sigue en modo de arranque');assert.match((await told())[2],/no aplicó el firmware.*instala de nuevo.*Finder/);
  // A request refused before the copy: nothing was sent.
  refuse='El controlador cambió o se desconectó.';
  await install();await page.waitForFunction(()=>document.querySelector('#install-outcome-title').textContent==='No se instaló la derecha');assert.equal((await told())[2],'El controlador cambió o se desconectó. No se copió nada.');refuse=null;
  // The ending recorded with a real nice!nano v2: macOS did not acknowledge the last block because the
  // controller restarted on it. The right half is not a USB keyboard, so its display is the proof.
  ending={stage:'installed',started:null,drive_gone:true,acknowledged:false,bytes_sent:524288,bytes_expected:525824};
  await install();await page.waitForFunction(()=>document.querySelector('#install-outcome').dataset.state==='done');
  assert.match((await told()).join(' | '),/^done \| Derecha instalada \| Recibió el firmware completo y se reinició sola: su unidad NICENANO se retiró, como hace al aceptarlo\. Ya puedes desconectarla\. Su pantalla debe mostrar el diseño/);
  assert.deepEqual(calls.filter(c=>c.path.endsWith('/prepare')).map(c=>c.data.side),['left','right','right','right','right']);assert.equal(calls.filter(c=>c.path.endsWith('/write')).length,4);
  assert.equal(await page.locator('#install-next').textContent(),'Probar el teclado');
  // An installed half can be chosen and installed again; its state survives a reload.
  await step('left').click();assert.equal((await told())[1],'Izquierda instalada');await page.locator('#install-again').click();assert.equal(await outcome.isVisible(),false);assert.equal(await page.locator('#install-controls').isVisible(),true);
  await open(page);await page.locator('#install-test').waitFor({state:'visible'});assert.deepEqual(await page.locator('[data-install-step]').evaluateAll(all=>all.map(e=>e.dataset.done)),['true','true','false']);
  // Receipts from before the installer watched the restart read the same way.
  await page.evaluate(id=>localStorage.setItem('flan.install.'+id,JSON.stringify({right:'uncertain',rightReceipt:{side:'right',stage:'uncertain',bytes_sent:524288,bytes_expected:525824},left:'copied',leftReceipt:{side:'left',stage:'copied',bytes_sent:624128,bytes_expected:624128}})),builds[1].id);
  await open(page);await page.locator('#install-test').waitFor({state:'visible'});await step('right').click();
  assert.match((await told()).join(' | '),/^done \| Derecha instalada \| Recibió el firmware\. Ya puedes desconectarla; su pantalla debe mostrar el diseño\.$/);
  // A half left without a Boot key: the installer opens the editor on the settings layer, one press from adding it.
  await step('left').click();await page.locator('#install-again').click();await page.locator('#add-boot-key').click();
  assert.deepEqual([(await keys(page)).mode,(await keys(page)).viewLayer],['edit',3]);assert.match(await page.locator('#key-action').textContent(),/mitad izquierda/);
  await page.locator('#keymap-board [data-position="20"]').click();
  assert.deepEqual([await page.locator('#edit-kind [aria-pressed=true]').textContent(),await page.locator('#edit-system [data-option=bootloader]').getAttribute('data-suggested')],['Teclado','true']);
  await page.keyboard.press('Escape');await step('test').click();await page.locator('#install-test').waitFor({state:'visible'});
  assert.equal(await page.locator('#finish-install').isDisabled(),true);await page.locator('#hardware-typing').focus();await page.keyboard.press('KeyA');await page.keyboard.press('KeyB');assert.equal(await page.locator('#hardware-key').textContent(),'KeyB');
  for(const check of await page.locator('[data-hardware-check]').all())await check.check();await page.locator('#finish-install').click();assert.match(await page.locator('#hardware-result').textContent(),/registrada por ti/);await page.locator('#restart-install').click();assert.equal(await page.locator('#finish-install').isDisabled(),true);assert.equal(await page.locator('[data-hardware-check]:checked').count(),0);
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(out,'installer-mobile.png'),fullPage:true});await noOverflow(page);
  // On a phone the editor docks at the bottom while the map stays in view: no trip back and forth per key.
  await mode(page,'edit');await layer(page,0);await page.locator('[data-position="12"]').click();await page.locator('#key-editor').waitFor({state:'visible'});await page.waitForTimeout(400);
  assert.ok(await page.evaluate(()=>{const e=document.querySelector('#key-editor').getBoundingClientRect(),k=document.querySelector('[data-position="12"]').getBoundingClientRect();return e.bottom<=innerHeight+1&&e.top>k.bottom&&k.top>=0;}),'Selected key stays visible above the docked editor');
  await page.screenshot({path:path.join(out,'editor-mobile.png')});
  await page.setViewportSize({width:320,height:740});await noOverflow(page);
  // Changing a key leaves the built files behind; restoring the layout clears every edit.
  await page.setViewportSize({width:1280,height:720});await page.keyboard.press('Escape');assert.equal(await page.locator('#key-editor').isVisible(),false,'Escape closes the editor');
  // Discarding every edit asks once more in place, not with a system dialog.
  await page.locator('#reset-custom').click();assert.match(await page.locator('#reset-custom').textContent(),/Pulsa otra vez/);assert.notEqual((await current(page)).bindings.length,0);
  await page.locator('#reset-custom').click();await page.waitForFunction(()=>flanFirmware.config().bindings.length===0);
  assert.equal(await page.locator('#custom-count').textContent(),'');assert.equal(await page.locator('#artifact-options').isVisible(),false);assert.equal(await page.locator('#installation').isVisible(),false);
  const count=reads;await page.waitForTimeout(2300);assert.equal(reads,count,'Detection stops without files for this configuration');
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'browser-check.json'),JSON.stringify({pass:true,builds,simulatedInstallationRequests:calls,errors},null,2)+'\n');console.log('PASS: visual edits, runtime theme shortcut, power-off and Boot keys, C input, persistence, compiled downloads, installation of either half first with every ending stated (mocked), compact/mobile');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
