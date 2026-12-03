// SPDX-License-Identifier: GPL-3.0-or-later
import {batteryId,inlinePart,solderParts,inspectionParts} from './guide-parts.js';
import {solderPhoto} from './solder-photo.js';
import {fitArt} from './solder-motion.js';

// Capture the chosen build once. A saved guide needs only its four actual PCB faces.
export async function portableSolder(size,language,state,appearance){
 const shots=Object.fromEntries(await Promise.all(['left','right'].map(async side=>{
  const [top,bottom]=await Promise.all([false,true].map(back=>solderPhoto(size,side,back,appearance[side])));
  return [side,{top,bottom}];
 })));
 const ids=new Set([...Object.values(solderParts).flat(),...inspectionParts,'iron','solder']);ids.delete('battery');
 for(const side of ['left','right']){ids.add(batteryId(appearance[side]?.battery));ids.add(side+'-k');ids.add(side+'-u1');ids.add(fitArt('J2',side,appearance[side]?.support!==false));}
 const art=Object.fromEntries(await Promise.all([...ids].map(async id=>['part-'+id,await inlinePart(id)])));
 const query=new URLSearchParams({size,lang:language,...state});
 for(const side of ['left','right']){
  for(const [field,suffix] of [['edition','Edition'],['mask','Mask'],['battery','Battery']]){
   const value=appearance[side]?.[field];if(value)query.set(side+suffix,value);
  }
  if(appearance[side]?.support===false)query.set(side+'Support','0');
 }
 const engine=globalThis.flanSolderApp||document.querySelector('script[data-solder-app]').textContent;
 const data=JSON.stringify({size,shots,art,query:String(query)}).replaceAll('<','\\u003c');
 const scripts='<script>globalThis.flanSolderBuild='+data+';</script><script data-solder-app>'+engine.replaceAll('</script','<\\/script')+'</script>';
 const html='<!doctype html><html lang="'+language+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+(language==='es'?'Flan · Guía de soldadura':'Flan · Soldering guide')+'</title><main id="guide"></main>'+scripts+'</html>';
 return {html,scripts};
}
