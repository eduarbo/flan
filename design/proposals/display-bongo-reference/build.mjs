// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..'),out=path.join(root,'build/display-concepts/bongo');
const require=createRequire(path.join(root,'viewer/package.json')),{build}=require('esbuild');
const vendor=path.join(here,'vendor/vostoklabs'),provenance=JSON.parse(fs.readFileSync(path.join(vendor,'provenance.json')));
for(const f of provenance.files){const bytes=fs.readFileSync(path.join(vendor,f.path));if(bytes.length!==f.bytes||crypto.createHash('sha256').update(bytes).digest('hex')!==f.sha256)throw Error('Upstream sprite changed: '+f.path);}
fs.mkdirSync(out,{recursive:true});
for(const name of ['index.html','style.css'])fs.copyFileSync(path.join(here,name),path.join(out,name));
fs.cpSync(path.join(here,'vendor'),path.join(out,'vendor'),{recursive:true});
fs.copyFileSync(path.join(root,'docs/assets/fonts/Fraunces-latin.woff2'),path.join(out,'Fraunces.woff2'));
await build({entryPoints:[path.join(here,'app.js')],bundle:true,format:'iife',target:'es2020',outfile:path.join(out,'app.js')});
const inputs=['../display-theme.js','app.js','render.js','style.css','index.html','build.mjs','export.cjs','vendor/vostoklabs/provenance.json','../display-interfaces-r1/pixels.js','../display-interfaces-r2/motion.js'];
fs.writeFileSync(path.join(out,'inputs.json'),JSON.stringify({scope:'Visual proposal using unmodified upstream sprites; not firmware execution',upstream:provenance.repository,commit:provenance.commit,inputs:Object.fromEntries(inputs.map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(path.join(here,p))).digest('hex')]))},null,2)+'\n');
console.log('Bongo Cat: http://127.0.0.1:8767/bongo/');
