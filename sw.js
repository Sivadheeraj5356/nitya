const C='nitya-bhakti-v4';
const CORE=['./','./index.html','./style.css','./app.js','./daily.js','./share.js','./icon.svg','./mala/','./mantras/','./gita/','./about/'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
// Leave open pages in place and preserve other apps' caches on this origin.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('nitya-bhakti-v') && k !== C)
      .map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(C);
    const cached = await cache.match(req);
    if (req.mode !== 'navigate' && cached) return cached;
    try {
      const response = await fetch(req);
      if (response.ok && response.status !== 206) {
        await cache.put(req, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      if (cached) return cached;
      if (req.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
      throw error;
    }
  })());
});
