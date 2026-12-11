// SPDX-License-Identifier: GPL-3.0-or-later
import maps from '../design/solder-boards.json' with {type:'json'};
import {portableSolder} from './solder-portable.js';
import {solderPhoto} from './solder-photo.js';
import {guideCards,stepParts,inspectionParts,batteryId} from './guide-parts.js';
import {solderMotion,fitCaption} from './solder-motion.js';
import styles from './solder-guide-styles.js';
// [reference prefix, seen from the underside, name, its instructions]. Each text is a Spanish/English pair;
// the board map marks every joint, and a close-up names the pads that must not be swapped.
const steps=[
 ['D',true,['Diodos','Diodes'],[
  ['La orientación importa. El extremo con la raya clara va en K, el lado donde se cierra el dibujo blanco de la placa. Al revés, esa tecla no funciona.','Orientation matters. The end with the pale stripe goes on K, the side where the white outline on the board closes. Reversed, that key will not work.'],
  ['Estaña un pad, sujeta el diodo con pinzas y recalienta ese pad para fijarlo. Comprueba la raya y suelda el otro extremo.','Tin one pad, hold the diode with tweezers and reheat that pad to tack it down. Check the stripe, then solder the other end.'],
  ['Repite en cada posición D. En esta vista, todas las rayas quedan a la derecha.','Repeat at every D position. In this view, every stripe sits on the right.']]],
 ['K',true,['Zócalos de teclas','Switch sockets'],[
  ['Pon cada zócalo Kailh Choc en el reverso, con sus dos tetones en los agujeros y la misma forma que el contorno blanco de la placa. Así sus dos terminales metálicos quedan sobre los pads con aro.','Place each Kailh Choc socket on the underside, its two posts in the holes and its shape matching the white outline on the board. Both metal tabs then land on the ringed pads.'],
  ['Presiónalo hasta que quede plano y suelda los dos terminales.','Press it down until it sits flat, then solder both tabs.']]],
 ['SW2',true,['Botón de reset','Reset button'],[
  ['Pon SW2 en el reverso con sus cuatro patas sobre los pads. Puede ir en cualquiera de los dos sentidos.','Place SW2 on the underside with its four legs on the pads. Either way round works.'],
  ['Fija una esquina, comprueba que las cuatro patas estén centradas y suelda las demás.','Tack one corner, check that all four legs are centred and solder the rest.'],
  ['Con la placa desconectada, mide entre RESET y GND. Debe haber continuidad solo mientras pulsas el botón.','With the board unpowered, probe between RESET and GND. They should connect only while the button is held.']]],
 ['SW1',false,['Interruptor de encendido','Power switch'],[
  ['Pon SW1 en la cara de teclas con la palanca hacia el borde interior, el que da a la otra mitad. Sus dos tetones entran en los agujeros de la placa.','Place SW1 on the key side with the lever toward the inner edge, the one facing the other half. Its two pins fit into the holes in the board.'],
  ['Fija una pestaña, comprueba que quede plano y suelda las otras tres pestañas y los tres contactos.','Tack one tab, check that it sits flat and solder the other three tabs and the three contacts.'],
  ['Mueve la palanca. Debe llegar a los dos topes.','Slide the lever. It should reach both stops.']]],
 ['J1',false,['Conector de batería','Battery connector'],[
  ['Mete el JST PH en J1 desde la cara de teclas, con la boca hacia las teclas, y suelda los dos pines por el reverso. Al revés, la batería quedaría con la polaridad invertida.','Insert the JST PH at J1 from the key side, its opening toward the keys, and solder both pins on the underside. Reversed, it would swap the battery polarity.'],
  ['Con la placa desconectada, usa continuidad para ver qué contacto del jack llega al pad 1 (BAT+).','With the board unpowered, use continuity to find which jack contact reaches pad 1 (BAT+).'],
  ['Mide la polaridad del enchufe de la batería antes de conectarlo. Su positivo debe coincidir con ese contacto.','Measure the polarity of the battery plug before connecting it. Its positive must meet that contact.']]],
 ['U1',false,['Zócalos y tiras del controlador','Controller sockets and headers'],[
  ['No compres aún. Las tiras Samtec pueden rozar el marco Color rim por la altura del USB-C. Si ya tienes Mill-Max 315-003, prueba un pin de repuesto con pinzas en un contacto sobrante. Si al soltarlo baila o se cae, no lo sueldes. No añadas BBL a esos zócalos. En el modelo, el USB-C choca con el marco Color rim.',
   'Hold off on buying Samtec. USB-C may hit the Color rim frame. Already have Mill-Max 315-003 sockets? Use tweezers to try a spare pin in an unused contact. If it rocks or falls out when released, do not solder it. Adding BBL headers to those sockets puts USB-C in the way of the Color rim frame.'],
  ['Desconecta USB y batería. Corta cada SL-114-G-19 por el contacto 13 y conserva 12 intactos. Si usas SL-112-G-19, ya trae 12. Pon dos zócalos en U1 con las bocas hacia arriba.',
   'Disconnect USB and battery. Cut each SL-114-G-19 through contact 13 to leave 12 intact, or use SL-112-G-19 as supplied. Place two sockets in U1 with the openings up.'],
  ['Encaja el lado corto (2,67 mm) de cada BBL-112-G-E en un zócalo. Conserva la barra de 12 pines. El fabricante admite hasta 2° de inclinación por pin. Presiona parejo y suelta. Ambas tiras deben sostenerse rectas sin ayuda. Si se ladean o bailan, detente.',
   'Seat the short end (2.67 mm) of each BBL-112-G-E in a socket. Keep the 12-pin carrier. The drawing allows up to 2° of pin sway. Press evenly and let go. Both headers must stand straight on their own. Stop if either tilts or rocks.'],
  ['Baja el nice!nano sin forzar las 24 puntas largas, con los componentes arriba y el USB-C hacia la flecha. Deja libres B+ y B− junto al puerto. Comprueba en ambos extremos que las placas queden paralelas, a unos 3,89 mm.',
   'Lower the nice!nano over all 24 long tails without forcing them, components up and USB-C toward the arrow. Leave B+ and B− beside the port empty. Check both ends for parallel boards about 3.89 mm apart.'],
  ['Antes de soldar, comprueba sin presión el marco y el USB-C. Si rozan, detente. Fija dos esquinas opuestas de cada placa y revisa la altura. Suelda los zócalos por debajo de la PCB y las tiras macho por arriba del nice!nano. Deja BOOST abierto. Recorta solo las puntas soldadas de arriba. Limita a 0,5 mm el saliente total, incluido el estaño.',
   'Dry-fit the frame and USB-C before soldering. Stop if they rub. Tack opposite corners on each board and recheck the height. Solder the sockets under the PCB and the headers on top of the nice!nano. Leave BOOST open. Trim only the soldered tails on top. Keep the entire joint within 0.5 mm above the board.'],
  ['Sin alimentar, comprueba la continuidad de los 24 contactos. Tras montar J2, comprueba que entren la pantalla, el marco y la clavija USB-C sin forzarlos. Repite en la otra mitad.',
   'With power disconnected, check continuity across all 24 contacts. After installing J2, test the screen, frame and USB-C plug for a free fit before repeating on the other half.']]],
 ['J2',false,['Zócalo de la pantalla','Display socket'],[
  ['Introduce el zócalo hembra en J2 desde la cara de teclas y suelda por el reverso. Sus patillas pueden sobresalir hasta 1 mm por debajo de la PCB.','Insert the female socket into J2 from the key side and solder on the underside. Its tails may stand up to 1 mm below the PCB.'],
  ['Mete las cinco colas cortas del conector macho por detrás de la pantalla. Suéldalas por la cara del cristal y recórtalas a 0.3 mm o menos. Conserva los postes largos, que son los que entran en J2.','Insert the five short header tails from behind the display. Solder them on the glass side and trim them to 0.3 mm or less. Keep the long posts, which plug into J2.'],
  ['Guarda la pantalla con el cabezal soldado para el ensamble. En Color rim con marco, primero se engancha la pantalla en el marco por el lado USB y después se conecta el conjunto a J2.','Set the display with its soldered header aside for assembly. On Color rim with a frame, fit the display into the frame from the USB end first, then plug the assembly into J2.']]]
];
// What each close-up shows, when its labels are not enough.
const closeups={
 U1:['RAW, RST y VCC del nice!nano quedan sobre estos mismos contactos.','RAW, RST and VCC on the nice!nano sit over these same contacts.'],
 J2:['Del 1 al 5 son MOSI, SCK, VCC, GND y CS, en el mismo orden que en el nice!view.','Pins 1 through 5 are MOSI, SCK, VCC, GND and CS, in the same order as on the nice!view.']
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
  parts:stepParts(prefix,battery),quantity:prefix==='U1'?{strip:2,pins:2,nano:1}:{}};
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

