// service-worker.js — rende l'Accademia disponibile offline.
// FILE GENERATO da tools/build.py: modifica tools/sw-template.js, non questo file.

const VERSION = '__VERSION__';
const CACHE = `accademia-${VERSION}`;
const PRECACHE = __PRECACHE__;

// Alcuni hosting (Cloudflare Pages, Netlify) reindirizzano /index.html verso /. Una risposta
// arrivata dopo un reindirizzamento non si può usare per aprire una pagina: ne salviamo una copia pulita.
async function clean(res) {
  if (!res.redirected) return res;
  const body = await res.blob();
  return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(PRECACHE.map(async (url) => {
    // cache: 'reload' scavalca la cache HTTP del browser, così un aggiornamento non salva file vecchi
    const res = await fetch(url, { cache: 'reload' });
    if (!res.ok) throw new Error(`File non disponibile: ${url} (${res.status})`);
    await cache.put(url, await clean(res));
  }))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('accademia-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html')
        .then((cached) => cached || caches.match('./'))
        .then((cached) => cached || fetch(req).then(clean))
        .catch(() => caches.match('./index.html')),
    );
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      });
    }),
  );
});
