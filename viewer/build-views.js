// SPDX-License-Identifier: GPL-3.0-or-later
// Assembly pictures of one half, drawn from its installed parts: geometry, finishes and positions follow the design.
// A view gives the height in mm each part starts from; parts at 0 are already in place and the rest come down in
// order of height. `ring` marks small parts where they end up, `label` names a connector and `focus` frames a close-up.
// A view shows one key unless `keys` asks for all of them.
const views={
 'battery-stack':{parts:{base:0,battery:16,board:36},from:[.5,.64,1.2]},
 'board-screws':{parts:{base:0,board:0,'short-screw':20},ring:['short-screw'],from:[.45,1.15,1]},
 'plate-screws':{parts:{base:0,board:0,spacer:12,plate:26,'long-screw':42},ring:['long-screw'],from:[.5,.8,1.2]},
 'key-stack':{parts:{board:0,plate:0,switch:14,keycap:28},focus:['switch','keycap'],margin:9,from:[.5,.8,1.2]},
 'battery-port':{parts:{base:0,board:0,plate:0,switch:0,keycap:0,lead:0},keys:true,focus:['jst','slider'],margin:6,label:{jst:'J1',slider:'SW1'},from:[.45,1.15,1]},
 'display-stack':{parts:{base:0,board:0,plate:0,controller:0,display:16,frame:36},focus:['display','display-socket','frame'],label:{'display-socket':'J2'},margin:4,from:[.5,.7,1.2]},
 'rim-display-fit':{parts:{frame:0,display:0},rimFit:'insert',focus:['display','frame'],margin:2,from:[1,-.65,-.42]},
 'rim-display-latch':{parts:{frame:0,display:0},rimFit:'latch',focus:['display','frame'],margin:2,from:[1,-.65,-.42]},
 'rim-display-install':{parts:{base:0,board:0,plate:0,controller:0,display:18,frame:18},together:{display:'frame'},focus:['display','frame','display-socket'],label:{'display-socket':'J2'},margin:3,from:[1,.48,.09]},
 'finished-half':{parts:{base:0,board:0,plate:0,controller:0,display:0,frame:0,switch:0,keycap:0},keys:true,from:[.25,1.4,1]},
 'base-feet':{parts:{base:0,foot:-16},ring:['foot'],from:[.45,-1.15,1]}
};
// A part card shows one printed part or the board alone.
const single={base:'base',frame:'frame',plate:'plate',keycap:'keycap',pcb:'board'};
// These are soldered by now and travel with the board.
const soldered=new Set(['diodes','socket','mcu-sockets','display-socket','jst','reset','slider']);
const frames=11;
// A view with nothing to bring down is a single picture.
export const viewMoves=id=>Boolean(views[id].rimFit)||Object.values(views[id].parts).some(Boolean);

// rim_frame.to_half and rim_bay.press_check: the pivot lies at the top of the flex edge,
// nearest USB. Board Y grows towards the pins (world Z) on both halves.
const flexZ=16.05,heldRise=.20,displayThickness=1.8,pivotHeight=12.4+heldRise+displayThickness;
function displayPose(base,phase,t){
 const approach=phase==='insert'?1-t:0;
 const angle=(phase==='insert'?10+8*approach:10*(1-t))*Math.PI/180;
 const y=base[1]+heldRise-pivotHeight,z=base[2]-flexZ;
 return {pitch:angle,position:[base[0],pivotHeight+y*Math.cos(angle)-z*Math.sin(angle)-4*approach,
  flexZ+y*Math.sin(angle)+z*Math.cos(angle)+displayThickness*Math.sin(angle)+5*approach]};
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
 return ({tray:'base','key-plate':'plate',pcb:'board',mcu:'controller'})[part]||part;
}

export function createBuildViews({objects,preview,settled,design,restore}){
 let version,cache=new Map();
 // `motion` asks for the strip of a view that moves. Without it one picture is drawn: the parts apart.
 return async(id,side,motion=false)=>{
  await settled();if(version!==design()){version=design();cache.clear();}
  const view=views[id],strip=motion&&Boolean(view)&&viewMoves(id),key=side+'/'+id+(strip?'/strip':'');
  if(cache.has(key))return cache.get(key);
  const mine=[];
  for(const obj of objects){
   const p=obj.userData;if(p.side!==side||p.installed===false)continue;
   const slot=slotOf(obj,side);if(!slot)continue;
   if((slot==='keycap'||slot==='switch')&&!view?.keys&&!obj.name.endsWith(' K01'))continue;
   const mover=view?.together?.[slot]||(view&&!(slot in view.parts)&&soldered.has(slot)?'board':slot);
   const lift=view?view.parts[mover]:slot===single[id]?0:undefined;
   if(lift===undefined)continue;
   const material=Array.isArray(obj.material)?obj.material.map(m=>m.userData.plain||m):obj.material.userData.plain||obj.material;
   mine.push({slot,mover,lift,base:p.base,entry:{geometry:obj.geometry,material,rotation:obj.rotation.y*180/Math.PI}});
  }
  if(!mine.length)throw Error('Missing build view '+id+' '+side);
  preview.begin();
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
    const count=strip?frames:2;   // a single picture still needs both ends for its framing
    const poses=Array.from({length:count},(_,i)=>mine.map(m=>{
     const t=i/(count-1),heldDisplay=m.slot==='display'&&view.together?.display==='frame';
     const pose=view.rimFit&&m.slot==='display'?displayPose(m.base,view.rimFit,t):
      {position:[m.base[0],m.base[1]+m.lift*raised(m.mover,t)+(heldDisplay?heldRise:0),m.base[2]]};
     return {...m.entry,...pose,focus:view.focus?.includes(m.slot),mark:view.label?.[m.slot]||view.ring?.includes(m.slot),markTop:m.slot==='display-socket'};
    }));
    // The screen surface is centred on the module; its X follows the configured half.
    const screen=view.rimFit&&objects.find(o=>o.userData.side===side&&o.userData.group==='display'&&!o.userData.part_id);
    const marks=screen?[{point:[screen.userData.base[0],10.5,12.3],label:'USB'}]:[];
    let arrow;
    if(screen&&view.rimFit==='latch'){
     const edgeX=screen.userData.base[0]+(side==='left'?6:-6);
     arrow={from:[edgeX,-2,48],to:[edgeX,9.2,48]};
    }
    result=preview.sequence(poses,[side==='left'?view.from[0]:-view.from[0],view.from[1],view.from[2]],{margin:view.margin,still:!strip,marks,arrow,up:view.rimFit?[0,-1,0]:undefined});
   }else result={still:preview.image(mine.map(m=>({...m.entry,position:m.base})),[side==='left'?.45:-.45,1.5,1.2],{width:240,height:155})};
   cache.set(key,result);return result;
  }finally{preview.end();restore();}
 };
}
