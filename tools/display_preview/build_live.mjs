// SPDX-License-Identifier: GPL-3.0-or-later
// Reuse the site's 3D renderer in an isolated local bundle, without writing viewer/.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {prepareReferenceArt} from './reference_art.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..');
const require=createRequire(path.join(root,'viewer/package.json'));
const {build}=require('esbuild');
const assetDir=path.join(root,'docs/assets'),out=path.join(root,'build/display-preview/live');
fs.mkdirSync(out,{recursive:true});
execFileSync('python3',[path.join(here,'export_keymap.py')],{stdio:'inherit'});
const characterDir=prepareReferenceArt(),companionAssets={'/luna.json':'luna.json'};
function collect(dir){for(const entry of fs.readdirSync(path.join(characterDir,dir),{withFileTypes:true})){
  const rel=path.posix.join(dir,entry.name);if(entry.isDirectory())collect(rel);
  else if(/\.(png|gif)$/.test(entry.name))companionAssets['/'+rel]=rel;
}}
collect('art');collect('vendor');
fs.writeFileSync(path.join(out,'companion-assets.json'),JSON.stringify(companionAssets,null,2)+'\n');
const keymap=JSON.parse(fs.readFileSync(path.join(out,'keymap.json'),'utf8'));
const profiles=JSON.parse(fs.readFileSync(path.join(out,'keymap-profiles.json'),'utf8'));
const sizes=JSON.parse(fs.readFileSync(path.join(out,'keymap-sizes.json'),'utf8'));
const files=fs.readdirSync(assetDir),assets={};
for(const kind of ['common','flan36']){
  const matches=files.filter(n=>new RegExp(`^home-${kind}-[a-f0-9]+\\.bin$`).test(n));
  if(matches.length!==1)throw Error('Ambiguous model pack '+kind);
  assets[kind]=matches[0];
}
const modelPath=path.join(root,'viewer/home/model.js');
const modelRef=process.argv.includes('--committed-model')?execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim():null;
const source=modelRef?execFileSync('git',['show',modelRef+':viewer/home/model.js'],{cwd:root,encoding:'utf8'}):fs.readFileSync(modelPath,'utf8');
const anchor='    init,apply,resize,resetView,preview,load,quiet,';
if(source.split(anchor).length!==2)throw Error('3D renderer API changed; review local adapter');
const adapter=`
    setDisplay(side,canvas){
      const mesh=objects.find(o=>o.userData.kind==='screen'&&o.userData.side===side);
      if(!mesh)return;
      let tex=mesh.material.map;
      if(tex.image!==canvas){tex.dispose();tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
        tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;mesh.material.map=tex;mesh.material.toneMapped=false;mesh.material.needsUpdate=true;}
      tex.needsUpdate=true;render();
    },
    topView(){zoom=1;camera.position.copy(controls.target).add(new THREE.Vector3(0,1,.001));camera.up.set(0,0,-1);frame();controls.update();render();},
    setKeys(keys){
      const pressed=new Set(keys.map(k=>k.side+':'+k.ref));
      for(const o of objects)if(o.userData.kind==='cap'){
        const on=pressed.has(o.userData.side+':'+o.userData.r),was=o.userData.previewPressed;o.userData.previewPressed=on;
        const mats=Array.isArray(o.material)?o.material:[o.material];
        for(const m of mats){
          if(on)m.color.set('#dc5b23');else if(was)m.color.set(capColor(state.theme.keycaps,common.layout[o.userData.side][o.userData.k]));
          m.emissive.set(on?'#ed6825':'#000000');m.emissiveIntensity=on?.25:0;
        }
      }
      render();
    },
    keyState(){return objects.filter(o=>o.visible&&o.userData.kind==='cap').map(o=>({side:o.userData.side,ref:o.userData.r,
      pressed:!!o.userData.previewPressed,depth:o.userData.previewDepth||0,y:o.position.y,baseY:o.userData.base[1]}));},
    displayState(screens){return objects.filter(o=>o.userData.kind==='screen').map(o=>({side:o.userData.side,visible:o.visible,
      matches:o.material.map.image===screens[o.userData.side],width:o.material.map.image.width,height:o.material.map.image.height}));},
`;
const place='o.userData.base[1]+o.userData.e*state.explode';
const tick='    let moving=false;';
if(source.split(place).length!==2||source.split(tick).length!==2)throw Error('3D animation hook changed');
const pressAnimation=`
    for(const o of objects)if(o.userData.kind==='cap'){
      const p=o.userData,target=p.previewPressed?1.2:0,current=p.previewDepth||0;
      if(Math.abs(target-current)>.002){p.previewDepth=current+(target-current)*Math.min(1,dt*35);moving=true;}
      else p.previewDepth=target;
      o.position.y=p.base[1]+p.e*state.explode-p.previewDepth;
    }
`;
const adapted=source.replace(anchor,anchor+adapter)
  .replace(place,place+'-(o.userData.previewDepth||0)').replace(tick,tick+pressAnimation);
// app.js is the Demo, configure.js the Firmware page; both carry the same keymap and simulator transport.
await build({entryPoints:[path.join(here,'live/app.js'),path.join(here,'live/configure.js')],bundle:true,format:'iife',target:'es2020',
  outdir:out,nodePaths:[path.join(root,'viewer/node_modules')],
  define:{__PREVIEW_PACKS__:JSON.stringify(Object.fromEntries(Object.entries(assets).map(([k,v])=>[k,'/assets/'+v]))),
    __PREVIEW_KEYMAP__:JSON.stringify(keymap),__PREVIEW_PROFILES__:JSON.stringify(profiles),__PREVIEW_SIZES__:JSON.stringify(sizes)},
  plugins:[{name:'local-display-texture',setup(b){b.onLoad({filter:/viewer\/home\/model\.js$/},()=>({
    contents:adapted,loader:'js',resolveDir:path.dirname(modelPath)}));}}]});
fs.writeFileSync(path.join(out,'assets.json'),JSON.stringify(assets,null,2)+'\n');
fs.writeFileSync(path.join(out,'inputs.json'),JSON.stringify({model:crypto.createHash('sha256').update(source).digest('hex'),modelRef,
  companions:JSON.parse(fs.readFileSync(path.join(characterDir,'inputs.json'))),
  companionAssets:Object.fromEntries(Object.values(companionAssets).map(n=>[n,crypto.createHash('sha256').update(fs.readFileSync(path.join(characterDir,n))).digest('hex')])),
  assets:Object.fromEntries(Object.values(assets).map(n=>[n,crypto.createHash('sha256').update(fs.readFileSync(path.join(assetDir,n))).digest('hex')]))},null,2)+'\n');
// The colour mark goes inline, as in the explorer (viewer/build.mjs).
const mark=fs.readFileSync(path.join(root,'docs/branding/flan/flan-mark-color.svg'),'utf8').replace(/<\?xml[^>]*>|<title>[^<]*<\/title>|<style>[^<]*<\/style>/g,'')
  .replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/,'<svg class="mark" viewBox="$1" aria-hidden="true">').trim();
for(const page of ['index.html','demo.html']){
  const html=fs.readFileSync(path.join(here,'live',page),'utf8');
  if(html.split('<!--__MARK__-->').length!==2)throw Error('Missing mark placeholder: '+page);
  fs.writeFileSync(path.join(out,page),html.replace('<!--__MARK__-->',()=>mark));
}
console.log('Firmware and Demo bundled; site sources unchanged.');
await build({entryPoints:[path.join(here,'live/wasm-worker.js')],bundle:true,format:'esm',target:'es2020',outfile:path.join(out,'wasm-worker.js')});
