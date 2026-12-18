// SPDX-License-Identifier: GPL-3.0-or-later
// C/LVGL draws each scene. The browser schedules frames and simulates the split power policy.
import {renderRequest,inspectFrames,engine} from './renderer.js';
import {headerWord} from './header.js';
import {nativeId} from './review-catalog.js';
import {tr} from './i18n.js';
// What the displays are doing, as the status line says it. The Spanish word is also the activity the page
// passes on (configure.js compares it), so only the text shown changes language.
const activityText={Activo:tr('Activo','Active'),Eco:'Eco','Batería baja':tr('Batería baja','Low battery'),Reposo:tr('Reposo','Idle')};
// Which of a half's 18 keys a position of Flan36 is: three rows of five, then the thumbs (flan_key_index). A key
// another size adds has none (-1), as on the keyboard (flan_core_position).
const keyIndex=position=>position<0||position>=36?-1:position>=30?15+(position-30)%3:Math.floor(position/10)*5+position%5;
// Sample typing leans on the index and middle fingers, as typing does.
const sampleKeys=[6,7,8,1,2,11,12,3,13,6,7,16,0,5,9,15,4,10,14,17];
export function createPorted({getState,present,getMode=()=>null,canAdvance,getPolarity,status,getDesigns=()=>null,getThemes=()=>null,getBoot=()=>null,getPets=()=>null,getGames=()=>0,onFrames=()=>{},autoKeys=()=>false,keepAwake=()=>false,getIdleMs=()=>30000,together=()=>true,isVisible=()=>true}){
  let enabled=false,suspended=false,busy=false,pending=false,time=0,last=performance.now(),due=Infinity;
  let session=crypto.randomUUID(),generation=0,frames=null,rendered=null,paw=0;
  const gamePause={left:0,right:0};
  const lastActivity={left:0,right:0},frozen={left:null,right:null},reserve={left:false,right:false};
  const keys={left:0,right:0};
  // What the left half would tell the right (firmware/display/duo.h): each hand's presses, the layer
  // and the surprises thrown, a few times a second while they change. Both displays get the same message.
  const hands=[0,0],heat={left:Array(18).fill(0),right:Array(18).fill(0)},lastKey={left:255,right:255};
  // Sample typing leans on one hand for half a minute, then on the other: three keys in four. So the
  // balance tips, the eyes turn and the pet the displays share crosses over, as they would in use.
  const sample={left:0,right:0,last:'left'};
  let tosses=0,sent=null,pulsed=0,tossDue=null;
  // The left half throws a surprise by itself now and then while the keyboard is in use, as
  // flan_toss_gap (firmware/display/duo.h) says: 40–100 s after it wakes, then 70–170 s after the last.
  const tossGap=(seed,first)=>{
    seed>>>=0;seed^=seed>>>16;seed=Math.imul(seed,0x7feb352d)>>>0;seed^=seed>>>15;seed=Math.imul(seed,0x846ca68b)>>>0;seed^=seed>>>16;seed>>>=0;
    return first?40000+seed%60000:70000+seed%100000;
  };
  // Same physical grid as flan_gaze_slot. Keep the local heat maps independent.
  const gaze={left:255,right:255};
  function look(side,pos,count=36){
    const w=count===42||count===54?12:10;
    const slot=pos>=count-6?54-count+pos:(count<=42?12:0)+12*Math.floor(pos/w)+pos%w+(w===10?1:0);
    gaze[side]=slot;gaze.shared=slot;
  }
  function strike(side,index){
    heat[side][index]++;lastKey[side]=index;
    const p=index<15?Math.floor(index/5)*10+index%5+(side==='right'?5:0):index+15+(side==='right'?3:0);
    look(side,p);
  }
  function message(now,layer,rest){
    const current={hand:[hands[0]&1023,hands[1]&1023],layer,toss:tosses&7,life:rest?8:0};
    const told=sent&&current.layer===sent.layer&&current.toss===sent.toss&&current.life===sent.life;
    const typed=sent&&(current.hand[0]!==sent.hand[0]||current.hand[1]!==sent.hand[1]);
    if(!told||now-sent.ms>=(typed?200:4000))sent={...current,ms:now};
    return {message:sent,next:typed&&sent.ms!==now?sent.ms+200:Infinity};
  }
  function warmth(side,linked){
    const most=Math.max(1,...heat[side]),level=heat[side].map(n=>n?1+Math.floor(n*14/most):0),word=from=>level.slice(from,from+8).reduce((sum,n,i)=>sum+n*2**(i*4),0);
    const other=heat[side==='left'?'right':'left'],peak=Math.max(1,...other);
    const peer=from=>linked?other.slice(from,from+9).reduce((sum,n,i)=>{
      const level=n?Math.max(1,Math.floor((1+Math.floor(n*14/peak))/2)):0;
      return sum+level*2**(3*i);
    },0):0;
    return {peerHeat0:peer(0),peerHeat1:peer(9),heat0:word(0),heat1:word(8),heat2:word(16),lastKey:lastKey[side]};
  }
  const release=id=>renderRequest('ported',{session:id,release:true}).catch(()=>{});
  async function draw(){
    if(!enabled||document.hidden||!isVisible())return;pending=true;if(busy)return;busy=true;
    while(pending&&enabled){
      pending=false;const requestSession=session,state=getState(),now=Math.floor(time)>>>0;
      const designs=getDesigns(),pulse=autoKeys()?Math.floor(time/240):0,payload={session,themes:getThemes(),pets:getPets(),games:getGames(),boot:getBoot()};
      if(designs&&!designs.length){due=Infinity;continue;}
      if(designs){payload.designs=designs;payload.together=together();}
      for(;pulsed<pulse;){
        pulsed++;const heavy=Math.floor(pulsed/128)%2?'right':'left',side=pulsed%4?heavy:heavy==='left'?'right':'left';
        sample[side]++;sample.last=side;if(side==='left'||state.left.link)hands[side==='left'?0:1]++;strike(side,sampleKeys[sample[side]%sampleKeys.length]);
      }
      const active={};
      for(const side of ['left','right'])active[side]=autoKeys()||keepAwake()||time-lastActivity[side]<getIdleMs();
      const resting=!(state.left.active??active.left);
      if(resting)tossDue=null;
      else if(tossDue===null)tossDue=now+tossGap(now^hands[0]<<10^hands[1],true);
      else if(now>=tossDue){tosses++;tossDue=now+tossGap(now^(tosses&7),false);}
      const told=message(now,state.left.layer||0,resting);
      for(const side of ['left','right'])payload[side]={...state[side],wpm:state[side].wpm.at(-1),
        dark:Number(getPolarity(side)==='dark'),
        // Bits 16–23 carry the left's WPM to the connected right display, as in flan_keys_word.
        header:state[side].header??headerWord(state[side],side,state.left),
        band:(state[side].band||0)|(side==='right'&&state.right.link?state.left.wpm.at(-1)<<16:0),
        // The other hand keeps the right display awake, as it keeps the keyboard in use.
        // A state chosen to preview decides; otherwise keys do, and the other hand keeps the right awake.
        active:state[side].active??Number(active[side]||side==='right'&&!!state.right.link&&active.left),
        keys:(keys[side]+(side==='left'?sample.left+(state.left.link?sample.right:0):sample.right))>>>0,
        paw:pulse?(side==='left'&&!state.left.link?0:Number(sample.last==='right')):paw,now,
        shared:Number(side==='left'||!!state.right.link),syncMs:told.message.ms,handLeft:told.message.hand[0],handRight:told.message.hand[1],
        syncLayer:told.message.layer,toss:told.message.toss,life:told.message.life,clock:0,...warmth(side,state.right.link)};
      const mode=getMode();
      const joined=!!payload.right.link,paired=joined&&payload.left.design===payload.right.design;
      const sides=['left','right'];
      for(const side of sides){
        const s=payload[side];
        reserve[side]=!s.usb&&(s.battery<=15||(reserve[side]&&s.battery<20));
      }
      for(const side of sides){
        const s=payload[side],group=joined?sides:[side];
        const idle=!(joined?payload.left.active:s.active);
        const pause=mode&&!payload.boot&&group.some(k=>!payload[k].usb&&
          (payload[k].battery<10||(idle&&(reserve[k]||mode==='eco'))));
        // The page names designs by address; the firmware's rules go by its own index.
        const id=nativeId(s.design),game=id>=26&&id<=28;
        if(id===12)s.lastKey=(joined?gaze.shared:gaze[side])??255;
        const last=frozen[side];
        if(last&&(!pause||last.design!==s.design||last.paired!==paired)){
          if(game&&last.design===s.design)gamePause[side]=(gamePause[side]+now-last.at)>>>0;
          frozen[side]=null;
        }
        if(!game)gamePause[side]=0;
        else s.clock=(-gamePause[side])>>>0;
        if(!pause)continue;
        const habitat=id===9||(id>=19&&id<=25)||id===29||id===30||id===31;
        const hold=frozen[side]??={at:now,design:s.design,paired,
          clock:paired&&!game&&!habitat?(told.message.ms-now)>>>0:s.clock};
        s.now=hold.at;s.clock=hold.clock;
      }
      try{
        const data=await renderRequest('ported',payload);if(!enabled||session!==requestSession){release(requestSession);continue;}
        onFrames(data,now,told.message);frames=data;rendered={left:payload.left.design,right:payload.right.design,dark:{left:payload.left.dark,right:payload.right.dark}};generation++;
        const pairs=data.designs?Object.entries(data.designs):[[null,data]];
        for(const [design,pair]of pairs)for(const side of ['left','right'])present(side,pair[side].frame,design);
        const delays=pairs.flatMap(([,pair])=>sides.map(side=>frozen[side]===null?pair[side].metrics.next_ms:0)).filter(Boolean);
        // Deliver activity transitions even when both scenes are already static.
        const boundaries=autoKeys()?[]:Object.values(lastActivity).flatMap(t=>[t+8000,t+getIdleMs()]).filter(t=>t>now);
        due=Math.min(Infinity,...delays.map(t=>now+t),...boundaries,told.next,tossDue??Infinity);
        const modes=pairs.flatMap(([,pair])=>Object.values(pair).map(x=>x.metrics.activity));
        const activity=modes.includes(0)?'Activo':modes.includes(1)?'Eco':modes.every(x=>x===3)?'Batería baja':'Reposo';
        status(designs?(canAdvance()?tr('En movimiento','Moving'):tr('En pausa','Paused')):tr(`${activity} · simulación C`,`${activityText[activity]} · C simulation`),false,activity);
      }catch(error){if(enabled&&session===requestSession){due=Infinity;status(tr('Motor C desconectado','C engine disconnected'),true);console.error(error);}}
    }
    busy=false;
  }
  function tick(now){
    const dt=Math.min(now-last,100);last=now;
    if(enabled&&!document.hidden&&canAdvance()){
      const previousPulse=Math.floor(time/240);time+=dt;
      if((time>=due||autoKeys()&&Math.floor(time/240)!==previousPulse)&&!busy){due=Infinity;draw();}
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw();});
  window.addEventListener('pagehide',()=>{suspended=enabled;enabled=false;release(session);});
  window.addEventListener('pageshow',event=>{if(event.persisted&&suspended){enabled=true;session=crypto.randomUUID();last=performance.now();draw();}});
  return {
    draw,
    activity(){lastActivity.left=time;},
    enable(on){gamePause.left=gamePause.right=0;frozen.left=frozen.right=null;reserve.left=reserve.right=false;release(session);enabled=on;session=crypto.randomUUID();frames=null;time=lastActivity.left=lastActivity.right=0;due=Infinity;keys.left=keys.right=0;
      gaze.shared=gaze.left=gaze.right=255;
      hands[0]=hands[1]=tosses=pulsed=sample.left=sample.right=0;sample.last='left';sent=null;tossDue=null;for(const side of ['left','right']){heat[side].fill(0);lastKey[side]=255;}last=performance.now();draw();},
    press(pressed){
      if(!enabled)return;
      const state=getState(),received=pressed.find(k=>k.side==='left'||state.left.link);
      if(received){lastActivity.left=time;keys.left++;paw=Number(received.side==='right');}
      if(pressed.some(k=>k.side==='right')){lastActivity.right=time;keys.right++;}
      for(const k of pressed){
        if(k.side==='left'||state.left.link)hands[k.side==='left'?0:1]++;
        const index=Number.isInteger(k.position)?keyIndex(k.core??k.position):-1;
        if(index>=0)strike(k.side,index);
        if(Number.isInteger(k.position))look(k.side,k.position,k.count);
      }
      draw();
    },
    // A surprise for both displays: the left half tells the right.
    toss(){if(enabled){tosses++;tossDue=Math.floor(time)+tossGap(Math.floor(time)^(tosses&7),false);draw();}},
    inspect(){return {parked:{left:frozen.left!==null,right:frozen.right!==null},enabled,generation,time,frames:inspectFrames(frames),rendered,engine,keys:{...keys},scheduled:Number.isFinite(due),
      sync:sent&&{...sent,hand:[...sent.hand]},heat:{left:[...heat.left],right:[...heat.right]}};}
  };
}
