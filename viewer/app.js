// SPDX-License-Identifier: GPL-3.0-or-later
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';

import {retiredFrames,retiredReplacementNames,copy,check,normalize,variantIds,pcbEdition,setPcbEdition,pcbMask,setPcbMask,fastenersOf,fastenersFit,defaultFasteners} from './config.js';
import {printSpoolUses,selectedParts,printKit,keycapPlan} from './printing.js';
import {createBuildGuide,revealBuildSection} from './build-guide.js';
import {createDesignURL,designKeys} from './design-url.js';
import {deflateSync} from 'three/addons/libs/fflate.module.js';
import {createBuildViews} from './build-views.js';
import {createPartIllustrations} from './part-illustrations.js';
import {buildFile,buildWait,completeBuild,sha256} from './build-package.js';
import {createAppearance,setColor,assignThemeParts,savedKey,applyTheme} from './appearance.js';
import {printThemes,printFrameColors} from './preset-filaments.js';
import {restoreConfiguration,createStore,recoveryPrefix} from './storage.js';
import {createHistory} from './history.js';
import {decodeBytes,unpack,unpackVariant,printLoader,gunzip} from './assets.js';
import {createGeometryStore} from './geometry.js';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {createQuickPrint} from './quick-print.js';
import {createPlatePreview} from './plate-preview.js';
import {printerModels,printerFor} from './printer-presets.js';
import {commonPartSpool,setupOf,lookFor,frameLooks} from './filament-swatches.js';
import {filamentMaterial,pageLight} from './filament-material.js';
import {enhanceColorInput} from './color-input.js';
import {createKeycapColors} from './keycap-colors.js';
import {createExplorer,partInfo,matchesPart} from './explorer.js';
import {createPreviewRenderer} from './previews.js';
import {applyFramePreset,createFrameFinishes,framePalette,finishes} from './finishes.js';
import {pageTokens} from './home/tokens.js';
import {DEFAULT as homeDefaults} from './home/options.js';
import {themeFromId} from './pinned-themes.js';
import {createStudio,windowLighting} from './studio.js';
import {t,tOr,translate,setLanguage,onLanguage,setText,partName,keyPlace} from './i18n.js';

// The page speaks the visitor's language from the first frame; what the scripts write follows onLanguage.
translate();
// On a phone only the language to switch to is shown: after the switch, focus moves to the one now shown.
for(const b of document.querySelectorAll('[data-lang]'))b.onclick=()=>{setLanguage(b.dataset.lang);if(document.activeElement===b&&!b.getClientRects().length)b.parentElement.querySelector('[data-lang]:not([aria-pressed=true])')?.focus({preventScroll:true});};
// The lockup reads "flan keyboard" where it clears its neighbours in the top bar, else "flan kbd", else "flan", else
// only the mark.
{
  const lockup=document.getElementById('nav-home'),bar=lockup.parentElement;
  const fit=()=>{
    const others=[...bar.children].filter(e=>e!==lockup&&e.getClientRects().length);
    for(const state of ['long','short','none','mark']){
      lockup.dataset.fit=state;const r=lockup.getBoundingClientRect();
      if(bar.scrollWidth<=bar.parentElement.clientWidth+1&&others.every(e=>{const o=e.getBoundingClientRect();return o.bottom<=r.top||o.top>=r.bottom||o.left>=r.right+4;}))return;
    }
  };
  const watch=new ResizeObserver(fit);for(const e of [bar,...bar.children])if(e!==lockup)watch.observe(e);
  // the serif lockup widens when its font arrives
  document.fonts?.addEventListener('loadingdone',fit);document.fonts?.ready.then(fit);fit();
}

async function start(){
const $=id=>document.getElementById(id);
// the page's colours follow a theme (home/tokens.js)
function pageColours(theme){
  const k=pageTokens(theme),root=document.documentElement;
  for(const name of ['bg0','bg1','bg2','glow','ink','muted','accent','on'])root.style.setProperty('--'+name,k[name]);
  root.dataset.scheme=k.scheme;document.querySelector('meta[name=theme-color]').content=k.bg1;pageLight.value.set(k.bg1);return k;
}
// A link that names a theme wears its colours while the meshes arrive, and a link to the home page's look
// also shows that look's picture (viewer/explore-still.cjs), where the model will be once the panel opens.
try{
  const still=JSON.parse($('still-data').textContent||'null'),query=new URLSearchParams(location.search),theme=!query.has('design')&&printThemes.find(t=>t.id===query.get('theme'));
  if(theme)pageColours(theme);
  if(still&&!query.has('design')&&!query.has('palette')&&Object.entries(still.look).every(([key,value])=>query.get(key)===value)){
    const img=$('loading-still');img.src=matchMedia('(max-width:700px),(max-width:767px) and (orientation:portrait)').matches?still.tall:still.wide;img.hidden=false;$('loading').dataset.still='true';
  }
}catch{}
// how much of the opening design's meshes has arrived, as a thin bar under "Loading model…"
function loadingProgress(fraction){const bar=$('loading-bar');bar.hidden=false;bar.firstElementChild.style.width=(fraction*100).toFixed(1)+'%';}
// Online the page points at the scene's hashed file; the offline copy carries it inline.
const sceneText=$('scene-data').textContent.trim();
// A page cached from before a deploy points at files that are gone: ask for the current page, once.
const online=sceneText[0]==='{';
async function fresh(load){
 if(!online)return load();
 const retried=()=>{try{return sessionStorage.getItem('flan.scene.retry');}catch{return '1';}};
 try{return await load();}
 catch(error){
  if(!retried()){try{sessionStorage.setItem('flan.scene.retry','1');}catch{}location.reload();await new Promise(()=>{});}
  throw error;
 }
}
const data=await fresh(()=>online?printLoader(JSON.parse(sceneText),{textContent:''},unpack,'scene')():unpack(decodeBytes(sceneText)));
const loadPrinting=printLoader(data.printing,$('print-data'));
// The meshes come in files, one per option: this design's now, another's when it is chosen (geometry.js).
const meshStore=createGeometryStore({index:data.geometry.index,chunks:data.geometry.chunks,aliases:data.geometryAliases,embedded:(()=>{try{return JSON.parse($('geometry-data').textContent||'{}');}catch{return {};}})()});
// Flan family: Flan36's case and PCB are in the scene; a built variant brings its own on demand.
const family=data.variants||{},baseVariant='flan36',variantLoads=new Map();
const variantData=(()=>{try{return JSON.parse($('variant-data').textContent||'{}');}catch{return {};}})();
const variantDir=id=>id===baseVariant?'revI':id,builtVariant=id=>id===baseVariant||Boolean(family[id]?.built&&family[id]?.asset);
const shownVariant=config=>config.variant===baseVariant||family[config.variant]?.loaded?config.variant:baseVariant;
let printBusy=false,glbBusy=false,buildBusy=false,awaitedMeshes=0;   // awaitedMeshes: meshes the design shows that have not arrived
function syncBuildAvailability(){
  const sized=shownVariant(configuration)===configuration.variant,ready=sized&&!awaitedMeshes,hardware=!configuration.fasteners||Boolean(fastenerProfiles[configuration.fasteners]?.loaded);
  $('print-project').disabled=$('print-kit').disabled=printBusy||buildBusy||!ready;$('download-build').disabled=buildBusy||printBusy||!ready;$('glb').disabled=glbBusy||!ready||!hardware;
  for(const id of ['variant-status','build-variant-status']){
    $(id).hidden=ready;$(id).textContent=ready?'':sized?t(meshFailure?'load.geometry':'meshes.loading'):t('size.resources',{name:family[configuration.variant]?.title||configuration.variant});
  }
  $('parts-status').hidden=!awaitedMeshes;$('parts-status').textContent=awaitedMeshes?t(meshFailure?'load.geometry':'meshes.loading'):'';$('parts-status').dataset.error=String(meshFailure&&awaitedMeshes>0);
}
// A variant's render meshes come from its exact STL files: CAD (x, y, z) -> viewer (x, z, -y), creased at 45°
// like the scene builder's normals.
function stlGeometry(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),n=view.getUint32(80,true);
  if(bytes.length!==84+50*n)throw Error('Expected a binary STL.');
  const positions=new Float32Array(n*9);
  for(let t=0;t<n;t++)for(let v=0;v<3;v++){const o=84+50*t+12+12*v,i=t*9+v*3;positions[i]=view.getFloat32(o,true);positions[i+1]=view.getFloat32(o+8,true);positions[i+2]=-view.getFloat32(o+4,true);}
  const flat=new THREE.BufferGeometry();flat.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const geometry=toCreasedNormals(flat,Math.PI/4);geometry.computeBoundingBox();return geometry;
}
async function loadVariant(id){
  if(id===baseVariant||family[id]?.loaded)return;
  if(!builtVariant(id))throw Error(t('msg.notBuilt',{name:family[id]?.title||id}));
  if(!variantLoads.has(id))variantLoads.set(id,printLoader(family[id].asset,{textContent:variantData[id]||''},unpackVariant));
  let payload;try{payload=await variantLoads.get(id)();}catch{variantLoads.delete(id);throw Error(t('msg.variant',{name:family[id].title}));}
  for(const asset of Object.values(payload.printing))meshStore.set(asset.path,stlGeometry(asset.stl));
  for(const [path,stl] of Object.entries(payload.meshes))meshStore.set(path,stlGeometry(stl));
  family[id].printing=payload.printing;
  if(payload.silkscreen){const s=payload.silkscreen,images={};
    for(const [edition,halves] of Object.entries(s.textures)){images[edition]={};for(const [side,png] of Object.entries(halves))images[edition][side]=await createImageBitmap(new Blob([decodeBytes(png)],{type:'image/png'}));}
    family[id].silk={bounds:s.bounds,images,thumbnails:s.thumbnails};}
  family[id].loaded=true;
}
// Optional screw profiles: the same plates and frames with other head pockets. Their exact STLs load on demand,
// like a variant's; the design shows and prints them once they arrive.
const fastenerProfiles=data.fasteners?.profiles||{},fastenerLoads=new Map();
let fastenerFailure=null;   // a profile whose files did not arrive; its note says so until a retry succeeds
const shownFasteners=config=>config.fasteners&&fastenerProfiles[config.fasteners]?.loaded?config.fasteners:null;
// A frame renders from its native material volumes, one group per role, as the scene builder packs them.
function stlMaterialGeometry(parts){
  const built=parts.map(p=>[finishes.roles.indexOf(p.role),stlGeometry(p.stl)]),count=built.reduce((n,[,g])=>n+g.attributes.position.count,0);
  const positions=new Float32Array(count*3),normals=new Float32Array(count*3),index=new Uint32Array(count),geometry=new THREE.BufferGeometry();let offset=0;
  for(const [role,g] of built){
    if(role<0)throw Error('Invalid native material role.');
    const n=g.attributes.position.count;positions.set(g.attributes.position.array,offset*3);normals.set(g.attributes.normal.array,offset*3);geometry.addGroup(offset,n,role);offset+=n;g.dispose();
  }
  for(let i=0;i<count;i++)index[i]=i;
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('normal',new THREE.BufferAttribute(normals,3));
  geometry.setIndex(new THREE.BufferAttribute(index,1));geometry.computeBoundingBox();return geometry;
}
async function loadFasteners(id){
  const profile=fastenerProfiles[id];if(!profile?.asset)throw Error(t('msg.fasteners'));
  if(profile.loaded)return;
  if(!fastenerLoads.has(id))fastenerLoads.set(id,printLoader(profile.asset,{textContent:variantData['fasteners:'+id]||''},unpackVariant));
  let payload;try{payload=await fastenerLoads.get(id)();}catch{fastenerLoads.delete(id);throw Error(t('msg.fasteners'));}
  for(const asset of Object.values(payload.printing))meshStore.set(asset.path,asset.material_parts?.length?stlMaterialGeometry(asset.material_parts):stlGeometry(asset.stl));
  profile.printing=payload.printing;profile.loaded=true;
}
// the offline copy offers itself; online the link is the published ZIP
const offlineCopy=Boolean($('print-data').textContent.trim());
if(offlineCopy)document.querySelector('[data-t=offline]').href=location.href;
for(const node of document.querySelectorAll('[data-measurement]'))node.textContent=String(data.measurements[node.dataset.measurement]);
const catalog=data.catalog;
function defaultDesign(){
  const design=normalize(catalog.default_configuration,catalog);
  for(const side of ['left','right'])Object.assign(design.cases[side],{style:'rim',cover:true});
  return applyTheme(design,printThemes.find(theme=>theme.id===homeDefaults.theme),['left','right']);
}
let configuration=defaultDesign();
const store=createStore({key:savedKey,preserveBeforeWrite:value=>retiredFrames(value,catalog).length>0,validate:value=>{const result=check(value,catalog);if(result.errors.length)throw Error(result.errors[0]);return normalize(value,catalog);},notify:(text,error)=>storageNotice(text,error,'configuration')});
let restored=false,storageMessage='';try{const saved=restoreConfiguration({getItem:key=>key===savedKey?store.initialRaw:localStorage.getItem(key)},catalog);if(saved.configuration){configuration=saved.configuration;restored=true;}storageMessage=saved.message;}catch(e){storageMessage=t('msg.storage');}
const variants=new Map(catalog.variants.map(v=>[v.id,v]));
const groups=['base','plate','lid','keycaps','switches','pcb','battery','mcu','display','connectors','fasteners'],groupName=key=>t('group.'+key);
// A piece's name for the lists: plain names, the switch-plate washers, key places instead of references.
function pieceName(o){
  if(o.userData.ref)return keyPlace(o.userData.ref);
  if(o.userData.group==='lid')return partInfo('lid').name;
  const name=partName(o.name.replace(/^(left|right)[\s·-]*/i,'').replace(/^Washer (\d+)$/,'Switch-plate washer $1'));
  return name.replace(/\s*\bK(\d\d)\b/,(_,ref)=>' · '+keyPlace('K'+ref));
}
// Physical parts, not meshes: a switch's housing and stem are one switch, a display's module and screen one display,
// the battery leads belong to the battery and the diode mesh counts one diode per key of the half.
function physicalCount(nodes){
  const seen=new Set();let n=0;
  for(const o of nodes){
    if(Number.isInteger(o.userData.battery_lead_index))continue;
    const unit=o.userData.group==='switches'?o.userData.side+(o.name.match(/K\d\d/)?.[0]||o.name):o.userData.group==='display'?o.userData.side:null;
    if(unit){if(!seen.has(unit)){seen.add(unit);n++;}continue;}
    n+=/SOD-123 diodes/.test(o.name)?(family[configuration.variant]?.keys_total||36)/2:Number(o.name.match(/(\d+) × /)?.[1]||1);
  }
  return n;
}
const state={half:'both',layers:Object.fromEntries(groups.map(k=>[k,true])),explode:0,view:'iso'};
const directions={iso:[.35,1.6,1.75],top:[0,1,.0001],front:[0,0,1],back:[0,0,-1],right:[1,0,0],left:[-1,0,0],bottom:[0,-1,-.0001]};   // bottom: rear edge up, so the back silkscreen reads correctly
// The scene is transparent: the model floats on the page, whose colours follow the keyboard's theme.
const scene=new THREE.Scene();
const camera=new THREE.OrthographicCamera(-180,180,100,-100,.1,3000);
const canvas=$('canvas');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setClearColor(0x000000,0);}
catch(error){
  $('error').hidden=false;$('error').textContent=t('msg.webgl');$('view-current').textContent=t('view.iso.chip');
  for(const control of document.querySelectorAll('.stage button,.stage input'))control.disabled=true;
  error.shown=true;throw error;
}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.outputColorSpace=THREE.SRGBColorSpace;
const controls=new OrbitControls(camera,canvas);
controls.enableDamping=false;controls.minZoom=.2;controls.maxZoom=14;
controls.minPolarAngle=0;controls.maxPolarAngle=Math.PI;
controls.touches.ONE=THREE.TOUCH.ROTATE;controls.touches.TWO=THREE.TOUCH.DOLLY_PAN;
// A soft contact shadow under what is shown. It belongs to the scene, so it turns with the model and is
// seen only from above; it is not a part, so picking, fitting and exports ignore it.
const ground=(()=>{
  const art=document.createElement('canvas');art.width=art.height=128;const g=art.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);
  r.addColorStop(0,'rgba(255,255,255,.34)');r.addColorStop(.55,'rgba(255,255,255,.14)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);
  const texture=new THREE.CanvasTexture(art),material=new THREE.MeshBasicMaterial({map:texture,color:'#20212a',transparent:true,depthWrite:false,toneMapped:false}),plane=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  // one soft shadow per half
  const halves=Object.fromEntries(['left','right'].map(side=>{const mesh=new THREE.Mesh(plane,material);mesh.renderOrder=-1;mesh.raycast=()=>{};scene.add(mesh);return [side,mesh];}));
  return {material,halves,enabled:true};
})();

