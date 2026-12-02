/* Increment the version when the offline page or its artwork changes. */
const dashboard = new URL(self.registration.scope).pathname;
const prefix = "nimeche-offline-" + dashboard.slice(1) + "-";
const CACHE = prefix + "v1";
const ASSETS = ["/offline.html", "/icons/app-192.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(
    ASSETS.map(path => new Request(path, { credentials: "omit", cache: "reload", redirect: "error" }))
  )));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("message", event => {
  if (event.data === "APPLY_UPDATE") event.waitUntil(self.skipWaiting());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  if (!url.search && ASSETS.includes(url.pathname)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(url.pathname)) || fetch(request)));
  } else if (request.mode === "navigate" && (url.pathname === dashboard || url.pathname.startsWith(dashboard + "/"))) {
    event.respondWith(fetch(request).catch(async () => (await (await caches.open(CACHE)).match("/offline.html")) || Response.error()));
  }
});
