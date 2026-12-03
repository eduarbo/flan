// SPDX-License-Identifier: GPL-3.0-or-later
// A small menu that opens from a button, drawn by the page rather than the system. Arrow keys move,
// Enter chooses, Escape or a click elsewhere closes it and gives the focus back. An item that discards
// something asks once more in place.
const icons={
  rename:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  screen:'<rect x="7" y="3" width="10" height="18" rx="1.5"/><path d="M10 17h4"/>',
  left:'<path d="M15 6l-6 6 6 6"/>',right:'<path d="M9 6l6 6-6 6"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  download:'<path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/>',
  upload:'<path d="M12 20V9"/><path d="M7 14l5-5 5 5"/><path d="M5 4h14"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  trash:'<path d="M5 7h14"/><path d="M10 7V5h4v2"/><path d="M7 7l1 13h8l1-13"/>'};
export const icon=name=>`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||''}</svg>`;
let current=null;
export function closeMenu(returnFocus=false){
  if(!current)return;
  const {menu,anchor,away,place,shut}=current;current=null;
  menu.remove();anchor.setAttribute('aria-expanded','false');
  document.removeEventListener('pointerdown',away,true);removeEventListener('resize',shut);removeEventListener('scroll',place,true);
  if(returnFocus)anchor.focus({preventScroll:true});
}
export const menuOpen=anchor=>current?.anchor===anchor;
// items: {label, icon, hint, action, disabled, danger, confirm} | '-' (a rule) | {note}
export function openMenu(anchor,items){
  closeMenu();
  const menu=document.createElement('div');menu.className='menu';menu.setAttribute('role','menu');
  for(const item of items){
    if(item==='-'){const rule=document.createElement('div');rule.className='menu-rule';rule.setAttribute('role','separator');menu.append(rule);continue;}
    if(item.note){const note=document.createElement('p');note.className='menu-note';note.textContent=item.note;menu.append(note);continue;}
    const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.className='menu-item'+(item.danger?' danger':'');b.disabled=!!item.disabled;
    if(item.id)b.dataset.item=item.id;
    b.innerHTML=icon(item.icon);const text=document.createElement('span'),label=document.createElement('span');text.className='menu-text';label.textContent=item.label;text.append(label);
    if(item.hint){const hint=document.createElement('small');hint.textContent=item.hint;text.append(hint);}
    b.append(text);
    b.addEventListener('click',()=>{
      if(item.confirm&&b.dataset.armed!=='true'){b.dataset.armed='true';label.textContent=item.confirm;return;}
      closeMenu(true);item.action();
    });
    menu.append(b);
  }
  document.body.append(menu);
  // Under the button, kept inside the window; above it when there is no room below. It follows its
  // button when the page scrolls, and closes once the button is out of view.
  const place=()=>{
    const a=anchor.getBoundingClientRect(),m=menu.getBoundingClientRect();
    if(a.bottom<0||a.top>innerHeight){closeMenu();return;}
    const left=Math.max(8,Math.min(a.left,innerWidth-m.width-8)),below=a.bottom+6+m.height<=innerHeight-8;
    menu.style.left=left+'px';menu.style.top=(below?a.bottom+6:Math.max(8,a.top-6-m.height))+'px';
  };
  place();
  anchor.setAttribute('aria-expanded','true');
  const away=event=>{if(!menu.contains(event.target)&&!anchor.contains(event.target))closeMenu();};
  const shut=()=>closeMenu();
  current={menu,anchor,away,place,shut};
  document.addEventListener('pointerdown',away,true);addEventListener('resize',shut);addEventListener('scroll',place,true);
  const enabled=()=>[...menu.querySelectorAll('.menu-item:not(:disabled)')];
  menu.addEventListener('keydown',event=>{
    const list=enabled(),at=list.indexOf(document.activeElement);
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();const step=event.key==='ArrowDown'?1:-1;list[(at+step+list.length)%list.length]?.focus();}
    else if(event.key==='Home'||event.key==='End'){event.preventDefault();(event.key==='Home'?list[0]:list.at(-1))?.focus();}
    else if(event.key==='Escape'){event.preventDefault();closeMenu(true);}
    else if(event.key==='Tab')closeMenu();
  });
  enabled()[0]?.focus({preventScroll:true});
  return menu;
}
// Renaming in place: the button's text becomes a field of the same size. Enter or leaving it saves;
// Escape keeps what was there. `check` returns a reason when the value cannot be saved.
export function editInPlace(host,{value,label,maxLength,mono=false,upper=false,check=()=>null,save,cancel=()=>{}}){
  const input=document.createElement('input');input.type='text';input.className='in-place'+(mono?' mono':'');input.value=value;input.maxLength=maxLength;
  input.setAttribute('aria-label',label);input.spellcheck=false;input.autocomplete='off';
  const size=()=>{input.style.width=`calc(${Math.max(input.value.length,mono?5:4)}ch + 22px)`;};
  const hidden=[...host.children];hidden.forEach(e=>e.hidden=true);host.append(input);host.classList.add('editing');size();
  let done=false;
  const finish=keep=>{
    if(done)return;
    const next=upper?input.value.toUpperCase():input.value.trim(),reason=keep?null:check(next);
    if(reason){input.setAttribute('aria-invalid','true');save(null,reason);input.focus();return;}
    done=true;input.remove();hidden.forEach(e=>e.hidden=false);host.classList.remove('editing');
    if(keep||next===value)cancel();else save(next);
  };
  input.addEventListener('input',()=>{if(upper){const at=input.selectionStart;input.value=input.value.toUpperCase();input.setSelectionRange(at,at);}input.removeAttribute('aria-invalid');size();});
  input.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();finish(false);}else if(event.key==='Escape'){event.preventDefault();finish(true);}});
  input.addEventListener('blur',()=>{if(!done){const next=upper?input.value.toUpperCase():input.value.trim();if(check(next))finish(true);else finish(false);}});
  input.focus();input.select();
  return input;
}
