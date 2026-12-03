// SPDX-License-Identifier: GPL-3.0-or-later
// Reuse the retained artwork and motion; status comes from the live key demo.
import {load,drawCharacter,worldState} from '../../../design/proposals/display-characters-r10/render.js';
import {loadSprites,drawSprite,poseAt} from '../../../design/proposals/display-bongo-reference/render.js';
import {painter} from '../../../design/proposals/display-interfaces-r1/pixels.js';

export function createCompanions({screens,present,getState,canAdvance,getPolarity=()=> 'light'}){
  const scene=document.createElement('canvas');scene.width=scene.height=64;
  const overlay=document.createElement('canvas');overlay.width=68;overlay.height=160;
  let ready=false,enabled=false,time=0,last=performance.now(),drawn=0;
  const starts={bongo:-Infinity,aquarium:-Infinity},reactions={bongo:0,aquarium:0};let paw='left';
  const age=id=>{const elapsed=time-starts[id],duration=id==='bongo'?.28:3.2;
    return elapsed<duration?Math.max(.001,elapsed):0;};
  const bongoPose=()=>poseAt(time,getState().left.battery<10&&!getState().left.usb&&!age('bongo')?'sleep':'idle',age('bongo')?paw:null);
  function press(keys){
    if(!enabled||!ready)return;
    const state=getState();
    const triggers={bongo:keys.some(k=>k.side==='left'||state.left.link),aquarium:keys.some(k=>k.side==='right')};
    if(triggers.bongo)paw=keys.find(k=>k.side==='left'||state.left.link).side;
    for(const id of Object.keys(triggers))if(triggers[id]){
      reactions[id]++;if(id==='bongo'||!age(id))starts[id]=time;
    }
    draw();
  }
  function draw(){
    if(!enabled||!ready)return;
    const state=getState(),left=state.left,right=state.right;
    const p=painter(screens.left,getPolarity('left')==='light'),rest=left.battery<10&&!left.usb;
    drawSprite(scene,bongoPose(),true,getPolarity('left'));
    p.c.drawImage(scene,2,38);p.text('L',3,3);p.text(left.battery+'%',43,3);p.line(2,13,65,13);
    const connected=left.connected&(1<<left.profile),bonded=left.bonded&(1<<left.profile);
    p.center(!left.ble?'USB':connected?'BT '+(left.profile+1):bonded?'BT OFF':'BT OPEN',18);
    p.center(left.wpm.at(-1)+' WPM',117);p.center(['BASE','NUM','SYM','SET'][left.layer],131,2);
    p.line(2,148,65,148);p.center(left.usb?'USB POWER':rest?'LOW CELL':'BONGO CAT',152);
    drawCharacter(screens.right,'aquarium',time,{mono:true,mode:'idle',active:age('aquarium'),polarity:getPolarity('right')});
    const q=painter(overlay,getPolarity('right')==='light');q.text('R',3,3);q.text(right.link?'OK':'OFF',17,3);q.text(right.battery+'%',43,3);q.line(2,13,65,13);
    q.center(age('aquarium')?'FEEDING':'LOCAL CELL',143);q.center(right.usb?'CHARGING':right.battery<10?'LOW CELL':'AQUARIUM',152);
    const c=screens.right.getContext('2d');c.drawImage(overlay,0,0,68,15,0,0,68,15);c.drawImage(overlay,0,140,68,20,0,140,68,20);
    for(const side of ['left','right'])present(side,screens[side]);drawn++;
  }
  function tick(now){
    if(now-last>=1000/30){const dt=Math.min((now-last)/1000,.1);last=now;
      if(enabled&&ready&&!document.hidden&&canAdvance()){time+=dt;draw();}}
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  return {
    async load(){await Promise.all([load(),loadSprites()]);ready=true;draw();},
    enable(on){enabled=on;time=0;starts.bongo=starts.aquarium=-Infinity;reactions.bongo=reactions.aquarium=0;last=performance.now();draw();},
    press,draw,
    inspect(){return {ready,enabled,time,drawn,polarity:{left:getPolarity('left'),right:getPolarity('right')},reactions:{...reactions},active:{bongo:age('bongo'),aquarium:age('aquarium')},
      bongo:ready?bongoPose():null,
      aquarium:ready?worldState(time,160,{mode:'idle',active:age('aquarium')}):null};}
  };
}
