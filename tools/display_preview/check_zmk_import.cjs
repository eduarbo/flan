// SPDX-License-Identifier: GPL-3.0-or-later
// The ZMK keymap importer reads keymaps into layouts the firmware rules accept: Flan's own classic map key by
// key, a keymap with defines, hold-taps of its own, chords and unknown behaviors, and the other sizes' keymaps.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),{buildSync}=require(path.join(root,'viewer/node_modules/esbuild'));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'flan-zmk-'));
// The importer's messages follow the site's language (live/i18n.js); this check reads them in Spanish.
globalThis.localStorage={getItem:key=>key==='flan.lang'?'es':null,setItem(){}};
const validate=config=>execFileSync('python3',['-c','import json,sys;sys.path.insert(0,"tools");from firmware_configuration import validate;validate(json.load(sys.stdin));print("ok")'],{cwd:root,input:JSON.stringify(config),encoding:'utf8'}).trim();
const asConfig=l=>({schema:'flan-firmware-5',keyboard:l.keyboard??'flan36',keymap:l.keymap,layers:l.layers,left:{design:0,theme:'dark'},right:{design:10,theme:'dark'},settings:l.settings,bindings:l.bindings});
try{
 const out=path.join(dir,'import.cjs');buildSync({entryPoints:[path.join(__dirname,'live/zmk-import.js')],bundle:true,platform:'node',outfile:out,loader:{'.json':'json'}});
 const {importZmk}=require(out);
 // Flan's own classic keymap, read back key by key.
 const {layout,warnings}=importZmk(fs.readFileSync(path.join(root,'firmware/config/flan36.keymap'),'utf8'),'Flan');
 assert.equal(layout.layers.length,4);assert.deepEqual(layout.layers.map(l=>l.short),['BASE','NUM','SYM','SET']);
 const at=(l,p)=>layout.bindings.find(b=>b.layer===l&&b.position===p).action;
 assert.deepEqual(at(0,0),{type:'key',key:'Q',mods:0});
 assert.deepEqual(at(0,30),{type:'modtap',key:'ESC',mod:'LCTRL'});
 assert.deepEqual(at(0,31),{type:'layer',layer:1,mode:'hold'});
 assert.deepEqual(at(3,0),{type:'bt',profile:0});assert.deepEqual(at(3,5),{type:'btclear'});
 assert.deepEqual(at(0,33),{type:'modtap',key:'ENTER',mod:'RSHFT'});
 assert.deepEqual(at(3,8),{type:'bootloader'});assert.deepEqual(at(3,9),{type:'reset'});
 assert.deepEqual(warnings,[]);
 assert.equal(validate(asConfig(layout)),'ok');
 // Another keyboard's keymap: defines, its own home-row hold-tap, a layer-tap, chords, a combo.
 const other=`#include <behaviors.dtsi>
#define BASE 0
#define NAV 1
#define NUM 2
/ { behaviors { hm: homerow_mods { compatible = "zmk,behavior-hold-tap"; #binding-cells = <2>; tapping-term-ms = <220>; bindings = <&kp>, <&kp>; }; };
 combos { compatible = "zmk,combos"; esc { timeout-ms = <50>; key-positions = <0 1>; bindings = <&kp ESC>; }; };
 keymap { compatible = "zmk,keymap";
  base_layer { display-name = "Base"; bindings = <
   &kp Q &kp W &kp E &kp R &kp T   &kp Y &kp U &kp I &kp O &kp P
   &hm LGUI A &hm LALT S &hm LCTRL D &hm LSHFT F &kp G   &kp H &hm RSHFT J &hm RCTRL K &hm RALT L &hm RGUI SEMI
   &kp Z &kp X &kp C &kp V &kp B   &kp N &kp M &kp COMMA &kp DOT &kp SLASH
   &kp ESC &lt NAV SPACE &kp TAB   &kp RET &lt NUM BSPC &kp DEL
  >; };
  nav_layer { display-name = "Nav"; bindings = <
   &trans &trans &trans &trans &trans   &kp LC(LS(Z)) &kp LC(V) &kp LC(C) &kp LC(X) &kp LC(Z)
   &kp LGUI &kp LALT &kp LCTRL &kp LSHFT &trans   &kp LEFT &kp DOWN &kp UP &kp RIGHT &caps_word
   &trans &trans &trans &trans &trans   &kp HOME &kp PG_DN &kp PG_UP &kp END &kp INS
   &trans &trans &trans   &kp RET &kp BSPC &kp DEL
  >; };
  num_layer { display-name = "Num"; bindings = <
   &kp LBKT &kp N7 &kp N8 &kp N9 &kp RBKT   &trans &trans &trans &trans &bootloader
   &kp SEMI &kp N4 &kp N5 &kp N6 &kp EQUAL   &trans &kp LSHFT &kp LCTRL &kp LALT &kp LGUI
   &kp GRAVE &kp N1 &kp N2 &kp N3 &kp BSLH   &trans &trans &trans &trans &trans
   &kp DOT &kp N0 &kp MINUS   &trans &trans &trans
  >; };
 };
};`;
 const imported=importZmk(other,'Mi Corne');
 assert.deepEqual(imported.layout.layers.map(l=>[l.name,l.short,l.source]),[['Base','BASE',0],['Nav','NAV',null],['Num','NUM',null]]);
 const get=(l,p)=>imported.layout.bindings.find(b=>b.layer===l&&b.position===p).action;
 assert.deepEqual(get(0,10),{type:'modtap',key:'A',mod:'LGUI'});
 assert.deepEqual(get(0,16),{type:'modtap',key:'J',mod:'RSHFT'});
 assert.deepEqual(get(0,31),{type:'layertap',key:'SPACE',layer:1});
 assert.deepEqual(get(0,34),{type:'layertap',key:'BSPC',layer:2});
 assert.deepEqual(get(0,33),{type:'key',key:'ENTER',mods:0});
 assert.deepEqual(get(0,29),{type:'key',key:'FSLH',mods:0});
 assert.deepEqual(get(1,5),{type:'key',key:'Z',mods:3});
 assert.deepEqual(get(1,19),{type:'capsword'});
 assert.deepEqual(get(1,0),{type:'trans'});
 assert.ok(imported.warnings.some(w=>/combos/.test(w)));
 assert.ok(imported.warnings.some(w=>/&hm/.test(w)));
 assert.equal(validate(asConfig(imported.layout)),'ok');
 // The other sizes' own keymaps: the layout takes the size, and every key keeps its place.
 for(const [kb,keys,checks] of [['flan42',42,[[0,0,{type:'key',key:'TAB',mods:0}],[0,1,{type:'key',key:'Q',mods:0}],[0,35,{type:'key',key:'ESC',mods:0}],[0,36,{type:'modtap',key:'ESC',mod:'LCTRL'}]]],
   ['flan46',46,[[0,0,{type:'key',key:'N1',mods:0}],[0,10,{type:'key',key:'Q',mods:0}],[0,40,{type:'modtap',key:'ESC',mod:'LCTRL'}]]],
   ['flan54',54,[[0,0,{type:'key',key:'GRAVE',mods:0}],[0,11,{type:'key',key:'MINUS',mods:0}],[0,13,{type:'key',key:'Q',mods:0}],[0,47,{type:'key',key:'ESC',mods:0}],[0,48,{type:'modtap',key:'ESC',mod:'LCTRL'}]]]]){
  const sized=importZmk(fs.readFileSync(path.join(root,`firmware/config/${kb}.keymap`),'utf8'),'Flan');
  assert.equal(sized.layout.keyboard,kb);assert.equal(sized.layout.bindings.length,sized.layout.layers.length*keys,kb);
  assert.equal(sized.layout.settings.name,'Flan'+kb.slice(4));
  for(const [l,p,a] of checks)assert.deepEqual(sized.layout.bindings.find(b=>b.layer===l&&b.position===p).action,a,`${kb} ${l}/${p}`);
  assert.deepEqual(sized.warnings,[],kb);
  assert.equal(validate(asConfig(sized.layout)),'ok');
 }
 assert.equal(layout.keyboard,undefined);
 // Not 36, 42, 46 or 54 keys, or not a keymap: refused with the reason.
 assert.throws(()=>importZmk(other.replace('&kp DEL\n  >; };\n  nav_layer','>; };\n  nav_layer')),/35 teclas/);
 assert.throws(()=>importZmk('/ { };'),/zmk,keymap/);
 console.log(`PASS: ZMK keymaps import as layouts the firmware accepts: Flan clásico key by key, defines, own hold-taps, layer-taps, chords, the Flan42, Flan46 and Flan54 keymaps; ${imported.warnings.length} warnings listed`);
}finally{fs.rmSync(dir,{recursive:true,force:true});}
