// SPDX-License-Identifier: GPL-3.0-or-later
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {chromium}=require(process.env.FLAN36_PLAYWRIGHT_MODULE||'playwright'),out=path.resolve(__dirname,'../../../build/display-concepts/characters'),scratch=path.join(out,'.frames'),gifs=path.join(out,'gifs');
(async()=>{
 const browser=await chromium.launch({headless:true}),errors=[],ids=['all','revised','cats','neko','bolita','orejitas','calcetines','luna','frog','ghost','bunny','otter','chameleon','capybara','aquarium'],fps=20,count=320,hashes={};
 fs.mkdirSync(gifs,{recursive:true});for(const id of ids)fs.mkdirSync(path.join(scratch,id),{recursive:true});
 try{
  const page=await browser.newPage({viewport:{width:1240,height:1100},deviceScaleFactor:1});page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8767/characters/');await page.waitForFunction(()=>window.characterPreview);
  for(let i=0;i<count;i++){
   const data=await page.evaluate(({t,ids})=>{
    const p=characterPreview;p.seek(t);const result={panels:{},images:{}};
    for(const c of p.characters){
     for(const side of ['left','right']){
      const can=document.createElement('canvas');can.width=68;can.height=160;p.drawPanel(can,c.id,side,t);
      const d=can.getContext('2d').getImageData(0,0,68,160).data;let hash=2166136261;
      for(let k=0;k<d.length;k+=4){if(![0,255].includes(d[k])||d[k]!==d[k+1]||d[k]!==d[k+2]||d[k+3]!==255)throw Error('Nonbinary panel '+c.id);hash=Math.imul(hash^d[k],16777619);}result.panels[c.id+':'+side]=hash>>>0;
     }
     const can=document.createElement('canvas');can.width=68;can.height=c.sceneHeight||88;const info=p.drawCharacter(can,c.id,t);
     for(const a of info.clipToViewport?[]:info.actors||[])if(a.x<0||a.y<0||a.x+a.w>68||a.y+a.h>88)throw Error('Actor outside scene '+c.id);
     if(info.scale%1||info.x<0||info.y<0||info.x+info.w>68||info.y+info.h>can.height)throw Error('Clipped or fractional sprite '+c.id+JSON.stringify(info));
    }
    for(const id of ids)result.images[id]=p.board(id,t).toDataURL().split(',')[1];return result;
   },{t:i/fps,ids});
   for(const [id,hash] of Object.entries(data.panels))(hashes[id]??=new Set()).add(hash);
   for(const id of ids)fs.writeFileSync(path.join(scratch,id,String(i).padStart(4,'0')+'.png'),Buffer.from(data.images[id],'base64'));
   if(i%80===0)console.log('Rendered',i,'/',count);
  }
  for(const id of ids)fs.copyFileSync(path.join(scratch,id,'0060.png'),path.join(out,id+'.png'));
  for(const [frame,name] of [[220,'low'],[270,'usb']])fs.copyFileSync(path.join(scratch,'all',String(frame).padStart(4,'0')+'.png'),path.join(out,name+'.png'));
  const independent=await page.evaluate(()=>{
   const p=characterPreview,result={};for(const c of p.characters){const values={};for(const side of ['left','right']){
    const can=document.createElement('canvas');can.width=68;can.height=160;p.drawPanel(can,c.id,side,0,{mode:'idle'});const before=can.toDataURL();p.drawPanel(can,c.id,side,0,{mode:'idle',active:c.interactionProbe||.35});values[side]=before!==can.toDataURL();
   }result[c.id]=values;}return result;
  });for(const [id,v] of Object.entries(independent)){assert.ok(v.left,id+' action must change left');assert.equal(v.right,false,id+' must not proxy left keys');}
  const wake=await page.evaluate(()=>['neko','otter'].map(id=>characterPreview.behavior(id,11,'demo',.45).phase));assert.ok(wake.every(phase=>!['rest','sleep'].includes(phase)),'Key actions must wake resting characters');
  await page.evaluate(()=>characterPreview.seek(0));await page.locator('[data-action=neko]').click();assert.ok((await page.evaluate(()=>characterPreview.inspect())).active.neko>0);
  await page.locator('#typing').press('x');assert.ok(Object.values((await page.evaluate(()=>characterPreview.inspect())).active).every(x=>x>0));
  await page.getByRole('button',{name:'Números',exact:true}).click();assert.equal((await page.evaluate(()=>characterPreview.inspect())).state.layer,1);
  await page.getByRole('button',{name:'En marcha',exact:true}).click();await page.getByRole('button',{name:'Pausar',exact:true}).click();const paused=(await page.evaluate(()=>characterPreview.inspect())).time;await page.waitForTimeout(200);assert.equal((await page.evaluate(()=>characterPreview.inspect())).time,paused);
  await page.locator('#timeline').fill('9.5');assert.equal((await page.evaluate(()=>characterPreview.inspect())).state.link,false);
  await page.evaluate(()=>characterPreview.seek(.2));await page.screenshot({path:path.join(out,'desktop.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.screenshot({path:path.join(out,'mobile.png'),fullPage:true});assert.deepEqual(errors,[]);
  await page.evaluate(()=>characterPreview.seek(0));
  for(let i=0;i<8;i++){await page.locator('#typing').press('a');await page.waitForTimeout(100);}
  const age=(await page.evaluate(()=>characterPreview.inspect())).active.otter;
  assert.ok(age>.7&&age<2,'Continuous typing must not restart feeding');
  const motion=await page.evaluate(()=>{
   const p=characterPreview,can=document.createElement('canvas');can.width=816;can.height=800;const ctx=can.getContext('2d');ctx.fillStyle='#eee9e0';ctx.fillRect(0,0,816,800);ctx.imageSmoothingEnabled=false;const info={};
   for(const [row,id]of p.catIds.entries()){info[id]=[];const states=[[0,'action'],[1,'action'],[1.5,'action'],[1.95,'action'],[2.6,'action'],[11,'sleep']];for(const [col,[t,mode]]of states.entries()){const c=document.createElement('canvas');c.width=68;c.height=88;const v=p.drawCharacter(c,id,t,{mono:true,mode});info[id].push(v);ctx.drawImage(c,col*136,row*200,136,176);ctx.fillStyle='#382f2a';ctx.font='12px sans-serif';ctx.fillText(id+' / '+v.pose,col*136+4,row*200+192);}}
   const paths={},interactions={};for(let i=0;i<320;i++){const state=p.worldState(i/20);for(const a of state.actors){const r=paths[a.id]??={minX:Infinity,maxX:-Infinity,minY:Infinity,maxY:-Infinity,visible:0,w:a.w,h:a.h};r.minX=Math.min(r.minX,a.x);r.maxX=Math.max(r.maxX,a.x);r.minY=Math.min(r.minY,a.y);r.maxY=Math.max(r.maxY,a.y);r.visible+=Number(a.visible);}for(const event of state.interactions)if(state.actors.find(a=>a.id===event.actor)?.visible&&(!event.target||state.actors.find(a=>a.id===event.target)?.visible))interactions[event.type]=(interactions[event.type]||0)+1;}
   const world= document.createElement('canvas');world.width=1088;world.height=350;const wc=world.getContext('2d');wc.fillStyle='#eee9e0';wc.fillRect(0,0,1088,350);wc.imageSmoothingEnabled=false;for(const [i,t]of [0,2,4,6,8,10,12,14].entries()){const c=document.createElement('canvas');c.width=68;c.height=160;p.drawCharacter(c,'aquarium',t,{mono:true});wc.drawImage(c,i*136,0,136,320);wc.fillStyle='#382f2a';wc.font='12px sans-serif';wc.fillText(t+' s',i*136+4,342);}
   return {png:can.toDataURL().split(',')[1],worldPNG:world.toDataURL().split(',')[1],info,paths,interactions,feeding:p.worldState(3,160,{active:1}).interactions.some(e=>e.type==='feed')};
  });
  for(const poses of Object.values(motion.info)){assert.equal(new Set(poses.map(p=>p.frame)).size,6,'Six kitten poses');assert.ok(poses[2].actors[0].y<poses[0].actors[0].y-7,'Visible kitten jump');}
  assert.equal(Object.keys(motion.paths).length,6);for(const [id,r]of Object.entries(motion.paths)){assert.ok(r.visible>0,id+' visible');if(id==='jelly')assert.ok(r.minY<-r.h&&r.maxY>160,'Jelly crosses vertically');else assert.ok(r.minX<-r.w&&r.maxX>68,id+' crosses window');}
  for(const name of ['inflate','avoid','follow'])assert.ok(motion.interactions[name]>0,name+' must be visible');assert.ok(motion.feeding,'Visible fish approach food');
  fs.writeFileSync(path.join(out,'cat-poses.png'),Buffer.from(motion.png,'base64'));fs.writeFileSync(path.join(out,'window-passage.png'),Buffer.from(motion.worldPNG,'base64'));
  const files=[];for(const id of ids){const dest=path.join(gifs,id+'.gif');execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-i',path.join(scratch,id,'%04d.png'),'-filter_complex','[0:v]split[a][b];[a]palettegen=max_colors=96:reserve_transparent=0[p];[b][p]paletteuse=dither=none','-loop','0',dest],{stdio:'inherit'});
   const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries','stream=width,height,nb_read_frames:format=duration','-of','json',dest],{encoding:'utf8'}));assert.equal(Number(probe.streams[0].nb_read_frames),count);assert.equal(Number(probe.format.duration),16);files.push({id,bytes:fs.statSync(dest).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(dest)).digest('hex')});console.log('Verified',id+'.gif');
  }
  for(const [id,values] of Object.entries(hashes))assert.ok(values.size>3,'No animated panel: '+id);
  fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify({pass:true,frames:count,fps,duration:16,oneBitPanels:count*24,dimensions:[68,160],spriteChecks:'source hashes, native frames, no clipping across all poses; generated artwork is reduced once during load',behaviorChecks:{continuousTypingAge:age,poses:motion.info,windowPaths:motion.paths,visibleInteractions:motion.interactions},uniquePanels:Object.fromEntries(Object.entries(hashes).map(([k,v])=>[k,v.size])),independent,ui:['individual action','typing triggers all left characters','layer','pause','scrub','mobile no overflow'],files,errors},null,2)+'\n');console.log('PASS twelve options, fifteen GIFs, 7680 one-bit panels, controls.');
 }finally{await browser.close();fs.rmSync(scratch,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1);});
