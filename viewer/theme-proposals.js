// SPDX-License-Identifier: GPL-3.0-or-later
// The themes worth looking at from some spools. Ten colors over eight parts already make ninety million mixes,
// most of them clashing or alike. Case, plate and keys set the look, so each proposal differs in one of those three
// and takes the frame, inlays and thumbs that suit it best. When locks leave few of them, variants fill the list.
import {frameParts,ownedRecipe,themeParts} from './owned-themes.js';

const most=120,least=30,size=6;
const [BASE,PLATE,FRAME,ACCENT,KEYS,THUMBS,DETAIL,SECOND]=themeParts.keys(),small=[FRAME,ACCENT,THUMBS,DETAIL,SECOND],inFrame=frameParts.map(part=>themeParts.indexOf(part));
const distance=(a,b)=>Math.hypot(...a.lab.map((v,i)=>v-b.lab[i]));

// How well each two colors go together: parts that touch stay apart, and hues do not fight.
function colorTables(colors){
 const n=colors.length,table=()=>new Float32Array(n*n),tables={apart:table(),touch:table(),frame:table(),any:table()};
 const samples=colors.map(color=>color.sample),vivid=samples.map(s=>Math.hypot(s.lab[1],s.lab[2])>.07),hue=samples.map(s=>Math.atan2(s.lab[2],s.lab[1])*180/Math.PI);
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){
  const d=distance(samples[a],samples[b]),turn=Math.abs(((hue[a]-hue[b])%360+540)%360-180),at=a*n+b;
  tables.apart[at]=d;tables.touch[at]=Math.min(1,d/.22)-(d<.035?1.5:0);tables.frame[at]=Math.min(1,d/.18);
  if(a!==b)tables.any[at]=(d<.06?-.5:0)+(vivid[a]&&vivid[b]&&turn>45&&turn<95?-.25:0);
 }
 // Colors of one hue family count once; neutrals do not count.
 const hues=list=>{const seen=[];for(const c of list)if(vivid[c]&&seen.every(other=>Math.abs(((hue[c]-other)%360+540)%360-180)>35))seen.push(hue[c]);return seen.length;};
 // Two spools can be so alike that swapping them does not make another theme.
 const twin=[];for(let c=0;c<n;c++){const same=samples.findIndex((_,i)=>i<c&&tables.apart[c*n+i]<.05);twin.push(same<0?c:twin[same]);}
 return {...tables,hues,twin};
}
// The most different colors first, when a collection has more than can be compared three at a time.
function spread(list,apart,n,limit){
 if(list.length<=limit)return list;
 const kept=[list[0]],near=list.map(c=>apart[c*n+kept[0]]);
 while(kept.length<limit){
  const best=near.indexOf(Math.max(...near));kept.push(list[best]);
  for(const [i,c] of list.entries())near[i]=Math.min(near[i],apart[c*n+list[best]]);
 }
 return list.filter(c=>kept.includes(c));
}

