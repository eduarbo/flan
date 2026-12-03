// SPDX-License-Identifier: GPL-3.0-or-later
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../../../build/display-concepts/bongo'),scratch=path.join(out,'.frames');
(async()=>{
 fs.mkdirSync(scratch,{recursive:true});const browser=await chromium.launch({headless:true}),errors=[];
 try{
  const page=await browser.newPage({viewport:{width:1200,height:1100},deviceScaleFactor:1});page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8767/bongo/');await page.waitForFunction(()=>window.bongoPreview);
  const panelHashes={left:new Set(),right:new Set()},frames=160,fps=10;
  for(let i=0;i<frames;i++){
   const result=await page.evaluate(t=>{
    const api=bongoPreview;api.seek(t);const hashes={};
    for(const side of ['left','right']){
     const can=document.createElement('canvas');can.width=68;can.height=160;api.drawPanel(can,side,t);
     const data=can.getContext('2d').getImageData(0,0,68,160).data;let hash=2166136261;
     for(let k=0;k<data.length;k+=4){if(![0,255].includes(data[k])||data[k]!==data[k+1]||data[k]!==data[k+2]||data[k+3]!==255)throw Error('Non-binary display pixel');hash=Math.imul(hash^data[k],16777619);}hashes[side]=hash>>>0;
    }
    return {png:api.board(t).toDataURL().split(',')[1],hashes};
   },i/fps);
   for(const side of ['left','right'])panelHashes[side].add(result.hashes[side]);
   fs.writeFileSync(path.join(scratch,String(i).padStart(4,'0')+'.png'),Buffer.from(result.png,'base64'));
  }
  fs.copyFileSync(path.join(scratch,'0000.png'),path.join(out,'preview.png'));
  const poses=await page.evaluate(()=>{
   const api=bongoPreview,t=0.1,state=api.stateAt(t),sprite=document.createElement('canvas');sprite.width=sprite.height=64;
   api.drawSprite(sprite,api.poseAt(t,state.mode,null,state.wpm),true);
   const panel=document.createElement('canvas');panel.width=68;panel.height=160;api.drawPanel(panel,'left',t,state);
   const actual=panel.getContext('2d').getImageData(2,38,64,64).data,expected=sprite.getContext('2d').getImageData(0,0,64,64).data;
   if(!actual.every((v,i)=>v===expected[i]))throw Error('Sprite was resampled or changed in display');
   const pawFrames={};for(const side of ['left','right']){
    pawFrames[side]=['left','right'].map(paw=>{api.drawPanel(panel,side,t,state,paw);return panel.toDataURL();});
   }
   return {leftChanges:pawFrames.left[0]!==pawFrames.left[1],rightUnaffected:pawFrames.right[0]===pawFrames.right[1]};
  });assert.deepEqual(poses,{leftChanges:true,rightUnaffected:true});
  await page.evaluate(()=>bongoPreview.seek(0));await page.getByRole('button',{name:'Pata izquierda',exact:true}).click();
  assert.equal(await page.evaluate(()=>bongoPreview.inspect().forcedPaw),'left');
  await page.getByRole('button',{name:'Pata derecha',exact:true}).click();assert.equal(await page.evaluate(()=>bongoPreview.inspect().forcedPaw),'right');
  await page.locator('#typing').press('a');assert.equal(await page.evaluate(()=>bongoPreview.inspect().forcedPaw),'left');
  await page.locator('#layer').selectOption('3');await page.locator('#profile').selectOption('5');await page.locator('#connection').selectOption('usb');await page.locator('#low').check();
  const s=await page.evaluate(()=>bongoPreview.inspect().state);assert.equal(s.layer,3);assert.equal(s.profile,5);assert.equal(s.usb,true);assert.equal(s.battery,8);
  await page.getByRole('button',{name:'Demo',exact:true}).click();await page.getByRole('button',{name:'Pausar',exact:true}).click();
  const paused=await page.evaluate(()=>bongoPreview.inspect().time);await page.waitForTimeout(220);assert.equal(await page.evaluate(()=>bongoPreview.inspect().time),paused);
  await page.locator('#timeline').fill('9.5');assert.equal(await page.evaluate(()=>bongoPreview.inspect().state.link),false);
  await page.evaluate(()=>bongoPreview.seek(.3));await page.screenshot({path:path.join(out,'desktop.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.screenshot({path:path.join(out,'mobile.png'),fullPage:true});
  await page.goto('http://127.0.0.1:8767/selection/');assert.deepEqual(await page.locator('[data-concept]').evaluateAll(nodes=>nodes.map(n=>n.dataset.concept)),['magi','field','datafall','reel','topo','flap','sonar','plasma','life','bongo-reference']);
  assert.deepEqual(errors,[]);
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-i',path.join(scratch,'%04d.png'),'-filter_complex','[0:v]split[a][b];[a]palettegen=max_colors=64:reserve_transparent=0[p];[b][p]paletteuse=dither=none','-loop','0',path.join(out,'bongo.gif')],{stdio:'inherit'});
  const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries','stream=width,height,nb_read_frames:format=duration','-of','json',path.join(out,'bongo.gif')],{encoding:'utf8'}));assert.equal(Number(probe.streams[0].nb_read_frames),160);assert.equal(Number(probe.format.duration),16);
  for(const values of Object.values(panelHashes))assert.ok(values.size>3);
  fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify({pass:true,panelSize:[68,160],spriteSize:[64,64],exactMonochromePanelsChecked:320,upstreamGeometry:'unmodified sprites, native size; display composition compared pixel by pixel',uniquePanelFrames:Object.fromEntries(Object.entries(panelHashes).map(([k,v])=>[k,v.size])),poses,ui:['left/right paw controls','typing field','layers/profiles/USB/battery','pause','scrub','mobile no overflow','ten retained concepts including Bongo Cat'],gif:{frames:160,seconds:16,sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(out,'bongo.gif'))).digest('hex')},errors},null,2)+'\n');
  console.log('PASS: original poses; exact native sprite; 320 binary panels; controls; GIF; selection preserved.');
 }finally{await browser.close();fs.rmSync(scratch,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1);});
