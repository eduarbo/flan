// SPDX-License-Identifier: GPL-3.0-or-later
// An isolated concept bundle; does not alter site assets or the firmware preview.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import crypto from 'node:crypto';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..');
const require=createRequire(path.join(root,'viewer/package.json')),{build}=require('esbuild');
const out=path.join(root,'build/display-concepts'),assets=path.join(out,'assets');
fs.mkdirSync(assets,{recursive:true});
const sourceAssets=path.join(root,'docs/assets'),files=fs.readdirSync(sourceAssets),packs={};
for(const name of ['common','flan36']){
 const matches=files.filter(x=>new RegExp(`^home-${name}-[a-f0-9]+\\.bin$`).test(x));
 if(matches.length!==1)throw Error('Ambiguous mesh pack: '+name);
 const file=matches[0];fs.copyFileSync(path.join(sourceAssets,file),path.join(assets,file));packs[name]='assets/'+file;
}
fs.copyFileSync(path.join(sourceAssets,'fonts/Fraunces-latin.woff2'),path.join(assets,'Fraunces.woff2'));
for(const file of ['index.html','style.css'])fs.copyFileSync(path.join(here,file),path.join(out,file));
const modelPath=path.join(root,'viewer/home/model.js'),source=fs.readFileSync(modelPath,'utf8'),anchor='    init,apply,resize,resetView,preview,load,quiet,';
if(source.split(anchor).length!==2)throw Error('Model API changed');
const adapter=`
    setDisplay(side,canvas){
      const mesh=objects.find(o=>o.userData.kind==='screen'&&o.userData.side===side);if(!mesh)return;
      let tex=mesh.material.map;if(tex.image!==canvas){tex.dispose();tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;mesh.material.map=tex;mesh.material.toneMapped=false;mesh.material.needsUpdate=true;}
      tex.needsUpdate=true;render();
    },
    topView(){zoom=1.15;camera.position.copy(controls.target).add(new THREE.Vector3(0,1,.001));camera.up.set(0,0,-1);frame();controls.update();render();},
`;
// Still captures can afford sharper software rendering than the animated homepage.
const adapted=source.replace(anchor,anchor+adapter).replace('antialias:!software','antialias:true')
 .replace('software?.75:1.75','1.75').replace('software?.6:1.5','1.5').replace('min:software?.5:.75','min:1.5');
await build({entryPoints:[path.join(here,'app.js')],bundle:true,format:'iife',target:'es2020',outfile:path.join(out,'app.js'),nodePaths:[path.join(root,'viewer/node_modules')],define:{__CONCEPT_PACKS__:JSON.stringify(packs)},plugins:[{name:'concept-textures',setup(b){b.onLoad({filter:/viewer\/home\/model\.js$/},()=>({contents:adapted,loader:'js',resolveDir:path.dirname(modelPath)}));}}]});
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
fs.writeFileSync(path.join(out,'inputs.json'),JSON.stringify({scope:'Visual mockups, not firmware renders',model:hash(modelPath),sources:Object.fromEntries(['pixels.js','app.js','style.css','index.html','build.mjs'].map(x=>[x,hash(path.join(here,x))])),assets:Object.fromEntries(fs.readdirSync(assets).map(x=>[x,hash(path.join(assets,x))]))},null,2)+'\n');
console.log('Concept gallery built: build/display-concepts/');
