"use strict";

/*
 * Tiki Trail — cache v9
 * O shell e os sprite sheets são pré-armazenados para que a primeira abertura
 * offline não dependa de uma visita anterior a cada fase/personagem.
 */
const CACHE_VERSION = "tiki-trail-v9";

const APP_SHELL = [
  "./",
  "./index.html",
  "./offline.html",
  "./manifest.webmanifest",
  "./assets/css/game.css",
  "./assets/js/game.bundle.js",
  "./assets/js/render-fix-v8.js",
  "./assets/js/pwa.js",
  "./assets/sprites/player-32bit.webp",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",

  // Personagens, inimigos, chefes, objetos, checkpoints e terrenos.
  "./assets/sprites/integrated/checkpoint-sheet.png",
  "./assets/sprites/integrated/coral-boss-sheet.png",
  "./assets/sprites/integrated/crates-sheet.png",
  "./assets/sprites/integrated/crystal-sheet.png",
  "./assets/sprites/integrated/ember-boss-sheet.png",
  "./assets/sprites/integrated/fruit-sheet.png",
  "./assets/sprites/integrated/guard-sheet.png",
  "./assets/sprites/integrated/lantern-hunter-sheet.png",
  "./assets/sprites/integrated/moon-serpent-sheet.png",
  "./assets/sprites/integrated/spike-sheet.png",
  "./assets/sprites/integrated/storm-sentinel-sheet.png",
  "./assets/sprites/integrated/swamp-hopper-sheet.png",
  "./assets/sprites/integrated/tiles-sheet.png",
  "./assets/sprites/integrated/wing-wasp-sheet.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("tiki-trail-") && key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(
              caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy))
            );
          }
          return response;
        })
        .catch(async () =>
          (await caches.match(request)) ||
          (await caches.match("./index.html")) ||
          caches.match("./offline.html")
        )
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(async (cached) => {
      if (cached) return cached;

      try {
        const response = await fetch(request);
        if (response.ok) {
          const copy = response.clone();
          const cache = await caches.open(CACHE_VERSION);
          await cache.put(request, copy);
        }
        return response;
      } catch (error) {
        return new Response("", {
          status: 503,
          statusText: "Offline: recurso ainda não armazenado"
        });
      }
    })
  );
});
