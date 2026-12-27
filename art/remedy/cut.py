# Cuts the townsfolk sheets (3 poses on green or magenta: sick, drinking, cured) and the room painting for Pick Your Poison.
# usage: python3 cut.py <folder with room.png and <who>-sheet.png> <output folder>
# Each cell is lined up on the waist: bottom of the cell = where the body is cut off, middle of the cell = middle of the body.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
src, out = sys.argv[1], sys.argv[2]
WAIST = {'farmer': [603, 603, 603], 'paperboy': [634, 634, 634], 'lady': [600, 600, 600], 'undertaker': [656, 656, 656], 'tonic': [604, 564, 558], 'prospector': [560, 560, 560],
         'german': [600, 600, 600], 'wes': [648, 648, 648], 'jerry': [630, 630, 630], 'dusty': [626, 626, 626]}
Image.open(f'{src}/room.png').convert('RGB').resize((1280, 720), Image.LANCZOS).save(f'{out}/room.webp', quality=88, method=6)
for who, waist in WAIST.items():
    if not os.path.exists(f'{src}/{who}-sheet.png'): continue
    im = np.asarray(Image.open(f'{src}/{who}-sheet.png').convert('RGB')).astype(int); r, g, b = im[..., 0], im[..., 1], im[..., 2]
    pink = im[5, 5, 0] > 150                                    # these were painted on magenta (green caps, olive ponchos)
    ex = np.minimum(r, b) - g if pink else g - np.maximum(r, b)  # how green (or magenta): 0 = art, 100+ = background
    alpha = np.clip((95 - ex) / 60, 0, 1); solid = ndimage.binary_opening(alpha > 0.5, iterations=1)
    lab, n = ndimage.label(solid); size = ndimage.sum(solid, lab, range(1, n + 1)); obj = ndimage.find_objects(lab)
    big = sorted(np.argsort(size)[::-1][:3], key=lambda i: obj[i][1].start); keep = [lab == i + 1 for i in big]
    mid = [(obj[i][1].start + obj[i][1].stop) / 2 for i in big]
    for i in range(n):
        if i not in big and size[i] > 25: keep[int(np.argmin([abs((obj[i][1].start + obj[i][1].stop) / 2 - m) for m in mid]))] |= lab == i + 1
    rgb = im.copy(); edge = alpha < 1; near = ndimage.binary_dilation(alpha < 0.5, iterations=3); fix = near | edge
    if pink:
        over = np.where(fix, np.maximum(ex, 0), 0); rgb[..., 0] -= over; rgb[..., 2] -= over
    else: rgb[..., 1] = np.where(fix, np.minimum(g, np.maximum(r, b)), g)
    if who == 'farmer':                                         # his happy face came out sunburnt: back to his own skin color
        box = np.zeros(r.shape, bool); box[225:380, 1025:1185] = True
        k = ndimage.gaussian_filter(((r - g > 75) & (r > 150) & box).astype(float), 2); lift = (r - g - 62) * 0.55 * k
        rgb[..., 1] = np.clip(rgb[..., 1] + np.maximum(lift, 0), 0, 255); rgb[..., 2] = np.clip(rgb[..., 2] + np.maximum(lift, 0) * 0.75, 0, 255)
    if who == 'german':                                         # he came out too pale when sick: back to his own skin color
        def skin(boxes):
            m = np.zeros(r.shape, bool)
            for x0, y0, x1, y1 in boxes: m[y0:y1, x0:x1] = True
            return m & (r - b > 28) & (r > 95) & (r - g > 12) & (alpha == 1)
        a, z = skin([(186, 195, 306, 340), (118, 215, 185, 350), (248, 500, 347, 602)]), skin([(1050, 190, 1165, 325)])
        gain = np.median(im[z], 0) / np.median(im[a], 0); w = ndimage.gaussian_filter(a.astype(float), 1.2)[..., None] * 0.85
        rgb = np.clip(rgb * (1 + (gain - 1) * w), 0, 255).astype(int)
    cells = []
    for m, w in zip(keep, waist):
        m = ndimage.binary_dilation(m, iterations=2); ys, xs = np.where(m); low = np.where(m[w - 40:w].any(0))[0]
        x0, x1 = xs.min(), xs.max() + 1; c = (x0 + x1) // 2 if who == 'prospector' else int((low.min() + low.max()) / 2) if who != 'tonic' else int(np.median(np.where(m[ys.min():w])[1]))
        cells.append((m, c, x0, x1, ys.min(), w))
    half = max(max(c - x0, x1 - c) for _, c, x0, x1, _, _ in cells) + 3; high = max(w - t for *_, t, w in cells) + 3
    strip = Image.new('RGBA', (half * 6, high)); rgba = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    for i, (m, c, x0, x1, t, w) in enumerate(cells):
        a = rgba.copy(); a[..., 3] = np.where(m, a[..., 3], 0); strip.paste(Image.fromarray(a).crop((c - half, w - high, c + half, w)), (i * half * 2, 0))
    strip.save(f'{out}/seat-{who}.webp', quality=88, method=6); print(who, 'cell', half * 2, high, 'sick pose height', cells[0][5] - cells[0][4], os.path.getsize(f'{out}/seat-{who}.webp') // 1024, 'KB')