function geometryFor(id){
  if(!id)return undefined;
  const geometry=meshStore.get(id);if(!geometry)throw Error(t('msg.geometry',{id}));
  return geometry;
}
// What a design chooses, and so what may still be on its way: cases, keycaps, frames, batteries with their
// leads and the PCB. Every other part is in the first file. viewer/build.mjs sorts the meshes by the same rule.
const chosen=part=>['base','plate','keycaps','battery'].includes(part.group)||Number.isInteger(part.battery_lead_index)||part.name.includes('Electronics cover')||part.part_id===`${part.side}-pcb`;
const caseMesh=(config,side,group,dir)=>`mechanical/${dir}/${side}-case-${config.cases[side].style}-${group}.stl`;
// The Color rim case has its own frame of each style (tools/freecad/install_rim_frame.py).
const frameTag=(config,side)=>config.frames[side].style+(config.cases[side].style==='rim'?'-rim':'');
const frameMesh=(config,side)=>`mechanical/revI/${side}-frame-${frameTag(config,side)}.stl`;
const batteryMesh=(config,side)=>`mechanical/revI/${side}-battery-${config.batteries[side]}.stl`;
const leadWires=(config,side)=>data.batteryLeadProfiles[`${side}-${config.batteries[side]}`];
// The published meshes a design shows from outside: its cases, frames and keycaps. The PCB, the batteries and
// their leads sit inside the closed case and follow the first frame. A size's or a screw profile's own files
// come with their package.
function outsideMeshes(config){
  const dir=variantDir(shownVariant(config)),ids=[];
  for(const side of ['left','right']){
    ids.push(caseMesh(config,side,'base',dir),caseMesh(config,side,'plate',dir),frameMesh(config,side));
    for(const choice of Object.values(config.keycaps[side]))ids.push(variants.get(choice.variant).path);
  }
  return [...new Set(ids)].filter(id=>meshStore.known(id));
}
const base64url=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const fromBase64url=text=>Uint8Array.from(atob(text.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const streamBytes=(bytes,transform)=>new Response(new Blob([bytes]).stream().pipeThrough(transform)).arrayBuffer().then(b=>new Uint8Array(b));
// The design this visit opens: a link's, else the saved one. It is known before any mesh is fetched, so
// only its files are.
const LOOK_KEYS=['size','theme','case','keys','frame','palette'],lookQuery=new URLSearchParams(location.search);
let opening=null,openingError=null;
const guideLink=location.hash.startsWith('#build-');
const resumeGuide=guideLink&&lookQuery.has('guideLook')&&restored;
if(lookQuery.has('design')||(!resumeGuide&&LOOK_KEYS.some(k=>lookQuery.has(k)))){
  try{
    let design;
    if(lookQuery.has('design')){
      const text=lookQuery.get('design');if(text.length>40000)throw Error(t('msg.linkLong'));
      const bytes=await streamBytes(fromBase64url(text),new DecompressionStream('deflate-raw'));if(bytes.length>400000)throw Error(t('msg.designLarge'));
      design=JSON.parse(new TextDecoder().decode(bytes));
    }else design=lookConfiguration(lookQuery);
    const result=check(design,catalog);if(result.errors.length)throw Error(result.errors[0]);
    opening={configuration:normalize(design,catalog),shared:lookQuery.has('design')};
  }catch(error){openingError=error;}
}
{
  const first=outsideMeshes(opening?.configuration||configuration),total=meshStore.coreBytes+meshStore.bytes(first);let loaded=0;
  const arrived=n=>{loaded+=n;loadingProgress(Math.min(1,loaded/total));};
  await fresh(()=>Promise.all([meshStore.core(arrived),meshStore.ensure(first,arrived)]));
  try{sessionStorage.removeItem('flan.scene.retry');}catch{}
}
const EMPTY=new THREE.BufferGeometry();EMPTY.setAttribute('position',new THREE.BufferAttribute(new Float32Array(0),3));
const software=(()=>{try{const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');return /swiftshader|llvmpipe|software|basic render/i.test(info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'');}catch{return false;}})();
const lightweight=software||new URLSearchParams(location.search).get('render')==='flat';
const materials=new Map();
// `look`: the kind of filament (filament-finish.js). Parts that are not printed, and plain filament, share one surface.
function material(color,look='basic'){
  const id=look+'|'+color;
  if(!materials.has(id))materials.set(id,look==='basic'?new THREE.MeshStandardMaterial({color,roughness:.78,metalness:0}):filamentMaterial(color,look,{base:{roughness:.78},flat:lightweight}));
  return materials.get(id);
}
const frameFinish=createFrameFinishes(geometryFor,material);
// The displays chosen on the home arrive as ?display=3 or 3,10 and ?polarity=dark or dark,light (one value for both halves,
// or left,right): their stills from the home's previews, and the part is named just LCD, since its name is the starting
// design's. Without them, or where a still does not load (the downloaded viewer), each screen keeps the design the
// configurator's firmware starts with.
const screenQuery=new URLSearchParams(location.search);
async function screenImage(p,side){
  const pick=key=>{const v=(screenQuery.get(key)||'').split(',');return side==='right'?v[1]??v[0]:v[0];};
  const design=pick('display'),theme=screenQuery.has('polarity')?pick('polarity'):p.theme;
  if(/^\d{1,3}$/.test(design)&&(theme==='dark'||theme==='light')&&(Number(design)!==p.design||theme!==p.theme)&&/^https?:$/.test(location.protocol)){
    const image=new Image();image.src=`../previews/${Number(design)}-${side}-${theme}.png`;
    // a still that stalls does not hold the scene: after 4 s the screen keeps its starting design
    try{await Promise.race([image.decode(),new Promise((_,fail)=>setTimeout(fail,4000))]);return {image,chosen:true};}catch{}
  }
  const image=new Image();image.src=p.image;await image.decode();return {image,chosen:false};
}
const objects=[];const hiddenObjects=new Set();
for(const part of data.parts){
  // a chosen part whose mesh is not here stays out of the scene until a design brings it
  const unloaded=chosen(part)&&Boolean(part.geometry)&&!meshStore.has(part.geometry);
  let geometry=unloaded?EMPTY:geometryFor(part.geometry),mat=part.materials?part.materials.map(color=>material(color)):material(part.color),name=part.name;
  if(part.primitive){
    const p=part.primitive;
    if(p.kind==='cylinder')geometry=new THREE.CylinderGeometry(p.radius,p.radius,p.height,32);
    else if(p.kind==='box')geometry=new THREE.BoxGeometry(...p.size);
    else{
      // the design the configurator's firmware starts with, drawn by the firmware itself (viewer/screens), in its exact pixels
      geometry=new THREE.PlaneGeometry(p.size[0],p.size[2]);geometry.rotateX(-Math.PI/2);
      const {image,chosen}=await screenImage(p,part.side);if(chosen)name=part.side+' · LCD';
      const texture=new THREE.Texture(image);texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.NearestFilter;texture.needsUpdate=true;
      mat=new THREE.MeshBasicMaterial({map:texture,toneMapped:false});
    }
  }
  const mesh=new THREE.Mesh(geometry,mat);mesh.name=name;
  mesh.position.fromArray(part.position);mesh.rotation.y=THREE.MathUtils.degToRad(part.angle_deg);
  // A variant's added key follows its template key (same cap, rotation and colour); it is shown only on that variant.
  mesh.userData={objectIndex:objects.length,group:part.group,side:part.side,base:[...part.position],explode:part.explode_mm,key:part.template_ref||part.key_ref,ref:part.key_ref};
  if(part.variants){mesh.userData.variants=part.variants;mesh.userData.installed=false;}
  if(unloaded){mesh.userData.unloaded=true;mesh.userData.installed=false;}
  if(part.part_id)mesh.userData.part_id=part.part_id;
  if(Number.isInteger(part.battery_lead_index))mesh.userData.battery_lead_index=part.battery_lead_index;
  if(part.name.includes('Electronics cover'))mesh.userData.frame_style=configuration.frames[part.side].style;
  if(part.case_styles)mesh.userData.case_styles=part.case_styles;
  objects.push(mesh);scene.add(mesh);
}
// Runtime scene uses x=CAD x, y=CAD z, z=CAD y; right-hand meshes are not mirrored again.
let explorer,appearance,keycapColors,renderFrame=0,silkHook=null;   // set once the silkscreen layer exists
const studio=createStudio({renderer,scene,camera,objects,ground,lightweight});
let capTargets=null,capEditorActive=false;
function draw(){renderFrame=0;
  const editing=capEditorActive&&panelOpen&&activeMode==='customize'&&!detailRef&&tunes.has('keycaps')&&!$('panel-keycaps').hidden;
  explorer?.update(editing?capTargets:null);studio?.dress();renderer.render(scene,camera);explorer?.draw(renderer);$('loading').hidden=true;}
function render(){if(!renderFrame)renderFrame=requestAnimationFrame(draw);}
// right away: after a card's picture was drawn on this canvas, so no frame shows it
function renderNow(){cancelAnimationFrame(renderFrame);draw();}
let orbiting=false;
controls.addEventListener('start',()=>{orbiting=true;explorer?.motion(true);});controls.addEventListener('end',()=>{orbiting=false;explorer?.motion(false);});
controls.addEventListener('change',()=>{
  if(orbiting&&state.view!=='iso'&&camera.position.clone().sub(controls.target).normalize().distanceTo(new THREE.Vector3(...directions[state.view]).normalize())>.001){
    state.view='iso';for(const button of document.querySelectorAll('[data-view]'))button.setAttribute('aria-pressed',String(button.dataset.view==='iso'));
  }
  if(!orbiting)explorer?.cameraChanged();
  if(camera.position.y<controls.target.y)silkHook?.();
  render();
});
let halfHeight=100,lastAspect=0,lastFrame=null;
// Resize only the projection: keep the user's orbit, pan and relative zoom.
function projectedSize(){
  const box=visibleBounds(),center=box.getCenter(new THREE.Vector3());
  camera.updateMatrixWorld();
  const right=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0),up=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1);
  let w=0,h=0;
  // Project each installed mesh's bounds, avoiding the empty corners between halves.
  for(const o of objects){
    if(!o.visible)continue;
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
    const bounds=o.geometry.boundingBox;
    for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
      const v=new THREE.Vector3(x,y,z).applyMatrix4(o.matrixWorld).sub(center);
      w=Math.max(w,Math.abs(v.dot(right)));h=Math.max(h,Math.abs(v.dot(up)));
    }
  }
  return {w,h};
}
// Fit keeps the model clear of the camera chip below it and the layers slider on its right.
function stageFrame(width,height){
  const cameraWidget=document.querySelector('.camera-widget'),tools=document.querySelector('.stage-tools');
  const bottom=cameraWidget.getClientRects().length?Math.max(12,height-cameraWidget.offsetTop+12):12;
  const right=tools.getClientRects().length?Math.max(8,width-tools.offsetLeft+8):8;
  return {width,height,top:16,right,left:16,bottom};
}
function fittedHalfHeight({w,h},f){return Math.max(h*f.height/Math.max(30,f.height-f.top-f.bottom),w*f.height/Math.max(30,f.width-f.left-f.right),10)*1.06;}
function resize(){
  const {width,height}=canvas.getBoundingClientRect();if(width<1||height<1)return;
  renderer.setSize(width,height,false);const aspect=width/height,frame=stageFrame(width,height);
  if(lastFrame&&JSON.stringify(lastFrame)!==JSON.stringify(frame)){
    const projected=projectedSize();halfHeight*=fittedHalfHeight(projected,frame)/fittedHalfHeight(projected,lastFrame);
  }
  lastAspect=aspect;lastFrame=frame;
  const x=halfHeight*aspect*(frame.right-frame.left)/width,y=halfHeight*(frame.top-frame.bottom)/height;
  camera.left=-halfHeight*aspect+x;camera.right=halfHeight*aspect+x;camera.top=halfHeight+y;camera.bottom=-halfHeight+y;
  camera.updateProjectionMatrix();explorer?.layoutChanged();render();
}
new ResizeObserver(()=>resize()).observe(canvas);
canvas.tabIndex=0;
let activeMode='customize',activePanel='cases',panelOpen=false,panelOpener=null,currentScrollKey='customize:cases';
let detailRef=null,detailReturn=null,buildFocus=true;
const panelSizes=new Map(),panelScroll=new Map();
const portraitLayout=matchMedia('(max-width:700px),(max-width:767px) and (orientation:portrait)');
function sizeKey(){return (portraitLayout.matches?'portrait':'landscape')+(activeMode==='files'&&!detailRef?':build':'');}
function panelBounds(){
  const portrait=portraitLayout.matches,rect=document.querySelector('main').getBoundingClientRect(),total=portrait?rect.height:rect.width;
  return {portrait,total,min:portrait?72:280,max:Math.max(portrait?72:280,total-(portrait?72:240))};
}
function defaultPanelRatio(){const {portrait,total}=panelBounds();if(activeMode==='files'&&!detailRef)return portrait?.82:Math.min(720/total,.65);return portrait?Math.max(.48,Math.min(1,320/total)):Math.min(400/total,.45);}
function layoutPanel(){
  document.body.dataset.buildFocus=String(activeMode==='files'&&!detailRef&&buildFocus);
  $('build-focus-toggle').textContent=t(buildFocus?'build.show3d':'build.hide3d');
  $('build-focus-toggle').setAttribute('aria-pressed',String(!buildFocus));
  if(!panelOpen)return;
  const {portrait,total,min,max}=panelBounds(),input=document.activeElement;
  const keyboard=portrait&&(window.visualViewport?.height||innerHeight)<520&&input?.matches('input:not([type]),input[type=text],textarea');
  const ratio=panelSizes.get(sizeKey())??defaultPanelRatio(),size=Math.max(min,Math.min(max,keyboard?max:total*ratio));
  document.querySelector('main').style.setProperty('--panel-size',size+'px');
  const peek=portrait&&size<=min+5&&!(activeMode==='files'&&buildFocus);
  document.body.dataset.drawerSnap=peek?'peek':size>=max-5?'full':Math.abs(size-total*.48)<6?'half':'custom';
  $('inspector').inert=peek;$('editor-tabs').inert=peek;
  const handle=$('panel-resize');handle.setAttribute('aria-orientation',portrait?'horizontal':'vertical');handle.setAttribute('aria-valuemin',Math.round(min/total*100));handle.setAttribute('aria-valuemax',Math.round(max/total*100));handle.setAttribute('aria-valuenow',Math.round(size/total*100));
  handle.setAttribute('aria-valuetext',t(peek?'resize.model':size>=max-5?'resize.panel':'resize.shared'));
}
function rememberPanelScroll(){if(panelOpen)panelScroll.set(currentScrollKey,$('inspector').scrollTop);}
function updatePanelButtons(){
  for(const b of document.querySelectorAll('button[data-mode]')){const active=panelOpen&&b.dataset.mode===(detailRef?'inspect':activeMode);b.setAttribute('aria-expanded',String(active));if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
}
function setPanelOpen(open,{opener,focus=false}={}){
  if(!open)rememberPanelScroll();
  if(opener)panelOpener=opener;
  panelOpen=open;document.body.dataset.panelOpen=String(open);$('workspace').hidden=!open;updatePanelButtons();layoutPanel();
  if(open){$('inspector').scrollTop=panelScroll.get(currentScrollKey)||0;if(focus&&!$('inspector').inert)$('inspector').focus({preventScroll:true});}
  else if(focus)(panelOpener?.isConnected?panelOpener:$('nav-'+activeMode)).focus({preventScroll:true});
  explorer?.layoutChanged();
}
$('panel-close').onclick=()=>setPanelOpen(false,{focus:true});
const resizeHandle=$('panel-resize');let panelDrag=null;
resizeHandle.addEventListener('pointerdown',e=>{if(e.button!==0)return;const bounds=panelBounds();panelDrag={id:e.pointerId,x:e.clientX,y:e.clientY,size:bounds.portrait?$('workspace').offsetHeight:$('workspace').offsetWidth,...bounds};resizeHandle.setPointerCapture(e.pointerId);document.body.dataset.drawerDragging='true';e.preventDefault();});
resizeHandle.addEventListener('pointermove',e=>{if(!panelDrag||e.pointerId!==panelDrag.id)return;const d=panelDrag,delta=d.portrait?d.y-e.clientY:d.x-e.clientX,size=Math.max(d.min,Math.min(d.max,d.size+delta));panelSizes.set(sizeKey(),size/d.total);layoutPanel();});
function stopPanelDrag(e){
  if(panelDrag?.id!==e.pointerId)return;
  const d=panelDrag;panelDrag=null;delete document.body.dataset.drawerDragging;
  if(d.portrait&&e.type==='pointerup'){
    const value=(panelSizes.get(sizeKey())??defaultPanelRatio())*d.total;
    const snaps=[d.min,Math.max(d.min,Math.min(d.max,d.total*.48)),d.max];
    const snap=snaps.reduce((a,b)=>Math.abs(b-value)<Math.abs(a-value)?b:a);
    panelSizes.set(sizeKey(),snap/d.total);
  }
  layoutPanel();
}
resizeHandle.addEventListener('pointerup',stopPanelDrag);resizeHandle.addEventListener('pointercancel',stopPanelDrag);resizeHandle.addEventListener('lostpointercapture',stopPanelDrag);
resizeHandle.addEventListener('keydown',e=>{const {portrait,total,min,max}=panelBounds(),grow=portrait?'ArrowUp':'ArrowLeft',shrink=portrait?'ArrowDown':'ArrowRight';if(![grow,shrink,'Home','End'].includes(e.key))return;e.preventDefault();const now=(panelSizes.get(sizeKey())??defaultPanelRatio())*total,snaps=[min,Math.min(max,total*.48),max];let size;if(e.key==='Home')size=min;else if(e.key==='End')size=max;else if(portrait)size=e.key===grow?(snaps.find(v=>v>now+2)??max):([...snaps].reverse().find(v=>v<now-2)??min);else size=now+(e.key===grow?32:-32);panelSizes.set(sizeKey(),Math.max(min,Math.min(max,size))/total);layoutPanel();});
// Bubble phase: a field that reverts an edit on Escape prevents the default, and only the next Escape closes the editor.
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&panelOpen&&!document.querySelector('dialog[open]')){e.preventDefault();if(detailRef)explorer.clear();else setPanelOpen(false,{focus:true});}});
function workspaceHeight(){document.documentElement.style.setProperty('--app-height',(window.visualViewport?.height||innerHeight)+'px');layoutPanel();}
window.addEventListener('resize',workspaceHeight);window.visualViewport?.addEventListener('resize',workspaceHeight);document.addEventListener('focusin',workspaceHeight);document.addEventListener('focusout',()=>requestAnimationFrame(layoutPanel));workspaceHeight();


