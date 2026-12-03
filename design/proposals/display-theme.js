// SPDX-License-Identifier: GPL-3.0-or-later
// Adapt the environment without reversing a character's fur, eyes or markings.
export function applyPolarity(canvas,mode,base='light'){
  if(mode===base)return canvas;
  const ctx=canvas.getContext('2d'),image=ctx.getImageData(0,0,canvas.width,canvas.height);
  for(let i=0;i<image.data.length;i+=4)for(let k=0;k<3;k++)image.data[i+k]=255-image.data[i+k];
  ctx.putImageData(image,0,0);return canvas;
}
export function removePaperBackground(canvas){
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,image=ctx.getImageData(0,0,w,h),data=image.data;
  const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;
  const visit=i=>{if(i<0||i>=w*h||seen[i]||data[i*4]<128)return;seen[i]=1;queue[tail++]=i;};
  for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x);}
  for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1);}
  while(head<tail){const i=queue[head++],x=i%w;data[i*4+3]=0;if(x>0)visit(i-1);if(x<w-1)visit(i+1);visit(i-w);visit(i+w);}
  ctx.putImageData(image,0,0);return canvas;
}
const rims=new WeakMap();
export function drawDarkSprite(ctx,sprite,x=0,y=0){
  const w=sprite.width,h=sprite.height,src=sprite.getContext('2d').getImageData(0,0,w,h).data;
  let rim=rims.get(sprite);
  if(!rim){const canvas=document.createElement('canvas');canvas.width=w+2;canvas.height=h+2;const c=canvas.getContext('2d');rim={canvas,c,data:c.createImageData(w+2,h+2)};rims.set(sprite,rim);}
  const d=rim.data.data;d.fill(0);
  // A one-pixel exterior keyline keeps black silhouettes legible. Inner pixels
  // are drawn unchanged, so eyes, face, clothing and shell patterns stay intact.
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(src[(j*w+i)*4+3]>=128){
    for(const [dx,dy]of [[0,-1],[-1,0],[1,0],[0,1]]){
      const n=((j+1+dy)*(w+2)+i+1+dx)*4;d[n]=d[n+1]=d[n+2]=d[n+3]=255;
    }
  }
  rim.c.putImageData(rim.data,0,0);ctx.drawImage(rim.canvas,x-1,y-1);ctx.drawImage(sprite,x,y);
}
