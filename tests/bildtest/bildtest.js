// Automatischer Bildtest: fotografiert in jeder Welt die ganze Straße abschnittsweise
// und vergleicht Pixel für Pixel mit den freigegebenen Referenzbildern.
//
//   node tests/bildtest/bildtest.js         vergleichen (Ergebnis und Unterschiede in tests/bildtest/ergebnis/)
//   node tests/bildtest/bildtest.js --neu   Referenzbilder neu erzeugen (nur nach Freigabe!)
//
// Ohne Webserver: Die Spieldateien werden direkt an den Browser gereicht.
// Zeit und Zufall sind eingefroren, damit jedes Bild immer gleich aussieht.
// Am Spiel selbst ändert sich nichts: Die Kamera wird über den Modus „Erkunden“ bewegt.
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
const REF = path.join(__dirname, 'referenz');
const OUT = path.join(__dirname, 'ergebnis');
const HOST = 'http://ulli.test/';
const WELTEN = ['fruehling', 'ostern', 'sommer', 'herbst', 'halloween', 'winter', 'weihnachten', 'hochwasser', 'geburtstag'];   // neue Welten hinten anhängen, sonst ändert sich der Zufall der folgenden Welten
const ABSCHNITTE = 20;          // 20 × 216 Spielpixel decken die ganze Straße ab (Straße mit 18 Häusern ≈ 4042 Pixel)
const WORLD_W = 216;            // Breite der Spielwelt in Spielpixeln (js/game.js)
const CSS_W = 432;              // Fensterbreite: genau 2 Bildschirmpixel je Spielpixel
const neu = process.argv.includes('--neu');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };

// fester Zufall (immer dieselbe Zahlenfolge)
const SEED_SCRIPT = `(() => {
  let s = 12345;
  Math.random = function () {
    s |= 0; s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try { localStorage.clear(); } catch (e) {}
  try { localStorage.setItem('ulli.werkstatt', 'true'); } catch (e) {}   // ab 3.0 (DEV = false) wählt nur die Werkstatt die Welt über ?welt=
})();`;

async function serve(route) {
  const url = new URL(route.request().url());
  let rel = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
  if (rel.startsWith('__referenz/')) {
    const f = path.join(REF, rel.slice('__referenz/'.length));
    return fs.existsSync(f) ? route.fulfill({ path: f, contentType: 'image/png' }) : route.fulfill({ status: 404, body: '' });
  }
  if (rel === '__leer') return route.fulfill({ body: '<!doctype html><html><body></body></html>', contentType: 'text/html' });
  const f = path.join(ROOT, rel);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return route.fulfill({ status: 404, body: '' });
  return route.fulfill({ path: f, contentType: TYPES[path.extname(f)] || 'application/octet-stream' });
}

// Bild der Spielfläche in Spielpixeln (216 breit) als PNG-Daten-URL
function grab(page) {
  return page.evaluate((W) => {
    const c = document.querySelector('canvas');
    // ohne die unterste Zeile mit der Versionsnummer, sonst wäre nach jeder neuen Version jedes Bild „anders“
    const k = c.width / W, h = Math.floor(c.height / k) - 12;
    const o = document.createElement('canvas'); o.width = W; o.height = h;
    const x = o.getContext('2d'); x.imageSmoothingEnabled = false;
    x.drawImage(c, 0, 0, W * k, h * k, 0, 0, W, h);
    return o.toDataURL('image/png');
  }, WORLD_W);
}

// Kamera um einen Bildschirm nach rechts schieben: zweimal mit dem Finger halb wischen, dann kurz
// antippen (stoppt das Nachgleiten). Finger statt Maus wie auf dem Handy: Jede Berührung beginnt
// genau dort, wo der Finger aufsetzt, ohne Mausbewegung dazwischen.
async function weiter(cdp) {
  const touch = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 400 }] });
  for (let i = 0; i < 2; i++) {
    await touch('touchStart', CSS_W - 8);
    await touch('touchMove', CSS_W - 8 - CSS_W / 2);
    await touch('touchEnd');
  }
  await touch('touchStart', CSS_W / 2); await touch('touchEnd');
}

