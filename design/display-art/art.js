// SPDX-License-Identifier: GPL-3.0-or-later
// The displays' artwork, read from its original sheets at native size: what
// tools/display_preview/export_firmware_assets.mjs packs into firmware/display/assets.c.
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const context=c=>c.getContext('2d',{willReadFrequently:true});
async function image(url){const i=new Image();i.src=encodeURI(url);await i.decode();return i;}
const luma=(d,k)=>.2126*d[k]+.7152*d[k+1]+.0722*d[k+2];
const pixels=c=>Array.from(context(c).getImageData(0,0,c.width,c.height).data);

// 5 × 7 letters of the displays.
export const glyphs={
 ' ':'00000/00000/00000/00000/00000/00000/00000',A:'01110/10001/10001/11111/10001/10001/10001',B:'11110/10001/10001/11110/10001/10001/11110',
 C:'01111/10000/10000/10000/10000/10000/01111',D:'11110/10001/10001/10001/10001/10001/11110',E:'11111/10000/10000/11110/10000/10000/11111',
 F:'11111/10000/10000/11110/10000/10000/10000',G:'01111/10000/10000/10111/10001/10001/01110',H:'10001/10001/10001/11111/10001/10001/10001',
 I:'11111/00100/00100/00100/00100/00100/11111',J:'00111/00010/00010/00010/10010/10010/01100',K:'10001/10010/10100/11000/10100/10010/10001',
 L:'10000/10000/10000/10000/10000/10000/11111',M:'10001/11011/10101/10101/10001/10001/10001',N:'10001/11001/10101/10011/10001/10001/10001',
 O:'01110/10001/10001/10001/10001/10001/01110',P:'11110/10001/10001/11110/10000/10000/10000',Q:'01110/10001/10001/10001/10101/10010/01101',
 R:'11110/10001/10001/11110/10100/10010/10001',S:'01111/10000/10000/01110/00001/00001/11110',T:'11111/00100/00100/00100/00100/00100/00100',
 U:'10001/10001/10001/10001/10001/10001/01110',V:'10001/10001/10001/10001/10001/01010/00100',W:'10001/10001/10001/10101/10101/10101/01010',
 X:'10001/10001/01010/00100/01010/10001/10001',Y:'10001/10001/01010/00100/00100/00100/00100',Z:'11111/00001/00010/00100/01000/10000/11111',
 '0':'01110/10001/10011/10101/11001/10001/01110','1':'00100/01100/00100/00100/00100/00100/01110','2':'01110/10001/00001/00010/00100/01000/11111',
 '3':'11110/00001/00001/01110/00001/00001/11110','4':'00010/00110/01010/10010/11111/00010/00010','5':'11111/10000/10000/11110/00001/00001/11110',
 '6':'01110/10000/10000/11110/10001/10001/01110','7':'11111/00001/00010/00100/01000/01000/01000','8':'01110/10001/10001/01110/10001/10001/01110',
 '9':'01110/10001/10001/01111/00001/00001/01110','%':'11001/11010/00010/00100/01000/01011/10011','/':'00001/00010/00010/00100/01000/01000/10000',
 ':':'00000/00100/00100/00000/00100/00100/00000','-':'00000/00000/00000/11111/00000/00000/00000','.':'00000/00000/00000/00000/00000/00110/00110',
 '+':'00000/00100/00100/11111/00100/00100/00000','>':'10000/01000/00100/00010/00100/01000/10000','!':'00100/00100/00100/00100/00100/00000/00100',
 '[':'01110/01000/01000/01000/01000/01000/01110',']':'01110/00010/00010/00010/00010/00010/01110'
};

// The worlds Vida starts from on each layer.
export function lifeSeeds(){
 const w=22,h=40;
 return [2,3,4,5,9].map(seed=>{
  const rand=n=>{const v=Math.sin(n*127.1+seed*311.7)*43758.5453;return v-Math.floor(v);},world=new Array(w*h).fill(0);
  for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++)world[y*w+x]=rand(y*w+x)>.72?1:0;
  return world;
 });
}

