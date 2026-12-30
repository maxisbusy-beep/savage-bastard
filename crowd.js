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
  { key: 'rider',      y: 0.606, h: 0.100, x0: 0.35, x1: 0.65, period: 17, cross: 1.5, phase: 15.5, dir: 1, clip: [0.393, 0.607] },   // gallops along the cross street in front of the jail, between the corners
  { key: 'paperboy',   y: 0.870, h: 0.300, x0: -0.15, x1: 1.15, period: 19, cross: 8, phase: 9, dir: -1 },
  { key: 'tumble',     y: 0.950, h: 0.140, x0: -0.15, x1: 1.15, period: 9,  cross: 3.6, phase: 2,  dir: 1, hop: 1 },
];
// Folks standing about: f = the frame they stand in (feet together), flip = facing left,
// scare = when (intro seconds) they spot him: only the head turns (hf = head share of the picture, nx = neck offset),
// then they run into a gap between two buildings: to = the gap's mouth, edge = the corner of the nearer building
// they slip behind (side -1 = the gap is to the left of the street, 1 = to the right).
const CROWD_STAND = [
  { key: 'lady',       x: 0.46, y: 0.618, h: 0.080, f: 10, flip: true,  scare: 1.3, hf: 0.2,  nx: 0.02, to: [0.40, 0.604], edge: 0.393, side: -1 },
  { key: 'prospector', x: 0.55, y: 0.626, h: 0.085, f: 7,  flip: false, scare: 1.6, hf: 0.22, nx: 0.12, to: [0.60, 0.604], edge: 0.607, side: 1 },
  { key: 'undertaker', x: 0.40, y: 0.690, h: 0.190, f: 19, flip: true,  scare: 1.8, hf: 0.2,  nx: 0.0,  to: [0.355, 0.646], edge: 0.346, side: -1 },
  { key: 'tonic',      x: 0.57, y: 0.700, h: 0.185, f: 9,  flip: false, scare: 1.4, hf: 0.2,  nx: 0.0,  to: [0.65, 0.646], edge: 0.658, side: 1 },
  { key: 'farmer',     x: 0.46, y: 0.735, h: 0.190, f: 7,  flip: true,  scare: 2.0, hf: 0.22, nx: 0.12, to: [0.36, 0.650], edge: 0.346, side: -1 },
];
const CROWD_HORIZON = 0.53, CROWD_LOOK = 0.7, CROWD_RUN = 1.5;   // sizes shrink toward the horizon; seconds they stare; seconds a run takes
// draw one frame with its feet on (x, feetY), hS tall, in whatever transform is set
function crowdFrame(key, f, x, feetY, hS, flip, alpha, head) {
  const img = CROWD_IMG[key], a = CROWD_ART[key]; if (!img || !img.complete || !img.naturalWidth) return;
  const i = ((Math.floor(f) % a.n) + a.n) % a.n, cw = img.naturalWidth / a.n, ch = img.naturalHeight, k = hS / ch;
  ctx.save(); if (alpha !== undefined) ctx.globalAlpha *= alpha;
  ctx.translate(x, feetY); if (flip) ctx.scale(-1, 1);
  if (!head || !head.ang) ctx.drawImage(img, i * cw, 0, cw, ch, -cw * k / 2, -ch * k, cw * k, ch * k);
  else {
    // only the head turns (Max v138: "their head should move when they see me, but not their body")
    const hf = head.hf, nx = (head.nx || 0) * cw * k, ny = -ch * k * (1 - hf);
    ctx.drawImage(img, i * cw, ch * hf, cw, ch * (1 - hf), -cw * k / 2, ny, cw * k, ch * k * (1 - hf));
    ctx.save(); ctx.translate(nx, ny); ctx.rotate(head.ang);
    ctx.drawImage(img, i * cw, 0, cw, ch * hf + 1, -cw * k / 2 - nx, -ch * k * hf, cw * k, ch * k * hf + k);
    ctx.restore();
  }
  ctx.restore();
}
function crowdShadow(x, y, w) { ctx.fillStyle = 'rgba(40,20,5,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + w * 0.04, w, w * 0.13, 0, 0, 7); ctx.fill(); }

// Called by the intro while it draws the street. P(fx, fy) turns picture fractions into canvas spots; s = picture height on canvas.
function fpStreetCrowd(t, P, s) {
  // the vulture circles high over town
  const vx = 0.5 + 0.22 * Math.sin(t * 0.16), vy = 0.16 + 0.03 * Math.sin(t * 0.45), vp = P(vx, vy);
  crowdFrame('vulture', t * CROWD_ART.vulture.fps, vp.x, vp.y, 0.055 * s, Math.cos(t * 0.16) < 0);
  // the folks standing about: they spot him, stare (only the head turns), then run into a gap between buildings
  for (const c of CROWD_STAND) {
    const q = t - c.scare, run = q - CROWD_LOOK;
    if (run > CROWD_RUN) continue;   // gone between the buildings
    let fx = c.x, fy = c.y, f = c.f, flip = c.flip, head = null;
    if (q > 0 && run <= 0) {   // a quick turn of the head toward him, then a frozen stare
      const u = q / 0.18; head = { hf: c.hf, nx: c.nx, ang: (u < 1 ? u : 1 + Math.sin(Math.min(1, (u - 1) * 0.5) * Math.PI) * 0.15) * 0.16 * (c.flip ? 1 : -1) };
    }
    if (run > 0) {
      // to the mouth of the gap, then on past the corner of the nearer building
      const k = run / CROWD_RUN, e = k < 0.6 ? k / 0.6 : 1, past = k < 0.6 ? 0 : (k - 0.6) / 0.4;
      fx = c.x + (c.to[0] - c.x) * e + c.side * past * 0.07; fy = c.y + (c.to[1] - c.y) * e;
      flip = c.side < 0; f = c.f + run * CROWD_ART[c.key].fps * 2.6;
    }
    const sh = Math.max(0.05, (fy - CROWD_HORIZON) / (c.y - CROWD_HORIZON)), p = P(fx, fy), h = c.h * s * sh;
    ctx.save();
    if (run > 0) {   // the nearer building hides them once they pass its corner
      const e = P(c.edge, 0).x; ctx.beginPath();
      if (c.side < 0) ctx.rect(e, -H * 2, W * 4, H * 4); else ctx.rect(-W * 4, -H * 2, e + W * 4, H * 4);
      ctx.clip();
    }
    crowdShadow(p.x, p.y, h * (c.key === 'farmer' || c.key === 'prospector' ? 0.4 : 0.18));
    crowdFrame(c.key, f, p.x, p.y - (run > 0 ? Math.abs(Math.sin(run * 11)) * 0.05 * h : 0), h, flip, undefined, head);
    ctx.restore();
  }
  // the walkers, far to near, so closer ones cover the ones behind them
  for (const c of CROWD_STREET) {
    const q = ((t + c.phase) % c.period + c.period) % c.period; if (q > c.cross) continue;
    const k = q / c.cross, fx = c.dir > 0 ? c.x0 + (c.x1 - c.x0) * k : c.x1 - (c.x1 - c.x0) * k;
    const p = P(fx, c.y), h = c.h * s;
    const hop = c.hop ? Math.abs(Math.sin(q * 4.5)) * h * 0.35 : 0;
    const fade = c.key === 'devil' ? Math.min(1, k / 0.15, (1 - k) / 0.15) : 1;   // only the dust devil starts mid-street: it spins up and dies down
    ctx.save(); ctx.globalAlpha *= fade;
    if (c.clip) { const l = P(c.clip[0], 0).x, r = P(c.clip[1], 0).x; ctx.beginPath(); ctx.rect(l, -H * 2, r - l, H * 4); ctx.clip(); }
    if (c.key !== 'devil') crowdShadow(p.x, p.y, h * (c.key === 'rider' ? 0.4 : c.hop ? 0.35 : 0.18) * (1 - hop / h * 0.6));
    crowdFrame(c.key, q * CROWD_ART[c.key].fps, p.x, p.y - hop, h, c.dir < 0, c.alpha);
    if (c.key === 'rider') for (let i = 0; i < 5; i++) {   // dust behind the horse
      const dq = (q * 3 + i * 0.2) % 1, dp = P(fx - c.dir * (0.05 + dq * 0.12) * c.h / 0.29, c.y);
      ctx.fillStyle = `rgba(225,185,130,${0.35 * (1 - dq)})`; ctx.beginPath(); ctx.arc(dp.x, dp.y - h * 0.08, h * (0.08 + dq * 0.12), 0, 7); ctx.fill();
    }
    ctx.restore();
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
