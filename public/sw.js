/* Ruang Fisika service worker: keeps every simulation usable without internet.
   - Pages (HTML): network first, fall back to the saved copy when offline.
   - Built app files (/assets/*, hashed names): cache first.
   - Shared scripts, quiz banks, fonts, Chart.js: serve the saved copy, refresh it in the background.
   Bump VERSION whenever the list below changes. */
const VERSION = 'rf-v6';
const PAGES = [
  '/', '/panduan', '/kuis-kustom.html', '/tentang.html', '/kelas.html',
  '/panduan/pengukuran', '/panduan/vektor', '/panduan/gerak-lurus', '/panduan/gerak-parabola', '/panduan/hukum-newton',
  '/panduan/dinamika-rotasi', '/panduan/usaha-energi', '/panduan/momentum-impuls', '/panduan/getaran-harmonis',
  '/panduan/gelombang', '/panduan/optik', '/panduan/listrik-statis', '/panduan/energi-terbarukan', '/panduan/pemanasan-global',
  '/unit1-pengukuran.html', '/unit2-vektor.html', '/unit3-gerak-lurus.html', '/unit4-getaran-harmonis.html',
  '/unit5-listrik-statis.html', '/unit6-gerak-parabola.html', '/unit7-hukum-newton.html', '/unit8-dinamika-rotasi.html',
  '/unit9-usaha-energi.html', '/unit10-momentum-impuls.html', '/unit11-gelombang.html', '/unit12-cahaya-optik.html',
  '/unit13-energi-terbarukan.html', '/unit14-pemanasan-global.html',
];
const FILES = [
  '/rf-i18n.js?v=6', '/rf-shared.js?v=4', '/rf-shared.css?v=3', '/quiz.js?v=5', '/quiz-bank.js?v=5', '/quiz-bank-en.js?v=5',
  '/icon.svg', '/manifest.webmanifest',
];
const CROSS = ['https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    // One failed file must not stop the rest from being saved.
    await Promise.all(FILES.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    // Save each page, plus the built /assets/ files its HTML points to, so it also works offline on a first visit.
    const assets = new Set();
    await Promise.all(PAGES.map(async (u) => {
      try {
        const res = await fetch(new Request(u, { cache: 'reload' }));
        if (!res.ok) return;
        const html = await res.clone().text();
        for (const m of html.matchAll(/\/assets\/[A-Za-z0-9._-]+\.(?:js|css)/g)) assets.add(m[0]);
        await c.put(u, res);
      } catch (err) { /* offline during install: skip */ }
    }));
    await Promise.all([...assets].map((u) => c.add(u).catch(() => {})));
    await Promise.all(CROSS.map((u) => fetch(u, { mode: 'no-cors' }).then((r) => c.put(u, r)).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function networkFirst(req) {
  const c = await caches.open(VERSION);
  const saved = () => c.match(req, { ignoreSearch: true }).then((hit) => hit || c.match('/'));
  const net = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; });
  // On weak school Wi-Fi, don't keep students waiting: after 4 s use the saved copy if there is one.
  const slow = new Promise((resolve) => setTimeout(resolve, 4000)).then(() => c.match(req, { ignoreSearch: true }));
  try {
    const first = await Promise.race([net, slow]);
    if (first) return first;
    return await net;
  } catch (err) {
    const hit = await saved();
    if (hit) return hit;
    throw err;
  }
}

async function cacheFirst(req) {
  const c = await caches.open(VERSION);
  const hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') c.put(req, res.clone());
  return res;
}

async function staleWhileRevalidate(req) {
  const c = await caches.open(VERSION);
  const hit = await c.match(req);
  const fresh = fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit);
  return hit || fresh;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never cache analytics or Vercel's own endpoints.
  if (url.pathname.startsWith('/_vercel/') || url.hostname.endsWith('vercel.live')) return;
  if (url.origin === location.origin) {
    if (req.mode === 'navigate' || req.destination === 'document') return e.respondWith(networkFirst(req));
    if (url.pathname.startsWith('/assets/')) return e.respondWith(cacheFirst(req));
    if (/\.(?:js|css|svg|png|jpe?g|webp|woff2?|webmanifest)$/.test(url.pathname)) return e.respondWith(staleWhileRevalidate(req));
    return; // anything else (server functions, data) goes straight to the network
  }
  if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) || url.hostname === 'cdnjs.cloudflare.com') {
    return e.respondWith(staleWhileRevalidate(req));
  }
});