// `locks` fixes parts, also to a spool that is not among the others. `held` fixes single slots of a half,
// as {'left/base':spool}: every theme carries them, and the rest of the frame follows the polymer of any inlay held.
export function themeProposals(spools,locks={},held={}){
 if(!spools.length)return [];
 const owners=new Map();for(const s of spools)owners.set(s.material,(owners.get(s.material)||0)+1);
 const ordered=[...spools].sort((a,b)=>owners.get(b.material)-owners.get(a.material)||(a.id<b.id?-1:1));
 const fixed=themeParts.map(part=>locks[part]||null);
 const anchor=inFrame.map(part=>fixed[part]).find(Boolean)||Object.entries(held).find(([key])=>frameParts.includes(key.split('/')[1]))?.[1];
 // With the frame locked to a polymer no other spool has, the rest of the frame takes the same spool.
 if(anchor&&!owners.has(anchor.material))for(const part of inFrame)fixed[part]||=anchor;
 const colors=[],at=new Map();
 for(const s of [...ordered,...fixed.filter(Boolean)]){
  if(!at.has(s.hex)){at.set(s.hex,colors.length);colors.push({spools:[],sample:s});}
  if(spools.includes(s)&&!colors[at.get(s.hex)].spools.includes(s))colors[at.get(s.hex)].spools.push(s);
 }
 const n=colors.length,{apart,touch,frame,any,hues,twin}=colorTables(colors),kinds=[...new Set([...ordered,...fixed.filter(Boolean)].map(s=>s.material))];
 const free=spread(colors.map((_,c)=>c).filter(c=>colors[c].spools.length),apart,n,40);
 const options=themeParts.map((_,part)=>fixed[part]?[at.get(fixed[part].hex)]:free);
 // The spools of one polymer that can put a color on a part.
 const choices=(part,c,material)=>(fixed[part]?[fixed[part]]:colors[c].spools).filter(s=>s.material===material);
 const polymers=themeParts.map((_,part)=>new Map(options[part].map(c=>[c,kinds.filter(kind=>(!anchor||kind===anchor.material)&&choices(part,c,kind).length)])));
 const pairs=list=>{let sum=0;for(let i=1;i<list.length;i++)for(let j=0;j<i;j++)sum+=any[list[i]*n+list[j]];return sum;};

 // Case, plate and keys. The plate stays apart from both; the keys either repeat the case or are clearly another color.
 const looks=[];
 for(const plain of [false,true]){
  for(const b of options[BASE])for(const p of options[PLATE]){
   if(b===p&&!plain)continue;
   for(const k of options[KEYS]){
    const set=[...new Set([b,p,k])],clash=pairs(set),many=hues(set);
    looks.push({b,p,k,good:apart[b*n+p]>.1&&apart[k*n+p]>.1&&(k===b||apart[k*n+b]>.08)&&many<3&&clash>-.5,
     value:touch[b*n+p]+touch[k*n+p]+(k===b?.2:.6*touch[k*n+b])+clash-.5*Math.max(0,many-2)});
   }
  }
  if(looks.length)break;
 }
 looks.sort((a,b)=>b.value-a.value);
 // Every color gets its turn: each case and key color already chosen makes the next one with them wait.
 function choose(list,limit){
  const perPair=new Map(),pool=list.filter(({b,k})=>{const key=b*n+k,seen=perPair.get(key)||0;perPair.set(key,seen+1);return seen<6;})
   .map(look=>({look,value:look.value,same:(twin[look.b]*n+twin[look.p])*n+twin[look.k]}));
  const bases=options[BASE].length,keys=options[KEYS].length,plates=options[PLATE].length,out=[];
  while(out.length<limit&&pool.length){
   let best=0;for(let i=1;i<pool.length;i++)if(pool[i].value>pool[best].value)best=i;
   const {look,same}=pool[best];out.push(look);
   for(let i=pool.length-1;i>=0;i--)if(pool[i].same===same){pool[i]=pool.at(-1);pool.pop();}
   for(const other of pool){
    if(other.look.b===look.b)other.value-=.05*bases/10+(other.look.k===look.k?.35:0);
    if(other.look.k===look.k)other.value-=.05*keys/10;
    if(other.look.p===look.p)other.value-=.04*plates/10;
   }
  }
  return out;
 }

 // The small parts of one look. They repeat its colors with one accent more, so four spools at most;
 // `wide` parts may take any color instead.
 function* variants({b,p,k},wide){
  const pick=(part,list)=>{
   if(fixed[part]||wide.includes(part))return options[part];
   const kept=[...new Set(list)].filter(c=>polymers[part].has(c)&&(!inFrame.includes(part)||polymers[part].get(c).length));
   return kept.length?kept:options[part];
  };
  for(const f of pick(FRAME,[b,p,k])){
   const ofFrame=polymers[FRAME].get(f);if(!ofFrame.length)continue;
   for(const a of options[ACCENT]){
    const shared=ofFrame.filter(kind=>polymers[ACCENT].get(a).includes(kind));if(!shared.length)continue;
    const fits=part=>c=>polymers[part].get(c)?.some(kind=>shared.includes(kind));
    for(const s of pick(SECOND,[a].filter(fits(SECOND))).filter(fits(SECOND)))
     for(const t of pick(THUMBS,[k,a,b]))
      for(const d of pick(DETAIL,[k,b,p,a].filter(c=>c!==f&&fits(DETAIL)(c))).filter(fits(DETAIL))){
       const material=shared.find(kind=>[[SECOND,s],[DETAIL,d]].every(([part,c])=>polymers[part].get(c).includes(kind)));
       if(material)yield {c:[b,p,f,a,k,t,d,s],material};
      }
   }
  }
 }
 function score({c,material},look){
  const [b,p,f,a,k,t,d,s]=c,set=[...new Set(c)],among=(x,...others)=>others.includes(x);
  const mixed=new Set(themeParts.map((_,part)=>fixed[part]?fixed[part].material:choices(part,c[part],material).length?material:colors[c[part]].spools[0].material)).size-1;
  return look.value+[0,0,.2,.9,1,.1,-.5,-1,-1.5][set.length]+pairs(set)-.4*Math.max(0,hues(set)-2)-.15*mixed
   +.8*frame[a*n+f]+.4*frame[d*n+f]+.3*frame[s*n+f]+.4*touch[t*n+p]
   -(a===f?2:0)-(d===f?1:0)-(s===f?.8:0)+(among(f,b,p,k)?.5:0)
   +(t===k?.3:among(t,a,b)?.45:0)+(among(a,b,k,t)?.3:0)
   +(among(d,k,b,p,t)?.4:0)-(d===a?.3:0)+(s===a?.45:s===d?.35:among(s,k,b,p,t)?.2:0);
 }
 const weights=themeParts.map((part,i)=>fixed[i]?0:{base:.5,plate:.3,frame:.15,accent:.15,keycaps:.5,thumbs:.15,detail:.05,secondary:.05}[part]);
 const alike=(x,y)=>weights.reduce((sum,w,i)=>x.c[i]===y.c[i]?sum+w:sum,0);

 // One theme per good look, with the accents taking turns.
 const list=[],used=new Map();
 for(const look of choose(looks.filter(look=>look.good),most)){
  let best=null;
  for(const theme of variants(look,[])){
   const value=score(theme,look),turn=value-.6*(used.get(theme.c[ACCENT])||0)*options[ACCENT].length/(list.length+10);
   if(!best||turn>best.turn)best={...theme,value,turn};
  }
  if(best){list.push(best);used.set(best.c[ACCENT],(used.get(best.c[ACCENT])||0)+1);}
 }
 // Too few: more variants of the same looks, letting one small part take any color, then two, and so on.
 if(list.length<least){
  const taken=new Set(list.map(theme=>theme.c.join())),loose=small.filter(part=>!fixed[part]),pool=new Map();
  const kept=looks.filter((look,i)=>look.good||i<60);
  for(let depth=0;depth<=loose.length&&list.length+pool.size<least;depth++){
   const sets=loose.reduce((all,part)=>[...all,...all.map(set=>[...set,part])],[[]]).filter(set=>set.length===depth);
   for(const look of kept)for(const wide of sets)for(const theme of variants(look,wide)){
    const key=theme.c.join();if(!taken.has(key)&&!pool.has(key))pool.set(key,{...theme,value:score(theme,look)});
   }
  }
  const rest=[...pool.values()].sort((a,b)=>b.value-a.value).slice(0,2000);
  for(const theme of rest)theme.turn=theme.value-Math.max(0,...list.map(other=>alike(theme,other)));
  while(list.length<least&&rest.length){
   let best=0;for(let i=1;i<rest.length;i++)if(rest[i].turn>rest[best].turn)best=i;
   const [theme]=rest.splice(best,1);list.push(theme);
   for(const other of rest)other.turn=Math.min(other.turn,other.value-alike(theme,other));
  }
 }
 // The best first, with neighbors as different as they can be.
 const out=[];
 while(list.length){
  let best=0,top=-Infinity;const near=out.slice(1-size);
  for(const [i,theme] of list.entries()){const value=near.reduce((sum,other)=>sum-alike(theme,other),theme.value);if(value>top){top=value;best=i;}}
  out.push(...list.splice(best,1));
 }
 return out.map(({c,material})=>ownedRecipe(themeParts.map((_,part)=>fixed[part]||choices(part,c[part],material)[0]||colors[c[part]].spools[0]),held));
}
