// SPDX-License-Identifier: GPL-3.0-or-later
import maps from '../design/solder-boards.json' with {type:'json'};
import {portableSolder} from './solder-portable.js';
import {solderPhoto} from './solder-photo.js';
import {guideCards,stepParts,inspectionParts,batteryId} from './guide-parts.js';
import {solderMotion,fitCaption} from './solder-motion.js';
import styles from './solder-guide-styles.js';
// [reference prefix, seen from the underside, name, its instructions]. Each text is a Spanish/English pair;
// the close-up for each half identifies the pads on its actual board.
const steps=[
 ['D',true,['Diodos','Diodes'],[['Empieza con un solo 1N4148W (SOD-123). Estaña un pad, sujeta el diodo con pinzas y calienta ese pad para fijarlo. Comprueba la banda y suelda el otro extremo. Repite por cada referencia D.','Start with one 1N4148W (SOD-123). Tin one pad, hold the diode with tweezers and reheat the pad to tack it down. Check the stripe, solder the opposite end, then repeat at each D reference.']]],
 ['K',true,['Zócalos de teclas','Switch sockets'],[['Asienta cada zócalo Kailh Choc en el reverso. Alinea sus dos terminales metálicos con los dos pads resaltados y comprueba el asiento antes de soldarlos. Los switches se insertan después desde la cara de teclas.','Seat each Kailh Choc socket on the underside. Align both metal tabs with the two highlighted pads and check that the socket sits flush before soldering. The switches plug in later from the key side.']]],
 ['SW2',true,['Botón de reset','Reset button'],[['Antes de soldar, presenta SW2 en el reverso. Con la placa desconectada, pon una punta en RESET y otra en GND, en filas opuestas. Debe haber continuidad solo mientras mantienes pulsado el botón. Fija una esquina, comprueba la alineación y suelda los terminales restantes.','Before soldering, dry-fit SW2 on the underside. With the board unpowered, place one probe on RESET and the other on GND in the opposite row. They should connect only while the button is held. Tack one corner, check alignment and solder the remaining terminals.']]],
 ['SW1',false,['Interruptor de encendido','Power switch'],[['Presenta SW1 con la palanca hacia el borde interior. Comprueba que los dos tetones entren y que la palanca llegue a ambos topes en la abertura. Fija una pestaña, revisa el asiento y suelda las otras pestañas y los tres contactos.','Fit SW1 with the lever facing the inner edge. Check both guide pins seat and the lever reaches both stops at the opening. Tack one mounting tab, check the body sits flat, then solder the remaining tabs and all three contacts.']]],
 ['J1',false,['Conector de batería','Battery connector'],[['Inserta el JST PH en J1 desde la cara de teclas y suelda los pines por el reverso. El pad 1 es BAT+ y el 2 es GND. Comprueba la polaridad del enchufe real con un multímetro antes de conectarlo.','Insert the JST PH at J1 from the key side and solder the pins on the underside. Pad 1 is BAT+ and pad 2 is GND. Check the actual battery plug polarity with a multimeter before connecting it.']]],
 ['U1',false,['Zócalos del controlador','Controller sockets'],[
  ['Pon las dos tiras de 12 contactos en U1, con las bocas hacia arriba. Fija un extremo de cada tira, nivélalas y suelda sus patillas por el reverso.','Place both 12-contact strips in U1, openings up. Tack one end of each, level them, then solder their tails on the underside.'],
  ['Mete los 24 pines redondos en los zócalos. Baja el nice!nano sobre ellos hasta el fondo, con el USB-C hacia la flecha de la ampliación. Deja libres B+ y B−, los dos orificios más próximos al USB-C.','Push the 24 round pins into the sockets. Lower the nice!nano over them as far as it goes, USB-C toward the arrow in the close-up. Leave the two holes closest to USB-C, B+ and B−, empty.'],
  ['Comprueba que quede nivelado, con unos 3,88 mm entre la cara inferior del controlador y la cara superior de la PCB, y luego suelda los pines al controlador por arriba. Deja abierto el puente de carga BOOST.','Check that it sits level, its underside 3.88 mm above the PCB, then solder the pins to the controller from above. Leave the BOOST charging jumper open.']]],
 ['J2',false,['Zócalo de la pantalla','Display socket'],[
  ['Introduce el zócalo hembra en J2 desde la cara de teclas y suelda por el reverso. Sus patillas pueden sobresalir hasta 1 mm por debajo de la PCB.','Insert the female socket into J2 from the key side and solder on the underside. Its tails may stand up to 1 mm below the PCB.'],
  ['Coloca las cinco colas cortas del conector macho en la pantalla, suéldalas allí y recórtalas a 0.3 mm o menos sobre la PCB de la pantalla. Conserva los postes largos para el acoplamiento.','Insert the five short header tails into the display, solder them there and trim them to 0.3 mm or less above its board. Keep the long posts for mating.'],
  ['Identifica el pin 1 de J2 en esta mitad. Guarda la pantalla con el cabezal soldado para el ensamble. En Color rim con marco, primero se engancha la pantalla en el marco por el lado USB y después se conecta el conjunto a J2.','Locate pin 1 of J2 on this half. Set the display with its soldered header aside for assembly. On Color rim with a frame, fit the display into the frame from the USB end first, then plug the assembly into J2.']]]
];
// What each close-up shows.
const closeups={
 D:['K marca el pad 1 del render. Alinea aquí la banda del cátodo del diodo. El otro extremo es el ánodo (A).','K marks pad 1 on the render. Align the diode cathode stripe with this pad. The other end is the anode (A).'],
 J1:['Pin 1 positivo, pin 2 tierra. Con la PCB sin energía, usa continuidad para identificar el contacto del jack que llega al pad 1. Mide aparte el voltaje y la polaridad del enchufe de la batería y haz coincidir su positivo con ese contacto.','Pin 1 positive, pin 2 ground. With the board unpowered, use continuity to locate the jack contact connected to pad 1. Separately measure the battery plug voltage and polarity, then match its positive contact to that jack contact.'],
 U1:['Antes de soldar los pines, presenta el nice!nano con el USB-C hacia el borde indicado. Haz coincidir RAW, RST y VCC con el mapa. Los dos orificios B+ y B− del extremo USB del módulo quedan libres.','Before soldering the pins, dry-fit the nice!nano with USB-C at the indicated edge. Match RAW, RST and VCC to the map. Leave the two B+ and B− holes at the USB end of the module free.'],
 J2:['Haz coincidir los cinco pines del nice!view con J2 antes de soldar la tira de pines. Del 1 al 5 son MOSI, SCK, VCC, GND y CS. El pin 1 está marcado en la ampliación.','Match all five nice!view pins to J2 before soldering the header. Pins 1 through 5 are MOSI, SCK, VCC, GND and CS. Pin 1 is marked in the close-up.']
};
const checks=[['Inspecciona ambos lados con lupa. Busca puentes de estaño, pines sin soldar y diodos invertidos.','Inspect both faces under magnification for solder bridges, unsoldered pins and reversed diodes.'],
 ['Sin baterías, USB ni controladores, mide resistencia entre RAW y GND en U1 con SW1 en ambas posiciones. Compara las mitades cuando la lectura se estabilice. Si hay un corto o una mitad mide mucho menos que la otra, revisa la PCB antes de alimentarla. El zumbador puede pasar por alto una fuga.','With batteries, USB and controllers disconnected, measure resistance from RAW to GND at U1 in both SW1 positions. Compare the halves once the readings settle. If there is a short or one half reads much lower, inspect the PCB before applying power. A continuity beeper can miss leakage.']];
