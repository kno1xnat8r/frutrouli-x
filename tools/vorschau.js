/*
 * Vorschau-Ordner bauen: kopiert den Arbeitsstand des Spiels nach vorschau/ (nur die Dateien der Offline-Liste
 * in sw.js, dazu sw.js selbst). Ulli sieht diesen Ordner nie, sein Spiel liegt im Hauptordner.
 *
 *     node tools/vorschau.js
 *
 * Adresse danach (sobald auf main): https://kno1xnat8r.github.io/frutrouli-x/vorschau/
 * Im Ordner erkennen app.js und sw.js die Vorschau selbst (Pfad enthält /vorschau/): eigener Speichername
 * ('ulli-vorschau-…'), Weltwahl immer an, unten rechts „VORSCHAU“. Das App-Symbol heißt „Ulli Vorschau“.
 * Rekorde und Laufbuch teilt die Vorschau im selben Browser mit dem Hauptspiel (gleiche Internetadresse).
 */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');
var root = path.join(__dirname, '..'), ziel = path.join(root, 'vorschau');

var box = { self: { addEventListener: function () {} }, caches: {}, fetch: function () {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'sw.js'), 'utf8') + '\nthis.__a = ASSETS; this.__v = VERSION;', box);

fs.rmSync(ziel, { recursive: true, force: true });
var dateien = box.__a.filter(function (u) { return u !== './'; }).map(function (u) { return u.replace(/^\.\//, ''); });
dateien.push('sw.js');
dateien.forEach(function (rel) {
  var von = path.join(root, rel), nach = path.join(ziel, rel);
  if (!fs.existsSync(von)) throw new Error('fehlt: ' + rel);
  fs.mkdirSync(path.dirname(nach), { recursive: true });
  fs.copyFileSync(von, nach);
});
// eigener Name für das App-Symbol, damit man Vorschau und Hauptspiel auf dem Handy auseinanderhält
var mf = path.join(ziel, 'manifest.json');
if (fs.existsSync(mf)) {
  var m = JSON.parse(fs.readFileSync(mf, 'utf8'));
  m.name = 'Lauf Ulli Vorschau'; m.short_name = 'Ulli Vorschau';
  fs.writeFileSync(mf, JSON.stringify(m, null, 2) + '\n');
}
console.log('vorschau/: ' + dateien.length + ' Dateien, Version ' + box.__v);
