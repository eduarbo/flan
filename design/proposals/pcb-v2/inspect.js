// SPDX-License-Identifier: GPL-3.0-or-later
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {STLLoader} from 'three/examples/jsm/loaders/STLLoader.js';

const el = id => document.getElementById(id);
const view = el('view');
const state = {side:0, choice:0, steps:0, theme:0, sensor:1};
let detail=false;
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
const colors = {dark:0x253237, ivory:0xffefd1, accent:0x89b9ac, plate:0x4e7074,
    brass:0xffbc35, flex:0xf39a24, body:0x29494b, glass:0x557577, pcb:0x176255, theme:0xe66836};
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
    const span = detail?Math.max(46,54*h/w):Math.max(state.steps ? 157 : 122, (state.choice===2?210:175)*h/w);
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
    if(detail){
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
    const central=data.costs.margins[1-state.side]-radio*minutes/60;
    const margin=(v)=>v<0?'exceso de '+Math.abs(v).toFixed(0):'margen de '+v.toFixed(0);
    const result=state.side?[central,sensor]:[sensor,central];
    el('extra').textContent='Izquierda, '+margin(result[0])+' µAh/día. Derecha, '+margin(result[1])+' µAh/día.';
    el('extra').style.color=Math.min(...result)<0?'#9c4523':'#195235';
}
function select(reframe){
    const {side,choice,steps,theme} = state;
    const which = side?'right':'left';
    const pad=choice===1&&state.sensor===1;
    if(!pad && detail){detail=false;reframe=true}
    el('detail').setAttribute('aria-pressed',String(detail));
    el('detail').textContent=detail?'Volver al teclado':'Ver flex y conector';
    const dims=data.flex[which];
    el('routing').textContent='Flex de '+dims.length.toFixed(2)+' mm · Tres curvas. Se separa el sensor por arriba. La cinta queda en J3 y la guía sale con el marco. El conector requiere prueba física.';
    for(const {mesh,group,hand,initial} of items){
        mesh.visible=hand===which && (group!=='insert'||(choice!==0&&!pad)) && (!['flex','flexguide','cup'].includes(group)||pad) && (!['pad','pinnacle','ball','fill','screen'].includes(group) ||
            group===['fill',state.sensor?'pinnacle':'pad','ball'][choice] || (choice===0&&group==='screen'));
        if(detail)mesh.visible=hand===which && (group==='flex'||group==='pinnacle');
        mesh.position.copy(initial);
        if(steps>=1&&group==='key') mesh.position.y+=36;
        if(steps>=2&&['outer','pad','pinnacle','ball','fill','cup'].includes(group)) mesh.position.z+=37;
        if(steps>=3&&group==='trim') mesh.position.z+=13;
        if(steps>=4&&['frame','screen','insert','flexguide'].includes(group)) mesh.position.z+=17;
        if(detail&&group==='pinnacle')mesh.position.z=initial.z+12;
    }
    mats.theme.color.setHex(themes[theme][0]);
    mats.accent.color.setHex(themes[theme][1]);
    for(const id of Object.keys(state)){
        Array.from(el(id).children).forEach((button,i)=>button.setAttribute('aria-pressed',String(state[id]===i)));
    }
    el('name').textContent=labels[choice];
    el('note').textContent=pad?'El aro de dos pestañas retiene el borde en el modelo. Falta medir el conector, confirmar la cara de contacto y probar el cierre.':details[choice];
    el('power').hidden=choice!==1;
    el('portrait').hidden=!pad||!side;
    if(pad&&side)portrait();
    el('dock').hidden=choice!==2;
    if(choice===2)statusPanel(which);
    energy();
    const check=data.checks[which];
    el('gap').textContent='Holgura nominal de carcasa '+check.trim_chassis.toFixed(2)+' mm · Guía del pasador '+check.pin_guide.toFixed(2)+' mm por lado.';
    el('action').textContent=detail?'Vista separada. El flex naranja queda conectado a J3. El extremo reforzado entra desde abajo. Se ocultan la cuna y el aro.':pad&&steps===4?'El marco y la guía salen juntos. El flex se queda en J3.':order[steps];
    el('hint').textContent=detail?'Flex en naranja · Conector en marfil':'Gira y acerca · Pasadores en amarillo';
    if(reframe) center();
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
            if(id==='steps'&&detail){detail=false; state[id]=i;select(true);return}
            state[id]=i;
            select(id==='choice'||id==='side');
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
    el('detail').onclick=()=>{detail=!detail;select(true)};
    for(const id of ['minutes','sessions','radio'])el(id).oninput=energy;
    el('reset').onclick=center;
    new ResizeObserver(resize).observe(view);
    select(true);
    el('loading').hidden=true;
}
load().catch(e=>{el('loading').textContent='No se pudo abrir el modelo en este navegador.';console.error(e);});