const tools=['iron','solder','tweezers'];
const sideNames={left:['Izquierda','Left'],right:['Derecha','Right']};
const pick=(lang,pair)=>pair[lang==='es'?0:1];
const faceOf=(lang,back)=>pick(lang,back?['Reverso · vista desde abajo','Underside · viewed from below']:['Cara de teclas · vista desde arriba','Key side · viewed from above']);
const titleOf=size=>size.replace('flan','Flan');

// One step for one half: its text, parts and close-up note.
export function solderStep(index,lang,{battery}={}){
 const [prefix,back,names,lines]=steps[index];
 return {prefix,back,title:pick(lang,names),face:faceOf(lang,back),
  lines:lines.map(line=>pick(lang,line)),
  closeup:closeups[prefix]?pick(lang,closeups[prefix]):'',caption:fitCaption(prefix,lang),
  parts:stepParts(prefix,battery),quantity:prefix==='U1'?{strip:2,pins:24,nano:1}:{}};
}
// Every step of both halves, for the saved and printed build plan.
export function solderSteps(size,lang,appearance={}){
 const node=(tag,text,className)=>{const n=document.createElement(tag);if(className)n.className=className;if(text)n.textContent=text;return n;};
 const list=lines=>{const ol=node('ol');for(const line of lines)ol.append(node('li',line));return ol;};
 const section=node('section','','solder-steps');
 section.append(node('h4',pick(lang,['Herramientas para soldar','Soldering tools'])),guideCards(tools,lang));
 for(const side of ['left','right']){
  const options=appearance[side]||{},half=node('section');half.dataset.solderHalf=side;
  half.append(node('h4',titleOf(size)+' · '+pick(lang,sideNames[side])));
  steps.forEach((_,i)=>{
   const step=solderStep(i,lang,{battery:options.battery}),article=node('article','','solder-step');
   article.append(node('h5',(i+1)+'. '+step.title),node('p',step.face,'micro'),list(step.lines));
   for(const note of [step.closeup,step.caption])if(note)article.append(node('p',note,'micro'));
   article.append(guideCards(step.parts,lang,{quantity:step.quantity}));half.append(article);
  });
  half.append(node('h5',pick(lang,['Antes de conectar energía','Before applying power'])),guideCards(inspectionParts,lang),list(checks.map(pair=>pick(lang,pair))));
  section.append(half);
 }
 return section;
}
const ns='http://www.w3.org/2000/svg';

