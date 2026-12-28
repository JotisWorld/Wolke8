// Service Worker: macht die App installierbar und offline nutzbar.
// - App-Dateien (HTML, CSS, JS, Symbole) werden zwischengespeichert.
// - Wetterdaten werden immer frisch geladen; ohne Internet wird der
//   zuletzt geladene Stand angezeigt.

const VERSION = "wolke8-4";
const APP_CACHE = `wolke8-app-${VERSION}`;
const DATEN_CACHE = "wolke8-daten";

const APP_DATEIEN = [
  "./",
  "./index.html",
  "./style.css",
  "./stempelkarte.css",
  "./stempelkarte.js",
  "./weltwahl.css",
  "./weltwahl.js",
  "./app.js",
  "./gonzo-dialoge.js",
  "./gonzo.js",
  "./reisewelten.js",
  "./reisepass.js",
  "./saetze/maerchen.js",
  "./saetze/bunker.js",
  "./saetze/geschichte.js",
  "./saetze/extrem.js",
  "./saetze/kurios.js",
  "./saetze/versteck.js",
  "./weltkarte.js",
  "./data/weltkarte.js",
  "./fonts/fredoka.woff2",
  "./fonts/vt323.woff2",
  "./fonts/im-fell-english.woff2",
  "./fonts/bungee.woff2",
  "./fonts/permanent-marker.woff2",
  "./fonts/special-elite.woff2",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(APP_CACHE).then((c) => c.addAll(APP_DATEIEN)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  // Alte App-Versionen aufräumen
  event.waitUntil(
    caches.keys().then((namen) =>
      Promise.all(
        namen
          .filter((n) => n.startsWith("wolke8-app-") && n !== APP_CACHE)
          .map((n) => caches.delete(n))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Wetterdaten: erst Netz, bei Fehler den letzten Stand
  if (url.hostname.endsWith("open-meteo.com")) {
    event.respondWith(
      fetch(req)
        .then((antwort) => {
          const kopie = antwort.clone();
          caches.open(DATEN_CACHE).then((c) => c.put(req, kopie));
          return antwort;
        })
        .catch(() =>
          caches.match(req).then((alt) => alt || Promise.reject(new Error("offline")))
        )
    );
    return;
  }

  // Eigene App-Dateien: erst Netz (damit Änderungen sofort sichtbar sind),
  // ohne Internet aus dem Zwischenspeicher
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((antwort) => {
          const kopie = antwort.clone();
          caches.open(APP_CACHE).then((c) => c.put(req, kopie));
          return antwort;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
  }
});
