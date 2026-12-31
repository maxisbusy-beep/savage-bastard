# Cut Gemini's 3-beard sheet (bronze, silver, gold on green) into beards.webp: 3 cells, plus the mouth-hole anchor.
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src, out = sys.argv[1], sys.argv[2]
a = np.array(Image.open(src).convert('RGB')).astype(np.int16)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
green = (g - np.maximum(r, b)) > 40
alpha = np.where(green, 0, 255).astype(np.uint8)
# soften the edge and pull green spill out of edge pixels
edge = ndimage.binary_dilation(green, iterations=2) & ~green
a2 = a.copy(); spill = edge & (g > np.maximum(r, b)); a2[..., 1] = np.where(spill, np.maximum(r, b), g)
lab, n = ndimage.label(~green)
sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)); keep = [i + 1 for i in np.argsort(sizes)[::-1][:3]]
boxes = sorted([ndimage.find_objects((lab == k).astype(int))[0] for k in keep], key=lambda s: s[1].start)
cw = max(s[1].stop - s[1].start for s in boxes) + 8; ch = max(s[0].stop - s[0].start for s in boxes) + 8
sheet = Image.new('RGBA', (cw * 3, ch), (0, 0, 0, 0)); anchors = []
for i, s in enumerate(boxes):
    sub = np.dstack([a2[s].clip(0, 255).astype(np.uint8), alpha[s]])
    m = alpha[s] > 0
    holes = ndimage.binary_fill_holes(m) & ~m
    hl, hn = ndimage.label(holes)
    if hn:
        big = 1 + int(np.argmax(ndimage.sum(holes, hl, range(1, hn + 1))))
        cy, cx = ndimage.center_of_mass(hl == big)
        sub[..., 3][hl == big] = 0
    else: cy, cx = m.shape[0] * 0.35, m.shape[1] / 2
    ox = (cw - sub.shape[1]) // 2; oy = (ch - sub.shape[0]) // 2
    sheet.paste(Image.fromarray(sub, 'RGBA'), (i * cw + ox, oy))
    anchors.append((round((ox + cx) / cw, 3), round((oy + cy) / ch, 3)))
sheet.save(out, quality=90, method=6)
print('cell', cw, ch, 'mouth anchors', anchors)
