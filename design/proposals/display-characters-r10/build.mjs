// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..'),prior=path.resolve(here,'../display-characters-r6'),out=path.join(root,'build/display-concepts/characters');
const previous=path.resolve(here,'../display-characters-r7'),previous8=path.resolve(here,'../display-characters-r8');
const previous9=path.resolve(here,'../display-characters-r9');
const require=createRequire(path.join(root,'viewer/package.json')),{build}=require('esbuild');
const art=JSON.parse(fs.readFileSync(path.join(here,'art/provenance.json'))),vendor=JSON.parse(fs.readFileSync(path.join(prior,'vendor/provenance.json')));
for(const file of art){const data=fs.readFileSync(path.join(here,'art',file.path));if(crypto.createHash('sha256').update(data).digest('hex')!==file.sha256)throw Error('Changed artwork '+file.id);}
for(const source of vendor)for(const file of source.files){const data=fs.readFileSync(path.join(prior,'vendor',source.id,file.path));if(crypto.createHash('sha256').update(data).digest('hex')!==file.sha256)throw Error('Changed upstream '+file.path);}
const previousArt=JSON.parse(fs.readFileSync(path.join(previous,'art/provenance.json')));
for(const file of previousArt){const data=fs.readFileSync(path.join(previous,'art',file.path));if(crypto.createHash('sha256').update(data).digest('hex')!==file.sha256)throw Error('Changed prior artwork '+file.id);}
const prior8Art=JSON.parse(fs.readFileSync(path.join(previous8,'art/provenance.json')));
for(const file of prior8Art){const data=fs.readFileSync(path.join(previous8,'art',file.path));if(crypto.createHash('sha256').update(data).digest('hex')!==file.sha256)throw Error('Changed accepted otter '+file.id);}
const prior9Art=JSON.parse(fs.readFileSync(path.join(previous9,'art/provenance.json')));
for(const file of prior9Art){const data=fs.readFileSync(path.join(previous9,'art',file.path));if(crypto.createHash('sha256').update(data).digest('hex')!==file.sha256)throw Error('Changed prior artwork '+file.id);}
fs.mkdirSync(out,{recursive:true});fs.cpSync(path.join(previous,'art'),path.join(out,'art'),{recursive:true});fs.cpSync(path.join(previous8,'art'),path.join(out,'art/r8'),{recursive:true});fs.cpSync(path.join(previous9,'art'),path.join(out,'art/r9'),{recursive:true});fs.cpSync(path.join(here,'art'),path.join(out,'art/r10'),{recursive:true});fs.cpSync(path.join(prior,'vendor'),path.join(out,'vendor'),{recursive:true});
for(const name of ['index.html','style.css','NOTICE.md'])fs.copyFileSync(path.join(here,name),path.join(out,name));
fs.copyFileSync(path.join(root,'docs/assets/fonts/Fraunces-latin.woff2'),path.join(out,'Fraunces.woff2'));
const original=fs.readFileSync(path.join(prior,'vendor/luna/luna.c'),'utf8'),luna={};for(const pose of ['sit','walk','run','bark','sneak']){
 const body=original.match(new RegExp(`static const char PROGMEM ${pose}\\[2\\]\\[ANIM_SIZE\\] = ([\\s\\S]*?);`))?.[1];if(!body)throw Error('Missing Luna pose');const bytes=[...body.matchAll(/0x([0-9a-fA-F]{2})/g)].map(m=>parseInt(m[1],16));if(bytes.length!==192)throw Error('Luna pose length');luna[pose]=[bytes.slice(0,96),bytes.slice(96)];
}fs.writeFileSync(path.join(out,'luna.json'),JSON.stringify(luna)+'\n');
await build({entryPoints:[path.join(here,'app.js')],bundle:true,format:'iife',target:'es2020',outfile:path.join(out,'app.js')});
const inputs=['../display-theme.js','app.js','render.js','aquatic-motion.js','sprites.js','style.css','index.html','build.mjs','export.cjs','NOTICE.md','art/provenance.json','art/prompts.json','art/gutter-correction.txt','../display-characters-r9/render.js','../display-characters-r9/art/provenance.json','../display-characters-r8/render.js','../display-characters-r8/art/provenance.json','../display-characters-r7/render.js','../display-characters-r7/art/provenance.json','../display-characters-r6/render.js','../display-characters-r6/vendor/provenance.json','../display-interfaces-r1/pixels.js','../display-interfaces-r2/motion.js'];
fs.writeFileSync(path.join(out,'inputs.json'),JSON.stringify({scope:'Twelve character concepts; generated and preserved art, not firmware execution',inputs:Object.fromEntries(inputs.map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(path.join(here,p))).digest('hex')]))},null,2)+'\n');
console.log('Twelve characters: http://127.0.0.1:8767/characters/');
