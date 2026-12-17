// SPDX-License-Identifier: GPL-3.0-or-later
// The keyboard's two displays, drawn live by the Flan firmware. The configurator's WebAssembly worker
// (configure/wasm-worker.js, from tools/display_preview/live) renders each half's 68 × 160 frame from the state a
// keyboard in use would give it; this only carries that state and the pixels, as the configurator's Demo does
// (tools/display_preview/live/ported.js). Until the worker answers, while neither the model nor the browser's pair
// can be seen, with reduced motion or Save-Data, where the model renders on the CPU, or where the firmware cannot
// run, each display shows its design's native still (previews/, drawn by the same firmware).
import {headerWord} from '../../tools/display_preview/live/header.js';
const W=68,H=160,SIDES=['left','right'];
// Sample typing, as on the Demo: a press every 240 ms, three in four on one hand, which changes every half minute;
// the index and middle fingers work most. Which of a half's 18 keys each press is (flan_key_index).
const SAMPLE=[6,7,8,1,2,11,12,3,13,6,7,16,0,5,9,15,4,10,14,17],PRESS=240;
// What a keyboard in use tells each half: Bluetooth to the first of three paired computers, battery at 76 %, the
// halves linked, typing at 50 WPM, base layer.
const HALF={battery:76,usb:0,ble:1,profile:0,bonded:7,connected:1,layer:0,link:1,wpm:50,active:1};

