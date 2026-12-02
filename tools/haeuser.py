# Schneidet die ChatGPT-Häuser aus und rechnet sie auf Spielgröße herunter.
# Sommer- und Winterbild eines Hauses werden mit demselben Ausschnitt und Maßstab verarbeitet,
# damit beide Versionen exakt gleich groß sind und an derselben Stelle stehen.
# Aufruf: python3 tools/haeuser.py <Sommer-Ordner> <Winter-Ordner> img/haeuser [name=<Ordner> ...]
#   z. B. weihnachten=… fruehling=… herbst=… halloween=…  (Dateien jeweils 01.png .. 11.png)
import sys, os, numpy as np
from PIL import Image
from collections import deque

# Zielhöhe in Spielpixeln je Haus (nach Stockwerken geschätzt, bezogen auf das Sommerbild)
H = {1: 58, 2: 56, 3: 100, 4: 60, 5: 84, 6: 100, 7: 82, 8: 84, 9: 96, 10: 86, 11: 100}

def bgmask(a):
    h, w, _ = a.shape
    corners = np.array([a[3, 3], a[3, w - 4], a[h - 4, 3], a[h - 4, w - 4]], float)
    bg = np.median(corners, 0)
    d = np.sqrt(((a.astype(float) - bg) ** 2).sum(2))
    cand = d < 38
    m = np.zeros((h, w), bool); q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if cand[y, x] and not m[y, x]: m[y, x] = 1; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if cand[y, x] and not m[y, x]: m[y, x] = 1; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and cand[ny, nx] and not m[ny, nx]: m[ny, nx] = 1; q.append((ny, nx))
    return m

def bbox(m):
    ys, xs = np.where(~m)
    return ys.min(), ys.max() + 1, xs.min(), xs.max() + 1

def shrink(a, m, box, scale, out):
    y0, y1, x0, x1 = box
    rgba = np.dstack([a, (~m * 255).astype(np.uint8)])[y0:y1, x0:x1]
    tw, th = round((x1 - x0) * scale), round((y1 - y0) * scale)
    pre = Image.fromarray(rgba, 'RGBA').convert('RGBa').resize((tw, th), Image.BOX).convert('RGBA')
    p = np.array(pre); p[:, :, 3] = np.where(p[:, :, 3] > 110, 255, 0)
    rgb = Image.fromarray(p[:, :, :3]).quantize(colors=96, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    Image.fromarray(np.dstack([np.array(rgb), p[:, :, 3]]), 'RGBA').save(out)
    return tw, th

src_s, src_w, dst = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(dst + '/sommer', exist_ok=True); os.makedirs(dst + '/winter', exist_ok=True)
for i in range(1, 12):
    a_s = np.array(Image.open(f'{src_s}/{i:02d}.png').convert('RGB'))
    a_w = np.array(Image.open(f'{src_w}/{i:02d}.png').convert('RGB'))
    if a_w.shape != a_s.shape:  # z. B. 1 Pixel Unterschied: auf Sommergröße bringen
        a_w = np.array(Image.fromarray(a_w).resize((a_s.shape[1], a_s.shape[0]), Image.NEAREST))
    m_s, m_w = bgmask(a_s), bgmask(a_w)
    bs, bw = bbox(m_s), bbox(m_w)
    scale = H[i] / (bs[1] - bs[0])
    box = (min(bs[0], bw[0]), max(bs[1], bw[1]), min(bs[2], bw[2]), max(bs[3], bw[3]))
    s1 = shrink(a_s, m_s, box, scale, f'{dst}/sommer/{i:02d}.png')
    s2 = shrink(a_w, m_w, box, scale, f'{dst}/winter/{i:02d}.png')
    print(i, s1, s2)

# Weitere Versionen (z. B. weihnachten=Ordner fruehling=Ordner herbst=Ordner halloween=Ordner):
# eigener Ausschnitt, danach exakt auf die Größe der Winterversion, damit alle Versionen gleich groß sind.
# Fehlende Häuser werden übersprungen (im Spiel gilt dann Sommer bzw. Winter).
for arg in sys.argv[4:]:
    name, src_x = arg.split('=', 1) if '=' in arg else ('weihnachten', arg)
    os.makedirs(dst + '/' + name, exist_ok=True)
    for i in range(1, 12):
        f = f'{src_x}/{i:02d}.png'
        if not os.path.exists(f):
            print(i, name, 'fehlt'); continue
        a_x = np.array(Image.open(f).convert('RGB'))
        m_x = bgmask(a_x); bx = bbox(m_x)
        ref = Image.open(f'{dst}/winter/{i:02d}.png')
        out = f'{dst}/{name}/{i:02d}.png'
        shrink(a_x, m_x, bx, ref.height / (bx[1] - bx[0]), out)
        im = Image.open(out)
        if im.size != ref.size: im.resize(ref.size, Image.NEAREST).save(out)
        print(i, name, ref.size)
