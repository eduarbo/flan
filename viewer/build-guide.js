// SPDX-License-Identifier: GPL-3.0-or-later
import {stepBarFrame} from './solder-guide-styles.js';
import {assemblySteps} from './build-assembly.js';
import {viewMoves} from './build-views.js';
import {portableSolder} from './solder-portable.js';
import {mountSolderGuide,solderSteps} from './solder-guide.js';
import {fitMotion,motionStyles,playAssembly} from './solder-motion.js';
import {guideCards,cardStyles,batteryId,inlinePart} from './guide-parts.js';
import parts from '../design/build-parts.json';
import {presetStock} from './preset-filaments.js';
import {language,t} from './i18n.js';
import {selectedParts,keycapPlan,printSpoolUses} from './printing.js';
import {filamentReel,filamentLabel} from './filament-identity.js';
import {closestSwatch,swatchSources,setupOf} from './filament-swatches.js';
import {fastenersOf,pcbEdition,pcbMask} from './config.js';

const sides=['left','right'],raw=p=>'https://raw.githubusercontent.com/eduarbo/flan/main/'+p;
const say=(en,es)=>language()==='es'?es:en;
const local=value=>value[language()]||value.en;
export function shoppingList(config,family){
 const size=family[config.variant],keys=size.keys_total;
 const m6=6+sides.reduce((n,side)=>n+Object.keys(size.fasteners?.[side]||{}).length,0);
 return parts.items.flatMap(item=>{
  if(item.fasteners&&item.fasteners!==fastenersOf(config))return [];   // screws of the other head profile
  const battery=String(item.quantity).startsWith('battery:')?String(item.quantity).slice(8):null;
  const halves=battery?sides.filter(side=>config.batteries[side]===battery):[];
  const required=battery?halves.length:({keys,m6}[item.quantity]??item.quantity);
  if(!required)return [];
  const packs=item.pack?Math.ceil((required+(item.quantity==='keys'?4:0))/item.pack):null;
  const buy=item.testOnly?0:packs?packs*item.pack:item.buy||required;
  // Fixed-count parts bought by the piece can already be marked ready from an earlier list.
  const readyUnits=item.fasteners || (item.alternative && Number.isInteger(item.quantity)) ? required : buy;
  return [{...item,required,packs,buy,halves,token:[item.id,required,readyUnits,...halves].join(':')}];
 });
}
const node=(tag,className,text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;};
const link=(text,url)=>{const a=node('a','',text);a.href=url;a.target='_blank';a.rel='noopener';return a;};
const download=(filename,content,type)=>{const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);};
const list=(items,ordered=true)=>{const n=node(ordered?'ol':'ul','build-instructions');for(const text of items)n.append(node('li','',text));return n;};
function details(id,title,contents){const d=node('details','build-detail');d.id=id;d.append(node('summary','',title),...contents);return d;}
const orderText=row=>row.packs?say('Buy '+row.packs+' pack'+(row.packs===1?'':'s')+' × '+row.pack+' = '+row.buy,'Compra '+row.packs+' paquete'+(row.packs===1?'':'s')+' × '+row.pack+' = '+row.buy):say('Order '+row.buy,'Pide '+row.buy);
const otherPackLabel=row=>row.packAlternative.reference+' · '+row.supplier+' · '+Math.ceil(row.required/row.packAlternative.pack)+' × '+row.packAlternative.pack;

function diodeOrderNote(row){
 const nextTier=row.required<50?50:100;
 return say('One per key. Order '+row.buy+' for the same spares as the pack option. Compare your total at '+nextTier+' pieces if you want extras.',
  'Uno por tecla. Pide '+row.buy+' para tener los mismos repuestos que con los paquetes. Si quieres más, compara el total al pedir '+nextTier+' unidades.');
}

