// =====================================================================
//  THE SAVAGE BASTARD  -  the town crowd in the opening
//  Passers-by, a mail rider, hens, a vulture, tumbleweeds and a dust devil
//  that make Allen Gulch busy while you walk down Main Street in the intro.
//  (Max: only in the intro, not on the Main Street home screen.)
//  Max's sprite sheets, cut into strips in intro/crowd/ (frames in one row,
//  all facing right; flipped to go left). Everything runs off the intro clock,
//  so skipping around in the intro always shows the same thing.
// =====================================================================

// n = frames in the strip; fps = animation speed
const CROWD_ART = {
  paperboy: { n: 24, fps: 9 }, tonic: { n: 24, fps: 8 }, undertaker: { n: 24, fps: 7 }, lady: { n: 24, fps: 7 },
  farmer: { n: 24, fps: 8 }, prospector: { n: 24, fps: 7 }, rider: { n: 24, fps: 16 }, vulture: { n: 12, fps: 6 },
  devil: { n: 24, fps: 14 }, tumble: { n: 24, fps: 14 },
  hen_stand: { n: 6, fps: 4 }, hen_peck: { n: 6, fps: 9 }, hen_walk: { n: 6, fps: 9 }, hen_flap: { n: 6, fps: 14 },
};
const CROWD_IMG = {};
for (const k in CROWD_ART) { const im = new Image(); im.src = `intro/crowd/${k}.webp?v=1`; CROWD_IMG[k] = im; }

