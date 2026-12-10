"""Geburtstagswelt (Lindenstraße): Häuser, Bäume, Heuwagen und Hintergrund aus geburtstagswelt/ auf Spielgröße bringen.

    python3 tools/geburtstag.py

Hintergrund der Vorlagen wird von den Ecken aus freigestellt, dazu eingeschlossene Reste der Hintergrundfarbe
(Torbogen, Vordach, Lücken im Laub). Bei den Häusern wird der Bordstein-Streifen unten abgeschnitten (UNTEN),
damit sie direkt auf dem Rasen stehen. Baumgruppen (GRUPPEN) werden dicht gedrängt zu einem Bild zusammengesetzt.
Ergebnis: img/geburtstag/<name>.png und img/hintergrund/geburtstag.png (lädt das Spiel).
"""
import os
from PIL import Image
from hochwasser import freistellen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUELLE = os.path.join(ROOT, 'geburtstagswelt')
ZIEL = os.path.join(ROOT, 'img', 'geburtstag')
HOEHE = {'A': 74, 'B': 70, 'C': 74, 'D': 66, 'E': 54, 'F': 60, 'G': 60, 'H': 62, 'I': 46, 'J': 94}
UNTEN = {'A': 30, 'B': 27, 'C': 31, 'D': 24, 'E': 27, 'F': 27, 'G': 24, 'H': 27, 'I': 24, 'J': 64}   # Pixel der Vorlage
BAUM = {'li': ('linde', 58), 'li2': ('linde', 50), 'fi': ('fichte', 56), 'fi2': ('fichte', 46), 'bu': ('busch', 24), 'bu2': ('busch', 18)}
GRUPPEN = {'g1': [('li', 0), ('fi2', 22), ('bu', 8), ('bu2', 30)],          # (Baum, Abstand von links)
           'g2': [('fi', 0), ('fi2', 16), ('bu', 26)],
           'g3': [('li2', 0), ('bu', 20), ('bu2', 4)],
           'g4': [('fi', 0), ('li', 18), ('fi2', 44), ('bu', 10), ('bu', 36)],
           'g5': [('bu', 0), ('bu2', 16), ('bu', 26)]}


def nah(p, bg, tol):
    return p[3] and abs(p[0] - bg[0]) + abs(p[1] - bg[1]) + abs(p[2] - bg[2]) < tol


def loecher(im, bg):
    """eingeschlossene Flächen in Hintergrundfarbe entfernen (ab 150 Pixel und höher als 6 Zeilen: Fensterglas bleibt)"""
    px = im.load(); w, h = im.size; seen = set()
    for y0 in range(h):
        for x0 in range(w):
            if (x0, y0) in seen or not nah(px[x0, y0], bg, 60):
                continue
            comp, st = [], [(x0, y0)]; seen.add((x0, y0))
            while st:
                x, y = st.pop(); comp.append((x, y))
                for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= q[0] < w and 0 <= q[1] < h and q not in seen and nah(px[q], bg, 60):
                        seen.add(q); st.append(q)
            ys = [p[1] for p in comp]
            if len(comp) > 150 and max(ys) - min(ys) > 6:
                for p in comp: px[p] = (0, 0, 0, 0)
    return im


def klein(im, h):
    im = im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS); px = im.load()
    for y in range(im.height):     # halbdurchsichtige Randpixel: ganz oder gar nicht (scharfe Pixelkante)
        for x in range(im.width):
            r, g, b, a = px[x, y]; px[x, y] = (r, g, b, 255 if a >= 128 else 0)
    return im


def vorlage(datei, unten=0):
    src = Image.open(os.path.join(QUELLE, datei)).convert('RGB'); bg = src.getpixel((2, 2))
    im = freistellen(src, 70)
    if unten: im = im.crop((0, 0, im.width, im.height - unten))
    im = loecher(im, bg)
    return im.crop(im.getbbox())


if __name__ == '__main__':
    os.makedirs(ZIEL, exist_ok=True)
    for n, h in HOEHE.items():
        klein(vorlage(n + '-Haus.png', UNTEN[n]), h).save(os.path.join(ZIEL, n + '.png'))
    baum = {}
    for k, (datei, h) in BAUM.items():
        if datei not in baum: baum[datei] = vorlage(datei + '.png')
    for name, teile in GRUPPEN.items():
        sp = sorted([(klein(baum[BAUM[k][0]], BAUM[k][1]), dx) for k, dx in teile], key=lambda s: -s[0].height)   # hohe Bäume hinten
        im = Image.new('RGBA', (max(dx + s.width for s, dx in sp), max(s.height for s, _ in sp)))
        for s, dx in sp: im.alpha_composite(s, (dx, im.height - s.height))
        im.save(os.path.join(ZIEL, name + '.png'))
    klein(vorlage('heuwagen.png'), 20).save(os.path.join(ZIEL, 'heuwagen.png'))
    # Hintergrund: 216 breit, daneben gespiegelt, damit er ohne Naht weiterläuft
    hg = Image.open(os.path.join(QUELLE, 'hintergrund_geburtstag.png')).convert('RGB').resize((216, 144), Image.LANCZOS)
    tile = Image.new('RGB', (432, 144)); tile.paste(hg, (0, 0)); tile.paste(hg.transpose(Image.FLIP_LEFT_RIGHT), (216, 0))
    tile.save(os.path.join(ROOT, 'img', 'hintergrund', 'geburtstag.png'))
    print('Himmel oben:', '#%02x%02x%02x' % hg.getpixel((5, 5)))
    for f in sorted(os.listdir(ZIEL)): print(f, Image.open(os.path.join(ZIEL, f)).size)
