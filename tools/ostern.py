"""Ostern: Osterbrunnen (an der Bushaltestelle) und Holzstoß fürs Osterfeuer (am Straßenende) aus osterwelt/ auf Spielgröße bringen.

    python3 tools/ostern.py

Vorlagen ohne Rasenfläche (brunnen.png, osterfeuer.png, ChatGPT), damit die Kulissen ebenerdig auf dem Rasen des Spiels stehen.
Hintergrund (Magenta) wird von den Ecken aus freigestellt, dazu eingeschlossene Reste (zwischen Zweigen, Ästen, Bankbeinen)
und magentastichige Randpixel. Ergebnis: img/ostern/<name>.png (lädt das Spiel).
"""
import os
from PIL import Image
from hochwasser import freistellen
from geburtstag import loecher, klein
from baeume import saum

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUELLE = os.path.join(ROOT, 'osterwelt')
ZIEL = os.path.join(ROOT, 'img', 'ostern')
HOEHE = {'brunnen': 39, 'osterfeuer': 38}   # Brunnen statt Bushaltestelle (Lücke 08), Holzstoß links vom Schild (Lücke 11)


def vorlage(datei):
    src = Image.open(os.path.join(QUELLE, datei)).convert('RGB'); bg = src.getpixel((2, 2))
    im = saum(loecher(freistellen(src, 70), bg), bg)
    return im.crop(im.getbbox())


if __name__ == '__main__':
    os.makedirs(ZIEL, exist_ok=True)
    for name, h in HOEHE.items():
        im = klein(vorlage(name + '.png'), h)
        im.save(os.path.join(ZIEL, name + '.png'))
        print(name, im.size)
