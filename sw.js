/*
 * Service Worker – Cache-First, komplett offline.
 * Für ein Update: VERSION erhöhen (auch in js/app.js), committen, pushen.
 */
'use strict';

var VERSION = '2.34';
var CACHE = 'ulli-' + VERSION;
var ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/sprites.js',
  './js/game.js',
  './js/app.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png'
].concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].reduce(function (list, i) {
  var n = (i < 10 ? '0' : '') + i + '.png';
  return list.concat(['sommer', 'fruehling', 'herbst', 'halloween', 'winter', 'weihnachten'].map(function (set) {
    return './img/haeuser/' + set + '/' + n;
  }));
}, [])).concat(['sommer', 'fruehling', 'herbst', 'halloween', 'winter', 'weihnachten'].map(function (w) {
  return './img/hintergrund/' + w + '.png';
}));

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS.map(function (url) { return new Request(url, { cache: 'reload' }); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key.indexOf('ulli-') === 0 && key !== CACHE) return caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE).then(function (cache) {
      return cache.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        return fetch(req).catch(function () {
          if (req.mode === 'navigate') return cache.match('./index.html');
          return Response.error();
        });
      });
    })
  );
});
