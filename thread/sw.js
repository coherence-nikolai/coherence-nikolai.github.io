const cacheName='thread-notebook-v1';
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.add('./'))));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(u.origin!==self.location.origin||e.request.method!=='GET')return;
 const page=['/thread/','/thread/index.html'].includes(u.pathname);
 if(!page&&!/^\/lantern\/[a-z-]+\.webp$/.test(u.pathname))return;
 e.respondWith((async()=>{
 const c=await caches.open(cacheName),key=page?'/thread/':u.pathname;
 const hit=await c.match(key);
 if(!page&&hit)return hit;
 try{
 const res=await fetch(e.request);
 if(res.ok){try{await c.put(key,res.clone())}catch{}}
 return res.ok?res:hit||res
 }catch{return hit||Response.error()}
 })())
});
