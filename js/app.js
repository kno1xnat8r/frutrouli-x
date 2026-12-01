/*
 * Darstellung, Eingabe, Ton, Speichern. Die Spiellogik steckt in game.js.
 */
(function () {
  'use strict';

  var VERSION = '0.7';
  // DEV = Testversion: Auf dem Startbildschirm lässt sich jede Welt auswählen.
  // In der Endversion wird DEV auf false gesetzt und der Schalter verschwindet.
  var DEV = true;

  var G = window.UlliGame, S = window.UlliSprites, C = G.C;
  var params = new URLSearchParams(location.search);
  var DEBUG = params.get('debug') === '1';

  // ---------- Speicher (fehlertolerant, z. B. im privaten Modus) ----------
  function load(key, def) { try { var v = localStorage.getItem(key); return v === null ? def : JSON.parse(v); } catch (e) { return def; } }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* egal */ } }

  // Stufe und Highscore je Stufe (der alte gemeinsame Highscore aus 0.1–0.3 gehört zu Joggen)
  var level = load('ulli.stufe', G.DEFAULT_LEVEL);
  if (!G.LEVELS[level]) level = G.DEFAULT_LEVEL;
  function hiFor(l) { return load('ulli.hi.' + l, l === 'joggen' ? load('ulli.hi', 0) : 0); }
  var hi = hiFor(level);
  var muted = load('ulli.mute', false);
  var worldPick = DEV ? (params.get('welt') || load('ulli.welt', 'auto')) : 'auto';
  if (worldPick !== 'auto' && G.WORLDS.indexOf(worldPick) < 0) worldPick = 'auto';

  // ---------- Grafiken aus Text erzeugen ----------
  function makeSprite(rows) {
    var h = rows.length, w = rows[0].length;
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d');
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var ch = rows[j][i];
      if (ch !== '.' && S.PALETTE[ch]) { x.fillStyle = S.PALETTE[ch]; x.fillRect(i, j, 1, 1); }
    }
    return c;
  }
  function rotate(rows) { // 90° im Uhrzeigersinn (Hantel liegt nach dem Fallen)
    var out = [];
    for (var i = 0; i < rows[0].length; i++) {
      var r = '';
      for (var j = rows.length - 1; j >= 0; j--) r += rows[j][i];
      out.push(r);
    }
    return out;
  }
  var SPR = {
    run1: makeSprite(S.ULLI.run1), run2: makeSprite(S.ULLI.run2),
    jump: makeSprite(S.ULLI.jump), hit: makeSprite(S.ULLI.hit),
    dumb: makeSprite(S.DUMBBELL), dumbFlat: makeSprite(rotate(S.DUMBBELL)),
    low: makeSprite(S.OBSTACLES.low[0]), high: makeSprite(S.OBSTACLES.high[0]),
    fly: S.OBSTACLES.fly.map(makeSprite)
  };
  var sizes = {
    low: [SPR.low.width, SPR.low.height],
    high: [SPR.high.width, SPR.high.height],
    fly: [SPR.fly[0].width, SPR.fly[0].height]
  };

  // ---------- Welten (Platzhalter, bis die ChatGPT-Hintergründe da sind) ----------
  var WORLD_LOOK = {
    fruehling:   { name: 'FRUEHLING',   sky: ['#cdeaf6', '#b6e0f4', '#9fd3f0'], far: '#a9d394', near: '#86bf72', grass: '#5aa04a', dirt: '#8a5a2b', dirt2: '#74491f', fx: 'petals', fxCol: ['#ffb6d0', '#ffffff'] , walk: '#bdb8b0', joint: '#a19c94', road: '#5c5a62', mark: '#e8e4dc', night: 0 , tree: { kind: 'leaf', c: ['#ffd6e8', '#f4a6c6', '#6aa84f'] } },
    ostern:      { name: 'OSTERN',      sky: ['#f4f8ff', '#dcefff', '#c9e6ff'], far: '#c4e6ae', near: '#a6d890', grass: '#72c25c', dirt: '#9a6a3a', dirt2: '#84592e', fx: 'petals', fxCol: ['#fff2a0', '#ffd0f0'] , walk: '#c4bfb6', joint: '#a8a39a', road: '#62606a', mark: '#ece8e0', night: 0 , tree: { kind: 'leaf', c: ['#fff0f6', '#f8c8dc', '#6aa84f'] } },
    sommer:      { name: 'SOMMER',      sky: ['#a4daf8', '#7fc8f4', '#5fb8f0'], far: '#3a8fd0', near: '#ecd590', grass: '#f0d890', dirt: '#d8b868', dirt2: '#c8a656', fx: 'sun', fxCol: ['#fff4b0'] , walk: '#cfc9bd', joint: '#b3ada1', road: '#5e5c64', mark: '#f0ece2', night: 0 , tree: { kind: 'leaf', c: ['#8fd45a', '#5aa83c', '#2f6e2c'] } },
    herbst:      { name: 'HERBST',      sky: ['#f9e2c0', '#f6d4a4', '#f2c48a'], far: '#d08848', near: '#b06a34', grass: '#9a6a2a', dirt: '#6e4420', dirt2: '#5a3618', fx: 'leaves', fxCol: ['#d8642a', '#e8a030', '#b84020'] , walk: '#b5aea2', joint: '#978f83', road: '#57545c', mark: '#e0dacf', night: 0, litter: ['#d8642a', '#e8a030', '#b84020'] , tree: { kind: 'leaf', c: ['#f4b040', '#e0702a', '#a8401c'] } },
    halloween:   { name: 'HALLOWEEN',   sky: ['#4a2e5a', '#3a2450', '#2a1a40'], far: '#2c1e44', near: '#1e1430', grass: '#4a3a5e', dirt: '#2a1e38', dirt2: '#22182e', fx: 'moon', fxCol: ['#fff0b8'] , walk: '#6a6478', joint: '#544e62', road: '#2e2a38', mark: '#8a8498', night: 0.5 , tree: { kind: 'bare', c: ['#2a2030'] } },
    winter:      { name: 'WINTER',      sky: ['#d0deec', '#bccfe2', '#a8c0d8'], far: '#c4d4e6', near: '#b0c4da', grass: '#dde7f1', dirt: '#9fb2c8', dirt2: '#8ea2ba', fx: 'snow', fxCol: ['#ffffff'] , walk: '#dde7f1', joint: '#c4d0de', road: '#8e98a8', mark: '#eef3f8', night: 0.15 , tree: { kind: 'bare', c: ['#5a4030'], snow: '#eef3f8' } },
    weihnachten: { name: 'WEIHNACHTEN', sky: ['#2e436a', '#24365a', '#1c2a4a'], far: '#3a5078', near: '#c8d6e6', grass: '#dde7f1', dirt: '#9fb2c8', dirt2: '#8ea2ba', fx: 'snow', fxCol: ['#ffffff'] , walk: '#dde7f1', joint: '#c4d0de', road: '#6e7888', mark: '#eef3f8', night: 0.45 , tree: { kind: 'bare', c: ['#4a3428'], snow: '#eef3f8' } }
  };
  // ---------- Häuser (Reihenfolge wie hochgeladen) ----------
  var HOUSE_COUNT = 11, HOUSE_PARALLAX = 0.7;
  // Lücken zwischen den Häusern (nach Haus 1, 2, …) und was darin steht:
  // B = großer Baum, b = kleiner Baum, h = Busch, L = Laterne
  var GAPS = [
    [38, 'LB'], [26, 'h'], [44, 'bB'], [30, 'Lb'], [24, 'h'], [40, 'BL'],
    [28, 'b'], [46, 'BhL'], [26, 'h'], [36, 'Lb'], [42, 'BbL']
  ];
  var START_HOUSE = 6;          // dieses Haus steht beim Start hinter Ulli
  var houses = [], streetW = 0, startOffset = 0, housesReady = false;
  (function loadHouses() {
    var left = HOUSE_COUNT;
    for (var i = 1; i <= HOUSE_COUNT; i++) {
      var img = new Image();
      img.onload = img.onerror = function () { if (--left === 0) layoutHouses(); };
      img.src = 'img/haeuser/sommer/' + (i < 10 ? '0' : '') + i + '.png';
      houses.push({ img: img, x: 0 });
    }
  })();
  var props = [];
  function layoutHouses() {
    var x = 0;
    props = [];
    houses.forEach(function (h, i) {
      h.x = x;
      var w = h.img.naturalWidth || 0;
      if (i + 1 === START_HOUSE) startOffset = h.x - Math.round((C.WORLD_W - w) / 2);
      x += w;
      var gap = GAPS[i % GAPS.length], items = gap[1].split('');
      // Gegenstände gleichmäßig in der Lücke verteilen
      items.forEach(function (k, n) {
        var cx = x + Math.round(gap[0] * (n + 1) / (items.length + 1));
        props.push({ kind: k, cx: cx });
      });
      x += gap[0];
    });
    streetW = x;
    housesReady = streetW > 0;
  }

  // ---------- Bäume, Büsche, Laternen (im Code gezeichnet, je Welt anders) ----------
  function hash(n) { var t = Math.sin(n * 127.1) * 43758.5453; return t - Math.floor(t); }
  function makeTree(st, big) {
    var W = big ? 30 : 22, H = big ? 50 : 38, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d'), mid = Math.floor(W / 2), trunkTop = Math.round(H * 0.55);
    // Stamm
    x.fillStyle = '#141018'; x.fillRect(mid - 3, trunkTop, 6, H - trunkTop);
    x.fillStyle = st.kind === 'bare' ? st.c[0] : '#7a4e2a'; x.fillRect(mid - 2, trunkTop, 4, H - trunkTop);
    if (st.kind !== 'bare') { x.fillStyle = '#5a3818'; x.fillRect(mid + 1, trunkTop, 1, H - trunkTop); }
    if (st.kind === 'bare') {
      // kahle Äste, darauf ggf. Schnee
      var r = W / 30, branches = [[mid, trunkTop, mid, 3], [mid, trunkTop - 6 * r, 4 * r, 10 * r], [mid, trunkTop - 4 * r, W - 4 * r, 9 * r],
        [mid, trunkTop - 12 * r, 7 * r, 4 * r], [mid, trunkTop - 14 * r, W - 7 * r, 3 * r], [mid, trunkTop + 2, 3 * r, trunkTop - 8 * r], [mid, trunkTop, W - 3 * r, trunkTop - 6 * r]];
      branches.forEach(function (b) {
        var steps = Math.max(Math.abs(b[2] - b[0]), Math.abs(b[3] - b[1]));
        for (var i = 0; i <= steps; i++) {
          var px = Math.round(b[0] + (b[2] - b[0]) * i / steps), py = Math.round(b[1] + (b[3] - b[1]) * i / steps);
          x.fillStyle = st.c[0]; x.fillRect(px, py, i < steps * 0.4 ? 2 : 1, 1);
          if (st.snow && i % 2 === 0) { x.fillStyle = st.snow; x.fillRect(px, py - 1, 1, 1); }
        }
      });
      return c;
    }
    // Krone aus überlappenden Kreisen, Licht von links oben
    var k = W / 30, circles = [[15, 8, 7], [9, 12, 6], [21, 12, 6], [6, 19, 6], [24, 19, 6], [15, 16, 8], [10, 24, 6], [20, 24, 6], [15, 26, 5]].map(function (q) { return [q[0] * k, q[1] * k, q[2] * k]; });
    var inside = [];
    for (var yy = 0; yy < H; yy++) for (var xx = 0; xx < W; xx++) {
      var best = null;
      circles.forEach(function (q) { var d = Math.hypot(xx + 0.5 - q[0], yy + 0.5 - q[1]); if (d <= q[2] && (!best || d - q[2] < best.d)) best = { d: d - q[2], q: q }; });
      if (best) inside.push([xx, yy, best.q]);
    }
    var mask = {}; inside.forEach(function (p) { mask[p[0] + ',' + p[1]] = 1; });
    // Umriss
    x.fillStyle = '#141018';
    inside.forEach(function (p) {
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var nx = p[0] + d[0], ny = p[1] + d[1];
        if (!mask[nx + ',' + ny]) x.fillRect(nx, ny, 1, 1);
      });
    });
    inside.forEach(function (p) {
      var q = p[2], l = (p[0] - q[0]) + (p[1] - q[1]), n = hash(p[0] * 31 + p[1] * 17);
      var col = l < -q[2] * 0.35 ? st.c[0] : l > q[2] * 0.45 ? st.c[2] : st.c[1];
      if (n > 0.93) col = st.c[0]; else if (n < 0.06) col = st.c[2];
      x.fillStyle = col; x.fillRect(p[0], p[1], 1, 1);
    });
    return c;
  }
  function makeBush(st) {
    var W = 18, H = 11, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');
    var cols = st.kind === 'bare' ? ['#4e5a4a', '#3e4a3c', '#2e382c'] : st.c;
    if (st.kind === 'leaf' && st.c[0] === '#ffd6e8') cols = ['#8fd45a', '#5aa83c', '#2f6e2c']; // Büsche blühen nicht
    for (var yy = 0; yy < H; yy++) for (var xx = 0; xx < W; xx++) {
      var d1 = Math.hypot(xx - 5, yy - 6) < 5.5, d2 = Math.hypot(xx - 12, yy - 5.5) < 6, base = yy >= 6 && xx >= 1 && xx <= W - 2;
      if (!(d1 || d2 || base)) continue;
      var edge = yy === 0 || xx === 0 || xx === W - 1 || yy === H - 1 || !(Math.hypot(xx - 5, yy - 7) < 4.5 || Math.hypot(xx - 12, yy - 6.5) < 5 || (yy >= 7 && xx >= 2 && xx <= W - 3 && yy < H - 1));
      x.fillStyle = edge ? '#141018' : (xx + yy < 9 ? cols[0] : xx > 12 ? cols[2] : cols[1]);
      x.fillRect(xx, yy, 1, 1);
    }
    if (st.snow) { x.fillStyle = st.snow; x.fillRect(3, 1, 5, 1); x.fillRect(9, 0, 6, 1); }
    return c;
  }
  function makeLamp(night) {
    var W = 9, H = 46, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');
    x.fillStyle = '#141018'; x.fillRect(3, 6, 3, H - 6); x.fillRect(1, 0, 7, 7); x.fillRect(2, H - 3, 5, 3);
    x.fillStyle = '#4a4852'; x.fillRect(4, 7, 1, H - 8);
    x.fillStyle = night ? '#fff2a8' : '#e8e0c8'; x.fillRect(2, 2, 5, 4);
    x.fillStyle = '#2c2834'; x.fillRect(2, 1, 5, 1);
    return c;
  }
  var propCache = {}, lampsLit = [];
  function propSprites(w) {
    if (!propCache[w]) {
      var L = WORLD_LOOK[w];
      propCache[w] = { B: makeTree(L.tree, true), b: makeTree(L.tree, false), h: makeBush(L.tree), L: makeLamp(L.night >= 0.4) };
    }
    return propCache[w];
  }

  function currentWorld() { return worldPick === 'auto' ? G.worldFor(new Date()) : worldPick; }

  // Hügel-Ebene als nahtlose Kachel (Breite 432 = 2 × Bildschirm, Sinus-Perioden teilen 432)
  var TILE = 432;
  function hillLayer(color, base, amp, seed) {
    var c = document.createElement('canvas'); c.width = TILE; c.height = 120;
    var x = c.getContext('2d'); x.fillStyle = color;
    for (var i = 0; i < TILE; i++) {
      var a = 2 * Math.PI * i / TILE;
      var h = base + amp * (0.55 * Math.sin(2 * a + seed) + 0.3 * Math.sin(5 * a + seed * 2) + 0.15 * Math.sin(11 * a + seed * 3));
      h = Math.round(h / 2) * 2; // Stufen für den Pixel-Look
      x.fillRect(i, 120 - h, 1, h);
    }
    return c;
  }
  var layers = {};
  function worldLayers(w) {
    if (!layers[w]) {
      var L = WORLD_LOOK[w];
      layers[w] = { far: hillLayer(L.far, 46, 16, 1.3), near: hillLayer(L.near, 24, 10, 4.1) };
    }
    return layers[w];
  }

  // ---------- Pixel-Schrift 3×5 ----------
  var FONT = {
    'A': '010101111101101', 'B': '110101110101110', 'C': '011100100100011', 'D': '110101101101110',
    'E': '111100110100111', 'F': '111100110100100', 'G': '011100101101011', 'H': '101101111101101',
    'I': '111010010010111', 'J': '001001001101010', 'K': '101101110101101', 'L': '100100100100111',
    'M': '101111111101101', 'N': '110101101101101', 'O': '010101101101010', 'P': '110101110100100',
    'Q': '010101101110011', 'R': '110101110101101', 'S': '011100010001110', 'T': '111010010010010',
    'U': '101101101101111', 'V': '101101101101010', 'W': '101101111111101', 'X': '101101010101101',
    'Y': '101101010010010', 'Z': '111001010100111',
    '0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110',
    '4': '101101111001001', '5': '111100110001110', '6': '011100111101111', '7': '111001010010010',
    '8': '111101111101111', '9': '111101111001110',
    '!': '010010010000010', ':': '000010000010000', '-': '000000111000000', '.': '000000000000010', ' ': '000000000000000'
  };
  // Schatten: 1 Pixel versetzt; dafür 1 Pixel mehr Buchstabenabstand.
  function adv(sc, shadow) { return 4 * sc + (shadow ? 1 : 0); }
  function textWidth(str, sc, shadow) { return str.length * adv(sc, shadow) - adv(sc, shadow) + 3 * sc; }
  function drawText(ctx, str, x, y, sc, col, shadow, spacing) {
    str = String(str).toUpperCase();
    var a = spacing || adv(sc, shadow);
    if (shadow) drawText(ctx, str, x + 1, y + 1, sc, shadow, null, a);
    ctx.fillStyle = col;
    for (var n = 0; n < str.length; n++) {
      var g = FONT[str[n]] || FONT[' '];
      for (var k = 0; k < 15; k++) if (g[k] === '1') ctx.fillRect(x + n * a + (k % 3) * sc, y + Math.floor(k / 3) * sc, sc, sc);
    }
  }
  function drawTextC(ctx, str, cy, sc, col, shadow) {
    drawText(ctx, str, Math.round((C.WORLD_W - textWidth(String(str), sc, shadow)) / 2), cy, sc, col, shadow);
  }

  // ---------- Ton (8-bit, erzeugt mit Web Audio) ----------
  var audio = null;
  function ensureAudio() {
    if (audio) { if (audio.state === 'suspended') audio.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio = new AC();
  }
  function tone(type, f0, f1, dur, vol, delay) {
    if (!audio || muted) return;
    var t = audio.currentTime + (delay || 0);
    var o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, delay) {
    if (!audio || muted) return;
    var t = audio.currentTime + (delay || 0);
    var len = Math.floor(audio.sampleRate * dur), buf = audio.createBuffer(1, len, audio.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = audio.createBufferSource(), g = audio.createGain();
    src.buffer = buf; g.gain.value = vol; src.connect(g); g.connect(audio.destination); src.start(t);
  }
  var SFX = {
    jump: function () { tone('square', 280, 620, 0.12, 0.08); },
    hit: function () { noise(0.18, 0.25); tone('square', 220, 55, 0.35, 0.1); },
    clank: function () { tone('triangle', 900, 700, 0.08, 0.15); noise(0.05, 0.12); },
    milestone: function () { tone('square', 660, 660, 0.07, 0.06); tone('square', 990, 990, 0.1, 0.06, 0.08); },
    click: function () { tone('square', 500, 500, 0.04, 0.05); }
  };

  // ---------- Canvas und Skalierung ----------
  var canvas = document.getElementById('screen');
  var ctx = canvas.getContext('2d');
  var buf = document.createElement('canvas');
  var bctx = buf.getContext('2d');
  // Zwischenstufe: erst ganzzahlig hochskalieren (scharfe, gleich große Pixel),
  // dann den kleinen Rest weich auf die Bildschirmbreite strecken.
  var up = document.createElement('canvas');
  var uctx = up.getContext('2d');
  var K = 1;
  var VIEW_H = 400, GROUND = 300, safeTop = 0;

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    var cw = window.innerWidth, ch = window.innerHeight;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
    var scale = cw / C.WORLD_W;
    VIEW_H = Math.ceil(ch / scale);
    buf.width = C.WORLD_W; buf.height = VIEW_H;
    GROUND = Math.round(VIEW_H * 0.72);
    var probe = document.getElementById('safe');
    safeTop = Math.ceil((probe ? probe.offsetHeight : 0) / scale);
    K = Math.max(1, Math.floor(canvas.width / C.WORLD_W));
    up.width = C.WORLD_W * K; up.height = VIEW_H * K;
    uctx.imageSmoothingEnabled = false;
    ctx.imageSmoothingEnabled = true;
    bctx.imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', resize);

  // ---------- Zustand ----------
  var state = G.newState({ sizes: sizes, level: level });
  var scrollX = 0;        // für Hintergrund-Parallax
  var particles = [];
  var dumbbell = null;    // fallende Hantel nach dem Treffer
  var newRecord = false;

  function onEvents() {
    for (var i = 0; i < state.events.length; i++) {
      var e = state.events[i];
      if (e === 'jump') SFX.jump();
      if (e === 'milestone') SFX.milestone();
      if (e === 'hit') {
        SFX.hit();
        dumbbell = { x: C.ULLI_X + 1, y: state.y + 14, vx: -30, vy: 90, landed: false, bounces: 0 };
        if (state.score > hi) { hi = state.score; save('ulli.hi.' + state.level, hi); newRecord = true; } else newRecord = false;
        if (navigator.vibrate) { try { navigator.vibrate(60); } catch (err) { /* egal */ } }
      }
    }
  }

  function updateDumbbell(dt) {
    if (!dumbbell) return;
    var d = dumbbell;
    if (!d.landed) {
      d.vy -= C.GRAVITY * dt; d.y += d.vy * dt; d.x += d.vx * dt;
      if (d.y <= 0) {
        d.y = 0;
        if (d.bounces === 0) SFX.clank();
        if (d.bounces < 1) { d.vy = 120; d.bounces++; } else { d.landed = true; d.vy = 0; }
      }
    } else {
      d.vx *= Math.pow(0.02, dt); d.x += d.vx * dt;
    }
  }

  function updateParticles(dt, w) {
    var L = WORLD_LOOK[w], fx = L.fx;
    if (fx === 'snow' || fx === 'petals' || fx === 'leaves') {
      var rate = fx === 'snow' ? 30 : 8;
      if (Math.random() < rate * dt) particles.push({
        x: Math.random() * (C.WORLD_W + 60), y: -4, vy: fx === 'snow' ? 18 + Math.random() * 14 : 12 + Math.random() * 10,
        vx: -10 - Math.random() * 10, ph: Math.random() * 6, col: L.fxCol[Math.floor(Math.random() * L.fxCol.length)],
        s: fx === 'snow' ? (Math.random() < 0.3 ? 2 : 1) : 2
      });
    }
    var run = state.mode === 'running' ? state.speed * 0.3 : 0;
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.ph += dt * 2;
      p.x += (p.vx - run + Math.sin(p.ph) * 8) * dt; p.y += p.vy * dt;
      if (p.y > GROUND || p.x < -6) particles.splice(i, 1);
    }
  }

  // ---------- Zeichnen ----------
  function drawBackground(w) {
    var L = WORLD_LOOK[w], ly = worldLayers(w);
    // Himmel in drei flachen Bändern
    var bandH = Math.ceil(GROUND / 3);
    for (var i = 0; i < 3; i++) { bctx.fillStyle = L.sky[i]; bctx.fillRect(0, i * bandH, C.WORLD_W, bandH); }
    if (L.fx === 'sun') { bctx.fillStyle = L.fxCol[0]; bctx.fillRect(150, safeTop + 40, 18, 18); bctx.fillRect(148, safeTop + 42, 22, 14); bctx.fillRect(152, safeTop + 38, 14, 22); }
    if (L.fx === 'moon') { bctx.fillStyle = L.fxCol[0]; bctx.fillRect(152, safeTop + 40, 16, 16); bctx.fillRect(150, safeTop + 42, 20, 12); bctx.fillStyle = L.sky[0]; bctx.fillRect(160, safeTop + 38, 12, 14); }
    if (w === 'weihnachten') { bctx.fillStyle = '#fff6c8'; for (var s = 0; s < 18; s++) bctx.fillRect((s * 53) % C.WORLD_W, safeTop + 20 + (s * 37) % 120, 1, 1); }
    var top = GROUND - 8; // Oberkante Gehweg = Unterkante Häuser
    if (housesReady) {
      lampsLit.length = 0;
      var off = ((Math.floor(scrollX * HOUSE_PARALLAX) + startOffset) % streetW + streetW) % streetW;
      for (var rep2 = 0; rep2 < 2; rep2++) {
        for (var h = 0; h < houses.length; h++) {
          var hs = houses[h], hx = hs.x - off + rep2 * streetW;
          if (hx > C.WORLD_W || hx + hs.img.width < 0) continue;
          bctx.drawImage(hs.img, hx, top - hs.img.height);
        }
        var ps = propSprites(w);
        for (var n = 0; n < props.length; n++) {
          var pr = props[n], img = ps[pr.kind], px = pr.cx - off + rep2 * streetW - Math.floor(img.width / 2);
          if (px > C.WORLD_W || px + img.width < 0) continue;
          bctx.drawImage(img, px, top - img.height);
          if (pr.kind === 'L') lampsLit.push(px);
        }
      }
    } else {
      var fx = Math.floor(scrollX * 0.15) % TILE, nx = Math.floor(scrollX * 0.35) % TILE;
      bctx.drawImage(ly.far, -fx, GROUND - 120); bctx.drawImage(ly.far, TILE - fx, GROUND - 120);
      bctx.drawImage(ly.near, -nx, GROUND - 120); bctx.drawImage(ly.near, TILE - nx, GROUND - 120);
    }
    // Nacht: Häuser und Himmel abdunkeln (Platzhalter, bis es Nachtversionen gibt)
    if (L.night) { bctx.fillStyle = 'rgba(16, 18, 48, ' + L.night + ')'; bctx.fillRect(0, 0, C.WORLD_W, top); }
    if (L.night >= 0.4) { // Laternen leuchten über der Abdunkelung
      for (var li = 0; li < lampsLit.length; li++) {
        var lx0 = lampsLit[li], ly0 = top - 46;
        bctx.fillStyle = 'rgba(255, 236, 160, 0.16)'; bctx.fillRect(lx0 - 7, ly0 - 4, 23, 14); bctx.fillRect(lx0 - 3, ly0 - 7, 15, 20);
        bctx.fillStyle = '#fff2a8'; bctx.fillRect(lx0 + 2, ly0 + 2, 5, 4);
      }
    }

    // Gehweg mit Pflaster, Bordstein, Straße
    var gx = Math.floor(scrollX) % 16;
    bctx.fillStyle = L.walk; bctx.fillRect(0, top, C.WORLD_W, 20);
    bctx.fillStyle = L.joint;
    bctx.fillRect(0, top, C.WORLD_W, 1);
    bctx.fillRect(0, top + 10, C.WORLD_W, 1);
    for (var x = -gx; x < C.WORLD_W; x += 16) { bctx.fillRect(x, top + 1, 1, 9); bctx.fillRect(x + 8, top + 11, 1, 9); }
    if (L.litter) {
      for (var k = 0; k < 9; k++) {
        bctx.fillStyle = L.litter[k % L.litter.length];
        var lx = ((k * 37 - Math.floor(scrollX)) % 216 + 216) % 216;
        bctx.fillRect(lx, top + 3 + (k * 7) % 15, 2, 1);
      }
    }
    bctx.fillStyle = L.mark; bctx.fillRect(0, top + 20, C.WORLD_W, 2);   // Bordstein
    bctx.fillStyle = L.joint; bctx.fillRect(0, top + 22, C.WORLD_W, 2);
    bctx.fillStyle = L.road; bctx.fillRect(0, top + 24, C.WORLD_W, VIEW_H - top - 24);
    bctx.fillStyle = L.mark;
    var mx = Math.floor(scrollX) % 40;
    for (var x2 = -mx; x2 < C.WORLD_W; x2 += 40) bctx.fillRect(x2, top + 56, 20, 2); // Mittelstreifen
  }

  function drawUlli() {
    var spr, bob = 0;
    if (state.mode === 'over') spr = SPR.hit;
    else if (!state.grounded) spr = SPR.jump;
    else if (state.mode === 'ready') spr = SPR.run1;
    else {
      var f = Math.floor(state.dist / 14) % 2;
      spr = f ? SPR.run2 : SPR.run1; bob = f ? 1 : 0;
    }
    var top = GROUND - Math.round(state.y) - spr.height - bob;
    bctx.drawImage(spr, C.ULLI_X, top);
  }

  function drawObstacles(time) {
    for (var i = 0; i < state.obstacles.length; i++) {
      var o = state.obstacles[i], img;
      if (o.kind === 'fly') img = SPR.fly[Math.floor(o.age * 10) % 2];
      else img = SPR[o.kind];
      var bobY = o.kind === 'fly' ? Math.round(Math.sin(o.age * 8)) : 0;
      bctx.drawImage(img, Math.round(o.x), GROUND - o.y - o.h + bobY);
    }
  }

  function drawDumbbell() {
    if (!dumbbell) return;
    var img = dumbbell.landed || dumbbell.bounces > 0 ? SPR.dumbFlat : SPR.dumb;
    bctx.drawImage(img, Math.round(dumbbell.x), GROUND - Math.round(dumbbell.y) - img.height);
  }

  function drawDebug() {
    bctx.strokeStyle = '#ff0000'; bctx.lineWidth = 1;
    var b = G.ulliBox(state);
    bctx.strokeRect(b.x + 0.5, GROUND - b.y - b.h + 0.5, b.w - 1, b.h - 1);
    bctx.strokeStyle = '#0000ff';
    state.obstacles.forEach(function (o) { var q = G.obstacleBox(o); bctx.strokeRect(q.x + 0.5, GROUND - q.y - q.h + 0.5, q.w - 1, q.h - 1); });
    drawText(bctx, 'V ' + Math.round(state.speed), 4, VIEW_H - 10, 1, '#ffffff');
  }

  function drawHud(w) {
    var L = WORLD_LOOK[w];
    var dark = (w === 'halloween' || w === 'weihnachten');
    var col = dark ? '#ffffff' : '#141018';
    var y = safeTop + 6;
    drawText(bctx, String(state.score), 6, y, 2, col);
    drawText(bctx, 'HI ' + hi, 6, y + 14, 1, col);
    drawText(bctx, G.LEVELS[state.level].name, 6, y + 22, 1, col);

    var mid = Math.round(GROUND * 0.32);
    var light = '#ffd23c', ink = '#141018';
    var small = dark ? '#ffffff' : '#141018';
    if (state.mode === 'ready') {
      drawTextC(bctx, 'ULLI', mid - 10, 5, light, ink);
      drawTextC(bctx, 'TIPPEN ZUM STARTEN', mid + 28, 1, small);
      drawTextC(bctx, 'KURZ TIPPEN: KLEINER SPRUNG', mid + 42, 1, small);
      drawTextC(bctx, 'HALTEN: HOHER SPRUNG', mid + 50, 1, small);
      if (DEV) drawTextC(bctx, 'TEST ' + VERSION, VIEW_H - 12, 1, '#ffffff');
    } else if (state.mode === 'paused') {
      drawTextC(bctx, 'PAUSE', mid, 4, light, ink);
      drawTextC(bctx, 'TIPPEN ZUM WEITERSPIELEN', mid + 30, 1, small);
    } else if (state.mode === 'countdown') {
      drawTextC(bctx, String(Math.ceil(state.countdown / (C.COUNTDOWN / 3))), mid, 5, light, ink);
    } else if (state.mode === 'over') {
      drawTextC(bctx, 'AUTSCH!', mid - 6, 4, light, ink);
      drawTextC(bctx, state.score + ' PUNKTE', mid + 22, 2, light, ink);
      if (newRecord) drawTextC(bctx, 'NEUER REKORD!', mid + 40, 1, dark ? '#ffd23c' : '#b03010');
      if (state.overT >= C.OVER_LOCK) drawTextC(bctx, 'TIPPEN FUER NEUE RUNDE', mid + 52, 1, small);
    }
  }

  function render() {
    var w = currentWorld();
    drawBackground(w);
    drawObstacles();
    drawDumbbell();
    drawUlli();
    for (var i = 0; i < particles.length; i++) { var p = particles[i]; bctx.fillStyle = p.col; bctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
    if (DEBUG) drawDebug();
    drawHud(w);
    uctx.drawImage(buf, 0, 0, up.width, up.height);
    ctx.drawImage(up, 0, 0, up.width, up.height, 0, 0, canvas.width, up.height * canvas.width / up.width);
  }

  // ---------- Schleife mit festem Zeitschritt ----------
  var STEP = 1 / 120, acc = 0, last = 0;
  function frame(now) {
    var dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now; acc += dt;
    while (acc >= STEP) {
      G.step(state, STEP);
      onEvents();
      if (state.mode === 'running') scrollX += state.speed * STEP;
      if (state.mode === 'over') updateDumbbell(STEP);
      acc -= STEP;
    }
    updateParticles(dt, currentWorld());
    render();
    updateButtons();
    requestAnimationFrame(frame);
  }

  // ---------- Eingabe ----------
  function down(e) {
    if (e) e.preventDefault();
    ensureAudio();
    var before = state.mode;
    G.press(state);
    if (before !== 'running' && state.mode === 'running') { dumbbell = null; newRecord = false; }
    onEvents();
  }
  function up(e) { if (e) e.preventDefault(); G.release(state); }

  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('keydown', function (e) {
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'ArrowUp') down(e);
    if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
  });
  window.addEventListener('keyup', function (e) { if (e.code === 'Space' || e.code === 'ArrowUp') up(e); });

  document.addEventListener('visibilitychange', function () { if (document.hidden) G.pause(state); });
  window.addEventListener('pagehide', function () { G.pause(state); });

  // ---------- Knöpfe (lösen keinen Sprung aus) ----------
  var btnPause = document.getElementById('btn-pause');
  var btnSound = document.getElementById('btn-sound');
  var btnWorld = document.getElementById('btn-world');
  var btnLevel = document.getElementById('btn-level');

  function guard(btn, fn) {
    btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); ensureAudio(); fn(); });
    btn.addEventListener('click', function (e) { e.preventDefault(); });
  }
  function togglePause() {
    if (state.mode === 'running' || state.mode === 'countdown') G.pause(state);
    else if (state.mode === 'paused') { state.mode = 'countdown'; state.countdown = C.COUNTDOWN; }
  }
  guard(btnPause, function () { togglePause(); SFX.click(); });
  guard(btnSound, function () { muted = !muted; save('ulli.mute', muted); SFX.click(); updateButtons(true); });
  guard(btnLevel, function () {
    if (state.mode !== 'ready' && state.mode !== 'over') return;
    var order = G.LEVEL_ORDER;
    level = order[(order.indexOf(level) + 1) % order.length];
    save('ulli.stufe', level);
    state.level = level; hi = hiFor(level); newRecord = false;
    SFX.click(); updateButtons(true);
  });
  if (DEV) {
    guard(btnWorld, function () {
      var list = ['auto'].concat(G.WORLDS);
      worldPick = list[(list.indexOf(worldPick) + 1) % list.length];
      save('ulli.welt', worldPick); particles = []; SFX.click(); updateButtons(true);
    });
  }

  var lastUi = '';
  function updateButtons(force) {
    var key = state.mode + muted + worldPick + level;
    if (!force && key === lastUi) return;
    lastUi = key;
    btnPause.hidden = !(state.mode === 'running' || state.mode === 'countdown' || state.mode === 'paused');
    btnPause.classList.toggle('is-paused', state.mode === 'paused');
    btnPause.setAttribute('aria-label', state.mode === 'paused' ? 'Weiterspielen' : 'Pause');
    btnSound.classList.toggle('is-muted', muted);
    btnSound.setAttribute('aria-label', muted ? 'Ton an' : 'Ton aus');
    var menu = state.mode === 'ready' || state.mode === 'over';
    btnLevel.hidden = !menu;
    btnLevel.textContent = 'STUFE: ' + G.LEVELS[level].name;
    btnWorld.hidden = !(DEV && menu);
    btnWorld.textContent = 'WELT: ' + (worldPick === 'auto' ? 'AUTO (' + WORLD_LOOK[currentWorld()].name + ')' : WORLD_LOOK[worldPick].name);
  }

  // ---------- Start ----------
  resize();
  requestAnimationFrame(frame);

  // Update: Sobald eine neue Version installiert ist, lädt die Seite einmal neu –
  // aber nie mitten in einer Runde, sondern erst auf dem Start- oder Game-Over-Bildschirm.
  var updateReady = false;
  function reloadIfIdle() {
    if (!updateReady) return;
    if (state.mode === 'ready' || state.mode === 'over') location.reload();
    else setTimeout(reloadIfIdle, 1000);
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) { hadController = true; return; } // allererste Installation: nichts neu laden
      updateReady = true; reloadIfIdle();
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function (reg) { reg.update(); }).catch(function () { /* offline-Betrieb optional */ });
    });
  }
})();
