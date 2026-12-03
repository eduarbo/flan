// SPDX-License-Identifier: GPL-3.0-or-later
// Preview gestures and durable pet time; stage decisions remain in C.
import {entries,firmwareCount} from './review-catalog.js';
import {tr} from './i18n.js';
export function createStudyControls({node,changed,now=()=>0}){
  const key='flan.otter.growth.v1',stages={17:255},actions={};
  let age=0,active=0,wall=Date.now(),lastActivity=0,lastSave=wall,shown='';
  try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.version===1&&Number.isSafeInteger(saved.age)&&saved.age>=0&&saved.age<=0xffffffff&&Number.isSafeInteger(saved.active)&&saved.active>=0&&saved.active<=saved.age&&Number.isSafeInteger(saved.at)&&saved.at>0&&saved.at<=wall){age=Math.min(0xffffffff,saved.age+Math.min(604800,Math.floor((wall-saved.at)/1000)));active=saved.active;}}catch{}
  function tick(){const now=Date.now(),elapsed=Math.max(0,Math.min(604800,Math.floor((now-wall)/1000)));if(elapsed){age=Math.min(0xffffffff,age+elapsed);if(!document.hidden&&now-lastActivity<6000)active=Math.min(age,active+Math.min(elapsed,5));wall=now;}if(now-lastSave>=60000)save();}
  function save(){try{localStorage.setItem(key,JSON.stringify({version:1,age,active,at:Date.now()}));lastSave=Date.now();}catch{}}
  addEventListener('pagehide',()=>{tick();save();});
  function state(){tick();return Object.fromEntries([17].map(id=>[id+firmwareCount,{age,active,stage:stages[id]??255,...actions[id]}]));}
  let gameBits=0,gameEdges=0,gameSerial=0,gameSurface=null,gameEvents=[],gameOverflow=false;
  const gameSources=new Map(),bindingRefs=new Map();
  const gameHost=document.getElementById('game-controls');
  function gameChanged(){
    const bits=[...gameSources.values()].reduce((a,b)=>a|b,0);
    if(bits===gameBits)return;
    gameEdges|=bits&~gameBits;gameBits=bits;gameSerial++;
    if(gameEvents.length>=64){gameEvents=[];gameOverflow=true;}
    if(!gameOverflow)gameEvents.push({at:Math.floor(now())>>>0,held:bits,serial:gameSerial});
    changed();
  }
  function pressGame(bit,source){gameSources.set(source,bit);gameChanged();}
  function releaseSource(source){gameSources.delete(source);gameChanged();}
  const gameKeys={ArrowUp:1,ArrowRight:2,ArrowDown:4,ArrowLeft:8,KeyW:16,KeyS:32,KeyA:64,KeyD:128,Enter:256,KeyR:512,Space:1024,KeyI:1,KeyK:4,KeyJ:8,KeyL:2};
  function releaseGame(){gameSources.clear();bindingRefs.clear();gameChanged();}
  function binding(bit,down){const count=Math.max(0,(bindingRefs.get(bit)||0)+(down?1:-1));bindingRefs.set(bit,count);if(count)pressGame(bit,'binding:'+bit);else releaseSource('binding:'+bit);}
  for(const type of ['keydown','keyup'])document.addEventListener(type,event=>{
    if(!gameSurface||!gameSurface.contains(document.activeElement)||event.isComposing||event.metaKey||event.ctrlKey||event.altKey)return;
    const bit=gameKeys[event.code];if(!bit)return;event.preventDefault();event.stopPropagation();
    if(type==='keydown')pressGame(bit,'key:'+event.code);else releaseSource('key:'+event.code);
  },true);
  window.addEventListener('blur',releaseGame);document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseGame();});
  function show(ids){
    const chosen=[...new Set(ids)].filter(id=>entries[id]?.study===17||(entries[id]?.study>=39&&entries[id]?.study<=41)),signature=chosen.join(',');if(signature===shown)return;shown=signature;gameSurface?.remove();gameSurface=null;gameSources.clear();bindingRefs.clear();gameChanged();gameEdges=0;if(gameHost)gameHost.hidden=true;node.hidden=!chosen.some(id=>entries[id].study<39);node.replaceChildren();
    for(const id of chosen){const e=entries[id],p=document.createElement('p');p.className='hint';p.textContent=e.name+' · '+e.description;node.append(p);
      if(e.study>=39&&e.study<=41&&!gameSurface){
        p.remove();const surface=document.createElement('div');surface.tabIndex=0;surface.className='game-controls';surface.setAttribute('role','group');surface.setAttribute('aria-label',tr('Controles del juego','Game controls'));
        const note=document.createElement('p');note.textContent=e.description;surface.append(note);
        const movement=document.createElement('div'),actions=document.createElement('div');movement.className='game-buttons';actions.className='game-buttons';surface.append(movement,actions);
        const buttons=e.study===39?[['↑',1],['←',8],['↓',4],['→',2]]:e.study===40?[['←',8],['→',2]]:[[tr('J1 ↑','P1 ↑'),16],[tr('J1 ↓','P1 ↓'),32],[tr('J2 ↑','P2 ↑'),1],[tr('J2 ↓','P2 ↓'),4]];
        for(const [label,bit]of [[tr('Jugar','Play'),256],...buttons,[tr('Pausa','Pause'),1024],[tr('Reiniciar','Restart'),512]]){
          const b=document.createElement('button');b.type='button';b.textContent=label;b.title=bit===256?tr('Jugar · Enter','Play · Enter'):bit===1024?tr('Pausa · Espacio','Pause · Space'):bit===512?tr('Reiniciar · R','Restart · R'):label;
          b.onpointerdown=event=>{event.preventDefault();surface.focus({preventScroll:true});b.setPointerCapture(event.pointerId);pressGame(bit,'pointer:'+event.pointerId);};
          for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>releaseSource('pointer:'+e.pointerId));
          b.onclick=event=>{if(event.detail===0){surface.focus({preventScroll:true});pressGame(bit,'click:'+bit);setTimeout(()=>releaseSource('click:'+bit),100);}};(bit>=256?actions:movement).append(b);
        }
        surface.addEventListener('focusout',event=>{if(!surface.contains(event.relatedTarget))releaseGame();});const status=document.createElement('span');status.className='hint';status.dataset.gameStatus='';surface.append(status);(gameHost||node).append(surface);if(gameHost)gameHost.hidden=false;gameSurface=surface;
        requestAnimationFrame(()=>surface.focus({preventScroll:true}));
      }
      if(e.study!==17)continue;
      const cap=3,label=document.createElement('label'),select=document.createElement('select');label.textContent=tr('Etapa de muestra','Sample stage');
      [tr('Primeros hábitos','First habits'),tr('Destreza','Skill'),tr('Compañía','Company'),tr('Vínculo y cuidados','Bond and care')].slice(0,cap+1).forEach((name,i)=>select.add(new Option(name,i)));select.add(new Option(tr('Natural · evoluciona con el tiempo','Natural · grows over time'),255));select.value=String(stages[e.study]);
      select.onchange=()=>{stages[e.study]=Number(select.value);if(select.value==='3')actions[e.study]={action:(actions[e.study]?.action||0)+1,kind:'care'};if(select.value==='2')actions[e.study]={action:(actions[e.study]?.action||0)+1,kind:'dive'};changed();};label.append(select);node.append(label);
      {const dive=document.createElement('button');dive.textContent=tr('Ver inmersión','Watch the dive');dive.onclick=()=>{stages[e.study]=2;select.value='2';actions[e.study]={action:(actions[e.study]?.action||0)+1,kind:'dive'};changed();};node.append(dive);}
      const progress=document.createElement('p');progress.className='hint';progress.dataset.petProgress=id;node.append(progress);
      const note=document.createElement('p');note.className='hint';note.textContent=tr('El progreso natural se conserva en este navegador. Desde el inicio come y busca alimento. A las 2 h gana destreza; a las 12 h recibe visitas. La actividad puede adelantar los hábitos. A los 2 días aparecen cuidados y compañía. Las etapas de muestra no adelantan tu progreso.','Natural progress is kept in this browser. From the start it eats and forages. At 2 h it gains skill; at 12 h it gets visitors. Activity can bring its habits forward. At 2 days, care and company appear. Sample stages do not advance your progress.');node.append(note);
    }
  }
  function report(data){
    for(const pair of data.designs?Object.values(data.designs):[data])for(const row of Object.values(pair)){
      const m=row.metrics;if(m.gameState!==null&&m.gameState!==undefined&&gameSurface){const status=gameSurface.querySelector('[data-game-status]');status.textContent=m.gameState&0xff?tr('En juego','Playing'):m.gameState&0xff00?tr('Partida terminada · Enter para volver a jugar','Game over · Enter to play again'):m.gameState&0x10000?tr('En pausa','Paused'):tr('Listo para jugar','Ready to play');}
      const progress=node.querySelector(`[data-pet-progress="${m.studyId}"]`);
      if(progress)progress.textContent=tr(`Progreso natural: ${Math.floor(m.petAge/3600)} h ${Math.floor(m.petAge/60)%60} min · ${['Primeros hábitos','Destreza','Compañía','Vínculo'][m.petStage]}`,`Natural progress: ${Math.floor(m.petAge/3600)} h ${Math.floor(m.petAge/60)%60} min · ${['First habits','Skill','Company','Bond'][m.petStage]}`);
    }
  }
  return {state,show,report,binding,games:()=>{const value={held:gameBits,pressed:gameEdges,serial:gameSerial,events:gameEvents,overflow:gameOverflow};gameEdges=0;gameEvents=[];gameOverflow=false;return value;},activity:()=>{lastActivity=Date.now();}};
}
