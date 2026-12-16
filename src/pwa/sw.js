/* Service worker : garde l'application sur l'appareil pour qu'elle s'ouvre sans connexion.
   __VERSION__ et __FILES__ sont remplis à la fabrication (voir vite.config.js).
   Il ne touche jamais aux données : elles sont gérées par src/store. */
const CACHE = "planning-__VERSION__";
const FILES = __FILES__;

self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(FILES.map(f => new Request(f, { cache: "reload" })));
  await self.skipWaiting();
})()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("planning-") && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  // Seuls les fichiers de l'application sont concernés (« /__/ » est réservé à Firebase).
  if (r.method !== "GET" || u.origin !== self.location.origin || u.pathname.startsWith("/__/")) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    return (await c.match(r.mode === "navigate" ? "./" : r, { ignoreVary: true })) || fetch(r);
  })());
});

// Toucher un rappel ramène l'application au premier plan.
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const w = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    return w.length ? w[0].focus() : self.clients.openWindow("./");
  })());
});
