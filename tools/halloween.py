"""Halloween: Gruft (an der Bushaltestelle) und Friedhof mit verlassener Kirche (am Straßenende) aus halloweenwelt/ auf Spielgröße bringen.

    python3 tools/halloween.py

Vorlagen ohne Rasenfläche (gruft_2.png, friedhof_2.png), damit die Kulissen ebenerdig auf dem Rasen des Spiels stehen.
Hintergrund (Magenta) wird von den Ecken aus freigestellt, dazu eingeschlossene Reste (zwischen Ästen, Zaunlatten)
und magentastichige Randpixel. Ergebnis: img/halloween/<name>.png (lädt das Spiel).
"""
import os
from PIL import Image
from hochwasser import freistellen
from geburtstag import loecher, klein
from baeume import saum

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUELLE = os.path.join(ROOT, 'halloweenwelt')
ZIEL = os.path.join(ROOT, 'img', 'halloween')
HOEHE = {'gruft': 39, 'friedhof': 52}   # Gruft füllt die Lücke nach Haus 08, die Kirche steht links vom Schild


def vorlage(datei):
    src = Image.open(os.path.join(QUELLE, datei)).convert('RGB'); bg = src.getpixel((2, 2))
    im = saum(loecher(freistellen(src, 70), bg), bg)
    return im.crop(im.getbbox())


if __name__ == '__main__':
    os.makedirs(ZIEL, exist_ok=True)
    for name, h in HOEHE.items():
        im = klein(vorlage(name + '_2.png'), h)
        im.save(os.path.join(ZIEL, name + '.png'))
        print(name, im.size)
