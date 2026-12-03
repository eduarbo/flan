// SPDX-License-Identifier: GPL-3.0-or-later
// The page wears the saved keyboard theme, as the home page and the explorer do; it has no switch of its own.
import {pageTokens} from '../../../viewer/home/tokens.js';
import {themes} from '../../../design/themes.json';
import {DEFAULT} from '../../../viewer/home/options.js';
export function paintPage(){
  let id=DEFAULT.theme;
  try{const saved=JSON.parse(localStorage.getItem('flan.home.look'));if(themes.some(t=>t.id===saved?.theme))id=saved.theme;}catch{}
  const tokens=pageTokens(themes.find(t=>t.id===id)),root=document.documentElement;
  for(const name of ['bg0','bg1','bg2','ink','muted','accent','on'])root.style.setProperty('--'+name,tokens[name]);
  root.dataset.scheme=tokens.scheme;document.querySelector('meta[name=theme-color]')?.setAttribute('content',tokens.bg1);
  return id;
}
