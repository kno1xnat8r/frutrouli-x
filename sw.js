/*
 * Service Worker – Cache-First, komplett offline.
 * Für ein Update: VERSION erhöhen (auch in js/app.js), committen, pushen.
 */
'use strict';

var VERSION = '3.1';
// Vorschau-Ordner (…/vorschau/): eigener Speichername, damit sich Hauptspiel und Vorschau
// beim Aktualisieren nicht gegenseitig den Offline-Speicher löschen
var PREVIEW = ((self.location && self.location.pathname) || '').indexOf('/vorschau/') >= 0;
var PREFIX = PREVIEW ? 'ulli-vorschau-' : 'ulli-';
var CACHE = PREFIX + VERSION;
// Hausbilder, die es wirklich gibt (wie STREET in js/app.js). Nur vorhandene Dateien eintragen:
// Fehlt eine, scheitert das Speichern fürs Handy komplett und es kommen keine Updates mehr an.
var ALL_SETS = ['sommer', 'fruehling', 'herbst', 'halloween', 'winter', 'weihnachten'];
var HOUSE_FILES = {
  '01': ALL_SETS, '02': ALL_SETS, '03': ALL_SETS, '04': ALL_SETS, '05': ALL_SETS, '06': ALL_SETS,
  '07': ALL_SETS, '08': ALL_SETS, '09': ALL_SETS, '11': ALL_SETS,
  '01-01': ALL_SETS, '02-01': ALL_SETS, '05-01': ALL_SETS, '06-01': ALL_SETS,
  '08-01': ALL_SETS, '08-02': ALL_SETS, '10-E': ALL_SETS
};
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
].concat(Object.keys(HOUSE_FILES).reduce(function (list, id) {
  return list.concat(HOUSE_FILES[id].map(function (set) { return './img/haeuser/' + set + '/' + id + '.png'; }));
}, [])).concat(['sommer', 'fruehling', 'herbst', 'halloween', 'winter', 'weihnachten', 'geburtstag'].map(function (w) {
  return './img/hintergrund/' + w + '.png';
})).concat(['thw', 'feuerwehr', 'sandhaufen'].map(function (n) { return './img/hochwasser/' + n + '.png'; }))
  // Geburtstagswelt (Lindenstraße): Häuser A bis J, Baumgruppen, Heuwagen
  .concat('A B C D E F G H I J g1 g2 g3 g4 g5 heuwagen'.split(' ').map(function (n) { return './img/geburtstag/' + n + '.png'; }))
  // Weihnachtsmarkt, Karussell, Schlitten, großer Baum
  .concat('bude1 bude2 bude3 karussell schlitten baum baum_klein'.split(' ').map(function (n) { return './img/weihnachten/' + n + '.png'; }))
  // Halloween: Gruft an der Bushaltestelle, Friedhof mit Kirche am Straßenende
  .concat(['gruft', 'friedhof'].map(function (n) { return './img/halloween/' + n + '.png'; }))
  .concat(['brunnen', 'osterfeuer'].map(function (n) { return './img/ostern/' + n + '.png'; }))
  .concat([].concat.apply([], 'linde ulme eiche magnolie busch linde_m ulme_m ulme_s busch_s'.split(' ').map(function (a) {
    return 'fruehling sommer herbst winter weihnachten halloween'.split(' ').map(function (z) { return './img/baeume/' + a + '_' + z + '.png'; });
  })));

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
        var mine = key.indexOf(PREFIX) === 0 && (PREVIEW || key.indexOf('ulli-vorschau-') !== 0);
        if (mine && key !== CACHE) return caches.delete(key);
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
