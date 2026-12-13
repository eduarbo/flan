// SPDX-License-Identifier: GPL-3.0-or-later
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js';

const el = id => document.getElementById(id);
const view = el('view');
const state = {side:0, choice:0, steps:0, theme:0, sensor:1, route:0, focus:0};
let detail=false, anchor=false, contacts=false, indexing=false;
const sample = [0,0];
const lcd = el('lcd');
const texture = new T.CanvasTexture(lcd);
texture.colorSpace = T.SRGBColorSpace;
texture.magFilter = T.NearestFilter;
function portrait(){
    const ctx=el('mini').getContext('2d');
    const raster=ctx.createImageData(68,160);
    const frame=atob(data.frames.portrait[sample[0]]);
    for(let y=0;y<160;y++)for(let x=0;x<68;x++){
        const i=160*x+159-y;
        const white=frame.charCodeAt(i>>3)&(1<<(i&7));
        raster.data.set(white?[230,238,222,255]:[22,44,44,255],4*(y*68+x));
    }
    ctx.putImageData(raster,0,0);
    Array.from(el('leftPower').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===sample[0])));
}
function statusPanel(hand){
    const side=state.side, index=sample[side];
    const frame=atob(data.frames[hand][index]);
    const ctx=lcd.getContext('2d');
    const raster=ctx.createImageData(160,68);
    for(let p=0;p<10880;p++){
        const i=side?p:10879-p;
        const white=frame.charCodeAt(i>>3)&(1<<(i&7));
        const k=p*4;
        raster.data[k]=white?230:22;
        raster.data[k+1]=white?238:44;
        raster.data[k+2]=white?222:44;
        raster.data[k+3]=255;
    }
    ctx.putImageData(raster,0,0);
    texture.needsUpdate=true;
    Array.from(el('supply').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    const mode=['3.8 V','USB','sin lectura'][index];
    lcd.setAttribute('aria-label',(side?'Derecha':'Izquierda')+' · '+mode+
        (side?(index===2?' · Sin enlace':' · Enlazada'):' · CFG · 61 palabras por minuto'));
}
const colors = {shell:0xe66836, dark:0x253237, ivory:0xffefd1, accent:0x89b9ac, plate:0x4e7074,
    brass:0xffbc35, flex:0xf39a24, first:0xf45235, unused:0xacb9af, body:0x29494b, glass:0x557577, pcb:0x176255, theme:0xe66836};
const themes = [[0xe66836,0xf2ac78], [0x435995,0xa4b9e0], [0x477d66,0xaaca92]];
const labels = ['Pantalla · nice!view','Touchpad · Ø23 mm','Extensión · 25 × 22 × 11 mm'];
const details = [
    'Dos clips verticales junto al USB y uno junto al pulgar sujetan el marco con su pantalla. El relleno ocupa el sitio del módulo. Falta medir la fuerza de retención.',
    'El soporte pasa sobre el marco. Se retira la pantalla para instalar el módulo. El sensor se representa con su envolvente cilíndrica.',
    'La pantalla pasa al extremo de la extensión. El contorno indica el espacio del trackball. La bola ilustra la posición de uso. Falta resolver la tensión de alimentación.'
];
const order = ['El chasis sostiene la placa y la batería. El aro de color se puede cambiar por separado.',
    'Sin alimentación, libera cada seguro por la ventana superior y extrae el pasador hacia el USB. El visor muestra la posición final, sin simular la flexión.',
    'Con el cable del accesorio desconectado, levanta el soporte o el relleno. Los ganchos salen hacia arriba.',
    'Levanta la carcasa exterior sin sacar los switches. El chasis, la placa y la batería permanecen juntos.',
    'El marco sale hacia arriba junto con la pantalla si está montada. Para cambiar el plate estructural sí hay que retirar las teclas, los switches y las fijaciones.'];
const regularSteps = Array.from(el('steps').children,b=>b.textContent);
const colorSteps = ['Armado','Pasador exterior','Relleno','Pestañas','Carcasa'];
const colorOrder = [
    'Variante de dos piezas. Cambia la cubierta de color sin retirar el módulo. El lateral de la electrónica y el marco quedan fijos.',
    'Con el teclado apagado, libera el seguro del borde opuesto al módulo. Saca solo ese pasador hacia el USB.',
    'Levanta el relleno de ese borde. El segundo pasador sigue sujetando el soporte del módulo.',
    'Separa las dos pestañas de color hacia fuera y mantenlas libres. Es una posición de prueba. Falta medir la fuerza.',
    'Levanta la pieza de color en vertical. El sensor, el flex, la pantalla si la hay y las teclas se quedan en su sitio.'
];
const camera = new T.OrthographicCamera(-1,1,1,-1,.1,1400);
camera.up.set(0,0,1);
const scene = new T.Scene();
const renderer = new T.WebGLRenderer({canvas:view.querySelector('canvas'), antialias:true, alpha:true, preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
const controls = new OrbitControls(camera, renderer.domElement);
controls.enablePan = false;
controls.minZoom = .62;
controls.maxZoom = 6;
const geometry = new Map(), loader = new STLLoader(), items = [];
const mats = Object.fromEntries(Object.entries(colors).map(([name,color]) => [name, new T.MeshStandardMaterial({
    color, roughness:name==='glass'?.28:.75, metalness:name==='brass'?.22:0
})]));
const key = new T.DirectionalLight(0xfff5e6, 2.2);
key.position.set(-100,-120,200);
const edge = new T.DirectionalLight(0xe2f5ff,1.05);
edge.position.set(30,150,75);
scene.add(key, edge, new T.HemisphereLight(0xffffff,0xdae7ea,1.62));
let queued=false;
function render(){
    if(queued)return;
    queued=true;
    requestAnimationFrame(()=>{queued=false;renderer.render(scene,camera)});
}
controls.addEventListener('change',render);

function resize(){
    const w = view.clientWidth, h = view.clientHeight;
    const span = indexing?Math.max(42,81*h/w):state.focus?Math.max(19,28*h/w):anchor?Math.max(10,16*h/w):detail?Math.max(46,54*h/w):Math.max(state.steps ? 157 : 122, (state.choice===2?210:175)*h/w);
    Object.assign(camera,{left:-span*w/h/2,right:span*w/h/2,top:span/2,bottom:-span/2});
    camera.updateProjectionMatrix();
    const size=renderer.getSize(new T.Vector2());
    if(size.x!==w||size.y!==h)renderer.setSize(w,h,false);
    render();
}
function center(){
    const side = state.side?-1:1;
    const x = 80+side*(state.choice===2?22:-3);
    controls.target.set(x,state.steps?-37:-48,state.steps*1.7+6);
    camera.position.set(x+side*66,-206,222);
    if(state.focus){
        const x=state.side?55:105;
        const y=state.focus===1?-4:-89;
        controls.target.set(x,y,state.steps===4?8:3);
        camera.position.set(x+side*93,y+(state.focus===1?95:-95),55);
    } else if(indexing){
        const x=data.sensor_x[state.side?'right':'left']+side*4;
        controls.target.set(x,-data.sensor_y,23);
        camera.position.set(x,-data.sensor_y-13,130);
    } else if(contacts){
        const x=data.j3[state.side?'right':'left'];
        controls.target.set(x,-25.6,data.boardTop);
        camera.position.set(x,-25.61,120);
    } else if(anchor){
        const x=data.j3[state.side?'right':'left']-2.5;
        controls.target.set(x,-25.1,11.9);
        camera.position.set(x-94,48,64);
    } else if(detail){
        const cx=data.contacts[state.side?'right':'left'][0][0]-2.75;
        controls.target.set(cx,-data.sensor_y,21);
        camera.position.set(cx-side*85,-145,66);
    }
    camera.zoom=1;
    controls.update();
    resize();
}
function energy(){
    const name=state.sensor?'Pinnacle':'Gen6s';
    const minutes=Number(el('minutes').value);
    const charge=data.costs.per_minute[name]*minutes;
    const free=data.costs.margins[state.side]-charge;
    el('use').textContent=minutes+' min/día';
    el('estimate').textContent=name+' · '+charge.toFixed(0)+' µAh/día. '+(free<0?'Exceso de ':'Quedan ')+Math.abs(free).toFixed(0)+' µAh/día '+(free<0?'sobre el presupuesto.':'de margen.');
    el('estimate').style.color=free<0?'#9c4523':'#195235';
    el('overhead').hidden=!state.sensor;
    el('flexInfo').hidden=!state.sensor;
    const sessions=minutes?Number(el('sessions').value):0;
    const radio=Number(el('radio').value);
    el('count').textContent=sessions;
    el('ua').textContent=radio+' µA';
    const c=data.costs.touch;
    const sensor=free-c.pull_minute*minutes-c.pause_session*sessions;
    const fast=Number(el('fast').value), slow=Number(el('slow').value);
    const cost=seconds=>sessions*(seconds*fast+(c.quiet_s-seconds)*slow)/3600;
    const tail=sideCost=>sideCost.toFixed(1)+' µAh/día';
    el('tails').hidden=!state.side;
    el('fastValue').textContent=fast+' µA';
    el('slowValue').textContent=slow+' µA';
    el('comparison').textContent='Tras mover, '+c.fast_s+' s rápidos y luego pausa hasta '+c.quiet_s+' s. Coste de las pausas de la izquierda '+tail(cost(c.fast_s))+'. Con una tecla al terminar, '+c.key_s+' s rápidos y '+tail(cost(c.key_s))+' en total. El margen inferior supone solo movimiento.';
    const central=data.costs.margins[1-state.side]-radio*minutes/60-(state.side?cost(c.fast_s):0);
    const margin=(v)=>v<0?'exceso de '+Math.abs(v).toFixed(0):'margen de '+v.toFixed(0);
    const result=state.side?[central,sensor]:[sensor,central];
    el('extra').textContent='Izquierda, '+margin(result[0])+' µAh/día. Derecha, '+margin(result[1])+' µAh/día.';
    el('extra').style.color=Math.min(...result)<0?'#9c4523':'#195235';
}
function select(reframe){
    const {side,choice,steps,theme,route,focus} = state;
    Array.from(el('steps').children).forEach((b,i)=>b.textContent=(route?colorSteps:regularSteps)[i]);
    const which = side?'right':'left';
    const pad=choice===1&&state.sensor===1;
    if(!pad && detail){detail=anchor=false;reframe=true}
    if(!detail||anchor)indexing=false;
    el('tabsView').hidden=!route||detail;
    el('indexView').setAttribute('aria-pressed',String(indexing));
    el('indexView').textContent=indexing?'Volver al teclado':'Ver centrado';
    if(!anchor)contacts=false;
    el('contacts').hidden=!anchor;
    el('contacts').setAttribute('aria-pressed',String(contacts));
    el('contacts').textContent=contacts?'Mostrar apoyo y cinta':'Ver contactos sin cinta';
    el('anchorView').setAttribute('aria-pressed',String(anchor));
    el('anchorView').textContent=anchor?'Volver al teclado':'Ver apoyo de J3';
    el('detail').setAttribute('aria-pressed',String(detail&&!anchor&&!indexing));
    el('detail').textContent=detail&&!anchor&&!indexing?'Volver al teclado':'Ver flex y conector';
    const dims=data.flex[which];
    el('routing').textContent=contacts?'De J3.1 a J3.5, '+data.signals.join(' · ')+'. Los otros cinco contactos quedan libres. Confirmar orientación y continuidad en frío.':anchor?'El pie se apoya en la U1. Dos capas de adhesivo en marfil unen el pie a la placa y al tramo recto de la cinta. Falta ensayar la fuerza de extracción.':'Flex de '+dims.length.toFixed(2)+' mm · Tres curvas. Se separa el sensor por arriba. La cinta queda en J3 y la guía sale con el marco. El sensor necesita centrado antes de insertar la cinta.';
    for(const {mesh,group,hand,initial} of items){
        mesh.visible=hand===which && (group!=='insert'||(choice!==0&&!pad)) && (!['flex','flexguide','cup'].includes(group)||pad) && (!['pad','pinnacle','ball','fill','screen'].includes(group) ||
            group===['fill',state.sensor?'pinnacle':'pad','ball'][choice] || (choice===0&&group==='screen'));
        if(group.startsWith('index_')){
            mesh.visible=hand===which && indexing;
            mesh.position.copy(initial);
            mesh.position.x+=(side?-1:1)*(group==='index_cup'?16:-16);
            continue;
        }
        if(['color','opened','keeper'].includes(group))mesh.visible=hand===which && !!route &&
            (group==='keeper'||group===(steps>=3?'opened':'color'));
        if(group==='trim'&&route)mesh.visible=false;
        if(detail)mesh.visible=!indexing&&hand===which && (group==='flex'||(group==='pinnacle'&&!anchor));
        if(contacts&&group==='flex')mesh.visible=false;
        if(group==='controller')mesh.visible=anchor && hand===which;
        mesh.position.copy(initial);
        if(steps>=1&&(group==='outerkey'||(!route&&group==='key')))mesh.position.y+=36;
        if(route){
            if(steps>=2&&group==='outer')mesh.position.z+=37;
            if(steps===4&&group==='opened')mesh.position.z+=focus?10:26;
            if(detail&&group==='pinnacle')mesh.position.z=initial.z+12;
            continue;
        }
        if(steps>=2&&['outer','pad','pinnacle','ball','fill','cup'].includes(group)) mesh.position.z+=37;
        if(steps>=3&&group==='trim') mesh.position.z+=13;
        if(steps>=4&&['frame','screen','insert','flexguide'].includes(group)) mesh.position.z+=17;
        if(detail&&group==='pinnacle')mesh.position.z=initial.z+12;
    }
    mats.shell.color.setHex(themes[theme][0]);
    mats.theme.color.setHex(themes[route?0:theme][0]);
    mats.accent.color.setHex(themes[route?0:theme][1]);
    for(const id of Object.keys(state)){
        Array.from(el(id).children).forEach((button,i)=>button.setAttribute('aria-pressed',String(state[id]===i)));
    }
    el('name').textContent=labels[choice];
    el('note').textContent=anchor?'Apoyo de tracción · J3.1 a J3.5. La cinta queda en la controladora cuando se retira el marco.':pad?'El aro de dos pestañas retiene el borde en el modelo. Falta medir el conector, confirmar la cara de contacto y probar el cierre.':details[choice];
    el('power').hidden=choice!==1;
    el('portrait').hidden=!pad||!side;
    if(pad&&side)portrait();
    el('dock').hidden=choice!==2;
    if(choice===2)statusPanel(which);
    energy();
    const check=data.checks[which];
    el('gap').textContent=anchor?'Paso mínimo entre el apoyo y la guía al retirar el marco · '+dims.gaps.anchor_guide.toFixed(3)+' mm en CAD.':'Holgura nominal de carcasa '+check.trim_chassis.toFixed(2)+' mm · Guía del pasador '+check.pin_guide.toFixed(2)+' mm por lado.';
    el('action').textContent=contacts?'La marca roja señala J3.1. La numeración se conserva en ambas mitades. El color es una ayuda del visor.':anchor?'La pieza azul sujeta el tramo recto del flex naranja. El puente deja sitio para los componentes de la U1.':detail?'Vista separada. El flex naranja queda conectado a J3. El extremo reforzado entra desde abajo. El juego de la cuna impide confiar en una inserción a ciegas. Se ocultan la cuna y el aro.':pad&&steps===4?'El marco y la guía salen juntos. El flex se queda en J3.':order[steps];
    el('hint').textContent=contacts?'Rojo · J3.1     /     Dorado · J3.2 a J3.5':anchor?'U1 · Vista del apoyo y los adhesivos':detail?'Flex en naranja · Conector en marfil':'Gira y acerca · Pasadores en amarillo';
    if(indexing){
        const fit=data.indexing;
        el('hint').textContent='Tres muescas · Vista desde la cara táctil';
        el('note').textContent='Probeta de centrado fuera del teclado. El modelo supone el perfil de las muescas. No insertar a ciegas.';
        el('action').textContent='Los círculos marcan cada guía y su muesca. En ambas mitades el sensor conserva la orientación. El conector queda hacia el pulgar.';
        el('routing').textContent='El extremo del flex alcanza el conector '+fit[which].unguided_mm+' mm antes de que entren las guías. Ensayar primero el centrado sin cinta.';
        el('gap').textContent='Margen de la punta en la simulación de las guías planas · '+fit.sweeps.flat.min_gap.toFixed(3)+' mm. Con 0.02 mm más de juego por cara aparecen posibles choques.';
    }
    if(route&&!detail){
        el('action').textContent=colorOrder[steps];
        el('hint').textContent=focus?'Pestaña de color · Apoyo fijo gris':'Solo carcasa · El módulo permanece fijo';
        el('gap').textContent='Separación mínima en el modelo entre cubierta y componentes del módulo en X · '+data.swap[which].fixed_x.toFixed(2)+' mm.';
    }
    if(reframe||(focus&&route)) center();
    else if(detail) render();
    else {
        const shift = new T.Vector3(0, (steps?-37:-48)-controls.target.y, steps*1.7+6-controls.target.z);
        controls.target.add(shift);
        camera.position.add(shift);
        controls.update();
        resize();
    }
}
async function load(){
    for(const [name,encoded] of Object.entries(data.meshes)){
        const bytes=Uint8Array.from(atob(encoded), c=>c.charCodeAt(0));
        const buffer=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        const g=loader.parse(buffer);
        g.computeVertexNormals();
        geometry.set(name,g);
    }
    for(const [hand,name,group,color,at,angle] of data.parts){
        let mesh=new T.Mesh(geometry.get(name),mats[color]);
        if (name.endsWith('-trackball.stl')){
            const solid=mesh.geometry;
            solid.computeBoundingBox();
            const center=solid.boundingBox.getCenter(new T.Vector3());
            const size=solid.boundingBox.getSize(new T.Vector3());
            mesh=new T.Group();
            const frame=new T.LineSegments(new T.EdgesGeometry(solid),new T.LineBasicMaterial({color:0x426960,transparent:true,opacity:.42}));
            const pcb=new T.Mesh(new T.BoxGeometry(size.x,size.y,1.6),mats.pcb);
            const carrier=new T.Mesh(new T.BoxGeometry(13,13,4),mats.dark);
            const ball=new T.Mesh(new T.SphereGeometry(4,32,24),mats.brass);
            pcb.position.set(center.x,center.y,center.z-size.z/2+.8);
            carrier.position.set(center.x,center.y,center.z-1.9);
            ball.position.set(center.x,center.y,center.z+size.z/2-4);
            mesh.add(frame,pcb,carrier,ball);
        }
        if(name.endsWith('-u1.stl')){
            // The STEP core omits the outer layers. Show the nominal J3 pad plane.
            const x=data.j3[hand];
            for(let i=0;i<10;i++){
                const pad=new T.Mesh(new T.BoxGeometry(.6,1.2,.045),i===0?mats.first:i<5?mats.brass:mats.unused);
                pad.position.set(x-4.5+i,-25.6,data.boardTop-.0225);
                mesh.add(pad);
            }
            const [a,b,front,rear]=data.landing;
            const mask=new T.Mesh(new T.BoxGeometry(b-a,rear-front,.045),mats.pcb);
            mask.position.set(x+(a+b)/2,-(front+rear)/2,data.boardTop-.0225);
            mesh.add(mask);
        }
        if(group.startsWith('index_')){
            const ref=data.indexing.assumptions;
            const marker=new T.MeshBasicMaterial({color:0xf2ae38,side:T.DoubleSide});
            for(const angle of ref.directions){
                const rad=angle*Math.PI/180;
                const spot=new T.Mesh(new T.RingGeometry(1.55,1.78,48),marker);
                spot.position.set(data.sensor_x[hand]+ref.round_radius*Math.cos(rad),-data.sensor_y+ref.round_radius*Math.sin(rad),24.58);
                mesh.add(spot);
            }
        }
        if(name.endsWith('-ribbon.stl')){
            // Surface markers reuse the actual B.Cu finger spacing. No added stock.
            for(const [x,y,z,w,h] of data.contacts[hand]){
                const marker=new T.Mesh(new T.PlaneGeometry(w,h),mats.brass);
                marker.rotation.x=Math.PI/2;
                marker.position.set(x,y-.002,z);
                mesh.add(marker);
            }
        }
        if(group==='ball' && name.endsWith('-display.stl')){
            // Local center of the glass in revI. Compensate the carrier angle.
            const image=new T.Mesh(new T.PlaneGeometry(28,11.9),new T.MeshBasicMaterial({map:texture}));
            image.position.set(hand==='left'?123:37,-33.8,14.32);
            image.rotation.z=-angle*Math.PI/180;
            mesh.add(image);
        }
        mesh.position.set(...at);
        mesh.rotation.z=angle*Math.PI/180;
        scene.add(mesh);
        items.push({mesh,hand,group,initial:mesh.position.clone()});
    }
    for(const id of Object.keys(state)){
        Array.from(el(id).children).forEach((button,i)=>button.onclick=()=>{
            if(id==='route'){
                state.steps=state.focus=0;
                detail=anchor=contacts=false;
            }
            if(id==='steps'&&detail){detail=anchor=false; state[id]=i;select(true);return}
            state[id]=i;
            select(['choice','side','route','focus'].includes(id));
        });
    }
    Array.from(el('leftPower').children).forEach((button,i)=>button.onclick=()=>{
        sample[0]=i;
        portrait();
    });
    Array.from(el('supply').children).forEach((button,i)=>button.onclick=()=>{
        sample[state.side]=i;
        statusPanel(state.side?'right':'left');
        render();
    });
    el('detail').onclick=()=>{state.focus=0;detail=indexing||anchor||!detail;indexing=anchor=false;select(true)};
    el('indexView').onclick=()=>{state.focus=0;detail=indexing=!indexing;anchor=false;select(true)};
    el('contacts').onclick=()=>{contacts=!contacts;select(true)};
    el('anchorView').onclick=()=>{state.focus=0;detail=anchor=!anchor;select(true)};
    for(const id of ['minutes','sessions','radio','fast','slow'])el(id).oninput=energy;
    el('reset').onclick=center;
    new ResizeObserver(resize).observe(view);
    select(true);
    el('loading').hidden=true;
}
load().catch(e=>{el('loading').textContent='No se pudo abrir el modelo en este navegador.';console.error(e);});
