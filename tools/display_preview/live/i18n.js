// SPDX-License-Identifier: GPL-3.0-or-later
// The configurator speaks the site's language: the one the home page and the explorer keep in localStorage
// 'flan.lang' ('es'; anything else is English, as there). It is read once per load. The EN·ES buttons store
// the other one and reload: the page rebuilds itself from what it saved in this browser.
const KEY='flan.lang';
let lang='en';
try{if(localStorage.getItem(KEY)==='es')lang='es';}catch{}
export const language=()=>lang;
// A text written in both languages where it is used: tr('Guardado','Saved').
export const tr=(es,en)=>lang==='es'?es:en;
// The markup keeps its Spanish and carries the English beside it: data-en replaces the text of an element
// without element children; data-en-label, -title, -placeholder, -alt and -href replace those attributes.
const ATTRIBUTES=[['en-label','aria-label'],['en-title','title'],['en-placeholder','placeholder'],['en-alt','alt'],['en-href','href']];
export function translate(root=document){
  if(root===document)document.documentElement.lang=lang;
  if(lang==='es')return;
  for(const element of root.querySelectorAll('[data-en]'))element.textContent=element.dataset.en;
  for(const [data,attribute] of ATTRIBUTES)for(const element of root.querySelectorAll(`[data-${data}]`))
    element.setAttribute(attribute,element.getAttribute('data-'+data));
}
// The EN·ES pair: the language in use stays pressed; the other stores itself and reloads, unless `busy()`
// says a write to the keyboard is under way, which a reload would cut.
export function languageButtons(group,busy=()=>false){
  for(const button of group.querySelectorAll('[data-lang]')){
    button.setAttribute('aria-pressed',String(button.dataset.lang===lang));
    button.addEventListener('click',()=>{
      if(button.dataset.lang===lang||busy())return;
      try{localStorage.setItem(KEY,button.dataset.lang);}catch{}
      location.reload();
    });
  }
}
