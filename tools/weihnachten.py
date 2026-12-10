"""Weihnachtswelt: Buden, Karussell, Schlitten und Baum aus weihnachtswelt/ auf Spielgröße bringen.

    python3 tools/weihnachten.py

Hintergrund (Grün, beim Baum Magenta) wird von den Ecken aus freigestellt, dazu eingeschlossene Reste
der Hintergrundfarbe (zwischen Stangen, Rentierbeinen, Zügeln). Ergebnis: img/weihnachten/<name>.png
"""
import os
from PIL import Image
from geburtstag import vorlage, klein


def gruensaum(im):
    """grünstichige Randpixel (Schein der roten Nase, Kanten) entfernen: kommen vom grünen Hintergrund"""
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and g - max(r, b) > 70: px[x, y] = (0, 0, 0, 0)
    return im

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZIEL = os.path.join(ROOT, 'img', 'weihnachten')
HOEHE = {'bude1': ('bude_1.png', 30), 'bude2': ('bude_2.png', 30), 'bude3': ('bude_3.png', 30),
         'karussell': ('karussel_1.png', 42), 'schlitten': ('schlitten_1.png', 26),
         'baum': ('weihnachtsbaum.png', 66), 'baum_klein': ('weihnachtsbaum.png', 36)}

if __name__ == '__main__':
    import geburtstag
    geburtstag.QUELLE = os.path.join(ROOT, 'weihnachtswelt')
    os.makedirs(ZIEL, exist_ok=True)
    for name, (datei, h) in HOEHE.items():
        src = vorlage(datei)
        if name != 'baum' and name != 'baum_klein': src = gruensaum(src)
        im = klein(src, h); im.save(os.path.join(ZIEL, name + '.png')); print(name, im.size)
