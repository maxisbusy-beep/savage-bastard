// =====================================================================
//  THE SAVAGE BASTARD  -  Pick Your Poison (Angel's pharmacy & saloon)
//  Somebody walks in feeling poorly. Angel's bottles are all mixed up:
//  pour until every bottle holds one color, then watch the cure work.
//  (All the words are in lines.js, RX_LINES. The room and bottles are drawn in code for now.)
// =====================================================================

const RX_CAP = 4;                    // how many pours fill a bottle
// The medicines. mark = the little shape on each color, so nobody has to tell colors apart
const RX_MEDS = {
  R: { name: 'Cough Syrup',     c: ['#ff7b6b', '#d92b2b', '#96141c'], mark: 'heart' },
  B: { name: 'Blue Tonic',      c: ['#7cc0ff', '#2a6fdb', '#17408f'], mark: 'drop' },
  G: { name: 'Snake Oil',       c: ['#9be070', '#3f9a35', '#22601f'], mark: 'snake' },
  Y: { name: 'Castor Oil',      c: ['#fff08a', '#f2c31c', '#b8860b'], mark: 'sun' },
  P: { name: 'Nerve Tonic',     c: ['#cf9bff', '#8a3fc7', '#54217f'], mark: 'bolt' },
  O: { name: 'Orange Bitters',  c: ['#ffc07a', '#f07d1a', '#a84c08'], mark: 'diamond' },
  T: { name: 'Foot Soak',       c: ['#9ff5e6', '#22b5a4', '#0f6f68'], mark: 'plus' },
  K: { name: 'Root Beer',       c: ['#a9714a', '#6b3a1c', '#3c1d0b'], mark: 'star' },
  W: { name: 'White Lightning', c: ['#ffffff', '#dfe6ee', '#9fb0c0'], mark: 'moon' },
};
// The patients. b = the bottles (bottom to top), e = empty bottles, par = fewest pours it can be done in, hide = colors stay secret until you reach them.
// cure = what the medicine does to them (see rxPatient). To add one: add it here and in RX_LINES.patients.
const RX_LEVELS = [
  { who: 'farmer',     b: 'RRBB BBRR', e: 1, par: 3, cure: 'float' },
  { who: 'paperboy',   b: 'RGRG RBGB BRGB', e: 2, par: 11, cure: 'grow' },
  { who: 'lady',       b: 'BRYG BRYB YBRY RGGG', e: 2, par: 12, cure: 'burp' },
  { who: 'undertaker', b: 'BRPB RGPY RYBR PBPG GYGY', e: 2, par: 17, cure: 'dance' },
  { who: 'tonic',      b: 'BOPG BROY RPGP OGBR RBPY YOYG', e: 2, par: 21, cure: 'spin' },
  { who: 'german',     b: 'RYGB RPBR PBGY PYPB YGRG', e: 2, par: 17, hide: true, cure: 'glow' },
  { who: 'prospector', b: 'TGGY RBTY BTPG TROO PROP PYGB BOYR', e: 2, par: 22, cure: 'hop' },
  { who: 'wes',        b: 'RYGP YRPG OYBG PBRP OOGB YBOR', e: 2, par: 20, hide: true, cure: 'sway' },
  { who: 'jerry',      b: 'GPPB TBYR TORT GRKT KBPO GPYK OKBY RYGO', e: 2, par: 27, cure: 'bubbles' },
  { who: 'dusty',      b: 'PRBG OGPT YTPB YBKB GYOG TWKO RWPW ORKR KYWT', e: 2, par: 30, hide: true, cure: 'hearts' },
];
const RX_STARS = { silver: 20, gold: 30 };
// pours allowed for the third star
const rxTarget = L => L.par + Math.max(2, Math.ceil(L.par * 0.2)) + (L.hide ? 4 : 0);

function rxSave() { if (!save.remedy) save.remedy = { stars: [], extra: 0 }; return save.remedy; }
function rxStarsTotal() { return RX_LEVELS.reduce((a, L, i) => a + (rxSave().stars[i] || 0), 0); }
function rxResult(i, stars) {
  const sv = rxSave();
  if (i >= RX_LEVELS.length) { sv.extra++; persist(); return; }
  sv.stars[i] = Math.max(sv.stars[i] || 0, stars);
  if (RX_LEVELS.every((L, k) => sv.stars[k] > 0)) {
    save.remedyDone = true; const n = rxStarsTotal();
    medalAward('remedy', n >= RX_STARS.gold ? 3 : n >= RX_STARS.silver ? 2 : 1);
  } else persist();
}

// ---------- the rules ----------
// a bottle is a list of letters, bottom to top. hid = how many of them (from the bottom) are still secret
const rxFull = c => c.length === RX_CAP && c.every(q => q === c[0]);
function rxRun(c, hid = 0) { let k = 0; while (k < c.length - hid && c[c.length - 1 - k] === c[c.length - 1]) k++; return k; }   // how much of the top color would pour
const rxCanPour = (a, b) => a.length > 0 && b.length < RX_CAP && (!b.length || b[b.length - 1] === a[a.length - 1]);
// Finds a way to finish from here: a list of [from, to], or null
function rxSolve(cs, limit = 20000) {
  const st = cs.map(c => c.join('')), seen = new Set(), path = []; let n = 0;
  const go_ = s => {
    if (s.every(c => !c || rxFull([...c]))) return true;
    const key = [...s].sort().join('|'); if (seen.has(key) || ++n > limit) return false; seen.add(key);
    const moves = [];
    for (let i = 0; i < s.length; i++) {
      const a = [...s[i]]; if (!a.length || rxFull(a)) continue;
      const k = rxRun(a); let empty = false;
      for (let j = 0; j < s.length; j++) {
        if (i === j || !rxCanPour(a, [...s[j]])) continue;
        if (!s[j]) { if (empty || k === a.length) continue; empty = true; }      // one empty bottle is as good as another
        const m = Math.min(k, RX_CAP - s[j].length); moves.push([i, j, m, (s[j] ? 10 : 0) + (m === k ? 4 : 0) + (k === a.length ? 6 : 0)]);
      }
    }
    moves.sort((p, q) => q[3] - p[3]);
    for (const [i, j, m] of moves) {
      const x = s.slice(); x[j] = s[j] + s[i].slice(-m); x[i] = s[i].slice(0, -m);
      path.push([i, j]); if (go_(x)) return true; path.pop();
    }
    return false;
  };
  return go_(st) ? path : null;
}
// a new mixed-up shelf for the endless patients (always one that can be finished)
function rxNewLevel(n) {
  const cols = Object.keys(RX_MEDS).sort(() => Math.random() - 0.5).slice(0, n);
  for (;;) {
    const u = cols.flatMap(c => [c, c, c, c]);
    for (let i = u.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [u[i], u[j]] = [u[j], u[i]]; }
    const cs = []; for (let i = 0; i < n; i++) cs.push(u.slice(i * 4, i * 4 + 4));
    if (cs.some(rxFull)) continue;
    const way = rxSolve(cs.concat([[], []])); if (!way) continue;
    const q = pick(RX_LEVELS);
    return { who: q.who, cure: q.cure, b: cs.map(c => c.join('')).join(' '), e: 2, par: Math.round(n * 3.3), hide: Math.random() < 0.4 };
  }
}

