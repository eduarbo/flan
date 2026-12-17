// SPDX-License-Identifier: GPL-3.0-or-later
// The designs this page offers. Addresses, trials and this list use a design's `address`, the number its links have
// always carried; saved configurations use `native`, its index in the firmware.
import {catalog as names,designName,spans} from './catalog.js';
import {tr} from './i18n.js';
import scenes from '../../../design/proposals/panoramas-20261130/catalog.json';
const described=new Map(scenes.map(s=>[s.native,s]));
// `name` and `description` are shown in the page's language; `names` holds both languages for search.
export const entries=[];
names.forEach((name,native)=>{
  const s=described.get(native),address=s?.address??native;
  entries[address]={id:address,native,name:designName(native),names:[name,designName(native,'en')],group:s?.group??'firmware',
    description:s?tr(s.description,s.description_en):'',combo:spans.includes(native)};
});
export const activeEntries=entries.filter(Boolean);
export const nativeId=id=>entries[id]?.native??null;
export const reviewId=native=>described.get(native)?.address??native;
export const available=id=>entries[id]!==undefined;
export const catalog=entries.map(e=>e.name);
export const validDesignParam=v=>typeof v==='string'&&/^\d+$/.test(v)&&available(Number(v));
const plain=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const matches=(entry,query='')=>entry.names.some(name=>plain(name).includes(plain(query)));
export const thumbnail=(id,side,dark)=>`/previews/${nativeId(id)}-${side}-${dark?'dark':'light'}.png`;
