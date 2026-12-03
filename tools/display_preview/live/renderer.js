// SPDX-License-Identifier: GPL-3.0-or-later
// One worker; request backpressure lives in the scene clock, not in a server.
import {scriptBase} from './base.js';
const native=new URLSearchParams(location.search).get('renderer')==='native';
let worker=null,serial=0;
const pending=new Map();
function fail(error){for(const p of pending.values())p.reject(error);pending.clear();worker?.terminate();worker=null;}
export function renderRequest(kind,payload){
  if(native){
    if(kind==='stats')return Promise.resolve({engine:'native'});
    const endpoint=kind==='stock'?'/api/frame':'/api/ported-frame';
    return fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),keepalive:!!payload.release})
      .then(async response=>{if(!response.ok)throw Error('No respondió el renderizador nativo');return response.json();});
  }
  if(payload.release&&!worker)return Promise.resolve({});
  if(!worker){
    worker=new Worker(new URL('./wasm-worker.js',scriptBase),{type:'module'});
    worker.onmessage=({data})=>{const request=pending.get(data.id);if(!request)return;pending.delete(data.id);data.error?request.reject(Error(data.error)):request.resolve(data.result);};
    worker.onerror=event=>fail(Error(event.message||'No se pudo iniciar WebAssembly'));
    worker.onmessageerror=()=>fail(Error('Respuesta inválida de WebAssembly'));
  }
  return new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});worker.postMessage({id,kind,payload});});
}
export const engine=native?'native':'wasm';
// Compatibility for inspection/tests only; live frames stay binary and transferable.
export function inspectFrames(data){
  if(!data)return data;
  const pair=p=>Object.fromEntries(Object.entries(p).map(([side,row])=>[side,{...row,
    frame:typeof row.frame==='string'?row.frame:btoa(String.fromCharCode(...row.frame))}]));
  return data.designs?{designs:Object.fromEntries(Object.entries(data.designs).map(([id,p])=>[id,pair(p)]))}:pair(data);
}
window.flanBrowser={engine,stats:()=>renderRequest('stats',{})};
window.addEventListener('pagehide',()=>{if(worker){worker.terminate();worker=null;}for(const p of pending.values())p.reject(Error('Página suspendida'));pending.clear();});
