// SPDX-License-Identifier: GPL-3.0-or-later
// The working configuration: one automatic copy in this browser. Firmware edits it; Demo only reads it.
// Layouts are the three published ones, each with this browser's changes, and layouts of one's own:
// a name, the published layout it starts from, and its keys, layers and settings. One's own can be
// made, renamed, removed, and shared as a file or a link.
// The keyboard is one of the four sizes, the one chosen on the home page until the page picks another; every
// layout is kept on it. A change on a key the size lacks waits aside (`away`, by the key's half and reference)
// and comes back on a size that has the key.
import {validDesignParam,nativeId} from './review-catalog.js';
import {normalizeConfig,defaultSettings,defaultLayers,SCHEMA} from './customize.js';
import {isKeyboard,physical,keyId,sizeName} from './sizes.js';
import {retarget} from './layers.js';
import {tr} from './i18n.js';
const KEY='flan.firmware.working.v1',PROFILES=['eduarbo','classic','colemak-dh'];
export const LAYOUT_SCHEMA='flan-layout-1';
// The published layouts' names in the page's language. A layout of one's own keeps the name it was given.
export const builtinNames={eduarbo:'eduarbo',classic:tr('Flan clásico','Flan classic'),'colemak-dh':'Colemak-DH'};
export const own=id=>typeof id==='string'&&/^mine-[a-z0-9]{1,24}$/.test(id);
const validName=name=>typeof name==='string'&&/^\S(.{0,30}\S)?$/.test(name);
const read=key=>{try{return JSON.parse(localStorage.getItem(key));}catch{return null;}};
const entry=(state,id)=>(own(id)?state.library?.[id]:state.layouts?.[id])||{};
const baseOf=(state,id)=>own(id)?state.library?.[id]?.keymap:id;
function build(state,id){
  const base=baseOf(state,id),e=entry(state,id),keyboard=state.keyboard||'flan36';
  if(!PROFILES.includes(base))throw Error(tr('Layout desconocido','Unknown layout'));
  return normalizeConfig({schema:SCHEMA,keyboard,keymap:base,layers:e.layers||defaultLayers(base),left:state.left,right:state.right,
    settings:e.settings||defaultSettings(base,keyboard),bindings:e.bindings||[]});
}
// The size the home page last showed, if any.
function homeSize(){try{const size=JSON.parse(localStorage.getItem('flan.home.look'))?.size;return isKeyboard(size)?size:null;}catch{return null;}}
const awayKey=/^(left|right):K[0-4][0-5]$/;
// A layout moved to another size: each change goes to the same key there, or waits aside; one waiting comes back.
// Its name follows the size while it is the size's own.
function resized(layout,from,to){
  if(!layout||from===to)return layout;
  const was=physical(from),at=new Map(physical(to).map((k,i)=>[keyId(k),i])),bindings=[],away=[];
  for(const e of layout.bindings||[]){const key=keyId(was[e.position]),p=at.get(key);if(p===undefined)away.push({layer:e.layer,key,action:e.action});else bindings.push({...e,position:p});}
  for(const e of layout.away||[]){const p=at.get(e.key);if(p===undefined)away.push(e);else bindings.push({layer:e.layer,position:p,action:e.action});}
  const settings=layout.settings&&layout.settings.name===sizeName(from)?{...layout.settings,name:sizeName(to)}:layout.settings;
  const {away:_,...rest}=layout;return {...rest,...(settings?{settings}:{}),bindings,...(away.length?{away}:{})};
}
function onSize(state,keyboard){
  if(state.keyboard===keyboard)return state;
  const move=layout=>resized(layout,state.keyboard,keyboard);
  return {...state,keyboard,layouts:Object.fromEntries(Object.entries(state.layouts).map(([id,l])=>[id,move(l)])),
    library:Object.fromEntries(Object.entries(state.library).map(([id,l])=>[id,move(l)]))};
}
// Before this store, layouts lived under one key, a page-wide theme under another and the designs only in the address.
// The Firmware page (`owner`) shows the address's designs as a preview it does not keep (configure.js).
function legacy(owner){
  const query=new URLSearchParams(location.search),theme=localStorage.getItem('flan.display.polarity')==='light'?'light':'dark';
  const design=(side,fallback)=>!owner&&validDesignParam(query.get(side))&&nativeId(Number(query.get(side)))!==null?nativeId(Number(query.get(side))):fallback;
  return {keymap:PROFILES.includes(query.get('keymap'))?query.get('keymap'):'eduarbo',left:{design:design('left',0),theme},right:{design:design('right',10),theme},
    layouts:read('flan.custom.layouts.v1')||{}};
}
// The changes waiting aside that a layout with these layers can take.
function cleanAway(away,c){
  return (Array.isArray(away)?away:[]).filter(e=>{try{
    return e&&awayKey.test(e.key)&&!physical(c.keyboard).some(k=>keyId(k)===e.key)&&!!normalizeConfig({...c,bindings:[{layer:e.layer,position:0,action:e.action}]});
  }catch{return false;}}).map(e=>({layer:e.layer,key:e.key,action:e.action}));
}
const kept=(c,away)=>({settings:c.settings,bindings:c.bindings,layers:c.layers,...(away.length?{away}:{})});
function clean(candidate){
  const state={keyboard:isKeyboard(candidate?.keyboard)?candidate.keyboard:'flan36',home:isKeyboard(candidate?.home)?candidate.home:null,
    keymap:'eduarbo',left:{design:0,theme:'dark'},right:{design:10,theme:'dark'},layouts:{},library:{}};
  for(const side of ['left','right'])try{const c=build({...state,[side]:candidate[side]},'classic');state[side]=c[side];}catch{}
  for(const id of PROFILES)try{const c=build({...state,layouts:{[id]:candidate.layouts[id]}},id);state.layouts[id]=kept(c,cleanAway(candidate.layouts[id].away,c));}catch{}
  for(const [id,layout]of Object.entries(candidate?.library||{}))try{
    if(!own(id)||!validName(layout.name))continue;
    const c=build({...state,library:{[id]:layout}},id);state.library[id]={name:layout.name,keymap:c.keymap,...kept(c,cleanAway(layout.away,c))};
  }catch{}
  state.keymap=PROFILES.includes(candidate?.keymap)||state.library[candidate?.keymap]?candidate.keymap:'eduarbo';
  return state;
}
function unique(state,name){
  const taken=new Set([...Object.values(builtinNames),...Object.values(state.library).map(l=>l.name)]);
  if(!taken.has(name))return name;
  for(let i=2;;++i){const next=`${name.slice(0,26)} ${i}`;if(!taken.has(next))return next;}
}
const newId=()=>'mine-'+Math.random().toString(36).slice(2,10);
// `owner` is the Firmware page: it alone writes, starting with what it migrated, so the address is read once.
export function createStore({owner=false}={}){
  const stored=read(KEY);let state=clean(stored||legacy(owner)),saved=true;
  const listeners=new Set();
  // Whether the last change reached this browser's storage, for the page to say so.
  const write=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));saved=true;}catch{saved=false;}};
  // A size chosen on the home page since the last visit is the keyboard; one picked here stays until then.
  const home=owner?homeSize():null,before=state.keyboard;
  if(home&&home!==state.home)state=clean({...onSize(state,home),home});
  // A returning visitor's keyboard that the home page's size changed, for the page to say so.
  const fromHome=stored&&state.keyboard!==before?state.keyboard:null;
  if(owner&&(!stored||home&&home!==stored.home))write();
  function commit(next){
    state=clean(next);write();
    for(const listener of listeners)listener(state);
  }
  function add(layout,name){
    const id=newId();commit({...state,keymap:id,library:{...state.library,[id]:{...layout,name:unique(state,name)}}});return id;
  }
  return {
    get state(){return state;},
    get saved(){return saved;},
    fromHome,
    // A layout as a configuration, on the keyboard's size or, to show it elsewhere, on another (Demo's Flan36).
    config:(id=state.keymap,keyboard=state.keyboard)=>build(onSize(state,keyboard),id),
    // Every layout to choose from, published first.
    layouts:()=>[...PROFILES.map(id=>({id,name:builtinNames[id],own:false,base:id})),...Object.entries(state.library).map(([id,l])=>({id,name:l.name,own:true,base:l.keymap}))],
    layoutName:(id=state.keymap)=>own(id)?state.library[id]?.name:builtinNames[id],
    setKeymap(id){if(PROFILES.includes(id)||state.library[id])commit({...state,keymap:id});},
    // Every layout moves to the size; the changes this size has no key for wait aside.
    setKeyboard(keyboard){if(isKeyboard(keyboard)&&keyboard!==state.keyboard)commit(onSize(state,keyboard));},
    // How many changes of a layout wait for a key this size lacks.
    away:(id=state.keymap)=>(entry(state,id).away||[]).length,
    // A display's percentage is shown unless it says `percent: false`.
    setDisplay(side,change){
      const next={...state};
      for(const target of side==='both'?['left','right']:[side]){
        const display={...state[target],...change};
        if(display.favorites&&!display.favorites.includes(display.design))display.favorites=[...display.favorites,display.design];
        if(display.percent!==false)delete display.percent;
        next[target]=display;
      }
      build(next,state.keymap);commit(next);
    },
    // Throws, without saving, when the edit is not a valid configuration. `away` replaces the waiting changes (a reset).
    setLayout(change,id=state.keymap){
      const now=build(state,id),{order,away:waiting,...edit}=change,before=entry(state,id).away||[],to=order&&new Map(order.map((old,i)=>[old,i]));
      // A layer moved or removed takes its waiting changes along, as it takes its keys, and a key that reaches it follows (layers.js).
      const away=waiting??(to?before.filter(e=>to.has(e.layer)).map(e=>({...e,layer:to.get(e.layer),action:retarget(e.action,to)})):before);
      const layout={settings:now.settings,bindings:now.bindings,layers:now.layers,...edit,...(away.length?{away}:{})};
      const next=own(id)?{...state,library:{...state.library,[id]:{...state.library[id],...layout}}}:{...state,layouts:{...state.layouts,[id]:layout}};
      build(next,id);commit(next);
    },
    // A layout of one's own, starting from the one chosen now, with its changes.
    duplicate(name){const c=build(state,state.keymap),away=entry(state,state.keymap).away;return add({keymap:c.keymap,settings:c.settings,bindings:c.bindings,layers:c.layers,...(away?{away}:{})},name||tr(`${this.layoutName()} (mío)`,`${this.layoutName()} (mine)`));},
    rename(id,name){if(!own(id)||!state.library[id])return;if(!validName(name))throw Error(tr('El nombre tiene de 1 a 32 caracteres','The name has 1 to 32 characters'));commit({...state,library:{...state.library,[id]:{...state.library[id],name}}});},
    remove(id){if(!own(id)||!state.library[id])return;const {[id]:gone,...library}=state.library;commit({...state,library,keymap:state.keymap===id?gone.keymap:state.keymap});},
    // What a file or a link carries: the layout alone, without the displays. A size other than Flan36 is named.
    exported(id=state.keymap){const c=build(state,id);return {schema:LAYOUT_SCHEMA,name:this.layoutName(id),...(c.keyboard!=='flan36'?{keyboard:c.keyboard}:{}),keymap:c.keymap,layers:c.layers,bindings:c.bindings,settings:c.settings};},
    // A shared layout, or the layout of a whole configuration file. Throws when it is not one this page can build.
    // One of another size brings the keyboard to that size.
    import(data){
      if(!data||typeof data!=='object'||Array.isArray(data))throw Error(tr('No es un layout de Flan','Not a Flan layout'));
      const layout=data.schema===LAYOUT_SCHEMA?{schema:SCHEMA,keyboard:data.keyboard??'flan36',keymap:data.keymap,layers:data.layers,bindings:data.bindings,settings:data.settings,left:state.left,right:state.right}:{...data,left:data.left??state.left,right:data.right??state.right};
      const c=normalizeConfig(layout),name=validName(data.name)?data.name:tr(`${builtinNames[c.keymap]} importado`,`Imported ${builtinNames[c.keymap]}`);
      state=clean(onSize(state,c.keyboard));
      return add({keymap:c.keymap,settings:c.settings,bindings:c.bindings,layers:c.layers},name);
    },
    apply(config){const c=normalizeConfig(config),sized=onSize(state,c.keyboard);commit({...sized,keymap:c.keymap,left:c.left,right:c.right,layouts:{...sized.layouts,[c.keymap]:{settings:c.settings,bindings:c.bindings,layers:c.layers}}});},
    subscribe(listener){listeners.add(listener);return ()=>listeners.delete(listener);}
  };
}
