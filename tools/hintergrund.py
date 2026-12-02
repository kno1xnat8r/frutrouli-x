# Ferne Landschaft (Hintergrund von ChatGPT) freistellen und auf Spielgröße bringen.
# Aufruf: python3 tools/hintergrund.py <Eingabe.png> img/hintergrund/<welt>.png
# - Die einfarbige Fläche oberhalb der Landschaft wird transparent (Farbe oben im Bild gemessen).
# - Maßstab fest (Original 1536 px breit → 659 px), damit alle Jahreszeiten gleich groß sind.
# - Linker und rechter Rand werden angeglichen, damit die Wiederholung keine Naht zeigt.
import sys, numpy as np
from PIL import Image

SCALE = 115 / 268
src, dst = sys.argv[1], sys.argv[2]
a = np.array(Image.open(src).convert('RGB')).astype(float)
H, W, _ = a.shape
bg = np.median(a[5:40, 5:-5].reshape(-1, 3), 0)
land = np.sqrt(((a - bg) ** 2).sum(2)) > 30
topy = np.array([np.argmax(land[:, x]) if land[:, x].any() else H for x in range(W)])
alpha = np.zeros((H, W), bool)
for x in range(W): alpha[topy[x]:, x] = True
y0 = topy.min()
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
p = np.array(im); p[:, :, 3] = np.where(p[:, :, 3] > 110, 255, 0)
rgb = Image.fromarray(p[:, :, :3]).quantize(colors=128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
out = Image.fromarray(np.dstack([np.array(rgb), p[:, :, 3]]), 'RGBA')
out.save(dst)
x = np.array(out).astype(int)
print(dst, out.size, 'Naht', round(float(np.abs(x[:, 0, :3] - x[:, -1, :3]).mean()), 2))