export function createDisplays({canvases,designs,worker:workerUrl,stills='previews/'}){
  const ids=new Map(designs.map(d=>[d.id,d.worker])),ctx=Object.fromEntries(SIDES.map(side=>[side,canvases[side].getContext('2d')]));
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),lean=navigator.connection?.saveData===true;
  let want=null,model=null,live=false,failed=false,onscreen=true,worker=null,serial=0,session=null;
  const requests=new Map(),painted={left:false,right:false},cache=new Map();

  // the still of what each half should show; a live frame replaces it while the firmware runs
  function still(side){
    const url=`${stills}${want.display[side]}-${side}-${want.polarity[side]}.png`;
    if(!cache.has(url)){const img=new Image();img.src=url;cache.set(url,img.decode().then(()=>img));}
    cache.get(url).then(img=>{
      if(animating()||`${stills}${want.display[side]}-${side}-${want.polarity[side]}.png`!==url)return;
      ctx[side].drawImage(img,0,0);painted[side]=true;model?.showScreen(side,canvases[side]);
    },()=>{});
  }
  const image=new ImageData(W,H);
  // a frame is 68 columns of 160 bits, the display's own order (LVGL's 1-bit transport); a set bit is white
  function paint(side,bytes){
    const data=image.data;
    for(let y=0;y<H;y++){const row=H-1-y,at=row>>3,bit=1<<(row&7);
      for(let x=0;x<W;x++){const v=bytes[x*20+at]&bit?255:0,i=(y*W+x)*4;data[i]=data[i+1]=data[i+2]=v;data[i+3]=255;}}
    ctx[side].putImageData(image,0,0);painted[side]=true;model?.showScreen(side,canvases[side]);
  }

  // the worker, asked one frame pair at a time
  function request(payload){
    if(!worker){
      worker=new Worker(workerUrl,{type:'module'});
      worker.onmessage=({data})=>{const r=requests.get(data.id);if(!r)return;requests.delete(data.id);data.error?r.reject(Error(data.error)):r.resolve(data.result);};
      worker.onerror=event=>stop(Error(event.message||'The display firmware did not start.'));
      worker.onmessageerror=()=>stop(Error('The display firmware sent an unreadable frame.'));
    }
    return new Promise((resolve,reject)=>{const id=++serial;requests.set(id,{resolve,reject});worker.postMessage({id,kind:'ported',payload});});
  }
  function release(){
    if(worker&&session)worker.postMessage({id:++serial,kind:'ported',payload:{session,release:true}});
    worker?.terminate();worker=null;session=null;for(const r of requests.values())r.reject(Error('stopped'));requests.clear();
  }
  // a firmware that cannot run here leaves the stills
  function stop(error){
    if(failed)return;failed=true;console.warn('Displays: the firmware stills stay',error);
    release();live=false;if(want)for(const side of SIDES)still(side);
  }

  let time=0,last=0,due=Infinity,busy=false,pending=false,frame=0,pulsed=0,sent=null;
  const sample={left:0,right:0,last:'left'},hands=[0,0],heat={left:Array(18).fill(0),right:Array(18).fill(0)},lastKey={left:255,right:255};
  // Eyes follows the last key of either half by its place on the keyboard (flan_gaze_slot in firmware/display/render.h),
  // not by its index in one half: rows of twelve columns, then the six thumb keys.
  const EYES=12;let gaze=255;
  const gazeSlot=(side,key)=>key<15?13+12*Math.floor(key/5)+key%5+(side==='right'?5:0):key+33+(side==='right'?3:0);
  function reset(){
    time=pulsed=0;due=Infinity;sent=null;gaze=255;sample.left=sample.right=0;sample.last='left';hands[0]=hands[1]=0;
    for(const side of SIDES){heat[side].fill(0);lastKey[side]=255;}
  }
  // What the left half tells the right (firmware/display/duo.h): each hand's presses, a few times a second while
  // they change and every four seconds otherwise.
  function message(now){
    const hand=[hands[0]&1023,hands[1]&1023],typed=sent&&(hand[0]!==sent.hand[0]||hand[1]!==sent.hand[1]);
    if(!sent||now-sent.ms>=(typed?200:4000))sent={hand,ms:now};
    return {message:sent,next:typed&&sent.ms!==now?sent.ms+200:Infinity};
  }
  // each half's key heat, and a coarser copy of the other's
  function warmth(side){
    const most=Math.max(1,...heat[side]),level=heat[side].map(n=>n?1+Math.floor(n*14/most):0),word=from=>level.slice(from,from+8).reduce((sum,n,i)=>sum+n*2**(i*4),0);
    const other=heat[side==='left'?'right':'left'],peak=Math.max(1,...other);
    const peer=from=>other.slice(from,from+9).reduce((sum,n,i)=>sum+(n?Math.max(1,Math.floor((1+Math.floor(n*14/peak))/2)):0)*2**(3*i),0);
    return {heat0:word(0),heat1:word(8),heat2:word(16),lastKey:lastKey[side],peerHeat0:peer(0),peerHeat1:peer(9)};
  }
  const running=()=>Boolean(model&&want&&!failed&&!lean&&!model.software&&!motion.matches&&onscreen&&!document.hidden);
  // live frames are on the canvases and more will come; otherwise a change of design draws its still
  const animating=()=>live&&running();
  async function draw(){
    if(!running())return;pending=true;if(busy)return;busy=true;
    while(pending&&running()){
      pending=false;
      const now=Math.floor(time)>>>0,pulse=Math.floor(time/PRESS),mine=session??=`home-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
      for(;pulsed<pulse;){
        pulsed++;const heavy=Math.floor(pulsed/128)%2?'right':'left',side=pulsed%4?heavy:heavy==='left'?'right':'left';
        sample[side]++;sample.last=side;hands[side==='left'?0:1]++;const key=SAMPLE[sample[side]%SAMPLE.length];heat[side][key]++;lastKey[side]=key;gaze=gazeSlot(side,key);
      }
      const told=message(now),payload={session:mine};
      for(const side of SIDES)payload[side]={...HALF,
        dark:Number(want.polarity[side]==='dark'),keys:(side==='left'?sample.left+sample.right:sample.right)>>>0,paw:pulse?Number(sample.last==='right'):0,
        now,design:ids.get(want.display[side]),header:headerWord(HALF,side,HALF),
        // the right display also hears the left's WPM
        band:side==='right'?HALF.wpm<<16:0,shared:1,syncMs:told.message.ms,handLeft:told.message.hand[0],handRight:told.message.hand[1],
        syncLayer:0,toss:0,life:0,clock:0,...warmth(side),...(want.display[side]===EYES&&{lastKey:gaze})};
      try{
        const pair=await request(payload);if(mine!==session||failed)continue;
        live=true;for(const side of SIDES)paint(side,pair[side].frame);
        due=Math.min(told.next,...SIDES.map(side=>pair[side].metrics.next_ms).filter(Boolean).map(ms=>now+ms));
      }catch(error){if(mine===session)stop(error);}
    }
    busy=false;
  }
  // the scene's clock runs only while the displays can be seen
  function tick(at){
    frame=0;if(!running())return;
    const before=Math.floor(time/PRESS);time+=Math.min(at-last,100);last=at;
    if(!busy&&(time>=due||Math.floor(time/PRESS)!==before)){due=Infinity;draw();}
    frame=requestAnimationFrame(tick);
  }
  function wake(){if(running()&&!frame){last=performance.now();frame=requestAnimationFrame(tick);draw();}}
  document.addEventListener('visibilitychange',wake);
  motion.addEventListener?.('change',()=>{if(motion.matches){live=false;release();if(want)for(const side of SIDES)still(side);}else wake();});
  window.addEventListener('pagehide',()=>{release();live=false;});
  window.addEventListener('pageshow',event=>{if(event.persisted){reset();wake();}});

  return {
    // the designs and themes to show: {display:{left,right},polarity:{left,right}}
    show(look){
      const next={display:{...look.display},polarity:{...look.polarity}},same=JSON.stringify(next)===JSON.stringify(want);want=next;
      if(same)return;
      if(!animating())for(const side of SIDES)still(side);
      wake();
    },
    // the model is on screen: its displays take these canvases and the firmware starts, once. It runs while any of
    // `watch` (the model's stage, the browser's pair) can be seen.
    attach(m,{watch=[]}={}){
      model=m;for(const side of SIDES)if(painted[side])model.showScreen(side,canvases[side]);
      if(watch.length){
        const seen=new Set(),observer=new IntersectionObserver(entries=>{
          for(const e of entries)if(e.isIntersecting)seen.add(e.target);else seen.delete(e.target);
          onscreen=seen.size>0;wake();
        });
        for(const element of watch)observer.observe(element);
      }
      wake();
    },
    inspect(){return {live,failed,time,running:running(),animating:animating(),want,worker:Boolean(worker),lean,software:Boolean(model?.software)};},
  };
}
