// SPDX-License-Identifier: GPL-3.0-or-later
const images=new Map();
export function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
export async function loadSheet(url,columns,rows,maxW,maxH,kind,selected,ground=false){
 if(!images.has(url))images.set(url,(async()=>{const i=new Image();i.src=url;await i.decode();return i;})());
 const image=await images.get(url),raw=[],bounds=[],ids=selected||Array.from({length:columns*rows},(_,i)=>i);
 for(const i of ids){
  const col=i%columns,row=Math.floor(i/columns),sx=Math.round(col*image.width/columns),sy=Math.round(row*image.height/rows),cw=Math.round((col+1)*image.width/columns)-sx,ch=Math.round((row+1)*image.height/rows)-sy;
  const can=canvas(cw,ch),ctx=can.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,sx,sy,cw,ch,0,0,cw,ch);const d=ctx.getImageData(0,0,cw,ch);let x0=cw,y0=ch,x1=0,y1=0;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const k=(y*cw+x)*4;if(d.data[k+3]>=160){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);d.data[k+3]=255;}else d.data[k+3]=0;}
  if(x1<x0||y1<y0)throw Error('Empty sprite '+url);
  if(kind==='cat'&&(x0===0||y0===0||x1===cw-1||y1===ch-1))throw Error('Kitten pose crosses its atlas cell: '+url+' frame '+i);
 bounds.push([x0,y0,x1-x0+1,y1-y0+1]);ctx.putImageData(d,0,0);raw.push(can);
 }
 const sw=Math.max(...bounds.map(b=>b[2])),sh=Math.max(...bounds.map(b=>b[3])),ratio=Math.min(maxW/sw,maxH/sh),w=Math.round(sw*ratio),h=Math.round(sh*ratio),threshold={cat:58,fish:175,puffer:140,turtle:105,jelly:120,octopus:125}[kind];
 const frames=raw.map((can,i)=>{
  const [x,y,rw,rh]=bounds[i],dw=Math.round(rw*ratio),dh=Math.round(rh*ratio),color=canvas(w,h),ctx=color.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;ctx.drawImage(can,x,y,rw,rh,Math.floor((w-dw)/2),ground?h-dh:Math.floor((h-dh)/2),dw,dh);
  const mono=canvas(w,h),mc=mono.getContext('2d'),d=ctx.getImageData(0,0,w,h);for(let k=0;k<d.data.length;k+=4){if(d.data[k+3]<128){d.data[k+3]=0;continue;}const ink=.2126*d.data[k]+.7152*d.data[k+1]+.0722*d.data[k+2]<threshold;d.data[k]=d.data[k+1]=d.data[k+2]=ink?0:255;d.data[k+3]=255;}mc.putImageData(d,0,0);return {color,mono};
 });return {frames,w,h};
}
