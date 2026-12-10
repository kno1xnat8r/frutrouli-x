/*
 * Darstellung, Eingabe, Ton, Speichern. Die Spiellogik steckt in game.js.
 */
(function () {
  'use strict';

  var VERSION = '2.63';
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
  // Am Geburtstag eigene Rekorde (der kleine Ulli), je Stufe getrennt
  function hiKey(l, w) { return 'ulli.hi.' + (w === 'geburtstag' ? 'geburtstag.' : '') + l; }
  function hiFor(l, w) { return load(hiKey(l, w), l === 'joggen' && w !== 'geburtstag' ? load('ulli.hi', 0) : 0); }
  var muted = load('ulli.mute', false);
  var worldPick = DEV ? (params.get('welt') || load('ulli.welt', 'auto')) : 'auto';
  if (worldPick !== 'auto' && G.WORLDS.indexOf(worldPick) < 0) worldPick = 'auto';
  var hiWorld = currentWorld(), hi = hiFor(level, hiWorld);   // Rekord passend zu Stufe und Welt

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
  var SPR_XMAS_ALL, SPR_ALL;
  var SPR_XMAS = {
    run1: makeSprite(S.ULLI_XMAS.run1), run2: makeSprite(S.ULLI_XMAS.run2),
    jump: makeSprite(S.ULLI_XMAS.jump), hit: makeSprite(S.ULLI_XMAS.hit)
  };
  var SPR = {
    run1: makeSprite(S.ULLI.run1), run2: makeSprite(S.ULLI.run2),
    jump: makeSprite(S.ULLI.jump), hit: makeSprite(S.ULLI.hit),
    dumb: makeSprite(S.DUMBBELL), dumbFlat: makeSprite(rotate(S.DUMBBELL)),
    boat1: makeSprite(S.ULLI_BOAT.row1), boat2: makeSprite(S.ULLI_BOAT.row2), boatHit: makeSprite(S.ULLI_BOAT.hit),
    paddle: makeSprite(S.PADDLE), paddleFlat: makeSprite(rotate(S.PADDLE)),
    keel: makeSprite(S.BOAT_KEEL), swimHead: makeSprite(S.HEAD_SWIM),
  };
  // der kleine Ulli (Geburtstag): eigene Bilder, hält nichts in der Hand
  var SPR_KID = { run1: makeSprite(S.KID.run1), run2: makeSprite(S.KID.run2), jump: makeSprite(S.KID.jump), hit: makeSprite(S.KID.hit), lie: makeSprite(S.KID.lie) };
  SPR_ALL = SPR; SPR_XMAS_ALL = {};
  for (var sk in SPR) SPR_XMAS_ALL[sk] = SPR_XMAS[sk] || SPR[sk];
  // Hindernisse je Welt (Grundsatz plus Ersatz aus WORLD_OBSTACLES)
  var obsCache = {};
  function obstaclesFor(w) {
    if (!obsCache[w]) {
      var o = {}, own = S.WORLD_OBSTACLES[w] || {};
      ['low', 'high', 'fly'].forEach(function (k) { o[k] = (own[k] || S.OBSTACLES[k]).map(makeSprite); });
      o.sizes = { low: [o.low[0].width, o.low[0].height], high: [o.high[0].width, o.high[0].height], fly: [o.fly[0].width, o.fly[0].height] };
      obsCache[w] = o;
    }
    return obsCache[w];
  }

  // ---------- Welten (Platzhalter, bis die ChatGPT-Hintergründe da sind) ----------
  var WORLD_LOOK = {
    fruehling:   { name: 'FRUEHLING',   sky: ['#cdeaf6', '#b6e0f4', '#9fd3f0'], far: '#a9d394', near: '#86bf72', grass: '#5aa04a', dirt: '#8a5a2b', dirt2: '#74491f', fx: 'petals', fxCol: ['#ffb6d0', '#ffffff'] , walk: '#bdb8b0', joint: '#a19c94', road: '#5c5a62', mark: '#e8e4dc', night: 0 , tree: { kind: 'leaf', c: ['#ffd6e8', '#f4a6c6', '#6aa84f'] } , lawn: ['#86c45e', '#669f48'] , set: 'fruehling' },
    ostern:      { name: 'OSTERN',      sky: ['#f4f8ff', '#dcefff', '#c9e6ff'], far: '#c4e6ae', near: '#a6d890', grass: '#72c25c', dirt: '#9a6a3a', dirt2: '#84592e', fx: 'petals', fxCol: ['#fff2a0', '#ffd0f0'] , walk: '#c4bfb6', joint: '#a8a39a', road: '#62606a', mark: '#ece8e0', night: 0 , tree: { kind: 'leaf', c: ['#fff0f6', '#f8c8dc', '#6aa84f'] } , lawn: ['#90cc66', '#6ea84e'] , set: 'fruehling' },
    sommer:      { name: 'SOMMER',      sky: ['#a4daf8', '#7fc8f4', '#5fb8f0'], far: '#3a8fd0', near: '#ecd590', grass: '#f0d890', dirt: '#d8b868', dirt2: '#c8a656', fx: 'sun', fxCol: ['#fff4b0'] , walk: '#cfc9bd', joint: '#b3ada1', road: '#5e5c64', mark: '#f0ece2', night: 0 , tree: { kind: 'leaf', c: ['#8fd45a', '#5aa83c', '#2f6e2c'] } , lawn: ['#7cb85a', '#5f9c44'] , set: 'sommer' },
    herbst:      { name: 'HERBST',      sky: ['#f9e2c0', '#f6d4a4', '#f2c48a'], far: '#d08848', near: '#b06a34', grass: '#9a6a2a', dirt: '#6e4420', dirt2: '#5a3618', fx: 'leaves', fxCol: ['#d8642a', '#e8a030', '#b84020'] , walk: '#b5aea2', joint: '#978f83', road: '#57545c', mark: '#e0dacf', night: 0, litter: ['#d8642a', '#e8a030', '#b84020'] , tree: { kind: 'leaf', c: ['#f4b040', '#e0702a', '#a8401c'] } , lawn: ['#a8a858', '#86803e'] , set: 'herbst' },
    // Hochwasser: Herbsthäuser im Regen, grauer Himmel, statt Rasen, Gehweg und Straße nur Wasser (water)
    hochwasser:  { name: 'HOCHWASSER',  sky: ['#f9e2c0', '#f6d4a4', '#f2c48a'], far: '#d08848', near: '#b06a34', grass: '#9a6a2a', dirt: '#6e4420', dirt2: '#5a3618', fx: 'rain', fxCol: ['#dce6ee'] , walk: '#b5aea2', joint: '#978f83', road: '#57545c', mark: '#e0dacf', night: 0 , tree: { kind: 'leaf', c: ['#f4b040', '#e0702a', '#a8401c'] } , lawn: ['#a8a858', '#86803e'] , set: 'herbst', water: true },
    halloween:   { name: 'HALLOWEEN',   sky: ['#4a2e5a', '#3a2450', '#2a1a40'], far: '#2c1e44', near: '#1e1430', grass: '#4a3a5e', dirt: '#2a1e38', dirt2: '#22182e', fx: 'moon', fxCol: ['#fff0b8'] , walk: '#6a6478', joint: '#544e62', road: '#2e2a38', mark: '#8a8498', night: 0.5 , tree: { kind: 'bare', c: ['#9a8aac'], thick: true }, lit: ['#ffb040', '#e07818'] , lawn: ['#3e4a3a', '#2e382c'] , set: 'halloween' },
    winter:      { name: 'WINTER',      sky: ['#d0deec', '#bccfe2', '#a8c0d8'], far: '#c4d4e6', near: '#b0c4da', grass: '#dde7f1', dirt: '#9fb2c8', dirt2: '#8ea2ba', fx: 'snow', fxCol: ['#ffffff'] , walk: '#dde7f1', joint: '#c4d0de', road: '#8e98a8', mark: '#eef3f8', night: 0.15 , tree: { kind: 'bare', c: ['#5a4030'], snow: '#eef3f8' }, set: 'winter' , lawn: ['#e6eef6', '#c8d4e2'] },
    weihnachten: { name: 'WEIHNACHTEN', sky: ['#2e436a', '#24365a', '#1c2a4a'], far: '#3a5078', near: '#c8d6e6', grass: '#dde7f1', dirt: '#9fb2c8', dirt2: '#8ea2ba', fx: 'snow', fxCol: ['#ffffff'] , walk: '#dde7f1', joint: '#c4d0de', road: '#6e7888', mark: '#eef3f8', night: 0.45 , tree: { kind: 'bare', c: ['#4a3428'], snow: '#eef3f8', lights: true }, set: 'weihnachten', lit: ['#ffe08a', '#f0b040'] , lawn: ['#e6eef6', '#c8d4e2'] },
    // Geburtstag: Lindenstraße, ein Dorf in den 60er Jahren, eigene Häuser (LIND) und Asphalt ohne Gehweg (lind)
    geburtstag:  { name: 'GEBURTSTAG',  sky: ['#b3f9fa', '#b3f9fa', '#b3f9fa'], far: '#a9d394', near: '#86bf72', grass: '#5aa04a', dirt: '#8a5a2b', dirt2: '#74491f', fx: 'none', fxCol: ['#ffffff'] , walk: '#bdb8b0', joint: '#a19c94', road: '#5c5a60', mark: '#e8e4dc', night: 0 , tree: { kind: 'leaf', c: ['#8fd45a', '#5aa83c', '#2f6e2c'] } , lawn: ['#6ea646', '#548234'] , set: 'sommer', lind: true, sepia: [0.5, 0.6], kid: true }
  };
  // ---------- Häuser ----------
  var HOUSE_PARALLAX = 0.7;
  // Die Straße in ihrer Reihenfolge. id = Dateiname in img/haeuser/<Version>/<id>.png und fester Name des
  // Hauses (die alten heißen 01 bis 11, neue nach ihrem Vorgänger, z. B. 08-02 = zweites neues Haus nach 08).
  // Besondere Stellen hängen am Namen, nicht an der Position, damit neue Häuser nichts verschieben.
  // gap = Lücke NACH dem Haus: [Breite, Gegenstände], Breite kleiner 0 = Häuser überlappen; vor = Lücke direkt VOR dem Haus, die zu ihm gehört
  // (bleibt vor dem Haus, auch wenn davor ein neues Haus eingefügt wird). Gegenstände:
  // B = großer Baum, b = kleiner Baum, h = Busch, L = Laterne,
  // M = Mülltonne, T = zwei Mülltonnen, Y = gelbe Tonne, R = drei Tonnen,
  // E = Einfahrt mit Garage, C = Einfahrt mit Auto (und gelber Tonne davor), Q = Garten mit Hütte hinter einer
  // Einfahrt mit SUV und gelber Tonne, Z = Gartenzwerg,
  // K = Katze auf den Mülltonnen, F = Fahrrad, P = Bushaltestelle,
  // W = drei Garagen nebeneinander mit Fahrspuren im Rasen und rotem Lieferwagen davor,
  // X = Treppe, die zwischen Bäumen einen Hang hinaufführt
  // sets = welche Versionen es als Bild gibt (fehlt die Angabe: alle); für fehlende nimmt das Spiel Sommer.
  var STREET = [
    { id: '01', gap: [70, 'BhT'] }, { id: '01-01', gap: [60, 'bhL'] },
    { id: '02', gap: [50, 'bZh'] }, { id: '02-01', gap: [56, 'hYb'] },
    { id: '03', gap: [104, 'Wh'] }, { id: '04', gap: [98, 'XYh'] },
    { id: '05', gap: [62, 'BhL'] }, { id: '05-01', gap: [0, ''] },
    { id: '06', vor: [76, 'Q'], gap: [78, 'BKL'] }, { id: '06-01', gap: [54, 'hTb'] },   // Garten mit Einfahrt gehört zu 06
    { id: '07', gap: [60, 'bFh'] }, { id: '08', gap: [92, 'bPL'] },
    { id: '08-01', gap: [48, 'bh'] }, { id: '08-02', gap: [64, 'LhB'] },
    { id: '09', gap: [50, 'hZ'] },
    { id: '10-E', gap: [66, 'LbB'] },   // Ensemble aus 10 und 10-01 in einem Bild (die Häuser teilen sich eine Wand)
    { id: '11', gap: [170, 'bhSZB'] }  // größte Lücke: Straßenende mit Schild „Buschmühlenweg“, danach beginnt die Straße neu
  ];
  // Breite der Gegenstände in Pixeln (zum gleichmäßigen Verteilen in der Lücke)
  var PROP_W = { B: 30, b: 22, h: 18, L: 9, M: 12, T: 23, Y: 12, R: 34, S: 70, E: 36, Z: 9, K: 23, F: 22, P: 46, C: 40, W: 74, X: 64, Q: 76 };
  // Besonderheiten einzelner Häuser: Zaun im Vorgarten mit Tor und Weg zur Haustür (Tor bei Anteil der Hausbreite)
  // waver: Anteil der Hausbreite, an dem die winkende Frau im Vorgarten steht
  // noTuck: kein Rasenstreifen unter dem Haus (08-01 steht auf einem Hang, der flach ausläuft; der Streifen stünde dort als Klotz über)
  var HOUSE_EXTRA = { '03': { waver: 0.3 }, '06': { fence: true, gate: 0.5 }, '08-01': { noTuck: true } };
  var SIGN_X = 100;             // beim Start steht das Straßenschild an dieser Bildschirmposition
  // Häuser-Versionen: Sommer (Frühling bis Halloween) und Winter (Winter, Weihnachten); gleiche Größe
  // Häuserversionen von ChatGPT, gleich groß. Halloween und Weihnachten sind Nachtbilder.
  // Fehlt eine Version, nimmt das Spiel Sommer (bzw. für Weihnachten Winter) und dunkelt nachts selbst ab.
  var HOUSE_SETS = ['sommer', 'fruehling', 'herbst', 'halloween', 'winter', 'weihnachten'];
  var NIGHT_SETS = { halloween: true, weihnachten: true };
  var houses = [], streetW = 0, startOffset = 0, housesReady = false;
  (function loadHouses() {
    var left = 0;
    STREET.forEach(function (st) { left += (st.sets || HOUSE_SETS).length; });
    STREET.forEach(function (st) {
      var h = { id: st.id, x: 0, imgs: {}, pale: {}, lights: {} };
      HOUSE_SETS.forEach(function (set) {
        var img = new Image();   // ohne Bild bleibt naturalWidth 0: dann gilt Sommer (bzw. Winter)
        if ((st.sets || HOUSE_SETS).indexOf(set) >= 0) {
          img.onload = img.onerror = function () { if (--left === 0) layoutHouses(); };
          img.src = 'img/haeuser/' + set + '/' + st.id + '.png';
        }
        h.imgs[set] = img;
      });
      h.img = h.imgs.sommer;
      houses.push(h);
    });
  })();
  var props = [], gapRange = {};   // gapRange[id] = Anfang und Ende der Lücke nach Haus id
  function layoutHouses() {
    var x = 0;
    props = [];
    // Gegenstände mit gleichen Abständen in der Lücke [x, x + gap[0]] verteilen
    function fill(gap, x, name) {
      var items = gap[1].split('');
      var used = items.reduce(function (a, k) { return a + PROP_W[k]; }, 0);
      var space = Math.max(0, (gap[0] - used) / (items.length + 1)), px0 = x + space;
      items.forEach(function (k) {
        var cx = Math.round(px0 + PROP_W[k] / 2);
        props.push({ kind: k, cx: cx, gap: name });
        if (k === 'S') startOffset = cx - SIGN_X;
        px0 += PROP_W[k] + space;
      });
    }
    houses.forEach(function (h, i) {
      var st = STREET[i];
      if (st.vor) { fill(st.vor, x, 'vor ' + h.id); x += st.vor[0]; }   // gehört zu diesem Haus, steht direkt davor
      h.x = x;
      var w = h.img.naturalWidth || 0;
      x += w;
      gapRange[h.id] = [x, x + st.gap[0]];
      fill(st.gap, x, h.id);
      x += st.gap[0];
    });
    streetW = x;
    houses.forEach(function (h) {
      HOUSE_SETS.forEach(function (set) {
        var im = h.imgs[set];
        h.native = h.native || {};
        h.native[set] = !!im.naturalWidth;
        if (!im.naturalWidth) im = set === 'weihnachten' && h.imgs.winter.naturalWidth ? h.imgs.winter : h.imgs.sommer;
        h.src = h.src || {}; h.src[set] = im;
        h.lights[set] = windowLights(im);
      });
    });
    housesReady = streetW > 0;
  }

  // Nachts leuchtende Fenster: blaue Fensterscheiben finden (zusammenhängende Flächen) und etwa
  // drei Viertel davon als Lichtmaske speichern; Farbe kommt je Welt dazu (gelb, an Halloween orange)
  function windowLights(img) {
    var W = img.naturalWidth, H = img.naturalHeight;
    var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    x.drawImage(img, 0, 0);
    var out = { mask: null, w: W, h: H, cache: {} };
    try {
      var d = x.getImageData(0, 0, W, H).data, isWin = new Uint8Array(W * H), comp = new Int32Array(W * H), n = 0;
      for (var i = 0; i < W * H; i++) {
        var r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
        if (a > 0 && b > 140 && b > r + 60 && b > g + 10) isWin[i] = 1;
      }
      var stack = [];
      for (var p0 = 0; p0 < W * H; p0++) {
        if (!isWin[p0] || comp[p0]) continue;
        n++; comp[p0] = n; stack.push(p0);
        while (stack.length) {
          var q = stack.pop(), qx = q % W, qy = (q - qx) / W;
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (dd) {
            var nx = qx + dd[0], ny = qy + dd[1];
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) return;
            var nq = ny * W + nx;
            if (isWin[nq] && !comp[nq]) { comp[nq] = n; stack.push(nq); }
          });
        }
      }
      out.mask = new Uint8Array(W * H);
      for (var k = 0; k < W * H; k++) if (comp[k] && hash(comp[k] * 7.3) < 0.75) out.mask[k] = d[k * 4 + 2] > 200 ? 2 : 1;
    } catch (e) { /* lokal als Datei geöffnet: keine Fensterlichter */ }
    return out;
  }
  function lightsCanvas(L, cols) {
    var key = cols.join();
    if (L.cache[key] || !L.mask) return L.cache[key] || null;
    var c = document.createElement('canvas'); c.width = L.w; c.height = L.h; var x = c.getContext('2d');
    for (var i = 0; i < L.mask.length; i++) if (L.mask[i]) { x.fillStyle = cols[L.mask[i] === 2 ? 0 : 1]; x.fillRect(i % L.w, Math.floor(i / L.w), 1, 1); }
    L.cache[key] = c;
    return c;
  }

  // ---------- Bäume, Büsche, Laternen (im Code gezeichnet, je Welt anders) ----------
  function hash(n) { var t = Math.sin(n * 127.1) * 43758.5453; return t - Math.floor(t); }
  // Lichterkette für einen kahlen Baum: bunte Punkte entlang der Äste (eigene Ebene, leuchtet nachts)
  function makeTreeLights(st, big) {
    var W = big ? 30 : 22, H = big ? 50 : 38, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d'), mid = Math.floor(W / 2), trunkTop = Math.round(H * 0.55), r = W / 30;
    var cols = ['#ff5a4a', '#ffd84a', '#5ac8ff', '#7aff6a'], k = 0;
    var branches = [[mid, trunkTop - 6 * r, 4 * r, 10 * r], [mid, trunkTop - 4 * r, W - 4 * r, 9 * r], [mid, trunkTop - 12 * r, 7 * r, 4 * r], [mid, trunkTop - 14 * r, W - 7 * r, 3 * r]];
    branches.forEach(function (b) {
      var steps = Math.max(Math.abs(b[2] - b[0]), Math.abs(b[3] - b[1]));
      for (var i = 2; i <= steps; i += 3) {
        var lpx = Math.round(b[0] + (b[2] - b[0]) * i / steps), lpy = Math.round(b[1] + (b[3] - b[1]) * i / steps) + 1;
        x.fillStyle = 'rgba(255, 230, 150, 0.22)'; x.fillRect(lpx - 1, lpy - 1, 3, 3);   // Lichtschein
        x.fillStyle = cols[k++ % cols.length]; x.fillRect(lpx, lpy, 1, 1);
      }
    });
    return c;
  }
  function makeTree(st, big) {
    var W = big ? 30 : 22, H = big ? 50 : 38, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d'), mid = Math.floor(W / 2), trunkTop = Math.round(H * 0.55);
    // Stamm
    x.fillStyle = '#141018'; x.fillRect(mid - 3, trunkTop, 6, H - trunkTop);
    x.fillStyle = st.kind === 'bare' ? st.c[0] : '#7a4e2a'; x.fillRect(mid - 2, trunkTop, 4, H - trunkTop);
    if (st.kind !== 'bare') { x.fillStyle = '#5a3818'; x.fillRect(mid + 1, trunkTop, 1, H - trunkTop); }
    if (st.kind === 'bare') {
      // kahle Äste, darauf ggf. Schnee; an Halloween (thick) breiter und dunkel umrandet
      var r = W / 30, branches = [[mid, trunkTop, mid, 3], [mid, trunkTop - 6 * r, 4 * r, 10 * r], [mid, trunkTop - 4 * r, W - 4 * r, 9 * r],
        [mid, trunkTop - 12 * r, 7 * r, 4 * r], [mid, trunkTop - 14 * r, W - 7 * r, 3 * r], [mid, trunkTop + 2, 3 * r, trunkTop - 8 * r], [mid, trunkTop, W - 3 * r, trunkTop - 6 * r]];
      if (st.thick) branches.forEach(function (b) {
        var n = Math.max(Math.abs(b[2] - b[0]), Math.abs(b[3] - b[1]));
        for (var j = 0; j <= n; j++) { x.fillStyle = '#141018'; x.fillRect(Math.round(b[0] + (b[2] - b[0]) * j / n) - 1, Math.round(b[1] + (b[3] - b[1]) * j / n) - 1, 4, 3); }
      });
      branches.forEach(function (b) {
        var steps = Math.max(Math.abs(b[2] - b[0]), Math.abs(b[3] - b[1]));
        for (var i = 0; i <= steps; i++) {
          var px = Math.round(b[0] + (b[2] - b[0]) * i / steps), py = Math.round(b[1] + (b[3] - b[1]) * i / steps);
          x.fillStyle = st.c[0]; x.fillRect(px, py, st.thick || i < steps * 0.4 ? 2 : 1, 1);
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
  // Mülltonnen nebeneinander, Deckelfarben: schwarz (Rest), blau (Papier), gelb, braun (Bio)
  function makeYellowBin(snow) {
    var c = makeBins([LID.yellow], snow), x = c.getContext('2d');
    x.fillStyle = '#e8c030'; x.fillRect(1, 4, 10, 9);
    x.fillStyle = '#f6da5a'; x.fillRect(3, 5, 2, 7);
    x.fillStyle = '#c09a20'; x.fillRect(8, 5, 2, 7);
    return c;
  }
  function makeBins(lids, snow) {
    var bw = 10, W = lids.length * (bw + 1) + 1, H = 16, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');
    lids.forEach(function (lid, i) {
      var ox = i * (bw + 1);
      x.fillStyle = '#141018'; x.fillRect(ox, 2, bw + 2, H - 4); x.fillRect(ox, 0, bw + 2, 4);
      x.fillStyle = '#5c6470'; x.fillRect(ox + 1, 4, bw, H - 7);
      x.fillStyle = '#727a86'; x.fillRect(ox + 2, 5, 2, H - 9);
      x.fillStyle = '#4a515c'; x.fillRect(ox + bw - 2, 5, 2, H - 9);
      x.fillStyle = lid; x.fillRect(ox + 1, 1, bw, 2);
      x.fillStyle = '#141018'; x.fillRect(ox + 1, H - 3, 3, 3); x.fillRect(ox + bw - 2, H - 3, 3, 3); // Räder
      if (snow) { x.fillStyle = snow; x.fillRect(ox + 1, 0, bw, 1); }
    });
    return c;
  }
  var LID = { black: '#2a2a32', blue: '#2a5aa8', yellow: '#e8c030', brown: '#7a5030' };

  // Garage für die Einfahrt (die gepflasterte Einfahrt selbst wird über den Rasen gezeichnet)
  function makeGarage(snow) {
    var W = 36, H = 26, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    x.fillStyle = '#141018'; x.fillRect(0, 3, W, H - 3); x.fillRect(0, 0, W, 5);
    x.fillStyle = '#5a5660'; x.fillRect(1, 1, W - 2, 3);                    // Flachdach
    x.fillStyle = '#d8cfc0'; x.fillRect(1, 5, W - 2, H - 6);                // Wand
    x.fillStyle = '#141018'; x.fillRect(5, 8, W - 10, H - 8);               // Torrahmen
    x.fillStyle = '#9aa0a8'; x.fillRect(6, 9, W - 12, H - 9);               // Sektionaltor
    x.fillStyle = '#7e848c'; for (var y = 11; y < H; y += 3) x.fillRect(6, y, W - 12, 1);
    if (snow) { x.fillStyle = snow; x.fillRect(1, 0, W - 2, 2); }
    return c;
  }
  // Dunkler SUV von vorn, steht in der Einfahrt zwischen Haus 5 und 6
  var SUV = [
    '....KKKKKKKKKKKKKKKKKK....',
    '....KHHHHHHHHHHHHHHHHK....',
    '...KDDDDDDDDDDDDDDDDDDK...',
    '...KDKKKKKKKKKKKKKKKKDK...',
    '...KDKGGGGGGGGGGGGGGKDK...',
    '.KKKDKGgGGGGGGGGGGGGKDKKK.',
    'KDDKDKGGgGGGGGGGGGGGKDKDDK',
    'KKKKDKGGGgGGGGGGGGGGKDKKKK',
    '...KDKKKKKKKKKKKKKKKKDK...',
    '..KDDDDDDDDDDDDDDDDDDDDK..',
    '.KDHHHHHHHHHHHHHHHHHHHHDK.',
    '.KYYYYKDKKKKKKKKKKDKYYYYK.',
    '.KYYYYKDKLKLKLKLKKDKYYYYK.',
    '.KDDDDDDKKKKKKKKKKDDDDDDK.',
    '.KDDDDDDDDDDDDDDDDDDDDDDK.',
    '.KLLLLLLLLKWWWWWKLLLLLLLK.',
    '.KLLLLLLLLKWWWWWKLLLLLLLK.',
    '.KKKKKKKKKKKKKKKKKKKKKKKK.',
    '.KKKKK............KKKKKK..',
    '.KKKKK............KKKKKK..'
  ];
  function makeCar(red) {
    var col = { K: '#141018', D: '#2e3440', H: '#4a5466', G: '#6f8ca4', g: '#a8c4d8', Y: '#f0e0a0', L: '#8a8a92', W: '#f4f4f4' };
    if (red) { col.D = '#a42a2a'; col.H = '#c8483e'; }
    var c = document.createElement('canvas'); c.width = SUV[0].length; c.height = SUV.length; var x = c.getContext('2d');
    SUV.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (col[r[i]]) { x.fillStyle = col[r[i]]; x.fillRect(i, j, 1, 1); } });
    return c;
  }

  // Drei Garagen nebeneinander (weiß, Flachdach, rotbraune Tore) wie auf dem Foto
  var GARAGE_DOORS = [13, 37, 61]; // Mitte der Tore (für die Fahrspuren im Rasen und das Auto)
  function makeGarageRow(snow) {
    var W = 74, H = 24, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    x.fillStyle = '#141018'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#8a8890'; x.fillRect(1, 1, W - 2, 2);                 // Dachkante
    x.fillStyle = '#ecebe6'; x.fillRect(1, 3, W - 2, H - 3);             // weiße Wand
    x.fillStyle = '#d4d2cc'; x.fillRect(1, 3, W - 2, 1);
    GARAGE_DOORS.forEach(function (cx) {
      x.fillStyle = '#141018'; x.fillRect(cx - 10, 6, 20, H - 6);
      x.fillStyle = '#962c20'; x.fillRect(cx - 9, 7, 18, H - 7);         // Tor (kräftig, weil der Hintergrund blass gezeichnet wird)
      x.fillStyle = '#74201a'; for (var y = 9; y < H; y += 3) x.fillRect(cx - 9, y, 18, 1);
      x.fillStyle = '#b04634'; x.fillRect(cx - 9, 7, 18, 1);
    });
    if (snow) { x.fillStyle = snow; x.fillRect(0, 0, W, 2); }
    return c;
  }

  // Treppe den Berg hinauf (wie auf dem Foto): bewaldeter Hang, Treppe mit Absätzen, die nach hinten
  // schmaler wird, Geländer links und rechts, niedrige Steinmauern unten, Laterne und Schild
  // Der Wald ist viel breiter als die Lücke: er läuft zu beiden Seiten abfallend weiter und verschwindet
  // hinter den Nachbarhäusern (wird deshalb vor den Häusern gezeichnet). Die Treppe liegt in der Mitte.
  function makeStairs(st) {
    var W = 200, H = 84, CX = 100, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    var leaf = st.kind === 'bare' ? ['#6a6a62', '#58584e', '#46463e'] : st.c;
    if (st.kind === 'leaf' && st.c[0] === '#ffd6e8') leaf = ['#8fd45a', '#5aa83c', '#2f6e2c']; // Hang bleibt grün
    function ridgeAt(xx) { return 8 + 30 * Math.min(1, Math.pow(Math.abs(xx - CX) / 80, 1.1)) - 3 * Math.sin(xx * 0.45); }
    for (var yy = 0; yy < H; yy++) for (var xx = 0; xx < W; xx++) {
      if (yy < ridgeAt(xx) + 4) continue;
      x.fillStyle = leaf[2]; x.fillRect(xx, yy, 1, 1);
    }
    // Baumkronen entlang des Hangs (zwei Reihen), Licht von links oben
    var crowns = [];
    for (var cx0 = 3; cx0 < W; cx0 += 8) {
      var rr = 6 + Math.round(hash(cx0) * 2);
      crowns.push([cx0, Math.round(ridgeAt(cx0)) + rr, rr]);
      crowns.push([cx0 + 4, Math.round(ridgeAt(cx0)) + rr + 12, rr + 1]);
    }
    if (st.kind === 'bare') {
      // kahle Jahreszeiten: Hang verschneit (bzw. dunkel an Halloween), darauf kahle Bäume statt Kronen
      var g1 = st.snow ? '#dfe8f2' : '#3e3448', g2 = st.snow ? '#c4d0de' : '#2e2838';
      for (var yb = 0; yb < H; yb++) for (var xb = 0; xb < W; xb++) {
        if (yb < ridgeAt(xb) + 4) continue;
        x.fillStyle = ((xb * 7 + yb * 3) % 23 === 0) ? g2 : g1; x.fillRect(xb, yb, 1, 1);
      }
      for (var xo = 0; xo < W; xo++) { x.fillStyle = '#141018'; x.fillRect(xo, Math.round(ridgeAt(xo)) + 3, 1, 1); }
      var big = makeTree(st, true), small = makeTree(st, false);
      var lc = st.lights ? document.createElement('canvas') : null, lx2 = null;
      if (lc) { lc.width = W; lc.height = H; lx2 = lc.getContext('2d'); }
      // drei Reihen über den ganzen Hang verteilt, hinten groß, vorn klein (tiefer am Hang)
      [[6, 0, 0], [20, 1, 0], [34, 0, 0], [50, 1, 0], [64, 0, 0], [78, 1, 0], [124, 1, 0], [138, 0, 0], [152, 1, 0], [166, 0, 0], [180, 1, 0], [194, 0, 0],
       [13, 0, 1], [42, 0, 1], [71, 0, 1], [131, 0, 1], [159, 0, 1], [188, 0, 1],
       [26, 1, 2], [57, 1, 2], [146, 1, 2], [174, 1, 2]].forEach(function (t, i) {
        if (Math.abs(t[0] - CX) < 16) return;
        var tr = t[1] ? small : big, tx2 = t[0] - Math.floor(tr.width / 2), ty = Math.round(ridgeAt(t[0])) + 4 - tr.height + 6 + (i % 3) * 4 + t[2] * 16;
        x.drawImage(tr, tx2, ty);
        if (lx2) lx2.drawImage(makeTreeLights(st, !t[1]), tx2, ty);
      });
      c.lights = lc;
      crowns = [];
    }
    crowns.forEach(function (q) {
      if (Math.abs(q[0] - CX) < 10) return; // Platz für die Treppe
      for (var yy2 = q[1] - q[2]; yy2 <= q[1] + q[2]; yy2++) for (var xx2 = q[0] - q[2]; xx2 <= q[0] + q[2]; xx2++) {
        if (xx2 < 0 || xx2 >= W || yy2 < 0 || yy2 >= H) continue;
        var d = Math.hypot(xx2 - q[0], yy2 - q[1]); if (d > q[2]) continue;
        var l = (xx2 - q[0]) + (yy2 - q[1]);
        x.fillStyle = d > q[2] - 1 ? '#141018' : l < -q[2] * 0.4 ? leaf[0] : l > q[2] * 0.4 ? leaf[2] : leaf[1];
        if (hash(xx2 * 31 + yy2 * 17) > 0.94) x.fillStyle = leaf[0];
        x.fillRect(xx2, yy2, 1, 1);
      }
    });
    if (st.snow) for (var sx = 0; sx < W; sx++) {
      x.fillStyle = st.snow; x.fillRect(sx, Math.ceil(ridgeAt(sx)) + 1, 1, 2);
    }
    x.clearRect(0, H - 9, CX - 48, 9); x.clearRect(CX + 48, H - 9, W - CX - 48, 9); // unten nur in der Lücke
    // Treppe: unten breit, oben schmal, mit zwei Absätzen
    for (var y = H - 1; y >= 8; y--) {
      var t = (H - 1 - y) / (H - 9), half = Math.round(12 - 8 * t), landing = (t > 0.3 && t < 0.4) || (t > 0.64 && t < 0.72);
      x.fillStyle = '#141018'; x.fillRect(CX - half - 1, y, 2 * half + 2, 1);
      x.fillStyle = (!landing && (H - y) % 3 === 0) ? '#8e8980' : (st.snow ? '#e6eef6' : '#c4bfb4');
      x.fillRect(CX - half, y, 2 * half, 1);
      // Geländer links und rechts: Handlauf mit Pfosten, dunkler Rand damit es vor Schnee und Wald sichtbar bleibt
      [CX + half + 2, CX - half - 3].forEach(function (gx) {
        x.fillStyle = '#141018'; x.fillRect(gx - 1, y - 5, 3, 1);
        x.fillStyle = '#e0dcd2'; x.fillRect(gx, y - 4, 1, 1);
        if (y % 6 === 0) { x.fillStyle = '#141018'; x.fillRect(gx + 1, y - 4, 1, 4); x.fillStyle = '#e0dcd2'; x.fillRect(gx, y - 4, 1, 4); }
      });
    }
    // Laterne und Schild
    x.fillStyle = '#3e4048'; x.fillRect(CX - 16, 34, 2, H - 34); x.fillStyle = '#141018'; x.fillRect(CX - 18, 31, 6, 4); x.fillStyle = '#e8e0c8'; x.fillRect(CX - 17, 32, 4, 2);
    x.fillStyle = '#5a5c64'; x.fillRect(CX - 24, 56, 1, H - 56);
    x.fillStyle = '#141018'; x.fillRect(CX - 28, 50, 9, 8); x.fillStyle = '#f2f0ea'; x.fillRect(CX - 27, 51, 7, 6);
    x.fillStyle = '#8a8a92'; x.fillRect(CX - 26, 52, 5, 1); x.fillRect(CX - 26, 54, 4, 1);
    return c;
  }

  function makeGarden(st) {
    var W = 120, H = 58, CX = 60, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), gLights = null;
    var leaf = st.kind === 'bare' ? ['#6a6a62', '#58584e', '#46463e'] : st.c;
    if (st.kind === 'leaf' && st.c[0] === '#ffd6e8') leaf = ['#8fd45a', '#5aa83c', '#2f6e2c'];
    function crown(cx, cy, r, cols) {
      for (var yy = cy - r; yy <= cy + r; yy++) for (var xx = cx - r; xx <= cx + r; xx++) {
        if (xx < 0 || xx >= W || yy < 0 || yy >= H) continue;
        var d = Math.hypot(xx - cx, yy - cy); if (d > r) continue;
        var l = (xx - cx) + (yy - cy);
        x.fillStyle = d > r - 1 ? '#141018' : l < -r * 0.4 ? cols[0] : l > r * 0.4 ? cols[2] : cols[1];
        if (hash(xx * 31 + yy * 17) > 0.94) x.fillStyle = cols[0];
        x.fillRect(xx, yy, 1, 1);
      }
    }
    function darker(cols, f) { return cols.map(function (h) { var r = hexRgb(h); return 'rgb(' + r.map(function (v) { return Math.round(v * f); }).join(',') + ')'; }); }
    // gleiche Helligkeit wie die übrigen Bäume; im Frühling/an Ostern blühen die mittleren Bäume wie die anderen
    var back = darker(leaf, 0.95), mid = st.kind === 'leaf' ? st.c : leaf;
    if (st.kind === 'bare') {
      // Winter, Halloween: kahle Bäume statt Kronen, dahinter dunkles Gehölz
      // kein Boden hinter den kahlen Bäumen: die ferne Landschaft scheint durch die Äste
      if (st.lights) { gLights = document.createElement('canvas'); gLights.width = W; gLights.height = H; }
      [[8, 0], [30, 4], [52, -2], [78, 3], [100, 0]].forEach(function (t) {
        x.drawImage(makeTree(st, true), t[0] - 15, t[1]);
        if (gLights) gLights.getContext('2d').drawImage(makeTreeLights(st, true), t[0] - 15, t[1]);
      });
    } else {
      // hinten: unregelmäßige Baumkronen in dunklerem Grün (laufen hinter die Nachbarhäuser)
      for (var i = 0; i < 16; i++) crown(Math.round(hash(i * 7.1) * W), 10 + Math.round(hash(i * 3.3) * 10), 7 + Math.round(hash(i * 5.7) * 6), back);
      // davor: Büsche und kleinere Bäume in mittlerem Grün
      for (var j = 0; j < 14; j++) crown(Math.round(hash(j * 9.3 + 1) * W), 28 + Math.round(hash(j * 2.9) * 8), 5 + Math.round(hash(j * 4.1) * 4), mid);
    }
    // Gartenhütte (Holz, Satteldach), steht leicht rechts der Mitte
    var hx = CX + 2, hy = 22;
    for (var r = 0; r < 6; r++) { x.fillStyle = '#141018'; x.fillRect(hx + 6 - r - 1, hy + r, 2 * r + 4, 1); x.fillStyle = '#7a4a2a'; x.fillRect(hx + 6 - r, hy + r, 2 * r + 2, 1); }
    x.fillStyle = '#141018'; x.fillRect(hx - 1, hy + 6, 16, 16);
    x.fillStyle = '#a06a3c'; x.fillRect(hx, hy + 6, 14, 15);
    x.fillStyle = '#86542c'; for (var px2 = hx + 2; px2 < hx + 14; px2 += 3) x.fillRect(px2, hy + 6, 1, 15);
    x.fillStyle = '#5a3418'; x.fillRect(hx + 4, hy + 11, 6, 10);           // Tür
    if (st.snow) { x.fillStyle = st.snow; for (var r2 = 0; r2 < 6; r2++) x.fillRect(hx + 6 - r2, hy + r2 - 1, 2 * r2 + 2, 1); }
    // Bäume davor, verdecken die Hütte teilweise
    if (st.kind === 'bare') {
      x.drawImage(makeTree(st, false), hx - 16, hy - 6); x.drawImage(makeTree(st, false), hx + 8, hy - 2);
      if (gLights) { var gl = gLights.getContext('2d'); gl.drawImage(makeTreeLights(st, false), hx - 16, hy - 6); gl.drawImage(makeTreeLights(st, false), hx + 8, hy - 2); }
    }
    else { crown(hx - 5, hy + 6, 10, leaf); crown(hx + 19, hy + 13, 7, leaf); crown(hx + 3, hy + 19, 4, mid); }
    // Natursteinmauer
    for (var mx = 0; mx < W; mx++) {
      x.fillStyle = '#141018'; x.fillRect(mx, 44, 1, 1);
      x.fillStyle = (mx % 7 === 0) ? '#7a7468' : '#b0a898'; x.fillRect(mx, 45, 1, 4);
      x.fillStyle = '#8a8478'; if (mx % 7 === 3) x.fillRect(mx, 47, 1, 1);
      if (st.snow) { x.fillStyle = st.snow; x.fillRect(mx, 44, 1, 1); }
    }
    // Hecke vorn
    var hedge = st.kind === 'bare' ? ['#5a6a56', '#46563f', '#34402e'] : ['#7cc04a', '#4f9a3a', '#2f6e2c'];
    for (var hx2 = 3; hx2 < W; hx2 += 6) crown(hx2, 53, 5, hedge);
    if (st.snow) { x.fillStyle = st.snow; for (var sx = 0; sx < W; sx += 1) if (hash(sx) > 0.3) x.fillRect(sx, 48, 1, 1); }
    // Alles unterhalb der Baumkronen nur in der Lücke selbst (76 px), sonst schaut es unter den Nachbarhäusern
    // durch und die Häuser wirken, als würden sie schweben
    x.clearRect(0, 38, CX - 38, H - 38); x.clearRect(CX + 38, 38, W - CX - 38, H - 38);
    c.lights = gLights;   // Lichterketten (Weihnachten), werden nachts hell darübergezeichnet
    return c;
  }

  function rowsCanvas(rows, col) {
    var c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; var x = c.getContext('2d');
    rows.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (col[r[i]]) { x.fillStyle = col[r[i]]; x.fillRect(i, j, 1, 1); } });
    return c;
  }
  // Weihnachtsmarkt: drei beleuchtete Buden und ein geschmückter Baum (ersetzt an Weihnachten die Bushaltestelle)
  function makeMarket(roofs) {
    roofs = roofs || ['#b8282c', '#2e6a3e', '#b8282c'];
    var W = 90, H = 42, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    function booth(bx, roof) {
      var w = 22, by = H - 24;
      // Dach mit Schnee
      for (var r = 0; r < 6; r++) { x.fillStyle = '#141018'; x.fillRect(bx + 5 - r - 1, by + r, w - 10 + 2 * r + 2, 1); x.fillStyle = roof; x.fillRect(bx + 5 - r, by + r, w - 10 + 2 * r, 1); }
      x.fillStyle = '#eef3f8'; x.fillRect(bx + 4, by, w - 8, 1); x.fillRect(bx + 2, by + 2, w - 4, 1);
      // Holzwand, Theke, Lichterkette
      x.fillStyle = '#141018'; x.fillRect(bx - 1, by + 6, w + 2, 18);
      x.fillStyle = '#8a5a2b'; x.fillRect(bx, by + 6, w, 17);
      x.fillStyle = '#ffd870'; x.fillRect(bx + 2, by + 8, w - 4, 7);               // beleuchtete Auslage
      x.fillStyle = '#f0a040'; x.fillRect(bx + 2, by + 13, w - 4, 2);
      x.fillStyle = '#a84e1e'; for (var g = bx + 3; g < bx + w - 3; g += 4) x.fillRect(g, by + 11, 2, 2); // Waren
      x.fillStyle = '#5e3a1a'; x.fillRect(bx, by + 16, w, 1);
      ['#ff5a4a', '#ffd84a', '#5ac8ff', '#7aff6a'].forEach(function (cl, i2) { for (var lx = bx + 1 + i2; lx < bx + w; lx += 4) { x.fillStyle = cl; x.fillRect(lx, by + 6, 1, 1); } });
    }
    booth(0, roofs[0]); booth(24, roofs[1]); booth(68, roofs[2]);
    // Weihnachtsbaum zwischen Bude 2 und 3
    var tx = 56, ty = 4;
    x.fillStyle = '#ffd23c'; x.fillRect(tx - 1, ty - 3, 3, 3); x.fillRect(tx, ty - 4, 1, 5);
    for (var r2 = 0; r2 < 30; r2++) {
      var half = Math.round(2 + r2 * 0.33 - (r2 % 6) * 0.35);
      x.fillStyle = '#141018'; x.fillRect(tx - half - 1, ty + r2, 2 * half + 3, 1);
      x.fillStyle = '#2e8a3e'; x.fillRect(tx - half, ty + r2, 2 * half + 1, 1);
    }
    var bl = ['#ff5a4a', '#ffd84a', '#5ac8ff', '#ffffff'];
    for (var k2 = 0; k2 < 26; k2++) { var yy = ty + 3 + Math.floor(hash(k2 * 3.1) * 26), hw = Math.round(2 + (yy - ty) * 0.33) - 1; x.fillStyle = bl[k2 % 4]; x.fillRect(tx - hw + Math.floor(hash(k2 * 7.7) * (2 * hw + 1)), yy, 1, 1); }
    x.fillStyle = '#141018'; x.fillRect(tx - 2, ty + 30, 5, H - ty - 30); x.fillStyle = '#6a4020'; x.fillRect(tx - 1, ty + 30, 3, H - ty - 31);
    return c;
  }
  // Friedhof: kleine Gruft, drei Grabsteine, alte Eiche, kaputter Zaun (ersetzt an Halloween die Bushaltestelle)
  function makeGraveyard() {
    var W = 90, H = 50, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    // alte Eiche: dicker, knorriger Stamm, kahle verdrehte Äste
    x.fillStyle = '#141018'; x.fillRect(66, 18, 10, 32);
    x.fillStyle = '#6a5a50'; x.fillRect(67, 18, 8, 31); x.fillStyle = '#54463e'; x.fillRect(72, 20, 2, 28);
    [[71, 20, 50, 4], [71, 22, 88, 6], [70, 26, 56, 14], [72, 24, 84, 18], [60, 8, 54, 2], [80, 8, 86, 1], [56, 14, 50, 12], [84, 18, 89, 14]].forEach(function (b) {
      var n = Math.max(Math.abs(b[2] - b[0]), Math.abs(b[3] - b[1]));
      for (var j = 0; j <= n; j++) { var px = Math.round(b[0] + (b[2] - b[0]) * j / n), py = Math.round(b[1] + (b[3] - b[1]) * j / n);
        x.fillStyle = '#141018'; x.fillRect(px - 1, py - 1, 4, 3); }
      for (var j2 = 0; j2 <= n; j2++) { x.fillStyle = '#9a8aac'; x.fillRect(Math.round(b[0] + (b[2] - b[0]) * j2 / n), Math.round(b[1] + (b[3] - b[1]) * j2 / n), 2, 1); }
    });
    // Gruft
    var gx = 4, gy = 20;
    for (var r = 0; r < 8; r++) { x.fillStyle = '#141018'; x.fillRect(gx + 11 - r - 1, gy + r, 2 * r + 4, 1); x.fillStyle = '#8a8698'; x.fillRect(gx + 11 - r, gy + r, 2 * r + 2, 1); }
    x.fillStyle = '#141018'; x.fillRect(gx + 11, gy - 5, 2, 5); x.fillRect(gx + 9, gy - 3, 6, 1);   // Kreuz
    x.fillStyle = '#141018'; x.fillRect(gx - 1, gy + 8, 26, 22);
    x.fillStyle = '#a8a4b4'; x.fillRect(gx, gy + 8, 24, 21);
    x.fillStyle = '#8a8698'; for (var sy = gy + 11; sy < gy + 29; sy += 4) x.fillRect(gx, sy, 24, 1);
    x.fillStyle = '#141018'; x.fillRect(gx + 8, gy + 16, 8, 13); x.fillStyle = '#2a2030'; x.fillRect(gx + 9, gy + 17, 6, 12); // Tür
    // drei Grabsteine
    [[32, 36], [42, 34], [52, 37]].forEach(function (g) {
      x.fillStyle = '#141018'; x.fillRect(g[0] - 1, g[1] - 1, 8, H - g[1] + 1); x.fillRect(g[0], g[1] - 2, 6, 1);
      x.fillStyle = '#b0acbc'; x.fillRect(g[0], g[1], 6, H - g[1] - 1); x.fillRect(g[0] + 1, g[1] - 1, 4, 1);
      x.fillStyle = '#6a6678'; x.fillRect(g[0] + 2, g[1] + 2, 2, 1); x.fillRect(g[0] + 1, g[1] + 4, 4, 1);
    });
    // kaputter Zaun vorn: Latten mit Lücken, einige schief
    for (var fx = 0; fx < W; fx += 4) {
      if (hash(fx * 1.7) < 0.25) continue;                         // fehlende Latte
      var tilt = hash(fx * 2.3) < 0.2 ? 1 : 0, fh = 8 - Math.floor(hash(fx * 5.1) * 3);
      for (var yy = 0; yy < fh; yy++) { x.fillStyle = '#141018'; x.fillRect(fx + (tilt && yy < 3 ? 1 : 0) - 1, H - 1 - yy, 3, 1); x.fillStyle = '#5a4a40'; x.fillRect(fx + (tilt && yy < 3 ? 1 : 0), H - 1 - yy, 1, 1); }
    }
    x.fillStyle = '#5a4a40'; for (var rx = 0; rx < W; rx++) if (hash(rx * 0.37) > 0.3) x.fillRect(rx, H - 5, 1, 1);   // Querlatte mit Lücken
    return c;
  }

  // Variante B Weihnachtsmarkt: zwei Buden und ein kleines Karussell
  function makeMarket2() {
    var W = 92, H = 44, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    var m = makeMarket(['#2a5aa8', '#c8a040', '#2a5aa8']); x.drawImage(m, 0, 0, 46, m.height, 0, H - m.height, 46, m.height); // zwei Buden links (blau, gold)
    // Karussell rechts
    var cx = 70, top = 6;
    for (var r = 0; r < 10; r++) {                         // spitzes Zeltdach, rot-weiß gestreift
      var half = 2 + r * 2;
      x.fillStyle = '#141018'; x.fillRect(cx - half - 1, top + r, 2 * half + 3, 1);
      for (var k = -half; k <= half; k++) { x.fillStyle = (Math.floor((k + 40) / 3) % 2) ? '#d8282c' : '#f4f4f4'; x.fillRect(cx + k, top + r, 1, 1); }
    }
    x.fillStyle = '#ffd23c'; x.fillRect(cx - 1, top - 4, 3, 4);                 // Spitze
    x.fillStyle = '#141018'; x.fillRect(cx - 21, top + 10, 44, 3);
    x.fillStyle = '#ffd23c'; for (var lx = cx - 20; lx < cx + 22; lx += 3) x.fillRect(lx, top + 11, 1, 1); // Lichterkranz
    x.fillStyle = '#b08850'; x.fillRect(cx, top + 13, 2, 20);                    // Mittelstange
    // Stangen und Pferdchen
    [-15, -5, 7, 16].forEach(function (dx, i) {
      x.fillStyle = '#c8c4d2'; x.fillRect(cx + dx, top + 13, 1, 18);
      var hy = top + 20 + (i % 2) * 3, col = ['#f4f4f4', '#ffd23c', '#5ac8ff', '#f4f4f4'][i];
      x.fillStyle = '#141018'; x.fillRect(cx + dx - 3, hy - 1, 7, 5);
      x.fillStyle = col; x.fillRect(cx + dx - 2, hy, 5, 3); x.fillRect(cx + dx + 2, hy - 2, 2, 2);
    });
    x.fillStyle = '#141018'; x.fillRect(cx - 22, top + 32, 46, 4);
    x.fillStyle = '#8a5a2b'; x.fillRect(cx - 21, top + 33, 44, 2);               // Plattform
    return c;
  }
  // Variante B Friedhof: kleine Kirche mit Turm und leuchtendem Fenster, Grabsteine, Eiche, kaputter Zaun
  function makeGraveyard2() {
    var W = 92, H = 60, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    var stone = '#a8a4b4', dark = '#2a2030', roof = '#4a4458', light = '#d8d4e0';
    // Holzkreuze links
    [[8, 46], [20, 44], [32, 47], [44, 45]].forEach(function (k) {
      x.fillStyle = '#141018'; x.fillRect(k[0] - 1, k[1] - 1, 4, H - k[1] + 1); x.fillRect(k[0] - 3, k[1] + 2, 8, 4);
      x.fillStyle = '#7a6a5a'; x.fillRect(k[0], k[1], 2, H - k[1]); x.fillRect(k[0] - 2, k[1] + 3, 6, 2);
    });
    // Kirchenschiff (Fenster dunkel, unbeleuchtet)
    var nx = 54, ny = 32;
    for (var r2 = 0; r2 < 9; r2++) { x.fillStyle = '#141018'; x.fillRect(Math.round(nx + 9 - r2 * 1.2) - 1, ny + r2, Math.round(r2 * 2.4) + 3, 1); x.fillStyle = roof; x.fillRect(Math.round(nx + 9 - r2 * 1.2), ny + r2, Math.round(r2 * 2.4) + 1, 1); }
    x.fillStyle = '#141018'; x.fillRect(nx - 1, ny + 9, 22, H - ny - 9); x.fillStyle = stone; x.fillRect(nx, ny + 9, 20, H - ny - 10);
    x.fillStyle = '#141018'; x.fillRect(nx + 5, ny + 11, 9, 10); x.fillStyle = dark; x.fillRect(nx + 6, ny + 13, 7, 7); x.fillRect(nx + 7, ny + 12, 5, 1);
    x.fillStyle = '#6a6678'; x.fillRect(nx + 9, ny + 12, 1, 8); x.fillRect(nx + 6, ny + 16, 7, 1);
    // Turm mit spitzem Helm und hellem Kreuz (dunkles Kreuz wäre vor dem Nachthimmel unsichtbar)
    var tx = 76;
    x.fillStyle = '#141018'; x.fillRect(tx + 5, -1, 4, 9); x.fillRect(tx + 3, 1, 8, 4);
    x.fillStyle = light; x.fillRect(tx + 6, 0, 2, 7); x.fillRect(tx + 4, 2, 6, 2);
    for (var r = 0; r < 16; r++) { var h2 = Math.floor(r / 2.6); x.fillStyle = '#141018'; x.fillRect(tx + 7 - h2 - 1, 7 + r, 2 * h2 + 2, 1); x.fillStyle = roof; x.fillRect(tx + 7 - h2, 7 + r, 2 * h2, 1); }
    x.fillStyle = '#141018'; x.fillRect(tx - 1, 23, 16, H - 23); x.fillStyle = '#8a8698'; x.fillRect(tx, 23, 14, H - 24);
    x.fillStyle = '#6a6678'; for (var sy = 27; sy < H; sy += 5) x.fillRect(tx, sy, 14, 1);
    x.fillStyle = '#141018'; x.fillRect(tx + 4, 27, 6, 8); x.fillStyle = dark; x.fillRect(tx + 5, 28, 4, 6);
    x.fillStyle = '#141018'; x.fillRect(tx + 4, 45, 6, H - 45); x.fillStyle = dark; x.fillRect(tx + 5, 46, 4, H - 47);
    // kaputter Zaun vorn (vom Friedhof A übernommen, nur die untere Zaunzeile)
    var g = makeGraveyard(); x.drawImage(g, 0, g.height - 9, W, 9, 0, H - 9, W, 9);
    return c;
  }

  // Großer Weihnachtsbaum mit Stern (links vom Straßenschild)
  function makeBigTree() {
    var W = 34, H = 66, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), cx = 17;
    // Stern
    x.fillStyle = '#141018'; x.fillRect(cx - 4, 1, 9, 3); x.fillRect(cx - 1, -1, 3, 9);
    x.fillStyle = '#ffd23c'; x.fillRect(cx - 3, 2, 7, 1); x.fillRect(cx, 0, 1, 7); x.fillRect(cx - 1, 1, 3, 3);
    for (var r = 0; r < 54; r++) {
      var half = Math.round(1 + r * 0.3 - (r % 9) * 0.45);
      if (half < 1) half = 1;
      x.fillStyle = '#141018'; x.fillRect(cx - half - 1, 6 + r, 2 * half + 3, 1);
      x.fillStyle = r % 9 < 2 ? '#3a9a4e' : '#2e8a3e'; x.fillRect(cx - half, 6 + r, 2 * half + 1, 1);
      x.fillStyle = '#eef3f8'; if (r % 9 === 0) x.fillRect(cx - half + 1, 6 + r, 2 * half - 1, 1);   // Schnee auf den Ästen
    }
    var bl = ['#ff5a4a', '#ffd84a', '#5ac8ff', '#ffffff', '#7aff6a'];
    for (var k = 0; k < 40; k++) { var yy = 9 + Math.floor(hash(k * 3.7) * 50), hw = Math.max(1, Math.round(1 + (yy - 6) * 0.3) - 2); x.fillStyle = bl[k % 5]; x.fillRect(cx - hw + Math.floor(hash(k * 9.1) * (2 * hw + 1)), yy, 1, 1); }
    x.fillStyle = '#141018'; x.fillRect(cx - 3, 60, 7, 6); x.fillStyle = '#6a4020'; x.fillRect(cx - 2, 60, 5, 5);
    return c;
  }
  // Schlitten des Weihnachtsmanns mit Rentier (Rudolph mit roter Nase)
  function makeSleigh() {
    // Rentier links (schaut nach links, wie in der ersten Fassung), dahinter der Schlitten mit der Kufenspitze zum Rentier
    var rows = [
      '...................................................KKKK......',
      '...KK..KK.........................................KYYYYK.....',
      '....K..K.........................................KKKKKKKK....',
      '..KKKKKKKK.....................................KYYYYGGYYYK...',
      '....KAAK......................................KYYYYGGGGYYYK..',
      '...KAAAK.....................................KYYYYGGGGGYYYYK.',
      '..KRAAAK....................................KYYYYGGGGGGGYYYK.',
      '...KAAAK.......................KKKK........KYYYYYYGGGGGYYYYK.',
      '....KAAKKKKKKKKKKKKKKKK........KRRRRK.....KKKKKKKKKKKKKKKKKK.',
      '....KAAAAAAAAAAAAAAAAAAK......KRRRRRRK...KRRRRRRRRRRRRRRK....',
      '.....KAAAAAAAAAAAAAAAAAAK.....KRRRRRRRK.KRRRRRRRRRRRRRRRRK...',
      '.....KAAWWAAAAAAAAAAAAAAK.....KRRRRRRRRKRRRRRRRRRRRRRRRRRK...',
      '.....KAAAAAAAAAAAAAAAAAAK......KRRRRRRRRRRRYYYYYYYYYYYYRRK...',
      '.....KAAAAAAAAAAAAAAAAAK........KRRRRRRRRRRRRRRRRRRRRRRRRK...',
      '......KAAK.KAAK..KAAK.KAAK.......KRRRRRRRRRRRRRRRRRRRRRRK....',
      '......KAAK.KAAK..KAAK.KAAK........KKKKKKKKKKKKKKKKKKKKKK.....',
      '......KAAK.KAAK..KAAK.KAAK............KYK...........KYK......',
      '......KAAK.KAAK..KAAK.KAAK............KYK...........KYK......',
      '......KKKK.KKKK..KKKK.KKKK.........KKKKYKKKKKKKKKKKKKYKKK....',
      '..................................KYYYYYYYYYYYYYYYYYYYYYYK...',
      '........................................................KYK..',
      '.........................................................KK..'
    ];
    return rowsCanvas(rows, { K: '#141018', A: '#8a5a2b', R: '#c8202c', W: '#f4f4f4', Y: '#ffd23c', G: '#2e8a3e' });
  }

  // Metallzaun in Anthrazit wie auf dem Foto: Pfosten, oben und unten ein Riegel, senkrechte Stäbe,
  // in der Mitte eine Reihe kleiner Rauten als Verzierung. Beim Weg zur Haustür ein geschlossenes Tor.
  function makeFence(W, gateX, snow) {
    var H = 11, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    var dark = '#2e3038', mid = '#3e4048', light = '#6a6c76';
    // senkrechte Stäbe mit Abstand, damit man hindurchsieht
    x.fillStyle = mid;
    for (var px = 2; px < W - 1; px += 3) x.fillRect(px, 2, 1, H - 3);
    // Riegel oben und unten
    x.fillStyle = dark; x.fillRect(0, 2, W, 1); x.fillRect(0, H - 2, W, 1);
    // kleine Rauten in der Mitte, zwischen zwei Stäben
    for (var rx = 6; rx < W - 4; rx += 12) {
      x.fillStyle = dark; x.fillRect(rx + 1, 4, 1, 1); x.fillRect(rx, 5, 3, 1); x.fillRect(rx + 1, 6, 1, 1);
    }
    // Pfosten (etwas höher), dazu zwei Torpfosten am Weg
    var posts = [0, W - 2];
    for (var q = 24; q < W - 10; q += 24) if (Math.abs(q - gateX) > 10) posts.push(q);
    posts.push(gateX - 7, gateX + 6);
    posts.forEach(function (pp) {
      x.fillStyle = '#141018'; x.fillRect(pp, 0, 2, H);
      x.fillStyle = light; x.fillRect(pp, 0, 1, 1);
    });
    // Tor: Mittelspalt
    x.fillStyle = '#141018'; x.fillRect(gateX, 2, 1, H - 3);
    if (snow) { x.fillStyle = snow; x.fillRect(0, 0, W, 1); }
    return c;
  }
  // Bushaltestelle: Wartehäuschen mit Bank und Haltestellenschild (gelber Kreis, grünes H)
  function makeBusStop(snow) {
    var W = 46, H = 32, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    // Häuschen
    x.fillStyle = '#141018'; x.fillRect(0, 6, 34, 3); x.fillRect(1, 8, 2, H - 8); x.fillRect(31, 8, 2, H - 8);
    x.fillStyle = '#4a4852'; x.fillRect(1, 7, 32, 1);
    x.fillStyle = '#9fcfe6'; x.fillRect(3, 9, 28, 13);                       // Glasrückwand
    x.fillStyle = '#c8e6f4'; x.fillRect(5, 10, 3, 10); x.fillRect(19, 10, 2, 10);
    x.fillStyle = '#141018'; x.fillRect(3, 22, 28, 1); x.fillRect(17, 9, 1, 13);
    x.fillStyle = '#f4f0e8'; x.fillRect(22, 11, 6, 8); x.fillStyle = '#8a8a92'; for (var r = 12; r < 18; r += 2) x.fillRect(23, r, 4, 1); // Fahrplan
    x.fillStyle = '#141018'; x.fillRect(6, 24, 22, 3); x.fillRect(7, 27, 2, 5); x.fillRect(25, 27, 2, 5);
    x.fillStyle = '#b07a48'; x.fillRect(7, 25, 20, 1);                        // Bank
    if (snow) { x.fillStyle = snow; x.fillRect(0, 5, 34, 2); }
    // Schild
    x.fillStyle = '#141018'; x.fillRect(39, 10, 2, H - 10);
    for (var yy = 0; yy < 11; yy++) for (var xx = 0; xx < 11; xx++) {
      var d = Math.hypot(xx - 5, yy - 5);
      if (d <= 5.5) { x.fillStyle = d > 4.6 ? '#141018' : '#ffd23c'; x.fillRect(35 + xx, yy, 1, 1); }
    }
    x.fillStyle = '#1e8a3c'; x.fillRect(38, 3, 1, 5); x.fillRect(42, 3, 1, 5); x.fillRect(39, 5, 3, 1);
    return c;
  }

  // Gartenzwerg mit roter Mütze
  function makeGnome() {
    var c = document.createElement('canvas'); c.width = 9; c.height = 13; var x = c.getContext('2d');
    var rows = ['....K....', '...KRK...', '...KRK...', '..KRRRK..', '.KRRRRRK.', '.KSSSSSK.', '.KSKSKSK.', 'KWWWWWWWK', 'KBWWWWWBK', 'KBBWWWBBK', '.KBBBBBK.', '.KNNKNNK.', '.KKK.KKK.'];
    var col = { K: '#141018', R: '#d8282c', S: '#ffbe70', W: '#f0f0f0', B: '#2a5aa8', N: '#6a4020' };
    rows.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (col[r[i]]) { x.fillStyle = col[r[i]]; x.fillRect(i, j, 1, 1); } });
    return c;
  }
  // Zwei Mülltonnen, auf der linken sitzt eine schwarze Katze
  function makeCatBins(snow) {
    var bins = makeBins([LID.black, LID.blue], snow);
    var c = document.createElement('canvas'); c.width = bins.width; c.height = bins.height + 8; var x = c.getContext('2d');
    x.drawImage(bins, 0, 8);
    var cat = ['K...K...', 'KK.KK...', 'KYKYK...', 'KKKKK...', '.KKKK...', '.KKKKK..', '.KKKKKKK', '.KKKKK.K'];
    cat.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (r[i] !== '.') { x.fillStyle = r[i] === 'Y' ? '#ffd23c' : '#141018'; x.fillRect(2 + i, j + 1, 1, 1); } });
    x.fillStyle = '#141018'; x.fillRect(9, 9, 1, 5); // Schwanz hängt über die Tonne
    return c;
  }
  // Fahrrad
  function makeBike() {
    var W = 22, H = 14, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    function wheel(cx) {
      for (var a = 0; a < 40; a++) { var t = a / 40 * Math.PI * 2; x.fillStyle = '#141018'; x.fillRect(Math.round(cx + Math.cos(t) * 4.5), Math.round(9 + Math.sin(t) * 4.5), 1, 1); }
      x.fillStyle = '#8a8a92'; x.fillRect(cx, 9, 1, 1);
    }
    wheel(5); wheel(17);
    x.fillStyle = '#d8282c';
    [[5, 9, 10, 4], [10, 4, 17, 9], [10, 4, 9, 9], [9, 9, 5, 9], [9, 9, 15, 4], [15, 4, 17, 9]].forEach(function (l) {
      var n = Math.max(Math.abs(l[2] - l[0]), Math.abs(l[3] - l[1]));
      for (var i = 0; i <= n; i++) x.fillRect(Math.round(l[0] + (l[2] - l[0]) * i / n), Math.round(l[1] + (l[3] - l[1]) * i / n), 1, 1);
    });
    x.fillStyle = '#141018'; x.fillRect(8, 2, 4, 1); x.fillRect(14, 2, 1, 3); x.fillRect(13, 1, 3, 1); // Sattel, Lenker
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
  var GROUND_TUCK = 6;
  // ---------- Halloween-Nebel: Schwaden in Pixel-Optik, ziehen langsam, liegen vor den Häusern, hinter Ulli ----------
  var FOG_STRENGTH = 1; // mittel (1.6 = dicht)
  var fogTiles = null;
  function makeFogTile(seed, h, dens) {
    var W = 432, c = document.createElement('canvas'); c.width = W; c.height = h; var x = c.getContext('2d');
    for (var yy = 0; yy < h; yy += 2) for (var xx = 0; xx < W; xx += 2) {
      var a = 2 * Math.PI * xx / W;
      var n = 0.5 + 0.28 * Math.sin(3 * a + seed) + 0.17 * Math.sin(7 * a + seed * 2.3) + 0.1 * Math.sin(13 * a + seed * 4.1);
      var v = 1 - Math.abs(yy - h * 0.55) / (h * 0.55);           // in der Mitte am dichtesten
      var d = Math.max(0, n * v - 0.25) * dens + (hash(xx * 0.37 + yy * 1.7 + seed) - 0.5) * 0.06;
      if (d <= 0.02) continue;
      x.fillStyle = 'rgba(200, 190, 225, ' + Math.min(0.75, d).toFixed(3) + ')';
      x.fillRect(xx, yy, 2, 2);
    }
    return c;
  }
  function drawFog() {
    if (!fogTiles) fogTiles = [makeFogTile(1.3, 40, 0.8 * FOG_STRENGTH), makeFogTile(4.7, 32, 0.9 * FOG_STRENGTH), makeFogTile(2.2, 26, 0.8 * FOG_STRENGTH)];
    var t = performance.now() / 1000, base = GROUND - 28 - 28;       // Unterkante der Häuser
    var layers = [[fogTiles[0], base - 46, 0.45, 6], [fogTiles[1], base - 24, 0.6, -4], [fogTiles[2], base - 4, 0.8, 9]];
    for (var i = 0; i < layers.length; i++) {
      var L2 = layers[i], img = L2[0];
      var o = ((Math.floor(scrollX * L2[2] + t * L2[3])) % img.width + img.width) % img.width;
      var bob = Math.round(Math.sin(t * 0.6 + i * 2) * 2);
      bctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 0.8 + i);
      for (var xx = -o; xx < C.WORLD_W; xx += img.width) bctx.drawImage(img, xx, L2[1] + bob);
    }
    bctx.globalAlpha = 1;
  }  // ---------- Ferne Landschaft hinter den Häusern (Hintergrund von ChatGPT) ----------
  // Datei je Welt (Ostern nutzt Frühling); null = kein Hintergrund. Läuft mit 30 % der Geschwindigkeit, steht auf der Hauskante.
  var FAR_FOR = { fruehling: 'fruehling', ostern: 'fruehling', sommer: 'sommer', herbst: 'herbst', hochwasser: 'herbst', halloween: 'halloween', winter: 'winter', weihnachten: 'weihnachten', geburtstag: 'geburtstag' };
  var FAR_PARALLAX = 0.3, farImgs = {};
  function farImage(w) {
    var f = FAR_FOR[w];
    if (!f) return null;
    if (!farImgs[f]) { farImgs[f] = new Image(); farImgs[f].src = 'img/hintergrund/' + f + '.png'; }
    return farImgs[f].naturalWidth ? farImgs[f] : null;
  }
  function drawFarLand(w) {
    var im = farImage(w);
    if (!im) return;
    var bw = im.naturalWidth, y = GROUND - 28 - 28 - im.naturalHeight + 4;
    var o = ((Math.floor(scrollX * FAR_PARALLAX)) % bw + bw) % bw;
    for (var x = -o; x < C.WORLD_W; x += bw) bctx.drawImage(im, x, y);
  }
  var shadeCache = {};
  function shaded(src, key, amount) {
    if (!amount) return src;
    if (!shadeCache[key]) {
      var c = document.createElement('canvas'); c.width = src.width; c.height = src.height; var x = c.getContext('2d');
      x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-atop';
      x.fillStyle = 'rgba(16, 18, 48, ' + amount + ')'; x.fillRect(0, 0, c.width, c.height);
      shadeCache[key] = c;
    }
    return shadeCache[key];
  }
  function housePale(hs, set, w) {
    hs.paleW = hs.paleW || {};
    var key = set + '/' + w;
    if (!hs.paleW[key]) hs.paleW[key] = pale(hs.src ? hs.src[set] : hs.img, hazeFor(w));
    return hs.paleW[key];
  }
  var WAVER_SPR = S.WAVER.map(makeSprite);
  var WAVER_XMAS_SPR = S.WAVER_XMAS.map(makeSprite);
  function darker(src) {
    var c = document.createElement('canvas'); c.width = src.width; c.height = src.height; var x = c.getContext('2d');
    x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(16, 18, 48, 0.3)'; x.fillRect(0, 0, c.width, c.height);
    return c;
  }
  var WAVER_NIGHT = WAVER_SPR.map(darker), WAVER_XMAS_NIGHT = WAVER_XMAS_SPR.map(darker);
  var propCache = {}, nightHouses = [], frontAt = [], wavers = [], glowAt = [], lampsLit = [], signsAt = [], drivesAt = [], plazasAt = [], pathsAt = [], binsAt = [], carsAt = [], tracksAt = [];
  var layer = document.createElement('canvas'), lctx = layer.getContext('2d');
  // „Blass“: Farben und Kontrast des Hintergrunds einmalig verringern und leicht in die Himmelsfarbe
  // mischen (Dunst), damit Ulli und die Hindernisse sich abheben. Die Grafiken bleiben dabei deckend –
  // echte Durchsichtigkeit ließ Rasen und Himmel durch Büsche, Zwerge und Autos scheinen.
  // Einstellung „schwächer“: Häuser tagsüber etwas weniger Farbe, damit Ulli und Hindernisse sich abheben
  // (Originalfarben wären 0 / 1 / 1; nachts dämpft schon die Dunkelheit, dort wird nichts verändert)
  var BG_HAZE = 0.12, BG_SAT = 0.75, BG_CONTRAST = 0.9;
  function hexRgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function hazeFor(w) { var L = WORLD_LOOK[w]; return L.night >= 0.4 ? null : hexRgb(L.sky[2]); } // nachts dämpft schon die Dunkelheit
  function pale(src, haze) {
    var c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    var x = c.getContext('2d'); x.drawImage(src, 0, 0);
    if (!haze) return c; // Nachtwelten: unverändert, dort dämpft schon die Dunkelheit
    try {
      var d = x.getImageData(0, 0, c.width, c.height), p = d.data;
      for (var i = 0; i < p.length; i += 4) {
        var g = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2];
        for (var k = 0; k < 3; k++) {
          var v = g + (p[i + k] - g) * BG_SAT;
          v = 128 + (v - 128) * BG_CONTRAST;
          if (haze) v = v + (haze[k] - v) * BG_HAZE;
          p[i + k] = Math.max(0, Math.min(255, v));
        }
      }
      x.putImageData(d, 0, 0);
    } catch (e) { /* lokal als Datei geöffnet: Bild bleibt unverändert */ }
    return c;
  }
  // Schilderschrift: breitere Buchstaben (M, N, W), damit der Straßenname lesbar bleibt
  var SIGN_FONT = {
    B: ['110', '101', '110', '101', '110'], U: ['101', '101', '101', '101', '111'], S: ['011', '100', '010', '001', '110'],
    C: ['011', '100', '100', '100', '011'], H: ['101', '101', '111', '101', '101'], L: ['100', '100', '100', '100', '111'],
    E: ['111', '100', '110', '100', '111'], G: ['011', '100', '101', '101', '011'],
    M: ['10001', '11011', '10101', '10001', '10001'], W: ['10001', '10001', '10101', '11011', '10001'],
    N: ['1001', '1101', '1011', '1001', '1001'], 'Ü': ['101', '101', '101', '101', '111'],
    I: ['111', '010', '010', '010', '111'], D: ['110', '101', '101', '101', '110'], T: ['111', '010', '010', '010', '010'],
    R: ['110', '101', '110', '101', '101'], A: ['010', '101', '111', '101', '101']
  };
  function makeSign(txt) {
    var tw = 0, i;
    for (i = 0; i < txt.length; i++) tw += SIGN_FONT[txt[i]][0].length + 1;
    tw -= 1;
    var W = tw + 8, H = 50, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    var mid = Math.floor(W / 2);
    x.fillStyle = '#141018'; x.fillRect(mid - 2, 13, 4, H - 13);
    x.fillStyle = '#7a7884'; x.fillRect(mid - 1, 14, 2, H - 14);
    x.fillStyle = '#141018'; x.fillRect(0, 0, W, 14);
    x.fillStyle = '#ffffff'; x.fillRect(1, 1, W - 2, 12);
    x.fillStyle = '#141018'; x.fillRect(2, 2, W - 4, 1); x.fillRect(2, 11, W - 4, 1); x.fillRect(2, 2, 1, 10); x.fillRect(W - 3, 2, 1, 10);
    var px = 4;
    for (i = 0; i < txt.length; i++) {
      var g = SIGN_FONT[txt[i]];
      for (var r = 0; r < 5; r++) for (var k = 0; k < g[r].length; k++) if (g[r][k] === '1') x.fillRect(px + k, 5 + r, 1, 1);
      if (txt[i] === 'Ü') { x.fillRect(px, 4, 1, 1); x.fillRect(px + 2, 4, 1, 1); }
      px += g[0].length + 1;
    }
    return c;
  }
  function paleW2(c) { return c; }
  function propSprites(w) {
    if (!propCache[w]) {
      var L = WORLD_LOOK[w], hz = hazeFor(w);
      var paleW = function (c) { return pale(c, hz); }, hillSrc, gardenSrc;
      propCache[w] = { Bl: L.tree.lights ? makeTreeLights(L.tree, true) : null, bl: L.tree.lights ? makeTreeLights(L.tree, false) : null,
        B: paleW(makeTree(L.tree, true)), b: paleW(makeTree(L.tree, false)), h: paleW(makeBush(L.tree)), L: paleW(makeLamp(L.night >= 0.4)), S: makeSign(L.lind ? 'LINDENSTRASSE' : 'BUSCHMÜHLENWEG'),
        M: paleW(makeBins([LID.black], L.tree.snow)), T: paleW(makeBins([LID.black, LID.blue], L.tree.snow)),
        Y: paleW(makeBins([LID.yellow], L.tree.snow)), R: paleW(makeBins([LID.black, LID.blue, LID.brown], L.tree.snow)),
        E: paleW(makeGarage(L.tree.snow)),
        Z: w === 'weihnachten' ? paleW(rowsCanvas(S.SANTA, { K: '#141018', R: '#d8282c', W: '#f4f4f4', S: '#ffbe86', Y: '#ffd23c' }))
          : w === 'halloween' ? paleW(rowsCanvas(S.VAMPIRE, { K: '#141018', R: '#b8182c', W: '#f4f4f4', S: '#e8e4f0' })) : paleW(makeGnome()), K: paleW(makeCatBins(L.tree.snow)), F: paleW(makeBike()),
        P: w === 'weihnachten' ? makeMarket() : w === 'halloween' ? paleW(makeGraveyard()) : paleW(makeBusStop(L.tree.snow)), C: paleW(makeCar()), V: paleW(makeCar(true)), W: paleW(makeGarageRow(L.tree.snow)), X: paleW(hillSrc = makeStairs(L.tree)), Xl: hillSrc.lights, Q: paleW(gardenSrc = makeGarden(L.tree)), Ql: gardenSrc.lights,
        G: makeYellowBin(L.tree.snow), fences: {} };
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
    'Ü': '101000101101111', '!': '010010010000010', ':': '000010000010000', '-': '000000111000000', '.': '000000000000010', ' ': '000000000000000'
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
  // iPhone/iPad: Ton gibt es erst, wenn er innerhalb einer „echten“ Nutzeraktion freigeschaltet wurde.
  // Safari zählt dafür touchend/click, nicht das Aufsetzen des Fingers (pointerdown) – deshalb wird bei
  // beidem freigeschaltet und zusätzlich ein stummer Ton abgespielt. Mit audioSession „playback“ spielt der
  // Ton auch, wenn der Stummschalter am iPhone aktiv ist (Lautstärke über die Tasten regelbar, Ton-Knopf im Spiel).
  var audio = null, audioUnlocked = false;
  function ensureAudio() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ältere iOS-Versionen */ }
    if (!audio) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audio = new AC();
    }
    if (audio.state !== 'running') { try { audio.resume(); } catch (e) { /* egal */ } }
    if (!audioUnlocked) {
      try {
        var b = audio.createBuffer(1, 1, 22050), src = audio.createBufferSource();
        src.buffer = b; src.connect(audio.destination); src.start(0);
        audioUnlocked = audio.state === 'running';
      } catch (e) { /* egal */ }
    }
  }
  ['touchend', 'click', 'pointerup', 'keydown'].forEach(function (ev) { document.addEventListener(ev, ensureAudio, true); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && audio && audio.state !== 'running') { try { audio.resume(); } catch (e) { /* egal */ } } });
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
    splash: function () { noise(0.3, 0.3); tone('sine', 500, 120, 0.25, 0.08); },
    slip: function () { tone('square', 900, 1400, 0.18, 0.05); tone('square', 300, 70, 0.35, 0.08, 0.15); },
    milestone: function () { tone('square', 660, 660, 0.07, 0.06); tone('square', 990, 990, 0.1, 0.06, 0.08); },
    click: function () { tone('square', 500, 500, 0.04, 0.05); },
    sob: function () { tone('triangle', 620, 430, 0.28, 0.07, 0.3); tone('triangle', 600, 400, 0.32, 0.07, 0.65); tone('triangle', 560, 330, 0.5, 0.07, 1.05); }   // Weinen: drei Schluchzer
  };

  // ---------- Musik (8-bit, nur in einzelnen Welten, läuft nur während einer Runde) ----------
  // Noten als [MIDI-Nummer oder null für Pause, Länge in Schlägen]; Bass läuft taktweise mit.
  function bars(list) { return list; }
  var SONGS = {
    // Happy Birthday („Good Morning to All“, Mildred und Patty Hill, gemeinfrei) – eigene 8-bit-Fassung, C-Dur, 3/4-Takt.
    // Beginnt mit dem Auftakt „Hap-py“; der Schlusston ist so lang, dass mit dem Auftakt der Wiederholung der Takt voll wird.
    // Begleitung als eigene tiefe Stimme im Walzertakt: Grundton, dann zweimal der Akkord (C, G7, C7, F)
    geburtstag: {
      beat: 0.42,
      melody: bars([
        [67, 0.75], [67, 0.25],
        [69, 1], [67, 1], [72, 1], [71, 2], [67, 0.75], [67, 0.25],
        [69, 1], [67, 1], [74, 1], [72, 2], [67, 0.75], [67, 0.25],
        [79, 1], [76, 1], [72, 1], [71, 1], [69, 1], [77, 0.75], [77, 0.25],
        [76, 1], [72, 1], [74, 1], [72, 2]
      ]),
      low: [
        [null, 1],
        [48, 1], [[52, 55], 1], [[52, 55], 1], [43, 1], [[50, 53], 1], [[50, 53], 1],
        [43, 1], [[50, 53], 1], [[50, 53], 1], [48, 1], [[52, 55], 1], [[52, 55], 1],
        [48, 1], [[52, 58], 1], [[52, 58], 1], [41, 1], [[53, 57], 1], [[53, 57], 1],
        [48, 1], [[52, 55], 1], [[47, 53], 1], [48, 1], [[52, 55], 1]
      ]
    },
    // Jingle Bells (James Lord Pierpont, 1857, gemeinfrei) – eigene einfache 8-bit-Fassung, C-Dur
    weihnachten: {
      beat: 0.34,
      melody: bars([
        [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
        [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5],
        [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
        [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
        [77, 1], [77, 1], [77, 1], [77, 1], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5],
        [79, 1], [79, 1], [77, 1], [74, 1], [72, 4]
      ]),
      bass: ['C', 'C', 'C', 'C', 'F', 'C', 'G', 'G', 'C', 'C', 'C', 'C', 'F', 'C', 'G', 'C'],
      chords: { C: [48, 55], F: [53, 60], G: [55, 62] }
    },
    // „Der Frühling“ aus den Vier Jahreszeiten (Antonio Vivaldi, 1725, gemeinfrei) – 8-bit-Fassung nach den
    // vom Nutzer bereitgestellten Noten (E-Dur, Viertel = 100): Takte 2–6 mit Wiederholungen
    ostern: {
      beat: 0.6,
      melody: bars([
        // Takt 2 (zweimal): Gis Gis Gis Fis-E, H, H-A
        [80, 0.5], [80, 0.5], [80, 0.5], [78, 0.25], [76, 0.25], [83, 1.5], [83, 0.25], [81, 0.25],
        [80, 0.5], [80, 0.5], [80, 0.5], [78, 0.25], [76, 0.25], [83, 1.5], [83, 0.25], [81, 0.25],
        // Takt 3: Gis-A-H A Gis Fis Dis H E
        [80, 0.25], [81, 0.25], [83, 0.5], [81, 0.5], [80, 0.5], [78, 0.5], [75, 0.5], [71, 0.5], [76, 0.5],
        // Takt 4 = Takt 2
        [80, 0.5], [80, 0.5], [80, 0.5], [78, 0.25], [76, 0.25], [83, 1.5], [83, 0.25], [81, 0.25],
        // Takt 5: Gis-A-H A Gis Fis, Pause, E
        [80, 0.25], [81, 0.25], [83, 0.5], [81, 0.5], [80, 0.5], [78, 1], [null, 0.5], [76, 0.5],
        // Takt 6 (zweimal): Gis-A-H A Gis A H Gis E
        [80, 0.25], [81, 0.25], [83, 0.5], [81, 0.5], [80, 0.5], [81, 0.5], [83, 0.5], [80, 0.5], [76, 0.5],
        [80, 0.25], [81, 0.25], [83, 0.5], [81, 0.5], [80, 0.5], [81, 0.5], [83, 0.5], [80, 0.5], [76, 0.5]
      ]),
      bass: ['E', 'E', 'B', 'E', 'B', 'E', 'E'],
      chords: { E: [52, 59], B: [47, 54] }
    },
    // Toccata d-Moll BWV 565 (Johann Sebastian Bach, gemeinfrei) – 8-bit-Fassung der ersten zwei Takte nach den
    // vom Nutzer bereitgestellten Noten: dreimal der Ruf (A-G-A, Lauf abwärts), jeweils eine Oktave tiefer, dann
    // Orgelpunkt D mit aufsteigendem verminderten Akkord und Auflösung nach D-Dur. Fermaten verkürzt.
    // Statt Akkordbegleitung eine eigene tiefe Stimme (low): wie auf der Orgel eine Oktave tiefer mitgespielt.
    halloween: {
      beat: 0.5,
      melody: bars([
        [81, 0.25], [79, 0.25], [81, 0.75], [null, 0.75], [79, 0.2], [77, 0.2], [76, 0.2], [74, 0.2], [73, 0.6], [74, 1.5], [null, 1],
        [69, 0.25], [67, 0.25], [69, 0.75], [null, 0.75], [64, 0.25], [65, 0.25], [61, 0.5], [62, 1.5], [null, 1],
        [57, 0.25], [55, 0.25], [57, 0.75], [null, 0.75], [55, 0.2], [53, 0.2], [52, 0.2], [50, 0.2], [49, 0.6], [50, 1.5], [null, 0.5],
        [49, 0.25], [52, 0.25], [55, 0.25], [58, 0.25], [61, 0.25], [64, 0.25], [73, 0.25], [76, 1.75], [74, 2.5], [null, 1.5]
      ]),
      low: [
        [69, 0.25], [67, 0.25], [69, 0.75], [null, 0.75], [67, 0.2], [65, 0.2], [64, 0.2], [62, 0.2], [61, 0.6], [62, 1.5], [null, 1],
        [57, 0.25], [55, 0.25], [57, 0.75], [null, 0.75], [52, 0.25], [53, 0.25], [49, 0.5], [50, 1.5], [null, 1],
        [45, 0.25], [43, 0.25], [45, 0.75], [null, 0.75], [43, 0.2], [41, 0.2], [40, 0.2], [38, 0.2], [37, 0.6], [38, 1.5], [null, 0.5],
        [38, 3.5], [[50, 54, 57], 2.5], [null, 1.5]
      ]
    }
  };
  function midiHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  var music = null; // { song, gain, mi, bi, mt, bt }
  function musicNote(type, m, t, dur, vol, gain) {
    var o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(midiHz(m), t);
    g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + dur * 0.75); g.gain.linearRampToValueAtTime(0.0001, t + dur * 0.95);
    o.connect(g); g.connect(gain); o.start(t); o.stop(t + dur);
  }
  function musicStart(song, fromStart) {
    if (!audio) return;
    if (music && music.song === song) return;
    musicStop();
    var gain = audio.createGain(); gain.gain.value = 1; gain.connect(audio.destination);
    var keep = !fromStart && lastMusic && lastMusic.song === song ? lastMusic : null;
    music = { song: song, gain: gain, mi: keep ? keep.mi : 0, bi: keep ? keep.bi : 0, mt: audio.currentTime + 0.08, bt: audio.currentTime + 0.08 };
    if (song.low) { music.mi = 0; music.bi = 0; }   // eigene tiefe Stimme: nach einer Pause von vorn, damit beide Stimmen im Gleichschritt bleiben
  }
  var lastMusic = null;
  function musicStop() {
    if (!music) return;
    var g = music.gain;
    try { g.gain.setValueAtTime(g.gain.value, audio.currentTime); g.gain.linearRampToValueAtTime(0.0001, audio.currentTime + 0.12); } catch (e) { /* egal */ }
    setTimeout(function () { try { g.disconnect(); } catch (e) { /* egal */ } }, 300);
    lastMusic = music; music = null;
  }
  function musicTick() {
    if (!music || !audio) return;
    var S2 = music.song, ahead = audio.currentTime + 0.6;
    while (music.mt < ahead) {
      var n = S2.melody[music.mi % S2.melody.length], d = n[1] * S2.beat;
      if (n[0] !== null) musicNote('square', n[0], music.mt, d, 0.035, music.gain);
      music.mt += d; music.mi = (music.mi + 1) % S2.melody.length;
    }
    while (music.bt < ahead && S2.low) {   // eigene tiefe Stimme (Ton, Akkord als Liste oder Pause)
      var ln = S2.low[music.bi % S2.low.length], ld = ln[1] * S2.beat;
      [].concat(ln[0] === null ? [] : ln[0]).forEach(function (m) { musicNote('triangle', m, music.bt, ld, 0.06, music.gain); });
      music.bt += ld; music.bi = (music.bi + 1) % S2.low.length;
    }
    while (music.bt < ahead && !S2.low) {
      var ch = S2.chords[S2.bass[Math.floor(music.bi / 4) % S2.bass.length]];
      musicNote('triangle', ch[music.bi % 2], music.bt, S2.beat, 0.06, music.gain);
      music.bt += S2.beat; music.bi = (music.bi + 1) % (S2.bass.length * 4);
    }
  }
  var musicRound = -1;
  function updateMusic() {
    var song = SONGS[currentWorld()];
    var want = song && !muted && state.mode === 'running';
    if (want) { musicStart(song, musicRound !== roundNo); musicRound = roundNo; musicTick(); }
    else musicStop();
  }
  var roundNo = 0;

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
  var VIEW_H = 400, GROUND = 300, safeTop = 0, gameW = window.innerWidth;

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    // Spielfeld höchstens so breit wie bei einem Handy im Hochformat (Seitenverhältnis 0,6);
    // auf dem iPad (und im Querformat) entstehen Ränder links und rechts, das Spiel selbst bleibt gleich
    var ch = window.innerHeight, cw = Math.min(window.innerWidth, Math.round(ch * 0.6));
    var side = Math.floor((window.innerWidth - cw) / 2);
    canvas.style.left = side + 'px'; canvas.style.top = '0px';
    document.documentElement.style.setProperty('--side', side + 'px');
    document.documentElement.classList.toggle('wide', side > 0);
    gameW = cw;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
    var scale = cw / C.WORLD_W;
    VIEW_H = Math.ceil(ch / scale);
    buf.width = C.WORLD_W; buf.height = VIEW_H;
    var probe = document.getElementById('safe');
    safeTop = Math.ceil((probe ? probe.offsetHeight : 0) / scale);
    // Ulli läuft bei ca. 60 % der Höhe, damit der Daumen unten nicht das Spielfeld verdeckt.
    // Auf kurzen Bildschirmen so hoch wie möglich, ohne dass Titel und Text in die Häuser laufen.
    GROUND = Math.max(Math.round(VIEW_H * 0.6), safeTop + 275);
    K = Math.max(1, Math.floor(canvas.width / C.WORLD_W));
    up.width = C.WORLD_W * K; up.height = VIEW_H * K;
    uctx.imageSmoothingEnabled = false;
    ctx.imageSmoothingEnabled = true;
    bctx.imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', resize);

  // ---------- Zustand ----------
  var state = G.newState({ sizes: obstaclesFor(currentWorld()).sizes, level: level });
  var scrollX = 0;        // für Hintergrund-Parallax
  var particles = [];
  var dumbbell = null;    // fallende Hantel nach dem Treffer
  var fall = null;        // Ausrutschen: { kind: 'splash' | 'ice' }
  var drops = [];         // Spritzer
  var newRecord = false;

  function onEvents() {
    for (var i = 0; i < state.events.length; i++) {
      var e = state.events[i];
      if (e === 'jump') SFX.jump();
      if (e === 'milestone') SFX.milestone();
      if (e === 'hit') {
        var w = currentWorld(), lowOwn = S.WORLD_OBSTACLES[w] && S.WORLD_OBSTACLES[w].low;
        fall = null;
        if (state.hitKind === 'low' && lowOwn && w === 'herbst') fall = { kind: 'splash' };
        if (state.hitKind === 'low' && lowOwn && w === 'winter') fall = { kind: 'ice' };
        if (WORLD_LOOK[w].water) fall = { kind: 'boat' };   // Hochwasser: bei jedem Zusammenstoß kentert das Boot
        if (WORLD_LOOK[w].kid) {                            // der kleine Ulli fällt nach vorn und weint
          fall = { kind: 'kid', ox: null };                 // ox: linke Kante des Hindernisses am Boden, vor dem er landet
          var me0 = G.ulliBox(state);
          state.obstacles.forEach(function (o) { if (o.kind !== 'fly' && o.x + o.w > me0.x && (fall.ox === null || o.x < fall.ox)) fall.ox = o.x; });
        }
        if (fall && (fall.kind === 'splash' || fall.kind === 'boat')) {
          SFX.splash();
          for (var d = 0; d < 16; d++) drops.push({
            x: C.ULLI_X + 14 + (Math.random() * 16 - 4), y: GROUND - 2 - (fall.kind === 'boat' ? Math.round(state.y) : 0), vx: (Math.random() * 2 - 1) * 70 + 20,
            vy: -(80 + Math.random() * 120), col: Math.random() < 0.4 ? '#e8f6ff' : '#5f86aa', life: 0.9
          });
        } else if (fall && fall.kind === 'ice') {
          SFX.slip();
          for (var d2 = 0; d2 < 8; d2++) drops.push({
            x: C.ULLI_X + 14 + Math.random() * 10, y: GROUND - 1, vx: 30 + Math.random() * 60, vy: -(20 + Math.random() * 50),
            col: '#e8f6ff', life: 0.5
          });
        } else if (fall && fall.kind === 'kid') { SFX.hit(); SFX.sob(); }
        else SFX.hit();
        if (!WORLD_LOOK[w].kid) dumbbell = { x: C.ULLI_X + (WORLD_LOOK[w].water ? BOAT_DX + 2 : 1), y: state.y + 14, vx: -30, vy: 90, landed: false, bounces: 0 };
        if (state.score > hi) { hi = state.score; save(hiKey(state.level, w), hi); newRecord = true; } else newRecord = false;
        if (navigator.vibrate) { try { navigator.vibrate(60); } catch (err) { /* egal */ } }
      }
    }
  }

  function updateDrops(dt) {
    for (var i = drops.length - 1; i >= 0; i--) {
      var p = drops[i];
      p.life -= dt; p.vy += 600 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.life <= 0 || p.y > GROUND + 2) drops.splice(i, 1);
    }
  }

  function updateDumbbell(dt) {
    if (!dumbbell) return;
    var d = dumbbell;
    if (!d.landed) {
      d.vy -= C.GRAVITY * dt; d.y += d.vy * dt; d.x += d.vx * dt;
      if (d.y <= 0) {
        d.y = 0;
        if (WORLD_LOOK[currentWorld()].water) { d.landed = true; d.vy = 0; d.bounces = 1; return; }   // Ruder schwimmt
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
    if (fx === 'rain') {                              // Regen: schnelle, schräge Striche (1 × 4 Pixel), ohne Schaukeln
      for (var rn = Math.random() < (90 * dt) % 1 ? Math.ceil(90 * dt) : Math.floor(90 * dt); rn > 0; rn--) particles.push({
        x: Math.random() * (C.WORLD_W + 80), y: -6 - Math.random() * 20, vy: 170 + Math.random() * 40, vx: -40,
        ph: 0, col: L.fxCol[0], s: 1, l: 4, rain: true
      });
    }
    var run = state.mode === 'running' ? state.speed * 0.3 : 0;
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.ph += dt * 2;
      p.x += (p.vx - run + (p.rain ? 0 : Math.sin(p.ph) * 8)) * dt; p.y += p.vy * dt;
      if (p.y > (p.rain ? p.end || (p.end = GROUND - 56 + Math.random() * 90) : GROUND) || p.x < -6) particles.splice(i, 1);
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
    drawFarLand(w);
    if (L.water) { bctx.fillStyle = 'rgba(150, 158, 162, 0.55)'; bctx.fillRect(0, 0, C.WORLD_W, GROUND - 56); }   // Regenwetter: Himmel und Ferne grau verhangen (gleiche Farben wie Herbst darunter)
    if (w === 'weihnachten') { bctx.fillStyle = '#fff6c8'; for (var s = 0; s < 18; s++) bctx.fillRect((s * 53) % C.WORLD_W, safeTop + 20 + (s * 37) % 120, 1, 1); }
    // Ulli läuft am unteren Rand eines breiten Gehwegs, dahinter Rasen, dahinter die Häuser.
    var WALKH = 30, GRASS = 28; // Rasen so breit, dass die Bienen davor fliegen und nicht vor den Häusern
    var walkTop = GROUND - 28;
    var top = walkTop - GRASS; // Unterkante Häuser
    // Häuser und Bäume kommen in eine eigene Ebene, die blass und leicht durchsichtig über den Himmel gelegt wird
    var main = bctx;
    if (layer.width !== buf.width || layer.height !== buf.height) { layer.width = buf.width; layer.height = buf.height; }
    bctx = lctx; bctx.clearRect(0, 0, layer.width, layer.height);
    if (L.lind) drawLind(w, top);
    else if (housesReady) {
      vehAt.length = 0; sandAt.length = 0; lampsLit.length = 0; glowAt.length = 0; nightHouses.length = 0; frontAt.length = 0; wavers.length = 0; plazasAt.length = 0; drivesAt.length = 0; pathsAt.length = 0; binsAt.length = 0; carsAt.length = 0; tracksAt.length = 0;
      var off = ((Math.floor(scrollX * HOUSE_PARALLAX) + startOffset) % streetW + streetW) % streetW;
      for (var rep2 = 0; rep2 < 2; rep2++) {
        var psBack = propSprites(w);
        for (var nb = 0; nb < props.length; nb++) {
          if (props[nb].kind !== 'X' && props[nb].kind !== 'Q') continue;
          var imgB = psBack[props[nb].kind], pxB = props[nb].cx - off + rep2 * streetW - Math.floor(imgB.width / 2);
          if (pxB > C.WORLD_W || pxB + imgB.width < 0) continue;
          bctx.drawImage(imgB, pxB, top - imgB.height);
          if (props[nb].kind === 'X' && psBack.Xl) glowAt.push([psBack.Xl, pxB, top - imgB.height]); // Lichterketten am Hang leuchten nachts
          if (props[nb].kind === 'Q' && psBack.Ql) glowAt.push([psBack.Ql, pxB, top - imgB.height]); // und im Garten
          if (props[nb].kind === 'X') plazasAt.push(pxB + Math.floor(imgB.width / 2));   // halbrunder Platz vor der Treppe
          else { var gcx = pxB + Math.floor(imgB.width / 2); drivesAt.push(gcx - 12); binsAt.push(gcx - 6); carsAt.push([gcx - 13, 'C']); } // Einfahrt mit SUV und gelber Tonne vor dem Garten
        }
        for (var h = 0; h < houses.length; h++) {
          var hs = houses[h], hx = hs.x - off + rep2 * streetW;
          if (hx > C.WORLD_W || hx + hs.img.width < 0) continue;
          var set = L.set || 'sommer', nativeNight = !!(NIGHT_SETS[set] && hs.native && hs.native[set]);
          var hp = housePale(hs, set, w);
          // Rasen reicht ein paar Pixel unter das Haus: zwischen runden Büschen am Hausfuß scheint sonst Himmel
          // durch, und das Haus wirkt, als würde es schweben (nur hinter dem Haus, nicht in den Lücken)
          if (!(HOUSE_EXTRA[hs.id] && HOUSE_EXTRA[hs.id].noTuck)) {
            bctx.globalCompositeOperation = 'destination-over';
            bctx.fillStyle = L.lawn[0]; bctx.fillRect(hx, top - GROUND_TUCK, hs.img.width, GROUND_TUCK);
            bctx.globalCompositeOperation = 'source-over';
          }
          // unten bündig mit der eigenen Höhe: Jahreszeiten sind so breit wie das Sommerbild, aber z. B. mit Schnee auf dem Dach etwas höher
          var hy = top - hp.height;
          if (nativeNight) nightHouses.push([hp, hx, hy]); // nachher, nicht abgedunkelt
          else bctx.drawImage(hp, hx, hy);
          if (L.lit && !nativeNight) { var lc = lightsCanvas(hs.lights[set], L.lit); if (lc) glowAt.push([lc, hx, hy]); }
          if (L.water && VEH_SPOT[hs.id] !== undefined) vehAt.push([hx + Math.round(hs.img.width / 2), VEH_SPOT[hs.id]]);
          if (L.water && SAND_SPOT[hs.id]) sandAt.push(hx + Math.round(hs.img.width * SAND_SPOT[hs.id]));
          var ex = HOUSE_EXTRA[hs.id];
          if (ex && ex.waver) wavers.push(hx + Math.round(hs.img.width * ex.waver));
          if (ex && ex.fence) {
            var fw = hs.img.width + 8, gx = Math.round(hs.img.width * ex.gate) + 4, ps0 = propSprites(w);
            if (!ps0.fences[h]) ps0.fences[h] = pale(makeFence(fw, gx, L.tree.snow), hazeFor(w));
            if (nativeNight) frontAt.push([ps0.fences[h], hx - 4, top - 11 + 1]); // vor das Nachthaus, das später gezeichnet wird
            else bctx.drawImage(ps0.fences[h], hx - 4, top - 11 + 1);
            pathsAt.push(hx - 4 + gx);
          }
        }
        var ps = propSprites(w);
        if (w === 'weihnachten' && gapRange['11']) {
          ps.bigTree = ps.bigTree || makeBigTree(); ps.sleigh = ps.sleigh || makeSleigh();
          var signP = props.filter(function (q) { return q.kind === 'S'; })[0];
          var btx = signP.cx - 36 - ps.bigTree.width / 2 - off + rep2 * streetW;
          if (btx < C.WORLD_W && btx + ps.bigTree.width > 0) { bctx.drawImage(ps.bigTree, btx, top - ps.bigTree.height); glowAt.push([ps.bigTree, btx, top - ps.bigTree.height]); }
          var g6 = gapRange['07'], slx = (g6[0] + g6[1]) / 2 - ps.sleigh.width / 2 - off + rep2 * streetW;
          if (slx < C.WORLD_W && slx + ps.sleigh.width > 0) bctx.drawImage(ps.sleigh, slx, top - ps.sleigh.height);
        }
        if ((w === 'weihnachten' || w === 'halloween') && gapRange['11']) {
          var alt = w === 'weihnachten' ? (ps.alt = ps.alt || makeMarket2()) : (ps.alt = ps.alt || makeGraveyard2());
          var ax = gapRange['11'][1] - alt.width - 4 - off + rep2 * streetW;
          if (ax < C.WORLD_W && ax + alt.width > 0) { bctx.drawImage(alt, ax, top - alt.height); if (w === 'weihnachten') glowAt.push([alt, ax, top - alt.height]); }
        }
        for (var n = 0; n < props.length; n++) {
          var pr = props[n], img = ps[pr.kind], px = pr.cx - off + rep2 * streetW - Math.floor(img.width / 2);
          if (px > C.WORLD_W || px + img.width < 0) continue;
          if (pr.kind === 'S') { signsAt.push([img, px]); continue; }
          if ((w === 'weihnachten' || w === 'halloween') && pr.gap === '08' && pr.kind !== 'P') continue;
          if ((w === 'weihnachten' || w === 'halloween') && pr.gap === '11' && (pr.kind === 'B' || pr.kind === 'Z')) continue; // Platz für Variante B
          if (w === 'weihnachten' && pr.gap === '11' && (pr.kind === 'b' || pr.kind === 'h')) continue;   // Platz für den großen Baum
          if (w === 'weihnachten' && pr.gap === '07') continue;                                            // Platz für den Schlitten
          if (pr.kind === 'X' || pr.kind === 'Q') continue; // schon hinter den Häusern gezeichnet
          if (pr.kind !== 'C') bctx.drawImage(img, px, top - img.height);
          if (pr.kind === 'L') lampsLit.push(px);
          if (pr.kind === 'P' && w === 'weihnachten') glowAt.push([img, px, top - img.height]);
          if ((pr.kind === 'B' || pr.kind === 'b') && ps[pr.kind + 'l']) glowAt.push([ps[pr.kind + 'l'], px, top - img.height]);
          if (pr.kind === 'E') drivesAt.push(px + 6);
          if (pr.kind === 'C') { drivesAt.push(px + 8); binsAt.push(px + 8 + 6); carsAt.push([px + 7, 'C']); } // Auto auf dem Pflaster, gelbe Tonne vorn
          if (pr.kind === 'W') {
            GARAGE_DOORS.forEach(function (d) { tracksAt.push(px + d); });
            carsAt.push([px + GARAGE_DOORS[2] - 13, 'V']);                   // roter Lieferwagen vor der rechten Garage
          }
        }
      }
    } else {
      var fx = Math.floor(scrollX * 0.15) % TILE, nx = Math.floor(scrollX * 0.35) % TILE;
      bctx.drawImage(ly.far, -fx, GROUND - 120); bctx.drawImage(ly.far, TILE - fx, GROUND - 120);
      bctx.drawImage(ly.near, -nx, GROUND - 120); bctx.drawImage(ly.near, TILE - nx, GROUND - 120);
    }
    bctx = main;
    bctx.drawImage(layer, 0, 0);
    bctx.globalAlpha = 1;
    signsAt.forEach(function (q) { bctx.drawImage(q[0], q[1], top - q[0].height); if (L.water) pegelAt.push(q[1] + q[0].width + 6); });
    signsAt.length = 0;
    // Rasenstreifen zwischen Häusern und Gehweg (bei Hochwasser: Wasser, siehe drawWater)
    if (L.water) drawWater(top, L);
    else {
      var gc = L.lawn;
      bctx.fillStyle = gc[0]; bctx.fillRect(0, top, C.WORLD_W, GRASS);
      bctx.fillStyle = gc[1];
      var tx = ((Math.floor(scrollX * 0.85) % 12) + 12) % 12;
      for (var t = -tx; t < C.WORLD_W; t += 12) { bctx.fillRect(t + 2, top + 2, 1, 2); bctx.fillRect(t + 7, top + GRASS - 4, 1, 2); bctx.fillRect(t + 10, top + 5, 2, 1); }
      bctx.fillRect(0, top + GRASS - 1, C.WORLD_W, 1);
      // Halbrunder gepflasterter Platz vor der Treppe, eingefasst von einer niedrigen Steinmauer
      // (von oben gesehen ein Halbkreis, hier in Perspektive: hinten so breit wie die Treppe, vorn am Gehweg am breitesten)
      for (var qi = 0; qi < plazasAt.length; qi++) {
        var pc = plazasAt[qi];
        for (var gy2 = 0; gy2 < GRASS; gy2++) {
          var k2 = (gy2 + 1) / GRASS, half2 = Math.round(12 + 22 * Math.sqrt(1 - (1 - k2) * (1 - k2)));
          bctx.fillStyle = (gy2 % 5 === 4) ? L.joint : L.walk; bctx.fillRect(pc - half2, top + gy2, 2 * half2, 1);
          // Mauer am Rand: 2 Pixel Stein, oben dunkle Kante
          var stone = L.tree.snow ? '#c8d0da' : '#a8a194';
          bctx.fillStyle = stone; bctx.fillRect(pc - half2 - 3, top + gy2, 3, 1); bctx.fillRect(pc + half2, top + gy2, 3, 1);
          bctx.fillStyle = '#7a7468'; bctx.fillRect(pc - half2 - 3, top + gy2, 1, 1); bctx.fillRect(pc + half2 + 2, top + gy2, 1, 1);
          if (gy2 % 4 === 0) { bctx.fillStyle = '#8a8478'; bctx.fillRect(pc - half2 - 2, top + gy2, 1, 1); bctx.fillRect(pc + half2 + 1, top + gy2, 1, 1); }
        }
      }
      // Fahrspuren aus Beton im Rasen vor den Garagen (zwei Streifen je Tor)
      for (var ti = 0; ti < tracksAt.length; ti++) {
        for (var side = -1; side <= 1; side += 2) {
          var sx0 = tracksAt[ti] + side * 5 - 2;
          bctx.fillStyle = L.joint; bctx.fillRect(sx0 - 1, top, 6, GRASS);
          bctx.fillStyle = L.walk; bctx.fillRect(sx0, top, 4, GRASS);
          bctx.fillStyle = L.joint; for (var ty = 6; ty < GRASS; ty += 7) bctx.fillRect(sx0, top + ty, 4, 1);
        }
      }
      // Gartenweg vom Tor zum Gehweg
      for (var pi = 0; pi < pathsAt.length; pi++) {
        bctx.fillStyle = L.joint; bctx.fillRect(pathsAt[pi] - 5, top, 10, GRASS);
        bctx.fillStyle = L.walk; bctx.fillRect(pathsAt[pi] - 4, top, 8, GRASS);
        bctx.fillStyle = L.joint; for (var py = 4; py < GRASS; py += 5) bctx.fillRect(pathsAt[pi] - 4, top + py, 8, 1);
      }
      // Einfahrten: gepflastert vom Garagentor bis zum Gehweg, nach vorn breiter (Perspektive)
      for (var di = 0; di < drivesAt.length; di++) {
        for (var gy = 0; gy < GRASS; gy++) {
          var spread = Math.round(gy * 6 / GRASS), dx0 = drivesAt[di] - spread, dw = 24 + 2 * spread;
          bctx.fillStyle = L.joint; bctx.fillRect(dx0 - 1, top + gy, dw + 2, 1);
          bctx.fillStyle = gy % 6 === 5 ? L.joint : L.walk; bctx.fillRect(dx0, top + gy, dw, 1);
        }
      }
      // Gelbe Tonne, die die Einfahrt blockiert
      for (var bi = 0; bi < binsAt.length; bi++) {
        var yb = propSprites(currentWorld()).G; // bewusst kräftiger als der übrige Hintergrund, damit man sie bemerkt
        bctx.globalAlpha = 0.9; bctx.drawImage(yb, binsAt[bi], walkTop - yb.height + 1); bctx.globalAlpha = 1;
      }
    }
    // Nacht: Häuser und Himmel abdunkeln (Platzhalter, bis es Nachtversionen gibt)
    if (L.night) { bctx.fillStyle = 'rgba(16, 18, 48, ' + L.night + ')'; bctx.fillRect(0, 0, C.WORLD_W, top); }
    if (nightHouses.length) {
      for (var nh = 0; nh < nightHouses.length; nh++) bctx.drawImage(nightHouses[nh][0], nightHouses[nh][1], nightHouses[nh][2]);
      bctx.globalAlpha = 1;
      for (var fi = 0; fi < frontAt.length; fi++) bctx.drawImage(frontAt[fi][0], frontAt[fi][1], frontAt[fi][2]);
    }
    // Autos stehen in der Einfahrt (von vorn). Sie ragen unter die Grenze der Nacht-Abdunkelung,
    // deshalb werden sie danach als Ganzes gleichmäßig abgedunkelt gezeichnet
    for (var ci = 0; ci < carsAt.length; ci++) {
      var car = shaded(propSprites(w)[carsAt[ci][1]], w + carsAt[ci][1], L.night);
      bctx.drawImage(car, carsAt[ci][0], top + 8 - car.height);
    }
    // Winkende Frau steht im Vorgarten vor Haus 3 (vor dem Haus, hinter Ullis Gehweg)
    if (L.water) wavers.length = 0;                     // bei Hochwasser treibt Betzi als Hindernis im Schwimmring
    var wf = Math.floor(performance.now() / 380) % 2, wx = w === 'weihnachten';
    var wset = wx ? (L.night >= 0.4 ? WAVER_XMAS_NIGHT : WAVER_XMAS_SPR) : (L.night >= 0.4 ? WAVER_NIGHT : WAVER_SPR);
    for (var wi = 0; wi < wavers.length; wi++) bctx.drawImage(wset[wf], wavers[wi], top + 5 - wset[wf].height);
    for (var gi = 0; gi < glowAt.length; gi++) bctx.drawImage(glowAt[gi][0], glowAt[gi][1], glowAt[gi][2]);
    if (L.night >= 0.4) { // Laternen leuchten über der Abdunkelung
      for (var li = 0; li < lampsLit.length; li++) {
        var lx0 = lampsLit[li], ly0 = top - 46;
        bctx.fillStyle = 'rgba(255, 236, 160, 0.16)'; bctx.fillRect(lx0 - 7, ly0 - 4, 23, 14); bctx.fillRect(lx0 - 3, ly0 - 7, 15, 20);
        bctx.fillStyle = '#fff2a8'; bctx.fillRect(lx0 + 2, ly0 + 2, 5, 4);
      }
    }

    if (L.water) { drawWaterFront(top); return; }
    if (L.lind) { drawAsphalt(walkTop); return; }
    // Gehweg mit Pflaster, Bordstein, Straße
    var gx = ((Math.floor(scrollX) % 16) + 16) % 16;
    bctx.fillStyle = L.walk; bctx.fillRect(0, walkTop, C.WORLD_W, WALKH);
    bctx.fillStyle = L.joint;
    bctx.fillRect(0, walkTop, C.WORLD_W, 1);
    bctx.fillRect(0, walkTop + 10, C.WORLD_W, 1);
    if (WALKH > 20) bctx.fillRect(0, walkTop + 20, C.WORLD_W, 1);
    for (var x = -gx; x < C.WORLD_W; x += 16) { bctx.fillRect(x, walkTop + 1, 1, 9); bctx.fillRect(x + 8, walkTop + 11, 1, 9); if (WALKH > 20) bctx.fillRect(x, walkTop + 21, 1, 9); }
    if (L.litter) {
      for (var k = 0; k < 9; k++) {
        bctx.fillStyle = L.litter[k % L.litter.length];
        var lx = ((k * 37 - Math.floor(scrollX)) % 216 + 216) % 216;
        bctx.fillRect(lx, walkTop + 3 + (k * 7) % 15, 2, 1);
      }
    }
    bctx.fillStyle = L.mark; bctx.fillRect(0, walkTop + WALKH, C.WORLD_W, 2);   // Bordstein
    bctx.fillStyle = L.joint; bctx.fillRect(0, walkTop + WALKH + 2, C.WORLD_W, 2);
    bctx.fillStyle = L.road; bctx.fillRect(0, walkTop + WALKH + 4, C.WORLD_W, VIEW_H - walkTop - WALKH - 4);
    bctx.fillStyle = L.mark;
    var mx = ((Math.floor(scrollX) % 40) + 40) % 40;
    for (var x2 = -mx; x2 < C.WORLD_W; x2 += 40) bctx.fillRect(x2, walkTop + WALKH + 36, 20, 2); // Mittelstreifen
  }

  // ---------- Geburtstag: Lindenstraße ----------
  // Eigene Straße mit den Häusern A bis J (Kirche J am Ende) und dicht gedrängten Bäumen und Büschen dazwischen.
  // [Bild, Lücke danach]; Lücke kleiner 0 = Bäume stehen dicht am Haus. S = Schild, Rad = Fahrrad,
  // g1 bis g5 = Baumgruppen aus Linden, Fichten und Büschen (zusammengesetzt von tools/geburtstag.py).
  var LIND = [['S', 6], ['g5', 4], ['A', -4], ['g1', -4], ['B', 2], ['g3', 4], ['C', -6], ['g2', 4], ['D', 6], ['Rad', 2], ['g5', 4], ['E', -2],
    ['g4', 0], ['F', 6], ['heuwagen', 2], ['g3', 2], ['G', -4], ['g2', 2], ['H', 0], ['g1', 2], ['I', 4], ['g5', 6], ['J', -2], ['g4', 10]];
  var lindImgs = {}, lindLayout = null;
  LIND.forEach(function (it) {
    var k = it[0];
    if (k === 'S' || k === 'Rad' || lindImgs[k]) return;
    lindImgs[k] = new Image(); lindImgs[k].src = 'img/geburtstag/' + k + '.png';
  });
  function lindLayoutFor(w) {
    if (lindLayout) return lindLayout;
    var ps = propSprites(w), items = [], x = 0, start = 0;
    for (var i = 0; i < LIND.length; i++) {
      var k = LIND[i][0], im = k === 'S' ? ps.S : k === 'Rad' ? ps.F : lindImgs[k];
      if (!im.width) return null;                         // Bilder noch nicht geladen
      if (k === 'S') start = x + Math.floor(im.width / 2) - SIGN_X;
      items.push({ img: k === 'S' ? im : pale(im, hazeFor(w)), x: x, sign: k === 'S' });
      x += im.width + LIND[i][1];
    }
    lindLayout = { items: items, w: x, start: start };
    return lindLayout;
  }
  function drawLind(w, top) {
    vehAt.length = 0; sandAt.length = 0; lampsLit.length = 0; glowAt.length = 0; nightHouses.length = 0; frontAt.length = 0; wavers.length = 0; plazasAt.length = 0; drivesAt.length = 0; pathsAt.length = 0; binsAt.length = 0; carsAt.length = 0; tracksAt.length = 0;
    var lay = lindLayoutFor(w);
    if (!lay) return;
    var off = ((Math.floor(scrollX * HOUSE_PARALLAX) + lay.start) % lay.w + lay.w) % lay.w;
    for (var rep = 0; rep < 2; rep++) {
      for (var i = 0; i < lay.items.length; i++) {
        var it = lay.items[i], px = it.x - off + rep * lay.w;
        if (px > C.WORLD_W || px + it.img.width < 0) continue;
        if (it.sign) signsAt.push([it.img, px]);
        else bctx.drawImage(it.img, px, top + 1 - it.img.height);
      }
    }
  }
  // Durchgehender alter Asphalt ohne Gehweg, mit Rissen und Schlaglöchern (Kachel, läuft mit der Straße mit)
  var asphalt = null;
  function drawAsphalt(walkTop) {
    var L = WORLD_LOOK.geburtstag, TW = 432, TH = 120;
    if (!asphalt) {
      asphalt = document.createElement('canvas'); asphalt.width = TW; asphalt.height = TH;
      var a = asphalt.getContext('2d'), seed = 4;
      var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };   // eigener Zufall: immer gleiche Risse
      a.fillStyle = L.road; a.fillRect(0, 0, TW, TH);
      a.fillStyle = '#46444a'; a.fillRect(0, 0, TW, 1);
      for (var r = 0; r < 18; r++) {                   // Risse
        var x = Math.floor(rnd() * (TW - 30)), y = 4 + Math.floor(rnd() * (TH - 12)), n = 4 + Math.floor(rnd() * 5);
        a.fillStyle = '#343238';
        for (var k = 0; k < n; k++) {
          var nx = x + [-2, -1, 1, 2, 3][Math.floor(rnd() * 5)], ny = Math.max(2, y + [-1, 0, 1][Math.floor(rnd() * 3)]);
          for (var t = 0; t <= 4; t++) a.fillRect(Math.round(x + (nx - x) * t / 4), Math.round(y + (ny - y) * t / 4), 1, 1);
          x = nx; y = ny;
        }
      }
      for (var h = 0; h < 5; h++) {                    // Schlaglöcher
        var hx = 6 + Math.floor(rnd() * (TW - 30)), hy = 6 + Math.floor(rnd() * (TH - 20)), hw = 8 + Math.floor(rnd() * 7);
        a.fillStyle = '#2c2a30'; a.fillRect(hx + 1, hy, hw - 2, 5); a.fillRect(hx, hy + 1, hw, 3);
        a.fillStyle = '#3c3a40'; a.fillRect(hx + 2, hy + 1, hw - 4, 3);
        a.fillStyle = '#78767e'; a.fillRect(hx + 2, hy + 5, hw - 4, 1);
      }
    }
    bctx.fillStyle = L.road; bctx.fillRect(0, walkTop, C.WORLD_W, VIEW_H - walkTop);
    var o = ((Math.floor(scrollX) % TW) + TW) % TW;
    for (var x0 = -o; x0 < C.WORLD_W; x0 += TW) bctx.drawImage(asphalt, x0, walkTop);
  }

  // ---------- Hochwasser ----------
  // Wasser von der Hauskante bis unten, nach unten dunkler, mit wenigen ruhigen Wellenstrichen.
  // Die Häuser stehen 4 Pixel tief im Wasser, davor liegen drei Lagen Sandsäcke.
  var WATER = [[107, 127, 134], [77, 92, 104]], pegelAt = [], waterTop = 0;
  // Fahrzeuge (THW, Feuerwehr) stehen viermal vor Häusern im Wasser; welche Kombination wo steht, wird jede Runde neu gemischt.
  // Sandhaufen mit Säcken stehen vor zwei weiteren Häusern (Anteil der Hausbreite).
  var VEH_SPOT = { '02': 0, '05': 1, '08-02': 2, '10-E': 3 }, SAND_SPOT = { '03': 0.8, '09': 0.3 };
  var VEH_POOL = [['thw'], ['thw', 'thw'], ['thw', 'feuerwehr'], ['feuerwehr', 'thw'], ['feuerwehr']];
  var vehMix = VEH_POOL.slice(0, 4), vehAt = [], sandAt = [], hwImgs = {}, hwSpr = null;
  function mixVehicles() {
    var p = VEH_POOL.slice();
    for (var i = p.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), q = p[i]; p[i] = p[j]; p[j] = q; }
    vehMix = p.slice(0, 4);
  }
  function hwImg(name) {
    if (!hwImgs[name]) { hwImgs[name] = new Image(); hwImgs[name].src = 'img/hochwasser/' + name + '.png'; }
    return hwImgs[name].naturalWidth ? hwImgs[name] : null;
  }
  // Schmuck auf dem Wasser: Schwan an der Häuserkante, Treibgut in der Mitte (weit weg von Ullis Bahn)
  function drawFloaters(ws, t) {
    if (!hwSpr) hwSpr = { swan: makeSprite(S.SWAN), drift: S.DRIFT.map(function (rows) {
      // Treibgut wirkt ausgegraut, wie hinter einem Schleier aus Wasser: lenkt nicht von den Hindernissen ab
      var c = makeSprite(rows), x = c.getContext('2d');
      x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.75; x.fillStyle = waterCol(0.1); x.fillRect(0, 0, c.width, c.height);
      return c;
    }) };
    var P = C.WORLD_W + 160;
    var dx = ((Math.floor(120 - scrollX * HOUSE_PARALLAX - t * 4) % (P + 140)) + P + 140) % (P + 140) - 40;
    bctx.drawImage(hwSpr.swan, dx, ws + 7 - hwSpr.swan.height + (Math.floor(t * 2) % 2));
    // Treibgut hinten im Wasser, weit weg von den Hindernissen: Kiste, Gummistiefel, Ball (alle tiefer als der Schwan)
    var rows = [[20, 0.8, 30], [17, 0.78, 150], [14, 0.76, 260]];
    for (var i = 0; i < hwSpr.drift.length; i++) {
      var im = hwSpr.drift[i], r = rows[i];
      var x = ((Math.floor(r[2] - scrollX * r[1] - t * 2) % P) + P) % P - 30;
      bctx.drawImage(im, x, ws + r[0] - im.height + Math.round(Math.sin(t * 1.5 + i * 2)));
      bctx.fillStyle = waterAt(ws + r[0]); bctx.fillRect(x - 1, ws + r[0] - 2, im.width + 2, 2);   // liegt im Wasser
      bctx.fillStyle = '#a0b2b6'; bctx.fillRect(x - 1, ws + r[0] - 2, im.width + 2, 1);
    }
  }
  function waterAt(y) { return waterCol(Math.min(1, Math.floor((y - waterTop) / 4) * 4 / 120)); }   // Farbe des Wassers in Zeile y
  function waterCol(k) { var a = WATER[0], b = WATER[1]; return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * k); }).join(',') + ')'; }
  function drawWater(top, L) {
    var ws = waterTop = top - 4, t = performance.now() / 1000;
    for (var y = ws; y < VIEW_H; y += 4) { bctx.fillStyle = waterCol(Math.min(1, (y - ws) / 120)); bctx.fillRect(0, y, C.WORLD_W, 4); }
    // Wellenstriche: je Reihe eigener Abstand, weiter vorn schneller (Tiefe), ziehen langsam nach links
    for (var r = 0, wy = ws + 8; wy < VIEW_H; r++, wy += 16) {
      var sp = 0.55 + Math.min(1, (wy - ws) / 70) * 0.45;
      var off = ((Math.floor(scrollX * sp + t * 4 + r * 29) % 61) + 61) % 61;
      for (var x = -off - 61; x < C.WORLD_W; x += 61) {
        bctx.fillStyle = '#8ca0a6'; bctx.fillRect(x, wy, 10, 1);
        bctx.fillStyle = '#a0b2b6'; bctx.fillRect(x + 2, wy - 1, 5, 1);
      }
    }
    // Sandsäcke vor den Häusern (bewegen sich mit den Häusern)
    var so = ((Math.floor(scrollX * HOUSE_PARALLAX)) % 7 + 7) % 7;
    for (var row = 0; row < 3; row++) {
      var sy = ws - 5 - row * 4, sh = row % 2 ? 3 : 0;
      for (var sx = -so - 7 + sh; sx < C.WORLD_W; sx += 7) {
        bctx.fillStyle = '#7a6440'; bctx.fillRect(sx + 1, sy, 5, 5); bctx.fillRect(sx, sy + 1, 7, 3);
        bctx.fillStyle = '#c9b48a'; bctx.fillRect(sx + 1, sy + 1, 5, 3);
        bctx.fillStyle = '#ddcca4'; bctx.fillRect(sx + 2, sy + 1, 2, 1);
      }
    }
    // Pegellatte rechts neben dem Straßenschild: rot-weiß, mit Strichen und gelber Hochwassermarke
    for (var pi = 0; pi < pegelAt.length; pi++) {
      var px = pegelAt[pi], py = ws - 30;
      bctx.fillStyle = '#141018'; bctx.fillRect(px, py, 5, 33);
      bctx.fillStyle = '#ffffff'; bctx.fillRect(px + 1, py + 1, 3, 32);
      bctx.fillStyle = '#e21c2c'; for (var m = 0; m < 30; m += 6) bctx.fillRect(px + 1, py + 1 + m, 3, 3);
      bctx.fillStyle = '#141018'; for (var m2 = 0; m2 < 30; m2 += 3) bctx.fillRect(px + 5, py + m2, m2 % 6 ? 1 : 2, 1);
      bctx.fillStyle = '#ffd23c'; bctx.fillRect(px - 3, ws - 6, 12, 1);
    }
    pegelAt.length = 0;
    var sand = hwImg('sandhaufen');
    if (sand) for (var si = 0; si < sandAt.length; si++) bctx.drawImage(sand, sandAt[si] - (sand.width >> 1), ws + 3 - sand.height);
    for (var vi = 0; vi < vehAt.length; vi++) {
      var combo = vehMix[vehAt[vi][1]], imgs = combo.map(hwImg), tw = -4;
      if (imgs.indexOf(null) >= 0) continue;
      imgs.forEach(function (im) { tw += im.width + 4; });
      var vx = vehAt[vi][0] - (tw >> 1);
      imgs.forEach(function (im) { bctx.drawImage(im, vx, ws + 4 - im.height); vx += im.width + 4; });
    }
    bctx.fillStyle = waterCol(0); bctx.fillRect(0, ws + 1, C.WORLD_W, 3);   // Wasser vor dem Fuß der Latte
    bctx.fillStyle = '#bed0d0'; bctx.fillRect(0, ws, C.WORLD_W, 1);          // Wasseroberfläche an der Hauskante
  }
  // Was vor der Hauskante steht (Autos in Einfahrten), steht unten im Wasser
  function drawWaterFront(top) {
    bctx.globalAlpha = 0.75; bctx.fillStyle = waterCol(0.1); bctx.fillRect(0, top + 3, C.WORLD_W, 6); bctx.globalAlpha = 1;
    drawFloaters(top - 4, performance.now() / 1000);   // danach: Schwan und Treibgut nicht doppelt abgeblasst
  }

  // Hochwasser: Ulli im Schlauchboot (Bild 34 breit), sitzt 3 Pixel tief im Wasser. Die Trefferzone bleibt dieselbe wie
  // beim Laufen, das Bild steht aber 9 Pixel weiter links: So deckt sie den Bug bis auf 3 Pixel ab (dort stößt das Boot an),
  // während das Heck und Ullis Rücken nicht zählen. Reaktionszeit und Fairness bleiben unverändert.
  var BOAT_DX = -9;
  function drawBoatUlli() {
    var spr, y = Math.round(state.y);
    if (state.mode === 'over') spr = SPR_ALL.boatHit;
    else if (!state.grounded) spr = SPR_ALL.boat2;
    else if (state.mode === 'ready') spr = SPR_ALL.boat1;
    else spr = Math.floor(state.dist / 24) % 2 ? SPR_ALL.boat2 : SPR_ALL.boat1;
    var x = C.ULLI_X + BOAT_DX, bottom = GROUND + 3 - y;
    if (state.mode === 'over' && fall) {
      // Kentern: erst kippt das Boot nach hinten, dann treibt es kieloben, und Ulli schaut daneben aus dem Wasser
      var t = state.overT;
      if (t < 0.25) {
        var k = t / 0.25;
        bctx.save();
        bctx.translate(x + 4, bottom - 1);
        bctx.rotate(-k * 0.9);
        bctx.drawImage(spr, -4, -spr.height + 1);
        bctx.restore();
      } else {
        var bob = Math.round(Math.sin(t * 3) * 1);
        bctx.drawImage(SPR_ALL.keel, x + 16, GROUND + 2 - SPR_ALL.keel.height + bob);
        bctx.drawImage(SPR_ALL.swimHead, x - 10, GROUND - SPR_ALL.swimHead.height - bob);
      }
      bottom = GROUND + 3;
    } else bctx.drawImage(spr, x, bottom - spr.height);
    // Wasser vor dem Bootsboden (nur, wenn das Boot auf dem Wasser liegt)
    if (bottom >= GROUND) {
      for (var wy = GROUND - 1; wy < GROUND + 3; wy++) { bctx.fillStyle = waterAt(wy); bctx.fillRect(x - 2, wy, 40, 1); }
      bctx.fillStyle = '#a0b2b6'; bctx.fillRect(x - 2, GROUND - 1, 40, 1);
    }
  }

  function drawUlli() {
    if (WORLD_LOOK[currentWorld()].water) { drawBoatUlli(); return; }
    if (WORLD_LOOK[currentWorld()].kid) { drawKid(); return; }
    var spr, bob = 0, SPR = currentWorld() === 'weihnachten' ? SPR_XMAS_ALL : SPR_ALL; // an Weihnachten mit Mütze
    if (state.mode === 'over') spr = SPR.hit;
    else if (!state.grounded) spr = SPR.jump;
    else if (state.mode === 'ready') spr = SPR.run1;
    else {
      var f = Math.floor(state.dist / 14) % 2;
      spr = f ? SPR.run2 : SPR.run1; bob = f ? 1 : 0;
    }
    if (state.mode === 'over' && fall) {
      var t = state.overT;
      var k = Math.min(1, t / (fall.kind === 'ice' ? 0.45 : 0.3));
      var ang = -k * k * Math.PI / 2;                       // nach hinten umkippen
      var slide = fall.kind === 'ice' ? Math.round(Math.min(1, t / 0.6) * 22) : 0; // auf dem Eis weiterrutschen
      bctx.save();
      bctx.translate(C.ULLI_X + 14 + slide, GROUND - Math.round(state.y) - Math.round(14 * k)); // liegend auf dem Gehweg, nicht halb in der Straße
      bctx.rotate(ang);
      bctx.drawImage(spr, -14, -spr.height);
      bctx.restore();
      return;
    }
    var top = GROUND - Math.round(state.y) - spr.height - bob;
    bctx.drawImage(spr, C.ULLI_X, top);
  }
  // Der kleine Ulli: 4 Pixel schmaler als Ulli, deshalb 2 Pixel weiter rechts (Trefferzone liegt gleich).
  // Beim Zusammenstoß kippt er nach vorn um (über die Fußspitzen), liegt dann auf dem Bauch und weint.
  function drawKid() {
    var spr, bob = 0, x = C.ULLI_X + 2;
    if (state.mode === 'over' && fall) {
      var t = state.overT, lie = SPR_KID.lie;
      // liegt vor dem Hindernis (Kopf berührt es fast), nicht darauf; ganz links höchstens bis zum Bildrand
      var lx = fall.ox === null ? x + 2 : Math.max(2, Math.min(x + 2, Math.round(fall.ox) - lie.width + 1)), ly = GROUND - lie.height;
      if (t < 0.25) {
        var k = t / 0.25, foot = x + 20 + (lx - x - 20) * k;   // Drehpunkt an den Fußspitzen, prallt dabei etwas zurück
        spr = SPR_KID.hit;
        bctx.save();
        bctx.translate(Math.round(foot), GROUND - Math.round(state.y * (1 - k)));
        bctx.rotate(k * k * Math.PI / 2);
        bctx.drawImage(spr, -20, -spr.height);
        bctx.restore();
        return;
      }
      bctx.drawImage(lie, lx, ly);
      // Tränen tropfen aus beiden Augen auf die Straße
      bctx.fillStyle = S.PALETTE.p;
      for (var e = 0; e < 2; e++) {
        var ph = ((t - 0.25) * 1.6 + e * 0.5) % 1, ex = lx + (e ? 31 : 26), ey = ly + 17 + Math.round(ph * 7);
        bctx.fillRect(ex, ey, 1, 2);
      }
      return;
    }
    if (state.mode === 'over') spr = SPR_KID.hit;
    else if (!state.grounded) spr = SPR_KID.jump;
    else if (state.mode === 'ready') spr = SPR_KID.run1;
    else {
      var f = Math.floor(state.dist / 12) % 2;
      spr = f ? SPR_KID.run2 : SPR_KID.run1; bob = f ? 1 : 0;
    }
    bctx.drawImage(spr, x, GROUND - Math.round(state.y) - spr.height - bob);
  }
  function drawDrops() {
    for (var i = 0; i < drops.length; i++) { var p = drops[i]; bctx.fillStyle = p.col; bctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 2); }
  }

  function drawObstacles(time) {
    for (var i = 0; i < state.obstacles.length; i++) {
      var o = state.obstacles[i], img;
      var OB = obstaclesFor(currentWorld());
      if (o.kind === 'fly') img = OB.fly[Math.floor(o.age * 10) % OB.fly.length];
      else img = OB[o.kind][0];
      // Grill im Sommer: grauer Rauch steigt in Pixelwölkchen auf (nur Optik, keine Trefferzone)
      if (o.kind === 'high' && currentWorld() === 'sommer') {
        for (var sm = 0; sm < 7; sm++) {
          var ph = (o.age * 0.8 + sm / 7) % 1, sx = Math.round(o.x + o.w / 2 - 2 + Math.sin(ph * 5 + sm) * 3 + ph * 5);
          var sy = Math.round(GROUND - o.h - 3 - ph * 26), sz = 2 + Math.round(ph * 3);
          bctx.fillStyle = 'rgba(70, 70, 80, ' + (0.9 * (1 - ph)).toFixed(2) + ')';
          bctx.fillRect(sx - 1, sy - 1, sz + 2, sz + 2);
          bctx.fillStyle = 'rgba(235, 235, 240, ' + (0.95 * (1 - ph)).toFixed(2) + ')';
          bctx.fillRect(sx, sy, sz, sz);
        }
      }
      var bobY = o.kind === 'fly' ? Math.round(Math.sin(o.age * 8)) : 0;
      bctx.drawImage(img, Math.round(o.x), GROUND - o.y - o.h + bobY);
    }
  }

  function drawDumbbell() {
    if (!dumbbell) return;
    var wet = WORLD_LOOK[currentWorld()].water, flat = dumbbell.landed || dumbbell.bounces > 0;
    var img = wet ? (flat ? SPR.paddleFlat : SPR.paddle) : (flat ? SPR.dumbFlat : SPR.dumb);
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

  // Dunkles, leicht durchsichtiges Feld hinter Textzeilen: große, helle Schrift bleibt vor jedem Hintergrund lesbar
  function textPanel(lines, top, sc) {
    var lh = 6 * sc + 3, w = 0;
    lines.forEach(function (l) { w = Math.max(w, textWidth(l[0], sc)); });
    var px = Math.round((C.WORLD_W - w) / 2) - 6, h = lines.length * lh + 7;
    bctx.fillStyle = 'rgba(20, 16, 24, 0.72)'; bctx.fillRect(px, top, w + 12, h);
    bctx.fillStyle = '#141018'; bctx.fillRect(px, top - 1, w + 12, 1); bctx.fillRect(px, top + h, w + 12, 1);
    lines.forEach(function (l, i) { drawTextC(bctx, l[0], top + 5 + i * lh, sc, l[1] || '#ffffff'); });
    return top + h;
  }
  function badge(text, top, sc) {
    var tw = textWidth(text, sc), bx = Math.round((C.WORLD_W - tw) / 2) - 6, h = 5 * sc + 8;
    bctx.fillStyle = '#141018'; bctx.fillRect(bx - 1, top - 1, tw + 14, h + 2);
    bctx.fillStyle = '#ffd23c'; bctx.fillRect(bx, top, tw + 12, h);
    bctx.fillStyle = '#c89a10'; bctx.fillRect(bx, top + h - 1, tw + 12, 1);
    drawTextC(bctx, text, top + 4, sc, '#141018');
    return top + h;
  }

  function drawHud(w) {
    var dark = (w === 'halloween' || w === 'weihnachten');
    var col = dark ? '#ffffff' : '#141018';
    var y = safeTop + 6;
    var vtxt = 'V' + VERSION + (DEV ? ' TEST' : '');
    var light = '#ffd23c', ink = '#141018';
    if (exploring) {
      drawTextC(bctx, 'ERKUNDEN', y + 8, 3, light, ink);
      textPanel([['MIT DEM FINGER WISCHEN']], y + 32, 1);
      drawText(bctx, vtxt, C.WORLD_W - textWidth(vtxt, 1) - 4, VIEW_H - 9, 1, '#c8c4d2');
      return;
    }
    drawText(bctx, String(state.score), 6, y, 2, col);
    drawText(bctx, 'HI ' + hi, 6, y + 14, 2, col);
    drawText(bctx, G.LEVELS[state.level].name, 6, y + 28, 1, col);

    // Versionsnummer immer sichtbar, unten rechts auf der Straße
    drawText(bctx, vtxt, C.WORLD_W - textWidth(vtxt, 1) - 4, VIEW_H - 9, 1, '#c8c4d2');

    // Gleicher Aufbau auf allen Bildschirmen: große Überschrift, das Wichtigste groß auf dunklem Feld,
    // Zusatzhinweise klein auf dunklem Feld
    var top = safeTop + 40;
    if (state.mode === 'ready') {
      drawTextC(bctx, w === 'geburtstag' ? 'ALLES GUTE' : 'LAUF', top, 3, light, ink);
      drawTextC(bctx, 'ULLI', top + 19, 5, light, ink);
      var y2 = textPanel([['TIPPEN ZUM', light], ['STARTEN', light]], top + 52, 2);
      y2 = textPanel([['KURZ TIPPEN: KLEINER SPRUNG'], ['HALTEN: HOHER SPRUNG']], y2 + 3, 1);
      // Tage bis zur nächsten Welt (ohne den Namen zu verraten), nur wenn die Welt nach Kalender läuft
      if (worldPick === 'auto') {
        var nd = G.daysUntilNextWorld(new Date());
        if (nd) badge(nd === 1 ? 'AB MORGEN NEUE WELT' : 'NEUE WELT IN ' + nd + ' TAGEN', y2 + 5, 1);
      }
    } else if (state.mode === 'paused') {
      drawTextC(bctx, 'PAUSE', top + 12, 5, light, ink);
      textPanel([['TIPPEN ZUM', light], ['WEITERSPIELEN', light]], top + 52, 2);
    } else if (state.mode === 'countdown') {
      drawTextC(bctx, String(Math.ceil(state.countdown / (C.COUNTDOWN / 3))), top + 12, 6, light, ink);
    } else if (state.mode === 'over') {
      drawTextC(bctx, 'AUTSCH!', top + 12, 5, light, ink);
      var lines = [[state.score + ' PUNKTE', light]];
      if (newRecord) lines.push(['NEUER REKORD!', '#ff8a6a']);
      var y3 = textPanel(lines, top + 52, 2);
      if (state.overT >= C.OVER_LOCK) textPanel([['TIPPEN FUER NEUE RUNDE']], y3 + 3, 1);
    }
  }



  function render() {
    var w = currentWorld();
    drawBackground(w);
    if (w === 'halloween') drawFog();
    if (!exploring) {
      drawObstacles();
      drawDumbbell();
      drawDrops();
      drawUlli();
    }
    for (var i = 0; i < particles.length; i++) { var p = particles[i]; bctx.fillStyle = p.col; bctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.l || p.s); }
    var sep = WORLD_LOOK[w].sepia;
    if (sep) {   // Sepiaton wie ein altes Foto: [Ausbleichen, warme Tönung] je 0 bis 1; Schrift und Knöpfe bleiben farbig
      bctx.globalCompositeOperation = 'saturation'; bctx.globalAlpha = sep[0]; bctx.fillStyle = '#808080';   // Farben etwas ausbleichen
      bctx.fillRect(0, 0, C.WORLD_W, VIEW_H);
      bctx.globalCompositeOperation = 'multiply'; bctx.globalAlpha = sep[1]; bctx.fillStyle = '#f0d2a0';      // dann warm tönen
      bctx.fillRect(0, 0, C.WORLD_W, VIEW_H);
      bctx.globalCompositeOperation = 'source-over'; bctx.globalAlpha = 1;
    }
    if (DEBUG) drawDebug();
    drawHud(w);
    uctx.drawImage(buf, 0, 0, up.width, up.height);
    ctx.drawImage(up, 0, 0, up.width, up.height, 0, 0, canvas.width, up.height * canvas.width / up.width);
  }

  // ---------- Schleife mit festem Zeitschritt ----------
  var STEP = 1 / 120, acc = 0, last = 0, lastMode = '';
  function frame(now) {
    var dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now; acc += dt;
    state.sizes = obstaclesFor(currentWorld()).sizes;
    if (currentWorld() !== hiWorld) { hiWorld = currentWorld(); hi = hiFor(level, hiWorld); newRecord = false; }   // Welt gewechselt: deren Rekord zeigen
    state.hit = WORLD_LOOK[currentWorld()].kid ? C.HIT_KID : null;   // der kleine Ulli ist niedriger
    while (acc >= STEP) {
      G.step(state, STEP);
      onEvents();
      if (state.mode === 'running') scrollX += state.speed * STEP;
      if (state.mode === 'over') updateDumbbell(STEP);
      updateDrops(STEP);
      acc -= STEP;
    }
    if (state.mode !== lastMode) {                     // neue Runde: Fahrzeuge bei Hochwasser neu mischen
      if ((lastMode === 'ready' || lastMode === 'over') && WORLD_LOOK[currentWorld()].water) mixVehicles();
      lastMode = state.mode;
    }
    updateParticles(dt, currentWorld());
    updateExplore(dt);
    updateMusic();
    render();
    updateButtons();
    requestAnimationFrame(frame);
  }

  // ---------- Erkunden: ohne Ulli mit dem Finger durch die Straße wischen ----------
  var exploring = false, drag = null, exploreV = 0;
  function startExplore() {
    exploring = true; exploreV = 0; drag = null; state.obstacles = []; dumbbell = null; fall = null; drops = [];
    G.pause(state); state.mode = 'ready'; // Spiel ruht im Startzustand
    updateButtons(true);
  }
  function stopExplore() { exploring = false; drag = null; exploreV = 0; scrollX = 0; updateButtons(true); }
  function toWorld(px) { return px * C.WORLD_W / gameW; }   // CSS-Pixel → Spielpixel
  function exploreDown(e) { drag = { x: e.clientX, t: performance.now() }; exploreV = 0; }
  function exploreMove(e) {
    if (!drag) return;
    var now = performance.now(), dx = toWorld(e.clientX - drag.x), dt = Math.max(1, now - drag.t) / 1000;
    scrollX -= dx / HOUSE_PARALLAX;                 // Häuser folgen dem Finger genau
    exploreV = -dx / HOUSE_PARALLAX / dt;
    drag = { x: e.clientX, t: now };
  }
  function exploreUp() { drag = null; }
  function updateExplore(dt) {                     // Nachgleiten nach dem Loslassen
    if (!exploring || drag) return;
    scrollX += exploreV * dt;
    exploreV *= Math.pow(0.04, dt);
    if (Math.abs(exploreV) < 2) exploreV = 0;
  }

  // ---------- Eingabe ----------
  function down(e) {
    if (e) e.preventDefault();
    if (exploring) { exploreDown(e); return; }
    ensureAudio();
    var before = state.mode;
    G.press(state);
    if (before !== 'running' && state.mode === 'running') { roundNo++; dumbbell = null; fall = null; drops = []; newRecord = false; if (before === 'over') scrollX = 0; }
    onEvents();
  }
  // Finger los. Hieß früher „up“ und wurde von der gleichnamigen Leinwand überdeckt: Loslassen kam nie an,
  // deshalb gab es bis Version 2.41 keinen kurzen Sprung und kein Nachgleiten beim Erkunden.
  function lift(e) { if (e) e.preventDefault(); if (exploring) { exploreUp(); return; } G.release(state); }

  // Eingabe auf dem ganzen Bildschirm, nicht nur auf dem Spielfeld: auf dem iPad zählen auch die Ränder
  // links und rechts. Die Knöpfe fangen ihre Berührungen selbst ab (stopPropagation) und lösen keinen Sprung aus.
  document.addEventListener('pointerdown', down);
  document.addEventListener('pointerup', lift);
  document.addEventListener('pointermove', function (e) { if (exploring) { e.preventDefault(); exploreMove(e); } });
  document.addEventListener('pointercancel', lift);
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('keydown', function (e) {
    if (e.repeat) return;
    if (exploring) return;
    if (e.code === 'Space' || e.code === 'ArrowUp') down(e);
    if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
  });
  window.addEventListener('keyup', function (e) { if (e.code === 'Space' || e.code === 'ArrowUp') lift(e); });

  document.addEventListener('visibilitychange', function () { if (document.hidden) G.pause(state); });
  window.addEventListener('pagehide', function () { G.pause(state); });

  // ---------- Knöpfe (lösen keinen Sprung aus) ----------
  var btnPause = document.getElementById('btn-pause');
  var btnSound = document.getElementById('btn-sound');
  var btnWorld = document.getElementById('btn-world');
  var btnLevel = document.getElementById('btn-level');
  var btnUpdate = document.getElementById('btn-update');
  var btnExplore = document.getElementById('btn-explore');
  var btnBack = document.getElementById('btn-back');
  var updateMsg = '', updateMsgUntil = 0;
  function setUpdateMsg(t, ms) { updateMsg = t; updateMsgUntil = ms ? Date.now() + ms : 0; updateButtons(true); }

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
    state.level = level; hi = hiFor(level, currentWorld()); newRecord = false;
    SFX.click(); updateButtons(true);
  });
  guard(btnUpdate, function () { SFX.click(); checkForUpdate(true); });
  guard(btnExplore, function () { SFX.click(); startExplore(); });
  guard(btnBack, function () { SFX.click(); stopExplore(); });
  if (DEV) {
    guard(btnWorld, function () {
      var list = ['auto'].concat(G.WORLDS);
      worldPick = list[(list.indexOf(worldPick) + 1) % list.length];
      save('ulli.welt', worldPick); particles = []; SFX.click(); updateButtons(true);
    });
  }

  var lastUi = '';
  function updateButtons(force) {
    var key = state.mode + exploring + muted + worldPick + level + updateMsg + !!swReg + (updateMsgUntil && Date.now() > updateMsgUntil);
    if (!force && key === lastUi) return;
    lastUi = key;
    btnPause.hidden = !(state.mode === 'running' || state.mode === 'countdown' || state.mode === 'paused');
    btnPause.classList.toggle('is-paused', state.mode === 'paused');
    btnPause.setAttribute('aria-label', state.mode === 'paused' ? 'Weiterspielen' : 'Pause');
    btnSound.classList.toggle('is-muted', muted);
    btnSound.setAttribute('aria-label', muted ? 'Ton an' : 'Ton aus');
    var menu = (state.mode === 'ready' || state.mode === 'over') && !exploring;
    btnExplore.hidden = !menu;
    btnBack.hidden = !exploring;
    btnSound.hidden = exploring;
    btnLevel.hidden = !menu;
    btnLevel.textContent = 'STUFE: ' + G.LEVELS[level].name;
    btnWorld.hidden = !(DEV && menu);
    if (updateMsgUntil && Date.now() > updateMsgUntil) { updateMsg = ''; updateMsgUntil = 0; }
    btnUpdate.hidden = !(menu && swReg);
    btnUpdate.textContent = updateMsg || 'NACH UPDATE SUCHEN';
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
  // Nach Updates suchen: beim Start, wenn die App wieder in den Vordergrund kommt, alle 30 Minuten
  // und auf Knopfdruck. Eine neue Version wird im Hintergrund geladen und dann übernommen.
  var swReg = null;
  function checkForUpdate(manual) {
    if (!swReg) return;
    if (manual) setUpdateMsg('SUCHE …');
    swReg.update().then(function () {
      if (!manual) return;
      if (swReg.installing || swReg.waiting) setUpdateMsg('NEUE VERSION WIRD GELADEN …');
      else setUpdateMsg('AKTUELL: V' + VERSION, 4000);
    }).catch(function () { if (manual) setUpdateMsg('KEINE VERBINDUNG', 4000); });
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) { hadController = true; return; } // allererste Installation: nichts neu laden
      updateReady = true; reloadIfIdle();
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        swReg = reg;
        reg.addEventListener('updatefound', function () { if (navigator.serviceWorker.controller) setUpdateMsg('NEUE VERSION WIRD GELADEN …'); }); // nicht bei der allerersten Installation
        updateButtons(true);
        checkForUpdate(false);
      }).catch(function () { /* offline-Betrieb optional */ });
    });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) checkForUpdate(false); });
    setInterval(function () { checkForUpdate(false); }, 30 * 60 * 1000);
  }
})();
