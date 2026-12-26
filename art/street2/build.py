# Builds intro/street2.webp: Main Street made from the opening's shop pictures (Max, v86 notes).
# Order: Carlsbad lot (from the old painting), Hardware, Blacksmith, Janet's, Saloon+Stable, General Store, Jail, Stef's.
# Each piece is scaled so its porch is the same height (a 6'4" man fits under it), and its boardwalk front lands on F.
# Prints the segment table that town.js uses (TOWN_STREET2).
import json, sys
from PIL import Image
import numpy as np
R = sys.argv[1] if len(sys.argv) > 1 else '.'
F, BELOW, CLEAR, SEAM = 820, 120, 380, 110
TH = F + BELOW
# name, file, crop x0, x1 (in a 1600x900 picture), porch underside y, boardwalk front y
P = [
  ('hardware',   'hardware',      40, 1570, 376, 750),
  ('blacksmith', 'blacksmith',   170, 1430, 370, 770),
  ('janet',      'janet',        240, 1350, 396, 780),
  ('saloon',     'saloon-stable', 50, 1550, 410, 770),
  ('store',      'jail-store',   830, 1530, 375, 720),
  ('jail',       'jail-store',    60,  820, 375, 720),
  ('stef',       'stef',          50, 1550, 360, 760),   # Max v94: Stef's shop at the end
]
pieces = []
# the Carlsbad lot: the right end of the old painting (old y 830 = its boardwalk line), 1.25x
old = Image.open(f'{R}/intro/town.webp').convert('RGB')
k = 1.25; y0 = 830 - F / k; y1 = 830 + BELOW / k
lot = old.crop((2900, int(round(y0)), 4032, int(round(y1)))).resize((int(1132 * k), TH), Image.LANCZOS)
pieces.append(('lot', lot, {'old0': 2900, 'k': k}))
for name, f, x0, x1, under, front in P:
    im = Image.open(f'{R}/intro/fp/{f}.webp').convert('RGB').resize((1600, 900), Image.LANCZOS)
    k = CLEAR / (front - under)
    im = im.crop((x0, 0, x1, 900)); im = im.resize((int(im.width * k), int(900 * k)), Image.LANCZOS)
    top = int(round(front * k)) - F            # where row 0 of the street falls in this piece
    canvas = Image.new('RGB', (im.width, TH))
    if top < 0:                                 # piece too short: fill sky above it from its own top rows
        a = np.asarray(im)
        sky = a[:12].mean(axis=0, keepdims=True).astype(np.uint8)
        fill = np.repeat(sky, -top + 2, axis=0)
        canvas.paste(Image.fromarray(fill), (0, 0))
        canvas.paste(im.crop((0, 0, im.width, TH - (-top))), (0, -top))
        # soften the join between filled sky and the picture
        c = np.asarray(canvas).astype(np.float32); j = -top
        for r in range(16):
            t = r / 16; c[j + r] = c[j - 1] * (1 - t) + c[j + r] * t
        canvas = Image.fromarray(c.astype(np.uint8))
    else:
        canvas.paste(im.crop((0, top, im.width, top + TH)), (0, 0))
    pieces.append((name, canvas, {'k': round(k, 4), 'x0': x0}))
# join with soft seams
W = sum(p[1].width for p in pieces) - SEAM * (len(pieces) - 1)
out = np.zeros((TH, W, 3), np.float32); x = 0; segs = []
for i, (name, im, info) in enumerate(pieces):
    a = np.asarray(im).astype(np.float32); w = a.shape[1]
    if i:
        ramp = np.linspace(0, 1, SEAM)[None, :, None]
        out[:, x:x + SEAM] = out[:, x:x + SEAM] * (1 - ramp) + a[:, :SEAM] * ramp
        out[:, x + SEAM:x + w] = a[:, SEAM:]
    else:
        out[:, :w] = a
    segs.append({'name': name, 'x': x, 'w': w, **info})
    x += w - SEAM
Image.fromarray(out.astype(np.uint8)).save(f'{R}/intro/street2.webp', quality=82, method=4)
print(json.dumps({'W': W, 'H': TH, 'F': F, 'segs': segs}))
