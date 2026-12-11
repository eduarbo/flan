// SPDX-License-Identifier: GPL-3.0-or-later
// Assembly pictures of one half, drawn from its installed parts: geometry, finishes and positions follow the design.
// A view gives the height in mm each part starts from; parts at 0 are already in place and the rest come down in
// order of height. `label` names a connector in the static wiring map and `focus` frames a close-up.
// A view shows one key unless `keys` asks for all of them.
const views={
 'battery-stack':{parts:{base:0,battery:16,board:36},from:[.5,.64,1.2]},
 'board-screws':{parts:{base:0,board:0,'short-screw':20},from:[.45,1.15,1]},
 'plate-screws':{parts:{base:0,board:0,spacer:12,plate:26,'long-screw':42},from:[.5,.8,1.2]},
 'key-stack':{parts:{board:0,plate:0,switch:14,keycap:28},focus:['switch','keycap'],margin:9,from:[.5,.8,1.2]},
 'battery-port':{parts:{base:0,board:0,plate:0,switch:0,keycap:0,lead:0},keys:true,focus:['jst','slider'],margin:6,label:{jst:'J1',slider:'SW1'},from:[.45,1.15,1]},
 'display-stack':{parts:{base:0,board:0,plate:0,controller:0,display:16,frame:36},focus:['display','display-socket','frame'],margin:4,from:[.5,.7,1.2]},
 'rim-display-assembly':{parts:{base:0,board:0,plate:0,controller:0,switch:0,keycap:0,'short-screw':0,'long-screw':0,frame:0,display:0},keys:true,rimFit:true,duration:6200,from:[.95,.82,.42]},
 'finished-half':{parts:{base:0,board:0,plate:0,controller:0,display:0,frame:0,switch:0,keycap:0},keys:true,from:[.25,1.4,1]},
 'base-feet':{parts:{base:0,foot:-16},from:[.45,-1.15,1]}
};
// A part card shows one printed part or the board alone.
const single={base:'base',frame:'frame',plate:'plate',keycap:'keycap',pcb:'board'};
// These are soldered by now and travel with the board.
const soldered=new Set(['diodes','socket','mcu-sockets','display-socket','jst','reset','slider']);
// A view with nothing to bring down is a single picture.
export const viewMoves=id=>Boolean(views[id].rimFit)||Object.values(views[id].parts).some(Boolean);

// rim_frame.to_half and rim_bay.press_check: the pivot lies at the top of the flex edge,
// nearest USB. Board Y grows towards the pins (world Z) on both halves.
const flexZ=16.05,heldRise=.20,displayThickness=1.8,pivotHeight=12.4+heldRise+displayThickness;
function ease(t,start,end){
 const u=Math.max(0,Math.min(1,(t-start)/(end-start)));
 return u*u*(3-2*u);
}

// Work face down beside the keyboard. Once the catches close, frame, screen and pins
// share a roll about the long axis. All lateral travel ends before the descent into J2.
function rimAssembly(side,screen){
 const hand=side==='left'?1:-1,cx=screen[0],cz=screen[2];
 function carry(t){
  const transfer=ease(t,.46,.78),land=ease(t,.78,1);
  return {roll:hand*Math.PI*(1-ease(t,.46,.72)),x:hand*65*(1-transfer),
   y:21*(1-land)+5*Math.sin(Math.PI*transfer),z:-44*(1-transfer)};
 }
 function pose(part,t){
  if(part.slot!=='frame'&&part.slot!=='display')return {position:part.base};
  const isDisplay=part.slot==='display',approach=isDisplay?1-ease(t,0,.28):0;
  const pitch=isDisplay?(10*(1-ease(t,.28,.46))+8*approach)*Math.PI/180:0;
  const [x,y,z]=part.base;
  const dy=y+(isDisplay?heldRise:0)-pivotHeight,dz=z-flexZ;
  const localY=dy*Math.cos(pitch)-dz*Math.sin(pitch)-4*approach;
  const localZ=flexZ+dy*Math.sin(pitch)+dz*Math.cos(pitch)+displayThickness*Math.sin(pitch)+5*approach;
  const {roll,x:dx,y:lift,z:offsetZ}=carry(t),c=Math.cos(roll),s=Math.sin(roll);
  return {pitch,roll,position:[cx+dx+c*(x-cx)-s*localY,pivotHeight+lift+s*(x-cx)+c*localY,localZ+offsetZ]};
 }
 function camera(t){
  const c=carry(t),wide=ease(t,.44,.76),land=ease(t,.78,1);
  // The centre of the frame is 5.35 mm toward the thumbs from the centre of the screen.
  return {center:[cx+c.x-hand*3*land,pivotHeight+c.y+2-3*land,cz+c.z+5.35],
   direction:[hand*.95,.82-.5*wide,.42],halfHeight:26+5*wide};
 }
 return {pose,camera};
}