// A diode soldered between its pads, drawn at size: pale stripe over pad 1 (K).
function drawDiode(svg,[k,a]){
 const g=draw(svg,'g',{class:'diode',transform:`translate(${(k[0]+a[0])/2} ${(k[1]+a[1])/2}) rotate(${Math.atan2(k[1]-a[1],k[0]-a[0])*180/Math.PI})`});
 for(const x of [-1.9,1.2])draw(g,'rect',{x,y:-.32,width:.7,height:.64,rx:.08,fill:'#c9cfd2',stroke:'#182625','stroke-width':.06});
 draw(g,'rect',{x:-1.4,y:-.85,width:2.8,height:1.7,rx:.14,fill:'#24292c',stroke:'#0c1011','stroke-width':.1});
 draw(g,'rect',{x:.62,y:-.85,width:.46,height:1.7,fill:'#f5f3ea'});
 return g;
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
 <figure class="board-figure"><svg id="map" role="img"></svg></figure>
 <div class="part-step"><h3 id="parts-title"></h3><div id="part"></div><div id="instruction"></div></div><div id="motion"></div>
 <div id="detail" class="detail"></div></article>
 <p role="status" id="status"></p><button type="button" id="retry" hidden></button>
 <section id="final-inspection" hidden aria-labelledby="bench"><h3 id="bench" tabindex="-1"></h3><div id="inspection"></div><ol id="checks"></ol></section><div class="finish"><button type="button" id="other-side"></button><button type="button" id="firmware"></button></div><p id="origin" class="meta"></p><button type="button" id="portable"></button></main>`;
 host.toggleAttribute('data-embedded',embedded);host.toggleAttribute('data-live',true);
 const $=id=>root.getElementById(id);
 // The page of its own (solder.html or a saved copy) takes the guide's language and title.
 const standalone=!embedded&&host.parentElement===document.body;
 let lang=startLanguage(initialLanguage),index=Number(settings.step)||0;
 let size=Object.hasOwn(maps,sizeId)?sizeId:'flan36',side=initialSide==='right'?'right':'left';
 if(globalThis.flanSolderBuild)$('size-field').hidden=true;
 if(!Number.isInteger(index)||!steps[index])index=0;
 const tr=(es,en)=>lang==='es'?es:en;
 let visible=!embedded,observer,revision=0,photoRequest,photoKey;
 const optionsFor=side=>settings[side]||{};
 const query=new URLSearchParams(globalThis.flanSolderBuild?.query||(embedded?'':location.search));
 const getState=()=>({side,step:index});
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
  index=next;render();reveal($('heading').parentElement);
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
  const refs=Object.keys(board.parts).filter(r=>prefix==='D'||prefix==='K'?r.startsWith(prefix):r===prefix);
  const svg=$('map');svg.replaceChildren();svg.setAttribute('aria-label',descriptor+' · '+step.title);
  svg.setAttribute('viewBox',[left-2,top-4,width+4,height+6].join(' '));
  const photoAttrs={x:left,y:top,width,height,preserveAspectRatio:'none'};
  const overview=draw(svg,'image',photoAttrs);
  const pads=ref=>board.parts[ref].map(([x,y,n])=>[X(x),y,n]);
  for(const ref of refs){
   const points=pads(ref),b=boxFor(points),g=draw(svg,'g',{'data-ref':ref});
   const frame={x:b.left-1.5,y:b.top-1.3,width:b.right-b.left+3,height:b.bottom-b.top+2.6,rx:1.2,fill:'none'};
   // The sockets keep the board's own white outline in sight, which is what they are matched to.
   if(prefix==='K')for(const [x,y] of points)ring(g,x,y,1.65);
   else{
    draw(g,'rect',{...frame,stroke:'#182625','stroke-width':.85});
    draw(g,'rect',{...frame,stroke:refs.length>1?'#fff8dc':'#ffcf70','stroke-width':.4});
   }
   if(prefix==='D')drawDiode(g,points);
   label(g,(b.left+b.right)/2,b.top-1.9,ref,2.7);
  }
  // Every switch socket is soldered the same way and its two pads are already ringed on the board.
  const detail=$('detail'),images=[overview];detail.replaceChildren();detail.hidden=prefix==='K';
  detail.classList.toggle('pair',prefix==='D');
  function crop(x,y,w,h){
   const zoom=draw(detail,'svg',{viewBox:[x,y,w,h].join(' '),role:'img','aria-label':refs[0]+' · '+tr('Ampliación','Close-up')});
   images.push(draw(zoom,'image',photoAttrs));return zoom;
  }
  if(prefix==='D')drawDiodePair();else if(!detail.hidden)drawDetail();
  // The mark on the bare board, then the diode on it. Every position is the same.
  function drawDiodePair(){
   const points=pads(refs[0]),[[kx,y]]=points,cx=(kx+points[1][0])/2,out=Math.sign(kx-cx);
   for(const placed of [false,true]){
    const zoom=crop(cx-4.2,y-2.9,8.4,5.4),edge=cx+out*2.36;
    if(placed)drawDiode(zoom,points);
    else draw(zoom,'path',{d:`M${cx+out*.9} ${y-1}H${edge}V${y+1}H${cx+out*.9}`,fill:'none',stroke:'#ffcd70','stroke-width':.26,'stroke-linejoin':'round'});
    label(zoom,placed?cx+out*.85:kx,y-1.45,placed?tr('raya','stripe'):'K',placed?.8:1);
   }
   const note=document.createElement('p');note.textContent=tr('Izquierda: el dibujo de la placa se cierra del lado K. Derecha: el diodo puesto, con la raya de ese lado.','Left: the outline on the board closes on the K side. Right: the diode in place, stripe on that side.');
   detail.append(note);
  }
  function drawDetail(){
   const points=pads(refs[0]),b=boxFor(points);
   let zx=b.left-3.5,zy=b.top-3.5,zw=b.right-b.left+7,zh=b.bottom-b.top+7;
   if(prefix==='J1'){zx=b.left-9;zw=18;zy=b.top-4;zh=10;}
   if(prefix==='U1'){zx=b.left-3;zw=b.right-b.left+6;zy=b.top-5.5;zh=16;}
   const zoom=crop(zx,zy,zw,zh);
   if(prefix==='J1')drawJack(zoom,points);
   for(const [x,y,n] of points){
    if(prefix==='J1'||prefix==='J2'){
     if(n==='1')ring(zoom,x,y,.80);
     if(prefix==='J1')label(zoom,x+(side==='left'?1.9:-1.9),y+.04,n==='1'?'1 BAT+':'2 GND',1.12,{'data-pin':n,'text-anchor':side==='left'?'start':'end','dominant-baseline':'middle'});
     else label(zoom,x,y+2.05,n,1.2);
    }else if(prefix==='U1'&&['D1','RAW','RST','VCC'].includes(n)){
     if(n==='RAW')ring(zoom,x,y,.92);
     label(zoom,x+(n==='D1'?1.3:-1.3),y,n,1.25,{'text-anchor':n==='D1'?'start':'end','dominant-baseline':'middle'});
    }else if(prefix==='SW2'){
     ring(zoom,x,y,.65);label(zoom,x,y+(n==='1'?1.65:-1.25),n==='1'?'RESET':'GND',.95);
    }else if(prefix==='SW1')ring(zoom,x,y,.66);
   }
   if(prefix==='SW1')label(zoom,side==='left'?right+1.75:left-1.75,(b.top+b.bottom)/2,tr('palanca','lever'),.8,{'dominant-baseline':'middle'});
   if(prefix==='U1')label(zoom,(b.left+b.right)/2,b.top-2.5,'↑ USB-C',1.6);
   if(step.closeup){const note=document.createElement('p');note.textContent=step.closeup;detail.append(note);}
  }
  // The jack's own outline with its opening, which faces the keys on both halves.
  function drawJack(zoom,points){
   const [x,y,w,h]=board.bodies.J1,toLeft=points[0][0]>x+w/2,mouth=toLeft?x:x+w,depth=toLeft?1.5:-1.5;
   draw(zoom,'rect',{x,y,width:w,height:h,rx:.2,fill:'#f2efe4','fill-opacity':.28,stroke:'#f2efe4','stroke-width':.18});
   draw(zoom,'path',{d:`M${mouth} ${y+.7}h${depth}v${h-1.4}h${-depth}`,fill:'#172623','fill-opacity':.55,stroke:'#ffcd70','stroke-width':.22});
   label(zoom,mouth+depth*1.35,y+h/2,tr('boca','opening'),.95,{'text-anchor':toLeft?'start':'end','dominant-baseline':'middle'});
  }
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
    for(const img of images)img.setAttribute('href',url);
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