function draw(parent,tag,attrs,text){
 const node=document.createElementNS(ns,tag);
 for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
 if(text)node.textContent=text;
 parent.append(node);return node;
}

function boxFor(points){
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 return {left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)};
}

function label(svg,x,y,text,scale,extra={}){
 return draw(svg,'text',{x,y,'font-size':scale,'font-weight':650,'text-anchor':'middle',
  'paint-order':'stroke','stroke-linejoin':'round',stroke:'#172623','stroke-width':scale*.27,fill:'white',...extra},text);
}

function ring(svg,x,y,r){
 draw(svg,'circle',{cx:x,cy:y,r,fill:'none',stroke:'#182625','stroke-width':r*.40});
 draw(svg,'circle',{cx:x,cy:y,r,fill:'none',stroke:'#ffcd70','stroke-width':r*.19});
}

// A link's language, else the visitor's choice shared with the explorer (flan.lang), else the browser's.
function startLanguage(requested){
 if(requested==='en'||requested==='es')return requested;
 try{const saved=localStorage.getItem('flan.lang');if(saved==='en'||saved==='es')return saved;}catch{}
 return /^es\b/i.test(globalThis.navigator?.language||'')?'es':'en';
}
const button=(data,text)=>`<button type="button" ${data}>${text}</button>`;

