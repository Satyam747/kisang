// ==========================================================================
// KisanG — Complete Service Worker (Static Shell + Safe GET API Cache)
// ==========================================================================

const SHELL_CACHE = "kisang-shell-v10";
const API_CACHE = "kisang-api-v4";

const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./admin.html",
  "./styles.css",
  "./config.js",
  "./i18n.js",
  "./india-locations.js",
  "./crop-care.js",
  "./app.js",
  "./admin.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

// Install: pre-cache core shell files
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// Activate: remove outdated shell and API caches
self.addEventListener("activate", (event) => {
  const validCaches = [SHELL_CACHE, API_CACHE];
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => !validCaches.includes(key))
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Helper: network-first with cache fallback for static shell assets so updates apply immediately
async function handleStaticRequest(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request, { cache: "no-cache" });
    if (response && response.ok && response.type === "basic") {
      await cache.put(request, response.clone());
      return response;
    }
    if (response && !response.ok) {
      const cachedErrFallback = await cache.match(request, { ignoreSearch: true });
      if (cachedErrFallback) return cachedErrFallback;
      if (request.mode === "navigate") {
        const shellFallback = await cache.match("./index.html");
        if (shellFallback) return shellFallback;
      }
    }
    return response;
  } catch (err) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (request.mode === "navigate") {
      const shellFallback = await cache.match("./index.html");
      if (shellFallback) return shellFallback;
    }
    throw err;
  }
}

// Helper: network-first with cache fallback for safe read-only GET APIs
async function handleApiGetRequest(request) {
  const cache = await caches.open(API_CACHE);
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok) {
      const ct = (networkResponse.headers.get("content-type") || "").toLowerCase();
      if (!ct.includes("text/html")) {
        let canCache = true;
        if (ct.includes("application/json")) {
          try {
            const data = await networkResponse.clone().json();
            if (data && (data.status === "error" || data.error)) {
              canCache = false;
            }
          } catch {
            canCache = false;
          }
        }
        if (canCache) {
          await cache.put(request, networkResponse.clone());
          return networkResponse;
        }
      }
    }
    const cachedFallback = await cache.match(request);
    if (cachedFallback) return cachedFallback;
    return networkResponse;
  } catch (err) {
    const cachedResponse = await cache.match(request);
    if (cachedResponse) return cachedResponse;
    throw err;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never intercept Admin portal pages or fetches initiated from Admin portal
  if (url.pathname.endsWith("/admin.html") || url.pathname.endsWith("/admin.js") || url.pathname.endsWith("/admin")) {
    return;
  }
  if (request.referrer) {
    try {
      if (/(?:^|\/)admin(?:\.html)?(?:$|[?#])/i.test(new URL(request.referrer).pathname)) {
        return;
      }
    } catch { /* ignore malformed referrer */ }
  }

  // Skip Supabase Auth/Realtime endpoints and non-http(s) schemes
  if (!url.protocol.startsWith("http")) return;
  if (url.pathname.includes("/auth/v1/") || url.pathname.includes("/realtime/")) {
    return;
  }

  // Same-origin static files -> network-first, fallback to cache
  if (url.origin === self.location.origin) {
    event.respondWith(handleStaticRequest(request));
    return;
  }

  // External read-only GET APIs (e.g., Open-Meteo or public REST) -> network-first, fallback to cache
  if (!request.headers.get("Authorization")) {
    event.respondWith(handleApiGetRequest(request));
  }
});
