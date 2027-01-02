/* في نت: آخر نسخة من الموقع. ما في نت: آخر نسخة كاملة محفوظة. ملف جديد؟ ضيفه لـ FILES. */
const CACHE = 'recipe-cost-v14';
const FILES = ['index.html', 'manifest.webmanifest', 'css/app.css', 'js/calc.js', 'js/store.js', 'js/app.js',
  'fonts/baloo-ar.woff2', 'fonts/baloo-la.woff2', 'fonts/plex-ar-400.woff2', 'fonts/plex-la-400.woff2', 'fonts/plex-ar-600.woff2', 'fonts/plex-la-600.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable.png', 'icons/apple-touch-icon.png'];
const abs = f => new URL(f, self.registration.scope).href;
const keyOf = u => { u = new URL(u); return u.origin + u.pathname.replace(/\/$/, '/index.html'); };

// كل الملفات مع بعض أو ولا ملف، عشان ما تختلط نسخة قديمة بجديدة
async function refresh() {
  const got = await Promise.all(FILES.map(async f => { const r = await fetch(abs(f), { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status + ' ' + f); return r; }));
  const c = await caches.open(CACHE);
  await Promise.all(got.map((r, i) => c.put(abs(FILES[i]), r)));
}
let last = 0;
const refreshLater = async () => { if (Date.now() - last < 60000) return; last = Date.now(); try { await refresh(); } catch (e) { last = 0; } };

self.addEventListener('install', e => e.waitUntil(refresh().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('recipe-cost-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

const offlinePages = new Set(); // صفحة انفتحت من المحفوظ: كل ملفاتها من المحفوظ
async function serve(e) {
  const nav = e.request.mode === 'navigate', page = nav ? e.resultingClientId : e.clientId;
  const saved = await (await caches.open(CACHE)).match(keyOf(e.request.url));
  if (saved && !nav && (offlinePages.has(page) || /\.(woff2|png)$/.test(new URL(e.request.url).pathname))) return saved;
  const net = fetch(e.request, nav ? undefined : { cache: 'no-cache' });
  if (!saved) return net;
  try {
    const r = await Promise.race([net, new Promise((_, no) => setTimeout(no, nav ? 4000 : 8000, new Error('slow')))]);
    if (r.status >= 500) throw new Error('server');
    if (nav) e.waitUntil(refreshLater());
    return r;
  } catch (err) { net.catch(() => {}); if (nav && page) offlinePages.add(page); return saved; }
}
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && e.request.url.startsWith(self.registration.scope)) e.respondWith(serve(e)); });
