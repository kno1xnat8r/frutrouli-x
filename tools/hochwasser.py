"""Hochwasser-Welt: Fahrzeuge und Sandhaufen aus den Vorlagen in hochwasser-welt/ auf Spielgröße bringen.

    python3 tools/hochwasser.py

Hintergrund (hellgrün) wird von den Ecken aus freigestellt, der Rand abgeschnitten und das Bild
auf die Höhe aus HOEHE verkleinert. Ergebnis: img/hochwasser/<name>.png (lädt das Spiel).
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUELLE = os.path.join(ROOT, 'hochwasser-welt')
ZIEL = os.path.join(ROOT, 'img', 'hochwasser')
HOEHE = {'thw': ('thw_unimog.png', 34), 'feuerwehr': ('feuerwehr.png', 34), 'sandhaufen': ('sandhaufen.png', 22)}


def freistellen(im, toleranz=60):
    im = im.convert('RGBA'); px = im.load(); w, h = im.size
    bg = px[2, 2]; offen = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]; gesehen = set()
    while offen:
        x, y = offen.pop()
        if (x, y) in gesehen or not (0 <= x < w and 0 <= y < h):
            continue
        r, g, b, a = px[x, y]
        if abs(r - bg[0]) + abs(g - bg[1]) + abs(b - bg[2]) > toleranz:
            continue
        gesehen.add((x, y)); px[x, y] = (0, 0, 0, 0)
        offen += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return im.crop(im.getbbox())


if __name__ == '__main__':
    os.makedirs(ZIEL, exist_ok=True)
    for name, (datei, hoehe) in HOEHE.items():
        im = freistellen(Image.open(os.path.join(QUELLE, datei)))
        im = im.resize((round(im.width * hoehe / im.height), hoehe), Image.LANCZOS)
        # halbdurchsichtige Randpixel nach dem Verkleinern: entweder ganz oder gar nicht (scharfe Pixelkante)
        px = im.load()
        for y in range(im.height):
            for x in range(im.width):
                r, g, b, a = px[x, y]
                px[x, y] = (r, g, b, 255 if a >= 128 else 0)
        im.save(os.path.join(ZIEL, name + '.png'))
        print(name, im.size)
