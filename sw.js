// Sayfayı telefona kaydeder. Adres hep aynı olduğu için önce internetten yenisi denenir,
// internet yoksa ya da çok yavaşsa kayıtlı olan açılır.
const AD = 'rota-' + self.registration.scope;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(AD).then(c => c.addAll(['./', 'ikon.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const yeni = fetch(e.request, {cache: 'no-cache'}).then(r => {
    if (r.ok) { const kopya = r.clone(); e.waitUntil(caches.open(AD).then(c => c.put(e.request, kopya))); }
    return r;
  });
  const kayitli = () => caches.match(e.request, {ignoreSearch: true});
  const yavas = new Promise(ok => setTimeout(ok, 6000)).then(kayitli).then(r => r || yeni);
  e.respondWith(Promise.race([yeni, yavas]).catch(() => kayitli().then(r => r || Response.error())));
});
