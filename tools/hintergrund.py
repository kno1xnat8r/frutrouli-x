# Ferne Landschaft (Hintergrund von ChatGPT) freistellen und auf Spielgröße bringen.
# Aufruf: python3 tools/hintergrund.py <Eingabe.png> img/hintergrund/<welt>.png
# - Die einfarbige Fläche oberhalb der Landschaft wird transparent (Farbe oben im Bild gemessen), inklusive
#   heller Mischpixel am Rand; verbleibende helle Säume bekommen die Farbe der Nachbarpixel.
# - Maßstab fest (Original 1536 px breit → 659 px), damit alle Jahreszeiten gleich groß sind.
# - Linker und rechter Rand werden angeglichen, damit die Wiederholung keine Naht zeigt.
import sys, numpy as np
from PIL import Image

SCALE = 115 / 268
src, dst = sys.argv[1], sys.argv[2]
a = np.array(Image.open(src).convert('RGB')).astype(float)
H, W, _ = a.shape
bg = np.median(a[5:40, 5:-5].reshape(-1, 3), 0)
dist = np.sqrt(((a - bg) ** 2).sum(2))
# Hintergrund per Flutfüllung von oben: auch helle Mischpixel am Rand (weicher Übergang zum Mintgrün)
# gehören dazu, solange sie mit der Fläche verbunden sind – sonst bleiben helle Säume um Turm und Häuser
from collections import deque
cand = dist < 70
bgm = np.zeros((H, W), bool); q = deque()
for x in range(W):
    if cand[0, x]: bgm[0, x] = True; q.append((0, x))
while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < H and 0 <= nx < W and cand[ny, nx] and not bgm[ny, nx]:
            bgm[ny, nx] = True; q.append((ny, nx))
alpha = ~bgm
y0 = int(np.argmax(alpha.any(1)))
# Naht: die äußersten 24 Spalten weich zur jeweils anderen Seite hin mischen
n = 24
for i in range(n):
    t = 0.5 * (1 - i / n)
    l, r = a[:, i].copy(), a[:, W - 1 - i].copy()
    a[:, i] = l * (1 - t) + r * t
    a[:, W - 1 - i] = r * (1 - t) + l * t
rgba = np.dstack([a.astype(np.uint8), (alpha * 255).astype(np.uint8)])[y0:]
tw, th = round(W * SCALE), round((H - y0) * SCALE)
im = Image.fromarray(rgba, 'RGBA').convert('RGBa').resize((tw, th), Image.BOX).convert('RGBA')
p = np.array(im); p[:, :, 3] = np.where(p[:, :, 3] > 160, 255, 0)
# Saum entfernen: deckende Randpixel, die deutlich heller sind als ihre deckenden Nachbarn, bekommen deren Farbe
op = p[:, :, 3] > 0; hh, ww = op.shape; lum = p[:, :, :3].astype(int).sum(2)
fix = p.copy()
for y in range(hh):
    for x in range(ww):
        if not op[y, x]: continue
        nb = [(y + dy, x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and 0 <= y + dy < hh and 0 <= x + dx < ww]
        if all(op[n] for n in nb): continue                       # kein Randpixel
        inner = [n for n in nb if op[n]]
        if not inner: fix[y, x, 3] = 0; continue
        m = np.median([lum[n] for n in inner])
        if lum[y, x] > m + 90:
            darkest = min(inner, key=lambda n: lum[n])
            fix[y, x, :3] = p[darkest][:3]
p = fix
rgb = Image.fromarray(p[:, :, :3]).quantize(colors=128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
out = Image.fromarray(np.dstack([np.array(rgb), p[:, :, 3]]), 'RGBA')
out.save(dst)
x = np.array(out).astype(int)
print(dst, out.size, 'Naht', round(float(np.abs(x[:, 0, :3] - x[:, -1, :3]).mean()), 2))
