# Schneidet neue ChatGPT-Häuser aus und rechnet sie auf Spielgröße herunter (wie tools/haeuser.py).
# Zusätzlich entfernt es eingeschlossene Hintergrundreste (z. B. zwischen Ästen, Stamm und Hauswand),
# die tools/haeuser.py stehen lässt, weil es den Hintergrund nur vom Bildrand her erkennt.
#
# Aufruf: python3 tools/neue_haeuser.py <Ordner mit <id>_Haus.png> <Version> [id ...]
#   z. B.  python3 tools/neue_haeuser.py haeuser sommer             (alle Häuser aus HOEHE)
#          python3 tools/neue_haeuser.py haeuser-herbst herbst 05-01
# Ergebnis: img/haeuser/<Version>/<id>.png
# Zuerst die Sommerversion erzeugen: alle anderen Versionen werden genau auf ihr Maß gebracht.
import sys, os, numpy as np
from collections import deque
from PIL import Image

sys.argv, ARGS = sys.argv[:1] + ['-', '-', '-'], sys.argv[1:]
exec(open(os.path.join(os.path.dirname(__file__), 'haeuser.py'), encoding='utf-8').read().split('src_s, src_w, dst')[0])

# Höhe im Spiel in Pixeln (am 05.12.2026 anhand der Vorschau freigegeben)
HOEHE = {'01-01': 84, '02-01': 60, '05-01': 96, '06-01': 100, '08-01': 106, '08-02': 100, '10-E': 92}
# 10-01 (Höhe 90, unten ab 904) seit 2.49 durch das Ensemble 10-E ersetzt; Originale von 10 und 10-01 nur noch in der Git-Geschichte (zuletzt in Commit bd1f2d2)
# Haus im Spiel <- Dateiname des Originals, falls abweichend.
# 08-01 steht auf einer Anhöhe: Original 08-01-A_Haus.png (seit 2.47). Höhe 106 gilt für das ganze Bild MIT Mauer,
# damit das Haus so groß bleibt wie das frühere 08-01 (90 ohne Anhöhe).
QUELLE = {'08-01': '08-01-A'}
# Unten abschneiden (Zeile im Originalbild, ab der weggeschnitten wird): Bürgersteig bzw. Pflaster,
# denn den Gehweg zeichnet das Spiel selbst. Die Größe des Hauses bleibt dabei gleich.
# Gilt je Bild: für jede weitere Version die Zeile im jeweiligen Original neu bestimmen.
# 08-01-A: die Bruchsteinmauer unten immer abschneiden (Zeile = Oberkante der Mauer), sie kommt in jeder
# Jahreszeit mit. Die flachen Hangspitzen fallen dabei mit weg. Die grünen Klötze unter den Hangspitzen
# verhindert das Spiel selbst (HOUSE_EXTRA '08-01' noTuck in js/app.js).
# Gemessen am 08.12.2026: 05-01 Unterkante der Ziegelmauer, 08-02 Oberkante des grauen Sockels (Schnee
# und Blumen darauf bleiben), 08-01 Oberkante der höchsten Mauerstufe.
UNTEN_AB = {('05-01', 'sommer'): 978, ('08-02', 'sommer'): 790,
            ('08-01', 'sommer'): 912,
            ('05-01', 'fruehling'): 967, ('05-01', 'herbst'): 968, ('05-01', 'halloween'): 968,
            ('05-01', 'winter'): 964, ('05-01', 'weihnachten'): 966,
            ('08-02', 'fruehling'): 810, ('08-02', 'herbst'): 788, ('08-02', 'halloween'): 789,
            ('08-02', 'winter'): 811, ('08-02', 'weihnachten'): 815,
            ('08-01', 'fruehling'): 912, ('08-01', 'herbst'): 912, ('08-01', 'halloween'): 912,
            ('08-01', 'winter'): 912, ('08-01', 'weihnachten'): 912}

def auf_mass(a, m, box, tw, th, out):
    """Wie shrink, aber genau auf tw x th Pixel."""
    y0, y1, x0, x1 = box
    rgba = np.dstack([a, (~m * 255).astype(np.uint8)])[y0:y1, x0:x1]
    pre = Image.fromarray(rgba, 'RGBA').convert('RGBa').resize((tw, th), Image.BOX).convert('RGBA')
    p = np.array(pre); p[:, :, 3] = np.where(p[:, :, 3] > 110, 255, 0)
    rgb = Image.fromarray(p[:, :, :3]).quantize(colors=96, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    Image.fromarray(np.dstack([np.array(rgb), p[:, :, 3]]), 'RGBA').save(out)

def eingeschlossen(a, m):
    """Hintergrundflächen, die rundum eingeschlossen sind: genau die Hintergrundfarbe (Abstand < 14),
    dazu angrenzende Mischpixel (Abstand < 30). Fassaden in Mint liegen deutlich weiter weg (> 35)."""
    h, w, _ = a.shape
    bg = np.median(np.array([a[3, 3], a[3, w - 4], a[h - 4, 3], a[h - 4, w - 4]], float), 0)
    d = np.sqrt(((a.astype(float) - bg) ** 2).sum(2))
    kern, rand = (d < 14) & ~m, (d < 30) & ~m
    out = kern.copy(); q = deque(zip(*np.where(kern)))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and rand[ny, nx] and not out[ny, nx]:
                out[ny, nx] = 1; q.append((ny, nx))
    return out

src, version = ARGS[0], ARGS[1]
ids = ARGS[2:] or list(HOEHE)
os.makedirs(f'img/haeuser/{version}', exist_ok=True)
for i in ids:
    f = f'{src}/{QUELLE.get(i, i)}_Haus.png'
    if not os.path.exists(f): print(i, version, 'kein Original, übersprungen'); continue
    a = np.array(Image.open(f).convert('RGB'))
    m = bgmask(a)
    box = bbox(m)
    rest = eingeschlossen(a, m)
    m = m | rest
    scale = HOEHE[i] / (box[1] - box[0])          # Maßstab vom ganzen Bild, damit das Haus gleich groß bleibt
    if (i, version) in UNTEN_AB:
        cut = min(box[1], UNTEN_AB[(i, version)])
        rows, cols = np.where(~m[:cut])             # nach dem Abschneiden eng um das Motiv
        box = (rows.min(), cut, cols.min(), cols.max() + 1)
    out = f'img/haeuser/{version}/{i}.png'
    som = f'img/haeuser/sommer/{i}.png'
    if version != 'sommer' and os.path.exists(som):
        # Jahreszeiten: genau so breit wie das Sommerbild (davon hängt die Straße ab), Höhe im gleichen
        # Maßstab, damit nichts gestaucht wird (Schnee auf dem Dach macht das Bild etwas höher).
        # Das Spiel stellt jedes Bild unten bündig auf den Boden.
        sw_, sh_ = Image.open(som).size
        tw = sw_; th = round((box[1] - box[0]) * tw / (box[3] - box[2]))
        auf_mass(a, m, box, tw, th, out)
        print(i, version, (tw, th), 'Höhe Sommer', sh_, '| Reste entfernt:', int(rest.sum()))
        continue
    size = shrink(a, m, box, scale, out)
    im = Image.open(out); bb = im.getbbox()         # leere Spalten/Zeilen am Rand entfernen (z. B. nach dem Abschneiden)
    if bb and bb != (0, 0) + im.size: im = im.crop(bb); im.save(out); size = im.size
    print(i, version, size, 'eingeschlossene Reste entfernt:', int(rest.sum()), 'Pixel im Original')
