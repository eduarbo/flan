// SPDX-License-Identifier: GPL-3.0-or-later
// The home page's live model: the viewer scene's own parts, welded, simplified within a stated error in mm,
// quantized and meshopt-encoded. One common pack (keycaps, switches, frames, electronics) and one pack per
// size (its cases and PCB). Also writes the home page itself to docs/index.html and its 3D engine beside the packs.
// Run from viewer/build.mjs, or alone: node viewer/home-build.mjs
import fs from 'node:fs';
import {printThemes} from './preset-filaments.js';
import {recipeId} from './pinned-themes.js';
import path from 'node:path';
import crypto from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {MeshoptSimplifier,MeshoptEncoder} from 'meshoptimizer';
import {CASES,KEYS,GROUPS,DEFAULT,TAB} from './home/options.js';
import {catalog as displayNames} from '../tools/display_preview/live/catalog.js';

const here=path.dirname(fileURLToPath(import.meta.url)),root=path.dirname(here);
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const SIZES=['flan36','flan42','flan46','flan54'],STYLES=['rim','solid','level'],BATTERY='adafruit-1570';
// Simplification error per part family, in mm: visible faces keep their silhouette at hero scale.
const ERROR={case:.03,pcb:.04,frame:.015,cap:.03,switch:.05,socket:.06,electronics:.06,lead:.1};
// Not shown on the home page: underside fasteners, magnets and diodes.
const SKIP=/Washer|screw|magnet|Foot|diodes|E-Switch/i;

const b64=s=>Buffer.from(s,'base64');
const f32=s=>{const b=b64(s);return new Float32Array(b.buffer,b.byteOffset,b.byteLength/4);};
const u32=s=>{const b=b64(s);return new Uint32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));};
// Binary STL in CAD axes -> viewer axes (x, z, -y), as viewer/app.js stlGeometry() does.
function stl(bytes){
  const n=bytes.readUInt32LE(80);if(bytes.length!==84+50*n)throw Error('Expected a binary STL.');
  const p=new Float32Array(n*9);
  for(let t=0;t<n;t++)for(let v=0;v<3;v++){const o=84+50*t+12+12*v,i=t*9+v*3;p[i]=bytes.readFloatLE(o);p[i+1]=bytes.readFloatLE(o+8);p[i+2]=-bytes.readFloatLE(o+4);}
  return {positions:p,indices:Uint32Array.from({length:n*3},(_,i)=>i),groups:null};
}
// Weld equal positions, simplify each material group (borders locked so groups still meet), then
// renumber vertices in first-use order.
// Unused duplicates would mark their twins as seams that never collapse, so compact before simplifying.
function compact(positions,indices){
  const order=new Map(),index=new Uint32Array(indices.length);
  for(let i=0;i<indices.length;i++){if(!order.has(indices[i]))order.set(indices[i],order.size);index[i]=order.get(indices[i]);}
  const pos=new Float32Array(order.size*3);for(const [old,n] of order)pos.set(positions.subarray(old*3,old*3+3),n*3);
  return [pos,index];
}
function simplify({positions:raw,indices:source,groups},error){
  const remap=MeshoptSimplifier.generatePositionRemap(raw,3),[positions,welded]=compact(raw,source.map(i=>remap[i])),indices=source;
  const ranges=groups?.length?groups.map(g=>[g.start,g.count,g.materialIndex]):[[0,welded.length,0]];
  const out=[],kept=[];let start=0;
  for(const [s,count,material] of ranges){
    const part=welded.slice(s,s+count);
    const [result]=MeshoptSimplifier.simplify(part,positions,3,0,error,['ErrorAbsolute',...(ranges.length>1?['LockBorder']:[])]);
    // never let a small part vanish
    const use=result.length>=3?result:part;
    out.push(use);kept.push([start,use.length,material]);start+=use.length;
  }
  const all=new Uint32Array(start);let o=0;for(const a of out){all.set(a,o);o+=a.length;}
  const [pos,index]=compact(positions,all);
  return {positions:pos,indices:index,groups:kept,source:indices.length/3};
}
// uint16 positions over the mesh's box (under 0.002 mm per step at keyboard size), meshopt codecs.
function encode(mesh,blob){
  const {positions,indices,groups}=mesh,n=positions.length/3,min=[0,1,2].map(a=>Infinity),max=[0,1,2].map(()=>-Infinity);
  for(let i=0;i<n;i++)for(let a=0;a<3;a++){const v=positions[i*3+a];if(v<min[a])min[a]=v;if(v>max[a])max[a]=v;}
  const q=new Uint16Array(n*4);
  for(let i=0;i<n;i++)for(let a=0;a<3;a++){const e=max[a]-min[a];q[i*4+a]=e?Math.round((positions[i*3+a]-min[a])/e*65535):0;}
  const vb=MeshoptEncoder.encodeVertexBufferLevel(new Uint8Array(q.buffer),n,8,2,0);
  const size=n<65536?2:4,idx=size===2?Uint16Array.from(indices):indices;
  const ib=MeshoptEncoder.encodeIndexBuffer(new Uint8Array(idx.buffer,idx.byteOffset,idx.byteLength),indices.length,size);
  return {b:[...min,...max],v:n,i:indices.length,s:size,vb:blob(vb),ib:blob(ib),g:groups.length>1?groups:undefined};
}
function container(header,parts){
  const json=Buffer.from(JSON.stringify(header)),length=Buffer.alloc(4);length.writeUInt32LE(json.length);
  return Buffer.concat([length,json,...parts]);
}
// Reuse a published pack with the same content: gzip bytes differ between zlib versions.
function publish(dir,prefix,raw){
  for(const f of fs.readdirSync(dir).filter(f=>f.startsWith(prefix+'-')&&f.endsWith('.bin'))){
    const bytes=fs.readFileSync(path.join(dir,f));
    if(bytes.readUInt32LE(bytes.length-4)===raw.length%2**32&&gunzipSync(bytes).equals(raw))return f;
  }
  const bytes=gzipSync(raw,{level:9}),name=`${prefix}-${crypto.createHash('sha256').update(bytes).digest('hex').slice(0,16)}.bin`;
  fs.writeFileSync(path.join(dir,name),bytes);return name;
}
function pack(){const parts=[];let offset=0;return {parts,blob(bytes){const at=[offset,bytes.length];parts.push(Buffer.from(bytes));offset+=bytes.length;return at;}};}

