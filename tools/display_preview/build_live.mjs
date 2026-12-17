// SPDX-License-Identifier: GPL-3.0-or-later
// Bundle the configurator and its simulator worker. docs/ is written only at publication.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..');
const require=createRequire(path.join(root,'viewer/package.json'));
const {build}=require('esbuild');
const out=path.join(root,'build/display-preview/live');
fs.mkdirSync(out,{recursive:true});
execFileSync('python3',[path.join(here,'export_keymap.py')],{stdio:'inherit'});
const keymap=JSON.parse(fs.readFileSync(path.join(out,'keymap.json'),'utf8'));
const profiles=JSON.parse(fs.readFileSync(path.join(out,'keymap-profiles.json'),'utf8'));
const sizes=JSON.parse(fs.readFileSync(path.join(out,'keymap-sizes.json'),'utf8'));
await build({entryPoints:[path.join(here,'live/configure.js')],bundle:true,format:'iife',target:'es2020',outdir:out,
  nodePaths:[path.join(root,'viewer/node_modules')],
  define:{__PREVIEW_KEYMAP__:JSON.stringify(keymap),__PREVIEW_PROFILES__:JSON.stringify(profiles),__PREVIEW_SIZES__:JSON.stringify(sizes)}});
// The colour mark goes inline, as in the explorer (viewer/build.mjs).
const mark=fs.readFileSync(path.join(root,'docs/branding/flan/flan-mark-color.svg'),'utf8').replace(/<\?xml[^>]*>|<title>[^<]*<\/title>|<style>[^<]*<\/style>/g,'')
  .replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/,'<svg class="mark" viewBox="$1" aria-hidden="true">').trim();
for(const page of ['index.html','demo.html']){
  const html=fs.readFileSync(path.join(here,'live',page),'utf8');
  if(html.split('<!--__MARK__-->').length!==2)throw Error('Missing mark placeholder: '+page);
  fs.writeFileSync(path.join(out,page),html.replace('<!--__MARK__-->',()=>mark));
}
await build({entryPoints:[path.join(here,'live/wasm-worker.js')],bundle:true,format:'esm',target:'es2020',outfile:path.join(out,'wasm-worker.js')});
console.log('Configurator bundled; site sources unchanged.');