function slotOf(obj,side){
 const p=obj.userData,part=p.part_id?.slice(side.length+1);
 if(p.frame_style!==undefined)return 'frame';
 if(p.group==='keycaps')return 'keycap';
 if(p.group==='switches')return 'switch';
 if(p.group==='display')return 'display';   // the module and its screen
 if(obj.name.includes('Hot-swap '))return 'socket';
 if(obj.name.includes('Structural screw '))return /Structural screw [45]$/.test(obj.name)?'short-screw':'long-screw';
 if(obj.name.includes(' · Washer '))return 'spacer';
 if(obj.name.includes(' · Foot '))return 'foot';
 if(!part)return null;
 if(part.startsWith('battery-lead-'))return 'lead';
 return ({tray:'base','key-plate':'plate',pcb:'board',mcu:'controller','mcu-headers':'controller'})[part]||part;
}

export function createBuildViews({objects,preview,settled,design,restore}){
 let version,cache=new Map();
 // Moving views sample the physical path at playback time. Still pictures use its opening pose.
 return async(id,side,motion=false)=>{
  await settled();if(version!==design()){version=design();cache.clear();}
  const view=views[id],moving=motion&&Boolean(view)&&viewMoves(id),key=side+'/'+id+(moving?'/motion':'');
  if(cache.has(key))return cache.get(key);
  const mine=[];
  for(const obj of objects){
   const p=obj.userData;if(p.side!==side||p.installed===false)continue;
   const slot=slotOf(obj,side);if(!slot)continue;
   if((slot==='keycap'||slot==='switch')&&!view?.keys&&!obj.name.endsWith(' K01'))continue;
   const mover=view&&!(slot in view.parts)&&soldered.has(slot)?'board':slot;
   const lift=view?view.parts[mover]:slot===single[id]?0:undefined;
   if(lift===undefined)continue;
   const material=Array.isArray(obj.material)?obj.material.map(m=>m.userData.plain||m):obj.material.userData.plain||obj.material;
   mine.push({slot,mover,lift,base:p.base,entry:{geometry:obj.geometry,material,rotation:obj.rotation.y*180/Math.PI}});
  }
  if(!mine.length)throw Error('Missing build view '+id+' '+side);
  if(!moving)preview.begin();
  try{
   let result;
   if(view){
    const order=[...new Set(mine.filter(m=>m.lift).map(m=>m.mover))].sort((a,b)=>Math.abs(view.parts[a])-Math.abs(view.parts[b]));
    const span=1/(1+(order.length-1)*.6);
    // 1 while a part waits above its place, easing to 0 as its turn comes.
    const raised=(mover,t)=>{
     const turn=order.indexOf(mover);if(turn<0)return 0;
     const u=Math.min(1,Math.max(0,(t-turn*.6*span)/span));return 1-u*u*(3-2*u);
    };
    const screen=view.rimFit&&objects.find(o=>o.userData.side===side&&o.userData.group==='display'&&!o.userData.part_id);
    const assembly=screen?rimAssembly(side,screen.userData.base):null;
    const poseAt=(index,t)=>{
     const m=mine[index];
     return assembly?assembly.pose(m,t):{position:[m.base[0],m.base[1]+m.lift*raised(m.mover,t),m.base[2]]};
    };
    const poses=[0,1].map(t=>mine.map((m,i)=>({...m.entry,...poseAt(i,t),focus:view.focus?.includes(m.slot),
     mark:view.label?.[m.slot],markTop:m.slot==='display-socket'})));
    result=preview.sequence(poses,[side==='left'?view.from[0]:-view.from[0],view.from[1],view.from[2]],{
     margin:view.margin,poseAt:moving||assembly?poseAt:null,cameraAt:assembly?.camera,live:moving,
     storyboard:assembly&&!moving?[.12,.45,.6,.98]:null});
    if(moving)result.duration=view.duration;
   }else result={still:preview.image(mine.map(m=>({...m.entry,position:m.base})),[side==='left'?.45:-.45,1.5,1.2],{width:240,height:155})};
   cache.set(key,result);return result;
  }finally{if(!moving){preview.end();restore();}}
 };
}