// The paper around a figure drawn black on white becomes transparent; the white inside it stays.
function cutOut(c){
 const ctx=context(c),w=c.width,h=c.height,all=ctx.getImageData(0,0,w,h),d=all.data,seen=new Uint8Array(w*h),queue=[];
 const visit=(x,y)=>{const i=y*w+x;if(x<0||y<0||x>=w||y>=h||seen[i]||d[i*4]<128)return;seen[i]=1;queue.push(i);};
 for(let x=0;x<w;x++){visit(x,0);visit(x,h-1);}
 for(let y=0;y<h;y++){visit(0,y);visit(w-1,y);}
 for(const i of queue){const x=i%w,y=Math.floor(i/w);d[i*4+3]=0;visit(x-1,y);visit(x+1,y);visit(x,y-1);visit(x,y+1);}
 ctx.putImageData(all,0,0);
}

// Bongo Cat's four poses, light then dark. On dark, a one-pixel white rim outlines the black cat.
export async function bongo(){
 const files={body:'body/standardbody1',table:'table/table1',face:'face/stock_face',sleep:'face/sleepy_face',
  up:'paws/twopawsup',left:'paws/leftpawdown',right:'paws/rightpawdown',z:'effects/sleepy1'},part={};
 for(const [name,file]of Object.entries(files)){
  part[name]=await image('vendor/vostoklabs/Sprites/'+file+'.png');
  if(part[name].width!==64||part[name].height!==64)throw Error('Unexpected sprite size: '+file);
 }
 const draw=(layers,paper)=>{
  const c=canvas(64,64),ctx=context(c);if(paper){ctx.fillStyle='#fff';ctx.fillRect(0,0,64,64);}
  for(const name of layers)ctx.drawImage(part[name],0,0);
  const all=ctx.getImageData(0,0,64,64),d=all.data;
  for(let k=0;k<d.length;k+=4){
   if(!paper&&d[k+3]<128){d[k+3]=0;continue;}
   // Black outlines and the pink paw pads are ink; light keycaps become white.
   const ink=d[k]<128||(d[k]>230&&d[k+1]<200&&d[k+2]<220);d[k]=d[k+1]=d[k+2]=ink?0:255;d[k+3]=255;
  }
  ctx.putImageData(all,0,0);return c;
 };
 return [['body','face','table','up'],['body','face','table','left'],['body','face','table','right'],['body','sleep','table','z']].flatMap(layers=>{
  const cat=draw(layers,false),d=context(cat).getImageData(0,0,64,64).data,dark=canvas(64,64),ctx=context(dark);
  ctx.fillStyle='#000';ctx.fillRect(0,0,64,64);ctx.fillStyle='#fff';
  for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(d[(y*64+x)*4+3]>=128){ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3);}
  ctx.drawImage(cat,0,0);return [pixels(draw(layers,true)),pixels(dark)];
 });
}

