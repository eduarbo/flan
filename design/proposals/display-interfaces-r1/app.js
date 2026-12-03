// SPDX-License-Identifier: GPL-3.0-or-later
import {createModel} from '../../../viewer/home/model.js';
import {themes} from '../../themes.json';
import {concepts,states,draw} from './pixels.js';
const $=id=>document.getElementById(id),screens={left:$('left'),right:$('right')};
let chosen=concepts[0],state='base',model=null,top=false;
const look={size:'flan36',theme:chosen.theme,case:'rim',keys:'original',frame:{left:'phone',right:'phone'},own:{left:false,right:false}};
for(const c of concepts){
 const card=document.createElement('button');card.className='card';card.type='button';card.dataset.id=c.id;card.style.setProperty('--accent',c.color);card.setAttribute('aria-label','Ver '+c.name);
 card.innerHTML=`<div class="card-head"><h3>${c.name}</h3><span class="card-number">${c.number}</span></div><p class="card-tag">${c.tag}</p><div class="pair"><canvas data-side="left" width="68" height="160"></canvas><canvas data-side="right" width="68" height="160"></canvas></div><div class="pair-labels"><span>IZQUIERDA</span><span>DERECHA</span></div>`;
 card.addEventListener('click',()=>select(c.id));$('cards').append(card);
}
for(const [id,s] of Object.entries(states)){const b=document.createElement('button');b.textContent=s.label;b.type='button';b.dataset.state=id;b.addEventListener('click',()=>setState(id));$('states').append(b);}
function redraw(){
 for(const card of document.querySelectorAll('.card')){card.setAttribute('aria-pressed',String(card.dataset.id===chosen.id));for(const can of card.querySelectorAll('canvas'))draw(can,card.dataset.id,can.dataset.side,state);}
 for(const side of ['left','right']){draw(screens[side],chosen.id,side,state);model?.setDisplay(side,screens[side]);}
 for(const b of $('states').children)b.setAttribute('aria-pressed',String(b.dataset.state===state));
}
async function select(id){chosen=concepts.find(c=>c.id===id);$('concept-tag').textContent=chosen.tag;$('concept-name').textContent=chosen.number+' / '+chosen.name;$('concept-description').textContent=chosen.description;$('concept-detail').textContent=chosen.detail;look.theme=chosen.theme;
 if(model){await model.apply(look,themes.find(t=>t.id===chosen.theme),{animate:false});}
 redraw();
}
function setState(id){state=id;redraw();}
$('view').addEventListener('click',()=>{top=!top;if(top)model?.topView();else model?.resetView();$('view').textContent=top?'Volver a vista 3D':'Ver desde arriba';});
window.conceptPreview={select,setState,draw,concepts,states,ready:false,inspect:()=>({concept:chosen.id,state})};
select(chosen.id);
(async()=>{model=createModel({canvas:$('keyboard'),packs:__CONCEPT_PACKS__});await model.init(look,themes.find(t=>t.id===chosen.theme));model.setExplode(0,{immediate:true});model.setStandby(false);redraw();window.conceptPreview.ready=true;})().catch(e=>{console.error(e);$('concept-detail').textContent='Las pantallas están listas; el modelo 3D no pudo cargar.';});
