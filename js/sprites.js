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
    v: '#1e6a2e'  // Gießkanne dunkel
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
    '....KK..KK....',
    '...KWWKKWWK...',
    '...KWWKKWWK...',
    '.KKKKKKKKKKK..',
    'KKWKYYKYYKYYK.',
    'KKKKYYKYYKYYKK',
    'KKKKYYKYYKYYK.',
    '.KKKKKKKKKKK..'
  ];
  var BEE2 = [
    '..............',
    '..............',
    '..KKKKKKKKK...',
    '.KKWWKKKWWKK..',
    'KKWKYYKYYKYYK.',
    'KKKKYYKYYKYYKK',
    'KKKKYYKYYKYYK.',
    '.KKKKKKKKKKK..'
  ];

  // ---------- Hindernisse Herbst ----------
  var LEAFPILE = [
    '.........KKKK.........',
    '........KFFfFK........',
    '.......KrfrfFfK.......',
    '......KFffFFrffK......',
    '......KFFfFFFFfK......',
    '.....KfFFffFfffrK.....',
    '.....KFFFrFFFrFFK.....',
    '....KfFFFFfFFfrfFK....',
    '....KrrffFFFFffffK....',
    '...KFrFFFrFfFFffffK...',
    '...KFrffFFfFFFFfFfK...',
    '..KFrrFrFFFFfFrrrrfK..',
    '..KfFffFrFFFfFrfFFfK..',
    '..KFFFFFFFffFFFFFfFK..',
    '.KFFrfFffFFFFFrFFfFFK.',
    '.KfFFFfFFFfFFrFFfFFfK.',
    '.KrFFFfrfFffFffFfFFfK.',
    'KFfrfFFrFrffrrfrFFFFfK',
    'KffFfFFfFfFFfffFfffFrK',
    'KKKKKKKKKKKKKKKKKKKKKK'
  ];

  // Flach, aber breit: ein kleiner Sprung reicht von der Höhe, man muss nur rechtzeitig abspringen
  var PUDDLE = [
    '....KKKKKKKKKKKKKK....',
    '..KKPPPPPPpppPPPPPKK..',
    '.KPPPppPPPPPPPPPPPPPK.',
    'KPPPPPPPPPPPPPPpppPPPK',
    '.KKKPPPPPPPPPPPPPPKKK.',
    '....KKKKKKKKKKKKKK....'
  ];
  // ---------- Hindernisse Winter ----------
  var ICE = [
    '...KKKKKKKKKKKKKKKK...',
    '.KKIiiIIIIIIIIiIIIIKK.',
    'KIIIIIIIiiIIIIIIIIiIIK',
    'KIiIIIIIIIIIIIiiIIIIIK',
    '.KKKKKKKKKKKKKKKKKKKK.'
  ];

  // ---------- Hindernisse Winter (hoch, fliegend) und Weihnachten ----------
  var SNOWMAN = [
    '.....KKKKKK.....',
    '....KDDDDDDK....',
    '....KDDDDDDK....',
    '...KKKKKKKKKK...',
    '....KWWWWWWK....',
    '...KWWKWWKWWK...',
    '...KWWWWWWWWK...',
    '...KWWWccWWWK...',
    '....KWWWWWWK....',
    '...KRRRRRRRRK...',
    '..KWWWRRWWWWWK..',
    '.KWWWWWRWWWWWWK.',
    '.KWWWWWWKWWWWWK.',
    'KWWWWWWWWWWWWWWK',
    'KWWWWWWWKWWWWWWK',
    '.KWWWWWWWWWWWWK.',
    '..KWWWWWWWWWWK..',
    '.KWWWWWWWWWWWWK.',
    'KWWWWWWWKWWWWWWK',
    'KWWWWWWWWWWWWWWK',
    'KWWWWWWWKWWWWWWK',
    'KWWWWWWWWWWWWWWK',
    '.KWWWWWWWWWWWWK.',
    '..KKKKKKKKKKKK..'
  ];
  var SNOWBALL = [
    '..KKKK..',
    '.KWWWWK.',
    'KWWWWLWK',
    'KWWWWWLK',
    'KWWWWWLK',
    'KWWWLLLK',
    '.KLLLLK.',
    '..KKKK..'
  ];
  var GIFT = [
    '.....KK.KK....',
    '....KYYKYYK...',
    '.....KKYKK....',
    'KKKKKKKYKKKKKK',
    'KRRRRRKYKRRRRK',
    'KKKKKKKYKKKKKK',
    '.KRRRRKYKRRRK.',
    '.KRRRRKYKRRRK.',
    '.KRRRRKYKRRRK.',
    '.KRRRRKYKRRRK.',
    '.KKKKKKKKKKKK.'
  ];
  var XMASTREE = [
    '.......KK.......',
    '......KYYK......',
    '.......KK.......',
    '......KqqK......',
    '.....KqqqqK.....',
    '....KqqRqqqK....',
    '.....KqqqqK.....',
    '....KqqqqqqK....',
    '...KqqqqqYqqK...',
    '..KqqqqqqqqqqK..',
    '....KqqqqqqK....',
    '...KqqRqqqqqK...',
    '..KqqqqqqqqqqK..',
    '.KqqqqqqqYqqqqK.',
    '..KKqqqqqqqqKK..',
    '...KqqqqqqqqK...',
    '..KqqqqqRqqqqK..',
    '.KqqYqqqqqqqqqK.',
    'KqqqqqqqqqqRqqqK',
    'KKKKKKKKKKKKKKKK',
    '......KNNK......',
    '......KNNK......',
    '....KKKKKKKK....',
    '....KRRRRRRK....',
    '....KKKKKKKK....'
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
  var BAUBLE = [
    '....K....',
    '...KLK...',
    '..KKKKK..',
    '.KRRRRRK.',
    'KRWWRRRRK',
    'KRWRRRRRK',
    'KRRRRRRrK',
    'KRRRRRrrK',
    '.KRRrrrK.',
    '..KKKKK..'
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
    '...R....Y.....',
    '..RYR..YRY.R..',
    '...R.q..Y.RYR.',
    '..q.qq.qq..R..',
    '.qqqqqqqqqqqq.',
    'KKKKKKKKKKKKKK',
    'KBOBBBBBBBBBBK',
    '.KBOBBBBBBBBK.',
    '.KBOBBBBBBBBK.',
    '..KBOBBBBBBK..',
    '..KBBBBBBBBK..',
    '...KKKKKKKK...'
  ];
  var SOILSACKS = [
    '....KKKKKKKKKKKKKK....',
    '..KKqqqqqqqqqqqqqqKK..',
    '.KqqqWWWWWqqqqqqqqqqK.',
    '.KqqqWNNNWqqqqqqqqqqK.',
    '.KqqqWNNNWqqqNNNNNqqK.',
    '.KqqqWWWWWqqqqqqqqqqK.',
    '..KKqqqqqqqqqqqqqqKK..',
    '.....KKKKKKKKKKKKKK...',
    '...KKqqqqqqqqqqqqqqKK.',
    '..KqqqWWWWWqqqqqqqqqqK',
    '..KqqqWNNNWqqqqqqqqqqK',
    '..KqqqWNNNWqqqNNNNNqqK',
    '..KqqqWWWWWqqqqqqqqqqK',
    '...KKqqqqqqqqqqqqqqKK.',
    '...KKKKKKKKKKKKKK.....',
    '.KKqqqqqqqqqqqqqqKK...',
    'KqqqWWWWWqqqqqqqqqqK..',
    'KqqqWNNNWqqqqqqqqqqK..',
    'KqqqWNNNWqqqNNNNNqqK..',
    'KqqqWWWWWqqqqqqqqqqK..',
    '.KKqqqqqqqqqqqqqqKK...',
    '...KKKKKKKKKKKKKK.....'
  ];
  var STORK1 = [
    '...............KKK..........',
    '..............KDDDK.........',
    '.............KDDDDK.........',
    '............KDDDWWK.........',
    '...........KDDWWWWK.........',
    '..KKKKKKKKKWWWWWWWWKKKK.....',
    'ccKWKWWWWWWWWWWWWWWWWWWKcccc',
    '..KKKKKKKKKKWWWWWWWWWWK.....',
    '............KKKKKKKKKK......',
    '............................',
    '............................',
    '............................'
  ];
  var STORK2 = [
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
    '..KKKKKKKKKKKKKKKKKKKKK.....',
    'ccKWKWWWWWWWWWWWWWWWWWWKcccc',
    '..KKKKKKKKKKWWWWWWWWWWK.....',
    '...........KDDWWWWK.........',
    '............KDDDWWK.........',
    '.............KDDDDK.........',
    '..............KDDDK.........'
  ];

  // ---------- Hindernisse Ostern, Sommer, Herbst (Krähe), Halloween ----------
  var EGG = [
    '....KKKK....',
    '...KppppK...',
    '..KpWppppK..',
    '.KpWpppppK..',
    '.KRRRRRRRRK.',
    'KYYqYYqYYqYK',
    'KYYYYYYYYYYK',
    'KqYYqYYqYYqK',
    'KRRRRRRRRRRK',
    'KppWppppppWK',
    '.KppppWpppK.',
    '..KppppppK..',
    '...KKKKKK...'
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
    '.KK.......KK.',
    'KYYK.K.K.KYYK',
    'KYRYKK.KKYRYK',
    'KYYYYKKKYYYYK',
    '.KYYYKKKYYYK.',
    '..KYRKKKRYK..',
    '...KKKKKKK...',
    '.....K.K.....'
  ];
  var BFLY2 = [
    '.............',
    '.....K.K.....',
    '......K......',
    '...KKKKKKK...',
    '..KYYYKYYYK..',
    '..KYRYKYRYK..',
    '...KKKKKKK...',
    '.....K.K.....'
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
    '.......KKK....',
    '......KDDK....',
    '.....KDDK.....',
    '.KKKKDDKKK....',
    'cKWKKKKKKKKKKK',
    '.KKKKKKKKKKKK.',
    '...KKKKKKK....',
    '..............'
  ];
  var CROW2 = [
    '..............',
    '..............',
    '..............',
    '.KKKKKKKKK....',
    'cKWKKKKKKKKKKK',
    '.KKKKKKKKKKKK.',
    '....KDDK......',
    '.....KDDK.....'
  ];
  var PUMPKIN = [
    '......KK......',
    '......Kq......',
    '..KKKKKqKKKK..',
    '.KccBcccBccBK.',
    'KcYYcBcBcYYcK.',
    'KcYYccBccYYcK.',
    'KccBcccBcccBK.',
    'KcYcYcYcYcYcK.',
    'KccYYYYYYYccK.',
    '.KccBcccBccK..',
    '..KKKKKKKKK...'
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
    'KK..............KK',
    'KGK.....KK.....KGK',
    'KGGK...KKKK...KGGK',
    'KGGGK.KKRKRK.KGGGK',
    'KGGGGKKKKKKKKGGGGK',
    '.KGGGGKKKKKKGGGGK.',
    '..KGGGKKKKKKGGGK..',
    '...KKGGKKKKGGKK...',
    '.....KK.KK.KK.....',
    '..................'
  ];
  var BAT2 = [
    '..................',
    '........KK........',
    '.......KKKK.......',
    '...KKKKKRKRKKKK...',
    '..KGGGGKKKKGGGGK..',
    '.KGGGGKKKKKKGGGGK.',
    'KGGGK..KKKK..KGGGK',
    'KGGK....KK....KGGK',
    'KGK............KGK',
    'KK..............KK'
  ];

  var GHOST = [
    '.....KKKKKK.....',
    '...KKWWWWWWKK...',
    '..KWWWWWWWWWWK..',
    '.KWWWWWWWWWWWWK.',
    '.KWWKKWWWWKKWWK.',
    'KWWWKKWWWWKKWWWK',
    'KWWWKKWWWWKKWWWK',
    'KWWWWWWWWWWWWWWK',
    'KWWWWWKKKKWWWWWK',
    'KWWWWKKKKKKWWWWK',
    'KWWWWWKKKKWWWWWK',
    'KWWWWWWWWWWWWWLK',
    'KWWWWWWWWWWWWWLK',
    'KWWWWWWWWWWWWLLK',
    'KWWWWWWWWWWWWLLK',
    'KWWWWWWWWWWWWLLK',
    'KWWWWWWWWWWWLLLK',
    'KWWWWWWWWWWWLLLK',
    'KWWLWWWWLWWWLLLK',
    'KWLKLWWLKLWWLKLK',
    'KLK.KLLK.KLLK.KK',
    '.K...KK...KK....'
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
    '......KKKK......',
    '.....KGGGGK.....',
    '...KKKKKKKKKK...',
    '..KDDDDDDDDDDK..',
    '.KDDLDDDDDDDDDK.',
    'KDDLDDDDDDDDDDDK',
    'KKKKKKKKKKKKKKKK',
    'KcBcBcBcBcBcBcBK',
    'KRRRRRRRRRRRRRRK',
    '.KDDDDDDDDDDDDK.',
    '..KDDDDDDDDDDK..',
    '...KKKKKKKKKK...',
    '.....KK..KK.....',
    '....KGK..KGK....',
    '....KGK..KGK....',
    '...KGK....KGK...',
    '...KGK....KGK...',
    '..KGKKKKKKKKGK..',
    '..KGK......KGK..',
    '.KGK........KGK.',
    'KKKK........KKKK',
    'KK............KK'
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
    '.........KKKK.....',
    '........KggggK....',
    '..KK...KgKKKKgK...',
    '.KiiK..KgK...KgK..',
    'KiKiKK..KKKKKKgK..',
    '.KiiKgK.KgggggKgK.',
    '..KKKggKggqqqqqKgK',
    '.....KggggqqqqqqKK',
    '......KgggqqqqqqK.',
    '.......KggqqqqvqK.',
    '.......KgqqqqvvqK.',
    '.......KqqqqvvvqK.',
    '........KKKKKKKK..'
  ];

  var api = {
    PALETTE: PALETTE,
    ULLI: ULLI,
    ULLI_XMAS: ULLI_XMAS,
    DUMBBELL: DUMBBELL,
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
      winter: { low: [ICE], high: [SNOWMAN], fly: [SNOWBALL] },
      weihnachten: { low: [GIFT], high: [XMASTREE], fly: [BAUBLE] }
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.UlliSprites = api;
})(this);
