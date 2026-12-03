// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';import crypto from 'node:crypto';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..'),out=path.join(root,'build/display-concepts/motion');
const require=createRequire(path.join(root,'viewer/package.json')),{build}=require('esbuild');
fs.mkdirSync(out,{recursive:true});
for(const file of ['index.html','style.css'])fs.copyFileSync(path.join(here,file),path.join(out,file));
fs.copyFileSync(path.join(root,'docs/assets/fonts/Fraunces-latin.woff2'),path.join(out,'Fraunces.woff2'));
await build({entryPoints:[path.join(here,'app.js')],bundle:true,format:'iife',target:'es2020',outfile:path.join(out,'app.js')});
const sources=['motion.js','app.js','style.css','index.html','build.mjs','../display-interfaces-r1/pixels.js'];
fs.writeFileSync(path.join(out,'inputs.json'),JSON.stringify({scope:'Animated mockups; not firmware execution',sources:Object.fromEntries(sources.map(x=>[x,crypto.createHash('sha256').update(fs.readFileSync(path.join(here,x))).digest('hex')]))},null,2)+'\n');
console.log('Animated gallery built: http://127.0.0.1:8767/motion/');