function visibleBounds(){
  const box=new THREE.Box3();for(const o of objects)if(o.visible)box.union(new THREE.Box3().setFromObject(o));
  if(box.isEmpty())box.set(new THREE.Vector3(0,0,0),new THREE.Vector3(300,20,98));
  return box;
}
function fit(direction){
  const box=visibleBounds(),center=box.getCenter(new THREE.Vector3());
  const d=direction?new THREE.Vector3(...direction):camera.position.clone().sub(controls.target);
  camera.position.copy(center).add(d.normalize().multiplyScalar(500));controls.target.copy(center);
  camera.zoom=1;controls.update();camera.updateMatrixWorld();
  const {w,h}=projectedSize();
  lastAspect=canvas.clientWidth/canvas.clientHeight;
  lastFrame=stageFrame(canvas.clientWidth,canvas.clientHeight);halfHeight=fittedHalfHeight({w,h},lastFrame);resize();
}
function sync(){
  explorer?.invalidate();
  // On Color rim the installed frame holds the display: apart, the display rises with its frame.
  const held={};for(const o of objects)if(o.userData.group==='lid'&&o.userData.installed!==false&&configuration.cases?.[o.userData.side]?.style==='rim')held[o.userData.side]=Math.max(held[o.userData.side]??-Infinity,o.userData.explode);
  for(const o of objects){
    o.visible=o.userData.installed!==false&&!hiddenObjects.has(o.userData.objectIndex)&&state.layers[o.userData.group]&&(state.half==='both'||state.half===o.userData.side);
    o.position.fromArray(o.userData.base);o.position.y+=(o.userData.group==='display'&&held[o.userData.side]!=null?held[o.userData.side]:o.userData.explode)*state.explode;
  }
  $('explode').value=Math.round(state.explode*100);$('explode').style.setProperty('--v',String(state.explode));
  $('explosion').textContent=Math.round(state.explode*100)+' %';
  for(const [side,mesh] of Object.entries(ground.halves)){
    const shown=objects.filter(o=>o.visible&&o.userData.side===side);mesh.visible=ground.enabled&&shown.length>0;if(!mesh.visible)continue;
    const box=new THREE.Box3();for(const o of shown)box.union(new THREE.Box3().setFromObject(o));const size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
    mesh.position.set(center.x,box.min.y-.4,center.z+4);mesh.scale.set(size.x*1.45+16,1,size.z*1.7+20);
  }
  for(const key of groups){
    const nodes=objects.filter(o=>o.userData.group===key&&o.userData.installed!==false),shown=nodes.filter(o=>state.layers[key]&&!hiddenObjects.has(o.userData.objectIndex)).length,input=$('layer-'+key);
    $('count-'+key).textContent=physicalCount(nodes)||'';input.disabled=nodes.length===0;
    // A group the design leaves out leaves the list; the frames stay to be reinstalled.
    const row=input.closest('.part-row');row.hidden=!nodes.length&&key!=='lid';
    const first=nodes[0]?.material;if(first){const m=Array.isArray(first)?first[0]:first;if(m?.color)row.querySelector('.part-anchor').style.setProperty('--part-color','#'+m.color.getHexString());}input.checked=shown>0;input.indeterminate=shown>0&&shown<nodes.length;input.parentElement.title=nodes.length?t(shown?'vis.hide':'vis.show',{name:groupName(key)}):t('vis.nocovers');
  }
  refreshPartVisibility();
  const count=objects.filter(o=>o.visible).length;
  $('status').textContent=t('parts.title')+(state.explode?t('parts.exploded'):'');$('status').dataset.visible=String(count);
  for(const button of document.querySelectorAll('[data-view]'))button.setAttribute('aria-pressed',String(button.dataset.view===state.view));
  $('view-current').textContent=t(`view.${state.view}.chip`);
  const isComplete=state.half==='both'&&state.explode===0&&Object.values(state.layers).every(Boolean)&&hiddenObjects.size===0;
  $('show-all').setAttribute('aria-pressed',String(isComplete));
  const presetMatches=keys=>hiddenObjects.size===0&&Object.entries(state.layers).every(([key,shown])=>shown===keys.includes(key));
  $('inside').setAttribute('aria-pressed',String(state.explode===0&&presetMatches(['pcb','battery','mcu','display','connectors'])));
  $('stack').setAttribute('aria-pressed',String(state.explode===.55&&presetMatches(['battery','mcu','display','connectors'])));
  render();
}
function reset(){
  hiddenObjects.clear();state.half='both';state.explode=0;state.view='iso';
  for(const key of groups)state.layers[key]=true;
  sync();fit(directions.iso);
}
const editablePanel={base:'cases',plate:'cases',lid:'frames',keycaps:'keycaps',battery:'battery',pcb:'pcb'};
// Design sections: stacked in the panel beside the model; on a phone the sheet shows one at a time, by tab.
const designPanels=['size','themes','cases','keycaps','frames','battery','pcb'];
const stacked=()=>!portraitLayout.matches;
// Each section keeps its usual options in view; Fine-tune opens the rest in place.
const tunes=new Set();
function setTune(name,open){
  const button=$('panel-'+name)?.querySelector('.tune');if(!button)return;
  if(open)tunes.add(name);else tunes.delete(name);
  button.setAttribute('aria-expanded',String(open));$(button.getAttribute('aria-controls')).hidden=!open;
  const act=button.querySelector('.act');if(act)act.textContent=t(open?(stacked()?'act.done':'act.hide'):'act.'+name);
}
$('inspector').addEventListener('focusin',event=>{
  const section=event.target.closest('.sec');
  if(section){capEditorActive=section.id==='panel-keycaps';render();}
});
for(const button of document.querySelectorAll('.tune'))button.onclick=()=>{const name=button.closest('.sec').id.slice(6);setTune(name,!tunes.has(name));capEditorActive=name==='keycaps';render();};
function revealPanel(name){if(stacked()&&!$('panel-'+name).hidden)$('panel-'+name).scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
function showWorkspace(){
  document.body.dataset.mode=activeMode;document.body.dataset.detail=String(Boolean(detailRef));
  const design=activeMode==='customize'&&!detailRef,stack=stacked();
  currentScrollKey=detailRef?'detail:'+JSON.stringify(detailRef):activeMode==='customize'?activeMode+(stack?'':':'+activePanel):activeMode;
  for(const name of designPanels)$('panel-'+name).hidden=!design||(!stack&&name!==activePanel);
  for(const name of ['inspect','files','about'])$('panel-'+name).hidden=Boolean(detailRef)||name!==activeMode;
  $('selection').hidden=!detailRef;$('editor-tabs').hidden=!design;
  for(const b of document.querySelectorAll('[data-panel]')){b.setAttribute('aria-selected',String(b.dataset.panel===activePanel));b.tabIndex=b.dataset.panel===activePanel?0:-1;}
  // On a phone the Build tabs have nothing but their options: show them open.
  if(!stack&&['battery','pcb'].includes(activePanel))setTune(activePanel,true);
  if(!stack&&design)requestAnimationFrame(()=>{const chosen=$('panel-'+activePanel).querySelector(':is(.preview-grid,.size-grid,.theme-grid) [aria-pressed=true]'),strip=chosen?.parentElement;if(strip&&strip.scrollWidth>strip.clientWidth)strip.scrollLeft=Math.max(0,chosen.offsetLeft-strip.offsetLeft-(strip.clientWidth-chosen.offsetWidth)/2);});
  for(const name of tunes)setTune(name,true);
  $('workspace-title').textContent=t(detailRef?'mode.detail':'mode.'+activeMode);
  $('panel-back').hidden=!detailRef;$('show-all').hidden=!detailRef&&activeMode!=='inspect';
  updatePanelButtons();layoutPanel();$('inspector').scrollTop=panelScroll.get(currentScrollKey)||0;
  explorer?.layoutChanged();appearance?.sync();keycapColors?.sync();
  if(activeMode==='customize'&&activePanel==='pcb'&&!detailRef)silkHook?.();
  if(activeMode==='files'&&!detailRef)refreshShare();
}
function leaveDetail(){
  const previous=detailReturn;detailRef=null;detailReturn=null;
  if(previous){activeMode=previous.mode;activePanel=previous.panel;panelSizes.set(sizeKey(),previous.ratio);}
  showWorkspace();
  if(previous){$('inspector').scrollTop=previous.scroll;setPanelOpen(previous.open);if(previous.opener?.isConnected&&previous.open)previous.opener.focus({preventScroll:true});}
}
$('panel-back').onclick=()=>explorer.clear();
// the way on once the design is done: Build, at the end of Design
$('go-build').onclick=()=>{openPanel('files',$('go-build'));refreshRecovery();$('inspector').scrollTop=0;$('files-title').focus?.({preventScroll:true});};
function openBuildStep(id,opener=canvas){
  if(!['build-buy','build-boards','build-print','build-solder','build-program','build-close'].includes(id))return;
  openPanel('files',opener);refreshRecovery();
  requestAnimationFrame(()=>revealBuildSection(id));
}
for(const button of document.querySelectorAll('[data-build-step]'))button.onclick=()=>openBuildStep(button.dataset.buildStep,button);
function openPanel(id,opener=canvas){
  rememberPanelScroll();detailRef=null;detailReturn=null;explorer?.clear();
  if(['files','about','inspect'].includes(id))activeMode=id;else{activeMode='customize';activePanel=id;}
  showWorkspace();setPanelOpen(true,{opener:panelOpen?undefined:opener});
}
for(const button of document.querySelectorAll('button[data-mode]'))button.onclick=()=>{
  // Modes are tabs: the open one stays open; the panel's own › hides it.
  if(panelOpen&&!detailRef&&activeMode===button.dataset.mode)return;
  openPanel(button.dataset.mode==='customize'?activePanel:button.dataset.mode,button);if(activeMode==='files')refreshRecovery();
};
for(const button of document.querySelectorAll('[data-panel]'))button.onclick=()=>{rememberPanelScroll();activePanel=button.dataset.panel;showWorkspace();revealPanel(activePanel);};
$('editor-tabs').addEventListener('keydown',e=>{
  if(e.key!=='Tab'||e.shiftKey||!stacked())return;
  const first=[...$('panel-'+activePanel).querySelectorAll('button:not(:disabled),input:not(:disabled),select,summary,a[href]')].find(el=>el.getClientRects().length);
  if(first){e.preventDefault();first.focus();}
});
$('editor-tabs').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;const list=[...$('editor-tabs').querySelectorAll('[data-panel]')],at=list.indexOf(document.activeElement);if(at<0)return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?list.length-1:(at+(e.key==='ArrowRight'?1:-1)+list.length)%list.length;list[next].click();list[next].focus();});
function editPart(ref){
  if(!ref||!editablePanel[ref.group])return;
  setTune(editablePanel[ref.group],true);
  if(ref.group==='lid')setFrameSide(ref.side||'both');
  else if(ref.group==='keycaps')keycapColors?.focus(ref.side,ref.key);
  else if(['base','plate'].includes(ref.group)){caseSide=ref.side||'both';syncConfigurationUI();}
  else if(ref.group==='battery'){batterySide=ref.side||'both';syncConfigurationUI();}
  capEditorActive=ref.group==='keycaps';openPanel(editablePanel[ref.group]);revealPanel(editablePanel[ref.group]);
}
$('edit-selection').onclick=()=>editPart(explorer.selected);
$('layers').replaceChildren();
// Eye toggle (hide / show) shared by component rows and a part's individual pieces.
function eyeToggle(input,title){
  const visibility=document.createElement('label');visibility.className='visibility';visibility.title=title;
  const eye=document.createElement('span');eye.className='eye';eye.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.7"/><path class="eye-slash" d="m3 3 18 18"/></svg>';eye.setAttribute('aria-hidden','true');
  visibility.append(input,eye);return visibility;
}
for(const id of groups){
  const row=document.createElement('div');row.className='part-row';row.dataset.group=id;
  const button=document.createElement('button');button.type='button';button.className='part-item';button.dataset.group=id;button.id='part-'+id;button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','inspector');
  const item=objects.find(o=>o.userData.group===id),color='#'+(Array.isArray(item.material)?item.material[0]:item.material).color.getHexString();
  const dot=document.createElement('span');dot.className='part-anchor';dot.dataset.group=id;dot.style.setProperty('--part-color',color);
  const name=document.createElement('span');name.className='part-name';
  const count=document.createElement('span');count.className='part-count';count.id='count-'+id;button.append(dot,name,count);
  const ref=()=>({group:id,side:state.half==='both'?null:state.half});
  row.onpointerenter=e=>{if(e.pointerType!=='touch')explorer.highlight(ref());};row.onpointerleave=()=>explorer.highlight(null);
  row.onfocusin=()=>explorer.highlight(ref());row.onfocusout=e=>{if(!row.contains(e.relatedTarget))explorer.highlight(null);};
  button.onclick=()=>explorer.select(ref());
  const input=document.createElement('input');input.type='checkbox';input.id='layer-'+id;input.checked=true;
  input.addEventListener('change',()=>{state.layers[id]=input.checked;if(input.checked)for(const o of objects)if(o.userData.group===id)hiddenObjects.delete(o.userData.objectIndex);sync();});
  const visibility=eyeToggle(input,'');
  const solo=document.createElement('button');solo.className='part-solo';solo.dataset.soloGroup=id;solo.onclick=()=>toggleSolo(ref());
  row.append(button,visibility,solo);$('layers').append(row);
}
function labelDirectory(){
  for(const row of $('layers').children){
    const id=row.dataset.group,label=groupName(id),button=row.querySelector('.part-item');
    button.title=partInfo(id).name;button.setAttribute('aria-label',partInfo(id).name);row.querySelector('.part-name').textContent=label;
    row.querySelector('input').setAttribute('aria-label',t('vis.show',{name:label}));row.querySelector('.visibility').title=t('vis.toggle',{name:label});
    const solo=row.querySelector('.part-solo');solo.textContent=t('solo');solo.setAttribute('aria-label',t('solo.label',{name:label}));
  }
}
labelDirectory();onLanguage(labelDirectory);
function chooseView(view){state.view=view;sync();fit(directions[view]);viewMenu(false);}
// On a narrow scene the views fold into one menu.
function viewMenu(open){$('camera-views').toggleAttribute('data-open',open);$('view-menu').setAttribute('aria-expanded',String(open));}
$('view-menu').onclick=()=>viewMenu(!$('camera-views').hasAttribute('data-open'));
document.addEventListener('pointerdown',e=>{if($('camera-views').hasAttribute('data-open')&&!e.target.closest('.camera-widget'))viewMenu(false);});
$('camera-views').addEventListener('keydown',e=>{if(e.key==='Escape'&&$('camera-views').hasAttribute('data-open')){e.preventDefault();e.stopPropagation();viewMenu(false);$('view-menu').focus();}});
for(const button of document.querySelectorAll('[data-view]'))button.onclick=()=>chooseView(button.dataset.view);
$('explode').addEventListener('input',e=>{state.explode=Number(e.target.value)/100;sync();});
$('reset').onclick=()=>{state.view='iso';sync();fit(directions.iso);$('view-feedback').textContent=t('feedback.reset');};
$('fit').onclick=()=>{fit();$('view-feedback').textContent=t(objects.some(o=>o.visible)?'feedback.fit':'feedback.empty');};
$('inside').onclick=()=>{reset();for(const k of ['base','plate','lid','keycaps','switches','fasteners'])state.layers[k]=false;sync();fit();};
$('stack').onclick=()=>{reset();state.explode=.55;for(const k of groups)state.layers[k]=['battery','mcu','display','connectors'].includes(k);sync();fit();};
$('credits').onclick=()=>{$('licenses').showModal();$('licenses').querySelector('.dialog-body').scrollTop=0;};
$('close-credits').onclick=()=>$('licenses').close();$('licenses').addEventListener('close',()=>$('credits').focus({preventScroll:true}));
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();$('error').hidden=false;$('error').textContent=t('msg.contextLost');});
let downloadSelection='';
function downloadKey(){return JSON.stringify([configuration,printSelection()]);}
function resetPrintStatus(){
 if(downloadSelection&&downloadSelection!==downloadKey()){
  downloadSelection='';say('print-status','kit.status');
 }
}
function printSelection(){
 const active=id=>$(id).querySelector('[aria-pressed=true]').dataset.value;
 return {half:active('print-half'),scope:active('print-scope')};
}
const printInventory=__FLAN_PRINT_INVENTORY__;
function printUses(config){
 const {half,scope}=printSelection(),parts=selectedParts(config,printInventory[config.variant],half,scope);
 const keys=scope!=='shells'?keycapPlan(config,catalog,family[config.variant].added||[],half).keys:[];
 return printSpoolUses(config,parts,keys);
}
const platePreview=createPlatePreview({$,getConfig:()=>configuration,selection:printSelection,
 loadShapes:printLoader(data.plateShapes,$('plate-shapes-data'),undefined,'plate preview'),
 entriesFor:(c,half,scope,atlas)=>{
  const source=printInventory[c.variant],registry=c.fasteners?{...source,assets:{...source.assets,...atlas.screws[c.fasteners]}}:source;
  return {parts:selectedParts(c,registry,half,scope),groups:scope==='shells'?[]:keycapPlan(c,catalog,family[c.variant].added||[],half).groups};
 },
 setSplit:split=>{
  const next=copy(configuration);next.print_setup=setupOf(next);
  if(split)next.print_setup.split_keycaps=true;else delete next.print_setup.split_keycaps;
  applyConfiguration(next);
 }
});
const quickPrint=createQuickPrint({$,getUses:()=>printUses(configuration),onOpen:()=>platePreview.sync()});
for(const id of ['print-half','print-scope'])for(const button of $(id).children)button.onclick=()=>{
 for(const option of $(id).children)option.setAttribute('aria-pressed',String(option===button));
 buildGuide.update(configuration);appearance?.sync();quickPrint.sync();platePreview.sync();resetPrintStatus();
};
// Printer, nozzle, method and bed are segmented buttons, like Halves and Include; a press saves the print setup.
for(const model of Object.keys(printerModels)){
 const b=document.createElement('button');b.type='button';b.dataset.value=model;b.textContent=model;b.title='Bambu Lab '+model;
 b.setAttribute('aria-label','Bambu Lab '+model);b.setAttribute('aria-pressed','false');$('print-printer').append(b);
}
const printChoice=id=>$(id).querySelector('[aria-pressed=true]')?.dataset.value;
const pressPrint=(id,value)=>{for(const b of $(id).children)b.setAttribute('aria-pressed',String(b.dataset.value===value));};
for(const id of ['print-method','print-printer','print-nozzle','print-bed'])$(id).onclick=event=>{
 const button=event.target.closest('button[data-value]');if(!button||button.getAttribute('aria-pressed')==='true')return;
 pressPrint(id,button.dataset.value);
 const next=copy(configuration),printer=printChoice('print-printer')||'',machine=printerFor(printer);
 const setup={...(next.print_setup?.split_keycaps?{split_keycaps:true}:{}),mode:printChoice('print-method'),bed:machine?.bed??Number(printChoice('print-bed'))};
 if(machine){
  const nozzle=printChoice('print-nozzle');
  Object.assign(setup,{printer,nozzle:Object.hasOwn(machine.nozzles,nozzle??'')?nozzle:'0.4'});
 }
 next.print_setup=setup;applyConfiguration(next);
};
const capLoads=new Map();
let offlineCaps;
async function keycapStl(id,signal){
 const variant=catalog.variants.find(v=>v.id===id);
 const embedded=$('offline-caps');
 if(!embedded.firstChild?.length){
  const asset=data.keycapAssets?.[id];
  if(signal||!asset)return buildFile(variant.path,__FLAN_BUILD_ASSETS__,signal);
  if(!capLoads.has(id))capLoads.set(id,printLoader(asset,{textContent:''},gunzip));
  return capLoads.get(id)();
 }
 offlineCaps??=JSON.parse(embedded.textContent);
 const bytes=await gunzip(decodeBytes(offlineCaps[id]));
 if(await sha256(bytes)!==variant.sha256)throw Error('File mismatch: '+variant.path);
 return bytes;
}
async function makePrintKit(selected,{half='both',scope='complete',projectOnly=false,signal,progress=()=>{}}={}){
 const variant=selected.variant;
 let registry;
 if(scope!=='caps'){
  await buildWait(loadVariant(variant),signal);signal?.throwIfAborted();
  const base=await buildWait(loadPrinting(),signal);
  registry=variant===baseVariant?base:{...base,assets:{...base.assets,...family[variant].printing},fasteners:family[variant].fasteners};
  if(selected.fasteners){
   await buildWait(loadFasteners(selected.fasteners),signal);signal?.throwIfAborted();const profile=fastenerProfiles[selected.fasteners];
   registry={...registry,assets:{...registry.assets,...profile.printing},joining:{...registry.joining,case:profile.joining_case,profile:profile.spec}};
  }
 }
 let keycaps=null;
 if(scope!=='shells'){
  const plan=keycapPlan(selected,catalog,variant===baseVariant?[]:family[variant].added||[],half),ids=[...new Set(plan.groups.map(g=>g.variant))];
  keycaps={plan,stl:Object.fromEntries(await Promise.all(ids.map(async id=>[id,await keycapStl(id,signal)])))};
 }
 signal?.throwIfAborted();
 return printKit(selected,registry,{half,scope,keycaps,projectOnly,title:family[variant].title+(selected.fasteners?'-'+selected.fasteners:''),progress:(i,n)=>{signal?.throwIfAborted();progress(i,n);}});
}
async function downloadPrint(projectOnly){
 const button=$(projectOnly?'print-project':'print-kit');
 printBusy=true;syncBuildAvailability();
 const key=downloadKey();
 try{
  const selected=copy(configuration),{half,scope}=printSelection();
  button.textContent=t('kit.loading');
  const result=await makePrintKit(selected,{half,scope,projectOnly,progress:(i,n)=>button.textContent=t('kit.preparing',{i,n})});
  const filename=projectOnly?result.filename:result.manifest.project.replace(/\.3mf$/,'.zip');
  const url=URL.createObjectURL(new Blob([result.bytes],{type:projectOnly?'model/3mf':'application/zip'}));
  const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  if(key===downloadKey()){downloadSelection=key;say('print-status',projectOnly?'kit.projectDone':'kit.archiveDone',{name:projectOnly?filename:result.manifest.project});}
 }catch(e){if(key===downloadKey()){downloadSelection=key;say('print-status','kit.failed',{error:e.message});}}
 finally{printBusy=false;syncBuildAvailability();button.textContent=t(projectOnly?'kit.project':'kit.download');}
}
$('print-project').onclick=()=>downloadPrint(true);
$('print-kit').onclick=()=>downloadPrint(false);
let buildController=null;
$('build-cancel').onclick=()=>buildController?.abort();
$('download-build').onclick=async()=>{
 if(buildBusy||printBusy)return;
 if(location.protocol==='file:'){
  const status=$('build-export-status');status.textContent=t('build.online');
  try{const a=document.createElement('a');a.href=await shareLink();a.textContent=t('build.openOnline');a.target='_blank';a.rel='noopener';status.append(' ',a);}catch{status.textContent=t('build.failed',{error:t('share.failed')});}
  return;
 }
 const selected=copy(configuration),button=$('download-build');
 // Capture documents synchronously with the configuration before any downloads begin.
 buildBusy=true;buildController=new AbortController();button.disabled=true;button.dataset.busy='true';$('build-cancel').hidden=false;syncBuildAvailability();
 try{
  const snapshot=buildGuide.capture({complete:true,bundled:true});
  const guide=await snapshot.guide;buildController.signal.throwIfAborted();
  const result=await completeBuild({configuration:selected,assets:__FLAN_BUILD_ASSETS__,editions:data.silkscreen.editions,catalog,signal:buildController.signal,
   print:(c,options)=>makePrintKit(c,options),guide,csv:snapshot.csv,
   progress:(phase,i,n)=>{$('build-export-status').textContent=t('build.progress.'+phase,{i:i||0,n:n||0});}});
  const url=URL.createObjectURL(new Blob([result.bytes],{type:'application/zip'})),a=document.createElement('a');a.href=url;a.download=family[selected.variant].title+(selected.fasteners?'-'+selected.fasteners:'')+'-complete-build.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  $('build-export-status').textContent=t('build.ready',{name:family[selected.variant].title});
 }catch(e){const cancelled=buildController.signal.aborted;buildController.abort();$('build-export-status').textContent=t(cancelled?'build.cancelled':'build.failed',{error:e.message});}
 finally{buildBusy=false;buildController=null;button.disabled=false;delete button.dataset.busy;$('build-cancel').hidden=true;syncBuildAvailability();}
};

