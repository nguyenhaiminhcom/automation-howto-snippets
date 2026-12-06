// public/sw.js: Next.js serves public/ at the site root, so register it as "/sw.js".
const CACHE = "app-v2"; // bump the name to drop entries an older worker saved
const OFFLINE_URL = "/offline";
// Your sign-in, sign-out, callback and billing routes. The worker never touches them.
const NEVER_CACHE = ["/api/auth", "/login", "/logout", "/account", "/billing"];

function isAuthPath(url) {
  return NEVER_CACHE.some((p) => url.pathname === p || url.pathname.startsWith(p + "/"));
}

function canCache(request, response) {
  if (request.method !== "GET" || isAuthPath(new URL(request.url))) return false;
  // 301/302/307 and "opaqueredirect" (status 0) fail this check.
  if (!response || response.status !== 200) return false;
  // A 200 that came after a redirect would be saved under the first URL.
  if (response.type !== "basic" || response.redirected) return false;
  return !/no-store/i.test(response.headers.get("Cache-Control") || "");
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (canCache(request, response)) {
      const cache = await caches.open(CACHE);
      await cache.put(request, response.clone());
    }
    return response;
  } catch (err) {
    const cached = await caches.match(request);
    if (cached) return cached;
    if (request.mode === "navigate") {
      const offline = await caches.match(OFFLINE_URL);
      if (offline) return offline;
    }
    throw err;
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(OFFLINE_URL)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (isAuthPath(url)) return; // network only: the browser handles it as if no worker existed
  event.respondWith(networkFirst(request));
});

// Lets a Node test load this file; ignored in the browser.
if (typeof module !== "undefined") module.exports = { canCache, isAuthPath, networkFirst };