// ---------- on the street (looking down Main Street) ----------
// Max (v94): only one or two people walk; the rest stand about, and when they notice the Savage Bastard
// they look scared and run off down the street. Nobody pops in or out mid-street.
// Spots are fractions of the street picture. y = where the feet touch, h = how tall.
// Walkers cross from one edge of the screen to the other: x0 -> x1, period = seconds between crossings,
// cross = seconds a crossing takes, phase shifts when they start, dir 1 = to the right.
const CROWD_STREET = [
  { key: 'devil',      y: 0.610, h: 0.150, x0: 0.33, x1: 0.68, period: 38, cross: 16, phase: 22, dir: 1, alpha: 0.85 },   // a dust devil spins up and dies down
  { key: 'rider',      y: 0.790, h: 0.290, x0: -0.25, x1: 1.25, period: 17, cross: 1.6, phase: 15.5, dir: 1 },
  { key: 'paperboy',   y: 0.870, h: 0.300, x0: -0.15, x1: 1.15, period: 19, cross: 8, phase: 9, dir: -1 },
  { key: 'tumble',     y: 0.950, h: 0.140, x0: -0.15, x1: 1.15, period: 9,  cross: 3.6, phase: 2,  dir: 1, hop: 1 },
];
// Folks standing about: f = the frame they stand in (feet together), flip = facing left,
// scare = when (intro seconds) they spot him, to = where they run to (far end of the street, by the jail).
const CROWD_STAND = [
  { key: 'lady',       x: 0.45, y: 0.618, h: 0.080, f: 10, flip: false, scare: 1.3, to: [0.41, 0.586] },
  { key: 'prospector', x: 0.57, y: 0.626, h: 0.085, f: 7,  flip: true,  scare: 1.6, to: [0.62, 0.588] },
  { key: 'undertaker', x: 0.36, y: 0.690, h: 0.190, f: 19, flip: false, scare: 1.8, to: [0.40, 0.590] },
  { key: 'tonic',      x: 0.64, y: 0.715, h: 0.190, f: 9,  flip: true,  scare: 1.4, to: [0.60, 0.590] },
  { key: 'farmer',     x: 0.44, y: 0.735, h: 0.190, f: 7,  flip: false, scare: 2.0, to: [0.43, 0.592] },
];
const CROWD_HORIZON = 0.57, CROWD_RUN = 1.7;   // things shrink to nothing at the horizon; seconds a run takes
// draw one frame with its feet on (x, feetY), hS tall, in whatever transform is set
function crowdFrame(key, f, x, feetY, hS, flip, alpha) {
  const img = CROWD_IMG[key], a = CROWD_ART[key]; if (!img || !img.complete || !img.naturalWidth) return;
  const i = ((Math.floor(f) % a.n) + a.n) % a.n, cw = img.naturalWidth / a.n, ch = img.naturalHeight, k = hS / ch;
  ctx.save(); if (alpha !== undefined) ctx.globalAlpha *= alpha;
  ctx.translate(x, feetY); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, i * cw, 0, cw, ch, -cw * k / 2, -ch * k, cw * k, ch * k);
  ctx.restore();
}
function crowdShadow(x, y, w) { ctx.fillStyle = 'rgba(40,20,5,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + w * 0.04, w, w * 0.13, 0, 0, 7); ctx.fill(); }

// Called by the intro while it draws the street. P(fx, fy) turns picture fractions into canvas spots; s = picture height on canvas.
function fpStreetCrowd(t, P, s) {
  // the vulture circles high over town
  const vx = 0.5 + 0.22 * Math.sin(t * 0.16), vy = 0.16 + 0.03 * Math.sin(t * 0.45), vp = P(vx, vy);
  crowdFrame('vulture', t * CROWD_ART.vulture.fps, vp.x, vp.y, 0.055 * s, Math.cos(t * 0.16) < 0);
  // the folks standing about: they spot him, jump, and run off down the street, getting smaller
  for (const c of CROWD_STAND) {
    const q = t - c.scare;
    if (q > 0.35 + CROWD_RUN) continue;   // gone round the corner
    let fx = c.x, fy = c.y, f = c.f, flip = c.flip, lift = 0, a = 1;
    if (q > 0 && q <= 0.35) lift = Math.sin(q / 0.35 * Math.PI) * 0.18;   // startled jump
    if (q > 0.35) {
      const k = (q - 0.35) / CROWD_RUN, e = k * k * (1.6 - 0.6 * k);
      fx = c.x + (c.to[0] - c.x) * e; fy = c.y + (c.to[1] - c.y) * e;
      flip = c.to[0] < c.x; f = c.f + q * CROWD_ART[c.key].fps * 2.6; a = Math.min(1, (1 - k) / 0.3);
      lift = Math.abs(Math.sin(q * 11)) * 0.06;
    } else if (q > 0.2) flip = c.to[0] < c.x;
    const sh = Math.max(0.05, (fy - CROWD_HORIZON) / (c.y - CROWD_HORIZON)), p = P(fx, fy), h = c.h * s * sh;
    ctx.save(); ctx.globalAlpha *= a;
    crowdShadow(p.x, p.y, h * (c.key === 'farmer' || c.key === 'prospector' ? 0.4 : 0.18));
    crowdFrame(c.key, f, p.x, p.y - lift * h, h, flip);
    ctx.restore();
  }
  // the walkers, far to near, so closer ones cover the ones behind them
  for (const c of CROWD_STREET) {
    const q = ((t + c.phase) % c.period + c.period) % c.period; if (q > c.cross) continue;
    const k = q / c.cross, fx = c.dir > 0 ? c.x0 + (c.x1 - c.x0) * k : c.x1 - (c.x1 - c.x0) * k;
    const p = P(fx, c.y), h = c.h * s;
    const hop = c.hop ? Math.abs(Math.sin(q * 4.5)) * h * 0.35 : 0;
    const fade = c.x0 > 0 ? Math.min(1, k / 0.15, (1 - k) / 0.15) : 1;   // only the dust devil starts mid-street: it spins up and dies down
    ctx.save(); ctx.globalAlpha *= fade;
    if (c.key !== 'devil') crowdShadow(p.x, p.y, h * (c.key === 'rider' ? 0.4 : c.hop ? 0.35 : 0.18) * (1 - hop / h * 0.6));
    crowdFrame(c.key, q * CROWD_ART[c.key].fps, p.x, p.y - hop, h, c.dir < 0, c.alpha);
    ctx.restore();
    if (c.key === 'rider') for (let i = 0; i < 5; i++) {   // dust behind the horse
      const dq = (q * 3 + i * 0.2) % 1, dp = P(fx - c.dir * (0.05 + dq * 0.12), c.y);
      ctx.fillStyle = `rgba(225,185,130,${0.35 * (1 - dq)})`; ctx.beginPath(); ctx.arc(dp.x, dp.y - h * 0.08, h * (0.08 + dq * 0.12), 0, 7); ctx.fill();
    }
  }
}

// ---------- in the shop views ----------
// Hens by the stable and outside the jail; a tumbleweed rolls past Jerry's hardware store.
// x, y = spot in the shop picture (fractions); h = height as a share of the screen.
const CROWD_SHOP = {
  'saloon-stable': [ { hen: 1, x: 0.90, y: 0.88, h: 0.085, flip: true, scare: [2.9, 4.6] }, { hen: 1, x: 0.97, y: 0.90, h: 0.08, scare: [3.1, 4.8] } ],
  'jail-store':    [ { hen: 1, x: 0.47, y: 0.87, h: 0.08 }, { hen: 1, x: 0.53, y: 0.89, h: 0.085, flip: true, ph: 1.3 } ],
  'hardware':      [ { tumble: 1, t0: 0.4, cross: 3.4, y: 0.93, h: 0.13 } ],
};
function fpShopCrowd(img, lt, ox, oy, sc) {
  const list = CROWD_SHOP[img]; if (!list) return;
  for (const c of list) {
    if (c.tumble) {
      const q = lt - c.t0; if (q < 0 || q > c.cross) continue;
      const x = ox + (-0.12 + 1.24 * q / c.cross) * W * sc, feet = oy + c.y * H * sc, h = c.h * H * sc, hop = Math.abs(Math.sin(q * 4.5)) * h * 0.35;
      crowdShadow(x, feet, h * 0.35); crowdFrame('tumble', q * 14, x, feet - hop, h, false);
      continue;
    }
    // a hen: stands and pecks; flaps about when the flexing starts
    const x = ox + c.x * W * sc, feet = oy + c.y * H * sc, h = c.h * H * sc, u = Math.max(0, lt) + (c.ph || 0);
    let anim = Math.floor(u / 1.6) % 3 === 1 ? 'hen_stand' : 'hen_peck', dx = 0, lift = 0;
    if (c.scare && lt > c.scare[0] && lt < c.scare[1]) { anim = 'hen_flap'; lift = Math.abs(Math.sin(u * 9)) * h * 0.3; dx = Math.sin((lt - c.scare[0]) * 3) * h * 0.4; }
    crowdShadow(x + dx, feet, h * 0.35);
    crowdFrame(anim, u * CROWD_ART[anim].fps, x + dx, feet - lift, h, c.flip);
  }
}