// The display designs the published configurator offers: those with native previews in docs/previews, in the
// firmware's index order. Spanish names come from the configurator's catalog; a design without an English name here
// stops the build. The default pair is what the firmware starts with (validation/screen-art.json).
const DISPLAY_EN={0:'Bongo Cat',1:'Ramiel',2:'Luna',3:'MAGI',4:'Bunny',5:'Life',6:'Ninja Frog',7:'Sonar',8:'Topography',9:'Between tides',10:'Aquarium',
  11:'Plasma',12:'Eyes',13:'Balance',14:'Heat map',15:'City',16:'3D',19:'Orbit',20:'Forest',21:'Express',22:'Abyss',23:'Otter',24:'Canals',
  25:'Paradise',26:'Snake',27:'Rebound',28:'Pong',29:'Alley',30:'Bike ride',31:'Mexican alley',32:'Fractals'};
export const DISPLAY_FEATURED=[0,1,10,16,24,25];
// The firmware worker the home shares with the configurator (configure/wasm-worker.js) and the configurator's own links
// take a design by its review ID, not by its firmware index; both come from the configurator's catalog.
async function reviewCatalog(){
  const {outputFiles:[out]}=await build({entryPoints:[path.join(root,'tools/display_preview/live/review-catalog.js')],bundle:true,write:false,format:'esm',platform:'node',logLevel:'silent'});
  return import('data:text/javascript;base64,'+Buffer.from(out.text).toString('base64'));
}
async function displayCatalog(){
  const previews=new Set(fs.readdirSync(path.join(root,'docs/previews'))),review=await reviewCatalog();
  const ids=displayNames.map((_,id)=>id).filter(id=>['left','right'].every(side=>['dark','light'].every(theme=>previews.has(`${id}-${side}-${theme}.png`))));
  for(const id of ids)if(!DISPLAY_EN[id])throw Error(`Display design ${id} (${displayNames[id]}) needs an English name in viewer/home-build.mjs`);
  const art=read('validation/screen-art.json').sides;
  for(const side of ['left','right'])if(art[side].design!==DEFAULT.display[side]||art[side].theme!==DEFAULT.polarity[side])
    throw Error('viewer/home/options.js DEFAULT.display or DEFAULT.polarity differs from validation/screen-art.json');
  for(const id of DISPLAY_FEATURED)if(!ids.includes(id))throw Error(`Featured display design ${id} is not published`);
  const designs=ids.map(id=>{
    const worker=review.reviewId(id);
    if(review.nativeId(worker)!==id||!review.available(worker))throw Error(`Display design ${id} (${displayNames[id]}) is not offered by the configurator`);
    return {id,worker,en:DISPLAY_EN[id],es:displayNames[id]};
  });
  return {designs,featured:DISPLAY_FEATURED};
}

