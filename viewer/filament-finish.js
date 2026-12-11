// SPDX-License-Identifier: GPL-3.0-or-later
// How a spool looks once printed. Manufacturers publish only a color, so the rest comes from the range and the color's own name.
const rules=[
 ['clear',({name})=>/\b(clear|transparent)\b/i.test(name)],
 // Natural PLA has no pigment; natural ABS and ASA are opaque ivory.
 ['translucent',({name,line,material})=>/translucent/i.test(line+' '+name)||(name==='Natural'&&material==='PLA')],
 ['glow',({name,line})=>/glow|luminous/i.test(line+' '+name)],
 ['silk',({line})=>/silk/i.test(line)],
 ['satin',({line})=>/satin/i.test(line)],
 ['sparkle',({name,line})=>/galaxy|sparkle|glitter|starlight|celestial/i.test(line+' '+name)],
 ['metallic',({name,line})=>/metal(lic)?\b/i.test(line+' '+name)],
 ['stone',({name,line})=>/marble|granite|rock/i.test(line+' '+name)],
 ['wood',({line})=>/wood/i.test(line)],
 ['fiber',({line})=>/-r?CF|-GF/.test(line)],
 ['matte',({name,line})=>/matte|polyterra|aero/i.test(line+' '+name)],
 ['gloss',({material})=>material==='PETG'||material==='PC'],
];
export const filamentLook=spool=>rules.find(([,test])=>test(spool))?.[0]||'basic';
export const seeThrough=look=>look==='clear'||look==='translucent';
