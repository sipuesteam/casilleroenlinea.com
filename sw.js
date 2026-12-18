/* Casillero en Línea — service worker network-first. v1
   Sin recarga en la primera instalación: no hay listener de
   controllerchange ni location.reload(). */
const CACHE = "cel-v3";
const PRECACHE = ["index.html","como-funciona.html","tarifas.html","mercados.html","prohibidos.html","prealerta.html","preguntas-frecuentes.html","contacto.html","terminos.html","privacidad.html","en.html","offline.html","404.html","assets/style.css","assets/app.js","/assets/chat-widget.js?v=1","favicon.png","assets/img/logo-casillero.png","assets/img/casilleros-amarillos.png","assets/img/hero-casillero.webp","manifest.webmanifest","assets/img/icon-192.png","assets/img/icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then((hit) =>
      hit || (e.request.mode === "navigate" ? caches.match("offline.html") : Response.error())))
  );
});
