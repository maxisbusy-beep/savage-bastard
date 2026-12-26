# Repaints Angel's SALOON sign as PHARMACY & SALOON in every picture that shows it (Max, 2026-12-26).
# usage: python3 art/signs/pharmacy.py <Arvo Bold .woff2/.ttf> [repo folder]     then run art/street2/build.py
# Run it once, on the SALOON versions of the pictures.
import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
FONT, R = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else '.'
TEXT = 'PHARMACY & SALOON'
# file, letters to wipe out [x0, y0, x1, y1], new text [x0, x1, middle y], paint colour, how to save
JOBS = [
  ('intro/fp/saloon-stable.webp', (311, 101, 606, 168), (250, 668, 133.5), (62, 40, 30), dict(quality=90, method=6)),
  ('intro/town.webp', (1054, 291, 1313, 350), (1018, 1350, 319), (92, 38, 24), dict(quality=90, method=6)),
  ('town.jpg', (742, 204, 926, 247), (717, 951, 225), (92, 38, 24), dict(quality=90)),
]
rng = np.random.default_rng(3)
for f, wipe, (tx0, tx1, ty), col, opt in JOBS:
    im = Image.open(f'{R}/{f}').convert('RGB'); a = np.asarray(im).astype(np.float32).copy()
    x0, y0, x1, y1 = [int(round(v)) for v in wipe]
    # each row is blended from the clean wood just left and right of the old word, a little smoothed so no streaks show
    def side(xa, xb):
        s = np.median(a[y0 - 6:y1 + 6, xa:xb], axis=1); k = np.ones(9) / 9
        return np.stack([np.convolve(s[:, c], k, 'same')[6:-6] for c in range(3)], 1)
    L, Rr = side(x0 - 9, x0 - 1), side(x1 + 1, x1 + 9); u = np.linspace(0, 1, x1 - x0)[None, :, None]
    patch = L[:, None] * (1 - u) + Rr[:, None] * u + rng.normal(0, 1.2, (y1 - y0, x1 - x0, 1))
    feather = np.minimum(1, np.minimum(np.arange(x1 - x0), np.arange(x1 - x0)[::-1]) / 5)[None, :, None]
    a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - feather) + patch * feather
    # the letters, drawn 6x big then shrunk, with little specks of worn paint
    S = 6; big = Image.new('L', (int((tx1 - tx0) * S), int(100 * S)), 0); d = ImageDraw.Draw(big); size = 10
    while d.textlength(TEXT, ImageFont.truetype(FONT, size + 2)) < big.width: size += 2
    d.text((big.width / 2, big.height / 2), TEXT, 255, ImageFont.truetype(FONT, size), anchor='mm', stroke_width=S // 4)
    box = big.getbbox(); m = np.asarray(big.crop((0, box[1], big.width, box[3])))
    speck = rng.random(m.shape) < 0.0006; m = m.copy()
    for yy, xx in zip(*np.nonzero(speck)): m[yy:yy + rng.integers(2, 7), xx:xx + rng.integers(2, 7)] = 90
    h = round(m.shape[0] / S); mask = np.asarray(Image.fromarray(m).resize((round(tx1 - tx0), h), Image.LANCZOS)).astype(np.float32)[..., None] / 255
    top, left = round(ty - h / 2), round(tx0)
    a[top:top + h, left:left + mask.shape[1]] = a[top:top + h, left:left + mask.shape[1]] * (1 - mask) + np.array(col, np.float32) * mask
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'{R}/{f}', **opt)

# the two pictures where the sign hangs at an angle: [left x, top, bottom], [right x, top, bottom] of the board's face
SLANT = [
  ('intro/fp/street.webp', (1794.4, 471.9, 531.3), (1935.6, 376.9, 453.8), (92, 38, 24), dict(quality=90, method=6)),
  ('intro/fly/roof.webp', (1026.5, 372, 404.5), (1096, 405.5, 447.5), (100, 44, 30), dict(quality=90, method=6)),
]
S = 6
for f, (xl, tl, bl), (xr, tr, br), col, opt in SLANT:
    im = Image.open(f'{R}/{f}').convert('RGB'); a = np.asarray(im).astype(np.float32).copy()
    # the flat sign: two lines, letters stretched tall like the old ones
    flat = Image.new('L', (1600, 620), 0); d = ImageDraw.Draw(flat)
    for word, y in (('PHARMACY', 175), ('& SALOON', 445)):
        w = Image.new('L', (1600, 400), 0); ImageDraw.Draw(w).text((800, 200), word, 255, ImageFont.truetype(FONT, 220), anchor='mm', stroke_width=5)
        w = w.crop(w.getbbox()).resize((1330, 215), Image.LANCZOS); flat.paste(w, (135, y - 108), w)
    flat = np.asarray(flat).astype(np.float32) / 255
    x0, x1, y0, y1 = int(xl), int(xr) + 1, int(min(tl, tr)), int(max(bl, br)) + 1
    yy, xx = np.mgrid[y0 * S:y1 * S, x0 * S:x1 * S]; X, Y = (xx + 0.5) / S, (yy + 0.5) / S
    s = (X - xl) / (xr - xl); hl, hr = bl - tl, br - tr
    u = s * hr / ((1 - s) * hl + s * hr); top = tl + (tr - tl) * s; v = (Y - top) / (hl + (hr - hl) * s)
    box = lambda m: m.reshape(y1 - y0, S, x1 - x0, S).mean(axis=(1, 3))[..., None]
    clear = box(((u > 0.06) & (u < 0.94) & (v > 0.12) & (v < 0.88)).astype(np.float32))
    ok = (u >= 0) & (u < 1) & (v >= 0) & (v < 1)
    ink = box(np.where(ok, flat[(np.clip(v, 0, 0.999) * 620).astype(int), (np.clip(u, 0, 0.999) * 1600).astype(int)], 0))
    P = a[y0:y1, x0:x1]; inside = box(ok.astype(np.float32))[..., 0] > 0.99; lum = P.sum(2)
    wood = lambda m: np.median(P[m & inside & (lum > np.percentile(lum[inside], 55))], axis=0)
    su = box(s)[..., 0]; L, Rr = wood(su < 0.4), wood(su > 0.6)
    fill = L + (Rr - L) * np.clip(su, 0, 1)[..., None] + rng.normal(0, 1.5, P.shape[:2])[..., None]
    P = P * (1 - clear) + fill * clear; P = P * (1 - ink) + np.array(col, np.float32) * ink
    a[y0:y1, x0:x1] = P
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'{R}/{f}', **opt)
