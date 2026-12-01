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
    GRAVITY: 1250,
    JUMP_V: 365,         // Sprung bei gehaltenem Finger: ca. 53 px hoch
    JUMP_CUT: 190,       // früh loslassen: Aufstieg wird auf diese Geschwindigkeit gebremst (ca. 14 px)
    SPEED_START: 95,
    SPEED_MAX: 290,
    SPEED_ACCEL: 2.3,    // px/s pro Sekunde → Höchsttempo nach ca. 85 s
    FLY_EXTRA: 25,       // fliegende Hindernisse sind etwas schneller als der Boden
    FLY_BOTTOM: 46,      // Unterkante der Biene über dem Boden (Ulli ist 38 px hoch: drunter durchlaufen geht)
    SCORE_DIV: 8,        // Punkte = Strecke / 8
    GAP_MIN: 0.75,       // Mindestabstand zwischen Hindernissen in Sekunden Laufzeit
    GAP_RAND: 0.9,
    ONLY_LOW_UNTIL: 6,   // die ersten Sekunden nur niedrige Hindernisse
    FLY_FROM: 12,        // Bienen erst ab Sekunde 12
    OVER_LOCK: 1.0,      // so lange nach dem Treffer wird Tippen ignoriert
    COUNTDOWN: 1.5       // Countdown nach der Pause
  };

  // ---------- Welten nach Kalender (gleiche Regeln wie im Poker-Spiel) ----------
  // Winter 27.12.–14.03. · Frühling 15.03.–31.05. · Sommer 01.06.–31.08. · Herbst 01.09.–30.11.
  // Halloween 15.10.–31.10. · Weihnachten 01.12.–26.12. · Ostern Palmsonntag bis Ostermontag
  var WORLDS = ['fruehling', 'ostern', 'sommer', 'herbst', 'halloween', 'winter', 'weihnachten'];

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
    if (today >= palm && today <= easterMonday) return 'ostern';
    if (md >= 1015 && md <= 1031) return 'halloween';
    if (md >= 1201 && md <= 1226) return 'weihnachten';
    if (md >= 1227 || md <= 314) return 'winter';
    if (md <= 531) return 'fruehling';
    if (md <= 831) return 'sommer';
    return 'herbst';
  }

  // ---------- Physik ----------
  function maxJumpHeight() { return C.JUMP_V * C.JUMP_V / (2 * C.GRAVITY); }
  function minJumpHeight() { return C.JUMP_CUT * C.JUMP_CUT / (2 * C.GRAVITY); }
  function speedAt(t) { return Math.min(C.SPEED_MAX, C.SPEED_START + C.SPEED_ACCEL * t); }

  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // Koordinaten: y = Höhe über dem Boden (nach oben positiv). Rechtecke: x, y (Unterkante), w, h.
  function ulliBox(s) {
    return { x: C.ULLI_X + C.HIT.x, y: s.y + (C.ULLI_H - C.HIT.y - C.HIT.h), w: C.HIT.w, h: C.HIT.h };
  }
  function obstacleBox(o) {
    return { x: o.x + 2, y: o.y, w: o.w - 4, h: o.h - 2 };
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
      speed: C.SPEED_START,
      y: 0, vy: 0, grounded: true, holding: false,
      obstacles: [],
      sinceSpawn: 0, nextGap: 0,
      overT: 0, countdown: 0,
      score: 0,
      events: []               // für Ton und Grafik: 'jump', 'hit', 'milestone'
    };
  }

  function start(s) {
    var keep = { sizes: s.sizes, rand: s.rand };
    var n = newState(keep);
    for (var k in n) s[k] = n[k];
    s.mode = 'running';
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

  function chooseKind(s) {
    if (s.t < C.ONLY_LOW_UNTIL) return 'low';
    var r = s.rand();
    if (s.t >= C.FLY_FROM && r < 0.2) return 'fly';
    return r < 0.6 ? 'low' : 'high';
  }

  function spawn(s) {
    var kind = chooseKind(s);
    var size = s.sizes[kind];
    s.obstacles.push({
      kind: kind, x: C.WORLD_W + 4, w: size[0], h: size[1],
      y: kind === 'fly' ? C.FLY_BOTTOM : 0, age: 0
    });
    s.sinceSpawn = 0;
    s.nextGap = s.speed * (C.GAP_MIN + s.rand() * C.GAP_RAND) + size[0];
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
    s.speed = speedAt(s.t);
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
    for (var i = s.obstacles.length - 1; i >= 0; i--) {
      var o = s.obstacles[i];
      o.age += dt;
      o.x -= dx + (o.kind === 'fly' ? C.FLY_EXTRA * dt : 0);
      if (o.x + o.w < -4) { s.obstacles.splice(i, 1); continue; }
      if (overlap(me, obstacleBox(o))) {
        s.mode = 'over';
        s.overT = 0;
        s.holding = false;
        s.events.push('hit');
        return;
      }
    }
  }

  var api = {
    C: C, WORLDS: WORLDS, worldFor: worldFor, easterSunday: easterSunday,
    maxJumpHeight: maxJumpHeight, minJumpHeight: minJumpHeight, speedAt: speedAt,
    overlap: overlap, ulliBox: ulliBox, obstacleBox: obstacleBox,
    newState: newState, start: start, press: press, release: release, pause: pause, step: step
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.UlliGame = api;
})(this);
