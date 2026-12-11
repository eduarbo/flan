// SPDX-License-Identifier: GPL-3.0-or-later
// Printed plastic for each kind of filament (filament-finish.js): what it reflects, what it lets through and its grain.
import * as THREE from 'three';
import {seeThrough} from './filament-finish.js';

const LOOKS={
  satin:{roughness:.46},
  gloss:{roughness:.42,clearcoat:.25,clearcoatRoughness:.3},
  matte:{roughness:.94,specularIntensity:.55},
  silk:{roughness:.34,metalness:.42,clearcoat:.5,clearcoatRoughness:.22},
  metallic:{roughness:.44,metalness:.5},
  sparkle:{roughness:.52,metalness:.18,clearcoat:.3,clearcoatRoughness:.3},
  stone:{roughness:.86},wood:{roughness:.96,specularIntensity:.5},fiber:{roughness:.88,specularIntensity:.7},
  glow:{roughness:.66},
  // thickness in mm: how far the picture behind a wall shifts
  translucent:{roughness:.25,transmission:.82,thickness:2.4},
  clear:{roughness:.12,transmission:.95,thickness:2.4},
};
// Share of a see-through part's far side that hides what is behind it, and of the key light it stops (in quarters).
const VEIL={translucent:.24,clear:.1},SHADE={translucent:.5,clear:.25};
// Light that scatters inside the plastic and comes back out on every side, also the shaded ones.
const SCATTER={translucent:.16,clear:.03};

// Grain in the part's own millimetres, so it stays put as the keyboard turns.
const NOISE=`
  varying vec3 flanPoint;
  float flanHash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float flanNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(mix(flanHash(i),flanHash(i+vec3(1,0,0)),f.x),mix(flanHash(i+vec3(0,1,0)),flanHash(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(flanHash(i+vec3(0,0,1)),flanHash(i+vec3(1,0,1)),f.x),mix(flanHash(i+vec3(0,1,1)),flanHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
  // Grain finer than a pixel fades to its average instead of shimmering.
  float flanFade(float size){return 1.-smoothstep(.35,1.1,length(fwidth(flanPoint))/size);}`;
const GRAIN={
  sparkle:`float flake=flanHash(floor(flanPoint*3.2));float lit=smoothstep(.86,1.,flake)*mix(.25,1.,flanFade(.32));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),lit*.5);`,
  stone:`float speck=smoothstep(.66,.8,flanNoise(flanPoint*2.1));diffuseColor.rgb*=1.-.62*speck*mix(.3,1.,flanFade(.4));`,
  wood:`float fibre=flanNoise(flanPoint*vec3(.9,5.,3.4));diffuseColor.rgb*=1.-.26*smoothstep(.35,.85,fibre)*mix(.4,1.,flanFade(.3));`,
  fiber:`float strand=flanNoise(flanPoint*vec3(6.,6.,1.6))-.5;diffuseColor.rgb=max(vec3(0.),diffuseColor.rgb*(1.+.5*strand*flanFade(.2))+.035*max(strand,0.)*flanFade(.2));`,
};

