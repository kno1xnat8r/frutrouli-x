"""Bäume und Büsche aus baeume/ auf Spielgröße bringen (je Art und Jahreszeit).

    python3 tools/baeume.py

Hintergrund (Magenta, bei magnolie_fruehling Grün) wird von den Ecken aus freigestellt, dazu eingeschlossene
Reste der Hintergrundfarbe (Lücken zwischen Ästen). Ergebnis: img/baeume/<art>_<jahreszeit>.png (lädt das Spiel).
"""
import os
from PIL import Image
from hochwasser import freistellen
from geburtstag import loecher, klein

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUELLE = os.path.join(ROOT, 'baeume')
ZIEL = os.path.join(ROOT, 'img', 'baeume')
# Name: (Art, Höhe in Spielpixeln). An der Straße die vollen Größen; kleinere für Garten und Treppe (weiter hinten)
GROESSEN = {'linde': ('linde', 54), 'ulme': ('ulme', 58), 'eiche': ('eiche', 54), 'magnolie': ('magnolie', 26), 'busch': ('busch', 14),
            'linde_m': ('linde', 42), 'ulme_m': ('ulme', 44), 'ulme_s': ('ulme', 34), 'busch_s': ('busch', 11)}
ZEITEN = ['fruehling', 'sommer', 'herbst', 'winter', 'weihnachten', 'halloween']


def saum(im, bg, runden=4):
    """Randpixel mit Stich der Hintergrundfarbe (Magenta oder Grün) entfernen, von außen nach innen"""
    px = im.load(); w, h = im.size
    magenta = bg[1] < 128
    if magenta:   # reines Magenta kommt in keinem Baum vor: auch kleine eingeschlossene Reste weg (z. B. zwischen Wurzeln)
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if a and r > 170 and b > 170 and g < 110: px[x, y] = (0, 0, 0, 0)
    for _ in range(runden):
        weg = []
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if not a: continue
                rand = any(not (0 <= q[0] < w and 0 <= q[1] < h) or not px[q][3] for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
                stich = (min(r, b) - g > 40) if magenta else (g - max(r, b) > 40)
                if rand and stich: weg.append((x, y))
        if not weg: break
        for q in weg: px[q] = (0, 0, 0, 0)
    return im


def vorlage(datei):
    src = Image.open(os.path.join(QUELLE, datei)).convert('RGB'); bg = src.getpixel((2, 2))
    im = saum(loecher(freistellen(src, 70), bg), bg)
    return im.crop(im.getbbox())


if __name__ == '__main__':
    os.makedirs(ZIEL, exist_ok=True)
    cache = {}
    for name, (art, h) in GROESSEN.items():
        for z in ZEITEN:
            q = art + '_' + z
            if q not in cache: cache[q] = vorlage(q + '.png')
            klein(cache[q].copy(), h).save(os.path.join(ZIEL, name + '_' + z + '.png'))
            print(name + '_' + z)
