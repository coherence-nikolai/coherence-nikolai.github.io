const CACHE_NAME = "catastic-v10";
const ownMatch=request=>caches.open(CACHE_NAME).then(cache=>cache.match(request));
const SCOPE = self.registration.scope;
const CORE_ASSETS = ["classic.html","studio.css?v=10","studio.js?v=10","portrait.js?v=10","fur.js?v=10","painter.js?v=10","cat0.webp","cat1.webp","cat2.webp","cat3.webp","cat4.webp","cat5.webp","cat6.webp","cat7.webp","cat8.webp","cat9.webp","cat10.webp","cat11.webp","cat12.webp","cat13.webp","cat14.webp","cat15.webp","cat16.webp","cat17.webp","cat18.webp","cat19.webp","bg0.webp","bg1.webp","bg2.webp","bg3.webp",SCOPE, `${SCOPE}index.html`, `${SCOPE}manifest.webmanifest`, `${SCOPE}catastic-icon.svg`, '/catastic/assets/index-CLYIcHqx.js', '/catastic/assets/index-DjQk9Ktd.css', '/assets/tool-context.css?v=20260907-r2', '/assets/tool-context.js?v=20260907-r2'];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter(key=>key.startsWith('catastic-')&&key!==CACHE_NAME).map(key=>caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin||(!url.pathname.startsWith('/catastic/')&&!CORE_ASSETS.includes(url.pathname+url.search)))return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(async () => (await ownMatch(event.request)) || ownMatch(`${SCOPE}index.html`))
    );
    return;
  }

  event.respondWith(
    ownMatch(event.request).then((cached) => {
      return (
        cached ||
        fetch(event.request)
          .then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            }
            return response;
          })
          .catch(() => Response.error())
      );
    })
  );
});