$('glb').onclick=async()=>{
  const button=$('glb');glbBusy=true;button.disabled=true;setText(button,t('glb.preparing'));
  try{
    if(shownVariant(configuration)!==configuration.variant)throw Error(t('size.resources',{name:family[configuration.variant]?.title}));
    if(awaitedMeshes)throw Error(t('meshes.loading'));
    const title=family[configuration.variant]?.title||'Flan36';
    const assembly=new THREE.Group();assembly.name=`${title} rev${data.revision} · nominal`;assembly.scale.setScalar(.001);
    for(const object of objects){if(object.userData.installed===false)continue;const clone=object.clone();studio?.plain(clone);for(const child of [...clone.children])if(child.userData.silkscreen)clone.remove(child);clone.visible=true;clone.position.fromArray(object.userData.base);assembly.add(clone);}
    assembly.userData={configuration:copy(configuration),units:'metres',source:'https://github.com/eduarbo/flan',limitations:data.limits,
      attribution:'Flan / Eduardo Ruiz, original PCBs, case and CAD design; inspired by Piantor by beekeeb, keeping its key positions and angles (GPL-3.0); KLP Lame keycaps by braindefender (CC-BY-SA-4.0), unchanged meshes, placed and coloured. Choc models by keyswitch-kicad-library contributors (MIT); reset and power switch geometry by KiCad (CC-BY-SA-4.0 with library exception).',
      licenses:['https://www.gnu.org/licenses/gpl-3.0.html','https://creativecommons.org/licenses/by-sa/4.0/'],
      component_sources:'https://github.com/eduarbo/flan/blob/main/components/sources.json',
      component_licenses:'https://github.com/eduarbo/flan/blob/main/components/README.md',
      keycap_source:'https://github.com/braindefender/KLP-Lame-Keycaps/tree/4a67a824232d3054c61599ea047c56a340faaba2'};
    const buffer=await new GLTFExporter().parseAsync(assembly,{binary:true,onlyVisible:true});
    const url=URL.createObjectURL(new Blob([buffer],{type:'model/gltf-binary'}));const link=document.createElement('a');
    link.href=url;link.download=`${title}-rev${data.revision}-assembled.glb`;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
    setText(button,t('glb.done'));
  }catch(error){setText(button,t('glb.failed'));console.error(error);}
  finally{glbBusy=false;syncBuildAvailability();}
};
const saveWarnings=new Map();
function storageNotice(text,error,scope){
  if(error)saveWarnings.set(scope,text);else saveWarnings.delete(scope);
  $('save-warning').hidden=saveWarnings.size===0;
  $('recovery-warning').hidden=saveWarnings.size===0;
  $('recovery-warning').textContent=[...saveWarnings.values()].join(' ');
  if(scope==='configuration')saveState(error?'':'save.done',error?'error':'saved');
  message(text,error,'storage');
}
// The top bar's quiet save state; a failure shows the Not saved button instead.
let saveLabel='';
function saveState(key,state){saveLabel=key;$('save-state').textContent=key?t(key):'';$('save-state').dataset.state=state;}
$('save-warning').onclick=()=>{
  openPanel('files',$('save-warning'));
  refreshRecovery();
  const recovery=$('recovery'),summary=recovery.querySelector('summary');
  recovery.open=true;
  summary.focus({preventScroll:true});
  summary.scrollIntoView({block:'start'});
};
const message=(text,error=false,source='')=>{
  const status=$('config-status');
  status.dataset.source=source;
  status.dataset.error=String(error);
  status.textContent=text;
};
// Status lines that stay in view are redrawn in a new language; a null key shows plain text.
const said=new Map();
function say(id,key,vars){if(key)said.set(id,[key,vars]);else said.delete(id);$(id).textContent=key?t(key,vars):vars||'';}
const history=createHistory(configuration);
let meshWork=Promise.resolve();   // settles when no mesh a design asked for is still being fetched
// A mesh that does not arrive (a dropped connection, a file a newer deploy replaced) is asked for again after
// 4, 15 and 60 seconds and when the connection returns; choosing the option again also retries. Meanwhile the
// part keeps its earlier mesh, the status says so and exports wait.
let meshFailure=false,meshTries=0,meshTimer=0;
function retryMeshes(){clearTimeout(meshTimer);if(!awaitedMeshes)return;try{applyConfiguration(copy(configuration),{record:false,persist:false});}catch(error){message(error.message,true);}}
function meshesFailed(error){
  message(error.message,true);meshFailure=true;syncBuildAvailability();
  clearTimeout(meshTimer);if(meshTries<3)meshTimer=setTimeout(retryMeshes,[4000,15000,60000][meshTries++]);
}
addEventListener('online',()=>{if(awaitedMeshes&&meshFailure){meshTries=0;retryMeshes();}});
let gesture=null;
document.addEventListener('pointerdown',e=>{if(e.target.type!=='color'){gesture=null;history.endGesture();}},true);
document.addEventListener('input',e=>{if(e.target.type==='color'||e.target.classList.contains('hex-input'))gesture=e.target;},true);
document.addEventListener('change',()=>queueMicrotask(()=>{gesture=null;history.endGesture();}),true);
function applyConfiguration(next,{record=true,persist=true,fetch=true}={}){
  const result=check(next,catalog);if(result.errors.length)throw Error(result.errors[0]);
  next=normalize(next,catalog);
  // Resolve every resource before touching any live object, including both wires.
  const hardware=shownFasteners(next),swapped=name=>hardware?fastenerProfiles[hardware].printing[name]?.path:undefined;
  // A part whose mesh is still on its way stays as it is; the design is applied again when the mesh arrives.
  const wanted=new Set(),here=id=>meshStore.has(id)||!meshStore.known(id)||(wanted.add(id),false);
  const prepared=objects.map(o=>{
    const waiting={o,geometry:o.geometry,mat:o.material,rotation:o.rotation.y,userData:o.userData};
    const userData=copy(o.userData),{side,key,group}=userData;
    let geometry=o.geometry,mat=o.material,rotation=o.rotation.y;
    const dir=variantDir(shownVariant(next));
    if(userData.unloaded){delete userData.unloaded;delete userData.installed;}
    if(userData.variants)userData.installed=userData.variants.includes(shownVariant(next));
    // Parts of one case style only: the washers without Color rim.
    if(userData.case_styles){const cs=next.cases[side];let on=userData.variants?userData.variants.includes(shownVariant(next)):true;if(userData.case_styles)on=on&&userData.case_styles.includes(cs.style);userData.installed=on;}
    if(group==='base'||group==='plate'){const style=next.cases[side].style,path=swapped(`${side}-case-${style}-${group}`)||caseMesh(next,side,group,dir);if(!here(path))return waiting;geometry=geometryFor(path);mat=material(next.cases[side][group+'_color'],lookFor(next,side,next.cases[side][group+'_color'],group));userData.case_style=style;userData.mesh_source=path;}
    if(group==='lid')userData.installed=next.cases[side].cover;
    if(group==='keycaps'){
      const choice=next.keycaps[side][key],v=variants.get(choice.variant),k=catalog.layout[side].find(k=>k.ref===key);if(!here(v.path))return waiting;
      mat=material(choice.color,lookFor(next,side,choice.color,key));userData.color=choice.color;geometry=geometryFor(v.path);rotation=THREE.MathUtils.degToRad(k.angle+choice.rotation_deg);userData.base[1]=v.seating_z_mm;
      userData.variant=v.id;userData.cap_rotation_deg=choice.rotation_deg;
    }
    if(group==='lid'&&userData.frame_style!==undefined){const f=next.frames[side],path=swapped(`${side}-frame-${frameTag(next,side)}`)||frameMesh(next,side);if(!here(path))return waiting;const looks=frameLooks(next,side),finish=frameFinish(f.style,side,f.color,f.accents,path,looks);geometry=finish.geometry;mat=setupOf(next).mode==='ams'?finish.material:material(f.color,looks.body);userData.frame_style=f.style;userData.frame_palette=finish.palette;userData.mesh_source=path||frameMesh(next,side);}
    if(group==='battery'){const path=batteryMesh(next,side);if(!here(path))return waiting;geometry=geometryFor(path);userData.battery_profile=next.batteries[side];}
    if(userData.part_id===`${side}-pcb`){const mask=pcbMask(next,side),path=`mechanical/${dir}/${side}-pcb.stl`;if(!here(path))return waiting;geometry=geometryFor(path);mat=material(data.silkscreen.masks.find(m=>m.id===mask).mask);userData.pcb_mask=mask;}
    if(Number.isInteger(userData.battery_lead_index)){const wire=leadWires(next,side).find(p=>p.index===userData.battery_lead_index);if(!here(wire.geometry))return waiting;geometry=geometryFor(wire.geometry);mat=material(wire.color);userData.battery_profile=next.batteries[side];}
    return {o,geometry,mat,rotation,userData};
  });
  const previous=configuration,before=awaitedMeshes,old=objects.map(o=>({o,geometry:o.geometry,mat:o.material,rotation:o.rotation.y,userData:o.userData}));
  const commit=items=>{for(const {o,geometry,mat,rotation,userData} of items){o.geometry=geometry;o.material=mat;o.rotation.y=rotation;o.userData=userData;}};
  try{commit(prepared);configuration=copy(next);awaitedMeshes=wanted.size;sync();syncConfigurationUI();}
  catch(error){commit(old);configuration=previous;awaitedMeshes=before;sync();throw error;}
  if(record)history.record(next,gesture);syncHistory();
  if(persist){message(t('msg.saving'));if(!saveWarnings.has('configuration'))saveState('save.saving','saving');store.save(configuration);}
  if(!wanted.size){meshFailure=false;meshTries=0;clearTimeout(meshTimer);}
  else if(fetch){
    meshFailure=false;syncBuildAvailability();
    meshWork=Promise.allSettled([meshWork,meshStore.ensure([...wanted]).then(()=>{retryMeshes();drawPictures();},meshesFailed)]);
  }
  // A design that names a variant or a screw profile not loaded yet (a loaded file, undo, a link) shows it once it arrives.
  if(next.fasteners&&!hardware)loadFasteners(next.fasteners).then(()=>{fastenerFailure=null;if(configuration.fasteners===next.fasteners)applyConfiguration(copy(configuration),{record:false,persist:false});}).catch(e=>{fastenerFailure=next.fasteners;message(e.message,true);syncConfigurationUI();});
  if(shownVariant(next)!==next.variant&&builtVariant(next.variant))loadVariant(next.variant).then(()=>{if(configuration.variant===next.variant){applyConfiguration(copy(configuration),{record:false,persist:false});fit();}}).catch(e=>message(e.message,true));
}
function syncHistory(){$('undo').disabled=!history.canUndo;$('redo').disabled=!history.canRedo;}
function travelHistory(direction){keycapColors?.cancelPending();gesture=null;const next=direction==='undo'?history.peekUndo():history.peekRedo();if(!next)return;try{applyConfiguration(next,{record:false});history[direction]();syncHistory();}catch(e){message(e.message,true);}}
$('undo').onclick=()=>travelHistory('undo');$('redo').onclick=()=>travelHistory('redo');
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable=true]')||!(e.ctrlKey||e.metaKey)||e.altKey)return;if(e.key.toLowerCase()==='z'){e.preventDefault();travelHistory(e.shiftKey?'redo':'undo');}});
let frameSide='both',caseSide='both',batterySide='both';
const preview=createPreviewRenderer(renderer,geometryFor);
// A card's picture is drawn from the parts themselves, so it waits for their meshes: a grid asks for them
// when it first comes into view, and the cards keep their names meanwhile.
const BLANK='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',pictures=[];
let live=false;   // the first frame is on screen
function picture(button,ids,image){pictures.push({button,ids,image,grid:null});}
function drawPictures(){
  const due=pictures.filter(p=>!p.drawn&&p.ids.every(id=>meshStore.has(id)));if(!due.length)return;
  preview.begin();for(const p of due){p.button.querySelector('img').src=p.image();p.drawn=true;}preview.end();
  if(live){resize();renderNow();}
}
const picturesSeen=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    picturesSeen.unobserve(entry.target);
    // a failed fetch is tried again a little later, while the grid is still in view
    meshStore.ensure(pictures.filter(p=>p.button.parentElement===entry.target).flatMap(p=>p.ids)).then(drawPictures,error=>{message(error.message,true);setTimeout(()=>picturesSeen.observe(entry.target),8000);});
  }
});
function card(id,label,src=BLANK){
  const button=document.createElement('button');button.type='button';button.className='preview-card';button.dataset.choice=id;button.setAttribute('aria-pressed','false');
  const img=document.createElement('img');img.src=src;img.alt='';img.width=220;img.height=220;const text=document.createElement('span');text.textContent=label;button.append(img,text);button.setAttribute('aria-label',label);return button;
}
// Keyboard size: Flan36 and every built variant; layout-only variants are listed but not offered.
for(const [id,v] of Object.entries(family)){
  const button=document.createElement('button');button.type='button';button.className='size-card';button.dataset.variant=id;button.setAttribute('aria-pressed','false');
  if(v.thumb||v.drawing){const img=document.createElement('img');img.src=v.thumb||v.drawing;img.alt='';img.width=192;img.height=132;button.append(img);}
  const title=document.createElement('strong');title.textContent=v.title.replace(/^Flan/,'');const meta=document.createElement('span');
  button.append(title,meta);button.disabled=!builtVariant(id);
  button.onclick=async()=>{
    if(configuration.variant===id&&shownVariant(configuration)===id)return;
    say('size-note','size.loading',{name:v.title});
    try{const c=copy(configuration),dropped=Boolean(c.fasteners)&&!fastenersFit(c.fasteners,id);c.variant=id;if(dropped)delete c.fasteners;applyConfiguration(c);fit();
      say('size-note',dropped?'size.noteScrews':null);}
    catch(e){say('size-note',null,e.message);}
  };
  $('size-grid').append(button);
}
function labelSizes(){
  for(const button of $('size-grid').children){
    const id=button.dataset.variant,v=family[id],meta=button.querySelector('span');meta.textContent=t('size.meta',{grid:v.grid,n:v.keys_total})+(builtVariant(id)?'':t('size.coming'));
    button.setAttribute('aria-label',`${v.title}: ${meta.textContent}`);button.title=builtVariant(id)?t('size.title',{name:v.title,grid:v.grid}):t('size.unbuilt',{name:v.title});
  }
}
labelSizes();onLanguage(labelSizes);
function frameTargets(){return frameSide==='both'?['left','right']:[frameSide];}
function setFrameSide(side){frameSide=side;syncConfigurationUI();}
function applyFrame(change){
  const cfg=copy(configuration);
  for(const side of frameTargets()){
    const frame=cfg.frames[side],base=cfg.cases[side];
    if(change.style&&!base.match_frame){
      const original=framePalette(frame.style),printed=printFrameColors(original);
      const matches=p=>frame.color.toLowerCase()===p.body.toLowerCase()&&Object.entries(frame.accents).every(([k,v])=>v.toLowerCase()===p[k].toLowerCase());
      if(matches(original)||matches(printed))applyFramePreset(cfg,side,change.style);
    }
    Object.assign(frame,change);
    if(base.match_frame){base.base_color=frame.color;if(base.style==='level')base.plate_color=frame.color;}
    if(change.style)base.cover=true;
  }
  try{
    applyConfiguration(cfg);
  }catch(e){message(e.message,true);}
}
function caseTargets(){return caseSide==='both'?['left','right']:[caseSide];}
for(const [id,spec] of Object.entries(catalog.case_styles)){
  const entries=['base','plate'].map(group=>({path:`mechanical/revI/left-case-${id}-${group}.stl`,material:material(spec[group+'_color'])}));
  // Every thumbnail uses that style's exported parts, with the same camera.
  const button=card(id,spec.label);button.dataset.case=id;picture(button,entries.map(e=>e.path),()=>preview.image(entries,[.15,.8,1],{width:360,height:250}));
  const img=button.querySelector('img');img.width=360;img.height=250;
  button.onclick=()=>{const cfg=copy(configuration);for(const side of caseTargets()){const cs=cfg.cases[side],old=catalog.case_styles[cs.style];if(!cs.match_frame&&cs.base_color===old.base_color&&cs.plate_color===old.plate_color){cs.base_color=spec.base_color;cs.plate_color=spec.plate_color;}cs.style=id;if(cs.match_frame&&id==='level')cs.plate_color=cfg.frames[side].color;}applyConfiguration(cfg);};
  $('case-grid').append(button);
}
// Case, frame and keycap names stay as the home page shows them; what describes them is translated.
function labelCases(){for(const button of $('case-grid').children)button.title=button.querySelector('img').alt=tOr('case.'+button.dataset.case,catalog.case_styles[button.dataset.case].description);}
labelCases();onLanguage(labelCases);
for(const button of $('case-target').children)button.onclick=()=>{caseSide=button.dataset.side;syncConfigurationUI();};
for(const id of Object.keys(catalog.frame_styles)){
  const button=card(id,catalog.frame_styles[id]);button.dataset.style=id;picture(button,[`mechanical/revI/left-frame-${id}.stl`],()=>preview.image([frameFinish(id,'left')],[0,1,.16],{width:220,height:360,up:[0,0,-1]}));
  const img=button.querySelector('img');img.width=220;img.height=360;
  button.onclick=()=>applyFrame({style:id});$('frame-grid').append(button);
}
for(const button of $('frame-target').children)button.onclick=()=>setFrameSide(button.dataset.side);
const swatchNames={'#304d4e':'teal','#ded8c6':'linen','#ad7656':'clay','#363b3b':'graphite'};
for(const color of Object.keys(swatchNames)){
  const button=document.createElement('button');button.type='button';button.dataset.color=color;button.setAttribute('aria-pressed','false');button.style.setProperty('--swatch',color);button.onclick=()=>applyFrame({color});$('swatches').append(button);
}
function labelFrames(){
  for(const button of $('frame-grid').children){const name=catalog.frame_styles[button.dataset.style];button.title=name;button.querySelector('img').alt=t('frame.alt',{name});}
  for(const button of $('swatches').children){const label=t('swatch.'+swatchNames[button.dataset.color]);button.title=label;button.setAttribute('aria-label',label);}
}
labelFrames();onLanguage(labelFrames);
const frameHex=enhanceColorInput($('frame-color'),()=>t('frame.color'),spool=>{
  applyConfiguration(assignThemeParts(configuration,frameTargets().map(side=>[side,'frame']),spool,{respectColorLink:true}));
},hex=>commonPartSpool(configuration,frameTargets().map(side=>[side,'frame']),hex));
$('frame-color').oninput=e=>applyConfiguration(setColor(configuration,frameTargets(),'frame','body',e.target.value));
$('theme-colors').onclick=()=>{
 const cfg=copy(configuration);
 for(const side of frameTargets()){
  applyFramePreset(cfg,side,cfg.frames[side].style);
  const base=cfg.cases[side];if(base.match_frame){base.base_color=cfg.frames[side].color;if(base.style==='level')base.plate_color=base.base_color;}
 }
 applyConfiguration(cfg);
};
for(const [id,label] of [['default','Original'],['normal-sculpted','Sculpted'],['saddle-sculpted','Saddle']]){
  // Show an actual front-to-back column at the shared stem seating datum.
  const entries=['K01','K11','K21'].map((key,i)=>{const choice=data.presets[id].keycaps.left[key],v=variants.get(choice.variant);return {path:v.path,rotation:choice.rotation_deg,position:[0,v.seating_z_mm,(i-1)*17],material:material('#d9d2c4')};});
  const button=card(id,label);button.dataset.preset=id;{const img=button.querySelector('img');img.width=300;img.height=150;}picture(button,entries.map(e=>e.path),()=>preview.image(entries,[-1,.35,.1],{width:300,height:150}));
  button.onclick=()=>{const cfg=copy(configuration);for(const [side,keys] of Object.entries(cfg.keycaps))for(const ref of Object.keys(keys))cfg.keycaps[side][ref]={...data.presets[id].keycaps[side][ref],color:keys[ref].color};try{applyConfiguration(cfg);}catch(e){message(e.message,true);}};$('key-presets').append(button);
}
for(const id of ['case-grid','frame-grid','key-presets'])picturesSeen.observe($(id));
// The build guide's part pictures are drawn when its list is first seen, not at start.
let partArt=null;const artWaiting=new Map();
const artSeen=new IntersectionObserver(entries=>{
  if(!entries.some(entry=>entry.isIntersecting))return;artSeen.disconnect();
  preview.begin();partArt=createPartIllustrations({preview,parts:data.parts,material});preview.end();if(live){resize();renderNow();}
  for(const [img,id] of artWaiting)if(img.isConnected)img.src=partArt[id];artWaiting.clear();
});
const partIllustrations={view:createBuildViews({objects,preview,settled,design:()=>configuration,restore:()=>{resize();renderNow();}}),show(img,id){if(partArt)img.src=partArt[id];else{img.src=BLANK;artWaiting.set(img,id);}}};
artSeen.observe($('build-shopping'));
artSeen.observe($('build-assembly'));
// Legacy files contain literal per-key choices, without preset provenance.
// Repair only on an explicit click, preserving custom variants and colors.
const rowRepair=document.createElement('button');rowRepair.id='fix-cap-rows';rowRepair.type='button';
rowRepair.className='secondary';$('key-presets').after(rowRepair);
function reversedTiltedRows(){return Object.entries(catalog.layout).flatMap(([side,keys])=>keys.filter(k=>{
  const choice=configuration.keycaps[side][k.ref];
  return /^choc_stem_(choc|mx)_size_(normal|saddle)_tilted$/.test(choice.variant)&&((k.row===0&&choice.rotation_deg===0)||(k.row===2&&choice.rotation_deg===180));
}).map(k=>[side,k.ref]));}
rowRepair.onclick=()=>{const cfg=copy(configuration);for(const [side,ref] of reversedTiltedRows())cfg.keycaps[side][ref].rotation_deg=(cfg.keycaps[side][ref].rotation_deg+180)%360;try{applyConfiguration(cfg);message(t('keys.fixed'));}catch(e){message(e.message,true);}};
for(const [id,spec] of Object.entries(catalog.battery_profiles)){const b=document.createElement('button');b.type='button';b.dataset.battery=id;b.textContent=spec.label;b.title=`${spec.width} × ${spec.length} × ${spec.height} mm`;b.onclick=()=>{const c=copy(configuration);for(const side of batterySide==='both'?['left','right']:[batterySide])c.batteries[side]=id;applyConfiguration(c);};$('battery-options').append(b);}
for(const b of $('battery-target').children)b.onclick=()=>{batterySide=b.dataset.side;syncConfigurationUI();};
for(const b of $('fastener-options').children)b.onclick=()=>{
  const id=b.dataset.value;
  // choosing again a profile whose files did not arrive retries the download without a new undo step
  if(id===configuration.fasteners&&!fastenerProfiles[id]?.loaded){fastenerFailure=null;applyConfiguration(copy(configuration),{record:false,persist:false});return;}
  const c=copy(configuration);if(id===defaultFasteners)delete c.fasteners;else c.fasteners=id;try{applyConfiguration(c);}catch(e){message(e.message,true);}
};
// Each half's back silkscreen comes from its matching committed Gerber
// packages; the online viewer downloads them the first time the underside is shown.
const silk=data.silkscreen,loadSilk=printLoader(silk.textures,$('silk-data'),undefined,'silk'),silkOverlays=[],silkTextures=new Map();
let silkImages=null,silkPending=null,pcbSide='both';
const pcbTargets=()=>pcbSide==='both'?['left','right']:[pcbSide];
for(const b of $('pcb-target').children)b.onclick=()=>{pcbSide=b.dataset.side;syncConfigurationUI();};
// The ink blends over the board but counts as opaque: three shows only opaque surfaces through a see-through base.
for(const o of objects){
  if(o.userData.part_id!==`${o.userData.side}-pcb`)continue;
  const [x0,y0,x1,y1]=silk.bounds[o.userData.side],plane=new THREE.PlaneGeometry(x1-x0,y1-y0);plane.rotateX(Math.PI/2);
  const overlay=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({color:'#e9e8e0',blending:THREE.CustomBlending,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));   // unlit: ink reads the same under the top-down lights
  overlay.position.set((x0+x1)/2,silk.bottom_mm-.02,(y0+y1)/2);overlay.visible=false;overlay.renderOrder=1;overlay.raycast=()=>{};overlay.userData={silkscreen:o.userData.side};
  o.add(overlay);silkOverlays.push(overlay);
}
// The board a texture belongs to: Flan36's from the scene, a variant's from its own payload.
const silkSource=()=>{const v=shownVariant(configuration);return v===baseVariant?{id:v,bounds:silk.bounds,images:silkImages}:{id:v,...(family[v].silk||{})};};
const overlayPlanes=new Map();
function fitOverlay(overlay,id,bounds){
  const key=id+'/'+overlay.userData.silkscreen,[x0,y0,x1,y1]=bounds[overlay.userData.silkscreen];
  if(!overlayPlanes.has(key)){const plane=new THREE.PlaneGeometry(x1-x0,y1-y0);plane.rotateX(Math.PI/2);overlayPlanes.set(key,plane);}
  overlay.geometry=overlayPlanes.get(key);overlay.position.x=(x0+x1)/2;overlay.position.z=(y0+y1)/2;
}
function silkTexture(edition,side){
  const src=silkSource(),key=src.id+'/'+edition+'/'+side;
  if(!silkTextures.has(key)){const t=new THREE.Texture(src.images[edition][side]);t.flipY=false;t.anisotropy=renderer.capabilities.getMaxAnisotropy();t.needsUpdate=true;silkTextures.set(key,t);}
  return silkTextures.get(key);
}
const maskSpec=side=>silk.masks.find(m=>m.id===pcbMask(configuration,side));
function showSilk(){
  if(!silkImages)return;
  const src=silkSource();
  for(const overlay of silkOverlays){
    if(!src.images){overlay.visible=false;continue;}          // a variant without edition textures shows its plain mask
    fitOverlay(overlay,src.id,src.bounds);
    overlay.material.alphaMap=silkTexture(pcbEdition(configuration,overlay.userData.silkscreen),overlay.userData.silkscreen);overlay.material.color.set(maskSpec(overlay.userData.silkscreen).silk);overlay.material.needsUpdate=true;overlay.visible=true;
  }
  render();
}
// Thumbnails are two-channel masks (red = board, green = ink), painted with the chosen colours.
const thumbImages=new Map();let paintedMask=null;
// Flan36's come in their own file, fetched when the PCB panel is first seen; a size's come with its package.
const loadThumbs=printLoader(silk.thumbnails,$('silkthumb-data'),undefined,'silk');let pcbSeen=false;
function thumbImage(id){const src=silkSource(),key=src.id+'/'+id;if(!thumbImages.has(key))thumbImages.set(key,(async()=>{const img=new Image();img.src=(src.thumbnails||await loadThumbs())[id];await img.decode();return img;})().catch(error=>{thumbImages.delete(key);throw error;}));return thumbImages.get(key);}
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
async function paintThumbs(){
  if(!pcbSeen)return;
  const source=silkSource(),specs=['right','left'].map(maskSpec),painted=source.id+'/'+specs.map(s=>s.id).join('/');if(paintedMask===painted)return;paintedMask=painted;
  const colors=specs.map(s=>[...rgb(s.mask),...rgb(s.silk)]),bounds=source.bounds||silk.bounds;
  // The generated thumbnails place right then left, with 3 mm margins and a 12 mm gap.
  const width=side=>bounds[side][2]-bounds[side][0],split=(3+width('right')+6)/(6+width('right')+12+width('left'));
  for(const button of $('pcb-grid').children){
    let src;try{src=await thumbImage(button.dataset.edition);}catch(error){if(paintedMask===painted){paintedMask=null;$('pcb-status').textContent=error.message;}return;}
    if(paintedMask!==painted)return;
    const c=document.createElement('canvas');c.width=src.naturalWidth;c.height=src.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0);
    const d=x.getImageData(0,0,c.width,c.height),p=d.data;
    for(let i=0;i<p.length;i+=4){const [mr,mg,mb,sr,sg,sb]=colors[(i/4)%c.width<c.width*split?0:1],board=p[i]/255,ink=p[i+1]/255;p[i]=mr+(sr-mr)*ink;p[i+1]=mg+(sg-mg)*ink;p[i+2]=mb+(sb-mb)*ink;p[i+3]=255*board;}
    x.putImageData(d,0,0);button.querySelector('img').src=c.toDataURL();
  }
}
function ensureSilk(){
  silkPending??=loadSilk().then(async textures=>{
    const images={};
    for(const [edition,halves] of Object.entries(textures)){images[edition]={};for(const [side,png] of Object.entries(halves))images[edition][side]=await createImageBitmap(new Blob([decodeBytes(png)],{type:'image/png'}));}
    silkImages=images;$('pcb-status').textContent='';showSilk();
  }).catch(error=>{silkPending=null;$('pcb-status').textContent=error.message;});
  return silkPending;
}
function showUnderside(){
  reset();for(const k of ['base','fasteners'])state.layers[k]=false;state.view='bottom';sync();fit(directions.bottom);ensureSilk();
}
$('build-focus-toggle').onclick=()=>{buildFocus=!buildFocus;layoutPanel();};
$('build-edit').onclick=()=>openPanel(activePanel,$('build-edit'));
function openThemeFilaments(opener){
 openPanel('themes',opener);
 const section=$('theme-filaments');section.open=true;
 section.querySelector('summary').focus({preventScroll:true});section.scrollIntoView({block:'start'});
}
const buildGuide=createBuildGuide({catalog,family,inventory:printInventory,getDesignLink:shareLink,illustrations:partIllustrations,
  editFilaments:openThemeFilaments});
