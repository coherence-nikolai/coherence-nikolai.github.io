const CACHE_NAME = "catastic-v15";
const ownMatch=request=>caches.open(CACHE_NAME).then(cache=>cache.match(request));
const SCOPE = self.registration.scope;
const CORE_ASSETS=[SCOPE,'classic.html','manifest.webmanifest','assets/index-CLYIcHqx.js','assets/index-DjQk9Ktd.css','/assets/tool-context.css?v=20260907-r2','/assets/tool-context.js?v=20260907-r2',...["index.html", "manifest.webmanifest?v=15", "pocket.png", "catastic-icon.svg", "studio.css?v=15", "paintplus.css?v=15", "voice.css?v=15", "places.css?v=15", "family.css?v=15", "dress.css?v=15", "studio.js?v=15", "portrait.js?v=15", "fur.js?v=15", "painter.js?v=15", "family.js?v=15", "voice.js?v=15", "dress.js?v=15", "places.js?v=15", "kiki.webp", "luna.webp", "cat0.webp", "cat16.webp", "cat1.webp", "cat2.webp", "cat3.webp", "bg0.webp", "bg1.webp", "bg2.webp", "bg3.webp"]];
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
