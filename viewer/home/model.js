// SPDX-License-Identifier: GPL-3.0-or-later
// The home page's live keyboard: packs from viewer/home-build.mjs, coloured by theme exactly as the
// explorer's applyTheme() does, with an intro that separates the layers and a gentle standby motion.
// Built as the page's 3D engine, a script of its own (viewer/home-build.mjs): home/app.js loads it alongside the mesh packs.
import {plateColor,recipeSpool} from '../owned-themes.js';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {windowLighting,studioMaterial,studioFloor} from '../studio.js';
import {contactLight} from '../contact-light.js';
import {filamentMaterial,dressSeeThrough,siftShadows,pageLight} from '../filament-material.js';
import {pageTokens} from './tokens.js';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';
import {MeshoptDecoder} from 'meshoptimizer/decoder';
import {printFrameColors,presetSpool} from '../preset-filaments.js';
import finishes from '../../design/frame-finishes.json';
import {creasedNormals} from './creased.js';

const SIDES=['left','right'],TAU=Math.PI*2,EXPLODED=.75;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// keycap colours, as viewer/keycap-colors.js paletteColor()
export const capColor=(palette,key)=>key.row===3?palette.thumbs[key.col]:palette.pattern==='rows'?palette.colors[key.row]:palette.base;
export function framePalette(look,theme,side){
  const own=look.own?.[side]&&finishes.styles[look.frame[side]]?.colors;
  const p=own?printFrameColors(own):{...theme.frame};
  return finishes.roles.map(role=>p[role]||p.body);
}
// How one part is printed: its own spool in a theme that names them, else the stocked filament its color comes from.
function printed(theme,slot,side,color){
  const spool=theme.roles?recipeSpool(theme,slot,side):presetSpool(color);
  return {color:theme.roles?spool.hex:color,look:spool.look};
}
const printedFrame=(look,theme,side)=>framePalette(look,theme,side).map((color,i)=>printed(look.own?.[side]?{}:theme,i?finishes.roles[i]:'frame',side,color));

