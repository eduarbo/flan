// SPDX-License-Identifier: GPL-3.0-or-later
// URLs retain their historic IDs; saved configurations use the native catalog IDs.
import {catalog as firmware,designName,spans} from './catalog.js';
import {tr} from './i18n.js';
import studies from '../../../design/proposals/panoramas-20261130/catalog.json';
export const firmwareCount=19; // Historical boundary for study URLs, never the native count.
const ported={0:19,1:20,2:21,3:22,17:23,36:24,38:25,39:26,40:27,41:28,42:29,43:30,44:31,45:32};
export const nativeId=id=>id<firmwareCount?id:ported[id-firmwareCount]??null;
export const reviewId=id=>id<firmwareCount?id:Number(Object.keys(ported).find(k=>ported[k]===id))+firmwareCount;
// `name` and `description` are shown in the page's language; `names` holds both languages for search.
export const entries=[...firmware.slice(0,firmwareCount).map((name,id)=>({id,native:id,name:designName(id),names:[name,designName(id,'en')],group:'firmware',combo:spans.includes(id),source:'firmware'})),
  ...studies.map(s=>({...s,name:tr(s.name,s.name_en),description:tr(s.description,s.description_en),names:[s.name,s.name_en],id:s.id+firmwareCount,study:s.id,combo:!s.single,native:ported[s.id]??null,source:ported[s.id]===undefined?'study':'firmware'}))];
export const activeEntries=entries.filter(e=>e.source==='firmware'?![9,17,18].includes(e.id):e.shortlisted);
export const available=id=>activeEntries.some(e=>e.id===id);
export const catalog=entries.map(e=>e.name);
export const validDesignParam=v=>typeof v==='string'&&/^\d+$/.test(v)&&available(Number(v));
export const filters=[['all',tr('Todos','All')],['shortlist',tr('Ideas elegidas','Shortlist')],['firmware','Firmware'],['panoramas',tr('Panorámicas','Panoramas')],['bongo','Bongo'],['nutrias',tr('Nutrias','Otters')]];
const plain=text=>text.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
export const matches=(entry,filter,query='')=>available(entry.id)&&(filter==='all'||filter==='shortlist'&&entry.shortlisted||entry.group===filter)&&
  entry.names.some(name=>plain(name).includes(plain(query)));
export const thumbnail=(id,side,dark)=>nativeId(id)!==null?`/previews/${nativeId(id)}-${side}-${dark?'dark':'light'}.png`:
  `./studies/${id-firmwareCount}-${side==='right'?1:0}-${dark?1:0}.png`;
export const badge=id=>entries[id].source==='firmware'?'Firmware':tr('Vista previa','Preview');