// ---------- drawing: bottles ----------
const RX_W = 32, RX_H = 196, RX_U = 42;      // half width, height to the lip, height of one pour
function rxGlassPath() {                     // foot of the bottle at (0, 0), up is minus
  ctx.beginPath(); ctx.moveTo(-RX_W, -RX_H + 8); ctx.lineTo(-RX_W, -16); ctx.quadraticCurveTo(-RX_W, 0, -RX_W + 16, 0);
  ctx.lineTo(RX_W - 16, 0); ctx.quadraticCurveTo(RX_W, 0, RX_W, -16); ctx.lineTo(RX_W, -RX_H + 8); ctx.closePath();
}
function rxMark(kind, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 4;
  let line = false;
  if (kind === 'heart') { ctx.moveTo(0, 9); ctx.bezierCurveTo(-16, -2, -8, -13, 0, -5); ctx.bezierCurveTo(8, -13, 16, -2, 0, 9); }
  else if (kind === 'drop') { ctx.moveTo(0, -11); ctx.bezierCurveTo(12, 3, 8, 10, 0, 10); ctx.bezierCurveTo(-8, 10, -12, 3, 0, -11); }
  else if (kind === 'snake') { line = true; ctx.moveTo(-10, 5); ctx.bezierCurveTo(-6, -10, -2, -8, 0, 0); ctx.bezierCurveTo(2, 8, 6, 9, 10, -5); }
  else if (kind === 'sun') { ctx.arc(0, 0, 5, 0, 7); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.moveTo(Math.cos(a) * 8 + 1.6, Math.sin(a) * 8); ctx.arc(Math.cos(a) * 9, Math.sin(a) * 9, 1.8, 0, 7); } }
  else if (kind === 'bolt') { ctx.moveTo(3, -12); ctx.lineTo(-7, 2); ctx.lineTo(-1, 2); ctx.lineTo(-3, 12); ctx.lineTo(7, -3); ctx.lineTo(1, -3); ctx.closePath(); }
  else if (kind === 'diamond') { ctx.moveTo(0, -11); ctx.lineTo(8, 0); ctx.lineTo(0, 11); ctx.lineTo(-8, 0); ctx.closePath(); }
  else if (kind === 'plus') { ctx.rect(-3.5, -10, 7, 20); ctx.rect(-10, -3.5, 20, 7); }
  else if (kind === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.5 : 11; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); }
  else if (kind === 'moon') { ctx.arc(0, 0, 10, 0.6, 5.2); ctx.quadraticCurveTo(-3, -2, 8, 6); }
  if (line) ctx.stroke(); else ctx.fill();
  ctx.restore();
}
// A tilted bottle's liquid keeps a level surface: find how high it stands at the middle, for this much liquid (h = height it has when upright)
function rxLevel(h, s) {
  let lo = -RX_H * 8, hi = RX_H * 8;
  for (let k = 0; k < 26; k++) {
    const m = (lo + hi) / 2; let a = 0;
    for (let i = 0; i < 16; i++) a += clamp(m + s * ((i + 0.5) / 8 - 1) * RX_W, 0, RX_H);
    if (a / 16 < h) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}
// How far to tip a bottle so this much liquid just reaches the lip
function rxTip(h) { const y = Math.max(h, 3); return Math.min(1.5, Math.atan(2 * y >= RX_H ? (RX_H - y) / RX_W : RX_H * RX_H / (4 * y * RX_W))); }

// layers = [{ q: letter, n: how many pours, secret }], bottom to top. rot = tilt
function rxBottle(x, y, s, layers, o = {}) {
  const rot = o.rot || 0, up = Math.abs(rot) < 0.02;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rxGlassPath(); ctx.fillStyle = 'rgba(240,252,255,0.38)'; ctx.fill();
  if (o.glow) { ctx.save(); ctx.shadowColor = '#ffe14a'; ctx.shadowBlur = 34; ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 12; ctx.stroke(); ctx.restore(); }
  ctx.save(); rxGlassPath(); ctx.clip();
  const slope = Math.tan(clamp(rot, -1.5, 1.5)); let tot = 0; for (const l of layers) tot += l.n;
  let sum = tot;
  for (let i = layers.length - 1; i >= 0; i--) {   // the whole stack in the top color, then the next one down over it...
    const l = layers[i], c = l.secret ? ['#8d8478', '#6a6258', '#453f38'] : RX_MEDS[l.q].c;
    if (l.n <= 0) { sum -= l.n; continue; }
    const m = up ? sum * RX_U : rxLevel(sum * RX_U, slope), wob = up && i === layers.length - 1 ? (o.wob || 0) : 0;
    const yl = m - slope * RX_W, yr = m + slope * RX_W;
    const g = ctx.createLinearGradient(-RX_W, 0, RX_W, 0); g.addColorStop(0, c[2]); g.addColorStop(0.3, c[1]); g.addColorStop(0.62, c[1]); g.addColorStop(1, c[2]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-RX_W, -yl - wob); ctx.quadraticCurveTo(0, -m + wob * 1.5, RX_W, -yr - wob); ctx.lineTo(RX_W, 4); ctx.lineTo(-RX_W, 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = c[0]; ctx.lineWidth = 4; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(-RX_W, -yl - wob); ctx.quadraticCurveTo(0, -m + wob * 1.5, RX_W, -yr - wob); ctx.stroke(); ctx.globalAlpha = 1;
    sum -= l.n;
  }
  if (up) {   // the little shapes
    let b = 0;
    for (const l of layers) {
      for (let k = 0; k < Math.floor(l.n + 0.01); k++) {
        const yy = -(b + k + 0.5) * RX_U;
        if (l.secret) { ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,240,210,0.85)'; ctx.fillText('?', 0, yy + 2); }
        else { ctx.fillStyle = ctx.strokeStyle = l.q === 'W' || l.q === 'Y' ? 'rgba(60,40,20,0.42)' : 'rgba(255,255,255,0.55)'; rxMark(RX_MEDS[l.q].mark, 0, yy, 1); }
      }
      b += l.n;
    }
  }
  ctx.restore();
  // glass: outline, shine and lip
  rxGlassPath(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-RX_W + 10, -RX_H + 28); ctx.lineTo(-RX_W + 10, -34); ctx.stroke();
  ctx.lineWidth = 3; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(RX_W - 9, -RX_H + 30); ctx.lineTo(RX_W - 9, -RX_H + 70); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(225,242,246,0.92)'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(-RX_W - 7, -RX_H, RX_W * 2 + 14, 13, 6); ctx.fill(); ctx.stroke();
  if (o.cork) {
    const k = o.cork, dy = (1 - Math.min(1, k * 4)) * -70;
    ctx.save(); ctx.translate(0, dy);
    const g = ctx.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, '#a87440'); g.addColorStop(0.4, '#dcae74'); g.addColorStop(1, '#8a5a2c');
    ctx.fillStyle = g; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-25, -RX_H - 24); ctx.lineTo(25, -RX_H - 24); ctx.lineTo(21, -RX_H + 2); ctx.lineTo(-21, -RX_H + 2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    const a = clamp(k * 4 - 1, 0, 1);
    if (a > 0) {   // the paper label
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#f4e4bc'; ctx.lineWidth = 3; ctx.fillRect(-RX_W + 2.5, -122, RX_W * 2 - 5, 62); ctx.beginPath(); ctx.moveTo(-RX_W + 2, -122); ctx.lineTo(RX_W - 2, -122); ctx.moveTo(-RX_W + 2, -60); ctx.lineTo(RX_W - 2, -60); ctx.stroke();
      const ws = RX_MEDS[o.med].name.split(' '); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ws.forEach((w, i) => { ctx.font = `15px ${IN_RYE}`; const tw = ctx.measureText(w).width; if (tw > 52) ctx.font = `${Math.floor(15 * 52 / tw)}px ${IN_RYE}`; ctx.fillText(w, 0, -91 + (i - (ws.length - 1) / 2) * 20); });
      ctx.restore();
    }
  }
  ctx.restore();
}

// ---------- drawing: the room (half pharmacy, half saloon) ----------
const RX_BAR = 626;                 // top of the counter
let rxRoomPic = null;
function rxRoom() {
  if (!rxRoomPic) {
    const cvs = document.createElement('canvas'), Z = 1.5; cvs.width = W * Z; cvs.height = H * Z; const g = cvs.getContext('2d'); g.scale(Z, Z);
    let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const box = (x, y, w, h, f, lw = 4) => { g.fillStyle = f; g.fillRect(x, y, w, h); if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.strokeRect(x, y, w, h); } };
    // plank wall
    for (let y = 0; y < 640; y += 40) { box(0, y, W, 40, ['#8a4f2c', '#824829', '#8f5530'][Math.floor(r() * 3)], 0); g.strokeStyle = 'rgba(40,18,6,0.55)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let i = 0; i < 7; i++) { const x = r() * W; g.globalAlpha = 0.4; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y + 8 + r() * 24); g.lineTo(x + 40 + r() * 90, y + 8 + r() * 24); g.stroke(); g.globalAlpha = 1; } }
    // a bottle, jar or jug for the shelves behind
    const jar = (x, y, k) => {
      const col = ['#6b8f4a', '#b5542e', '#3f6f8f', '#c99a3a', '#7a4a86', '#e0d2ae', '#4f8a80'][Math.floor(r() * 7)], h = 40 + r() * 20, w = 13 + r() * 6;
      g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round'; g.fillStyle = col; g.beginPath();
      if (k) { g.moveTo(x - w, y); g.lineTo(x - w, y - h * 0.8); g.lineTo(x + w, y - h * 0.8); g.lineTo(x + w, y); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c9a46a'; g.fillRect(x - w - 2, y - h * 0.8 - 9, w * 2 + 4, 9); g.strokeRect(x - w - 2, y - h * 0.8 - 9, w * 2 + 4, 9); }
      else { g.moveTo(x - w, y); g.lineTo(x - w, y - h * 0.6); g.quadraticCurveTo(x - w, y - h * 0.8, x - 5, y - h * 0.86); g.lineTo(x - 5, y - h * 1.2); g.lineTo(x + 5, y - h * 1.2); g.lineTo(x + 5, y - h * 0.86); g.quadraticCurveTo(x + w, y - h * 0.8, x + w, y - h * 0.6); g.lineTo(x + w, y); g.closePath(); g.fill(); g.stroke(); }
      g.fillStyle = 'rgba(248,236,205,0.9)'; g.fillRect(x - w + 2, y - h * 0.5, w * 2 - 4, h * 0.26); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x - w + 4, y - h * 0.66, 3, h * 0.55);
    };
    const shelf = (x, y, w, k) => { for (let q = x + 24; q < x + w - 14; q += 38 + r() * 8) jar(q, y, k && r() < 0.7); box(x, y, w, 13, '#6b3a1a'); box(x, y + 13, w, 6, 'rgba(30,12,4,0.45)', 0); };
    // left: the pharmacy, jars over little drawers
    box(8, 92, 222, 540, '#5f3418'); [178, 262].forEach(y => shelf(12, y, 214, true));
    for (let q = 0; q < 5; q++) for (let c = 0; c < 4; c++) { const x = 18 + c * 52, y = 296 + q * 66; box(x, y, 46, 58, r() < 0.5 ? '#a8703c' : '#9a6232', 3); g.fillStyle = '#f0dfb5'; g.fillRect(x + 8, y + 10, 30, 15); g.lineWidth = 1.5; g.strokeRect(x + 8, y + 10, 30, 15); g.fillStyle = '#e0b04a'; g.lineWidth = 2; g.beginPath(); g.arc(x + 23, y + 41, 6, 0, 7); g.fill(); g.stroke(); }
    // right: the saloon, whiskey shelves
    box(1030, 92, 242, 540, '#4e2812'); [178, 276, 374, 472].forEach(y => shelf(1034, y, 234, false));
    // the big bar mirror: a calm place to look at the bottles
    const m = g.createLinearGradient(240, 80, 1000, 620); m.addColorStop(0, '#e6e0c6'); m.addColorStop(0.5, '#cfcaae'); m.addColorStop(1, '#b9b596');
    box(240, 78, 780, 552, '#7a4420', 6); box(256, 94, 748, 536, m, 4);
    g.save(); g.beginPath(); g.rect(256, 94, 748, 536); g.clip(); g.fillStyle = 'rgba(255,255,255,0.28)'; for (const [x, w] of [[330, 90], [450, 34], [820, 60]]) { g.beginPath(); g.moveTo(x, 640); g.lineTo(x + 230, 80); g.lineTo(x + 230 + w, 80); g.lineTo(x + w, 640); g.closePath(); g.fill(); } g.restore();
    g.fillStyle = '#e0b04a'; g.strokeStyle = INK; g.lineWidth = 3; for (const [x, y] of [[248, 86], [1012, 86]]) { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.stroke(); }
    // lamp light and dark corners
    let l = g.createRadialGradient(W / 2, 250, 60, W / 2, 300, 760); l.addColorStop(0, 'rgba(255,225,150,0.22)'); l.addColorStop(0.55, 'rgba(255,190,90,0.05)'); l.addColorStop(1, 'rgba(30,10,0,0.5)'); g.fillStyle = l; g.fillRect(0, 0, W, H);
    rxRoomPic = cvs;
  }
  ctx.drawImage(rxRoomPic, 0, 0, W, H);
}
function rxShelf(y, x0 = 262, x1 = 998) {   // the shelf across the mirror
  ctx.fillStyle = 'rgba(40,20,5,0.28)'; ctx.fillRect(x0, y + 16, x1 - x0, 9);
  const g = ctx.createLinearGradient(0, y, 0, y + 17); g.addColorStop(0, '#c08447'); g.addColorStop(1, '#8a5526'); ctx.fillStyle = g; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(x0, y, x1 - x0, 17); ctx.strokeRect(x0, y, x1 - x0, 17);
}
function rxCounter() {
  let g = ctx.createLinearGradient(0, RX_BAR - 14, 0, RX_BAR + 12); g.addColorStop(0, '#d99a58'); g.addColorStop(1, '#9a5f2c');
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.fillStyle = '#6b3a1a'; ctx.fillRect(-5, RX_BAR + 8, W + 10, 120);
  ctx.strokeStyle = 'rgba(30,12,4,0.6)'; ctx.lineWidth = 3; for (let x = 40; x < W; x += 92) { ctx.beginPath(); ctx.moveTo(x, RX_BAR + 12); ctx.lineTo(x, H); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillStyle = g; ctx.fillRect(-5, RX_BAR - 14, W + 10, 26); ctx.strokeRect(-5, RX_BAR - 14, W + 10, 26);
}
function rxStar(x, y, r, on) {
  ctx.fillStyle = on ? '#ffd23a' : 'rgba(60,40,20,0.35)'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, r * 0.12); ctx.lineJoin = 'round'; ctx.beginPath();
  for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

// ---------- drawing: people ----------
// Angel, from her Main Street move. mood: 'calm', 'stern', 'laugh'
const RX_ANGEL = INTRO_ANIM.angel.gag;
function rxAngel(x, feetY, h, mood, mt, t) {
  if (!INTRO_IMG[RX_ANGEL[0]].naturalWidth) return;
  const f = mood === 'stern' ? (mt < 1.6 ? 8 + Math.min(4, Math.floor(mt * 8)) : 6) : mood === 'laugh' ? Math.min(47, 36 + Math.floor(mt * 6)) : mood === 'thumb' ? 16 + Math.min(15, Math.floor(mt * 8)) : 0;
  inFrame(RX_ANGEL, f, x, feetY, h, { sy: 1 + Math.sin(t * 2.2) * 0.005 });
}
const RX_SEAT_H = { farmer: 285, paperboy: 275, lady: 285, tonic: 285, undertaker: 265, prospector: 225 };
const RX_MOUTH = { farmer: [2, 0.62], paperboy: [0, 0.6], lady: [-14, 0.62], tonic: [2, 0.6], undertaker: [-4, 0.6], prospector: [-60, 0.6] };
const RX_LIPS = { german: [0, 212], wes: [0, 208], jerry: [0, 208], dusty: [0, 238] };   // the standing ones: where the mouth is, from the middle of the counter up
// The patient at the counter. state: 'sick', 'drink', 'cured'. ct = seconds since the medicine went down
function rxPatient(L, x, state, t, ct) {
  const who = L.who, seat = RX_SEAT_H[who], bar = RX_BAR - 10;
  let dx = 0, dy = 0, rot = 0, sx = 1, sy = 1; const k = state === 'cured' ? Math.min(1, ct / 0.5) : 0, w = Math.sin(ct * 6);
  if (state === 'sick') {
    rot = Math.sin(t * 1.4) * 0.015;
    if (who === 'paperboy' && t % 2.6 < 0.22) { dy = -26 * Math.sin((t % 2.6) / 0.22 * Math.PI); }        // hic!
    if (who === 'dusty') { const b = Math.pow(Math.max(0, Math.sin(t * 7)), 6) * 0.03; sx += b; sy += b; }  // thump thump
  }
  if (k) switch (L.cure) {
    case 'float': sx = 1 + 0.22 * k + w * 0.02; dy = -k * (60 + Math.sin(ct * 2) * 22); rot = Math.sin(ct * 1.7) * 0.09; break;
    case 'grow': sx = sy = 1 + 0.3 * inBack(k); break;
    case 'burp': if (ct < 1.3) { sx = 1 + Math.sin(ct * 55) * 0.05; sy = 1 - Math.sin(ct * 55) * 0.05; } break;
    case 'dance': dx = Math.sin(ct * 7) * 26; dy = -Math.abs(Math.sin(ct * 7)) * 24; rot = Math.sin(ct * 7) * 0.14; break;
    case 'spin': sx = Math.cos(Math.min(ct, 2.4) * Math.PI * 2.5); break;
    case 'hop': dy = -Math.abs(Math.sin(ct * 8)) * 44; break;
    case 'sway': rot = Math.sin(ct * 2.2) * 0.17; dx = Math.sin(ct * 2.2) * 20; break;
    default: dy = -Math.abs(Math.sin(ct * 4)) * 8;
  }
  ctx.save(); ctx.translate(x + dx, bar + dy);
  if (k && L.cure === 'glow') { const g = ctx.createRadialGradient(0, -200, 20, 0, -200, 210); g.addColorStop(0, 'rgba(255,240,140,0.95)'); g.addColorStop(1, 'rgba(255,230,90,0)'); ctx.fillStyle = g; ctx.fillRect(-220, -420, 440, 440); }
  ctx.rotate(rot); ctx.scale(sx, sy);
  if (seat) {
    ldSeated(who, state === 'sick' ? 2 : state === 'drink' ? 1 : 0, 0, 14, seat);
    if (state === 'drink') { const m = RX_MOUTH[who]; rxBottle(m[0], -seat * m[1] + 82, 0.52, [{ q: 'R', n: 1.4 }, { q: 'G', n: 1.4 }], {}); }
  } else if (who === 'jerry') drawJerryFeet(0, 175, 500, { pose: state === 'sick' ? 3 : state === 'drink' ? 4 : 2, flip: true });
  else inFrame(INTRO_ANIM[who].walk, 0, 0, 185, who === 'dusty' ? 520 : who === 'wes' ? 480 : 465);
  ctx.restore();
  if (state === 'drink' && !seat) { const m = RX_LIPS[who]; rxBottle(x + m[0] - 64, bar - m[1] + 51, 0.42, [{ q: 'R', n: 1.4 }, { q: 'G', n: 1.4 }], { rot: 0.9 }); }   // tipped up to the mouth
  if (k && L.cure === 'bubbles') bubbles(x - 40, bar - 190, ct + 0.6, 12);
  if (k && L.cure === 'hearts') for (let i = 0; i < 8; i++) { const q = (ct * 0.45 + i / 8) % 1; ctx.globalAlpha = Math.min(1, (1 - q) * 2); ctx.fillStyle = '#e8384f'; rxMark('heart', x + Math.sin(i * 2.4 + ct * 2) * 105, bar - 60 - q * 420, 1.6 + (i % 3) * 0.7); ctx.globalAlpha = 1; }
  if (k && L.cure === 'burp' && ct < 1.6) for (let i = 0; i < 6; i++) { const q = clamp(ct * 1.1 - i * 0.08, 0, 1); ctx.fillStyle = `rgba(140,190,70,${0.6 * (1 - q)})`; ctx.beginPath(); ctx.arc(x - 30 - q * 190, bar - 165 - i * 9 + q * (i - 3) * 18, 10 + q * 42, 0, 7); ctx.fill(); }
}

// ---------- the start screen ----------
function RemedyMenu() {
  let t = 0; const sv = rxSave(), boxes = [], bBack = { x: 24, y: 634, w: 230, h: 74 };
  return {
    update(dt) { t += dt; introTrackReady(); townMusicStart(); },
    draw() {
      rxRoom(); ctx.fillStyle = 'rgba(26,15,8,0.42)'; ctx.fillRect(0, 0, W, H);
      rxAngel(160, 860, 690, 'thumb', Math.min(t, 1.9), t); rxCounter();
      bigText(RX_LINES.title.toUpperCase(), 750, 62, 74, '#ffe14a'); bigText(RX_LINES.menu, 750, 126, 30, '#fff3d0');
      boxes.length = 0;
      for (let i = 0; i <= RX_LEVELS.length; i++) {
        const last = i === RX_LEVELS.length, b = last ? { x: 300, y: 528, w: 916, h: 78 } : { x: 300 + (i % 5) * 186, y: 166 + Math.floor(i / 5) * 178, w: 172, h: 164 };
        const st = sv.stars[i] || 0, open = i === 0 || (sv.stars[i - 1] || 0) > 0 || st > 0;
        ctx.fillStyle = open ? (last ? '#e8c060' : '#f0dcae') : '#7d6a4c'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(b.x, b.y, b.w, b.h, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (last) {
          fitFont('bold', Math.round(28 * Math.min(UI, 1.2)), RX_LINES.extra, b.w - 60); ctx.fillText((open ? '' : '🔒 ') + RX_LINES.extra, b.x + b.w / 2, b.y + 26);
          const s2 = open ? RX_LINES.extraSub + (sv.extra ? ` (${sv.extra} cured)` : '') : RX_LINES.extraLocked; fitFont('italic', Math.round(20 * UI), s2, b.w - 60); ctx.fillText(s2, b.x + b.w / 2, b.y + 56);
        } else {
          bigText(String(i + 1), b.x + 28, b.y + 30, 34, open ? '#fff3d0' : '#a89878');
          const nm = open ? RX_LINES.patients[RX_LEVELS[i].who].name : '🔒'; fitFont('bold', Math.round(22 * UI), nm, b.w - 20); ctx.fillStyle = INK; ctx.fillText(nm, b.x + b.w / 2, b.y + 76);
          for (let q = 0; q < 3; q++) rxStar(b.x + b.w / 2 + (q - 1) * 46, b.y + 126, 19, q < st);
        }
        boxes.push({ b, open, i });
      }
      const m = medalOf('remedy'); if (m) drawMedal(290, 678, 20, m, t);
      bigText(`${rxStarsTotal()} of 30 stars  ·  ${nextGoal('remedy')}`, 770, 676, 26, '#fff3d0');
      button(bBack, 'Back to town');
    },
    tap(x, y) {
      if (inside(bBack, x, y)) { sfx('swish'); go(Menu()); return; }
      for (const k of boxes) if (inside(k.b, x, y)) { if (k.open) { sfx('coin'); go(RemedyShop(k.i)); } else sfx('block'); return; }
    },
  };
}

// ---------- the game ----------
// little glugs that climb as the bottle fills
function rxGlug(n, dur, from) {
  if (!ac || ac.state !== 'running') return;
  try {
    const cnt = n * 3;
    for (let i = 0; i < cnt; i++) {
      const at = ac.currentTime + i * dur / cnt, o = ac.createOscillator(), g = ac.createGain(), f = 230 + (from + n * i / cnt) * 75 + Math.random() * 30;
      o.type = 'sine'; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f * 1.9, at + 0.07);
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.16, at + 0.012); g.gain.exponentialRampToValueAtTime(0.001, at + 0.09);
      o.connect(g); g.connect(bus('sfx')); o.start(at); o.stop(at + 0.1);
    }
  } catch (e) {}
}

function RemedyShop(li = 0) {
  const endless = li >= RX_LEVELS.length;
  const L = endless ? rxNewLevel(Math.min(9, 5 + Math.floor(rxSave().extra / 2))) : RX_LEVELS[li], P = RX_LINES.patients[L.who];
  let t = 0, sel = -1, pours = 0, spare = 0, past = [], anims = [], phase = 'play', phT = 0, mood = 'calm', moodT = 0, stars = 0, stuck = false, mug = 0, idle = 0;
  let bot, say = null, answered = false; const pops = [], bits = [], drops = [];
  const bQuit = { x: W - 148, y: 12, w: 134, h: 56 };
  const bUndo = { x: 262, y: 648, w: 180, h: 62 }, bSpare = { x: 458, y: 648, w: 344, h: 62 }, bAgain = { x: 818, y: 648, w: 180, h: 62 };
  const cNext = { x: 660, y: 520, w: 300, h: 84 }, cAgain = { x: 320, y: 520, w: 300, h: 84 };
  const feel = m => { mood = m; moodT = 0; };
  const speak = (who, text, d = 3) => { say = { who, text, t: d }; if (TOWN_VOICES[who]) townBabble(who, text); };

  function place() {   // one row on the counter, or a second row up on the shelf
    const n = bot.length, two = n > 6, top = two ? Math.ceil(n / 2) : 0;
    bot.forEach((b, i) => {
      const up = i < top, cnt = two ? (up ? top : n - top) : n, k = up || !two ? i : i - top, s = two ? 1 : 1.25, gap = Math.min(two ? 122 : 150, 740 / cnt);
      b.tx = 630 + (k - (cnt - 1) / 2) * gap; b.ty = up ? 344 : RX_BAR - 8; b.ts = s; b.gap = gap;
      if (b.x === undefined) { b.x = b.tx; b.y = b.ty; b.s = s; }
    });
  }
  function reset() {
    bot = L.b.split(' ').map(q => ({ c: [...q], hid: L.hide ? RX_CAP - 1 : 0 })); for (let i = 0; i < L.e; i++) bot.push({ c: [], hid: 0 });
    for (const b of bot) { b.lift = 0; b.wob = 0; b.cork = 0; }
    sel = -1; pours = 0; spare = 0; past = []; anims = []; stuck = false; place();
  }
  reset(); speak(L.who, P.sick, 3.2);

  const busy = i => anims.some(a => a.a === i || a.b === i);
  const leaving = i => anims.some(a => a.a === i);
  function pour(a, b) {
    const A = bot[a], B = bot[b], n = Math.min(rxRun(A.c, A.hid), RX_CAP - B.c.length), q = A.c[A.c.length - 1], had = A.c.length, was = B.c.length;
    past.push(bot.map(o => o.c.slice())); pours++; A.c.length = had - n; for (let i = 0; i < n; i++) B.c.push(q);
    // which side to tip from: from where it stands, unless that would hang off the edge
    const dir = A.tx < B.tx || (A.tx === B.tx && B.tx < 630) ? 1 : -1;
    anims.push({ a, b, n, q, had, was, dir, t: 0, in: 0.2, d: 0.14 + n * 0.15, out: 0.2, glug: false });
    sel = -1; stuck = false; idle = 0;
  }
  // what a bottle holds right now, counting what's still in the air
  function layers(i) {
    const b = bot[i], u = b.c.map((q, k) => ({ q, n: 1, secret: k < b.hid }));
    for (const a of anims) {
      const p = clamp((a.t - a.in) / a.d, 0, 1);
      if (a.b === i) { let gone = a.n * (1 - p); for (let k = u.length - 1; k >= 0 && gone > 0; k--) { const m = Math.min(u[k].n, gone); u[k].n -= m; gone -= m; } }
      if (a.a === i && p < 1) u.push({ q: a.q, n: a.n * (1 - p), secret: false });
    }
    const out = []; for (const l of u) { const p = out[out.length - 1]; if (p && p.q === l.q && p.secret === l.secret) p.n += l.n; else if (l.n > 0) out.push(l); }
    return out;
  }
  function landed(a) {
    const A = bot[a.a], B = bot[a.b]; B.wob = 1;
    if (A.hid && A.c.length <= A.hid) { A.hid = Math.max(0, A.c.length - 1); if (A.c.length) { A.wob = 0.6; sfx('hop'); } }
    if (rxFull(B.c) && !B.cork) {
      B.hid = 0; B.cork = 0.01; sfx('punch'); sfx('coin'); pops.push({ x: B.tx, y: B.ty - RX_H * B.ts - 30, txt: RX_MEDS[a.q].name + '!', t: 1.3 });
      for (let i = 0; i < 16; i++) bits.push({ x: B.tx, y: B.ty - RX_H * B.ts, vx: rand(-220, 220), vy: rand(-320, -60), t: 0.8, col: RX_MEDS[a.q].c[i % 2] });
      if (mood !== 'laugh') feel('laugh');
    }
    if (bot.every(b => !b.c.length || (rxFull(b.c)))) { if (anims.every(x => x.done)) win(); return; }
    const move = bot.some((x, i) => x.c.length && !rxFull(x.c) && bot.some((y, j) => i !== j && rxCanPour(x.c, y.c) && !(y.c.length === 0 && rxRun(x.c, x.hid) === x.c.length)));
    if (!move) { stuck = true; feel('stern'); speak('angel', spare ? RX_LINES.stuck[1] : RX_LINES.stuck[0], 4); sfx('block'); }
  }
  function win() {
    phase = 'mix'; phT = 0; sel = -1; mug = 0; say = null; feel('laugh'); sfx('win');
    stars = 1 + (spare ? 0 : 1) + (!spare && pours <= rxTarget(L) ? 1 : 0); rxResult(li, stars);
    bot.forEach((b, i) => { if (b.c.length) for (let k = 0; k < 6; k++) drops.push({ x: b.tx, y: b.ty - RX_H * b.ts, t: -0.35 - i * 0.05 - k * 0.05, q: b.c[0] }); });
  }
  const T_DRINK = 1.7, T_CURE = 2.5, T_BILL = 4.9, T_CARD = 6.7;
  const hitBottle = (x, y) => bot.findIndex(b => Math.abs(x - b.tx) < Math.min(b.gap / 2, 62) && y > b.ty - RX_H * b.ts - 45 && y < b.ty + 18);

  return {
    test: { get bot() { return bot; }, get phase() { return phase; }, get stuck() { return stuck; }, busy: () => anims.length > 0, solve: () => rxSolve(bot.map(b => b.c)), level: L },
    update(dt) {
      t += dt; phT += dt; moodT += dt; idle += dt; introTrackReady(); townMusicStart(); townVoxReady();
      if (mood !== 'calm' && moodT > 2.2) feel('calm');
      if (say && (say.t -= dt) <= 0) { const was = say; say = null; if (was.who === L.who && !answered && phase === 'play') { answered = true; feel('stern'); speak('angel', P.angel, 2.8); } }
      for (const a of anims) {
        a.t += dt; if (!a.glug && a.t > a.in) { a.glug = true; rxGlug(a.n, a.d, a.was); }
        if (!a.done && a.t > a.in + a.d) { a.done = true; landed(a); }
      }
      anims = anims.filter(a => a.t < a.in + a.d + a.out);
      bot.forEach((b, i) => { const k = Math.min(1, dt * 12); b.x += (b.tx - b.x) * k; b.y += (b.ty - b.y) * k; b.s += (b.ts - b.s) * k; b.lift += ((i === sel ? 1 : 0) - b.lift) * Math.min(1, dt * 18); b.wob *= Math.pow(0.03, dt); if (b.cork) b.cork = Math.min(1, b.cork + dt); });
      for (const p of pops) { p.t -= dt; p.y -= 26 * dt; } while (pops.length && pops[0].t <= 0) pops.shift();
      for (const b of bits) { b.t -= dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } for (let i = bits.length - 1; i >= 0; i--) if (bits[i].t <= 0) bits.splice(i, 1);
      if (phase === 'mix') {
        for (const d of drops) { const w = d.t; d.t += dt; if (w < 0.55 && d.t >= 0.55) mug = Math.min(1, mug + 1 / drops.length); }
        if (phT > T_DRINK && phT - dt <= T_DRINK) rxGlug(3, 0.6, 0);
        if (phT > T_CURE && phT - dt <= T_CURE) { sfx(L.cure === 'burp' ? 'bang' : 'win'); speak(L.who, P.cured, 2.35); feel('laugh'); }
        if (phT > T_BILL && phT - dt <= T_BILL) speak('angel', pick(RX_LINES.bill), 1.8);
        if (phT > T_CARD) { phase = 'card'; phT = 0; }
      }
    },
    draw() {
      rxRoom(); if (bot.length > 6) rxShelf(344);
      rxAngel(128, 850, 640, mood, moodT, t);
      const state = phase === 'play' || (phase === 'mix' && phT < T_DRINK) ? 'sick' : phase === 'mix' && phT < T_CURE ? 'drink' : 'cured';
      const px = 1138 + (t < 0.6 ? (1 - inEaseOut(t / 0.6)) * 320 : 0);
      if (state !== 'cured') rxPatient(L, px, state, t, 0);
      rxCounter();
      if (state === 'cured') { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, RX_BAR - 14); ctx.clip(); rxPatient(L, px, state, t, phase === 'mix' ? phT - T_CURE : phT + T_CARD - T_CURE); ctx.restore(); }
      // bottles: the ones being poured go on top
      bot.forEach((b, i) => {
        if (leaving(i)) return;
        const hop = phase === 'mix' && b.c.length ? Math.max(0, Math.sin(clamp(phT * 3 - i * 0.18, 0, 1) * Math.PI)) * 26 : 0;
        ctx.fillStyle = 'rgba(40,20,5,0.25)'; ctx.beginPath(); ctx.ellipse(b.x, b.y + 1, 34 * b.s, 6, 0, 0, 7); ctx.fill();
        rxBottle(b.x, b.y - b.lift * 26 - hop, b.s, layers(i), { wob: Math.sin(t * 16) * b.wob * 6 + Math.sin(t * 1.8 + i) * 0.7, glow: i === sel, cork: b.cork, med: b.c[0] });
      });
      for (const a of anims) {
        const A = bot[a.a], B = bot[a.b], p = clamp((a.t - a.in) / a.d, 0, 1), ls = layers(a.a);
        let h = 0; for (const l of ls) h += l.n;
        const full = rxTip((a.had - a.n * p) * RX_U), k = a.t < a.in ? inEaseIO(a.t / a.in) : a.t > a.in + a.d ? 1 - inEaseIO((a.t - a.in - a.d) / a.out) : 1;
        const r = full * a.dir, s = A.s, lx = B.tx - a.dir * 5, ly = B.ty - RX_H * B.ts - 16;        // the lip hangs just over the other bottle's mouth
        const cx = a.dir * RX_W * s, cy = -RX_H * s, ox = lx - (cx * Math.cos(r) - cy * Math.sin(r)), oy = ly - (cx * Math.sin(r) + cy * Math.cos(r));
        if (a.t >= a.in && p < 1) {   // the stream
          let up = 0; for (const l of layers(a.b)) up += l.n;
          const y1 = B.ty - Math.max(up * RX_U, 5) * B.ts, m = RX_MEDS[a.q].c; ctx.lineCap = 'round';
          for (const [c, w] of [[INK, 13], [m[1], 8], [m[0], 3]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(lx, ly + 2); ctx.quadraticCurveTo(lx + a.dir * 5, ly + 8, lx + a.dir * 5, y1); ctx.stroke(); }
        }
        rxBottle(inLerp(A.tx, ox, k), inLerp(A.ty - 26, oy, k), s, ls, { rot: r * k });
      }
      // the finished medicines fly into the patient's mug
      if (phase === 'mix' && phT < T_DRINK) {
        const mx = 1040, my = RX_BAR - 8;
        ctx.save(); ctx.translate(mx, my); ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(-34, -36, 17, 0, 7); ctx.stroke(); ctx.strokeStyle = '#d9e6ea'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = 'rgba(235,248,252,0.85)'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(-32, -74, 64, 74, 8); ctx.fill();
        const g = ctx.createLinearGradient(0, -70, 0, 0); g.addColorStop(0, '#e85aa8'); g.addColorStop(0.5, '#8a5be0'); g.addColorStop(1, '#3aa86a'); ctx.fillStyle = g; ctx.fillRect(-29, -3 - 62 * mug, 58, 62 * mug); rrect(-32, -74, 64, 74, 8); ctx.stroke(); ctx.restore();
        for (const d of drops) if (d.t > 0 && d.t < 0.55) { const k = d.t / 0.55, x = inLerp(d.x, mx, k), y = inLerp(d.y, my - 50, k) - Math.sin(k * Math.PI) * 150; ctx.fillStyle = RX_MEDS[d.q].c[1]; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill(); ctx.stroke(); }
      }
      for (const b of bits) { ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, 7); ctx.fill(); }
      for (const p of pops) { ctx.globalAlpha = Math.min(1, p.t * 2); inText(p.txt, clamp(p.x, 340, 920), Math.max(120, p.y), 34, '#ffe14a', IN_RYE, 8); ctx.globalAlpha = 1; }
      // the top of the screen
      const u = Math.min(UI, 1.15); plankSign(14, 12, 250 * u, 56); inText(endless ? RX_LINES.extra : `${li + 1}. ${P.name}`, 14 + 125 * u, 42, endless ? 21 : 25, '#ffe7a8', IN_RYE, 6);
      plankSign(bQuit.x, bQuit.y, bQuit.w, bQuit.h); inText('Quit', bQuit.x + 67, bQuit.y + 30, 28, '#ffe7a8', IN_RYE, 6);
      if (phase === 'play') {
        const target = rxTarget(L); bigText(endless ? `Pours: ${pours}` : `Pours: ${pours}   (3 stars: ${target} or less)`, W / 2, 42, 26, pours <= target ? '#fff3d0' : '#ffb08a');
        const pulse = stuck && Math.sin(t * 7) > 0;
        button(bUndo, 'Undo', '', past.length > 0); button(bAgain, 'Start over', '', past.length > 0); button(bSpare, spare ? 'Spare bottle used' : 'Spare bottle', '', !spare);
        if (pulse) { ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 7; for (const b of spare ? [bUndo, bAgain] : [bUndo, bSpare]) { rrect(b.x, b.y, b.w, b.h, 18); ctx.stroke(); } }
        // how to play, on the first patient: a hand shows the next pour
        if (li === 0 && !anims.length && !stuck) {
          const way = rxSolve(bot.map(b => b.c));
          if (way && way.length) {
            const [a, b] = way[0], on = sel < 0 ? a : sel === a ? b : sel, B = bot[on], y = B.ty - RX_H * B.ts - 54 - Math.abs(Math.sin(t * 4)) * 20;
            ctx.fillStyle = '#ffe14a'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(B.tx - 13, y - 48); ctx.lineTo(B.tx + 13, y - 48); ctx.lineTo(B.tx + 13, y - 16); ctx.lineTo(B.tx + 32, y - 16); ctx.lineTo(B.tx, y + 16); ctx.lineTo(B.tx - 32, y - 16); ctx.lineTo(B.tx - 13, y - 16); ctx.closePath(); ctx.fill(); ctx.stroke();
          }
          bigText(sel < 0 ? RX_LINES.how[0] : RX_LINES.how[1], 630, 150, 32); bigText(RX_LINES.how[2], 630, 200, 26, '#fff3d0');
        } else if (L.hide && pours < 2 && !stuck) bigText(RX_LINES.hidden, 630, 116, 26, '#fff3d0');
      }
      if (say) { const me = say.who === 'angel', a = Math.min(1, say.t * 4); ctx.save(); ctx.globalAlpha = a; bubble(say.text, me ? 128 : px, me ? 206 : (RX_SEAT_H[L.who] ? RX_BAR - RX_SEAT_H[L.who] - 14 : 278) - (state === 'cured' && (L.cure === 'float' || L.cure === 'grow') ? 66 : 0), 262); ctx.restore(); }
      if (phase === 'card') {
        const k = inBack(clamp(phT / 0.3, 0, 1)); ctx.fillStyle = `rgba(26,15,8,${0.5 * Math.min(1, phT * 4)})`; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.translate(W / 2, 370); ctx.scale(k, k); ctx.translate(-W / 2, -370);
        ctx.fillStyle = '#f4e4bc'; ctx.strokeStyle = INK; ctx.lineWidth = 7; rrect(280, 110, 720, 525, 22); ctx.fill(); ctx.stroke();
        inText(RX_LINES.cured, W / 2, 175, 66, '#ffe14a', IN_RYE, 11);
        for (let q = 0; q < 3; q++) rxStar(W / 2 + (q - 1) * 130, 292 - (q === 1 ? 14 : 0), 54 * inBack(clamp((phT - 0.3 - q * 0.25) / 0.3, 0, 1)), q < stars);
        ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const l1 = `${pours} pours`, l2 = stars === 3 ? RX_LINES.three : spare ? RX_LINES.noSpare : RX_LINES.fewer.replace('{n}', rxTarget(L));
        fitFont('bold', 34, l1, 640); ctx.fillText(l1, W / 2, 398); fitFont('italic', Math.round(26 * UI), l2, 650); ctx.fillText(l2, W / 2, 450);
        button(cAgain, 'Play again'); button(cNext, li === RX_LEVELS.length - 1 ? 'All patients' : 'Next patient'); ctx.restore();
      }
    },
    down(x, y) {
      if (phase !== 'play') return; idle = 0;
      const i = hitBottle(x, y); if (i < 0) return;
      const b = bot[i];
      if (sel < 0) {
        if (busy(i)) return;
        if (!b.c.length) { sfx('block'); return; }
        if (rxFull(b.c) && !b.hid) { sfx('block'); b.wob = 0.6; return; }
        sel = i; sfx('hop'); return;
      }
      if (i === sel) { sel = -1; sfx('swish'); return; }
      if (!leaving(i) && rxCanPour(bot[sel].c, b.c)) { pour(sel, i); return; }
      if (!busy(i) && b.c.length && !rxFull(b.c)) { sel = i; sfx('hop'); }     // not a match: pick that one up instead
      else { sfx('block'); b.wob = 0.6; }
    },
    tap(x, y) {
      if (phase !== 'card' && inside(bQuit, x, y)) { sfx('swish'); go(RemedyMenu()); return; }
      if (phase === 'mix' && phT > 0.6) { if (phT < T_CURE) phT = T_CURE - 0.001; else { phase = 'card'; phT = 0; say = null; } return; }
      if (phase === 'card') {
        if (phT < 0.4) return;
        if (inside(cAgain, x, y)) { sfx('coin'); go(RemedyShop(li)); } else if (inside(cNext, x, y)) { sfx('coin'); go(li === RX_LEVELS.length - 1 ? RemedyMenu() : RemedyShop(endless ? li : li + 1)); }
        return;
      }
      if (phase !== 'play' || anims.length) return;
      if (inside(bUndo, x, y) && past.length) {
        const p = past.pop(); p.forEach((c, i) => { const b = bot[i]; b.c = c; if (!rxFull(c)) b.cork = 0; }); pours = Math.max(0, pours - 1); sel = -1; stuck = false; sfx('swish');
      } else if (inside(bAgain, x, y) && past.length) { const sp = spare; bot.forEach((b, i) => { b.c = i < past[0].length ? past[0][i] : []; if (!rxFull(b.c)) b.cork = 0; }); past = []; pours = 0; sel = -1; stuck = false; spare = sp; sfx('swish'); }
      else if (inside(bSpare, x, y) && !spare) { spare = 1; bot.push({ c: [], hid: 0, lift: 0, wob: 0, cork: 0 }); for (const p of past) p.push([]); stuck = false; sel = -1; place(); sfx('coin'); speak('angel', pick(RX_LINES.spare), 2.4); }
    },
  };
}
