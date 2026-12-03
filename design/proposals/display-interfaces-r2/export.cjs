// SPDX-License-Identifier: GPL-3.0-or-later
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright');
const out=process.env.FLAN36_MOTION_OUTPUT?path.resolve(process.env.FLAN36_MOTION_OUTPUT):path.resolve(__dirname,'../../../build/display-concepts/motion'),scratch=path.join(out,'.frames'),gifs=path.join(out,'gifs');
const ids=['all',...(process.env.FLAN36_MOTION_IDS?.split(',')||['magi','field','datafall','reel','topo','flap'])],fps=10,count=160;
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[];fs.mkdirSync(gifs,{recursive:true});
 for(const id of ids)fs.mkdirSync(path.join(scratch,id),{recursive:true});
 try{
  const page=await browser.newPage({viewport:{width:1240,height:1100},deviceScaleFactor:1});page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.FLAN36_MOTION_URL||'http://127.0.0.1:8767/motion/');await page.waitForFunction(()=>window.motionPreview);await page.evaluate(async()=>{motionPreview.pause();await document.fonts.ready;});
  let checked=0;const hashes=Object.fromEntries(ids.map(id=>[id,new Set()])),panelHashes={};
  for(let i=0;i<count;i++){
   const frames=await page.evaluate(({t,ids})=>{
    const p=motionPreview,frames={_pixels:{}};
    for(const c of p.concepts)for(const side of ['left','right']){const can=document.createElement('canvas');can.width=68;can.height=160;p.draw(can,c.id,side,t);const data=can.getContext('2d').getImageData(0,0,68,160).data;let hash=2166136261;for(let k=0;k<data.length;k+=4){if(![0,255].includes(data[k])||data[k]!==data[k+1]||data[k]!==data[k+2]||data[k+3]!==255)throw Error('Non-binary display pixel');hash=Math.imul(hash^data[k],16777619);}frames._pixels[c.id+':'+side]=hash>>>0;}
    for(const id of ids)frames[id]=p.board(id,t).toDataURL('image/png').split(',')[1];return frames;
   },{t:i/fps,ids});checked+=12;
   for(const [id,hash] of Object.entries(frames._pixels))(panelHashes[id]??=new Set()).add(hash);
   for(const id of ids){const buf=Buffer.from(frames[id],'base64');fs.writeFileSync(path.join(scratch,id,String(i).padStart(4,'0')+'.png'),buf);hashes[id].add(crypto.createHash('sha256').update(buf).digest('hex'));}
   if(i%40===0)console.log(`Rendered ${i}/${count} frames for all seven GIFs`);
  }
  for(const [i,name] of [[0,'comparison'],[34,'numbers'],[94,'offline'],[114,'low'],[134,'usb']])fs.copyFileSync(path.join(scratch,'all',String(i).padStart(4,'0')+'.png'),path.join(out,name+'.png'));
  for(const id of ids.filter(x=>x!=='all'))fs.copyFileSync(path.join(scratch,id,'0000.png'),path.join(out,id+'.png'));
  await page.getByRole('button',{name:'Números',exact:true}).click();assert.equal(await page.evaluate(()=>motionPreview.inspect().state.layer),1);
  await page.getByRole('button',{name:'Pausar',exact:true}).click();const paused=await page.evaluate(()=>motionPreview.inspect().time);
  await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>motionPreview.inspect().time),paused);
  await page.locator('#timeline').fill('9.5');assert.equal(await page.evaluate(()=>motionPreview.inspect().state.link),false);
  await page.screenshot({path:path.join(out,'desktop.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:path.join(out,'mobile.png'),fullPage:true});assert.deepEqual(errors,[]);
  const files=[];
  for(const id of ids){
   const dest=path.join(gifs,id+'.gif');execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-i',path.join(scratch,id,'%04d.png'),'-filter_complex','[0:v]split[a][b];[a]palettegen=max_colors=64:reserve_transparent=0[p];[b][p]paletteuse=dither=none','-loop','0',dest],{stdio:'inherit'});
   const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries','stream=width,height,nb_read_frames:format=duration','-of','json',dest],{encoding:'utf8'}));
   assert.equal(Number(probe.streams[0].nb_read_frames),count);assert.equal(Number(probe.format.duration),16);assert.ok(hashes[id].size>100);
   files.push({id,frames:count,seconds:16,uniqueSourceFrames:hashes[id].size,width:probe.streams[0].width,height:probe.streams[0].height,bytes:fs.statSync(dest).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(dest)).digest('hex')});console.log(`Encoded and verified ${id}.gif`);
  }
  for(const [id,hashes] of Object.entries(panelHashes))assert.ok(hashes.size>3,`Display must change, not just presentation timer: ${id}`);
  fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify({pass:true,exactMonochromePanelsChecked:checked,panelSize:[68,160],uniquePanelFrames:Object.fromEntries(Object.entries(panelHashes).map(([k,v])=>[k,v.size])),fps,files,errors,ui:['layer selection','pause freezes time','scrubbing changes link state','mobile no overflow']},null,2)+'\n');
  fs.rmSync(scratch,{recursive:true});console.log('PASS seven 16-second GIFs; 1920 one-bit panels; UI; scratch frames removed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
