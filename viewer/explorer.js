// SPDX-License-Identifier: GPL-3.0-or-later
import {selectionOutline} from './selection-outline.js';
import * as THREE from 'three';
import {t,language} from './i18n.js';

// Each group's name, short name and note, in the page's language.
const parts={en:{
  lid:{name:'Display frame',short:'Frame',info:'Removable display frame. On Color rim it holds the display and clips to the case at both ends; on Solid and Level it rests over the display. Lifting it leaves the PCB and battery in place.'},
  keycaps:{name:'KLP Lamé keycaps',short:'Caps',info:'Original Choc-stem meshes. Choose a shape preset; color all keys, rows, columns or individual keys.'},
  display:{name:'nice!view display',short:'Display',info:'14 × 36 × 2.9 mm nice!view. Each screen shows the design the configurator’s firmware starts with, drawn by its own code: Bongo Cat on the left, Aquarium on the right. The UF2 files in Build show ZMK’s status screen. Flush frame details. Uses the supplied 7.00 mm connector pair. Glass sits 0.20 mm below the frame.'},
  base:{name:'Printed base',short:'Base',info:'Key-aligned local curves and a shared contour. Use Customize this part to choose a case. Native parts are editable in FreeCAD.'},
  plate:{name:'Switch plate',short:'Plate',info:'Holds the {n} switch positions and angles of {size}. Plate height: {h} mm.'},
  switches:{name:'Choc switches',short:'Switch',info:'Licensed KiSwitch Choc v1 housings, pins and stems.'},
  pcb:{name:'PCB',short:'PCB',info:'Custom wireless PCB with the Flan signature on the back. Choose a back-silkscreen edition in Design → PCB; each edition has its own Gerber package.'},
  battery:{name:'LiPo battery',short:'Battery',info:'Adafruit 1570 or 301230, on the case floor under the PCB. Use Customize this part to choose one.'},
  mcu:{name:'nice!nano v2 controller',short:'MCU',info:'nice!nano v2 with separate PCB, ENIG pads, mid-mount USB-C, ICs and passives.'},
  supports:{name:'Display support',short:'Mounts',info:'Printed display support. With the Color rim frame, the frame holds the display instead.'},
  connectors:{name:'Connectors & controls',short:'Ports',info:'Supplied nice!view connectors, specified Mill-Max controller sockets, battery connector, reset and power switch. Exact purchasing references are in the build guide.'},
  fasteners:{name:'Fasteners & feet',short:'Feet',info:'Internal M2 screws, five per half in Flan36 and up to eight in Flan54, that cut their own thread in the printed Ø2.1 mm pilots.'}
},es:{
  lid:{name:'Marco de pantalla',short:'Marco',info:'Marco de pantalla removible. En Color rim sujeta la pantalla y se engancha a la caja por ambos extremos; en Solid y Level queda apoyado sobre la pantalla. Al levantarlo, la PCB y la batería quedan en su sitio.'},
  keycaps:{name:'Keycaps KLP Lamé',short:'Keycaps',info:'Mallas originales con vástago Choc. Elige una forma; pinta todas las teclas, filas, columnas o teclas sueltas.'},
  display:{name:'Pantalla nice!view',short:'Pantalla',info:'nice!view de 14 × 36 × 2.9 mm. Cada pantalla muestra el diseño con el que arranca el firmware del configurador, dibujado por su propio código: Bongo Cat a la izquierda y Acuario a la derecha. Los UF2 de Armar muestran la pantalla de estado de ZMK. Detalles del marco al ras. Usa el par de conectores de 7.00 mm incluido. El vidrio queda 0.20 mm bajo el marco.'},
  base:{name:'Base impresa',short:'Base',info:'Curvas locales alineadas a las teclas y un contorno común. Usa Personalizar esta pieza para elegir una caja. Las piezas nativas se editan en FreeCAD.'},
  plate:{name:'Placa de switches',short:'Placa',info:'Sostiene las {n} posiciones y ángulos de switch de {size}. Altura de la placa: {h} mm.'},
  switches:{name:'Switches Choc',short:'Switch',info:'Carcasas, pines y vástagos Choc v1 de KiSwitch, con licencia.'},
  pcb:{name:'PCB',short:'PCB',info:'PCB inalámbrica a la medida, con la firma de Flan atrás. Elige una edición de serigrafía trasera en Diseño → PCB; cada edición tiene su propio paquete Gerber.'},
  battery:{name:'Batería LiPo',short:'Batería',info:'Adafruit 1570 o 301230, en el piso de la caja debajo de la PCB. Usa Personalizar esta pieza para elegir una.'},
  mcu:{name:'Controlador nice!nano v2',short:'MCU',info:'nice!nano v2 con PCB aparte, pads ENIG, USB-C de montaje medio, circuitos integrados y pasivos.'},
  supports:{name:'Soporte de pantalla',short:'Soportes',info:'Soporte impreso de la pantalla. Con el marco Color rim, el marco sostiene la pantalla.'},
  connectors:{name:'Conectores y controles',short:'Puertos',info:'Conectores incluidos del nice!view, zócalos Mill-Max especificados para el controlador, conector de batería, botón de reset e interruptor de encendido. Las referencias exactas de compra están en la guía de armado.'},
  fasteners:{name:'Sujetadores y patas',short:'Patas',info:'Tornillos M2 internos, cinco por mitad en Flan36 y hasta ocho en Flan54, que abren su propia rosca en los pilotos impresos de Ø2.1 mm.'}
}};
// A note's {n}, {size} and {h} come from the selected size and case.
export const partInfo=(id,vars={})=>{const part=parts[language()][id]??parts.en[id];return {...part,info:part.info.replace(/\{(\w+)\}/g,(_,k)=>vars[k]??'')};};