// Luna, Conejito and Ninja Frog: every native frame, trimmed to the box its poses share.
export async function pets(lunaSource){
 const luna=pose=>{
  const body=lunaSource.match(new RegExp(`static const char PROGMEM ${pose}\\[2\\]\\[ANIM_SIZE\\] = ([\\s\\S]*?);`))?.[1],bytes=[...body.matchAll(/0x([0-9a-fA-F]{2})/g)].map(m=>parseInt(m[1],16));
  if(bytes.length!==192)throw Error('Luna pose length: '+pose);
  return [0,96].map(start=>{const c=canvas(32,24),ctx=context(c);ctx.fillStyle='#fff';ctx.fillRect(0,0,32,24);ctx.fillStyle='#000';
   for(let i=0;i<96;i++)for(let b=0;b<8;b++)if(bytes[start+i]&(1<<b))ctx.fillRect(i%32,Math.floor(i/32)*8+b,1,1);
   cutOut(c);return c;});
 };
 const strip=async(folder,w,h,files)=>{
  const poses={};let x0=w,y0=h,x1=0,y1=0;
  for(const [pose,file]of Object.entries(files)){
   const sheet=await image('vendor/pixel-frog/PixelAdventure/'+folder+'/'+file+'.png');
   if(sheet.height!==h||sheet.width%w)throw Error('Sprite sheet size: '+file);
   poses[pose]=Array.from({length:sheet.width/w},(_,i)=>{
    const c=canvas(w,h),ctx=context(c);ctx.drawImage(sheet,i*w,0,w,h,0,0,w,h);const all=ctx.getImageData(0,0,w,h),d=all.data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4;if(!d[k+3])continue;
     x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);d[k]=d[k+1]=d[k+2]=luma(d,k)>=112?255:0;d[k+3]=255;}
    ctx.putImageData(all,0,0);return c;
   });
  }
  const bw=x1-x0+1,bh=y1-y0+1;
  return {w:bw,h:bh,scale:Math.min(2,Math.floor(68/bw),Math.floor(88/bh)),poses:Object.fromEntries(Object.entries(poses).map(([pose,frames])=>
   [pose,frames.map(c=>Array.from(context(c).getImageData(x0,y0,bw,bh).data))]))};
 };
 return [
  {id:'luna',w:32,h:24,scale:2,poses:Object.fromEntries(['sit','walk','run','bark'].map(pose=>[pose,luna(pose).map(pixels)]))},
  {id:'bunny',...await strip('Enemies/Bunny',34,44,{idle:'Idle (34x44)',run:'Run (34x44)',action:'Jump'})},
  {id:'frog',...await strip('Main Characters/Ninja Frog',32,32,{idle:'Idle (32x32)',run:'Run (32x32)',action:'Double Jump (32x32)'})}
 ];
}

// The aquarium's six species: one cell of its sheet each, reduced once to its native size.
export async function marine(){
 const fish=await image('marine/aquarium-fish-sheet.png'),others=await image('marine/marine-sheet.png');
 const species=(id,sheet,columns,cells,keep,maxW,maxH,threshold)=>{
  // Every pose of a species counts for its size, so that they share one scale.
  const poses=cells.map(i=>{
   const col=i%columns,row=Math.floor(i/columns),sx=Math.round(col*sheet.width/columns),sy=Math.round(row*sheet.height/2),
    w=Math.round((col+1)*sheet.width/columns)-sx,h=Math.round((row+1)*sheet.height/2)-sy,c=canvas(w,h),ctx=context(c);
   ctx.drawImage(sheet,sx,sy,w,h,0,0,w,h);const all=ctx.getImageData(0,0,w,h),d=all.data;let x0=w,y0=h,x1=0,y1=0;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4;
    if(d[k+3]>=160){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);d[k+3]=255;}else d[k+3]=0;}
   if(x1<x0)throw Error('Empty pose: '+id);
   ctx.putImageData(all,0,0);return {c,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
  });
  const wide=Math.max(...poses.map(p=>p.w)),high=Math.max(...poses.map(p=>p.h)),ratio=Math.min(maxW/wide,maxH/high);
  const out=canvas(Math.round(wide*ratio),Math.round(high*ratio)),ctx=context(out),p=poses[keep],w=Math.round(p.w*ratio),h=Math.round(p.h*ratio);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(p.c,p.x,p.y,p.w,p.h,Math.floor((out.width-w)/2),Math.floor((out.height-h)/2),w,h);
  const all=ctx.getImageData(0,0,out.width,out.height),d=all.data;
  for(let k=0;k<d.length;k+=4){if(d[k+3]<128){d[k+3]=0;continue;}d[k]=d[k+1]=d[k+2]=luma(d,k)<threshold?0:255;d[k+3]=255;}
  ctx.putImageData(all,0,0);return {id,w:out.width,h:out.height,rgba:pixels(out)};
 };
 return [
  species('gold',fish,3,[0,1,2],0,24,17,175),species('blue',fish,3,[3,4,5],0,20,14,175),
  species('turtle',others,4,[2,3],0,40,30,105),species('puffer',others,4,[0,1],1,30,29,140),
  species('jelly',others,4,[4,5],0,24,34,120),species('octopus',others,4,[6,7],1,31,28,125)
 ];
}
