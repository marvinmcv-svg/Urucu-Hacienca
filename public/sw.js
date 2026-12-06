// Haciendas Urucú service worker: the site keeps working with weak or no signal (auction halls, pens, the road).
// - Pages: network first (4 s), then the copy saved on this phone, then /offline.html.
// - Images, fonts, code: from this phone once seen, refreshed in the background.
// - Videos and /api/ are never cached (too large / always live).
// - "Guardar para ver sin señal" on an auction page posts { type: 'save', urls } to store a whole catalogue.
const VERSION = 'v3';
const PAGES = `urucu-pages-${VERSION}`;
const ASSETS = `urucu-assets-${VERSION}`;
const SAVED = `urucu-saved-${VERSION}`;
const OFFLINE = '/offline.html';
const MAX_PAGES = 60;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(ASSETS).then((c) => c.addAll([OFFLINE, '/favicon.svg', '/icons/icon-192.png'])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = new Set([PAGES, ASSETS, SAVED]);
    for (const k of await caches.keys()) if (k.startsWith('urucu-') && !keep.has(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

const isAsset = (url) =>
  url.origin === self.location.origin &&
  (/^\/(_astro|_image|icons|media\/(poster|highlights))\//.test(url.pathname) || /^\/media\/film\/.+\.jpg$/.test(url.pathname) || url.pathname === '/favicon.svg');

async function trim(name, max) {
  const c = await caches.open(name);
  const keys = await c.keys();
  for (const k of keys.slice(0, Math.max(0, keys.length - max))) await c.delete(k);
}

async function fromCaches(req) {
  return (await caches.match(req, { ignoreSearch: false })) || (await caches.match(req, { ignoreSearch: true }));
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.startsWith('/api/') || /\.(mp4|webm|mov)$/i.test(url.pathname) || req.headers.has('range')) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]);
        if (res.ok && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(PAGES).then((c) => c.put(req, copy)).then(() => trim(PAGES, MAX_PAGES));
        }
        return res;
      } catch {
        return (await fromCaches(req)) || (await caches.match(OFFLINE)) || Response.error();
      }
    })());
    return;
  }

  if (isAsset(url) || url.hostname === 'drive.google.com') {
    event.respondWith((async () => {
      const hit = await fromCaches(req);
      const refresh = fetch(req).then((res) => {
        if (res.ok || res.type === 'opaque') caches.open(ASSETS).then((c) => c.put(req, res.clone()));
        return res;
      }).catch(() => undefined);
      if (hit) { event.waitUntil(refresh); return hit; }
      return (await refresh) || Response.error();
    })());
  }
});

// Save a catalogue for offline use: each page, plus every image it references.
self.addEventListener('message', (event) => {
  if (event.data?.type !== 'save') return;
  const port = event.ports[0];
  event.waitUntil((async () => {
    const cache = await caches.open(SAVED);
    const urls = new Set((event.data.urls || []).map((u) => new URL(u, self.location.origin).href));
    let saved = 0, failed = 0;
    const store = async (href) => {
      const u = new URL(href);
      if (/\.(mp4|webm|mov)$/i.test(u.pathname)) return;
      try {
        const res = await fetch(href, u.origin === self.location.origin ? {} : { mode: 'no-cors' });
        if (!(res.ok || res.type === 'opaque')) throw new Error(String(res.status));
        await cache.put(href, res.clone());
        saved++;
        // For pages, also keep the images they show (src and srcset).
        if ((res.headers.get('content-type') || '').includes('text/html')) {
          const html = await res.text();
          for (const m of html.matchAll(/\s(?:src|srcset)="([^"]+)"/g)) {
            for (const part of m[1].split(',')) {
              const p = part.trim().split(/\s+/)[0];
              if (p && /\.(avif|webp|jpe?g|png|svg)(\?|$)|\/_image\?|drive\.google\.com\/thumbnail/.test(p)) urls.add(new URL(p.replace(/&amp;/g, '&'), href).href);
            }
          }
        }
      } catch { failed++; }
    };
    const done = new Set();
    while (done.size < urls.size) {
      const batch = [...urls].filter((u) => !done.has(u)).slice(0, 6);
      batch.forEach((u) => done.add(u));
      await Promise.all(batch.map(store));
      port?.postMessage({ type: 'progress', saved, total: urls.size });
    }
    port?.postMessage({ type: 'done', saved, failed });
  })());
});
