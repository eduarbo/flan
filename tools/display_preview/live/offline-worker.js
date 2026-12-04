// SPDX-License-Identifier: GPL-3.0-or-later
const CACHE='flan-simulator-'+__CACHE_VERSION__,ASSETS=__CACHE_ASSETS__;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  // Straight from the network: a copy in the browser's HTTP cache may be an older deploy.
  const cache=await caches.open(CACHE);await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith('flan-simulator-')&&name!==CACHE)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
  const path=decodeURIComponent(url.pathname),key=path==='/configure/index.html'?'/configure/':path;
  if(!ASSETS.includes(key))return;
  // Network-first, always revalidated, so a visitor never gets an older deploy; the cached version is the offline fallback.
  event.respondWith(fetch(event.request.url,{cache:'no-cache'}).catch(async()=>{
    const response=await (await caches.open(CACHE)).match(key);if(!response)throw Error('Not cached');return response;
  }));
});
