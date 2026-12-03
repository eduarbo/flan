// SPDX-License-Identifier: GPL-3.0-or-later
// Continuous paths; wrap only beyond the viewport. Rasterization happens later.
import {drawDarkSprite} from '../display-theme.js';
const tau=Math.PI*2,mod=(x,n)=>(x%n+n)%n;
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const window=q=>smooth(q/.16)*smooth((1-q)/.16);
export function aquaticState(t,height,sizes,{active=0,mode='demo'}={}){
  const clock=mod(t,16),actors=[],interactions=[];
  const age=active||mod(t,3.2),feed=active>0||mode==='action';
  const pull=feed?Math.sin(Math.PI*Math.min(age/3.2,1))**2:0;
  function cross(id,start,from,to,level,bob,cycles){
    const q=mod(clock-start,16)/16,s=sizes[id],phase=tau*(q*cycles);
    const x=from+(to-from)*q+1.4*Math.sin(phase),y=height*level-s.h/2+bob*Math.sin(tau*q*2);
    const a={id,x,y,w:s.w,h:s.h,frame:id==='puffer'||id==='octopus'?1:0,
      flip:(to>from)!==(['gold','puffer','octopus'].includes(id)),progress:q,envelope:window(q),phase,inflate:0};
    actors.push(a);return a;
  }
  const gold=cross('gold',0,-42,110,.28,4,16);
  const blue=cross('blue',1.7,-42,110,.38,3,20);
  const turtle=cross('turtle',4,108,-58,.52,4,8);
  const puffer=cross('puffer',5,-42,110,.65,3,12);
  const octopus=cross('octopus',9,108,-50,.79,3,8);
  // A pulse propels the medusa upward; the bell and tentacles lag each other.
  const q=mod(clock-13,16)/16,j=sizes.jelly,phase=tau*q*8;
  const jelly={id:'jelly',x:43+4*Math.sin(tau*q*2),y:height+38-(height+92)*q+1.2*Math.sin(phase),
    w:j.w,h:j.h,frame:0,flip:false,progress:q,envelope:window(q),phase,inflate:0};actors.push(jelly);
  const distance=(a,b)=>Math.hypot(a.x+a.w/2-b.x-b.w/2,a.y+a.h/2-b.y-b.h/2);
  const proximity=(a,b,r)=>Math.exp(-((distance(a,b)/r)**2))*a.envelope*b.envelope;
  puffer.inflate=proximity(puffer,turtle,36);
  puffer.y+=7*puffer.inflate;
  if(puffer.inflate>.15)interactions.push({type:'inflate',actor:'puffer',target:'turtle',amount:puffer.inflate});
  for(const fish of [gold,blue]){
    const avoid=proximity(fish,jelly,30);fish.y-=10*avoid;
    if(avoid>.15)interactions.push({type:'avoid',actor:fish.id,target:'jelly',amount:avoid});
    // Fish keep swimming forward, bow toward the sinking food, then rejoin their lane.
    const approach=Math.exp(-(((fish.x+fish.w/2-32)/35)**2))*fish.envelope*pull;
    fish.y+=(height*.19-fish.y)*.55*approach;
    if(approach>.08)interactions.push({type:'feed',actor:fish.id,amount:approach});
  }
  if(gold.envelope*blue.envelope>.1)interactions.push({type:'follow',actor:'blue',target:'gold'});
  for(const a of actors)a.visible=a.x+a.w+4>0&&a.x-4<68&&a.y+a.h+4>0&&a.y-4<height;
  return {actors,interactions,feed,age,clock,phase:feed?'feed':'passing'};
}

const rigs=new WeakMap(),pixels=new WeakMap();
// Nearest-pixel articulation preserves the two-color display. One stable pose
// avoids switching the body silhouette while tails, flippers and bells move.
export function drawAquaticActor(ctx,a,s,mono,dark=false){
  const source=s.frames[a.frame][mono?'mono':'color'];
  if(!pixels.has(source))pixels.set(source,source.getContext('2d').getImageData(0,0,s.w,s.h).data);
  if(!rigs.has(s)){
    const canvas=document.createElement('canvas');canvas.width=s.w+8;canvas.height=s.h+8;
    const c=canvas.getContext('2d');rigs.set(s,{canvas,c,image:c.createImageData(canvas.width,canvas.height)});
  }
  const rig=rigs.get(s),data=rig.image.data,src=pixels.get(source),cx=(s.w-1)/2,cy=(s.h-1)/2;
  data.fill(0);
  for(let y=0;y<rig.canvas.height;y++)for(let x=0;x<rig.canvas.width;x++){
    let sx=x-4,sy=y-4;
    if(a.id==='gold'||a.id==='blue'){
      const tail=a.id==='gold'?Math.max(0,1-sx/(s.w*.6)):Math.max(0,(sx-s.w*.4)/(s.w*.6));
      sy-=Math.sin(a.phase-tail*1.8)*2.1*tail*tail;
    }else if(a.id==='turtle'){
      const flipper=smooth((sy/s.h-.45)/.45);
      sx-=Math.sin(a.phase+sx/s.w*3)*1.6*flipper;
      sy=cy+(sy-cy)/(1+.14*Math.sin(a.phase)*flipper);
    }else if(a.id==='puffer'){
      sx=cx+(sx-cx)/(.9+.1*a.inflate);
      sy=cy+(sy-cy)/(.73+.27*a.inflate+.025*Math.sin(a.phase));
    }else if(a.id==='jelly'){
      const tentacle=smooth((sy/s.h-.42)/.58);
      sx=cx+(sx-cx)/(1+.10*Math.cos(a.phase))-Math.sin(a.phase-tentacle*3)*1.7*tentacle;
      sy=cy+(sy-cy)/(1-.07*Math.cos(a.phase));
    }else if(a.id==='octopus'){
      const tentacle=smooth((sy/s.h-.38)/.62);
      sx-=Math.sin(a.phase-tentacle*3)*2*tentacle;
      sy=cy+(sy-cy)/(1+.08*Math.sin(a.phase));
    }
    sx=Math.round(sx);sy=Math.round(sy);
    if(sx<0||sx>=s.w||sy<0||sy>=s.h)continue;
    const from=(sy*s.w+sx)*4,to=(y*rig.canvas.width+x)*4;
    for(let k=0;k<4;k++)data[to+k]=src[from+k];
  }
  rig.c.putImageData(rig.image,0,0);
  ctx.save();
  if(a.flip){ctx.translate(Math.round(a.x)+s.w,Math.round(a.y));ctx.scale(-1,1);}
  else ctx.translate(Math.round(a.x),Math.round(a.y));
  if(dark)drawDarkSprite(ctx,rig.canvas,-4,-4);else ctx.drawImage(rig.canvas,-4,-4);
  ctx.restore();
}
