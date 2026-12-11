// SPDX-License-Identifier: GPL-3.0-or-later
import * as THREE from 'three';
import {dressSeeThrough} from './filament-material.js';

// Stills reuse the main renderer. Visible guide motions share one separate drawing surface.
// A ring, and a label when given, at each small part's final position.
function annotate(ctx,marks,camera,width,height,left){
  const r=height/26;
  for(const {at,label} of marks){
    const p=at.clone().project(camera),x=left+(p.x+1)*width/2,y=(1-p.y)*height/2;
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);
    ctx.lineWidth=r*.5;ctx.strokeStyle='#182625';ctx.stroke();ctx.lineWidth=r*.24;ctx.strokeStyle='#ffcd70';ctx.stroke();
    if(!label)continue;
    ctx.font='650 '+Math.round(r*1.5)+'px system-ui,sans-serif';ctx.textAlign='center';ctx.lineJoin='round';
    ctx.lineWidth=r*.42;ctx.strokeStyle='#172623';ctx.strokeText(label,x,y-r*1.6);ctx.fillStyle='white';ctx.fillText(label,x,y-r*1.6);
  }
}

export function createPreviewRenderer(renderer, geometryFor) {
  const plainScene=new THREE.Scene();   // transparent: thumbnails sit on the page's own colour
  plainScene.add(new THREE.HemisphereLight('#ffffff','#8d9c88',2));
  for(const [p,intensity] of [[[-60,150,80],3],[[100,80,-60],.8]]){
    const light=new THREE.DirectionalLight('#fff',intensity);light.position.fromArray(p);plainScene.add(light);
  }
  const mat=new THREE.MeshStandardMaterial({color:'#7c927f',roughness:.86});
  const camera=new THREE.OrthographicCamera();
  // Pictures are drawn on the main canvas at one device pixel per pixel, between begin() and end(); the caller
  // then gives the canvas its size back and draws the model again.
  let pixelRatio=1;
  function build(entries){
    const group=new THREE.Group();
    for(const e of entries){const mesh=new THREE.Mesh(e.geometry||geometryFor(e.path),e.material||mat);mesh.rotation.set(e.pitch||0,THREE.MathUtils.degToRad(e.rotation||0),e.roll||0,'ZXY');if(e.center){const box=mesh.geometry.boundingBox;mesh.position.copy(box.getCenter(new THREE.Vector3()).negate().applyEuler(mesh.rotation)).add(new THREE.Vector3(...e.center));}if(e.position)mesh.position.fromArray(e.position);dressSeeThrough(mesh);group.add(mesh);}
    return group;
  }
  function frame(box,direction,aspect,up){
    const center=box.getCenter(new THREE.Vector3());
    camera.position.copy(center).add(new THREE.Vector3(...direction).normalize().multiplyScalar(300));camera.up.fromArray(up||[0,1,0]);camera.lookAt(center);camera.updateMatrixWorld();
    const right=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0),above=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1);
    let size=0;for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){const v=new THREE.Vector3(x,y,z).sub(center);size=Math.max(size,Math.abs(v.dot(right))/aspect,Math.abs(v.dot(above)));}
    size*=1.08;camera.left=-size*aspect;camera.right=size*aspect;camera.top=size;camera.bottom=-size;camera.near=.1;camera.far=1000;camera.updateProjectionMatrix();
  }
  function image(entries,direction=[.2,2,1],options={}){
    const width=options.width||220,height=options.height||220;
    const scene=options.scene||plainScene;
    renderer.setSize(width,height,false);
    const group=build(entries);
    scene.add(group);frame(options.bounds||new THREE.Box3().setFromObject(group),direction,width/height,options.up);
    const tone=renderer.toneMapping;
    if(!options.scene)renderer.toneMapping=THREE.NoToneMapping;
    try{renderer.render(scene,camera);return renderer.domElement.toDataURL('image/png');}
    finally{renderer.toneMapping=tone;scene.remove(group);}
  }
  let motionRenderer;
  function sequence(frames,direction,options={}){
    const width=680,height=528;
    const group=build(frames[0]),end=build(frames[1]),box=new THREE.Box3(),focused=frames[0].some(e=>e.focus);
    for(const pose of [group,end])pose.children.forEach((mesh,i)=>{if(!focused||frames[0][i].focus)box.expandByObject(mesh);});
    box.expandByScalar(options.margin||0);
    frame(box,direction,width/height,options.up);
    const viewCamera=camera.clone(),marks=[];
    frames[1].forEach((e,i)=>{
      if(!e.mark)return;
      const b=new THREE.Box3().setFromObject(end.children[i]),at=b.getCenter(new THREE.Vector3());
      if(e.markTop)at.y=b.max.y;
      marks.push({at,label:typeof e.mark==='string'?e.mark:''});
    });
    const moving=group.children.map((mesh,i)=>({mesh,i})).filter(({mesh,i})=>
      !mesh.position.equals(end.children[i].position)||!mesh.quaternion.equals(end.children[i].quaternion));
    const directionVector=new THREE.Vector3(),cameraCenter=new THREE.Vector3();
    function setPose(t){
      for(const {mesh,i} of moving){
        const pose=options.poseAt(i,t);mesh.position.fromArray(pose.position);
        mesh.rotation.x=pose.pitch||0;mesh.rotation.z=pose.roll||0;
      }
      if(options.cameraAt){
        const {center,direction,halfHeight}=options.cameraAt(t);
        cameraCenter.fromArray(center);
        viewCamera.position.copy(cameraCenter).add(directionVector.fromArray(direction).normalize().multiplyScalar(300));
        viewCamera.lookAt(cameraCenter);
        viewCamera.top=halfHeight;viewCamera.bottom=-halfHeight;
        viewCamera.right=halfHeight*width/height;viewCamera.left=-viewCamera.right;
        viewCamera.updateProjectionMatrix();viewCamera.updateMatrixWorld();
      }
    }
    function paint(target,canvas){
      if(target.getContext().isContextLost())throw Error('The 3D view is unavailable.');
      if(target.domElement.width!==width||target.domElement.height!==height)target.setSize(width,height,false);
      const ctx=canvas.getContext('2d');
      plainScene.add(group);
      try{target.render(plainScene,viewCamera);ctx.clearRect(0,0,width,height);ctx.drawImage(target.domElement,0,0);}
      finally{plainScene.remove(group);}
      annotate(ctx,marks,viewCamera,width,height,0);
    }
    if(options.live)return {draw(canvas,t){
      motionRenderer??=new THREE.WebGLRenderer({antialias:true,alpha:true});
      setPose(t);paint(motionRenderer,canvas);
    }};
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const tone=renderer.toneMapping;renderer.toneMapping=THREE.NoToneMapping;
    try{
      if(options.storyboard){
        const sheet=document.createElement('canvas');sheet.width=width;sheet.height=height;
        const ctx=sheet.getContext('2d'),gap=8;
        ctx.fillStyle='#f7f7f3';ctx.fillRect(0,0,width,height);
        options.storyboard.forEach((t,i)=>{
          setPose(t);paint(renderer,canvas);
          const x=(i%2)*width/2+gap,y=Math.floor(i/2)*height/2+gap;
          ctx.save();ctx.beginPath();ctx.roundRect(x,y,width/2-2*gap,height/2-2*gap,8);ctx.clip();
          ctx.fillStyle='#e7eae5';ctx.fillRect(x,y,width/2-2*gap,height/2-2*gap);
          ctx.drawImage(canvas,x,y,width/2-2*gap,height/2-2*gap);ctx.restore();
        });
        return {still:sheet.toDataURL('image/webp',.94)};
      }
      paint(renderer,canvas);return {still:canvas.toDataURL('image/webp',.9)};
    }
    finally{renderer.toneMapping=tone;canvas.width=0;}
  }
  return {image,sequence,begin(){pixelRatio=renderer.getPixelRatio();renderer.setPixelRatio(1);},end(){renderer.setPixelRatio(pixelRatio);}};
}
