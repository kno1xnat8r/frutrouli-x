/*
 * Darstellung, Eingabe, Ton, Speichern. Die Spiellogik steckt in game.js.
 */
(function () {
  'use strict';

  var VERSION = '3.8';
  // DEV = Testversion: Auf dem Startbildschirm lässt sich jede Welt auswählen.
  // In der Endversion wird DEV auf false gesetzt und der Schalter verschwindet.
  var DEV = false;

  var G = window.UlliGame, S = window.UlliSprites, C = G.C;
  var params = new URLSearchParams(location.search);
  var DEBUG = params.get('debug') === '1';

  // ---------- Speicher (fehlertolerant, z. B. im privaten Modus) ----------
  function load(key, def) { try { var v = localStorage.getItem(key); return v === null ? def : JSON.parse(v); } catch (e) { return def; } }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* egal */ } }

  // Werkstatt für den Schenkenden (auch in 3.0): ?werkstatt=1 schaltet in DIESEM Browser die Weltwahl dauerhaft ein,
  // ?werkstatt=0 wieder aus. Gespeichert in ulli.werkstatt; andere Geräte (Ullis Handy) merken davon nichts.
  // Danach verschwindet der Zusatz aus der Adresse, damit ein Lesezeichen oder die installierte App ihn nicht weitergibt.
  var wk = params.get('werkstatt');
  if (wk === '1') save('ulli.werkstatt', true);
  else if (wk === '0') { try { localStorage.removeItem('ulli.werkstatt'); } catch (e) { /* egal */ } }
  if (wk !== null) { try { params.delete('werkstatt'); history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '') + location.hash); } catch (e) { /* egal */ } }
  var WERKSTATT = !DEV && load('ulli.werkstatt', false) === true;
  // Vorschau-Ordner (…/vorschau/): Arbeitsstand für den Schenkenden, Ulli sieht ihn nie; dort immer mit Weltwahl
  var PREVIEW = location.pathname.indexOf('/vorschau/') >= 0;
  var PICK = DEV || WERKSTATT || PREVIEW;   // Weltwahl sichtbar: Testfassung, Werkstatt oder Vorschau

  // Stufe und Highscore je Stufe (der alte gemeinsame Highscore aus 0.1–0.3 gehört zu Joggen)
  // 2.99: Die Test-Stufe SPRINT+ wurde zum Sprint. Ihr Rekord wird einmalig zum Sprint-Rekord (Wunsch 17.12.2026),
  // auch der Geburtstags-Rekord; danach ist der alte Eintrag weg und nichts passiert mehr.
  ['', 'geburtstag.'].forEach(function (pre) {
    var plus = load('ulli.hi.' + pre + 'sprintplus', null);
    if (plus === null) return;
    save('ulli.hi.' + pre + 'sprint', plus);
    try { localStorage.removeItem('ulli.hi.' + pre + 'sprintplus'); } catch (e) {}
  });
  var level = load('ulli.stufe', G.DEFAULT_LEVEL);
  if (level === 'sprintplus') { level = 'sprint'; save('ulli.stufe', level); }
  if (!G.LEVELS[level]) level = G.DEFAULT_LEVEL;
  // Am Geburtstag eigene Rekorde (der kleine Ulli), je Stufe getrennt
  // Herzen beim Spaziergang abschaltbar (3.5, Herzen antippen vor der Runde). Rekord ohne Herzen getrennt („.ohne“),
  // der bisherige Spaziergang-Rekord gilt als Rekord mit Herzen. Das Laufbuch zählt beide zusammen.
  var heartsOn = load('ulli.herzen', true) !== false;
  function hiKey(l, w) { return 'ulli.hi.' + (w === 'geburtstag' ? 'geburtstag.' : '') + l + (l === 'spaziergang' && !heartsOn ? '.ohne' : ''); }
  function hiFor(l, w) { return load(hiKey(l, w), l === 'joggen' && w !== 'geburtstag' ? load('ulli.hi', 0) : 0); }
  var muted = load('ulli.mute', false);
  var worldPick = PICK ? (params.get('welt') || load('ulli.welt', 'auto')) : 'auto';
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
    ostern:      { name: 'OSTERN',      sky: ['#f4f8ff', '#dcefff', '#c9e6ff'], far: '#c4e6ae', near: '#a6d890', grass: '#72c25c', dirt: '#9a6a3a', dirt2: '#84592e', fx: 'petals', fxCol: ['#fff2a0', '#ffd0f0'] , walk: '#c4bfb6', joint: '#a8a39a', road: '#62606a', mark: '#ece8e0', night: 0 , tree: { kind: 'leaf', c: ['#fff0f6', '#f8c8dc', '#6aa84f'] } , lawn: ['#90cc66', '#6ea84e'] , set: 'fruehling', treeSet: 'ostern' },
    sommer:      { name: 'SOMMER',      sky: ['#a4daf8', '#7fc8f4', '#5fb8f0'], far: '#3a8fd0', near: '#ecd590', grass: '#f0d890', dirt: '#d8b868', dirt2: '#c8a656', fx: 'sun', fxCol: ['#fff4b0'] , walk: '#cfc9bd', joint: '#b3ada1', road: '#5e5c64', mark: '#f0ece2', night: 0 , tree: { kind: 'leaf', c: ['#8fd45a', '#5aa83c', '#2f6e2c'] } , lawn: ['#7cb85a', '#5f9c44'] , set: 'sommer' },
    herbst:      { name: 'HERBST',      sky: ['#f9e2c0', '#f6d4a4', '#f2c48a'], far: '#d08848', near: '#b06a34', grass: '#9a6a2a', dirt: '#6e4420', dirt2: '#5a3618', fx: 'leaves', fxCol: ['#d8642a', '#e8a030', '#b84020'] , walk: '#b5aea2', joint: '#978f83', road: '#57545c', mark: '#e0dacf', night: 0, litter: ['#d8642a', '#e8a030', '#b84020'] , tree: { kind: 'leaf', c: ['#f4b040', '#e0702a', '#a8401c'] } , lawn: ['#a8a858', '#86803e'] , set: 'herbst' },
    // Hochwasser: Herbsthäuser im Regen, grauer Himmel, statt Rasen, Gehweg und Straße nur Wasser (water)
    hochwasser:  { name: 'HOCHWASSER',  sky: ['#f9e2c0', '#f6d4a4', '#f2c48a'], far: '#d08848', near: '#b06a34', grass: '#9a6a2a', dirt: '#6e4420', dirt2: '#5a3618', fx: 'rain', fxCol: ['#dce6ee'] , walk: '#b5aea2', joint: '#978f83', road: '#57545c', mark: '#e0dacf', night: 0 , tree: { kind: 'leaf', c: ['#f4b040', '#e0702a', '#a8401c'] } , lawn: ['#a8a858', '#86803e'] , set: 'herbst', water: true },
    halloween:   { name: 'HALLOWEEN',   sky: ['#4a2e5a', '#3a2450', '#2a1a40'], far: '#2c1e44', near: '#1e1430', grass: '#4a3a5e', dirt: '#2a1e38', dirt2: '#22182e', fx: 'moon', fxCol: ['#fff0b8'] , walk: '#6a6478', joint: '#544e62', road: '#2e2a38', mark: '#8a8498', night: 0.5 , tree: { kind: 'bare', c: ['#9a8aac'], thick: true }, lit: ['#ffb040', '#e07818'] , lawn: ['#3e4a3a', '#2e382c'] , set: 'halloween' },
    winter:      { name: 'WINTER',      sky: ['#d0deec', '#bccfe2', '#a8c0d8'], far: '#c4d4e6', near: '#b0c4da', grass: '#dde7f1', dirt: '#9fb2c8', dirt2: '#8ea2ba', fx: 'snow', fxCol: ['#ffffff'] , walk: '#dde7f1', joint: '#c4d0de', road: '#8e98a8', mark: '#eef3f8', night: 0.15 , tree: { kind: 'bare', c: ['#5a4030'], snow: '#eef3f8' }, set: 'winter' , lawn: ['#e6eef6', '#c8d4e2'] },
    weihnachten: { name: 'WEIHNACHTEN', sky: ['#2e436a', '#24365a', '#1c2a4a'], far: '#3a5078', near: '#c8d6e6', grass: '#dde7f1', dirt: '#9fb2c8', dirt2: '#8ea2ba', fx: 'snow', fxCol: ['#ffffff'] , walk: '#dde7f1', joint: '#c4d0de', road: '#6e7888', mark: '#eef3f8', night: 0.45 , tree: { kind: 'bare', c: ['#4a3428'], snow: '#eef3f8', lights: true }, set: 'weihnachten', lit: ['#ffe08a', '#f0b040'] , lawn: ['#e6eef6', '#c8d4e2'] },
    // Geburtstag: Lindenstraße, ein Dorf in den 60er Jahren, eigene Häuser (LIND) und Asphalt ohne Gehweg (lind)
    geburtstag:  { name: 'GEBURTSTAG',  sky: ['#b3f9fa', '#b3f9fa', '#b3f9fa'], far: '#a9d394', near: '#86bf72', grass: '#5aa04a', dirt: '#8a5a2b', dirt2: '#74491f', fx: 'none', fxCol: ['#ffffff'] , walk: '#bdb8b0', joint: '#a19c94', road: '#5c5a60', mark: '#e8e4dc', night: 0 , tree: { kind: 'leaf', c: ['#8fd45a', '#5aa83c', '#2f6e2c'] } , lawn: ['#6ea646', '#548234'] , set: 'sommer', lind: true, sepia: [0.5, 0.6], kid: true, farFade: [0.6, 0.75, 0.3] }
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
    { id: '02', gap: [50, 'bZh'] }, { id: '02-01', gap: [56, 'hYLb'] },
    { id: '03', gap: [104, 'WhL'] }, { id: '04', gap: [98, 'XYh'] },
    { id: '05', gap: [62, 'BhL'] }, { id: '05-01', gap: [0, ''] },
    { id: '06', vor: [76, 'Q'], gap: [78, 'BKL'] }, { id: '06-01', gap: [54, 'hTb'] },   // Garten mit Einfahrt gehört zu 06
    { id: '07', gap: [60, 'bFh'] }, { id: '08', gap: [92, 'bPL'] },
    { id: '08-01', gap: [48, 'bh'] }, { id: '08-02', gap: [64, 'LhB'] },
    { id: '09', gap: [50, 'hLZ'] },
    { id: '10-E', gap: [66, 'LbB'] },   // Ensemble aus 10 und 10-01 in einem Bild (die Häuser teilen sich eine Wand)
    { id: '11', gap: [200, 'BbhSZB'] }  // größte Lücke: Straßenende mit Schild „Buschmühlenweg“, danach beginnt die Straße neu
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
  // Weihnachtsmarkt, Karussell, Schlitten und großer Baum als Bilder (aus weihnachtswelt/, tools/weihnachten.py)
  var XMAS_NAMES = ['bude1', 'bude2', 'bude3', 'karussell', 'schlitten', 'baum', 'baum_klein'], XMAS_IMG = {};
  // Halloween: Gruft (ersetzt die Bushaltestelle) und Friedhof mit verlassener Kirche am Straßenende (halloweenwelt/, tools/halloween.py)
  var HW_NAMES = ['gruft', 'friedhof'], HW_IMG = {};
  // Ostern: Osterbrunnen (ersetzt die Bushaltestelle) und Holzstoß fürs Osterfeuer links vom Schild (osterwelt/, tools/ostern.py)
  var OS_NAMES = ['brunnen', 'osterfeuer'], OS_IMG = {};
  // Bäume und Büsche von ChatGPT (baeume/, tools/baeume.py): großer Baum B abwechselnd Linde, Ulme, Eiche;
  // kleiner Baum b = Magnolie; Busch h = Busch. Je Jahreszeit ein Bild (Ostern nimmt Frühling, Hochwasser Herbst).
  var TREE_ARTS = ['linde', 'ulme', 'eiche', 'magnolie', 'busch', 'linde_m', 'ulme_m', 'ulme_s', 'busch_s'], TREE_SETS = ['fruehling', 'sommer', 'herbst', 'winter', 'weihnachten', 'halloween'];
  var BIG_TREES = ['linde', 'ulme', 'eiche'], TREE_IMG = {};
  var BIG_AT = { '06': ['linde'], '11': ['eiche'] };   // feste Wahl je Lücke für den 1., 2. … großen Baum (neben 06 Linde, direkt neben 11 eine zweite Eiche); fehlt ein Eintrag, geht es reihum
  // Ostereierbaum (2.110): bunte Eier in allen Bäumen und Büschen der Osterwelt, beim Laden auf die Frühlingsbilder gesetzt
  // (TREE_IMG[art + '_ostern'], WORLD_LOOK.ostern.treeSet). Der dunkle Rand ist nötig, sonst gehen sie im Laub unter.
  var EGG_COL = [['#ff8080', '#e0303a', '#a01828'], ['#fff090', '#ffd23c', '#c89a10'], ['#90c0ff', '#3a7ae0', '#2050a0'],
    ['#ffc080', '#ff8a2a', '#c05a10'], ['#d0a0ff', '#9a5ae0', '#6a30a8'], ['#a0f0f0', '#20b8c0', '#108088']];
  // Ei 3 x 4 mit dunklem Rand (5 x 6): 1 hell, 2 Farbe, 3 Schatten, 0 Rand
  var EGG_PIX = ['.000.', '00100', '01220', '02230', '00330', '.000.'];
  var EGG_EDGE = '#3a2a30';
  var EGG_COUNT = { magnolie: 5, busch: 3, busch_s: 2, linde: 3, linde_m: 2, ulme: 3, ulme_m: 2, ulme_s: 2, eiche: 6 };
  function eggify(im, n, seed) {
    var c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    var x = c.getContext('2d'); x.drawImage(im, 0, 0);
    var d = x.getImageData(0, 0, c.width, c.height).data, W = c.width, H = c.height;
    function op(px, py) {   // nur Laub (grün) oder Blüten (hell, rosa), nicht Stamm und Äste (braun)
      if (px < 0 || py < 0 || px >= W || py >= H) return false;
      var k = (py * W + px) * 4, r = d[k], g = d[k + 1], b = d[k + 2];
      return d[k + 3] > 200 && (g >= r * 0.9 || b >= r * 0.6);
    }
    var cand = [];
    for (var py = 0; py < Math.floor(H * 0.8) - 6; py++) for (var px = 0; px < W - 5; px++) {
      var ok = true;
      for (var r = 1; r < 5 && ok; r++) for (var q = 1; q < 4; q++) if (!op(px + q, py + r)) { ok = false; break; }
      if (ok) cand.push([px, py]);
    }
    var rnd = seed * 7 + 3, got = [];
    function next() { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; }
    for (var t = 0; t < 600 && got.length < n && cand.length; t++) {
      var p = cand[Math.floor(next() * cand.length)];
      if (got.some(function (g) { return Math.abs(g[0] - p[0]) < 8 && Math.abs(g[1] - p[1]) < 7; })) continue;
      got.push(p);
    }
    got.forEach(function (p, i) {
      var col = EGG_COL[(i * 2 + seed) % EGG_COL.length];
      for (var r = 0; r < 6; r++) for (var q = 0; q < 5; q++) { var ch = EGG_PIX[r][q]; if (ch === '.') continue; x.fillStyle = ch === '0' ? EGG_EDGE : col[+ch - 1]; x.fillRect(p[0] + q, p[1] + r, 1, 1); }
    });
    return c;
  }
  function makeEasterTrees() {
    TREE_ARTS.forEach(function (a, k) {
      var im = TREE_IMG[a + '_fruehling']; if (!im || !im.naturalWidth) return;
      TREE_IMG[a + '_ostern'] = eggify(im, EGG_COUNT[a] || 3, k + 1);
    });
  }
  (function loadHouses() {
    var left = XMAS_NAMES.length + HW_NAMES.length + OS_NAMES.length + TREE_ARTS.length * TREE_SETS.length;
    TREE_ARTS.forEach(function (a) { TREE_SETS.forEach(function (z) {
      var img = new Image(); img.onload = img.onerror = function () { if (--left === 0) { makeEasterTrees(); layoutHouses(); } };
      img.src = 'img/baeume/' + a + '_' + z + '.png'; TREE_IMG[a + '_' + z] = img;
    }); });
    XMAS_NAMES.forEach(function (n) {
      var img = new Image(); img.onload = img.onerror = function () { if (--left === 0) { makeEasterTrees(); layoutHouses(); } };
      img.src = 'img/weihnachten/' + n + '.png'; XMAS_IMG[n] = img;
    });
    HW_NAMES.forEach(function (n) {
      var img = new Image(); img.onload = img.onerror = function () { if (--left === 0) { makeEasterTrees(); layoutHouses(); } };
      img.src = 'img/halloween/' + n + '.png'; HW_IMG[n] = img;
    });
    OS_NAMES.forEach(function (n) {
      var img = new Image(); img.onload = img.onerror = function () { if (--left === 0) { makeEasterTrees(); layoutHouses(); } };
      img.src = 'img/ostern/' + n + '.png'; OS_IMG[n] = img;
    });
    STREET.forEach(function (st) { left += (st.sets || HOUSE_SETS).length; });
    STREET.forEach(function (st) {
      var h = { id: st.id, x: 0, imgs: {}, pale: {}, lights: {} };
      HOUSE_SETS.forEach(function (set) {
        var img = new Image();   // ohne Bild bleibt naturalWidth 0: dann gilt Sommer (bzw. Winter)
        if ((st.sets || HOUSE_SETS).indexOf(set) >= 0) {
          img.onload = img.onerror = function () { if (--left === 0) { makeEasterTrees(); layoutHouses(); } };
          img.src = 'img/haeuser/' + set + '/' + st.id + '.png';
        }
        h.imgs[set] = img;
      });
      h.img = h.imgs.sommer;
      houses.push(h);
    });
  })();
  function signCx11() { var q = props.filter(function (p) { return p.kind === 'S'; })[0]; return q ? q.cx : 0; }
  var nightPropsAll = null;   // Nachtwelten: Gegenstände, die erst nach der Abdunkelung gezeichnet werden
  var props = [], gapRange = {};   // gapRange[id] = Anfang und Ende der Lücke nach Haus id
  function layoutHouses() {
    var x = 0, bigN = 0;
    props = [];
    // Gegenstände mit gleichen Abständen in der Lücke [x, x + gap[0]] verteilen
    function fill(gap, x, name) {
      var items = gap[1].split('');
      var used = items.reduce(function (a, k) { return a + PROP_W[k]; }, 0);
      var space = Math.max(0, (gap[0] - used) / (items.length + 1)), px0 = x + space, nB = 0;
      items.forEach(function (k) {
        var cx = Math.round(px0 + PROP_W[k] / 2);
        var pr = { kind: k, cx: cx, gap: name };
        if (k === 'B') pr.art = (BIG_AT[name] || [])[nB++] || BIG_TREES[bigN++ % BIG_TREES.length];   // jede Stelle immer mit demselben Baum
        if (k === 'b') pr.art = 'magnolie';
        if (k === 'h') pr.art = 'busch';
        props.push(pr);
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
  function makeStairs(st, set, night, lawn) {
    // Bäume ragen über den Hang hinaus: Fläche oben um DY höher, gezeichnet wird wie bisher (verschoben)
    // MX: Rand links und rechts, damit die äußeren Bäume nicht abgeschnitten werden (Mitte bleibt gleich)
    var W = 200, DY = 30, MX = 14, H = 84, CX = 100, c = document.createElement('canvas'); c.width = W + 2 * MX; c.height = H + DY; var x = c.getContext('2d');
    x.translate(MX, DY);
    var leaf = st.kind === 'bare' ? ['#6a6a62', '#58584e', '#46463e'] : st.c;
    if (st.kind === 'leaf' && st.c[0] === '#ffd6e8') leaf = ['#8fd45a', '#5aa83c', '#2f6e2c']; // Hang bleibt grün
    function ridgeAt(xx) { return 8 + 30 * Math.min(1, Math.pow(Math.abs(xx - CX) / 80, 1.1)) - 3 * Math.sin(xx * 0.45); }
    // Hang: Wiese in der Rasenfarbe der Welt (etwas dunkler), im Winter Schnee, an Halloween dunkel
    function dim(h, f) { var r = hexRgb(h); return 'rgb(' + r.map(function (v) { return Math.round(v * f); }).join(',') + ')'; }
    var g1 = st.kind !== 'bare' ? dim(lawn[1], 0.92) : st.snow ? '#dfe8f2' : '#3e3448', g2 = st.kind !== 'bare' ? dim(lawn[1], 0.8) : st.snow ? '#c4d0de' : '#2e2838';
    for (var yb = 0; yb < H; yb++) for (var xb = 0; xb < W; xb++) {
      if (yb < ridgeAt(xb) + 4) continue;
      x.fillStyle = ((xb * 7 + yb * 3) % 23 === 0) ? g2 : g1; x.fillRect(xb, yb, 1, 1);
    }
    for (var xo = 0; xo < W; xo++) { x.fillStyle = '#141018'; x.fillRect(xo, Math.round(ridgeAt(xo)) + 3, 1, 1); }
    if (st.snow) for (var sx = 0; sx < W; sx++) { x.fillStyle = st.snow; x.fillRect(sx, Math.ceil(ridgeAt(sx)) + 4, 1, 2); }
    shadeLayer(c, night);
    // Ulmen am Hang (hinten größer, weiter unten kleiner), davor Büsche; die Treppe bleibt frei
    var t = document.createElement('canvas'); t.width = W + 2 * MX; t.height = H + DY; var tx = t.getContext('2d'); tx.translate(MX, DY);
    var u1 = treePic('ulme_m', set), u2 = treePic('ulme_s', set), bu = treePic('busch', set), bs = treePic('busch_s', set);
    function put(im, px, base) { if (im) tx.drawImage(im, Math.round(px - im.width / 2), Math.round(base - im.height)); }
    [4, 17, 30, 43, 56, 69, 81, 90, 110, 119, 131, 144, 157, 170, 183, 196].forEach(function (px) { put(u1, px, ridgeAt(px) + 10); });
    [10, 23, 36, 49, 62, 74, 86, 114, 126, 138, 151, 164, 177, 190].forEach(function (px) { put(u2, px, ridgeAt(px) + 22); });
    [5, 19, 33, 47, 61, 139, 153, 167, 181, 195].forEach(function (px, i) { put(i % 2 ? bs : bu, px, ridgeAt(px) + 33); });
    // weitere Büsche auf der freien Wiese weiter unten am Hang (Laterne und Schild links der Treppe bleiben frei)
    [[26, bu, 46], [44, bs, 44], [60, bu, 40], [126, bu, 40], [142, bs, 44], [160, bu, 46], [176, bs, 48]].forEach(function (q) { put(q[1], q[0], ridgeAt(q[0]) + q[2]); });
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(t, 0, 0); x.restore();
    x.clearRect(-MX, H - 9, CX - 48 + MX, 9); x.clearRect(CX + 48, H - 9, W - CX - 48 + MX, 9); // unten nur in der Lücke
    // Treppe, Geländer, Laterne und Schild auf eigener Ebene (nachts abgedunkelt)
    var f = document.createElement('canvas'); f.width = W + 2 * MX; f.height = H + DY; var fx = f.getContext('2d'); fx.translate(MX, DY);
    for (var y = H - 1; y >= 8; y--) {
      var tt = (H - 1 - y) / (H - 9), half = Math.round(12 - 8 * tt), landing = (tt > 0.3 && tt < 0.4) || (tt > 0.64 && tt < 0.72);
      fx.fillStyle = '#141018'; fx.fillRect(CX - half - 1, y, 2 * half + 2, 1);
      fx.fillStyle = (!landing && (H - y) % 3 === 0) ? '#8e8980' : (st.snow ? '#e6eef6' : '#c4bfb4');
      fx.fillRect(CX - half, y, 2 * half, 1);
      [CX + half + 2, CX - half - 3].forEach(function (gx) {
        fx.fillStyle = '#141018'; fx.fillRect(gx - 1, y - 5, 3, 1);
        fx.fillStyle = '#e0dcd2'; fx.fillRect(gx, y - 4, 1, 1);
        if (y % 6 === 0) { fx.fillStyle = '#141018'; fx.fillRect(gx + 1, y - 4, 1, 4); fx.fillStyle = '#e0dcd2'; fx.fillRect(gx, y - 4, 1, 4); }
      });
    }
    fx.fillStyle = '#3e4048'; fx.fillRect(CX - 16, 34, 2, H - 34); fx.fillStyle = '#141018'; fx.fillRect(CX - 18, 31, 6, 4); fx.fillStyle = '#e8e0c8'; fx.fillRect(CX - 17, 32, 4, 2);
    fx.fillStyle = '#5a5c64'; fx.fillRect(CX - 24, 56, 1, H - 56);
    fx.fillStyle = '#141018'; fx.fillRect(CX - 28, 50, 9, 8); fx.fillStyle = '#f2f0ea'; fx.fillRect(CX - 27, 51, 7, 6);
    fx.fillStyle = '#8a8a92'; fx.fillRect(CX - 26, 52, 5, 1); fx.fillRect(CX - 26, 54, 4, 1);
    shadeLayer(f, night);
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(f, 0, 0); x.restore();
    c.lights = null; c.night = !!night;
    return c;
  }

  function makeGarden(st, set, night) {
    var W = 120, DY = 12, H = 58, CX = 60, c = document.createElement('canvas'); c.width = W; c.height = H + DY; var x = c.getContext('2d');
    function layer() { var l = document.createElement('canvas'); l.width = W; l.height = H + DY; var lx = l.getContext('2d'); lx.translate(0, DY); return l; }
    function put(l, name, px, base) { var im = treePic(name, set); if (im) l.getContext('2d').drawImage(im, Math.round(px - im.width / 2), Math.round(base - im.height)); }
    function add(l, shade) { if (shade) shadeLayer(l, night); x.drawImage(l, 0, 0); }
    // hinten: Linden und Ulmen (laufen hinter die Nachbarhäuser)
    var back = layer();
    [[6, 'ulme_m', 44], [24, 'linde_m', 42], [44, 'ulme_m', 42], [92, 'linde_m', 43], [112, 'ulme_m', 44], [70, 'ulme_m', 40]].forEach(function (t) { put(back, t[1], t[0], t[2]); });
    add(back, false);
    // Gartenhütte (Holz, Satteldach), steht leicht rechts der Mitte
    var hut = layer(), hx2 = hut.getContext('2d'), hx = CX + 2, hy = 22;
    for (var r = 0; r < 6; r++) { hx2.fillStyle = '#141018'; hx2.fillRect(hx + 6 - r - 1, hy + r, 2 * r + 4, 1); hx2.fillStyle = '#7a4a2a'; hx2.fillRect(hx + 6 - r, hy + r, 2 * r + 2, 1); }
    hx2.fillStyle = '#141018'; hx2.fillRect(hx - 1, hy + 6, 16, 16);
    hx2.fillStyle = '#a06a3c'; hx2.fillRect(hx, hy + 6, 14, 15);
    hx2.fillStyle = '#86542c'; for (var px2 = hx + 2; px2 < hx + 14; px2 += 3) hx2.fillRect(px2, hy + 6, 1, 15);
    hx2.fillStyle = '#5a3418'; hx2.fillRect(hx + 4, hy + 11, 6, 10);           // Tür
    if (st.snow) { hx2.fillStyle = st.snow; for (var r2 = 0; r2 < 6; r2++) hx2.fillRect(hx + 6 - r2, hy + r2 - 1, 2 * r2 + 2, 1); }
    add(hut, true);
    // davor: Magnolie links der Hütte, Büsche rechts (verdecken die Hütte teilweise)
    var front = layer();
    put(front, 'magnolie', hx - 22, 45); put(front, 'busch', hx + 22, 45); put(front, 'busch_s', hx + 2, 46);
    add(front, false);
    // Natursteinmauer und Hecke vorn
    var wall = layer(), wx = wall.getContext('2d');
    for (var mx = 0; mx < W; mx++) {
      wx.fillStyle = '#141018'; wx.fillRect(mx, 44, 1, 1);
      wx.fillStyle = (mx % 7 === 0) ? '#7a7468' : '#b0a898'; wx.fillRect(mx, 45, 1, 4);
      wx.fillStyle = '#8a8478'; if (mx % 7 === 3) wx.fillRect(mx, 47, 1, 1);
      if (st.snow) { wx.fillStyle = st.snow; wx.fillRect(mx, 44, 1, 1); }
    }
    var hedge = st.kind === 'bare' ? ['#5a6a56', '#46563f', '#34402e'] : ['#7cc04a', '#4f9a3a', '#2f6e2c'];
    for (var hx3 = 3; hx3 < W; hx3 += 6) for (var yy = 48; yy <= 58; yy++) for (var xx = hx3 - 5; xx <= hx3 + 5; xx++) {
      if (xx < 0 || xx >= W) continue;
      var d = Math.hypot(xx - hx3, yy - 53); if (d > 5) continue;
      var l = (xx - hx3) + (yy - 53);
      wx.fillStyle = d > 4 ? '#141018' : l < -2 ? hedge[0] : l > 2 ? hedge[2] : hedge[1];
      if (hash(xx * 31 + yy * 17) > 0.94) wx.fillStyle = hedge[0];
      wx.fillRect(xx, yy, 1, 1);
    }
    if (st.snow) { wx.fillStyle = st.snow; for (var sx = 0; sx < W; sx += 1) if (hash(sx) > 0.3) wx.fillRect(sx, 48, 1, 1); }
    add(wall, true);
    // Alles unterhalb der Baumkronen nur in der Lücke selbst (76 px), sonst schaut es unter den Nachbarhäusern
    // durch und die Häuser wirken, als würden sie schweben
    x.clearRect(0, DY + 38, CX - 38, H - 38); x.clearRect(CX + 38, DY + 38, W - CX - 38, H - 38);
    c.lights = null; c.night = !!night;
    return c;
  }

  function rowsCanvas(rows, col) {
    var c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; var x = c.getContext('2d');
    rows.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (col[r[i]]) { x.fillStyle = col[r[i]]; x.fillRect(i, j, 1, 1); } });
    return c;
  }
  // Teile nebeneinander auf eine Fläche setzen, unten bündig: [[Bildname, Abstand davor], ...]
  function xmasRow(parts) {
    var W = 0, H = 0;
    parts.forEach(function (p) { var im = XMAS_IMG[p[0]]; W += p[1] + im.naturalWidth; H = Math.max(H, im.naturalHeight); });
    var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), px = 0;
    parts.forEach(function (p) { var im = XMAS_IMG[p[0]]; px += p[1]; x.drawImage(im, px, H - im.naturalHeight); px += im.naturalWidth; });
    return c;
  }
  // Weihnachtsmarkt: drei Buden (rot, gold, blau) und ein kleiner geschmückter Baum (ersetzt an Weihnachten die Bushaltestelle)
  function makeMarketImg() { return xmasRow([['bude1', 0], ['bude3', 1], ['baum_klein', 2], ['bude2', 2]]); }
  // Variante B am Straßenende: zwei Buden und das Karussell
  function makeMarket2Img() { return xmasRow([['bude2', 0], ['bude3', 1], ['karussell', 3]]); }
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
    if (!farImgs[f].naturalWidth) return null;
    var fd = WORLD_LOOK[w].farFade;
    if (!fd) return farImgs[f];
    if (!farFaded[f]) farFaded[f] = fade(farImgs[f], fd, hexRgb(WORLD_LOOK[w].sky[2]));
    return farFaded[f];
  }
  // Hintergrund dämpfen (farFade = [Farbe, Kontrast, Dunst]): Farben ausbleichen, Kontrast senken und
  // in die Himmelsfarbe mischen, damit die Landschaft ferner wirkt und nicht vom Vordergrund ablenkt
  var farFaded = {};
  function fade(src, fd, sky) {
    var c = document.createElement('canvas'); c.width = src.naturalWidth; c.height = src.naturalHeight;
    var x = c.getContext('2d'); x.drawImage(src, 0, 0);
    try {
      var d = x.getImageData(0, 0, c.width, c.height), p = d.data;
      for (var i = 0; i < p.length; i += 4) {
        var g = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2];
        for (var k = 0; k < 3; k++) {
          var v = g + (p[i + k] - g) * fd[0];
          v = 128 + (v - 128) * fd[1];
          p[i + k] = Math.max(0, Math.min(255, v + (sky[k] - v) * fd[2]));
        }
      }
      x.putImageData(d, 0, 0);
    } catch (e) { /* lokal als Datei geöffnet: Bild bleibt unverändert */ }
    return c;
  }
  function drawFarLand(w) {
    var im = farImage(w);
    if (!im) return;
    var bw = im.width, y = GROUND - 28 - 28 - im.height + 4;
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
  // Halloween-Kulissen (Gruft, Friedhof) für die Nacht etwas abdunkeln; warmes Licht (Kerze, Glocke) bleibt hell
  var HW_DARK = 0.4;
  function nightLook(src, amount) {
    var c = document.createElement('canvas'); c.width = src.width; c.height = src.height; var x = c.getContext('2d');
    x.drawImage(src, 0, 0);
    try {
      var d = x.getImageData(0, 0, c.width, c.height), p = d.data;
      for (var i = 0; i < p.length; i += 4) {
        if (p[i] > 150 && p[i + 1] > 90 && p[i + 2] < 110 && p[i] - p[i + 2] > 80) continue;   // warmes Licht
        p[i] += (16 - p[i]) * amount; p[i + 1] += (18 - p[i + 1]) * amount; p[i + 2] += (48 - p[i + 2]) * amount;
      }
      x.putImageData(d, 0, 0);
    } catch (e) {}
    return c;
  }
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
  function treeSet(L) { if (L.treeSet && TREE_IMG['magnolie_' + L.treeSet]) return L.treeSet; return TREE_SETS.indexOf(L.set) >= 0 ? L.set : 'sommer'; }
  function nightOf(L) { return L.night >= 0.4 ? L.night : 0; }
  // Baumbild für Garten und Treppe (oder null, solange es nicht geladen ist)
  function treePic(name, set) { var im = TREE_IMG[name + '_' + set]; return im && (im.naturalWidth || im.getContext) ? im : null; }
  // Nachtwelten: Hang, Hütte, Mauer usw. werden wie die übrigen Gegenstände abgedunkelt, die Bäume bleiben hell
  // (ihre Lichter leuchten); das ganze Bild wird dann wie die Häuser nach der Abdunkelung gezeichnet
  function shadeLayer(c, amount) {
    if (!amount) return;
    var x = c.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
    x.fillStyle = 'rgba(16, 18, 48, ' + amount + ')'; x.fillRect(0, 0, c.width, c.height); x.restore();
  }
  function propSprites(w) {
    if (!propCache[w] || (housesReady && !propCache[w].ready)) {   // nach dem Laden der Bilder neu (sonst fehlten die Bäume)
      var L = WORLD_LOOK[w], hz = hazeFor(w);
      var paleW = function (c) { return pale(c, hz); }, hillSrc, gardenSrc;
      propCache[w] = { Bl: null, bl: null,
        B: paleW(makeTree(L.tree, true)), b: paleW(makeTree(L.tree, false)), h: paleW(makeBush(L.tree)), L: paleW(makeLamp(L.night >= 0.4)), S: makeSign(L.lind ? 'LINDENSTRASSE' : 'BUSCHMÜHLENWEG'),
        M: paleW(makeBins([LID.black], L.tree.snow)), T: paleW(makeBins([LID.black, LID.blue], L.tree.snow)),
        Y: paleW(makeBins([LID.yellow], L.tree.snow)), R: paleW(makeBins([LID.black, LID.blue, LID.brown], L.tree.snow)),
        E: paleW(makeGarage(L.tree.snow)),
        Z: w === 'weihnachten' ? paleW(rowsCanvas(S.SANTA, { K: '#141018', R: '#d8282c', W: '#f4f4f4', S: '#ffbe86', Y: '#ffd23c' }))
          : w === 'halloween' ? paleW(rowsCanvas(S.VAMPIRE, { K: '#141018', R: '#b8182c', W: '#f4f4f4', S: '#e8e4f0' })) : paleW(makeGnome()), K: paleW(makeCatBins(L.tree.snow)), F: paleW(makeBike()),
        P: w === 'weihnachten' ? makeMarketImg() : w === 'halloween' ? nightLook(HW_IMG.gruft, HW_DARK) : w === 'ostern' && OS_IMG.brunnen.naturalWidth ? paleW(OS_IMG.brunnen) : paleW(makeBusStop(L.tree.snow)), C: paleW(makeCar()), V: paleW(makeCar(true)), W: paleW(makeGarageRow(L.tree.snow)), X: paleW(hillSrc = makeStairs(L.tree, treeSet(L), nightOf(L), L.lawn)), Xl: hillSrc.lights, Q: paleW(gardenSrc = makeGarden(L.tree, treeSet(L), nightOf(L))), Ql: gardenSrc.lights,
        G: makeYellowBin(L.tree.snow), fences: {}, trees: {} };
      propCache[w].ready = housesReady;
      if (w === 'ostern' && OS_IMG.osterfeuer.naturalWidth) propCache[w].alt = paleW(OS_IMG.osterfeuer);
      propCache[w].X.night = propCache[w].Q.night = !!nightOf(L);
      var tset = treeSet(L);
      TREE_ARTS.forEach(function (a) { var im = treePic(a, tset); if (im) propCache[w].trees[a] = paleW(im); });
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
    'Ü': '101000101101111', '!': '010010010000010', ':': '000010000010000', 'Ä': '101010101111101', ',': '000000000010100', '+': '000010111010000', '-': '000000111000000', '.': '000000000000010', ' ': '000000000000000'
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
  // Nach einer Unterbrechung (App im Hintergrund, Anruf) kann die Tonausgabe auf dem iPhone hängen bleiben: Sie meldet
  // „läuft“, bleibt aber stumm, bis die App ganz beendet wird. Deshalb wird sie beim ersten Tippen nach dem Hintergrund
  // neu angelegt (audioStale), ebenso wenn ihre Uhr zwischen zwei Berührungen stehen geblieben ist (audioStuck).
  var audio = null, audioUnlocked = false, audioStale = false, audioSeen = 0, audioClock = 0;
  function audioStuck() {
    var now = Date.now();
    if (now - audioSeen < 1000) return false;
    var stuck = audio.currentTime <= audioClock;
    audioSeen = now; audioClock = audio.currentTime;
    return stuck;
  }
  function dropAudio() {
    musicStop();
    try { var p = audio.close(); if (p && p.catch) p.catch(function () { /* egal */ }); } catch (e) { /* egal */ }
    audio = null; audioUnlocked = false;
  }
  function ensureAudio() {
    if (audio && (audioStale || audioStuck())) dropAudio();
    audioStale = false;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ältere iOS-Versionen */ }
    if (!audio) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audio = new AC();
      audioSeen = Date.now(); audioClock = audio.currentTime;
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
  document.addEventListener('visibilitychange', function () { if (document.hidden) audioStale = true; });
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
    hurt: function () { noise(0.08, 0.15); tone('square', 330, 160, 0.18, 0.08); },   // Herz verloren: kürzer und leiser als das Ende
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
  // iPhone (App vom Home-Bildschirm): Bildschirmmaße und Rand der Notch stehen beim Start manchmal noch nicht fest
  // und kommen ohne „resize“ nach. Dann lag die Punkteanzeige unter der Notch. Deshalb viermal je Sekunde nachmessen.
  var sizeKey = '', sizeNext = 0;
  function checkSize(now) {
    if (now < sizeNext) return;
    sizeNext = now + 250;
    var probe = document.getElementById('safe');
    var key = [window.innerWidth, window.innerHeight, window.devicePixelRatio, probe ? probe.offsetHeight : 0].join();
    if (key !== sizeKey) { sizeKey = key; resize(); }
  }

  // ---------- Zustand ----------
  var state = G.newState({ sizes: obstaclesFor(currentWorld()).sizes, level: level, hearts: heartsOn });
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
      if (e === 'hurt') SFX.hurt();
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
        var lb = logbook(), lbOld = lb[state.level] || 0; lb[state.level] = lbOld + state.score; save('ulli.laufbuch', lb);
        newWreaths = lbOld < MEDALS_FULL && lb[state.level] >= MEDALS_FULL;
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
  // Sterne der Weihnachtswelt: x, y ab Oberkante (unter der Notch). Vom Nutzer im Bild eingezeichnet (2.107), vorher 18 Sterne
  // nach Rechenregel ((s * 53) % 216, 20 + (s * 37) % 120), die wie ein Raster wirkten; drei davon gestrichen.
  var XMAS_STARS = [[127, 9], [63, 10], [161, 18], [0, 20], [81, 20], [41, 21], [201, 26], [98, 30], [180, 36], [80, 38], [155, 39], [15, 40], [123, 48], [212, 48], [37, 49], [186, 49], [177, 56], [53, 57], [94, 58], [14, 69], [134, 70], [72, 79], [49, 85], [106, 94], [158, 96], [29, 97], [2, 99], [204, 104], [45, 113], [102, 122], [159, 131], [200, 132]];
  function drawBackground(w) {
    var L = WORLD_LOOK[w], ly = worldLayers(w);
    // Himmel als weicher Verlauf durch die drei Farben (2.92, vorher drei flache Bänder)
    var bandH = Math.ceil(GROUND / 3);
    var sg = bctx.createLinearGradient(0, 0, 0, GROUND); sg.addColorStop(0, L.sky[0]); sg.addColorStop(0.5, L.sky[1]); sg.addColorStop(1, L.sky[2]);
    bctx.fillStyle = sg; bctx.fillRect(0, 0, C.WORLD_W, 3 * bandH);
    if (L.fx === 'sun') { bctx.fillStyle = L.fxCol[0]; bctx.fillRect(150, safeTop + 40, 18, 18); bctx.fillRect(148, safeTop + 42, 22, 14); bctx.fillRect(152, safeTop + 38, 14, 22); }
    if (L.fx === 'moon') { bctx.fillStyle = L.fxCol[0]; bctx.fillRect(152, safeTop + 40, 16, 16); bctx.fillRect(150, safeTop + 42, 20, 12); bctx.fillStyle = sg; bctx.fillRect(160, safeTop + 38, 12, 14); }
    // Sterne vor der fernen Landschaft zeichnen: Turm und Hügel verdecken sie (bis 2.104 lagen sie darüber)
    if (w === 'weihnachten') { bctx.fillStyle = '#fff6c8'; XMAS_STARS.forEach(function (p) { bctx.fillRect(p[0], safeTop + p[1], 1, 1); }); }
    drawFarLand(w);
    if (L.water) { bctx.fillStyle = 'rgba(150, 158, 162, 0.55)'; bctx.fillRect(0, 0, C.WORLD_W, GROUND - 56); }   // Regenwetter: Himmel und Ferne grau verhangen (gleiche Farben wie Herbst darunter)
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
      nightPropsAll = null;
      vehAt.length = 0; sandAt.length = 0; lampsLit.length = 0; glowAt.length = 0; nightHouses.length = 0; frontAt.length = 0; wavers.length = 0; plazasAt.length = 0; drivesAt.length = 0; pathsAt.length = 0; binsAt.length = 0; carsAt.length = 0; tracksAt.length = 0;
      var off = ((Math.floor(scrollX * HOUSE_PARALLAX) + startOffset) % streetW + streetW) % streetW;
      for (var rep2 = 0; rep2 < 2; rep2++) {
        var psBack = propSprites(w);
        for (var nb = 0; nb < props.length; nb++) {
          if (props[nb].kind !== 'X' && props[nb].kind !== 'Q') continue;
          var imgB = psBack[props[nb].kind], pxB = props[nb].cx - off + rep2 * streetW - Math.floor(imgB.width / 2);
          if (pxB > C.WORLD_W || pxB + imgB.width < 0) continue;
          if (imgB.night) nightHouses.push([imgB, pxB, top - imgB.height]);   // Nachtwelten: wie die Häuser nach der Abdunkelung
          else bctx.drawImage(imgB, pxB, top - imgB.height);
          if (props[nb].kind === 'X') plazasAt.push(pxB + Math.floor(imgB.width / 2));   // halbrunder Platz vor der Treppe
          else { var gcx = pxB + Math.floor(imgB.width / 2); drivesAt.push(gcx - 12); binsAt.push(gcx - 6); carsAt.push([gcx - 13, 'C']); } // Einfahrt mit SUV und gelber Tonne vor dem Garten
        }
        for (var h = 0; h < houses.length; h++) {
          var hs = houses[h], hx = hs.x - off + rep2 * streetW;
          // Fahrzeuge und Sandhaufen sind breiter als manches Haus (zwei Fahrzeuge 140 px): schon vormerken, bevor das Haus
          // aus dem Bild ist, sonst verschwindet ihr überstehender Teil plötzlich (2.93)
          if (L.water && hx < C.WORLD_W + 80 && hx + hs.img.width > -80) {
            if (VEH_SPOT[hs.id] !== undefined) vehAt.push([hx + Math.round(hs.img.width / 2), VEH_SPOT[hs.id]]);
            if (SAND_SPOT[hs.id]) sandAt.push(hx + Math.round(hs.img.width * SAND_SPOT[hs.id]));
          }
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
          ps.bigTree = ps.bigTree || xmasRow([['baum', 0]]); ps.sleigh = ps.sleigh || xmasRow([['schlitten', 0]]);
          var signP = props.filter(function (q) { return q.kind === 'S'; })[0];
          var btx = signP.cx - 36 - ps.bigTree.width / 2 - off + rep2 * streetW;
          if (btx < C.WORLD_W && btx + ps.bigTree.width > 0) { bctx.drawImage(ps.bigTree, btx, top - ps.bigTree.height); glowAt.push([ps.bigTree, btx, top - ps.bigTree.height]); }
          ps.booth = ps.booth || xmasRow([['bude1', 0]]);   // rote Bude links neben dem großen Baum, damit es dort nicht leer aussieht
          var bbx = btx - ps.booth.width - 3;
          if (bbx < C.WORLD_W && bbx + ps.booth.width > 0) { bctx.drawImage(ps.booth, bbx, top - ps.booth.height); glowAt.push([ps.booth, bbx, top - ps.booth.height]); }
          ps.smallTree = ps.smallTree || xmasRow([['baum_klein', 0]]);   // kleiner geschmückter Baum zwischen Haus 11 und der Bude
          var stx = bbx - ps.smallTree.width - 6;
          if (stx < C.WORLD_W && stx + ps.smallTree.width > 0) { bctx.drawImage(ps.smallTree, stx, top - ps.smallTree.height); glowAt.push([ps.smallTree, stx, top - ps.smallTree.height]); }
          var g6 = gapRange['07'], slx = (g6[0] + g6[1]) / 2 - ps.sleigh.width / 2 - off + rep2 * streetW;
          if (slx < C.WORLD_W && slx + ps.sleigh.width > 0) bctx.drawImage(ps.sleigh, slx, top - ps.sleigh.height);
        }
        if ((w === 'weihnachten' || w === 'halloween' || (w === 'ostern' && ps.alt)) && gapRange['11']) {
          // Weihnachten: Buden und Karussell rechts in der Lücke; Halloween: Friedhof links, die Kirche steht links vom Schild;
          // Ostern: Holzstoß fürs Osterfeuer links (ps.alt aus propSprites)
          var alt = w === 'weihnachten' ? (ps.alt = ps.alt || makeMarket2Img()) : w === 'ostern' ? ps.alt : (ps.alt = ps.alt || nightLook(HW_IMG.friedhof, HW_DARK));
          var ax = (w === 'weihnachten' ? gapRange['11'][1] - alt.width - 4 : w === 'ostern' ? signCx11() - 3 - alt.width : gapRange['11'][0] + 4) - off + rep2 * streetW;   // Ostern: die Bank endet vor dem Pfosten
          if (ax < C.WORLD_W && ax + alt.width > 0) { bctx.drawImage(alt, ax, top - alt.height); glowAt.push([alt, ax, top - alt.height]); }
        }
        var nightProps = L.night >= 0.4 ? (nightPropsAll = nightPropsAll || []) : null;
        for (var n0 = 0; n0 < 2 * props.length; n0++) {
          var n = n0 % props.length, pr = props[n];
          if ((n0 < props.length) !== (pr.kind === 'B')) continue;   // erst die großen Bäume, davor Magnolien, Büsche und der Rest
          var img = (pr.art && ps.trees[pr.art]) || ps[pr.kind], px = pr.cx - off + rep2 * streetW - Math.floor(img.width / 2);
          if (px > C.WORLD_W || px + img.width < 0) continue;
          if (pr.kind === 'S') { signsAt.push([img, px]); continue; }
          if ((w === 'weihnachten' || w === 'halloween' || (w === 'ostern' && ps.alt)) && pr.gap === '08' && pr.kind !== 'P') continue;
          if (w === 'weihnachten' && pr.gap === '11' && (pr.kind === 'B' || pr.kind === 'Z')) continue; // Platz für Variante B
          if ((w === 'halloween' || (w === 'ostern' && ps.alt)) && pr.gap === '11' && pr.kind !== 'S' && !((pr.kind === 'B' || (w === 'ostern' && pr.kind === 'Z')) && pr.cx > signCx11())) continue;   // Ostern: der Zwerg rechts vom Schild bleibt   // Platz für den Friedhof, nur der Baum rechts vom Schild bleibt
          if (w === 'weihnachten' && pr.gap === '11' && (pr.kind === 'b' || pr.kind === 'h')) continue;   // Platz für den großen Baum
          if (w === 'weihnachten' && pr.gap === '07') continue;                                            // Platz für den Schlitten
          if (pr.kind === 'X' || pr.kind === 'Q') continue; // schon hinter den Häusern gezeichnet
          if (pr.kind !== 'C') {
            // Nachtwelten: Bäume wie die Nachtbilder der Häuser erst nach der Abdunkelung (sonst erlöschen ihre Lichter),
            // die übrigen Gegenstände dann gleichmäßig abgedunkelt davor, damit die Reihenfolge stimmt
            if (nightProps) nightProps.push([pr.art ? img : shaded(img, 'p' + w + pr.kind, L.night), px, top - img.height]);
            else bctx.drawImage(img, px, top - img.height);
          }
          if (pr.kind === 'L') lampsLit.push(px);
          if (pr.kind === 'P' && (w === 'weihnachten' || w === 'halloween')) glowAt.push([img, px, top - img.height]);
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
      if (nightPropsAll) for (var np = 0; np < nightPropsAll.length; np++) bctx.drawImage(nightPropsAll[np][0], nightPropsAll[np][1], nightPropsAll[np][2]);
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
  // Zwischen den Häusern stehen meist zwei Baumgruppen, die sich und die Häuser etwas überlappen (2.97: dichter).
  // Der Heuwagen steht vor einer Baumgruppe (stark negativer Abstand davor). Das Fahrrad steht frei zwischen Haus D und
  // den Bäumen: vor Bäumen oder dem Zaun von D ist es kaum zu erkennen.
  var LIND = [['S', 4], ['g4', -10], ['g5', -6], ['A', -6], ['g1', -10], ['g3', -6], ['B', -4], ['g3', -8], ['g2', -6], ['C', -8], ['g2', -8], ['g1', -6],
    ['D', 2], ['Rad', 2], ['g4', -8], ['g3', -6], ['E', -4], ['g4', -8], ['g1', -6], ['F', -2], ['g2', -26], ['heuwagen', 0], ['g3', -6], ['g1', -6],
    ['G', -4], ['g2', -6], ['g1', -6], ['H', -2], ['g1', -8], ['g4', -6], ['I', -2], ['g4', -8], ['g5', -4], ['J', -2], ['g4', -6], ['g1', 10]];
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

  // Rekord-Fähnchen (Wunsch 17.12.2026): Stange hinten am Gehweg an der Stelle, an der Ulli den bisherigen
  // Rekord dieser Welt und Stufe erreicht; man sieht es kommen und will daran vorbei. Steht hinter Ullis Laufbahn
  // (keine Verwechslung mit Hindernissen), Wimpel flattert, darüber die Rekordzahl.
  var REC_X = C.ULLI_X + C.HIT.x + C.HIT.w / 2;   // hier steht Ulli: Punkte = Strecke / SCORE_DIV
  function drawRecordFlag() {
    if (hi <= 0 || state.mode === 'ready') return;
    var x = Math.round(REC_X + hi * C.SCORE_DIV - state.dist);
    if (x < -20 || x > C.WORLD_W + 20) return;
    var base = GROUND - 26, top = base - 24, wave = Math.floor(performance.now() / 250) % 2;
    bctx.fillStyle = '#141018'; bctx.fillRect(x - 1, top - 1, 3, base - top + 2);    // Stange mit dunklem Rand
    bctx.fillStyle = '#e8e4dc'; bctx.fillRect(x, top, 1, base - top);
    bctx.fillStyle = '#ffd23c'; bctx.fillRect(x - 1, top - 3, 3, 3);                // goldene Kugel oben
    var rows = wave ? [9, 8, 7, 6, 4, 2] : [8, 9, 8, 6, 4, 2];                        // Wimpel nach rechts, flattert
    for (var r = 0; r < rows.length; r++) {
      bctx.fillStyle = '#141018'; bctx.fillRect(x + 1, top + 1 + r, rows[r] + 1, 1);
      bctx.fillStyle = r < 2 ? '#ff5a4a' : '#d8282c'; bctx.fillRect(x + 1, top + 1 + r, rows[r], 1);
    }
    var txt = String(hi), tw = textWidth(txt, 1, '#141018');
    drawText(bctx, txt, x - Math.floor(tw / 2) + 1, top - 11, 1, '#ffffff', '#141018');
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
      // Winter: Schneebälle fliegen geworfen (kein Schweben), dahinter Wurfstriche (nur Optik, keine Trefferzone).
      // Weihnachten ebenso die Christbaumkugel. Je Kugel: links, oben, Breite, Versatz im zweiten Bild
      var thrown = o.kind === 'fly' && (currentWorld() === 'winter' ? [[0, 5, 10, -1], [9, 0, 10, 1], [18, 4, 10, 1]]
        : currentWorld() === 'weihnachten' ? [[0, 6, 14, 1]] : null);
      if (thrown) {
        bobY = 0;
        var fr = Math.floor(o.age * 10) % 2, top0 = GROUND - o.y - o.h;
        thrown.forEach(function (bl, bi) {
          for (var k = 0; k < 3; k++) {
            var len = 9 + ((k + bi + fr) % 3) * 3 + (k === 1 ? 4 : 0), sx = Math.round(o.x) + bl[0] + bl[2] - 2, sy = top0 + bl[1] + (fr ? bl[3] : 0) + 2 + k * 2;
            for (var q = 0; q < len; q++) {
              bctx.fillStyle = 'rgba(64, 88, 132, ' + (1 - 0.8 * q / len).toFixed(2) + ')';
              bctx.fillRect(sx + q, sy, 1, 1);
            }
          }
        });
      }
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

  // Herzen (3.3, nur Spaziergang): volle rot, verlorene dunkel; vor der Runde zeigt es die volle Zahl der Stufe
  var HEART = ['.KK...KK.', 'KRRK.KRRK', 'KRWRKRRRK', 'KRRRRRRRK', '.KRRRRRK.', '..KRRRK..', '...KRK...', '....K....'];
  var heartSpr = {};
  function heartImg(full) {
    var k = full ? 1 : 0;
    if (!heartSpr[k]) heartSpr[k] = rowsCanvas(HEART, full ? { K: '#141018', R: '#e0303a', W: '#ffb0b0' } : { K: '#141018', R: '#5a5262', W: '#5a5262' });
    return heartSpr[k];
  }
  function drawHearts(x, y) {
    var max = G.LEVELS[state.level].lives || 1;
    if (max < 2) return;
    var have = !heartsOn ? 0 : state.mode === 'ready' ? max : state.lives;
    for (var i = 0; i < max; i++) bctx.drawImage(heartImg(i < have), x + i * 11, y);
    if (!heartsOn) {   // abgeschaltet: grau und rot durchgestrichen
      bctx.fillStyle = '#141018'; for (var k = -1; k <= 1; k++) bctx.fillRect(x - 1, y + 3 + k, 33, 1);
      bctx.fillStyle = '#e0303a'; bctx.fillRect(x - 1, y + 3, 33, 1);
    }
  }
  // Antippen der Herzen (großzügige Fläche um Herzen und Stufennamen) vor oder nach der Runde schaltet sie um
  function heartTap(e) {
    if (!e || logOpen || (G.LEVELS[state.level].lives || 1) < 2) return false;
    if (state.mode !== 'ready' && state.mode !== 'over') return false;
    var r = canvas.getBoundingClientRect(), gx = (e.clientX - r.left) * C.WORLD_W / gameW, gy = (e.clientY - r.top) * C.WORLD_W / gameW;
    if (gx < 0 || gx > 52 || gy < safeTop + 32 || gy > safeTop + 58) return false;
    heartsOn = !heartsOn; save('ulli.herzen', heartsOn);
    state.hearts = heartsOn; state.lives = heartsOn ? G.LEVELS[state.level].lives : 1;
    hi = hiFor(level, currentWorld()); newRecord = false;
    ensureAudio(); SFX.click();
    return true;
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

  // ---------- Laufbuch: gelaufene km je Stufe (ulli.laufbuch, Meter), Medaillen bei 10/25/50/100/150 km, danach Siegerkränze ----------
  // ulli.laufbuch = Meter je Stufe (1 Punkt = 1 m), z. B. { spaziergang: 12000, joggen: 60000, sprint: 15000 }
  function logbook() { return load('ulli.laufbuch', {}); }
  var MEDAL_KM = [10, 25, 50, 100, 150];
  var MEDAL_COL = [['#d08a4c', '#8a4e20'], ['#e4e8ee', '#8a90a0'], ['#ffd23c', '#c89a10'], ['#bff0ff', '#4aa0c8'], ['#ff7a9a', '#b02048']];
  function drawMedal(x, y, i, got) {   // doppelte Pixel: 22 x 30
    var c = got ? MEDAL_COL[i] : ['#5a5866', '#3e3c48'], band = got ? ['#d8282c', '#2a5ad0'] : ['#4a4856', '#4a4856'];
    function px(a, b, col) { bctx.fillStyle = col; bctx.fillRect(x + a * 2, y + b * 2, 2, 2); }
    for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) { px(2 + q, r, band[0]); px(6 + q, r, band[1]); }
    var rows = ['001111100', '011111110', '111111111', '111111111', '111111111', '111111111', '111111111', '011111110', '001111100'];
    for (var rr = 0; rr < 9; rr++) for (var qq = 0; qq < 9; qq++) if (rows[rr][qq] === '1') {
      var edge = rr === 0 || rr === 8 || qq === 0 || qq === 8 || rows[rr][qq - 1] !== '1' || rows[rr][qq + 1] !== '1';
      px(1 + qq, 5 + rr, edge ? '#141018' : (rr + qq < 7 ? c[0] : c[1]));
    }
    if (got) { px(3, 7, '#ffffff'); px(4, 7, '#ffffff'); px(3, 8, '#ffffff'); }
  }
  // Siegerkränze: zweite Seite, erst sichtbar, wenn eine Stufe alle Medaillen hat (150 km)
  var WREATH_KM = [200, 300, 400, 500];
  // Kränze grün, nur die Schleife wechselt: Bronze, Silber, Gold, Gold; der 500er hat zusätzlich einen goldenen Stern in der Mitte
  var WREATH_COL = ['#d08a4c', '#e4e8ee', '#ffd23c', '#ffd23c'];
  var STAR = ['...X...', '...X...', 'XXXXXXX', '.XXXXX.', '..XXX..', '.XX.XX.', '.X...X.'];
  var WREATH = ['..LLM.....MLL..', '..LLDM...MDLL..', '..MDL.....LDM..', 'LLDM.......MDLL', 'MDL.........LDM', 'LDM.........MDL', 'MDL.........LDM', 'LLDM.......MDLL', '..MDL.....LDM..', '..LLDM...MDLL..', '.....DRRRD.....', '......RRR......', '.....RR.RR.....', '....RR...RR....'];
  function drawWreath(x, y, i, got) {   // doppelte Pixel: 30 x 28
    var c = got ? ['#8ee06a', '#5cb046', '#2e6e28', WREATH_COL[i]] : ['#6a6876', '#565462', '#3e3c48', '#4a4856'];
    for (var r = 0; r < WREATH.length; r++) for (var q = 0; q < 15; q++) {
      var ch = WREATH[r][q]; if (ch === '.') continue;
      bctx.fillStyle = c['LMDR'.indexOf(ch)]; bctx.fillRect(x + q * 2, y + r * 2, 2, 2);
    }
    if (i === 3) for (var sr = 0; sr < 7; sr++) for (var sq = 0; sq < 7; sq++) if (STAR[sr][sq] === 'X') {
      bctx.fillStyle = !got ? '#4a4856' : (sr + sq < 6 ? '#fff0a0' : '#ffd23c'); bctx.fillRect(x + (4 + sq) * 2, y + (2 + sr) * 2, 2, 2);
    }
  }
  var MEDALS_FULL = 150000, logPage = 0, logDrag = null, newWreaths = false;
  function wreathsOpen(b) { return G.LEVEL_ORDER.some(function (l) { return (b[l] || 0) >= MEDALS_FULL; }); }
  function arrow(x, cy, dir) {   // Dreieck aus Pixeln, dir 1 = nach rechts
    bctx.fillStyle = '#ffd23c';
    for (var k = 0; k < 7; k++) { var h = 7 - k; bctx.fillRect(dir > 0 ? x + k : x + 6 - k, cy - h, 1, h * 2); }
  }
  function kmText(m) { var km = m / 1000; return (km < 10 ? km.toFixed(1) : String(Math.floor(km))).replace('.', ',') + ' KM'; }
  // Zeile mittig mit einem hervorgehobenen Teil: [Text, Farbe] nacheinander
  function drawParts(parts, y, sc) {
    var all = parts.map(function (p) { return p[0]; }).join(''), x = Math.round((C.WORLD_W - textWidth(all, sc, '#141018')) / 2);
    parts.forEach(function (p) { drawText(bctx, p[0], x, y, sc, p[1], '#141018'); x += p[0].length * adv(sc, '#141018'); });
  }
  function drawLogbookPage() {
    var b = logbook(), total = 0;
    G.LEVEL_ORDER.forEach(function (l) { total += b[l] || 0; });
    bctx.fillStyle = 'rgba(20, 16, 24, 0.88)'; bctx.fillRect(0, 0, C.WORLD_W, VIEW_H);
    var y = safeTop + 30, light = '#ffd23c';
    drawTextC(bctx, 'LAUFBUCH', y, 3, light, '#141018');
    y += 30;
    drawTextC(bctx, 'ULLI IST SCHON', y, 2, '#ffffff', '#141018');
    drawParts([[kmText(total), light], [' GELAUFEN', '#ffffff']], y + 16, 2);
    y += 44;
    var open = wreathsOpen(b), page = open ? logPage : 0, rowsTop = y;
    if (page === 0) {
      // Stufe und Medaillenzahlen in Schriftgröße 2; unter den Medaillen nur die Zahl
      var x0 = Math.round((C.WORLD_W - 5 * 40) / 2);
      G.LEVEL_ORDER.forEach(function (l) {
        var m = b[l] || 0;
        drawParts([[G.LEVELS[l].name + ' ', '#ffffff'], [kmText(m), light]], y, 2);
        MEDAL_KM.forEach(function (km, i) {
          var got = m >= km * 1000, cx = x0 + i * 40 + 20;
          drawMedal(cx - 11, y + 15, i, got);
          var t = String(km), tw = textWidth(t, 2);
          drawText(bctx, t, cx - Math.floor(tw / 2), y + 49, 2, got ? '#ffffff' : '#6e6c7a');
        });
        y += 76;
      });
    } else {
      var x1 = Math.round((C.WORLD_W - 4 * 46) / 2);
      G.LEVEL_ORDER.forEach(function (l) {
        var m = b[l] || 0;
        drawParts([[G.LEVELS[l].name + ' ', '#ffffff'], [kmText(m), light]], y, 2);
        if (m < MEDALS_FULL) drawTextC(bctx, 'ERST ALLE MEDAILLEN', y + 30, 2, '#8a8898', '#141018');
        else WREATH_KM.forEach(function (km, i) {
          var got = m >= km * 1000, cx = x1 + i * 46 + 23;
          drawWreath(cx - 15, y + 16, i, got);
          var t = String(km), tw = textWidth(t, 2);
          drawText(bctx, t, cx - Math.floor(tw / 2), y + 49, 2, got ? '#ffffff' : '#6e6c7a');
        });
        y += 76;
      });
    }
    if (open) {   // zweite Seite: Pfeil am Rand und zwei Punkte
      var mid = rowsTop + 110;
      if (page === 0) arrow(C.WORLD_W - 10, mid, 1); else arrow(3, mid, -1);
      [0, 1].forEach(function (p) {
        bctx.fillStyle = p === page ? '#ffd23c' : '#5a5866';
        bctx.fillRect(Math.round(C.WORLD_W / 2) - 7 + p * 10, rowsTop - 12, 4, 4);
      });
    }
  }
  function drawHud(w) {
    if (logOpen) { drawLogbookPage(); return; }
    var dark = (w === 'halloween' || w === 'weihnachten');
    var col = dark ? '#ffffff' : '#141018';
    var y = safeTop + 6;
    var vtxt = 'V' + VERSION + (DEV ? ' TEST' : PREVIEW ? ' VORSCHAU' : WERKSTATT ? ' WERKSTATT' : '');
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
    drawHearts(6, y + 37);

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
      if (newWreaths) { lines.push(['NEU IM LAUFBUCH:', '#8ee06a']); lines.push(['SIEGERKRÄNZE!', '#8ee06a']); }
      var y3 = textPanel(lines, top + 52, 2);
      if (state.overT >= C.OVER_LOCK) textPanel([['TIPPEN FUER NEUE RUNDE']], y3 + 3, 1);
    }
  }



  function render() {
    var w = currentWorld();
    drawBackground(w);
    if (w === 'halloween') drawFog();
    if (!exploring) {
      drawRecordFlag();
      drawObstacles();
      drawDumbbell();
      drawDrops();
      if (!(state.invuln > 0 && Math.floor(state.invuln * 8) % 2)) drawUlli();   // nach einem verlorenen Herz blinkt Ulli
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
    checkSize(now);
    var dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now; acc += dt;
    state.sizes = obstaclesFor(currentWorld()).sizes;
    if (currentWorld() !== hiWorld) { hiWorld = currentWorld(); hi = hiFor(level, hiWorld); newRecord = false; }   // Welt gewechselt: deren Rekord zeigen
    state.hit = WORLD_LOOK[currentWorld()].kid ? C.HIT_KID : currentWorld() === 'hochwasser' ? C.HIT_FLOOD : null;   // der kleine Ulli ist niedriger, auf dem Floß zählt dessen Vorderteil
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
  var exploring = false, drag = null, exploreV = 0, logOpen = false;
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
    if (logOpen) { logDrag = { x: e ? e.clientX : 0 }; return; }
    if (heartTap(e)) return;
    ensureAudio();
    var before = state.mode;
    G.press(state);
    if (before !== 'running' && state.mode === 'running') { roundNo++; dumbbell = null; fall = null; drops = []; newRecord = false; newWreaths = false; if (before === 'over') scrollX = 0; }
    onEvents();
  }
  // Finger los. Hieß früher „up“ und wurde von der gleichnamigen Leinwand überdeckt: Loslassen kam nie an,
  // deshalb gab es bis Version 2.41 keinen kurzen Sprung und kein Nachgleiten beim Erkunden.
  function lift(e) { if (e) e.preventDefault(); if (exploring) { exploreUp(); return; } if (logOpen) { logTurn(e); return; } G.release(state); }
  function logTurn(e) {   // Laufbuch: wischen oder Pfeil antippen
    var d = logDrag; logDrag = null;
    if (!d || !e || !wreathsOpen(logbook())) return;
    var dx = e.clientX - d.x, gx = (e.clientX - canvas.getBoundingClientRect().left) * C.WORLD_W / gameW;
    var to = logPage;
    if (dx < -40) to = 1; else if (dx > 40) to = 0;
    else if (gx > C.WORLD_W - 34) to = 1; else if (gx < 34) to = 0;
    if (to !== logPage) { logPage = to; SFX.click(); }
  }

  // Eingabe auf dem ganzen Bildschirm, nicht nur auf dem Spielfeld: auf dem iPad zählen auch die Ränder
  // links und rechts. Die Knöpfe fangen ihre Berührungen selbst ab (stopPropagation) und lösen keinen Sprung aus.
  document.addEventListener('pointerdown', down);
  document.addEventListener('pointerup', lift);
  document.addEventListener('pointermove', function (e) { if (exploring) { e.preventDefault(); exploreMove(e); } });
  document.addEventListener('pointercancel', lift);
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('keydown', function (e) {
    if (e.repeat) return;
    if (exploring || logOpen) return;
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
  var menuRow = document.getElementById('menu-row');
  var btnExplore = document.getElementById('btn-explore');
  var btnBack = document.getElementById('btn-back');
  var btnLog = document.getElementById('btn-log');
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
  guard(btnBack, function () { SFX.click(); if (logOpen) { logOpen = false; updateButtons(true); } else stopExplore(); });
  guard(btnLog, function () { SFX.click(); logOpen = true; logPage = 0; updateButtons(true); });
  if (PICK) {
    guard(btnWorld, function () {
      var list = ['auto'].concat(G.WORLDS);
      worldPick = list[(list.indexOf(worldPick) + 1) % list.length];
      save('ulli.welt', worldPick); particles = []; SFX.click(); updateButtons(true);
    });
  }

  var lastUi = '';
  function updateButtons(force) {
    var key = state.mode + exploring + logOpen + muted + worldPick + level + updateMsg + !!swReg + (updateMsgUntil && Date.now() > updateMsgUntil);
    if (!force && key === lastUi) return;
    lastUi = key;
    btnPause.hidden = !(state.mode === 'running' || state.mode === 'countdown' || state.mode === 'paused');
    btnPause.classList.toggle('is-paused', state.mode === 'paused');
    btnPause.setAttribute('aria-label', state.mode === 'paused' ? 'Weiterspielen' : 'Pause');
    btnSound.classList.toggle('is-muted', muted);
    btnSound.setAttribute('aria-label', muted ? 'Ton an' : 'Ton aus');
    var menu = (state.mode === 'ready' || state.mode === 'over') && !exploring && !logOpen;
    btnLog.hidden = !menu;
    btnExplore.hidden = !menu;
    menuRow.hidden = !menu;
    btnBack.hidden = !(exploring || logOpen);
    btnSound.hidden = exploring;
    btnLevel.hidden = !menu;
    btnLevel.textContent = 'STUFE: ' + G.LEVELS[level].name;
    btnWorld.hidden = !(PICK && menu);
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
