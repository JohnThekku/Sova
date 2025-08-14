// public/sw.js

// 🔁 Bump this when you deploy a new version
const CACHE_VERSION = "v3";
const CACHE_NAME = `sova-cache-${CACHE_VERSION}`;

// (Optional) Add shell assets you really want offline on first load
const APP_SHELL = ["/", "/manifest.json"];

// —— Install: pre-cache shell + take control immediately ——
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => null)
  );
  self.skipWaiting(); // new SW becomes active without waiting
});

// —— Activate: clean old caches + claim clients ——
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : null)))
    )
  );
  self.clients.claim(); // control all open tabs immediately
});

// —— Fetch strategy ——
// • HTML/navigation: network-first (so refresh shows newest)
// • /api/*: never cache (network only)
// • Everything else (static): cache-first (then network and cache)
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Only handle GET
  if (req.method !== "GET") return;

  // Don’t cache API calls
  if (url.pathname.startsWith("/api")) return;

  // Navigation requests (HTML): network first, fallback to cache then "/"
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          // Optionally cache the HTML for offline fallback
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(req);
          if (cached) return cached;
          return caches.match("/"); // last resort
        })
    );
    return;
  }

  // Static assets: cache-first
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          // Cache a copy for next time
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req)); // if fetch fails, try cache again
    })
  );
});

// —— Support manual skipWaiting from the page (optional) ——
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
