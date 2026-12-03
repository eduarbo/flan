// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..'),out=path.join(root,'build/display-concepts/characters-r6');
const require=createRequire(path.join(root,'viewer/package.json')),{build}=require('esbuild');
const provenance=JSON.parse(fs.readFileSync(path.join(here,'vendor/provenance.json')));
for(const source of provenance)for(const f of source.files){const bytes=fs.readFileSync(path.join(here,'vendor',source.id,f.path));if(bytes.length!==f.bytes||crypto.createHash('sha256').update(bytes).digest('hex')!==f.sha256)throw Error('Upstream source changed: '+f.path);}
fs.mkdirSync(out,{recursive:true});fs.cpSync(path.join(here,'vendor'),path.join(out,'vendor'),{recursive:true});
for(const name of ['index.html','style.css','NOTICE.md'])fs.copyFileSync(path.join(here,name),path.join(out,name));
fs.copyFileSync(path.join(root,'docs/assets/fonts/Fraunces-latin.woff2'),path.join(out,'Fraunces.woff2'));
const original=fs.readFileSync(path.join(here,'vendor/luna/luna.c'),'utf8'),luna={};
for(const pose of ['sit','walk','run','bark','sneak']){
 const body=original.match(new RegExp(`static const char PROGMEM ${pose}\\[2\\]\\[ANIM_SIZE\\] = ([\\s\\S]*?);`))?.[1];
 if(!body)throw Error('Missing Luna pose '+pose);const bytes=[...body.matchAll(/0x([0-9a-fA-F]{2})/g)].map(m=>parseInt(m[1],16));
 if(bytes.length!==192)throw Error('Luna pose length '+pose);luna[pose]=[bytes.slice(0,96),bytes.slice(96)];
}
fs.writeFileSync(path.join(out,'luna.json'),JSON.stringify(luna)+'\n');
await build({entryPoints:[path.join(here,'app.js')],bundle:true,format:'iife',target:'es2020',outfile:path.join(out,'app.js')});
const inputs=['app.js','render.js','style.css','index.html','build.mjs','export.cjs','NOTICE.md','vendor/provenance.json','../display-interfaces-r1/pixels.js','../display-interfaces-r2/motion.js'];
fs.writeFileSync(path.join(out,'inputs.json'),JSON.stringify({scope:'Animated visual character proposals; not firmware execution',upstream:provenance.map(({files,...p})=>p),inputs:Object.fromEntries(inputs.map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(path.join(here,p))).digest('hex')]))},null,2)+'\n');
console.log('Six characters: http://127.0.0.1:8767/characters-r6/');
