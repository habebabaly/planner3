const CACHE = 'planner-v6';
const PAGE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(PAGE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('planner-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== 'GET') return;
  const own = url.origin === location.origin;
  if (!own && !FONTS.includes(url.origin)) return;
  const put = res => { if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; };
  // صفحتنا: من النت الأول علشان التحديثات توصل، ولو مفيش نت من المحفوظ
  if (own) e.respondWith(fetch(r).then(put).catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || caches.match('index.html'))));
  else e.respondWith(caches.match(r).then(x => x || fetch(r).then(put)));
});
