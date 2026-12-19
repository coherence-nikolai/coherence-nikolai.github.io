const CACHE='resonance-together-1';
const files=['./','./index.html','./app.js?v=together1','./art.js?v=together1','./data.js?v=together1','./icon.svg','./fonts.css?v=together1','./apple-touch-icon.png','./manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('resonance-')&&k!==CACHE)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  try{return await fetch(e.request)}catch{
   const c=await caches.open(CACHE);
   return (await c.match(e.request))||(e.request.mode==='navigate'&&await c.match('./index.html'))||Response.error()
  }
 })())
})
