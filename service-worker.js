importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

// Bump this number every time you change index.html, so phones get the new version
const CACHE_NAME = "money-journal-v4";

const APP_FILES = [
  "./",
  "./index.html",
  "./manifest.json",

  "./icons/icon-192.png",
  "./icons/icon-512.png",

  "./fonts/DMSans-Regular.woff2",
  "./fonts/DMSans-Medium.woff2",
  "./fonts/DMSans-SemiBold.woff2",

  "./fonts/CormorantGaramond-Medium.woff2",
  "./fonts/CormorantGaramond-SemiBold.woff2",
  "./fonts/CormorantGaramond-Bold.woff2"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;

  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Only handle files from the app's own origin
  if (url.origin !== self.location.origin) return;

  // Pages: network first (so updates arrive), cache as offline fallback
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put("./index.html", copy));
          return res;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // Everything else: cache first
  event.respondWith(
    caches.match(req).then(cached => cached || fetch(req))
  );
});
