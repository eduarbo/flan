/*!
The MIT License

Copyright © 2010-2025 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.


MIT License

Copyright (c) 2023 Arjun Barrett

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

MIT License

Copyright (c) 2016-2026 Arseny Kapoulkine

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
var flanHomeEngine=(()=>{var uo=Object.defineProperty;var fu=Object.getOwnPropertyDescriptor;var pu=Object.getOwnPropertyNames;var mu=Object.prototype.hasOwnProperty;var gu=(i,e)=>{for(var t in e)uo(i,t,{get:e[t],enumerable:!0})},bu=(i,e,t,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of pu(e))!mu.call(i,r)&&r!==t&&uo(i,r,{get:()=>e[r],enumerable:!(n=fu(e,r))||n.enumerable});return i};var vu=i=>bu(uo({},"__esModule",{value:!0}),i);var ib={};gu(ib,{capColor:()=>Kl,createModel:()=>nb,framePalette:()=>Jl});var fo=(i,e)=>e==="level"&&!i.roles?i.frame.body:i.plate;/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var Qn={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},ei={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},yc=0,Xo=1,xc=2;var jr=1,Mc=2,yn=3,Fn=0,Ut=1,xn=2,wt=0,mi=1,jo=2,Yo=3,Ko=4,ta=5,Xt=100,Sc=101,Ec=102,Ac=103,wc=104,Si=200,Tc=201,Cc=202,Pc=203,Ls=204,Is=205,Yr=206,Rc=207,Kr=208,Dc=209,Fc=210,Bc=211,Lc=212,Ic=213,kc=214,na=0,ia=1,ra=2,gi=3,sa=4,aa=5,oa=6,la=7,Jo=0,Uc=1,Oc=2,In=0,Nc=1,Gc=2,zc=3,ca=4,Vc=5,Hc=6,Wc=7;var Zo=300,Ei=301,Ai=302,ha=303,ua=304,Jr=306,mn=1e3,jn=1001,ks=1002,bt=1003,qc=1004;var Zr=1005;var cn=1006,da=1007;var ti=1008;var Kt=1009,$o=1010,Qo=1011,ir=1012,fa=1013,ni=1014,un=1015,kn=1016,pa=1017,ma=1018,ii=1020,el=35902,tl=35899,nl=1021,il=1022,zt=1023,ji=1026,ri=1027,ga=1028,ba=1029,rl=1030,va=1031;var _a=1033,$r=33776,Qr=33777,es=33778,ts=33779,ya=35840,xa=35841,Ma=35842,Sa=35843,Ea=36196,Aa=37492,wa=37496,Ta=37808,Ca=37809,Pa=37810,Ra=37811,Da=37812,Fa=37813,Ba=37814,La=37815,Ia=37816,ka=37817,Ua=37818,Oa=37819,Na=37820,Ga=37821,za=36492,Va=36494,Ha=36495,Wa=36283,qa=36284,Xa=36285,ja=36286;var Ar=2300,Us=2301,Bs=2302,Uo=2400,Oo=2401,No=2402;var Xc=3200,jc=3201;var Ya=0,Yc=1,Un="",St="srgb",bi="srgb-linear",wr="linear",st="srgb";var pi=7680;var Go=519,Kc=512,Jc=513,Zc=514,sl=515,$c=516,Qc=517,eh=518,th=519,zo=35044;var al="300 es",ln=2e3,Tr=2001;var gn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let r=n.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,e);e.target=null}}},Pt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Zl=1234567,Sr=Math.PI/180,vi=180/Math.PI;function rr(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Pt[i&255]+Pt[i>>8&255]+Pt[i>>16&255]+Pt[i>>24&255]+"-"+Pt[e&255]+Pt[e>>8&255]+"-"+Pt[e>>16&15|64]+Pt[e>>24&255]+"-"+Pt[t&63|128]+Pt[t>>8&255]+"-"+Pt[t>>16&255]+Pt[t>>24&255]+Pt[n&255]+Pt[n>>8&255]+Pt[n>>16&255]+Pt[n>>24&255]).toLowerCase()}function Ye(i,e,t){return Math.max(e,Math.min(t,i))}function ol(i,e){return(i%e+e)%e}function _u(i,e,t,n,r){return n+(i-e)*(r-n)/(t-e)}function yu(i,e,t){return i!==e?(t-i)/(e-i):0}function Er(i,e,t){return(1-t)*i+t*e}function xu(i,e,t,n){return Er(i,e,1-Math.exp(-t*n))}function Mu(i,e=1){return e-Math.abs(ol(i,e*2)-e)}function Su(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Eu(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Au(i,e){return i+Math.floor(Math.random()*(e-i+1))}function wu(i,e){return i+Math.random()*(e-i)}function Tu(i){return i*(.5-Math.random())}function Cu(i){i!==void 0&&(Zl=i);let e=Zl+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Pu(i){return i*Sr}function Ru(i){return i*vi}function Du(i){return(i&i-1)===0&&i!==0}function Fu(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Bu(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Lu(i,e,t,n,r){let s=Math.cos,a=Math.sin,o=s(t/2),h=a(t/2),l=s((e+n)/2),d=a((e+n)/2),u=s((e-n)/2),f=a((e-n)/2),p=s((n-e)/2),g=a((n-e)/2);switch(r){case"XYX":i.set(o*d,h*u,h*f,o*l);break;case"YZY":i.set(h*f,o*d,h*u,o*l);break;case"ZXZ":i.set(h*u,h*f,o*d,o*l);break;case"XZX":i.set(o*d,h*g,h*p,o*l);break;case"YXY":i.set(h*p,o*d,h*g,o*l);break;case"ZYZ":i.set(h*g,h*p,o*d,o*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function qi(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function It(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Mn={DEG2RAD:Sr,RAD2DEG:vi,generateUUID:rr,clamp:Ye,euclideanModulo:ol,mapLinear:_u,inverseLerp:yu,lerp:Er,damp:xu,pingpong:Mu,smoothstep:Su,smootherstep:Eu,randInt:Au,randFloat:wu,randFloatSpread:Tu,seededRandom:Cu,degToRad:Pu,radToDeg:Ru,isPowerOfTwo:Du,ceilPowerOfTwo:Fu,floorPowerOfTwo:Bu,setQuaternionFromProperEuler:Lu,normalize:It,denormalize:qi},Fe=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ye(this.x,e.x,t.x),this.y=Ye(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ye(this.x,e,t),this.y=Ye(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ye(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ye(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*n-a*r+e.x,this.y=s*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},nn=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,s,a,o){let h=n[r+0],l=n[r+1],d=n[r+2],u=n[r+3],f=s[a+0],p=s[a+1],g=s[a+2],v=s[a+3];if(o===0){e[t+0]=h,e[t+1]=l,e[t+2]=d,e[t+3]=u;return}if(o===1){e[t+0]=f,e[t+1]=p,e[t+2]=g,e[t+3]=v;return}if(u!==v||h!==f||l!==p||d!==g){let m=1-o,c=h*f+l*p+d*g+u*v,S=c>=0?1:-1,M=1-c*c;if(M>Number.EPSILON){let T=Math.sqrt(M),C=Math.atan2(T,c*S);m=Math.sin(m*C)/T,o=Math.sin(o*C)/T}let _=o*S;if(h=h*m+f*_,l=l*m+p*_,d=d*m+g*_,u=u*m+v*_,m===1-o){let T=1/Math.sqrt(h*h+l*l+d*d+u*u);h*=T,l*=T,d*=T,u*=T}}e[t]=h,e[t+1]=l,e[t+2]=d,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,s,a){let o=n[r],h=n[r+1],l=n[r+2],d=n[r+3],u=s[a],f=s[a+1],p=s[a+2],g=s[a+3];return e[t]=o*g+d*u+h*p-l*f,e[t+1]=h*g+d*f+l*u-o*p,e[t+2]=l*g+d*p+o*f-h*u,e[t+3]=d*g-o*u-h*f-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,s=e._z,a=e._order,o=Math.cos,h=Math.sin,l=o(n/2),d=o(r/2),u=o(s/2),f=h(n/2),p=h(r/2),g=h(s/2);switch(a){case"XYZ":this._x=f*d*u+l*p*g,this._y=l*p*u-f*d*g,this._z=l*d*g+f*p*u,this._w=l*d*u-f*p*g;break;case"YXZ":this._x=f*d*u+l*p*g,this._y=l*p*u-f*d*g,this._z=l*d*g-f*p*u,this._w=l*d*u+f*p*g;break;case"ZXY":this._x=f*d*u-l*p*g,this._y=l*p*u+f*d*g,this._z=l*d*g+f*p*u,this._w=l*d*u-f*p*g;break;case"ZYX":this._x=f*d*u-l*p*g,this._y=l*p*u+f*d*g,this._z=l*d*g-f*p*u,this._w=l*d*u+f*p*g;break;case"YZX":this._x=f*d*u+l*p*g,this._y=l*p*u+f*d*g,this._z=l*d*g-f*p*u,this._w=l*d*u-f*p*g;break;case"XZY":this._x=f*d*u-l*p*g,this._y=l*p*u-f*d*g,this._z=l*d*g+f*p*u,this._w=l*d*u+f*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],s=t[8],a=t[1],o=t[5],h=t[9],l=t[2],d=t[6],u=t[10],f=n+o+u;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(d-h)*p,this._y=(s-l)*p,this._z=(a-r)*p}else if(n>o&&n>u){let p=2*Math.sqrt(1+n-o-u);this._w=(d-h)/p,this._x=.25*p,this._y=(r+a)/p,this._z=(s+l)/p}else if(o>u){let p=2*Math.sqrt(1+o-n-u);this._w=(s-l)/p,this._x=(r+a)/p,this._y=.25*p,this._z=(h+d)/p}else{let p=2*Math.sqrt(1+u-n-o);this._w=(a-r)/p,this._x=(s+l)/p,this._y=(h+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ye(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,s=e._z,a=e._w,o=t._x,h=t._y,l=t._z,d=t._w;return this._x=n*d+a*o+r*l-s*h,this._y=r*d+a*h+s*o-n*l,this._z=s*d+a*l+n*h-r*o,this._w=a*d-n*o-r*h-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,s=this._z,a=this._w,o=a*e._w+n*e._x+r*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=r,this._z=s,this;let h=1-o*o;if(h<=Number.EPSILON){let p=1-t;return this._w=p*a+t*this._w,this._x=p*n+t*this._x,this._y=p*r+t*this._y,this._z=p*s+t*this._z,this.normalize(),this}let l=Math.sqrt(h),d=Math.atan2(l,o),u=Math.sin((1-t)*d)/l,f=Math.sin(t*d)/l;return this._w=a*u+this._w*f,this._x=n*u+this._x*f,this._y=r*u+this._y*f,this._z=s*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion($l.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion($l.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*r,this.y=s[1]*t+s[4]*n+s[7]*r,this.z=s[2]*t+s[5]*n+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,s=e.elements,a=1/(s[3]*t+s[7]*n+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*r+s[12])*a,this.y=(s[1]*t+s[5]*n+s[9]*r+s[13])*a,this.z=(s[2]*t+s[6]*n+s[10]*r+s[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,s=e.x,a=e.y,o=e.z,h=e.w,l=2*(a*r-o*n),d=2*(o*t-s*r),u=2*(s*n-a*t);return this.x=t+h*l+a*u-o*d,this.y=n+h*d+o*l-s*u,this.z=r+h*u+s*d-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*r,this.y=s[1]*t+s[5]*n+s[9]*r,this.z=s[2]*t+s[6]*n+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ye(this.x,e.x,t.x),this.y=Ye(this.y,e.y,t.y),this.z=Ye(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ye(this.x,e,t),this.y=Ye(this.y,e,t),this.z=Ye(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ye(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,s=e.z,a=t.x,o=t.y,h=t.z;return this.x=r*h-s*o,this.y=s*a-n*h,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return po.copy(this).projectOnVector(e),this.sub(po)}reflect(e){return this.sub(po.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ye(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},po=new L,$l=new nn,We=class i{constructor(e,t,n,r,s,a,o,h,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,a,o,h,l)}set(e,t,n,r,s,a,o,h,l){let d=this.elements;return d[0]=e,d[1]=r,d[2]=o,d[3]=t,d[4]=s,d[5]=h,d[6]=n,d[7]=a,d[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,s=this.elements,a=n[0],o=n[3],h=n[6],l=n[1],d=n[4],u=n[7],f=n[2],p=n[5],g=n[8],v=r[0],m=r[3],c=r[6],S=r[1],M=r[4],_=r[7],T=r[2],C=r[5],D=r[8];return s[0]=a*v+o*S+h*T,s[3]=a*m+o*M+h*C,s[6]=a*c+o*_+h*D,s[1]=l*v+d*S+u*T,s[4]=l*m+d*M+u*C,s[7]=l*c+d*_+u*D,s[2]=f*v+p*S+g*T,s[5]=f*m+p*M+g*C,s[8]=f*c+p*_+g*D,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],a=e[4],o=e[5],h=e[6],l=e[7],d=e[8];return t*a*d-t*o*l-n*s*d+n*o*h+r*s*l-r*a*h}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],a=e[4],o=e[5],h=e[6],l=e[7],d=e[8],u=d*a-o*l,f=o*h-d*s,p=l*s-a*h,g=t*u+n*f+r*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/g;return e[0]=u*v,e[1]=(r*l-d*n)*v,e[2]=(o*n-r*a)*v,e[3]=f*v,e[4]=(d*t-r*h)*v,e[5]=(r*s-o*t)*v,e[6]=p*v,e[7]=(n*h-l*t)*v,e[8]=(a*t-n*s)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,s,a,o){let h=Math.cos(s),l=Math.sin(s);return this.set(n*h,n*l,-n*(h*a+l*o)+a+e,-r*l,r*h,-r*(-l*a+h*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(mo.makeScale(e,t)),this}rotate(e){return this.premultiply(mo.makeRotation(-e)),this}translate(e,t){return this.premultiply(mo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let r=0;r<9;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},mo=new We;function ll(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Cr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function nh(){let i=Cr("canvas");return i.style.display="block",i}var Ql={};function Yi(i){i in Ql||(Ql[i]=!0,console.warn(i))}function ih(i,e,t){return new Promise(function(n,r){function s(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:r();break;case i.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:n()}}setTimeout(s,t)})}var ec=new We().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),tc=new We().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Iu(){let i={enabled:!0,workingColorSpace:bi,spaces:{},convert:function(r,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===st&&(r.r=Dn(r.r),r.g=Dn(r.g),r.b=Dn(r.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===st&&(r.r=Xi(r.r),r.g=Xi(r.g),r.b=Xi(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===Un?wr:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,a){return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(r,s){return Yi("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(r,s)},toWorkingColorSpace:function(r,s){return Yi("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(r,s)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[bi]:{primaries:e,whitePoint:n,transfer:wr,toXYZ:ec,fromXYZ:tc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:St},outputColorSpaceConfig:{drawingBufferColorSpace:St}},[St]:{primaries:e,whitePoint:n,transfer:st,toXYZ:ec,fromXYZ:tc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:St}}}),i}var Qe=Iu();function Dn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Xi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Fi,Os=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Fi===void 0&&(Fi=Cr("canvas")),Fi.width=e.width,Fi.height=e.height;let r=Fi.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),n=Fi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Cr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=Dn(s[a]/255)*255;return n.putImageData(r,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Dn(t[n]/255)*255):t[n]=Dn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},ku=0,Ki=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ku++}),this.uuid=rr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(go(r[a].image)):s.push(go(r[a]))}else s=go(r);n.url=s}return t||(e.images[this.uuid]=n),n}};function go(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Os.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Uu=0,bo=new L,Tt=class i extends gn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=jn,r=jn,s=cn,a=ti,o=zt,h=Kt,l=i.DEFAULT_ANISOTROPY,d=Un){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Uu++}),this.uuid=rr(),this.name="",this.source=new Ki(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=h,this.offset=new Fe(0,0),this.repeat=new Fe(1,1),this.center=new Fe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new We,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(bo).x}get height(){return this.source.getSize(bo).y}get depth(){return this.source.getSize(bo).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Zo)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case mn:e.x=e.x-Math.floor(e.x);break;case jn:e.x=e.x<0?0:1;break;case ks:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case mn:e.y=e.y-Math.floor(e.y);break;case jn:e.y=e.y<0?0:1;break;case ks:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Tt.DEFAULT_IMAGE=null;Tt.DEFAULT_MAPPING=Zo;Tt.DEFAULT_ANISOTROPY=1;var rt=class i{constructor(e=0,t=0,n=0,r=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*s,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*s,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*s,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,s,h=e.elements,l=h[0],d=h[4],u=h[8],f=h[1],p=h[5],g=h[9],v=h[2],m=h[6],c=h[10];if(Math.abs(d-f)<.01&&Math.abs(u-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(d+f)<.1&&Math.abs(u+v)<.1&&Math.abs(g+m)<.1&&Math.abs(l+p+c-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(l+1)/2,_=(p+1)/2,T=(c+1)/2,C=(d+f)/4,D=(u+v)/4,I=(g+m)/4;return M>_&&M>T?M<.01?(n=0,r=.707106781,s=.707106781):(n=Math.sqrt(M),r=C/n,s=D/n):_>T?_<.01?(n=.707106781,r=0,s=.707106781):(r=Math.sqrt(_),n=C/r,s=I/r):T<.01?(n=.707106781,r=.707106781,s=0):(s=Math.sqrt(T),n=D/s,r=I/s),this.set(n,r,s,t),this}let S=Math.sqrt((m-g)*(m-g)+(u-v)*(u-v)+(f-d)*(f-d));return Math.abs(S)<.001&&(S=1),this.x=(m-g)/S,this.y=(u-v)/S,this.z=(f-d)/S,this.w=Math.acos((l+p+c-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ye(this.x,e.x,t.x),this.y=Ye(this.y,e.y,t.y),this.z=Ye(this.z,e.z,t.z),this.w=Ye(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ye(this.x,e,t),this.y=Ye(this.y,e,t),this.z=Ye(this.z,e,t),this.w=Ye(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ye(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ns=class extends gn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:cn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new rt(0,0,e,t),this.scissorTest=!1,this.viewport=new rt(0,0,e,t);let r={width:e,height:t,depth:n.depth},s=new Tt(r);this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:cn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isArrayTexture=this.textures[r].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let r=Object.assign({},e.textures[t].image);this.textures[t].source=new Ki(r)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},kt=class extends Ns{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Pr=class extends Tt{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=bt,this.minFilter=bt,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Gs=class extends Tt{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=bt,this.minFilter=bt,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Dt=class{constructor(e=new L(1/0,1/0,1/0),t=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(sn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(sn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=sn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,sn):sn.fromBufferAttribute(s,a),sn.applyMatrix4(e.matrixWorld),this.expandByPoint(sn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ps.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ps.copy(n.boundingBox)),ps.applyMatrix4(e.matrixWorld),this.union(ps)}let r=e.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,sn),sn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(gr),ms.subVectors(this.max,gr),Bi.subVectors(e.a,gr),Li.subVectors(e.b,gr),Ii.subVectors(e.c,gr),Gn.subVectors(Li,Bi),zn.subVectors(Ii,Li),hi.subVectors(Bi,Ii);let t=[0,-Gn.z,Gn.y,0,-zn.z,zn.y,0,-hi.z,hi.y,Gn.z,0,-Gn.x,zn.z,0,-zn.x,hi.z,0,-hi.x,-Gn.y,Gn.x,0,-zn.y,zn.x,0,-hi.y,hi.x,0];return!vo(t,Bi,Li,Ii,ms)||(t=[1,0,0,0,1,0,0,0,1],!vo(t,Bi,Li,Ii,ms))?!1:(gs.crossVectors(Gn,zn),t=[gs.x,gs.y,gs.z],vo(t,Bi,Li,Ii,ms))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,sn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(sn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(wn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),wn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),wn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),wn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),wn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),wn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),wn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),wn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(wn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},wn=[new L,new L,new L,new L,new L,new L,new L,new L],sn=new L,ps=new Dt,Bi=new L,Li=new L,Ii=new L,Gn=new L,zn=new L,hi=new L,gr=new L,ms=new L,gs=new L,ui=new L;function vo(i,e,t,n,r){for(let s=0,a=i.length-3;s<=a;s+=3){ui.fromArray(i,s);let o=r.x*Math.abs(ui.x)+r.y*Math.abs(ui.y)+r.z*Math.abs(ui.z),h=e.dot(ui),l=t.dot(ui),d=n.dot(ui);if(Math.max(-Math.max(h,l,d),Math.min(h,l,d))>o)return!1}return!0}var Ou=new Dt,br=new L,_o=new L,Yn=class{constructor(e=new L,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Ou.setFromPoints(e).getCenter(n);let r=0;for(let s=0,a=e.length;s<a;s++)r=Math.max(r,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;br.subVectors(e,this.center);let t=br.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),r=(n-this.radius)*.5;this.center.addScaledVector(br,r/n),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(_o.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(br.copy(e.center).add(_o)),this.expandByPoint(br.copy(e.center).sub(_o))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Tn=new L,yo=new L,bs=new L,Vn=new L,xo=new L,vs=new L,Mo=new L,Ji=class{constructor(e=new L,t=new L(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Tn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Tn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Tn.copy(this.origin).addScaledVector(this.direction,t),Tn.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){yo.copy(e).add(t).multiplyScalar(.5),bs.copy(t).sub(e).normalize(),Vn.copy(this.origin).sub(yo);let s=e.distanceTo(t)*.5,a=-this.direction.dot(bs),o=Vn.dot(this.direction),h=-Vn.dot(bs),l=Vn.lengthSq(),d=Math.abs(1-a*a),u,f,p,g;if(d>0)if(u=a*h-o,f=a*o-h,g=s*d,u>=0)if(f>=-g)if(f<=g){let v=1/d;u*=v,f*=v,p=u*(u+a*f+2*o)+f*(a*u+f+2*h)+l}else f=s,u=Math.max(0,-(a*f+o)),p=-u*u+f*(f+2*h)+l;else f=-s,u=Math.max(0,-(a*f+o)),p=-u*u+f*(f+2*h)+l;else f<=-g?(u=Math.max(0,-(-a*s+o)),f=u>0?-s:Math.min(Math.max(-s,-h),s),p=-u*u+f*(f+2*h)+l):f<=g?(u=0,f=Math.min(Math.max(-s,-h),s),p=f*(f+2*h)+l):(u=Math.max(0,-(a*s+o)),f=u>0?s:Math.min(Math.max(-s,-h),s),p=-u*u+f*(f+2*h)+l);else f=a>0?-s:s,u=Math.max(0,-(a*f+o)),p=-u*u+f*(f+2*h)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(yo).addScaledVector(bs,f),p}intersectSphere(e,t){Tn.subVectors(e.center,this.origin);let n=Tn.dot(this.direction),r=Tn.dot(Tn)-n*n,s=e.radius*e.radius;if(r>s)return null;let a=Math.sqrt(s-r),o=n-a,h=n+a;return h<0?null:o<0?this.at(h,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,s,a,o,h,l=1/this.direction.x,d=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(e.min.x-f.x)*l,r=(e.max.x-f.x)*l):(n=(e.max.x-f.x)*l,r=(e.min.x-f.x)*l),d>=0?(s=(e.min.y-f.y)*d,a=(e.max.y-f.y)*d):(s=(e.max.y-f.y)*d,a=(e.min.y-f.y)*d),n>a||s>r||((s>n||isNaN(n))&&(n=s),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-f.z)*u,h=(e.max.z-f.z)*u):(o=(e.max.z-f.z)*u,h=(e.min.z-f.z)*u),n>h||o>r)||((o>n||n!==n)&&(n=o),(h<r||r!==r)&&(r=h),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Tn)!==null}intersectTriangle(e,t,n,r,s){xo.subVectors(t,e),vs.subVectors(n,e),Mo.crossVectors(xo,vs);let a=this.direction.dot(Mo),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Vn.subVectors(this.origin,e);let h=o*this.direction.dot(vs.crossVectors(Vn,vs));if(h<0)return null;let l=o*this.direction.dot(xo.cross(Vn));if(l<0||h+l>a)return null;let d=-o*Vn.dot(Mo);return d<0?null:this.at(d/a,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},tt=class i{constructor(e,t,n,r,s,a,o,h,l,d,u,f,p,g,v,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,a,o,h,l,d,u,f,p,g,v,m)}set(e,t,n,r,s,a,o,h,l,d,u,f,p,g,v,m){let c=this.elements;return c[0]=e,c[4]=t,c[8]=n,c[12]=r,c[1]=s,c[5]=a,c[9]=o,c[13]=h,c[2]=l,c[6]=d,c[10]=u,c[14]=f,c[3]=p,c[7]=g,c[11]=v,c[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/ki.setFromMatrixColumn(e,0).length(),s=1/ki.setFromMatrixColumn(e,1).length(),a=1/ki.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,s=e.z,a=Math.cos(n),o=Math.sin(n),h=Math.cos(r),l=Math.sin(r),d=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){let f=a*d,p=a*u,g=o*d,v=o*u;t[0]=h*d,t[4]=-h*u,t[8]=l,t[1]=p+g*l,t[5]=f-v*l,t[9]=-o*h,t[2]=v-f*l,t[6]=g+p*l,t[10]=a*h}else if(e.order==="YXZ"){let f=h*d,p=h*u,g=l*d,v=l*u;t[0]=f+v*o,t[4]=g*o-p,t[8]=a*l,t[1]=a*u,t[5]=a*d,t[9]=-o,t[2]=p*o-g,t[6]=v+f*o,t[10]=a*h}else if(e.order==="ZXY"){let f=h*d,p=h*u,g=l*d,v=l*u;t[0]=f-v*o,t[4]=-a*u,t[8]=g+p*o,t[1]=p+g*o,t[5]=a*d,t[9]=v-f*o,t[2]=-a*l,t[6]=o,t[10]=a*h}else if(e.order==="ZYX"){let f=a*d,p=a*u,g=o*d,v=o*u;t[0]=h*d,t[4]=g*l-p,t[8]=f*l+v,t[1]=h*u,t[5]=v*l+f,t[9]=p*l-g,t[2]=-l,t[6]=o*h,t[10]=a*h}else if(e.order==="YZX"){let f=a*h,p=a*l,g=o*h,v=o*l;t[0]=h*d,t[4]=v-f*u,t[8]=g*u+p,t[1]=u,t[5]=a*d,t[9]=-o*d,t[2]=-l*d,t[6]=p*u+g,t[10]=f-v*u}else if(e.order==="XZY"){let f=a*h,p=a*l,g=o*h,v=o*l;t[0]=h*d,t[4]=-u,t[8]=l*d,t[1]=f*u+v,t[5]=a*d,t[9]=p*u-g,t[2]=g*u-p,t[6]=o*d,t[10]=v*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Nu,e,Gu)}lookAt(e,t,n){let r=this.elements;return Wt.subVectors(e,t),Wt.lengthSq()===0&&(Wt.z=1),Wt.normalize(),Hn.crossVectors(n,Wt),Hn.lengthSq()===0&&(Math.abs(n.z)===1?Wt.x+=1e-4:Wt.z+=1e-4,Wt.normalize(),Hn.crossVectors(n,Wt)),Hn.normalize(),_s.crossVectors(Wt,Hn),r[0]=Hn.x,r[4]=_s.x,r[8]=Wt.x,r[1]=Hn.y,r[5]=_s.y,r[9]=Wt.y,r[2]=Hn.z,r[6]=_s.z,r[10]=Wt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,s=this.elements,a=n[0],o=n[4],h=n[8],l=n[12],d=n[1],u=n[5],f=n[9],p=n[13],g=n[2],v=n[6],m=n[10],c=n[14],S=n[3],M=n[7],_=n[11],T=n[15],C=r[0],D=r[4],I=r[8],E=r[12],x=r[1],P=r[5],N=r[9],q=r[13],Y=r[2],$=r[6],j=r[10],ae=r[14],H=r[3],se=r[7],fe=r[11],xe=r[15];return s[0]=a*C+o*x+h*Y+l*H,s[4]=a*D+o*P+h*$+l*se,s[8]=a*I+o*N+h*j+l*fe,s[12]=a*E+o*q+h*ae+l*xe,s[1]=d*C+u*x+f*Y+p*H,s[5]=d*D+u*P+f*$+p*se,s[9]=d*I+u*N+f*j+p*fe,s[13]=d*E+u*q+f*ae+p*xe,s[2]=g*C+v*x+m*Y+c*H,s[6]=g*D+v*P+m*$+c*se,s[10]=g*I+v*N+m*j+c*fe,s[14]=g*E+v*q+m*ae+c*xe,s[3]=S*C+M*x+_*Y+T*H,s[7]=S*D+M*P+_*$+T*se,s[11]=S*I+M*N+_*j+T*fe,s[15]=S*E+M*q+_*ae+T*xe,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],s=e[12],a=e[1],o=e[5],h=e[9],l=e[13],d=e[2],u=e[6],f=e[10],p=e[14],g=e[3],v=e[7],m=e[11],c=e[15];return g*(+s*h*u-r*l*u-s*o*f+n*l*f+r*o*p-n*h*p)+v*(+t*h*p-t*l*f+s*a*f-r*a*p+r*l*d-s*h*d)+m*(+t*l*u-t*o*p-s*a*u+n*a*p+s*o*d-n*l*d)+c*(-r*o*d-t*h*u+t*o*f+r*a*u-n*a*f+n*h*d)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],a=e[4],o=e[5],h=e[6],l=e[7],d=e[8],u=e[9],f=e[10],p=e[11],g=e[12],v=e[13],m=e[14],c=e[15],S=u*m*l-v*f*l+v*h*p-o*m*p-u*h*c+o*f*c,M=g*f*l-d*m*l-g*h*p+a*m*p+d*h*c-a*f*c,_=d*v*l-g*u*l+g*o*p-a*v*p-d*o*c+a*u*c,T=g*u*h-d*v*h-g*o*f+a*v*f+d*o*m-a*u*m,C=t*S+n*M+r*_+s*T;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let D=1/C;return e[0]=S*D,e[1]=(v*f*s-u*m*s-v*r*p+n*m*p+u*r*c-n*f*c)*D,e[2]=(o*m*s-v*h*s+v*r*l-n*m*l-o*r*c+n*h*c)*D,e[3]=(u*h*s-o*f*s-u*r*l+n*f*l+o*r*p-n*h*p)*D,e[4]=M*D,e[5]=(d*m*s-g*f*s+g*r*p-t*m*p-d*r*c+t*f*c)*D,e[6]=(g*h*s-a*m*s-g*r*l+t*m*l+a*r*c-t*h*c)*D,e[7]=(a*f*s-d*h*s+d*r*l-t*f*l-a*r*p+t*h*p)*D,e[8]=_*D,e[9]=(g*u*s-d*v*s-g*n*p+t*v*p+d*n*c-t*u*c)*D,e[10]=(a*v*s-g*o*s+g*n*l-t*v*l-a*n*c+t*o*c)*D,e[11]=(d*o*s-a*u*s-d*n*l+t*u*l+a*n*p-t*o*p)*D,e[12]=T*D,e[13]=(d*v*r-g*u*r+g*n*f-t*v*f-d*n*m+t*u*m)*D,e[14]=(g*o*r-a*v*r-g*n*h+t*v*h+a*n*m-t*o*m)*D,e[15]=(a*u*r-d*o*r+d*n*h-t*u*h-a*n*f+t*o*f)*D,this}scale(e){let t=this.elements,n=e.x,r=e.y,s=e.z;return t[0]*=n,t[4]*=r,t[8]*=s,t[1]*=n,t[5]*=r,t[9]*=s,t[2]*=n,t[6]*=r,t[10]*=s,t[3]*=n,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),s=1-n,a=e.x,o=e.y,h=e.z,l=s*a,d=s*o;return this.set(l*a+n,l*o-r*h,l*h+r*o,0,l*o+r*h,d*o+n,d*h-r*a,0,l*h-r*o,d*h+r*a,s*h*h+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,s,a){return this.set(1,n,s,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,s=t._x,a=t._y,o=t._z,h=t._w,l=s+s,d=a+a,u=o+o,f=s*l,p=s*d,g=s*u,v=a*d,m=a*u,c=o*u,S=h*l,M=h*d,_=h*u,T=n.x,C=n.y,D=n.z;return r[0]=(1-(v+c))*T,r[1]=(p+_)*T,r[2]=(g-M)*T,r[3]=0,r[4]=(p-_)*C,r[5]=(1-(f+c))*C,r[6]=(m+S)*C,r[7]=0,r[8]=(g+M)*D,r[9]=(m-S)*D,r[10]=(1-(f+v))*D,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,s=ki.set(r[0],r[1],r[2]).length(),a=ki.set(r[4],r[5],r[6]).length(),o=ki.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),e.x=r[12],e.y=r[13],e.z=r[14],an.copy(this);let l=1/s,d=1/a,u=1/o;return an.elements[0]*=l,an.elements[1]*=l,an.elements[2]*=l,an.elements[4]*=d,an.elements[5]*=d,an.elements[6]*=d,an.elements[8]*=u,an.elements[9]*=u,an.elements[10]*=u,t.setFromRotationMatrix(an),n.x=s,n.y=a,n.z=o,this}makePerspective(e,t,n,r,s,a,o=ln,h=!1){let l=this.elements,d=2*s/(t-e),u=2*s/(n-r),f=(t+e)/(t-e),p=(n+r)/(n-r),g,v;if(h)g=s/(a-s),v=a*s/(a-s);else if(o===ln)g=-(a+s)/(a-s),v=-2*a*s/(a-s);else if(o===Tr)g=-a/(a-s),v=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=d,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=u,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=g,l[14]=v,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,r,s,a,o=ln,h=!1){let l=this.elements,d=2/(t-e),u=2/(n-r),f=-(t+e)/(t-e),p=-(n+r)/(n-r),g,v;if(h)g=1/(a-s),v=a/(a-s);else if(o===ln)g=-2/(a-s),v=-(a+s)/(a-s);else if(o===Tr)g=-1/(a-s),v=-s/(a-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=d,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=u,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=g,l[14]=v,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let r=0;r<16;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ki=new L,an=new tt,Nu=new L(0,0,0),Gu=new L(1,1,1),Hn=new L,_s=new L,Wt=new L,nc=new tt,ic=new nn,hn=class i{constructor(e=0,t=0,n=0,r=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,s=r[0],a=r[4],o=r[8],h=r[1],l=r[5],d=r[9],u=r[2],f=r[6],p=r[10];switch(t){case"XYZ":this._y=Math.asin(Ye(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Ye(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(h,l)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(Ye(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(h,s));break;case"ZYX":this._y=Math.asin(-Ye(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(h,s)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(Ye(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(-d,l),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Ye(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-d,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return nc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(nc,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ic.setFromEuler(this),this.setFromQuaternion(ic,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};hn.DEFAULT_ORDER="XYZ";var Rr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},zu=0,rc=new L,Ui=new nn,Cn=new tt,ys=new L,vr=new L,Vu=new L,Hu=new nn,sc=new L(1,0,0),ac=new L(0,1,0),oc=new L(0,0,1),lc={type:"added"},Wu={type:"removed"},Oi={type:"childadded",child:null},So={type:"childremoved",child:null},At=class i extends gn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:zu++}),this.uuid=rr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new L,t=new hn,n=new nn,r=new L(1,1,1);function s(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new tt},normalMatrix:{value:new We}}),this.matrix=new tt,this.matrixWorld=new tt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Rr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ui.setFromAxisAngle(e,t),this.quaternion.multiply(Ui),this}rotateOnWorldAxis(e,t){return Ui.setFromAxisAngle(e,t),this.quaternion.premultiply(Ui),this}rotateX(e){return this.rotateOnAxis(sc,e)}rotateY(e){return this.rotateOnAxis(ac,e)}rotateZ(e){return this.rotateOnAxis(oc,e)}translateOnAxis(e,t){return rc.copy(e).applyQuaternion(this.quaternion),this.position.add(rc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(sc,e)}translateY(e){return this.translateOnAxis(ac,e)}translateZ(e){return this.translateOnAxis(oc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Cn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ys.copy(e):ys.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),vr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Cn.lookAt(vr,ys,this.up):Cn.lookAt(ys,vr,this.up),this.quaternion.setFromRotationMatrix(Cn),r&&(Cn.extractRotation(r.matrixWorld),Ui.setFromRotationMatrix(Cn),this.quaternion.premultiply(Ui.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(lc),Oi.child=e,this.dispatchEvent(Oi),Oi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Wu),So.child=e,this.dispatchEvent(So),So.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Cn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Cn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Cn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(lc),Oi.child=e,this.dispatchEvent(Oi),Oi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vr,e,Vu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vr,Hu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(o=>({...o})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(o,h){return o[h.uuid]===void 0&&(o[h.uuid]=h.toJSON(e)),h.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let h=o.shapes;if(Array.isArray(h))for(let l=0,d=h.length;l<d;l++){let u=h[l];s(e.shapes,u)}else s(e.shapes,h)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let h=0,l=this.material.length;h<l;h++)o.push(s(e.materials,this.material[h]));r.material=o}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){let h=this.animations[o];r.animations.push(s(e.animations,h))}}if(t){let o=a(e.geometries),h=a(e.materials),l=a(e.textures),d=a(e.images),u=a(e.shapes),f=a(e.skeletons),p=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),h.length>0&&(n.materials=h),l.length>0&&(n.textures=l),d.length>0&&(n.images=d),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=r,n;function a(o){let h=[];for(let l in o){let d=o[l];delete d.metadata,h.push(d)}return h}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let r=e.children[n];this.add(r.clone())}return this}};At.DEFAULT_UP=new L(0,1,0);At.DEFAULT_MATRIX_AUTO_UPDATE=!0;At.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var on=new L,Pn=new L,Eo=new L,Rn=new L,Ni=new L,Gi=new L,cc=new L,Ao=new L,wo=new L,To=new L,Co=new rt,Po=new rt,Ro=new rt,Xn=class i{constructor(e=new L,t=new L,n=new L){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),on.subVectors(e,t),r.cross(on);let s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,n,r,s){on.subVectors(r,t),Pn.subVectors(n,t),Eo.subVectors(e,t);let a=on.dot(on),o=on.dot(Pn),h=on.dot(Eo),l=Pn.dot(Pn),d=Pn.dot(Eo),u=a*l-o*o;if(u===0)return s.set(0,0,0),null;let f=1/u,p=(l*h-o*d)*f,g=(a*d-o*h)*f;return s.set(1-p-g,g,p)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Rn)===null?!1:Rn.x>=0&&Rn.y>=0&&Rn.x+Rn.y<=1}static getInterpolation(e,t,n,r,s,a,o,h){return this.getBarycoord(e,t,n,r,Rn)===null?(h.x=0,h.y=0,"z"in h&&(h.z=0),"w"in h&&(h.w=0),null):(h.setScalar(0),h.addScaledVector(s,Rn.x),h.addScaledVector(a,Rn.y),h.addScaledVector(o,Rn.z),h)}static getInterpolatedAttribute(e,t,n,r,s,a){return Co.setScalar(0),Po.setScalar(0),Ro.setScalar(0),Co.fromBufferAttribute(e,t),Po.fromBufferAttribute(e,n),Ro.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Co,s.x),a.addScaledVector(Po,s.y),a.addScaledVector(Ro,s.z),a}static isFrontFacing(e,t,n,r){return on.subVectors(n,t),Pn.subVectors(e,t),on.cross(Pn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return on.subVectors(this.c,this.b),Pn.subVectors(this.a,this.b),on.cross(Pn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,r,s){return i.getInterpolation(e,this.a,this.b,this.c,t,n,r,s)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,s=this.c,a,o;Ni.subVectors(r,n),Gi.subVectors(s,n),Ao.subVectors(e,n);let h=Ni.dot(Ao),l=Gi.dot(Ao);if(h<=0&&l<=0)return t.copy(n);wo.subVectors(e,r);let d=Ni.dot(wo),u=Gi.dot(wo);if(d>=0&&u<=d)return t.copy(r);let f=h*u-d*l;if(f<=0&&h>=0&&d<=0)return a=h/(h-d),t.copy(n).addScaledVector(Ni,a);To.subVectors(e,s);let p=Ni.dot(To),g=Gi.dot(To);if(g>=0&&p<=g)return t.copy(s);let v=p*l-h*g;if(v<=0&&l>=0&&g<=0)return o=l/(l-g),t.copy(n).addScaledVector(Gi,o);let m=d*g-p*u;if(m<=0&&u-d>=0&&p-g>=0)return cc.subVectors(s,r),o=(u-d)/(u-d+(p-g)),t.copy(r).addScaledVector(cc,o);let c=1/(m+v+f);return a=v*c,o=f*c,t.copy(n).addScaledVector(Ni,a).addScaledVector(Gi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},rh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Wn={h:0,s:0,l:0},xs={h:0,s:0,l:0};function Do(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Ge=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=St){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Qe.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Qe.workingColorSpace){return this.r=e,this.g=t,this.b=n,Qe.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Qe.workingColorSpace){if(e=ol(e,1),t=Ye(t,0,1),n=Ye(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,a=2*n-s;this.r=Do(a,s,e+1/3),this.g=Do(a,s,e),this.b=Do(a,s,e-1/3)}return Qe.colorSpaceToWorking(this,r),this}setStyle(e,t=St){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=St){let n=rh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Dn(e.r),this.g=Dn(e.g),this.b=Dn(e.b),this}copyLinearToSRGB(e){return this.r=Xi(e.r),this.g=Xi(e.g),this.b=Xi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=St){return Qe.workingToColorSpace(Rt.copy(this),e),Math.round(Ye(Rt.r*255,0,255))*65536+Math.round(Ye(Rt.g*255,0,255))*256+Math.round(Ye(Rt.b*255,0,255))}getHexString(e=St){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Qe.workingColorSpace){Qe.workingToColorSpace(Rt.copy(this),t);let n=Rt.r,r=Rt.g,s=Rt.b,a=Math.max(n,r,s),o=Math.min(n,r,s),h,l,d=(o+a)/2;if(o===a)h=0,l=0;else{let u=a-o;switch(l=d<=.5?u/(a+o):u/(2-a-o),a){case n:h=(r-s)/u+(r<s?6:0);break;case r:h=(s-n)/u+2;break;case s:h=(n-r)/u+4;break}h/=6}return e.h=h,e.s=l,e.l=d,e}getRGB(e,t=Qe.workingColorSpace){return Qe.workingToColorSpace(Rt.copy(this),t),e.r=Rt.r,e.g=Rt.g,e.b=Rt.b,e}getStyle(e=St){Qe.workingToColorSpace(Rt.copy(this),e);let t=Rt.r,n=Rt.g,r=Rt.b;return e!==St?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`}offsetHSL(e,t,n){return this.getHSL(Wn),this.setHSL(Wn.h+e,Wn.s+t,Wn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Wn),e.getHSL(xs);let n=Er(Wn.h,xs.h,t),r=Er(Wn.s,xs.s,t),s=Er(Wn.l,xs.l,t);return this.setHSL(n,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*r,this.g=s[1]*t+s[4]*n+s[7]*r,this.b=s[2]*t+s[5]*n+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Rt=new Ge;Ge.NAMES=rh;var qu=0,bn=class extends gn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:qu++}),this.uuid=rr(),this.name="",this.type="Material",this.blending=mi,this.side=Fn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ls,this.blendDst=Is,this.blendEquation=Xt,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ge(0,0,0),this.blendAlpha=0,this.depthFunc=gi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Go,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=pi,this.stencilZFail=pi,this.stencilZPass=pi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==mi&&(n.blending=this.blending),this.side!==Fn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Ls&&(n.blendSrc=this.blendSrc),this.blendDst!==Is&&(n.blendDst=this.blendDst),this.blendEquation!==Xt&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==gi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Go&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==pi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==pi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==pi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(s){let a=[];for(let o in s){let h=s[o];delete h.metadata,a.push(h)}return a}if(t){let s=r(e.textures),a=r(e.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let r=t.length;n=new Array(r);for(let s=0;s!==r;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Bn=class extends bn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ge(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hn,this.combine=Jo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var gt=new L,Ms=new Fe,Xu=0,pt=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Xu++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=zo,this.updateRanges=[],this.gpuType=un,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ms.fromBufferAttribute(this,t),Ms.applyMatrix3(e),this.setXY(t,Ms.x,Ms.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyMatrix3(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyMatrix4(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyNormalMatrix(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.transformDirection(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=qi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=It(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=qi(t,this.array)),t}setX(e,t){return this.normalized&&(t=It(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=qi(t,this.array)),t}setY(e,t){return this.normalized&&(t=It(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=qi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=It(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=qi(t,this.array)),t}setW(e,t){return this.normalized&&(t=It(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=It(t,this.array),n=It(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=It(t,this.array),n=It(n,this.array),r=It(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,s){return e*=this.itemSize,this.normalized&&(t=It(t,this.array),n=It(n,this.array),r=It(r,this.array),s=It(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==zo&&(e.usage=this.usage),e}};var Dr=class extends pt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Fr=class extends pt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Gt=class extends pt{constructor(e,t,n){super(new Float32Array(e),t,n)}},ju=0,en=new tt,Fo=new At,zi=new L,qt=new Dt,_r=new Dt,Mt=new L,jt=class i extends gn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ju++}),this.uuid=rr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(ll(e)?Fr:Dr)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new We().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return en.makeRotationFromQuaternion(e),this.applyMatrix4(en),this}rotateX(e){return en.makeRotationX(e),this.applyMatrix4(en),this}rotateY(e){return en.makeRotationY(e),this.applyMatrix4(en),this}rotateZ(e){return en.makeRotationZ(e),this.applyMatrix4(en),this}translate(e,t,n){return en.makeTranslation(e,t,n),this.applyMatrix4(en),this}scale(e,t,n){return en.makeScale(e,t,n),this.applyMatrix4(en),this}lookAt(e){return Fo.lookAt(e),Fo.updateMatrix(),this.applyMatrix4(Fo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(zi).negate(),this.translate(zi.x,zi.y,zi.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let r=0,s=e.length;r<s;r++){let a=e[r];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Gt(n,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let s=e[r];t.setXYZ(r,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Dt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,r=t.length;n<r;n++){let s=t[n];qt.setFromBufferAttribute(s),this.morphTargetsRelative?(Mt.addVectors(this.boundingBox.min,qt.min),this.boundingBox.expandByPoint(Mt),Mt.addVectors(this.boundingBox.max,qt.max),this.boundingBox.expandByPoint(Mt)):(this.boundingBox.expandByPoint(qt.min),this.boundingBox.expandByPoint(qt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Yn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(e){let n=this.boundingSphere.center;if(qt.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){let o=t[s];_r.setFromBufferAttribute(o),this.morphTargetsRelative?(Mt.addVectors(qt.min,_r.min),qt.expandByPoint(Mt),Mt.addVectors(qt.max,_r.max),qt.expandByPoint(Mt)):(qt.expandByPoint(_r.min),qt.expandByPoint(_r.max))}qt.getCenter(n);let r=0;for(let s=0,a=e.count;s<a;s++)Mt.fromBufferAttribute(e,s),r=Math.max(r,n.distanceToSquared(Mt));if(t)for(let s=0,a=t.length;s<a;s++){let o=t[s],h=this.morphTargetsRelative;for(let l=0,d=o.count;l<d;l++)Mt.fromBufferAttribute(o,l),h&&(zi.fromBufferAttribute(e,l),Mt.add(zi)),r=Math.max(r,n.distanceToSquared(Mt))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,r=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new pt(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],h=[];for(let I=0;I<n.count;I++)o[I]=new L,h[I]=new L;let l=new L,d=new L,u=new L,f=new Fe,p=new Fe,g=new Fe,v=new L,m=new L;function c(I,E,x){l.fromBufferAttribute(n,I),d.fromBufferAttribute(n,E),u.fromBufferAttribute(n,x),f.fromBufferAttribute(s,I),p.fromBufferAttribute(s,E),g.fromBufferAttribute(s,x),d.sub(l),u.sub(l),p.sub(f),g.sub(f);let P=1/(p.x*g.y-g.x*p.y);isFinite(P)&&(v.copy(d).multiplyScalar(g.y).addScaledVector(u,-p.y).multiplyScalar(P),m.copy(u).multiplyScalar(p.x).addScaledVector(d,-g.x).multiplyScalar(P),o[I].add(v),o[E].add(v),o[x].add(v),h[I].add(m),h[E].add(m),h[x].add(m))}let S=this.groups;S.length===0&&(S=[{start:0,count:e.count}]);for(let I=0,E=S.length;I<E;++I){let x=S[I],P=x.start,N=x.count;for(let q=P,Y=P+N;q<Y;q+=3)c(e.getX(q+0),e.getX(q+1),e.getX(q+2))}let M=new L,_=new L,T=new L,C=new L;function D(I){T.fromBufferAttribute(r,I),C.copy(T);let E=o[I];M.copy(E),M.sub(T.multiplyScalar(T.dot(E))).normalize(),_.crossVectors(C,E);let P=_.dot(h[I])<0?-1:1;a.setXYZW(I,M.x,M.y,M.z,P)}for(let I=0,E=S.length;I<E;++I){let x=S[I],P=x.start,N=x.count;for(let q=P,Y=P+N;q<Y;q+=3)D(e.getX(q+0)),D(e.getX(q+1)),D(e.getX(q+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new pt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,p=n.count;f<p;f++)n.setXYZ(f,0,0,0);let r=new L,s=new L,a=new L,o=new L,h=new L,l=new L,d=new L,u=new L;if(e)for(let f=0,p=e.count;f<p;f+=3){let g=e.getX(f+0),v=e.getX(f+1),m=e.getX(f+2);r.fromBufferAttribute(t,g),s.fromBufferAttribute(t,v),a.fromBufferAttribute(t,m),d.subVectors(a,s),u.subVectors(r,s),d.cross(u),o.fromBufferAttribute(n,g),h.fromBufferAttribute(n,v),l.fromBufferAttribute(n,m),o.add(d),h.add(d),l.add(d),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(v,h.x,h.y,h.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let f=0,p=t.count;f<p;f+=3)r.fromBufferAttribute(t,f+0),s.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),d.subVectors(a,s),u.subVectors(r,s),d.cross(u),n.setXYZ(f+0,d.x,d.y,d.z),n.setXYZ(f+1,d.x,d.y,d.z),n.setXYZ(f+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Mt.fromBufferAttribute(e,t),Mt.normalize(),e.setXYZ(t,Mt.x,Mt.y,Mt.z)}toNonIndexed(){function e(o,h){let l=o.array,d=o.itemSize,u=o.normalized,f=new l.constructor(h.length*d),p=0,g=0;for(let v=0,m=h.length;v<m;v++){o.isInterleavedBufferAttribute?p=h[v]*o.data.stride+o.offset:p=h[v]*d;for(let c=0;c<d;c++)f[g++]=l[p++]}return new pt(f,d,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,r=this.attributes;for(let o in r){let h=r[o],l=e(h,n);t.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let h=[],l=s[o];for(let d=0,u=l.length;d<u;d++){let f=l[d],p=e(f,n);h.push(p)}t.morphAttributes[o]=h}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,h=a.length;o<h;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let h=this.parameters;for(let l in h)h[l]!==void 0&&(e[l]=h[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let h in n){let l=n[h];e.data.attributes[h]=l.toJSON(e.data)}let r={},s=!1;for(let h in this.morphAttributes){let l=this.morphAttributes[h],d=[];for(let u=0,f=l.length;u<f;u++){let p=l[u];d.push(p.toJSON(e.data))}d.length>0&&(r[h]=d,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let l in r){let d=r[l];this.setAttribute(l,d.clone(t))}let s=e.morphAttributes;for(let l in s){let d=[],u=s[l];for(let f=0,p=u.length;f<p;f++)d.push(u[f].clone(t));this.morphAttributes[l]=d}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,d=a.length;l<d;l++){let u=a[l];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let h=e.boundingSphere;return h!==null&&(this.boundingSphere=h.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},hc=new tt,di=new Ji,Ss=new Yn,uc=new L,Es=new L,As=new L,ws=new L,Bo=new L,Ts=new L,dc=new L,Cs=new L,dt=class extends At{constructor(e=new jt,t=new Bn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let r=t[n[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){let o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,s=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(s&&o){Ts.set(0,0,0);for(let h=0,l=s.length;h<l;h++){let d=o[h],u=s[h];d!==0&&(Bo.fromBufferAttribute(u,e),a?Ts.addScaledVector(Bo,d):Ts.addScaledVector(Bo.sub(t),d))}t.add(Ts)}return t}raycast(e,t){let n=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ss.copy(n.boundingSphere),Ss.applyMatrix4(s),di.copy(e.ray).recast(e.near),!(Ss.containsPoint(di.origin)===!1&&(di.intersectSphere(Ss,uc)===null||di.origin.distanceToSquared(uc)>(e.far-e.near)**2))&&(hc.copy(s).invert(),di.copy(e.ray).applyMatrix4(hc),!(n.boundingBox!==null&&di.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,di)))}_computeIntersections(e,t,n){let r,s=this.geometry,a=this.material,o=s.index,h=s.attributes.position,l=s.attributes.uv,d=s.attributes.uv1,u=s.attributes.normal,f=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=f.length;g<v;g++){let m=f[g],c=a[m.materialIndex],S=Math.max(m.start,p.start),M=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let _=S,T=M;_<T;_+=3){let C=o.getX(_),D=o.getX(_+1),I=o.getX(_+2);r=Ps(this,c,e,n,l,d,u,C,D,I),r&&(r.faceIndex=Math.floor(_/3),r.face.materialIndex=m.materialIndex,t.push(r))}}else{let g=Math.max(0,p.start),v=Math.min(o.count,p.start+p.count);for(let m=g,c=v;m<c;m+=3){let S=o.getX(m),M=o.getX(m+1),_=o.getX(m+2);r=Ps(this,a,e,n,l,d,u,S,M,_),r&&(r.faceIndex=Math.floor(m/3),t.push(r))}}else if(h!==void 0)if(Array.isArray(a))for(let g=0,v=f.length;g<v;g++){let m=f[g],c=a[m.materialIndex],S=Math.max(m.start,p.start),M=Math.min(h.count,Math.min(m.start+m.count,p.start+p.count));for(let _=S,T=M;_<T;_+=3){let C=_,D=_+1,I=_+2;r=Ps(this,c,e,n,l,d,u,C,D,I),r&&(r.faceIndex=Math.floor(_/3),r.face.materialIndex=m.materialIndex,t.push(r))}}else{let g=Math.max(0,p.start),v=Math.min(h.count,p.start+p.count);for(let m=g,c=v;m<c;m+=3){let S=m,M=m+1,_=m+2;r=Ps(this,a,e,n,l,d,u,S,M,_),r&&(r.faceIndex=Math.floor(m/3),t.push(r))}}}};function Yu(i,e,t,n,r,s,a,o){let h;if(e.side===Ut?h=n.intersectTriangle(a,s,r,!0,o):h=n.intersectTriangle(r,s,a,e.side===Fn,o),h===null)return null;Cs.copy(o),Cs.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Cs);return l<t.near||l>t.far?null:{distance:l,point:Cs.clone(),object:i}}function Ps(i,e,t,n,r,s,a,o,h,l){i.getVertexPosition(o,Es),i.getVertexPosition(h,As),i.getVertexPosition(l,ws);let d=Yu(i,e,t,n,Es,As,ws,dc);if(d){let u=new L;Xn.getBarycoord(dc,Es,As,ws,u),r&&(d.uv=Xn.getInterpolatedAttribute(r,o,h,l,u,new Fe)),s&&(d.uv1=Xn.getInterpolatedAttribute(s,o,h,l,u,new Fe)),a&&(d.normal=Xn.getInterpolatedAttribute(a,o,h,l,u,new L),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));let f={a:o,b:h,c:l,normal:new L,materialIndex:0};Xn.getNormal(Es,As,ws,f.normal),d.face=f,d.barycoord=u}return d}var Zi=class i extends jt{constructor(e=1,t=1,n=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:s,depthSegments:a};let o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);let h=[],l=[],d=[],u=[],f=0,p=0;g("z","y","x",-1,-1,n,t,e,a,s,0),g("z","y","x",1,-1,n,t,-e,a,s,1),g("x","z","y",1,1,e,n,t,r,a,2),g("x","z","y",1,-1,e,n,-t,r,a,3),g("x","y","z",1,-1,e,t,n,r,s,4),g("x","y","z",-1,-1,e,t,-n,r,s,5),this.setIndex(h),this.setAttribute("position",new Gt(l,3)),this.setAttribute("normal",new Gt(d,3)),this.setAttribute("uv",new Gt(u,2));function g(v,m,c,S,M,_,T,C,D,I,E){let x=_/D,P=T/I,N=_/2,q=T/2,Y=C/2,$=D+1,j=I+1,ae=0,H=0,se=new L;for(let fe=0;fe<j;fe++){let xe=fe*P-q;for(let Le=0;Le<$;Le++){let qe=Le*x-N;se[v]=qe*S,se[m]=xe*M,se[c]=Y,l.push(se.x,se.y,se.z),se[v]=0,se[m]=0,se[c]=C>0?1:-1,d.push(se.x,se.y,se.z),u.push(Le/D),u.push(1-fe/I),ae+=1}}for(let fe=0;fe<I;fe++)for(let xe=0;xe<D;xe++){let Le=f+xe+$*fe,qe=f+xe+$*(fe+1),Ke=f+(xe+1)+$*(fe+1),ze=f+(xe+1)+$*fe;h.push(Le,qe,ze),h.push(qe,Ke,ze),H+=6}o.addGroup(p,H,E),p+=H,f+=ae}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function wi(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let r=i[t][n];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=r.clone():Array.isArray(r)?e[t][n]=r.slice():e[t][n]=r}}return e}function Ft(i){let e={};for(let t=0;t<i.length;t++){let n=wi(i[t]);for(let r in n)e[r]=n[r]}return e}function Ku(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function cl(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Qe.workingColorSpace}var si={clone:wi,merge:Ft},Ju=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Zu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ct=class extends bn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ju,this.fragmentShader=Zu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=wi(e.uniforms),this.uniformsGroups=Ku(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let r in this.uniforms){let a=this.uniforms[r].value;a&&a.isTexture?t.uniforms[r]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[r]={type:"m4",value:a.toArray()}:t.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let r in this.extensions)this.extensions[r]===!0&&(n[r]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Br=class extends At{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new tt,this.projectionMatrix=new tt,this.projectionMatrixInverse=new tt,this.coordinateSystem=ln,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},qn=new L,fc=new Fe,pc=new Fe,Et=class extends Br{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=vi*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Sr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return vi*2*Math.atan(Math.tan(Sr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){qn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(qn.x,qn.y).multiplyScalar(-e/qn.z),qn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(qn.x,qn.y).multiplyScalar(-e/qn.z)}getViewSize(e,t){return this.getViewBounds(e,fc,pc),t.subVectors(pc,fc)}setViewOffset(e,t,n,r,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Sr*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,s=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let h=a.fullWidth,l=a.fullHeight;s+=a.offsetX*r/h,t-=a.offsetY*n/l,r*=a.width/h,n*=a.height/l}let o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Vi=-90,Hi=1,zs=class extends At{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Et(Vi,Hi,e,t);r.layers=this.layers,this.add(r);let s=new Et(Vi,Hi,e,t);s.layers=this.layers,this.add(s);let a=new Et(Vi,Hi,e,t);a.layers=this.layers,this.add(a);let o=new Et(Vi,Hi,e,t);o.layers=this.layers,this.add(o);let h=new Et(Vi,Hi,e,t);h.layers=this.layers,this.add(h);let l=new Et(Vi,Hi,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,s,a,o,h]=t;for(let l of t)this.remove(l);if(e===ln)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),h.up.set(0,1,0),h.lookAt(0,0,-1);else if(e===Tr)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),h.up.set(0,-1,0),h.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,a,o,h,l,d]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,s),e.setRenderTarget(n,1,r),e.render(t,a),e.setRenderTarget(n,2,r),e.render(t,o),e.setRenderTarget(n,3,r),e.render(t,h),e.setRenderTarget(n,4,r),e.render(t,l),n.texture.generateMipmaps=v,e.setRenderTarget(n,5,r),e.render(t,d),e.setRenderTarget(u,f,p),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Lr=class extends Tt{constructor(e=[],t=Ei,n,r,s,a,o,h,l,d){super(e,t,n,r,s,a,o,h,l,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Vs=class extends kt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Lr(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Zi(5,5,5),s=new Ct({name:"CubemapFromEquirect",uniforms:wi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ut,blending:wt});s.uniforms.tEquirect.value=t;let a=new dt(r,s),o=t.minFilter;return t.minFilter===ti&&(t.minFilter=cn),new zs(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,r);e.setRenderTarget(s)}},pn=class extends At{constructor(){super(),this.isGroup=!0,this.type="Group"}},$u={type:"move"},$i=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new pn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new pn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new pn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,s=null,a=null,o=this._targetRay,h=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let v of e.hand.values()){let m=t.getJointPose(v,n),c=this._getHandJoint(l,v);m!==null&&(c.matrix.fromArray(m.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,c.jointRadius=m.radius),c.visible=m!==null}let d=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=d.position.distanceTo(u.position),p=.02,g=.005;l.inputState.pinching&&f>p+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=p-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else h!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(h.matrix.fromArray(s.transform.matrix),h.matrix.decompose(h.position,h.rotation,h.scale),h.matrixWorldNeedsUpdate=!0,s.linearVelocity?(h.hasLinearVelocity=!0,h.linearVelocity.copy(s.linearVelocity)):h.hasLinearVelocity=!1,s.angularVelocity?(h.hasAngularVelocity=!0,h.angularVelocity.copy(s.angularVelocity)):h.hasAngularVelocity=!1));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent($u)))}return o!==null&&(o.visible=r!==null),h!==null&&(h.visible=s!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new pn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}};var Kn=class extends At{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new hn,this.environmentIntensity=1,this.environmentRotation=new hn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var Jn=class extends Tt{constructor(e=null,t=1,n=1,r,s,a,o,h,l=bt,d=bt,u,f){super(null,a,o,h,l,d,r,s,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Qi=class extends pt{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Wi=new tt,mc=new tt,Rs=[],gc=new Dt,Qu=new tt,yr=new dt,xr=new Yn,Ir=class extends dt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Qi(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<n;r++)this.setMatrixAt(r,Qu)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Dt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Wi),gc.copy(e.boundingBox).applyMatrix4(Wi),this.boundingBox.union(gc)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Yn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Wi),xr.copy(e.boundingSphere).applyMatrix4(Wi),this.boundingSphere.union(xr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,s=n.length+1,a=e*s+1;for(let o=0;o<n.length;o++)n[o]=r[a+o]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(yr.geometry=this.geometry,yr.material=this.material,yr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),xr.copy(this.boundingSphere),xr.applyMatrix4(n),e.ray.intersectsSphere(xr)!==!1))for(let s=0;s<r;s++){this.getMatrixAt(s,Wi),mc.multiplyMatrices(n,Wi),yr.matrixWorld=mc,yr.raycast(e,Rs);for(let a=0,o=Rs.length;a<o;a++){let h=Rs[a];h.instanceId=s,h.object=this,t.push(h)}Rs.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Qi(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Jn(new Float32Array(r*this.count),r,this.count,ga,un));let s=this.morphTexture.source.data.data,a=0;for(let l=0;l<n.length;l++)a+=n[l];let o=this.geometry.morphTargetsRelative?1:1-a,h=r*e;s[h]=o,s.set(n,h+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Lo=new L,ed=new L,td=new We,tn=class{constructor(e=new L(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Lo.subVectors(n,t).cross(ed.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Lo),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let s=-(e.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||td.getNormalMatrix(e),r=this.coplanarPoint(Lo).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},fi=new Yn,nd=new Fe(.5,.5),Ds=new L,er=class{constructor(e=new tn,t=new tn,n=new tn,r=new tn,s=new tn,a=new tn){this.planes=[e,t,n,r,s,a]}set(e,t,n,r,s,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ln,n=!1){let r=this.planes,s=e.elements,a=s[0],o=s[1],h=s[2],l=s[3],d=s[4],u=s[5],f=s[6],p=s[7],g=s[8],v=s[9],m=s[10],c=s[11],S=s[12],M=s[13],_=s[14],T=s[15];if(r[0].setComponents(l-a,p-d,c-g,T-S).normalize(),r[1].setComponents(l+a,p+d,c+g,T+S).normalize(),r[2].setComponents(l+o,p+u,c+v,T+M).normalize(),r[3].setComponents(l-o,p-u,c-v,T-M).normalize(),n)r[4].setComponents(h,f,m,_).normalize(),r[5].setComponents(l-h,p-f,c-m,T-_).normalize();else if(r[4].setComponents(l-h,p-f,c-m,T-_).normalize(),t===ln)r[5].setComponents(l+h,p+f,c+m,T+_).normalize();else if(t===Tr)r[5].setComponents(h,f,m,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),fi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),fi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(fi)}intersectsSprite(e){fi.center.set(0,0,0);let t=nd.distanceTo(e.center);return fi.radius=.7071067811865476+t,fi.applyMatrix4(e.matrixWorld),this.intersectsSphere(fi)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Ds.x=r.normal.x>0?e.max.x:e.min.x,Ds.y=r.normal.y>0?e.max.y:e.min.y,Ds.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Ds)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var kr=class extends Tt{constructor(e,t,n,r,s,a,o,h,l){super(e,t,n,r,s,a,o,h,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},_i=class extends Tt{constructor(e,t,n=ni,r,s,a,o=bt,h=bt,l,d=ji,u=1){if(d!==ji&&d!==ri)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,r,s,a,o,h,d,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ki(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Ur=class extends Tt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var vn=class i extends jt{constructor(e=1,t=1,n=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let s=e/2,a=t/2,o=Math.floor(n),h=Math.floor(r),l=o+1,d=h+1,u=e/o,f=t/h,p=[],g=[],v=[],m=[];for(let c=0;c<d;c++){let S=c*f-a;for(let M=0;M<l;M++){let _=M*u-s;g.push(_,-S,0),v.push(0,0,1),m.push(M/o),m.push(1-c/h)}}for(let c=0;c<h;c++)for(let S=0;S<o;S++){let M=S+l*c,_=S+l*(c+1),T=S+1+l*(c+1),C=S+1+l*c;p.push(M,_,C),p.push(_,T,C)}this.setIndex(p),this.setAttribute("position",new Gt(g,3)),this.setAttribute("normal",new Gt(v,3)),this.setAttribute("uv",new Gt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var Or=class extends bn{constructor(e){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new Ge(0),this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.fog=e.fog,this}};var tr=class extends bn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ge(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ge(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ya,this.normalScale=new Fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Nr=class extends tr{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Fe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Ye(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ge(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ge(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ge(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Gr=class extends bn{constructor(e){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ya,this.normalScale=new Fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(e)}copy(e){return super.copy(e),this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.flatShading=e.flatShading,this}};var Hs=class extends bn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Xc,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ws=class extends bn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Fs(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function id(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var yi=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],s=t[n-1];n:{e:{let a;t:{i:if(!(e<r)){for(let o=n+2;;){if(r===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=r,r=t[++n],e<r)break e}a=t.length;break t}if(!(e>=s)){let o=t[1];e<o&&(n=2,s=o);for(let h=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===h)break;if(r=s,s=t[--n-1],e>=s)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(r=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,r)}return this.interpolate_(n,s,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,s=e*r;for(let a=0;a!==r;++a)t[a]=n[s+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},qs=class extends yi{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Uo,endingEnd:Uo}}intervalChanged_(e,t,n){let r=this.parameterPositions,s=e-2,a=e+1,o=r[s],h=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case Oo:s=e,o=2*t-n;break;case No:s=r.length-2,o=t+r[s]-r[s+1];break;default:s=e,o=n}if(h===void 0)switch(this.getSettings_().endingEnd){case Oo:a=e,h=2*n-t;break;case No:a=1,h=n+r[1]-r[0];break;default:a=e-1,h=t}let l=(n-t)*.5,d=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(h-n),this._offsetPrev=s*d,this._offsetNext=a*d}interpolate_(e,t,n,r){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,h=e*o,l=h-o,d=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,p=this._weightNext,g=(n-t)/(r-t),v=g*g,m=v*g,c=-f*m+2*f*v-f*g,S=(1+f)*m+(-1.5-2*f)*v+(-.5+f)*g+1,M=(-1-p)*m+(1.5+p)*v+.5*g,_=p*m-p*v;for(let T=0;T!==o;++T)s[T]=c*a[d+T]+S*a[l+T]+M*a[h+T]+_*a[u+T];return s}},Xs=class extends yi{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,h=e*o,l=h-o,d=(n-t)/(r-t),u=1-d;for(let f=0;f!==o;++f)s[f]=a[l+f]*u+a[h+f]*d;return s}},js=class extends yi{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Yt=class{constructor(e,t,n,r){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Fs(t,this.TimeBufferType),this.values=Fs(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Fs(e.times,Array),values:Fs(e.values,Array)};let r=e.getInterpolation();r!==e.DefaultInterpolation&&(n.interpolation=r)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new js(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Xs(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new qs(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ar:t=this.InterpolantFactoryMethodDiscrete;break;case Us:t=this.InterpolantFactoryMethodLinear;break;case Bs:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ar;case this.InterpolantFactoryMethodLinear:return Us;case this.InterpolantFactoryMethodSmooth:return Bs}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,s=0,a=r-1;for(;s!==r&&n[s]<e;)++s;for(;a!==-1&&n[a]>t;)--a;if(++a,s!==0||a!==r){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=n.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,r=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==s;o++){let h=n[o];if(typeof h=="number"&&isNaN(h)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,h),e=!1;break}if(a!==null&&a>h){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,h,a),e=!1;break}a=h}if(r!==void 0&&id(r))for(let o=0,h=r.length;o!==h;++o){let l=r[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Bs,s=e.length-1,a=1;for(let o=1;o<s;++o){let h=!1,l=e[o],d=e[o+1];if(l!==d&&(o!==1||l!==e[0]))if(r)h=!0;else{let u=o*n,f=u-n,p=u+n;for(let g=0;g!==n;++g){let v=t[u+g];if(v!==t[f+g]||v!==t[p+g]){h=!0;break}}}if(h){if(o!==a){e[a]=e[o];let u=o*n,f=a*n;for(let p=0;p!==n;++p)t[f+p]=t[u+p]}++a}}if(s>0){e[a]=e[s];for(let o=s*n,h=a*n,l=0;l!==n;++l)t[h+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,r}};Yt.prototype.ValueTypeName="";Yt.prototype.TimeBufferType=Float32Array;Yt.prototype.ValueBufferType=Float32Array;Yt.prototype.DefaultInterpolation=Us;var Zn=class extends Yt{constructor(e,t,n){super(e,t,n)}};Zn.prototype.ValueTypeName="bool";Zn.prototype.ValueBufferType=Array;Zn.prototype.DefaultInterpolation=Ar;Zn.prototype.InterpolantFactoryMethodLinear=void 0;Zn.prototype.InterpolantFactoryMethodSmooth=void 0;var Ys=class extends Yt{constructor(e,t,n,r){super(e,t,n,r)}};Ys.prototype.ValueTypeName="color";var Ks=class extends Yt{constructor(e,t,n,r){super(e,t,n,r)}};Ks.prototype.ValueTypeName="number";var Js=class extends yi{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,h=(n-t)/(r-t),l=e*o;for(let d=l+o;l!==d;l+=4)nn.slerpFlat(s,0,a,l-o,a,l,h);return s}},zr=class extends Yt{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Js(this.times,this.values,this.getValueSize(),e)}};zr.prototype.ValueTypeName="quaternion";zr.prototype.InterpolantFactoryMethodSmooth=void 0;var $n=class extends Yt{constructor(e,t,n){super(e,t,n)}};$n.prototype.ValueTypeName="string";$n.prototype.ValueBufferType=Array;$n.prototype.DefaultInterpolation=Ar;$n.prototype.InterpolantFactoryMethodLinear=void 0;$n.prototype.InterpolantFactoryMethodSmooth=void 0;var Zs=class extends Yt{constructor(e,t,n,r){super(e,t,n,r)}};Zs.prototype.ValueTypeName="vector";var $s=class{constructor(e,t,n){let r=this,s=!1,a=0,o=0,h,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(d){o++,s===!1&&r.onStart!==void 0&&r.onStart(d,a,o),s=!0},this.itemEnd=function(d){a++,r.onProgress!==void 0&&r.onProgress(d,a,o),a===o&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(d){r.onError!==void 0&&r.onError(d)},this.resolveURL=function(d){return h?h(d):d},this.setURLModifier=function(d){return h=d,this},this.addHandler=function(d,u){return l.push(d,u),this},this.removeHandler=function(d){let u=l.indexOf(d);return u!==-1&&l.splice(u,2),this},this.getHandler=function(d){for(let u=0,f=l.length;u<f;u+=2){let p=l[u],g=l[u+1];if(p.global&&(p.lastIndex=0),p.test(d))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},sh=new $s,Qs=class{constructor(e){this.manager=e!==void 0?e:sh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,s){n.load(e,r,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Qs.DEFAULT_MATERIAL_NAME="__DEFAULT";var xi=class extends At{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ge(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Mi=class extends xi{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ge(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Io=new tt,bc=new L,vc=new L,Vr=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Fe(512,512),this.mapType=Kt,this.map=null,this.mapPass=null,this.matrix=new tt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new er,this._frameExtents=new Fe(1,1),this._viewportCount=1,this._viewports=[new rt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;bc.setFromMatrixPosition(e.matrixWorld),t.position.copy(bc),vc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(vc),t.updateMatrixWorld(),Io.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Io,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Io)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Vo=class extends Vr{constructor(){super(new Et(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=vi*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,s=e.distance||t.far;(n!==t.fov||r!==t.aspect||s!==t.far)&&(t.fov=n,t.aspect=r,t.far=s,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},Hr=class extends xi{constructor(e,t,n=0,r=Math.PI/3,s=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.target=new At,this.distance=n,this.angle=r,this.penumbra=s,this.decay=a,this.map=null,this.shadow=new Vo}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},_c=new tt,Mr=new L,ko=new L,Ho=class extends Vr{constructor(){super(new Et(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Fe(4,2),this._viewportCount=6,this._viewports=[new rt(2,1,1,1),new rt(0,1,1,1),new rt(3,1,1,1),new rt(1,1,1,1),new rt(3,0,1,1),new rt(1,0,1,1)],this._cubeDirections=[new L(1,0,0),new L(-1,0,0),new L(0,0,1),new L(0,0,-1),new L(0,1,0),new L(0,-1,0)],this._cubeUps=[new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,0,1),new L(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,r=this.matrix,s=e.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),Mr.setFromMatrixPosition(e.matrixWorld),n.position.copy(Mr),ko.copy(n.position),ko.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(ko),n.updateMatrixWorld(),r.makeTranslation(-Mr.x,-Mr.y,-Mr.z),_c.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(_c,n.coordinateSystem,n.reversedDepth)}},Wr=class extends xi{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=r,this.shadow=new Ho}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Ln=class extends Br{constructor(e=-1,t=1,n=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,s=n-e,a=n+e,o=r+t,h=r-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,a=s+l*this.view.width,o-=d*this.view.offsetY,h=o-d*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,h,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Wo=class extends Vr{constructor(){super(new Ln(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},_n=class extends xi{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.target=new At,this.shadow=new Wo}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var ea=class extends Et{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},qr=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};var hl="\\[\\]\\.:\\/",rd=new RegExp("["+hl+"]","g"),ul="[^"+hl+"]",sd="[^"+hl.replace("\\.","")+"]",ad=/((?:WC+[\/:])*)/.source.replace("WC",ul),od=/(WCOD+)?/.source.replace("WCOD",sd),ld=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ul),cd=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ul),hd=new RegExp("^"+ad+od+ld+cd+"$"),ud=["material","materials","bones","map"],qo=class{constructor(e,t,n){let r=n||ct.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,s=n.length;r!==s;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ct=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(rd,"")}static parseTrackName(e){let t=hd.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let s=n.nodeName.substring(r+1);ud.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===t||o.uuid===t)return o;let h=n(o.children);if(h)return h}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,r=t.propertyName,s=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===l){l=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[r];if(a===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+r+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let h=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}h=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(h=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(h=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=r;this.getValue=this.GetterByBindingType[h],this.setValue=this.SetterByBindingTypeAndVersioning[h][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ct.Composite=qo;ct.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ct.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ct.prototype.GetterByBindingType=[ct.prototype._getValue_direct,ct.prototype._getValue_array,ct.prototype._getValue_arrayElement,ct.prototype._getValue_toArray];ct.prototype.SetterByBindingTypeAndVersioning=[[ct.prototype._setValue_direct,ct.prototype._setValue_direct_setNeedsUpdate,ct.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ct.prototype._setValue_array,ct.prototype._setValue_array_setNeedsUpdate,ct.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ct.prototype._setValue_arrayElement,ct.prototype._setValue_arrayElement_setNeedsUpdate,ct.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ct.prototype._setValue_fromArray,ct.prototype._setValue_fromArray_setNeedsUpdate,ct.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ab=new Float32Array(1);var nr=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Ye(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(Ye(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Xr=class extends gn{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){if(e===void 0){console.warn("THREE.Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function dl(i,e,t,n){let r=dd(n);switch(t){case nl:return i*e;case ga:return i*e/r.components*r.byteLength;case ba:return i*e/r.components*r.byteLength;case rl:return i*e*2/r.components*r.byteLength;case va:return i*e*2/r.components*r.byteLength;case il:return i*e*3/r.components*r.byteLength;case zt:return i*e*4/r.components*r.byteLength;case _a:return i*e*4/r.components*r.byteLength;case $r:case Qr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case es:case ts:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case xa:case Sa:return Math.max(i,16)*Math.max(e,8)/4;case ya:case Ma:return Math.max(i,8)*Math.max(e,8)/2;case Ea:case Aa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case wa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ta:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ca:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Pa:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Ra:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Da:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Fa:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Ba:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case La:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Ia:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case ka:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Ua:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Oa:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Na:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Ga:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case za:case Va:case Ha:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Wa:case qa:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Xa:case ja:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function dd(i){switch(i){case Kt:case $o:return{byteLength:1,components:1};case ir:case Qo:case kn:return{byteLength:2,components:1};case pa:case ma:return{byteLength:2,components:4};case ni:case fa:case un:return{byteLength:4,components:1};case el:case tl:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Ph(){let i=null,e=!1,t=null,n=null;function r(s,a){t(s,a),n=i.requestAnimationFrame(r)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(r),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){i=s}}}function _d(i){let e=new WeakMap;function t(o,h){let l=o.array,d=o.usage,u=l.byteLength,f=i.createBuffer();i.bindBuffer(h,f),i.bufferData(h,l,d),o.onUploadCallback();let p;if(l instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)p=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=i.SHORT;else if(l instanceof Uint32Array)p=i.UNSIGNED_INT;else if(l instanceof Int32Array)p=i.INT;else if(l instanceof Int8Array)p=i.BYTE;else if(l instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,h,l){let d=h.array,u=h.updateRanges;if(i.bindBuffer(l,o),u.length===0)i.bufferSubData(l,0,d);else{u.sort((p,g)=>p.start-g.start);let f=0;for(let p=1;p<u.length;p++){let g=u[f],v=u[p];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++f,u[f]=v)}u.length=f+1;for(let p=0,g=u.length;p<g;p++){let v=u[p];i.bufferSubData(l,v.start*d.BYTES_PER_ELEMENT,d,v.start,v.count)}h.clearUpdateRanges()}h.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);let h=e.get(o);h&&(i.deleteBuffer(h.buffer),e.delete(o))}function a(o,h){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=e.get(o);if(l===void 0)e.set(o,t(o,h));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,h),l.version=o.version}}return{get:r,remove:s,update:a}}var yd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,xd=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Md=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Sd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ed=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ad=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,wd=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Td=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Cd=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Pd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Rd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Dd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Fd=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Bd=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Ld=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Id=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,kd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ud=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Od=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Nd=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Gd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,zd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Vd=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Hd=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Wd=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,qd=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Xd=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,jd=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Yd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Kd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Jd="gl_FragColor = linearToOutputTexel( gl_FragColor );",Zd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,$d=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Qd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ef=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,tf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,nf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,rf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,sf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,af=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,of=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,lf=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,cf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,hf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,uf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,df=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,ff=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,pf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,mf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,gf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,bf=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,vf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,_f=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,yf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,xf=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Mf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Sf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ef=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Af=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,wf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Tf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Cf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Pf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Rf=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Df=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ff=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Bf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Lf=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,If=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,kf=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Uf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Of=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Nf=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Gf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,zf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Vf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Hf=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Wf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,qf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Xf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,jf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Yf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Kf=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Jf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Zf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,$f=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Qf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ep=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,tp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,np=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,ip=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,rp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,sp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,ap=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,op=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,lp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,cp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,hp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,up=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,dp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,fp=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,pp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,mp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,gp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,bp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,vp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,_p=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,yp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,xp=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Mp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Sp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ep=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ap=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Tp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Cp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Pp=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Rp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Dp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Bp=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Lp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Ip=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Up=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Op=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Np=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gp=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,zp=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Vp=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Hp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wp=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,qp=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xp=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jp=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Yp=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Kp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Jp=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Zp=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,$p=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Qp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,je={alphahash_fragment:yd,alphahash_pars_fragment:xd,alphamap_fragment:Md,alphamap_pars_fragment:Sd,alphatest_fragment:Ed,alphatest_pars_fragment:Ad,aomap_fragment:wd,aomap_pars_fragment:Td,batching_pars_vertex:Cd,batching_vertex:Pd,begin_vertex:Rd,beginnormal_vertex:Dd,bsdfs:Fd,iridescence_fragment:Bd,bumpmap_pars_fragment:Ld,clipping_planes_fragment:Id,clipping_planes_pars_fragment:kd,clipping_planes_pars_vertex:Ud,clipping_planes_vertex:Od,color_fragment:Nd,color_pars_fragment:Gd,color_pars_vertex:zd,color_vertex:Vd,common:Hd,cube_uv_reflection_fragment:Wd,defaultnormal_vertex:qd,displacementmap_pars_vertex:Xd,displacementmap_vertex:jd,emissivemap_fragment:Yd,emissivemap_pars_fragment:Kd,colorspace_fragment:Jd,colorspace_pars_fragment:Zd,envmap_fragment:$d,envmap_common_pars_fragment:Qd,envmap_pars_fragment:ef,envmap_pars_vertex:tf,envmap_physical_pars_fragment:ff,envmap_vertex:nf,fog_vertex:rf,fog_pars_vertex:sf,fog_fragment:af,fog_pars_fragment:of,gradientmap_pars_fragment:lf,lightmap_pars_fragment:cf,lights_lambert_fragment:hf,lights_lambert_pars_fragment:uf,lights_pars_begin:df,lights_toon_fragment:pf,lights_toon_pars_fragment:mf,lights_phong_fragment:gf,lights_phong_pars_fragment:bf,lights_physical_fragment:vf,lights_physical_pars_fragment:_f,lights_fragment_begin:yf,lights_fragment_maps:xf,lights_fragment_end:Mf,logdepthbuf_fragment:Sf,logdepthbuf_pars_fragment:Ef,logdepthbuf_pars_vertex:Af,logdepthbuf_vertex:wf,map_fragment:Tf,map_pars_fragment:Cf,map_particle_fragment:Pf,map_particle_pars_fragment:Rf,metalnessmap_fragment:Df,metalnessmap_pars_fragment:Ff,morphinstance_vertex:Bf,morphcolor_vertex:Lf,morphnormal_vertex:If,morphtarget_pars_vertex:kf,morphtarget_vertex:Uf,normal_fragment_begin:Of,normal_fragment_maps:Nf,normal_pars_fragment:Gf,normal_pars_vertex:zf,normal_vertex:Vf,normalmap_pars_fragment:Hf,clearcoat_normal_fragment_begin:Wf,clearcoat_normal_fragment_maps:qf,clearcoat_pars_fragment:Xf,iridescence_pars_fragment:jf,opaque_fragment:Yf,packing:Kf,premultiplied_alpha_fragment:Jf,project_vertex:Zf,dithering_fragment:$f,dithering_pars_fragment:Qf,roughnessmap_fragment:ep,roughnessmap_pars_fragment:tp,shadowmap_pars_fragment:np,shadowmap_pars_vertex:ip,shadowmap_vertex:rp,shadowmask_pars_fragment:sp,skinbase_vertex:ap,skinning_pars_vertex:op,skinning_vertex:lp,skinnormal_vertex:cp,specularmap_fragment:hp,specularmap_pars_fragment:up,tonemapping_fragment:dp,tonemapping_pars_fragment:fp,transmission_fragment:pp,transmission_pars_fragment:mp,uv_pars_fragment:gp,uv_pars_vertex:bp,uv_vertex:vp,worldpos_vertex:_p,background_vert:yp,background_frag:xp,backgroundCube_vert:Mp,backgroundCube_frag:Sp,cube_vert:Ep,cube_frag:Ap,depth_vert:wp,depth_frag:Tp,distanceRGBA_vert:Cp,distanceRGBA_frag:Pp,equirect_vert:Rp,equirect_frag:Dp,linedashed_vert:Fp,linedashed_frag:Bp,meshbasic_vert:Lp,meshbasic_frag:Ip,meshlambert_vert:kp,meshlambert_frag:Up,meshmatcap_vert:Op,meshmatcap_frag:Np,meshnormal_vert:Gp,meshnormal_frag:zp,meshphong_vert:Vp,meshphong_frag:Hp,meshphysical_vert:Wp,meshphysical_frag:qp,meshtoon_vert:Xp,meshtoon_frag:jp,points_vert:Yp,points_frag:Kp,shadow_vert:Jp,shadow_frag:Zp,sprite_vert:$p,sprite_frag:Qp},ve={common:{diffuse:{value:new Ge(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new We}},envmap:{envMap:{value:null},envMapRotation:{value:new We},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new We}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new We}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new We},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new We},normalScale:{value:new Fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new We},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new We}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new We}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new We}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ge(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ge(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0},uvTransform:{value:new We}},sprite:{diffuse:{value:new Ge(16777215)},opacity:{value:1},center:{value:new Fe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new We},alphaMap:{value:null},alphaMapTransform:{value:new We},alphaTest:{value:0}}},Sn={basic:{uniforms:Ft([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.fog]),vertexShader:je.meshbasic_vert,fragmentShader:je.meshbasic_frag},lambert:{uniforms:Ft([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,ve.lights,{emissive:{value:new Ge(0)}}]),vertexShader:je.meshlambert_vert,fragmentShader:je.meshlambert_frag},phong:{uniforms:Ft([ve.common,ve.specularmap,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,ve.lights,{emissive:{value:new Ge(0)},specular:{value:new Ge(1118481)},shininess:{value:30}}]),vertexShader:je.meshphong_vert,fragmentShader:je.meshphong_frag},standard:{uniforms:Ft([ve.common,ve.envmap,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.roughnessmap,ve.metalnessmap,ve.fog,ve.lights,{emissive:{value:new Ge(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:je.meshphysical_vert,fragmentShader:je.meshphysical_frag},toon:{uniforms:Ft([ve.common,ve.aomap,ve.lightmap,ve.emissivemap,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.gradientmap,ve.fog,ve.lights,{emissive:{value:new Ge(0)}}]),vertexShader:je.meshtoon_vert,fragmentShader:je.meshtoon_frag},matcap:{uniforms:Ft([ve.common,ve.bumpmap,ve.normalmap,ve.displacementmap,ve.fog,{matcap:{value:null}}]),vertexShader:je.meshmatcap_vert,fragmentShader:je.meshmatcap_frag},points:{uniforms:Ft([ve.points,ve.fog]),vertexShader:je.points_vert,fragmentShader:je.points_frag},dashed:{uniforms:Ft([ve.common,ve.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:je.linedashed_vert,fragmentShader:je.linedashed_frag},depth:{uniforms:Ft([ve.common,ve.displacementmap]),vertexShader:je.depth_vert,fragmentShader:je.depth_frag},normal:{uniforms:Ft([ve.common,ve.bumpmap,ve.normalmap,ve.displacementmap,{opacity:{value:1}}]),vertexShader:je.meshnormal_vert,fragmentShader:je.meshnormal_frag},sprite:{uniforms:Ft([ve.sprite,ve.fog]),vertexShader:je.sprite_vert,fragmentShader:je.sprite_frag},background:{uniforms:{uvTransform:{value:new We},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:je.background_vert,fragmentShader:je.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new We}},vertexShader:je.backgroundCube_vert,fragmentShader:je.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:je.cube_vert,fragmentShader:je.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:je.equirect_vert,fragmentShader:je.equirect_frag},distanceRGBA:{uniforms:Ft([ve.common,ve.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:je.distanceRGBA_vert,fragmentShader:je.distanceRGBA_frag},shadow:{uniforms:Ft([ve.lights,ve.fog,{color:{value:new Ge(0)},opacity:{value:1}}]),vertexShader:je.shadow_vert,fragmentShader:je.shadow_frag}};Sn.physical={uniforms:Ft([Sn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new We},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new We},clearcoatNormalScale:{value:new Fe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new We},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new We},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new We},sheen:{value:0},sheenColor:{value:new Ge(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new We},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new We},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new We},transmissionSamplerSize:{value:new Fe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new We},attenuationDistance:{value:0},attenuationColor:{value:new Ge(0)},specularColor:{value:new Ge(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new We},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new We},anisotropyVector:{value:new Fe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new We}}]),vertexShader:je.meshphysical_vert,fragmentShader:je.meshphysical_frag};var Ka={r:0,b:0,g:0},Ti=new hn,em=new tt;function tm(i,e,t,n,r,s,a){let o=new Ge(0),h=s===!0?0:1,l,d,u=null,f=0,p=null;function g(M){let _=M.isScene===!0?M.background:null;return _&&_.isTexture&&(_=(M.backgroundBlurriness>0?t:e).get(_)),_}function v(M){let _=!1,T=g(M);T===null?c(o,h):T&&T.isColor&&(c(T,1),_=!0);let C=i.xr.getEnvironmentBlendMode();C==="additive"?n.buffers.color.setClear(0,0,0,1,a):C==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(M,_){let T=g(_);T&&(T.isCubeTexture||T.mapping===Jr)?(d===void 0&&(d=new dt(new Zi(1,1,1),new Ct({name:"BackgroundCubeMaterial",uniforms:wi(Sn.backgroundCube.uniforms),vertexShader:Sn.backgroundCube.vertexShader,fragmentShader:Sn.backgroundCube.fragmentShader,side:Ut,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(C,D,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(d)),Ti.copy(_.backgroundRotation),Ti.x*=-1,Ti.y*=-1,Ti.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(Ti.y*=-1,Ti.z*=-1),d.material.uniforms.envMap.value=T,d.material.uniforms.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(em.makeRotationFromEuler(Ti)),d.material.toneMapped=Qe.getTransfer(T.colorSpace)!==st,(u!==T||f!==T.version||p!==i.toneMapping)&&(d.material.needsUpdate=!0,u=T,f=T.version,p=i.toneMapping),d.layers.enableAll(),M.unshift(d,d.geometry,d.material,0,0,null)):T&&T.isTexture&&(l===void 0&&(l=new dt(new vn(2,2),new Ct({name:"BackgroundMaterial",uniforms:wi(Sn.background.uniforms),vertexShader:Sn.background.vertexShader,fragmentShader:Sn.background.fragmentShader,side:Fn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(l)),l.material.uniforms.t2D.value=T,l.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,l.material.toneMapped=Qe.getTransfer(T.colorSpace)!==st,T.matrixAutoUpdate===!0&&T.updateMatrix(),l.material.uniforms.uvTransform.value.copy(T.matrix),(u!==T||f!==T.version||p!==i.toneMapping)&&(l.material.needsUpdate=!0,u=T,f=T.version,p=i.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null))}function c(M,_){M.getRGB(Ka,cl(i)),n.buffers.color.setClear(Ka.r,Ka.g,Ka.b,_,a)}function S(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(M,_=1){o.set(M),h=_,c(o,h)},getClearAlpha:function(){return h},setClearAlpha:function(M){h=M,c(o,h)},render:v,addToRenderList:m,dispose:S}}function nm(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},r=f(null),s=r,a=!1;function o(x,P,N,q,Y){let $=!1,j=u(q,N,P);s!==j&&(s=j,l(s.object)),$=p(x,q,N,Y),$&&g(x,q,N,Y),Y!==null&&e.update(Y,i.ELEMENT_ARRAY_BUFFER),($||a)&&(a=!1,_(x,P,N,q),Y!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(Y).buffer))}function h(){return i.createVertexArray()}function l(x){return i.bindVertexArray(x)}function d(x){return i.deleteVertexArray(x)}function u(x,P,N){let q=N.wireframe===!0,Y=n[x.id];Y===void 0&&(Y={},n[x.id]=Y);let $=Y[P.id];$===void 0&&($={},Y[P.id]=$);let j=$[q];return j===void 0&&(j=f(h()),$[q]=j),j}function f(x){let P=[],N=[],q=[];for(let Y=0;Y<t;Y++)P[Y]=0,N[Y]=0,q[Y]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:N,attributeDivisors:q,object:x,attributes:{},index:null}}function p(x,P,N,q){let Y=s.attributes,$=P.attributes,j=0,ae=N.getAttributes();for(let H in ae)if(ae[H].location>=0){let fe=Y[H],xe=$[H];if(xe===void 0&&(H==="instanceMatrix"&&x.instanceMatrix&&(xe=x.instanceMatrix),H==="instanceColor"&&x.instanceColor&&(xe=x.instanceColor)),fe===void 0||fe.attribute!==xe||xe&&fe.data!==xe.data)return!0;j++}return s.attributesNum!==j||s.index!==q}function g(x,P,N,q){let Y={},$=P.attributes,j=0,ae=N.getAttributes();for(let H in ae)if(ae[H].location>=0){let fe=$[H];fe===void 0&&(H==="instanceMatrix"&&x.instanceMatrix&&(fe=x.instanceMatrix),H==="instanceColor"&&x.instanceColor&&(fe=x.instanceColor));let xe={};xe.attribute=fe,fe&&fe.data&&(xe.data=fe.data),Y[H]=xe,j++}s.attributes=Y,s.attributesNum=j,s.index=q}function v(){let x=s.newAttributes;for(let P=0,N=x.length;P<N;P++)x[P]=0}function m(x){c(x,0)}function c(x,P){let N=s.newAttributes,q=s.enabledAttributes,Y=s.attributeDivisors;N[x]=1,q[x]===0&&(i.enableVertexAttribArray(x),q[x]=1),Y[x]!==P&&(i.vertexAttribDivisor(x,P),Y[x]=P)}function S(){let x=s.newAttributes,P=s.enabledAttributes;for(let N=0,q=P.length;N<q;N++)P[N]!==x[N]&&(i.disableVertexAttribArray(N),P[N]=0)}function M(x,P,N,q,Y,$,j){j===!0?i.vertexAttribIPointer(x,P,N,Y,$):i.vertexAttribPointer(x,P,N,q,Y,$)}function _(x,P,N,q){v();let Y=q.attributes,$=N.getAttributes(),j=P.defaultAttributeValues;for(let ae in $){let H=$[ae];if(H.location>=0){let se=Y[ae];if(se===void 0&&(ae==="instanceMatrix"&&x.instanceMatrix&&(se=x.instanceMatrix),ae==="instanceColor"&&x.instanceColor&&(se=x.instanceColor)),se!==void 0){let fe=se.normalized,xe=se.itemSize,Le=e.get(se);if(Le===void 0)continue;let qe=Le.buffer,Ke=Le.type,ze=Le.bytesPerElement,Z=Ke===i.INT||Ke===i.UNSIGNED_INT||se.gpuType===fa;if(se.isInterleavedBufferAttribute){let ee=se.data,me=ee.stride,ye=se.offset;if(ee.isInstancedInterleavedBuffer){for(let Me=0;Me<H.locationSize;Me++)c(H.location+Me,ee.meshPerAttribute);x.isInstancedMesh!==!0&&q._maxInstanceCount===void 0&&(q._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let Me=0;Me<H.locationSize;Me++)m(H.location+Me);i.bindBuffer(i.ARRAY_BUFFER,qe);for(let Me=0;Me<H.locationSize;Me++)M(H.location+Me,xe/H.locationSize,Ke,fe,me*ze,(ye+xe/H.locationSize*Me)*ze,Z)}else{if(se.isInstancedBufferAttribute){for(let ee=0;ee<H.locationSize;ee++)c(H.location+ee,se.meshPerAttribute);x.isInstancedMesh!==!0&&q._maxInstanceCount===void 0&&(q._maxInstanceCount=se.meshPerAttribute*se.count)}else for(let ee=0;ee<H.locationSize;ee++)m(H.location+ee);i.bindBuffer(i.ARRAY_BUFFER,qe);for(let ee=0;ee<H.locationSize;ee++)M(H.location+ee,xe/H.locationSize,Ke,fe,xe*ze,xe/H.locationSize*ee*ze,Z)}}else if(j!==void 0){let fe=j[ae];if(fe!==void 0)switch(fe.length){case 2:i.vertexAttrib2fv(H.location,fe);break;case 3:i.vertexAttrib3fv(H.location,fe);break;case 4:i.vertexAttrib4fv(H.location,fe);break;default:i.vertexAttrib1fv(H.location,fe)}}}}S()}function T(){I();for(let x in n){let P=n[x];for(let N in P){let q=P[N];for(let Y in q)d(q[Y].object),delete q[Y];delete P[N]}delete n[x]}}function C(x){if(n[x.id]===void 0)return;let P=n[x.id];for(let N in P){let q=P[N];for(let Y in q)d(q[Y].object),delete q[Y];delete P[N]}delete n[x.id]}function D(x){for(let P in n){let N=n[P];if(N[x.id]===void 0)continue;let q=N[x.id];for(let Y in q)d(q[Y].object),delete q[Y];delete N[x.id]}}function I(){E(),a=!0,s!==r&&(s=r,l(s.object))}function E(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:I,resetDefaultState:E,dispose:T,releaseStatesOfGeometry:C,releaseStatesOfProgram:D,initAttributes:v,enableAttribute:m,disableUnusedAttributes:S}}function im(i,e,t){let n;function r(l){n=l}function s(l,d){i.drawArrays(n,l,d),t.update(d,n,1)}function a(l,d,u){u!==0&&(i.drawArraysInstanced(n,l,d,u),t.update(d,n,u))}function o(l,d,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,d,0,u);let p=0;for(let g=0;g<u;g++)p+=d[g];t.update(p,n,1)}function h(l,d,u,f){if(u===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<l.length;g++)a(l[g],d[g],f[g]);else{p.multiDrawArraysInstancedWEBGL(n,l,0,d,0,f,0,u);let g=0;for(let v=0;v<u;v++)g+=d[v]*f[v];t.update(g,n,1)}}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=h}function rm(i,e,t,n){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){let D=e.get("EXT_texture_filter_anisotropic");r=i.getParameter(D.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(D){return!(D!==zt&&n.convert(D)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(D){let I=D===kn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(D!==Kt&&n.convert(D)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&D!==un&&!I)}function h(D){if(D==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";D="mediump"}return D==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",d=h(l);d!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",d,"instead."),l=d);let u=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),c=i.getParameter(i.MAX_VERTEX_ATTRIBS),S=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),T=g>0,C=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:h,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:c,maxVertexUniforms:S,maxVaryings:M,maxFragmentUniforms:_,vertexTextures:T,maxSamples:C}}function sm(i){let e=this,t=null,n=0,r=!1,s=!1,a=new tn,o=new We,h={value:null,needsUpdate:!1};this.uniform=h,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let p=u.length!==0||f||n!==0||r;return r=f,n=u.length,p},this.beginShadows=function(){s=!0,d(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,f){t=d(u,f,0)},this.setState=function(u,f,p){let g=u.clippingPlanes,v=u.clipIntersection,m=u.clipShadows,c=i.get(u);if(!r||g===null||g.length===0||s&&!m)s?d(null):l();else{let S=s?0:n,M=S*4,_=c.clippingState||null;h.value=_,_=d(g,f,M,p);for(let T=0;T!==M;++T)_[T]=t[T];c.clippingState=_,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=S}};function l(){h.value!==t&&(h.value=t,h.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function d(u,f,p,g){let v=u!==null?u.length:0,m=null;if(v!==0){if(m=h.value,g!==!0||m===null){let c=p+v*4,S=f.matrixWorldInverse;o.getNormalMatrix(S),(m===null||m.length<c)&&(m=new Float32Array(c));for(let M=0,_=p;M!==v;++M,_+=4)a.copy(u[M]).applyMatrix4(S,o),a.normal.toArray(m,_),m[_+3]=a.constant}h.value=m,h.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,m}}function am(i){let e=new WeakMap;function t(a,o){return o===ha?a.mapping=Ei:o===ua&&(a.mapping=Ai),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===ha||o===ua)if(e.has(a)){let h=e.get(a).texture;return t(h,a.mapping)}else{let h=a.image;if(h&&h.height>0){let l=new Vs(h.height);return l.fromEquirectangularTexture(i,a),e.set(a,l),a.addEventListener("dispose",r),t(l.texture,a.mapping)}else return null}}return a}function r(a){let o=a.target;o.removeEventListener("dispose",r);let h=e.get(o);h!==void 0&&(e.delete(o),h.dispose())}function s(){e=new WeakMap}return{get:n,dispose:s}}var ar=4,ah=[.125,.215,.35,.446,.526,.582],Ri=20,fl=new Ln,oh=new Ge,pl=null,ml=0,gl=0,bl=!1,Pi=(1+Math.sqrt(5))/2,sr=1/Pi,lh=[new L(-Pi,sr,0),new L(Pi,sr,0),new L(-sr,0,Pi),new L(sr,0,Pi),new L(0,Pi,-sr),new L(0,Pi,sr),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],om=new L,lr=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100,s={}){let{size:a=256,position:o=om}=s;pl=this._renderer.getRenderTarget(),ml=this._renderer.getActiveCubeFace(),gl=this._renderer.getActiveMipmapLevel(),bl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let h=this._allocateTargets();return h.depthBuffer=!0,this._sceneToCubeUV(e,n,r,h,o),t>0&&this._blur(h,0,0,t),this._applyPMREM(h),this._cleanup(h),h}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=uh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=hh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(pl,ml,gl),this._renderer.xr.enabled=bl,e.scissorTest=!1,Ja(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ei||e.mapping===Ai?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),pl=this._renderer.getRenderTarget(),ml=this._renderer.getActiveCubeFace(),gl=this._renderer.getActiveMipmapLevel(),bl=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:cn,minFilter:cn,generateMipmaps:!1,type:kn,format:zt,colorSpace:bi,depthBuffer:!1},r=ch(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ch(e,t,n);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=lm(s)),this._blurMaterial=cm(s,e,t)}return r}_compileMaterial(e){let t=new dt(this._lodPlanes[0],e);this._renderer.compile(t,fl)}_sceneToCubeUV(e,t,n,r,s){let h=new Et(90,1,t,n),l=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,p=u.toneMapping;u.getClearColor(oh),u.toneMapping=In,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(r),u.clearDepth(),u.setRenderTarget(null));let v=new Bn({name:"PMREM.Background",side:Ut,depthWrite:!1,depthTest:!1}),m=new dt(new Zi,v),c=!1,S=e.background;S?S.isColor&&(v.color.copy(S),e.background=null,c=!0):(v.color.copy(oh),c=!0);for(let M=0;M<6;M++){let _=M%3;_===0?(h.up.set(0,l[M],0),h.position.set(s.x,s.y,s.z),h.lookAt(s.x+d[M],s.y,s.z)):_===1?(h.up.set(0,0,l[M]),h.position.set(s.x,s.y,s.z),h.lookAt(s.x,s.y+d[M],s.z)):(h.up.set(0,l[M],0),h.position.set(s.x,s.y,s.z),h.lookAt(s.x,s.y,s.z+d[M]));let T=this._cubeSize;Ja(r,_*T,M>2?T:0,T,T),u.setRenderTarget(r),c&&u.render(m,h),u.render(e,h)}m.geometry.dispose(),m.material.dispose(),u.toneMapping=p,u.autoClear=f,e.background=S}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===Ei||e.mapping===Ai;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=uh()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=hh());let s=r?this._cubemapMaterial:this._equirectMaterial,a=new dt(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=e;let h=this._cubeSize;Ja(t,0,0,3*h,2*h),n.setRenderTarget(t),n.render(a,fl)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let s=1;s<r;s++){let a=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=lh[(r-s-1)%lh.length];this._blur(e,s-1,s,a,o)}t.autoClear=n}_blur(e,t,n,r,s){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,"latitudinal",s),this._halfBlur(a,e,n,n,r,"longitudinal",s)}_halfBlur(e,t,n,r,s,a,o){let h=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let d=3,u=new dt(this._lodPlanes[r],l),f=l.uniforms,p=this._sizeLods[n]-1,g=isFinite(s)?Math.PI/(2*p):2*Math.PI/(2*Ri-1),v=s/g,m=isFinite(s)?1+Math.floor(d*v):Ri;m>Ri&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ri}`);let c=[],S=0;for(let D=0;D<Ri;++D){let I=D/v,E=Math.exp(-I*I/2);c.push(E),D===0?S+=E:D<m&&(S+=2*E)}for(let D=0;D<c.length;D++)c[D]=c[D]/S;f.envMap.value=e.texture,f.samples.value=m,f.weights.value=c,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:M}=this;f.dTheta.value=g,f.mipInt.value=M-n;let _=this._sizeLods[r],T=3*_*(r>M-ar?r-M+ar:0),C=4*(this._cubeSize-_);Ja(t,T,C,3*_,2*_),h.setRenderTarget(t),h.render(u,fl)}};function lm(i){let e=[],t=[],n=[],r=i,s=i-ar+1+ah.length;for(let a=0;a<s;a++){let o=Math.pow(2,r);t.push(o);let h=1/o;a>i-ar?h=ah[a-i+ar-1]:a===0&&(h=0),n.push(h);let l=1/(o-2),d=-l,u=1+l,f=[d,d,u,d,u,u,d,d,u,u,d,u],p=6,g=6,v=3,m=2,c=1,S=new Float32Array(v*g*p),M=new Float32Array(m*g*p),_=new Float32Array(c*g*p);for(let C=0;C<p;C++){let D=C%3*2/3-1,I=C>2?0:-1,E=[D,I,0,D+2/3,I,0,D+2/3,I+1,0,D,I,0,D+2/3,I+1,0,D,I+1,0];S.set(E,v*g*C),M.set(f,m*g*C);let x=[C,C,C,C,C,C];_.set(x,c*g*C)}let T=new jt;T.setAttribute("position",new pt(S,v)),T.setAttribute("uv",new pt(M,m)),T.setAttribute("faceIndex",new pt(_,c)),e.push(T),r>ar&&r--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function ch(i,e,t){let n=new kt(i,e,t);return n.texture.mapping=Jr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ja(i,e,t,n,r){i.viewport.set(e,t,n,r),i.scissor.set(e,t,n,r)}function cm(i,e,t){let n=new Float32Array(Ri),r=new L(0,1,0);return new Ct({name:"SphericalGaussianBlur",defines:{n:Ri,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:Tl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:wt,depthTest:!1,depthWrite:!1})}function hh(){return new Ct({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Tl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:wt,depthTest:!1,depthWrite:!1})}function uh(){return new Ct({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Tl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:wt,depthTest:!1,depthWrite:!1})}function Tl(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function hm(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){let h=o.mapping,l=h===ha||h===ua,d=h===Ei||h===Ai;if(l||d){let u=e.get(o),f=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new lr(i)),u=l?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{let p=o.image;return l&&p&&p.height>0||d&&p&&r(p)?(t===null&&(t=new lr(i)),u=l?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",s),u.texture):null}}}return o}function r(o){let h=0,l=6;for(let d=0;d<l;d++)o[d]!==void 0&&h++;return h===l}function s(o){let h=o.target;h.removeEventListener("dispose",s);let l=e.get(h);l!==void 0&&(e.delete(h),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function um(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let r;switch(n){case"WEBGL_depth_texture":r=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=i.getExtension(n)}return e[n]=r,r}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let r=t(n);return r===null&&Yi("THREE.WebGLRenderer: "+n+" extension not supported."),r}}}function dm(i,e,t,n){let r={},s=new WeakMap;function a(u){let f=u.target;f.index!==null&&e.remove(f.index);for(let g in f.attributes)e.remove(f.attributes[g]);f.removeEventListener("dispose",a),delete r[f.id];let p=s.get(f);p&&(e.remove(p),s.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(u,f){return r[f.id]===!0||(f.addEventListener("dispose",a),r[f.id]=!0,t.memory.geometries++),f}function h(u){let f=u.attributes;for(let p in f)e.update(f[p],i.ARRAY_BUFFER)}function l(u){let f=[],p=u.index,g=u.attributes.position,v=0;if(p!==null){let S=p.array;v=p.version;for(let M=0,_=S.length;M<_;M+=3){let T=S[M+0],C=S[M+1],D=S[M+2];f.push(T,C,C,D,D,T)}}else if(g!==void 0){let S=g.array;v=g.version;for(let M=0,_=S.length/3-1;M<_;M+=3){let T=M+0,C=M+1,D=M+2;f.push(T,C,C,D,D,T)}}else return;let m=new(ll(f)?Fr:Dr)(f,1);m.version=v;let c=s.get(u);c&&e.remove(c),s.set(u,m)}function d(u){let f=s.get(u);if(f){let p=u.index;p!==null&&f.version<p.version&&l(u)}else l(u);return s.get(u)}return{get:o,update:h,getWireframeAttribute:d}}function fm(i,e,t){let n;function r(f){n=f}let s,a;function o(f){s=f.type,a=f.bytesPerElement}function h(f,p){i.drawElements(n,p,s,f*a),t.update(p,n,1)}function l(f,p,g){g!==0&&(i.drawElementsInstanced(n,p,s,f*a,g),t.update(p,n,g))}function d(f,p,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,s,f,0,g);let m=0;for(let c=0;c<g;c++)m+=p[c];t.update(m,n,1)}function u(f,p,g,v){if(g===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let c=0;c<f.length;c++)l(f[c]/a,p[c],v[c]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,s,f,0,v,0,g);let c=0;for(let S=0;S<g;S++)c+=p[S]*v[S];t.update(c,n,1)}}this.setMode=r,this.setIndex=o,this.render=h,this.renderInstances=l,this.renderMultiDraw=d,this.renderMultiDrawInstances=u}function pm(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(s/3);break;case i.LINES:t.lines+=o*(s/2);break;case i.LINE_STRIP:t.lines+=o*(s-1);break;case i.LINE_LOOP:t.lines+=o*s;break;case i.POINTS:t.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:n}}function mm(i,e,t){let n=new WeakMap,r=new rt;function s(a,o,h){let l=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=d!==void 0?d.length:0,f=n.get(o);if(f===void 0||f.count!==u){let E=function(){D.dispose(),n.delete(o),o.removeEventListener("dispose",E)};f!==void 0&&f.texture.dispose();let p=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],S=o.morphAttributes.color||[],M=0;p===!0&&(M=1),g===!0&&(M=2),v===!0&&(M=3);let _=o.attributes.position.count*M,T=1;_>e.maxTextureSize&&(T=Math.ceil(_/e.maxTextureSize),_=e.maxTextureSize);let C=new Float32Array(_*T*4*u),D=new Pr(C,_,T,u);D.type=un,D.needsUpdate=!0;let I=M*4;for(let x=0;x<u;x++){let P=m[x],N=c[x],q=S[x],Y=_*T*4*x;for(let $=0;$<P.count;$++){let j=$*I;p===!0&&(r.fromBufferAttribute(P,$),C[Y+j+0]=r.x,C[Y+j+1]=r.y,C[Y+j+2]=r.z,C[Y+j+3]=0),g===!0&&(r.fromBufferAttribute(N,$),C[Y+j+4]=r.x,C[Y+j+5]=r.y,C[Y+j+6]=r.z,C[Y+j+7]=0),v===!0&&(r.fromBufferAttribute(q,$),C[Y+j+8]=r.x,C[Y+j+9]=r.y,C[Y+j+10]=r.z,C[Y+j+11]=q.itemSize===4?r.w:1)}}f={count:u,texture:D,size:new Fe(_,T)},n.set(o,f),o.addEventListener("dispose",E)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)h.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let p=0;for(let v=0;v<l.length;v++)p+=l[v];let g=o.morphTargetsRelative?1:1-p;h.getUniforms().setValue(i,"morphTargetBaseInfluence",g),h.getUniforms().setValue(i,"morphTargetInfluences",l)}h.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),h.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:s}}function gm(i,e,t,n){let r=new WeakMap;function s(h){let l=n.render.frame,d=h.geometry,u=e.get(h,d);if(r.get(u)!==l&&(e.update(u),r.set(u,l)),h.isInstancedMesh&&(h.hasEventListener("dispose",o)===!1&&h.addEventListener("dispose",o),r.get(h)!==l&&(t.update(h.instanceMatrix,i.ARRAY_BUFFER),h.instanceColor!==null&&t.update(h.instanceColor,i.ARRAY_BUFFER),r.set(h,l))),h.isSkinnedMesh){let f=h.skeleton;r.get(f)!==l&&(f.update(),r.set(f,l))}return u}function a(){r=new WeakMap}function o(h){let l=h.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:s,dispose:a}}var Rh=new Tt,dh=new _i(1,1),Dh=new Pr,Fh=new Gs,Bh=new Lr,fh=[],ph=[],mh=new Float32Array(16),gh=new Float32Array(9),bh=new Float32Array(4);function cr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let r=e*t,s=fh[r];if(s===void 0&&(s=new Float32Array(r),fh[r]=s),e!==0){n.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(s,o)}return s}function vt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function _t(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Qa(i,e){let t=ph[e];t===void 0&&(t=new Int32Array(e),ph[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function bm(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function vm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vt(t,e))return;i.uniform2fv(this.addr,e),_t(t,e)}}function _m(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(vt(t,e))return;i.uniform3fv(this.addr,e),_t(t,e)}}function ym(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vt(t,e))return;i.uniform4fv(this.addr,e),_t(t,e)}}function xm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(vt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),_t(t,e)}else{if(vt(t,n))return;bh.set(n),i.uniformMatrix2fv(this.addr,!1,bh),_t(t,n)}}function Mm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(vt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),_t(t,e)}else{if(vt(t,n))return;gh.set(n),i.uniformMatrix3fv(this.addr,!1,gh),_t(t,n)}}function Sm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(vt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),_t(t,e)}else{if(vt(t,n))return;mh.set(n),i.uniformMatrix4fv(this.addr,!1,mh),_t(t,n)}}function Em(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Am(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vt(t,e))return;i.uniform2iv(this.addr,e),_t(t,e)}}function wm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(vt(t,e))return;i.uniform3iv(this.addr,e),_t(t,e)}}function Tm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vt(t,e))return;i.uniform4iv(this.addr,e),_t(t,e)}}function Cm(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Pm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vt(t,e))return;i.uniform2uiv(this.addr,e),_t(t,e)}}function Rm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(vt(t,e))return;i.uniform3uiv(this.addr,e),_t(t,e)}}function Dm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vt(t,e))return;i.uniform4uiv(this.addr,e),_t(t,e)}}function Fm(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s;this.type===i.SAMPLER_2D_SHADOW?(dh.compareFunction=sl,s=dh):s=Rh,t.setTexture2D(e||s,r)}function Bm(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture3D(e||Fh,r)}function Lm(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTextureCube(e||Bh,r)}function Im(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture2DArray(e||Dh,r)}function km(i){switch(i){case 5126:return bm;case 35664:return vm;case 35665:return _m;case 35666:return ym;case 35674:return xm;case 35675:return Mm;case 35676:return Sm;case 5124:case 35670:return Em;case 35667:case 35671:return Am;case 35668:case 35672:return wm;case 35669:case 35673:return Tm;case 5125:return Cm;case 36294:return Pm;case 36295:return Rm;case 36296:return Dm;case 35678:case 36198:case 36298:case 36306:case 35682:return Fm;case 35679:case 36299:case 36307:return Bm;case 35680:case 36300:case 36308:case 36293:return Lm;case 36289:case 36303:case 36311:case 36292:return Im}}function Um(i,e){i.uniform1fv(this.addr,e)}function Om(i,e){let t=cr(e,this.size,2);i.uniform2fv(this.addr,t)}function Nm(i,e){let t=cr(e,this.size,3);i.uniform3fv(this.addr,t)}function Gm(i,e){let t=cr(e,this.size,4);i.uniform4fv(this.addr,t)}function zm(i,e){let t=cr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Vm(i,e){let t=cr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Hm(i,e){let t=cr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Wm(i,e){i.uniform1iv(this.addr,e)}function qm(i,e){i.uniform2iv(this.addr,e)}function Xm(i,e){i.uniform3iv(this.addr,e)}function jm(i,e){i.uniform4iv(this.addr,e)}function Ym(i,e){i.uniform1uiv(this.addr,e)}function Km(i,e){i.uniform2uiv(this.addr,e)}function Jm(i,e){i.uniform3uiv(this.addr,e)}function Zm(i,e){i.uniform4uiv(this.addr,e)}function $m(i,e,t){let n=this.cache,r=e.length,s=Qa(t,r);vt(n,s)||(i.uniform1iv(this.addr,s),_t(n,s));for(let a=0;a!==r;++a)t.setTexture2D(e[a]||Rh,s[a])}function Qm(i,e,t){let n=this.cache,r=e.length,s=Qa(t,r);vt(n,s)||(i.uniform1iv(this.addr,s),_t(n,s));for(let a=0;a!==r;++a)t.setTexture3D(e[a]||Fh,s[a])}function eg(i,e,t){let n=this.cache,r=e.length,s=Qa(t,r);vt(n,s)||(i.uniform1iv(this.addr,s),_t(n,s));for(let a=0;a!==r;++a)t.setTextureCube(e[a]||Bh,s[a])}function tg(i,e,t){let n=this.cache,r=e.length,s=Qa(t,r);vt(n,s)||(i.uniform1iv(this.addr,s),_t(n,s));for(let a=0;a!==r;++a)t.setTexture2DArray(e[a]||Dh,s[a])}function ng(i){switch(i){case 5126:return Um;case 35664:return Om;case 35665:return Nm;case 35666:return Gm;case 35674:return zm;case 35675:return Vm;case 35676:return Hm;case 5124:case 35670:return Wm;case 35667:case 35671:return qm;case 35668:case 35672:return Xm;case 35669:case 35673:return jm;case 5125:return Ym;case 36294:return Km;case 36295:return Jm;case 36296:return Zm;case 35678:case 36198:case 36298:case 36306:case 35682:return $m;case 35679:case 36299:case 36307:return Qm;case 35680:case 36300:case 36308:case 36293:return eg;case 36289:case 36303:case 36311:case 36292:return tg}}var _l=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=km(t.type)}},yl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ng(t.type)}},xl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let s=0,a=r.length;s!==a;++s){let o=r[s];o.setValue(e,t[o.id],n)}}},vl=/(\w+)(\])?(\[|\.)?/g;function vh(i,e){i.seq.push(e),i.map[e.id]=e}function ig(i,e,t){let n=i.name,r=n.length;for(vl.lastIndex=0;;){let s=vl.exec(n),a=vl.lastIndex,o=s[1],h=s[2]==="]",l=s[3];if(h&&(o=o|0),l===void 0||l==="["&&a+2===r){vh(t,l===void 0?new _l(o,i,e):new yl(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new xl(o),vh(t,u)),t=u}}}var or=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let s=e.getActiveUniform(t,r),a=e.getUniformLocation(t,s.name);ig(s,a,this)}}setValue(e,t,n,r){let s=this.map[t];s!==void 0&&s.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let s=0,a=t.length;s!==a;++s){let o=t[s],h=n[o.id];h.needsUpdate!==!1&&o.setValue(e,h.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,s=e.length;r!==s;++r){let a=e[r];a.id in t&&n.push(a)}return n}};function _h(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var rg=37297,sg=0;function ag(i,e){let t=i.split(`
`),n=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=r;a<s;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var yh=new We;function og(i){Qe._getMatrix(yh,Qe.workingColorSpace,i);let e=`mat3( ${yh.elements.map(t=>t.toFixed(4))} )`;switch(Qe.getTransfer(i)){case wr:return[e,"LinearTransferOETF"];case st:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function xh(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=(i.getShaderInfoLog(e)||"").trim();if(n&&s==="")return"";let a=/ERROR: 0:(\d+)/.exec(s);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+s+`

`+ag(i.getShaderSource(e),o)}else return s}function lg(i,e){let t=og(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function cg(i,e){let t;switch(e){case Nc:t="Linear";break;case Gc:t="Reinhard";break;case zc:t="Cineon";break;case ca:t="ACESFilmic";break;case Hc:t="AgX";break;case Wc:t="Neutral";break;case Vc:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Za=new L;function hg(){Qe.getLuminanceCoefficients(Za);let i=Za.x.toFixed(4),e=Za.y.toFixed(4),t=Za.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ug(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ns).join(`
`)}function dg(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function fg(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let r=0;r<n;r++){let s=i.getActiveAttrib(e,r),a=s.name,o=1;s.type===i.FLOAT_MAT2&&(o=2),s.type===i.FLOAT_MAT3&&(o=3),s.type===i.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function ns(i){return i!==""}function Mh(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Sh(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var pg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ml(i){return i.replace(pg,gg)}var mg=new Map;function gg(i,e){let t=je[e];if(t===void 0){let n=mg.get(e);if(n!==void 0)t=je[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Ml(t)}var bg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Eh(i){return i.replace(bg,vg)}function vg(i,e,t,n){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Ah(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function _g(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===jr?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Mc?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===yn&&(e="SHADOWMAP_TYPE_VSM"),e}function yg(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ei:case Ai:e="ENVMAP_TYPE_CUBE";break;case Jr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function xg(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Ai:e="ENVMAP_MODE_REFRACTION";break}return e}function Mg(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Jo:e="ENVMAP_BLENDING_MULTIPLY";break;case Uc:e="ENVMAP_BLENDING_MIX";break;case Oc:e="ENVMAP_BLENDING_ADD";break}return e}function Sg(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Eg(i,e,t,n){let r=i.getContext(),s=t.defines,a=t.vertexShader,o=t.fragmentShader,h=_g(t),l=yg(t),d=xg(t),u=Mg(t),f=Sg(t),p=ug(t),g=dg(s),v=r.createProgram(),m,c,S=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(ns).join(`
`),m.length>0&&(m+=`
`),c=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(ns).join(`
`),c.length>0&&(c+=`
`)):(m=[Ah(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+h:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ns).join(`
`),c=[Ah(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+d:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+h:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==In?"#define TONE_MAPPING":"",t.toneMapping!==In?je.tonemapping_pars_fragment:"",t.toneMapping!==In?cg("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",je.colorspace_pars_fragment,lg("linearToOutputTexel",t.outputColorSpace),hg(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ns).join(`
`)),a=Ml(a),a=Mh(a,t),a=Sh(a,t),o=Ml(o),o=Mh(o,t),o=Sh(o,t),a=Eh(a),o=Eh(o),t.isRawShaderMaterial!==!0&&(S=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,c=["#define varying in",t.glslVersion===al?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===al?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+c);let M=S+m+a,_=S+c+o,T=_h(r,r.VERTEX_SHADER,M),C=_h(r,r.FRAGMENT_SHADER,_);r.attachShader(v,T),r.attachShader(v,C),t.index0AttributeName!==void 0?r.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&r.bindAttribLocation(v,0,"position"),r.linkProgram(v);function D(P){if(i.debug.checkShaderErrors){let N=r.getProgramInfoLog(v)||"",q=r.getShaderInfoLog(T)||"",Y=r.getShaderInfoLog(C)||"",$=N.trim(),j=q.trim(),ae=Y.trim(),H=!0,se=!0;if(r.getProgramParameter(v,r.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(r,v,T,C);else{let fe=xh(r,T,"vertex"),xe=xh(r,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(v,r.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+$+`
`+fe+`
`+xe)}else $!==""?console.warn("THREE.WebGLProgram: Program Info Log:",$):(j===""||ae==="")&&(se=!1);se&&(P.diagnostics={runnable:H,programLog:$,vertexShader:{log:j,prefix:m},fragmentShader:{log:ae,prefix:c}})}r.deleteShader(T),r.deleteShader(C),I=new or(r,v),E=fg(r,v)}let I;this.getUniforms=function(){return I===void 0&&D(this),I};let E;this.getAttributes=function(){return E===void 0&&D(this),E};let x=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=r.getProgramParameter(v,rg)),x},this.destroy=function(){n.releaseStatesOfProgram(this),r.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=sg++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=T,this.fragmentShader=C,this}var Ag=0,Sl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),s=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new El(e),t.set(e,n)),n}},El=class{constructor(e){this.id=Ag++,this.code=e,this.usedTimes=0}};function wg(i,e,t,n,r,s,a){let o=new Rr,h=new Sl,l=new Set,d=[],u=r.logarithmicDepthBuffer,f=r.vertexTextures,p=r.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(E){return l.add(E),E===0?"uv":`uv${E}`}function m(E,x,P,N,q){let Y=N.fog,$=q.geometry,j=E.isMeshStandardMaterial?N.environment:null,ae=(E.isMeshStandardMaterial?t:e).get(E.envMap||j),H=ae&&ae.mapping===Jr?ae.image.height:null,se=g[E.type];E.precision!==null&&(p=r.getMaxPrecision(E.precision),p!==E.precision&&console.warn("THREE.WebGLProgram.getParameters:",E.precision,"not supported, using",p,"instead."));let fe=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,xe=fe!==void 0?fe.length:0,Le=0;$.morphAttributes.position!==void 0&&(Le=1),$.morphAttributes.normal!==void 0&&(Le=2),$.morphAttributes.color!==void 0&&(Le=3);let qe,Ke,ze,Z;if(se){let Je=Sn[se];qe=Je.vertexShader,Ke=Je.fragmentShader}else qe=E.vertexShader,Ke=E.fragmentShader,h.update(E),ze=h.getVertexShaderID(E),Z=h.getFragmentShaderID(E);let ee=i.getRenderTarget(),me=i.state.buffers.depth.getReversed(),ye=q.isInstancedMesh===!0,Me=q.isBatchedMesh===!0,Ve=!!E.map,lt=!!E.matcap,R=!!ae,et=!!E.aoMap,Be=!!E.lightMap,De=!!E.bumpMap,Ae=!!E.normalMap,it=!!E.displacementMap,we=!!E.emissiveMap,Oe=!!E.metalnessMap,ht=!!E.roughnessMap,ot=E.anisotropy>0,w=E.clearcoat>0,b=E.dispersion>0,G=E.iridescence>0,A=E.sheen>0,k=E.transmission>0,F=ot&&!!E.anisotropyMap,ne=w&&!!E.clearcoatMap,te=w&&!!E.clearcoatNormalMap,J=w&&!!E.clearcoatRoughnessMap,re=G&&!!E.iridescenceMap,V=G&&!!E.iridescenceThicknessMap,oe=A&&!!E.sheenColorMap,pe=A&&!!E.sheenRoughnessMap,_e=!!E.specularMap,le=!!E.specularColorMap,Pe=!!E.specularIntensityMap,B=k&&!!E.transmissionMap,ie=k&&!!E.thicknessMap,de=!!E.gradientMap,Se=!!E.alphaMap,ce=E.alphaTest>0,Q=!!E.alphaHash,Te=!!E.extensions,ke=In;E.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(ke=i.toneMapping);let He={shaderID:se,shaderType:E.type,shaderName:E.name,vertexShader:qe,fragmentShader:Ke,defines:E.defines,customVertexShaderID:ze,customFragmentShaderID:Z,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:p,batching:Me,batchingColor:Me&&q._colorsTexture!==null,instancing:ye,instancingColor:ye&&q.instanceColor!==null,instancingMorph:ye&&q.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:ee===null?i.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:bi,alphaToCoverage:!!E.alphaToCoverage,map:Ve,matcap:lt,envMap:R,envMapMode:R&&ae.mapping,envMapCubeUVHeight:H,aoMap:et,lightMap:Be,bumpMap:De,normalMap:Ae,displacementMap:f&&it,emissiveMap:we,normalMapObjectSpace:Ae&&E.normalMapType===Yc,normalMapTangentSpace:Ae&&E.normalMapType===Ya,metalnessMap:Oe,roughnessMap:ht,anisotropy:ot,anisotropyMap:F,clearcoat:w,clearcoatMap:ne,clearcoatNormalMap:te,clearcoatRoughnessMap:J,dispersion:b,iridescence:G,iridescenceMap:re,iridescenceThicknessMap:V,sheen:A,sheenColorMap:oe,sheenRoughnessMap:pe,specularMap:_e,specularColorMap:le,specularIntensityMap:Pe,transmission:k,transmissionMap:B,thicknessMap:ie,gradientMap:de,opaque:E.transparent===!1&&E.blending===mi&&E.alphaToCoverage===!1,alphaMap:Se,alphaTest:ce,alphaHash:Q,combine:E.combine,mapUv:Ve&&v(E.map.channel),aoMapUv:et&&v(E.aoMap.channel),lightMapUv:Be&&v(E.lightMap.channel),bumpMapUv:De&&v(E.bumpMap.channel),normalMapUv:Ae&&v(E.normalMap.channel),displacementMapUv:it&&v(E.displacementMap.channel),emissiveMapUv:we&&v(E.emissiveMap.channel),metalnessMapUv:Oe&&v(E.metalnessMap.channel),roughnessMapUv:ht&&v(E.roughnessMap.channel),anisotropyMapUv:F&&v(E.anisotropyMap.channel),clearcoatMapUv:ne&&v(E.clearcoatMap.channel),clearcoatNormalMapUv:te&&v(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:J&&v(E.clearcoatRoughnessMap.channel),iridescenceMapUv:re&&v(E.iridescenceMap.channel),iridescenceThicknessMapUv:V&&v(E.iridescenceThicknessMap.channel),sheenColorMapUv:oe&&v(E.sheenColorMap.channel),sheenRoughnessMapUv:pe&&v(E.sheenRoughnessMap.channel),specularMapUv:_e&&v(E.specularMap.channel),specularColorMapUv:le&&v(E.specularColorMap.channel),specularIntensityMapUv:Pe&&v(E.specularIntensityMap.channel),transmissionMapUv:B&&v(E.transmissionMap.channel),thicknessMapUv:ie&&v(E.thicknessMap.channel),alphaMapUv:Se&&v(E.alphaMap.channel),vertexTangents:!!$.attributes.tangent&&(Ae||ot),vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,pointsUvs:q.isPoints===!0&&!!$.attributes.uv&&(Ve||Se),fog:!!Y,useFog:E.fog===!0,fogExp2:!!Y&&Y.isFogExp2,flatShading:E.flatShading===!0&&E.wireframe===!1,sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:me,skinning:q.isSkinnedMesh===!0,morphTargets:$.morphAttributes.position!==void 0,morphNormals:$.morphAttributes.normal!==void 0,morphColors:$.morphAttributes.color!==void 0,morphTargetsCount:xe,morphTextureStride:Le,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:E.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:ke,decodeVideoTexture:Ve&&E.map.isVideoTexture===!0&&Qe.getTransfer(E.map.colorSpace)===st,decodeVideoTextureEmissive:we&&E.emissiveMap.isVideoTexture===!0&&Qe.getTransfer(E.emissiveMap.colorSpace)===st,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===xn,flipSided:E.side===Ut,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:Te&&E.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Te&&E.extensions.multiDraw===!0||Me)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return He.vertexUv1s=l.has(1),He.vertexUv2s=l.has(2),He.vertexUv3s=l.has(3),l.clear(),He}function c(E){let x=[];if(E.shaderID?x.push(E.shaderID):(x.push(E.customVertexShaderID),x.push(E.customFragmentShaderID)),E.defines!==void 0)for(let P in E.defines)x.push(P),x.push(E.defines[P]);return E.isRawShaderMaterial===!1&&(S(x,E),M(x,E),x.push(i.outputColorSpace)),x.push(E.customProgramCacheKey),x.join()}function S(E,x){E.push(x.precision),E.push(x.outputColorSpace),E.push(x.envMapMode),E.push(x.envMapCubeUVHeight),E.push(x.mapUv),E.push(x.alphaMapUv),E.push(x.lightMapUv),E.push(x.aoMapUv),E.push(x.bumpMapUv),E.push(x.normalMapUv),E.push(x.displacementMapUv),E.push(x.emissiveMapUv),E.push(x.metalnessMapUv),E.push(x.roughnessMapUv),E.push(x.anisotropyMapUv),E.push(x.clearcoatMapUv),E.push(x.clearcoatNormalMapUv),E.push(x.clearcoatRoughnessMapUv),E.push(x.iridescenceMapUv),E.push(x.iridescenceThicknessMapUv),E.push(x.sheenColorMapUv),E.push(x.sheenRoughnessMapUv),E.push(x.specularMapUv),E.push(x.specularColorMapUv),E.push(x.specularIntensityMapUv),E.push(x.transmissionMapUv),E.push(x.thicknessMapUv),E.push(x.combine),E.push(x.fogExp2),E.push(x.sizeAttenuation),E.push(x.morphTargetsCount),E.push(x.morphAttributeCount),E.push(x.numDirLights),E.push(x.numPointLights),E.push(x.numSpotLights),E.push(x.numSpotLightMaps),E.push(x.numHemiLights),E.push(x.numRectAreaLights),E.push(x.numDirLightShadows),E.push(x.numPointLightShadows),E.push(x.numSpotLightShadows),E.push(x.numSpotLightShadowsWithMaps),E.push(x.numLightProbes),E.push(x.shadowMapType),E.push(x.toneMapping),E.push(x.numClippingPlanes),E.push(x.numClipIntersection),E.push(x.depthPacking)}function M(E,x){o.disableAll(),x.supportsVertexTextures&&o.enable(0),x.instancing&&o.enable(1),x.instancingColor&&o.enable(2),x.instancingMorph&&o.enable(3),x.matcap&&o.enable(4),x.envMap&&o.enable(5),x.normalMapObjectSpace&&o.enable(6),x.normalMapTangentSpace&&o.enable(7),x.clearcoat&&o.enable(8),x.iridescence&&o.enable(9),x.alphaTest&&o.enable(10),x.vertexColors&&o.enable(11),x.vertexAlphas&&o.enable(12),x.vertexUv1s&&o.enable(13),x.vertexUv2s&&o.enable(14),x.vertexUv3s&&o.enable(15),x.vertexTangents&&o.enable(16),x.anisotropy&&o.enable(17),x.alphaHash&&o.enable(18),x.batching&&o.enable(19),x.dispersion&&o.enable(20),x.batchingColor&&o.enable(21),x.gradientMap&&o.enable(22),E.push(o.mask),o.disableAll(),x.fog&&o.enable(0),x.useFog&&o.enable(1),x.flatShading&&o.enable(2),x.logarithmicDepthBuffer&&o.enable(3),x.reversedDepthBuffer&&o.enable(4),x.skinning&&o.enable(5),x.morphTargets&&o.enable(6),x.morphNormals&&o.enable(7),x.morphColors&&o.enable(8),x.premultipliedAlpha&&o.enable(9),x.shadowMapEnabled&&o.enable(10),x.doubleSided&&o.enable(11),x.flipSided&&o.enable(12),x.useDepthPacking&&o.enable(13),x.dithering&&o.enable(14),x.transmission&&o.enable(15),x.sheen&&o.enable(16),x.opaque&&o.enable(17),x.pointsUvs&&o.enable(18),x.decodeVideoTexture&&o.enable(19),x.decodeVideoTextureEmissive&&o.enable(20),x.alphaToCoverage&&o.enable(21),E.push(o.mask)}function _(E){let x=g[E.type],P;if(x){let N=Sn[x];P=si.clone(N.uniforms)}else P=E.uniforms;return P}function T(E,x){let P;for(let N=0,q=d.length;N<q;N++){let Y=d[N];if(Y.cacheKey===x){P=Y,++P.usedTimes;break}}return P===void 0&&(P=new Eg(i,x,E,s),d.push(P)),P}function C(E){if(--E.usedTimes===0){let x=d.indexOf(E);d[x]=d[d.length-1],d.pop(),E.destroy()}}function D(E){h.remove(E)}function I(){h.dispose()}return{getParameters:m,getProgramCacheKey:c,getUniforms:_,acquireProgram:T,releaseProgram:C,releaseShaderCache:D,programs:d,dispose:I}}function Tg(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function r(a,o,h){i.get(a)[o]=h}function s(){i=new WeakMap}return{has:e,get:t,remove:n,update:r,dispose:s}}function Cg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function wh(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Th(){let i=[],e=0,t=[],n=[],r=[];function s(){e=0,t.length=0,n.length=0,r.length=0}function a(u,f,p,g,v,m){let c=i[e];return c===void 0?(c={id:u.id,object:u,geometry:f,material:p,groupOrder:g,renderOrder:u.renderOrder,z:v,group:m},i[e]=c):(c.id=u.id,c.object=u,c.geometry=f,c.material=p,c.groupOrder=g,c.renderOrder=u.renderOrder,c.z=v,c.group=m),e++,c}function o(u,f,p,g,v,m){let c=a(u,f,p,g,v,m);p.transmission>0?n.push(c):p.transparent===!0?r.push(c):t.push(c)}function h(u,f,p,g,v,m){let c=a(u,f,p,g,v,m);p.transmission>0?n.unshift(c):p.transparent===!0?r.unshift(c):t.unshift(c)}function l(u,f){t.length>1&&t.sort(u||Cg),n.length>1&&n.sort(f||wh),r.length>1&&r.sort(f||wh)}function d(){for(let u=e,f=i.length;u<f;u++){let p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:r,init:s,push:o,unshift:h,finish:d,sort:l}}function Pg(){let i=new WeakMap;function e(n,r){let s=i.get(n),a;return s===void 0?(a=new Th,i.set(n,[a])):r>=s.length?(a=new Th,s.push(a)):a=s[r],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Rg(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new L,color:new Ge};break;case"SpotLight":t={position:new L,direction:new L,color:new Ge,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new L,color:new Ge,distance:0,decay:0};break;case"HemisphereLight":t={direction:new L,skyColor:new Ge,groundColor:new Ge};break;case"RectAreaLight":t={color:new Ge,position:new L,halfWidth:new L,halfHeight:new L};break}return i[e.id]=t,t}}}function Dg(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Fg=0;function Bg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Lg(i){let e=new Rg,t=Dg(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new L);let r=new L,s=new tt,a=new tt;function o(l){let d=0,u=0,f=0;for(let E=0;E<9;E++)n.probe[E].set(0,0,0);let p=0,g=0,v=0,m=0,c=0,S=0,M=0,_=0,T=0,C=0,D=0;l.sort(Bg);for(let E=0,x=l.length;E<x;E++){let P=l[E],N=P.color,q=P.intensity,Y=P.distance,$=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)d+=N.r*q,u+=N.g*q,f+=N.b*q;else if(P.isLightProbe){for(let j=0;j<9;j++)n.probe[j].addScaledVector(P.sh.coefficients[j],q);D++}else if(P.isDirectionalLight){let j=e.get(P);if(j.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let ae=P.shadow,H=t.get(P);H.shadowIntensity=ae.intensity,H.shadowBias=ae.bias,H.shadowNormalBias=ae.normalBias,H.shadowRadius=ae.radius,H.shadowMapSize=ae.mapSize,n.directionalShadow[p]=H,n.directionalShadowMap[p]=$,n.directionalShadowMatrix[p]=P.shadow.matrix,S++}n.directional[p]=j,p++}else if(P.isSpotLight){let j=e.get(P);j.position.setFromMatrixPosition(P.matrixWorld),j.color.copy(N).multiplyScalar(q),j.distance=Y,j.coneCos=Math.cos(P.angle),j.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),j.decay=P.decay,n.spot[v]=j;let ae=P.shadow;if(P.map&&(n.spotLightMap[T]=P.map,T++,ae.updateMatrices(P),P.castShadow&&C++),n.spotLightMatrix[v]=ae.matrix,P.castShadow){let H=t.get(P);H.shadowIntensity=ae.intensity,H.shadowBias=ae.bias,H.shadowNormalBias=ae.normalBias,H.shadowRadius=ae.radius,H.shadowMapSize=ae.mapSize,n.spotShadow[v]=H,n.spotShadowMap[v]=$,_++}v++}else if(P.isRectAreaLight){let j=e.get(P);j.color.copy(N).multiplyScalar(q),j.halfWidth.set(P.width*.5,0,0),j.halfHeight.set(0,P.height*.5,0),n.rectArea[m]=j,m++}else if(P.isPointLight){let j=e.get(P);if(j.color.copy(P.color).multiplyScalar(P.intensity),j.distance=P.distance,j.decay=P.decay,P.castShadow){let ae=P.shadow,H=t.get(P);H.shadowIntensity=ae.intensity,H.shadowBias=ae.bias,H.shadowNormalBias=ae.normalBias,H.shadowRadius=ae.radius,H.shadowMapSize=ae.mapSize,H.shadowCameraNear=ae.camera.near,H.shadowCameraFar=ae.camera.far,n.pointShadow[g]=H,n.pointShadowMap[g]=$,n.pointShadowMatrix[g]=P.shadow.matrix,M++}n.point[g]=j,g++}else if(P.isHemisphereLight){let j=e.get(P);j.skyColor.copy(P.color).multiplyScalar(q),j.groundColor.copy(P.groundColor).multiplyScalar(q),n.hemi[c]=j,c++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ve.LTC_FLOAT_1,n.rectAreaLTC2=ve.LTC_FLOAT_2):(n.rectAreaLTC1=ve.LTC_HALF_1,n.rectAreaLTC2=ve.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=u,n.ambient[2]=f;let I=n.hash;(I.directionalLength!==p||I.pointLength!==g||I.spotLength!==v||I.rectAreaLength!==m||I.hemiLength!==c||I.numDirectionalShadows!==S||I.numPointShadows!==M||I.numSpotShadows!==_||I.numSpotMaps!==T||I.numLightProbes!==D)&&(n.directional.length=p,n.spot.length=v,n.rectArea.length=m,n.point.length=g,n.hemi.length=c,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=S,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=_+T-C,n.spotLightMap.length=T,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=D,I.directionalLength=p,I.pointLength=g,I.spotLength=v,I.rectAreaLength=m,I.hemiLength=c,I.numDirectionalShadows=S,I.numPointShadows=M,I.numSpotShadows=_,I.numSpotMaps=T,I.numLightProbes=D,n.version=Fg++)}function h(l,d){let u=0,f=0,p=0,g=0,v=0,m=d.matrixWorldInverse;for(let c=0,S=l.length;c<S;c++){let M=l[c];if(M.isDirectionalLight){let _=n.directional[u];_.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),_.direction.sub(r),_.direction.transformDirection(m),u++}else if(M.isSpotLight){let _=n.spot[p];_.position.setFromMatrixPosition(M.matrixWorld),_.position.applyMatrix4(m),_.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),_.direction.sub(r),_.direction.transformDirection(m),p++}else if(M.isRectAreaLight){let _=n.rectArea[g];_.position.setFromMatrixPosition(M.matrixWorld),_.position.applyMatrix4(m),a.identity(),s.copy(M.matrixWorld),s.premultiply(m),a.extractRotation(s),_.halfWidth.set(M.width*.5,0,0),_.halfHeight.set(0,M.height*.5,0),_.halfWidth.applyMatrix4(a),_.halfHeight.applyMatrix4(a),g++}else if(M.isPointLight){let _=n.point[f];_.position.setFromMatrixPosition(M.matrixWorld),_.position.applyMatrix4(m),f++}else if(M.isHemisphereLight){let _=n.hemi[v];_.direction.setFromMatrixPosition(M.matrixWorld),_.direction.transformDirection(m),v++}}}return{setup:o,setupView:h,state:n}}function Ch(i){let e=new Lg(i),t=[],n=[];function r(d){l.camera=d,t.length=0,n.length=0}function s(d){t.push(d)}function a(d){n.push(d)}function o(){e.setup(t)}function h(d){e.setupView(t,d)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:r,state:l,setupLights:o,setupLightsView:h,pushLight:s,pushShadow:a}}function Ig(i){let e=new WeakMap;function t(r,s=0){let a=e.get(r),o;return a===void 0?(o=new Ch(i),e.set(r,[o])):s>=a.length?(o=new Ch(i),a.push(o)):o=a[s],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var kg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ug=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Og(i,e,t){let n=new er,r=new Fe,s=new Fe,a=new rt,o=new Hs({depthPacking:jc}),h=new Ws,l={},d=t.maxTextureSize,u={[Fn]:Ut,[Ut]:Fn,[xn]:xn},f=new Ct({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Fe},radius:{value:4}},vertexShader:kg,fragmentShader:Ug}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let g=new jt;g.setAttribute("position",new pt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new dt(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=jr;let c=this.type;this.render=function(C,D,I){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||C.length===0)return;let E=i.getRenderTarget(),x=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),N=i.state;N.setBlending(wt),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let q=c!==yn&&this.type===yn,Y=c===yn&&this.type!==yn;for(let $=0,j=C.length;$<j;$++){let ae=C[$],H=ae.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",ae,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;r.copy(H.mapSize);let se=H.getFrameExtents();if(r.multiply(se),s.copy(H.mapSize),(r.x>d||r.y>d)&&(r.x>d&&(s.x=Math.floor(d/se.x),r.x=s.x*se.x,H.mapSize.x=s.x),r.y>d&&(s.y=Math.floor(d/se.y),r.y=s.y*se.y,H.mapSize.y=s.y)),H.map===null||q===!0||Y===!0){let xe=this.type!==yn?{minFilter:bt,magFilter:bt}:{};H.map!==null&&H.map.dispose(),H.map=new kt(r.x,r.y,xe),H.map.texture.name=ae.name+".shadowMap",H.camera.updateProjectionMatrix()}i.setRenderTarget(H.map),i.clear();let fe=H.getViewportCount();for(let xe=0;xe<fe;xe++){let Le=H.getViewport(xe);a.set(s.x*Le.x,s.y*Le.y,s.x*Le.z,s.y*Le.w),N.viewport(a),H.updateMatrices(ae,xe),n=H.getFrustum(),_(D,I,H.camera,ae,this.type)}H.isPointLightShadow!==!0&&this.type===yn&&S(H,I),H.needsUpdate=!1}c=this.type,m.needsUpdate=!1,i.setRenderTarget(E,x,P)};function S(C,D){let I=e.update(v);f.defines.VSM_SAMPLES!==C.blurSamples&&(f.defines.VSM_SAMPLES=C.blurSamples,p.defines.VSM_SAMPLES=C.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new kt(r.x,r.y)),f.uniforms.shadow_pass.value=C.map.texture,f.uniforms.resolution.value=C.mapSize,f.uniforms.radius.value=C.radius,i.setRenderTarget(C.mapPass),i.clear(),i.renderBufferDirect(D,null,I,f,v,null),p.uniforms.shadow_pass.value=C.mapPass.texture,p.uniforms.resolution.value=C.mapSize,p.uniforms.radius.value=C.radius,i.setRenderTarget(C.map),i.clear(),i.renderBufferDirect(D,null,I,p,v,null)}function M(C,D,I,E){let x=null,P=I.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(P!==void 0)x=P;else if(x=I.isPointLight===!0?h:o,i.localClippingEnabled&&D.clipShadows===!0&&Array.isArray(D.clippingPlanes)&&D.clippingPlanes.length!==0||D.displacementMap&&D.displacementScale!==0||D.alphaMap&&D.alphaTest>0||D.map&&D.alphaTest>0||D.alphaToCoverage===!0){let N=x.uuid,q=D.uuid,Y=l[N];Y===void 0&&(Y={},l[N]=Y);let $=Y[q];$===void 0&&($=x.clone(),Y[q]=$,D.addEventListener("dispose",T)),x=$}if(x.visible=D.visible,x.wireframe=D.wireframe,E===yn?x.side=D.shadowSide!==null?D.shadowSide:D.side:x.side=D.shadowSide!==null?D.shadowSide:u[D.side],x.alphaMap=D.alphaMap,x.alphaTest=D.alphaToCoverage===!0?.5:D.alphaTest,x.map=D.map,x.clipShadows=D.clipShadows,x.clippingPlanes=D.clippingPlanes,x.clipIntersection=D.clipIntersection,x.displacementMap=D.displacementMap,x.displacementScale=D.displacementScale,x.displacementBias=D.displacementBias,x.wireframeLinewidth=D.wireframeLinewidth,x.linewidth=D.linewidth,I.isPointLight===!0&&x.isMeshDistanceMaterial===!0){let N=i.properties.get(x);N.light=I}return x}function _(C,D,I,E,x){if(C.visible===!1)return;if(C.layers.test(D.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&x===yn)&&(!C.frustumCulled||n.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,C.matrixWorld);let q=e.update(C),Y=C.material;if(Array.isArray(Y)){let $=q.groups;for(let j=0,ae=$.length;j<ae;j++){let H=$[j],se=Y[H.materialIndex];if(se&&se.visible){let fe=M(C,se,E,x);C.onBeforeShadow(i,C,D,I,q,fe,H),i.renderBufferDirect(I,null,q,fe,C,H),C.onAfterShadow(i,C,D,I,q,fe,H)}}}else if(Y.visible){let $=M(C,Y,E,x);C.onBeforeShadow(i,C,D,I,q,$,null),i.renderBufferDirect(I,null,q,$,C,null),C.onAfterShadow(i,C,D,I,q,$,null)}}let N=C.children;for(let q=0,Y=N.length;q<Y;q++)_(N[q],D,I,E,x)}function T(C){C.target.removeEventListener("dispose",T);for(let I in l){let E=l[I],x=C.target.uuid;x in E&&(E[x].dispose(),delete E[x])}}}var Ng={[na]:ia,[ra]:oa,[sa]:la,[gi]:aa,[ia]:na,[oa]:ra,[la]:sa,[aa]:gi};function Gg(i,e){function t(){let B=!1,ie=new rt,de=null,Se=new rt(0,0,0,0);return{setMask:function(ce){de!==ce&&!B&&(i.colorMask(ce,ce,ce,ce),de=ce)},setLocked:function(ce){B=ce},setClear:function(ce,Q,Te,ke,He){He===!0&&(ce*=ke,Q*=ke,Te*=ke),ie.set(ce,Q,Te,ke),Se.equals(ie)===!1&&(i.clearColor(ce,Q,Te,ke),Se.copy(ie))},reset:function(){B=!1,de=null,Se.set(-1,0,0,0)}}}function n(){let B=!1,ie=!1,de=null,Se=null,ce=null;return{setReversed:function(Q){if(ie!==Q){let Te=e.get("EXT_clip_control");Q?Te.clipControlEXT(Te.LOWER_LEFT_EXT,Te.ZERO_TO_ONE_EXT):Te.clipControlEXT(Te.LOWER_LEFT_EXT,Te.NEGATIVE_ONE_TO_ONE_EXT),ie=Q;let ke=ce;ce=null,this.setClear(ke)}},getReversed:function(){return ie},setTest:function(Q){Q?ee(i.DEPTH_TEST):me(i.DEPTH_TEST)},setMask:function(Q){de!==Q&&!B&&(i.depthMask(Q),de=Q)},setFunc:function(Q){if(ie&&(Q=Ng[Q]),Se!==Q){switch(Q){case na:i.depthFunc(i.NEVER);break;case ia:i.depthFunc(i.ALWAYS);break;case ra:i.depthFunc(i.LESS);break;case gi:i.depthFunc(i.LEQUAL);break;case sa:i.depthFunc(i.EQUAL);break;case aa:i.depthFunc(i.GEQUAL);break;case oa:i.depthFunc(i.GREATER);break;case la:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Se=Q}},setLocked:function(Q){B=Q},setClear:function(Q){ce!==Q&&(ie&&(Q=1-Q),i.clearDepth(Q),ce=Q)},reset:function(){B=!1,de=null,Se=null,ce=null,ie=!1}}}function r(){let B=!1,ie=null,de=null,Se=null,ce=null,Q=null,Te=null,ke=null,He=null;return{setTest:function(Je){B||(Je?ee(i.STENCIL_TEST):me(i.STENCIL_TEST))},setMask:function(Je){ie!==Je&&!B&&(i.stencilMask(Je),ie=Je)},setFunc:function(Je,Ot,xt){(de!==Je||Se!==Ot||ce!==xt)&&(i.stencilFunc(Je,Ot,xt),de=Je,Se=Ot,ce=xt)},setOp:function(Je,Ot,xt){(Q!==Je||Te!==Ot||ke!==xt)&&(i.stencilOp(Je,Ot,xt),Q=Je,Te=Ot,ke=xt)},setLocked:function(Je){B=Je},setClear:function(Je){He!==Je&&(i.clearStencil(Je),He=Je)},reset:function(){B=!1,ie=null,de=null,Se=null,ce=null,Q=null,Te=null,ke=null,He=null}}}let s=new t,a=new n,o=new r,h=new WeakMap,l=new WeakMap,d={},u={},f=new WeakMap,p=[],g=null,v=!1,m=null,c=null,S=null,M=null,_=null,T=null,C=null,D=new Ge(0,0,0),I=0,E=!1,x=null,P=null,N=null,q=null,Y=null,$=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),j=!1,ae=0,H=i.getParameter(i.VERSION);H.indexOf("WebGL")!==-1?(ae=parseFloat(/^WebGL (\d)/.exec(H)[1]),j=ae>=1):H.indexOf("OpenGL ES")!==-1&&(ae=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),j=ae>=2);let se=null,fe={},xe=i.getParameter(i.SCISSOR_BOX),Le=i.getParameter(i.VIEWPORT),qe=new rt().fromArray(xe),Ke=new rt().fromArray(Le);function ze(B,ie,de,Se){let ce=new Uint8Array(4),Q=i.createTexture();i.bindTexture(B,Q),i.texParameteri(B,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(B,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Te=0;Te<de;Te++)B===i.TEXTURE_3D||B===i.TEXTURE_2D_ARRAY?i.texImage3D(ie,0,i.RGBA,1,1,Se,0,i.RGBA,i.UNSIGNED_BYTE,ce):i.texImage2D(ie+Te,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ce);return Q}let Z={};Z[i.TEXTURE_2D]=ze(i.TEXTURE_2D,i.TEXTURE_2D,1),Z[i.TEXTURE_CUBE_MAP]=ze(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Z[i.TEXTURE_2D_ARRAY]=ze(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Z[i.TEXTURE_3D]=ze(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ee(i.DEPTH_TEST),a.setFunc(gi),De(!1),Ae(Xo),ee(i.CULL_FACE),et(wt);function ee(B){d[B]!==!0&&(i.enable(B),d[B]=!0)}function me(B){d[B]!==!1&&(i.disable(B),d[B]=!1)}function ye(B,ie){return u[B]!==ie?(i.bindFramebuffer(B,ie),u[B]=ie,B===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=ie),B===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=ie),!0):!1}function Me(B,ie){let de=p,Se=!1;if(B){de=f.get(ie),de===void 0&&(de=[],f.set(ie,de));let ce=B.textures;if(de.length!==ce.length||de[0]!==i.COLOR_ATTACHMENT0){for(let Q=0,Te=ce.length;Q<Te;Q++)de[Q]=i.COLOR_ATTACHMENT0+Q;de.length=ce.length,Se=!0}}else de[0]!==i.BACK&&(de[0]=i.BACK,Se=!0);Se&&i.drawBuffers(de)}function Ve(B){return g!==B?(i.useProgram(B),g=B,!0):!1}let lt={[Xt]:i.FUNC_ADD,[Sc]:i.FUNC_SUBTRACT,[Ec]:i.FUNC_REVERSE_SUBTRACT};lt[Ac]=i.MIN,lt[wc]=i.MAX;let R={[Si]:i.ZERO,[Tc]:i.ONE,[Cc]:i.SRC_COLOR,[Ls]:i.SRC_ALPHA,[Fc]:i.SRC_ALPHA_SATURATE,[Kr]:i.DST_COLOR,[Yr]:i.DST_ALPHA,[Pc]:i.ONE_MINUS_SRC_COLOR,[Is]:i.ONE_MINUS_SRC_ALPHA,[Dc]:i.ONE_MINUS_DST_COLOR,[Rc]:i.ONE_MINUS_DST_ALPHA,[Bc]:i.CONSTANT_COLOR,[Lc]:i.ONE_MINUS_CONSTANT_COLOR,[Ic]:i.CONSTANT_ALPHA,[kc]:i.ONE_MINUS_CONSTANT_ALPHA};function et(B,ie,de,Se,ce,Q,Te,ke,He,Je){if(B===wt){v===!0&&(me(i.BLEND),v=!1);return}if(v===!1&&(ee(i.BLEND),v=!0),B!==ta){if(B!==m||Je!==E){if((c!==Xt||_!==Xt)&&(i.blendEquation(i.FUNC_ADD),c=Xt,_=Xt),Je)switch(B){case mi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case jo:i.blendFunc(i.ONE,i.ONE);break;case Yo:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ko:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}else switch(B){case mi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case jo:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Yo:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ko:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}S=null,M=null,T=null,C=null,D.set(0,0,0),I=0,m=B,E=Je}return}ce=ce||ie,Q=Q||de,Te=Te||Se,(ie!==c||ce!==_)&&(i.blendEquationSeparate(lt[ie],lt[ce]),c=ie,_=ce),(de!==S||Se!==M||Q!==T||Te!==C)&&(i.blendFuncSeparate(R[de],R[Se],R[Q],R[Te]),S=de,M=Se,T=Q,C=Te),(ke.equals(D)===!1||He!==I)&&(i.blendColor(ke.r,ke.g,ke.b,He),D.copy(ke),I=He),m=B,E=!1}function Be(B,ie){B.side===xn?me(i.CULL_FACE):ee(i.CULL_FACE);let de=B.side===Ut;ie&&(de=!de),De(de),B.blending===mi&&B.transparent===!1?et(wt):et(B.blending,B.blendEquation,B.blendSrc,B.blendDst,B.blendEquationAlpha,B.blendSrcAlpha,B.blendDstAlpha,B.blendColor,B.blendAlpha,B.premultipliedAlpha),a.setFunc(B.depthFunc),a.setTest(B.depthTest),a.setMask(B.depthWrite),s.setMask(B.colorWrite);let Se=B.stencilWrite;o.setTest(Se),Se&&(o.setMask(B.stencilWriteMask),o.setFunc(B.stencilFunc,B.stencilRef,B.stencilFuncMask),o.setOp(B.stencilFail,B.stencilZFail,B.stencilZPass)),we(B.polygonOffset,B.polygonOffsetFactor,B.polygonOffsetUnits),B.alphaToCoverage===!0?ee(i.SAMPLE_ALPHA_TO_COVERAGE):me(i.SAMPLE_ALPHA_TO_COVERAGE)}function De(B){x!==B&&(B?i.frontFace(i.CW):i.frontFace(i.CCW),x=B)}function Ae(B){B!==yc?(ee(i.CULL_FACE),B!==P&&(B===Xo?i.cullFace(i.BACK):B===xc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):me(i.CULL_FACE),P=B}function it(B){B!==N&&(j&&i.lineWidth(B),N=B)}function we(B,ie,de){B?(ee(i.POLYGON_OFFSET_FILL),(q!==ie||Y!==de)&&(i.polygonOffset(ie,de),q=ie,Y=de)):me(i.POLYGON_OFFSET_FILL)}function Oe(B){B?ee(i.SCISSOR_TEST):me(i.SCISSOR_TEST)}function ht(B){B===void 0&&(B=i.TEXTURE0+$-1),se!==B&&(i.activeTexture(B),se=B)}function ot(B,ie,de){de===void 0&&(se===null?de=i.TEXTURE0+$-1:de=se);let Se=fe[de];Se===void 0&&(Se={type:void 0,texture:void 0},fe[de]=Se),(Se.type!==B||Se.texture!==ie)&&(se!==de&&(i.activeTexture(de),se=de),i.bindTexture(B,ie||Z[B]),Se.type=B,Se.texture=ie)}function w(){let B=fe[se];B!==void 0&&B.type!==void 0&&(i.bindTexture(B.type,null),B.type=void 0,B.texture=void 0)}function b(){try{i.compressedTexImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function G(){try{i.compressedTexImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function A(){try{i.texSubImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function k(){try{i.texSubImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function F(){try{i.compressedTexSubImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ne(){try{i.compressedTexSubImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function te(){try{i.texStorage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function J(){try{i.texStorage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function re(){try{i.texImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function V(){try{i.texImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function oe(B){qe.equals(B)===!1&&(i.scissor(B.x,B.y,B.z,B.w),qe.copy(B))}function pe(B){Ke.equals(B)===!1&&(i.viewport(B.x,B.y,B.z,B.w),Ke.copy(B))}function _e(B,ie){let de=l.get(ie);de===void 0&&(de=new WeakMap,l.set(ie,de));let Se=de.get(B);Se===void 0&&(Se=i.getUniformBlockIndex(ie,B.name),de.set(B,Se))}function le(B,ie){let Se=l.get(ie).get(B);h.get(ie)!==Se&&(i.uniformBlockBinding(ie,Se,B.__bindingPointIndex),h.set(ie,Se))}function Pe(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),d={},se=null,fe={},u={},f=new WeakMap,p=[],g=null,v=!1,m=null,c=null,S=null,M=null,_=null,T=null,C=null,D=new Ge(0,0,0),I=0,E=!1,x=null,P=null,N=null,q=null,Y=null,qe.set(0,0,i.canvas.width,i.canvas.height),Ke.set(0,0,i.canvas.width,i.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:ee,disable:me,bindFramebuffer:ye,drawBuffers:Me,useProgram:Ve,setBlending:et,setMaterial:Be,setFlipSided:De,setCullFace:Ae,setLineWidth:it,setPolygonOffset:we,setScissorTest:Oe,activeTexture:ht,bindTexture:ot,unbindTexture:w,compressedTexImage2D:b,compressedTexImage3D:G,texImage2D:re,texImage3D:V,updateUBOMapping:_e,uniformBlockBinding:le,texStorage2D:te,texStorage3D:J,texSubImage2D:A,texSubImage3D:k,compressedTexSubImage2D:F,compressedTexSubImage3D:ne,scissor:oe,viewport:pe,reset:Pe}}function zg(i,e,t,n,r,s,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,h=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Fe,d=new WeakMap,u,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(w,b){return p?new OffscreenCanvas(w,b):Cr("canvas")}function v(w,b,G){let A=1,k=ot(w);if((k.width>G||k.height>G)&&(A=G/Math.max(k.width,k.height)),A<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){let F=Math.floor(A*k.width),ne=Math.floor(A*k.height);u===void 0&&(u=g(F,ne));let te=b?g(F,ne):u;return te.width=F,te.height=ne,te.getContext("2d").drawImage(w,0,0,F,ne),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+k.width+"x"+k.height+") to ("+F+"x"+ne+")."),te}else return"data"in w&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+k.width+"x"+k.height+")."),w;return w}function m(w){return w.generateMipmaps}function c(w){i.generateMipmap(w)}function S(w){return w.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?i.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(w,b,G,A,k=!1){if(w!==null){if(i[w]!==void 0)return i[w];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let F=b;if(b===i.RED&&(G===i.FLOAT&&(F=i.R32F),G===i.HALF_FLOAT&&(F=i.R16F),G===i.UNSIGNED_BYTE&&(F=i.R8)),b===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(F=i.R8UI),G===i.UNSIGNED_SHORT&&(F=i.R16UI),G===i.UNSIGNED_INT&&(F=i.R32UI),G===i.BYTE&&(F=i.R8I),G===i.SHORT&&(F=i.R16I),G===i.INT&&(F=i.R32I)),b===i.RG&&(G===i.FLOAT&&(F=i.RG32F),G===i.HALF_FLOAT&&(F=i.RG16F),G===i.UNSIGNED_BYTE&&(F=i.RG8)),b===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&(F=i.RG8UI),G===i.UNSIGNED_SHORT&&(F=i.RG16UI),G===i.UNSIGNED_INT&&(F=i.RG32UI),G===i.BYTE&&(F=i.RG8I),G===i.SHORT&&(F=i.RG16I),G===i.INT&&(F=i.RG32I)),b===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&(F=i.RGB8UI),G===i.UNSIGNED_SHORT&&(F=i.RGB16UI),G===i.UNSIGNED_INT&&(F=i.RGB32UI),G===i.BYTE&&(F=i.RGB8I),G===i.SHORT&&(F=i.RGB16I),G===i.INT&&(F=i.RGB32I)),b===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&(F=i.RGBA8UI),G===i.UNSIGNED_SHORT&&(F=i.RGBA16UI),G===i.UNSIGNED_INT&&(F=i.RGBA32UI),G===i.BYTE&&(F=i.RGBA8I),G===i.SHORT&&(F=i.RGBA16I),G===i.INT&&(F=i.RGBA32I)),b===i.RGB&&(G===i.UNSIGNED_INT_5_9_9_9_REV&&(F=i.RGB9_E5),G===i.UNSIGNED_INT_10F_11F_11F_REV&&(F=i.R11F_G11F_B10F)),b===i.RGBA){let ne=k?wr:Qe.getTransfer(A);G===i.FLOAT&&(F=i.RGBA32F),G===i.HALF_FLOAT&&(F=i.RGBA16F),G===i.UNSIGNED_BYTE&&(F=ne===st?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT_4_4_4_4&&(F=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(F=i.RGB5_A1)}return(F===i.R16F||F===i.R32F||F===i.RG16F||F===i.RG32F||F===i.RGBA16F||F===i.RGBA32F)&&e.get("EXT_color_buffer_float"),F}function _(w,b){let G;return w?b===null||b===ni||b===ii?G=i.DEPTH24_STENCIL8:b===un?G=i.DEPTH32F_STENCIL8:b===ir&&(G=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===ni||b===ii?G=i.DEPTH_COMPONENT24:b===un?G=i.DEPTH_COMPONENT32F:b===ir&&(G=i.DEPTH_COMPONENT16),G}function T(w,b){return m(w)===!0||w.isFramebufferTexture&&w.minFilter!==bt&&w.minFilter!==cn?Math.log2(Math.max(b.width,b.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?b.mipmaps.length:1}function C(w){let b=w.target;b.removeEventListener("dispose",C),I(b),b.isVideoTexture&&d.delete(b)}function D(w){let b=w.target;b.removeEventListener("dispose",D),x(b)}function I(w){let b=n.get(w);if(b.__webglInit===void 0)return;let G=w.source,A=f.get(G);if(A){let k=A[b.__cacheKey];k.usedTimes--,k.usedTimes===0&&E(w),Object.keys(A).length===0&&f.delete(G)}n.remove(w)}function E(w){let b=n.get(w);i.deleteTexture(b.__webglTexture);let G=w.source,A=f.get(G);delete A[b.__cacheKey],a.memory.textures--}function x(w){let b=n.get(w);if(w.depthTexture&&(w.depthTexture.dispose(),n.remove(w.depthTexture)),w.isWebGLCubeRenderTarget)for(let A=0;A<6;A++){if(Array.isArray(b.__webglFramebuffer[A]))for(let k=0;k<b.__webglFramebuffer[A].length;k++)i.deleteFramebuffer(b.__webglFramebuffer[A][k]);else i.deleteFramebuffer(b.__webglFramebuffer[A]);b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer[A])}else{if(Array.isArray(b.__webglFramebuffer))for(let A=0;A<b.__webglFramebuffer.length;A++)i.deleteFramebuffer(b.__webglFramebuffer[A]);else i.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&i.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let A=0;A<b.__webglColorRenderbuffer.length;A++)b.__webglColorRenderbuffer[A]&&i.deleteRenderbuffer(b.__webglColorRenderbuffer[A]);b.__webglDepthRenderbuffer&&i.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let G=w.textures;for(let A=0,k=G.length;A<k;A++){let F=n.get(G[A]);F.__webglTexture&&(i.deleteTexture(F.__webglTexture),a.memory.textures--),n.remove(G[A])}n.remove(w)}let P=0;function N(){P=0}function q(){let w=P;return w>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+r.maxTextures),P+=1,w}function Y(w){let b=[];return b.push(w.wrapS),b.push(w.wrapT),b.push(w.wrapR||0),b.push(w.magFilter),b.push(w.minFilter),b.push(w.anisotropy),b.push(w.internalFormat),b.push(w.format),b.push(w.type),b.push(w.generateMipmaps),b.push(w.premultiplyAlpha),b.push(w.flipY),b.push(w.unpackAlignment),b.push(w.colorSpace),b.join()}function $(w,b){let G=n.get(w);if(w.isVideoTexture&&Oe(w),w.isRenderTargetTexture===!1&&w.isExternalTexture!==!0&&w.version>0&&G.__version!==w.version){let A=w.image;if(A===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(A.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Z(G,w,b);return}}else w.isExternalTexture&&(G.__webglTexture=w.sourceTexture?w.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+b)}function j(w,b){let G=n.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&G.__version!==w.version){Z(G,w,b);return}t.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+b)}function ae(w,b){let G=n.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&G.__version!==w.version){Z(G,w,b);return}t.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+b)}function H(w,b){let G=n.get(w);if(w.version>0&&G.__version!==w.version){ee(G,w,b);return}t.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+b)}let se={[mn]:i.REPEAT,[jn]:i.CLAMP_TO_EDGE,[ks]:i.MIRRORED_REPEAT},fe={[bt]:i.NEAREST,[qc]:i.NEAREST_MIPMAP_NEAREST,[Zr]:i.NEAREST_MIPMAP_LINEAR,[cn]:i.LINEAR,[da]:i.LINEAR_MIPMAP_NEAREST,[ti]:i.LINEAR_MIPMAP_LINEAR},xe={[Kc]:i.NEVER,[th]:i.ALWAYS,[Jc]:i.LESS,[sl]:i.LEQUAL,[Zc]:i.EQUAL,[eh]:i.GEQUAL,[$c]:i.GREATER,[Qc]:i.NOTEQUAL};function Le(w,b){if(b.type===un&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===cn||b.magFilter===da||b.magFilter===Zr||b.magFilter===ti||b.minFilter===cn||b.minFilter===da||b.minFilter===Zr||b.minFilter===ti)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(w,i.TEXTURE_WRAP_S,se[b.wrapS]),i.texParameteri(w,i.TEXTURE_WRAP_T,se[b.wrapT]),(w===i.TEXTURE_3D||w===i.TEXTURE_2D_ARRAY)&&i.texParameteri(w,i.TEXTURE_WRAP_R,se[b.wrapR]),i.texParameteri(w,i.TEXTURE_MAG_FILTER,fe[b.magFilter]),i.texParameteri(w,i.TEXTURE_MIN_FILTER,fe[b.minFilter]),b.compareFunction&&(i.texParameteri(w,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(w,i.TEXTURE_COMPARE_FUNC,xe[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===bt||b.minFilter!==Zr&&b.minFilter!==ti||b.type===un&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){let G=e.get("EXT_texture_filter_anisotropic");i.texParameterf(w,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,r.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function qe(w,b){let G=!1;w.__webglInit===void 0&&(w.__webglInit=!0,b.addEventListener("dispose",C));let A=b.source,k=f.get(A);k===void 0&&(k={},f.set(A,k));let F=Y(b);if(F!==w.__cacheKey){k[F]===void 0&&(k[F]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,G=!0),k[F].usedTimes++;let ne=k[w.__cacheKey];ne!==void 0&&(k[w.__cacheKey].usedTimes--,ne.usedTimes===0&&E(b)),w.__cacheKey=F,w.__webglTexture=k[F].texture}return G}function Ke(w,b,G){return Math.floor(Math.floor(w/G)/b)}function ze(w,b,G,A){let F=w.updateRanges;if(F.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,b.width,b.height,G,A,b.data);else{F.sort((V,oe)=>V.start-oe.start);let ne=0;for(let V=1;V<F.length;V++){let oe=F[ne],pe=F[V],_e=oe.start+oe.count,le=Ke(pe.start,b.width,4),Pe=Ke(oe.start,b.width,4);pe.start<=_e+1&&le===Pe&&Ke(pe.start+pe.count-1,b.width,4)===le?oe.count=Math.max(oe.count,pe.start+pe.count-oe.start):(++ne,F[ne]=pe)}F.length=ne+1;let te=i.getParameter(i.UNPACK_ROW_LENGTH),J=i.getParameter(i.UNPACK_SKIP_PIXELS),re=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,b.width);for(let V=0,oe=F.length;V<oe;V++){let pe=F[V],_e=Math.floor(pe.start/4),le=Math.ceil(pe.count/4),Pe=_e%b.width,B=Math.floor(_e/b.width),ie=le,de=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,Pe),i.pixelStorei(i.UNPACK_SKIP_ROWS,B),t.texSubImage2D(i.TEXTURE_2D,0,Pe,B,ie,de,G,A,b.data)}w.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,te),i.pixelStorei(i.UNPACK_SKIP_PIXELS,J),i.pixelStorei(i.UNPACK_SKIP_ROWS,re)}}function Z(w,b,G){let A=i.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(A=i.TEXTURE_2D_ARRAY),b.isData3DTexture&&(A=i.TEXTURE_3D);let k=qe(w,b),F=b.source;t.bindTexture(A,w.__webglTexture,i.TEXTURE0+G);let ne=n.get(F);if(F.version!==ne.__version||k===!0){t.activeTexture(i.TEXTURE0+G);let te=Qe.getPrimaries(Qe.workingColorSpace),J=b.colorSpace===Un?null:Qe.getPrimaries(b.colorSpace),re=b.colorSpace===Un||te===J?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,re);let V=v(b.image,!1,r.maxTextureSize);V=ht(b,V);let oe=s.convert(b.format,b.colorSpace),pe=s.convert(b.type),_e=M(b.internalFormat,oe,pe,b.colorSpace,b.isVideoTexture);Le(A,b);let le,Pe=b.mipmaps,B=b.isVideoTexture!==!0,ie=ne.__version===void 0||k===!0,de=F.dataReady,Se=T(b,V);if(b.isDepthTexture)_e=_(b.format===ri,b.type),ie&&(B?t.texStorage2D(i.TEXTURE_2D,1,_e,V.width,V.height):t.texImage2D(i.TEXTURE_2D,0,_e,V.width,V.height,0,oe,pe,null));else if(b.isDataTexture)if(Pe.length>0){B&&ie&&t.texStorage2D(i.TEXTURE_2D,Se,_e,Pe[0].width,Pe[0].height);for(let ce=0,Q=Pe.length;ce<Q;ce++)le=Pe[ce],B?de&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,le.width,le.height,oe,pe,le.data):t.texImage2D(i.TEXTURE_2D,ce,_e,le.width,le.height,0,oe,pe,le.data);b.generateMipmaps=!1}else B?(ie&&t.texStorage2D(i.TEXTURE_2D,Se,_e,V.width,V.height),de&&ze(b,V,oe,pe)):t.texImage2D(i.TEXTURE_2D,0,_e,V.width,V.height,0,oe,pe,V.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){B&&ie&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Se,_e,Pe[0].width,Pe[0].height,V.depth);for(let ce=0,Q=Pe.length;ce<Q;ce++)if(le=Pe[ce],b.format!==zt)if(oe!==null)if(B){if(de)if(b.layerUpdates.size>0){let Te=dl(le.width,le.height,b.format,b.type);for(let ke of b.layerUpdates){let He=le.data.subarray(ke*Te/le.data.BYTES_PER_ELEMENT,(ke+1)*Te/le.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,ke,le.width,le.height,1,oe,He)}b.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,0,le.width,le.height,V.depth,oe,le.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ce,_e,le.width,le.height,V.depth,0,le.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else B?de&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ce,0,0,0,le.width,le.height,V.depth,oe,pe,le.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ce,_e,le.width,le.height,V.depth,0,oe,pe,le.data)}else{B&&ie&&t.texStorage2D(i.TEXTURE_2D,Se,_e,Pe[0].width,Pe[0].height);for(let ce=0,Q=Pe.length;ce<Q;ce++)le=Pe[ce],b.format!==zt?oe!==null?B?de&&t.compressedTexSubImage2D(i.TEXTURE_2D,ce,0,0,le.width,le.height,oe,le.data):t.compressedTexImage2D(i.TEXTURE_2D,ce,_e,le.width,le.height,0,le.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):B?de&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,le.width,le.height,oe,pe,le.data):t.texImage2D(i.TEXTURE_2D,ce,_e,le.width,le.height,0,oe,pe,le.data)}else if(b.isDataArrayTexture)if(B){if(ie&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Se,_e,V.width,V.height,V.depth),de)if(b.layerUpdates.size>0){let ce=dl(V.width,V.height,b.format,b.type);for(let Q of b.layerUpdates){let Te=V.data.subarray(Q*ce/V.data.BYTES_PER_ELEMENT,(Q+1)*ce/V.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Q,V.width,V.height,1,oe,pe,Te)}b.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,V.width,V.height,V.depth,oe,pe,V.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,_e,V.width,V.height,V.depth,0,oe,pe,V.data);else if(b.isData3DTexture)B?(ie&&t.texStorage3D(i.TEXTURE_3D,Se,_e,V.width,V.height,V.depth),de&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,V.width,V.height,V.depth,oe,pe,V.data)):t.texImage3D(i.TEXTURE_3D,0,_e,V.width,V.height,V.depth,0,oe,pe,V.data);else if(b.isFramebufferTexture){if(ie)if(B)t.texStorage2D(i.TEXTURE_2D,Se,_e,V.width,V.height);else{let ce=V.width,Q=V.height;for(let Te=0;Te<Se;Te++)t.texImage2D(i.TEXTURE_2D,Te,_e,ce,Q,0,oe,pe,null),ce>>=1,Q>>=1}}else if(Pe.length>0){if(B&&ie){let ce=ot(Pe[0]);t.texStorage2D(i.TEXTURE_2D,Se,_e,ce.width,ce.height)}for(let ce=0,Q=Pe.length;ce<Q;ce++)le=Pe[ce],B?de&&t.texSubImage2D(i.TEXTURE_2D,ce,0,0,oe,pe,le):t.texImage2D(i.TEXTURE_2D,ce,_e,oe,pe,le);b.generateMipmaps=!1}else if(B){if(ie){let ce=ot(V);t.texStorage2D(i.TEXTURE_2D,Se,_e,ce.width,ce.height)}de&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,oe,pe,V)}else t.texImage2D(i.TEXTURE_2D,0,_e,oe,pe,V);m(b)&&c(A),ne.__version=F.version,b.onUpdate&&b.onUpdate(b)}w.__version=b.version}function ee(w,b,G){if(b.image.length!==6)return;let A=qe(w,b),k=b.source;t.bindTexture(i.TEXTURE_CUBE_MAP,w.__webglTexture,i.TEXTURE0+G);let F=n.get(k);if(k.version!==F.__version||A===!0){t.activeTexture(i.TEXTURE0+G);let ne=Qe.getPrimaries(Qe.workingColorSpace),te=b.colorSpace===Un?null:Qe.getPrimaries(b.colorSpace),J=b.colorSpace===Un||ne===te?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,J);let re=b.isCompressedTexture||b.image[0].isCompressedTexture,V=b.image[0]&&b.image[0].isDataTexture,oe=[];for(let Q=0;Q<6;Q++)!re&&!V?oe[Q]=v(b.image[Q],!0,r.maxCubemapSize):oe[Q]=V?b.image[Q].image:b.image[Q],oe[Q]=ht(b,oe[Q]);let pe=oe[0],_e=s.convert(b.format,b.colorSpace),le=s.convert(b.type),Pe=M(b.internalFormat,_e,le,b.colorSpace),B=b.isVideoTexture!==!0,ie=F.__version===void 0||A===!0,de=k.dataReady,Se=T(b,pe);Le(i.TEXTURE_CUBE_MAP,b);let ce;if(re){B&&ie&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Se,Pe,pe.width,pe.height);for(let Q=0;Q<6;Q++){ce=oe[Q].mipmaps;for(let Te=0;Te<ce.length;Te++){let ke=ce[Te];b.format!==zt?_e!==null?B?de&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Te,0,0,ke.width,ke.height,_e,ke.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Te,Pe,ke.width,ke.height,0,ke.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):B?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Te,0,0,ke.width,ke.height,_e,le,ke.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Te,Pe,ke.width,ke.height,0,_e,le,ke.data)}}}else{if(ce=b.mipmaps,B&&ie){ce.length>0&&Se++;let Q=ot(oe[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Se,Pe,Q.width,Q.height)}for(let Q=0;Q<6;Q++)if(V){B?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,oe[Q].width,oe[Q].height,_e,le,oe[Q].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,Pe,oe[Q].width,oe[Q].height,0,_e,le,oe[Q].data);for(let Te=0;Te<ce.length;Te++){let He=ce[Te].image[Q].image;B?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Te+1,0,0,He.width,He.height,_e,le,He.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Te+1,Pe,He.width,He.height,0,_e,le,He.data)}}else{B?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,_e,le,oe[Q]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,Pe,_e,le,oe[Q]);for(let Te=0;Te<ce.length;Te++){let ke=ce[Te];B?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Te+1,0,0,_e,le,ke.image[Q]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,Te+1,Pe,_e,le,ke.image[Q])}}}m(b)&&c(i.TEXTURE_CUBE_MAP),F.__version=k.version,b.onUpdate&&b.onUpdate(b)}w.__version=b.version}function me(w,b,G,A,k,F){let ne=s.convert(G.format,G.colorSpace),te=s.convert(G.type),J=M(G.internalFormat,ne,te,G.colorSpace),re=n.get(b),V=n.get(G);if(V.__renderTarget=b,!re.__hasExternalTextures){let oe=Math.max(1,b.width>>F),pe=Math.max(1,b.height>>F);k===i.TEXTURE_3D||k===i.TEXTURE_2D_ARRAY?t.texImage3D(k,F,J,oe,pe,b.depth,0,ne,te,null):t.texImage2D(k,F,J,oe,pe,0,ne,te,null)}t.bindFramebuffer(i.FRAMEBUFFER,w),we(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,A,k,V.__webglTexture,0,it(b)):(k===i.TEXTURE_2D||k>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&k<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,A,k,V.__webglTexture,F),t.bindFramebuffer(i.FRAMEBUFFER,null)}function ye(w,b,G){if(i.bindRenderbuffer(i.RENDERBUFFER,w),b.depthBuffer){let A=b.depthTexture,k=A&&A.isDepthTexture?A.type:null,F=_(b.stencilBuffer,k),ne=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,te=it(b);we(b)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,te,F,b.width,b.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,te,F,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,F,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,w)}else{let A=b.textures;for(let k=0;k<A.length;k++){let F=A[k],ne=s.convert(F.format,F.colorSpace),te=s.convert(F.type),J=M(F.internalFormat,ne,te,F.colorSpace),re=it(b);G&&we(b)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,re,J,b.width,b.height):we(b)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,re,J,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,J,b.width,b.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Me(w,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,w),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let A=n.get(b.depthTexture);A.__renderTarget=b,(!A.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),$(b.depthTexture,0);let k=A.__webglTexture,F=it(b);if(b.depthTexture.format===ji)we(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,k,0,F):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,k,0);else if(b.depthTexture.format===ri)we(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,k,0,F):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,k,0);else throw new Error("Unknown depthTexture format")}function Ve(w){let b=n.get(w),G=w.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==w.depthTexture){let A=w.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),A){let k=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,A.removeEventListener("dispose",k)};A.addEventListener("dispose",k),b.__depthDisposeCallback=k}b.__boundDepthTexture=A}if(w.depthTexture&&!b.__autoAllocateDepthBuffer){if(G)throw new Error("target.depthTexture not supported in Cube render targets");let A=w.texture.mipmaps;A&&A.length>0?Me(b.__webglFramebuffer[0],w):Me(b.__webglFramebuffer,w)}else if(G){b.__webglDepthbuffer=[];for(let A=0;A<6;A++)if(t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[A]),b.__webglDepthbuffer[A]===void 0)b.__webglDepthbuffer[A]=i.createRenderbuffer(),ye(b.__webglDepthbuffer[A],w,!1);else{let k=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,F=b.__webglDepthbuffer[A];i.bindRenderbuffer(i.RENDERBUFFER,F),i.framebufferRenderbuffer(i.FRAMEBUFFER,k,i.RENDERBUFFER,F)}}else{let A=w.texture.mipmaps;if(A&&A.length>0?t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=i.createRenderbuffer(),ye(b.__webglDepthbuffer,w,!1);else{let k=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,F=b.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,F),i.framebufferRenderbuffer(i.FRAMEBUFFER,k,i.RENDERBUFFER,F)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function lt(w,b,G){let A=n.get(w);b!==void 0&&me(A.__webglFramebuffer,w,w.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&Ve(w)}function R(w){let b=w.texture,G=n.get(w),A=n.get(b);w.addEventListener("dispose",D);let k=w.textures,F=w.isWebGLCubeRenderTarget===!0,ne=k.length>1;if(ne||(A.__webglTexture===void 0&&(A.__webglTexture=i.createTexture()),A.__version=b.version,a.memory.textures++),F){G.__webglFramebuffer=[];for(let te=0;te<6;te++)if(b.mipmaps&&b.mipmaps.length>0){G.__webglFramebuffer[te]=[];for(let J=0;J<b.mipmaps.length;J++)G.__webglFramebuffer[te][J]=i.createFramebuffer()}else G.__webglFramebuffer[te]=i.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){G.__webglFramebuffer=[];for(let te=0;te<b.mipmaps.length;te++)G.__webglFramebuffer[te]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(ne)for(let te=0,J=k.length;te<J;te++){let re=n.get(k[te]);re.__webglTexture===void 0&&(re.__webglTexture=i.createTexture(),a.memory.textures++)}if(w.samples>0&&we(w)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let te=0;te<k.length;te++){let J=k[te];G.__webglColorRenderbuffer[te]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[te]);let re=s.convert(J.format,J.colorSpace),V=s.convert(J.type),oe=M(J.internalFormat,re,V,J.colorSpace,w.isXRRenderTarget===!0),pe=it(w);i.renderbufferStorageMultisample(i.RENDERBUFFER,pe,oe,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+te,i.RENDERBUFFER,G.__webglColorRenderbuffer[te])}i.bindRenderbuffer(i.RENDERBUFFER,null),w.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),ye(G.__webglDepthRenderbuffer,w,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(F){t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture),Le(i.TEXTURE_CUBE_MAP,b);for(let te=0;te<6;te++)if(b.mipmaps&&b.mipmaps.length>0)for(let J=0;J<b.mipmaps.length;J++)me(G.__webglFramebuffer[te][J],w,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+te,J);else me(G.__webglFramebuffer[te],w,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+te,0);m(b)&&c(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ne){for(let te=0,J=k.length;te<J;te++){let re=k[te],V=n.get(re),oe=i.TEXTURE_2D;(w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(oe=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(oe,V.__webglTexture),Le(oe,re),me(G.__webglFramebuffer,w,re,i.COLOR_ATTACHMENT0+te,oe,0),m(re)&&c(oe)}t.unbindTexture()}else{let te=i.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(te=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(te,A.__webglTexture),Le(te,b),b.mipmaps&&b.mipmaps.length>0)for(let J=0;J<b.mipmaps.length;J++)me(G.__webglFramebuffer[J],w,b,i.COLOR_ATTACHMENT0,te,J);else me(G.__webglFramebuffer,w,b,i.COLOR_ATTACHMENT0,te,0);m(b)&&c(te),t.unbindTexture()}w.depthBuffer&&Ve(w)}function et(w){let b=w.textures;for(let G=0,A=b.length;G<A;G++){let k=b[G];if(m(k)){let F=S(w),ne=n.get(k).__webglTexture;t.bindTexture(F,ne),c(F),t.unbindTexture()}}}let Be=[],De=[];function Ae(w){if(w.samples>0){if(we(w)===!1){let b=w.textures,G=w.width,A=w.height,k=i.COLOR_BUFFER_BIT,F=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ne=n.get(w),te=b.length>1;if(te)for(let re=0;re<b.length;re++)t.bindFramebuffer(i.FRAMEBUFFER,ne.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ne.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ne.__webglMultisampledFramebuffer);let J=w.texture.mipmaps;J&&J.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ne.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ne.__webglFramebuffer);for(let re=0;re<b.length;re++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(k|=i.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(k|=i.STENCIL_BUFFER_BIT)),te){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ne.__webglColorRenderbuffer[re]);let V=n.get(b[re]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,V,0)}i.blitFramebuffer(0,0,G,A,0,0,G,A,k,i.NEAREST),h===!0&&(Be.length=0,De.length=0,Be.push(i.COLOR_ATTACHMENT0+re),w.depthBuffer&&w.resolveDepthBuffer===!1&&(Be.push(F),De.push(F),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,De)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Be))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),te)for(let re=0;re<b.length;re++){t.bindFramebuffer(i.FRAMEBUFFER,ne.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.RENDERBUFFER,ne.__webglColorRenderbuffer[re]);let V=n.get(b[re]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ne.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.TEXTURE_2D,V,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ne.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.resolveDepthBuffer===!1&&h){let b=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[b])}}}function it(w){return Math.min(r.maxSamples,w.samples)}function we(w){let b=n.get(w);return w.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function Oe(w){let b=a.render.frame;d.get(w)!==b&&(d.set(w,b),w.update())}function ht(w,b){let G=w.colorSpace,A=w.format,k=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||G!==bi&&G!==Un&&(Qe.getTransfer(G)===st?(A!==zt||k!==Kt)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",G)),b}function ot(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(l.width=w.naturalWidth||w.width,l.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(l.width=w.displayWidth,l.height=w.displayHeight):(l.width=w.width,l.height=w.height),l}this.allocateTextureUnit=q,this.resetTextureUnits=N,this.setTexture2D=$,this.setTexture2DArray=j,this.setTexture3D=ae,this.setTextureCube=H,this.rebindTextures=lt,this.setupRenderTarget=R,this.updateRenderTargetMipmap=et,this.updateMultisampleRenderTarget=Ae,this.setupDepthRenderbuffer=Ve,this.setupFrameBufferTexture=me,this.useMultisampledRTT=we}function Vg(i,e){function t(n,r=Un){let s,a=Qe.getTransfer(r);if(n===Kt)return i.UNSIGNED_BYTE;if(n===pa)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ma)return i.UNSIGNED_SHORT_5_5_5_1;if(n===el)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===tl)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===$o)return i.BYTE;if(n===Qo)return i.SHORT;if(n===ir)return i.UNSIGNED_SHORT;if(n===fa)return i.INT;if(n===ni)return i.UNSIGNED_INT;if(n===un)return i.FLOAT;if(n===kn)return i.HALF_FLOAT;if(n===nl)return i.ALPHA;if(n===il)return i.RGB;if(n===zt)return i.RGBA;if(n===ji)return i.DEPTH_COMPONENT;if(n===ri)return i.DEPTH_STENCIL;if(n===ga)return i.RED;if(n===ba)return i.RED_INTEGER;if(n===rl)return i.RG;if(n===va)return i.RG_INTEGER;if(n===_a)return i.RGBA_INTEGER;if(n===$r||n===Qr||n===es||n===ts)if(a===st)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===$r)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Qr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===es)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ts)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===$r)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Qr)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===es)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ts)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ya||n===xa||n===Ma||n===Sa)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===ya)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===xa)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ma)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Sa)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ea||n===Aa||n===wa)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(n===Ea||n===Aa)return a===st?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===wa)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Ta||n===Ca||n===Pa||n===Ra||n===Da||n===Fa||n===Ba||n===La||n===Ia||n===ka||n===Ua||n===Oa||n===Na||n===Ga)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(n===Ta)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ca)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Pa)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ra)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Da)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Fa)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ba)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===La)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ia)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ka)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ua)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Oa)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Na)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ga)return a===st?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===za||n===Va||n===Ha)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(n===za)return a===st?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Va)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ha)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Wa||n===qa||n===Xa||n===ja)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(n===Wa)return s.COMPRESSED_RED_RGTC1_EXT;if(n===qa)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Xa)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ja)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ii?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Hg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Wg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Al=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Ur(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Ct({vertexShader:Hg,fragmentShader:Wg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new dt(new vn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},wl=class extends gn{constructor(e,t){super();let n=this,r=null,s=1,a=null,o="local-floor",h=1,l=null,d=null,u=null,f=null,p=null,g=null,v=typeof XRWebGLBinding<"u",m=new Al,c={},S=t.getContextAttributes(),M=null,_=null,T=[],C=[],D=new Fe,I=null,E=new Et;E.viewport=new rt;let x=new Et;x.viewport=new rt;let P=[E,x],N=new ea,q=null,Y=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let ee=T[Z];return ee===void 0&&(ee=new $i,T[Z]=ee),ee.getTargetRaySpace()},this.getControllerGrip=function(Z){let ee=T[Z];return ee===void 0&&(ee=new $i,T[Z]=ee),ee.getGripSpace()},this.getHand=function(Z){let ee=T[Z];return ee===void 0&&(ee=new $i,T[Z]=ee),ee.getHandSpace()};function $(Z){let ee=C.indexOf(Z.inputSource);if(ee===-1)return;let me=T[ee];me!==void 0&&(me.update(Z.inputSource,Z.frame,l||a),me.dispatchEvent({type:Z.type,data:Z.inputSource}))}function j(){r.removeEventListener("select",$),r.removeEventListener("selectstart",$),r.removeEventListener("selectend",$),r.removeEventListener("squeeze",$),r.removeEventListener("squeezestart",$),r.removeEventListener("squeezeend",$),r.removeEventListener("end",j),r.removeEventListener("inputsourceschange",ae);for(let Z=0;Z<T.length;Z++){let ee=C[Z];ee!==null&&(C[Z]=null,T[Z].disconnect(ee))}q=null,Y=null,m.reset();for(let Z in c)delete c[Z];e.setRenderTarget(M),p=null,f=null,u=null,r=null,_=null,ze.stop(),n.isPresenting=!1,e.setPixelRatio(I),e.setSize(D.width,D.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){s=Z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(Z){l=Z},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(Z){if(r=Z,r!==null){if(M=e.getRenderTarget(),r.addEventListener("select",$),r.addEventListener("selectstart",$),r.addEventListener("selectend",$),r.addEventListener("squeeze",$),r.addEventListener("squeezestart",$),r.addEventListener("squeezeend",$),r.addEventListener("end",j),r.addEventListener("inputsourceschange",ae),S.xrCompatible!==!0&&await t.makeXRCompatible(),I=e.getPixelRatio(),e.getSize(D),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let me=null,ye=null,Me=null;S.depth&&(Me=S.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,me=S.stencil?ri:ji,ye=S.stencil?ii:ni);let Ve={colorFormat:t.RGBA8,depthFormat:Me,scaleFactor:s};u=this.getBinding(),f=u.createProjectionLayer(Ve),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),_=new kt(f.textureWidth,f.textureHeight,{format:zt,type:Kt,depthTexture:new _i(f.textureWidth,f.textureHeight,ye,void 0,void 0,void 0,void 0,void 0,void 0,me),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let me={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(r,t,me),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),_=new kt(p.framebufferWidth,p.framebufferHeight,{format:zt,type:Kt,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(h),l=null,a=await r.requestReferenceSpace(o),ze.setContext(r),ze.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function ae(Z){for(let ee=0;ee<Z.removed.length;ee++){let me=Z.removed[ee],ye=C.indexOf(me);ye>=0&&(C[ye]=null,T[ye].disconnect(me))}for(let ee=0;ee<Z.added.length;ee++){let me=Z.added[ee],ye=C.indexOf(me);if(ye===-1){for(let Ve=0;Ve<T.length;Ve++)if(Ve>=C.length){C.push(me),ye=Ve;break}else if(C[Ve]===null){C[Ve]=me,ye=Ve;break}if(ye===-1)break}let Me=T[ye];Me&&Me.connect(me)}}let H=new L,se=new L;function fe(Z,ee,me){H.setFromMatrixPosition(ee.matrixWorld),se.setFromMatrixPosition(me.matrixWorld);let ye=H.distanceTo(se),Me=ee.projectionMatrix.elements,Ve=me.projectionMatrix.elements,lt=Me[14]/(Me[10]-1),R=Me[14]/(Me[10]+1),et=(Me[9]+1)/Me[5],Be=(Me[9]-1)/Me[5],De=(Me[8]-1)/Me[0],Ae=(Ve[8]+1)/Ve[0],it=lt*De,we=lt*Ae,Oe=ye/(-De+Ae),ht=Oe*-De;if(ee.matrixWorld.decompose(Z.position,Z.quaternion,Z.scale),Z.translateX(ht),Z.translateZ(Oe),Z.matrixWorld.compose(Z.position,Z.quaternion,Z.scale),Z.matrixWorldInverse.copy(Z.matrixWorld).invert(),Me[10]===-1)Z.projectionMatrix.copy(ee.projectionMatrix),Z.projectionMatrixInverse.copy(ee.projectionMatrixInverse);else{let ot=lt+Oe,w=R+Oe,b=it-ht,G=we+(ye-ht),A=et*R/w*ot,k=Be*R/w*ot;Z.projectionMatrix.makePerspective(b,G,A,k,ot,w),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert()}}function xe(Z,ee){ee===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(ee.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(r===null)return;let ee=Z.near,me=Z.far;m.texture!==null&&(m.depthNear>0&&(ee=m.depthNear),m.depthFar>0&&(me=m.depthFar)),N.near=x.near=E.near=ee,N.far=x.far=E.far=me,(q!==N.near||Y!==N.far)&&(r.updateRenderState({depthNear:N.near,depthFar:N.far}),q=N.near,Y=N.far),N.layers.mask=Z.layers.mask|6,E.layers.mask=N.layers.mask&3,x.layers.mask=N.layers.mask&5;let ye=Z.parent,Me=N.cameras;xe(N,ye);for(let Ve=0;Ve<Me.length;Ve++)xe(Me[Ve],ye);Me.length===2?fe(N,E,x):N.projectionMatrix.copy(E.projectionMatrix),Le(Z,N,ye)};function Le(Z,ee,me){me===null?Z.matrix.copy(ee.matrixWorld):(Z.matrix.copy(me.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(ee.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(ee.projectionMatrix),Z.projectionMatrixInverse.copy(ee.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=vi*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(f===null&&p===null))return h},this.setFoveation=function(Z){h=Z,f!==null&&(f.fixedFoveation=Z),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=Z)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(N)},this.getCameraTexture=function(Z){return c[Z]};let qe=null;function Ke(Z,ee){if(d=ee.getViewerPose(l||a),g=ee,d!==null){let me=d.views;p!==null&&(e.setRenderTargetFramebuffer(_,p.framebuffer),e.setRenderTarget(_));let ye=!1;me.length!==N.cameras.length&&(N.cameras.length=0,ye=!0);for(let R=0;R<me.length;R++){let et=me[R],Be=null;if(p!==null)Be=p.getViewport(et);else{let Ae=u.getViewSubImage(f,et);Be=Ae.viewport,R===0&&(e.setRenderTargetTextures(_,Ae.colorTexture,Ae.depthStencilTexture),e.setRenderTarget(_))}let De=P[R];De===void 0&&(De=new Et,De.layers.enable(R),De.viewport=new rt,P[R]=De),De.matrix.fromArray(et.transform.matrix),De.matrix.decompose(De.position,De.quaternion,De.scale),De.projectionMatrix.fromArray(et.projectionMatrix),De.projectionMatrixInverse.copy(De.projectionMatrix).invert(),De.viewport.set(Be.x,Be.y,Be.width,Be.height),R===0&&(N.matrix.copy(De.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),ye===!0&&N.cameras.push(De)}let Me=r.enabledFeatures;if(Me&&Me.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&v){u=n.getBinding();let R=u.getDepthInformation(me[0]);R&&R.isValid&&R.texture&&m.init(R,r.renderState)}if(Me&&Me.includes("camera-access")&&v){e.state.unbindTexture(),u=n.getBinding();for(let R=0;R<me.length;R++){let et=me[R].camera;if(et){let Be=c[et];Be||(Be=new Ur,c[et]=Be);let De=u.getCameraImage(et);Be.sourceTexture=De}}}}for(let me=0;me<T.length;me++){let ye=C[me],Me=T[me];ye!==null&&Me!==void 0&&Me.update(ye,ee,l||a)}qe&&qe(Z,ee),ee.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ee}),g=null}let ze=new Ph;ze.setAnimationLoop(Ke),this.setAnimationLoop=function(Z){qe=Z},this.dispose=function(){}}},Ci=new hn,qg=new tt;function Xg(i,e){function t(m,c){m.matrixAutoUpdate===!0&&m.updateMatrix(),c.value.copy(m.matrix)}function n(m,c){c.color.getRGB(m.fogColor.value,cl(i)),c.isFog?(m.fogNear.value=c.near,m.fogFar.value=c.far):c.isFogExp2&&(m.fogDensity.value=c.density)}function r(m,c,S,M,_){c.isMeshBasicMaterial||c.isMeshLambertMaterial?s(m,c):c.isMeshToonMaterial?(s(m,c),u(m,c)):c.isMeshPhongMaterial?(s(m,c),d(m,c)):c.isMeshStandardMaterial?(s(m,c),f(m,c),c.isMeshPhysicalMaterial&&p(m,c,_)):c.isMeshMatcapMaterial?(s(m,c),g(m,c)):c.isMeshDepthMaterial?s(m,c):c.isMeshDistanceMaterial?(s(m,c),v(m,c)):c.isMeshNormalMaterial?s(m,c):c.isLineBasicMaterial?(a(m,c),c.isLineDashedMaterial&&o(m,c)):c.isPointsMaterial?h(m,c,S,M):c.isSpriteMaterial?l(m,c):c.isShadowMaterial?(m.color.value.copy(c.color),m.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}function s(m,c){m.opacity.value=c.opacity,c.color&&m.diffuse.value.copy(c.color),c.emissive&&m.emissive.value.copy(c.emissive).multiplyScalar(c.emissiveIntensity),c.map&&(m.map.value=c.map,t(c.map,m.mapTransform)),c.alphaMap&&(m.alphaMap.value=c.alphaMap,t(c.alphaMap,m.alphaMapTransform)),c.bumpMap&&(m.bumpMap.value=c.bumpMap,t(c.bumpMap,m.bumpMapTransform),m.bumpScale.value=c.bumpScale,c.side===Ut&&(m.bumpScale.value*=-1)),c.normalMap&&(m.normalMap.value=c.normalMap,t(c.normalMap,m.normalMapTransform),m.normalScale.value.copy(c.normalScale),c.side===Ut&&m.normalScale.value.negate()),c.displacementMap&&(m.displacementMap.value=c.displacementMap,t(c.displacementMap,m.displacementMapTransform),m.displacementScale.value=c.displacementScale,m.displacementBias.value=c.displacementBias),c.emissiveMap&&(m.emissiveMap.value=c.emissiveMap,t(c.emissiveMap,m.emissiveMapTransform)),c.specularMap&&(m.specularMap.value=c.specularMap,t(c.specularMap,m.specularMapTransform)),c.alphaTest>0&&(m.alphaTest.value=c.alphaTest);let S=e.get(c),M=S.envMap,_=S.envMapRotation;M&&(m.envMap.value=M,Ci.copy(_),Ci.x*=-1,Ci.y*=-1,Ci.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(Ci.y*=-1,Ci.z*=-1),m.envMapRotation.value.setFromMatrix4(qg.makeRotationFromEuler(Ci)),m.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=c.reflectivity,m.ior.value=c.ior,m.refractionRatio.value=c.refractionRatio),c.lightMap&&(m.lightMap.value=c.lightMap,m.lightMapIntensity.value=c.lightMapIntensity,t(c.lightMap,m.lightMapTransform)),c.aoMap&&(m.aoMap.value=c.aoMap,m.aoMapIntensity.value=c.aoMapIntensity,t(c.aoMap,m.aoMapTransform))}function a(m,c){m.diffuse.value.copy(c.color),m.opacity.value=c.opacity,c.map&&(m.map.value=c.map,t(c.map,m.mapTransform))}function o(m,c){m.dashSize.value=c.dashSize,m.totalSize.value=c.dashSize+c.gapSize,m.scale.value=c.scale}function h(m,c,S,M){m.diffuse.value.copy(c.color),m.opacity.value=c.opacity,m.size.value=c.size*S,m.scale.value=M*.5,c.map&&(m.map.value=c.map,t(c.map,m.uvTransform)),c.alphaMap&&(m.alphaMap.value=c.alphaMap,t(c.alphaMap,m.alphaMapTransform)),c.alphaTest>0&&(m.alphaTest.value=c.alphaTest)}function l(m,c){m.diffuse.value.copy(c.color),m.opacity.value=c.opacity,m.rotation.value=c.rotation,c.map&&(m.map.value=c.map,t(c.map,m.mapTransform)),c.alphaMap&&(m.alphaMap.value=c.alphaMap,t(c.alphaMap,m.alphaMapTransform)),c.alphaTest>0&&(m.alphaTest.value=c.alphaTest)}function d(m,c){m.specular.value.copy(c.specular),m.shininess.value=Math.max(c.shininess,1e-4)}function u(m,c){c.gradientMap&&(m.gradientMap.value=c.gradientMap)}function f(m,c){m.metalness.value=c.metalness,c.metalnessMap&&(m.metalnessMap.value=c.metalnessMap,t(c.metalnessMap,m.metalnessMapTransform)),m.roughness.value=c.roughness,c.roughnessMap&&(m.roughnessMap.value=c.roughnessMap,t(c.roughnessMap,m.roughnessMapTransform)),c.envMap&&(m.envMapIntensity.value=c.envMapIntensity)}function p(m,c,S){m.ior.value=c.ior,c.sheen>0&&(m.sheenColor.value.copy(c.sheenColor).multiplyScalar(c.sheen),m.sheenRoughness.value=c.sheenRoughness,c.sheenColorMap&&(m.sheenColorMap.value=c.sheenColorMap,t(c.sheenColorMap,m.sheenColorMapTransform)),c.sheenRoughnessMap&&(m.sheenRoughnessMap.value=c.sheenRoughnessMap,t(c.sheenRoughnessMap,m.sheenRoughnessMapTransform))),c.clearcoat>0&&(m.clearcoat.value=c.clearcoat,m.clearcoatRoughness.value=c.clearcoatRoughness,c.clearcoatMap&&(m.clearcoatMap.value=c.clearcoatMap,t(c.clearcoatMap,m.clearcoatMapTransform)),c.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=c.clearcoatRoughnessMap,t(c.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),c.clearcoatNormalMap&&(m.clearcoatNormalMap.value=c.clearcoatNormalMap,t(c.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(c.clearcoatNormalScale),c.side===Ut&&m.clearcoatNormalScale.value.negate())),c.dispersion>0&&(m.dispersion.value=c.dispersion),c.iridescence>0&&(m.iridescence.value=c.iridescence,m.iridescenceIOR.value=c.iridescenceIOR,m.iridescenceThicknessMinimum.value=c.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=c.iridescenceThicknessRange[1],c.iridescenceMap&&(m.iridescenceMap.value=c.iridescenceMap,t(c.iridescenceMap,m.iridescenceMapTransform)),c.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=c.iridescenceThicknessMap,t(c.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),c.transmission>0&&(m.transmission.value=c.transmission,m.transmissionSamplerMap.value=S.texture,m.transmissionSamplerSize.value.set(S.width,S.height),c.transmissionMap&&(m.transmissionMap.value=c.transmissionMap,t(c.transmissionMap,m.transmissionMapTransform)),m.thickness.value=c.thickness,c.thicknessMap&&(m.thicknessMap.value=c.thicknessMap,t(c.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=c.attenuationDistance,m.attenuationColor.value.copy(c.attenuationColor)),c.anisotropy>0&&(m.anisotropyVector.value.set(c.anisotropy*Math.cos(c.anisotropyRotation),c.anisotropy*Math.sin(c.anisotropyRotation)),c.anisotropyMap&&(m.anisotropyMap.value=c.anisotropyMap,t(c.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=c.specularIntensity,m.specularColor.value.copy(c.specularColor),c.specularColorMap&&(m.specularColorMap.value=c.specularColorMap,t(c.specularColorMap,m.specularColorMapTransform)),c.specularIntensityMap&&(m.specularIntensityMap.value=c.specularIntensityMap,t(c.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,c){c.matcap&&(m.matcap.value=c.matcap)}function v(m,c){let S=e.get(c).light;m.referencePosition.value.setFromMatrixPosition(S.matrixWorld),m.nearDistance.value=S.shadow.camera.near,m.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:r}}function jg(i,e,t,n){let r={},s={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function h(S,M){let _=M.program;n.uniformBlockBinding(S,_)}function l(S,M){let _=r[S.id];_===void 0&&(g(S),_=d(S),r[S.id]=_,S.addEventListener("dispose",m));let T=M.program;n.updateUBOMapping(S,T);let C=e.render.frame;s[S.id]!==C&&(f(S),s[S.id]=C)}function d(S){let M=u();S.__bindingPointIndex=M;let _=i.createBuffer(),T=S.__size,C=S.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,T,C),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,_),_}function u(){for(let S=0;S<o;S++)if(a.indexOf(S)===-1)return a.push(S),S;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(S){let M=r[S.id],_=S.uniforms,T=S.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let C=0,D=_.length;C<D;C++){let I=Array.isArray(_[C])?_[C]:[_[C]];for(let E=0,x=I.length;E<x;E++){let P=I[E];if(p(P,C,E,T)===!0){let N=P.__offset,q=Array.isArray(P.value)?P.value:[P.value],Y=0;for(let $=0;$<q.length;$++){let j=q[$],ae=v(j);typeof j=="number"||typeof j=="boolean"?(P.__data[0]=j,i.bufferSubData(i.UNIFORM_BUFFER,N+Y,P.__data)):j.isMatrix3?(P.__data[0]=j.elements[0],P.__data[1]=j.elements[1],P.__data[2]=j.elements[2],P.__data[3]=0,P.__data[4]=j.elements[3],P.__data[5]=j.elements[4],P.__data[6]=j.elements[5],P.__data[7]=0,P.__data[8]=j.elements[6],P.__data[9]=j.elements[7],P.__data[10]=j.elements[8],P.__data[11]=0):(j.toArray(P.__data,Y),Y+=ae.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,N,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(S,M,_,T){let C=S.value,D=M+"_"+_;if(T[D]===void 0)return typeof C=="number"||typeof C=="boolean"?T[D]=C:T[D]=C.clone(),!0;{let I=T[D];if(typeof C=="number"||typeof C=="boolean"){if(I!==C)return T[D]=C,!0}else if(I.equals(C)===!1)return I.copy(C),!0}return!1}function g(S){let M=S.uniforms,_=0,T=16;for(let D=0,I=M.length;D<I;D++){let E=Array.isArray(M[D])?M[D]:[M[D]];for(let x=0,P=E.length;x<P;x++){let N=E[x],q=Array.isArray(N.value)?N.value:[N.value];for(let Y=0,$=q.length;Y<$;Y++){let j=q[Y],ae=v(j),H=_%T,se=H%ae.boundary,fe=H+se;_+=se,fe!==0&&T-fe<ae.storage&&(_+=T-fe),N.__data=new Float32Array(ae.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=_,_+=ae.storage}}}let C=_%T;return C>0&&(_+=T-C),S.__size=_,S.__cache={},this}function v(S){let M={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(M.boundary=4,M.storage=4):S.isVector2?(M.boundary=8,M.storage=8):S.isVector3||S.isColor?(M.boundary=16,M.storage=12):S.isVector4?(M.boundary=16,M.storage=16):S.isMatrix3?(M.boundary=48,M.storage=48):S.isMatrix4?(M.boundary=64,M.storage=64):S.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",S),M}function m(S){let M=S.target;M.removeEventListener("dispose",m);let _=a.indexOf(M.__bindingPointIndex);a.splice(_,1),i.deleteBuffer(r[M.id]),delete r[M.id],delete s[M.id]}function c(){for(let S in r)i.deleteBuffer(r[S]);a=[],r={},s={}}return{bind:h,update:l,dispose:c}}var $a=class{constructor(e={}){let{canvas:t=nh(),context:n=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:h=!0,preserveDrawingBuffer:l=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let g=new Uint32Array(4),v=new Int32Array(4),m=null,c=null,S=[],M=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=In,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let _=this,T=!1;this._outputColorSpace=St;let C=0,D=0,I=null,E=-1,x=null,P=new rt,N=new rt,q=null,Y=new Ge(0),$=0,j=t.width,ae=t.height,H=1,se=null,fe=null,xe=new rt(0,0,j,ae),Le=new rt(0,0,j,ae),qe=!1,Ke=new er,ze=!1,Z=!1,ee=new tt,me=new L,ye=new rt,Me={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ve=!1;function lt(){return I===null?H:1}let R=n;function et(y,U){return t.getContext(y,U)}try{let y={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:h,preserveDrawingBuffer:l,powerPreference:d,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",de,!1),t.addEventListener("webglcontextrestored",Se,!1),t.addEventListener("webglcontextcreationerror",ce,!1),R===null){let U="webgl2";if(R=et(U,y),R===null)throw et(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(y){throw console.error("THREE.WebGLRenderer: "+y.message),y}let Be,De,Ae,it,we,Oe,ht,ot,w,b,G,A,k,F,ne,te,J,re,V,oe,pe,_e,le,Pe;function B(){Be=new um(R),Be.init(),_e=new Vg(R,Be),De=new rm(R,Be,e,_e),Ae=new Gg(R,Be),De.reversedDepthBuffer&&f&&Ae.buffers.depth.setReversed(!0),it=new pm(R),we=new Tg,Oe=new zg(R,Be,Ae,we,De,_e,it),ht=new am(_),ot=new hm(_),w=new _d(R),le=new nm(R,w),b=new dm(R,w,it,le),G=new gm(R,b,w,it),V=new mm(R,De,Oe),te=new sm(we),A=new wg(_,ht,ot,Be,De,le,te),k=new Xg(_,we),F=new Pg,ne=new Ig(Be),re=new tm(_,ht,ot,Ae,G,p,h),J=new Og(_,G,De),Pe=new jg(R,it,De,Ae),oe=new im(R,Be,it),pe=new fm(R,Be,it),it.programs=A.programs,_.capabilities=De,_.extensions=Be,_.properties=we,_.renderLists=F,_.shadowMap=J,_.state=Ae,_.info=it}B();let ie=new wl(_,R);this.xr=ie,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let y=Be.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){let y=Be.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(y){y!==void 0&&(H=y,this.setSize(j,ae,!1))},this.getSize=function(y){return y.set(j,ae)},this.setSize=function(y,U,W=!0){if(ie.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}j=y,ae=U,t.width=Math.floor(y*H),t.height=Math.floor(U*H),W===!0&&(t.style.width=y+"px",t.style.height=U+"px"),this.setViewport(0,0,y,U)},this.getDrawingBufferSize=function(y){return y.set(j*H,ae*H).floor()},this.setDrawingBufferSize=function(y,U,W){j=y,ae=U,H=W,t.width=Math.floor(y*W),t.height=Math.floor(U*W),this.setViewport(0,0,y,U)},this.getCurrentViewport=function(y){return y.copy(P)},this.getViewport=function(y){return y.copy(xe)},this.setViewport=function(y,U,W,z){y.isVector4?xe.set(y.x,y.y,y.z,y.w):xe.set(y,U,W,z),Ae.viewport(P.copy(xe).multiplyScalar(H).round())},this.getScissor=function(y){return y.copy(Le)},this.setScissor=function(y,U,W,z){y.isVector4?Le.set(y.x,y.y,y.z,y.w):Le.set(y,U,W,z),Ae.scissor(N.copy(Le).multiplyScalar(H).round())},this.getScissorTest=function(){return qe},this.setScissorTest=function(y){Ae.setScissorTest(qe=y)},this.setOpaqueSort=function(y){se=y},this.setTransparentSort=function(y){fe=y},this.getClearColor=function(y){return y.copy(re.getClearColor())},this.setClearColor=function(){re.setClearColor(...arguments)},this.getClearAlpha=function(){return re.getClearAlpha()},this.setClearAlpha=function(){re.setClearAlpha(...arguments)},this.clear=function(y=!0,U=!0,W=!0){let z=0;if(y){let O=!1;if(I!==null){let ue=I.texture.format;O=ue===_a||ue===va||ue===ba}if(O){let ue=I.texture.type,X=ue===Kt||ue===ni||ue===ir||ue===ii||ue===pa||ue===ma,K=re.getClearColor(),he=re.getClearAlpha(),ge=K.r,Ee=K.g,be=K.b;X?(g[0]=ge,g[1]=Ee,g[2]=be,g[3]=he,R.clearBufferuiv(R.COLOR,0,g)):(v[0]=ge,v[1]=Ee,v[2]=be,v[3]=he,R.clearBufferiv(R.COLOR,0,v))}else z|=R.COLOR_BUFFER_BIT}U&&(z|=R.DEPTH_BUFFER_BIT),W&&(z|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),R.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",de,!1),t.removeEventListener("webglcontextrestored",Se,!1),t.removeEventListener("webglcontextcreationerror",ce,!1),re.dispose(),F.dispose(),ne.dispose(),we.dispose(),ht.dispose(),ot.dispose(),G.dispose(),le.dispose(),Pe.dispose(),A.dispose(),ie.dispose(),ie.removeEventListener("sessionstart",xt),ie.removeEventListener("sessionend",dr),rn.stop()};function de(y){y.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),T=!0}function Se(){console.log("THREE.WebGLRenderer: Context Restored."),T=!1;let y=it.autoReset,U=J.enabled,W=J.autoUpdate,z=J.needsUpdate,O=J.type;B(),it.autoReset=y,J.enabled=U,J.autoUpdate=W,J.needsUpdate=z,J.type=O}function ce(y){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function Q(y){let U=y.target;U.removeEventListener("dispose",Q),Te(U)}function Te(y){ke(y),we.remove(y)}function ke(y){let U=we.get(y).programs;U!==void 0&&(U.forEach(function(W){A.releaseProgram(W)}),y.isShaderMaterial&&A.releaseShaderCache(y))}this.renderBufferDirect=function(y,U,W,z,O,ue){U===null&&(U=Me);let X=O.isMesh&&O.matrixWorld.determinant()<0,K=hs(y,U,W,z,O);Ae.setMaterial(z,X);let he=W.index,ge=1;if(z.wireframe===!0){if(he=b.getWireframeAttribute(W),he===void 0)return;ge=2}let Ee=W.drawRange,be=W.attributes.position,Re=Ee.start*ge,Ue=(Ee.start+Ee.count)*ge;ue!==null&&(Re=Math.max(Re,ue.start*ge),Ue=Math.min(Ue,(ue.start+ue.count)*ge)),he!==null?(Re=Math.max(Re,0),Ue=Math.min(Ue,he.count)):be!=null&&(Re=Math.max(Re,0),Ue=Math.min(Ue,be.count));let Ze=Ue-Re;if(Ze<0||Ze===1/0)return;le.setup(O,z,K,W,he);let $e,Ie=oe;if(he!==null&&($e=w.get(he),Ie=pe,Ie.setIndex($e)),O.isMesh)z.wireframe===!0?(Ae.setLineWidth(z.wireframeLinewidth*lt()),Ie.setMode(R.LINES)):Ie.setMode(R.TRIANGLES);else if(O.isLine){let Ce=z.linewidth;Ce===void 0&&(Ce=1),Ae.setLineWidth(Ce*lt()),O.isLineSegments?Ie.setMode(R.LINES):O.isLineLoop?Ie.setMode(R.LINE_LOOP):Ie.setMode(R.LINE_STRIP)}else O.isPoints?Ie.setMode(R.POINTS):O.isSprite&&Ie.setMode(R.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)Yi("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Ie.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(Be.get("WEBGL_multi_draw"))Ie.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let Ce=O._multiDrawStarts,Xe=O._multiDrawCounts,Ne=O._multiDrawCount,mt=he?w.get(he).bytesPerElement:1,Zt=we.get(z).currentProgram.getUniforms();for(let Ht=0;Ht<Ne;Ht++)Zt.setValue(R,"_gl_DrawID",Ht),Ie.render(Ce[Ht]/mt,Xe[Ht])}else if(O.isInstancedMesh)Ie.renderInstances(Re,Ze,O.count);else if(W.isInstancedBufferGeometry){let Ce=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Xe=Math.min(W.instanceCount,Ce);Ie.renderInstances(Re,Ze,Xe)}else Ie.render(Re,Ze)};function He(y,U,W){y.transparent===!0&&y.side===xn&&y.forceSinglePass===!1?(y.side=Ut,y.needsUpdate=!0,ai(y,U,W),y.side=Fn,y.needsUpdate=!0,ai(y,U,W),y.side=xn):ai(y,U,W)}this.compile=function(y,U,W=null){W===null&&(W=y),c=ne.get(W),c.init(U),M.push(c),W.traverseVisible(function(O){O.isLight&&O.layers.test(U.layers)&&(c.pushLight(O),O.castShadow&&c.pushShadow(O))}),y!==W&&y.traverseVisible(function(O){O.isLight&&O.layers.test(U.layers)&&(c.pushLight(O),O.castShadow&&c.pushShadow(O))}),c.setupLights();let z=new Set;return y.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let ue=O.material;if(ue)if(Array.isArray(ue))for(let X=0;X<ue.length;X++){let K=ue[X];He(K,W,O),z.add(K)}else He(ue,W,O),z.add(ue)}),c=M.pop(),z},this.compileAsync=function(y,U,W=null){let z=this.compile(y,U,W);return new Promise(O=>{function ue(){if(z.forEach(function(X){we.get(X).currentProgram.isReady()&&z.delete(X)}),z.size===0){O(y);return}setTimeout(ue,10)}Be.get("KHR_parallel_shader_compile")!==null?ue():setTimeout(ue,10)})};let Je=null;function Ot(y){Je&&Je(y)}function xt(){rn.stop()}function dr(){rn.start()}let rn=new Ph;rn.setAnimationLoop(Ot),typeof self<"u"&&rn.setContext(self),this.setAnimationLoop=function(y){Je=y,ie.setAnimationLoop(y),y===null?rn.stop():rn.start()},ie.addEventListener("sessionstart",xt),ie.addEventListener("sessionend",dr),this.render=function(y,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;if(y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),ie.enabled===!0&&ie.isPresenting===!0&&(ie.cameraAutoUpdate===!0&&ie.updateCamera(U),U=ie.getCamera()),y.isScene===!0&&y.onBeforeRender(_,y,U,I),c=ne.get(y,M.length),c.init(U),M.push(c),ee.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),Ke.setFromProjectionMatrix(ee,ln,U.reversedDepth),Z=this.localClippingEnabled,ze=te.init(this.clippingPlanes,Z),m=F.get(y,S.length),m.init(),S.push(m),ie.enabled===!0&&ie.isPresenting===!0){let ue=_.xr.getDepthSensingMesh();ue!==null&&Di(ue,U,-1/0,_.sortObjects)}Di(y,U,0,_.sortObjects),m.finish(),_.sortObjects===!0&&m.sort(se,fe),Ve=ie.enabled===!1||ie.isPresenting===!1||ie.hasDepthSensing()===!1,Ve&&re.addToRenderList(m,y),this.info.render.frame++,ze===!0&&te.beginShadows();let W=c.state.shadowsArray;J.render(W,y,U),ze===!0&&te.endShadows(),this.info.autoReset===!0&&this.info.reset();let z=m.opaque,O=m.transmissive;if(c.setupLights(),U.isArrayCamera){let ue=U.cameras;if(O.length>0)for(let X=0,K=ue.length;X<K;X++){let he=ue[X];An(z,O,y,he)}Ve&&re.render(y);for(let X=0,K=ue.length;X<K;X++){let he=ue[X];fr(m,y,he,he.viewport)}}else O.length>0&&An(z,O,y,U),Ve&&re.render(y),fr(m,y,U);I!==null&&D===0&&(Oe.updateMultisampleRenderTarget(I),Oe.updateRenderTargetMipmap(I)),y.isScene===!0&&y.onAfterRender(_,y,U),le.resetDefaultState(),E=-1,x=null,M.pop(),M.length>0?(c=M[M.length-1],ze===!0&&te.setGlobalState(_.clippingPlanes,c.state.camera)):c=null,S.pop(),S.length>0?m=S[S.length-1]:m=null};function Di(y,U,W,z){if(y.visible===!1)return;if(y.layers.test(U.layers)){if(y.isGroup)W=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(U);else if(y.isLight)c.pushLight(y),y.castShadow&&c.pushShadow(y);else if(y.isSprite){if(!y.frustumCulled||Ke.intersectsSprite(y)){z&&ye.setFromMatrixPosition(y.matrixWorld).applyMatrix4(ee);let X=G.update(y),K=y.material;K.visible&&m.push(y,X,K,W,ye.z,null)}}else if((y.isMesh||y.isLine||y.isPoints)&&(!y.frustumCulled||Ke.intersectsObject(y))){let X=G.update(y),K=y.material;if(z&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),ye.copy(y.boundingSphere.center)):(X.boundingSphere===null&&X.computeBoundingSphere(),ye.copy(X.boundingSphere.center)),ye.applyMatrix4(y.matrixWorld).applyMatrix4(ee)),Array.isArray(K)){let he=X.groups;for(let ge=0,Ee=he.length;ge<Ee;ge++){let be=he[ge],Re=K[be.materialIndex];Re&&Re.visible&&m.push(y,X,Re,W,ye.z,be)}}else K.visible&&m.push(y,X,K,W,ye.z,null)}}let ue=y.children;for(let X=0,K=ue.length;X<K;X++)Di(ue[X],U,W,z)}function fr(y,U,W,z){let O=y.opaque,ue=y.transmissive,X=y.transparent;c.setupLightsView(W),ze===!0&&te.setGlobalState(_.clippingPlanes,W),z&&Ae.viewport(P.copy(z)),O.length>0&&ft(O,U,W),ue.length>0&&ft(ue,U,W),X.length>0&&ft(X,U,W),Ae.buffers.depth.setTest(!0),Ae.buffers.depth.setMask(!0),Ae.buffers.color.setMask(!0),Ae.setPolygonOffset(!1)}function An(y,U,W,z){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;c.state.transmissionRenderTarget[z.id]===void 0&&(c.state.transmissionRenderTarget[z.id]=new kt(1,1,{generateMipmaps:!0,type:Be.has("EXT_color_buffer_half_float")||Be.has("EXT_color_buffer_float")?kn:Kt,minFilter:ti,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Qe.workingColorSpace}));let ue=c.state.transmissionRenderTarget[z.id],X=z.viewport||P;ue.setSize(X.z*_.transmissionResolutionScale,X.w*_.transmissionResolutionScale);let K=_.getRenderTarget(),he=_.getActiveCubeFace(),ge=_.getActiveMipmapLevel();_.setRenderTarget(ue),_.getClearColor(Y),$=_.getClearAlpha(),$<1&&_.setClearColor(16777215,.5),_.clear(),Ve&&re.render(W);let Ee=_.toneMapping;_.toneMapping=In;let be=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),c.setupLightsView(z),ze===!0&&te.setGlobalState(_.clippingPlanes,z),ft(y,W,z),Oe.updateMultisampleRenderTarget(ue),Oe.updateRenderTargetMipmap(ue),Be.has("WEBGL_multisampled_render_to_texture")===!1){let Re=!1;for(let Ue=0,Ze=U.length;Ue<Ze;Ue++){let $e=U[Ue],Ie=$e.object,Ce=$e.geometry,Xe=$e.material,Ne=$e.group;if(Xe.side===xn&&Ie.layers.test(z.layers)){let mt=Xe.side;Xe.side=Ut,Xe.needsUpdate=!0,Nn(Ie,W,z,Ce,Xe,Ne),Xe.side=mt,Xe.needsUpdate=!0,Re=!0}}Re===!0&&(Oe.updateMultisampleRenderTarget(ue),Oe.updateRenderTargetMipmap(ue))}_.setRenderTarget(K,he,ge),_.setClearColor(Y,$),be!==void 0&&(z.viewport=be),_.toneMapping=Ee}function ft(y,U,W){let z=U.isScene===!0?U.overrideMaterial:null;for(let O=0,ue=y.length;O<ue;O++){let X=y[O],K=X.object,he=X.geometry,ge=X.group,Ee=X.material;Ee.allowOverride===!0&&z!==null&&(Ee=z),K.layers.test(W.layers)&&Nn(K,U,W,he,Ee,ge)}}function Nn(y,U,W,z,O,ue){y.onBeforeRender(_,U,W,z,O,ue),y.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),O.onBeforeRender(_,U,W,z,y,ue),O.transparent===!0&&O.side===xn&&O.forceSinglePass===!1?(O.side=Ut,O.needsUpdate=!0,_.renderBufferDirect(W,U,z,O,y,ue),O.side=Fn,O.needsUpdate=!0,_.renderBufferDirect(W,U,z,O,y,ue),O.side=xn):_.renderBufferDirect(W,U,z,O,y,ue),y.onAfterRender(_,U,W,z,O,ue)}function ai(y,U,W){U.isScene!==!0&&(U=Me);let z=we.get(y),O=c.state.lights,ue=c.state.shadowsArray,X=O.state.version,K=A.getParameters(y,O.state,ue,U,W),he=A.getProgramCacheKey(K),ge=z.programs;z.environment=y.isMeshStandardMaterial?U.environment:null,z.fog=U.fog,z.envMap=(y.isMeshStandardMaterial?ot:ht).get(y.envMap||z.environment),z.envMapRotation=z.environment!==null&&y.envMap===null?U.environmentRotation:y.envMapRotation,ge===void 0&&(y.addEventListener("dispose",Q),ge=new Map,z.programs=ge);let Ee=ge.get(he);if(Ee!==void 0){if(z.currentProgram===Ee&&z.lightsStateVersion===X)return oi(y,K),Ee}else K.uniforms=A.getUniforms(y),y.onBeforeCompile(K,_),Ee=A.acquireProgram(K,he),ge.set(he,Ee),z.uniforms=K.uniforms;let be=z.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(be.clippingPlanes=te.uniform),oi(y,K),z.needsLights=us(y),z.lightsStateVersion=X,z.needsLights&&(be.ambientLightColor.value=O.state.ambient,be.lightProbe.value=O.state.probe,be.directionalLights.value=O.state.directional,be.directionalLightShadows.value=O.state.directionalShadow,be.spotLights.value=O.state.spot,be.spotLightShadows.value=O.state.spotShadow,be.rectAreaLights.value=O.state.rectArea,be.ltc_1.value=O.state.rectAreaLTC1,be.ltc_2.value=O.state.rectAreaLTC2,be.pointLights.value=O.state.point,be.pointLightShadows.value=O.state.pointShadow,be.hemisphereLights.value=O.state.hemi,be.directionalShadowMap.value=O.state.directionalShadowMap,be.directionalShadowMatrix.value=O.state.directionalShadowMatrix,be.spotShadowMap.value=O.state.spotShadowMap,be.spotLightMatrix.value=O.state.spotLightMatrix,be.spotLightMap.value=O.state.spotLightMap,be.pointShadowMap.value=O.state.pointShadowMap,be.pointShadowMatrix.value=O.state.pointShadowMatrix),z.currentProgram=Ee,z.uniformsList=null,Ee}function Bt(y){if(y.uniformsList===null){let U=y.currentProgram.getUniforms();y.uniformsList=or.seqWithValue(U.seq,y.uniforms)}return y.uniformsList}function oi(y,U){let W=we.get(y);W.outputColorSpace=U.outputColorSpace,W.batching=U.batching,W.batchingColor=U.batchingColor,W.instancing=U.instancing,W.instancingColor=U.instancingColor,W.instancingMorph=U.instancingMorph,W.skinning=U.skinning,W.morphTargets=U.morphTargets,W.morphNormals=U.morphNormals,W.morphColors=U.morphColors,W.morphTargetsCount=U.morphTargetsCount,W.numClippingPlanes=U.numClippingPlanes,W.numIntersection=U.numClipIntersection,W.vertexAlphas=U.vertexAlphas,W.vertexTangents=U.vertexTangents,W.toneMapping=U.toneMapping}function hs(y,U,W,z,O){U.isScene!==!0&&(U=Me),Oe.resetTextureUnits();let ue=U.fog,X=z.isMeshStandardMaterial?U.environment:null,K=I===null?_.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:bi,he=(z.isMeshStandardMaterial?ot:ht).get(z.envMap||X),ge=z.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Ee=!!W.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),be=!!W.morphAttributes.position,Re=!!W.morphAttributes.normal,Ue=!!W.morphAttributes.color,Ze=In;z.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(Ze=_.toneMapping);let $e=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Ie=$e!==void 0?$e.length:0,Ce=we.get(z),Xe=c.state.lights;if(ze===!0&&(Z===!0||y!==x)){let Lt=y===x&&z.id===E;te.setState(z,y,Lt)}let Ne=!1;z.version===Ce.__version?(Ce.needsLights&&Ce.lightsStateVersion!==Xe.state.version||Ce.outputColorSpace!==K||O.isBatchedMesh&&Ce.batching===!1||!O.isBatchedMesh&&Ce.batching===!0||O.isBatchedMesh&&Ce.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Ce.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Ce.instancing===!1||!O.isInstancedMesh&&Ce.instancing===!0||O.isSkinnedMesh&&Ce.skinning===!1||!O.isSkinnedMesh&&Ce.skinning===!0||O.isInstancedMesh&&Ce.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Ce.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Ce.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Ce.instancingMorph===!1&&O.morphTexture!==null||Ce.envMap!==he||z.fog===!0&&Ce.fog!==ue||Ce.numClippingPlanes!==void 0&&(Ce.numClippingPlanes!==te.numPlanes||Ce.numIntersection!==te.numIntersection)||Ce.vertexAlphas!==ge||Ce.vertexTangents!==Ee||Ce.morphTargets!==be||Ce.morphNormals!==Re||Ce.morphColors!==Ue||Ce.toneMapping!==Ze||Ce.morphTargetsCount!==Ie)&&(Ne=!0):(Ne=!0,Ce.__version=z.version);let mt=Ce.currentProgram;Ne===!0&&(mt=ai(z,U,O));let Zt=!1,Ht=!1,mr=!1,ut=mt.getUniforms(),$t=Ce.uniforms;if(Ae.useProgram(mt.program)&&(Zt=!0,Ht=!0,mr=!0),z.id!==E&&(E=z.id,Ht=!0),Zt||x!==y){Ae.buffers.depth.getReversed()&&y.reversedDepth!==!0&&(y._reversedDepth=!0,y.updateProjectionMatrix()),ut.setValue(R,"projectionMatrix",y.projectionMatrix),ut.setValue(R,"viewMatrix",y.matrixWorldInverse);let Nt=ut.map.cameraPosition;Nt!==void 0&&Nt.setValue(R,me.setFromMatrixPosition(y.matrixWorld)),De.logarithmicDepthBuffer&&ut.setValue(R,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&ut.setValue(R,"isOrthographic",y.isOrthographicCamera===!0),x!==y&&(x=y,Ht=!0,mr=!0)}if(O.isSkinnedMesh){ut.setOptional(R,O,"bindMatrix"),ut.setOptional(R,O,"bindMatrixInverse");let Lt=O.skeleton;Lt&&(Lt.boneTexture===null&&Lt.computeBoneTexture(),ut.setValue(R,"boneTexture",Lt.boneTexture,Oe))}O.isBatchedMesh&&(ut.setOptional(R,O,"batchingTexture"),ut.setValue(R,"batchingTexture",O._matricesTexture,Oe),ut.setOptional(R,O,"batchingIdTexture"),ut.setValue(R,"batchingIdTexture",O._indirectTexture,Oe),ut.setOptional(R,O,"batchingColorTexture"),O._colorsTexture!==null&&ut.setValue(R,"batchingColorTexture",O._colorsTexture,Oe));let Qt=W.morphAttributes;if((Qt.position!==void 0||Qt.normal!==void 0||Qt.color!==void 0)&&V.update(O,W,mt),(Ht||Ce.receiveShadow!==O.receiveShadow)&&(Ce.receiveShadow=O.receiveShadow,ut.setValue(R,"receiveShadow",O.receiveShadow)),z.isMeshGouraudMaterial&&z.envMap!==null&&($t.envMap.value=he,$t.flipEnvMap.value=he.isCubeTexture&&he.isRenderTargetTexture===!1?-1:1),z.isMeshStandardMaterial&&z.envMap===null&&U.environment!==null&&($t.envMapIntensity.value=U.environmentIntensity),Ht&&(ut.setValue(R,"toneMappingExposure",_.toneMappingExposure),Ce.needsLights&&pr($t,mr),ue&&z.fog===!0&&k.refreshFogUniforms($t,ue),k.refreshMaterialUniforms($t,z,H,ae,c.state.transmissionRenderTarget[y.id]),or.upload(R,Bt(Ce),$t,Oe)),z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(or.upload(R,Bt(Ce),$t,Oe),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&ut.setValue(R,"center",O.center),ut.setValue(R,"modelViewMatrix",O.modelViewMatrix),ut.setValue(R,"normalMatrix",O.normalMatrix),ut.setValue(R,"modelMatrix",O.matrixWorld),z.isShaderMaterial||z.isRawShaderMaterial){let Lt=z.uniformsGroups;for(let Nt=0,ho=Lt.length;Nt<ho;Nt++){let ci=Lt[Nt];Pe.update(ci,mt),Pe.bind(ci,mt)}}return mt}function pr(y,U){y.ambientLightColor.needsUpdate=U,y.lightProbe.needsUpdate=U,y.directionalLights.needsUpdate=U,y.directionalLightShadows.needsUpdate=U,y.pointLights.needsUpdate=U,y.pointLightShadows.needsUpdate=U,y.spotLights.needsUpdate=U,y.spotLightShadows.needsUpdate=U,y.rectAreaLights.needsUpdate=U,y.hemisphereLights.needsUpdate=U}function us(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return D},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(y,U,W){let z=we.get(y);z.__autoAllocateDepthBuffer=y.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),we.get(y.texture).__webglTexture=U,we.get(y.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:W,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(y,U){let W=we.get(y);W.__webglFramebuffer=U,W.__useDefaultFramebuffer=U===void 0};let ds=R.createFramebuffer();this.setRenderTarget=function(y,U=0,W=0){I=y,C=U,D=W;let z=!0,O=null,ue=!1,X=!1;if(y){let he=we.get(y);if(he.__useDefaultFramebuffer!==void 0)Ae.bindFramebuffer(R.FRAMEBUFFER,null),z=!1;else if(he.__webglFramebuffer===void 0)Oe.setupRenderTarget(y);else if(he.__hasExternalTextures)Oe.rebindTextures(y,we.get(y.texture).__webglTexture,we.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){let be=y.depthTexture;if(he.__boundDepthTexture!==be){if(be!==null&&we.has(be)&&(y.width!==be.image.width||y.height!==be.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Oe.setupDepthRenderbuffer(y)}}let ge=y.texture;(ge.isData3DTexture||ge.isDataArrayTexture||ge.isCompressedArrayTexture)&&(X=!0);let Ee=we.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(Ee[U])?O=Ee[U][W]:O=Ee[U],ue=!0):y.samples>0&&Oe.useMultisampledRTT(y)===!1?O=we.get(y).__webglMultisampledFramebuffer:Array.isArray(Ee)?O=Ee[W]:O=Ee,P.copy(y.viewport),N.copy(y.scissor),q=y.scissorTest}else P.copy(xe).multiplyScalar(H).floor(),N.copy(Le).multiplyScalar(H).floor(),q=qe;if(W!==0&&(O=ds),Ae.bindFramebuffer(R.FRAMEBUFFER,O)&&z&&Ae.drawBuffers(y,O),Ae.viewport(P),Ae.scissor(N),Ae.setScissorTest(q),ue){let he=we.get(y.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+U,he.__webglTexture,W)}else if(X){let he=U;for(let ge=0;ge<y.textures.length;ge++){let Ee=we.get(y.textures[ge]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+ge,Ee.__webglTexture,W,he)}}else if(y!==null&&W!==0){let he=we.get(y.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,he.__webglTexture,W)}E=-1},this.readRenderTargetPixels=function(y,U,W,z,O,ue,X,K=0){if(!(y&&y.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let he=we.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&X!==void 0&&(he=he[X]),he){Ae.bindFramebuffer(R.FRAMEBUFFER,he);try{let ge=y.textures[K],Ee=ge.format,be=ge.type;if(!De.textureFormatReadable(Ee)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!De.textureTypeReadable(be)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=y.width-z&&W>=0&&W<=y.height-O&&(y.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+K),R.readPixels(U,W,z,O,_e.convert(Ee),_e.convert(be),ue))}finally{let ge=I!==null?we.get(I).__webglFramebuffer:null;Ae.bindFramebuffer(R.FRAMEBUFFER,ge)}}},this.readRenderTargetPixelsAsync=async function(y,U,W,z,O,ue,X,K=0){if(!(y&&y.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let he=we.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&X!==void 0&&(he=he[X]),he)if(U>=0&&U<=y.width-z&&W>=0&&W<=y.height-O){Ae.bindFramebuffer(R.FRAMEBUFFER,he);let ge=y.textures[K],Ee=ge.format,be=ge.type;if(!De.textureFormatReadable(Ee))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!De.textureTypeReadable(be))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Re=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,Re),R.bufferData(R.PIXEL_PACK_BUFFER,ue.byteLength,R.STREAM_READ),y.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+K),R.readPixels(U,W,z,O,_e.convert(Ee),_e.convert(be),0);let Ue=I!==null?we.get(I).__webglFramebuffer:null;Ae.bindFramebuffer(R.FRAMEBUFFER,Ue);let Ze=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await ih(R,Ze,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,Re),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,ue),R.deleteBuffer(Re),R.deleteSync(Ze),ue}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(y,U=null,W=0){let z=Math.pow(2,-W),O=Math.floor(y.image.width*z),ue=Math.floor(y.image.height*z),X=U!==null?U.x:0,K=U!==null?U.y:0;Oe.setTexture2D(y,0),R.copyTexSubImage2D(R.TEXTURE_2D,W,0,0,X,K,O,ue),Ae.unbindTexture()};let fs=R.createFramebuffer(),li=R.createFramebuffer();this.copyTextureToTexture=function(y,U,W=null,z=null,O=0,ue=null){ue===null&&(O!==0?(Yi("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ue=O,O=0):ue=0);let X,K,he,ge,Ee,be,Re,Ue,Ze,$e=y.isCompressedTexture?y.mipmaps[ue]:y.image;if(W!==null)X=W.max.x-W.min.x,K=W.max.y-W.min.y,he=W.isBox3?W.max.z-W.min.z:1,ge=W.min.x,Ee=W.min.y,be=W.isBox3?W.min.z:0;else{let Qt=Math.pow(2,-O);X=Math.floor($e.width*Qt),K=Math.floor($e.height*Qt),y.isDataArrayTexture?he=$e.depth:y.isData3DTexture?he=Math.floor($e.depth*Qt):he=1,ge=0,Ee=0,be=0}z!==null?(Re=z.x,Ue=z.y,Ze=z.z):(Re=0,Ue=0,Ze=0);let Ie=_e.convert(U.format),Ce=_e.convert(U.type),Xe;U.isData3DTexture?(Oe.setTexture3D(U,0),Xe=R.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(Oe.setTexture2DArray(U,0),Xe=R.TEXTURE_2D_ARRAY):(Oe.setTexture2D(U,0),Xe=R.TEXTURE_2D),R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,U.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,U.unpackAlignment);let Ne=R.getParameter(R.UNPACK_ROW_LENGTH),mt=R.getParameter(R.UNPACK_IMAGE_HEIGHT),Zt=R.getParameter(R.UNPACK_SKIP_PIXELS),Ht=R.getParameter(R.UNPACK_SKIP_ROWS),mr=R.getParameter(R.UNPACK_SKIP_IMAGES);R.pixelStorei(R.UNPACK_ROW_LENGTH,$e.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,$e.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,ge),R.pixelStorei(R.UNPACK_SKIP_ROWS,Ee),R.pixelStorei(R.UNPACK_SKIP_IMAGES,be);let ut=y.isDataArrayTexture||y.isData3DTexture,$t=U.isDataArrayTexture||U.isData3DTexture;if(y.isDepthTexture){let Qt=we.get(y),Lt=we.get(U),Nt=we.get(Qt.__renderTarget),ho=we.get(Lt.__renderTarget);Ae.bindFramebuffer(R.READ_FRAMEBUFFER,Nt.__webglFramebuffer),Ae.bindFramebuffer(R.DRAW_FRAMEBUFFER,ho.__webglFramebuffer);for(let ci=0;ci<he;ci++)ut&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,we.get(y).__webglTexture,O,be+ci),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,we.get(U).__webglTexture,ue,Ze+ci)),R.blitFramebuffer(ge,Ee,X,K,Re,Ue,X,K,R.DEPTH_BUFFER_BIT,R.NEAREST);Ae.bindFramebuffer(R.READ_FRAMEBUFFER,null),Ae.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(O!==0||y.isRenderTargetTexture||we.has(y)){let Qt=we.get(y),Lt=we.get(U);Ae.bindFramebuffer(R.READ_FRAMEBUFFER,fs),Ae.bindFramebuffer(R.DRAW_FRAMEBUFFER,li);for(let Nt=0;Nt<he;Nt++)ut?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,Qt.__webglTexture,O,be+Nt):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,Qt.__webglTexture,O),$t?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,Lt.__webglTexture,ue,Ze+Nt):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,Lt.__webglTexture,ue),O!==0?R.blitFramebuffer(ge,Ee,X,K,Re,Ue,X,K,R.COLOR_BUFFER_BIT,R.NEAREST):$t?R.copyTexSubImage3D(Xe,ue,Re,Ue,Ze+Nt,ge,Ee,X,K):R.copyTexSubImage2D(Xe,ue,Re,Ue,ge,Ee,X,K);Ae.bindFramebuffer(R.READ_FRAMEBUFFER,null),Ae.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else $t?y.isDataTexture||y.isData3DTexture?R.texSubImage3D(Xe,ue,Re,Ue,Ze,X,K,he,Ie,Ce,$e.data):U.isCompressedArrayTexture?R.compressedTexSubImage3D(Xe,ue,Re,Ue,Ze,X,K,he,Ie,$e.data):R.texSubImage3D(Xe,ue,Re,Ue,Ze,X,K,he,Ie,Ce,$e):y.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,ue,Re,Ue,X,K,Ie,Ce,$e.data):y.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,ue,Re,Ue,$e.width,$e.height,Ie,$e.data):R.texSubImage2D(R.TEXTURE_2D,ue,Re,Ue,X,K,Ie,Ce,$e);R.pixelStorei(R.UNPACK_ROW_LENGTH,Ne),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,mt),R.pixelStorei(R.UNPACK_SKIP_PIXELS,Zt),R.pixelStorei(R.UNPACK_SKIP_ROWS,Ht),R.pixelStorei(R.UNPACK_SKIP_IMAGES,mr),ue===0&&U.generateMipmaps&&R.generateMipmap(Xe),Ae.unbindTexture()},this.initRenderTarget=function(y){we.get(y).__webglFramebuffer===void 0&&Oe.setupRenderTarget(y)},this.initTexture=function(y){y.isCubeTexture?Oe.setTextureCube(y,0):y.isData3DTexture?Oe.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?Oe.setTexture2DArray(y,0):Oe.setTexture2D(y,0),Ae.unbindTexture()},this.resetState=function(){C=0,D=0,I=null,Ae.reset(),le.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ln}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Qe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Qe._getUnpackColorSpace()}};var Ih={type:"change"},Pl={type:"start"},Uh={type:"end"},eo=new Ji,kh=new tn,Yg=Math.cos(70*Mn.DEG2RAD),yt=new L,Vt=2*Math.PI,at={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Cl=1e-6,to=class extends Xr{constructor(e,t=null){super(e,t),this.state=at.NONE,this.target=new L,this.cursor=new L,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Qn.ROTATE,MIDDLE:Qn.DOLLY,RIGHT:Qn.PAN},this.touches={ONE:ei.ROTATE,TWO:ei.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new L,this._lastQuaternion=new nn,this._lastTargetPosition=new L,this._quat=new nn().setFromUnitVectors(e.up,new L(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new nr,this._sphericalDelta=new nr,this._scale=1,this._panOffset=new L,this._rotateStart=new Fe,this._rotateEnd=new Fe,this._rotateDelta=new Fe,this._panStart=new Fe,this._panEnd=new Fe,this._panDelta=new Fe,this._dollyStart=new Fe,this._dollyEnd=new Fe,this._dollyDelta=new Fe,this._dollyDirection=new L,this._mouse=new Fe,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Jg.bind(this),this._onPointerDown=Kg.bind(this),this._onPointerUp=Zg.bind(this),this._onContextMenu=r0.bind(this),this._onMouseWheel=e0.bind(this),this._onKeyDown=t0.bind(this),this._onTouchStart=n0.bind(this),this._onTouchMove=i0.bind(this),this._onMouseDown=$g.bind(this),this._onMouseMove=Qg.bind(this),this._interceptControlDown=s0.bind(this),this._interceptControlUp=a0.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Ih),this.update(),this.state=at.NONE}update(e=null){let t=this.object.position;yt.copy(t).sub(this.target),yt.applyQuaternion(this._quat),this._spherical.setFromVector3(yt),this.autoRotate&&this.state===at.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,r=this.maxAzimuthAngle;isFinite(n)&&isFinite(r)&&(n<-Math.PI?n+=Vt:n>Math.PI&&(n-=Vt),r<-Math.PI?r+=Vt:r>Math.PI&&(r-=Vt),n<=r?this._spherical.theta=Math.max(n,Math.min(r,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+r)/2?Math.max(n,this._spherical.theta):Math.min(r,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let s=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),s=a!=this._spherical.radius}if(yt.setFromSpherical(this._spherical),yt.applyQuaternion(this._quatInverse),t.copy(this.target).add(yt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=yt.length();a=this._clampDistance(o*this._scale);let h=o-a;this.object.position.addScaledVector(this._dollyDirection,h),this.object.updateMatrixWorld(),s=!!h}else if(this.object.isOrthographicCamera){let o=new L(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let h=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),s=h!==this.object.zoom;let l=new L(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(o),this.object.updateMatrixWorld(),a=yt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(eo.origin.copy(this.object.position),eo.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(eo.direction))<Yg?this.object.lookAt(this.target):(kh.setFromNormalAndCoplanarPoint(this.object.up,this.target),eo.intersectPlane(kh,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),s=!0)}return this._scale=1,this._performCursorZoom=!1,s||this._lastPosition.distanceToSquared(this.object.position)>Cl||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Cl||this._lastTargetPosition.distanceToSquared(this.target)>Cl?(this.dispatchEvent(Ih),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Vt/60*this.autoRotateSpeed*e:Vt/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){yt.setFromMatrixColumn(t,0),yt.multiplyScalar(-e),this._panOffset.add(yt)}_panUp(e,t){this.screenSpacePanning===!0?yt.setFromMatrixColumn(t,1):(yt.setFromMatrixColumn(t,0),yt.crossVectors(this.object.up,yt)),yt.multiplyScalar(e),this._panOffset.add(yt)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let r=this.object.position;yt.copy(r).sub(this.target);let s=yt.length();s*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*s/n.clientHeight,this.object.matrix),this._panUp(2*t*s/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),r=e-n.left,s=t-n.top,a=n.width,o=n.height;this._mouse.x=r/a*2-1,this._mouse.y=-(s/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Vt*this._rotateDelta.x/t.clientHeight),this._rotateUp(Vt*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Vt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Vt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Vt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Vt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateStart.set(n,r)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panStart.set(n,r)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,s=Math.sqrt(n*n+r*r);this._dollyStart.set(0,s)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),r=.5*(e.pageX+n.x),s=.5*(e.pageY+n.y);this._rotateEnd.set(r,s)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Vt*this._rotateDelta.x/t.clientHeight),this._rotateUp(Vt*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panEnd.set(n,r)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,s=Math.sqrt(n*n+r*r);this._dollyEnd.set(0,s),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new Fe,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function Kg(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function Jg(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function Zg(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Uh),this.state=at.NONE;break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function $g(i){let e;switch(i.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case Qn.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=at.DOLLY;break;case Qn.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=at.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=at.ROTATE}break;case Qn.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=at.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=at.PAN}break;default:this.state=at.NONE}this.state!==at.NONE&&this.dispatchEvent(Pl)}function Qg(i){switch(this.state){case at.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case at.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case at.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function e0(i){this.enabled===!1||this.enableZoom===!1||this.state!==at.NONE||(i.preventDefault(),this.dispatchEvent(Pl),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Uh))}function t0(i){this.enabled!==!1&&this._handleKeyDown(i)}function n0(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case ei.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=at.TOUCH_ROTATE;break;case ei.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=at.TOUCH_PAN;break;default:this.state=at.NONE}break;case 2:switch(this.touches.TWO){case ei.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=at.TOUCH_DOLLY_PAN;break;case ei.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=at.TOUCH_DOLLY_ROTATE;break;default:this.state=at.NONE}break;default:this.state=at.NONE}this.state!==at.NONE&&this.dispatchEvent(Pl)}function i0(i){switch(this._trackPointer(i),this.state){case at.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case at.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case at.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case at.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=at.NONE}}function r0(i){this.enabled!==!1&&i.preventDefault()}function s0(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function a0(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var no=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},o0=new Ln(-1,1,1,-1,0,1),Rl=class extends jt{constructor(){super(),this.setAttribute("position",new Gt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Gt([0,2,0,0,2,0],2))}},l0=new Rl,io=class{constructor(e){this._mesh=new dt(l0,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,o0)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var is={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:"x",SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new Fe},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new tt},cameraProjectionMatrixInverse:{value:new tt},cameraWorldMatrix:{value:new tt},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new L(-1,-1,-1)},sceneBoxMax:{value:new L(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif

		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition(const in vec2 screenPosition, const in float depth) {
			vec4 clipSpacePosition = vec4(vec3(screenPosition, depth) * 2.0 - 1.0, 1.0);
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).DEPTH_SWIZZLING;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).DEPTH_SWIZZLING;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}

		void main() {
			float depth = getDepth(vUv.xy);
			if (depth >= 1.0) {
				discard;
				return;
			}
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {

				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w);
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				vec3 viewDir = normalize(-viewPos.xyz);
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));

				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));

				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},rs={name:"GTAODepthShader",defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},ro={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function Oh(i=5){let e=Math.floor(i)%2===0?Math.floor(i)+1:Math.floor(i),t=c0(e),n=t.length,r=new Uint8Array(n*4);for(let a=0;a<n;++a){let o=t[a],h=2*Math.PI*o/n,l=new L(Math.cos(h),Math.sin(h),0).normalize();r[a*4]=(l.x*.5+.5)*255,r[a*4+1]=(l.y*.5+.5)*255,r[a*4+2]=127,r[a*4+3]=255}let s=new Jn(r,e,e);return s.wrapS=mn,s.wrapT=mn,s.needsUpdate=!0,s}function c0(i){let e=Math.floor(i)%2===0?Math.floor(i)+1:Math.floor(i),t=e*e,n=Array(t).fill(0),r=Math.floor(e/2),s=e-1;for(let a=1;a<=t;){if(r===-1&&s===e?(s=e-2,r=0):(s===e&&(s=0),r<0&&(r=e-1)),n[r*e+s]!==0){s-=2,r++;continue}else n[r*e+s]=a++;s++,r--}return n}var ss={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:Dl(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new Fe},cameraProjectionMatrixInverse:{value:new tt},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;

		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition(const in vec2 screenPosition, const in float depth) {
			vec4 clipSpacePosition = vec4(vec3(screenPosition, depth) * 2.0 - 1.0, 1.0);
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
		#if DEPTH_VALUE_SOURCE == 1
			return textureLod(tDepth, uv.xy, 0.0).a;
		#else
			return textureLod(tDepth, uv.xy, 0.0).r;
		#endif
		}

		float fetchDepth(const ivec2 uv) {
			#if DEPTH_VALUE_SOURCE == 1
				return texelFetch(tDepth, uv.xy, 0).a;
			#else
				return texelFetch(tDepth, uv.xy, 0).r;
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);

			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;

			denoised += w * neighborColor;
			totalWeight += w;
		}

		void main() {
			float depth = getDepth(vUv.xy);
			vec3 viewNormal = getViewNormal(vUv);
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);

			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}

			if (totalWeight > 0.) {
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function Dl(i,e,t){let n=h0(i,e,t),r="vec3[SAMPLES](";for(let s=0;s<i;s++){let a=n[s];r+=`vec3(${a.x}, ${a.y}, ${a.z})${s<i-1?",":")"}`}return r}function h0(i,e,t){let n=[];for(let r=0;r<i;r++){let s=2*Math.PI*e*r/i,a=Math.pow(r/(i-1),t);n.push(new L(Math.cos(s),Math.sin(s),a))}return n}var so={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var ao=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,s,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,h=Math.floor(e+o),l=Math.floor(t+o),d=(3-Math.sqrt(3))/6,u=(h+l)*d,f=h-u,p=l-u,g=e-f,v=t-p,m,c;g>v?(m=1,c=0):(m=0,c=1);let S=g-m+d,M=v-c+d,_=g-1+2*d,T=v-1+2*d,C=h&255,D=l&255,I=this.perm[C+this.perm[D]]%12,E=this.perm[C+m+this.perm[D+c]]%12,x=this.perm[C+1+this.perm[D+1]]%12,P=.5-g*g-v*v;P<0?n=0:(P*=P,n=P*P*this._dot(this.grad3[I],g,v));let N=.5-S*S-M*M;N<0?r=0:(N*=N,r=N*N*this._dot(this.grad3[E],S,M));let q=.5-_*_-T*T;return q<0?s=0:(q*=q,s=q*q*this._dot(this.grad3[x],_,T)),70*(n+r+s)}noise3d(e,t,n){let r,s,a,o,l=(e+t+n)*.3333333333333333,d=Math.floor(e+l),u=Math.floor(t+l),f=Math.floor(n+l),p=1/6,g=(d+u+f)*p,v=d-g,m=u-g,c=f-g,S=e-v,M=t-m,_=n-c,T,C,D,I,E,x;S>=M?M>=_?(T=1,C=0,D=0,I=1,E=1,x=0):S>=_?(T=1,C=0,D=0,I=1,E=0,x=1):(T=0,C=0,D=1,I=1,E=0,x=1):M<_?(T=0,C=0,D=1,I=0,E=1,x=1):S<_?(T=0,C=1,D=0,I=0,E=1,x=1):(T=0,C=1,D=0,I=1,E=1,x=0);let P=S-T+p,N=M-C+p,q=_-D+p,Y=S-I+2*p,$=M-E+2*p,j=_-x+2*p,ae=S-1+3*p,H=M-1+3*p,se=_-1+3*p,fe=d&255,xe=u&255,Le=f&255,qe=this.perm[fe+this.perm[xe+this.perm[Le]]]%12,Ke=this.perm[fe+T+this.perm[xe+C+this.perm[Le+D]]]%12,ze=this.perm[fe+I+this.perm[xe+E+this.perm[Le+x]]]%12,Z=this.perm[fe+1+this.perm[xe+1+this.perm[Le+1]]]%12,ee=.6-S*S-M*M-_*_;ee<0?r=0:(ee*=ee,r=ee*ee*this._dot3(this.grad3[qe],S,M,_));let me=.6-P*P-N*N-q*q;me<0?s=0:(me*=me,s=me*me*this._dot3(this.grad3[Ke],P,N,q));let ye=.6-Y*Y-$*$-j*j;ye<0?a=0:(ye*=ye,a=ye*ye*this._dot3(this.grad3[ze],Y,$,j));let Me=.6-ae*ae-H*H-se*se;return Me<0?o=0:(Me*=Me,o=Me*Me*this._dot3(this.grad3[Z],ae,H,se)),32*(r+s+a+o)}noise4d(e,t,n,r){let s=this.grad4,a=this.simplex,o=this.perm,h=(Math.sqrt(5)-1)/4,l=(5-Math.sqrt(5))/20,d,u,f,p,g,v=(e+t+n+r)*h,m=Math.floor(e+v),c=Math.floor(t+v),S=Math.floor(n+v),M=Math.floor(r+v),_=(m+c+S+M)*l,T=m-_,C=c-_,D=S-_,I=M-_,E=e-T,x=t-C,P=n-D,N=r-I,q=E>x?32:0,Y=E>P?16:0,$=x>P?8:0,j=E>N?4:0,ae=x>N?2:0,H=P>N?1:0,se=q+Y+$+j+ae+H,fe=a[se][0]>=3?1:0,xe=a[se][1]>=3?1:0,Le=a[se][2]>=3?1:0,qe=a[se][3]>=3?1:0,Ke=a[se][0]>=2?1:0,ze=a[se][1]>=2?1:0,Z=a[se][2]>=2?1:0,ee=a[se][3]>=2?1:0,me=a[se][0]>=1?1:0,ye=a[se][1]>=1?1:0,Me=a[se][2]>=1?1:0,Ve=a[se][3]>=1?1:0,lt=E-fe+l,R=x-xe+l,et=P-Le+l,Be=N-qe+l,De=E-Ke+2*l,Ae=x-ze+2*l,it=P-Z+2*l,we=N-ee+2*l,Oe=E-me+3*l,ht=x-ye+3*l,ot=P-Me+3*l,w=N-Ve+3*l,b=E-1+4*l,G=x-1+4*l,A=P-1+4*l,k=N-1+4*l,F=m&255,ne=c&255,te=S&255,J=M&255,re=o[F+o[ne+o[te+o[J]]]]%32,V=o[F+fe+o[ne+xe+o[te+Le+o[J+qe]]]]%32,oe=o[F+Ke+o[ne+ze+o[te+Z+o[J+ee]]]]%32,pe=o[F+me+o[ne+ye+o[te+Me+o[J+Ve]]]]%32,_e=o[F+1+o[ne+1+o[te+1+o[J+1]]]]%32,le=.6-E*E-x*x-P*P-N*N;le<0?d=0:(le*=le,d=le*le*this._dot4(s[re],E,x,P,N));let Pe=.6-lt*lt-R*R-et*et-Be*Be;Pe<0?u=0:(Pe*=Pe,u=Pe*Pe*this._dot4(s[V],lt,R,et,Be));let B=.6-De*De-Ae*Ae-it*it-we*we;B<0?f=0:(B*=B,f=B*B*this._dot4(s[oe],De,Ae,it,we));let ie=.6-Oe*Oe-ht*ht-ot*ot-w*w;ie<0?p=0:(ie*=ie,p=ie*ie*this._dot4(s[pe],Oe,ht,ot,w));let de=.6-b*b-G*G-A*A-k*k;return de<0?g=0:(de*=de,g=de*de*this._dot4(s[_e],b,G,A,k)),27*(d+u+f+p+g)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,s){return e[0]*t+e[1]*n+e[2]*r+e[3]*s}};var hr=class i extends no{constructor(e,t,n=512,r=512,s,a,o){super(),this.width=n,this.height=r,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Oh(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new kt(this.width,this.height,{type:kn}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new Ct({defines:Object.assign({},is.defines),uniforms:si.clone(is.uniforms),vertexShader:is.vertexShader,fragmentShader:is.fragmentShader,blending:wt,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new Gr,this.normalMaterial.blending=wt,this.pdMaterial=new Ct({defines:Object.assign({},ss.defines),uniforms:si.clone(ss.uniforms),vertexShader:ss.vertexShader,fragmentShader:ss.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new Ct({defines:Object.assign({},rs.defines),uniforms:si.clone(rs.uniforms),vertexShader:rs.vertexShader,fragmentShader:rs.fragmentShader,blending:wt}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new Ct({uniforms:si.clone(so.uniforms),vertexShader:so.vertexShader,fragmentShader:so.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:Kr,blendDst:Si,blendEquation:Xt,blendSrcAlpha:Yr,blendDstAlpha:Si,blendEquationAlpha:Xt}),this.blendMaterial=new Ct({uniforms:si.clone(ro.uniforms),vertexShader:ro.vertexShader,fragmentShader:ro.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:ta,blendSrc:Kr,blendDst:Si,blendEquation:Xt,blendSrcAlpha:Yr,blendDstAlpha:Si,blendEquationAlpha:Xt}),this._fsQuad=new io(null),this._originalClearColor=new Ge,this.setGBuffer(s?s.depthTexture:void 0,s?s.normalTexture:void 0),a!==void 0&&this.updateGtaoMaterial(a),o!==void 0&&this.updatePdMaterial(o)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){e!==void 0?(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1):(this.depthTexture=new _i,this.depthTexture.format=ri,this.depthTexture.type=ii,this.normalRenderTarget=new kt(this.width,this.height,{minFilter:bt,magFilter:bt,type:kn,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0);let n=this.normalTexture?1:0,r=this.depthTexture===this.normalTexture?"w":"x";this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.defines.DEPTH_SWIZZLING=r,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.defines.DEPTH_SWIZZLING=r,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Dl(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,n){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case i.OUTPUT.Off:break;case i.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=n.texture,this.copyMaterial.blending=wt,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case i.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=wt,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case i.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=wt,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case i.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case i.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=wt,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case i.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=n.texture,this.copyMaterial.blending=wt,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}_renderPass(e,t,n,r,s){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(s||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,s){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,s=t.clearAlpha||s,r!=null&&(e.setClearColor(r),e.setClearAlpha(s||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(n){(n.isPoints||n.isLine||n.isLine2)&&n.visible&&(n.visible=!1,t.push(n))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new ao,n=e*e*4,r=new Uint8Array(n);for(let a=0;a<e;a++)for(let o=0;o<e;o++){let h=a,l=o;r[(a*e+o)*4]=(t.noise(h,l)*.5+.5)*255,r[(a*e+o)*4+1]=(t.noise(h+e,l)*.5+.5)*255,r[(a*e+o)*4+2]=(t.noise(h,l+e)*.5+.5)*255,r[(a*e+o)*4+3]=(t.noise(h+e,l+e)*.5+.5)*255}let s=new Jn(r,e,e,zt,Kt);return s.wrapS=mn,s.wrapT=mn,s.needsUpdate=!0,s}};hr.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};function Fl(i,e,t){if(!i.extensions.has("EXT_color_buffer_float"))return null;let n=new hr(e,t,1,1,void 0,{radius:6,thickness:5,samples:24,scale:1},{radius:4,samples:16,rings:2,depthPhi:2});n.output=hr.OUTPUT.Off;let r=new Fe,s={value:new Fe},a={value:n.pdRenderTarget.texture};function o(){i.getDrawingBufferSize(r);let u=Math.max(1,Math.ceil(r.x/2)),f=Math.max(1,Math.ceil(r.y/2));(n.width!==u||n.height!==f)&&n.setSize(u,f),s.value.set(1/r.x,1/r.y);let p=i.getRenderTarget(),g=i.shadowMap.autoUpdate;i.shadowMap.autoUpdate=!1;try{n.render(i)}finally{i.setRenderTarget(p),i.shadowMap.autoUpdate=g}}function h(u){u.uniforms.flanContactMap=a,u.uniforms.flanInverseSize=s,u.fragmentShader=`uniform sampler2D flanContactMap;
uniform vec2 flanInverseSize;
`+u.fragmentShader}function l(u){h(u),u.fragmentShader=u.fragmentShader.replace("#include <aomap_fragment>",`
      #include <aomap_fragment>
      float contact = texture2D(flanContactMap, gl_FragCoord.xy * flanInverseSize).r;
      reflectedLight.indirectDiffuse *= mix(1.0, contact, 0.78);
      reflectedLight.indirectSpecular *= mix(1.0, contact, 0.35);`)}function d(u){h(u),u.uniforms.flanFloorDepth={value:n.normalRenderTarget.depthTexture},u.vertexShader=`varying vec2 flanFloorXZ;
`+u.vertexShader.replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
flanFloorXZ = (modelMatrix * vec4(transformed, 1.0)).xz;`),u.fragmentShader=`uniform sampler2D flanFloorDepth;
varying vec2 flanFloorXZ;
`+u.fragmentShader,u.fragmentShader=u.fragmentShader.replace("#include <tonemapping_fragment>",`
      // Average the half-resolution AO over a small physical area of the receiving plane.
      // Window depth is affine on a plane. Reject taps that hit keyboard geometry instead.
      vec2 uv = gl_FragCoord.xy * flanInverseSize;
      vec2 pixelMM = vec2(length(dFdx(flanFloorXZ)), length(dFdy(flanFloorXZ)));
      vec2 size = vec2(textureSize(flanFloorDepth, 0));
      vec2 stride = clamp(floor(1.25 * flanInverseSize * size / max(pixelMM, vec2(0.001)) + 0.5), vec2(2.0), vec2(7.0));
      vec2 centre = uv * size - 0.5;
      vec2 grid = floor(centre / stride + 0.5) * stride;
      vec2 depthSlope = vec2(dFdx(gl_FragCoord.z), dFdy(gl_FragCoord.z));
      float total = 0.0, sum = 0.0;
      // Most of the transparent floor has neither a cast shadow nor nearby occlusion.
      vec2 probe = 2.0 * stride / size;
      float openFloor = min(texture2D(flanContactMap, uv).r,
          min(min(texture2D(flanContactMap, uv + vec2(probe.x, 0.0)).r,
                  texture2D(flanContactMap, uv - vec2(probe.x, 0.0)).r),
              min(texture2D(flanContactMap, uv + vec2(0.0, probe.y)).r,
                  texture2D(flanContactMap, uv - vec2(0.0, probe.y)).r)));
      if (gl_FragColor.a > 0.0 || openFloor < 0.9999) {
        for (int y = -2; y <= 2; ++y) {
          for (int x = -2; x <= 2; ++x) {
            vec2 pixel = grid + vec2(x, y) * stride;
            vec2 tap = (pixel + 0.5) / size;
            // This compact kernel reaches zero smoothly as a tap leaves the window.
            vec2 offset = (pixel - centre) / (2.5 * stride);
            vec2 kernel = max(1.0 - offset * offset, vec2(0.0));
            float planeZ = gl_FragCoord.z + dot((tap - uv) / flanInverseSize, depthSlope);
            float z = texture2D(flanFloorDepth, tap).r;
            float weight = kernel.x * kernel.x * kernel.y * kernel.y * step(abs(z - planeZ), 0.000004);
            total += weight;
            sum += weight * texture2D(flanContactMap, tap).r;
          }
        }
      }
      float contact = total > 0.0 ? sum / total : 1.0;
      // Deepen the short-range occlusion at the supports. Open floor keeps the raking shadow.
      float occlusion = 1.0 - contact;
      float support = 0.32 * occlusion + 0.38 * smoothstep(0.04, 0.60, occlusion);
      gl_FragColor.a += (1.0 - gl_FragColor.a) * support;
      #include <tonemapping_fragment>`)}return{update:o,surface:l,floor:d}}var Nh={roughness:.62,ior:1.47},u0={keycaps:{...Nh,roughness:.55},switches:{roughness:.36,clearcoat:.22,clearcoatRoughness:.3},pcb:{roughness:.42,clearcoat:.5,clearcoatRoughness:.2},mcu:{roughness:.45,clearcoat:.3,clearcoatRoughness:.25},display:{roughness:.22,clearcoat:.9,clearcoatRoughness:.06},battery:{roughness:.3,metalness:.55},connectors:{roughness:.5},metal:{roughness:.34,metalness:1}};var Bl=new L(-230,160,-150),Ll=new L(120,230,300),d0=Bl.clone().normalize(),Gh=Ll.clone().normalize(),Il="#ffe9d3",kl="#e5eeff",zh=Math.PI/3,Ul=32,oo=900,f0=.26;function p0(i){i.fragmentShader=i.fragmentShader.replace("#include <shadowmask_pars_fragment>",`
    #if defined(USE_SHADOWMAP) && NUM_SPOT_LIGHT_SHADOWS == 1
    vec2 diskPoint(int i, int count) {
      float angle = float(i) * 2.39996323;
      return vec2(cos(angle), sin(angle)) * sqrt((float(i) + 0.5) / float(count));
    }
    float lightDistance(float depth) {
      return ${(Ul*oo).toFixed(1)} / (${oo.toFixed(1)} - depth * ${(oo-Ul).toFixed(1)});
    }
    float getShadowMask() {
      vec3 p = vSpotLightCoord[0].xyz / vSpotLightCoord[0].w;
      if (any(lessThan(p, vec3(0.0))) || any(greaterThan(p, vec3(1.0)))) return 1.0;
      float receiver = p.z + spotLightShadows[0].shadowBias;
      vec2 texel = 1.0 / spotLightShadows[0].shadowMapSize;
      float depth = unpackRGBAToDepth(texture2D(spotShadowMap[0], p.xy));
      float blocked = step(depth, receiver);
      float distanceToFloor = lightDistance(receiver);
      float separation = max(0.0, distanceToFloor - lightDistance(depth));
      float span = ${(2*Math.tan(zh)).toFixed(5)} * distanceToFloor;
      float search = 14.0 / span;
      for (int i = 0; i < 12; ++i) {
        vec2 uv = p.xy + search * diskPoint(i, 12);
        depth = unpackRGBAToDepth(texture2D(spotShadowMap[0], uv));
        blocked += step(depth, receiver);
        separation += max(0.0, distanceToFloor - lightDistance(depth));
      }
      if (blocked == 0.0) return 1.0;
      float radius = clamp(separation / blocked * ${f0.toFixed(2)} / span, texel.x, search);
      // Keep the disk fixed in light space so adjacent floor texels share a continuous penumbra.
      float lit = 0.0;
      for (int i = 0; i < 40; ++i) {
        vec2 uv = p.xy + radius * diskPoint(i, 40);
        lit += texture2DCompare(spotShadowMap[0], uv, receiver);
      }
      return lit / 40.0;
    }
    #else
    #include <shadowmask_pars_fragment>
    #endif
  `)}function m0(i){let e=new Kn;e.background=new Ge().setRGB(.17,.19,.22);function t(s,a,o,h,l){let d=new Bn({color:h,toneMapped:!1});d.color.multiplyScalar(l);let u=new dt(new vn(a,o),d);u.position.copy(s).multiplyScalar(4),u.lookAt(0,0,0),e.add(u)}t(d0,2.9,1.6,Il,9),t(Gh,3.8,3.2,kl,1.9);let n=new lr(i),r=n.fromScene(e,.04,.1,20,{size:128}).texture;n.dispose();for(let s of e.children)s.geometry.dispose(),s.material.dispose();return r}function Vh(i,e,t){i.toneMapping=ca,i.toneMappingExposure=1.16;let n=new Mi("#e5ebf4","#cfc2b4",t?.5:.24),r=t?new _n(Il,2.18):new Hr(Il,2.18*Bl.lengthSq(),0,zh,.2,2),s=t?new _n(kl,.85):new Wr(kl,.85*Ll.lengthSq(),0,2);function a(d){r.target.position.copy(d),r.position.copy(d).add(Bl),s.position.copy(t?Gh:d),t||s.position.add(Ll)}a(new L),e.add(n,r,r.target,s);let o=new _n("#ffffff",.86);if(o.position.set(.12,-1,.1),e.add(o),t)return null;e.environment=m0(i),e.environmentIntensity=.28,i.shadowMap.enabled=!0,i.shadowMap.type=jr,r.castShadow=!0;let l=matchMedia("(max-width: 760px), (pointer: coarse)").matches?1024:2048;return r.shadow.mapSize.set(l,l),r.shadow.radius=l/900,r.shadow.bias=-12e-5,r.shadow.normalBias=.32,Object.assign(r.shadow.camera,{near:Ul,far:oo}),r.shadow.camera.updateProjectionMatrix(),a}function Ol(i,e,t){let n=new Nr({color:i,...u0[e]||Nh});return t&&(n.onBeforeCompile=t.surface),n}function Hh(i,e){let t=new dt(new vn(2400,2400).rotateX(-Math.PI/2),new Or({opacity:.27,depthWrite:!1}));return t.material.onBeforeCompile=n=>{p0(n),e?.floor(n)},t.receiveShadow=!0,t.renderOrder=-1,t.raycast=()=>{},i.add(t),t}function Wh(i,e=Math.PI/3){let t=Math.cos(e),n=(1+1e-10)*100,r=[new L,new L,new L],s=new L,a=new L,o=new L,h=new L;function l(v){let m=~~(v.x*n),c=~~(v.y*n),S=~~(v.z*n);return`${m},${c},${S}`}let d=i.index?i.toNonIndexed():i,u=d.attributes.position,f={};for(let v=0,m=u.count/3;v<m;v++){let c=3*v,S=r[0].fromBufferAttribute(u,c+0),M=r[1].fromBufferAttribute(u,c+1),_=r[2].fromBufferAttribute(u,c+2);s.subVectors(_,M),a.subVectors(S,M);let T=new L().crossVectors(s,a).normalize();for(let C=0;C<3;C++){let D=r[C],I=l(D);I in f||(f[I]=[]),f[I].push(T)}}let p=new Float32Array(u.count*3),g=new pt(p,3,!1);for(let v=0,m=u.count/3;v<m;v++){let c=3*v,S=r[0].fromBufferAttribute(u,c+0),M=r[1].fromBufferAttribute(u,c+1),_=r[2].fromBufferAttribute(u,c+2);s.subVectors(_,M),a.subVectors(S,M),o.crossVectors(s,a).normalize();for(let T=0;T<3;T++){let C=r[T],D=l(C),I=f[D];h.set(0,0,0);for(let E=0,x=I.length;E<x;E++){let P=I[E];o.dot(P)>t&&h.add(P)}h.normalize(),g.setXYZ(c+T,h.x,h.y,h.z)}}return d.setAttribute("normal",g),d}/*!
fflate - fast JavaScript compression/decompression
<https://101arrowz.github.io/fflate>
Licensed under MIT. https://github.com/101arrowz/fflate/blob/master/LICENSE
version 0.8.2
*/var Jt=Uint8Array,ur=Uint16Array,g0=Int32Array,qh=new Jt([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),Xh=new Jt([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),b0=new Jt([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),jh=function(i,e){for(var t=new ur(31),n=0;n<31;++n)t[n]=e+=1<<i[n-1];for(var r=new g0(t[30]),n=1;n<30;++n)for(var s=t[n];s<t[n+1];++s)r[s]=s-t[n]<<5|n;return{b:t,r}},Yh=jh(qh,2),Kh=Yh.b,v0=Yh.r;Kh[28]=258,v0[258]=28;var Jh=jh(Xh,0),_0=Jh.b,Vy=Jh.r,zl=new ur(32768);for(nt=0;nt<32768;++nt)On=(nt&43690)>>1|(nt&21845)<<1,On=(On&52428)>>2|(On&13107)<<2,On=(On&61680)>>4|(On&3855)<<4,zl[nt]=((On&65280)>>8|(On&255)<<8)>>1;var On,nt,as=(function(i,e,t){for(var n=i.length,r=0,s=new ur(e);r<n;++r)i[r]&&++s[i[r]-1];var a=new ur(e);for(r=1;r<e;++r)a[r]=a[r-1]+s[r-1]<<1;var o;if(t){o=new ur(1<<e);var h=15-e;for(r=0;r<n;++r)if(i[r])for(var l=r<<4|i[r],d=e-i[r],u=a[i[r]-1]++<<d,f=u|(1<<d)-1;u<=f;++u)o[zl[u]>>h]=l}else for(o=new ur(n),r=0;r<n;++r)i[r]&&(o[r]=zl[a[i[r]-1]++]>>15-i[r]);return o}),os=new Jt(288);for(nt=0;nt<144;++nt)os[nt]=8;var nt;for(nt=144;nt<256;++nt)os[nt]=9;var nt;for(nt=256;nt<280;++nt)os[nt]=7;var nt;for(nt=280;nt<288;++nt)os[nt]=8;var nt,Zh=new Jt(32);for(nt=0;nt<32;++nt)Zh[nt]=5;var nt;var y0=as(os,9,1);var x0=as(Zh,5,1),Nl=function(i){for(var e=i[0],t=1;t<i.length;++t)i[t]>e&&(e=i[t]);return e},dn=function(i,e,t){var n=e/8|0;return(i[n]|i[n+1]<<8)>>(e&7)&t},Gl=function(i,e){var t=e/8|0;return(i[t]|i[t+1]<<8|i[t+2]<<16)>>(e&7)},M0=function(i){return(i+7)/8|0},S0=function(i,e,t){return(e==null||e<0)&&(e=0),(t==null||t>i.length)&&(t=i.length),new Jt(i.subarray(e,t))};var E0=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],fn=function(i,e,t){var n=new Error(e||E0[i]);if(n.code=i,Error.captureStackTrace&&Error.captureStackTrace(n,fn),!t)throw n;return n},A0=function(i,e,t,n){var r=i.length,s=n?n.length:0;if(!r||e.f&&!e.l)return t||new Jt(0);var a=!t,o=a||e.i!=2,h=e.i;a&&(t=new Jt(r*3));var l=function(Ve){var lt=t.length;if(Ve>lt){var R=new Jt(Math.max(lt*2,Ve));R.set(t),t=R}},d=e.f||0,u=e.p||0,f=e.b||0,p=e.l,g=e.d,v=e.m,m=e.n,c=r*8;do{if(!p){d=dn(i,u,1);var S=dn(i,u+1,3);if(u+=3,S)if(S==1)p=y0,g=x0,v=9,m=5;else if(S==2){var C=dn(i,u,31)+257,D=dn(i,u+10,15)+4,I=C+dn(i,u+5,31)+1;u+=14;for(var E=new Jt(I),x=new Jt(19),P=0;P<D;++P)x[b0[P]]=dn(i,u+P*3,7);u+=D*3;for(var N=Nl(x),q=(1<<N)-1,Y=as(x,N,1),P=0;P<I;){var $=Y[dn(i,u,q)];u+=$&15;var M=$>>4;if(M<16)E[P++]=M;else{var j=0,ae=0;for(M==16?(ae=3+dn(i,u,3),u+=2,j=E[P-1]):M==17?(ae=3+dn(i,u,7),u+=3):M==18&&(ae=11+dn(i,u,127),u+=7);ae--;)E[P++]=j}}var H=E.subarray(0,C),se=E.subarray(C);v=Nl(H),m=Nl(se),p=as(H,v,1),g=as(se,m,1)}else fn(1);else{var M=M0(u)+4,_=i[M-4]|i[M-3]<<8,T=M+_;if(T>r){h&&fn(0);break}o&&l(f+_),t.set(i.subarray(M,T),f),e.b=f+=_,e.p=u=T*8,e.f=d;continue}if(u>c){h&&fn(0);break}}o&&l(f+131072);for(var fe=(1<<v)-1,xe=(1<<m)-1,Le=u;;Le=u){var j=p[Gl(i,u)&fe],qe=j>>4;if(u+=j&15,u>c){h&&fn(0);break}if(j||fn(2),qe<256)t[f++]=qe;else if(qe==256){Le=u,p=null;break}else{var Ke=qe-254;if(qe>264){var P=qe-257,ze=qh[P];Ke=dn(i,u,(1<<ze)-1)+Kh[P],u+=ze}var Z=g[Gl(i,u)&xe],ee=Z>>4;Z||fn(3),u+=Z&15;var se=_0[ee];if(ee>3){var ze=Xh[ee];se+=Gl(i,u)&(1<<ze)-1,u+=ze}if(u>c){h&&fn(0);break}o&&l(f+131072);var me=f+Ke;if(f<se){var ye=s-se,Me=Math.min(se,me);for(ye+f<0&&fn(3);f<Me;++f)t[f]=n[ye+f]}for(;f<me;++f)t[f]=t[f-se]}}e.l=p,e.p=Le,e.b=f,e.f=d,p&&(d=1,e.m=v,e.d=g,e.n=m)}while(!d);return f!=t.length&&a?S0(t,0,f):t.subarray(0,f)};var w0=new Jt(0);var T0=function(i){(i[0]!=31||i[1]!=139||i[2]!=8)&&fn(6,"invalid gzip data");var e=i[3],t=10;e&4&&(t+=(i[10]|i[11]<<8)+2);for(var n=(e>>3&1)+(e>>4&1);n>0;n-=!i[t++]);return t+(e&2)},C0=function(i){var e=i.length;return(i[e-4]|i[e-3]<<8|i[e-2]<<16|i[e-1]<<24)>>>0};function $h(i,e){var t=T0(i);return t+8>i.length&&fn(6,"invalid gzip data"),A0(i.subarray(t,-8),{i:2},e&&e.out||new Jt(C0(i)),e&&e.dictionary)}var P0=typeof TextDecoder<"u"&&new TextDecoder,R0=0;try{P0.decode(w0,{stream:!0}),R0=1}catch{}var lo=(function(){var i="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq1Zkdbk:kYi5ud9:du8Jjjjjbcjq9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCaAcethXaxaDfhiaOaeaoaeao6E9RhQalcl4cifcd4hLazcjdfaAfhKcbhYabaOad2fg8AhEaHh3incbh5dnawTmbaxaYcd4fRbbh5kcbh8Eazcjdfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcjdfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcjdfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaL6mva8FaLfhidnaCTmbaPai9RcK6mbaocdtc:q:G:cjbfcj:G:cjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bwar9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfcbaicdfa8J9c8N1:NfghRbbag9cjjjjjw:dg8J9qE86bbarcVfcbaha8J9c8M1:NfghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fcbaha8J9c8N1:NfgiRbbag9cjjjjjw:dg8J9qE86bbarc96fcbaia8J9c8M1:NfgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbw83bwarai8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasaYcd4fRbbgociGPlbedrbkaATmdazaYfh8Fazcjdfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeazaYfhaazcjdfhhcbhoceh8EaKh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaQaocefgofmbka8FaXfh8FcdhoaacdfhaahaXfhha8EceGhlcbh8EalmbxdkkaATmbaocl4h8EazaYfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaKhainazcjdfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E94aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3aYclfgYad6mbkaza8AaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcjqf8Kjjjjbaok:ysezu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecjez:kjjjb8Aav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhldnaeTmbcmcsaDceSEhkcbhxcbhmcbhrcbhicbhoindnalaq9nmbc9:hoxikdndnawRbbgDc;Ve0mbavc;abfaoaDcu7gPcl4fcsGcitfgsydlhzasydbhHdndnaDcsGgsak9pmbavaiaPfcsGcdtfydbaxasEhDaxasTgOfhxxekdndnascsSmbcehOasc987asamffcefhDxekalcefhDal8SbbgscFeGhPdndnascu9mmbaDhlxekalcvfhlaPcFbGhPcrhsdninaD8SbbgOcFbGastaPVhPaOcu9kmeaDcefhDascrfgsc8J9hmbxdkkaDcefhlkcehOaPce4cbaPceG9R7amfhDkaDhmkavc;abfaocitfgsaDBdbasazBdlavaicdtfaDBdbavc;abfaocefcsGcitfgsaHBdbasaDBdlaocdfhoaOaifhidnadcd9hmbabarcetfgsaH87ebasclfaD87ebascdfaz87ebxdkabarcdtfgsaHBdbascwfaDBdbasclfazBdbxekdnaDcpe0mbavaiaqaDcsGfRbbgscl4gP9RcsGcdtfydbaxcefgOaPEhDavaias9RcsGcdtfydbaOaPTgzfgOascsGgPEhsaPThPdndnadcd9hmbabarcetfgHax87ebaHclfas87ebaHcdfaD87ebxekabarcdtfgHaxBdbaHcwfasBdbaHclfaDBdbkavaicdtfaxBdbavc;abfaocitfgHaDBdbaHaxBdlavaicefgicsGcdtfaDBdbavc;abfaocefcsGcitfgHasBdbaHaDBdlavaiazfgicsGcdtfasBdbavc;abfaocdfcsGcitfgDaxBdbaDasBdlaocifhoaiaPfhiaOaPfhxxekaxcbalRbbgsEgHaDc;:eSgDfhOascsGhAdndnascl4gCmbaOcefhzxekaOhzavaiaC9RcsGcdtfydbhOkdndnaAmbazcefhxxekazhxavaias9RcsGcdtfydbhzkdndnaDTmbalcefhDxekalcdfhDal8SbegPcFeGhsdnaPcu9kmbalcofhHascFbGhscrhldninaD8SbbgPcFbGaltasVhsaPcu9kmeaDcefhDalcrfglc8J9hmbkaHhDxekaDcefhDkasce4cbasceG9R7amfgmhHkdndnaCcsSmbaDhsxekaDcefhsaD8SbbglcFeGhPdnalcu9kmbaDcvfhOaPcFbGhPcrhldninas8SbbgDcFbGaltaPVhPaDcu9kmeascefhsalcrfglc8J9hmbkaOhsxekascefhskaPce4cbaPceG9R7amfgmhOkdndnaAcsSmbashlxekascefhlas8SbbgDcFeGhPdnaDcu9kmbascvfhzaPcFbGhPcrhDdninal8SbbgscFbGaDtaPVhPascu9kmealcefhlaDcrfgDc8J9hmbkazhlxekalcefhlkaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabarcetfgDaH87ebaDclfaz87ebaDcdfaO87ebxekabarcdtfgDaHBdbaDcwfazBdbaDclfaOBdbkavc;abfaocitfgDaOBdbaDaHBdlavaicdtfaHBdbavc;abfaocefcsGcitfgDazBdbaDaOBdlavaicefgicsGcdtfaOBdbavc;abfaocdfcsGcitfgDaHBdbaDazBdlavaiaCTaCcsSVfgicsGcdtfazBdbaiaATaAcsSVfhiaocifhokawcefhwaocsGhoaicsGhiarcifgrae6mbkkcbc99alaqSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk:4ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxalarcefciGcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGgkfcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkalarcufciGcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkalakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K:G:cjbgeabcifc98GfgbBd:K:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk83dbcj:Gdk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:K:Gdkl8W:qbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:59Dklbzik94evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaeai86b:q:W:cjbaecitab8Piw83i:q:G:cjbaecefgecjd9hmbkk:SBlEud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaialfgxar9RhodnadTgmmbavaoad;8qbbkaicefhPcj;abad9Uc;WFbGcjdadca0EhsdndndnadTmbaoadfhzcbhHinaeaH9nmdaxaP9RaD6miabaHad2fgOavcjdfasaeaH9RaHasfae6EgAaAcsfgoc9WGgCSEhXaPaDfhQaocl4cifcd4hLavcj;cbfaCcetfhKavcj;cbfaCci2fhYavcj;cbfaCfh8AcbhEaoc;ab6h3incbh5dnawTmbaPaEcd4fRbbh5kcbh8Eavcj;cbfh8Findndndndna5a8Ecet4ciGgoc9:fPdebdkaxaQ9RaC6mwdnaCTmbavcj;cbfa8EaC2faQaC;8qbbkaQaAfhQxdkaCTmeavcj;cbfa8EaC2fcbaC;8kbxekaxaQ9RaL6moaoclVcbawEhraQaLfhocbhidna3mbaxao9Rc;Gb6mbcbhlina8FalfhidndndndndndnaQalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiczfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaicafaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaoclffaqRb:q:W:cjbfhoxikaic8Wfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaocwffaqRb:q:W:cjbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitpbi:q:G:cjbaiRb:q:W:cjbgipsaoRbegqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqRb:q:W:cjbfhokalc;abfhialcjefaC0meaihlaxao9Rc;Fb0mbkkdnaiaC9pmbaici4hlinaxao9RcK6mwa8FaifhqdndndndndndnaQaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaoclffa8JRb:q:W:cjbfhoxikaqaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaocwffa8JRb:q:W:cjbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpkbbagaocdffa8JRb:q:W:cjbfhokalcdfhlaiczfgiaC6mbkkaohQaoTmoka8FaCfh8Fa8Ecefg8Ecl9hmbkdndndndnawTmbazaEcd4fRbbglciGPlbedwbkaCTmdaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep9Taapxeeeeeeeeeeeeeeeeghp9op9Hp9rgaa8Kp9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ughp9Abbbaladfglahaaaapmlvorlvorlvorlvorp9Ughp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp9Ughp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9AbbbaladfhlaoczfgoaC6mbxikkaCTmeaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep:neaapxebebebebebebebebghp9op:bep9rgaa8Kp:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeghp9Abbbaladfglahaaaapmlvorlvorlvorlvorp:oeghp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp:oeghp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9AbbbaladfhlaoczfgoaC6mbxdkkaCTmbaXaEfhrcbhocbalcl4gl9Rc8FGhiavaEfpbdbhhinaravcj;cbfaofpblbg8Ka8Aaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaKaofpblbg8NaYaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgaahp9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ma8PpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9AbbbaradfhraoczfgoaC6mbkkaEclfgEad6mbkdnaXavcjdf9hmbaAad2goTmbaOavcjdfao;8qbbkdnammbavaXaAcufad2fad;8qbbkaAaHfhHc9:hoaQhPaQmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdasaeao9Raoasfae6Eaofgoae6mbkaial9RhPkcbc99axaP9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbkNsezu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgDce0mbavc;abfcFecje;8kbav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhqaicefgwarfhldnaeTmbcmcsaDceSEhkcbhxcbhmcbhrcbhicbhoindnalaq9nmbc9:hoxikdndnawRbbgDc;Ve0mbavc;abfaoaDcu7gPcl4fcsGcitfgsydlhzasydbhHdndnaDcsGgsak9pmbavaiaPfcsGcdtfydbaxasEhDaxasTgOfhxxekdndnascsSmbcehOasc987asamffcefhDxekalcefhDal8SbbgscFeGhPdndnascu9mmbaDhlxekalcvfhlaPcFbGhPcrhsdninaD8SbbgOcFbGastaPVhPaOcu9kmeaDcefhDascrfgsc8J9hmbxdkkaDcefhlkcehOaPce4cbaPceG9R7amfhDkaDhmkavc;abfaocitfgsaDBdbasazBdlavaicdtfaDBdbavc;abfaocefcsGcitfgsaHBdbasaDBdlaocdfhoaOaifhidnadcd9hmbabarcetfgsaH87ebasclfaD87ebascdfaz87ebxdkabarcdtfgsaHBdbascwfaDBdbasclfazBdbxekdnaDcpe0mbavaiaqaDcsGfRbbgscl4gP9RcsGcdtfydbaxcefgOaPEhDavaias9RcsGcdtfydbaOaPTgzfgOascsGgPEhsaPThPdndnadcd9hmbabarcetfgHax87ebaHclfas87ebaHcdfaD87ebxekabarcdtfgHaxBdbaHcwfasBdbaHclfaDBdbkavaicdtfaxBdbavc;abfaocitfgHaDBdbaHaxBdlavaicefgicsGcdtfaDBdbavc;abfaocefcsGcitfgHasBdbaHaDBdlavaiazfgicsGcdtfasBdbavc;abfaocdfcsGcitfgDaxBdbaDasBdlaocifhoaiaPfhiaOaPfhxxekaxcbalRbbgsEgHaDc;:eSgDfhOascsGhAdndnascl4gCmbaOcefhzxekaOhzavaiaC9RcsGcdtfydbhOkdndnaAmbazcefhxxekazhxavaias9RcsGcdtfydbhzkdndnaDTmbalcefhDxekalcdfhDal8SbegPcFeGhsdnaPcu9kmbalcofhHascFbGhscrhldninaD8SbbgPcFbGaltasVhsaPcu9kmeaDcefhDalcrfglc8J9hmbkaHhDxekaDcefhDkasce4cbasceG9R7amfgmhHkdndnaCcsSmbaDhsxekaDcefhsaD8SbbglcFeGhPdnalcu9kmbaDcvfhOaPcFbGhPcrhldninas8SbbgDcFbGaltaPVhPaDcu9kmeascefhsalcrfglc8J9hmbkaOhsxekascefhskaPce4cbaPceG9R7amfgmhOkdndnaAcsSmbashlxekascefhlas8SbbgDcFeGhPdnaDcu9kmbascvfhzaPcFbGhPcrhDdninal8SbbgscFbGaDtaPVhPascu9kmealcefhlaDcrfgDc8J9hmbkazhlxekalcefhlkaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabarcetfgDaH87ebaDclfaz87ebaDcdfaO87ebxekabarcdtfgDaHBdbaDcwfazBdbaDclfaOBdbkavc;abfaocitfgDaOBdbaDaHBdlavaicdtfaHBdbavc;abfaocefcsGcitfgDazBdbaDaOBdlavaicefgicsGcdtfaOBdbavc;abfaocdfcsGcitfgDaHBdbaDazBdlavaiaCTaCcsSVfgicsGcdtfazBdbaiaATaAcsSVfhiaocifhokawcefhwaocsGhoaicsGhiarcifgrae6mbkkcbc99alaqSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk;Toio97eue97aec98Ghedndnadcl9hmbaeTmecbhdinababpbbbgicKp:RecKp:Sep;6eglaicwp:RecKp:Sep;6ealp;Geaiczp:RecKp:Sep;6egvp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgwp9op9rp;Keglpxbb;:9cbb;:9cbb;:9cbb;:9calalp;Meaoaop;Meavaravawp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFbbbFbbbFbbbFbbbp9oaipxbbbFbbbFbbbFbbbFp9op9qalavp;Mearp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaoavp;Mearp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgDaDpbbbgipxbbbbbbFFbbbbbbFFgwp9oabpbbbgoaipmbediwDqkzHOAKY8AEgvczp:Reczp:Sep;6eglaoaipmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eavczp:Sep;6egvp;Gealp;Gep;Kep;Legipxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgqp9op9rp;Keglpxb;:FSb;:FSb;:FSb;:FSalalp;Meaiaip;Meavaravaqp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbp9oaiavp;Mearp;Keczp:Rep9qgialavp;Mearp;KepxFFbbFFbbFFbbFFbbp9oglpmwDKYqk8AExm35Ps8E8Fp9qpkbbabaoawp9oaialpmbezHdiOAlvCXorQLp9qpkbbabcafhbadclfgdae6mbkkk;2ileue97euo97dnaec98GgiTmbcbheinabcKfpx:ji:1S:ji:1S:ji:1S:ji:1SabpbbbglabczfgvpbbbgopmlvorxmPsCXQL358E8Fgrczp:Segwpxibbbibbbibbbibbbp9qp;6egDp;NegqaDaDp;MegDaDp;KealaopmbediwDqkzHOAKY8AEgDczp:Reczp:Sep;6eglalp;MeaDczp:Sep;6egoaop;Mearczp:Reczp:Sep;6egrarp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gDp;KepxFFbbFFbbFFbbFFbbgkp9oaqaop;MeaDp;Keczp:Rep9qgoaqalp;MeaDp;Keakp9oaqarp;MeaDp;Keczp:Rep9qgDpmwDKYqk8AExm35Ps8E8Fglp5eawclp:RegqpEi:T:j83ibavalp5baqpEd:T:j83ibabcwfaoaDpmbezHdiOAlvCXorQLgDp5eaqpEe:T:j83ibabaDp5baqpEb:T:j83ibabcafhbaeclfgeai6mbkkkuee97dnadcd4ae2c98GgeTmbcbhdinababpbbbgicwp:Recwp:Sep;6eaicep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbabczfhbadclfgdae6mbkkk:Sodw97euaec98Ghedndnadcl9hmbaeTmecbhdinabpxbbuJbbuJbbuJbbuJabpbbbgicKp:TeglaicYp:Tep9qgvcdp:Teavp9qgvclp:Teavp9qgop;6ep;Negvaicwp:RecKp:SegraipxFbbbFbbbFbbbFbbbgwp9ogDp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oavaDarp:Xeaiczp:RecKp:Segip:Uep;6ep;Meaqp;Keawp9op9qavaDaraip:Uep:Xep;6ep;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qavaoalcep:Rep9oalpxebbbebbbebbbebbbp9op9qp;6ep;Meaqp;KecKp:Rep9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgkpxbFu9hbFu9hbFu9hbFu9habpbbbglakpbbbgrpmlvorxmPsCXQL358E8Fgvczp:TegqavcHp:Tep9qgicdp:Teaip9qgiclp:Teaip9qgicwp:Teaip9qgop;6ep;NegialarpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbglp9ograDczp:Segwp:Ueavczp:Reczp:SegDp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gvp;Kealp9oaiarawaDp:Uep:Xep;6ep;Meavp;Keczp:Rep9qgwaiaoaqcep:Rep9oaqpxebbbebbbebbbebbbp9op9qp;6ep;Meavp;Keczp:ReaiaDarp:Uep;6ep;Meavp;Kealp9op9qgipmwDKYqk8AExm35Ps8E8FpkbbabawaipmbezHdiOAlvCXorQLpkbbabcafhbadclfgdae6mbkkk9teiucbcbydj:G:cjbgeabcifc98GfgbBdj:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkxebcj:Gdklz:zbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var r=WebAssembly.validate(t)?o(e):o(i),s,a=WebAssembly.instantiate(r,{}).then(function(c){s=c.instance,s.exports.__wasm_call_ctors()});function o(c){for(var S=new Uint8Array(c.length),M=0;M<c.length;++M){var _=c.charCodeAt(M);S[M]=_>96?_-97:_>64?_-39:_+4}for(var T=0,M=0;M<c.length;++M)S[T++]=S[M]<60?n[S[M]]:(S[M]-60)*64+S[++M];return S.buffer.slice(0,T)}function h(c,S,M,_,T,C,D){var I=c.exports.sbrk,E=_+3&-4,x=I(E*T),P=I(C.length),N=new Uint8Array(c.exports.memory.buffer);N.set(C,P);var q=S(x,_,T,P,C.length);if(q==0&&D&&D(x,E,T),M.set(N.subarray(x,x+_*T)),I(x-I(0)),q!=0)throw new Error("Malformed buffer data: "+q)}var l={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp",COLOR:"meshopt_decodeFilterColor"},d={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},u=[],f=0;function p(c){var S={object:new Worker(c),pending:0,requests:{}};return S.object.onmessage=function(M){var _=M.data;S.pending-=_.count,S.requests[_.id][_.action](_.value),delete S.requests[_.id]},S}function g(c){for(var S="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(r)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+m.name+";"+h.toString()+m.toString(),M=new Blob([S],{type:"text/javascript"}),_=URL.createObjectURL(M),T=u.length;T<c;++T)u[T]=p(_);for(var T=c;T<u.length;++T)u[T].object.postMessage({});u.length=c,URL.revokeObjectURL(_)}function v(c,S,M,_,T){for(var C=u[0],D=1;D<u.length;++D)u[D].pending<C.pending&&(C=u[D]);return new Promise(function(I,E){var x=new Uint8Array(M),P=++f;C.pending+=c,C.requests[P]={resolve:I,reject:E},C.object.postMessage({id:P,count:c,size:S,source:x,mode:_,filter:T},[x.buffer])})}function m(c){var S=c.data;self.ready.then(function(M){if(!S.id)return self.close();try{var _=new Uint8Array(S.count*S.size);h(M,M.exports[S.mode],_,S.count,S.size,S.source,M.exports[S.filter]),self.postMessage({id:S.id,count:S.count,action:"resolve",value:_},[_.buffer])}catch(T){self.postMessage({id:S.id,count:S.count,action:"reject",value:T})}})}return{ready:a,supported:!0,useWorkers:function(c){g(c)},decodeVertexBuffer:function(c,S,M,_,T){h(s,s.exports.meshopt_decodeVertexBuffer,c,S,M,_,s.exports[l[T]])},decodeIndexBuffer:function(c,S,M,_){h(s,s.exports.meshopt_decodeIndexBuffer,c,S,M,_)},decodeIndexSequence:function(c,S,M,_){h(s,s.exports.meshopt_decodeIndexSequence,c,S,M,_)},decodeGltfBuffer:function(c,S,M,_,T,C){h(s,s.exports[d[T]],c,S,M,_,s.exports[l[C]])},decodeGltfBufferAsync:function(c,S,M,_,T){return u.length>0?v(c,S,M,d[_],l[T]):a.then(function(){var C=new Uint8Array(c*S);return h(s,s.exports[d[_]],C,c,S,M,s.exports[l[T]]),C})}}})();var Qh={market:"US",checked:"2026-11-20",size:"1 kg",sources:{"Bambu PLA Basic":"https://us.store.bambulab.com/products/pla-basic-filament","Bambu PLA Matte":"https://us.store.bambulab.com/products/pla-matte","Polymaker Panchroma Basic":"https://shop.polymaker.com/products/panchroma-pla","Polymaker Panchroma Matte":"https://shop.polymaker.com/products/matte-pla"},available:{"Bambu PLA Matte":["Ivory White","Bone White","Latte Brown","Caramel","Terracotta","Desert Tan","Ash Gray","Nardo Gray","Lilac Purple","Sakura Pink","Plum","Mandarin Orange","Lemon Yellow","Scarlet Red","Dark Red","Dark Brown","Dark Chocolate","Dark Green","Apple Green","Grass Green","Ice Blue","Sky Blue","Marine Blue","Dark Blue","Charcoal"],"Bambu PLA Basic":["Jade White","Beige","Gold","Silver","Gray","Bronze","Brown","Cocoa Brown","Maroon Red","Red","Magenta","Pink","Hot Pink","Orange","Pumpkin Orange","Sunflower Yellow","Yellow","Bright Green","Bambu Green","Mistletoe Green","Turquoise","Cyan","Blue","Cobalt Blue","Purple","Indigo Purple","Blue Gray","Light Gray","Dark Gray","Black"],"Polymaker Panchroma Matte":["Charcoal Black","Cotton White","Army Beige","Army Brown","Earth Brown","Muted White","Pastel Peanut","Wood Brown","Pastel Peach","Sunrise Orange","Pastel Banana","Army Light Green","Savannah Yellow","Lime Green","Army Dark Green","Pastel Mint","Muted Green","Forest Green","Arctic Teal","Pastel Ice","Sapphire Blue","Army Blue","Muted Blue","Fossil Grey","Lavender Purple","Muted Purple","Pastel Candy","Sakura Pink","Pastel Watermelon","Lava Red","Army Red","Muted Red","Army Purple","Ash Grey","Electric Indigo","Pastel Periwinkle","Lotus Pink","Sky Blue","Sunshine Yellow","Grass Green","Seafoam Green","Raspberry Blue","Wine Burgundy","Emerald Green","Muted Moss","Muted Teal","Muted Mauve","Pastel Coral","Pastel Beige"],"Polymaker Panchroma Basic":["Black","White","Cold White","Red","Orange","Magenta","Pink","Wine Red","Lemon Yellow","Yellow","Cream","Beige","Tan","Brown","Green","Lime Green","Jungle Green","Olive Green","Dark Olive Drab","Azure Blue","Blue","Aqua Blue","Stone Blue","Polymaker Teal","Steel Grey","Grey","Dark Grey","Purple"]}};var eu={schema:1,description:"Coordinated case, frame and keycap colors. Finger columns share a base; thumbs lists K30, K31 and K32, mirrored by key reference on both halves. Geometry, rotation and joining interfaces are preserved.",themes:[{id:"flan",name:"Flan",recommended_frame:"flan",base:"#f2dfaf",plate:"#68422f",frame:{body:"#f2dfaf",detail:"#68422f",accent:"#b96732",secondary:"#dfab50"},keycaps:{base:"#f2dfaf",thumbs:["#68422f","#b96732","#dfab50"]}},{id:"tape",name:"Tape",recommended_frame:"tape",base:"#d2cec1",plate:"#303738",frame:{body:"#d2cec1",detail:"#303738",accent:"#e27136",secondary:"#a9a391"},keycaps:{base:"#d2cec1",thumbs:["#303738","#e27136","#f0e9d6"]}},{id:"orbit",name:"Orbit",recommended_frame:"orbit",base:"#eee5cd",plate:"#315c4e",frame:{body:"#eee5cd",detail:"#315c4e",accent:"#df7339",secondary:"#bfb69f"},keycaps:{base:"#eee5cd",thumbs:["#315c4e","#df7339","#eee5cd"]}},{id:"manga",name:"Manga",recommended_frame:"manga",base:"#f0eadb",plate:"#27282e",frame:{body:"#f0eadb",detail:"#27282e",accent:"#da453d",secondary:"#bfb9ab"},keycaps:{base:"#f0eadb",thumbs:["#27282e","#da453d","#f0eadb"]}},{id:"talavera",name:"Talavera",recommended_frame:"talavera",base:"#f1e6ca",plate:"#244e91",frame:{body:"#f1e6ca",detail:"#244e91",accent:"#c36443",secondary:"#244e91"},keycaps:{base:"#f1e6ca",thumbs:["#244e91","#c36443","#244e91"]}},{id:"gameboy",name:"Game Boy",recommended_frame:"gameboy",base:"#dcd6ba",plate:"#42454d",frame:{body:"#dcd6ba",detail:"#42454d",accent:"#973c60",secondary:"#a6a392"},keycaps:{base:"#dcd6ba",thumbs:["#42454d","#973c60","#a6a392"]}},{id:"nes",name:"NES",recommended_frame:"nes",base:"#c6c7be",plate:"#32363b",frame:{body:"#c6c7be",detail:"#32363b",accent:"#c94b3e",secondary:"#8a8d8d"},keycaps:{base:"#c6c7be",thumbs:["#32363b","#c94b3e","#8a8d8d"]}},{id:"snes",name:"SNES",recommended_frame:"snes",base:"#d1d0c9",plate:"#464751",frame:{body:"#d1d0c9",detail:"#464751",accent:"#746198",secondary:"#aca0c2"},keycaps:{base:"#d1d0c9",thumbs:["#464751","#746198","#aca0c2"]}},{id:"kokiri-forest",name:"Kokiri Forest",name_es:"Bosque Kokiri",base:"#60ad70",plate:"#22624f",frame:{body:"#60ad70",detail:"#22624f",accent:"#5472d0",secondary:"#e4bd68"},keycaps:{base:"#60ad70",thumbs:["#22624f","#5472d0","#e4bd68"]}},{id:"phone",name:"2000s Phone",recommended_frame:"phone",base:"#263c55",plate:"#b8bbb5",frame:{body:"#263c55",detail:"#b8bbb5",accent:"#87ad67",secondary:"#4a5a6f"},keycaps:{base:"#263c55",thumbs:["#b8bbb5","#87ad67","#455469"]}},{id:"walkman",name:"Walkman",recommended_frame:"walkman",base:"#275273",plate:"#192d3b",frame:{body:"#275273",detail:"#192d3b",accent:"#e4b54b",secondary:"#acbcc0"},keycaps:{base:"#275273",thumbs:["#192d3b","#e4b54b","#acbcc0"]}},{id:"ipod",name:"iPod",recommended_frame:"ipod",base:"#f0eee5",plate:"#656f79",frame:{body:"#f0eee5",detail:"#656f79",accent:"#afb4b1",secondary:"#bdbeb7"},keycaps:{base:"#f0eee5",thumbs:["#656f79","#afb4b1","#d8d9d2"]}},{id:"hanafuda",name:"Hanafuda",base:"#f1e7d2",plate:"#252b2e",frame:{body:"#f1e7d2",detail:"#252b2e",accent:"#d84932",secondary:"#456348"},keycaps:{base:"#f1e7d2",thumbs:["#252b2e","#d84932","#456348"]}},{id:"piantor-red",name:"Piantor Red",base:"#d93957",plate:"#24292b",frame:{body:"#d93957",detail:"#161c25",accent:"#f3deab",secondary:"#909f9a"},keycaps:{base:"#e9dfc6",thumbs:["#353741","#d93957","#f3deab"]}},{id:"pocket",name:"Pocket Classic",base:"#d8d3bd",plate:"#33343e",frame:{body:"#d8d3bd",detail:"#33343e",accent:"#9b3056",secondary:"#777780"},keycaps:{base:"#e9dfc6",thumbs:["#353741","#9b3056","#777780"]}},{id:"eva-00",name:"EVA-00",base:"#e6a02d",plate:"#2f3640",frame:{body:"#e6a02d",detail:"#f1ede3",accent:"#cf3f33",secondary:"#5f7186"},keycaps:{base:"#f1ede3",thumbs:["#5f7186","#cf3f33","#e6a02d"]}},{id:"eva-01",name:"EVA-01",base:"#5b3f93",plate:"#1d1a2a",frame:{body:"#5b3f93",detail:"#8fd43a",accent:"#f28f1f",secondary:"#35285c"},keycaps:{base:"#5b3f93",thumbs:["#8fd43a","#f28f1f","#8fd43a"]}},{id:"eva-02",name:"EVA-02",base:"#c5262e",plate:"#2a2226",frame:{body:"#c5262e",detail:"#f2ead8",accent:"#f29a1f",secondary:"#4f9e62"},keycaps:{base:"#c5262e",thumbs:["#f2ead8","#f29a1f","#4f9e62"]}},{id:"matcha",name:"Matcha",base:"#9baa83",plate:"#344b40",frame:{body:"#9baa83",detail:"#365c44",accent:"#ead5a2",secondary:"#70876c"},keycaps:{base:"#e5e8cf",thumbs:["#7a9567","#ead5a2","#385444"]}},{id:"sakura",name:"Sakura",base:"#dca4b4",plate:"#453c51",frame:{body:"#dca4b4",detail:"#74536d",accent:"#fff0d9",secondary:"#b87797"},keycaps:{base:"#f5e6eb",thumbs:["#cc8da5","#fff0d9","#724b70"]}},{id:"arctic",name:"Arctic",base:"#d9e7e9",plate:"#325365",frame:{body:"#d9e7e9",detail:"#4a7d95",accent:"#d7b15f",secondary:"#94b9c2"},keycaps:{base:"#f0c977",thumbs:["#4a7d95","#94b9c2","#d9e7e9"]}},{id:"papaya",name:"Papaya",base:"#ea9563",plate:"#423a3d",frame:{body:"#ea9563",detail:"#4b6553",accent:"#e8d9a8",secondary:"#b65445"},keycaps:{base:"#e8d9a8",thumbs:["#4b6553","#ea9563","#b65445"]}},{id:"tidal",name:"Tidal",base:"#447e90",plate:"#172e3e",frame:{body:"#447e90",detail:"#b3d3cb",accent:"#e7b976",secondary:"#235f5d"},keycaps:{base:"#e7b976",thumbs:["#b3d3cb","#447e90","#427c7a"]}},{id:"ink",name:"Ink",base:"#343946",plate:"#181d26",frame:{body:"#343946",detail:"#77818e",accent:"#bbc8c9",secondary:"#576778"},keycaps:{base:"#bbc8c9",thumbs:["#77818e","#343946","#576778"]}},{id:"cyber-mint",name:"Cyber Mint",base:"#24444b",plate:"#19272f",frame:{body:"#24444b",detail:"#5e7d85",accent:"#42e3ba",secondary:"#e098bf"},keycaps:{base:"#42e3ba",thumbs:["#5e7d85","#e098bf","#24444b"]}},{id:"neon-night",name:"Neon Night",base:"#514269",plate:"#252235",frame:{body:"#514269",detail:"#827d9e",accent:"#60d5d7",secondary:"#ee6aa4"},keycaps:{base:"#60d5d7",thumbs:["#827d9e","#ee6aa4","#514269"]}},{id:"walnut",name:"Walnut",base:"#976044",plate:"#2f3234",frame:{body:"#976044",detail:"#e2d5ae",accent:"#c69543",secondary:"#34373b"},keycaps:{base:"#c69543",thumbs:["#e2d5ae","#976044","#34373b"]}},{id:"cream-soda",name:"Cream Soda",base:"#e4d5b4",plate:"#76675b",frame:{body:"#e4d5b4",detail:"#8d9d7c",accent:"#d28d72",secondary:"#b9aa83"},keycaps:{base:"#d28d72",thumbs:["#8d9d7c","#e4d5b4","#b9aa83"]}},{id:"desert",name:"Desert",base:"#c9ab86",plate:"#635649",frame:{body:"#c9ab86",detail:"#7a8873",accent:"#c37753",secondary:"#efddab"},keycaps:{base:"#c37753",thumbs:["#7a8873","#c9ab86","#dbc998"]}},{id:"lilac",name:"Lilac",base:"#aaa0ce",plate:"#423e62",frame:{body:"#aaa0ce",detail:"#676093",accent:"#fdc7ba",secondary:"#d5cfeb"},keycaps:{base:"#efbaad",thumbs:["#676093","#aaa0ce","#d5cfeb"]}},{id:"mono",name:"Monochrome",base:"#e2e3da",plate:"#292d31",frame:{body:"#e2e3da",detail:"#454b50",accent:"#939e96",secondary:"#b4b5a9"},keycaps:{base:"#939e96",thumbs:["#454b50","#e2e3da","#c4c5b9"]}},{id:"signal",name:"Signal",base:"#d3ae49",plate:"#30343b",frame:{body:"#d3ae49",detail:"#616e77",accent:"#e7d9b3",secondary:"#d25c58"},keycaps:{base:"#e7d9b3",thumbs:["#616e77","#d3ae49","#d25c58"]}}]};var tu={schema:1,palettes:[{id:"original",name:"Original",base:"#e9dfc6",thumbs:["#45967b","#45967b","#45967b"]},{id:"flan",name:"Caramel",base:"#f5dfa3",thumbs:["#b46737","#d59c5b","#743e2d"]},{id:"pocket",name:"Pocket",base:"#e5dfc8",thumbs:["#353741","#9b3056","#777780"]},{id:"matcha",name:"Matcha",base:"#e5e8cf",thumbs:["#7a9567","#ead5a2","#385444"]},{id:"sakura",name:"Sakura",base:"#f5e6eb",thumbs:["#cc8da5","#fff0d9","#724b70"]},{id:"ink",name:"Ink",base:"#303541",thumbs:["#555e6d","#77818e","#b3d5cd"]},{id:"sunset",name:"Sunset rows",pattern:"rows",colors:["#e8b467","#e99578","#c3657c"],thumbs:["#634965","#e99578","#e8b467"]},{id:"arcade",name:"Arcade thumbs",thumbs:["#d35b79","#daaa5a","#8879ba"],base:"#383c52"}]};var Vl=[{series:"Bambu PETG HF",brand:"Bambu Lab",line:"PETG HF",material:"PETG",source:"https://us.store.bambulab.com/products/petg-hf",colors:{Orange:"#F75403",Blue:"#002E96","Lake Blue":"#1F79E5",Gray:"#ADB1B2","Dark Gray":"#515151",Green:"#00AE42","Lime Green":"#6EE53C","Forest Green":"#39541A",Black:"#000000","Peanut Brown":"#875718",Red:"#BC0900",White:"#FFFFFF",Yellow:"#FFD00B",Cream:"#F9DFB9"}},{series:"Overture PLA",brand:"Overture",line:"PLA",material:"PLA",source:"https://wiki.overture3d.com/en/Basics/HexCode",colors:{Black:"#000000",White:"#E3E0DB","Light Gray":"#C7D4D6","Space Gray":"#63646B",Red:"#E9301E",Blue:"#033877",Green:"#00C26B",Orange:"#FF8E24",Pink:"#F09BB5",Purple:"#6F4AB2",Yellow:"#E6B535","Fresh Red":"#E31A1F","Olive green":"#857F03","Light Blue":"#3ABBDE",Brown:"#D7A86A",Chocolate:"#57361C","Gray Blue":"#81BAC1","Glow in Dark(Green)":"#EBF1E0","Metallic Gray":"#8B98AC","Lemon Yellow":"#FFED29","Sparkle Purple":"#7701B2","Cold White":"#FFFFFF","Light Green":"#8FFFA2","Royal Gold":"#FFCB47","Light Yellow":"#EFFF8A","Highlight Yellow":"#F3D538"}},{series:"Overture PETG",brand:"Overture",line:"PETG",material:"PETG",source:"https://wiki.overture3d.com/en/Basics/HexCode",colors:{Black:"#000000",White:"#FFFFFF","Light Gray":"#D5D8DD",Red:"#FF0000",Orange:"#FF854D",Blue:"#034E89","Space Gray":"#76797D",Green:"#38AF69","Digital Blue":"#0378D0",Purple:"#7142A3","Army Green":"#404720",Yellow:"#FFC946","Grass Green":"#C4D802",Magenta:"#C80181",Pink:"#F79DBC",Gold:"#CE8D00",Brown:"#A47C48","Transparent Red":"#CE333E","Transparent Blue":"#09048E","Transparent Green":"#019A45","Starry Blue":"#142B4B","Sparkle Blue":"#253F56"}},{series:"SUNLU PETG",brand:"SUNLU",line:"PETG",material:"PETG",source:"https://www.sunlu.com/products/331",colors:{Grey:"#75787B",Black:"#000000",Red:"#BC2726",Yellow:"#FFF13F",Green:"#1DAA27",Cyan:"#00A3E0",Beige:"#F0E0D6",Ceramic:"#F4F9FF","Bone White":"#EEE7D4",Oak:"#C2B29A","Vivid yellow":"#EAC642","Coffee Brown":"#362111",Magenta:"#C52E79","Roasted Chestnut":"#1D0E07","Olive Green":"#5A6D3D","Sunny Orange":"#ED7334","Klein Blue":"#1729AB","Lavender Purple":"#685BC7",White:"#FFFFFF",Midnight:"#28334A"}},{series:"SUNLU PLA+ 2.0",brand:"SUNLU",line:"PLA+ 2.0",material:"PLA",source:"https://store.sunlu.com/products/moq-6kg-pla-2-0-upgraded-pla-pla-plus-3d-printer-filament-1kg",colors:{Black:"#000000","Roasted Chestnut Black":"#1D0E07","Midnight Black":"#28334A",White:"#FFFFFF","Ceramic White":"#F4F9FF","Bone White":"#EEE7D4",Beige:"#F0E0D6",Grey:"#75787B",Red:"#BC2726",Magenta:"#C52E79","Purple (Lavender Purple)":"#685BC7","Blue (Klein Blue)":"#1729AB",Cyan:"#00A3E0",Yellow:"#FFF13F","Vivid Yellow":"#EAC642","Orange (Sunny Orange)":"#ED7334",Green:"#1DAA27","Olive Green":"#5A6D3D","Oak (Wood)":"#C2B29A","Coffee Brown":"#362111"}},{series:"ELEGOO Rapid PETG",brand:"ELEGOO",line:"Rapid PETG",material:"PETG",source:"https://us.elegoo.com/products/rapid-petg-filament-1-75mm-colored-1kg",colors:{Black:"#000000",White:"#FFFFFF",Red:"#EA140E",Blue:"#2240AF",Green:"#00B35F",Yellow:"#FBEC07",Grey:"#8F949B",Orange:"#FD7C18",Brown:"#9E6A4B",Transparent:"#F3F3F3",Beige:"#F4E0B8","Space Grey":"#7E7E7E","Sky Blue":"#32D0EC",Pink:"#F9B0BD",Cyan:"#3AA2FF","Apple Green":"#C2DE31","Burgundy Red":"#9C2129",Purple:"#603BA0"}},{series:"Bambu PLA Lite",brand:"Bambu Lab",line:"PLA Lite",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Black:"#000000",Gray:"#999D9D","Dark Gray":"#8C8B8C",White:"#FFFFFF",Red:"#C6001A",Orange:"#FF671F",Yellow:"#EFE255","Sunflower Yellow":"#FFB549",Green:"#00BB31",Cyan:"#4DAFDA",Blue:"#004EA8","Matte Beige":"#ECC3B2","Cocoa Brown":"#745335"}},{series:"Bambu PLA Tough+",brand:"Bambu Lab",line:"PLA Tough+",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Black:"#000000",Gray:"#AFB1AE",Silver:"#959698",White:"#FFFFFF",Orange:"#DC3A27",Yellow:"#F4D53F",Cyan:"#009BD8"}},{series:"Bambu PLA Tough",brand:"Bambu Lab",line:"PLA Tough",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{White:"#F9F7F4",Black:"#25282A",Gray:"#515A6C",Silver:"#898D8D","Vermilion Red":"#DD3C22",Orange:"#FF7F41",Yellow:"#FEDB00","Pine Green":"#00482B","Light Blue":"#0085AD","Lavender Blue":"#6667AB"}},{series:"Bambu PLA Pure",brand:"Bambu Lab",line:"PLA Pure",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{"Pure White":"#FFFFFF","Absolute Black":"#000000","Milky Pink":"#F7CED7",Apricot:"#FFB673","Baby Blue":"#A4DBE8"}},{series:"Bambu PLA Silk+",brand:"Bambu Lab",line:"PLA Silk+",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{"Titan Gray":"#5F6367",Silver:"#C8C8C8",White:"#FFFFFF","Candy Red":"#D02727","Rose Gold":"#BA9594",Pink:"#F7ADA6",Champagne:"#F3CFB2",Gold:"#F4A925","Candy Green":"#018814",Mint:"#96DCB9","Baby Blue":"#A8C6EE",Blue:"#008BDA",Purple:"#8671CB"}},{series:"Bambu PLA Silk",brand:"Bambu Lab",line:"PLA Silk",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Silver:"#EAECEB",White:"#FFFFFF",Pink:"#EEB1C1",Copper:"#5E4B3C",Gold:"#E5B03D",Green:"#4CE4A0",Blue:"#147BD1",Purple:"#854CE4"}},{series:"Bambu PLA Translucent",brand:"Bambu Lab",line:"PLA Translucent",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Red:"#B50011","Cherry Pink":"#F5B6CD",Orange:"#F74E02","Mellow Yellow":"#F5DBAB","Light Jade":"#96D8AF","Ice Blue":"#B8CDE9",Blue:"#0047BB",Teal:"#009FA1",Purple:"#8344B0",Lavender:"#B8ACD6"}},{series:"Bambu PLA Metal",brand:"Bambu Lab",line:"PLA Metal",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{"Iron Gray Metallic":"#43403D","Iridium Gold Metallic":"#B39B84","Oxide Green Metallic":"#1D7C6A","Cobalt Blue Metallic":"#39699E","Copper Brown Metallic":"#AA6443"}},{series:"Bambu PLA Galaxy",brand:"Bambu Lab",line:"PLA Galaxy",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Brown:"#684A43",Green:"#3B665E",Nebulae:"#424379",Purple:"#594177"}},{series:"Bambu PLA Sparkle",brand:"Bambu Lab",line:"PLA Sparkle",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{"Onyx Black Sparkle":"#2D2B28","Slate Gray Sparkle":"#8E9089","Crimson Red Sparkle":"#792B36","Classic Gold Sparkle":"#CEA629","Alpine Green Sparkle":"#3F5443","Royal Purple Sparkle":"#483D8B"}},{series:"Bambu PLA Marble",brand:"Bambu Lab",line:"PLA Marble",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{"White Marble":"#F7F3F0","Red Granite":"#AD4E38"}},{series:"Bambu PLA Wood",brand:"Bambu Lab",line:"PLA Wood",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{"White Oak":"#D6CCA3","Black Walnut":"#4F3F24",Rosewood:"#4C241C","Ochre Yellow":"#C98935","Classic Birch":"#918669","Clay Brown":"#995F11"}},{series:"Bambu PLA Glow",brand:"Bambu Lab",line:"PLA Glow",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{"Glow Pink":"#F17B8F","Glow Orange":"#FF9D5B","Glow Yellow":"#F8FF80","Glow Green":"#A1FFAC","Glow Blue":"#7AC0E9"}},{series:"Bambu PLA Palette",brand:"Bambu Lab",line:"PLA Palette",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{White:"#FFFFFF",Key:"#000000",Magenta:"#E24585",Yellow:"#FCE300",Cyan:"#0090DA"}},{series:"Bambu PLA Dynamic",brand:"Bambu Lab",line:"PLA Dynamic",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{"UV Color Changing - White to Coral":"#FFFFFF"}},{series:"Bambu PLA Aero",brand:"Bambu Lab",line:"PLA Aero",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{White:"#FFFFFF",Black:"#000000",Gray:"#CDCECA"}},{series:"Bambu PLA-CF",brand:"Bambu Lab",line:"PLA-CF",material:"PLA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Black:"#000000","Lava Gray":"#4D5054","Burgundy Red":"#951E23","Matcha Green":"#5C9748","Jeans Blue":"#6E88BC","Royal Blue":"#2842AD","Iris Purple":"#69398E"}},{series:"Bambu PETG Basic",brand:"Bambu Lab",line:"PETG Basic",material:"PETG",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Black:"#000000",White:"#FFFFFF",Gray:"#7F7E83","Misty Blue":"#688197",Red:"#D6001C",Orange:"#FF671F",Yellow:"#FCE300","Dark Beige":"#DBC8B6","Sunflower Yellow":"#FFB81C",Green:"#009639","Pine Green":"#034638","Bright Green":"#97D700","Reflex Blue":"#001489","Navy Blue":"#0086D6",Purple:"#8A75D1","Hot Pink":"#F277C6","Dark Brown":"#4F2C1D"}},{series:"Bambu PETG Matte",brand:"Bambu Lab",line:"PETG Matte",material:"PETG",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{White:"#FFFFFF",Black:"#000000",Gray:"#7F7E83",Red:"#D6001C",Orange:"#FF671F",Yellow:"#FFD100",Lime:"#C0DF16","Avocado Green":"#BCE194","Baby Blue":"#B9D9EB",Cyan:"#00A9E0","Dark Blue":"#003087",Turquoise:"#00C7B1",Pink:"#FABBCB","Rose Beige":"#F0BDA5",Violet:"#A7A4E0","Hot Pink":"#EF4A81",Caramel:"#BF9474"}},{series:"Bambu PETG Translucent",brand:"Bambu Lab",line:"PETG Translucent",material:"PETG",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{"Translucent Gray":"#8E8E8E",Clear:"#E4E7E3","Translucent Pink":"#F9C1BD","Translucent Orange":"#FF911A","Translucent Olive":"#748C45","Translucent Teal":"#77EDD7","Translucent Light Blue":"#61B0FF","Translucent Purple":"#D6ABFF","Translucent Brown":"#C9A381"}},{series:"Bambu PETG-CF",brand:"Bambu Lab",line:"PETG-CF",material:"PETG",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Black:"#000000","Titan Gray":"#565656","Brick Red":"#9F332A","Malachite Green":"#16B08E","Indigo Blue":"#324585","Violet Purple":"#583061"}},{series:"Bambu ABS",brand:"Bambu Lab",line:"ABS",material:"ABS",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{White:"#FFFFFF",Black:"#000000",Silver:"#87909A",Red:"#D32941",Orange:"#FF6A13",Yellow:"#FCE900",Beige:"#DFD1A7","Tangerine Yellow":"#FFC72C","Bambu Green":"#00AE42",Mint:"#7AE1BF",Olive:"#789D4A",Blue:"#0A2CA5",Azure:"#489FDF","Navy Blue":"#0C2340",Purple:"#AF1685",Lavender:"#7248BD"}},{series:"Bambu ABS-GF",brand:"Bambu Lab",line:"ABS-GF",material:"ABS",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{White:"#FFFFFF",Black:"#000000",Gray:"#C6C6C6",Red:"#E83100",Orange:"#F48438",Yellow:"#FFE133",Green:"#61BF36",Blue:"#0C3B95"}},{series:"Bambu ASA",brand:"Bambu Lab",line:"ASA",material:"ASA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{White:"#FFFAF2",Black:"#000000",Gray:"#8A949E",Red:"#E02928",Green:"#00A6A0",Blue:"#2140B4"}},{series:"Bambu ASA-Aero",brand:"Bambu Lab",line:"ASA-Aero",material:"ASA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{White:"#F5F1DD"}},{series:"Bambu ASA-CF",brand:"Bambu Lab",line:"ASA-CF",material:"ASA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Black:"#000000"}},{series:"Bambu PC",brand:"Bambu Lab",line:"PC",material:"PC",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{White:"#FFFFFF",Black:"#000000","Clear Black":"#686865",Transparent:"#E4E7E3"}},{series:"Bambu PC FR",brand:"Bambu Lab",line:"PC FR",material:"PC",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Black:"#000000",White:"#FFFFFF",Gray:"#A8A8AA"}},{series:"Bambu PA6-GF",brand:"Bambu Lab",line:"PA6-GF",material:"PA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{White:"#EAEAE4",Gray:"#353533",Black:"#000000",Orange:"#FF4800",Yellow:"#FFCE00",Lime:"#C5ED48",Blue:"#75AED8",Brown:"#5B492F"}},{series:"Bambu PA6-CF",brand:"Bambu Lab",line:"PA6-CF",material:"PA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Black:"#000000"}},{series:"Bambu PAHT-CF",brand:"Bambu Lab",line:"PAHT-CF",material:"PA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Black:"#000000"}},{series:"Bambu PPA-CF",brand:"Bambu Lab",line:"PPA-CF",material:"PA",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Black:"#000000"}},{series:"Bambu PET-CF",brand:"Bambu Lab",line:"PET-CF",material:"PET",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Black:"#000000"}},{series:"Bambu PPS-CF",brand:"Bambu Lab",line:"PPS-CF",material:"PPS",source:"https://github.com/bambulab/BambuStudio/blob/v02.09.01.70/resources/profiles/BBL/filament/filaments_color_codes.json",colors:{Black:"#000000"}},{series:"Polymaker Panchroma Satin",brand:"Polymaker",line:"Panchroma Satin",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Blue:"#0162A6",Green:"#5EAB71",Grey:"#797E89",Orange:"#FE9217","Polymaker Teal":"#61BBC1",Purple:"#9272C1",Red:"#DA1521",White:"#F5F0EC",Yellow:"#F4C131",Black:"#302E30"}},{series:"Polymaker Panchroma Silk",brand:"Polymaker",line:"Panchroma Silk",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#363538",Blue:"#4999C9",Brass:"#968162",Bronze:"#AF6B4C",Chrome:"#85898B",Gold:"#C49449",Green:"#55B687","Light Blue":"#4CC1CB",Lime:"#C4CF4C",Magenta:"#AA538E",Orange:"#EB6232","Peridot Green":"#7F865B","Quartz Pink":"#DBBBBB",Purple:"#786BB0",Red:"#C1443F",Rose:"#CF6076","Rose Gold":"#CBB0B1",Silver:"#BCC2C8",Teal:"#66C2B6",White:"#DFE4E4",Yellow:"#EEC810","Dark Blue":"#23599A","Gunmetal Grey":"#676B6A",Periwinkle:"#768EC7"}},{series:"Polymaker Panchroma Metallic",brand:"Polymaker",line:"Panchroma Metallic",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Gold:"#DA9F1D",Silver:"#7A838E",Bronze:"#926043",Blue:"#2C3449",Green:"#434D43"}},{series:"Polymaker Panchroma Starlight",brand:"Polymaker",line:"Panchroma Starlight",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Mars:"#962E31",Mercury:"#33322D",Meteor:"#2F3117",Nebula:"#462F32",Neptune:"#113148",Twilight:"#1E3445",Aurora:"#314530",Comet:"#1F312A",Jupiter:"#774718",Midnight:"#475A64",Pulsar:"#5C7BC1"}},{series:"Polymaker Panchroma Galaxy",brand:"Polymaker",line:"Panchroma Galaxy",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#161617","Dark Blue":"#18192D","Dark Green":"#13484D","Dark Red":"#451E14","Dark Grey":"#4E5658"}},{series:"Polymaker Panchroma Celestial",brand:"Polymaker",line:"Panchroma Celestial",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Blue:"#6ADCF7",Green:"#6FE2D2",Purple:"#9678C8",White:"#DCDAD0","Light Yellow":"#D7CE89","Light Pink":"#C3ADB8",Yellow:"#F4C76A"}},{series:"Polymaker Panchroma Neon",brand:"Polymaker",line:"Panchroma Neon",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Pink:"#FF3670",Green:"#00F263",Yellow:"#E5DB2E",Orange:"#FF7800",Magenta:"#F21185",Red:"#FE2D42"}},{series:"Polymaker Panchroma Luminous",brand:"Polymaker",line:"Panchroma Luminous",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Blue:"#5FA8C2",Green:"#BFEB8C",Orange:"#FEBE5F",Pink:"#FE9176",Yellow:"#EEDC48"}},{series:"Polymaker Panchroma Translucent",brand:"Polymaker",line:"Panchroma Translucent",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Cyan:"#08ABFB",Magenta:"#D93B90",Yellow:"#F9ED3D",Grey:"#9199A4",Natural:"#E8E6D0"}},{series:"Polymaker Panchroma Marble",brand:"Polymaker",line:"Panchroma Marble",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Sandstone:"#C1BE97","Slate Grey":"#94B9C2",White:"#D7D4DA",Limestone:"#BCBEBE",Brick:"#CD7456"}},{series:"Polymaker PolyLite PLA",brand:"Polymaker",line:"PolyLite PLA",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#030305",White:"#DDD7D3",Grey:"#8B8E96",Red:"#D90102",Blue:"#013178",Green:"#30A45F",Yellow:"#F3AA01",Orange:"#F36201",Purple:"#6447A5","Polymaker Teal":"#48B9C2",Natural:"#DFD3C3",Brown:"#4B2A17",Pink:"#F1A1AF",Magenta:"#F24574",Beige:"#C2AB72",Cream:"#EED1A8","Wine Red":"#D60212","Olive Green":"#948902","Jungle Green":"#4E742D","Lime Green":"#D5D701","Lemon Yellow":"#EED230","Stone Blue":"#487BA2","Aqua Blue":"#5EBDDB","Azure Blue":"#0061D5","Steel Grey":"#5D5E63","Dark Blue":"#041B3D","Olive Brown":"#A79565","Dark Gray Green":"#4C5F46","Cold White":"#EAECF5","Dark Grey":"#6E8393","Galaxy Dark Grey":"#5B6068","Neon Pink":"#FF3670","Neon Green":"#00F263","Neon Yellow":"#E5DB2E","Neon Orange":"#FF7800","Neon Magenta":"#F21185","Neon Red":"#FE2D42","Silk Blue":"#1A72BD","Silk Lime":"#A4D111"}},{series:"Polymaker PolyTerra PLA",brand:"Polymaker",line:"PolyTerra PLA",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{"Matte Muted White":"#BBADA4","Matte Muted Green":"#777E71","Matte Muted Blue":"#5F778E","Matte Muted Purple":"#7C5C78","Matte Muted Red":"#D84B2E","Matte Charcoal Black":"#2F2E30","Matte Cotton White":"#F4EFEB","Matte Fossil Grey":"#8A8C94","Matte Lava Red":"#ED2F2E","Matte Sapphire Blue":"#0163A6","Matte Arctic Teal":"#61BCC3","Matte Lime Green":"#D7D602","Matte Army Purple":"#36364A","Matte Ash Grey":"#485155","Matte Electric Indigo":"#6858A9","Matte Pastel Periwinkle":"#ADB4E6","Matte Sky Blue":"#1AC5FC","Matte Lotus Pink":"#DD76C0","Matte Forest Green":"#60AD70","Matte Sunrise Orange":"#F88B17","Matte Savannah Yellow":"#F3C432","Matte Lavender Purple":"#9572BF","Matte Pastel Peach":"#F6BF8B","Matte Pastel Banana":"#F7D475","Matte Pastel Candy":"#F0D6D9","Matte Pastel Mint":"#D2DEBB","Matte Earth Brown":"#7C594A","Matte Sakura Pink":"#EAADBD","Matte Pastel Peanut":"#BF9573","Matte Pastel Ice":"#A4D0DF","Matte Pastel Watermelon":"#EE474B","Matte Army Red":"#BF312E","Matte Army Blue":"#2E4462","Matte Army Dark Green":"#5F6244","Matte Army Light Green":"#AB8C02","Matte Army Brown":"#795A4D","Matte Wood Brown":"#AB7449","Matte Army Beige":"#DBBAA5"}},{series:"Polymaker PolyTerra PLA+",brand:"Polymaker",line:"PolyTerra PLA+",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{"Satin Yellow":"#F4C131","Satin Orange":"#FE9217","Satin Purple":"#9272C1","Satin Polymaker Teal":"#61BBC1","Satin Black":"#030305","Satin White":"#F5F0EC","Satin Grey":"#797E89","Satin Blue":"#0064B9","Satin Green":"#5EAB71","Satin Red":"#DA1521"}},{series:"Polymaker PolyLite PLA Pro",brand:"Polymaker",line:"PolyLite PLA Pro",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#161619",White:"#EBECED",Grey:"#8D8E93",Red:"#ED2F20",Blue:"#013276","Army Green":"#665A30",Silver:"#8A8D95",Green:"#31A45F",Yellow:"#F0AB01",Orange:"#FE8E1B",Purple:"#6547A5","Polymaker Teal":"#5FC7CF",Pink:"#EE92AA","Army Beige":"#C28D5E","Light Blue":"#A8D4E8","Light Green":"#C0DDA3","Light Yellow":"#F4DA78","Dark Purple":"#2C1C30",Brown:"#634232",Magenta:"#EF2F64","Light Red":"#DC605A",Gold:"#A66301",Bronze:"#AE6840","Metallic Blue":"#2D3449","Blue-Green":"#022B33","Metallic Red":"#8D352C","Metallic Magenta":"#743063","Cold White":"#D6D5DC","Dark Grey":"#545859","Metallic Chrome":"#505A5D","Metallic Black":"#0C0E0C"}},{series:"Polymaker PLA Pro",brand:"Polymaker",line:"PLA Pro",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{White:"#E2DEDB",Black:"#0C0E0C",Grey:"#959FA1",Blue:"#003287",Red:"#E20010",Yellow:"#F4C032",Orange:"#F97429",Purple:"#6C5BB1","Polymaker Teal":"#50DAE4",Green:"#2D9E59","Army Beige":"#D0B082","Army Green":"#757330","Blue-Green":"#113B41",Brown:"#7E5B45","Cold White":"#D9DAE0","Dark Grey":"#707674","Dark Purple":"#564C6D","Light Blue":"#B2DEEF","Light Green":"#AEDE9C","Light Red":"#EF6063","Light Yellow":"#EEE96F",Magenta:"#FB3D7C",Pink:"#F2BDD0"}},{series:"Polymaker PolyMax PLA",brand:"Polymaker",line:"PolyMax PLA",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#181718",White:"#EFECEB",Grey:"#8D8E93",Red:"#ED2F20",Blue:"#013178",Green:"#31A45F",Yellow:"#F0AB01",Orange:"#FE8E1B",Purple:"#6647A3","Polymaker Teal":"#4ABAC2",Pink:"#F02F63","FDE Beige":"#90755D"}},{series:"Polymaker PolySonic PLA",brand:"Polymaker",line:"PolySonic PLA",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{White:"#E2DEDB",Black:"#0C0E0C",Grey:"#73767D",Blue:"#00307E",Red:"#E62216",Yellow:"#F4C032",Orange:"#F97429",Purple:"#6C5BB1","Polymaker Teal":"#50DAE4",Green:"#2D9E59"}},{series:"Polymaker HT-PLA",brand:"Polymaker",line:"HT-PLA",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#070707",White:"#F3F3F1",Grey:"#6C7477",Blue:"#0F5EA0",Red:"#AC0200",Green:"#05AF47",Teal:"#5FCCB7",Yellow:"#F0C940",Orange:"#DC6E38",Brown:"#4D2D1C"}},{series:"Polymaker HT-PLA-GF",brand:"Polymaker",line:"HT-PLA-GF",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#18191B",White:"#EFF0EB",Grey:"#91999F",Blue:"#084989","Army Green":"#61583C","Power Tool Yellow":"#F6B649","Power Tool Red":"#CA4140","Power Tool Green":"#CECF45","Power Tool Teal":"#215966"},type:"PLA-CF"},{series:"Polymaker PolyLite PLA-CF",brand:"Polymaker",line:"PolyLite PLA-CF",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#302F31"},type:"PLA-CF"},{series:"Polymaker Wood PLA",brand:"Polymaker",line:"Wood PLA",material:"PLA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Wood:"#A8754B"}},{series:"Polymaker PETG",brand:"Polymaker",line:"PETG",material:"PETG",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#070908",White:"#F8FAF8",Grey:"#A7AEB2",Red:"#C23320",Orange:"#DC7C40",Blue:"#1B3B99",Yellow:"#FBE95C","Dark Grey":"#363D40",Teal:"#74CABF",Silver:"#707478",Green:"#38B837","Electric Blue":"#3E8CE4",Purple:"#6947B8","Dark Blue":"#081B36",Lime:"#F8FF6B","Dark Green":"#223622",Magenta:"#DC5D8C",Pink:"#F5BEE9","Dark Purple":"#352A3B","Army Brown":"#1F1813"}},{series:"Polymaker PolyLite PETG",brand:"Polymaker",line:"PolyLite PETG",material:"PETG",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#161618",White:"#EEEBEA",Grey:"#8C8D93",Red:"#D92B1C",Green:"#007A44",Yellow:"#EEA800",Blue:"#013178",Purple:"#6347A5",Orange:"#F37715","Polymaker Teal":"#0091A5",Clear:"#DBD5D6",Silver:"#5F5E5F",Gold:"#A85D00","Translucent Red":"#BE0017","Translucent Blue":"#01062F","Translucent Green":"#005F2F","Dark Blue":"#151C2F","Dark Green":"#2C342D",Magenta:"#C1015B",Pink:"#EE94A5",Lime:"#D8DB00","Electric Blue":"#0076C1","Dark Grey":"#6C6D71","Dark Purple":"#2E1A47",Transparent:"#DAD5D2"}},{series:"Polymaker PolyMax PETG",brand:"Polymaker",line:"PolyMax PETG",material:"PETG",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#181718",White:"#EFECEB"}},{series:"Polymaker Fiberon PETG-rCF08",brand:"Polymaker",line:"Fiberon PETG-rCF08",material:"PETG",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#312F2F"},type:"PETG-CF"},{series:"Polymaker PolyLite ABS",brand:"Polymaker",line:"PolyLite ABS",material:"ABS",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#16161A",White:"#F0EBE8",Grey:"#8C8D93",Red:"#F3442B",Green:"#479161",Yellow:"#EDA900",Blue:"#003276",Purple:"#6545A5",Orange:"#F57517",Teal:"#01ACBA","Dark Grey":"#474648",Pink:"#FFA7C4",Lime:"#C4D100","Light Blue":"#8EDBEB",Gold:"#BD6200","Galaxy Orange":"#F57517","Galaxy Purple":"#6545A5","Galaxy Dark Grey":"#474648","Galaxy Teal":"#2DCCD3","Neon Magenta":"#F6162E","Neon Orange":"#FE602B","Neon Yellow":"#FFC001","Neon Green":"#77F0A2","Metallic Blue":"#0D2441","Metallic Green":"#3D441E","Dark Purple":"#46394E","Galaxy Black":"#212721",Natural:"#F7F5ED","Polymaker Teal":"#0094A4"}},{series:"Polymaker ASA",brand:"Polymaker",line:"ASA",material:"ASA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#17161A",White:"#DBD7D6",Grey:"#8D8E92",Red:"#D82B1C",Blue:"#003576",Natural:"#DFD3C3",Orange:"#F37716",Purple:"#5F4793","Army Green":"#5C5E31","Polymaker Teal":"#0094A4",Green:"#2E784D",Yellow:"#EEC000","Army Brown":"#624234","Galaxy Blue":"#012C61","Galaxy Red":"#BF1A11","Galaxy Green":"#2E764C","Dark Grey":"#48474A","Pop Blue":"#008DC3","Pop Pink":"#D83076","Pop Green":"#77D730","Jet Black":"#161618","Olive Brown":"#A79565","Dark Gray Green":"#4C5F46","Dark Purple":"#46394E","Galaxy Black":"#212721"}},{series:"Polymaker PolyLite ASA",brand:"Polymaker",line:"PolyLite ASA",material:"ASA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#17161A",White:"#DBD7D6",Grey:"#8D8E92",Red:"#D82B1C",Blue:"#003576",Natural:"#DFD3C3",Orange:"#F37716",Purple:"#5F4793","Army Green":"#4E5E28"}},{series:"Polymaker Fiberon ASA-CF08",brand:"Polymaker",line:"Fiberon ASA-CF08",material:"ASA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#000000","Navy Blue":"#30548E","Light Grey":"#ADC4D6","Dark Grey":"#4D5E70","Desert Sand":"#CEB69C","Dark Red":"#855261"}},{series:"Polymaker PolyMax PC",brand:"Polymaker",line:"PolyMax PC",material:"PC",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#181617",White:"#DDD7D3",Grey:"#A5A5AB",Red:"#DA2A1E",Blue:"#005DAB"}},{series:"Polymaker PolyLite PC",brand:"Polymaker",line:"PolyLite PC",material:"PC",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Transparent:"#DAD5D4"}},{series:"Polymaker Fiberon PA6-GF25",brand:"Polymaker",line:"Fiberon PA6-GF25",material:"PA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Grey:"#75787B"},type:"PA-CF"},{series:"Polymaker Fiberon PA6-CF20",brand:"Polymaker",line:"Fiberon PA6-CF20",material:"PA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#312F2F"},type:"PA-CF"},{series:"Polymaker Fiberon PA12-CF10",brand:"Polymaker",line:"Fiberon PA12-CF10",material:"PA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#302E2F"},type:"PA-CF"},{series:"Polymaker Fiberon PA612-CF15",brand:"Polymaker",line:"Fiberon PA612-CF15",material:"PA",source:"https://wiki.polymaker.com/polymaker-products/more-about-our-products/hex-codes-and-transmission-distances",colors:{Black:"#302E2F"},type:"PA-CF"},{series:"Overture PLA Professional",brand:"Overture",line:"PLA Professional",material:"PLA",source:"https://wiki.overture3d.com/en/Basics/HexCode",colors:{"Digital Blue":"#0099E6",White:"#E8E4DF","Light Gray":"#74777D",Yellow:"#FFCD1A",Pink:"#F092B3",Green:"#0CCF81",Purple:"#C157FF","Dark Blue":"#003B80",Red:"#FF0505",Orange:"#FF852E","Space Gray":"#969BA2",Black:"#0D110E","Fresh Red":"#F00000",Brown:"#AB713E","Army Green":"#695A28","Silver Metal":"#C9D0D4",Wine:"#800020","Royal Gold":"#E3B145",Copper:"#BB8330",Bronze:"#704515","Moonlight Silver":"#D5DCDD",Chocolate:"#50311E","Olive Green":"#B0BE50","Light Green":"#BCD69B","Gray Blue":"#8FBBC1","Light Blue":"#99F1FF","Highlight Yellow":"#EBFF57"}},{series:"Overture Super PLA+",brand:"Overture",line:"Super PLA+",material:"PLA",source:"https://wiki.overture3d.com/en/Basics/HexCode",colors:{Orange:"#FF7A33",Black:"#000000","Light Gray":"#BAC8C9",White:"#FFFFFF",Red:"#E60000",Pink:"#FF5786","Sakura Pink":"#FFCCCD","Light Brown":"#B8AF99",Yellow:"#FFD342",Green:"#00D17A","Dark Blue":"#183681",Purple:"#8761C1"}},{series:"Overture Matte PLA",brand:"Overture",line:"Matte PLA",material:"PLA",source:"https://wiki.overture3d.com/en/Basics/HexCode",colors:{White:"#E6DEDE","Light Brown":"#EDD5A6",Black:"#000000",Yellow:"#F88F0F",Blue:"#005DA4","Light Gray":"#BAC4C4",Orange:"#F3C102",Green:"#519F62",Pink:"#FFE0E1","Light Blue":"#99FFFA","Grass Green":"#CEFF5C",Purple:"#8C69B5",Chocolate:"#9F826F","Army Green":"#525234","Olive Green":"#A88704","Navy Blue":"#072E4E",Skin:"#F0DDC2","Brick Red":"#D22D2F",Wood:"#AF7643",Lilac:"#ECD1FF","Butter Yellow":"#FCFAA6","Baby Pink":"#FFE0E0","Bamboo Green":"#A1D66B",Turquoise:"#60F0E7",Beige:"#E7EFD7",Red:"#8F0F1B","Pastel Red":"#EB3B41","Light Green":"#AFDEB9"}},{series:"Overture Silk PLA",brand:"Overture",line:"Silk PLA",material:"PLA",source:"https://wiki.overture3d.com/en/Basics/HexCode",colors:{Copper:"#641501","Neon Green":"#91C800",Gold:"#B76701",White:"#DDD4CA",Purple:"#150074","Fresh Red":"#CC0201",Red:"#C8030B",Gray:"#394658",Blue:"#0353BA",Green:"#018E63",Silver:"#818FA0"}},{series:"Overture Rock PLA",brand:"Overture",line:"Rock PLA",material:"PLA",source:"https://wiki.overture3d.com/en/Basics/HexCode",colors:{White:"#FFFFFF","Fossil Rock":"#C2C0BA","Sedimentary Rock":"#C4B199","Mars Red":"#D76D3B","Slate Gray":"#638BA1","Marigold Yellow":"#FFDA47","Muted Gray":"#CED2D4","Moonlight Gray":"#E4E6E7","Mist Gray":"#F2F3EC","Haze Gray":"#C3D2DA","Turquoise Blue":"#A3EAFF","Turquoise Green":"#86DACD"}},{series:"Overture Easy PLA",brand:"Overture",line:"Easy PLA",material:"PLA",source:"https://wiki.overture3d.com/en/Basics/HexCode",colors:{White:"#FFFFFF",Black:"#000000",Red:"#FF2C29","Space Gray":"#B2B8B8","Rock White":"#EDF0F2","Glow Orange":"#FF9C66","Glow Red":"#FF7D7A","Glow Blue":"#5EB7D4","Glow Yellow":"#EBFF6B","Shimmer Dark Green":"#008059","Shimmer Silver Green":"#9ECB86","Shimmer Bronze":"#81BA6D","Shimmer Purple":"#906482",Caramel:"#A88D5D",Green:"#4DFF64",Orange:"#FF5F2E","Yolk Yellow":"#FFE357","Pine Green":"#00A5A8",Magenta:"#FD3DB5",Purple:"#7B49A2","Cobalt Blue":"#274DA0","Sky Blue":"#3BC9ED",Beige:"#F7F6ED",Yellow:"#FCFF66",Pink:"#FFC0CB","Digital Blue":"#0696EF"}},{series:"Overture Air PLA",brand:"Overture",line:"Air PLA",material:"PLA",source:"https://wiki.overture3d.com/en/Basics/HexCode",colors:{Wood:"#E6C49E",White:"#EDD5B7",Black:"#000000","Light Gray":"#AFAEAB",Orange:"#FD9106","Neon Green":"#C0D904",Yellow:"#F5C001"}},{series:"Overture ABS",brand:"Overture",line:"ABS",material:"ABS",source:"https://wiki.overture3d.com/en/Basics/HexCode",colors:{Natural:"#F8F8EE",White:"#FFFFFF",Green:"#3D9441",Purple:"#7142A3",Black:"#000000","Grass Green":"#C4D802","Diamond Orange":"#FF8133","Diamond Purple":"#A04ED0","Diamond Gray":"#8C8C8C",Gray:"#CACAC9",Blue:"#00628F","Glow Green":"#EBEFEE",Yellow:"#FFFF47","Dark Red":"#FF311F"}},{series:"Overture ASA",brand:"Overture",line:"ASA",material:"ASA",source:"https://wiki.overture3d.com/en/Basics/HexCode",colors:{Black:"#000000",Natural:"#F1E6B3",Gray:"#B5B9BA","Olive Green":"#6B7550",Green:"#01AA5E",Yellow:"#FFE802",Brown:"#785F53","Diamond Blue":"#324485","Diamond Red":"#C01616","Diamond Green":"#26A648",White:"#FFFFFF",Blue:"#002979",Red:"#AF251E",Orange:"#FF9A40"}},{series:"Overture PC Professional",brand:"Overture",line:"PC Professional",material:"PC",source:"https://wiki.overture3d.com/en/Basics/HexCode",colors:{White:"#FFFFFF",Black:"#000000","Light Gray":"#E3E8E7",Blue:"#0378D0"}},{series:"Overture Easy Nylon",brand:"Overture",line:"Easy Nylon",material:"PA",source:"https://wiki.overture3d.com/en/Basics/HexCode",colors:{Black:"#000000",Gray:"#808E93"}},{series:"Prusament PLA",brand:"Prusament",line:"PLA",material:"PLA",source:"https://help.prusa3d.com/article/hueforge-filament-transparency-values-and-hexcodes_762314",colors:{"Anthracite Grey":"#3F4647","Army Green":"#5E6344","Azure Blue":"#0682AC","Lime Green":"#A7B852","Ms. Pink":"#E34A93","My Silverness":"#AEB8C0","Oh My Gold":"#CE9F2D","Pearl White":"#D0D7D6","Royal Blue":"#04518E","Viva La Bronze":"#B38E3E","Blood Red":"#990303","Chalky Blue":"#6F9AAA","Galaxy Green":"#426639","Galaxy Purple":"#0F0939","Galaxy Silver":"#999A9F","Gentleman's Grey":"#354046","Gravity Grey":"#9FA4A7","Jet Black":"#24292A","Lipstick Red":"#D03036","Marble Grey":"#B0B4B4","Noctua Beige":"#E7CEB4","Noctua Brown":"#653525","Opal Green":"#075B49","Pearl Mouse":"#A49D8D","Pineapple Yellow":"#EFD006","Pistachio Green":"#93A683","Prusa Galaxy Black":"#3D3E3C","Pristine White":"#E6EAED","Prusa Orange":"#FE6E31","Prusa Pro Green":"#00C389","Simply Green":"#70A640","Vanilla White":"#D9D4C4","Mystic Brown":"#482E31","Mystic Green":"#555845"}},{series:"Prusament Woodfill",brand:"Prusament",line:"Woodfill",material:"PLA",source:"https://help.prusa3d.com/article/hueforge-filament-transparency-values-and-hexcodes_762314",colors:{"Chocolate Brown":"#543C27","Linden Light":"#DFBF9F","Pastel Brown":"#916E47"}},{series:"Prusament PETG",brand:"Prusament",line:"PETG",material:"PETG",source:"https://help.prusa3d.com/article/hueforge-filament-transparency-values-and-hexcodes_762314",colors:{"Anthracite Grey":"#3F4646","Carmine Red Transparent":"#B5422F","Chalky Blue":"#6F9AA9",Clear:"#E4E7E3","Jet Black":"#292B2B","Jungle Green":"#007248","Lipstick Red":"#BB2E32","Mango Yellow":"#F2B706","Matte Black":"#303635","Neon Green Transparent":"#A6EC5E","Ocean Blue":"#1A4C54","Pistachio Green":"#93A682","Prusa Galaxy Black":"#494546","Prusa Orange":"#EB5403","Prusa Orange Transparent":"#F17230","Prusa Pro Green":"#00FA9A","Shimmering Violet":"#1D1991","Signal White":"#E5E0E1","Sky Blue":"#346CE3","Terracotta Light":"#B87F69","Ultramarine Blue Transparent":"#2B3B60","Urban Grey":"#95908C","Yellow Gold":"#9A8523"}},{series:"Prusament ASA",brand:"Prusament",line:"ASA",material:"ASA",source:"https://help.prusa3d.com/article/hueforge-filament-transparency-values-and-hexcodes_762314",colors:{"Jet Black":"#292824","Lipstick Red":"#D03036",Natural:"#D6D6CB","Olive Green":"#617512","Prusa Galaxy Black":"#3E413E","Prusa Orange":"#F55927","Prusa Pro Green":"#00FA9A","Sapphire Blue":"#3B4467","Signal White":"#E3DFD7"}},{series:"Prusament PC Blend",brand:"Prusament",line:"PC Blend",material:"PC",source:"https://help.prusa3d.com/article/hueforge-filament-transparency-values-and-hexcodes_762314",colors:{"Jet Black":"#24292A",Natural:"#DFDFD1","Prusa Orange":"#EA5E19","Urban Grey":"#999595","Prusa Pro Green":"#5AECCB"}},{series:"SUNLU PLA",brand:"SUNLU",line:"PLA",material:"PLA",source:"https://store.sunlu.com/products/over-6kg-of-pla-pla-meta-3d-filaments-1kg-2-2lbs-fit-most-of-fdm-printer",colors:{Black:"#000000","Roasted Chestnut Black":"#1D0E07","Midnight Black":"#28334A",White:"#FFFFFF","Ceramic White":"#F4F9FF","Bone White":"#EEE7D4",Beige:"#F0E0D6",Grey:"#75787B",Red:"#BC2726",Magenta:"#C52E79","Lavender Purple":"#685BC7","Klein Blue":"#1729AB",Cyan:"#00A3E0",Yellow:"#FFF13F","Vivid Yellow":"#EAC642","Sunny Orange":"#ED7334",Green:"#1DAA27","Olive Green":"#5A6D3D",Oak:"#C2B29A","Coffee Brown":"#362111"}},{series:"SUNLU PLA+",brand:"SUNLU",line:"PLA+",material:"PLA",source:"https://store.sunlu.com/products/over-6kg-bundle-sale-pla-and-pla-plus-pla-meta-macaron-filament1kg-roll",colors:{Black:"#000000","Roasted Chestnut Black":"#1D0E07","Midnight Black":"#28334A",White:"#FFFFFF","Ceramic White":"#F4F9FF","Bone White":"#EEE7D4",Beige:"#F0E0D6",Grey:"#75787B",Red:"#BC2726",Magenta:"#C52E79","Lavender Purple":"#685BC7","Klein Blue":"#1729AB",Cyan:"#00A3E0",Yellow:"#FFF13F","Vivid Yellow":"#EAC642","Sunny Orange":"#ED7334",Green:"#1DAA27","Olive Green":"#5A6D3D",Oak:"#C2B29A","Coffee Brown":"#362111"}},{series:"SUNLU High Speed PLA",brand:"SUNLU",line:"High Speed PLA",material:"PLA",source:"https://store.sunlu.com/products/moq-6-rolls-high-speed-pla-filament-1kg",colors:{Black:"#000000",White:"#FFFFFF",Grey:"#75787B",Red:"#BC2726","Klein Blue":"#1729AB",Yellow:"#FFF13F",Green:"#1DAA27","Sky Blue":"#4CCBFE","Lavender Purple":"#685BC7",Pink:"#FF89C0","Sunny Orange":"#ED7334","Olive Green":"#5A6D3D","Coral Pink":"#FF8674","Mocha Mousse":"#A47B67","Jelly Green":"#72DBD4"}},{series:"SUNLU High Speed PLA+ 2.0",brand:"SUNLU",line:"High Speed PLA+ 2.0",material:"PLA",source:"https://store.sunlu.com/products/moq-6kg-high-speed-pla-2-0hspla-plus-2-0-high-speed-3d-printer-filament-1kg",colors:{Black:"#000000",White:"#FFFFFF",Grey:"#75787B",Red:"#BC2726",Yellow:"#FFF13F",Blue:"#2556BC",Green:"#1DAA27","Olive Green":"#5A6D3D",Pink:"#E67C99",Orange:"#EF8646"}},{series:"SUNLU High Speed Matte PLA",brand:"SUNLU",line:"High Speed Matte PLA",material:"PLA",source:"https://store.sunlu.com/products/moq-6kg-high-speed-matte-pla-3d-printer-filament-1kg",colors:{Black:"#1F2123",White:"#FFFFF9",Grey:"#63666A","Sky Blue":"#AEEAFF",Chocolate:"#906557","Sunny Orange":"#FF8C54","Sakura Pink":"#FFE0E8","Lemon Yellow":"#F2F0A1","Cherry Red":"#FD404B","Mint Green":"#00C7B1","Olive Green":"#5A6D3D"}},{series:"SUNLU Silk PLA+",brand:"SUNLU",line:"Silk PLA+",material:"PLA",source:"https://store.sunlu.com/products/over-6kg-of-sunlu-silk-pla-3d-printer-filament-1-75mm-1kg-2-2lbs",colors:{Black:"#1D1C1B",White:"#FFFFF9",Grey:"#7F95A5",Red:"#E13E52","Black Jade":"#3D493E",Brass:"#FFAE11","Red Copper":"#A45E49",Bronze:"#779E7C","Candy Dandy":"#FB637E","Light Gold":"#F1BE48",Silver:"#91A2C0",Yellow:"#F7DE02",Green:"#04C7B1",Purple:"#904896",Blue:"#00AAEA",Orange:"#FF7F32",Pink:"#FFC2D8","Dark Purple":"#485CC7"}},{series:"SUNLU High Speed Matte PETG",brand:"SUNLU",line:"High Speed Matte PETG",material:"PETG",source:"https://store.sunlu.com/products/high-speed-matte-petg-3d-printer-filament-1kg",colors:{Black:"#000000",White:"#FFFFFF",Grey:"#75787B",Red:"#BC2726","Lavender Purple":"#685BC7","Klein Blue":"#1729AB","Mocha Mousse":"#A47B67","Sky Blue":"#4CCBFE",Magenta:"#C52E79","Coral Pink":"#FF8674","Sunny Orange":"#ED7334",Yellow:"#FFF13F","Olive Green":"#5A6D3D",Green:"#1DAA27","Mint Green":"#4CA98F"}},{series:"SUNLU ABS",brand:"SUNLU",line:"ABS",material:"ABS",source:"https://store.sunlu.com/products/over-6kg-bundle-sale-abs-filament-1kg-roll",colors:{Black:"#000000",White:"#FFFFFF",Beige:"#F0E0D6",Grey:"#75787B",Red:"#BC2726",Magenta:"#C52E79","Lavender Purple":"#685BC7","Klein Blue":"#1729AB",Cyan:"#00A3E0",Yellow:"#FFF13F","Vivid Yellow":"#EAC642","Sunny Orange":"#ED7334",Green:"#1DAA27","Olive Green":"#5A6D3D",Oak:"#C2B29A","Coffee Brown":"#362111",Silver:"#888F98",Golden:"#BDA261"}},{series:"SUNLU ASA",brand:"SUNLU",line:"ASA",material:"ASA",source:"https://store.sunlu.com/products/sunlu-asa-filament-1-75mm",colors:{Black:"#000000",Natural:"#F4F2EB",White:"#FFFFFF",Grey:"#75787B",Red:"#BC2726","Klein Blue":"#1729AB",Yellow:"#FFF13F",Green:"#1DAA27","Lavender Purple":"#685BC7","Mocha Mousse":"#A47B67"}},{series:"ELEGOO PLA",brand:"ELEGOO",line:"PLA",material:"PLA",source:"https://us.elegoo.com/products/pla-filament-1-75mm-colored-1kg",colors:{Black:"#000000",White:"#FFFFFF",Grey:"#8F949B","Neon Green":"#08E327","Dark Blue":"#2240AF",Red:"#EA140E",Yellow:"#FBEC07",Orange:"#FD7C18",Pink:"#F9B0BD",Purple:"#603BA0",Translucent:"#FDFCF1","Sky Blue":"#32D0EC","Sea Green":"#08B690","Space Grey":"#7E7E7E","Wood Color":"#B19870",Brown:"#9E6A4B",Beige:"#F4E0B8","Copper Filled":"#895837"}},{series:"ELEGOO PLA Basic",brand:"ELEGOO",line:"PLA Basic",material:"PLA",source:"https://us.elegoo.com/products/pla-basic-filament-1-75mm-colored-1kg",colors:{Black:"#000000",Red:"#B92C1F",Yellow:"#FFEA31",Cyan:"#3AA2FF",Purple:"#725AEF","Cocoa Brown":"#665345","Hot Pink":"#FF5D8E","Sunflower Yellow":"#FBB404","Cobalt Blue":"#1341D2","Apple Green":"#C2DE31","Turquoise Green":"#23C5C5",White:"#F7F7F2",Grey:"#B2B3BF",Beige:"#FBE4C4",Pink:"#FF98B2",Translucent:"#FDFCF1",Green:"#00B35F","Misty Blue":"#586D83",Orange:"#FD7C18","Deep Grey":"#545859","Light Cyan":"#47D7AC",Magenta:"#EC008C","Cream Yellow":"#EFDBB2","Dark Green":"#304F42","Olive Green":"#445A3E"}},{series:"ELEGOO PLA Plus",brand:"ELEGOO",line:"PLA Plus",material:"PLA",source:"https://us.elegoo.com/products/elegoo-pla-plus-3d-printer-filament-1-75mm-colored-1kg",colors:{Black:"#000000",White:"#FFFFFF",Grey:"#8F949B","Neon Green":"#08E327","Dark Blue":"#2240AF",Red:"#EA140E",Yellow:"#FBEC07",Orange:"#FD7C18","Sky Blue":"#32D0EC","Sea Green":"#08B690","Space Grey":"#7E7E7E",Translucent:"#FDFCF1",Pink:"#F9B0BD",Purple:"#603BA0",Beige:"#F4E0B8","Wood Color":"#B19870",Brown:"#9E6A4B","Oak Wood Color":"#C3B39B","Mango Yellow":"#FFC82E","True Green":"#20AB2A","Bone White":"#EEE7D4","Pumpkin Orange":"#ED7536","Sakura Pink":"#FFE0E6","Chocolate Brown":"#73412D","Coffee Brown":"#382412","Chestnut Black":"#3A302E","Midnight Black":"#2B354C"}},{series:"ELEGOO Rapid PLA Plus",brand:"ELEGOO",line:"Rapid PLA Plus",material:"PLA",source:"https://us.elegoo.com/products/elegoo-rapid-pla-plus-filament-1-75mm-colored-1kg",colors:{Black:"#000000",White:"#FFFFFF",Grey:"#8F949B",Blue:"#2240AF",Green:"#08E327",Red:"#EA140E",Orange:"#FD7C18",Yellow:"#FBEC07",Silver:"#9F9F9F",Brown:"#9E6A4B",Beige:"#F4E0B8","Ocean Blue":"#03A4E0","Mango Yellow":"#FFC82E","Teal Green":"#03A598","True Green":"#20AB2A","Sakura Pink":"#FFE0E6","Chocolate Brown":"#73412D","Coffee Brown":"#382412","Chestnut Black":"#3A302E","Midnight Black":"#2B354C"}},{series:"ELEGOO PLA Pro",brand:"ELEGOO",line:"PLA Pro",material:"PLA",source:"https://us.elegoo.com/products/pla-pro-filament-1-75mm-colored-1kg",colors:{Black:"#000000",White:"#FFFFFF","Burgundy Red":"#9C2129",Blue:"#2240AF","Light Blue":"#339BF7",Green:"#08E327",Yellow:"#FBEC07",Grey:"#8F949B",Purple:"#603BA0",Silver:"#9F9F9F","True Red":"#C31C31","Neon Green":"#08E327",Beige:"#F4E0B8","Hot Pink":"#FF5D8E"}},{series:"ELEGOO PLA Matte",brand:"ELEGOO",line:"PLA Matte",material:"PLA",source:"https://us.elegoo.com/products/pla-matte-filament-1-75mm-colored-1kg",colors:{"Navy Blue":"#2D3F6F",Black:"#090909",White:"#F6F6F6","Ruby Red":"#BB2C2E","Teal Green":"#74CDC7","Sunshine Yellow":"#F7D863","Slate Grey":"#969799","Lavender Purple":"#9D85D1","Sakura Pink":"#F9C2D5","Ice Blue":"#B3F3FD",Beige:"#F4E0B8","Mint Green":"#DBEBBA","Earth Brown":"#805947",Orange:"#F78D52"}},{series:"ELEGOO PLA Silk",brand:"ELEGOO",line:"PLA Silk",material:"PLA",source:"https://us.elegoo.com/products/elegoo-silk-pla-filament-1-75mm-colored-1kg",colors:{Gold:"#FFD10E","Silver Grey":"#DBDDE2",Copper:"#B2744F",White:"#FFFFFF","Coral Pink":"#F4717D","Mint Green":"#53D8D4","Holly Green":"#408E67",Red:"#ED646B","Sky Blue":"#24D3F5","Bluish Purple":"#6054CF","Peach Pink":"#F29CB0","True Red":"#C31C31"}},{series:"ELEGOO PLA Metallic",brand:"ELEGOO",line:"PLA Metallic",material:"PLA",source:"https://us.elegoo.com/products/pla-metal-filament-1-75-mm-colored-1-kg",colors:{Gold:"#706457",Bronze:"#614638",Blue:"#3A4E6A",Green:"#415C51"}},{series:"ELEGOO PLA Translucent",brand:"ELEGOO",line:"PLA Translucent",material:"PLA",source:"https://us.elegoo.com/products/pla-translucent",colors:{"Crystal White":"#FDFCF1","Light Grey":"#898D8D",Red:"#C5003E",Yellow:"#FFD100","Light Blue":"#5BC2E7",Green:"#008755",Pink:"#F67599","Light Purple":"#8B84D7","Rose Red":"#DA1984"}},{series:"ELEGOO PLA Wood",brand:"ELEGOO",line:"PLA Wood",material:"PLA",source:"https://us.elegoo.com/products/pla-wood",colors:{"Wood filled":"#9D8058","Light Brown":"#D7C4B4","Walnut Wood":"#77504A",Rosewood:"#523530","Tan Birch":"#F2E9DD","Medium Brown":"#885A40"}},{series:"ELEGOO PLA Glow",brand:"ELEGOO",line:"PLA Glow",material:"PLA",source:"https://us.elegoo.com/products/pla-glow",colors:{Blue:"#80CBF7",Green:"#ADE589",Yellow:"#F6F05C",Orange:"#FFA067",Pink:"#FF766D"}},{series:"ELEGOO PLA-CF",brand:"ELEGOO",line:"PLA-CF",material:"PLA",source:"https://us.elegoo.com/products/pla-cf-filament-1-75mm-black-1kg",colors:{Black:"#000000",Grey:"#858590",Red:"#AE494B",Blue:"#2E437D",Green:"#0F775F",Purple:"#69419A",Brown:"#5C3D31"},type:"PLA-CF"},{series:"ELEGOO PETG HF",brand:"ELEGOO",line:"PETG HF",material:"PETG",source:"https://us.elegoo.com/products/petg-hf",colors:{Black:"#000000",White:"#FFFFFF",Grey:"#8F949B",Red:"#EA140E",Blue:"#2240AF",Green:"#00B35F",Yellow:"#FBEC07",Orange:"#FD7C18",Brown:"#9E6A4B",Beige:"#F4E0B8",Transparent:"#F3F3F3","Space Grey":"#7E7E7E"}},{series:"ELEGOO PETG Pro",brand:"ELEGOO",line:"PETG Pro",material:"PETG",source:"https://us.elegoo.com/products/petg-pro-filament-1-75mm-colored-1kg",colors:{Black:"#000000",White:"#FFFFFF",Blue:"#2240AF",Grey:"#8F949B",Silver:"#9F9F9F",Pink:"#F67599",Red:"#EA140E","Olive Green":"#25460F","Burgundy Red":"#9C2129","Light Blue":"#339BF7",Green:"#00B35F",Yellow:"#FBEC07",Purple:"#603BA0"}},{series:"ELEGOO PETG Translucent",brand:"ELEGOO",line:"PETG Translucent",material:"PETG",source:"https://us.elegoo.com/products/petg-translucent",colors:{Blue:"#4A92D3",Green:"#46B8A7",Orange:"#DF6428",Purple:"#976BB9",Grey:"#7D7D7D","Olive Green":"#5C7443",Amber:"#B16D3A",Pink:"#D18F97"}},{series:"ELEGOO PETG Glitter",brand:"ELEGOO",line:"PETG Glitter",material:"PETG",source:"https://us.elegoo.com/products/petg-glitter",colors:{Black:"#707372",Blue:"#006298",Orange:"#FF7F41","Light Grey":"#B2B4B2","Light Pink":"#CCA1A6","Light Purple":"#C6A1CF","Light Brown":"#DDA46F","Teal Green":"#00685E","Purple Pink":"#B580D1","Olive Green":"#708573","Olive Yellow":"#BBB323"}},{series:"ELEGOO PETG-CF",brand:"ELEGOO",line:"PETG-CF",material:"PETG",source:"https://us.elegoo.com/products/petg-cf-filament-1-75mm-colored-1kg",colors:{Black:"#000000",Grey:"#858590",Green:"#0F775F",Red:"#AE494B",Purple:"#69419A",Blue:"#2E437D"},type:"PETG-CF"},{series:"ELEGOO PETG-GF",brand:"ELEGOO",line:"PETG-GF",material:"PETG",source:"https://us.elegoo.com/products/petg-gf-filament-1-75mm-colored-1kg",colors:{Black:"#0C0908",Grey:"#858590",White:"#FFFFFF"},type:"PETG-CF"},{series:"ELEGOO ABS",brand:"ELEGOO",line:"ABS",material:"ABS",source:"https://us.elegoo.com/products/abs-filament-1-75mm-colored-1kg",colors:{Black:"#000000",White:"#FFFFFF",Red:"#B92C1F",Grey:"#8F949B",Blue:"#171C8F",Orange:"#FF4C00",Yellow:"#F5E215",Green:"#00AC1D",Purple:"#A506B4",Pink:"#F77D7F",Cyan:"#8DE2B8","Olive Green":"#589C00","Sky Blue":"#36A7F7","Orange Yellow":"#E3BF1F","Navy Blue":"#0B0635"}},{series:"ELEGOO ASA",brand:"ELEGOO",line:"ASA",material:"ASA",source:"https://us.elegoo.com/products/asa-filament-1-75mm-colored-1kg",colors:{"Deep Black":"#000000","Warm White":"#FFFAF2",Blue:"#2240AF","Teal Green":"#03A598",Grey:"#8F949B",Red:"#EA140E"}},{series:"ELEGOO ASA-CF",brand:"ELEGOO",line:"ASA-CF",material:"ASA",source:"https://us.elegoo.com/products/asa-cf",colors:{Black:"#000000",Grey:"#858590",Red:"#AE494B",Blue:"#2E437D",Green:"#0F775F",Sand:"#95866F"}}];var I0="https://us.store.bambulab.com/products/pla-matte",k0="https://us.store.bambulab.com/products/pla-basic-filament",U0={"Ivory White":"#FFFFFF","Bone White":"#CBC6B8","Latte Brown":"#D3B7A7",Caramel:"#AE835B",Terracotta:"#B15533","Desert Tan":"#E8DBB7","Ash Gray":"#9B9EA0","Nardo Gray":"#757575","Lilac Purple":"#AE96D4","Sakura Pink":"#E8AFCF",Plum:"#950051","Mandarin Orange":"#F99963","Lemon Yellow":"#F7D959","Scarlet Red":"#DE4343","Dark Red":"#BB3D43","Dark Brown":"#7D6556","Dark Chocolate":"#4D3324","Dark Green":"#68724D","Apple Green":"#C2E189","Grass Green":"#61C680","Ice Blue":"#A3D8E1","Sky Blue":"#56B7E6","Marine Blue":"#0078BF","Dark Blue":"#042F56",Charcoal:"#000000"},O0={"Jade White":"#FFFFFF",Beige:"#F7E6DE",Gold:"#E4BD68",Silver:"#A6A9AA",Gray:"#8E9089",Bronze:"#847D48",Brown:"#9D432C","Cocoa Brown":"#6F5034","Maroon Red":"#9D2235",Red:"#C12E1F",Magenta:"#EC008C",Pink:"#F55A74","Hot Pink":"#F5547C",Orange:"#FF6A13","Pumpkin Orange":"#FF9016","Sunflower Yellow":"#FEC600",Yellow:"#F4EE2A","Bright Green":"#BECF00","Bambu Green":"#00AE42","Mistletoe Green":"#3F8E43",Turquoise:"#00B1B7",Cyan:"#0086D6",Blue:"#0A2989","Cobalt Blue":"#0056B8",Purple:"#5E43B7","Indigo Purple":"#482960","Blue Gray":"#5B6579","Light Gray":"#D1D3D5","Dark Gray":"#545454",Black:"#000000"},N0={"Charcoal Black":"#2F2E30","Cotton White":"#F4EFEB","Army Beige":"#DBBAA5","Army Brown":"#795A4D","Earth Brown":"#7C594A","Muted White":"#BBADA4","Pastel Peanut":"#BF9573","Wood Brown":"#AB7449","Pastel Peach":"#F6BF8B","Sunrise Orange":"#F88B17","Pastel Banana":"#F7D475","Army Light Green":"#AB8C02","Savannah Yellow":"#F3C432","Lime Green":"#D7D602","Army Dark Green":"#5F6244","Pastel Mint":"#D2DEBB","Muted Green":"#777E71","Forest Green":"#60AD70","Arctic Teal":"#61BCC3","Pastel Ice":"#A4D0DF","Sapphire Blue":"#0163A6","Army Blue":"#2E4462","Muted Blue":"#5F778E","Fossil Grey":"#8A8C94","Lavender Purple":"#9572BF","Muted Purple":"#7C5C78","Pastel Candy":"#F0D6D9","Sakura Pink":"#EAADBD","Pastel Watermelon":"#EE474B","Lava Red":"#ED2F2E","Army Red":"#BF312E","Muted Red":"#D84B2E","Army Purple":"#36364A","Ash Grey":"#485155","Electric Indigo":"#6858A9","Pastel Periwinkle":"#ADB4E6","Lotus Pink":"#DD76C0","Sky Blue":"#1AC5FC","Sunshine Yellow":"#F9DA07","Grass Green":"#32BC46","Seafoam Green":"#7DD4BE","Raspberry Blue":"#5472D0","Wine Burgundy":"#753E4C","Emerald Green":"#22624F","Muted Moss":"#92864F","Muted Teal":"#5D989E","Muted Mauve":"#A36D82","Muted Terracotta":"#C06443","Pastel Coral":"#F09A7E","Pastel Beige":"#E4D0B0","Electric Magenta":"#F05B8F"},G0={Black:"#080A0D",White:"#EBF7FF","Cold White":"#D9DFE5",Red:"#E72F1D",Orange:"#F67405",Magenta:"#F24574",Pink:"#F1A1AF","Wine Red":"#D60212","Lemon Yellow":"#EED230",Yellow:"#FFE800",Cream:"#EED1A8",Beige:"#C2AB72",Tan:"#A79E82",Brown:"#55331A",Green:"#06924D","Lime Green":"#D5D701","Jungle Green":"#4E742D","Olive Green":"#948902","Dark Olive Drab":"#575B54","Azure Blue":"#0066D9",Blue:"#003776","Aqua Blue":"#5EBDDB","Stone Blue":"#487BA2","Polymaker Teal":"#4CC0C7","Steel Grey":"#616469",Grey:"#8C9099","Dark Grey":"#485259",Purple:"#6C47B2"},Jy={"Bambu PLA Matte":I0,"Bambu PLA Basic":k0,"Polymaker Panchroma Matte":"https://shop.polymaker.com/products/matte-pla","Polymaker Panchroma Basic":"https://shop.polymaker.com/products/panchroma-pla",...Object.fromEntries(Vl.map(i=>[i.series,i.source]))};function nu(i){let[e,t,n]=i.slice(1).match(/../g).map(o=>{let h=parseInt(o,16)/255;return h<=.04045?h/12.92:((h+.055)/1.055)**2.4}),r=Math.cbrt(.4122214708*e+.5363325363*t+.0514459929*n),s=Math.cbrt(.2119034982*e+.6806995451*t+.1073969566*n),a=Math.cbrt(.0883024619*e+.2817188376*t+.6299787005*n);return[.2104542553*r+.793617785*s-.0040720468*a,1.9779984951*r-2.428592205*s+.4505937099*a,.0259040371*r+.7827717662*s-.808675766*a]}var z0={"Bambu PLA Matte":U0,"Bambu PLA Basic":O0,"Polymaker Panchroma Matte":N0,"Polymaker Panchroma Basic":G0},V0=[...Object.entries(z0).map(([i,e])=>({series:i,colors:e,brand:i.startsWith("Bambu ")?"Bambu Lab":"Polymaker",line:i.slice(i.indexOf(" ")+1),material:"PLA"})),...Vl],H0=/matte|rock|polyterra|wood|aero|-GF|-r?CF/i,ls=V0.flatMap(({series:i,brand:e,line:t,material:n,type:r,colors:s})=>{let a=H0.test(t)?"matte":"basic";return Object.entries(s).map(([o,h])=>({id:i+"/"+o,name:o,series:i,brand:e,line:t,finish:a,material:n,type:r,hex:h,lab:nu(h)}))}),Zy=new Map(ls.map(i=>[i.id,i]));function iu(i,e=ls){let t=nu(i),n=r=>r.lab.reduce((s,a,o)=>s+(a-t[o])**2,0);return e.map(r=>({spool:r,d:n(r)})).sort((r,s)=>r.d-s.d)}var W0=new Set(["Bambu PLA Matte","Bambu PLA Basic","Polymaker Panchroma Matte","Polymaker Panchroma Basic","Overture PLA","SUNLU PLA+ 2.0"]),$y=ls.filter(i=>W0.has(i.series));var q0=i=>i<=.04045?i/12.92:((i+.055)/1.055)**2.4;var ru=i=>{let[e,t,n]=[1,3,5].map(r=>q0(parseInt(i.slice(r,r+2),16)/255));return .2126*e+.7152*t+.0722*n},su=(i,e)=>{let[t,n]=[ru(i),ru(e)].sort((r,s)=>s-r);return(t+.05)/(n+.05)};var X0=new Set(Object.entries(Qh.available).flatMap(([i,e])=>e.map(t=>i+"/"+t))),j0=ls.filter(i=>X0.has(i.id)),Hl=new Map;function Wl(i){let e=i.toLowerCase();return Hl.has(e)||Hl.set(e,iu(e,j0)),Hl.get(e)}var ql=i=>i.spool.hex.toLowerCase();function Y0(i){return i?[i.base,...i.colors||[],...i.thumbs].filter(Boolean):[]}function Xl(i,e){let t=Object.values(i||{}),n=[t,Y0(e)].map(f=>new Set(f.map(p=>p.toLowerCase()))),r=i?.body.toLowerCase(),s=r&&ql(Wl(r)[0]),o=[...new Set(n.flatMap(f=>[...f]))].map(f=>{let p=new Set(n.filter(m=>m.has(f)).flatMap(m=>[...m]));p.delete(f);let g=[],v=new Set;for(let m of Wl(f)){let c=ql(m);if(!(v.has(c)||n[0].has(f)&&f!==r&&su(c,s)<1.5)&&(v.add(c),g.push({hex:c,cost:m.d}),f===r||g.length>p.size))break}return{color:f,neighbors:p,candidates:g}}),h=new Map,l,d=1/0;function u(f,p){if(p>=d)return;if(f===o.length){l=new Map(h),d=p;return}let{color:g,neighbors:v,candidates:m}=o[f],c=new Set([...v].map(S=>h.get(S)));for(let S of m)c.has(S.hex)||(h.set(g,S.hex),u(f+1,p+S.cost),h.delete(g))}return u(0,0),f=>l.get(f.toLowerCase())??ql(Wl(f)[0])}function au(i,e){return Object.fromEntries(Object.entries(i).map(([t,n])=>[t,e(n)]))}function ou(i){return au(i,Xl(i))}function lu(i,e){let t={...i,thumbs:i.thumbs.map(e)};return i.base&&(t.base=e(i.base)),i.colors&&(t.colors=i.colors.map(e)),t}function K0(i){return lu(i,Xl(null,i))}function J0(i){let e=Xl(i.frame,i.keycaps);return{...i,base:e(i.base),plate:e(i.plate),frame:au(i.frame,e),keycaps:lu(i.keycaps,e)}}var cx=eu.themes.map(J0),hx=tu.palettes.map(i=>K0(i));var co={schema:"flan36-frame-collection-1",revision:"I",description:"Five approved styles read the exact R4 master. Six deferred styles retain their existing artwork recipes.",roles:["body","detail","accent","secondary"],decoration_mode:"flush-co-print",inlay_depth_mm:.4,minimum_backing_mm:.8,minimum_nominal_stroke_mm:.85,mirror_sum_x_mm:160,default_style:"flan",strict_feature_containment:!0,unsupported_collar_xy_mm:[114.85,15.1,130.75,53],retired_styles:["smooth","bevel","facet","handheld","tv","cyberpunk","cartridge","arcade","mecha","kintsugi"],styles:{flan:{label:"Flan",description:"A caramel sweep, custard shell and rounded dessert medallion.",colors:{body:"#f2dfaf",detail:"#68422f",accent:"#b96732",secondary:"#dfab50"},labels:{body:"Custard",detail:"Cocoa",accent:"Caramel",secondary:"Golden custard"},features:[{id:"CaramelFlowR2",role:"accent",kind:"path",commands:[["M",112.35,12.4],["L",132.8,12.4],["C",132.6,14.3,129,14.3,124,14.3],["L",114.15,14.3],["C",113.8,24,113.9,39,114.1,50],["C",114.2,56,117.4,59.5,117.8,60.6],["L",116.3,61.4],["C",112.5,58,112.35,51,112.35,43],["Z"]]},{id:"MedallionR2",role:"accent",kind:"roundrect",xy:[118.5,56.1,132.4,65.4],radius_mm:3},{id:"DessertR2",role:"secondary",kind:"polygon",points:[[122,58.3],[128,58.3],[129.1,62.8],[120.9,62.8]]},{id:"GlazeR2",role:"detail",kind:"roundrect",xy:[121.7,57.6,128.3,58.7],radius_mm:.5},{id:"SaucerR2",role:"detail",kind:"roundrect",xy:[120.3,63.6,129.7,64.5],radius_mm:.4}],reference:{path:"design/references/frame-concepts/caramel.png",signature:["Flowing caramel edge","Rounded lower medallion","Flat solid-color interpretation"]},priority:["detail","secondary","accent"],approval_status:"awaiting-redesign"},tape:{label:"Tape",description:"Diagonal orange corner, dark screen field, twin reels and three lower slats.",colors:{body:"#d2cec1",detail:"#303738",accent:"#e27136",secondary:"#f0e9d6"},labels:{body:"Shell",detail:"Tape window",accent:"Transport orange",secondary:"Reels"},features:[{id:"ScreenFieldR2",role:"detail",kind:"roundrect_ring",xy:[112.2,12.2,133.8,54.1],radius_mm:1.1,inner_xy:[114.45,14.65,131.15,53.25],inner_radius_mm:.3},{id:"DiagonalStripeR2",role:"accent",kind:"polygon",points:[[126.2,12.3],[128.4,12.3],[130.35,14.3],[128.15,14.3]]},{id:"ScreenStripeR2",role:"accent",kind:"roundrect",xy:[112.5,53.7,133.5,55],radius_mm:.3},{id:"ReelBridgeR2",role:"detail",kind:"box",xy:[119.2,57.8,126.8,58.7]},{id:"ReelLeftR2",role:"secondary",kind:"disc",xy:[117,58.25],radius_mm:2.25},{id:"ReelRightR2",role:"secondary",kind:"disc",xy:[129,58.25],radius_mm:2.25},{id:"ReelHub0R2",role:"detail",kind:"disc",xy:[117,58.25],radius_mm:.9},{id:"ReelHub1R2",role:"detail",kind:"disc",xy:[129,58.25],radius_mm:.9},{id:"Slat0R2",role:"detail",kind:"roundrect",xy:[115,61.8,131,62.65],radius_mm:.4},{id:"Slat1R2",role:"detail",kind:"roundrect",xy:[115,63.349999999999994,131,64.2],radius_mm:.4},{id:"Slat2R2",role:"detail",kind:"roundrect",xy:[115,64.89999999999999,131,65.75],radius_mm:.4}],reference:{path:"design/references/frame-concepts/tape.png",signature:["Diagonal upper orange stripe","Continuous dark screen field","Orange screen foot","Two separated reels with dark bridge","Three lower slats"]},priority:["accent","detail","secondary"],approval_status:"awaiting-redesign"},orbit:{label:"Orbit",description:"A broad forest field, asymmetric orange sweep and integrated ivory disc.",colors:{body:"#eee5cd",detail:"#315c4e",accent:"#df7339",secondary:"#eee5cd"},labels:{body:"Ivory",detail:"Forest",accent:"Orange sweep",secondary:"Ivory disc"},features:[{id:"ScreenFieldR2",role:"detail",kind:"roundrect_ring",xy:[112.2,12.2,133.8,65.8],radius_mm:1.1,inner_xy:[114.45,14.65,131.15,53.25],inner_radius_mm:.3},{id:"CrescentR2",role:"accent",kind:"path",commands:[["M",112.45,32.5],["C",112.5,44,112.9,50.9,114.15,54.5],["C",116.5,62.9,121.1,66.1,128,64.1],["C",130.2,63.6,132.5,62.5,133.5,61.1],["L",133.5,55.8],["C",131.6,59.8,129.1,61.1,126.7,60.7],["C",125.6,60.5,125.9,56.5,122.5,56.5],["C",119.4,56.5,119.6,59.5,117.8,57.5],["C",113.5,54.5,113.2,48.4,112.45,32.5],["Z"]]},{id:"IvoryDiscR2",role:"secondary",kind:"disc",xy:[122.8,60.4],radius_mm:2.6}],reference:{path:"design/references/frame-concepts/orbit.png",signature:["Dominant forest field","Continuous asymmetric orange crescent","Ivory disc nested into sweep"]},priority:["secondary","accent","detail"],approval_status:"awaiting-redesign"},manga:{label:"Manga",description:"Broad ink panels, ivory diagonals, four lower circles and a red corner.",colors:{body:"#f0eadb",detail:"#27282e",accent:"#da453d",secondary:"#f0eadb"},labels:{body:"Paper",detail:"Ink",accent:"Vermilion",secondary:"Paper gutters"},features:[{id:"ScreenFieldR2",role:"detail",kind:"roundrect_ring",xy:[112.2,12.2,133.8,54.8],radius_mm:1.1,inner_xy:[114.45,14.65,131.15,53.25],inner_radius_mm:.3},{id:"TopGutterR2",role:"secondary",kind:"polygon",points:[[128.2,12.3],[130,12.3],[133.5,15.8],[133.5,17.6]]},{id:"DiagonalPanelR2",role:"detail",kind:"polygon",points:[[112.4,54.9],[115.5,54.9],[133.6,60.2],[133.6,61.8]]},{id:"PanelDot0R2",role:"detail",kind:"disc",xy:[116,59.9],radius_mm:1.55},{id:"PanelDot1R2",role:"detail",kind:"disc",xy:[121,59.9],radius_mm:1.55},{id:"PanelDot2R2",role:"detail",kind:"disc",xy:[116,64.1],radius_mm:1.55},{id:"PanelDot3R2",role:"detail",kind:"disc",xy:[121,64.1],radius_mm:1.55},{id:"RedCornerR2",role:"accent",kind:"polygon",points:[[127.4,61.95],[133.5,64],[133.5,65.8],[127.4,65.8]]}],reference:{path:"design/references/frame-concepts/manga.png",signature:["Broad ink screen field","Ivory diagonal gutters","Four black circles in a two-by-two grid","Red lower-right panel"]},approval_status:"awaiting-redesign"},talavera:{label:"Talavera",description:"Cobalt teardrop petals in four quadrants around a concave terracotta star.",colors:{body:"#F1E6CA",detail:"#244E91",accent:"#C36443",secondary:"#244E91"},labels:{body:"Ivory glaze",detail:"Cobalt border",accent:"Terracotta",secondary:"Cobalt petals"},features:[],reference:{path:"design/references/frame-concepts/talavera.png",signature:["Continuous cobalt screen field","Four teardrop petals in quadrants","Concave terracotta center","Ivory negative space"]},approved_master:"R4",approval_status:"approved",artwork_source:"design/proposals/frame-master-r4/master.json",artwork_source_sha256:"3b6f6da77c9e1edf83e7e45ed456a756ff6194797d1730a81fcaa24204f7d796",construction:"Exact master paths and painter order; ordinary, collar and covered-header domains."},gameboy:{label:"Game Boy",description:"Pocket-console bezel, cross pad and two berry-colored buttons.",colors:{body:"#DCD6BA",detail:"#42454D",accent:"#973C60",secondary:"#A6A392"},labels:{body:"Warm shell",detail:"Graphite",accent:"Berry buttons",secondary:"Speaker"},features:[],approved_master:"R4",approval_status:"approved",artwork_source:"design/proposals/frame-master-r4/master.json",artwork_source_sha256:"3b6f6da77c9e1edf83e7e45ed456a756ff6194797d1730a81fcaa24204f7d796",construction:"Exact master paths and painter order; ordinary, collar and covered-header domains."},nes:{label:"NES",description:"A restrained controller strip with red action buttons.",colors:{body:"#c6c7be",detail:"#32363b",accent:"#c94b3e",secondary:"#8a8d8d"},labels:{body:"Console gray",detail:"Controller black",accent:"Action red",secondary:"Mid gray"},features:[{id:"ScreenFieldR2",role:"detail",kind:"roundrect_ring",xy:[112.2,12.2,133.8,54.1],radius_mm:1.1,inner_xy:[114.45,14.65,131.15,53.25],inner_radius_mm:.3},{id:"DeckR2",role:"detail",kind:"roundrect",xy:[112.5,54.1,133.5,63],radius_mm:.8},{id:"DpadHR2",role:"secondary",kind:"box",xy:[114,57.2,120.5,59.2]},{id:"DpadVR2",role:"secondary",kind:"box",xy:[116.3,54.9,118.3,61.4]},{id:"AR2",role:"accent",kind:"disc",xy:[130.5,58.7],radius_mm:1.8},{id:"BR2",role:"accent",kind:"disc",xy:[126,58.7],radius_mm:1.8},{id:"HeaderR2",role:"secondary",kind:"roundrect",xy:[113,12.8,127,13.8],radius_mm:.3},{id:"SignatureR2",role:"accent",kind:"box",xy:[125,64.6,132.7,65.7]}],approval_status:"awaiting-redesign"},snes:{label:"SNES",description:"A soft gray console with two lavender button tones.",colors:{body:"#D1D0C9",detail:"#464751",accent:"#746198",secondary:"#ACA0C2"},labels:{body:"Console gray",detail:"Graphite",accent:"Deep lavender",secondary:"Lilac"},features:[],approved_master:"R4",approval_status:"approved",artwork_source:"design/proposals/frame-master-r4/master.json",artwork_source_sha256:"3b6f6da77c9e1edf83e7e45ed456a756ff6194797d1730a81fcaa24204f7d796",construction:"Exact master paths and painter order; ordinary, collar and covered-header domains."},phone:{label:"2000s Phone",description:"Navy faceplate, silver keypad and green call key.",colors:{body:"#263C55",detail:"#B8BBB5",accent:"#87AD67",secondary:"#455469"},labels:{body:"Navy shell",detail:"Silver keys",accent:"Call green",secondary:"Navigation"},features:[],approved_master:"R4",approval_status:"approved",artwork_source:"design/proposals/frame-master-r4/master.json",artwork_source_sha256:"3b6f6da77c9e1edf83e7e45ed456a756ff6194797d1730a81fcaa24204f7d796",construction:"Exact master paths and painter order; ordinary, collar and covered-header domains."},walkman:{label:"Walkman",description:"Cobalt portable audio, yellow controls and speaker bars.",colors:{body:"#275273",detail:"#192d3b",accent:"#e4b54b",secondary:"#acbcc0"},labels:{body:"Cobalt",detail:"Tape door",accent:"Transport yellow",secondary:"Silver"},features:[{id:"ScreenFieldR2",role:"detail",kind:"roundrect_ring",xy:[112.2,12.2,133.8,54.1],radius_mm:1.1,inner_xy:[114.45,14.65,131.15,53.25],inner_radius_mm:.3},{id:"HeaderR2",role:"accent",kind:"roundrect",xy:[112.4,12.4,133.6,14.4],radius_mm:.8},{id:"Speaker0R2",role:"detail",kind:"roundrect",xy:[114,54.8,124.5,55.8],radius_mm:.5},{id:"Speaker1R2",role:"detail",kind:"roundrect",xy:[114,57,124.5,58],radius_mm:.5},{id:"Speaker2R2",role:"detail",kind:"roundrect",xy:[114,59.199999999999996,124.5,60.199999999999996],radius_mm:.5},{id:"Speaker3R2",role:"detail",kind:"roundrect",xy:[114,61.4,124.5,62.4],radius_mm:.5},{id:"Speaker4R2",role:"detail",kind:"roundrect",xy:[114,63.599999999999994,124.5,64.6],radius_mm:.5},{id:"ControlStripR2",role:"accent",kind:"roundrect",xy:[127,54.7,132.5,65.9],radius_mm:1},{id:"PlayR2",role:"secondary",kind:"polygon",points:[[128.3,56.3],[131.4,57.9],[128.3,59.5]]},{id:"StopR2",role:"secondary",kind:"roundrect",xy:[128.5,61.7,131,64.2],radius_mm:.4}],priority:["secondary","accent","detail"],approval_status:"awaiting-redesign"},ipod:{label:"iPod",description:"White face, a complete silver click wheel and a continuous screen border.",colors:{body:"#F0EEE5",detail:"#656F79",accent:"#AFB4B1",secondary:"#D8D9D2"},labels:{body:"White shell",detail:"Screen gray",accent:"Wheel ring",secondary:"Center key"},features:[],approved_master:"R4",approval_status:"approved",artwork_source:"design/proposals/frame-master-r4/master.json",artwork_source_sha256:"3b6f6da77c9e1edf83e7e45ed456a756ff6194797d1730a81fcaa24204f7d796",construction:"Exact master paths and painter order; ordinary, collar and covered-header domains."},hanafuda:{label:"Hanafuda",description:"A lacquer-card landscape: vermilion sun above an ink mountain, ivory snowcap and pine-green foothills. Broad color regions keep the tiny landscape legible.",colors:{body:"#F1E7D2",detail:"#252B2E",accent:"#D84932",secondary:"#456348"},labels:{body:"Ivory card",detail:"Ink",accent:"Vermilion sun",secondary:"Pine green"},features:[],approved_master:"R4",approval_status:"approved",artwork_source:"design/proposals/frame-redesign-r8/master.json",artwork_source_sha256:"291e9fb40634246b8a4f0733fed7e240ec94295adab2540a9e5445ea9057555e",construction:"Approved R8 paths and painter order; native roof-relative material partitions."}},legacy_defaults_apply_to:"Styles without approved_master; approved styles use the master construction domains."};var jl=100.00000001000001,En=65536,cu=2*En;function hu(i,e,t){let n=e.length,r=n/3,s=Math.cos(t),a=new Float32Array(n*3);for(let g=0;g<n;g++){let v=e[g]*3;a[g*3]=i[v],a[g*3+1]=i[v+1],a[g*3+2]=i[v+2]}let o=new Float64Array(r*3);for(let g=0;g<r;g++){let v=g*9,m=a[v],c=a[v+1],S=a[v+2],M=a[v+3],_=a[v+4],T=a[v+5],C=a[v+6],D=a[v+7],I=a[v+8],E=C-M,x=D-_,P=I-T,N=m-M,q=c-_,Y=S-T,$=x*Y-P*q,j=P*N-E*Y,ae=E*q-x*N,H=1/(Math.sqrt($*$+j*j+ae*ae)||1);o[g*3]=$*H,o[g*3+1]=j*H,o[g*3+2]=ae*H}let h=new Int32Array(n),l=new Map;for(let g=0;g<n;g++){let v=~~(a[g*3]*jl),m=~~(a[g*3+1]*jl),c=~~(a[g*3+2]*jl);if(v<=-En||v>=En||m<=-En||m>=En||c<=-En||c>=En)return null;let S=((v+En)*cu+(m+En))*cu+(c+En),M=l.get(S);M===void 0&&(M=l.size,l.set(S,M)),h[g]=M}let d=new Int32Array(l.size+1);for(let g=0;g<n;g++)d[h[g]+1]++;for(let g=0;g<l.size;g++)d[g+1]+=d[g];let u=new Int32Array(n),f=d.slice(0,l.size);for(let g=0;g<n;g++)u[f[h[g]]++]=g/3|0;let p=new Float32Array(n*3);for(let g=0;g<n;g++){let v=(g/3|0)*3,m=o[v],c=o[v+1],S=o[v+2],M=h[g],_=0,T=0,C=0;for(let I=d[M],E=d[M+1];I<E;I++){let x=u[I]*3;m*o[x]+c*o[x+1]+S*o[x+2]>s&&(_+=o[x],T+=o[x+1],C+=o[x+2])}let D=1/(Math.sqrt(_*_+T*T+C*C)||1);p[g*3]=_*D,p[g*3+1]=T*D,p[g*3+2]=C*D}return{position:a,normal:p}}var uu=["left","right"],du=Math.PI*2,cs=.75,Yl=matchMedia("(prefers-reduced-motion: reduce)"),Kl=(i,e)=>e.row===3?i.thumbs[e.col]:i.pattern==="rows"?i.colors[e.row]:i.base;function Jl(i,e,t){let n=i.own?.[t]&&co.styles[i.frame[t]]?.colors,r=n?ou(n):{...e.frame};return co.roles.map(s=>r[s]||r.body)}async function $0(i,e){let t=await(e||fetch(i));if(!t.ok)throw Error(`${i}: ${t.status}`);let n=typeof DecompressionStream=="function"?new Uint8Array(await new Response(t.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()):$h(new Uint8Array(await t.arrayBuffer())),s=new DataView(n.buffer,n.byteOffset).getUint32(0,!0),a=JSON.parse(new TextDecoder().decode(n.subarray(4,4+s))),o=n.subarray(4+s),h=new Map;return a.mesh=l=>{if(h.has(l))return h.get(l);let d=a.meshes[l];if(!d)throw Error("Mesh unavailable: "+l);let u=new Uint8Array(d.v*8),f=new Uint8Array(d.i*d.s);lo.decodeVertexBuffer(u,d.v,8,o.subarray(d.vb[0],d.vb[0]+d.vb[1])),lo.decodeIndexBuffer(f,d.i,d.s,o.subarray(d.ib[0],d.ib[0]+d.ib[1]));let p=new Uint16Array(u.buffer),g=new Float32Array(d.v*3);for(let S=0;S<d.v;S++)for(let M=0;M<3;M++)g[S*3+M]=d.b[M]+p[S*4+M]/65535*(d.b[M+3]-d.b[M]);let v=d.s===2?new Uint16Array(f.buffer):new Uint32Array(f.buffer),m=hu(g,v,Math.PI/4),c=new jt;m?(c.setAttribute("position",new pt(m.position,3)),c.setAttribute("normal",new pt(m.normal,3))):(c.setAttribute("position",new pt(g,3)),c.setIndex(new pt(v,1)));for(let[S,M,_]of d.g||[])c.addGroup(S,M,_);if(!m){let S=c;c=Wh(S,Math.PI/4),S.dispose()}return c.computeBoundingBox(),h.set(l,c),c},a}async function Q0(i){let e=new vn(i.size[0],i.size[2]);e.rotateX(-Math.PI/2);let t=new Image;t.src=i.image,await t.decode();let n=new Tt(t);return n.colorSpace=St,n.magFilter=bt,n.needsUpdate=!0,new dt(e,new Bn({map:n,toneMapped:!1}))}function eb(i){i.add(new Mi("#eef4ff","#aca192",.72));let e=new _n("#fff1d9",2.65);e.position.set(-115,95,-145);let t=new _n("#dce9ff",.85);return t.position.set(90,85,125),i.add(e,t,e.target),e}var tb=i=>new tr({color:i,roughness:.78,metalness:0});function nb({canvas:i,frame:e=i,packs:t,fetched:n={},onChange:r=()=>{}}){let s=(()=>{try{let A=document.createElement("canvas").getContext("webgl2"),k=A?.getExtension("WEBGL_debug_renderer_info"),F=k?A.getParameter(k.UNMASKED_RENDERER_WEBGL):"";return A?.getExtension("WEBGL_lose_context")?.loseContext(),/swiftshader|llvmpipe|software|basic render/i.test(F)}catch{return!1}})(),a=new $a({canvas:i,antialias:!s,alpha:!0,powerPreference:"high-performance"});a.outputColorSpace=St,a.setClearColor(0,0);let o={max:Math.min(devicePixelRatio,s?.75:1.75),ratio:Math.min(devicePixelRatio,s?.6:1.5),min:s?.5:.75,samples:[],raised:!1};a.setPixelRatio(o.ratio);let h=new Kn,l=new Et(20,1,10,6e3),d,u,f=0;i.classList.toggle("flat-light",s);let p=new to(l,i);Object.assign(p,{enablePan:!1,enableZoom:!1,enableDamping:!0,dampingFactor:.08,rotateSpeed:.7,minPolarAngle:.18,maxPolarAngle:1.42}),i.style.touchAction="pan-y";let g=new pn,v=new pn;g.add(v),h.add(g);let m={},c={onscreen:!0,look:null,theme:null,explode:0,target:cs,standby:!Yl.matches&&!s,interacting:!1,idle:0,amp:0,phase:0,ready:!1},S,M=[],_=[],T=A=>{let k=n[A];return delete n[A],$0(A,k)},C=A=>m[A]??(m[A]=T(t[A]).catch(k=>{throw delete m[A],k})),D=()=>new Promise(A=>setTimeout(A));async function I(A,k){let F=performance.now();for(let ne of new Set(k))A.mesh(ne),performance.now()-F>8&&(await D(),F=performance.now())}async function E(A,k){let F=Promise.all([T(t.common),C(A.size)]);F.catch(()=>{});for(let J of Object.keys(n))n[J].then(re=>re.body?.cancel()).catch(()=>{}),delete n[J];await D(),Vh(a,h,s),s||(d=Fl(a,h,l),u=Hh(h,d)),await lo.ready;let[ne,te]=await F;S=ne,await I(S,[...S.parts.filter(J=>J.kind==="fixed").map(J=>J.mesh),...uu.flatMap(J=>[`${J}-battery`,`${J}-frame-${A.frame[J]}${A.case==="rim"?"-rim":""}`,...Object.values(S.presets[A.keys][J]).map(([re])=>S.caps[re].mesh)])]),await I(te,uu.flatMap(J=>[`${J}-case-${A.case}-base`,`${J}-case-${A.case}-plate`,`${J}-pcb`]));for(let J of S.parts){let re=oe=>s?tb(oe):Ol(oe,J.group,d),V=J.kind==="screen"?await Q0(J.screen):new dt(void 0,J.kind==="fixed"&&J.c.length>1?J.c.map(re):re(J.c?.[0]||"#888"));V.position.fromArray(J.p),V.rotation.y=Mn.degToRad(J.a),V.userData={...J,base:[...J.p]},(J.kind==="fixed"||J.kind==="battery")&&(V.geometry=S.mesh(J.kind==="battery"?`${J.side}-battery`:J.mesh)),J.kind==="frame"&&(V.material=co.roles.map(()=>re("#ffffff"))),V.castShadow=V.receiveShadow=!s,v.add(V),M.push(V)}j();do await N(...x||[A,k],{animate:!1});while(!c.look);qe(),ze(),await a.compileAsync(h,l).catch(()=>{}),c.ready=!0,c.explode=Yl.matches||s?cs:0,c.target=cs,Y(),Me()}let x=null,P=0;async function N(A,k,{animate:F=!0}={}){x=[A,k];let ne=++P,te;try{te=await C(A.size)}catch(re){if(ne!==P)return;throw re}if(ne!==P)return;c.look=A,c.theme=k;let J=[];for(let re of M){let V=re.userData;re.visible=(!V.v||V.v.includes(A.size))&&(!V.cs||V.cs.includes(A.case))&&!(V.rf&&A.case==="rim");let oe=null;if(V.kind==="case"){let pe=A.case,_e=V.group;re.geometry=te.mesh(`${V.side}-case-${pe}-${_e}`),oe=[_e==="base"?k.base:fo(k,pe)]}else if(V.kind==="pcb")re.geometry=te.mesh(`${V.side}-pcb`),oe=[S.masks.find(pe=>pe[0]==="green")[1]];else if(V.kind==="frame")re.geometry=S.mesh(`${V.side}-frame-${A.frame[V.side]}${A.case==="rim"?"-rim":""}`),oe=Jl(A,k,V.side);else if(V.kind==="cap"){let[pe,_e]=S.presets[A.keys][V.side][V.k],le=S.caps[pe],Pe=S.layout[V.side][V.k];re.geometry=S.mesh(le.mesh),re.rotation.y=Mn.degToRad(Pe.angle+_e),V.base[1]=le.seat,oe=[Kl(k.keycaps,Pe)]}oe&&J.push([re,oe])}u&&(f=Math.min(...M.filter(re=>re.visible&&re.userData.group==="base").map(re=>re.userData.base[1]+re.geometry.boundingBox.min.y))),_=[];for(let[re,V]of J)(Array.isArray(re.material)?re.material:[re.material]).forEach((pe,_e)=>{let le=new Ge(V[_e]??V[0]);F&&c.ready?_.push({m:pe,from:pe.color.clone(),to:le}):pe.color.copy(le)});q=performance.now(),Y(),c.ready&&c.size!==A.size&&(qe(),Ke()),c.size=A.size,ye()}let q=0;function Y(){let A={};if(c.look?.case==="rim")for(let k of M)k.userData.kind==="frame"&&(A[k.userData.side]=k.userData.e);for(let k of M){let F=k.userData,ne=(F.group==="display"||F.kind==="screen")&&A[F.side]!=null?(A[F.side]-F.e)*c.explode:0;k.position.y=k.userData.base[1]+k.userData.e*c.explode+ne}ae()}let $=[];function j(){let A=new Map;for(let k of M)if(k.userData.kind==="fixed"){let F=k.userData.mesh;A.has(F)||A.set(F,[]),A.get(F).push(k)}for(let k of A.values())if(k.length>=8){let F=new Ir(k[0].geometry,k[0].material,k.length);F.frustumCulled=!1,F.castShadow=F.receiveShadow=!s,v.add(F);for(let ne of k)ne.layers.set(1);$.push({mesh:F,proxies:k})}}function ae(){for(let{mesh:A,proxies:k}of $){let F=0;for(let ne of k)ne.visible&&(ne.updateMatrix(),A.setMatrixAt(F++,ne.matrix));A.count=F,A.instanceMatrix.needsUpdate=!0}}let H={w:1,h:1,sw:1,sh:1};function se(){let A=i.clientWidth,k=i.clientHeight;if(!A||!k)return;let F=i.getBoundingClientRect(),ne=e.getBoundingClientRect();Object.assign(H,{w:A,h:k,sw:ne.width||A,sh:ne.height||k}),a.setSize(A,k,!1),l.aspect=A/k,l.setViewOffset(A,k,A/2-(ne.left-F.left+H.sw/2),k/2-(ne.top-F.top+H.sh/2),A,k),l.updateProjectionMatrix(),Ke(),ye()}let fe=1,xe=[],Le=new L(1.05,1.38,1.5).normalize();function qe(){let A=[c.explode,g.rotation.y,g.position.y];c.explode=cs,Y(),g.rotation.y=0,g.position.y=0,v.position.set(0,0,0),h.updateMatrixWorld(!0);let k=[],F=new Dt;for(let te of M)if(te.visible&&te.geometry){F.setFromObject(te);for(let J of[F.min.x,F.max.x])for(let re of[F.min.y,F.max.y])for(let V of[F.min.z,F.max.z])k.push(new L(J,re,V))}let ne=new Dt().setFromPoints(k).getCenter(new L);for(let te of k)te.sub(ne);v.position.copy(ne).negate(),[c.explode,g.rotation.y,g.position.y]=A,Y(),xe=k}function Ke(){if(!xe.length)return;let A=l.position.clone().sub(p.target).normalize(),k=new L(0,1,0),F=new L().crossVectors(k,A).normalize(),ne=new L().crossVectors(A,F),te=1/0,J=-1/0,re=1/0,V=-1/0;for(let Pe of xe){let B=Pe.dot(F),ie=Pe.dot(ne);te=Math.min(te,B),J=Math.max(J,B),re=Math.min(re,ie),V=Math.max(V,ie)}p.target.copy(F).multiplyScalar((te+J)/2).addScaledVector(ne,(re+V)/2);let oe=Math.tan(Mn.degToRad(l.fov)/2),pe=oe*H.sh/H.h,_e=oe*H.sw/H.h,le=0;for(let Pe of xe){let B=Pe.clone().sub(p.target),ie=B.dot(A);le=Math.max(le,Math.abs(B.dot(ne))/pe+ie,Math.abs(B.dot(F))/_e+ie)}le=le*1.04/fe,l.position.copy(A).multiplyScalar(le).add(p.target),l.near=le/20,l.far=le*20,l.updateProjectionMatrix()}function ze(){fe=1,p.target.set(0,0,0),l.position.copy(Le),l.up.set(0,1,0),Ke(),p.update(),c.idle=0,ye()}let Z=new qr,ee=0,me=!0,ye=()=>{me=!0,ee||(ee=requestAnimationFrame(Ve))};function Me(){ye()}function Ve(){ee=0;let A=Math.min(Z.getDelta(),.05),k=performance.now(),F=!1;Math.abs(c.target-c.explode)>5e-4?(c.explode+=(c.target-c.explode)*Math.min(1,A*(c.intro?2.2:9)),Y(),F=!0,c.intro&&r({explode:c.explode})):c.intro&&(c.intro=!1,r({explode:c.target})),c.idle+=A;let ne=c.standby&&!c.interacting&&c.idle>2.5&&!document.hidden?1:0;if(c.amp+=(ne-c.amp)*Math.min(1,A*1.2),c.amp>.001&&(c.phase+=A,g.rotation.y=c.amp*.12*Math.sin(c.phase*du/11),g.position.y=c.amp*1.6*Math.sin(c.phase*du/7),F=!0),_.length){let J=Math.min(1,(k-q)/600),re=1-Math.pow(1-J,3);for(let V of _)V.m.color.copy(V.from).lerp(V.to,re);J>=1&&(_=[]),F=!0}p.dampingFactor=1-Math.pow(.92,A*60),p.update()&&(F=!0);let te=me||c.intro||c.interacting||_.length>0||Math.abs(c.target-c.explode)>5e-4;c.skip=!te&&F&&!c.skip,(me||F)&&!c.skip&&(u&&(u.position.y=v.position.y+g.position.y+f-.4),d?.update(),a.render(h,l),me=!1,lt(k,te)),(F||c.standby)&&c.onscreen?ee||(ee=requestAnimationFrame(Ve)):o.last=0}function lt(A,k){let F=o,ne=F.last?A-F.last:0;if(F.last=A,!ne||ne>250||(F.samples.push(k?ne:ne/2),F.samples.length<40))return;let te=F.samples.sort((V,oe)=>V-oe),J=te[te.length>>1],re=te[2];if(F.samples=[],J>Math.max(re*1.6,21)&&F.ratio>F.min)F.ratio=Math.max(F.min,F.ratio-.25);else if(J<re*1.15&&!F.raised&&F.ratio<F.max)F.ratio=Math.min(F.max,F.ratio+.25),F.raised=!0;else return;a.setPixelRatio(F.ratio),se()}p.addEventListener("start",()=>{c.interacting=!0,c.idle=0,ye()}),p.addEventListener("end",()=>{c.interacting=!1,c.idle=0,ye()}),p.addEventListener("change",ye);let R=matchMedia("(max-width: 720px)"),et=A=>{fe=Mn.clamp(A,.8,R.matches?2.5:3.6),Ke(),c.idle=0,ye()};i.addEventListener("wheel",A=>{(A.ctrlKey||A.metaKey)&&(A.preventDefault(),et(fe*Math.exp(-A.deltaY*.01)))},{passive:!1}),p.touches.TWO=null;let Be=null,De=A=>Math.max(1,Math.hypot(A.targetTouches[0].clientX-A.targetTouches[1].clientX,A.targetTouches[0].clientY-A.targetTouches[1].clientY));function Ae(A){if(!A.cancelable){Be=null;return}A.preventDefault(),Be&&A.targetTouches.length===2&&et(Be.zoom*De(A)/Be.spread)}function it(A){let k=c.ready?A.targetTouches.length:0;Be=k===2?{spread:De(A),zoom:fe}:null,k>=2?i.addEventListener("touchmove",Ae,{passive:!1}):i.removeEventListener("touchmove",Ae)}for(let A of["touchstart","touchend","touchcancel"])i.addEventListener(A,it,{passive:!0});let we=new ResizeObserver(se);we.observe(i),e!==i&&we.observe(e),new IntersectionObserver(([A])=>{c.onscreen=A.isIntersecting,c.onscreen?ye():c.ready&&Math.abs(c.target-c.explode)>5e-4&&(c.explode=c.target,c.intro&&(c.intro=!1,r({explode:c.target})),Y())}).observe(i),document.addEventListener("visibilitychange",ye);let Oe=["K01","K11","K21"],ht=["battery","mcu","display","supports","connectors"],ot={size:{keep:A=>["case","frame","cap","screen"].includes(A.kind)||A.group==="display",view:[0,1,1e-4],up:[0,0,-1]},case:{keep:A=>["case","cap"].includes(A.kind)||A.group==="switches",view:[.35,1.6,1.75],focus:[[8,-2,52],[82,10,96]],tight:.62},keys:{keep:A=>(A.kind==="cap"||A.group==="switches")&&Oe.includes(A.r),view:[-1,.06,0]},frame:{keep:A=>["frame","screen"].includes(A.kind)||A.group==="display",view:[0,1,1e-4],up:[0,0,-1],focusKind:"frame"},profile:{keep:A=>!["connectors","supports"].includes(A.group),view:[0,.02,1],annotate:"height"},layout:{keep:A=>["case","frame","cap","screen","pcb"].includes(A.kind)||["switches","mcu","display"].includes(A.group),view:[0,1,1e-4],up:[0,0,-1],annotate:"pitch"},display:{keep:A=>A.group==="display"||A.kind==="screen",view:[.25,1.5,.85]},stack:{keep:A=>ht.includes(A.group)||A.kind==="battery"||A.kind==="screen",view:[1,.42,1.25],explode:1},pcb:{keep:A=>A.group==="pcb",view:[0,1,1e-4],up:[0,0,-1]}},w=null;async function b(A,k,{width:F=160,height:ne=110,ink:te="#20212a"}={}){let J=ot[A],re=k==="spec"?Math.min(3,Math.max(2,devicePixelRatio)):Math.min(2,devicePixelRatio),V=Math.round(F*re),oe=Math.round(ne*re),pe={...c.look,frame:{...c.look.frame}},_e=c.theme,le=new Kn,Pe=eb(le);le.environment=h.environment,le.environmentIntensity=.38,A==="size"?pe.size=k:A==="case"?pe.case=k:A==="keys"?pe.keys=k:A==="frame"&&(pe.frame.left=k);let B=await C(pe.size),ie=[],de=[],Se=(X,K)=>{let he=Ol(X,K);return de.push(he),he};for(let X of M){let K=X.userData;if(K.side!=="left"||K.v&&!K.v.includes(pe.size)||K.cs&&!K.cs.includes(pe.case)||K.rf&&pe.case==="rim"||!X.geometry&&K.kind!=="case"||!J.keep(K))continue;let he=X.geometry,ge=X.material,Ee=X.rotation.y,be=K.base[1]+(J.explode?K.e*J.explode:0);if(K.kind==="case"&&(he=B.mesh(`left-case-${pe.case}-${K.group}`),ge=Se(K.group==="base"?_e.base:fo(_e,pe.case))),K.kind==="pcb"&&(he=B.mesh("left-pcb")),K.kind==="frame"&&(he=S.mesh(`left-frame-${pe.frame.left}${pe.case==="rim"?"-rim":""}`),ge=Jl({...pe,own:{left:A==="frame"?!1:pe.own?.left}},_e,"left").map(Ue=>Se(Ue,"lid"))),K.kind==="cap"){let[Ue,Ze]=S.presets[pe.keys].left[K.k],$e=S.caps[Ue],Ie=S.layout.left[K.k];he=S.mesh($e.mesh),Ee=Mn.degToRad(Ie.angle+Ze),be=$e.seat,ge=Se(Kl(_e.keycaps,Ie),"keycaps")}if(ge===X.material&&K.kind!=="screen"){let Ue=Ze=>Se(Ze.color,K.group);ge=Array.isArray(ge)?ge.map(Ue):Ue(ge)}let Re=new dt(he,ge);Re.position.set(K.p[0],be,K.p[2]),Re.rotation.y=Ee,Re.userData={kind:K.kind,group:K.group,k:K.k,r:K.r},le.add(Re),ie.push(Re)}let ce=new Dt;if(J.focus)ce.set(new L(...J.focus[0]),new L(...J.focus[1]));else for(let X of ie)(!J.focusKind||X.userData.kind===J.focusKind)&&ce.expandByObject(X);if(A==="layout"&&a.shadowMap.enabled){let X=ce.getCenter(new L),K=ce.getSize(new L).length()/2;Pe.target.position.copy(X),Pe.position.add(X),Pe.castShadow=!0,Object.assign(Pe.shadow.camera,{left:-K,right:K,top:K,bottom:-K,near:1,far:400}),Pe.shadow.camera.updateProjectionMatrix(),Pe.shadow.mapSize.set(1024,1024),Pe.shadow.normalBias=.08;for(let he of ie)he.castShadow=he.receiveShadow=!0}let Q=ce.clone(),Te=F/ne,ke=new L(...J.view).normalize(),He=new Ln;He.up.set(...J.up||[0,1,0]),He.position.copy(ke),He.lookAt(0,0,0),He.updateMatrixWorld();let Je=new L().setFromMatrixColumn(He.matrixWorld,0),Ot=new L().setFromMatrixColumn(He.matrixWorld,1),xt=[],dr=X=>new Dt().setFromObject(X),rn=X=>`${+X.toFixed(2)} mm`;if(J.annotate==="height"){let X=dr(ie.find(he=>he.userData.kind==="frame")),K=Math.min(...ie.filter(he=>he.userData.kind==="case").map(he=>dr(he).min.y));xt.push({side:"right",a:new L(Q.max.x,K,Q.max.z),b:new L(X.max.x,X.max.y,X.max.z),label:rn(X.max.y-K)})}else if(J.annotate==="pitch"){let X=new Map;for(let Re of ie)if(Re.userData.kind==="cap"&&Re.userData.r[1]!=="3"){let Ue=Number(Re.userData.r[2]);X.has(Ue)||X.set(Ue,[]),X.get(Ue).push(Re.position)}for(let Re of X.values())Re.sort((Ue,Ze)=>Ue.z-Ze.z);let K=[...X.keys()].sort((Re,Ue)=>Re-Ue),[he,ge]=X.get(K[0]),Ee=X.get(K.at(-2))[0],be=X.get(K.at(-1))[0];xt.push({side:"left",a:he,b:ge,label:rn(ge.z-he.z)}),xt.push({side:"top",a:Ee,b:be,label:rn(be.x-Ee.x)})}let Di=ne>=110?11:10,fr=X=>`500 ${Di*X}px "JetBrains Mono", ui-monospace, monospace`,An=5,ft=3,Nn=3,ai=document.createElement("canvas").getContext("2d");ai.font=fr(1);let Bt={left:3,right:3,top:3,bottom:3};for(let X of xt){let K=Math.ceil(ai.measureText(X.label).width);X.side==="left"&&(Bt.left=Math.max(Bt.left,An+ft+Nn+K+2)),X.side==="right"&&(Bt.right=Math.max(Bt.right,An+ft+Nn+K+2)),X.side==="top"&&(Bt.top=Math.max(Bt.top,An+ft+Nn+Di+2))}let oi=[];for(let X of[Q.min.x,Q.max.x])for(let K of[Q.min.y,Q.max.y])for(let he of[Q.min.z,Q.max.z])oi.push(new L(X,K,he));let hs=X=>[Math.min(...oi.map(K=>K.dot(X))),Math.max(...oi.map(K=>K.dot(X)))],[pr,us]=hs(Je),[ds,fs]=hs(Ot),li,y;if(xt.length){let X=Math.min((F-Bt.left-Bt.right)/(us-pr),(ne-Bt.top-Bt.bottom)/(fs-ds)),K=Q.getCenter(new L).dot(ke);li=Je.clone().multiplyScalar(pr-Bt.left/X+F/X/2).add(Ot.clone().multiplyScalar(ds-Bt.bottom/X+ne/X/2)).add(ke.clone().multiplyScalar(K)),y=ne/X/2}else{li=ce.getCenter(new L),y=0;for(let X of oi){let K=X.clone().sub(li);y=Math.max(y,Math.abs(K.dot(Je))/Te,Math.abs(K.dot(Ot)))}y*=J.tight||1.04}He.position.copy(li).add(ke.clone().multiplyScalar(400)),He.lookAt(li),He.updateMatrixWorld(),Object.assign(He,{left:-y*Te,right:y*Te,top:y,bottom:-y,near:1,far:2e3}),He.updateProjectionMatrix(),w??(w=new kt(V,oe,{samples:4,colorSpace:St})),w.setSize(V,oe),a.setRenderTarget(w),a.clear(),a.render(le,He),a.setRenderTarget(null),Pe.castShadow&&Pe.shadow.dispose();let U=new Uint8Array(V*oe*4);await a.readRenderTargetPixelsAsync(w,0,0,V,oe,U);let W=document.createElement("canvas");W.width=V,W.height=oe;let z=W.getContext("2d"),O=z.createImageData(V,oe);for(let X=0;X<oe;X++){let K=(oe-1-X)*V*4,he=X*V*4;for(let ge=0;ge<V*4;ge+=4){let Ee=U[K+ge+3];if(Ee){let be=255/Ee;O.data[he+ge]=Math.min(255,U[K+ge]*be),O.data[he+ge+1]=Math.min(255,U[K+ge+1]*be),O.data[he+ge+2]=Math.min(255,U[K+ge+2]*be),O.data[he+ge+3]=Ee}}}if(z.putImageData(O,0,0),xt.length){let X=Math.max(1,Math.round(re)),K=be=>Math.round(be)+(X%2?.5:0),he=be=>{let Re=be.clone().project(He);return[(Re.x+1)/2*V,(1-Re.y)/2*oe]},ge={left:(pr-He.position.dot(Je))/y/Te,right:(us-He.position.dot(Je))/y/Te,top:(fs-He.position.dot(Ot))/y},Ee=(be,Re,Ue,Ze,$e=1)=>{z.globalAlpha=$e,z.beginPath(),z.moveTo(be,Re),z.lineTo(Ue,Ze),z.stroke(),z.globalAlpha=1};z.strokeStyle=te,z.fillStyle=te,z.lineWidth=X,z.lineCap="butt",z.font=fr(re);for(let be of xt){let[Re,Ue]=he(be.a),[Ze,$e]=he(be.b),Ie=re;if(be.side==="top"){let Ce=K((1-ge.top)/2*oe-An*Ie),Xe=K(Re),Ne=K(Ze);Ee(Xe,Ue-2*Ie,Xe,Ce-ft*Ie,.45),Ee(Ne,$e-2*Ie,Ne,Ce-ft*Ie,.45),Ee(Xe,Ce,Ne,Ce),Ee(Xe,Ce-ft*Ie,Xe,Ce+ft*Ie),Ee(Ne,Ce-ft*Ie,Ne,Ce+ft*Ie),z.textAlign="center",z.textBaseline="alphabetic",z.fillText(be.label,(Xe+Ne)/2,Ce-(ft+Nn)*Ie)}else{let Ce=be.side==="left",Xe=K(((Ce?ge.left:ge.right)+1)/2*V+(Ce?-An:An)*Ie),Ne=K(Ue),mt=K($e),Zt=Ce?-1:1;Ee(Re+Zt*2*Ie,Ne,Xe+Zt*ft*Ie,Ne,.45),Ee(Ze+Zt*2*Ie,mt,Xe+Zt*ft*Ie,mt,.45),Ee(Xe,Ne,Xe,mt),Ee(Xe-ft*Ie,Ne,Xe+ft*Ie,Ne),Ee(Xe-ft*Ie,mt,Xe+ft*Ie,mt),z.textAlign=Ce?"right":"left",z.textBaseline="middle",z.fillText(be.label,Xe+Zt*(ft+Nn)*Ie,(Ne+mt)/2)}}}for(let X of de)X.dispose();let ue=await new Promise(X=>W.toBlob(X,"image/png"));return URL.createObjectURL(ue)}function G(){return new Promise(function A(k){c.onscreen&&(c.interacting||_.length>0||Math.abs(c.target-c.explode)>.06)?setTimeout(()=>A(k),120):window.requestIdleCallback?requestIdleCallback(()=>k(),{timeout:400}):setTimeout(k,30)})}return new URLSearchParams(location.search).has("diagnostics")&&(window.flanHome={info:()=>({...a.info.render,ratio:o.ratio,software:s,look:c.look,view:{azimuth:p.getAzimuthalAngle(),polar:p.getPolarAngle(),zoom:fe}})}),{init:E,apply:N,resize:se,resetView:ze,preview:b,load:C,quiet:G,get live(){return c.ready},get explode(){return c.target},setExplode(A,{immediate:k=!1}={}){c.target=Mn.clamp(A,0,1),c.idle=0,c.intro=!1,k&&(c.explode=c.target,Y()),ye()},intro(){return Yl.matches||s?!1:(c.intro=!0,c.explode=0,c.target=cs,Y(),ye(),!0)},get standby(){return c.standby},setStandby(A){c.standby=A,c.idle=A?3:0,ye()},showScreen(A,k){for(let F of M)if(F.userData.kind==="screen"&&F.userData.side===A){let ne=F.material.map;ne.image!==k&&(ne.dispose(),ne=new kr(k),ne.colorSpace=St,ne.magFilter=bt,F.material.map=ne,F.material.needsUpdate=!0),ne.needsUpdate=!0}ye()},get software(){return s}}}return vu(ib);})();
