/*
 * Spiellogik ohne DOM: Physik, Tempo, Hindernisse, Kollision, Welten.
 * Läuft im Browser (window.UlliGame) und in Node (Tests).
 * Alle Maße in logischen Pixeln, Zeiten in Sekunden.
 */
(function (root) {
  'use strict';

  var C = {
    WORLD_W: 216,        // feste Breite der Spielwelt: gleiche Sichtweite auf jedem Handy
    ULLI_X: 22,          // Ulli steht weit links, damit man möglichst weit voraus sieht
    ULLI_W: 28,
    ULLI_H: 40,
    // Trefferzone von Ulli relativ zur Grafik (großzügig: Hantel, Arme und Schuhspitzen zählen nicht)
    HIT: { x: 9, y: 3, w: 12, h: 35 },
    // der kleine Ulli (Geburtstag, 33 px hoch): gleich breit, Fußkante gleich, nur niedriger (Haarspitzen zählen nicht)
    HIT_KID: { x: 9, y: 10, w: 12, h: 28 },
    // Hochwasser (3.1, Lage 3.2): Ulli auf dem Floß zählt 16 statt 12 px, über Kopf und Oberkörper (Floßbild beginnt
    // 9 px vor ULLI_X, Körper etwa 2 bis 19). Nur dort, weil Treibholz-Doppel viel Spielraum haben (knappstes 80 ms;
    // die Lage ändert die Zeitfenster nicht, nur die Breite); in allen Welten scheiterten schon bei 14 px Pfütze/Eis-Doppel
    HIT_FLOOD: { x: 3, y: 3, w: 16, h: 35 },
    GRAVITY: 1250,
    JUMP_V: 365,         // Sprung bei gehaltenem Finger: ca. 53 px hoch
    JUMP_CUT: 190,       // früh loslassen: Aufstieg wird auf diese Geschwindigkeit gebremst (ca. 14 px)
    FLY_EXTRA: 25,       // fliegende Hindernisse sind etwas schneller als der Boden
    FLY_BOTTOM: 46,      // Unterkante der Biene über dem Boden (Ulli ist 38 px hoch: drunter durchlaufen geht)
    SCORE_DIV: 8,        // Punkte = Strecke / 8
    PAIR_GAP: 8,         // Abstand zwischen dicht folgenden niedrigen Hindernissen
    TWIN_GAP: 0.65,      // Zweisprung: Lücke zwischen zwei hohen Hindernissen in Sekunden (landen, sofort wieder springen)
    LOW_HIT_W: 12,       // niedrige Hindernisse zählen höchstens 12 px breit (mittig, nach dem Rand), sonst werden Doppel und Dreier unfair
    FLAT_H: 6,           // flache Hindernisse (Pfütze, Eisplatte) sind höchstens so hoch ...
    FLAT_HIT_W: 14,      // ... und zählen 14 px breit (2.94; mehr geht nicht: Doppel beim Sprint sonst unter 50 ms)
    OVER_LOCK: 1.0,      // so lange nach dem Treffer wird Tippen ignoriert
    HURT_TIME: 1.5,      // nach einem verlorenen Herz so lange geschützt (Ulli blinkt), damit kein zweites gleich mitgeht
    COUNTDOWN: 1.5       // Countdown nach der Pause
  };


  // ---------- Schwierigkeitsstufen ----------
  // Zeitverläufe als Stützpunkte [Sekunde, Wert], dazwischen linear, davor/danach konstant.
  // Joggen entspricht Version 0.3. Spaziergang ist bewusst sehr gemütlich (lieber zu leicht als zu schwer).
  var LEVELS = {
    spaziergang: {
      name: 'SPAZIERGANG',
      speed: { start: 75, accel: 1.6, cruise: 200, late: 0.3, max: 220 },
      gapMin: [[0, 0.95], [60, 0.85], [120, 0.75], [180, 0.7]],
      gapRand: [[0, 1.0], [120, 0.6]],
      pattern: [[40, 0.08], [90, 0.2], [150, 0.3]],
      onlyLowUntil: 10, flyFrom: 25, flyShare: 0.15,
      combos: { doppel: 40, zweisprung: 90 },
      // 3.3: Rand 5 statt 3 (Freund blieb an Hindernissen hängen): knappstes Fenster über hohe mit kurzem Tippen
      // 88 statt 28 ms; niedrige zählen ohnehin LOW_HIT_W breit. Drei Herzen: erst der dritte Zusammenstoß beendet die Runde
      inset: 5, lives: 3
    },
    joggen: {
      name: 'JOGGEN',
      speed: { start: 95, accel: 2.4, cruise: 300, late: 0.4, max: 330 },
      gapMin: [[0, 0.75], [45, 0.7], [90, 0.6], [130, 0.52]],
      gapRand: [[0, 0.5], [45, 0.4], [105, 0.2]],          // kleinere Spanne: gleichmäßiger, keine Leerlaufphasen
      pattern: [[15, 0.15], [45, 0.3], [100, 0.65]],
      onlyLowUntil: 6, flyFrom: 12, flyShare: 0.2,
      combos: { doppel: 15, zweisprung: 30, 'biene-stumpf': 30, dreier: 45 },
      capLong: true,                                        // nach zwei langen Abständen kommt ein kurzer
      inset: 2
    },
    // Sprint seit 2.99 = frühere Test-Stufe SPRINT+ (2.98, Entscheidung 17.12.2026: „herausfordernd, das Adrenalin steigt
    // schneller“). Höchsttempo bleibt 340: mehr geht nicht, sonst unter 0,5 s Reaktionszeit (Sichtweite 173 px).
    // Alte Werte bis 2.98, falls wir zurück wollen oder einen Mittelweg suchen:
    //   speed: { start: 120, accel: 3.0, cruise: 310, late: 0.5, max: 340 },
    //   gapMin: [[0, 0.7], [30, 0.63], [70, 0.58], [110, 0.56]],
    //   gapRand: [[0, 0.7], [60, 0.2]],
    //   pattern: [[3, 0.35], [25, 0.55], [60, 0.75]],
    //   onlyLowUntil: 3, flyFrom: 5, flyShare: 0.22,
    //   combos: { doppel: 3, 'biene-stumpf': 8, zweisprung: 15, dreier: 25 },
    sprint: {
      name: 'SPRINT',
      speed: { start: 150, accel: 4.0, cruise: 310, late: 0.5, max: 340 },
      gapMin: [[0, 0.6], [30, 0.53], [70, 0.48]],
      gapRand: [[0, 0.6], [60, 0.15]],
      pattern: [[3, 0.45], [25, 0.65], [60, 0.85]],          // Kombinationen früh und häufig
      onlyLowUntil: 3, flyFrom: 4, flyShare: 0.3,
      combos: { doppel: 3, 'biene-stumpf': 6, zweisprung: 10, dreier: 15 },
      capLong: true,
      inset: 2
    }
  };
  var LEVEL_ORDER = ['spaziergang', 'joggen', 'sprint'];
  var DEFAULT_LEVEL = 'joggen';
  function lv(name) { return LEVELS[name] || LEVELS[DEFAULT_LEVEL]; }

  function curve(points, t) {
    if (t <= points[0][0]) return points[0][1];
    for (var i = 1; i < points.length; i++) {
      if (t <= points[i][0]) {
        var a = points[i - 1], b = points[i];
        return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]);
      }
    }
    return points[points.length - 1][1];
  }

  // ---------- Welten nach Kalender ----------
  // Winter 27.12.–28./29.02. · Frühling 01.03.–31.05. (seit 2.51; bis 2.50 wie im Poker-Spiel 14.03./15.03.)
  // · Sommer 01.06.–31.08. · Herbst 01.09.–30.11.
  // Hochwasser 22.09.–28.09. · Halloween 15.10.–31.10. · Weihnachten 01.12.–26.12. · Ostern Palmsonntag bis Ostermontag
  var WORLDS = ['fruehling', 'ostern', 'sommer', 'herbst', 'hochwasser', 'halloween', 'winter', 'weihnachten', 'geburtstag'];

  function easterSunday(year) {
    var a = year % 19, b = Math.floor(year / 100), c = year % 100;
    var d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    var g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451);
    var month = Math.floor((h + l - 7 * m + 114) / 31);
    var day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
  }

  function worldFor(date) {
    var md = (date.getMonth() + 1) * 100 + date.getDate();
    var easter = easterSunday(date.getFullYear());
    var today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    var palm = new Date(easter.getFullYear(), easter.getMonth(), easter.getDate() - 7);
    var easterMonday = new Date(easter.getFullYear(), easter.getMonth(), easter.getDate() + 1);
    if (md >= 417 && md <= 419) return 'geburtstag';   // Ullis Geburtstag: hat Vorrang vor allem, auch vor Ostern
    if (today >= palm && today <= easterMonday) return 'ostern';
    if (md >= 922 && md <= 928) return 'hochwasser';   // Spezial-Welt mitten im Herbst
    if (md >= 1015 && md <= 1031) return 'halloween';
    if (md >= 1201 && md <= 1226) return 'weihnachten';
    if (md >= 1227 || md <= 229) return 'winter';   // bis Ende Februar (auch 29.02. im Schaltjahr)
    if (md <= 531) return 'fruehling';
    if (md <= 831) return 'sommer';
    return 'herbst';
  }

  // Wie viele Tage, bis eine andere Welt beginnt (0 gibt es nicht: frühestens morgen = 1)
  function daysUntilNextWorld(date) {
    var now = worldFor(date), d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    for (var i = 1; i <= 400; i++) {
      d.setDate(d.getDate() + 1);
      if (worldFor(d) !== now) return i;
    }
    return 0;
  }

  // ---------- Physik ----------
  function maxJumpHeight() { return C.JUMP_V * C.JUMP_V / (2 * C.GRAVITY); }
  function minJumpHeight() { return C.JUMP_CUT * C.JUMP_CUT / (2 * C.GRAVITY); }
  // Tempo: zügiger Anstieg bis "cruise", danach langsam weiter bis "max"
  function speedAt(t, level) {
    var p = lv(level).speed;
    var v = p.start + p.accel * t;
    if (v <= p.cruise) return v;
    var tc = (p.cruise - p.start) / p.accel;
    return Math.min(p.max, p.cruise + p.late * (t - tc));
  }

  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // Koordinaten: y = Höhe über dem Boden (nach oben positiv). Rechtecke: x, y (Unterkante), w, h.
  function ulliBox(s) {
    var H = s.hit || C.HIT;   // s.hit: eigene Trefferzone je Figur (sonst die von Ulli)
    return { x: C.ULLI_X + H.x, y: s.y + (C.ULLI_H - H.y - H.h), w: H.w, h: H.h };
  }
  // so viel wird links und rechts zusätzlich abgeschnitten, damit die Trefferzone nach dem Rand k höchstens LOW_HIT_W breit ist
  function lowTrim(w, k, h) { return Math.max(0, (w - 2 * (k || 0) - (h <= C.FLAT_H ? C.FLAT_HIT_W : C.LOW_HIT_W)) / 2); }
  function obstacleBox(o, level) {
    var k = lv(level).inset;
    // Die Trefferzone wird oben gnädig gekürzt, aber nie flacher als 4 px – sonst läuft Ulli
    // über flache Hindernisse wie Eisplatte oder Pfütze einfach hinweg (Ulli schwebt 2 px über dem Boden)
    // Breite niedrige Hindernisse (Gießkanne mit Ausguss, Hahn mit Schwanz, Pfütze …) zählen nur in der Mitte:
    // Sie sehen groß aus, Doppel und Dreier bleiben mit normalem Tippen lösbar (Entscheidung 13.12.2026)
    var t = o.kind === 'low' ? lowTrim(o.w, k, o.h) : 0;
    return { x: o.x + k + t, y: o.y, w: o.w - 2 * k - 2 * t, h: Math.max(o.h - k, Math.min(o.h, 4)) };
  }

  // sizes: { low: [w,h], high: [w,h], fly: [w,h] } kommt aus den Grafiken
  function newState(opts) {
    opts = opts || {};
    return {
      mode: 'ready',           // ready | running | paused | countdown | over
      sizes: opts.sizes || { low: [16, 9], high: [14, 23], fly: [14, 8] },
      rand: opts.rand || Math.random,
      t: 0,                    // Laufzeit dieser Runde
      dist: 0,
      level: LEVELS[opts.level] ? opts.level : DEFAULT_LEVEL,
      speed: 0,
      y: 0, vy: 0, grounded: true, holding: false,
      obstacles: [],
      sinceSpawn: 0, nextGap: 0, longRun: 0,
      overT: 0, countdown: 0,
      score: 0,
      // Herzen (3.3): nur wenn opts.hearts (das Spiel setzt es, die Fairness-Tests nicht: dort zählt jeder Treffer)
      hearts: !!opts.hearts, lives: opts.hearts ? (LEVELS[opts.level] && LEVELS[opts.level].lives) || 1 : 1, invuln: 0,
      events: []               // für Ton und Grafik: 'jump', 'hit', 'hurt' (Herz verloren), 'milestone'
    };
  }

  function start(s) {
    var keep = { sizes: s.sizes, rand: s.rand, level: s.level, hearts: s.hearts };
    var n = newState(keep);
    for (var k in n) s[k] = n[k];
    s.mode = 'running';
    s.speed = speedAt(0, s.level);
    s.nextGap = C.WORLD_W * 0.6;
  }

  function press(s) {
    if (s.mode === 'ready') { start(s); s.holding = true; jump(s); return; }
    if (s.mode === 'over') { if (s.overT >= C.OVER_LOCK) { start(s); s.holding = true; jump(s); } return; }
    if (s.mode === 'paused') { s.mode = 'countdown'; s.countdown = C.COUNTDOWN; return; }
    if (s.mode !== 'running') return;
    s.holding = true;
    jump(s);
  }

  function release(s) {
    s.holding = false;
    if (!s.grounded && s.vy > C.JUMP_CUT) s.vy = C.JUMP_CUT;
  }

  function jump(s) {
    if (!s.grounded) return;
    s.grounded = false;
    s.vy = C.JUMP_V;
    s.events.push('jump');
  }

  function pause(s) {
    if (s.mode === 'running' || s.mode === 'countdown') { s.mode = 'paused'; s.holding = false; }
  }

  function gapMin(t, level) { return curve(lv(level).gapMin, t); }
  function gapRand(t, level) { return curve(lv(level).gapRand, t); }
  function patternChance(t, level) {
    var pts = lv(level).pattern;
    return t < pts[0][0] ? 0 : curve(pts, t);
  }

  // Kombinationen: doppel/dreier = niedrige Hindernisse dicht hintereinander (nur ein hoher Sprung kommt drüber),
  // biene-stumpf = erst unter der Biene durch, dann sofort hoch springen,
  // zweisprung = zwei hohe kurz hintereinander: landen und sofort wieder springen (Wunsch 13.12.2026)
  function choosePattern(s) {
    var L = lv(s.level), t = s.t, r = s.rand();
    if (t < L.onlyLowUntil) return [['low', 0]];
    if (s.rand() < patternChance(t, s.level)) {
      var list = [];
      for (var k in L.combos) if (t >= L.combos[k]) list.push(k);
      if (list.length) {
        var p = list[Math.floor(s.rand() * list.length)];
        if (p === 'doppel') return [['low', 0], ['low', C.PAIR_GAP]];
        if (p === 'dreier') return [['low', 0], ['low', C.PAIR_GAP], ['low', C.PAIR_GAP]];
        if (p === 'zweisprung') return [['high', 0], ['high', Math.round(s.speed * C.TWIN_GAP)]];
        return [['fly', 0], ['high', Math.round(s.speed * 0.55)]];
      }
    }
    if (t >= L.flyFrom && r < L.flyShare) return [['fly', 0]];
    return [[r < 0.6 ? 'low' : 'high', 0]];
  }

  function spawn(s) {
    var parts = choosePattern(s);
    var x = C.WORLD_W + 4;
    for (var i = 0; i < parts.length; i++) {
      var kind = parts[i][0], size = s.sizes[kind];
      if (i > 0) x += parts[i][1];
      s.obstacles.push({
        kind: kind, x: x, w: size[0], h: size[1],
        y: kind === 'fly' ? C.FLY_BOTTOM : 0, age: 0
      });
      // bei Doppel und Dreier rücken breite niedrige Hindernisse zusammen: Der Abstand PAIR_GAP gilt zwischen
      // den Trefferzonen (siehe LOW_HIT_W), sonst zählte der gekürzte Rand als zusätzliche Strecke
      x += size[0] - (kind === 'low' && i < parts.length - 1 ? lowTrim(size[0], lv(s.level).inset, size[1]) * 2 : 0);
    }
    s.sinceSpawn = 0;
    var rr = s.rand();
    if (lv(s.level).capLong) {
      // Lange Lücken begrenzen: Zufall bleibt, aber nach zwei langen Abständen (obere Hälfte) folgt ein kurzer
      if (s.longRun >= 2) { rr = rr * 0.3; s.longRun = 0; }
      else if (rr > 0.5) s.longRun++; else s.longRun = 0;
    }
    s.nextGap = s.speed * (gapMin(s.t, s.level) + rr * gapRand(s.t, s.level)) + (x - C.WORLD_W - 4);
  }

  function step(s, dt) {
    s.events.length = 0;
    if (s.mode === 'over') {
      s.overT += dt;
      if (!s.grounded) { // nach einem Treffer in der Luft fällt Ulli zu Boden
        s.vy = Math.min(s.vy, 0) - C.GRAVITY * dt;
        s.y += s.vy * dt;
        if (s.y <= 0) { s.y = 0; s.vy = 0; s.grounded = true; }
      }
      return;
    }
    if (s.mode === 'countdown') {
      s.countdown -= dt;
      if (s.countdown <= 0) s.mode = 'running';
      return;
    }
    if (s.mode !== 'running') return;

    s.t += dt;
    s.speed = speedAt(s.t, s.level);
    var dx = s.speed * dt;
    s.dist += dx;
    var oldScore = s.score;
    s.score = Math.floor(s.dist / C.SCORE_DIV);
    if (Math.floor(s.score / 100) > Math.floor(oldScore / 100)) s.events.push('milestone');

    // Sprung
    if (!s.grounded) {
      s.vy -= C.GRAVITY * dt;
      s.y += s.vy * dt;
      if (s.y <= 0) { s.y = 0; s.vy = 0; s.grounded = true; }
    }

    // Hindernisse
    s.sinceSpawn += dx;
    if (s.sinceSpawn >= s.nextGap) spawn(s);
    var me = ulliBox(s);
    if (s.invuln > 0) s.invuln = Math.max(0, s.invuln - dt);
    for (var i = s.obstacles.length - 1; i >= 0; i--) {
      var o = s.obstacles[i];
      o.age += dt;
      o.x -= dx + (o.kind === 'fly' ? C.FLY_EXTRA * dt : 0);
      if (o.x + o.w < -4) { s.obstacles.splice(i, 1); continue; }
      if (s.invuln <= 0 && overlap(me, obstacleBox(o, s.level))) {
        if (s.lives > 1) { s.lives--; s.invuln = C.HURT_TIME; s.events.push('hurt'); continue; }   // ein Herz weniger, weiter geht's
        s.lives = 0;
        s.mode = 'over';
        s.overT = 0;
        s.holding = false;
        s.hitKind = o.kind;
        s.events.push('hit');
        return;
      }
    }
  }

  var api = {
    C: C, WORLDS: WORLDS, worldFor: worldFor, daysUntilNextWorld: daysUntilNextWorld, easterSunday: easterSunday,
    maxJumpHeight: maxJumpHeight, gapMin: gapMin, patternChance: patternChance, minJumpHeight: minJumpHeight, speedAt: speedAt,
    overlap: overlap, ulliBox: ulliBox, obstacleBox: obstacleBox, lowTrim: lowTrim,
    LEVELS: LEVELS, LEVEL_ORDER: LEVEL_ORDER, DEFAULT_LEVEL: DEFAULT_LEVEL, curve: curve,
    newState: newState, start: start, press: press, release: release, pause: pause, step: step
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.UlliGame = api;
})(this);
