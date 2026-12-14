// SPDX-License-Identifier: GPL-3.0-or-later
import {tr} from './i18n.js';
// The designs, in the index order of firmware/display (enum flan_design).
export const catalog=['Bongo Cat','Ramiel','Luna','MAGI','Conejito','Vida','Ninja Frog','Sonar','Topografía','Nutria','Acuario','Plasma','Ojos','Balanza','Mapa de calor','Ciudad','3D','Nutria · Retrato','Nutria · Madre y cría','Órbita','Bosque','Expreso','Abismo','Nutria','Canales','Paraíso','Snake','Rebote','Pong','Callejón','Viaje en bici','Callejón mexicano','Fractales'];
// The same designs in English, as the home page names them (viewer/home-build.mjs).
const english=['Bongo Cat','Ramiel','Luna','MAGI','Bunny','Life','Ninja Frog','Sonar','Topography','Otter','Aquarium','Plasma','Eyes','Balance','Heat map','City','3D','Otter · Portrait','Otter · Mother and pup','Orbit','Forest','Express','Abyss','Otter','Canals','Paradise','Snake','Rebound','Pong','Alley','Bike ride','Mexican alley','Fractals'];
// A design's name as shown: `catalog` stays the Spanish one for identifiers and search. `lang` asks for one language.
export const designName=(id,lang)=>lang==='en'?english[id]:lang==='es'?catalog[id]:tr(catalog[id],english[id]);
// Designs with a paired composition or a world that continues across the gap.
export const spans=[0,1,2,4,5,6,8,9,10,12,13,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32];
export const validDesignParam=value=>typeof value==='string' && /^(0|[1-9]\d*)$/.test(value) && Number(value)<catalog.length;
export const sides=['left','right'];
export const sideName={left:tr('Izquierda','Left'),right:tr('Derecha','Right')};
export const themeName={light:tr('claro','light'),dark:tr('oscuro','dark')};