export async function buildHome({scene=read('build/viewer-scene.json')}={}){
  await MeshoptSimplifier.ready;await MeshoptEncoder.ready;
  const geo=scene.geometries,catalog=scene.catalog,stats={};
  const fromScene=id=>{const g=geo[id];if(!g)throw Error('Geometry unavailable: '+id);return {positions:f32(g.positions),indices:u32(g.indices),groups:g.groups};};
  const add=(target,blob,id,source,error,family)=>{
    const m=simplify(source,error);target[id]=encode(m,blob);
    (stats[family]??={source:0,triangles:0}).source+=m.source;stats[family].triangles+=m.indices.length/3;
  };
  const assets=path.join(root,'docs/assets');fs.mkdirSync(assets,{recursive:true});
  // common: every part of the assembly except the cases and the PCB, with how to colour it
  const common=pack(),meshes={},parts=[];
  const variantById=new Map(catalog.variants.map(v=>[v.id,v]));
  const layout=Object.fromEntries(Object.entries(catalog.layout).map(([side,keys])=>[side,Object.fromEntries(keys.map(k=>[k.ref,{row:k.row,col:k.col,angle:k.angle}]))]));
  const presets={original:'default',normal:'normal-sculpted',saddle:'saddle-sculpted'},caps={};
  const choices=Object.fromEntries(Object.entries(presets).map(([id,file])=>[id,Object.fromEntries(['left','right'].map(side=>
    [side,Object.fromEntries(Object.entries(scene.presets[file].keycaps[side]).map(([ref,c])=>[ref,[c.variant,c.rotation_deg]]))]))]));
  for(const preset of Object.values(choices))for(const keys of Object.values(preset))for(const [variant] of Object.values(keys))
    if(!caps[variant]){const v=variantById.get(variant);add(meshes,common.blob,'cap:'+variant,fromScene(v.path),ERROR.cap,'keycaps');caps[variant]={mesh:'cap:'+variant,seat:v.seating_z_mm};}
  for(const side of ['left','right']){
    for(const style of Object.keys(catalog.frame_styles))for(const tag of [style,style+'-rim'])add(meshes,common.blob,`${side}-frame-${tag}`,fromScene(`mechanical/revI/${side}-frame-${tag}.stl`),ERROR.frame,'frames');
    add(meshes,common.blob,`${side}-battery`,fromScene(`mechanical/revI/${side}-battery-${BATTERY}.stl`),ERROR.electronics,'electronics');
  }
  for(const part of scene.parts){
    if(SKIP.test(part.name)||part.group==='fasteners')continue;
    const p={side:part.side,group:part.group,p:part.position,a:part.angle_deg,e:part.explode_mm};
    const ref=part.key_ref||part.name.match(/K\d\d/)?.[0];if(ref)p.r=ref;
    if(part.variants)p.v=part.variants;
    if(part.case_styles)p.cs=part.case_styles;                 // parts of some case styles only (the washers without Color rim)
    if(part.group==='base'||part.group==='plate')p.kind='case';
    else if(part.part_id===`${part.side}-pcb`)p.kind='pcb';
    else if(part.name.includes('Electronics cover'))p.kind='frame';
    else if(part.group==='keycaps'){p.kind='cap';p.k=part.template_ref||part.key_ref;}
    else if(part.group==='battery'){p.kind='battery';p.c=[part.color];}
    else if(part.primitive?.kind==='screen'){p.kind='screen';p.screen={size:part.primitive.size,image:part.primitive.image.startsWith('data:')?part.primitive.image:'data:image/png;base64,'+fs.readFileSync(path.join(root,part.primitive.image)).toString('base64')};}
    else if(part.primitive)continue;
    else{
      let id=part.geometry,colors=part.materials||[part.color];
      if(Number.isInteger(part.battery_lead_index)){const wire=scene.batteryLeadProfiles[`${part.side}-${BATTERY}`].find(w=>w.index===part.battery_lead_index);id=wire.geometry;colors=[wire.color];}
      const family=part.group==='switches'?'switch':/Hot-swap/.test(part.name)?'socket':Number.isInteger(part.battery_lead_index)?'lead':'electronics';
      if(!meshes[id])add(meshes,common.blob,id,fromScene(id),ERROR[family],{switch:'switches',socket:'sockets',lead:'electronics',electronics:'electronics'}[family]);
      p.kind='fixed';p.mesh=id;p.c=colors;
    }
    parts.push(p);
  }
  const header={schema:'flan-home-1',kind:'common',meshes,parts,caps,presets:choices,layout,masks:scene.silkscreen.masks.map(m=>[m.id,m.mask])};
  const files={common:publish(assets,'home-common',container(header,common.parts))};
  // one pack per size: its three case styles and both PCBs
  for(const size of SIZES){
    const v=scene.variants?.[size],sized=pack(),m={};
    const source=p=>{
      if(size==='flan36')return fromScene(`mechanical/revI/${p}.stl`);
      const printed=Object.values(v.printing).find(a=>a.path===`mechanical/${size}/${p}.stl`),stlB64=printed?.stl||v.meshes[`mechanical/${size}/${p}.stl`];
      if(!stlB64)throw Error(`${size}: ${p} unavailable`);return stl(b64(stlB64));
    };
    for(const side of ['left','right']){
      for(const style of STYLES)for(const group of ['base','plate'])add(m,sized.blob,`${side}-case-${style}-${group}`,source(`${side}-case-${style}-${group}`),ERROR.case,'cases');
      add(m,sized.blob,`${side}-pcb`,source(`${side}-pcb`),ERROR.pcb,'pcbs');
    }
    files[size]=publish(assets,'home-'+size,container({schema:'flan-home-1',kind:'size',id:size,meshes:m},sized.parts));
  }
  // only this build's packs are published; earlier ones stay in Git history
  const current=new Set(Object.values(files));
  for(const f of fs.readdirSync(assets))if(/^home-[a-z0-9]+-[0-9a-f]{16}\.bin$/.test(f)&&!current.has(f))fs.rmSync(path.join(assets,f));
  const bytes=Object.fromEntries(Object.entries(files).map(([k,f])=>[k,fs.statSync(path.join(assets,f)).size]));
  const page=await homePage({scene,files});
  const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
  const sources=['viewer/home-build.mjs','viewer/home/app.js','viewer/home/displays.js','tools/display_preview/live/catalog.js','tools/display_preview/live/review-catalog.js','design/proposals/panoramas-20261130/catalog.json','validation/screen-art.json','viewer/pinned-themes.js','viewer/pinned-themes.css','viewer/owned-themes.js','design/filament-ranges.json','viewer/home/options.js','viewer/design-url.js','viewer/home/model.js','tools/render_home_controller.py','viewer/studio.js','viewer/configurator/home.html','viewer/configurator/home.css','viewer/contact-light.js','viewer/home/creased.js','viewer/home/tokens.js','viewer/home/style.css','viewer/home/template.html',
    'design/themes.json','viewer/preset-filaments.js','viewer/filament-swatches.js','viewer/filament-finish.js','viewer/filament-material.js','design/preset-filaments.json','design/frame-finishes.json','design/variants.json','docs/branding/flan/flan-mark-color.svg','viewer/package-lock.json'].map(p=>({path:p,sha256:hash(p)}));
  const published=p=>({path:p,sha256:hash(p),bytes:fs.statSync(path.join(root,p)).size});
  const receipt={revision:scene.revision,page:{path:'docs/index.html',sha256:hash('docs/index.html'),bytes:page.bytes},
    engine:published(page.engine),controller:published('docs/assets/spec-nice-nano-v2.webp'),posters:page.posters.map(published),
    packs:Object.fromEntries(Object.entries(files).map(([k,f])=>[k,{path:'docs/assets/'+f,sha256:hash('docs/assets/'+f),bytes:bytes[k]}])),
    error_mm:ERROR,triangles:stats,omitted:'Fasteners, feet, the underside diodes and the reset switch; the battery is the default Adafruit 1570 profile.',
    method:'Equal positions welded; each material group simplified with meshoptimizer 1.2.0 within an absolute error (borders locked between groups); positions quantized to 16 bits over each mesh box; meshopt vertex and index codecs; gzip.',
    scene_sources:scene.sources,sources};
  fs.writeFileSync(path.join(root,`validation/rev${scene.revision}-home.json`),JSON.stringify(receipt,null,2)+'\n');
  return {files,bytes,stats,page};
}
// docs/index.html: the page's own script, the rail's data and the fonts, posters and 3D engine it references
async function homePage({scene,files}){
  const dir=path.join(here,'home'),assets=path.join(root,'docs/assets');
  fs.mkdirSync(path.join(assets,'fonts'),{recursive:true});
  for(const f of fs.readdirSync(path.join(dir,'fonts')))fs.copyFileSync(path.join(dir,'fonts',f),path.join(assets,'fonts',f));
  const posters=['home-poster.webp','home-poster-800.webp'];
  for(const f of [...posters,'home-og.png'])fs.copyFileSync(path.join(dir,f),path.join(assets,f));
  const ogBytes=fs.readFileSync(path.join(dir,'home-og.png')),ogName='home-og-'+crypto.createHash('sha256').update(ogBytes).digest('hex').slice(0,12)+'.png';
  fs.writeFileSync(path.join(assets,ogName),ogBytes);
  // Keep prior versioned cards available to already-cached social previews.
  // Inline the page controls. Load the separate 3D engine alongside the selected keyboard's meshes.
  const script=(entry,more={})=>build({entryPoints:[path.join(dir,entry)],bundle:true,write:false,minify:true,format:'iife',target:['es2020'],legalComments:'inline',...more}).then(b=>b.outputFiles[0].text);
  const engineNotices=['Three-MIT.txt','fflate-MIT.txt','meshoptimizer-MIT.txt'].map(file=>
    fs.readFileSync(path.join(root,'LICENSES',file),'utf8')).join('\n\n');
  const bundle=await script('app.js'),engine=await script('model.js',{
    globalName:'flanHomeEngine',banner:{js:'/*!\n'+engineNotices+'\n*/'}
  });
  const engineFile=`home-engine-${crypto.createHash('sha256').update(engine).digest('hex').slice(0,16)}.js`;
  fs.writeFileSync(path.join(assets,engineFile),engine);
  for(const f of fs.readdirSync(assets))if(/^home-engine-[0-9a-f]{16}\.js$/.test(f)&&f!==engineFile)fs.rmSync(path.join(assets,f));
  const themes=printThemes.map(theme=>{const {id,name,name_es,base,plate,frame,keycaps,recommended_frame}=theme;return {id,name,name_es,base,plate,frame,keycaps,recommended_frame,recipe:theme.roles&&recipeId(theme)};});
  const family=read('design/variants.json').variants;
  const data={packs:Object.fromEntries(Object.entries(files).map(([k,f])=>[k,'assets/'+f])),engine:'assets/'+engineFile,themes,
    sizes:SIZES.map(id=>({id,title:family[id].title,grid:family[id].grid_per_half,keys:family[id].keys_total})),
    frames:Object.entries(scene.catalog.frame_styles).map(([id,label])=>({id,label})),displays:await displayCatalog()};
  // Labels, values and notes in English and Spanish, shared with the language switcher.
  data.specs=[
    ['Frame height','Altura del marco','14.5–14.85 mm','Case base to frame top: 14.5 mm on Solid and Level, 14.85 mm on Color rim; without feet or keycaps.','De la base al techo del marco: 14.5 mm en Solid y Level, 14.85 mm en Color rim; sin patas ni keycaps.'],
    ['Layout','Distribución','18 × 17 mm','Choc v1 hot-swap switches, column stagger and three splayed thumb keys per half.','Interruptores Choc v1 intercambiables, columnas escalonadas y tres teclas de pulgar abiertas por mitad.'],
    ['Wireless','Inalámbrico','nice!nano v2','nRF52840 running ZMK: Bluetooth LE, five host profiles, USB-C.','nRF52840 con ZMK: Bluetooth LE, cinco perfiles de equipo, USB-C.'],
    ['Displays','Pantallas','2 × nice!view','Low-power memory LCD on each half, under the display frame.','LCD de memoria de bajo consumo en cada mitad, bajo el marco de pantalla.'],
    ['Sizes','Tamaños',['36–54 keys','36–54 teclas'],'36, 42, 46 or 54 keys: add the outer column, the number row or both. Same thumbs.','36, 42, 46 o 54 teclas: suma la columna exterior, la fila de números o ambas. Mismos pulgares.'],
    ['Battery','Batería','100 mAh','1S LiPo per half, under the controller.','LiPo 1S por mitad, bajo el controlador.'],
    ['Looks','Estilos',`${data.themes.length} · ${data.frames.length} · ${CASES.length}`,'Themes, display frames and case styles. Three KLP Lamé key shapes.','Temas, marcos de pantalla y estilos de caja. Tres formas de keycap KLP Lamé.'],
    ['Open hardware','Hardware abierto','GPLv3+','Editable KiCad and FreeCAD sources, Gerbers, STEP, STL and 3MF.','Fuentes editables de KiCad y FreeCAD, Gerbers, STEP, STL y 3MF.'],
  ];
  // the colour mark; its outline follows the page's theme here (style.css), not the system's
  const mark=fs.readFileSync(path.join(root,'docs/branding/flan/flan-mark-color.svg'),'utf8').replace(/<\?xml[^>]*>|<title>[^<]*<\/title>|<style>[^<]*<\/style>/g,'')
    .replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/,'<svg class="mark" viewBox="$1" aria-hidden="true">');
  // The rail as it opens, written into the page: its height is final at the first paint, so nothing below it
  // moves when the script starts (home/app.js gives these buttons their pictures and actions).
  const text=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const option=(kind,id,inner,pressed,label)=>`<button type="button" class="opt ${kind}" data-value="${text(id)}" aria-pressed="${pressed}"${label?` title="${text(label)}" aria-label="${text(label)}"`:''}><img alt="" width="1" height="1" decoding="async">${inner}</button>`;
  const displayName=id=>data.displays.designs.find(d=>d.id===id).en,displaysNow=DEFAULT.display.left===DEFAULT.display.right?displayName(DEFAULT.display.left):`${displayName(DEFAULT.display.left)} / ${displayName(DEFAULT.display.right)}`;
  const frameName=id=>data.frames.find(f=>f.id===id).label,framesNow=DEFAULT.frame.left===DEFAULT.frame.right?frameName(DEFAULT.frame.left):`${frameName(DEFAULT.frame.left)} / ${frameName(DEFAULT.frame.right)}`;
  const small={size:data.sizes.find(z=>z.id===DEFAULT.size).keys,theme:themes.find(th=>th.id===DEFAULT.theme).name,case:CASES.find(c=>c[0]===DEFAULT.case)[1],keys:KEYS.find(k=>k[0]===DEFAULT.keys)[1],frame:framesNow,display:displaysNow};
  const tabNames={size:'Size',theme:'Theme',case:'Case',keys:'Keycaps',frame:'Frame',display:'Display'};
  const rail={
    TABS:GROUPS.map(g=>`<button type="button" role="tab" data-tab="${g}" aria-selected="${g===TAB}">${tabNames[g]}<small>${String(small[g]).split(' / ').map(text).join(' /<br>')}</small></button>`).join(''),
    O_SIZE:data.sizes.map(z=>option('size',z.id,`<b>${text(z.keys)}</b>`,z.id===DEFAULT.size)).join(''),
    O_THEME:themes.map(th=>`<button type="button" title="${text(th.name)}" data-value="${text(th.id)}" aria-label="${text(th.name)}" aria-pressed="${th.id===DEFAULT.theme}" style="--a:${th.base};--b:${th.plate};--c:${th.frame.accent};--d:${th.frame.secondary}"><span>${text(th.name)}</span></button>`).join(''),
    O_CASE:CASES.map(([id,name])=>option('case',id,`<span>${text(name)}</span>`,id===DEFAULT.case)).join(''),
    O_KEYS:KEYS.map(([id,name])=>option('keys',id,`<span>${text(name)}</span>`,id===DEFAULT.keys)).join(''),
    O_FRAME:data.frames.map(f=>option('frame',f.id,'',f.id===DEFAULT.frame.left||f.id===DEFAULT.frame.right,f.label)).join(''),
    // each featured design as the pair the two displays show; home/app.js follows the chosen theme
    O_DISPLAY:data.displays.featured.map(id=>`<button type="button" class="opt display" data-value="${id}" aria-pressed="${id===DEFAULT.display.left||id===DEFAULT.display.right}" title="${text(displayName(id))}"><span class="pair">${
      ['left','right'].map(side=>`<img src="previews/${id}-${side}-${DEFAULT.polarity[side]}.png" width="68" height="160" alt="" loading="lazy">`).join('')}</span><span class="name">${text(displayName(id))}</span></button>`).join(''),
  };
  let template=fs.readFileSync(path.join(dir,'template.html'),'utf8');
  if(!template.includes(`<div class="grp active" data-group="${TAB}">`))throw Error('The template must open on the '+TAB+' group.');
  for(const [slot,markup] of Object.entries(rail)){if(!template.includes(`<!--__${slot}__-->`))throw Error('Rail slot missing: '+slot);template=template.replace(`<!--__${slot}__-->`,()=>markup);}
  // The displays and the firmware configurator (/configure/), the same section the local service shows (viewer/configurator)
  for(const anchor of ['<nav aria-label="Site">','<main>'])if(template.split(anchor).length!==2)throw Error('The template needs exactly one '+anchor);
  template=template.replace('<nav aria-label="Site">',()=>'<nav aria-label="Site"><a class="hide-sm" href="/configure/" data-firmware>Firmware</a>')
    .replace('<main>',()=>'<main>\n'+fs.readFileSync(path.join(dir,'../configurator/home.html'),'utf8'));
  const html=template
    .replaceAll('__THEME_COUNT__',String(themes.length)).replaceAll('__DISPLAY_COUNT__',String(data.displays.designs.length))
    .replace('/*__STYLE__*/',()=>['style.css','../pinned-themes.css','../configurator/home.css'].map(file=>fs.readFileSync(path.join(dir,file),'utf8')).join('\n'))
    .replaceAll('__OG_VERSION__',()=>crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,'home-og.png'))).digest('hex').slice(0,12))   // sharing services cache by address
    .replace('<!--__SPECS__-->',()=>data.specs.map(([label,,value,note])=>
      `<div class="spec"><span class="lab">${text(label)}</span><b>${text(Array.isArray(value)?value[0]:value)}</b><p>${text(note)}</p></div>`).join(''))
    .replace('<!--__MARK__-->',()=>mark.trim())
    .replace('/*__DATA__*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
    .replace('/*__APP__*/',()=>bundle.replaceAll('</script','<\\/script'));
  fs.writeFileSync(path.join(root,'docs/index.html'),html);
  return {bytes:Buffer.byteLength(html),script:bundle.length,engine:'docs/assets/'+engineFile,engineBytes:Buffer.byteLength(engine),posters:posters.map(f=>'docs/assets/'+f)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const result=await buildHome();
  console.log(JSON.stringify(result,null,1));
}
