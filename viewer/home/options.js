// SPDX-License-Identifier: GPL-3.0-or-later
// What the home page's rail offers and the look it opens with: read by the page (app.js) and by the build
// (viewer/home-build.mjs), which writes the rail into the page so nothing moves when the script starts.
export const CASES=[['rim','Color rim'],['solid','Solid'],['level','Level']];
export const KEYS=[['original','Original'],['normal','Sculpted'],['saddle','Saddle']];
export const GROUPS=['size','theme','case','keys','frame','display'];
// The look the page opens with and the one its fallback poster shows.
// display: the design each half's firmware starts with (validation/screen-art.json), by its index in the firmware's
// catalog; polarity: light or dark, per half, as the firmware lets each display choose
export const DEFAULT={size:'flan36',theme:'eva-01',case:'rim',keys:'original',frame:{left:'snes',right:'phone'},own:{left:false,right:false},
  display:{left:0,right:10},polarity:{left:'dark',right:'dark'}};
export function themeName(theme, lang) {
  return lang === 'es' ? theme.name_es ?? theme.name : theme.name;
}

export function labelThemeButton(button, theme, lang) {
  const name = themeName(theme, lang);
  button.title = name;
  button.setAttribute('aria-label', name);
  button.querySelector('span').textContent = name;
}

// a phone shows one group at a time
export const TAB='theme';