$('pcb-order').onclick=()=>openBuildStep('build-boards',$('pcb-order'));
const raw=path=>'https://raw.githubusercontent.com/eduarbo/flan/main/'+path;
for(const edition of silk.editions){
  // the image is painted by paintThumbs() with the chosen mask colour
  const button=card(edition.id,edition.title);button.dataset.edition=edition.id;
  const img=button.querySelector('img');img.width=380;img.height=150;
  button.onclick=()=>{try{applyConfiguration(setPcbEdition(configuration,pcbTargets(),edition.id));}catch(e){message(e.message,true);return;}showUnderside();};
  $('pcb-grid').append(button);
}
$('pcb-underside').onclick=showUnderside;silkHook=ensureSilk;
for(const spec of silk.masks){
  const button=document.createElement('button');button.type='button';button.dataset.mask=spec.id;button.setAttribute('aria-pressed','false');button.style.setProperty('--swatch',spec.mask);
  button.onclick=()=>{try{applyConfiguration(setPcbMask(configuration,pcbTargets(),spec.id));}catch(e){message(e.message,true);return;}showUnderside();};
  $('pcb-masks').append(button);
}
// Edition and mask names: the patterns keep theirs; the signature edition and the colours are translated.
const editionName=edition=>tOr('edition.'+edition.id,edition.title),maskName=spec=>tOr('mask.'+spec.id,spec.label);
function labelPcb(){
  for(const button of $('pcb-grid').children){const edition=silk.editions.find(e=>e.id===button.dataset.edition),name=editionName(edition);
    button.querySelector('span').textContent=name;button.setAttribute('aria-label',name);button.title=button.querySelector('img').alt=tOr(`edition.${edition.id}.desc`,edition.description);}
  for(const button of $('pcb-masks').children){const name=maskName(silk.masks.find(m=>m.id===button.dataset.mask));button.title=name;button.setAttribute('aria-label',t('pcb.maskLabel',{Mask:name,mask:name.toLowerCase()}));}
  $('pcb-mask-note').textContent=t('pcb.maskNote',{fab:silk.masks_source.fab,date:silk.masks_source.checked});
}
labelPcb();onLanguage(labelPcb);
// the edition cards are painted once the PCB panel is first seen
new IntersectionObserver((entries,observer)=>{if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();pcbSeen=true;paintThumbs();}}).observe($('pcb-grid'));
function syncConfigurationUI(){
  syncBuildAvailability();
  const size=configuration.variant;$('size-current').textContent=family[size]?.title||'Flan36';
  for(const b of $('size-grid').children)b.setAttribute('aria-pressed',String(b.dataset.variant===size));
  const selectedEditions=Object.fromEntries(['left','right'].map(side=>[side,silk.editions.find(e=>e.id===pcbEdition(configuration,side))]));
  const editionSummary=selectedEditions.left.id===selectedEditions.right.id?editionName(selectedEditions.left):['left','right'].map(side=>t('side.'+side)+': '+editionName(selectedEditions[side])).join(' · ');
  $('pcb-current').textContent=editionSummary;
  for(const b of $('pcb-target').children)b.setAttribute('aria-pressed',String(b.dataset.side===pcbSide));
  const variant=configuration.variant,flan36=variant===baseVariant,editions=flan36||Object.values(selectedEditions).every(e=>Boolean(e.variants?.[variant]));
  for(const b of $('pcb-grid').children){b.setAttribute('aria-pressed',String(editions&&pcbTargets().every(side=>b.dataset.edition===selectedEditions[side].id)));b.disabled=!editions;}
  $('pcb-variant-note').hidden=editions;$('pcb-variant-note').textContent=editions?'':t('pcb.variant',{name:family[variant].title});
  if(!flan36)$('pcb-current').textContent=family[variant].title+' · '+(editions?editionSummary:t('pcb.signature'));
  const selectedMasks=Object.fromEntries(['left','right'].map(side=>[side,maskSpec(side)]));
  const maskSummary=selectedMasks.left.id===selectedMasks.right.id?maskName(selectedMasks.left):['left','right'].map(side=>t('side.'+side)+': '+maskName(selectedMasks[side])).join(' · ');
  $('pcb-mask-current').textContent=pcbSide==='both'?maskSummary:maskName(selectedMasks[pcbSide]);
  for(const b of $('pcb-masks').children)b.setAttribute('aria-pressed',String(pcbTargets().every(side=>b.dataset.mask===selectedMasks[side].id)));
  paintThumbs();
  $('pcb-downloads').replaceChildren(...['left','right'].map(side=>{const edition=selectedEditions[side],packages=flan36?edition.packages:edition.variants?.[variant]||family[variant].gerbers;const a=document.createElement('a');a.href=raw(packages[side]);const note=document.createElement('span');note.textContent=t('pcb.package',{edition:editionName(edition),mask:maskName(selectedMasks[side]).toLowerCase()});const title=document.createElement('strong');title.textContent=t('pcb.'+side);a.append(title,note);return a;}));
  // Build: the same Gerbers, and the parts and firmware of the chosen size
  const sizeInfo=family[variant]||{title:'Flan36',keys_total:36};
  $('about-key-count').textContent=sizeInfo.keys_total;$('about-keys').textContent=t('about.keys',{size:sizeInfo.title});
  $('design-name').placeholder=sizeInfo.title+'-config';
  const offline=document.querySelector('[data-t=offline]');offline.download=sizeInfo.title+(offlineCopy?'-revI.html':'-revI-offline.zip');
  $('build-parts').textContent=t('build.parts.text',{size:sizeInfo.title,keys:sizeInfo.keys_total});
  $('build-pcb').textContent=t('build.pcb.text',{size:sizeInfo.title,edition:editions?editionSummary:t('pcb.signature'),mask:maskSummary.toLowerCase()});
  $('build-pcb-downloads').replaceChildren(...[...$('pcb-downloads').children].map(a=>a.cloneNode(true)));
  const screws=fastenersOf(configuration),screwChoice=fastenersFit('common-m2',variant);
  for(const b of $('fastener-options').children){b.setAttribute('aria-pressed',String(b.dataset.value===screws));b.disabled=!fastenersFit(b.dataset.value,variant);}
  // The profile's receipt records how close a plate wall comes to a long screw's head; say so for the chosen cases.
  const gaps=['left','right'].flatMap(side=>Object.values(fastenerProfiles[screws]?.long_head_gap_mm?.[configuration.cases[side].style]||{})).filter(g=>g!==null),tight=gaps.length?Math.min(...gaps):Infinity;
  const failed=Boolean(configuration.fasteners)&&fastenerFailure===configuration.fasteners&&!fastenerProfiles[screws]?.loaded;
  $('fasteners-note').textContent=failed?t('msg.fasteners')+' '+t('fasteners.note.retry'):t(screwChoice?'fasteners.note.'+screws:'fasteners.note.size',{name:sizeInfo.title})+(tight<.3?' '+t('fasteners.note.tight',{gap:tight.toFixed(2)}):'');
  $('fasteners-note').dataset.error=String(failed);
  const setup=setupOf(configuration),machine=printerFor(setup.printer),nozzle=$('print-nozzle');
  $('print-bed-field').hidden=Boolean(machine);$('print-nozzle-field').hidden=!machine;
  if(nozzle.dataset.model!==(setup.printer||'')){
   nozzle.replaceChildren(...Object.keys(machine?.nozzles||{}).map(mm=>{const b=document.createElement('button');b.type='button';b.dataset.value=mm;b.textContent=mm+' mm';return b;}));
   nozzle.dataset.model=setup.printer||'';
  }
  pressPrint('print-method',setup.mode);pressPrint('print-bed',String(setup.bed));pressPrint('print-printer',setup.printer||'');pressPrint('print-nozzle',machine?setup.nozzle:'');
  $('print-profile-note').textContent=machine?t('print.profileNote',{process:machine.nozzles[setup.nozzle].process.split(' @')[0],bed:setup.bed+' × '+setup.bed}):t('print.genericNote');
  $('print-method-note').textContent=t('print.method.'+setup.mode);
  buildGuide.update(configuration);quickPrint.sync();platePreview.sync();resetPrintStatus();
  showSilk();
  for(const b of $('battery-target').children)b.setAttribute('aria-pressed',String(b.dataset.side===batterySide));
  const batteries=(batterySide==='both'?['left','right']:[batterySide]).map(side=>configuration.batteries[side]);
  $('battery-current').textContent=new Set(batteries).size===1?catalog.battery_profiles[batteries[0]].label:t('battery.mixed');
  const reversed=reversedTiltedRows();rowRepair.hidden=!reversed.length;rowRepair.textContent=t('keys.fix',{n:reversed.length});
  const cases=caseTargets().map(side=>configuration.cases[side]),caseStyles=new Set(cases.map(c=>c.style));
  $('case-current').textContent=caseStyles.size===1?catalog.case_styles[cases[0].style].label:t('case.mixed');
  for(const b of $('case-grid').children)b.setAttribute('aria-pressed',String(caseStyles.size===1&&caseStyles.has(b.dataset.case)));
  for(const b of $('case-target').children)b.setAttribute('aria-pressed',String(b.dataset.side===caseSide));
  for(const side of ['left','right'])$('install-frame-'+side).setAttribute('aria-pressed',String(configuration.cases[side].cover));
  if(detailRef)populatePartVisibility(detailRef);
  for(const b of document.querySelectorAll('[data-battery]'))b.setAttribute('aria-pressed',String(batteries.every(id=>id===b.dataset.battery)));
  const frames=frameTargets().map(side=>configuration.frames[side]),styles=new Set(frames.map(f=>f.style)),colors=new Set(frames.map(f=>f.color.toLowerCase()));
  for(const button of $('frame-target').children)button.setAttribute('aria-pressed',String(button.dataset.side===frameSide));
  for(const button of $('frame-grid').children)button.setAttribute('aria-pressed',String(styles.size===1&&styles.has(button.dataset.style)));
  $('frame-current').textContent=styles.size===1?catalog.frame_styles[frames[0].style]:t('frame.mixed');
  $('color-current').textContent=colors.size===1?[...colors][0]:t('frame.mixedColors');
  for(const button of $('swatches').children)button.setAttribute('aria-pressed',String(colors.size===1&&colors.has(button.dataset.color)));
  // The color input has no mixed state: its visible companion explicitly names it.
  $('frame-color').value=frames[0].color;$('frame-color').setAttribute('aria-label',t(colors.size===1?'frame.custom':'frame.customMixed'));
  frameHex.sync(frames.map(f=>f.color));
  appearance?.sync();keycapColors?.sync();
  for(const button of $('key-presets').children){const preset=data.presets[button.dataset.preset];const same=Object.entries(configuration.keycaps).every(([side,keys])=>Object.entries(keys).every(([ref,c])=>c.variant===preset.keycaps[side][ref].variant&&c.rotation_deg===preset.keycaps[side][ref].rotation_deg));button.setAttribute('aria-pressed',String(same));}
  $('keys-current').textContent=$('key-presets').querySelector('[aria-pressed=true]')?.getAttribute('aria-label')||t('keys.custom');
  $('size-layout').textContent=family[size]?.grid?' · '+family[size].grid:'';
  // the phone's tabs name each section's current choice
  for(const [tab,source,short] of [['size','size-current',t=>t.replace(/^Flan/,'')],['themes','theme-current',s=>s===t('themes.custom')?t('themes.customShort'):s],['cases','case-current'],['keycaps','keys-current'],['frames','frame-current'],['battery','battery-current',s=>s===t('battery.mixed')?t('mixed'):s.split(' · ').pop()],['pcb','pcb-current']])
    $('tab-'+tab).textContent=(short||(t=>t))($(source).textContent).replace(' / ',' /\n');
  paintPage();refreshShare();
}
// The page takes its colours from the keyboard, as the home page does: the named theme when the left half
// wears one, otherwise its own case and frame colours.
function paintPage(){
  const cs=configuration.cases.left,f=configuration.frames.left,lower=v=>v.toLowerCase(),accents=Object.fromEntries(['detail','accent','secondary'].map(k=>[k,lower(f.accents[k])]));
  const theme=printThemes.find(t=>t.base===lower(cs.base_color)&&t.frame.body===lower(f.color)&&['detail','accent','secondary'].every(k=>t.frame[k]===accents[k]))
    ||{base:lower(cs.base_color),plate:lower(cs.plate_color),frame:{body:lower(f.color),...accents}};
  const k=pageColours(theme);
  ground.material.color.set(k.scheme==='dark'?'#000000':k.ink);ground.material.opacity=k.scheme==='dark'?1:.85;explorer?.tint(k.accent);render();
}
function isSolo(ref){const installed=objects.filter(o=>o.userData.installed!==false);return installed.some(o=>matchesPart(o,ref))&&installed.every(o=>o.visible===Boolean(matchesPart(o,ref)));}
function refreshPartVisibility(){
  // A pressed Solo isolates; pressing it again brings the whole assembly back.
  const soloState=(b,solo,name)=>{b.setAttribute('aria-pressed',String(solo));b.setAttribute('aria-label',t('solo.label',{name}));b.title=t(solo?'solo.on':'solo.off',{name});};
  for(const b of document.querySelectorAll('[data-solo-group]')){const ref={group:b.dataset.soloGroup};b.disabled=!objects.some(o=>o.userData.installed!==false&&matchesPart(o,ref));soloState(b,isSolo(ref),groupName(ref.group));}
  for(const b of document.querySelectorAll('[data-solo-object]')){const o=objects[Number(b.dataset.soloObject)];b.disabled=o.userData.installed===false;soloState(b,isSolo({group:o.userData.group,objectIndex:o.userData.objectIndex}),b.dataset.name);}
  for(const input of document.querySelectorAll('[data-object-visibility]')){const o=objects[Number(input.dataset.objectVisibility)];input.checked=o.visible;input.disabled=o.userData.installed===false;input.parentElement.title=t(o.visible?'vis.hide':'vis.show',{name:input.dataset.name});}
  // The selected part as a whole: shown or hidden, Solo, All.
  if(detailRef){
    const installed=objects.filter(o=>o.userData.installed!==false),mine=installed.filter(o=>matchesPart(o,detailRef)),shown=mine.some(o=>o.visible);
    selectionVisible.checked=shown;selectionVisible.disabled=!mine.length;selectionVisibleLabel.textContent=t(shown?'sel.visible':'sel.hidden');
    selectionVisible.parentElement.title=t(shown?'sel.hide':'sel.show');
    $('selection-solo').disabled=!mine.length;$('selection-solo').setAttribute('aria-pressed',String(mine.length>0&&isSolo(detailRef)));
    $('selection-all').setAttribute('aria-pressed',String(state.half==='both'&&installed.every(o=>o.visible)));
  }
}
function populatePartVisibility(ref){
  const list=$('part-visibility-list');list.replaceChildren();const matching=objects.filter(o=>o.userData.group===ref.group&&(!ref.side||o.userData.side===ref.side)&&o.userData.installed!==false);
  $('individual-count').textContent=String(matching.length);
  for(const o of matching){
    const row=document.createElement('div');row.className='part-row individual-row';
    const input=document.createElement('input');input.type='checkbox';input.dataset.objectVisibility=String(o.userData.objectIndex);input.checked=o.visible;input.disabled=o.userData.installed===false;
    const text=document.createElement('button');text.type='button';text.className='part-label';
    text.dataset.selectObject=String(o.userData.objectIndex);text.disabled=o.userData.installed===false;
    if(o.userData.objectIndex===ref.objectIndex)text.setAttribute('aria-current','true');
    text.textContent=t('side.'+o.userData.side)+' · '+pieceName(o);
    input.dataset.name=text.textContent;input.setAttribute('aria-label',t('vis.show',{name:text.textContent}));const label=eyeToggle(input,t('vis.toggle',{name:text.textContent}));
    const current={group:o.userData.group,side:o.userData.side,key:o.userData.key,objectIndex:o.userData.objectIndex};
    text.onclick=()=>{
      explorer.select(current);
      const chosen=list.querySelector('[aria-current="true"]');
      chosen?.focus({preventScroll:true});chosen?.scrollIntoView({block:'nearest'});
    };
    input.onchange=()=>{if(input.checked){hiddenObjects.delete(o.userData.objectIndex);state.layers[o.userData.group]=true;if(state.half!==o.userData.side)state.half='both';}else hiddenObjects.add(o.userData.objectIndex);sync();};
    row.onpointerenter=e=>{if(e.pointerType!=='touch')explorer.highlight(current);};row.onpointerleave=()=>explorer.highlight(null);
    row.onfocusin=()=>explorer.highlight(current);row.onfocusout=e=>{if(!row.contains(e.relatedTarget))explorer.highlight(null);};
    const solo=document.createElement('button');solo.type='button';solo.className='part-solo';solo.textContent=t('solo');solo.dataset.soloObject=String(o.userData.objectIndex);solo.dataset.name=text.textContent;solo.disabled=o.userData.installed===false;solo.onclick=()=>toggleSolo(current);
    row.append(text,label,solo);list.append(row);
  }
  $('frame-install-options').hidden=ref.group!=='lid';
  refreshPartVisibility();
}
// Hide or show every piece of a selection without touching the rest of the assembly.
function setPartVisible(ref,show){
  for(const o of objects){
    if(!matchesPart(o,ref))continue;
    const g=o.userData.group;
    if(show){
      if(!state.layers[g]){for(const other of objects)if(other.userData.group===g&&!matchesPart(other,ref))hiddenObjects.add(other.userData.objectIndex);state.layers[g]=true;}
      hiddenObjects.delete(o.userData.objectIndex);if(state.half!=='both'&&state.half!==o.userData.side)state.half='both';
    }else hiddenObjects.add(o.userData.objectIndex);
  }
  sync();
}
const selectionVisible=document.createElement('input'),selectionVisibleLabel=document.createElement('span');
selectionVisible.type='checkbox';selectionVisible.id='selection-visible';selectionVisible.setAttribute('aria-label',t('sel.show'));selectionVisibleLabel.className='view-label';
{const eye=eyeToggle(selectionVisible,t('sel.hide'));eye.append(selectionVisibleLabel);$('selection-view').prepend(eye);}
selectionVisible.onchange=()=>{if(detailRef)setPartVisible(detailRef,selectionVisible.checked);};
$('selection-solo').onclick=()=>{if(detailRef)toggleSolo(detailRef);};
$('selection-all').onclick=showAll;
function showAll(){hiddenObjects.clear();state.half='both';state.explode=0;for(const key of groups)state.layers[key]=true;sync();fit();$('view-feedback').textContent=t('feedback.all');}
function toggleSolo(ref){
  if(isSolo(ref)){showAll();return;}
  hiddenObjects.clear();state.half='both';for(const key of groups)state.layers[key]=true;
  for(const o of objects)if(!matchesPart(o,ref))hiddenObjects.add(o.userData.objectIndex);
  sync();fit();$('view-feedback').textContent=t('feedback.solo');
}
$('show-all').onclick=showAll;
for(const side of ['left','right'])$('install-frame-'+side).onclick=()=>{const cfg=copy(configuration);cfg.cases[side].cover=!cfg.cases[side].cover;applyConfiguration(cfg);};
function describeSelection(ref){
  const key=objects[ref.objectIndex]?.userData.ref||ref.key;
  $('selection-meta').textContent=(ref.side?t('sel.half',{side:t('half.'+ref.side)}):t('sel.both'))+(key?' / '+keyPlace(key):'');
  // The plate note names the chosen size and the plate height of the chosen case (Color rim sits 0.1 mm higher).
  const size=family[configuration.variant]||{title:'Flan36',keys_total:36},heights=[...new Set((ref.side?[ref.side]:['left','right']).map(side=>
    (configuration.cases[side].style==='rim'?data.measurements.rim?.plate_top_mm:null)??data.measurements.plate_top_mm))];
  const info=partInfo(ref.group,{n:size.keys_total,size:size.title,h:heights.join(' / ')});
  $('selection-title').textContent=info.name;
  $('selection-info').textContent=info.info;
}
explorer=createExplorer({scene,camera,canvas,objects,requestRender:render,
  onSelect(ref){
    if(!detailRef){rememberPanelScroll();detailReturn={mode:activeMode,panel:activePanel,scroll:$('inspector').scrollTop,open:panelOpen,ratio:panelSizes.get(sizeKey())??defaultPanelRatio(),opener:document.activeElement};}
    detailRef=ref;
    describeSelection(ref);populatePartVisibility(ref);
    $('edit-selection').hidden=!editablePanel[ref.group];
    for(const button of document.querySelectorAll('.part-item'))button.setAttribute('aria-expanded',String(button.dataset.group===ref.group));
    if(portraitLayout.matches&&(panelSizes.get(sizeKey())??defaultPanelRatio())*panelBounds().total<=77)panelSizes.set(sizeKey(),.48);
    showWorkspace();setPanelOpen(true,{opener:panelOpen?undefined:canvas});$('inspector').scrollTop=0;$('panel-back').focus({preventScroll:true});
  },onClear(){if(detailRef)leaveDetail();for(const button of document.querySelectorAll('.part-item'))button.setAttribute('aria-expanded','false');}
});
$('load-trigger').onclick=()=>$('load-config').click();
function downloadJSON(){const url=URL.createObjectURL(new Blob([JSON.stringify(configuration,null,2)+'\n'],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download=($('design-name').value.trim().replace(/[^a-z0-9_-]+/gi,'-').slice(0,60)||$('design-name').placeholder)+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
$('save-config').onclick=downloadJSON;
$('load-config').onchange=async e=>{try{const f=e.target.files[0];if(f){if(f.size>100000)throw Error(t('msg.fileTooLarge'));const value=JSON.parse(await f.text()),migrated=retiredFrames(value,catalog).length,replacement=retiredReplacementNames(value,catalog);applyConfiguration(value);if(migrated){await store.idle();message(t('msg.retired',{names:replacement}));}}}catch(error){message(error.message,true);}finally{e.target.value='';}};
$('default-config').onclick=()=>applyConfiguration(defaultDesign());
$('load-saved').onclick=async()=>{try{keycapColors?.cancelPending();applyConfiguration(await store.load(),{persist:false});message(t('msg.loadedSaved'));}catch(e){message(e.message,true);}};
$('replace-saved').onclick=async()=>{try{await store.replace(configuration);refreshRecovery();}catch(e){message(e.message,true);}};
function refreshRecovery(){
 const list=$('recovery-list');list.replaceChildren();
 try{const keys=[savedKey,'filo36.configuration.v1','flan36.keycap-palettes.v1',...Object.keys(localStorage).filter(k=>k.startsWith(recoveryPrefix))];
  for(const key of keys){const raw=localStorage.getItem(key);if(raw===null)continue;let content=raw,label=t(key.includes('palette')?'recovery.palettes':'recovery.configuration');
   // a record keeps its English label as data; the list names it in the page's language
   if(key.startsWith(recoveryPrefix)){try{const v=JSON.parse(raw);content=v.raw;label=t(v.key.includes('palette')?'recovery.asPalettes':'recovery.asDesign',{label:tOr('draft.'+v.label,v.label)});}catch{label=t('recovery.unreadable');}}
   const b=document.createElement('button');b.textContent=t('recovery.download',{label});b.onclick=()=>{const url=URL.createObjectURL(new Blob([content],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=(family[configuration.variant]?.title||'Flan')+'-recovery.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);};list.append(b);
  }
 }catch{list.textContent=t('recovery.unavailable');}
}
window.addEventListener('storage',e=>{if(e.key===savedKey)message(t('msg.otherTab'),true);});
// Share: the short look when it says everything about this keyboard, otherwise the whole design, deflated.
function lookParams(c){
  const same=JSON.stringify(c),preset=Object.entries({original:'default',normal:'normal-sculpted',saddle:'saddle-sculpted'}).find(([,id])=>Object.entries(c.keycaps).every(([side,keys])=>Object.entries(keys).every(([ref,k])=>k.variant===data.presets[id].keycaps[side][ref].variant&&k.rotation_deg===data.presets[id].keycaps[side][ref].rotation_deg)));
  if(!preset||c.cases.left.style!==c.cases.right.style)return null;
  const frame=c.frames.left.style===c.frames.right.style?c.frames.left.style:c.frames.left.style+','+c.frames.right.style;
  for(const theme of printThemes.filter(t=>t.base===c.cases.left.base_color.toLowerCase()))for(const palette of ['','frame']){
    const q=new URLSearchParams({size:c.variant,theme:theme.id,case:c.cases.left.style,keys:preset[0],frame});if(palette)q.set('palette',palette);
    try{if(JSON.stringify(lookConfiguration(q))===same)return q;}catch{}
  }
  return null;
}
function shareLink(design=configuration){
  const base=location.protocol.startsWith('http')?location.origin+location.pathname:'https://flankbd.com/explore/';
  const look=lookParams(design);if(look)return base+'?'+look;
  return base+'?design='+base64url(deflateSync(new TextEncoder().encode(JSON.stringify(design))));
}
// Start after the incoming URL is restored, so saved data cannot race its decoding.
let liveURL;
function refreshShare(){liveURL?.schedule(configuration);}
async function copyLink(button){
  const link=await shareLink();$('share-link').value=link;
  try{await navigator.clipboard.writeText(link);say('share-status','files.copied');return true;}
  catch{if(activeMode!=='files'||!panelOpen)openPanel('files',button);$('share-link').focus();$('share-link').select();say('share-status','files.copyManual');return false;}
}
const recipeScene=new THREE.Scene();
windowLighting(renderer,recipeScene,true);
recipeScene.environment=scene.environment;
recipeScene.environmentIntensity=scene.environmentIntensity;
// Match the size and component cards using the installed meshes at their assembled positions.
const recipePreview={
 shape(side){
  if(awaitedMeshes||shownVariant(configuration)!==configuration.variant)return null;
  const installed=objects.filter(o=>o.userData.side===side&&o.userData.installed!==false);
  return [side,pcbMask(configuration,side),setupOf(configuration).mode,...installed.map(o=>[o.geometry.id,o.rotation.y,o.userData.base].join('/'))].join('|');
 },
 image(recipe,side){
  const next=applyTheme(configuration,recipe,[side]),frame=next.frames[side],entries=[];
  for(const object of objects){
   const part=object.userData;
   if(part.side!==side||part.installed===false)continue;
   let mat=object.material;
   if(part.group==='base'||part.group==='plate')mat=material(next.cases[side][part.group+'_color'],lookFor(next,side,next.cases[side][part.group+'_color'],part.group));
   else if(part.group==='keycaps')mat=material(next.keycaps[side][part.key].color,lookFor(next,side,next.keycaps[side][part.key].color,part.key));
   else if(part.frame_style!==undefined)mat=setupOf(next).mode==='ams'?frameFinish(frame.style,side,frame.color,frame.accents,part.mesh_source,frameLooks(next,side)).material:material(frame.color,lookFor(next,side,frame.color,'frame'));
   else if(!Array.isArray(mat))mat=mat.userData.plain||mat;
   entries.push({geometry:object.geometry,position:part.base,rotation:THREE.MathUtils.radToDeg(object.rotation.y),material:mat});
  }
  return preview.image(entries,directions.iso,{width:270,height:180,scene:recipeScene});
 },
 batch(draw){preview.begin();try{draw();}finally{preview.end();resize();renderNow();}}
};
appearance=createAppearance({$,get:()=>configuration,apply:applyConfiguration,targets:kind=>kind==='case'?caseTargets():frameTargets(),recipePreview,catalog,printUses,printSelection,catalogLabel:id=>family[id].title});
keycapColors=createKeycapColors({$,catalog,onTargets:ids=>{capTargets=ids;render();},get:()=>configuration,apply:applyConfiguration,message,storageNotice:(text,error)=>storageNotice(text,error,'palettes')});
applyConfiguration(configuration,{record:false,persist:false,fetch:!opening});
if(storageMessage)storageNotice(storageMessage,true,'configuration');else if(restored){message(t('msg.restored'));saveState('save.done','saved');}else{message(t('msg.local'));saveState('','');}
if(keycapColors.initialWarning)storageNotice(keycapColors.initialWarning,true,'palettes');
// A look from the home page opens as a new design: ?size=&theme=&case=&keys=&frame=left[,right]&palette=frame|theme[,…].
// Undo returns to the saved design; subsequent edits keep the address current.
function lookConfiguration(q){
  let c=normalize(catalog.default_configuration,catalog);const sides=['left','right'];
  const size=q.get('size')||c.variant;if(!variantIds.includes(size))throw Error(t('msg.size',{v:size}));c.variant=size;
  const preset={original:'default',normal:'normal-sculpted',saddle:'saddle-sculpted'}[q.get('keys')||'original'];if(!preset)throw Error(t('msg.keys',{v:q.get('keys')}));
  const style=q.get('case')||'rim';if(!catalog.case_styles[style])throw Error(t('msg.case',{v:style}));
  const themeId=q.get('theme')||homeDefaults.theme;
  const theme=printThemes.find(t=>t.id===themeId)||themeFromId(themeId);if(!theme)throw Error(t('msg.theme',{v:themeId}));
  const frames=(q.get('frame')||(catalog.frame_styles[theme.recommended_frame]?theme.recommended_frame:c.frames.left.style)).split(',');
  for(const [i,side] of sides.entries()){
    const frame=frames[i]||frames[0];if(!catalog.frame_styles[frame])throw Error(t('msg.frame',{v:frame}));
    for(const ref of Object.keys(c.keycaps[side]))c.keycaps[side][ref]={...data.presets[preset].keycaps[side][ref],color:c.keycaps[side][ref].color};
    c.cases[side].style=style;c.frames[side].style=frame;
  }
  c=applyTheme(c,theme,sides);
  const palette=(q.get('palette')||'').split(',');
  for(const [i,side] of sides.entries())if((palette[i]||palette[0])==='frame'){
    c.cases[side].match_frame=false;
    applyFramePreset(c,side,c.frames[side].style);
  }
  return c;
}
$('share').onclick=async()=>{if(await copyLink($('share'))){const b=$('share'),label=b.querySelector('span');b.dataset.copied='true';label.textContent=t('share.done');$('view-feedback').textContent=t('feedback.copied');setTimeout(()=>{b.dataset.copied='false';label.textContent=t('share');},2000);}};
$('share-copy').onclick=()=>copyLink($('share-copy'));
$('share-link').addEventListener('focus',e=>e.target.select());
if(opening){
  try{applyConfiguration(opening.configuration);message(t(opening.shared?(restored?'msg.sharedSaved':'msg.shared'):(restored?'msg.lookSaved':'msg.look')));}
  // the saved design was drawn without fetching: bring its meshes now
  catch(error){openingError=error;applyConfiguration(copy(configuration),{record:false,persist:false});}
}
if(openingError)message(t('msg.badLink',{error:openingError.message}),true);
liveURL=createDesignURL({keys:[...designKeys,'guideLook'],encode:shareLink,onLink:link=>{$('share-link').value=link;},onError:()=>message(t('files.linkError'),true)});
refreshShare();


// A new language redraws what the scripts wrote; translate() has already done the page's own text.
onLanguage(()=>{
  for(const name of ['themes','cases','keycaps','frames'])setTune(name,tunes.has(name));
  $('workspace-title').textContent=t(detailRef?'mode.detail':'mode.'+activeMode);saveState(saveLabel,$('save-state').dataset.state);
  selectionVisible.setAttribute('aria-label',t('sel.show'));selectionVisible.parentElement.title=t('sel.hide');
  layoutPanel();sync();syncConfigurationUI();
  if(detailRef){describeSelection(detailRef);populatePartVisibility(detailRef);}
  if(activeMode==='files'&&panelOpen)refreshRecovery();
  for(const [id,[key,vars]] of said)$(id).textContent=t(key,vars);
});

// The design opens beside the model, as the home page's rail does.
showWorkspace();setPanelOpen(true);resize();reset();
drawPictures();live=true;
function openLinkedSection(){
 if(location.hash==='#build-close-display'){openBuildStep('build-close');buildGuide.showDisplayStep();return;}
 const solder=location.hash.match(/^#build-solder-(d|k|sw1|sw2|j1|u1|j2)$/i);
 if(solder){openBuildStep('build-solder');buildGuide.showSolderStep(solder[1].toUpperCase());return;}
 if(location.hash==='#theme-filaments'){openThemeFilaments();return;}
 if(location.hash!=='#spool-themes'){openBuildStep(location.hash.slice(1));return;}
 openPanel('themes');revealPanel('themes');
 if($('owned-themes').hidden)$('my-spools').click();
}
openLinkedSection();
window.addEventListener('hashchange',openLinkedSection);
portraitLayout.addEventListener('change',()=>{showWorkspace();if(activeMode==='customize')revealPanel(activePanel);});
// ground(false) hides the contact shadow so checks and captures measure only the model.
// resolves once no mesh a design or a card asked for is still being fetched, and what arrived is drawn
async function settled(){do{await meshWork;await new Promise(requestAnimationFrame);}while(meshStore.busy());}
// The checks' handle: idle() and settled() wait for the parts still on their way.
if(new URLSearchParams(location.search).has('diagnostics'))window.flan36=Object.freeze({snapshot:()=>({configuration:copy(configuration),fasteners:{shown:shownFasteners(configuration)||defaultFasteners,failed:fastenerFailure,meshes:Object.fromEntries(objects.filter(o=>o.userData.mesh_source&&(o.userData.group==='plate'||o.userData.group==='lid')).map(o=>[o.userData.side+'-'+o.userData.group,{source:o.userData.mesh_source,triangles:(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3}]))},pcb:Object.fromEntries(objects.filter(o=>o.userData.part_id===o.userData.side+'-pcb').map(o=>[o.userData.side,{mask:o.userData.pcb_mask,color:o.material.color.getHexString()}])),silkscreen:Object.fromEntries(silkOverlays.map(o=>[o.userData.silkscreen,{visible:o.visible,ink:o.material.color.getHexString(),texture:[...silkTextures].find(([,texture])=>texture===o.material.alphaMap)?.[0]}])),view:copy(state),camera:{position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),target:controls.target.toArray(),zoom:camera.zoom,halfHeight},hidden:[...hiddenObjects],selected:copy(explorer.selected),visible:objects.filter(o=>o.visible).map(o=>o.userData.objectIndex),undo:history.canUndo,redo:history.canRedo}),idle:()=>Promise.all([store.idle(),keycapColors.idle(),settled()]),
  still:()=>{renderNow();return canvas.toDataURL('image/webp',.86);},   // the frame now on screen, for viewer/explore-still.cjs
  settled,meshes:()=>({awaited:awaitedMeshes,busy:meshStore.busy()}),ground:shown=>{ground.enabled=shown;sync();},
  // a close-up for viewer/capture-readme.cjs: the visible parts whose names contain `name`, seen from `direction`
  focus:(name,direction,zoom)=>{
    const box=new THREE.Box3();for(const o of objects)if(o.visible&&o.name.includes(name))box.expandByObject(o);
    if(box.isEmpty())return null;const center=box.getCenter(new THREE.Vector3());
    camera.position.copy(center).add(new THREE.Vector3(...direction).normalize().multiplyScalar(500));controls.target.copy(center);
    camera.zoom=zoom;camera.updateProjectionMatrix();controls.update();renderNow();return center.toArray();
  }});


}
start().catch(error=>{document.getElementById('loading').hidden=true;document.getElementById('error').hidden=false;if(!error.shown)document.getElementById('error').textContent=t('msg.start',{error:error.message});console.error(error);});
