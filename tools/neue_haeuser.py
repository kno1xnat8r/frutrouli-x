# Schneidet neue ChatGPT-Häuser aus und rechnet sie auf Spielgröße herunter (wie tools/haeuser.py).
# Zusätzlich entfernt es eingeschlossene Hintergrundreste (z. B. zwischen Ästen, Stamm und Hauswand),
# die tools/haeuser.py stehen lässt, weil es den Hintergrund nur vom Bildrand her erkennt.
#
# Aufruf: python3 tools/neue_haeuser.py <Ordner mit <id>_Haus.png> <Version> [id ...]
#   z. B.  python3 tools/neue_haeuser.py haeuser sommer             (alle Häuser aus HOEHE)
#          python3 tools/neue_haeuser.py haeuser-herbst herbst 05-01
# Ergebnis: img/haeuser/<Version>/<id>.png
# Für alle Versionen eines Hauses dieselbe Höhe nehmen, damit sie deckungsgleich sind.
import sys, os, numpy as np
from collections import deque
from PIL import Image

sys.argv, ARGS = sys.argv[:1] + ['-', '-', '-'], sys.argv[1:]
exec(open(os.path.join(os.path.dirname(__file__), 'haeuser.py'), encoding='utf-8').read().split('src_s, src_w, dst')[0])

# Höhe im Spiel in Pixeln (am 05.12.2026 anhand der Vorschau freigegeben)
HOEHE = {'01-01': 84, '02-01': 70, '05-01': 96, '06-01': 100, '08-01': 106, '08-02': 100, '10-01': 90}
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
UNTEN_AB = {('05-01', 'sommer'): 978, ('08-02', 'sommer'): 790, ('10-01', 'sommer'): 904,
            ('08-01', 'sommer'): 912}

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
    a = np.array(Image.open(f'{src}/{QUELLE.get(i, i)}_Haus.png').convert('RGB'))
    m = bgmask(a)
    box = bbox(m)
    rest = eingeschlossen(a, m)
    m = m | rest
    scale = HOEHE[i] / (box[1] - box[0])          # Maßstab vom ganzen Bild, damit das Haus gleich groß bleibt
    if (i, version) in UNTEN_AB:
        box = (box[0], min(box[1], UNTEN_AB[(i, version)]), box[2], box[3])
    out = f'img/haeuser/{version}/{i}.png'
    size = shrink(a, m, box, scale, out)
    im = Image.open(out); bb = im.getbbox()         # leere Spalten/Zeilen am Rand entfernen (z. B. nach dem Abschneiden)
    if bb and bb != (0, 0) + im.size: im = im.crop(bb); im.save(out); size = im.size
    print(i, version, size, 'eingeschlossene Reste entfernt:', int(rest.sum()), 'Pixel im Original')