// The page behind the canvas is not in the scene; what is seen through a part is tinted with its color.
export const pageLight={value:new THREE.Color('#cfcac0')};
function replaced(text,from,to){if(!text.includes(from))throw Error('Three.js shader changed: '+from.slice(0,40));return text.replace(from,()=>to);}
// three clears an empty background to half-transparent white. Read it back as what it is, nothing; `flanOpen` keeps
// how much of the page each color channel lets through.
const THROUGH=(()=>{
  let chunk=THREE.ShaderChunk.transmission_pars_fragment;
  chunk=replaced(chunk,'return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );',
    `vec4 seen=textureBicubic(transmissionSamplerMap,fragCoord.xy,lod);float cover=clamp(seen.a*2.-1.,0.,1.);
     return vec4(max(seen.rgb-(1.-cover),vec3(0.)),cover);`);
  // One wall tints light less than the color of a whole spool.
  chunk=replaced(chunk,'transmittance = diffuseColor * volumeAttenuation(','transmittance = sqrt(diffuseColor) * volumeAttenuation(');
  return replaced(chunk,'return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );',
    'flanOpen=(1.-F)*transmittance*(1.-transmittedLight.a);return vec4((1.-F)*attenuatedColor,1.);');
})();
// The browser adds the page in display values, where a little reflected light would wash it out. Add both as light here
// and take away what the browser is about to add; the page's own gradient still shows.
const PAGE=`#include <premultiplied_alpha_fragment>
  {
    vec3 open=flanOpen*material.transmission;float least=min(open.r,min(open.g,open.b));
    if(linearToOutputTexel(vec4(.5)).r>.6){
      float share=sRGBTransferOETF(vec4(least)).r;
      vec3 own=sRGBTransferEOTF(vec4(gl_FragColor.rgb,1.)).rgb+flanPage*open;
      gl_FragColor=vec4(max(sRGBTransferOETF(vec4(own,1.)).rgb-share*sRGBTransferOETF(vec4(flanPage,1.)).rgb,vec3(0.)),1.-share);
    }else gl_FragColor=vec4(gl_FragColor.rgb+flanPage*(open-least),1.-least);
  }`;

function shade(look,contact,through){
  const grain=GRAIN[look];
  return shader=>{
    if(contact){contact.surface(shader);siftedShadow(shader,true);}
    if(through){
      shader.uniforms.flanPage=pageLight;
      shader.fragmentShader='uniform vec3 flanPage;\nvec3 flanOpen=vec3(0.);\n'+replaced(replaced(shader.fragmentShader,'#include <premultiplied_alpha_fragment>',PAGE),'#include <transmission_pars_fragment>',THROUGH);
      shader.fragmentShader=replaced(shader.fragmentShader,'#include <transmission_fragment>',`#include <transmission_fragment>\ntotalDiffuse+=material.diffuseColor*${SCATTER[look].toFixed(3)};`);
    }
    if(grain){
      shader.vertexShader='varying vec3 flanPoint;\n'+replaced(shader.vertexShader,'#include <begin_vertex>','#include <begin_vertex>\nflanPoint=position;');
      shader.fragmentShader=replaced(replaced(shader.fragmentShader,'#include <common>','#include <common>\n'+NOISE),'#include <color_fragment>','#include <color_fragment>\n'+grain);
    }
  };
}
// `base` is the part's own surface, which plain filament keeps. `flat` is for browsers that render on the CPU:
// see-through parts blend there instead of showing a blurred picture of what is behind them.
export function filamentMaterial(color,look='basic',{base={},contact,flat=false}={}){
  const through=seeThrough(look),props={...base,...LOOKS[look]};
  if(flat&&through){const {transmission,thickness,...rest}=props;Object.assign(props,rest);delete props.transmission;delete props.thickness;}
  const m=new THREE.MeshPhysicalMaterial({color,ior:1.47,...props});
  if(flat&&through)Object.assign(m,{transparent:true,opacity:look==='clear'?.38:.62});
  if(look==='glow'){m.emissive.copy(m.color);m.emissiveIntensity=.16;}
  m.userData.look=look;
  const lit=through&&!flat;
  if(contact||lit||GRAIN[look]){m.onBeforeCompile=shade(look,contact,lit);m.customProgramCacheKey=()=>`flan ${look} ${Boolean(contact)} ${lit}`;}
  return m;
}

