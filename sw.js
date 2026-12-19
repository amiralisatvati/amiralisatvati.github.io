const CACHE_NAME = "portfolio-v13-profile-timeline";
const CORE_URLS = [
  "/", "/index.html", "/projects.html", "/certificates.html", "/resources.html",
  "/posts/index.html", "/manifest.json",
  "/assets/icon-192x192.png", "/assets/icon-512x512.png", "/assets/favicon-cat.svg",
  "/assets/css/01-base.css", "/assets/css/02-motion.css",
  "/assets/css/03-widgets.css", "/assets/css/04-cat.css",
  "/assets/css/05-theme.css", "/assets/css/08-subpages.css", "/assets/css/09-minimal.css", "/assets/css/10-cat-polish.css", "/assets/css/11-portfolio.css", "/assets/css/12-profile-timeline.css",
  "/assets/js/01-i18n.js", "/assets/js/02-effects.js",
  "/assets/js/03-theme-fun.js", "/assets/js/04-widgets.js",
  "/assets/js/05-cat.js", "/assets/js/06-contact.js",
  "/assets/js/07-nav.js", "/assets/js/08-minimal.js", "/assets/js/11-portfolio.js", "/assets/js/00-clean-url.js", "/assets/js/projects.js",
  "/assets/js/resources.js", "/assets/js/certificates.js",
  "/pwa-setup.js"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith("portfolio-") && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    if (request.mode === "navigate") {
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      } catch {
        return (await cache.match(request)) ||
          (await cache.match(url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname)) ||
          (await cache.match("/index.html"));
      }
    }

    const cached = await cache.match(request);
    if (cached) {
      event.waitUntil(fetch(request).then(response => {
        if (response.ok) return cache.put(request, response);
        return undefined;
      }).catch(() => undefined));
      return cached;
    }

    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch {
      return Response.error();
    }
  })());
});
