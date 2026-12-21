const SHELL = "yugala-reader-__VERSION__";
const CHAPTERS = "yugala-chapters-v1";
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const response = await fetch("/offline-shell.json", {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Reader manifest unavailable");
      const manifest = await response.json();
      const cache = await caches.open(SHELL);
      await cache.addAll(manifest.files);
      await self.skipWaiting();
    })(),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Keep the previous reader for open tabs that still use the previous asset hashes.
      const shells = (await caches.keys()).filter(
        (name) => name.startsWith("yugala-reader-") && name !== SHELL,
      );
      await Promise.all(shells.slice(0, -1).map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/")
  )
    return;
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          return await fetch(request);
        } catch {
          const shell = await caches.open(SHELL);
          return (
            (await shell.match("/")) ||
            new Response("Open a saved chapter after reconnecting.", {
              status: 503,
            })
          );
        }
      })(),
    );
  } else if (url.pathname.startsWith("/data/")) {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response.ok) return response;
          throw new Error("Unavailable");
        } catch {
          return (
            (await (await caches.open(CHAPTERS)).match(request)) ||
            new Response("{}", {
              status: 503,
              headers: { "Content-Type": "application/json" },
            })
          );
        }
      })(),
    );
  } else if (url.pathname === "/library-updates.json") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(new Request(request, { cache: "no-store" }));
          if (response.ok) return response;
          throw new Error("Unavailable");
        } catch {
          return (
            (await caches.match(request)) ||
            new Response("[]", {
              status: 503,
              headers: { "Content-Type": "application/json" },
            })
          );
        }
      })(),
    );
  } else if (
    url.pathname.startsWith("/assets/") ||
    url.pathname.startsWith("/book-art/") ||
    url.pathname.startsWith("/chapter-art/") ||
    url.pathname.startsWith("/app-icon-")
  ) {
    event.respondWith(
      (async () => (await caches.match(request)) || fetch(request))(),
    );
  }
});