// `asked` is a request the page already made for this pack while the engine was on its way
async function fetchPack(url,asked){
  const response=await (asked||fetch(url));if(!response.ok)throw Error(`${url}: ${response.status}`);
  // the browser's own inflate, off the main thread; an older browser without it (Safari before 16.4) inflates in script
  const bytes=typeof DecompressionStream==='function'?new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()):gunzipSync(new Uint8Array(await response.arrayBuffer())),view=new DataView(bytes.buffer,bytes.byteOffset);
  const length=view.getUint32(0,true),header=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+length)));
  const blob=bytes.subarray(4+length),cache=new Map();
  header.mesh=id=>{
    if(cache.has(id))return cache.get(id);
    const m=header.meshes[id];if(!m)throw Error('Mesh unavailable: '+id);
    const vb=new Uint8Array(m.v*8),ib=new Uint8Array(m.i*m.s);
    MeshoptDecoder.decodeVertexBuffer(vb,m.v,8,blob.subarray(m.vb[0],m.vb[0]+m.vb[1]));
    MeshoptDecoder.decodeIndexBuffer(ib,m.i,m.s,blob.subarray(m.ib[0],m.ib[0]+m.ib[1]));
    const q=new Uint16Array(vb.buffer),p=new Float32Array(m.v*3);
    for(let i=0;i<m.v;i++)for(let a=0;a<3;a++)p[i*3+a]=m.b[a]+q[i*4+a]/65535*(m.b[a+3]-m.b[a]);
    // the explorer's normals: creased at 45°, one vertex per triangle corner (creased.js gives three's own values, faster)
    const index=m.s===2?new Uint16Array(ib.buffer):new Uint32Array(ib.buffer),made=creasedNormals(p,index,Math.PI/4);
    let geometry=new THREE.BufferGeometry();
    if(made){geometry.setAttribute('position',new THREE.BufferAttribute(made.position,3));geometry.setAttribute('normal',new THREE.BufferAttribute(made.normal,3));}
    else{geometry.setAttribute('position',new THREE.BufferAttribute(p,3));geometry.setIndex(new THREE.BufferAttribute(index,1));}
    for(const [start,count,material] of m.g||[])geometry.addGroup(start,count,material);
    // a mesh wider than creased.js can key (none is) goes through three's own function
    if(!made){const indexed=geometry;geometry=toCreasedNormals(indexed,Math.PI/4);indexed.dispose();}
    geometry.computeBoundingBox();
    cache.set(id,geometry);return geometry;
  };
  return header;
}
// the design the configurator's firmware starts with, drawn by the firmware itself (viewer/screens,
// tools/export_screen_art.py), in its exact pixels like the configurator's live displays
async function screenMesh(screen){
  const geometry=new THREE.PlaneGeometry(screen.size[0],screen.size[2]);geometry.rotateX(-Math.PI/2);
  const image=new Image();image.src=screen.image;await image.decode();
  const texture=new THREE.Texture(image);texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.NearestFilter;texture.needsUpdate=true;
  return new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));
}
function lights(scene){
  scene.add(new THREE.HemisphereLight('#eef4ff','#aca192',.72));
  const key=new THREE.DirectionalLight('#fff1d9',2.65);
  key.position.set(-115,95,-145);
  const fill=new THREE.DirectionalLight('#dce9ff',.85);
  fill.position.set(90,85,125);
  scene.add(key,fill,key.target);
  return key;
}
function surface(color,look='basic'){
  if(look!=='basic')return filamentMaterial(color,look,{base:{roughness:.78},flat:true});
  const m=new THREE.MeshStandardMaterial({color,roughness:.78,metalness:0});m.userData.look=look;return m;
}
export function createModel({canvas,frame:area=canvas,packs,fetched={},onChange=()=>{}}){
  // A browser without hardware acceleration renders on the CPU: find out before creating the context,
  // then skip antialiasing, render smaller and keep still until the reader moves the keyboard.
  const software=(()=>{try{const g=document.createElement('canvas').getContext('webgl2'),i=g?.getExtension('WEBGL_debug_renderer_info'),
    name=i?g.getParameter(i.UNMASKED_RENDERER_WEBGL):'';g?.getExtension('WEBGL_lose_context')?.loseContext();return /swiftshader|llvmpipe|software|basic render/i.test(name);}catch{return false;}})();
  const renderer=new THREE.WebGLRenderer({canvas,antialias:!software,alpha:true,powerPreference:'high-performance'});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0,0);
  // Resolution follows the frame rate: start sharp but not at full retina, step down while frames run
  // long, up once when there is room.
  const quality={max:Math.min(devicePixelRatio,software?.75:1.75),ratio:Math.min(devicePixelRatio,software?.6:1.5),min:software?.5:.75,samples:[],raised:false};
  renderer.setPixelRatio(quality.ratio);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(20,1,10,6000);
  let contact,floor,baseY=0;
  canvas.classList.toggle('flat-light',software);
  const controls=new OrbitControls(camera,canvas);
  Object.assign(controls,{enablePan:false,enableZoom:false,enableDamping:true,dampingFactor:.08,rotateSpeed:.7,minPolarAngle:.18,maxPolarAngle:1.42});
  // vertical swipes keep scrolling the page; a horizontal drag turns the keyboard
  canvas.style.touchAction='pan-y';
  const turntable=new THREE.Group(),model=new THREE.Group();turntable.add(model);scene.add(turntable);
  const sizes={},state={onscreen:true,look:null,theme:null,explode:0,target:EXPLODED,standby:!reduced.matches&&!software,interacting:false,idle:0,amp:0,phase:0,ready:false};
  let common,objects=[],tweens=[];

  const paint=(color,group,look)=>software?surface(color,look):studioMaterial(color,group,contact,look);
  // each request the page made ahead is read once; after that a pack is asked for here
  const ask=url=>{const asked=fetched[url];delete fetched[url];return fetchPack(url,asked);};
  // a pack that failed to arrive is fetched again the next time it is wanted
  const load=id=>sizes[id]??=ask(packs[id]).catch(error=>{delete sizes[id];throw error;});
  // Meshes are decoded and creased a few at a time, so the page can paint and take input in between.
  const breathe=()=>new Promise(resolve=>setTimeout(resolve));
  async function prepare(pack,ids){let since=performance.now();for(const id of new Set(ids)){pack.mesh(id);if(performance.now()-since>8){await breathe();since=performance.now();}}}
  async function init(look,theme){
    // the room's light is drawn in a turn of its own, after the renderer's, while the meshes travel
    const arriving=Promise.all([ask(packs.common),load(look.size)]);arriving.catch(()=>{});
    // a request made ahead for a size the reader has since left is let go
    for(const url of Object.keys(fetched)){fetched[url].then(response=>response.body?.cancel()).catch(()=>{});delete fetched[url];}
    await breathe();
    windowLighting(renderer,scene,software);
    if(!software){contact=contactLight(renderer,scene,camera);floor=studioFloor(scene,contact);}
    await MeshoptDecoder.ready;
    const [first,sized]=await arriving;common=first;
    await prepare(common,[...common.parts.filter(p=>p.kind==='fixed').map(p=>p.mesh),...SIDES.flatMap(side=>[`${side}-battery`,`${side}-frame-${look.frame[side]}${look.case==='rim'?'-rim':''}`,
      ...Object.values(common.presets[look.keys][side]).map(([variant])=>common.caps[variant].mesh)])]);
    await prepare(sized,SIDES.flatMap(side=>[`${side}-case-${look.case}-base`,`${side}-case-${look.case}-plate`,`${side}-pcb`]));
    for(const p of common.parts){
      const mesh=p.kind==='screen'?await screenMesh(p.screen):new THREE.Mesh(undefined,p.kind==='fixed'&&p.c.length>1?p.c.map(color=>paint(color,p.group)):paint(p.c?.[0]||'#888',p.group));
      mesh.position.fromArray(p.p);mesh.rotation.y=THREE.MathUtils.degToRad(p.a);mesh.userData={...p,base:[...p.p]};
      if(p.kind==='fixed'||p.kind==='battery')mesh.geometry=common.mesh(p.kind==='battery'?`${p.side}-battery`:p.mesh);
      if(p.kind==='frame')mesh.material=finishes.roles.map(()=>paint('#ffffff',p.group));
      mesh.castShadow=mesh.receiveShadow=!software;
      model.add(mesh);objects.push(mesh);
    }
    instance();
    // a look chosen while the meshes travelled is the one to open on
    do{await apply(...(latest||[look,theme]),{animate:false});}while(!state.look);
    // the keyboard's own centre, fitted with its layers apart so the frame never jumps
    measure();resetView();
    await renderer.compileAsync(scene,camera).catch(()=>{});
    state.ready=true;state.explode=reduced.matches||software?EXPLODED:0;state.target=EXPLODED;place();
    // another size's pack is fetched when its picture or the size itself is asked for
    loop();
  }
  // Size, case style, keycap shape and frames swap geometry at once; colours ease when animate is set.
  // The look asked for last is the one shown: an earlier request whose pack arrives later, or not at all, is dropped.
  let latest=null,turn=0;
  async function apply(look,theme,{animate=true}={}){
    latest=[look,theme];const mine=++turn;let pack;
    try{pack=await load(look.size);}catch(error){if(mine!==turn)return;throw error;}
    if(mine!==turn)return;
    state.look=look;state.theme=theme;const next=[];
    for(const o of objects){
      const p=o.userData;o.visible=(!p.v||p.v.includes(look.size))&&(!p.cs||p.cs.includes(look.case))&&!(p.rf&&look.case==='rim');
      let parts=null;
      if(p.kind==='case'){
        const style=look.case,group=p.group;o.geometry=pack.mesh(`${p.side}-case-${style}-${group}`);
        parts=[printed(theme,group,p.side,group==='base'?theme.base:plateColor(theme,style))];
      }else if(p.kind==='pcb'){o.geometry=pack.mesh(`${p.side}-pcb`);parts=[{color:common.masks.find(m=>m[0]==='green')[1]}];}
      else if(p.kind==='frame'){o.geometry=common.mesh(`${p.side}-frame-${look.frame[p.side]}${look.case==='rim'?'-rim':''}`);parts=printedFrame(look,theme,p.side);}
      else if(p.kind==='cap'){
        const [variant,turn]=common.presets[look.keys][p.side][p.k],cap=common.caps[variant],key=common.layout[p.side][p.k];
        o.geometry=common.mesh(cap.mesh);o.rotation.y=THREE.MathUtils.degToRad(key.angle+turn);p.base[1]=cap.seat;
        parts=[printed(theme,p.r,p.side,capColor(theme.keycaps,key))];
      }
      if(parts)next.push([o,parts]);
    }
    if(floor)baseY=Math.min(...objects.filter(o=>o.visible&&o.userData.group==='base').map(o=>o.userData.base[1]+o.geometry.boundingBox.min.y));
    tweens=[];pageLight.value.set(pageTokens(theme).bg1);
    for(const [o,parts] of next){
      const mats=(Array.isArray(o.material)?o.material:[o.material]).map((m,i)=>{
        const {color,look='basic'}=parts[i]??parts[0],to=new THREE.Color(color);
        // another kind of filament is another surface; only its color eases
        if(m.userData.look!==look){const old=m;m=paint(old.color,o.userData.group,look);old.dispose();}
        if(animate&&state.ready)tweens.push({m,from:m.color.clone(),to});else m.color.copy(to);
        return m;
      });
      o.material=Array.isArray(o.material)?mats:mats[0];
    }
    siftShadows(next.filter(([o])=>dressSeeThrough(o)&&o.visible).length>0);
    tweenStart=performance.now();place();
    if(state.ready&&state.size!==look.size){measure();frame();}state.size=look.size;
    render();
  }
  let tweenStart=0;
  // On Color rim the frame holds the display: apart, the display and its screen rise with their frame.
  function place(){
    const held={};if(state.look?.case==='rim')for(const o of objects)if(o.userData.kind==='frame')held[o.userData.side]=o.userData.e;
    for(const o of objects){const p=o.userData,lift=(p.group==='display'||p.kind==='screen')&&held[p.side]!=null?(held[p.side]-p.e)*state.explode:0;o.position.y=o.userData.base[1]+o.userData.e*state.explode+lift;}
    syncInstances();
  }
  // Switch housings, stems and sockets repeat once per key: one instanced draw per mesh and material
  // instead of one per key. The per-key meshes stay as hidden proxies for fitting and previews.
  const instanced=[];
  function instance(){
    const groups=new Map();
    for(const o of objects)if(o.userData.kind==='fixed'){const id=o.userData.mesh;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(o);}
    for(const list of groups.values())if(list.length>=8){
      const mesh=new THREE.InstancedMesh(list[0].geometry,list[0].material,list.length);mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=!software;model.add(mesh);
      for(const o of list)o.layers.set(1);
      instanced.push({mesh,proxies:list});
    }
  }
  function syncInstances(){
    for(const {mesh,proxies} of instanced){let n=0;for(const o of proxies)if(o.visible){o.updateMatrix();mesh.setMatrixAt(n++,o.matrix);}mesh.count=n;mesh.instanceMatrix.needsUpdate=true;}
  }
  // The canvas fills the whole hero so the keyboard is never cut off where it passes under the text;
  // a view offset keeps it framed in the stage area.
  const view={w:1,h:1,sw:1,sh:1};
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const c=canvas.getBoundingClientRect(),a=area.getBoundingClientRect();
    Object.assign(view,{w,h,sw:a.width||w,sh:a.height||h});
    renderer.setSize(w,h,false);camera.aspect=w/h;
    camera.setViewOffset(w,h,w/2-(a.left-c.left+view.sw/2),h/2-(a.top-c.top+view.sh/2),w,h);
    camera.updateProjectionMatrix();frame();render();
  }
  // keep the whole keyboard in view at any aspect: every part's box corner, with the layers apart, must
  // project inside the view; the model is centred on what is seen, not on its box
  let zoom=1,fitPoints=[];
  const VIEW=new THREE.Vector3(1.05,1.38,1.5).normalize();
  function measure(){
    const keep=[state.explode,turntable.rotation.y,turntable.position.y];
    state.explode=EXPLODED;place();turntable.rotation.y=0;turntable.position.y=0;model.position.set(0,0,0);scene.updateMatrixWorld(true);
    const points=[],box=new THREE.Box3();
    for(const o of objects)if(o.visible&&o.geometry){box.setFromObject(o);for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])points.push(new THREE.Vector3(x,y,z));}
    const centre=new THREE.Box3().setFromPoints(points).getCenter(new THREE.Vector3());
    for(const p of points)p.sub(centre);model.position.copy(centre).negate();
    [state.explode,turntable.rotation.y,turntable.position.y]=keep;place();fitPoints=points;
  }
  function frame(){
    if(!fitPoints.length)return;
    const dir=camera.position.clone().sub(controls.target).normalize(),up=new THREE.Vector3(0,1,0);
    const right=new THREE.Vector3().crossVectors(up,dir).normalize(),top=new THREE.Vector3().crossVectors(dir,right);
    let r0=Infinity,r1=-Infinity,t0=Infinity,t1=-Infinity;
    for(const p of fitPoints){const r=p.dot(right),t=p.dot(top);r0=Math.min(r0,r);r1=Math.max(r1,r);t0=Math.min(t0,t);t1=Math.max(t1,t);}
    controls.target.copy(right).multiplyScalar((r0+r1)/2).addScaledVector(top,(t0+t1)/2);
    // fit the stage area, not the whole canvas: the vertical field spans the canvas height
    const tan=Math.tan(THREE.MathUtils.degToRad(camera.fov)/2),th=tan*view.sh/view.h,tw=tan*view.sw/view.h;let distance=0;
    for(const p of fitPoints){const v=p.clone().sub(controls.target),depth=v.dot(dir);distance=Math.max(distance,Math.abs(v.dot(top))/th+depth,Math.abs(v.dot(right))/tw+depth);}
    distance=distance*1.04/zoom;
    camera.position.copy(dir).multiplyScalar(distance).add(controls.target);camera.near=distance/20;camera.far=distance*20;camera.updateProjectionMatrix();
  }
  function resetView(){
    zoom=1;controls.target.set(0,0,0);camera.position.copy(VIEW);camera.up.set(0,1,0);frame();controls.update();state.idle=0;render();
  }
  const clock=new THREE.Clock();let frameId=0,needs=true;
  const render=()=>{needs=true;if(!frameId)frameId=requestAnimationFrame(tick);};
  function loop(){render();}
  function tick(){
    frameId=0;const dt=Math.min(clock.getDelta(),.05),now=performance.now();
    let moving=false;
    // the intro and the slider ease the layers
    if(Math.abs(state.target-state.explode)>.0005){state.explode+=(state.target-state.explode)*Math.min(1,dt*(state.intro?2.2:9));place();moving=true;if(state.intro)onChange({explode:state.explode});}
    else if(state.intro){state.intro=false;onChange({explode:state.target});}
    // standby: a slow turn and float, eased in after the reader lets go
    state.idle+=dt;
    const want=state.standby&&!state.interacting&&state.idle>2.5&&!document.hidden?1:0;
    state.amp+=(want-state.amp)*Math.min(1,dt*1.2);
    if(state.amp>.001){state.phase+=dt;turntable.rotation.y=state.amp*.12*Math.sin(state.phase*TAU/11);turntable.position.y=state.amp*1.6*Math.sin(state.phase*TAU/7);moving=true;}
    if(tweens.length){const t=Math.min(1,(now-tweenStart)/600),e=1-Math.pow(1-t,3);for(const x of tweens)x.m.color.copy(x.from).lerp(x.to,e);if(t>=1)tweens=[];moving=true;}
    // The controls ease by a share of what is left per frame: 8 % at 60 frames a second. Scaled by the time each frame
    // took, the model follows a finger and comes to rest in the same time on a phone that draws fewer frames.
    controls.dampingFactor=1-Math.pow(.92,dt*60);
    if(controls.update())moving=true;
    // the standby motion alone draws every other frame; the intro, a drag and colour changes draw them all
    const full=needs||state.intro||state.interacting||tweens.length>0||Math.abs(state.target-state.explode)>.0005;
    state.skip=!full&&moving&&!state.skip;
    if((needs||moving)&&!state.skip){
      if(floor)floor.position.y=model.position.y+turntable.position.y+baseY-.4;
      contact?.update();renderer.render(scene,camera);needs=false;pace(now,full);}
    // a 'change' from controls.update() may already have scheduled the next frame
    if((moving||state.standby)&&state.onscreen){if(!frameId)frameId=requestAnimationFrame(tick);}
    else quality.last=0;
  }
  function pace(now,full){
    const q=quality,gap=q.last?now-q.last:0;q.last=now;if(!gap||gap>250)return;
    q.samples.push(full?gap:gap/2);if(q.samples.length<40)return;
    const s=q.samples.sort((a,b)=>a-b),median=s[s.length>>1],best=s[2];q.samples=[];
    if(median>Math.max(best*1.6,21)&&q.ratio>q.min)q.ratio=Math.max(q.min,q.ratio-.25);
    else if(median<best*1.15&&!q.raised&&q.ratio<q.max){q.ratio=Math.min(q.max,q.ratio+.25);q.raised=true;}
    else return;
    renderer.setPixelRatio(q.ratio);resize();
  }
  controls.addEventListener('start',()=>{state.interacting=true;state.idle=0;render();});
  controls.addEventListener('end',()=>{state.interacting=false;state.idle=0;render();});
  controls.addEventListener('change',render);
  // zoom only on a pinch or ⌘/Ctrl + scroll, so the page still scrolls
  // on the phone layout the model stops short of the options under it; elsewhere it has the rail beside it
  const phone=matchMedia('(max-width: 720px)');
  const zoomTo=value=>{zoom=THREE.MathUtils.clamp(value,.8,phone.matches?2.5:3.6);frame();state.idle=0;render();};
  canvas.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();zoomTo(zoom*Math.exp(-e.deltaY*.01));},{passive:false});
  // A touch screen sends no wheel: two fingers on the model pinch its zoom. While two or more are down the gesture is
  // the model's alone, so the page neither scrolls nor zooms under it; and it does not turn the model, which the
  // controls would otherwise swing to the fingers' midpoint. The finger that stays down afterwards goes on turning it.
  controls.touches.TWO=null;
  let pinch=null;
  const spread=e=>Math.max(1,Math.hypot(e.targetTouches[0].clientX-e.targetTouches[1].clientX,e.targetTouches[0].clientY-e.targetTouches[1].clientY));
  // A page already scrolling under the fingers cannot be held still: that gesture stays the page's.
  function hold(e){
    if(!e.cancelable){pinch=null;return;}
    e.preventDefault();if(pinch&&e.targetTouches.length===2)zoomTo(pinch.zoom*spread(e)/pinch.spread);
  }
  // Counting fingers never blocks: a swipe that scrolls the page does not wait for this script. The listener that
  // holds the page is there only while two or more fingers are down, and each change of fingers takes a new measure.
  function fingers(e){
    const down=state.ready?e.targetTouches.length:0;pinch=down===2?{spread:spread(e),zoom}:null;
    if(down>=2)canvas.addEventListener('touchmove',hold,{passive:false});else canvas.removeEventListener('touchmove',hold);
  }
  for(const type of ['touchstart','touchend','touchcancel'])canvas.addEventListener(type,fingers,{passive:true});
  const resizer=new ResizeObserver(resize);resizer.observe(canvas);if(area!==canvas)resizer.observe(area);
  // nothing to draw while the hero is scrolled away
  // scrolled away mid-intro: finish it at once, so nothing waits on motion no one sees
  new IntersectionObserver(([e])=>{state.onscreen=e.isIntersecting;if(state.onscreen)render();else if(state.ready&&Math.abs(state.target-state.explode)>.0005){state.explode=state.target;if(state.intro){state.intro=false;onChange({explode:state.target});}place();}}).observe(canvas);
  document.addEventListener('visibilitychange',render);

  // Option and spec previews: a second small renderer, transparent PNGs in the current colours.
  // Each kind picks parts of the left half, a direction and what it frames; specs may add dimensions.
  const COLUMN=['K01','K11','K21'],STACK=['battery','mcu','display','supports','connectors'];
  const KINDS={
    size:{keep:p=>['case','frame','cap','screen'].includes(p.kind)||p.group==='display',view:[0,1,.0001],up:[0,0,-1]},
    case:{keep:p=>['case','cap'].includes(p.kind)||p.group==='switches',view:[.35,1.6,1.75],focus:[[8,-2,52],[82,10,96]],tight:.62},
    keys:{keep:p=>(p.kind==='cap'||p.group==='switches')&&COLUMN.includes(p.r),view:[-1,.06,0]},
    frame:{keep:p=>['frame','screen'].includes(p.kind)||p.group==='display',view:[0,1,.0001],up:[0,0,-1],focusKind:'frame'},
    // specs
    profile:{keep:p=>!['connectors','supports'].includes(p.group),view:[0,.02,1],annotate:'height'},
    // the whole left half of the chosen size from above, thumbs included, like the size cards
    layout:{keep:p=>['case','frame','cap','screen','pcb'].includes(p.kind)||['switches','mcu','display'].includes(p.group),view:[0,1,.0001],up:[0,0,-1],annotate:'pitch'},
    display:{keep:p=>p.group==='display'||p.kind==='screen',view:[.25,1.5,.85]},
    stack:{keep:p=>STACK.includes(p.group)||p.kind==='battery'||p.kind==='screen',view:[1,.42,1.25],explode:1},
    pcb:{keep:p=>p.group==='pcb',view:[0,1,.0001],up:[0,0,-1]},
  };
  let target=null;
  async function preview(kind,value,{width=160,height=110,ink='#20212a'}={}){
    // The spec sheet keeps thin contacts and dimension lines legible on standard and Retina screens.
    const spec=KINDS[kind],dpr=value==='spec'?Math.min(3,Math.max(2,devicePixelRatio)):Math.min(2,devicePixelRatio),W=Math.round(width*dpr),H=Math.round(height*dpr);
    const look={...state.look,frame:{...state.look.frame}},theme=state.theme,s=new THREE.Scene(),keyLight=lights(s);
    s.environment=scene.environment;s.environmentIntensity=.38;
    if(kind==='size')look.size=value;else if(kind==='case')look.case=value;else if(kind==='keys')look.keys=value;else if(kind==='frame')look.frame.left=value;
    const pack=await load(look.size),picked=[],made=[],mat=(c,group,look)=>{const m=studioMaterial(c,group,undefined,look);made.push(m);return m;},print=(part,group)=>mat(part.color,group,part.look);
    for(const o of objects){
      const p=o.userData;if(p.side!=='left'||(p.v&&!p.v.includes(look.size))||(p.cs&&!p.cs.includes(look.case))||(p.rf&&look.case==='rim')||!o.geometry&&p.kind!=='case'||!spec.keep(p))continue;
      let g=o.geometry,material=o.material,rot=o.rotation.y,y=p.base[1]+(spec.explode?p.e*spec.explode:0);
      if(p.kind==='case'){g=pack.mesh(`left-case-${look.case}-${p.group}`);material=print(printed(theme,p.group,'left',p.group==='base'?theme.base:plateColor(theme,look.case)),p.group);}
      if(p.kind==='pcb')g=pack.mesh('left-pcb');
      if(p.kind==='frame'){g=common.mesh(`left-frame-${look.frame.left}${look.case==='rim'?'-rim':''}`);material=printedFrame({...look,own:{left:kind==='frame'?false:look.own?.left}},theme,'left').map(part=>print(part,'lid'));}
      if(p.kind==='cap'){const [variant,turn]=common.presets[look.keys].left[p.k],cap=common.caps[variant],key=common.layout.left[p.k];g=common.mesh(cap.mesh);rot=THREE.MathUtils.degToRad(key.angle+turn);y=cap.seat;material=print(printed(theme,p.r,'left',capColor(theme.keycaps,key)),'keycaps');}
      if(material===o.material&&p.kind!=='screen'){
        const plain=m=>mat(m.color,p.group);
        material=Array.isArray(material)?material.map(plain):plain(material);
      }
      const m=new THREE.Mesh(g,material);m.position.set(p.p[0],y,p.p[2]);m.rotation.y=rot;m.userData={kind:p.kind,group:p.group,k:p.k,r:p.r};m.userData.through=dressSeeThrough(m);s.add(m);picked.push(m);
    }
    const focus=new THREE.Box3();
    if(spec.focus)focus.set(new THREE.Vector3(...spec.focus[0]),new THREE.Vector3(...spec.focus[1]));
    else for(const m of picked)if(!spec.focusKind||m.userData.kind===spec.focusKind)focus.expandByObject(m);
    if(kind==='layout'&&renderer.shadowMap.enabled){
      const center=focus.getCenter(new THREE.Vector3()),radius=focus.getSize(new THREE.Vector3()).length()/2;
      keyLight.target.position.copy(center);keyLight.position.add(center);
      keyLight.castShadow=true;
      Object.assign(keyLight.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:1,far:400});
      keyLight.shadow.camera.updateProjectionMatrix();keyLight.shadow.mapSize.set(1024,1024);keyLight.shadow.normalBias=.08;
      for(const mesh of picked){mesh.receiveShadow=true;mesh.castShadow=!mesh.userData.through;}
    }
    const body=focus.clone(),aspect=width/height,ahead=new THREE.Vector3(...spec.view).normalize(),cam=new THREE.OrthographicCamera();
    cam.up.set(...(spec.up||[0,1,0]));cam.position.copy(ahead);cam.lookAt(0,0,0);cam.updateMatrixWorld();
    const right=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,0),up=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,1);
    // Dimensions, in the model's own millimetres: each runs between visible edges, so its ends sit on what it measures.
    const dims=[],box=m=>new THREE.Box3().setFromObject(m),mmText=v=>`${+v.toFixed(2)} mm`;
    if(spec.annotate==='height'){
      // the case's lowest edge to the frame's top, at the right end of the half
      const frame=box(picked.find(m=>m.userData.kind==='frame')),low=Math.min(...picked.filter(m=>m.userData.kind==='case').map(m=>box(m).min.y));
      dims.push({side:'right',a:new THREE.Vector3(body.max.x,low,body.max.z),b:new THREE.Vector3(frame.max.x,frame.max.y,frame.max.z),label:mmText(frame.max.y-low)});
    }else if(spec.annotate==='pitch'){
      // Pitch is centre-to-centre at the switch stems, independent of the keycap profile.
      const grid=new Map();
      for(const m of picked)if(m.userData.kind==='cap'&&m.userData.r[1]!=='3'){
        const col=Number(m.userData.r[2]);
        if(!grid.has(col))grid.set(col,[]);
        grid.get(col).push(m.position);
      }
      for(const keys of grid.values())keys.sort((a,b)=>a.z-b.z);
      const cols=[...grid.keys()].sort((a,b)=>a-b),[a,b]=grid.get(cols[0]),p=grid.get(cols.at(-2))[0],q=grid.get(cols.at(-1))[0];
      dims.push({side:'left',a,b,label:mmText(b.z-a.z)});
      dims.push({side:'top',a:p,b:q,label:mmText(q.x-p.x)});
    }
    // labels keep fixed room in CSS pixels; an annotated drawing sits at the bottom left of its box, like the card's text
    const fontPx=height>=110?11:10,font=k=>`500 ${fontPx*k}px "JetBrains Mono", ui-monospace, monospace`,GAP=5,TICK=3,SPACE=3;
    const meter=document.createElement('canvas').getContext('2d');meter.font=font(1);
    const room={left:3,right:3,top:3,bottom:3};
    for(const d of dims){const w=Math.ceil(meter.measureText(d.label).width);
      if(d.side==='left')room.left=Math.max(room.left,GAP+TICK+SPACE+w+2);if(d.side==='right')room.right=Math.max(room.right,GAP+TICK+SPACE+w+2);if(d.side==='top')room.top=Math.max(room.top,GAP+TICK+SPACE+fontPx+2);}
    const corners=[];for(const x of [body.min.x,body.max.x])for(const y of [body.min.y,body.max.y])for(const z of [body.min.z,body.max.z])corners.push(new THREE.Vector3(x,y,z));
    const along=axis=>[Math.min(...corners.map(v=>v.dot(axis))),Math.max(...corners.map(v=>v.dot(axis)))],[r0,r1]=along(right),[u0,u1]=along(up);
    let c,half;
    if(dims.length){
      const mm=Math.min((width-room.left-room.right)/(r1-r0),(height-room.top-room.bottom)/(u1-u0)),depth=body.getCenter(new THREE.Vector3()).dot(ahead);
      c=right.clone().multiplyScalar(r0-room.left/mm+width/mm/2).add(up.clone().multiplyScalar(u0-room.bottom/mm+height/mm/2)).add(ahead.clone().multiplyScalar(depth));half=height/mm/2;
    }else{
      c=focus.getCenter(new THREE.Vector3());half=0;
      for(const v of corners){const d=v.clone().sub(c);half=Math.max(half,Math.abs(d.dot(right))/aspect,Math.abs(d.dot(up)));}
      half*=spec.tight||1.04;
    }
    cam.position.copy(c).add(ahead.clone().multiplyScalar(400));cam.lookAt(c);cam.updateMatrixWorld();
    Object.assign(cam,{left:-half*aspect,right:half*aspect,top:half,bottom:-half,near:1,far:2000});cam.updateProjectionMatrix();
    target??=new THREE.WebGLRenderTarget(W,H,{samples:4,colorSpace:THREE.SRGBColorSpace});target.setSize(W,H);
    renderer.setRenderTarget(target);renderer.clear();renderer.render(s,cam);renderer.setRenderTarget(null);
    if(keyLight.castShadow)keyLight.shadow.dispose();
    const px=new Uint8Array(W*H*4);await renderer.readRenderTargetPixelsAsync(target,0,0,W,H,px);
    // rows bottom-up and colours premultiplied by the antialiased edges' alpha
    const out=document.createElement('canvas');out.width=W;out.height=H;const ctx=out.getContext('2d'),img=ctx.createImageData(W,H);
    for(let y=0;y<H;y++){const from=(H-1-y)*W*4,to=y*W*4;for(let i=0;i<W*4;i+=4){const a=px[from+i+3];
      if(a){const k=255/a;img.data[to+i]=Math.min(255,px[from+i]*k);img.data[to+i+1]=Math.min(255,px[from+i+1]*k);img.data[to+i+2]=Math.min(255,px[from+i+2]*k);img.data[to+i+3]=a;}}}
    ctx.putImageData(img,0,0);
    if(dims.length){
      // drawn at 1:1 in device pixels: lines on the pixel grid, labels in the page's ink and type
      const lw=Math.max(1,Math.round(dpr)),snap=v=>Math.round(v)+(lw%2?.5:0),at=v=>{const n=v.clone().project(cam);return [(n.x+1)/2*W,(1-n.y)/2*H];};
      const edge={left:(r0-cam.position.dot(right))/half/aspect,right:(r1-cam.position.dot(right))/half/aspect,top:(u1-cam.position.dot(up))/half};
      const line=(x0,y0,x1,y1,alpha=1)=>{ctx.globalAlpha=alpha;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.globalAlpha=1;};
      ctx.strokeStyle=ink;ctx.fillStyle=ink;ctx.lineWidth=lw;ctx.lineCap='butt';ctx.font=font(dpr);
      for(const d of dims){
        const [ax,ay]=at(d.a),[bx,by]=at(d.b),k=dpr;
        if(d.side==='top'){
          const y=snap((1-edge.top)/2*H-GAP*k),x0=snap(ax),x1=snap(bx);
          line(x0,ay-2*k,x0,y-TICK*k,.45);line(x1,by-2*k,x1,y-TICK*k,.45);
          line(x0,y,x1,y);line(x0,y-TICK*k,x0,y+TICK*k);line(x1,y-TICK*k,x1,y+TICK*k);
          ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText(d.label,(x0+x1)/2,y-(TICK+SPACE)*k);
        }else{
          const toLeft=d.side==='left',x=snap(((toLeft?edge.left:edge.right)+1)/2*W+(toLeft?-GAP:GAP)*k),y0=snap(ay),y1=snap(by),from=toLeft?-1:1;
          line(ax+from*2*k,y0,x+from*TICK*k,y0,.45);line(bx+from*2*k,y1,x+from*TICK*k,y1,.45);
          line(x,y0,x,y1);line(x-TICK*k,y0,x+TICK*k,y0);line(x-TICK*k,y1,x+TICK*k,y1);
          ctx.textAlign=toLeft?'right':'left';ctx.textBaseline='middle';ctx.fillText(d.label,x+from*(TICK+SPACE)*k,(y0+y1)/2);
        }
      }
    }
    for(const m of made)m.dispose();
    // encoded off the main thread
    const blob=await new Promise(r=>out.toBlob(r,'image/png'));return URL.createObjectURL(blob);
  }
  // previews wait for a quiet moment: not while the layers move fast, during a drag or a colour change
  function quiet(){
    return new Promise(function check(resolve){
      // the intro's slow tail counts as still: its last few percent hardly move
      const busy=state.onscreen&&(state.interacting||tweens.length>0||Math.abs(state.target-state.explode)>.06);
      if(busy)setTimeout(()=>check(resolve),120);else if(window.requestIdleCallback)requestIdleCallback(()=>resolve(),{timeout:400});else setTimeout(resolve,30);
    });
  }
  if(new URLSearchParams(location.search).has('diagnostics'))window.flanHome={info:()=>({...renderer.info.render,ratio:quality.ratio,software,look:state.look,view:{azimuth:controls.getAzimuthalAngle(),polar:controls.getPolarAngle(),zoom}})};
  return {
    init,apply,resize,resetView,preview,load,quiet,
    // true once the first look is on the canvas: previews and pictures can be drawn
    get live(){return state.ready;},
    get explode(){return state.target;},
    setExplode(v,{immediate=false}={}){state.target=THREE.MathUtils.clamp(v,0,1);state.idle=0;state.intro=false;if(immediate){state.explode=state.target;place();}render();},
    // false with reduced motion: the layers are already apart
    intro(){if(reduced.matches||software)return false;state.intro=true;state.explode=0;state.target=EXPLODED;place();render();return true;},
    get standby(){return state.standby;},
    setStandby(on){state.standby=on;state.idle=on?3:0;render();},
    // a half's display shows this canvas from now on (home/displays.js draws the firmware's frames in it); call it
    // again after each new frame. Sharp pixels up close, as the static art; mipmaps keep it calm when small.
    showScreen(side,canvas){
      for(const mesh of objects)if(mesh.userData.kind==='screen'&&mesh.userData.side===side){
        let map=mesh.material.map;
        if(map.image!==canvas){map.dispose();map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.magFilter=THREE.NearestFilter;
          mesh.material.map=map;mesh.material.needsUpdate=true;}
        map.needsUpdate=true;
      }
      render();
    },
    // true where the browser renders on the CPU: the model keeps still there, and so do its displays
    get software(){return software;},
  };
}