export function mountSolderGuide(host,sizeId,initialLanguage,initialSide='left',embedded=false,settings={}){
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>${styles}</style><main>
 <header><h1 id="title"></h1><div class="segments" id="language" role="group">${button('data-lang="en" lang="en"','EN')}${button('data-lang="es" lang="es"','ES')}</div></header>
 <p id="intro"></p><div class="tools"><div class="choice" id="size-field"><span id="sizeLabel"></span><div class="segments" id="size" role="group"></div></div><div class="choice"><span id="sideLabel"></span><div class="segments" id="side" role="group">${button('data-side="left"','')}${button('data-side="right"','')}</div></div></div>
 <details id="workbench-tools" hidden><summary id="tools-title"></summary><div id="tools-list"></div></details>
 <nav id="controls"><button type="button" id="prev">←<span id="prev-label"></span></button><div class="step-pills" id="step" role="group"></div><button type="button" id="next"><span id="next-label"></span><span aria-hidden="true"> →</span></button></nav>
 <article class="stage"><div class="step-head" aria-live="polite" aria-atomic="true"><p id="face"></p><h2 id="heading" tabindex="-1"></h2></div>
 <figure class="board-figure"><svg id="map" role="img"></svg><figcaption id="caption" class="meta"></figcaption></figure>
 <div class="part-step"><h3 id="parts-title"></h3><div id="part"></div><div id="instruction"></div></div><div id="motion"></div>
 <div class="pad-detail"><div class="reference"><h3 id="zoom-title"></h3><button type="button" id="overview-link"></button><div id="ref-field" class="stepper" role="group"><span id="ref-label" aria-hidden="true"></span><button type="button" id="ref-prev">‹</button><span id="ref-count"></span><button type="button" id="ref-next">›</button></div></div><div id="detail" class="detail"></div>
 <p role="status" id="status"></p><button type="button" id="retry" hidden></button></div></article>
 <section id="final-inspection" hidden aria-labelledby="bench"><h3 id="bench" tabindex="-1"></h3><div id="inspection"></div><ol id="checks"></ol></section><div class="finish"><button type="button" id="other-side"></button><button type="button" id="firmware"></button></div><p id="origin" class="meta"></p><button type="button" id="portable"></button></main>`;
 host.toggleAttribute('data-embedded',embedded);host.toggleAttribute('data-live',true);
 const $=id=>root.getElementById(id);
 // The page of its own (solder.html or a saved copy) takes the guide's language and title.
 const standalone=!embedded&&host.parentElement===document.body;
 let lang=startLanguage(initialLanguage),index=Number(settings.step)||0,selectedRef=settings.ref,refs=[];
 let size=Object.hasOwn(maps,sizeId)?sizeId:'flan36',side=initialSide==='right'?'right':'left';
 if(globalThis.flanSolderBuild)$('size-field').hidden=true;
 if(!Number.isInteger(index)||!steps[index])index=0;
 const tr=(es,en)=>lang==='es'?es:en;
 let visible=!embedded,observer,revision=0,photoRequest,photoKey;
 const optionsFor=side=>settings[side]||{};
 const query=new URLSearchParams(globalThis.flanSolderBuild?.query||(embedded?'':location.search));
 const getState=()=>({side,step:index,ref:selectedRef});
 host.solderState=getState;
 for(const id of Object.keys(maps))$('size').insertAdjacentHTML('beforeend',button('data-size="'+id+'"',titleOf(id)));
 $('step').innerHTML=steps.map((_,i)=>button('data-step="'+i+'"',String(i+1))).join('');
 const press=(group,attribute,value)=>{for(const b of $(group).children)b.setAttribute('aria-pressed',String(b.getAttribute(attribute)===value));};

 // The build panel has its own scroller and sticky section tabs. Scroll it once,
 // after the new step's height is known, leaving both sets of controls visible.
 function reveal(element){
  const panel=embedded?host.closest('#inspector'):null;
  const scroller=panel||document.scrollingElement;
  const inset=panel?panel.getBoundingClientRect().top+host.closest('#build-workflow').querySelector('#build-nav').offsetHeight:0;
  const top=$('controls').getBoundingClientRect().top;
  const heading=element.getBoundingClientRect().top;
  // At the start of the guide, leave the surrounding build page in place.
  if(heading<inset+$('controls').offsetHeight||heading>inset+$('controls').offsetHeight+16||top>inset+1)
   scroller.scrollBy({top:heading-inset-$('controls').offsetHeight-8,behavior:'instant'});
  if(root.activeElement?.disabled)$(index===0?'next':'prev').focus({preventScroll:true});
 }

 function changeStep(next){
  if(!steps[next])return;
  const wasPrevious=root.activeElement===$('prev');
  index=next;selectedRef=null;render();reveal($('heading').parentElement);
  if(wasPrevious&&index===0)$('next').focus({preventScroll:true});
 }

 host.showSolderStep=ref=>{
  const step=steps.findIndex(([prefix])=>prefix===ref);if(step>=0)changeStep(step);
 };

 function render(){
  const board=maps[size][side],battery=batteryId(optionsFor(side).battery);
  const step=solderStep(index,lang,{battery:optionsFor(side).battery}),{prefix,back}=step;
  host.lang=lang;
  if(standalone){document.documentElement.lang=lang;document.title=tr('Flan · Guía de soldadura','Flan · Soldering guide');}
  $('title').textContent=tr('Guía de soldadura Flan','Flan soldering guide');
  $('language').setAttribute('aria-label',tr('Idioma','Language'));press('language','data-lang',lang);
  $('intro').textContent=tr('Desconecta el USB y ambas baterías. Orienta la PCB por su contorno y los agujeros de montaje.','Disconnect USB and both batteries. Orient the PCB by its outline and mounting holes.');
  $('sizeLabel').textContent=tr('Tamaño','Size');$('size').setAttribute('aria-label',tr('Tamaño','Size'));press('size','data-size',size);
  $('sideLabel').textContent=tr('Mitad','Half');$('side').setAttribute('aria-label',tr('Mitad','Half'));press('side','data-side',side);
  for(const b of $('side').children)b.textContent=pick(lang,sideNames[b.dataset.side]);
  for(const b of $('step').children){
   const i=Number(b.dataset.step),name=`${i+1}/${steps.length} · ${pick(lang,steps[i][2])}`;
   b.setAttribute('aria-label',name);b.title=name;b.setAttribute('aria-pressed',String(i===index));
  }
  $('controls').setAttribute('aria-label',tr('Pasos de soldadura','Soldering steps'));
  $('step').setAttribute('aria-label',tr('Paso','Step'));
  $('prev').setAttribute('aria-label',tr('Anterior','Previous'));
  $('prev').title=tr('Anterior','Previous');
  const nextLabel=index===steps.length-1?tr('Revisar','Inspect'):tr('Siguiente','Next');
  $('prev-label').textContent=tr(' Anterior',' Previous');
  $('next-label').textContent=nextLabel;$('next').setAttribute('aria-label',nextLabel);
  $('prev').disabled=index===0;$('other-side').textContent=tr('Soldar la otra mitad','Solder the other half');
  $('firmware').hidden=index!==steps.length-1;$('firmware').textContent=location.protocol==='file:'&&!document.getElementById('build-program')?tr('Abrir firmware en flankbd.com →','Open firmware on flankbd.com →'):tr('Continuar a firmware →','Continue to firmware →');
  const descriptor=[titleOf(size),pick(lang,sideNames[side]),step.face].join(' · ');
  $('face').textContent=descriptor;$('heading').textContent=step.title;
  $('parts-title').textContent=tr('Piezas de este paso','Parts for this step');
  $('part').replaceChildren(guideCards(step.parts,lang,{quantity:step.quantity}));
  if(step.lines.length>1){
   const ol=document.createElement('ol');for(const line of step.lines){const li=document.createElement('li');li.textContent=line;ol.append(li);}
   $('instruction').replaceChildren(ol);
  }else $('instruction').textContent=step.lines[0];
  $('motion').replaceChildren(...(['K','U1','J2'].includes(prefix)?[solderMotion(prefix,side,lang)]:[]));
  const first=index===0,last=index===steps.length-1;
  $('workbench-tools').hidden=!first;
  if(first){
   $('tools-title').textContent=tr('Herramientas para soldar','Soldering tools');
   $('tools-list').replaceChildren(guideCards(tools,lang));
  }
  $('final-inspection').hidden=!last;
  const bounds=boxFor(board.outline),{left,right,top,bottom}=bounds,width=right-left,height=bottom-top;
  const X=x=>back?right+left-x:x;
  refs=Object.keys(board.parts).filter(r=>prefix==='D'||prefix==='K'?r.startsWith(prefix):r===prefix);
  if(!refs.includes(selectedRef))selectedRef=refs[0];
  const position=refs.indexOf(selectedRef);
  $('ref-field').hidden=refs.length<2;
  $('ref-label').textContent=tr('Posición','Position');$('ref-field').setAttribute('aria-label',tr('Posición','Position'));
  $('ref-count').textContent=(position+1)+'/'+refs.length;
  $('ref-prev').setAttribute('aria-label',tr('Posición anterior','Previous position'));$('ref-next').setAttribute('aria-label',tr('Posición siguiente','Next position'));
  $('ref-prev').disabled=position<=0;$('ref-next').disabled=position>=refs.length-1;
  const svg=$('map');svg.replaceChildren();svg.setAttribute('aria-label',descriptor+' · '+step.title);
  svg.setAttribute('viewBox',[left-2,top-4,width+4,height+6].join(' '));
  const photoAttrs={x:left,y:top,width,height,preserveAspectRatio:'none'};
  const overview=draw(svg,'image',photoAttrs);
  for(const ref of refs){
   const points=board.parts[ref].map(([x,y,n])=>[X(x),y,n]),b=boxFor(points),cx=(b.left+b.right)/2;
   const g=draw(svg,'g',{class:'photo-group','data-ref':ref});
   draw(g,'rect',{x:b.left-1.5,y:b.top-1.3,width:b.right-b.left+3,height:b.bottom-b.top+2.6,rx:1.2,fill:'transparent',stroke:'#182625','stroke-width':.85});
   draw(g,'rect',{x:b.left-1.5,y:b.top-1.3,width:b.right-b.left+3,height:b.bottom-b.top+2.6,rx:1.2,fill:'none',stroke:ref===selectedRef?'#ffcf70':'#fff8dc','stroke-width':.4});
   label(g,cx,b.top-1.9,ref,2.7);
   if(refs.length>1)g.onclick=()=>{
    selectedRef=ref;render();
    if(host.clientWidth<680)reveal($('zoom-title').parentElement);
   };
  }
  $('overview-link').textContent=tr('Ver la PCB','View board');
  $('caption').hidden=refs.length<2;
  $('caption').textContent=refs.length>1?tr('Elige una referencia para ampliar esas soldaduras.','Select a reference to enlarge those joints.'):descriptor;
  const points=board.parts[selectedRef].map(([x,y,n])=>[X(x),y,n]),b=boxFor(points);
  const detail=$('detail');detail.replaceChildren();$('zoom-title').textContent=tr('Detalle','Close-up')+' · '+selectedRef;
  let zx=b.left-3.5,zy=b.top-3.5,zw=b.right-b.left+7,zh=b.bottom-b.top+7;
  if(prefix==='J1'){zx=b.left-7;zw=16;zy=b.top-4;zh=10;}
  if(prefix==='U1'){zx=b.left-3;zw=b.right-b.left+6;zy=b.top-5.5;zh=16;}
  const zoom=draw(detail,'svg',{viewBox:[zx,zy,zw,zh].join(' '),role:'img','aria-label':selectedRef+' · '+tr('Ampliación','Close-up')});
  const closeup=draw(zoom,'image',photoAttrs);
  for(const [x,y,n] of points){
   if(prefix==='D'||prefix==='J1'||prefix==='J2'){
    if(n==='1')ring(zoom,x,y,prefix==='D'?1.0:.80);
    if(prefix==='J1')label(zoom,x+1.4,y+.04,n==='1'?'1 BAT+':'2 GND',1.12,{'data-pin':n,'text-anchor':'start','dominant-baseline':'middle'});
    else label(zoom,x,y+2.05,prefix==='D'?(n==='1'?'K':'A'):n,1.2);
   }else if(prefix==='U1'&&['D1','RAW','RST','VCC'].includes(n)){
    if(n==='RAW')ring(zoom,x,y,.92);
    label(zoom,x+(n==='D1'?1.3:-1.3),y,n,1.25,{'text-anchor':n==='D1'?'start':'end','dominant-baseline':'middle'});
   }else if(prefix==='SW2'){
    ring(zoom,x,y,.65);label(zoom,x,y+(n==='1'?1.65:-1.25),n==='1'?'RESET':'GND',.95);
   }else if(prefix==='SW1'&&n==='1'){
    ring(zoom,x,y,.65);label(zoom,x+(side==='left'?-1.4:1.4),y+(side==='left'?1.8:-1.2),'1 · ON',.95);
   }else if(prefix==='K'||prefix==='SW1'){
    ring(zoom,x,y,prefix==='K'?1.65:.66);
   }
  }
  if(prefix==='U1')label(zoom,(b.left+b.right)/2,b.top-2.5,'↑ USB-C',1.6);
  if(step.closeup){const note=document.createElement('p');note.textContent=step.closeup;detail.append(note);}
  if(last){
   $('inspection').replaceChildren(guideCards(inspectionParts,lang));
   $('bench').textContent=tr('Antes de conectar energía','Before applying power');$('checks').replaceChildren();
   for(const pair of checks){const li=document.createElement('li');li.textContent=pick(lang,pair);$('checks').append(li);}
  }
  $('origin').textContent=tr('Vistas de las PCB de fabricación.','Fabrication PCB views.');
  const credits=document.createElement('a');credits.href='https://github.com/eduarbo/flan/blob/main/components/README.md';
  credits.textContent=tr('Modelos y créditos','Models and credits');$('origin').append(' ',credits);
  $('portable').hidden=embedded||Boolean(globalThis.flanSolderBuild);
  $('portable').textContent=tr('Guardar guía sin conexión','Save guide offline');
  const token=++revision;
  const appearance=optionsFor(side),key=JSON.stringify([size,side,back,appearance.edition,appearance.mask]);
  const prepare=async()=>{
   if(!photoRequest||key!==photoKey){photoKey=key;photoRequest=solderPhoto(size,side,back,appearance);}
   try{
    const url=await photoRequest;
    if(token!==revision)return;
    for(const img of [overview,closeup])img.setAttribute('href',url);
    $('status').textContent='';$('retry').hidden=true;
   }catch(error){
    if(token===revision){
     photoRequest=null;$('status').textContent=tr('No se pudo cargar la vista de la PCB.','The PCB view could not load.');
     $('retry').textContent=tr('Reintentar','Retry');$('retry').hidden=false;
    }
    throw error;
   }
  };
  host.prepareSolderPhoto=prepare;
  if(visible)prepare().catch(()=>{});
  settings.onChange?.(getState());
 }
 for(const b of $('language').children)b.onclick=()=>{lang=b.dataset.lang;try{localStorage.setItem('flan.lang',lang);}catch{}render();};
 for(const b of $('size').children)b.onclick=()=>{size=b.dataset.size;render();};
 for(const b of $('side').children)b.onclick=()=>{side=b.dataset.side;render();};
 for(const b of $('step').children)b.onclick=()=>changeStep(Number(b.dataset.step));
 const moveRef=delta=>{const next=refs[refs.indexOf(selectedRef)+delta];if(next){selectedRef=next;render();}};
 $('ref-prev').onclick=()=>moveRef(-1);$('ref-next').onclick=()=>moveRef(1);
 $('prev').onclick=()=>changeStep(index-1);$('next').onclick=()=>{
  if(index<steps.length-1){changeStep(index+1);return;}
  reveal($('bench'));$('bench').focus({preventScroll:true});
 };
 $('other-side').onclick=()=>{side=side==='left'?'right':'left';changeStep(0);};
 $('firmware').onclick=()=>{
  if(settings.onFirmware){settings.onFirmware();return;}
  const local=document.getElementById('build-program');
  if(local){local.scrollIntoView();return;}
  location.href=new URL('?size='+size+'&lang='+lang+'#build-program',location.protocol==='file:'?new URL('/explore/','https://flankbd.com'):new URL('./',location.href)).href;
 };
 $('overview-link').onclick=()=>reveal($('heading').parentElement);
 $('portable').onclick=async()=>{
  $('portable').disabled=true;
  try{
   const appearance=Object.fromEntries(['left','right'].map(s=>[s,optionsFor(s)]));
   const {html}=await portableSolder(size,lang,getState(),appearance);
   const url=URL.createObjectURL(new Blob([html],{type:'text/html'})),link=document.createElement('a');
   link.href=url;link.download=size+'-solder.html';link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }catch{$('status').textContent=tr('No se pudo guardar la guía. Inténtalo de nuevo.','The guide could not be saved. Try again.');}
  finally{$('portable').disabled=false;}
 };
 $('retry').onclick=()=>host.prepareSolderPhoto().catch(()=>{});
 render();
 if(embedded){
  observer=new IntersectionObserver(entries=>{
   if(!entries.some(e=>e.isIntersecting))return;
   visible=true;observer.disconnect();host.prepareSolderPhoto().catch(()=>{});
  },{rootMargin:'160px'});observer.observe(host);
 }
 host.disconnectSolder=()=>observer?.disconnect();
}
