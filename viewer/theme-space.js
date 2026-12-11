// SPDX-License-Identifier: GPL-3.0-or-later
// Every theme the spools allow: counted up front, best first, and any page on its own.
import {frameParts,ownedRecipe,themeParts} from './owned-themes.js';

const size=6,[BASE,PLATE,FRAME,ACCENT,KEYS,THUMBS,DETAIL,SECOND]=themeParts.keys(),inFrame=frameParts.map(part=>themeParts.indexOf(part));
const distance=(a,b)=>Math.hypot(...a.lab.map((v,i)=>v-b.lab[i]));
const gcd=(a,b)=>{while(b)[a,b]=[b,a%b];return a;};
// A pattern says which parts share a color: [0,1,1,0,2,2,…] has the accent in the case color and the thumbs in the key color.
const patterns=[];
(function grow(of,colors){
 if(of.length===themeParts.length)patterns.push({of,colors});
 else for(let c=0;c<=colors;c++)grow([...of,c],Math.max(colors,c+1));
})([],0);
// A few repeated colors tie the keyboard together.
for(const pattern of patterns){
 const {of,colors}=pattern,same=(a,b)=>of[a]===of[b],any=(part,...others)=>others.some(other=>same(part,other));
 pattern.value=[0,0,.2,.9,1,.55,.1,-.4,-.9][colors]
  -(same(KEYS,PLATE)?2:0)-(same(ACCENT,FRAME)?2:0)-(same(DETAIL,FRAME)?1:0)-(same(SECOND,FRAME)?.8:0)
  +(any(FRAME,BASE,PLATE,KEYS)?.5:0)
  +(same(THUMBS,KEYS)?.3:any(THUMBS,ACCENT,BASE)?.45:0)
  +(any(ACCENT,BASE,KEYS,THUMBS)?.3:0)
  +(any(DETAIL,KEYS,BASE,PLATE,THUMBS)?.4:0)-(same(DETAIL,ACCENT)?.3:0)
  +(same(SECOND,ACCENT)?.45:same(SECOND,DETAIL)?.35:any(SECOND,KEYS,BASE,PLATE,THUMBS)?.2:0);
}
patterns.sort((a,b)=>b.value-a.value);

// How well each two colors go together: parts that touch stay apart, and hues do not fight.
function colorTables(colors){
 const n=colors.length,table=()=>new Float32Array(n*n),tables={touch:table(),frame:table(),any:table()};
 const samples=colors.map(color=>color.sample),vivid=samples.map(s=>Math.hypot(s.lab[1],s.lab[2])>.07),hue=samples.map(s=>Math.atan2(s.lab[2],s.lab[1])*180/Math.PI);
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){
  const d=distance(samples[a],samples[b]),turn=Math.abs(((hue[a]-hue[b])%360+540)%360-180),at=a*n+b;
  tables.touch[at]=Math.min(1,d/.22)-(d<.035?1.5:0);tables.frame[at]=Math.min(1,d/.18);
  tables.any[at]=(d<.06?-.5:0)+(vivid[a]&&vivid[b]&&turn>45&&turn<95?-.25:0);
 }
 return {...tables,vivid};
}

