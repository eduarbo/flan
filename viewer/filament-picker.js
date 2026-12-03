// SPDX-License-Identifier: GPL-3.0-or-later
import {filamentReel,filamentLabel,filamentColorCode,flatSwatch} from './filament-identity.js';
import {language} from './i18n.js';
import {ownedSpools,watchSpools} from './owned-spools.js';
import {rankedSwatches,swatchSources,hueFamily,filamentRanges} from './filament-swatches.js';
const say=(en,es)=>language()==='es'?es:en;
const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
// Brand, range and colour family are the site's segmented buttons; the range appears once a brand is chosen.
export function filamentFilters(onChange){
 const filters=el('div');filters.className='spool-filters';
 const search=el('input');search.type='search';search.placeholder=say('Color, brand or code','Color, marca o código');search.setAttribute('aria-label',search.placeholder);
 function choice(name){
  const field=el('div'),caption=el('span',name),buttons=el('div');field.className='spool-filter';caption.className='field-label';
  buttons.className='segments';buttons.setAttribute('role','group');buttons.setAttribute('aria-label',name);
  field.append(caption,buttons);filters.append(field);
  const group={field,value:'',set(options){
   buttons.replaceChildren(...options.map(([value,label,dot])=>{
    const b=el('button',label);b.type='button';b.dataset.value=value;b.setAttribute('aria-pressed',String(value===group.value));
    if(dot){const swatch=el('i');swatch.className='family-dot';swatch.style.background=dot;b.prepend(swatch);}
    b.onclick=()=>{group.value=value;for(const o of buttons.children)o.setAttribute('aria-pressed',String(o===b));group.onpick();};return b;
   }));
  },onpick(){}};
  return group;
 }
 filters.append(search);
 const brand=choice(say('Brand','Marca')),series=choice(say('Filament range','Línea de filamento')),family=choice(say('Color family','Familia de color'));
 brand.set([['',say('All','Todas')],...[...new Set(filamentRanges.map(r=>r.brand))].sort().map(value=>[value,value])]);
 function ranges(){
  const options=filamentRanges.filter(r=>r.brand===brand.value);
  if(!options.some(r=>r.series===series.value))series.value='';
  series.field.hidden=!brand.value;series.set([['',say('All','Todas')],...options.map(r=>[r.series,r.line])]);
 }
 ranges();
 const names={neutral:['Neutrals','Neutros','#a7a39a'],brown:['Browns','Cafés','#8a5a3c'],red:['Reds','Rojos','#c8323c'],orange:['Oranges','Naranjas','#ec7a2c'],yellow:['Yellows','Amarillos','#f2c230'],green:['Greens','Verdes','#3f9a4c'],teal:['Teals','Turquesas','#1f9c97'],blue:['Blues','Azules','#2f62b5'],purple:['Purples','Morados','#7b4fb0'],pink:['Pinks','Rosas','#e88db1']};
 family.set([['',say('All','Todas')],...Object.entries(names).map(([id,[en,es,dot]])=>[id,say(en,es),dot])]);
 const clear=el('button',say('Clear filters','Limpiar filtros'));clear.type='button';clear.className='clear-spool-filters';filters.append(clear);
 const changed=()=>{clear.hidden=!(brand.value||series.value||family.value||search.value);onChange();};
 clear.hidden=true;
 const reset=group=>{group.value='';for(const o of group.field.querySelectorAll('button'))o.setAttribute('aria-pressed',String(o.dataset.value===''));};
 clear.onclick=()=>{reset(brand);reset(family);series.value='';ranges();search.value='';words=[];changed();search.focus();};
 brand.onpick=()=>{ranges();changed();};
 let words=[];
 search.oninput=()=>{words=search.value.trim().toLowerCase().replace(/\((\d{5})\)|#(\d{5})\b/g,'$1$2').split(/\s+/).filter(Boolean);changed();};
 series.onpick=family.onpick=changed;
 function matches(s){
  const code=filamentColorCode(s)||'';
  const keywords=(s.id+' '+s.brand+' '+s.line+' '+s.hex+' '+code).toLowerCase();
  return (!brand.value||s.brand===brand.value)&&(!series.value||s.series===series.value)&&(!family.value||hueFamily(s)===family.value)&&words.every(word=>/^\d{5}$/.test(word)?word===code:keywords.includes(word));
 }
 return {filters,matches,search};
}
export function chooseFilament(color,onSelect,selected,subject){
 const dialog=document.createElement('dialog');dialog.className='filament-picker';dialog.setAttribute('aria-labelledby','spool-picker-title');
 const heading=el('div');heading.className='dialog-heading';
 const title=el('h2',say('Choose a filament','Elegir filamento'));title.className='title';title.id='spool-picker-title';title.tabIndex=-1;
 const close=el('button',say('Close','Cerrar'));close.onclick=()=>dialog.close();heading.append(title,close);
 const body=el('div');body.className='dialog-body';const {filters,matches,search}=filamentFilters(render);
 const target=el('p');target.className='target-swatch';const sample=el('i');sample.style.backgroundColor=color;
 target.append(sample,el('span',subject||say('Design color','Color del diseño')),el('code',color.toUpperCase()));const results=el('div');const sorted=rankedSwatches(color);
 const sources=el('div');sources.className='filament-sources';
 sources.append(el('span',say('Manufacturer swatches','Muestras del fabricante')));
 for(const [label,url] of Object.entries(swatchSources)){
  const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener';sources.append(a);
 }
 function render(){
  results.replaceChildren();
  const list=sorted.filter(matches),owned=ownedSpools();
  const mine=list.filter(s=>owned.has(s.id)),other=list.filter(s=>!owned.has(s.id));
  for(const [label,rows] of [[say('My spools','Mis bobinas'),mine],[say('Closest colors','Tonos más cercanos'),other.slice(0,5)],[say('More colors','Más colores'),other.slice(5)]]){
   if(!rows.length)continue;results.append(el('h3',label));const grid=el('div');grid.className='spool-grid';
   for(const spool of rows){
    const b=el('button');b.type='button';b.dataset.spool=spool.id;
    const active=selected?.id===spool.id,label=filamentLabel(spool,active?'selected':undefined);
    if(selected)b.setAttribute('aria-pressed',String(active));
    const reference=el('small');reference.className='filament-reference';
    reference.append(flatSwatch(spool.hex),el('code',spool.hex));label.append(reference);
    b.append(filamentReel(spool),label);
    b.onclick=()=>{dialog.close();onSelect(spool);};grid.append(b);
   }
   results.append(grid);
  }
  if(!list.length)results.append(el('p',say('No matching filament. Try another name or code.','Sin resultados. Prueba otro nombre o código.')));
 }
 body.append(target,filters,results,sources);dialog.append(heading,body);document.body.append(dialog);
 const unwatch=watchSpools(render);dialog.addEventListener('close',()=>{unwatch();dialog.remove();},{once:true});render();dialog.showModal();(matchMedia('(pointer: coarse)').matches?title:search).focus({preventScroll:true});
}
