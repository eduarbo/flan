// SPDX-License-Identifier: GPL-3.0-or-later
// Capture the working 3D page; advance its real animation callbacks at 10 fps.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../../build/display-preview/live'),scratch=path.join(out,'.companion-frames');
(async()=>{
  const browser=await chromium.launch({headless:true}),errors=[],fps=10,count=160;
  fs.mkdirSync(scratch,{recursive:true});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:1100},deviceScaleFactor:1});page.on('pageerror',e=>errors.push(e.message));
    await page.clock.install({time:new Date('2026-11-14T12:00:00Z')});
    await page.goto((process.env.FLAN36_NATIVE_URL||'http://127.0.0.1:8766')+'/demo.html?display=companions&polarity=light');
    await page.waitForFunction(()=>window.flanCompanions?.inspect().ready&&flanCompanions.inspect().modelReady);
    await page.clock.pauseAt(await page.evaluate(()=>Date.now()+1000));
    await page.locator('#view-top').click();
    await page.evaluate(()=>{document.querySelector('#restart-demo').click();flanDemo.pause();});
    const clip=await page.evaluate(()=>{const a=document.querySelector('.demo-story').getBoundingClientRect(),b=document.querySelector('.typing-result').getBoundingClientRect();return {x:Math.floor(a.left),y:Math.floor(a.top),width:Math.ceil(a.width),height:Math.ceil(b.bottom-a.top)};});
    await page.locator('#play-demo').click();
    const layers=new Set(),leftFrames=new Set(),rightFrames=new Set();let depressed=0,feeding=0,paws=0;
    for(let i=0;i<count;i++){
      await page.clock.runFor(1000/fps);
      const state=await page.evaluate(()=>{const c=flanCompanions.inspect(),d=flanDemo.inspect();return {layer:d.layer,depressed:d.keys.some(k=>k.pressed&&k.depth>.5),feed:c.aquarium.feed,paw:c.active.bongo>0,
        left:document.querySelector('#left-screen').toDataURL(),right:document.querySelector('#right-screen').toDataURL()};});
      layers.add(state.layer);depressed+=Number(state.depressed);feeding+=Number(state.feed);paws+=Number(state.paw);leftFrames.add(state.left);rightFrames.add(state.right);
      await page.screenshot({path:path.join(scratch,String(i).padStart(4,'0')+'.png'),clip});
      if(i%40===0)console.log('Captured keyboard',i,'/',count);
    }
    assert.ok(depressed>0&&feeding>0&&paws>0);assert.ok(layers.has(0)&&layers.has(1));assert.ok(leftFrames.size>10&&rightFrames.size>40);assert.deepEqual(errors,[]);
    const dest=path.join(out,'companions.gif');
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-i',path.join(scratch,'%04d.png'),'-filter_complex','[0:v]split[a][b];[a]palettegen=max_colors=128:reserve_transparent=0[p];[b][p]paletteuse=dither=none','-loop','0',dest],{stdio:'inherit'});
    fs.copyFileSync(path.join(scratch,'0060.png'),path.join(out,'companions.png'));
    const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries','stream=width,height,nb_read_frames:format=duration','-of','json',dest],{encoding:'utf8'}));assert.equal(Number(probe.streams[0].nb_read_frames),count);assert.equal(Number(probe.format.duration),16);
    fs.writeFileSync(path.join(out,'companions-export.json'),JSON.stringify({pass:true,frames:count,fps,duration:16,source:'Actual local WebGL keyboard, live screen canvases and attested keymap scenario',layers:[...layers],depressed,feeding,paws,uniqueLeft:leftFrames.size,uniqueRight:rightFrames.size,bytes:fs.statSync(dest).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(dest)).digest('hex'),errors},null,2)+'\n');
    console.log('PASS keyboard GIF: live key travel, Bongo Cat paw response, feeding window and layers');
  }finally{await browser.close();fs.rmSync(scratch,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1);});