// `locks` fixes parts, also to a spool that is not among the others. `held` fixes single slots of a half,
// as {'left/base':spool}: every theme carries them, and the rest of the frame follows the polymer of any inlay held.
export function themeSpace(spools,locks={},{held={},cap=24000}={}){
 const owners=new Map();for(const s of spools)owners.set(s.material,(owners.get(s.material)||0)+1);
 const ordered=[...spools].sort((a,b)=>owners.get(b.material)-owners.get(a.material)||(a.id<b.id?-1:1));
 const fixed=themeParts.map(part=>locks[part]||null);
 const anchor=inFrame.map(part=>fixed[part]).find(Boolean)||Object.entries(held).find(([key])=>frameParts.includes(key.split('/')[1]))?.[1];
 // With the frame locked to a polymer no other spool has, the rest of the frame takes the same spool.
 if(anchor&&!owners.has(anchor.material))for(const part of inFrame)fixed[part]||=anchor;
 const colors=[],at=new Map();
 for(const s of [...ordered,...fixed.filter(Boolean)]){
  if(!at.has(s.hex)){at.set(s.hex,colors.length);colors.push({spools:[],sample:s,mask:0n});}
  if(spools.includes(s)&&!colors[at.get(s.hex)].spools.includes(s))colors[at.get(s.hex)].spools.push(s);
 }
 const kinds=[...new Set([...ordered,...fixed.filter(Boolean)].map(s=>s.material))],bit=material=>1n<<BigInt(kinds.indexOf(material)),every=(1n<<BigInt(kinds.length))-1n;
 for(const color of colors)for(const s of color.spools)color.mask|=bit(s.material);
 const color=fixed.map(s=>s?at.get(s.hex):-1),taken=new Set(color.filter(c=>c>=0));
 const free=colors.map((_,c)=>c).filter(c=>colors[c].spools.length&&!taken.has(c));
 // The colors of `count` separate parts of the frame, in order, that some polymer of `mask` can print together.
 // Colors with the same polymers are alike here, so whole runs of them are counted at once.
 const leads=new Map();
 function leadOf(count,mask){
  const key=count+'/'+mask;if(leads.has(key))return leads.get(key);
  const types=new Map();
  for(const [i,c] of free.entries()){const kept=colors[c].mask&mask;if(kept)types.set(kept,[...types.get(kept)||[],i]);}
  const kept=[...types],runs=[];let total=0;
  (function grow(run,shared,ways){
   if(run.length===count){runs.push({offset:total,lists:run.map(t=>kept[t][1]),left:run.map((t,i)=>kept[t][1].length-run.slice(0,i).filter(x=>x===t).length)});total+=ways;return;}
   for(const [t,[mask,list]] of kept.entries()){const left=list.length-run.filter(x=>x===t).length;if(left>0&&shared&mask)grow([...run,t],shared&mask,ways*left);}
  })([],mask,1);
  const lead={total,runs};leads.set(key,lead);return lead;
 }
 // How many ways a pattern can be colored, and how to read the i-th one.
 function layout({of,colors:count,value},plain){
  if(of[BASE]===of[PLATE]&&!plain)return null;
  const block=Array(count).fill(-1);
  for(const [part,c] of color.entries())if(c>=0){if(block[of[part]]>=0&&block[of[part]]!==c)return null;block[of[part]]=c;}
  for(let a=0;a<count;a++)if(block[a]>=0&&block.indexOf(block[a])!==a)return null;
  let mask=anchor?bit(anchor.material):every;
  for(const [part,b] of of.entries()){
   const c=block[b];if(c<0||fixed[part])continue;
   if(!colors[c].spools.length)return null;
   if(inFrame.includes(part))mask&=colors[c].mask;
  }
  if(!mask)return null;
  const first=[...new Set(inFrame.map(part=>of[part]))].filter(b=>block[b]<0),rest=block.map((_,b)=>b).filter(b=>block[b]<0&&!first.includes(b));
  const lead=leadOf(first.length,mask),radix=rest.map((_,i)=>free.length-first.length-i),total=radix.reduce((n,r)=>n*Math.max(0,r),lead.total);
  return total?{of,value,block,first,lead,rest,radix,total}:null;
 }
 const picks=[],palette=[];
 function take(pick){let k=0;for(;k<picks.length&&picks[k]<pick;k++);picks.splice(k,0,pick);}
 function read(p,i,out){
  palette.length=picks.length=0;for(const c of p.block)palette.push(c);
  const {runs,total}=p.lead;let j=i%total,r=runs.length-1;i=Math.floor(i/total);
  while(runs[r].offset>j)r--;
  const {lists,left,offset}=runs[r];j-=offset;
  for(let b=0;b<p.first.length;b++){
   let skip=j%left[b];j=Math.floor(j/left[b]);
   for(const pick of lists[b])if(!picks.includes(pick)&&!skip--){palette[p.first[b]]=free[pick];take(pick);break;}
  }
  for(let b=0;b<p.rest.length;b++){
   let pick=i%p.radix[b];i=Math.floor(i/p.radix[b]);
   for(let k=0;k<picks.length&&pick>=picks[k];k++)pick++;
   take(pick);palette[p.rest[b]]=free[pick];
  }
  for(let part=0;part<themeParts.length;part++)out[part]=palette[p.of[part]];
 }
 let usedPatterns=patterns.map(p=>layout(p,false)).filter(Boolean);
 if(!usedPatterns.length)usedPatterns=patterns.map(p=>layout(p,true)).filter(Boolean);
 // Bands of up to `cap` themes, the best patterns first; each is sorted only when one of its pages opens.
 const groups=[];let total=0,open=null,more=false;
 for(const p of usedPatterns){
  // Past what a number can count, with a hundred colors or so, the last patterns stay out.
  if(total+p.total>Number.MAX_SAFE_INTEGER){more=true;continue;}
  if(p.total>cap){
   let chunks=Math.ceil(p.total/cap);while(gcd(chunks,p.total)!==1)chunks++;
   groups.push({offset:total,total:p.total,pattern:p,chunks});open=null;
  }else{
   if(!open||open.total+p.total>cap)groups.push(open={offset:total,total:0,parts:[]});
   open.parts.push({pattern:p,offset:open.total});open.total+=p.total;
  }
  total+=p.total;
 }
 function bandOf(i){
  const group=groups.findLast(g=>g.offset<=i),{chunks}=group;
  if(!chunks)return {offset:group.offset,total:group.total,read(t,out){const part=group.parts.findLast(p=>p.offset<=t);read(part.pattern,t-part.offset,out);return part.pattern.value;}};
  // Every chunk takes one theme in `chunks`, so each spans the whole pattern.
  const each=Math.floor(group.total/chunks),more=group.total%chunks,j=i-group.offset,wide=more*(each+1);
  const chunk=j<wide?Math.floor(j/(each+1)):more+Math.floor((j-wide)/each);
  return {offset:group.offset+chunk*each+Math.min(chunk,more),total:each+(chunk<more?1:0),read(t,out){read(group.pattern,chunk+t*chunks,out);return group.pattern.value;}};
 }
 const n=colors.length,tables=total?colorTables(colors):null,polymer=colors.map(c=>1<<kinds.indexOf((c.spools[0]||c.sample).material)%31);
 function score(c,value){
  const {touch,frame,any,vivid}=tables,body=c[FRAME];
  let sum=value+touch[c[BASE]*n+c[PLATE]]+touch[c[KEYS]*n+c[PLATE]]+.6*touch[c[KEYS]*n+c[BASE]]+.4*touch[c[THUMBS]*n+c[PLATE]]
   +.8*frame[c[ACCENT]*n+body]+.4*frame[c[DETAIL]*n+body]+.3*frame[c[SECOND]*n+body];
  let bright=0,mask=0;
  for(let i=0;i<themeParts.length;i++){
   let repeated=false;for(let j=0;j<i;j++)if(c[j]===c[i]){repeated=true;break;}
   if(repeated)continue;
   for(let j=0;j<i;j++){let again=false;for(let k=0;k<j;k++)if(c[k]===c[j]){again=true;break;}if(!again)sum+=any[c[i]*n+c[j]];}
   if(vivid[c[i]])bright++;mask|=polymer[c[i]];
  }
  for(mask&=mask-1;mask;mask&=mask-1)sum-=.15;
  return sum-.5*Math.max(0,bright-3);
 }
 // A fixed hash instead of chance: the same spools always give the same pages.
 const noise=i=>{let h=Math.imul(i+1,0x9E3779B1);h=Math.imul(h^h>>>15,0x85EBCA77);return ((h^h>>>13)>>>0)/4294967296;};
 const bands=new Map(),shelf=10*size;
 function ranked(i){
  for(const band of bands.values())if(i>=band.offset&&i<band.offset+band.total)return band;
  const band=bandOf(i),keys=new Float64Array(band.total),out=new Int32Array(themeParts.length);
  for(let t=0;t<band.total;t++){const value=band.read(t,out);keys[t]=Math.round((30-score(out,value)-.5*noise(band.offset+t))*1e4)*131072+t;}
  band.keys=keys.sort();band.shelves=new Map();
  if(bands.size>2)bands.delete(bands.keys().next().value);
  bands.set(band.offset,band);return band;
 }
 // Within each ten pages, neighbors differ as much as they can.
 const weights=themeParts.map((part,i)=>fixed[i]?0:{base:.5,plate:.3,frame:.15,accent:.1,keycaps:.5,thumbs:.15,detail:.05,secondary:.05}[part]);
 function shelfOf(band,at){
  if(band.shelves.has(at))return band.shelves.get(at);
  const items=Array.from(band.keys.subarray(at*shelf,(at+1)*shelf),key=>{
   const colors=new Int32Array(themeParts.length);band.read(key%131072,colors);
   return {colors,rank:-Math.floor(key/131072)/1e4,palette:[...new Set(colors)].sort((a,b)=>a-b).join()};
  });
  const alike=(a,b)=>weights.reduce((sum,w,i)=>a.colors[i]===b.colors[i]?sum+w:sum,a.palette===b.palette?.4:0);
  const list=[];
  while(items.length){
   let best=0,top=-Infinity;const near=list.slice(1-size);
   for(const [i,item] of items.entries()){const value=near.reduce((sum,other)=>sum-alike(item,other),item.rank);if(value>top){top=value;best=i;}}
   list.push(...items.splice(best,1));
  }
  band.shelves.set(at,list);return list;
 }
 function recipe(i){
  const band=ranked(i),t=i-band.offset,{colors:c}=shelfOf(band,Math.floor(t/shelf))[t%shelf];
  const choices=(part,material)=>fixed[part]?[fixed[part]].filter(s=>s.material===material):colors[c[part]].spools.filter(s=>s.material===material);
  const material=anchor?.material||kinds.find(kind=>inFrame.every(part=>choices(part,kind).length));
  return ownedRecipe(themeParts.map((_,part)=>fixed[part]||choices(part,material)[0]||colors[c[part]].spools[0]),held);
 }
 return {total,more,pages:Math.ceil(total/size),page:at=>Array.from({length:Math.max(0,Math.min(size,total-at*size))},(_,i)=>recipe(at*size+i))};
}
