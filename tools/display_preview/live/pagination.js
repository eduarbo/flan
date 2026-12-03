// SPDX-License-Identifier: GPL-3.0-or-later
// Numbered, bounded navigation shared by the catalog and comparison wall.
import {tr} from './i18n.js';
export function pagination(node,{count,size,page,change,label=tr('diseños','designs')}){
  const pages=Math.max(1,Math.ceil(count/size));
  // One page needs no pager, and an empty result says so where the results would be.
  node.hidden=pages<=1;
  node.replaceChildren();node.setAttribute('aria-label',tr('Páginas de '+label,'Pages of '+label));
  const range=document.createElement('span');range.className='page-range';range.setAttribute('aria-live','polite');
  range.textContent=count?tr(`${page*size+1}–${Math.min(count,(page+1)*size)} de ${count}`,`${page*size+1}–${Math.min(count,(page+1)*size)} of ${count}`):tr('Sin resultados','No results');node.append(range);
  const numbers=new Set([0,pages-1,page-1,page,page+1].filter(n=>n>=0&&n<pages));
  function button(text,target,disabled=false,current=false){const b=document.createElement('button');b.type='button';b.textContent=text;b.disabled=disabled;
    b.setAttribute('aria-label',text==='←'?tr('Página anterior','Previous page'):text==='→'?tr('Página siguiente','Next page'):tr(`Página ${target+1}`,`Page ${target+1}`));
    if(current)b.setAttribute('aria-current','page');b.onclick=()=>change(target);node.append(b);}
  button('←',page-1,page===0||!count);let last=-1;
  for(const n of [...numbers].sort((a,b)=>a-b)){if(n>last+1){const dots=document.createElement('span');dots.textContent='…';dots.setAttribute('aria-hidden','true');node.append(dots);}button(String(n+1),n,false,n===page);last=n;}
  button('→',page+1,page===pages-1||!count);
}