export function revealBuildSection(id,behavior='instant'){
 const section=document.getElementById(id),heading=section.querySelector('h3');
 heading.tabIndex=-1;heading.focus({preventScroll:true});section.scrollIntoView({block:'start',behavior});
}
export function createBuildGuide({catalog,family,inventory,getDesignLink,illustrations,editFilaments}){
 const $=id=>document.getElementById(id),storageKey='flan.build-parts.v1';
 let current,renderedInputs,rows=[],checked={},savedDetails=new Set();
 let assemblySide='left',assemblyIndex=0;
 // The assembly steps take the layout and controls of the soldering guide above them.
 const artStyles=node('style');artStyles.textContent=cardStyles+motionStyles+`
 #build-final{container-type:inline-size}
 .assembly-half{display:flex;align-items:center;gap:10px;margin-bottom:10px}
 #build-final .assembly-nav{position:sticky;top:var(--build-nav-height,0px);z-index:2;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:6px;${stepBarFrame}}
 #build-final .assembly-nav button,#build-final .fit-controls button,#build-final .assembly-finish button{min-height:44px;max-width:100%;margin:0;padding:6px 10px;border:1px solid var(--line,#a7b2a8);border-radius:8px;background:var(--field,#fff);color:inherit;font:inherit}
 #build-final .assembly-nav [data-move="1"],#build-final .fit-controls button[aria-pressed=true]{background:var(--ink,#22342e);color:var(--bg0,#fff)}
 #build-final .assembly-nav button:disabled{opacity:.45}
 /* One numbered button per step, as in the soldering guide above. */
 #build-final .step-pills{display:flex;justify-content:center;gap:4px;min-width:0}
 #build-final .step-pills button{flex:1 1 0;min-width:0;max-width:52px;padding:0;border-color:transparent;background:transparent;color:var(--muted);font:500 13px/1 var(--mono)}
 #build-final .step-pills button:hover{color:var(--ink)}
 #build-final .step-pills button[aria-pressed=true]{background:radial-gradient(circle,var(--ink) 13px,transparent 14px);color:var(--guide-paper,var(--bg0));font-weight:650}
 @container(max-width:430px){#build-final .next-label{display:none}#build-final .assembly-nav>button{min-width:44px;padding-inline:9px}}
 #build-final .prev-label{display:none}
 @container(max-width:300px){
  #build-final .assembly-nav{grid-template-columns:1fr 1fr;gap:4px}
  #build-final .step-pills{grid-row:1;grid-column:1/-1;gap:3px}
  #build-final .prev-label,#build-final .next-label{display:inline}
 }
 #build-final .fit-controls button{min-height:36px;font-size:13px}
 @media (pointer:coarse){#build-final .fit-controls button{min-height:44px}}
 .assembly-step{display:grid;grid-template-areas:"head" "parts" "motion";gap:12px;padding:14px 0 0}
 .assembly-head{grid-area:head}.assembly-motion{grid-area:motion}.assembly-parts{grid-area:parts}
 .assembly-motion,.assembly-parts{min-width:0}
 .assembly-face{margin:0 0 4px;color:var(--muted,#465a50);font-size:13px}
 .assembly-head h4{margin:0;font-family:var(--serif,Georgia),serif;font-weight:500;font-size:clamp(25px,3vw,32px);line-height:1.1}
 .keyboard-test{scroll-margin-top:calc(var(--build-nav-height,0px) + var(--assembly-nav-height,0px) + 12px)}
 .assembly-head h4:focus{outline:none}
 .assembly-motion{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px;align-items:start}
 .assembly-motion figure{margin:0;min-width:0}
 .assembly-motion .fit-viewport,.assembly-still{max-width:520px}
 .assembly-still{display:block;width:100%;height:auto;aspect-ratio:340/264;background:#e7eae5;border-radius:9px}
 .assembly-motion figure:has(.assembly-still:not([src])){position:relative}
 .assembly-motion figure:has(.assembly-still:not([src]))::before{content:attr(data-loading);position:absolute;inset:0 0 auto;aspect-ratio:340/264;border-radius:9px;background:var(--soft);display:grid;place-items:center;color:var(--muted);font-size:14px}
 .assembly-still:not([src]){opacity:0}
 .assembly-motion figcaption{margin-top:5px;font-size:14px;line-height:1.45}
 .assembly-parts h5{margin:0;font-size:16px;font-weight:600}
 .assembly-parts .guide-parts{grid-template-columns:repeat(2,minmax(0,1fr))}
 .assembly-parts .guide-parts:has(figure:only-child){grid-template-columns:minmax(120px,180px)}
 .assembly-parts ol{padding-left:1.4em;margin:4px 0 12px;font-size:15px;line-height:1.5}.assembly-parts li+li{margin-top:5px}
 .assembly-parts p{margin:0 0 12px}
 .assembly-finish{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}
 @container(max-width:679px){.assembly-step:has([data-build-view="rim-display-assembly"]){grid-template-areas:"head" "motion" "parts"}}
 @container(min-width:680px){.assembly-step{grid-template-areas:"head head" "motion parts";grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:start;gap:10px 20px}}
 `;
 $('build-workflow').prepend(artStyles);
 // Pictures are drawn from the design when their step first comes into view.
 const players=new Map();
 for(const event of ['beforeprint','afterprint'])window.addEventListener(event,()=>{for(const player of players.values())player.print(event==='beforeprint');});
 const previewObserver=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   const player=players.get(target);
   player?.show(isIntersecting);
   if(!isIntersecting||target.dataset.requested)continue;
   target.dataset.requested='true';
   if(!player)previewObserver.unobserve(target);
   const {buildView,side}=target.dataset;
   illustrations.view(buildView,side,Boolean(player)).then(view=>{
    if(!target.isConnected)return;
    if(player)player.attach(view);else target.src=view.still;
   }).catch(()=>{
    const motion=target.closest('.fit-motion');
    const failed=node('p','micro',say('This picture could not be drawn. Reload the page to try again.','No se pudo dibujar esta imagen. Recarga la página para intentarlo de nuevo.'));
    (motion?motion.querySelector('.fit-viewport'):target).replaceWith(failed);motion?.querySelector('.fit-controls').remove();
    player?.dispose();players.delete(target);previewObserver.unobserve(target);
   });
  }
 });
 function liveImage(img,id,side,observe){
  img.dataset.buildView=id;img.dataset.side=side;if(observe)previewObserver.observe(img);return true;
 }
 // A printed part or the board is pictured in this design's own colors.
 function assemblyCards(parts,side,observe){
  const id=part=>part==='battery'?batteryId(current.batteries[side]):part;
  return guideCards(parts.map(([part])=>id(part)),language(),{quantity:Object.fromEntries(parts.map(([part,n])=>[id(part),n])),
   live:(img,part)=>['base','frame','plate','keycap','pcb'].includes(part)&&liveImage(img,part,side,observe)});
 }

 try{const value=JSON.parse(localStorage.getItem(storageKey)||'{}');if(value&&typeof value==='object'&&!Array.isArray(value))checked=value;}catch{}
 function progress(){const count=rows.filter(r=>checked[r.id]===r.token).length;$('build-shopping-progress').textContent=say(count+' of '+rows.length+' lines ready',count+' de '+rows.length+' partidas listas');}
 function renderShopping(){
  rows=shoppingList(current,family);const target=$('build-shopping');target.replaceChildren();
  for(const supplier of [...new Set(rows.map(r=>r.supplier))]){
   const group=node('section','shopping-group'),grid=node('div','shopping-grid');group.append(node('h4','',supplier==='workbench'?say('Tools','Herramientas'):supplier),grid);
   for(const row of rows.filter(r=>r.supplier===supplier)){
    const item=node('div','shopping-row');item.dataset.part=row.id;item.dataset.required=row.required;item.dataset.buy=row.buy;
    const label=node('label','shopping-check'),input=node('input');input.type='checkbox';input.checked=checked[row.id]===row.token;
    input.setAttribute('aria-label',say('Ready: ','Listo: ')+local(row.name));
    label.append(input,node('span','',say('Ready','Listo')));
    input.onchange=()=>{if(input.checked)checked[row.id]=row.token;else delete checked[row.id];try{localStorage.setItem(storageKey,JSON.stringify(checked));}catch{$('build-shopping-status').textContent=say('Checklist stays in this tab. Download the list to keep it.','La lista marcada queda en esta pestaña. Descárgala para conservarla.');}progress();};
    const body=node('span','shopping-body'),name=node('strong','',local(row.name)),art=node('img','shopping-art');
    illustrations.show(art,row.id);art.alt='';art.width=240;art.height=180;
    const quantity=node('span','shopping-quantity',say('Need ','Necesitas ')+row.required+(row.halves.length?' · '+row.halves.map(s=>t('side.'+s)).join(' + '):''));
    body.append(name,quantity);
    if(row.fit){const fit=node('span','shopping-quantity',local(row.fit));fit.id='fit-'+row.id;body.append(fit);}
    const info=details('part-'+row.id,say('Details','Detalles'),[node('p','micro',local(row.note))]);info.className='shopping-info';
    if(row.packAlternative){
     const pack=node('div','shopping-alternative'),buy=link(otherPackLabel(row)+' ↗',row.packAlternative.url);
     buy.className='shopping-buy';pack.append(buy);info.append(pack);
    }
    if(row.alternative){
     const offer=row.alternative,other=node('div','shopping-alternative');
     const buy=link(say('Order '+row.required+' pieces at '+offer.supplier,'Pide '+row.required+' unidades en '+offer.supplier)+' ↗',offer.url);
     buy.className='shopping-buy';
     other.append(buy,node('p','micro',local(offer.packaging)+' · '+offer.reference));
     if(row.id==='diode')other.append(node('p','micro',diodeOrderNote(row)));
     info.append(other);
    }
    const summary=info.querySelector('summary');
    const choices=row.packAlternative?say('3 options','3 opciones'):row.alternative?say('2 stores','2 tiendas'):'';
    const more=node('span','shopping-more',choices||summary.textContent);
    more.setAttribute('aria-hidden','true');summary.replaceChildren(art,body,more);
    summary.setAttribute('aria-label',say('Details: ','Detalles: ')+local(row.name)+(choices?', '+choices:''));
    quantity.id='needed-'+row.id;summary.setAttribute('aria-describedby',row.fit?quantity.id+' fit-'+row.id:quantity.id);
    const footer=node('div','shopping-footer');footer.append(label);
    if(row.url){
     const order=row.testOnly?say('View part','Ver ficha'):row.alternative?row.supplier+' · '+row.packs+' × '+row.pack+' = '+row.buy:orderText(row);
     const a=link((row.reference?row.reference+' · ':'')+order+' ↗',row.url);a.className=row.testOnly?'shopping-reference':'shopping-buy';footer.append(a);
    }
    item.append(info,footer);grid.append(item);
   }target.append(group);
  }progress();
 }
 function csv(){
  const header=say(['Item','Supplier','Required','Order quantity','Packs','Ready','For half','Selection / notes','URL','Alternative supplier','Order there (pieces)','Packaging / reference','Alternative URL','Main offer model','Other pack (choose one)','Other pack URL'],['Pieza','Proveedor','Necesarias','Cantidad de compra','Paquetes','Lista','Mitad','Selección / notas','URL','Proveedor alternativo','Pedido alternativo (unidades)','Presentación / referencia','URL alternativa','Modelo de la oferta principal','Otro paquete (elige uno)','URL del otro paquete']);
  const values=rows.map(r=>[local(r.name),r.supplier==='workbench'?say('Workbench','Taller'):r.supplier,r.required,r.buy,r.packs||'',checked[r.id]===r.token?say('Yes','Sí'):'',r.halves.map(s=>t('side.'+s)).join(' + '),(r.fit?local(r.fit)+'. ':'')+local(r.note),r.url,r.alternative?.supplier||'',r.alternative?r.required:'',r.alternative?local(r.alternative.packaging)+' · '+r.alternative.reference:'',r.alternative?.url||'',r.reference||'',r.packAlternative?otherPackLabel(r):'',r.packAlternative?.url||'']);
  return '\uFEFF'+[header,...values].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
 }
 async function planHTML({complete=false,bundled=false}={}){
  const personalGuide=portableSolder(current.variant,language(),solderView.solderState(),solderAppearance());
  const copy=$('build-workflow').cloneNode(true),title=family[current.variant].title+' · '+say('Build plan','Plan de armado');
  const exactLink=getDesignLink(),locale=language(),footer=say('Generated from your design. Use your browser’s Print command to save as PDF.','Generado con tu diseño. Usa Imprimir en el navegador para guardarlo como PDF.');
  const printed=copy.querySelector('#build-final');printed.replaceChildren();
  for(const side of sides){
   const section=node('section');section.dataset.guideHalf=side;printed.append(section);renderFinal(section,side,false);
  }
  printed.append(keyboardTest(false));
  if(complete)renderPrint({half:'both',scope:'complete',host:copy.querySelector('#build-print-list'),fitHost:copy.querySelector('#build-fit')});
  copy.querySelector('#build-toolbar')?.remove();
  copy.querySelector('.build-export')?.remove();
  copy.querySelector('#print-plate-plan')?.remove();
  if(bundled){
   for(const a of copy.querySelectorAll('a[href]')){
    const source=a.getAttribute('href');let relative;
    if(source.startsWith(raw(''))){
     const path=source.slice(raw('').length),name=path.split('/').pop();
     if(path.startsWith('hardware/')&&name.endsWith('.zip'))relative='PCB/'+name;
     else if(path.startsWith('firmware/uf2/'))relative='Firmware/'+(name.includes('no-display')?'optional/':'')+name;
     else if(name.endsWith('.stl'))relative='Fit-samples/'+name;
    }
    if(source==='https://github.com/eduarbo/flan/blob/main/firmware/NOTICE.md')relative='Firmware/NOTICE.md';
    if(relative){a.href=relative;a.removeAttribute('target');}
   }
   const a=link(say('Open the complete print kit · ZIP','Abrir el kit completo de impresión · ZIP'),'Print-kit.zip');a.removeAttribute('target');copy.querySelector('#build-print-list').before(a);
  }
  const setup=setupOf(current);copy.querySelector('.print-settings')?.replaceWith(node('p','micro',(setup.printer?'Bambu Lab '+setup.printer+' · '+setup.nozzle+' mm · ':'')+t('print.'+setup.mode)+' · '+setup.bed+' × '+setup.bed+' mm'));
  copy.querySelectorAll('.filament-disclosure > summary [aria-hidden=true],button,.build-jumps,.print-options,.build-options,[role=status]').forEach(n=>n.remove());
  // The saved page opens the soldering guide in place (#guide); every step of both halves prints, and shows without scripts.
  const solder=copy.querySelector('.solder-map');
  if(solder){solder.id='guide';solder.replaceChildren();solder.nextElementSibling?.remove();solder.after(solderSteps(current.variant,language(),solderAppearance()));}
  await Promise.all([...copy.querySelectorAll('img[data-guide-art],img[data-build-view]')].map(async img=>{
   img.removeAttribute('loading');   // a saved page shows and prints every picture without waiting for a scroll
   img.src=img.dataset.buildView?(await illustrations.view(img.dataset.buildView,img.dataset.side)).still:await inlinePart(img.dataset.guideArt);
  }));
  copy.querySelectorAll('details').forEach(n=>n.open=true);
  copy.querySelectorAll('input').forEach(n=>{if(n.type==='checkbox'){if(n.checked)n.setAttribute('checked','');n.disabled=true;}else n.remove();});
  const designLabel=say('Reopen this exact design','Volver a abrir este diseño exacto');const a=link(designLabel,await exactLink);a.id='build-design-link';copy.prepend(a);
  const css='.solder-map svg{width:100%;max-height:520px;display:block}.solder-map #detail svg{max-width:360px}body{font:15px/1.6 system-ui,sans-serif;color:#172b35;max-width:920px;margin:32px auto;padding:0 24px}h2,h3{line-height:1.2}h3{margin-top:32px}h4{margin-bottom:8px}.solder-step{break-inside:avoid;margin-bottom:24px}.solder-step h5{font-size:16px;margin:20px 0 4px}.solder-step ol{padding-left:24px}@media screen{#guide[data-live]~.solder-steps{display:none}}@media print{#guide{display:none}}a{color:#715719}li{margin-bottom:8px}summary{font-weight:600;margin:16px 0 8px}.steps{padding-left:24px}.step{break-inside:auto;margin-bottom:28px}.shopping-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px;align-items:start}.shopping-row{display:grid;grid-template-columns:80px minmax(0,1fr);gap:8px 12px;border:1px solid #ddd;border-radius:10px;padding:12px;break-inside:avoid}.shopping-art{width:80px;height:72px;object-fit:contain;align-self:center}.shopping-body{min-width:0;align-self:center;overflow-wrap:anywhere}.shopping-body p{margin:4px 0}.shopping-info,.shopping-footer{grid-column:1/-1}.shopping-info summary{margin:0;display:grid;grid-template-columns:64px minmax(0,1fr);align-items:center;gap:8px}.shopping-info summary .shopping-art{width:64px;height:56px}.shopping-body strong,.shopping-quantity{display:block}.shopping-more{display:none}.shopping-footer{display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;border-top:1px solid #ddd;padding-top:8px}.shopping-check{display:flex;gap:6px;align-items:center}.micro{font-size:13px;color:#485b63}.shopping-quantity{font-weight:600;font-size:12px}.downloads a{display:block;margin:12px 0}.downloads span{display:block;font-size:13px}dl>div{display:flex;justify-content:space-between;gap:16px;border-bottom:1px solid #ddd;padding:6px 0}dd{margin:0;text-align:right}.config-actions,.sr-only,.segments,.field-label,#print-status{display:none}.build-summary{padding:12px 0;border-bottom:1px solid #ddd}.print-row{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid #ddd}.print-row small{display:block}.color-dot{display:inline-block;width:10px;height:10px;border:1px solid #888;border-radius:50%;margin-right:5px;background:var(--sample)}@media print{body{margin:0;font-size:11pt}a{color:inherit;text-decoration:none}details{break-inside:auto}h3,h4,summary{break-after:avoid}}';
  const credits=say('Part illustrations: original Flan models and drawings; Choc switch/socket © 2019–2022 keyswitch-kicad-library contributors (MIT); power/reset models by KiCad library contributors (CC-BY-SA-4.0, library exception). Rendered for this guide.','Ilustraciones: modelos y dibujos originales de Flan; switch/zócalo Choc © 2019–2022 keyswitch-kicad-library contributors (MIT); modelos de interruptor/reset por KiCad library contributors (CC-BY-SA-4.0, excepción de biblioteca). Renderizados para esta guía.');
  return '<!doctype html><html lang="'+locale+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>'+css+cardStyles+$('filament-reel-style').textContent+'</style><body>'+copy.outerHTML+'<p>'+footer+'</p><p class="micro">'+credits+' <a href="https://github.com/eduarbo/flan/blob/main/components/README.md">'+say('Sources & licenses','Fuentes y licencias')+'</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC-BY-SA-4.0</a> · <a href="https://github.com/eduarbo/flan/blob/main/components/sources/KiSwitch-MIT.txt">MIT</a></p>'+(await personalGuide).scripts+'</body></html>';
 }
 async function exportPlan(){
  const filename=family[current.variant].title+'-build-plan.html';
  try{download(filename,await planHTML(),'text/html');}
  catch{$('build-shopping-status').textContent=say('Could not prepare the guide. Try again.','No se pudo preparar la guía. Inténtalo otra vez.');}
 }
 const sectionIds=['build-buy','build-boards','build-print','build-solder','build-program','build-close'];
 let scrollFrame=0;
 function activeSection(){
  scrollFrame=0;const nav=$('build-nav');if(!nav.getClientRects().length)return;
  const bounds=nav.getBoundingClientRect(),top=$('inspector').getBoundingClientRect().top;
  nav.toggleAttribute('data-leaving',bounds.top<top-1);
  const threshold=Math.max(bounds.bottom,top+nav.offsetHeight)+24;
  let active=sectionIds[0];for(const id of sectionIds)if($(id).getBoundingClientRect().top<=threshold+1)active=id;
  for(const button of nav.children){
   const selected=button.dataset.target===active,was=button.hasAttribute('aria-current');
   if(selected){button.setAttribute('aria-current','step');if(!was){const left=button.offsetLeft,right=left+button.offsetWidth;if(left<nav.scrollLeft||right>nav.scrollLeft+nav.clientWidth)nav.scrollTo({left:Math.max(0,left-(nav.clientWidth-button.offsetWidth)/2),behavior:'instant'});}}
   else button.removeAttribute('aria-current');
  }
 }
 const scheduleSection=()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(activeSection);};
 $('inspector').addEventListener('scroll',scheduleSection,{passive:true});
 new ResizeObserver(()=>{const h=$('build-nav').offsetHeight;$('build-workflow').style.setProperty('--build-nav-height',h+'px');scheduleSection();}).observe($('build-nav'));
 $('build-workflow').addEventListener('toggle',scheduleSection,true);
 function renderOverview(){
  const size=family[current.variant],summary=$('build-overview');summary.replaceChildren(node('p','build-size',size.title+' · '+size.keys_total+' '+say('keys','teclas')));
  const selection=details('build-selection',say('Case, frame & battery choices','Caja, marco y batería'),[]);selection.className='build-selection';summary.append(selection);
  for(const side of sides){
   const row=node('p','micro'),c=current.cases[side];row.textContent=t('side.'+side)+': '+catalog.case_styles[c.style].label+' · '+(c.cover?catalog.frame_styles[current.frames[side].style]:say('no frame','sin marco'))+' · '+catalog.battery_profiles[current.batteries[side]].label;selection.append(row);
  }
  selection.append(node('p','micro',say('Screws: ','Tornillos: ')+t('fasteners.'+fastenersOf(current))));
  const actions=$('build-actions');actions.replaceChildren();
  for(const [id,title,fn] of [['build-csv',say('Download shopping list · CSV','Descargar lista de compra · CSV'),()=>download(size.title+'-shopping.csv',csv(),'text/csv;charset=utf-8')],['build-plan',say('Save build guide · HTML / print','Guardar guía · HTML / imprimir'),exportPlan]]){
   const button=node('button','',title);button.id=id;button.onclick=fn;actions.append(button);
  }
  const nav=$('build-nav');nav.setAttribute('aria-label',say('Build sections','Secciones de armado'));
  for(const [id,en,es] of [['build-buy','Parts','Piezas'],['build-boards','PCBs','PCB'],['build-print','Print','Imprimir'],['build-solder','Solder','Soldar'],['build-program','Firmware','Firmware'],['build-close','Assemble','Ensamblar']]){
   let button=nav.querySelector('[data-target="'+id+'"]');
   if(!button){
    button=node('button');button.dataset.target=id;button.setAttribute('aria-controls',id);
    button.append(node('span','',String(sectionIds.indexOf(id)+1)),document.createTextNode(''));
    button.onclick=()=>revealBuildSection(id,matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth');
    nav.append(button);
   }
   button.lastChild.data=say(en,es);
  }
 }
 function renderOrder(){
  const settings=[['Material','Material','FR4'],['Layers','Capas','2'],['Thickness','Grosor','1.6 mm'],['Copper','Cobre','1 oz'],['Finish','Acabado',say('Lead-free HASL','HASL sin plomo')],['Assembly / stencil','Ensamblaje / esténcil',say('Neither','Ninguno')]];
  const dl=node('dl','build-settings');
  for(const [en,es,value] of settings){const row=node('div');row.append(node('dt','',say(en,es)),node('dd','',value));dl.append(row);}
  const quote=link(say('Quote both boards at JLCPCB ↗','Cotizar las PCB en JLCPCB ↗'),'https://cart.jlcpcb.com/quote');quote.className='go';
  $('build-order-settings').replaceChildren(dl,node('p','micro',say('Upload each ZIP as a separate job. You need one left and one right board; confirm the minimum lot in each quote. Select each color shown above: color is not encoded in the ZIP. Let the importer detect the outline and inspect the internal cutouts.','Sube cada ZIP como un trabajo distinto. Necesitas una PCB izquierda y una derecha; confirma el lote mínimo de cada cotización. Elige el color indicado arriba: el ZIP no contiene el color. Deja que el importador detecte el contorno y revisa los recortes internos.')),quote);
 }
 function renderPrint({half=$('print-half').querySelector('[aria-pressed=true]').dataset.value,scope=$('print-scope').querySelector('[aria-pressed=true]').dataset.value,host=$('build-print-list'),fitHost=$('build-fit')}={}){
  const registry=inventory[current.variant],selected=selectedParts(current,registry,half,scope),caps=keycapPlan(current,catalog,family[current.variant].added||[],half);
  const rows=node('div','print-inventory');
  for(const side of scope==='caps'?[]:half==='both'?sides:[half]){
   rows.append(node('h4','',t('side.'+side)));
   for(const p of selected.filter(p=>p.side===side)){
    let label=p.id.includes('-case-')?catalog.case_styles[current.cases[side].style].label+' · '+say(p.id.endsWith('-base')?'base':'plate / upper shell',p.id.endsWith('-base')?'base':'placa / cubierta superior'):p.id.includes('-frame-')?say('Frame · ','Marco · ')+catalog.frame_styles[current.frames[side].style]:say('Switch-plate washer','Arandela de la placa de teclas')+' · H'+p.id.split('-').pop();
    const r=node('div','print-row'),name=node('span','',label),color=node('small','',Object.values(p.colors).filter((v,i,a)=>a.indexOf(v)===i).join(' · ').toUpperCase());
    r.dataset.printPart=p.id;name.append(color);r.append(name,node('strong','','1'));rows.append(r);
   }
  }
  if(scope!=='shells'){
   rows.append(node('h4','',say('Keycaps · ','Teclas · ')+caps.keys.length));
   for(const g of caps.groups){
    const row=node('div','print-row'),name=node('span','',g.label),color=node('small','',g.color.toUpperCase()),dot=node('i','color-dot');dot.style.setProperty('--sample',g.color);color.prepend(dot);name.append(color);row.append(name,node('strong','',String(g.count)));row.dataset.capCount=g.count;rows.append(row);
   }
  }
  const selection=say('Selected: ','Selección: ')+(half==='both'?t('seg.both'):t('side.'+half))+' · '+t('kit.'+scope);
  const pockets=scope!=='caps'&&fastenersOf(current)==='common-m2'?[node('p','micro',say('Plates and frames in this kit have the deeper head pockets for common M2 screws (heads up to Ø4 × 2 mm).','Las placas y los marcos de este kit llevan los alojamientos más profundos para tornillos M2 comunes (cabezas de hasta Ø4 × 2 mm).'))]:[];
  const counts=[];
  if(selected.length)counts.push(selected.length+' '+say('parts','piezas'));
  if(scope!=='shells')counts.push(caps.keys.length+' '+say('keycaps','teclas'));
  host.replaceChildren(details('build-print-contents',selection+' · '+counts.join(' + '),[...pockets,rows]));
  const samples=node('div','downloads');
  for(const [name,file] of scope==='caps'?[]:[[say('M2 thread sample','Muestra de rosca M2'),'coupon-m2-thread']])samples.append(link(name+' · STL ↓',raw('mechanical/revI/'+file+'.stl')));
  const seen=new Set();
  for(const g of caps.groups){if(seen.has(g.file))continue;seen.add(g.file);samples.append(link(say('Keycap sample · ','Muestra de tecla · ')+g.label+' ↓',raw(catalog.variants.find(v=>v.id===g.variant).path)));}
  const uses=printSpoolUses(current,selected,scope==='shells'?[]:caps.keys);
  function roleLabel(role){
   if(role==='base')return t('spool.role.base');
   if(role==='plate')return say('Switch plate','Placa de switches');
   if(role==='internals')return t('print.family.internals');
   if(role==='keycaps')return say('Keycaps','Teclas');
   return say('Frame','Marco')+' · '+(role==='body'?say('Body','Cuerpo'):t('role.'+role));
  }
  const palette=node('div','print-inventory filament-inventory');
  const chip=color=>{const dot=node('i','color-dot');dot.style.setProperty('--sample',color);return dot;};
  for(const {hex,chosen,roles} of uses){
   const spool=chosen||closestSwatch(hex),row=node('div','print-row'),design=node('span','',hex);
   design.prepend(chip(hex));design.append(node('small','',[...roles].map(roleLabel).join(', ')));
   const match=node('span','filament-pair');match.append(filamentReel(spool),filamentLabel(spool,chosen?'selected':'suggested'));row.append(design,match);palette.append(row);
  }
  const edit=node('button','',say('Choose spools and substitutes','Elegir bobinas y sustitutos'));
  edit.type='button';edit.onclick=()=>editFilaments(edit);
  const checkedDate=new Intl.DateTimeFormat(language(),{dateStyle:'medium',timeZone:'UTC'}).format(new Date(presetStock.checked+'T00:00:00Z'));
  const filaments=details('filament-guide',say('Match your filaments','Elige tus filamentos'),[
   node('p','micro',say('Preset spools were listed in stock in the US on '+checkedDate+'. Compare a printed sample in your light before buying.','Las bobinas de los temas figuraban disponibles en EE. UU. el '+checkedDate+'. Compara una muestra impresa con tu luz antes de comprar.')),
   palette,edit,...[...new Set(uses.map(({hex,chosen})=>(chosen||closestSwatch(hex)).series))].map(series=>link(series+' ↗',swatchSources[series]))
  ]);
  if(scope==='caps'){
   fitHost.replaceChildren(filaments,details('build-fit-details',say('Check keycap fit','Prueba el ajuste de las teclas'),[
    node('p','micro',say('Print one sample to check stem fit and travel. The 3MF keeps the finger surface up and enables supports under each keycap.','Imprime una muestra para comprobar el vástago y el recorrido. El 3MF orienta las teclas con la cara de los dedos arriba y activa los soportes debajo.')),samples
   ]));
   return;
  }
  // Each sentence names parts by the print list's names, and only parts this kit has.
  const spacers=selected.some(p=>/-washer-\d+$/.test(p.id)),keycaps=scope==='complete';
  const internals=spacers?say('Lay the M2 switch-plate washers flat.','Imprime planas las arandelas M2 de la placa de teclas.'):'';
  const capsText=keycaps?say('Keycaps print finger side up with supports under the body. Try one stem on your switch before printing the set.','Las teclas se imprimen con la cara de los dedos arriba y soportes debajo. Prueba un vástago en tu switch antes de imprimir el juego.'):'';
  const orientation=details('print-orientation',say('How the parts sit on the bed','Orientación de las piezas'),[
   node('p','micro',say('Bases sit floor down and switch plates lie flat. Their broad faces and the material around the switch cutouts run along the layers.','Las bases van con el piso sobre la cama y las placas quedan planas. El material alrededor de los huecos de los switches queda en el plano de las capas.')),
   node('p','micro',say('Display frames sit face down. On decorated frames, the bed finish transfers to the artwork.','Los marcos se imprimen boca abajo, con la cara visible sobre la cama. En los marcos decorados, la textura de la cama pasa al dibujo.')),
   ...[internals,capsText].filter(Boolean).map(text=>node('p','micro',text))
  ]);
  fitHost.replaceChildren(orientation,filaments,details('build-fit-details',say('Start with fit samples','Empieza con las muestras de ajuste'),[
   node('p','micro',say('Print one of each selected keycap shape, plus the M2 sample. Check stem fit, full key travel and that the screw grips before printing everything.','Imprime una de cada forma de tecla elegida, más la muestra M2. Revisa el encaje del vástago, el recorrido y que el tornillo agarre antes de imprimir todo.')),samples,
   ...printInstructions({keycaps})
  ]));
 }
 function printInstructions({keycaps}){
  return [list([
  say('Open the combined 3MF as a project. Bases and switch plates each take one filament. AMS multicolor preserves the four frame regions. The by-object preference and one-spool modes use the fused frame in its body color. Match the project colors to your spools, or use the fused frame STL in the ZIP for a single-color print.','Abre el 3MF conjunto como proyecto. Cada base y cada placa usa un filamento. AMS multicolor conserva las cuatro zonas del marco. Las opciones de preferir por objeto y de una bobina por cama usan el marco liso del color del cuerpo. Asigna tus bobinas o usa el STL del marco en el ZIP para imprimirlo en un solo color.'),
  (keycaps?say('Check the supports under the keycaps in the sliced preview. ','Revisa los soportes debajo de las teclas en la vista de laminado. '):'')+say('Studio generates the G-code when you slice. Print the plates first and test switch retention.','Studio genera el G-code al laminar. Imprime primero las placas y prueba la retención de switches.'),
  say('The M2 screws cut their own thread in the Ø2.1 mm pilots. Print the M2 sample first. If the screw will not start, clear the hole with a 2 mm drill or an M2 tap; if it turns without gripping, reprint the sample with −0.1 mm X-Y hole compensation. Drive them straight and stop when the head seats; do not overtighten.','Los tornillos M2 abren su propia rosca en los pilotos de Ø2.1 mm. Imprime primero la muestra M2. Si el tornillo no entra, repasa el agujero con una broca de 2 mm o un machuelo M2; si gira sin agarrar, reimprime la muestra con −0.1 mm de compensación de agujeros X-Y. Atornilla recto y detente cuando la cabeza asiente; no aprietes de más.')
 ])];}
 let solderView,solderKey,fullMap;
 function solderAppearance(){
  return Object.fromEntries(sides.map(side=>[side,{edition:pcbEdition(current,side),mask:pcbMask(current,side),battery:current.batteries[side]}]));
 }
 function renderAssembly(){
  const appearance=solderAppearance();
  const key=JSON.stringify([current.variant,language(),appearance]);
  if(key!==solderKey){
   const state=solderView?.solderState();solderView?.disconnectSolder();
   solderKey=key;solderView=node('section','solder-map');
   fullMap=link(say('Open the full-size soldering guide','Abrir la guía de soldadura a tamaño completo'),'');
   if(location.protocol==='file:'){
    fullMap.textContent=say('Save the full-size soldering guide','Guardar la guía de soldadura a tamaño completo');
    fullMap.onclick=async event=>{
     event.preventDefault();const file=current.variant+'-solder.html';
     try{const {html}=await portableSolder(current.variant,language(),solderView.solderState(),appearance);download(file,html,'text/html');}
     catch{$('build-shopping-status').textContent=say('Could not save the guide.','No se pudo guardar la guía.');}
    };
   }
   const url=new URL('solder.html',location.protocol==='file:'?'https://flankbd.com/explore/':location.href);
   url.searchParams.set('size',current.variant);url.searchParams.set('lang',language());
   for(const side of sides){
    url.searchParams.set(side+'Edition',appearance[side].edition);url.searchParams.set(side+'Mask',appearance[side].mask);url.searchParams.set(side+'Battery',appearance[side].battery);
   }
   mountSolderGuide(solderView,current.variant,language(),state?.side,true,{...appearance,...state,onFirmware:()=>$('build-nav').querySelector('[data-target=build-program]').click(),onChange(next){
    for(const [key,value] of Object.entries(next))url.searchParams.set(key,value);
    fullMap.href=url.href;
   }});
  }
  $('build-assembly').replaceChildren(solderView,fullMap);
  renderFinal();
 }
 function keyboardTest(interactive){
  const section=node('section','keyboard-test'),title=node('h3','',say('Test both halves together','Prueba las dos mitades juntas'));
  title.tabIndex=-1;section.append(title);
  const pictures=node('div','assembly-motion');
  for(const side of sides){
   const figure=node('figure'),img=node('img','assembly-preview assembly-still');
   figure.dataset.loading=say('Drawing this build…','Preparando la vista…');
   img.alt=say('Assembled '+side+' half','Mitad '+t('side.'+side).toLowerCase()+' ensamblada');
   img.width=340;img.height=264;liveImage(img,'finished-half',side,interactive);
   figure.append(img,node('figcaption','',t('side.'+side)));pictures.append(figure);
  }
  section.append(pictures,list([
   say('Power both halves. Connect the left half to the computer with a USB data cable and open a text editor. Press one letter on each half. Both should type through that single connection.','Enciende ambas mitades. Conecta la izquierda a la computadora con un cable USB de datos y abre un editor de texto. Pulsa una letra de cada lado. Las dos deben escribir por esa única conexión.'),
   say('If only the left types, check power on the right and that its UF2 matches the right half and keyboard size. If one key fails while its neighbours work, switch off and unplug before inspecting its two switch pins, socket joints and diode stripe.','Si solo escribe la izquierda, comprueba la alimentación de la derecha y que su UF2 corresponda al lado derecho y al tamaño del teclado. Si falla una sola tecla y sus vecinas funcionan, apaga y desconecta todo antes de revisar sus dos pines, las soldaduras del zócalo y la banda del diodo.'),
   say('Test all '+family[current.variant].keys_total+' keys, including release, thumb tap/hold and layer changes. Then unplug USB, pair the left half over Bluetooth and type one letter from each side again. The right half connects to the left automatically.','Prueba las '+family[current.variant].keys_total+' teclas, que se suelten, el toque y la pulsación larga de los pulgares y los cambios de capa. Desconecta el USB, empareja por Bluetooth la izquierda y vuelve a escribir una letra de cada lado. La derecha se enlaza automáticamente con la izquierda.'),
   say('With the correct cell polarity and charge rating verified, check each half on its own battery with USB unplugged. Turn SW1 on and charge each side in turn over USB. Unplug USB and confirm each half still runs from its cell. Unplug it if the cell or controller becomes unusually warm.','Con la polaridad y el límite de carga de la batería ya comprobados, prueba cada mitad alimentada por su batería con el USB desconectado. Enciende SW1 y carga cada mitad por turnos con el USB. Desconecta el cable y comprueba que cada mitad siga funcionando con su batería. Desconéctalo si la batería o el controlador se calientan de forma anormal.'),
   say('Power-cycle both halves and type again to check reconnection. After 15 minutes of inactivity with the stock firmware, wake the keyboard with a key and check input from both sides.','Apaga y enciende ambas mitades y vuelve a escribir para comprobar la reconexión. Con el firmware de fábrica, deja el teclado inactivo 15 minutos, despiértalo con una tecla y comprueba que ambos lados escriban.')
  ]));
  return section;
 }
 function renderFinal(host=$('build-final'),side=assemblySide,interactive=true){
  if(interactive){previewObserver.disconnect();for(const player of players.values())player.dispose();players.clear();}
  const size=family[current.variant];
  const steps=assemblySteps({cover:current.cases[side].cover,rim:current.cases[side].style==='rim',common:fastenersOf(current)==='common-m2',
   structural:3+Object.keys(size.fasteners?.[side]||{}).length,keys:size.keys_total,battery:current.batteries[side],side},say);
  if(!steps[assemblyIndex])assemblyIndex=0;
  function panel(step,index){
   const article=node('article','assembly-step'),head=node('div','assembly-head'),motion=node('div','assembly-motion'),parts=node('div','assembly-parts');
   article.dataset.assemblyStep=index;
   if(interactive)head.append(node('p','assembly-face',size.title+' · '+t('side.'+side)));
   const title=node('h4','',interactive?step.title:(index+1)+'. '+step.title);title.tabIndex=-1;head.append(title);
   for(const [id,caption,alt=caption] of step.views){
    // The saved plan and a view where nothing moves show one picture.
    if(interactive&&viewMoves(id)){
     const {figure,strip}=fitMotion(language(),{alt,caption,live:true});strip.classList.add('assembly-preview');
     players.set(strip,playAssembly(strip));
     if(!caption)figure.querySelector('figcaption').remove();
     liveImage(strip,id,side,true);motion.append(figure);
    }else{
     const figure=node('figure'),img=node('img','assembly-preview assembly-still');img.alt=alt;img.width=340;img.height=264;
     liveImage(img,id,side,interactive);figure.append(img);if(caption)figure.append(node('figcaption','',caption));motion.append(figure);
    }
   }
   const todo=node('ol');for(const line of step.steps)todo.append(node('li','',line));
   parts.append(node('h5','',say('Parts for this step','Piezas de este paso')),assemblyCards(step.parts,side,interactive),todo);
   if(step.note)parts.append(node('p','micro',step.note));
   article.append(head,motion,parts);return article;
  }
  if(!interactive){host.replaceChildren(node('h3','',t('side.'+side)),...steps.map(panel));return;}
  const half=node('div','assembly-half'),chooser=node('div','segments'),halfLabel=say('Half','Mitad');
  half.append(node('span','',halfLabel),chooser);chooser.setAttribute('role','group');chooser.setAttribute('aria-label',halfLabel);
  const choose=(next,index=assemblyIndex)=>{assemblySide=next;assemblyIndex=index;renderFinal();return $('build-final');};
  for(const s of sides){
   const b=node('button','',t('side.'+s));b.type='button';b.dataset.assemblySide=s;b.setAttribute('aria-pressed',String(s===side));
   b.onclick=()=>choose(s).querySelector('[data-assembly-side="'+s+'"]').focus({preventScroll:true});
   chooser.append(b);
  }
  const nav=node('nav','assembly-nav'),label=say('Assembly steps','Pasos de ensamble');nav.setAttribute('aria-label',label);
  // ← and Next move one step; the numbered buttons jump to any step, as in the soldering guide.
  const prev=node('button','','←'),pills=node('div','step-pills'),next=node('button'),nextLabel=say('Next','Siguiente'),arrow=node('span','',' →');
  prev.append(node('span','prev-label',say(' Previous',' Anterior')));
  arrow.setAttribute('aria-hidden','true');next.append(node('span','next-label',nextLabel),arrow);next.setAttribute('aria-label',nextLabel);
  prev.type=next.type='button';prev.dataset.move=-1;next.dataset.move=1;
  prev.title=say('Previous','Anterior');prev.setAttribute('aria-label',prev.title);
  pills.setAttribute('role','group');pills.setAttribute('aria-label',say('Step','Paso'));
  for(const [i,step] of steps.entries()){
   const b=node('button','',String(i+1)),name=(i+1)+'/'+steps.length+' · '+step.title;b.type='button';b.dataset.step=i;
   b.setAttribute('aria-label',name);b.title=name;b.onclick=()=>{show(i);reveal(b);};pills.append(b);
  }
  nav.append(prev,pills,next);
  const panels=steps.map(panel),finish=node('div','assembly-finish'),other=node('button','',say('Assemble the other half','Ensambla la otra mitad'));
  const test=node('button','',say('Test the complete keyboard','Probar el teclado completo')),result=keyboardTest(true);
  other.type=test.type='button';finish.append(other,test);
  test.onclick=()=>{
   result.hidden=false;result.style.setProperty('--assembly-nav-height',nav.offsetHeight+'px');
   result.querySelector('h3').focus({preventScroll:true});result.scrollIntoView({block:'start'});
  };
  // One step at a time. The others stay in the page, hidden, and their pictures are drawn when their turn comes.
  function show(index){
   assemblyIndex=index;prev.disabled=index===0;next.disabled=index===steps.length-1;
   for(const b of pills.children)b.setAttribute('aria-pressed',String(Number(b.dataset.step)===index));
   panels.forEach((article,i)=>{article.hidden=i!==index;});
   finish.hidden=index!==steps.length-1;
   result.hidden=true;
  }
  // Bring the new step's title under the two pinned bars, as the soldering guide does.
  function reveal(control){
   const panel=$('inspector'),inset=panel.getBoundingClientRect().top+$('build-nav').offsetHeight+nav.offsetHeight+8;
   panel.scrollBy({top:panels[assemblyIndex].getBoundingClientRect().top-inset,behavior:'instant'});
   if(control.disabled)(control===prev?next:prev).focus({preventScroll:true});   // keep the keyboard in the bar at either end
  }
  prev.onclick=()=>{show(assemblyIndex-1);reveal(prev);};next.onclick=()=>{show(assemblyIndex+1);reveal(next);};
  other.onclick=()=>{const host=choose(side==='left'?'right':'left',0);host.closest('#build-close').scrollIntoView({block:'start',behavior:'instant'});host.querySelector('[data-assembly-side][aria-pressed=true]').focus({preventScroll:true});};
  host.replaceChildren(half,nav,...panels,finish,result);show(assemblyIndex);
 }
 function renderFirmware(){
  const target=$('build-firmware');target.replaceChildren();
  for(const side of sides){const a=link('',raw('firmware/uf2/'+current.variant+'-'+side+'.uf2'));a.append(node('strong','',t('build.firmware.'+side)+' · UF2 ↓'),node('span','',say(side==='left'?'Central · USB / Bluetooth to your computer':'Peripheral · connects to the left half',side==='left'?'Central · USB / Bluetooth a tu computadora':'Periférica · se conecta a la mitad izquierda')));target.append(a);}
  target.append(link(say('Firmware sources & licenses','Fuentes y licencias del firmware'),'https://github.com/eduarbo/flan/blob/main/firmware/NOTICE.md'));
  const alternative=link(t('build.firmware.rightNoDisplay')+' · UF2 ↓',raw('firmware/uf2/'+current.variant+'-right-no-display.uf2'));
  $('build-firmware-alt').replaceChildren(details('build-single-display',say('Alternative: omit the right display','Alternativa: omitir la pantalla derecha'),[node('p','micro',say('The design above includes two displays. Use this file instead of the normal right UF2 only if you intentionally leave the right display out; reduce the shopping list to one display. Hiding a frame alone does not select this option.','El diseño de arriba incluye dos pantallas. Usa este archivo en lugar del UF2 derecho normal solo si decides omitir su pantalla; reduce entonces la compra a una pantalla. Quitar un marco no selecciona esta opción.')),alternative]));
  // Keys a larger size adds have no action on the Settings layer; Flan36 adds none.
  const added=family[current.variant].added||[],outer=added.some(ref=>/^K[0-3]0$/.test(ref)),numberRow=added.some(ref=>/^K4/.test(ref));
  const addedNote=outer&&numberRow?say(' The number-row and outer-column keys have no action on Settings.',' Las teclas de la fila numérica y de la columna exterior no tienen acción en Ajustes.')
   :outer?say(' The outer-column keys have no action on Settings.',' Las teclas de la columna exterior no tienen acción en Ajustes.')
   :numberRow?say(' The number-row keys have no action on Settings.',' Las teclas de la fila numérica no tienen acción en Ajustes.'):'';
  $('build-flash').replaceChildren(list([
   say('After the unpowered continuity check, leave both batteries and USB unplugged. Seat one nice!nano v2 in its two socket strips, USB-C facing the marked edge. Check BOOST is open, then connect the USB data cable. Double-tap reset to open its bootloader drive.','Después de comprobar continuidad sin energía, deja ambas baterías y el USB desconectados. Asienta el nice!nano v2 en sus dos tiras de zócalos, con USB-C hacia el borde marcado. Comprueba que BOOST esté abierto y conecta el cable USB de datos. Pulsa reset dos veces para abrir su unidad de arranque.'),
   say('Copy the matching '+family[current.variant].title+' left or right UF2 to that drive. Repeat for the other half. Use one firmware file per half.','Copia el UF2 '+family[current.variant].title+' izquierdo o derecho que corresponda a esa unidad. Repite en la otra mitad. Usa un archivo por mitad.'),
   say('Using the one data cable in turn, check each display and reset/bootloader recovery with its battery unplugged. Disconnect USB after each check. The left provides USB keyboard input; full-key and wireless tests follow assembly.','Usa el mismo cable de datos por turnos para verificar cada pantalla y la recuperación por reset/bootloader, con su batería desconectada. Desconecta USB tras cada prueba. La izquierda da la entrada de teclado por USB; las pruebas de teclas y radio siguen después del ensamble.')
  ]),details('build-keymap',say('Layers & Bluetooth controls','Capas y controles Bluetooth'),[list([
   say('Base: QWERTY. Left thumbs: Ctrl/Esc, Numbers, Shift/Space. Right: Shift/Enter, Symbols, GUI/Backspace. The first action is held, the second tapped.','Base: QWERTY. Pulgares izquierdos: Ctrl/Esc, Números, Shift/Espacio. Derechos: Shift/Enter, Símbolos, GUI/Backspace. La primera acción se mantiene; la segunda se pulsa.'),
   say('Numbers: digits, navigation and F keys. Symbols: punctuation, volume and Alt/Delete.','Números: dígitos, navegación y teclas F. Símbolos: puntuación, volumen y Alt/Delete.'),
   say('Settings: hold Symbols, then Numbers. The Q–P positions in the alphabetic block select Bluetooth profiles 1–5, clear the active profile, select BLE or USB, enter the bootloader or reset.'+addedNote+' Pair the left central with your computer.','Ajustes: mantén Símbolos y luego Números. Las posiciones Q–P del bloque alfabético seleccionan perfiles Bluetooth 1–5, borran el activo, eligen BLE o USB y entran al bootloader o reinician.'+addedNote+' Empareja la central izquierda con la computadora.')
  ],false)]));
  const flashRows=$('build-flash').querySelectorAll('ol:first-child > li');
  // The batteries stay unplugged and the socket strips are already soldered: only what each step handles.
  const sets=[['nano','reset','cable'],['nano','cable'],['view','reset','cable']];
  flashRows.forEach((li,i)=>{if(sets[i])li.append(guideCards(sets[i],language()));});
 }
 function update(config){
  // Mesh downloads can reapply the same build while someone is reading or playing a step.
  const inputs=JSON.stringify([config,language(),...['print-half','print-scope'].map(id=>$(id).querySelector('[aria-pressed=true]').dataset.value)]);
  if(inputs===renderedInputs)return;
  current=config;savedDetails=new Set([...$('build-workflow').querySelectorAll('details[open]')].map(d=>d.id));
  renderOverview();renderShopping();renderOrder();renderPrint();renderAssembly();renderFirmware();scheduleSection();
  for(const id of savedDetails){const d=$(id);if(d)d.open=true;}
  $('build-shopping-note').textContent=say('Quantities cover the complete keyboard, even when you export one half for printing. Mark parts you already have. Confirm price, stock and pack sizes at checkout.','Las cantidades cubren el teclado completo, aunque exportes una sola mitad para imprimir. Marca lo que ya tienes. Confirma precio, stock y tamaño de paquete al comprar.');
  $('build-shopping-note').append(' ',link(say('Reference costs ↗','Costos de referencia ↗'),'https://github.com/eduarbo/flan/blob/main/docs/parts.md#supply-check-2026-10-20'));
  renderedInputs=inputs;
 }
 return {update,showDisplayStep(){assemblyIndex=4;renderFinal();},showSolderStep:ref=>solderView?.showSolderStep(ref),capture:options=>({csv:csv(),guide:planHTML(options)})};
}
