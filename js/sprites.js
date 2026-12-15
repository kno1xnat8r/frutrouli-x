/*
 * Pixel-Grafiken als Text: ein Zeichen = ein Pixel, '.' = transparent.
 * Ulli ist von Hand nachgezeichnet nach der ChatGPT-Vorlage (28×40 Pixel), mit kürzeren Haaren.
 */
(function (root) {
  'use strict';

  var PALETTE = {
    K: '#141018', // Umriss
    W: '#ffffff', // Haare, Handtuch, Schuhe
    L: '#c8c4d2', // Hellgrau
    G: '#8c8698', // Hantel
    D: '#4e485a', // Shorts, Hantel-Schatten
    T: '#2c2834', // Tanktop
    S: '#ffbe70', // Haut
    O: '#e87a34', // Haut-Schatten
    B: '#a84e1e', // Wangen, Faust
    R: '#e21c2c', // Zunge
    N: '#8a5a2b', // Erde, Rinde
    M: '#5e3a1a', // Erde dunkel
    A: '#c08a50', // Holz hell
    Y: '#ffd23c', // Biene gelb
    F: '#e07a2a', // Laub orange
    f: '#f4b040', // Laub gelb
    r: '#b8401c', // Laub rot
    P: '#5f86aa', // Pfütze
    p: '#b4d2ea', // Pfütze Glanz
    I: '#a8d4f0', // Eis
    i: '#e8f6ff', // Eis Glanz
    c: '#f08a2a', // Karottennase
    q: '#2e8a3e', // Tanne
    w: '#fffbe0', // Stern Funkeln
    H: '#a8481e', // Haare der winkenden Frau
    h: '#7a3010', // Haare dunkel
    J: '#3e62a8', // Jeans
    j: '#2c4a88', // Jeans dunkel
    e: '#f48c8c', // Hase rosa
    E: '#dc6473', // Hase rosa dunkel
    g: '#5ac05a', // Gießkanne hell
    v: '#1e6a2e', // Gießkanne dunkel
    u: '#e24a28', // Schlauchboot rot-orange
    U: '#a8281c', // Schlauchboot dunkel
    o: '#ff8a48', // Schlauchboot Glanz
    t: '#1e4a5a', // Hahn Schwanz dunkel
    k: '#3a7a80', // Hahn Schwanz Glanz
    n: '#343c68', // Schwalbe Rücken
    x: '#c0501c', // Pulli des kleinen Ulli
    X: '#8a3412', // Pulli dunkel
    b: '#e0b47a', // kurze Hose
    d: '#a87c4a', // Hose dunkel
    m: '#4a2c18', // Schuhe braun
    a: '#8a4ac8', // Krokus lila (Blumenkübel)
    l: '#9ad860'  // Gießkanne hell
  };

  // Kopf und Oberkörper sind in allen Lauf-Frames gleich, nur die Beine wechseln.
  var HEAD = [
    '............................',
    '............................',
    '...........KKKKKKK..........',
    '.........KKWWLWWWWKK........',
    '........KWWLWWWWWWWWK.......',
    '........KWLWWWWWWWWWK.......',
    '.......KWWLWWWWSSSSSSK......',
    '.......KLWWLWSSSWWWWSSK.....',
    '.......KLLWSSSSKKKKKKKKK....',
    '.......KLLSSOSSKSSSSKSSSK...',
    '.......KLSSOBSSKSKSSKSKSK...',
    '.......KSSSSOSSKKKKKKKKKK...',
    '........KSSSSSSSSSSSSSSK....',
    '........KKSSBBSSSKKKKKKK....',
    '.........KKSSSSSKWWWWWK.....',
    '..........KSSSSSKKRRRK......'
  ];
  var BODY = [
    '..KKKK....KOSSSSSKKKK..KKK..',
    '.KLLGGK..KWWKOOSSKTK..KSSSK.',
    '.KLGGDK.KWWWWKKKKTTTK.KSSSSK',
    '.KGGDDKKKSWWWTTTTTTTK.KSBSSK',
    '..KKKKSSSSKWWTTTTTTTTKKBSBSK',
    '...KSSSSSSKWWTTTTTTTSSKSSSOK',
    '..KSSSOOSKWWWTTTTTTKSSKKKKK.',
    '.KKKSSOOKKWWWTTTTTTKSSK.....',
    '.KLLKKKK.KWWTTTTTTTKSSK.....',
    '.KLGGGDK.KWTTTTTTTTKSOK.....',
    '.KGGDDDK.KTTTTTTTTTKKK......'
  ];
  var LEGS_STRIDE = [
    '..KKKKK.KDDDDDDDDDDDK.......',
    '........KDDDDDDDDDDDDK......',
    '.......KDDDDDKKDDDDDDK......',
    '......KSSKDDK.KDDDDDDK......',
    '.....KSSSSKKK..KKSSSSK......',
    '....KSSSSSK.....KSSSSSK.....',
    '...KSSSSK........KSSSSK.....',
    '..KSSSK...........KSSSK.....',
    '.KWWWK............KSSSK.....',
    'KWWKWWK............KSSK.KK..',
    'KWWWWWK............KWWKKWWK.',
    '.KKKKK.............KWWWWWWWK',
    '...................KKKKKKKK.'
  ];
  var LEGS_PASS = [
    '..KKKKK.KDDDDDDDDDDDK.......',
    '........KDDDDDDDDDDDDK......',
    '........KDDDDDKDDDDDDK......',
    '........KSSSSK.KSSSSK.......',
    '.......KSSSSK..KSSSSK.......',
    '......KSSSSK...KSSSK........',
    '.....KSSSK.....KSSSK........',
    '....KWWWK......KSSSK........',
    '...KWWKWK......KSSSK........',
    '...KWWWWK......KSSSK........',
    '....KKKK......KWWWWKK.......',
    '..............KWKWWWWK......',
    '..............KKKKKKKK......'
  ];
  var LEGS_JUMP = [
    '..KKKKK.KDDDDDDDDDDDK.......',
    '........KDDDDDDDDDDDDK......',
    '........KDDDDDDDDDDDDKK.....',
    '.......KSSSKDDDDDDDKSSSK....',
    '......KSSSSKKKKKKKKSSSSSK...',
    '.....KSSSK.........KSSSK....',
    '....KWWWK.........KWWWK.....',
    '....KWKWWK........KWKWWK....',
    '.....KKKKK.........KKKKK....'
  ];

  // Ohne Hantel (für den Treffer): Hantel-Pixel links entfernt, Hand bekommt einen Umriss.
  function withoutDumbbell(rows) {
    return rows.map(function (r, i) {
      if (i >= 16 && i <= 19) return '.......' + r.slice(7);
      if (i === 23) return '...K' + r.slice(4);
      if (i === 24) return '...KKKKK' + r.slice(8);
      if (i >= 25 && i <= 27) return '........' + r.slice(8);
      return r;
    });
  }
  var HEAD_HIT = HEAD.slice(0, 13).concat([
    '........KKSSBBSSSKKKKKKK....',
    '.........KKSSSSSKRRRRRK.....',
    '..........KSSSSSKKKKKK......'
  ]);

  var ULLI = {
    run1: HEAD.concat(BODY, LEGS_STRIDE),
    run2: HEAD.concat(BODY, LEGS_PASS),
    jump: HEAD.concat(BODY, LEGS_JUMP),
    hit: withoutDumbbell(HEAD_HIT.concat(BODY, LEGS_STRIDE))
  };

  // Weihnachtsmütze: wird über die obersten Kopfzeilen gelegt ('.' = Original bleibt).
  // Die Spitze mit Bommel hängt nach hinten (links), die weiße Krempe sitzt über der Stirn.
  var SANTA_HAT = [
    '.KWWK.......................',
    'KWWWWKKKK...................',
    '.KWWKRRRRKKKKKKK............',
    '..KKRRRRRRRRRRRRRRK.........',
    '....KrRRRRRRRRRRRRRK........',
    '.......KWWWWWWWWWWWWWK......',
    '.......KWWWWWWWWWWWWWK......'
  ];
  function withHat(rows) {
    return rows.map(function (r, i) {
      if (i >= SANTA_HAT.length) return r;
      var h = SANTA_HAT[i], out = '';
      for (var k = 0; k < r.length; k++) out += h[k] !== '.' ? h[k] : r[k];
      return out;
    });
  }
  var ULLI_XMAS = { run1: withHat(ULLI.run1), run2: withHat(ULLI.run2), jump: withHat(ULLI.jump), hit: withHat(ULLI.hit) };

  // ---------- Hochwasser: Ulli im Schlauchboot (34 × 37) ----------
  // Kopf und Oberkörper wie beim Laufen (ohne Hantel), das Boot ersetzt die Beine. Der Bootsrand liegt direkt
  // unter dem Oberkörper. Statt der Hantel hält Ulli ein Ruder (Stiel 2 Pixel, Blatt 4 × 9).
  var BOAT = [
    '............................KKK...',
    '..KKKK.....................KoouK..',
    '..K..K.....................KoouuK.',
    '.KKKKKKKKKKKKKKKKKKKKKKKKKKKKouuuK',
    'KooooooooooooooooooooooooooooouuUK',
    'KouGGuuuuuuuuuGGGuuuuuuuuuGGuuuUK.',
    'KuuuwwuuuuuwwwwuuuuuuwwwwuuuuuuUK.',
    'KUuuuuwwwwuuuuuuwwwwuuuuuuuuuuUUK.',
    '.KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..',
    '..KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...'
  ];
  function boatFrame(upper, paddle) {
    var c = [], y, x;
    for (y = 0; y < 37; y++) { c.push([]); for (x = 0; x < 34; x++) c[y].push('.'); }
    function put(rows, dx, dy) {
      rows.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (r[i] !== '.' && c[j + dy] && j + dy < 37) c[j + dy][i + dx] = r[i]; });
    }
    function line(x0, y0, x1, y1, ch) {
      var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (var i = 0; i <= n; i++) {
        var px = Math.round(x0 + (x1 - x0) * i / n), py = Math.round(y0 + (y1 - y0) * i / n);
        if (py >= 0 && py < 37 && px >= 0 && px < 34) c[py][px] = ch;
      }
    }
    put(upper, 4, 3);
    put(BOAT, 0, 27);
    if (paddle) {
      line(paddle[0], paddle[1], paddle[2], paddle[3], 'N'); line(paddle[0] + 1, paddle[1], paddle[2] + 1, paddle[3], 'M');
      for (var dy = -4; dy <= 4; dy++) for (var dx = -2; dx <= 1; dx++) {
        y = paddle[3] + dy; x = paddle[2] + dx;
        if (y >= 0 && y < 37 && x >= 0 && x < 34) c[y][x] = (dx === -2 || dx === 1 || Math.abs(dy) === 4) ? 'K' : 'A';
      }
    }
    return c.map(function (r) { return r.join(''); });
  }
  var PADDLE = [          // fliegt beim Kentern weg wie sonst die Hantel
    '..KK..',
    '.KAAK.',
    '.KNMK.', '.KNMK.', '.KNMK.', '.KNMK.', '.KNMK.', '.KNMK.', '.KNMK.', '.KNMK.',
    'KKKKKK',
    'KAAAAK', 'KAAAAK', 'KAAAAK', 'KAAAAK', 'KAAAAK', 'KAAAAK', 'KAAAAK',
    'KKKKKK'
  ];
  var ULLI_BOAT = {
    row1: boatFrame(withoutDumbbell(HEAD.concat(BODY)), [9, 24, 3, 33]),   // Blatt im Wasser
    row2: boatFrame(withoutDumbbell(HEAD.concat(BODY)), [9, 24, 5, 24]),   // Blatt gehoben (auch beim Sprung)
    hit: boatFrame(withoutDumbbell(HEAD_HIT.concat(BODY)), null)          // ohne Ruder, es fliegt weg
  };

  var DUMBBELL = [
    '.KKKK.',
    'KLLGGK',
    'KLGGDK',
    'KGGDDK',
    '.KKKK.',
    '..KGK.',
    '..KGK.',
    '..KGK.',
    '.KKKK.',
    'KLGGDK',
    'KGGDDK',
    '.KKKK.'
  ];

  // ---------- Hindernisse Frühling ----------
  var MOLEHILL = [
    '.....KKKKKK.....',
    '...KKNNNNNNKK...',
    '..KNNNMNNNNNNK..',
    '.KNNNNNNNMNNNNK.',
    '.KNMNNNNNNNNMNK.',
    'KNNNNNMNNNNNNNNK',
    'KNNNNNNNNNMNNNNK',
    'KMNNMNNNNNNNNMNK',
    'KKKKKKKKKKKKKKKK'
  ];
  var STUMP = (function () {
    var top = [
      '...KKKKKKKK...',
      '.KKAAAAAAAAKK.',
      'KAAANNNNNNAAAK',
      'KAANNAAAANNAAK',
      'KAAANNNNNNAAAK',
      '.KKAAAAAAAAKK.'
    ];
    var bark = ['.KMNNMNNNMNNK.', '.KNNMNNMNNNMK.', '.KNMNNNMNNMNK.'];
    var rows = top.slice();
    for (var i = 0; i < 14; i++) rows.push(bark[i % 3]);
    rows.push('KMNNMNNNMNNNMK', 'KMNMKNNMNKMNMK', 'KKKKKKKKKKKKKK');
    return rows;
  })();
  var BEE1 = [
    '......KKK...KKK.....',
    '.....KWWWK.KWWWK....',
    '.....KWWWWKWWWWK....',
    '......KWWWKWWWK.....',
    '...KKKKKKKKKKKKKK...',
    '..KKKYYYKKYYYKKYYK..',
    '.KWKKYYYKKYYYKKYYYK.',
    'KKKKKYYYKKYYYKKYYYKK',
    '.KKKKYYYKKYYYKKYYYK.',
    '..KKKYYYKKYYYKKYYK..',
    '...KKKKKKKKKKKKKK...',
    '....K..K....K..K....'
  ];
  var BEE2 = [
    '....................',
    '....................',
    '....KKKKKK.KKKKKK...',
    '...KWWWWWWKWWWWWWK..',
    '...KKKKKKKKKKKKKK...',
    '..KKKYYYKKYYYKKYYK..',
    '.KWKKYYYKKYYYKKYYYK.',
    'KKKKKYYYKKYYYKKYYYKK',
    '.KKKKYYYKKYYYKKYYYK.',
    '..KKKYYYKKYYYKKYYK..',
    '...KKKKKKKKKKKKKK...',
    '....K..K....K..K....'
  ];

  // ---------- Hindernisse Herbst ----------
  var LEAFPILE = [
    '..........KKKKKKK..........',
    '........KKfFfffYYKK........',
    '.......KFYfFffFfFFYK.......',
    '......KfFfoYfFfFoFffK......',
    '......KfofFfFfFfYFYoK......',
    '.....KYooffffFoFYoYoFK.....',
    '.....KFYfofYYffFFoooFK.....',
    '.....KYffoYffoFYoYofYK.....',
    '....KFfYffoffYYYffYYFoK....',
    '....KFoYoYffffffffYFfoK....',
    '....KFrofoofFcUoocccFrK....',
    '...KUcUorrrrFrcrFFFFrFFK...',
    '...KFFFoFoFfoFFUForFcffK...',
    '...KrFFUrrrrfFFFcfcfrUcK...',
    '..KFFofFcoFUofcUFcUfofFfK..',
    '..KooUofcFoUUUUFUFUrcUFFK..',
    '..KfcFFUfrfFcofrUcffFFFFK..',
    '..KfFrooUFrcfUcFUcFrUcUFK..',
    '.KrUcfFUcrrrcFcFFFFForUcFK.',
    '.KxrrFFrrcUUFUUUUxUcrFxXcK.',
    '.KFXrFrrrXrFxXrFUUUFrXFrXK.',
    '.KUXXUUUXrcrcXxrUcrUUrrxrK.',
    '.KXUrcXrUrccxcUxxrxFxXXFcK.',
    'KrrUrrUUFrUrcUcrXxrUFrcrUFK',
    'KrUrUrXFxcUrFUrrUFrUUUUUXrK',
    'KKKKKKKKKKKKKKKKKKKKKKKKKKK'
  ];

  // Flach, aber breit: ein kleiner Sprung reicht von der Höhe, man muss nur rechtzeitig abspringen
  var PUDDLE = [
    '....KKKKKKKKKKKKKKKKKKKKKK....',
    '..KKPPPPPPpPPPpppPPppPPPPPKK..',
    '.KPPPppPPPPPPPPPPPPPPPPPPPPPK.',
    'KPPPPPPPPPPPPPPPPPPPPPPpppPPPK',
    '.KKKPPPPPPPPPPPPPPPPPPPPPPKKK.',
    '....KKKKKKKKKKKKKKKKKKKKKK....'
  ];
  // ---------- Hindernisse Winter ----------
  var ICE = [
    '...KKKKKKKKKKKKKKKKKKKKKKKK...',
    '.KKIiiIIIIIIIIIIIIiIIIiIIIIKK.',
    'KIIIIIIIiiIIiiIIIIIIIIIIIIiIIK',
    'KIiIIIIIIIIIIIIIIIiIIIiiIIIIIK',
    '.KKKKKKKKKKKKKKKKKKKKKKKKKKKK.'
  ];

  // ---------- Hindernisse Winter (hoch, fliegend) und Weihnachten ----------
  var SNOWMAN = [
    '.......KKKKKKKK.......',
    '......KDDDDDDDDK......',
    '......KDDDDDDDLK......',
    '......KDDDDDDDDK......',
    '......KRRRRRRRRK......',
    '......KUUUUUUUUK......',
    '...KKKDDDDDDDDDDKKK...',
    '...KDDDDDDDDDDDDDDK...',
    '....KKKKKKKKKKKKKK....',
    '.....KiWWWWWWWWWWK....',
    '.....KiWKWWWWKWWWK....',
    '.....KiWWWWccccWWK....',
    '.....KiWKWWWWKWWWK....',
    '......KiWKKKKWWWK.....',
    '.....KRRRRRRRRRRRK.M..',
    'M.M.KRRRRRRRRRRRRRK.MM',
    '.MM.KURRRUUUUUUUUUKMM.',
    '..MMKURRKWWWWWWWWWKM..',
    '...MKRRRKWWWWKWWWWKM..',
    '...KKRURKWWWWWWWWWKK..',
    '...KiRRRKWWWWWWWWWWK..',
    '..KiiURRKWWWWKWWWWWK..',
    '..KiiUKUKWWWWWWWWWWWK.',
    '.KiiiWWWWWWWWWWWWWWWK.',
    '.KiiWWWWWWWWWKWWWWWWWK',
    '.KiiWWWWWWWWWWWWWWWWWK',
    '.KiiiWWWWWWWWWWWWWWWLK',
    '..KiiiWWWWWWWWWWWWWLK.',
    '...KKiiiiWWWWWWWWLKK..',
    '.....KKKKKKKKKKKKKK...'
  ];
  // Schneeball-Schwall: drei große Schneebälle, wie mit Schwung geworfen (zwei Bilder: wackeln im Flug; Wurfstriche zeichnet js/app.js)
  var SNOWBALLS1 = [
    '...........KKKKKK...........',
    '..........KWWWWWWK..........',
    '.........KWWWWWWWLK.........',
    '.........KWWWWWWWLK.........',
    '.........KWWWWWWWLK.KKKKKK..',
    '..KKKKKK.KWWWWWWLLKKWWWWWWK.',
    '.KWWWWWWKKLWWWWLLLKWWWWWWWLK',
    'KWWWWWWWLKKLLLLLLKKWWWWWWWLK',
    'KWWWWWWWLK.KKKKKK.KWWWWWWWLK',
    'KWWWWWWWLK........KWWWWWWLLK',
    'KWWWWWWLLK........KLWWWWLLLK',
    'KLWWWWLLLK.........KLLLLLLK.',
    '.KLLLLLLK...........KKKKKK..',
    '..KKKKKK....................'
  ];
  var SNOWBALLS2 = [
    '............................',
    '...........KKKKKK...........',
    '..........KWWWWWWK..........',
    '.........KWWWWWWWLK.........',
    '..KKKKKK.KWWWWWWWLK.........',
    '.KWWWWWWKKWWWWWWWLK.KKKKKK..',
    'KWWWWWWWLKWWWWWWLLKKWWWWWWK.',
    'KWWWWWWWLKLWWWWLLLKWWWWWWWLK',
    'KWWWWWWWLKKLLLLLLKKWWWWWWWLK',
    'KWWWWWWLLK.KKKKKK.KWWWWWWWLK',
    'KLWWWWLLLK........KWWWWWWLLK',
    '.KLLLLLLK.........KLWWWWLLLK',
    '..KKKKKK...........KLLLLLLK.',
    '....................KKKKKK..'
  ];
  var GIFT = [
    '..KKKK......KKKK..',
    '.KYYfYYK..KYYfYYK.',
    '..KKYYYKYYKYYYKK..',
    'KKKKKKKYYYYKKKKKKK',
    'KoRRRYYKYYKUffUUUK',
    'KoRRRYYKYYKUffUUUK',
    'KRRRRYYRRRUUffUUUK',
    'KKKKKYYKKKKKffKKKK',
    '.KRRRYYRRRUUffUUK.',
    '.KRRRYYRRRUUffUUK.',
    '.KRRRYYRRRUUffUUK.',
    '.KRRRYYRRRUUffUUK.',
    '.KRRRYYRRRUUffUUK.',
    '.KRRRYYRRRUUffUUK.',
    '.KRRRYYRRRUUffUUK.',
    '.KKKKKKKKKKKKKKKK.'
  ];
  var XMASTREE = [
    '.........K.........',
    '........KYK........',
    '......KKYYYKK......',
    '.......KYYYK.......',
    '.......KYKYK.......',
    '........KqK........',
    '.......KgqqK.......',
    '......KgqqqqK......',
    '.....KgYYqqoRK.....',
    '.....KgqqYqRRK.....',
    '....KgqqqqqqqqK....',
    '...KKvvvvvvvvvKK...',
    '.....KoRqqqYYK.....',
    '....KgRRqqYqqqK....',
    '...KgqqqYYqqqqqK...',
    '..KgqqqYqqqqqoRqK..',
    '..KgqqqqqqqqqRRqK..',
    '.KKvvvvvvvvvvvvvKK.',
    '....KoRqqqoRqqK....',
    '...KgRRqqqRRqqqK...',
    '...KgYYqqqqqqqqK...',
    '..KgqqqYYqqqqoRqK..',
    '.KgqqqqqqYYYqRRqqK.',
    '.KgqqqqqqqqqqqqqqK.',
    'KKvvvvvvvvvvvvvvvKK',
    '.......KNNNK.......',
    '.......KNNNK.......',
    '.......KKKKK.......'
  ];
  var STAR1 = [
    '.....K.....',
    '....KYK....',
    'KKKKYYYKKKK',
    '.KYYYYYYYK.',
    '..KYYYYYK..',
    '..KYYKYYK..',
    '.KYK...KYK.',
    '.KK.....KK.'
  ];
  var STAR2 = [
    '.....K.....',
    '....KwK....',
    'KKKKYwYKKKK',
    '.KYYYwYYYK.',
    '..KYYYYYK..',
    '..KYYKYYK..',
    '.KYK...KYK.',
    '.KK.....KK.'
  ];

  // Rote Christbaumkugel (fliegt an Weihnachten; rot, damit sie sich von den gelben Fenstern abhebt)
  // Christbaumkugel, geworfen (zwei Bilder: im Flug leicht hoch und runter wie die Schneebälle; Wurfstriche zeichnet js/app.js)
  var BAUBLE1 = [
    '......KK......',
    '.....K..K.....',
    '.....KKKK.....',
    '....KYYYYK....',
    '....KYfYYK....',
    '...KKKKKKKK...',
    '..KRRRRRRRRK..',
    '.KRWWRRRRRRRK.',
    'KRWWRRRRRRRRrK',
    'KRWRRRRRRRRRrK',
    'KYYYYfYYYYfYYK',
    'KRRRRRRRRRRrrK',
    'KRRRRRRRRRrrrK',
    '.KRRRRRRRrrrK.',
    '..KrrRrrrrrK..',
    '...KKKKKKKK...',
    '..............'
  ];
  var BAUBLE2 = [
    '..............',
    '......KK......',
    '.....K..K.....',
    '.....KKKK.....',
    '....KYYYYK....',
    '....KYfYYK....',
    '...KKKKKKKK...',
    '..KRRRRRRRRK..',
    '.KRWWRRRRRRRK.',
    'KRWWRRRRRRRRrK',
    'KRWRRRRRRRRRrK',
    'KYYYYfYYYYfYYK',
    'KRRRRRRRRRRrrK',
    'KRRRRRRRRRrrrK',
    '.KRRRRRRRrrrK.',
    '..KrrRrrrrrK..',
    '...KKKKKKKK...'
  ];

  // Winkende Frau vor Haus 3 (zwei Bilder: Arm oben, Arm leicht nach außen), nach ChatGPT-Vorlage nachgezeichnet
  var WAVER = [
    [
      '..KK..KKKK....',
      '.KSSK.KHHHHK..',
      '.KSSKKHHHHHHK.',
      '..KSKKHhhhhHK.',
      '..KTKKHSSSSHHK',
      '..KTKHSKSKSHHK',
      '..KTKHSSSSSHHK',
      '...KTKKSSSKHHK',
      '...KTTKWKWKTHK',
      '....KTTWTWTTTK',
      '....KTTTTTTTK.',
      '....KTTTTTTSK.',
      '....KJJJjJJKK.',
      '....KJJJjJJK..',
      '....KJJKKJJK..',
      '....KJJK.KJJK.',
      '....KJJK.KJJK.',
      '...KWWGK.KWWGK',
      '...KKKKK.KKKKK'
    ],
    [
      '......KKKK....',
      'KK...KHHHHK...',
      'KSSK.KHHHHHHK.',
      '.KSSKHHhhhhHK.',
      '..KTKKHSSSSHHK',
      '..KTKHSKSKSHHK',
      '..KTKHSSSSSHHK',
      '...KTKKSSSKHHK',
      '...KTTKWKWKTHK',
      '....KTTWTWTTTK',
      '....KTTTTTTTK.',
      '....KTTTTTTSK.',
      '....KJJJjJJKK.',
      '....KJJJjJJK..',
      '....KJJKKJJK..',
      '....KJJK.KJJK.',
      '....KJJK.KJJK.',
      '...KWWGK.KWWGK',
      '...KKKKK.KKKKK'
    ]
  ];

  // Weihnachtsversion der winkenden Frau: Rentiergeweih-Haarreif und eine dampfende Tasse Glühwein
  function waverXmas(rows, frame) {
    var W = 18, out = rows.map(function (r) { return (r + '....').slice(0, W).split(''); });
    // drei Zeilen oben für das Geweih
    // Geweih wackelt im Takt: im zweiten Bild neigen sich beide Stangen nach außen (Stangen sitzen auf dem Kopf)
    var antlers = frame === 0
      ? ['....A.A..A.A......', '....AAA..AAA......', '......A..A........']
      : ['...A.A....A.A.....', '...AAA....AAA.....', '.....A....A.......'];
    out = antlers.map(function (r) { return r.split(''); }).concat(out);
    // Tasse rechts neben der Hand, rot, oben dunkelroter Glühwein, Henkel rechts
    var mug = ['KKKK', 'KBBK', 'KRRKK', 'KRRK.', 'KKKK'];
    mug.forEach(function (m, j) { for (var k = 0; k < m.length; k++) if (m[k] !== '.') out[12 + j][13 + k] = m[k]; });
    // Dampf, wechselt zwischen den beiden Bildern
    var steam = frame === 0 ? [[11, 14], [10, 15], [9, 14]] : [[11, 15], [10, 14], [9, 15]];
    steam.forEach(function (p) { out[p[0]][p[1]] = 'L'; });
    return out.map(function (r) { return r.join(''); });
  }
  var WAVER_XMAS = [waverXmas(WAVER[0], 0), waverXmas(WAVER[1], 1)];

  // ---------- Hindernisse Frühling: Blumenkübel, gestapelte Säcke Pflanzenerde, Storch ----------
  var FLOWERPOT = [
    '...YY..R..R.....',
    '..YYYY.R.RRRR.Y.',
    '...YYq.Ra.Rqq.YY',
    '.wqqqa.qaagqq.Yq',
    'wwwqqqgqaqqggqqg',
    'wwwqqqgqaqqggqqg',
    '.qgqqqqeqegqqqq.',
    'KKKKKKKKKKKKKKKK',
    'KNANNNNANNNAANNK',
    'KDGDDDDGDDDGGDDK',
    'KDGDDDDGDDDGGDDK',
    '.KNAANNNANNNNNK.',
    '.KNAANNNANNNNNK.',
    '.KNAANNNANNNNNK.',
    '.KDGGDDDGDDDDDK.',
    '..KNNNANNNNNNK..',
    '...KKKKKKKKKK...'
  ];
  var SOILSACKS = [
    '....KKKKKKKKKKKKKKKKKK....',
    '..KKqqqqqqqqqqqqqqqqqqKK..',
    '.KqqqWWWWWqqqqqqqqqqqqqqK.',
    '.KqqqWNNNWqqqqqqqqqqqqqqK.',
    '.KqqqWNNNWqqqNNNNNNNqqqqK.',
    '.KqqqWNNNWqqqqqqqqqqqqqqK.',
    '.KqqqWWWWWqqqqqqqqqqqqqvK.',
    '.KqqqqqqqqqqqqqqqqqqqqvvK.',
    '..KKqqqqqqqqqqqqqqqqqqKK..',
    '...KKKKKKKKKKKKKKKKKK.....',
    '.KKqqqqqqqqqqqqqqqqqqKK...',
    'KqqqWWWWWqqqqqqqqqqqqqqK..',
    'KqqqWNNNWqqqqqqqqqqqqqqK..',
    'KqqqWNNNWqqqNNNNNNNqqqqK..',
    'KqqqWNNNWqqqqqqqqqqqqqqK..',
    'KqqqWWWWWqqqqqqqqqqqqqvK..',
    'KqqqqqqqqqqqqqqqqqqqqvvK..',
    '.KKqqqqqqqqqqqqqqqqqqKK...',
    '...KKKKKKKKKKKKKKKKKK.....',
    '..KKqqqqqqqqqqqqqqqqqqKK..',
    '.KqqqWWWWWqqqqqqqqqqqqqqK.',
    '.KqqqWNNNWqqqqqqqqqqqqqqK.',
    '.KqqqWNNNWqqqNNNNNNNqqqqK.',
    '.KqqqWNNNWqqqqqqqqqqqqqqK.',
    '.KqqqWWWWWqqqqqqqqqqqqqvK.',
    '.KqqqqqqqqqqqqqqqqqqqqvvK.',
    '..KKqqqqqqqqqqqqqqqqqqKK..',
    '....KKKKKKKKKKKKKKKKKK....'
  ];
  var STORK1 = [
    '.....................KKK............',
    '....................KDDK............',
    '...................KDDDK............',
    '..................KDDDDK............',
    '.................KDDDDDK............',
    '................KDDDWWWK............',
    '...............KDDWWWWWK............',
    '...KKK........KDWWWWWWWK............',
    '..KWWWK......KWWWWWWWWWWKKK.........',
    'ccKWKWWKKKKKKWWWWWWWWWWWWWWKK.......',
    '..KKWWWWWWWWWWWWWWWWWWWWWWWWWKcccccc',
    '....KKKKKKKKWWWWWWWWWWWWWWWWKK......',
    '............KKKKKKKKKKKKKKKK........',
    '....................................',
    '....................................',
    '....................................'
  ];
  var STORK2 = [
    '....................................',
    '....................................',
    '....................................',
    '....................................',
    '....................................',
    '...KKK..............................',
    '..KWWWK.....KKKKKKKKKKKKKKK.........',
    'ccKWKWWKKKKKKWWWWWWWWWWWWWWKK.......',
    '..KKWWWWWWWWWWWWWWWWWWWWWWWWWKcccccc',
    '....KKKKKKKKWWWWWWWWWWWWWWWWKK......',
    '............KDWWWWWWWWWKKKK.........',
    '.............KDDWWWWWWK.............',
    '..............KDDDWWWK..............',
    '...............KDDDDDK..............',
    '................KDDDDK..............',
    '.................KKKK...............'
  ];

  // ---------- Hindernisse Ostern, Sommer, Herbst (Krähe), Halloween ----------
  var EGG = [
    '.....KKKK.....',
    '....KWpppK....',
    '...KWpppppK...',
    '..KWpppppppK..',
    '..KRRRRRRRRK..',
    '.KYYqYYqYYqYK.',
    '.KYqYYqYYqYYK.',
    '.KYYYYYYYYYYK.',
    '.KRRRRRRRRRRK.',
    'KppppppppppppK',
    'KpWppppppWpppK',
    'KppppppppppppK',
    'KppppWppppppWK',
    '.KppppppppppK.',
    '.KpppppWpppK..',
    '..KppppppppK..',
    '...KKKKKKKK...'
  ];
  var BASKET = [
    '......KKKKKK......',
    '....KKAAAAAAKK....',
    '...KAAKKKKKKAAK...',
    '..KAK......KAK....',
    '..KAK......KAK....',
    '..KAK.KKKK.KAK....',
    '..KAKKppppK.KAK...',
    '...KKpppppKYYKK...',
    '.KKKKKpppKYYYYKK..',
    '.KqqqqKKKRRYYYKqK.',
    'KqqqqqqqKRRRRKqqqK',
    'KKKKKKKKKKKKKKKKKK',
    'KANANANANANANANANK',
    'KNANANANANANANANAK',
    'KMMMMMMMMMMMMMMMMK',
    'KANANANANANANANANK',
    'KNANANANANANANANAK',
    'KMMMMMMMMMMMMMMMMK',
    'KANANANANANANANANK',
    'KNANANANANANANANAK',
    '.KMMMMMMMMMMMMMMK.',
    '..KKKKKKKKKKKKKK..'
  ];
  var BFLY1 = [
    '.KKKK..........KKKK.',
    'KYYYYK..K..K..KYYYYK',
    'KYRRYYK.K..K.KYYRRYK',
    'KYRRYYYKKKKKKYYYRRYK',
    'KYYYYYYKKKKKKYYYYYYK',
    '.KYYYYYYKKKKYYYYYYK.',
    '..KKYYYYKKKKYYYYKK..',
    '...KYRYKKKKKKYRYK...',
    '...KYYYKKKKKKYYYK...',
    '....KKKK.KK.KKKK....',
    '.........KK.........',
    '........K..K........',
    '....................'
  ];
  var BFLY2 = [
    '....................',
    '....................',
    '........K..K........',
    '.........KK.........',
    '......KKKKKKKK......',
    '.....KYYYKKYYYK.....',
    '....KYRRYKKYRRYK....',
    '....KYYYYKKYYYYK....',
    '.....KYYYKKYYYK.....',
    '.....KYRYKKYRYK.....',
    '......KKKKKKKK......',
    '.........KK.........',
    '........K..K........'
  ];
  var BALL = [
    '...KKKKKK...',
    '..KRRWWPPK..',
    '.KRRRWWPPPK.',
    'KRRRRWWPPPPK',
    'KRRRRWWPPPPK',
    'KYYYYWWWWWWK',
    'KYYYYYWWWWWK',
    'KYYYYYWWWWWK',
    '.KYYYYWWWWK.',
    '..KYYYWWWK..',
    '...KKKKKK...'
  ];
  var UMBRELLA = [
    '........KK........',
    '......KKRRKK......',
    '....KKRRWWRRKK....',
    '..KKRRWWRRWWRRKK..',
    '.KRRWWRRWWRRWWRRK.',
    'KRRWWRRWWRRWWRRWWK',
    'KKKKKKKKKKKKKKKKKK',
    '........KK........',
    '........KK........',
    '........KK........',
    '........KK........',
    '........KK........',
    '........KK........',
    '........KK........',
    '........KK........',
    '........KK........',
    '........KK........',
    '....KKKKKKKKKK....',
    '...KAAAAAAAAAAK...',
    '..KAAAAAAAAAAAAK..',
    '..KAANAANAANAAAK..',
    '..KKKKKKKKKKKKKK..'
  ];
  var CROW1 = [
    '..........KKKK........',
    '.........KDDDK........',
    '........KDDDK.........',
    '.......KDDDK..........',
    '......KDDDKK..........',
    '..KKKKDDDKKKK.........',
    '.KKKKKKKKKKKKKKK......',
    'cKWKKKKKKKKKKKKKKKK...',
    'ccKKKKKKKKKKKKKKKKKKKK',
    '..KKKKKKKKKKKKKKKKKKK.',
    '.....KKKKKKKKKKKK.KKK.',
    '........KKKKK.........',
    '......................'
  ];
  var CROW2 = [
    '......................',
    '......................',
    '......................',
    '......................',
    '......................',
    '..KKKKKKKKKKK.........',
    '.KKKKKKKKKKKKKKK......',
    'cKWKKKKKKKKKKKKKKKK...',
    'ccKKKKKKKKKKKKKKKKKKKK',
    '..KKKKKDDDKKKKKKKKKKK.',
    '.......KDDDK.....KKK..',
    '........KDDDK.........',
    '.........KKKK.........'
  ];
  var PUMPKIN = [
    '.........KKKK......',
    '........KgvKK......',
    '..KKKKKKKgvKKKKKK..',
    '.KFccBcccccccBccFK.',
    '.KFccBcccccccBccFK.',
    'KFcYYcccccccccYYcFK',
    'KcYYYYcccccccYYYYcK',
    'KcYYYYcccccccYYYYcK',
    'KFcccccccYccccccFFK',
    'KcYcccccccccccccYcK',
    'KcYcccccccccccccYcK',
    'KFcYYYccYYYccYYYcFK',
    'KFcccYYYYcYYYYcccFK',
    '.KFFFBcccccccBFFFK.',
    '.KFFFBcccccccBFFFK.',
    '..KKKKKKKKKKKKKKK..'
  ];
  var GRAVE = [
    '....KKKKKK....',
    '..KKLLLLLLKK..',
    '.KLLLLLLLLLGK.',
    'KLLLLLLLLLLLGK',
    'KLDDLLDLDDLLGK',
    'KLDLDLDLDLDLGK',
    'KLDDLLDLDDLLGK',
    'KLDLDLDLDLLLGK',
    'KLDLDLDLDLLLGK',
    'KLLLLLLLLLLLGK',
    'KLLLLLLLLLLLGK',
    'KLLLLLLLLLLLGK',
    'KLLLLLLLLLLLGK',
    'KLLLLLLLLLLLGK',
    'KLLLLLLLLLLLGK',
    'KLLLLLLLLLLLGK',
    'KLLLLLLLLLLLGK',
    'KLLLLLLLLLLLGK',
    'KLLLLLLLLLLLGK',
    'KGGGGGGGGGGGGK',
    'KKKKKKKKKKKKKK'
  ];
  // Fledermaus: Flügelhaut hellgrau, sonst verschwindet sie vor dem dunklen Halloween-Rasen
  var BAT1 = [
    'KK......................KK',
    'KGK....................KGK',
    'KGGK.......K..K.......KGGK',
    'KGGGK.....KKKKKK.....KGGGK',
    'KGGGGK...KKRKKRKK...KGGGGK',
    'KGGGGGK.KKKKKKKKKK.KGGGGGK',
    'KGGGGGGKKKKKKKKKKKKGGGGGGK',
    '.KGGGGGGKKKKKKKKKKGGGGGGK.',
    '..KGGGGGGKKKKKKKKGGGGGGK..',
    '...KGGGGGKKKKKKKKGGGGGK...',
    '....KKGGGGKKKKKKGGGGKK....',
    '......KKGK.KKKK.KGKK......',
    '........KK..KK..KK........',
    '..........................'
  ];
  var BAT2 = [
    '..........................',
    '...........K..K...........',
    '..........KKKKKK..........',
    '.........KKRKKRKK.........',
    '....KKKKKKKKKKKKKKKKKK....',
    '...KGGGGGKKKKKKKKGGGGGK...',
    '..KGGGGGGKKKKKKKKGGGGGGK..',
    '.KGGGGGGK.KKKKKK.KGGGGGGK.',
    'KGGGGGGK...KKKK...KGGGGGGK',
    'KGGGGGK.....KK.....KGGGGGK',
    'KGGGGK..............KGGGGK',
    'KGGGK................KGGGK',
    'KGGK..................KGGK',
    'KK......................KK'
  ];

  var GHOST = [
    '..........KKKKKK..........',
    '........KKWWWWWWKK........',
    '.......KWWWWWWWWWWK.......',
    '......KWWWWWWWWWWWK.......',
    '......KWKKWWKKWWWWiK......',
    '......KWKKWWKKWWWWiK......',
    '..KK..KWKKWWKKWWWWiK.KKK..',
    '.KWWK.KWWWWWWWWWWWiKKWWWK.',
    'KWWWWWWWWWWKWWWWWWiWWWWWWK',
    'KWWWWWWWWWWKWWWWWWiWWWWWWK',
    'KWiWWWWWWWWKWWWWWWiWWWiiWK',
    'KKKiiWWWWWWWWWWWWWWWWiiiKK',
    '...KWiWWWWWWWWWWWWWWiiiK..',
    '....KiiWWWWWWWWWWWWWiiKK..',
    '.....KiWWWWWWWWWWWWWiiK...',
    '.....KiWWWWWWWWWWWWWiiK...',
    '......KiWWWWWiWWWWWiiK....',
    '......KKiWWWWiiWWWWWiK....',
    '........KiWWWWiiWWWWiKK...',
    '........KiWWWWiiWWWWiKK...',
    '........KiiWWWWiiWWWWiiK..',
    '........KiWiiWWWiiWWWWiiK.',
    '........KiWiiWWWiiWWWWiiK.',
    '........KKiWWiiWWiiiWWWiK.',
    '..........KWWiiiWWiiiKKKK.',
    '..........KKiiKKiWiiKK....',
    '...........KKK..KiiiK.....',
    '.................KKK......'
  ];
  var SANTA = [
    '....KK...',
    '...KRRK..',
    '..KRRRRKW',
    '.KWWWWWKW',
    '.KSSSSSK.',
    '.KSKSKSK.',
    'KWWWWWWWK',
    'KRWWWWWRK',
    'KRRWWWRRK',
    'KRRKYKRRK',
    '.KRRRRRK.',
    '.KKKKKKK.',
    '.KKK.KKK.'
  ];
  var VAMPIRE = [
    '..KKKKK..',
    '.KKKKKKK.',
    '.KKSSSKK.',
    '.KSKSKSK.',
    '.KSSSSSK.',
    'KRKSWSKRK',
    'KRRKKKRRK',
    'KRKKWKKRK',
    'KRKKKKKRK',
    'KRKKKKKRK',
    'KKKKKKKKK',
    '.KKK.KKK.',
    '.KK...KK.'
  ];

  // Grill (Sommer, hoch): Kugelgrill auf Beinen, Würstchen auf dem Rost; der Rauch wird im Spiel darüber gezeichnet
  var GRILL = [
    '........KKKK........',
    '.......KGGGGK.......',
    '....KKKKKKKKKKKK....',
    '...KDDDDDDDDDDDDK...',
    '..KDDLDDDDDDDDDDDK..',
    '.KDDLDDDDDDDDDDDDDK.',
    '.KDLDDDDDDDDDDDDDDK.',
    'KDDLDDDDDDDDDDDDDDDK',
    'KKKKKKKKKKKKKKKKKKKK',
    'KcBcBcBcBcBcBcBcBcBK',
    'KRRRRRRRRRRRRRRRRRRK',
    '.KDDDDDDDDDDDDDDDDK.',
    '.KDDDDDDDDDDDDDDDDK.',
    '..KDDDDDDDDDDDDDDK..',
    '...KKKKKKKKKKKKKK...',
    '......KK....KK......',
    '.....KGK....KGK.....',
    '.....KGK....KGK.....',
    '....KGK......KGK....',
    '....KGK......KGK....',
    '...KGKKKKKKKKKKGK...',
    '...KGK........KGK...',
    '..KGK..........KGK..',
    '..KGK..........KGK..',
    '.KGK............KGK.',
    '.KGK............KGK.',
    'KKKK............KKKK',
    'KK................KK'
  ];

  // Osterhase (Ostern, hoch): nach der Vorlage des Nutzers, sitzend, lange Ohren mit rosa Innenseite, gespiegelt (schaut Ulli entgegen), ohne Mund-Strich
  var BUNNY = [
    '......KKK..KKK.......',
    '.....KWWK.KWWLK......',
    '....KWWWLKWeeWK......',
    '....KWWLKWWeeWK......',
    '....KWWLKWeeEWK......',
    '....KWLKWWeEWK.......',
    '....KLLKWeeEWK.......',
    '....KKLKWeEWLK.......',
    '...KKKKKWEWLK........',
    '..KWWWWWWLLK.........',
    '.KWKWWWKWLK..........',
    '.KWKWWWKWWLK.........',
    'KWWWWWWWWWWK.........',
    'KeeWWWWWWLWK.........',
    '.KWWWWWWLLKKKKK......',
    '..KLWWLLLKWWWLLK.....',
    '...KKLLWWWWWWWLLK....',
    '....KWWWWWWLWWWLLK...',
    '....KWWWWWLWWWWWLKK..',
    '....KLWWWWLWWWWWWKWK.',
    '....KLWWWLKWWWWWWKWK.',
    '....KLKWWLKLWWWLLLWWK',
    '...KWLKWWLKKLWWWLKLWK',
    '...KLKWWLKWWWLWWLKLK.',
    '....KKWLKKWLLLLLKKK..',
    '......KK..KKKKKK.....'
  ];

  // Gießkanne (Sommer, niedrig): grün, mit Brause, schaut Ulli entgegen
  var CAN = [
    '.........KKKKKKKKK....',
    '........KlggggggggK...',
    '.KK.....KgKKKKKKKggK..',
    'KlgK...KKKKKKKKKKKgK..',
    'KglKK..KlgggggggggKgK.',
    '.KKggK.KlggggggggqKgK.',
    '...KggKKlggggggggqKKgK',
    '....KgglgggggggggqqKgK',
    '....KgglgggggggggqqKgK',
    '.....KKlggggggggqqqKK.',
    '.......KlgggggggqqqK..',
    '.......KlggggggggqqK..',
    '.......KlggggggggqqK..',
    '.......KvvvvvvvvvvvK..',
    '.......KvvvvvvvvvvvK..',
    '........KKKKKKKKKKK...'
  ];


  // ---------- Hochwasser-Hindernisse ----------
  // Treibender Baumstamm (niedrig), Schnittfläche rechts
  var DRIFTLOG = [
    '......KK............',
    '.....KNNK...........',
    '.....KNNK...........',
    '.KMNNNNMNNMNNNNKAAK.',
    'KNNMNNNNNNNMNNNKAwAK',
    'KMNNNNMNNMNNNMNKAAAK',
    '.KMMMMMMMMMMMMMMKAK.',
    '..KKKKKKKKKKKKKKKK..'
  ];
  // Betzi im rot-weißen Schwimmring (hoch), winkt, schaukelt auf einer kleinen Welle; 1,5-fach vergrößert
  var BETZI_RING = [
    '.......KK....KKKKK........',
    '......KKKK..KKKKKK........',
    '......KSSK..KKKHHHHHK.....',
    '.....KSSSKKKKHHHHHHHHK....',
    '......KSSKKKHHHHHHHHHKK...',
    '......KSSKKKHHHhhhhHHKK...',
    '......KKTKKKHHSSSSSSHHKK..',
    '......KKTKKKHhhShhSSHHHK..',
    '......KKTKKKHSKSSKSSHHHK..',
    '......KKTKKHSSSSSSSSHHHK..',
    '.......KTTKKSSKRRKSSHHHK..',
    '.......KKTTKKSSSSSSKHHHK..',
    '........KTTTKKWKKWKKTHHK..',
    '.........KTTTKWKKWKTTTHK..',
    '.........KTTTTWTTWTTTTTK..',
    '.........KKTTTTTTTTTTTKK..',
    '..KKKKKKKKKKKKKKKKKKSSSK..',
    '.KRRWWWWRRRRWWWWRRRKSSSKK.',
    'KRRWWWWRRRRWWWWRRRRWWWWRRK',
    'KRRWWWWRRRRWWWWRRRRWWWWRRK',
    'KRRWWWWRRRRWWWWRRRRWWWWRRK',
    'KUULLLLUUUULLLLUUUULLLLUUK',
    '.KUULLLLUUUULLLLUUUULLLLK.',
    '..KKKKKKKKKKKKKKKKKKKKKK..',
    '....pp...........pp.......',
    '..pppPpp..pppp..ppPppp....',
    'PPPPPPPPPPPPPPPPPPPPPPPPPP'
  ];
  // Stockente (fliegend, 20 × 13), schaut nach links, Flügel oben; heller Körper, grüner Kopf, blaues Flügelfeld: hebt sich vom dunklen Wasser ab, über dem sie fliegt
  var DUCK1 = [
    '...........KKK......',
    '..........KWWJK.....',
    '.........KLLJJK.....',
    '........KLLGGK......',
    '..KKK..KLLGGK.......',
    '.KgqqK.KLGGK........',
    'cKqqqKKLGGKKKKKK....',
    'ccKqqWWNNLLLLLLLKK..',
    '..KKKWNNNLLLLLLLLGK.',
    '.....KNNNLLLLLLLKK..',
    '......KKKKKKKKKKK...',
    '...........KccK.....',
    '....................'
  ];
  // Flügel unten
  var DUCK2 = [
    '....................',
    '....................',
    '....................',
    '....................',
    '..KKK...............',
    '.KgqqK..............',
    'cKqqqK.KKKKKKKKK....',
    'ccKqqWWNNLLLLLLLKK..',
    '..KKKWNNNLGGLLLLLGK.',
    '.....KNNKLLGGKKKKK..',
    '........KLLJJK......',
    '.........KWWJK......',
    '..........KKK.......'
  ];

  // ---------- Hochwasser-Schmuck (keine Hindernisse) ----------
  var SWAN = [            // schwimmender Schwan an der Häuserkante, schaut nach links
    '..KKK.............',
    '.KKWWK............',
    'KccKWK............',
    '.KK.KWK...........',
    '....KWK...........',
    '....KWK...........',
    '....KWK....KKKK...',
    '....KWWK.KKWWWWKK.',
    '.....KWWKWWWWLWWWK',
    '.....KWWWWWWLWWWWK',
    '......KLLWWWWWWWLK',
    '.......KKKKKKKKKK.'
  ];
  var CRATE = [           // Holzkiste
    'KKKKKKKKKKKK',
    'KAAAAAAAAAAK',
    'KNNNNNNNNNNK',
    'KAANAAAANAAK',
    'KAANAAAANAAK',
    'KNNNNNNNNNNK',
    'KAAAAAAAAAAK',
    'KKKKKKKKKKKK'
  ];
  var WELLY = [           // grüner Gummistiefel
    '.KKKKK....',
    '.KqqqK....',
    '.KqqqK....',
    '.KqqqK....',
    '.KqqqK....',
    '.KqqqKKKK.',
    '.KqqqqqqqK',
    'KvvvvvvvvK',
    'KKKKKKKKKK'
  ];
  var BALL = [            // rot-weißer Ball
    '..KKK..',
    '.KRRWK.',
    'KRRWWRK',
    'KWWRRRK',
    'KWRRRWK',
    '.KRWWK.',
    '..KKK..'
  ];

  // ---------- Der kleine Ulli (Geburtstag: Ulli mit 10 Jahren) ----------
  // 24 breit, 33 hoch (Sprung 30): Kopf mit Wuschelhaaren, Pulli, kurze helle Hose, braune Schuhe; hält nichts in der Hand
  var KID_HEAD = [
    '..........K.K...........',
    '.......KK.KHK.KK........',
    '......KhhKhhhKhhK.......',
    '.....KhhHhhhHhhHhK......',
    '....KhhhhHhhhhhHhhK.....',
    '....KhhHhhhhhhhhhhK.....',
    '...KhhhhSSSSShhSSSK.....',
    '...KhhhSSSShhSShhSSK....',
    '...KhhSSSSSSSKSSSKSK....',
    '....KhSSSSSSSKSSSKSK....',
    '....KOSBBSSSSSSSSSSK....',
    '....KOSBBSSSSSKKKKSK....',
    '.....KOSSSSSSKRRRKK.....',
    '......KKOSSSSSSKKSK.....',
    '........KKKKKKKKKK......'
  ];
  // weinend: Augen zugekniffen, Tränen, offener Mund
  var KID_CRY = [
    '..........K.K...........',
    '.......KK.KHK.KK........',
    '......KhhKhhhKhhK.......',
    '.....KhhHhhhHhhHhK......',
    '....KhhhhHhhhhhHhhK.....',
    '....KhhHhhhhhhhhhhK.....',
    '...KhhhhSSSSShhSSSK.....',
    '...KhhhSSSShShhhhhSK....',
    '...KhhSSSSSSSSSSSSSK....',
    '....KhSSSSSSKKKSKKKK....',
    '....KOSBBSSSSpSSSSpK....',
    '....KOSBBSSSSKKKKKSK....',
    '.....KOSSSSSKRRRRKK.....',
    '......KKOSSSSKKKKSK.....',
    '........KKKKKKKKKK......'
  ];
  var KID_BODY = [
    '.......KxxxxxxxxxK......',
    '.....KKxXxxxxxxxxxK.KKK.',
    '....KxxxXxxxxxxxxxxKSSSK',
    '...KxxxxXxxxxxxxxxxKSBSK',
    '..KxxxKxXxxxxxxxxxKKSSSK',
    '..KSSKKxxXxxxxxxxxK.KKK.',
    '..KSSSKxxxXxxxxxxxK.....',
    '...KKK.KXXXXXXXXXK......',
    '.......KbbbbbbbbbK......'
  ];
  // Beine: Schritt, nah beieinander, im Sprung angezogen
  var KID_LEGS1 = [
    '......KbbbbbbbbbbK......',
    '.....KbbbbdKKbbbbbK.....',
    '....KbbbbdK..KbbbbbK....',
    '...KbbbbdK....KbbbbbK...',
    '..KbbbbK.......KbbbbK...',
    '.KmmmmK.........KbbbK...',
    'KmmmmmK.........KmmmmK..',
    '.KKKKK.........KmmmmmmK.',
    '................KKKKKKK.'
  ];
  var KID_LEGS2 = [
    '.......KbbbbbbbbbK......',
    '.......KbbbbdbbbbK......',
    '........KbbbdbbbK.......',
    '........KbbbKbbbK.......',
    '........KbbbKbbbK.......',
    '........KbbbKbbbK.......',
    '.......KmmmmKmmmmK......',
    '.......KmmmmmKmmmmmK....',
    '........KKKKKKKKKKKK....'
  ];
  var KID_LEGSJ = [
    '......KbbbbbbbbbbK......',
    '.....KbbbbdKbbbbbbK.....',
    '....KbbbbdK.KbbbbbbK....',
    '...KmmmmK....KbbbbK.....',
    '...KmmmmK....KmmmmmK....',
    '....KKKK.....KKKKKK.....'
  ];
  // nach vorn hingefallen: liegt auf dem Bauch, Kopf hoch, weint (33 × 24)
  var KID_LIE = [
    '..K..............................',
    '.KmK.............................',
    '.KmmK......KKK...................',
    '.KmmbK....KSSxK..................',
    '.KmmbbK...KSSxxK.................',
    '.KmmbbbK..KSKxxxK................',
    '..KKbbbbK..KKKxxK......K.K.......',
    '....KbbbbKKxxxxxxK..KK.KHK.KK....',
    '.....dbbbbXxxXXXXx.KhhKhhhKhhK...',
    '.....KdbbbXxXxxxxxKhhHhhhHhhHhK..',
    '......KdbbXXxxxxxKhhhhHhhhhhHhhK.',
    '.......KbbXxxxxxxKhhHhhhhhhhhhhK.',
    '.......KbbXxxxxxKhhhhSSSSShhSSSK.',
    '......KbbbXxxxxxKhhhSSSShShhhhhSK',
    '.....KbbbbXxxxxxKhhSSSSSSSSSSSSSK',
    '.K..KbbbbbXxxxxxxKhSSSSSSKKKSKKKK',
    'KmKKbbbbbbXxxxxxxKOSBBSSSSpSSSSpK',
    'KmmbbbbbKKKxxxxxxKOSBBSSSSKKKKKSK',
    'KmmbbbbK...KKKxxK.KOSSSSSKRRRRKK.',
    'KmmbbbK......KKK...KKOSSSSKKKKSK.',
    'KmmKKK......KSSSK....KKKKKKKKKK..',
    'KmK.........KSBSK................',
    'KK..........KSSSK................',
    '.............KKK.................'
  ];
  var KID = { run1: KID_HEAD.concat(KID_BODY, KID_LEGS1), run2: KID_HEAD.concat(KID_BODY, KID_LEGS2), jump: KID_HEAD.concat(KID_BODY, KID_LEGSJ),
    hit: KID_CRY.concat(KID_BODY, KID_LEGS2), lie: KID_LIE };

  // ---------- Geburtstag (Lindenstraße, 60er Jahre) ----------
  // Hahn (niedrig, 20 × 19): schaut nach links zu Ulli, roter Kamm, gelber Schnabel und Füße, dunkler Schwanz
  var HAHN = [
    '...K.KKK............',
    '..KRKRRRK...........',
    '..KRRRRRRK..........',
    '.KKWWWWWWK......KK..',
    'YYKWKWWWWK.....KktK.',
    '.YYRWWWWWK....KtkttK',
    '..KRRWWWWwwK..KtktkK',
    '..KRRWWWWwwK..KtktkK',
    '..KRKWWWWwwK.KtkttK.',
    '...KKWWWwwwKKKtkkK..',
    '....KwcccFFFFKktK...',
    '...KcFFFFFFFFxKkK...',
    '...KFFcccFFFxxXK....',
    '...KFFFFFFxxxXK.....',
    '....KxxxxxXXXK......',
    '.....KKKKKKKK.......',
    '.......Y...Y........',
    '.......Y...Y........',
    '.....YYYY.YYYY......'
  ];
  // Milchkanne aus Blech (hoch, 25 × 28): breiter Bauch, kurzer Hals, flacher Deckel, Henkelringe an der Schulter
  var MILCHKANNE = [
    '...........KKK...........',
    '.......KKKKKKKKKKK.......',
    '.......KLWWLLLLGDK.......',
    '.......KKKKKKKKKKK.......',
    '........KLWWLLGDK........',
    '........KLWWLLGDK........',
    '........KGGGGGGDK........',
    '.......KLWWLLLLGDK.......',
    '.....KKWWLLLLLLLLGKK.....',
    '.KK.KLWWLLLLLLLLLLGDK.KK.',
    'KNNKLWWLLLLLLLLLLLLGDKNNK',
    'KN.KLWWLLLLLLLLLLLLGDK.NK',
    'KN.KGGGGGGGGGGGGGGGGDK.NK',
    'KNNKLWWLLLLLLLLLLLLGDKNNK',
    '.KKKLWWLLLLLLLLLLLLGDKKK.',
    '...KLWWLLLLLLLLLLLLGDK...',
    '...KLWWLLLLLLLLLLLLGDK...',
    '...KLWWLLLLLLLLLLLLGDK...',
    '...KLWWLLLLLLLLLLLLGDK...',
    '...KLWWLLLLLLLLLLLLGDK...',
    '...KLWWLLLLLLLLLLLLGDK...',
    '...KLWWLLLLLLLLLLLLGDK...',
    '...KLWWLLLLLLLLLLLLGDK...',
    '...KLWWLLLLLLLLLLLLGDK...',
    '...KGGGGGGGGGGGGGGGGDK...',
    '...KLWWLLLLLLLLLLLLGDK...',
    '...KLWWLLLLLLLLLLLLGDK...',
    '....KDDDDDDDDDDDDDDDK....'
  ];
  // drei Schwalben (fliegend, 41 × 17), zwei Bilder mit wechselndem Flügelschlag
  var SWALLOWS1 = [
    '.........................................',
    '.........................................',
    '.........................................',
    '.........................................',
    '.............KKKKKKKKKKKK..KK............',
    '............KRWWnnnnnnnnnKKK.............',
    '......KKK....KWWWnnKKKK...KK.............',
    '.....KnnK.....KKKKnnK.........KKK........',
    '....KnnK..........KnnK.......KnnK........',
    '...KnnK............KKK......KnnK.........',
    '.KKKKKKKKKKKK..KK..........KnnK..........',
    'KRWWnnnnnnnnnKKK.........KKKKKKKKKKKK..KK',
    '.KWWWWWKKKK...KK........KRWWnnnnnnnnnKKK.',
    '..KKKKK..................KWWWWWKKKK...KK.',
    '..........................KKKKK..........',
    '.........................................',
    '.........................................'
  ];
  // zweites Bild: jede Schwalbe mit dem anderen Flügel
  var SWALLOWS2 = [
    '..................KKK....................',
    '.................KnnK....................',
    '................KnnK.....................',
    '...............KnnK......................',
    '.............KKKKKKKKKKKK..KK............',
    '............KRWWnnnnnnnnnKKK.............',
    '.............KWWWWWKKKK...KK.............',
    '..............KKKKK......................',
    '.........................................',
    '.........................................',
    '.KKKKKKKKKKKK..KK........................',
    'KRWWnnnnnnnnnKKK.........KKKKKKKKKKKK..KK',
    '.KWWWnnKKKK...KK........KRWWnnnnnnnnnKKK.',
    '..KKKKnnK................KWWWnnKKKK...KK.',
    '......KnnK................KKKKnnK........',
    '.......KKK....................KnnK.......',
    '...............................KKK.......'
  ];

  var api = {
    PALETTE: PALETTE,
    KID: KID,
    ULLI: ULLI,
    ULLI_XMAS: ULLI_XMAS,
    DUMBBELL: DUMBBELL,
    ULLI_BOAT: ULLI_BOAT, PADDLE: PADDLE,
    SWAN: SWAN, DRIFT: [CRATE, WELLY, BALL],
    BOAT_KEEL: BOAT.slice().reverse(),           // gekentert: Kiel nach oben
    HEAD_SWIM: HEAD_HIT.slice(0, 15),            // nur der Kopf schaut aus dem Wasser
    WAVER: WAVER,
    SANTA: SANTA, VAMPIRE: VAMPIRE,
    WAVER_XMAS: WAVER_XMAS,
    // Grundsatz für alle Welten; einzelne Welten ersetzen einzelne Hindernisse
    OBSTACLES: {
      low: [MOLEHILL],
      high: [STUMP],
      fly: [BEE1, BEE2]
    },
    WORLD_OBSTACLES: {
      fruehling: { low: [FLOWERPOT], high: [SOILSACKS], fly: [STORK1, STORK2] },
      herbst: { low: [PUDDLE], high: [LEAFPILE], fly: [CROW1, CROW2] },
      ostern: { low: [EGG], high: [BUNNY], fly: [BFLY1, BFLY2] },
      sommer: { low: [CAN], high: [GRILL] },
      halloween: { low: [PUMPKIN], high: [GHOST], fly: [BAT1, BAT2] },
      winter: { low: [ICE], high: [SNOWMAN], fly: [SNOWBALLS1, SNOWBALLS2] },
      weihnachten: { low: [GIFT], high: [XMASTREE], fly: [BAUBLE1, BAUBLE2] },
      hochwasser: { low: [DRIFTLOG], high: [BETZI_RING], fly: [DUCK1, DUCK2] },
      geburtstag: { low: [HAHN], high: [MILCHKANNE], fly: [SWALLOWS1, SWALLOWS2] }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.UlliSprites = api;
})(this);