// three draws only opaque surfaces behind a see-through one, so a clear case would vanish behind a clear plate.
// Each see-through part also gets its far side, drawn opaque but dithered: the blur of the part in front turns the
// dots into a haze. Its own near side always covers it.
// Keeps `share` of the pixels, in an even pattern that repeats every four pixels (two in a shadow).
function sieve(material,share,shadow){
  material.onBeforeCompile=shader=>{shader.fragmentShader=replaced(shader.fragmentShader,'#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    ivec2 cell=ivec2(gl_FragCoord.xy)&3;ivec2 low=cell&1,high=cell>>1;
    if(float(4*(2*(low.x^low.y)+low.y)${shadow?'':'+2*(high.x^high.y)+high.y'})+.5>=${(share*16).toFixed(2)})discard;`);};
  material.customProgramCacheKey=()=>`flan sieve ${share} ${Boolean(shadow)}`;return material;
}
const hidden=new THREE.MeshBasicMaterial({visible:false}),veils=new WeakMap();
function veilOf(material){
  const look=material.userData.look;if(!material.transmission)return hidden;
  if(!veils.has(material)){
    const m=new THREE.MeshStandardMaterial({roughness:.8,side:THREE.BackSide});sieve(m,VEIL[look]);
    m.color=material.color;veils.set(material,m);material.addEventListener('dispose',()=>m.dispose());
  }
  return veils.get(material);
}
function shadeOf(look){
  return sieve(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),SHADE[look],true);
}
const shades={},attached=new WeakMap();
// 1 while a see-through part is on screen: its shadow is sifted, so each shadow tap reads its own cell of the pattern
// and every four of them give the exact share of light.
const sifted={value:0};
const TAP=`uniform float flanSifted;
  vec2 flanTap(vec2 uv,vec2 size,int i){
    if(flanSifted<.5)return uv;
    vec2 cell=vec2(i&1,(i>>1)&1)+.5;return (cell+2.*floor((uv*size-cell)/2.+.5))/size;
  }`;
export function siftedShadow(shader,taps){shader.uniforms.flanSifted=sifted;shader.fragmentShader=taps?replaced(shader.fragmentShader,'#include <shadowmap_pars_fragment>',SOFT):TAP+'\n'+shader.fragmentShader;}
const SOFT=TAP+(()=>{
  const open='#if defined( SHADOWMAP_TYPE_PCF )\n',chunk=THREE.ShaderChunk.shadowmap_pars_fragment,at=chunk.indexOf(open),end=chunk.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',at);
  if(at<0||end<0)throw Error('Three.js shadow shader changed.');
  return '\n'+chunk.slice(0,at+open.length)+`if(flanSifted>.5){shadow=0.;
    for(int i=0;i<16;++i)shadow+=texture2DCompare(shadowMap,flanTap(shadowCoord.xy+(vec2((i>>2)&1,i>>3)*2.-1.)/shadowMapSize,shadowMapSize,i),shadowCoord.z)/16.;}else{`+chunk.slice(at+open.length,end)+'}\n'+chunk.slice(end);
})();
// Call again after the mesh changes its geometry or material. True when it lets light through.
export function dressSeeThrough(mesh){
  const list=Array.isArray(mesh.material)?mesh.material:[mesh.material],look=list.find(m=>m.transmission)?.userData.look;
  let veil=attached.get(mesh);
  if(!look){if(veil)veil.visible=false;if(mesh.customDepthMaterial)mesh.customDepthMaterial=undefined;return false;}
  if(!veil){
    veil=new THREE.Mesh(mesh.geometry);veil.userData.veil=true;veil.raycast=()=>{};mesh.add(veil);attached.set(mesh,veil);
  }
  veil.visible=true;veil.geometry=mesh.geometry;veil.receiveShadow=mesh.receiveShadow;
  const faces=list.map(veilOf);
  if(!Array.isArray(mesh.material))veil.material=faces[0];
  else if(!Array.isArray(veil.material)||faces.some((m,i)=>m!==veil.material[i]))veil.material=faces;
  mesh.customDepthMaterial=shades[look]??=shadeOf(look);return true;
}
export const siftShadows=on=>{sifted.value=on?1:0;};
// A copy made for export carries only the part itself.
export function undressSeeThrough(copy){for(const child of [...copy.children])if(child.userData.veil)copy.remove(child);}
