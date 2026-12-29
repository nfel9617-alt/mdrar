/* Service Worker منصة مدرار: يخزّن الواجهة للفتح السريع وبلا اتصال، ولا يتدخل في طلبات الخادم */
const V = "mdr-v1", SHELL = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    const cp = res.clone();
    caches.open(V).then(c => c.put(r, cp));
    return res;
  }).catch(() => caches.match(r).then(m => m || caches.match("index.html"))));
});
