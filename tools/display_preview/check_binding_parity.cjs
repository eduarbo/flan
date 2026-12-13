// SPDX-License-Identifier: GPL-3.0-or-later
// Keep visual overrides and generated firmware bindings in agreement.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),{buildSync}=require(path.join(root,'viewer/node_modules/esbuild'));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'flan-bindings-'));
try{
 const output=path.join(dir,'custom.cjs');buildSync({entryPoints:[path.join(__dirname,'live/customize.js')],bundle:true,platform:'node',outfile:output});const {customBinding,withLayers,layerNameWords,actions}=require(output);
 const cases=JSON.parse(execFileSync('python3',['-c',`import json,sys
sys.path.insert(0,'tools')
from firmware_customization import binding, GAME_CONTROLS
actions=[{'type':'key','key':'A','mods':9},{'type':'key','key':'EXCL','mods':8},{'type':'key','key':'C_PP','mods':0},{'type':'key','key':'RSHFT','mods':0},{'type':'modtap','key':'ESC','mod':'LCTRL'},{'type':'layer','layer':2,'mode':'hold'},{'type':'layer','layer':2,'mode':'toggle'},{'type':'none'},{'type':'trans'},{'type':'display','target':'left'},{'type':'display','target':'right'},{'type':'display','target':'both'},{'type':'poweroff'},{'type':'bootloader'},{'type':'bt','profile':4},{'type':'btclear'},{'type':'output','to':'usb'},{'type':'output','to':'ble'},{'type':'output','to':'toggle'},{'type':'capsword'},{'type':'sticky','mod':'LGUI'},{'type':'repeat'},{'type':'design','target':'left'},{'type':'design','target':'both'},{'type':'click','button':'left'},{'type':'click','button':'middle'},{'type':'pointer','dir':'up'},{'type':'pointer','dir':'right'},{'type':'scroll','dir':'down'},{'type':'scroll','dir':'left'},{'type':'toss'},{'type':'layertap','key':'SPACE','layer':2},{'type':'reset'},{'type':'modtap','key':'ENTER','mod':'RSHFT'},{'type':'modtap','key':'F16','mod':'RGUI'},{'type':'modtap','key':'ESC','mod':'SUPER'},{'type':'basetoggle'},{'type':'key','key':'PSCRN','mods':0},{'type':'key','key':'C_AC_DESKTOP_SHOW_ALL_WINDOWS','mods':0}]
actions += [{'type':'pmode'}]
actions += [{'type':'game','control':c} for c in GAME_CONTROLS]
print(json.dumps([{'profile':p,'action':a,'binding':binding(a,p)} for p in ['eduarbo','classic','colemak-dh'] for a in actions if p=='eduarbo' or (a['type']!='basetoggle' and a.get('mod')!='SUPER')]))`],{cwd:root,encoding:'utf8'}));
 for(const c of cases)assert.deepEqual(customBinding(c.action,c.profile),c.binding);
 // Layers kept, moved, added and removed: the same layers, keys and names on both sides.
 const shapes=JSON.parse(execFileSync('python3',['-c',`import json,sys,copy
sys.path.insert(0,'tools')
from firmware_customization import base_profile, with_layers, layer_names_words, default_layers
out=[]
for p,layers in [('classic',default_layers('classic')),
  ('classic',[{'source':0,'name':'Base','short':'BASE'},{'source':2,'name':'Símbolos','short':'SYM'},{'source':None,'name':'Juego','short':'GAME'},{'source':1,'name':'Números','short':'NUM'}]),
  ('colemak-dh',[{'source':0,'name':'Base','short':'BASE'},{'source':3,'name':'Ajustes','short':'SET'}]),
  ('eduarbo',[dict(l,short=l['short'][:2]+'!') for l in default_layers('eduarbo')])]:
    base=base_profile(p)
    out.append({'profile':p,'layers':layers,'base':base,'result':with_layers(copy.deepcopy(base),layers),'words':layer_names_words({'schema':'flan-firmware-5','keymap':p,'layers':layers})})
print(json.dumps(out))`],{cwd:root,encoding:'utf8',maxBuffer:1<<26}));
 for(const c of shapes){
  const js=withLayers(c.base,c.layers);
  assert.deepEqual(js.layers.map(l=>[l.id,l.display,l.title,l.bindings]),c.result.layers.map(l=>[l.id,l.display,l.title,l.bindings]),c.profile);
  assert.deepEqual(Object.values(layerNameWords(c.layers)),c.words);
 }
 // Nothing in a layout the editor cannot attach: every binding of the three layouts opens as one of its choices, and
 // that choice builds the same binding again, here and in the firmware generator.
 const layouts=JSON.parse(execFileSync('python3',['-c',`import json,sys
sys.path.insert(0,'tools')
from firmware_customization import base_profile
print(json.dumps({p:base_profile(p) for p in ('classic','colemak-dh','eduarbo')}))`],{cwd:root,encoding:'utf8',maxBuffer:1<<26}));
 const editor=path.join(dir,'editor.cjs');
 buildSync({entryPoints:[path.join(__dirname,'live/editor.js')],bundle:true,platform:'node',outfile:editor,loader:{'.json':'json'},
  define:{__PREVIEW_KEYMAP__:JSON.stringify(layouts.classic),__PREVIEW_PROFILES__:JSON.stringify(layouts)},logLevel:'error'});
 const {editorAction}=require(editor);
 // A layout names its keys (&kp Q); the editor writes their code. Eduardo's Caps Word becomes ZMK's.
 const alias={eduarbo:{['ek|'+0x7c73]:'caps_word|'}};let assigned=0;
 const named=b=>b.behavior==='kp'&&actions[b.args[0]]?{...b,args:[String(((actions[b.args[0]].page<<16)|actions[b.args[0]].usage|(actions[b.args[0]].mods<<24))>>>0)]}:b;
 const expected=(id,b)=>{const sig=named(b).behavior+'|'+named(b).args.join(',');return alias[id]?.[sig]||sig;};
 const rebuilt={};
 for(const [id,base] of Object.entries(layouts)){
  const bindings=[];
  base.layers.forEach((layer,l)=>layer.bindings.forEach((b,position)=>{
   const sig=b.behavior+'|'+b.args.join(','),a=editorAction(b,id);
   assert.ok(a,`${id} capa ${l} tecla ${position}: ${sig} no es una opción del editor`);
   const again=customBinding(a,id);assert.equal(again.behavior+'|'+again.args.join(','),expected(id,b),`${id} capa ${l} tecla ${position}`);
   bindings.push({layer:l,position,action:a});assigned++;
  }));
  rebuilt[id]=bindings;
 }
 const firmware=JSON.parse(execFileSync('python3',['-c',`import json,sys
sys.path.insert(0,'tools')
from firmware_customization import profile_for, defaults, default_layers
from firmware_configuration import validate
out={}
for p,bindings in json.load(sys.stdin).items():
    config={'schema':'flan-firmware-5','keyboard':'flan36','keymap':p,'layers':default_layers(p),'left':{'design':0,'theme':'dark'},'right':{'design':10,'theme':'dark'},'settings':defaults(p),'bindings':bindings}
    validate(config)
    out[p]=[[b['behavior'],b['args']] for layer in profile_for(config)['layers'] for b in layer['bindings']]
print(json.dumps(out))`],{cwd:root,input:JSON.stringify(rebuilt),encoding:'utf8',maxBuffer:1<<26}));
 for(const [id,base] of Object.entries(layouts))
  assert.deepEqual(firmware[id].map(([b,a])=>b+'|'+a.join(',')),base.layers.flatMap(l=>l.bindings.map(b=>expected(id,b))),id);
 // The sizes: the page numbers their keys, puts each layout on them and accepts their positions as the firmware
 // generator does (tools/keyboard_sizes.py); the keys a size adds are editor choices too.
 const sized=JSON.parse(execFileSync('python3',['-c',`import json,sys
sys.path.insert(0,'tools')
from firmware_customization import base_profile
from keyboard_sizes import KEYBOARDS, keys, core, extras
profiles={p:base_profile(p) for p in ('classic','colemak-dh','eduarbo')}
print(json.dumps({'profiles':profiles,'sizes':{kb:{'keys':keys(kb),'core':core(kb),'extras':{p:extras(p,len(profiles[p]['layers']),kb) for p in profiles}} for kb in KEYBOARDS},
  'layers':{kb:{p:[l['bindings'] for l in base_profile(p,kb)['layers']] for p in profiles} for kb in KEYBOARDS}}))`],{cwd:root,encoding:'utf8',maxBuffer:1<<26}));
 const page=path.join(dir,'sizes.cjs');
 buildSync({stdin:{contents:"export * from './live/keymap.js';export * from './live/sizes.js';export {normalizeConfig,defaultSettings} from './live/customize.js';",resolveDir:__dirname},bundle:true,platform:'node',outfile:page,logLevel:'error',
  define:{__PREVIEW_KEYMAP__:JSON.stringify(sized.profiles.classic),__PREVIEW_PROFILES__:JSON.stringify(sized.profiles),__PREVIEW_SIZES__:JSON.stringify(sized.sizes)}});
 const S=require(page),accepted=[];let added=0;
 for(const kb of S.keyboards){
  assert.deepEqual(S.physical(kb),sized.sizes[kb].keys.map(({side,ref,row,column})=>({side,ref,row,column})),kb);
  assert.deepEqual(S.coreOf(kb).flatMap((c,i)=>c<0?[]:[[c,i]]).sort((a,b)=>a[0]-b[0]).map(([,i])=>i),sized.sizes[kb].core,kb);
  for(const id of Object.keys(sized.profiles)){
   const layout=S.sizedProfile(id,kb);
   assert.deepEqual(layout.layers.map(l=>l.bindings),sized.layers[kb][id],kb+' '+id);
   if(kb==='flan36')continue;
   layout.layers.forEach((layer,l)=>layer.bindings.forEach((b,position)=>{if(layout.coreOf[position]>=0)return;
    const a=editorAction(b,id);assert.ok(a,`${kb} ${id} capa ${l} tecla ${position}`);
    const again=customBinding(a,id);assert.equal(again.behavior+'|'+again.args.join(','),expected(id,b),`${kb} ${id} capa ${l} tecla ${position}`);added++;}));
  }
  const n=layout=>({schema:'flan-firmware-5',keyboard:kb,keymap:'classic',layers:[{source:0,name:'Base',short:'BASE'},{source:1,name:'Números',short:'NUM'},{source:2,name:'Símbolos',short:'SYM'},{source:3,name:'Ajustes',short:'SET'}],
   left:{design:0,theme:'dark'},right:{design:10,theme:'dark'},settings:S.defaultSettings('classic',kb),bindings:[{layer:1,position:layout,action:{type:'key',key:'F5',mods:0}}]});
  accepted.push(S.normalizeConfig(n(S.keyCount(kb)-1)));
  assert.throws(()=>S.normalizeConfig(n(S.keyCount(kb))),kb);
  if(kb!=='flan36')assert.throws(()=>S.normalizeConfig({...n(0),schema:'flan-firmware-4',layers:undefined}),kb);
 }
 assert.equal(execFileSync('python3',['-c','import json,sys;sys.path.insert(0,"tools");from firmware_configuration import validate;[validate(c) for c in json.load(sys.stdin)];print("ok")'],{cwd:root,input:JSON.stringify(accepted),encoding:'utf8'}).trim(),'ok');
 console.log(`PASS: ${cases.length} browser/firmware binding combinations and ${shapes.length} layer arrangements agree; all ${assigned} bindings of the three layouts are editor choices that the firmware builds back; the four sizes number their keys, place the layouts and accept their positions alike, and their ${added} added bindings are editor choices`);
}finally{fs.rmSync(dir,{recursive:true,force:true});}
