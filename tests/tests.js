/*
 * Tests für Spiellogik, Sprungphysik, Welten und Grafiken.
 * Browser: tests/index.html öffnen.  Node: node tests/tests.js
 */
(function () {
  'use strict';
  var isNode = typeof module === 'object' && module.exports;
  var G = isNode ? require('../js/game.js') : window.UlliGame;
  var S = isNode ? require('../js/sprites.js') : window.UlliSprites;
  var C = G.C;

  var results = [];
  function test(name, fn) {
    try { fn(); results.push({ name: name, ok: true }); }
    catch (e) { results.push({ name: name, ok: false, err: e && e.message ? e.message : String(e) }); }
  }
  function eq(a, b, msg) { if (a !== b) throw new Error((msg ? msg + ': ' : '') + 'erwartet ' + JSON.stringify(b) + ', erhalten ' + JSON.stringify(a)); }
  function ok(v, msg) { if (!v) throw new Error(msg || 'Bedingung nicht erfüllt'); }
  function d(y, m, day) { return new Date(y, m - 1, day); }
  var STEP = 1 / 120;
  function sizes() {
    return {
      low: [S.OBSTACLES.low[0][0].length, S.OBSTACLES.low[0].length],
      high: [S.OBSTACLES.high[0][0].length, S.OBSTACLES.high[0].length],
      fly: [S.OBSTACLES.fly[0][0].length, S.OBSTACLES.fly[0].length]
    };
  }

  // ---------- Code ----------
  test('app.js und sw.js sind gültiges JavaScript', function () {
    if (!isNode) return;
    var fs = require('fs');
    ['../js/app.js', '../sw.js'].forEach(function (f) {
      new Function(fs.readFileSync(require('path').join(__dirname, f), 'utf8'));
    });
  });

  // Fehlt eine Datei der Offline-Liste, scheitert das Speichern auf dem Handy und es kommen keine Updates mehr an
  test('sw.js: jede Datei der Offline-Liste existiert, Häuser passen zur Straße in app.js', function () {
    if (!isNode) return;
    var fs = require('fs'), path = require('path'), vm = require('vm');
    var root = path.join(__dirname, '..');
    var box = { self: { addEventListener: function () {} }, caches: {}, fetch: function () {} };
    vm.runInNewContext(fs.readFileSync(path.join(root, 'sw.js'), 'utf8') + '\nthis.__a = ASSETS; this.__h = HOUSE_FILES;', box);
    box.__a.forEach(function (u) { if (u !== './') ok(fs.existsSync(path.join(root, u)), 'fehlt: ' + u); });
    var src = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
    var street = src.slice(src.indexOf('var STREET = ['), src.indexOf('];', src.indexOf('var STREET = [')));
    street = street.replace(/\/\/[^\n]*/g, '');   // auskommentierte Häuser zählen nicht
    var ids = (street.match(/id: '[^']+'/g) || []).map(function (t) { return t.slice(5, -1); });
    eq(ids.slice().sort().join(' '), Object.keys(box.__h).sort().join(' '), 'Häuser in app.js (STREET) und sw.js (HOUSE_FILES)');
    ids.forEach(function (id) { ok(box.__h[id].indexOf('sommer') >= 0, id + ': Sommerbild ist Pflicht'); });
  });

  // Bis Version 2.41 überdeckte die Leinwand „var up“ die Funktion „up“: Loslassen kam nie an (kein kurzer Sprung)
  test('app.js: keine Variable überdeckt eine Funktion gleichen Namens', function () {
    if (!isNode) return;
    var src = require('fs').readFileSync(require('path').join(__dirname, '../js/app.js'), 'utf8');
    var funcs = {}, m, re = /^  function ([A-Za-z_$][\w$]*)\s*\(/gm;
    while ((m = re.exec(src))) funcs[m[1]] = true;
    var vre = /^  var ([^;]*)/gm, clash = [];
    while ((m = vre.exec(src))) {
      m[1].split(',').forEach(function (part) {
        var n = (part.match(/^\s*([A-Za-z_$][\w$]*)\s*(=|$)/) || [])[1];
        if (n && funcs[n]) clash.push(n);
      });
    }
    eq(clash.join(', '), '', 'doppelte Namen');
    var lre = /addEventListener\('[a-z]+', ([A-Za-z_$][\w$]*)\)/g;
    while ((m = lre.exec(src))) ok(funcs[m[1]], 'Ereignis-Funktion ' + m[1] + ' ist keine Funktion');
  });

  // ---------- Grafiken ----------
  test('Alle Grafiken sind rechteckig und nutzen nur bekannte Farben', function () {
    function check(name, rows) {
      rows.forEach(function (r, i) {
        eq(r.length, rows[0].length, name + ' Zeile ' + i);
        for (var k = 0; k < r.length; k++) ok(r[k] === '.' || S.PALETTE[r[k]], name + ': unbekannte Farbe ' + r[k]);
      });
    }
    Object.keys(S.ULLI).forEach(function (k) { check('Ulli ' + k, S.ULLI[k]); });
    check('Hantel', S.DUMBBELL);
    Object.keys(S.ULLI_BOAT).forEach(function (k) { check('Ulli im Boot ' + k, S.ULLI_BOAT[k]); });
    check('Ruder', S.PADDLE);
    Object.keys(S.KID).forEach(function (k) { check('kleiner Ulli ' + k, S.KID[k]); });
    ['low', 'high', 'fly'].forEach(function (k) { S.OBSTACLES[k].forEach(function (r, i) { check(k + i, r); }); });
  });
  test('Palette: kein Farbbuchstabe ist doppelt vergeben', function () {
    if (!isNode) return;
    var src = require('fs').readFileSync(__dirname + '/../js/sprites.js', 'utf8');
    var block = src.slice(src.indexOf('var PALETTE = {'), src.indexOf('};', src.indexOf('var PALETTE = {')));
    var keys = (block.match(/^\s+(\w):/gm) || []).map(function (k) { return k.trim()[0]; });
    keys.forEach(function (k, i) { ok(keys.indexOf(k) === i, 'Buchstabe ' + k + ' doppelt'); });
  });
  test('Ulli-Frames sind 28 breit und 40 hoch (Sprung kürzer)', function () {
    eq(S.ULLI.run1.length, C.ULLI_H); eq(S.ULLI.run2.length, C.ULLI_H); eq(S.ULLI.hit.length, C.ULLI_H);
    eq(S.ULLI.run1[0].length, C.ULLI_W);
    ok(S.ULLI.jump.length <= C.ULLI_H);
  });

  // ---------- Sprung ----------
  test('Hoher Sprung überwindet das hohe Hindernis mit Reserve', function () {
    ok(G.maxJumpHeight() > sizes().high[1] + 20, 'max ' + G.maxJumpHeight());
  });
  test('Kleiner Sprung überwindet das niedrige, aber nicht das hohe Hindernis', function () {
    var h = G.minJumpHeight();
    ok(h > sizes().low[1], 'min ' + h);
    ok(h < sizes().high[1], 'min ' + h);
  });
  test('Gedrückt halten springt höher als kurz tippen', function () {
    function peak(holdSteps) {
      var s = G.newState({ sizes: sizes(), rand: function () { return 0.99; } });
      G.press(s); var top = 0;
      for (var i = 0; i < 200; i++) {
        if (i === holdSteps) G.release(s);
        G.step(s, STEP); top = Math.max(top, s.y);
      }
      return top;
    }
    var shortHop = peak(1), longHop = peak(1000);
    ok(longHop > shortHop * 2, 'kurz ' + shortHop.toFixed(1) + ', lang ' + longHop.toFixed(1));
  });
  test('Normales Tippen (bis 0,12 s) gibt immer den kleinen Sprung, Halten ab 0,3 s den hohen', function () {
    function peak(holdSec) {
      var s = G.newState({ sizes: sizes(), rand: function () { return 0.99; } }), top = 0, t = 0, held = true;
      G.press(s);
      for (var i = 0; i < 200; i++) {
        if (held && t >= holdSec) { G.release(s); held = false; }
        G.step(s, STEP); t += STEP; top = Math.max(top, s.y);
      }
      return top;
    }
    var tipp = [0.03, 0.08, 0.12].map(peak), hoch = peak(0.3);
    tipp.forEach(function (h) { ok(Math.abs(h - G.minJumpHeight()) < 1, 'Tippen: ' + h.toFixed(1)); });
    ok(Math.abs(hoch - G.maxJumpHeight()) < 1.5, 'Halten: ' + hoch.toFixed(1));
    ok(peak(0.2) > tipp[2] + 5 && peak(0.2) < hoch - 5, 'dazwischen: ' + peak(0.2).toFixed(1));
  });
  test('Loslassen und erneut drücken in der Luft macht den Sprung nicht höher', function () {
    var s = G.newState({ sizes: sizes(), rand: function () { return 0.99; } }), top = 0;
    G.press(s);
    for (var i = 0; i < 200; i++) {
      if (i === 2) G.release(s);
      if (i === 10) G.press(s);
      G.step(s, STEP); top = Math.max(top, s.y);
    }
    ok(Math.abs(top - G.minJumpHeight()) < 1, 'Höhe ' + top.toFixed(1));
  });
  test('Kein Doppelsprung in der Luft', function () {
    var s = G.newState({ sizes: sizes() });
    G.press(s); G.step(s, STEP * 5);
    var vy = s.vy; G.release(s); G.press(s);
    ok(s.vy <= vy, 'zweiter Sprung darf nicht neu beschleunigen');
  });
  test('Biene: Stehen ist sicher, hoher Sprung trifft sie', function () {
    var s = G.newState({ sizes: sizes() });
    var me = G.ulliBox(s);
    var bee = { kind: 'fly', x: me.x, y: C.FLY_BOTTOM, w: sizes().fly[0], h: sizes().fly[1] };
    ok(!G.overlap(me, G.obstacleBox(bee)), 'stehend');
    s.y = 20;
    ok(G.overlap(G.ulliBox(s), G.obstacleBox(bee)), 'im Sprung');
  });

  test('Kleiner Ulli: Trefferzone passt zur Figur, unter den Schwalben sicher, hoher Sprung trifft sie', function () {
    var K = C.HIT_KID, run = S.KID.run1;
    eq(run.length, 33); eq(run[0].length, 24); ok(S.KID.jump.length <= run.length);
    ok(C.ULLI_H - K.y <= run.length, 'Trefferzone ragt nicht über den Kopf');
    eq(C.ULLI_H - K.y - K.h, C.ULLI_H - C.HIT.y - C.HIT.h, 'Fußkante wie bei Ulli');
    eq(K.w, C.HIT.w, 'gleich breit: Reaktionszeit und Doppel-Hindernisse wie bei Ulli');
    var s = G.newState({ sizes: sizes() }); s.hit = K;
    var fly = S.WORLD_OBSTACLES.geburtstag.fly[0];
    var birds = { kind: 'fly', x: G.ulliBox(s).x, y: C.FLY_BOTTOM, w: fly[0].length, h: fly.length };
    ok(!G.overlap(G.ulliBox(s), G.obstacleBox(birds)), 'stehend');
    s.y = G.maxJumpHeight();
    ok(G.overlap(G.ulliBox(s), G.obstacleBox(birds)), 'hoher Sprung');
  });

  test('Welt-Hindernisse: gleiche Rolle wie der Grundsatz (hoch bleibt hoch, niedrig bleibt niedrig)', function () {
    Object.keys(S.WORLD_OBSTACLES).forEach(function (w) {
      var own = S.WORLD_OBSTACLES[w];
      if (own.high) own.high.forEach(function (r) {
        ok(G.minJumpHeight() < r.length, w + ': kleiner Sprung darf nicht reichen');
        ok(G.maxJumpHeight() > r.length + 20, w + ': hoher Sprung muss reichen');
      });
      if (own.low) own.low.forEach(function (r) { ok(G.minJumpHeight() > r.length, w + ': kleiner Sprung muss reichen'); });
      Object.keys(own).forEach(function (k) { own[k].forEach(function (r, i) {
        r.forEach(function (row) { eq(row.length, r[0].length, w + ' ' + k + i); for (var q = 0; q < row.length; q++) ok(row[q] === '.' || S.PALETTE[row[q]], 'Farbe ' + row[q]); });
      }); });
    });
  });

  test('Jedes niedrige Hindernis jeder Welt trifft den laufenden Ulli auf jeder Stufe', function () {
    var lows = { grund: S.OBSTACLES.low[0] };
    Object.keys(S.WORLD_OBSTACLES).forEach(function (w) { if (S.WORLD_OBSTACLES[w].low) lows[w] = S.WORLD_OBSTACLES[w].low[0]; });
    G.LEVEL_ORDER.forEach(function (lvName) {
      var s = G.newState({ level: lvName }), me = G.ulliBox(s);
      Object.keys(lows).forEach(function (w) {
        var r = lows[w], o = { kind: 'low', x: me.x, y: 0, w: r[0].length, h: r.length };
        ok(G.overlap(me, G.obstacleBox(o, lvName)), w + ' auf ' + lvName + ' wird nicht getroffen');
      });
    });
  });

  // ---------- Tempo und Stufen (für jede Stufe) ----------
  G.LEVEL_ORDER.forEach(function (name) {
    var L = G.LEVELS[name];
    test(name + ': Tempo steigt und hat eine Obergrenze', function () {
      ok(G.speedAt(30, name) > G.speedAt(0, name));
      eq(G.speedAt(1000, name), L.speed.max);
    });
    test(name + ': Bei Höchsttempo bleibt genug Reaktionszeit (Sichtweite / Tempo > 0,5 s)', function () {
      var sight = C.WORLD_W - (C.ULLI_X + C.HIT.x + C.HIT.w);
      ok(sight / L.speed.max > 0.5, (sight / L.speed.max).toFixed(2) + ' s');
    });
    test(name + ': Doppel und Dreier sind mit einem hohen Sprung lösbar, sobald sie kommen', function () {
      var h = sizes().low[1] - L.inset;
      var air = G.airAbove(h, 10);   // hoher Sprung (Finger gehalten): Zeit über der Hindernishöhe
      function needed(n) { return n * (sizes().low[0] - 2 * L.inset) + (n - 1) * (C.PAIR_GAP + 2 * L.inset) + C.HIT.w; }
      var lows = [S.OBSTACLES.low[0]];
      Object.keys(S.WORLD_OBSTACLES).forEach(function (w) { if (S.WORLD_OBSTACLES[w].low) lows.push(S.WORLD_OBSTACLES[w].low[0]); });
      lows.forEach(function (r) {
        var lw = r[0].length;
        function need(n) { return n * (lw - 2 * L.inset) + (n - 1) * (C.PAIR_GAP + 2 * L.inset) + C.HIT.w; }
        if (L.combos.doppel !== undefined) ok(air * G.speedAt(L.combos.doppel, name) > need(2) + 4, 'Doppel, Breite ' + lw);
        if (L.combos.dreier !== undefined) ok(air * G.speedAt(L.combos.dreier, name) > need(3) + 4, 'Dreier, Breite ' + lw);
      });
    });
    test(name + ': Abstände werden kürzer, Kombinationen häufiger', function () {
      ok(G.gapMin(0, name) > G.gapMin(200, name));
      ok(G.gapMin(500, name) * L.speed.max > 120, 'kürzester Abstand bleibt lösbar');
      eq(G.patternChance(0, name), 0);
      ok(G.patternChance(200, name) > G.patternChance(L.pattern[0][0], name));
    });
  });
  test('Stufen: Spaziergang < Joggen < Sprint (Tempo nach 30 s)', function () {
    ok(G.speedAt(30, 'spaziergang') < G.speedAt(30, 'joggen'));
    ok(G.speedAt(30, 'joggen') < G.speedAt(30, 'sprint'));
  });
  test('Stufe wird beim Neustart beibehalten, unbekannte Stufe → Joggen', function () {
    var s = G.newState({ sizes: sizes(), level: 'sprint' });
    G.press(s); eq(s.level, 'sprint'); eq(s.speed, G.LEVELS.sprint.speed.start);
    eq(G.newState({ level: 'quatsch' }).level, G.DEFAULT_LEVEL);
  });

  test('Joggen/Sprint: nie mehr als zwei lange Abstände hintereinander', function () {
    ['joggen', 'sprint'].forEach(function (lvName) {
      // Zufall liefert immer „lang“ (0,99): spätestens der dritte Abstand muss kurz sein
      var s = G.newState({ sizes: sizes(), level: lvName, rand: function () { return 0.99; } });
      G.press(s); G.release(s);
      var gaps = [], seen = 0;
      for (var i = 0; i < 120 * 30 && gaps.length < 9; i++) {
        s.y = 40; s.grounded = false; s.vy = 0;           // Ulli schwebt: kein Treffer, nur Abstände zählen
        G.step(s, STEP);
        if (s.sinceSpawn === 0 && s.obstacles.length !== seen) {
          var lastO = s.obstacles[s.obstacles.length - 1], used = lastO.x + lastO.w - (C.WORLD_W + 4);   // Breite der Gruppe abziehen
          gaps.push((s.nextGap - used) / s.speed - G.gapMin(s.t, lvName));
        }
        seen = s.obstacles.length;
      }
      var run = 0, maxRun = 0, span = G.LEVELS[lvName].gapRand[0][1];
      gaps.forEach(function (g) { run = g > span * 0.5 ? run + 1 : 0; maxRun = Math.max(maxRun, run); });
      ok(gaps.length >= 6, lvName + ': zu wenige Abstände gemessen');
      ok(maxRun <= 2, lvName + ': ' + maxRun + ' lange Abstände hintereinander');
    });
  });

  // ---------- Ablauf ----------
  test('Ohne Springen endet die Runde, mit Treffer und Punkten', function () {
    var s = G.newState({ sizes: sizes(), rand: function () { return 0.1; } });
    G.press(s); G.release(s);
    for (var i = 0; i < 120 * 30 && s.mode === 'running'; i++) G.step(s, STEP);
    eq(s.mode, 'over'); ok(s.score > 0);
  });
  test('Nach Game Over startet Tippen erst nach der Sperrzeit', function () {
    var s = G.newState({ sizes: sizes() });
    G.press(s); s.mode = 'over'; s.overT = 0;
    G.press(s); eq(s.mode, 'over', 'sofort');
    s.overT = C.OVER_LOCK; G.press(s); eq(s.mode, 'running', 'nach Sperrzeit');
    eq(s.score, 0);
  });
  test('Pause friert ein, Tippen startet den Countdown', function () {
    var s = G.newState({ sizes: sizes() });
    G.press(s); G.release(s); G.step(s, 1);
    var dist = s.dist;
    G.pause(s); eq(s.mode, 'paused');
    G.step(s, 1); eq(s.dist, dist, 'bewegt sich nicht');
    G.press(s); eq(s.mode, 'countdown'); eq(s.vy, 0, 'Tippen zum Fortsetzen springt nicht');
    G.step(s, C.COUNTDOWN + 0.01); eq(s.mode, 'running');
  });
  test('Die ersten Sekunden kommen nur niedrige Hindernisse', function () {
    var s = G.newState({ sizes: sizes(), rand: function () { return 0.9; } });
    G.press(s); G.release(s);
    var kinds = {};
    for (var i = 0; i < 120 * (G.LEVELS.joggen.onlyLowUntil - 0.5); i++) {
      G.step(s, STEP);
      if (s.mode !== 'running') { s.mode = 'running'; s.obstacles = []; }
      s.obstacles.forEach(function (o) { kinds[o.kind] = 1; });
    }
    ok(!kinds.high && !kinds.fly, JSON.stringify(kinds));
  });

  // ---------- Welten nach Kalender ----------
  test('Welten: Grenzen der Jahreszeiten', function () {
    eq(G.worldFor(d(2027, 2, 28)), 'winter');
    eq(G.worldFor(d(2027, 3, 1)), 'fruehling');
    eq(G.worldFor(d(2028, 2, 29)), 'winter', 'Schaltjahr');
    eq(G.worldFor(d(2028, 3, 1)), 'fruehling');
    eq(G.worldFor(d(2027, 6, 1)), 'sommer');
    eq(G.worldFor(d(2027, 9, 1)), 'herbst');
    eq(G.worldFor(d(2027, 10, 15)), 'halloween');
    eq(G.worldFor(d(2027, 10, 31)), 'halloween');
    eq(G.worldFor(d(2027, 11, 1)), 'herbst');
    eq(G.worldFor(d(2026, 12, 1)), 'weihnachten');
    eq(G.worldFor(d(2026, 12, 26)), 'weihnachten');
    eq(G.worldFor(d(2026, 12, 27)), 'winter');
  });
  test('Ostern 2027: Palmsonntag 21.03. bis Ostermontag 29.03.', function () {
    eq(G.easterSunday(2027).getDate(), 28);
    eq(G.worldFor(d(2027, 3, 20)), 'fruehling');
    eq(G.worldFor(d(2027, 3, 21)), 'ostern');
    eq(G.worldFor(d(2027, 3, 29)), 'ostern');
    eq(G.worldFor(d(2027, 3, 30)), 'fruehling');
  });

  test('Geburtstag 17.04. bis 19.04., auch wenn Ostern darauf fällt', function () {
    eq(G.worldFor(d(2027, 4, 16)), 'fruehling');
    eq(G.worldFor(d(2027, 4, 17)), 'geburtstag');
    eq(G.worldFor(d(2027, 4, 19)), 'geburtstag');
    eq(G.worldFor(d(2027, 4, 20)), 'fruehling');
    eq(G.easterSunday(2025).getDate(), 20, 'Ostern 2025 am 20.04.');
    eq(G.worldFor(d(2025, 4, 16)), 'ostern');
    eq(G.worldFor(d(2025, 4, 17)), 'geburtstag', 'Geburtstag vor Ostern');
    eq(G.worldFor(d(2025, 4, 19)), 'geburtstag');
    eq(G.worldFor(d(2025, 4, 20)), 'ostern');
  });

  test('Hochwasser 22.09. bis 28.09.', function () {
    eq(G.worldFor(d(2027, 9, 21)), 'herbst');
    eq(G.worldFor(d(2027, 9, 22)), 'hochwasser');
    eq(G.worldFor(d(2027, 9, 28)), 'hochwasser');
    eq(G.worldFor(d(2027, 9, 29)), 'herbst');
    eq(G.daysUntilNextWorld(d(2027, 9, 21)), 1, 'morgen Hochwasser');
    eq(G.daysUntilNextWorld(d(2027, 9, 28)), 1, 'morgen wieder Herbst');
  });

  test('Tage bis zur nächsten Welt', function () {
    eq(G.daysUntilNextWorld(d(2026, 12, 2)), 25, '02.12. → Winter ab 27.12.');
    eq(G.daysUntilNextWorld(d(2026, 12, 26)), 1, 'letzter Weihnachtstag');
    eq(G.daysUntilNextWorld(d(2027, 10, 14)), 1, 'morgen Halloween');
    eq(G.daysUntilNextWorld(d(2027, 2, 28)), 1, 'morgen Frühling');
    eq(G.daysUntilNextWorld(d(2028, 2, 28)), 2, 'Schaltjahr: erst 29.02., dann Frühling');
    eq(G.daysUntilNextWorld(d(2027, 3, 20)), 1, 'morgen Palmsonntag (Ostern 2027)');
  });

  // ---------- Ausgabe ----------
  var failed = results.filter(function (r) { return !r.ok; });
  if (isNode) {
    results.forEach(function (r) { console.log((r.ok ? '  ok  ' : 'FEHLER ') + r.name + (r.ok ? '' : ' → ' + r.err)); });
    console.log('\n' + (results.length - failed.length) + '/' + results.length + ' Tests bestanden');
    if (failed.length) process.exit(1);
  } else {
    document.getElementById('out').innerHTML = results.map(function (r) {
      return '<li class="' + (r.ok ? 'ok' : 'bad') + '">' + (r.ok ? '✓ ' : '✗ ') + r.name + (r.ok ? '' : ' → ' + r.err) + '</li>';
    }).join('') + '<li><b>' + (results.length - failed.length) + '/' + results.length + ' bestanden</b></li>';
  }
})();
