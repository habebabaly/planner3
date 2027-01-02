const CACHE = 'p3-v11';
const PAGE = ['./', 'index.html', 'firebase.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(PAGE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('p3-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== 'GET') return;
  const own = url.origin === location.origin;
  if (!own && !FONTS.includes(url.origin)) return;
  const put = res => { if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; };
  // صفحتنا: من المحفوظ فوراً علشان تفتح بسرعة، وبنجيب الجديد في الخلفية للفتحة الجاية
  if (own) {
    const net = fetch(r, { cache: 'no-cache' }).then(res => { if (!res.ok) return res; const copy = res.clone(); return caches.open(CACHE).then(c => c.put(r, copy)).then(() => res); });
    e.waitUntil(net.catch(() => {}));
    e.respondWith(caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true })).then(x => x || net.catch(() => caches.match('index.html'))));
  }
  else e.respondWith(caches.match(r).then(x => x || fetch(r).then(put)));
});
