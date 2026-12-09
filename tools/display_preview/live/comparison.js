// SPDX-License-Identifier: GPL-3.0-or-later
import {entries,activeEntries,matches} from './review-catalog.js';
import {pagination} from './pagination.js';
import {tr} from './i18n.js';
export function createComparison({changed,openDesign}){
  const $=id=>document.getElementById(id),grid=$('comparison-grid'),cards=new Map(),visible=new Set(),themes={};
  const query=new URLSearchParams(location.search),requested=(query.get('compare')||'').split(',').filter(Boolean).map(Number);
  const selected=new Set(requested.filter(id=>activeEntries.some(e=>e.id===id)));
  // A phone tall enough for two rows of cards shows both, instead of one row over an empty half.
  let search='',page=0,size=innerWidth<761?(innerHeight>=820?4:2):innerHeight<760?3:6,selectionOnly=selected.size>0;
  // How many designs a page shows: the screen's own default, or one of these. A link may ask for another count.
  const sizes=[1,2,3,4,6,8,12],fitted=size;
  const perPage=Number(query.get('perPage'));if(Number.isInteger(perPage)&&perPage>=1&&perPage<=12)size=perPage;
  let running=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{const saved=JSON.parse(localStorage.getItem('flan.review.themes.v1'));for(const e of activeEntries)if(['dark','light'].includes(saved?.[e.id]))themes[e.id]=saved[e.id];}catch{}
  const theme=id=>themes[id]||'dark';
  const filtered=()=>activeEntries.filter(e=>matches(e,'all',search)&&(!selectionOnly||selected.has(e.id)));
  const pageIds=()=>filtered().slice(page*size,page*size+size).map(e=>e.id);
  const observer=new IntersectionObserver(list=>{for(const e of list){const id=Number(e.target.dataset.compareDesign);if(e.isIntersecting)visible.add(id);else visible.delete(id);}changed();},{threshold:.01});
  function fit(){
    if(!grid.clientWidth)return;
    const count=pageIds().length;if(!count)return;
    const width=grid.clientWidth,gap=10;
    const flow=innerWidth<761||innerHeight<550||Math.ceil(count/Math.max(1,Math.floor((width+gap)/175)))*215>innerHeight-grid.offsetTop;
    $('comparison').toggleAttribute('data-scroll',flow);
    const sample=[...cards.values()].find(c=>!c.hidden),pair=sample.querySelector('.comparison-pair'),canvas=pair.querySelector('canvas');
    const cs=getComputedStyle(sample),px=(s,n)=>parseFloat(s[n])||0;
    const chrome=px(cs,'paddingTop')+px(cs,'paddingBottom')+2+px(cs,'rowGap')*2+
      sample.querySelector('.compare-heading').offsetHeight+sample.querySelector('.card-actions').offsetHeight+pair.offsetHeight-canvas.clientHeight;
    // Snap native pixels to whole physical pixels, including Retina half steps.
    const snap=h=>h>=160?Math.floor(h/160*devicePixelRatio)*160/devicePixelRatio:Math.max(64,Math.floor(h));
    let columns=1,height=0,best=-Infinity;
    if(flow){
      const limit=innerWidth<761?(width<350?1:2):Math.max(1,Math.floor((width+gap)/185));
      columns=Math.min(count,limit);height=Math.min(320,((width-gap*(columns-1))/columns-42)/.85);
    }
    else for(let c=1;c<=Math.min(count,Math.max(1,Math.floor((width+gap)/165)));c++){
      const rows=Math.ceil(count/c),h=Math.min(((width-gap*(c-1))/c-42)/.85,(grid.clientHeight-10-gap*(rows-1))/rows-chrome,480);
      const scale=snap(h),shape=Math.abs(Math.log(((width-gap*(c-1))/c)/((grid.clientHeight-gap*(rows-1))/rows)));
      const score=scale-shape*8-(c*rows-count)*10;if(score>best){best=score;height=h;columns=c;}
    }
    grid.style.setProperty('--columns',columns);grid.style.setProperty('--rows',Math.ceil(count/columns));
    grid.style.setProperty('--screen-height',snap(height)+'px');
  }
  function refresh(){
    const count=filtered().length;page=Math.min(page,Math.max(0,Math.ceil(count/size)-1));const shown=new Set(pageIds());
    for(const [id,card] of cards){card.hidden=!shown.has(id);card.querySelector('input').checked=selected.has(id);}
    $('comparison-count').textContent=tr(`${selected.size} seleccionados`,`${selected.size} selected`);
    $('compare-selection').disabled=!selected.size;$('compare-selection').setAttribute('aria-pressed',String(selectionOnly));
    $('comparison-empty').hidden=!!count;
    pagination($('comparison-pages'),{count,size,page,change:n=>{page=n;refresh();}});
    for(const b of $('comparison-quantity').children)b.setAttribute('aria-pressed',String(Number(b.dataset.size)===size));
    const url=new URL(location.href);if(size===fitted)url.searchParams.delete('perPage');else url.searchParams.set('perPage',size);if(selectionOnly)url.searchParams.set('compare',[...selected].join(','));else url.searchParams.delete('compare');
    url.searchParams.delete('group');window.history.replaceState(null,'',url);
    fit();changed();
  }
  for(const e of activeEntries){
    const {id,name}=e,card=document.createElement('article');card.className='comparison-card';card.dataset.compareDesign=id;
    const heading=document.createElement('div');heading.className='compare-heading';
    const title=document.createElement('h2');title.textContent=name;
    const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.setAttribute('aria-label',tr('Seleccionar '+name,'Select '+name));
    input.onchange=()=>{if(input.checked)selected.add(id);else selected.delete(id);if(!selected.size)selectionOnly=false;refresh();};label.append(input,title);heading.append(label);card.append(heading);
    const pair=document.createElement('div');pair.className='comparison-pair';
    for(const side of ['left','right']){
      const figure=document.createElement('figure'),bezel=document.createElement('div'),canvas=document.createElement('canvas'),caption=document.createElement('figcaption');
      bezel.className='bezel';canvas.width=68;canvas.height=160;canvas.dataset.side=side;canvas.setAttribute('aria-label',`${name} · ${side==='left'?tr('Izquierda','Left'):tr('Derecha','Right')}`);
      caption.textContent=e.single?tr('Una pantalla','One display'):side==='left'?tr('Izquierda','Left'):tr('Derecha','Right');if(e.single&&side==='right')figure.hidden=true;
      bezel.append(canvas);figure.append(bezel,caption);pair.append(figure);
    }
    const actions=document.createElement('div');actions.className='card-actions';
    const mode=document.createElement('button');mode.type='button';mode.dataset.themeFor=id;
    const updateTheme=()=>{mode.textContent=theme(id)==='dark'?tr('◐ Oscuro','◐ Dark'):tr('◐ Claro','◐ Light');mode.setAttribute('aria-label',tr(`Cambiar ${name} a ${theme(id)==='dark'?'claro':'oscuro'}`,`Switch ${name} to ${theme(id)==='dark'?'light':'dark'}`));mode.setAttribute('aria-pressed',String(theme(id)==='dark'));};
    mode.onclick=()=>{themes[id]=theme(id)==='dark'?'light':'dark';try{localStorage.setItem('flan.review.themes.v1',JSON.stringify(themes));}catch{}updateTheme();changed();};updateTheme();
    const use=document.createElement('button');use.type='button';use.textContent=tr('Probar','Try');use.setAttribute('aria-label',tr('Probar '+name,'Try '+name));use.onclick=()=>openDesign(id,theme(id));
    actions.append(mode,use);card.append(pair,actions);cards.set(id,card);grid.append(card);observer.observe(card);
  }
  $('compare-search').oninput=e=>{search=e.target.value;page=0;refresh();};
  $('comparison-quantity').replaceChildren(...sizes.map(n=>{const b=document.createElement('button');b.type='button';b.dataset.size=n;b.textContent=n;b.setAttribute('aria-label',tr(`${n} por página`,`${n} per page`));return b;}));
  $('comparison-quantity').addEventListener('click',event=>{const b=event.target.closest('[data-size]');if(b){size=Number(b.dataset.size);page=0;refresh();}});
  $('compare-selection').onclick=()=>{selectionOnly=!selectionOnly;page=0;refresh();};
  $('compare-all').onclick=()=>{selectionOnly=false;search='';$('compare-search').value='';page=0;refresh();};
  function playback(){$('comparison-play').textContent=running?tr('Pausar','Pause'):tr('Reproducir','Play');$('comparison-play').setAttribute('aria-pressed',String(running));}
  $('comparison-play').onclick=()=>{running=!running;playback();changed();};
  new ResizeObserver(fit).observe(grid);refresh();playback();
  return {ids:()=>filtered().map(e=>e.id),visibleIds:()=>pageIds().filter(id=>visible.has(id)),themes:()=>Object.fromEntries(pageIds().map(id=>[id,theme(id)])),running:()=>running,fit,
    canvas:(id,side)=>cards.get(Number(id))?.querySelector(`canvas[data-side=${side}]`)};
}