export const matchesPart=(o,ref)=>Boolean(ref)&&o.userData.group===ref.group&&(!ref.side||o.userData.side===ref.side)&&(!ref.key||o.userData.key===ref.key)&&(ref.objectIndex===undefined||o.userData.objectIndex===ref.objectIndex);

export function createExplorer({scene,camera,canvas,objects,onSelect,onClear,requestRender}){
  const $=id=>document.getElementById(id),ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),overlay=new THREE.Scene(),bounds=new Map(),highlights=new Map();
  const outline=selectionOutline();
  const xray=new THREE.MeshBasicMaterial({color:'#2785ff',transparent:true,opacity:.66,toneMapped:false,depthTest:false,depthWrite:false});
  const match=(o,ref)=>o.userData.installed!==false&&matchesPart(o,ref);
  const key=ref=>ref?JSON.stringify(ref):'';
  const refOf=o=>({group:o.userData.group,side:o.userData.side,key:o.userData.key,objectIndex:o.userData.objectIndex});
  let selected=null,hovered=null,moving=false,down=null,pointers=new Set(),pickTimer=0,revision=0,boxRevision=-1,highlightStamp='',visibilityStamp='',activeKey='';
  function refreshBounds(){
    if(boxRevision===revision)return;
    scene.updateMatrixWorld(true);
    for(const o of objects){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();bounds.set(o,o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}
    boxRevision=revision;
  }
  function hit(event){
    const rect=canvas.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);camera.updateMatrixWorld();ray.setFromCamera(pointer,camera);
    refreshBounds();const candidates=[],point=new THREE.Vector3();
    for(const o of objects)if(o.visible&&ray.ray.intersectBox(bounds.get(o),point))candidates.push({object:o,near:ray.ray.origin.distanceTo(point)});
    candidates.sort((a,b)=>a.near-b.near);let closest=null;
    for(const {object,near} of candidates){if(closest&&near>closest.distance+.001)break;const found=ray.intersectObject(object,false)[0];if(found&&(!closest||found.distance<closest.distance))closest=found;}
    return closest;
  }
  function setHover(ref){if(key(ref)===key(hovered))return;hovered=ref;requestRender();}
  function select(ref){selected=ref;hovered=null;onSelect(ref);requestRender();}
  function clear(){selected=null;hovered=null;onClear();requestRender();}
  canvas.addEventListener('pointerdown',e=>{pointers.add(e.pointerId);clearTimeout(pickTimer);hovered=null;down=pointers.size===1?{id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}:null;});
  canvas.addEventListener('pointermove',e=>{
    if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)down.moved=true;
    clearTimeout(pickTimer);if(pointers.size||e.pointerType==='touch'||moving)return;
    const event={clientX:e.clientX,clientY:e.clientY};pickTimer=setTimeout(()=>{const found=hit(event);setHover(found?refOf(found.object):null);canvas.style.cursor=found?'pointer':'';},55);
  });
  canvas.addEventListener('pointerup',e=>{const tap=down&&down.id===e.pointerId&&!down.moved&&pointers.size===1;pointers.delete(e.pointerId);down=null;if(tap){const found=hit(e);if(found)select(refOf(found.object));else clear();}});
  canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);down=null;clearTimeout(pickTimer);});
  canvas.addEventListener('pointerleave',()=>{clearTimeout(pickTimer);setHover(null);canvas.style.cursor='';});
  let previousKeys=null,hasOverlay=false;
  function update(editorKeys=null){
    const active=hovered||selected,stamp=key(hovered)+':'+key(selected)+':'+revision;
    if(stamp!==highlightStamp||editorKeys!==previousKeys){
      highlightStamp=stamp;previousKeys=editorKeys;
      const outlined=objects.filter(o=>o.visible&&(selected?match(o,selected):
        editorKeys&&o.userData.group==='keycaps'&&editorKeys.has(o.userData.side+':'+o.userData.key)));
      outline.set(outlined);
      for(const mesh of highlights.values())mesh.visible=false;
      const highlighted=hovered&&key(hovered)!==key(selected)?hovered:null;
      hasOverlay=false;
      for(const o of objects)if((o.visible||hovered)&&match(o,highlighted)){
        let mesh=highlights.get(o);if(!mesh){mesh=new THREE.Mesh(o.geometry,xray);highlights.set(o,mesh);overlay.add(mesh);}
        mesh.geometry=o.geometry;mesh.position.copy(o.position);mesh.rotation.copy(o.rotation);mesh.scale.copy(o.scale);mesh.visible=true;
        hasOverlay=true;
      }
    }
    // Hovering a row and selecting it share a highlight stamp, so the note tracks selection and visibility on its own.
    const shown=key(selected)+':'+revision;
    if(shown!==visibilityStamp){
      visibilityStamp=shown;
      if(selected)$('selection-visibility').textContent=objects.some(o=>o.visible&&match(o,selected))?'':t(selected.group==='lid'&&!objects.some(o=>match(o,selected))?'vis.frames':'vis.hidden');
    }
    if(activeKey!==key(active)){activeKey=key(active);for(const row of document.querySelectorAll('.part-row'))row.classList.toggle('is-highlighted',active?.group===row.dataset.group);}
  }
  function draw(renderer){
    if(hasOverlay){
      const auto=renderer.autoClear;
      try{renderer.autoClear=false;renderer.render(overlay,camera);}finally{renderer.autoClear=auto;}
    }
    outline.draw(renderer,camera);
  }
  return {update,draw,highlight:setHover,select,clear,
    invalidate(){revision++;requestRender();},layoutChanged(){requestRender();},cameraChanged(){requestRender();},
    tint(color){xray.color.set(color);requestRender();},
    motion(value){moving=value;clearTimeout(pickTimer);if(value)hovered=null;requestRender();},get selected(){return selected;}};
}