async function main() {
  fs.mkdirSync(REF, { recursive: true });
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: CSS_W, height: 860 }, deviceScaleFactor: 1, hasTouch: true, serviceWorkers: 'block' });
  await ctx.route(HOST + '**', serve);
  await ctx.addInitScript(SEED_SCRIPT);
  const fehler = [];
  const bilder = {};   // name -> dataURL

  for (const welt of WELTEN) {
    const page = await ctx.newPage();
    page.on('pageerror', (e) => fehler.push(welt + ': ' + e.message));
    await page.clock.install({ time: new Date('2026-07-01T12:00:00') });
    await page.clock.pauseAt(new Date('2026-07-01T12:00:00'));
    await page.goto(HOST + 'index.html?welt=' + welt);
    await page.waitForLoadState('load');
    await page.waitForTimeout(800);                 // Bilder echt laden lassen
    await page.clock.runFor(1000);
    await page.click('#btn-explore');
    await page.clock.runFor(500);
    const cdp = await ctx.newCDPSession(page);
    for (let n = 0; n < ABSCHNITTE; n++) {
      bilder[welt + '_' + String(n + 1).padStart(2, '0')] = await grab(page);
      await weiter(cdp);
      await page.clock.runFor(250);
    }
    await page.close();
  }

  const namen = Object.keys(bilder);
  if (neu) {
    for (const n of namen) fs.writeFileSync(path.join(REF, n + '.png'), Buffer.from(bilder[n].split(',')[1], 'base64'));
    console.log(namen.length + ' Referenzbilder neu geschrieben in tests/bildtest/referenz/');
  } else {
    // Vergleich im Browser (dort sind PNG-Dekodierung und Pixelzugriff eingebaut)
    const page = await ctx.newPage();
    await page.goto(HOST + '__leer');
    let rot = 0;
    for (const n of namen) {
      const r = await page.evaluate(async ([name, data]) => {
        const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
        const a = await load(data), b = await load('/__referenz/' + name + '.png');
        if (!b) return { fehlt: true };
        if (a.width !== b.width || a.height !== b.height) return { anders: -1 };
        const px = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
        const A = px(a), B = px(b), D = new ImageData(A.width, A.height);
        let anders = 0;
        for (let i = 0; i < A.data.length; i += 4) {
          const diff = A.data[i] !== B.data[i] || A.data[i + 1] !== B.data[i + 1] || A.data[i + 2] !== B.data[i + 2];
          if (diff) { anders++; D.data[i] = 255; D.data[i + 1] = 0; D.data[i + 2] = 255; D.data[i + 3] = 255; }
          else { const g = (A.data[i] + A.data[i + 1] + A.data[i + 2]) / 3; D.data[i] = D.data[i + 1] = D.data[i + 2] = g * 0.5 + 100; D.data[i + 3] = 255; }
        }
        if (!anders) return { anders: 0 };
        const c = document.createElement('canvas'); c.width = A.width * 3 + 8; c.height = A.height; const x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        x.drawImage(b, 0, 0); x.drawImage(a, A.width + 4, 0);
        const d = document.createElement('canvas'); d.width = A.width; d.height = A.height; d.getContext('2d').putImageData(D, 0, 0);
        x.drawImage(d, A.width * 2 + 8, 0);
        return { anders, bild: c.toDataURL('image/png') };
      }, [n, bilder[n]]);
      if (r.fehlt) {
        console.log('  ??  ' + n + ': kein Referenzbild (erst mit --neu erzeugen)'); rot++;
        fs.writeFileSync(path.join(OUT, n + '.png'), Buffer.from(bilder[n].split(',')[1], 'base64'));
        continue;
      }
      if (r.anders === 0) continue;
      rot++;
      console.log('  XX  ' + n + ': ' + (r.anders < 0 ? 'andere Bildgröße' : r.anders + ' Pixel anders'));
      fs.writeFileSync(path.join(OUT, n + '_vorher_nachher_unterschied.png'), Buffer.from(r.bild.split(',')[1], 'base64'));
      fs.writeFileSync(path.join(OUT, n + '.png'), Buffer.from(bilder[n].split(',')[1], 'base64'));
    }
    await page.close();
    console.log(rot ? '\n' + rot + ' von ' + namen.length + ' Bildern weichen ab (Bilder in tests/bildtest/ergebnis/: Referenz | jetzt | Unterschied in Pink)'
                    : '\nBildtest: alle ' + namen.length + ' Bilder unverändert');
    if (rot) process.exitCode = 1;
  }
  if (fehler.length) { console.log('\nFehler im Spiel:\n  ' + fehler.join('\n  ')); process.exitCode = 1; }
  await browser.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
