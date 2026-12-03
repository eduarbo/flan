// SPDX-License-Identifier: GPL-3.0-or-later
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';import crypto from 'node:crypto';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..'),previous=path.resolve(here,'../display-interfaces-r2'),out=path.join(root,'build/display-concepts/motion-04');
const require=createRequire(path.join(root,'viewer/package.json')),{build}=require('esbuild');
fs.mkdirSync(out,{recursive:true});
fs.copyFileSync(path.join(here,'index.html'),path.join(out,'index.html'));fs.copyFileSync(path.join(previous,'style.css'),path.join(out,'style.css'));
fs.copyFileSync(path.join(root,'docs/assets/fonts/Fraunces-latin.woff2'),path.join(out,'Fraunces.woff2'));
const app=fs.readFileSync(path.join(previous,'app.js'),'utf8')
 .replace("from './motion.js'","from '../display-interfaces-r4/motion.js'")
 .replace('0${i+1}','${String(i+13).padStart(2,\'0\')}')
 .replace("'0'+(i+1)","String(i+13).padStart(2,'0')")
 .replaceAll('flan / motion studies','flan / motion studies 04')
 .replace('Seis interfaces, en movimiento.','Un teclado con personajes.');
await build({stdin:{contents:app,resolveDir:previous,sourcefile:'round-04-app.js',loader:'js'},bundle:true,format:'iife',target:'es2020',outfile:path.join(out,'app.js')});
const sources=['motion.js','index.html','build.mjs','export.cjs','../display-interface-selection.json','../display-interfaces-r2/app.js','../display-interfaces-r2/style.css','../display-interfaces-r2/motion.js','../display-interfaces-r2/export.cjs','../display-interfaces-r3/motion.js','../display-interfaces-r1/pixels.js'];
fs.writeFileSync(path.join(out,'inputs.json'),JSON.stringify({scope:'Playful animated mockups and retained visual selection; not firmware execution',sources:Object.fromEntries(sources.map(x=>[x,crypto.createHash('sha256').update(fs.readFileSync(path.join(here,x))).digest('hex')]))},null,2)+'\n');
console.log('Historical round rebuilt. The twelve selected designs run as firmware in the Demo.');
