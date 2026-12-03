// SPDX-License-Identifier: GPL-3.0-or-later
// The four Flan sizes: which keys each has, in ZMK's position order (tools/keyboard_sizes.py, design/variants.json).
// Rows from the top, the number row first; the left half by x, then the right. The outer column is column 0 of
// rows 0–2 (and of the number row); check_binding_parity.cjs holds these to the Python ones.
const shapes={flan36:{outer:false,numbers:false},flan42:{outer:true,numbers:false},flan46:{outer:false,numbers:true},flan54:{outer:true,numbers:true}};
export const keyboards=Object.keys(shapes);
export const isKeyboard=keyboard=>typeof keyboard==='string'&&Object.hasOwn(shapes,keyboard);
export const sizeName=keyboard=>'Flan'+keyboard.slice(4);
const cache=new Map();
export function physical(keyboard){
  if(!cache.has(keyboard)){
    const {outer,numbers}=shapes[keyboard],keys=[];
    for(const row of numbers?[4,0,1,2,3]:[0,1,2,3]){
      const columns=row===3?[0,1,2]:outer?[0,1,2,3,4,5]:[1,2,3,4,5];
      for(const c of columns)keys.push({side:'left',ref:`K${row}${c}`,row,column:c});
      for(const c of [...columns].reverse())keys.push({side:'right',ref:`K${row}${c}`,row,column:c+6});
    }
    cache.set(keyboard,keys);
  }
  return cache.get(keyboard);
}
export const keyCount=keyboard=>physical(keyboard).length;
export const keyId=key=>key.side+':'+key.ref;
// For each position of a size, the position of the same key on Flan36, or -1 for a key Flan36 does not have.
export function coreOf(keyboard){
  const flan36=new Map(physical('flan36').map((k,i)=>[keyId(k),i]));
  return physical(keyboard).map(k=>flan36.get(keyId(k))??-1);
}
