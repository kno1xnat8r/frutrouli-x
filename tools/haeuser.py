# Schneidet die ChatGPT-Häuser aus und rechnet sie auf Spielgröße herunter.
# Aufruf: python3 tools/haeuser.py <Ordner mit 01.png..11.png> img/haeuser/sommer
import sys, numpy as np
from PIL import Image
from collections import deque
src, out = sys.argv[1], sys.argv[2]
# Zielhöhe in Spielpixeln je Haus (nach Stockwerken geschätzt)
H = {1:58, 2:56, 3:100, 4:60, 5:84, 6:100, 7:82, 8:84, 9:96, 10:86, 11:100}
def bgmask(a):
    h,w,_=a.shape
    corners=np.array([a[3,3],a[3,w-4],a[h-4,3],a[h-4,w-4]],float)
    bg=np.median(corners,0)
    d=np.sqrt(((a.astype(float)-bg)**2).sum(2))
    cand=d<38
    m=np.zeros((h,w),bool); q=deque()
    for x in range(w):
        for y in (0,h-1):
            if cand[y,x] and not m[y,x]: m[y,x]=1; q.append((y,x))
    for y in range(h):
        for x in (0,w-1):
            if cand[y,x] and not m[y,x]: m[y,x]=1; q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny,nx=y+dy,x+dx
            if 0<=ny<h and 0<=nx<w and cand[ny,nx] and not m[ny,nx]: m[ny,nx]=1; q.append((ny,nx))
    return m
for i in range(1,12):
    im=Image.open(f'{src}/{i:02d}.png').convert('RGB'); a=np.array(im)
    m=bgmask(a)
    ys,xs=np.where(~m); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    rgba=np.dstack([a,(~m*255).astype(np.uint8)])[y0:y1,x0:x1]
    th=H[i]; tw=round(rgba.shape[1]*th/rgba.shape[0])
    img=Image.fromarray(rgba,'RGBA')
    # Alpha vor dem Verkleinern vormultiplizieren, damit keine hellen Ränder entstehen
    pre=img.convert('RGBa').resize((tw,th),Image.BOX).convert('RGBA')
    p=np.array(pre); alpha=p[:,:,3]
    p[:,:,3]=np.where(alpha>110,255,0)
    rgb=Image.fromarray(p[:,:,:3]).quantize(colors=96,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
    o=np.dstack([np.array(rgb),p[:,:,3]])
    Image.fromarray(o,'RGBA').save(f'{out}/{i:02d}.png')
    print(i,(tw,th))
