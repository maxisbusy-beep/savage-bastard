// =====================================================================
//  THE SAVAGE BASTARD  -  Carlsbad (the old homestead on Main Street)
//  You start one job, and just before it's finished, another one starts.
//  Nothing ever gets finished. You win by moving out of the house.
//  (All the words are in lines.js, FIX_LINES. The art is a drawn stand-in for now.)
// =====================================================================

const FX = {
  ground: 600,                                                   // where boots touch the yard
  x: { house: 200, fort: 780, stove: 1400, pile: 2000, stove2: 2620, gate: 3260 },
  mistake: 0.25,                                                 // every goof costs a quarter of a year
  tempted: 1,                                                    // going back for "just one more nail" costs a whole year
  silver: 3, gold: 1,                                            // years late allowed for each medal (less than this)
};
// The jobs, in order. to = how done it gets before something else comes up. n = how many good taps it takes.
const FX_STEPS = [
  { p: 'fort',   to: 90, n: 6, age: 8 },
  { p: 'stove',  to: 92, n: 6, age: 10 },
  { p: 'pile',   to: 94, n: 8, age: 12 },
  { p: 'fort',   to: 98, n: 2, age: 14 },
  { p: 'stove2', to: 91, n: 5, age: 15 },
  { p: 'pile',   to: 97, n: 2, age: 16, quick: true },
  { p: 'stove',  to: 97, n: 1, age: 16, quick: true },
  { p: 'fort',   to: 99, n: 1, age: 17, quick: true },
  { p: 'stove2', to: 99, n: 1, age: 17, quick: true },
];
const FX_KIND = { fort: 'nail', stove: 'pipe', stove2: 'pipe', pile: 'climb' };

function fixerResult(late) {
  if (!save.fixer) save.fixer = { best: null, plays: 0 };
  save.fixer.plays++;
  const age = 18 + Math.floor(late);
  if (save.fixer.best === null || age < save.fixer.best) save.fixer.best = age;
  save.fixerDone = true;
  const m = late < FX.gold ? 3 : late < FX.silver ? 2 : 1;
  medalAward('fixer', m);                                        // also saves
  return m;
}

// ---------- drawing helpers (x, y = bottom middle of the thing) ----------
function fxBoard(x, y, w, h, tone = 0) {
  if (h > w ? prop('beam', x + w / 2, y + h / 2, { w: h, h: w, rot: Math.PI / 2 }) : prop('beam', x + w / 2, y + h / 2, { w, h })) return;
  ctx.fillStyle = ['#a8703c', '#97602f', '#b57e48'][tone % 3]; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(60,30,8,0.35)'; ctx.lineWidth = 2; ctx.beginPath();
  if (h > w) { ctx.moveTo(x + w * 0.35, y + 8); ctx.quadraticCurveTo(x + w * 0.6, y + h / 2, x + w * 0.4, y + h - 8); }
  else { ctx.moveTo(x + 8, y + h * 0.4); ctx.quadraticCurveTo(x + w / 2, y + h * 0.7, x + w - 8, y + h * 0.45); }
  ctx.stroke();
}
// Max's painted house and fort: 4 cells (house, bare posts, platform, finished fort), 1.5 px per unit, foot of the thing at (200, 366)
const FX_ART = new Image(); FX_ART.src = 'carlsbad.webp?v=1';
function fxArt(cell, x0 = -200, y0 = -366, x1 = 200, y1 = 8) {  // the whole cell, or just the part inside a box
  if (FX_ART.naturalWidth) ctx.drawImage(FX_ART, cell * 600 + (x0 + 200) * 1.5, (y0 + 366) * 1.5, (x1 - x0) * 1.5, (y1 - y0) * 1.5, x0, y0, x1 - x0, y1 - y0);
}
const FX_POSTS = [[-140, -100], [96, 145], [-95, -60], [55, 88]], FX_WALL = [-146, -111, -80, -48, -17, 15, 47, 79];   // left and right edges in the painting
// The fort: four walls, eight feet up, on four posts. pct = how done, wob = how much it sways
function fxFort(x, y, pct, wob = 0) {
  ctx.save(); ctx.translate(x, y);
  ctx.transform(1, 0, -wob * 0.035, 1, 0, 0);
  // wall boards go up left to right. The last one never quite makes it.
  const planks = pct < 25 ? 0 : Math.min(8, Math.floor((pct - 25) / 8.2) + 1);
  if (pct < 20) for (let i = clamp(Math.ceil(pct / 5), 1, 4) - 1; i >= 0; i--) fxArt(1, FX_POSTS[i][0], -366, FX_POSTS[i][1], 8);
  else if (planks < 8) {
    fxArt(2);
    if (planks) {
      fxArt(3, FX_WALL[0], -330, FX_WALL[planks], -193);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let i = 0; i < planks; i++) if (i !== 2 && i !== 4) { ctx.moveTo(FX_WALL[i] + 3, -330); ctx.lineTo(FX_WALL[i + 1] - 2, -330); }
      ctx.stroke();
    }
    if (pct >= 60) { ctx.save(); ctx.beginPath(); ctx.moveTo(-200, -204); ctx.lineTo(-128, -204); ctx.lineTo(-153, 8); ctx.lineTo(-200, 8); ctx.clip(); fxArt(3); ctx.restore(); }   // ladder
  } else {
    fxArt(3);
    ctx.setLineDash([8, 7]); ctx.strokeStyle = 'rgba(26,15,8,0.6)'; ctx.lineWidth = 3; ctx.strokeRect(81, -328, 26, 130); ctx.setLineDash([]);
  }
  ctx.restore();
}
// A Franklin stove. pipes = list of sideways offsets, one per section already up.
const FX_STOVE_TOP = 156, FX_PIPE_H = 36;
function fxStove(x, y, pct, pipes, t, second) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  if (prop(second ? 'stove2' : 'stove', 0, 4, { w: 178, h: 166, ay: 1 })) {
    if (pct > 0) {   // fire behind the opening: a glow and soft flames
      ctx.save(); ctx.beginPath(); ctx.moveTo(-46, -54); ctx.lineTo(-46, -92); ctx.quadraticCurveTo(-40, -113, 0, -114); ctx.quadraticCurveTo(43, -113, 47, -92); ctx.lineTo(47, -54); ctx.closePath(); ctx.clip();
      const gl = ctx.createRadialGradient(0, -56, 4, 0, -62, 62); gl.addColorStop(0, `rgba(255,170,60,${0.85 + Math.sin(t * 11) * 0.1})`); gl.addColorStop(1, 'rgba(160,40,10,0.25)'); ctx.fillStyle = gl; ctx.fillRect(-50, -118, 100, 66);
      for (const [col, k, w] of [['#d9481c', 1, 13], ['#f58a26', 0.72, 10], ['#ffd766', 0.42, 7]]) { ctx.fillStyle = col; for (let i = 0; i < 6; i++) {
        const fx = -34 + i * 13.5, fh = (34 + Math.sin(t * 7 + i * 2.1) * 9 + Math.sin(t * 13 + i) * 4) * k, sway = Math.sin(t * 5 + i * 1.7) * 4;
        ctx.beginPath(); ctx.moveTo(fx - w, -52); ctx.bezierCurveTo(fx - w, -52 - fh * 0.5, fx - 2 + sway, -52 - fh * 0.6, fx + sway, -52 - fh); ctx.bezierCurveTo(fx + 3 + sway, -52 - fh * 0.6, fx + w, -52 - fh * 0.5, fx + w, -52); ctx.fill(); } }
      ctx.restore();
    }
    pipes.forEach((o, i) => fxPipe(o, -FX_STOVE_TOP - i * FX_PIPE_H));
    ctx.restore(); return;
  }
  const iron = ctx.createLinearGradient(-85, 0, 85, 0); iron.addColorStop(0, second ? '#6a4a42' : '#3d4147'); iron.addColorStop(0.4, second ? '#9a7264' : '#6d747d'); iron.addColorStop(1, second ? '#4a322c' : '#2b2e33');
  ctx.fillStyle = '#24262a'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 62, -28); ctx.quadraticCurveTo(s * 92, -18, s * 78, 0); ctx.lineTo(s * 58, 0); ctx.quadraticCurveTo(s * 64, -14, s * 46, -28); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = iron; rrect(-80, -122, 160, 98, 10); ctx.fill(); ctx.stroke();
  rrect(-94, -FX_STOVE_TOP, 188, 20, 6); ctx.fill(); ctx.stroke();
  rrect(-100, -36, 200, 16, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1c0d06'; ctx.beginPath(); ctx.moveTo(-54, -38); ctx.lineTo(-54, -78); ctx.quadraticCurveTo(0, -118, 54, -78); ctx.lineTo(54, -38); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (pct > 0) for (let i = 0; i < 5; i++) { // fire
    const fh = 26 + Math.sin(t * 9 + i * 2) * 8; ctx.fillStyle = i % 2 ? '#ffb52e' : '#f0622a';
    ctx.beginPath(); ctx.moveTo(-40 + i * 17, -40); ctx.quadraticCurveTo(-38 + i * 17, -40 - fh, -30 + i * 17, -44 - fh); ctx.quadraticCurveTo(-20 + i * 17, -40 - fh * 0.5, -22 + i * 17, -40); ctx.fill();
  }
  pipes.forEach((o, i) => fxPipe(o, -FX_STOVE_TOP - i * FX_PIPE_H));
  ctx.restore();
}
function fxPipe(x, y) {
  if (prop('pipe', x, y - FX_PIPE_H - 9, { w: 56, h: 140, ay: 0, part: [0, 0, 1, 0.2] })) { prop('pipe', x, y, { w: 56, h: 140, ay: 1, part: [0, 0.82, 1, 1] }); return; }
  const g = ctx.createLinearGradient(x - 26, 0, x + 26, 0); g.addColorStop(0, '#4a4f55'); g.addColorStop(0.35, '#a5adb5'); g.addColorStop(1, '#3a3e43');
  ctx.fillStyle = g; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.fillRect(x - 24, y - FX_PIPE_H, 48, FX_PIPE_H); ctx.strokeRect(x - 24, y - FX_PIPE_H, 48, FX_PIPE_H);
  ctx.fillRect(x - 28, y - 10, 56, 10); ctx.strokeRect(x - 28, y - 10, 56, 10);
}
// One piece of perfectly good stuff, middle at (x, y)
function fxJunk(kind, x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  if (prop(kind, 0, 0, { w: { wheel: 92, barrel: 66, crate: 74, anvil: 98, shoe: 56, bucket: 60, rail: 150 }[kind], rot: kind === 'rail' ? 0.27 : 0 })) { ctx.restore(); return; }
  if (kind === 'wheel') {
    ctx.strokeStyle = INK; ctx.lineWidth = 15; ctx.beginPath(); ctx.arc(0, 0, 38, 0, 7); ctx.stroke(); ctx.strokeStyle = '#a8703c'; ctx.lineWidth = 8; ctx.stroke();
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; for (const [c, w] of [[INK, 9], ['#b57e48', 4]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 33, Math.sin(a) * 33); ctx.lineTo(-Math.cos(a) * 33, -Math.sin(a) * 33); ctx.stroke(); } }
    ctx.fillStyle = '#6b4220'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill(); ctx.stroke();
  } else if (kind === 'barrel') {
    ctx.fillStyle = '#8f5a2c'; ctx.beginPath(); ctx.moveTo(-26, -38); ctx.quadraticCurveTo(-40, 0, -26, 38); ctx.lineTo(26, 38); ctx.quadraticCurveTo(40, 0, 26, -38); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#5b636b'; ctx.lineWidth = 7; for (const by of [-20, 20]) { ctx.beginPath(); ctx.moveTo(-31, by); ctx.lineTo(31, by); ctx.stroke(); }
  } else if (kind === 'crate') {
    ctx.fillStyle = '#b57e48'; ctx.fillRect(-36, -32, 72, 64); ctx.strokeRect(-36, -32, 72, 64); ctx.beginPath(); ctx.moveTo(-36, -32); ctx.lineTo(36, 32); ctx.moveTo(36, -32); ctx.lineTo(-36, 32); ctx.stroke();
  } else if (kind === 'anvil') {
    ctx.fillStyle = '#5b636b'; ctx.beginPath(); ctx.moveTo(-46, -24); ctx.lineTo(34, -24); ctx.lineTo(34, -6); ctx.lineTo(14, 2); ctx.lineTo(14, 14); ctx.lineTo(28, 26); ctx.lineTo(-26, 26); ctx.lineTo(-14, 14); ctx.lineTo(-14, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (kind === 'shoe') {
    ctx.lineCap = 'round'; for (const [c, w] of [[INK, 17], ['#8a929a', 9]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, -2, 20, Math.PI * 0.8, Math.PI * 2.2); ctx.lineTo(13, 26); ctx.stroke(); }
  } else if (kind === 'bucket') {
    ctx.fillStyle = '#9aa3ab'; ctx.beginPath(); ctx.moveTo(-28, -24); ctx.lineTo(28, -24); ctx.lineTo(20, 28); ctx.lineTo(-20, 28); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -24, 24, Math.PI, 0); ctx.stroke();
  } else if (kind === 'rail') {
    ctx.fillStyle = '#7a5a4a'; ctx.fillRect(-80, -8, 160, 16); ctx.strokeRect(-80, -8, 160, 16); ctx.fillStyle = '#c9bfb4'; ctx.fillRect(-78, -8, 156, 5);
  }
  ctx.restore();
}
const FX_JUNK = ['wheel', 'barrel', 'crate', 'anvil', 'shoe', 'bucket', 'rail'];
// The pile: the same heap every time (no flicker), wide at the bottom. grow: 0..1
const FX_HEAP = (() => {
  const a = []; let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let row = 0; row < 8; row++) { const n = 7 - Math.floor(row * 0.75), half = 225 - row * 25; for (let i = 0; i < n; i++) a.push({ row, k: FX_JUNK[Math.floor(r() * 7)], x: n > 1 ? -half + i * (2 * half / (n - 1)) + (r() - 0.5) * 24 : 0, y: -30 - row * 38 + (r() - 0.5) * 14, rot: (r() - 0.5) * 1.1, s: 0.9 + r() * 0.35 }); }
  return a;
})();
function fxPile(x, y, grow) {
  const rows = grow * 8;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#5a3a1e'; ctx.beginPath(); ctx.moveTo(-250, 0); ctx.quadraticCurveTo(-120, -40 - rows * 36, 0, -40 - rows * 37); ctx.quadraticCurveTo(120, -40 - rows * 36, 250, 0); ctx.closePath(); ctx.fill();
  for (const j of FX_HEAP) if (j.row < rows) fxJunk(j.k, j.x, j.y, j.s, j.rot);
  ctx.restore();
}
function fxHouse(x, y, t, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 3; i++) { const k = (t * 0.25 + i / 3) % 1; ctx.fillStyle = `rgba(245,235,220,${0.45 * (1 - k)})`; ctx.beginPath(); ctx.arc(84 + k * 40, -355 - k * 90, 12 + k * 22, 0, 7); ctx.fill(); }
  fxArt(0);
  ctx.restore();
}
function fxGate(x, y, t) {
  fxBoard(x - 110, y - 250, 24, 250, 0); fxBoard(x + 90, y - 250, 24, 250, 1);
  ctx.save(); ctx.translate(x, y - 262); ctx.rotate(Math.sin(t * 1.4) * 0.015); if (!prop('board', 0, 38, { w: 262, h: 104, ay: 1, part: [0, 0.18, 1, 1] })) fxBoard(-130, -32, 260, 64, 2); inText(FIX_LINES.gate, 0, 2, 27, '#ffe7a8', IN_RYE, 6); ctx.restore();
}
function fxSuitcase(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 5;
  if (prop('suitcase', 0, 8, { w: 92, ay: 1 })) { ctx.restore(); return; }
  ctx.beginPath(); ctx.arc(0, -46, 13, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#9a4f2a'; rrect(-42, -46, 84, 52, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e2b45a'; for (const bx of [-28, 18]) { ctx.fillRect(bx, -46, 10, 52); ctx.strokeRect(bx, -46, 10, 52); }
  ctx.restore();
}
function fxHammer(x, y, rot, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 4;
  if (prop('hammer', 0, -30, { h: 108, ay: 0 })) { ctx.restore(); return; }
  ctx.fillStyle = '#b57e48'; ctx.fillRect(-5, -10, 10, 84); ctx.strokeRect(-5, -10, 10, 84);
  ctx.fillStyle = '#7d868e'; rrect(-30, -28, 60, 24, 5); ctx.fill(); ctx.stroke(); ctx.restore();
}
// The yard: mesas from Max's Main Street painting, then sand
function fxYard(camX, t) {
  const img = INTRO_IMG.town, HZ = 470;
  ctx.fillStyle = '#f6c878'; ctx.fillRect(0, 0, W, H);
  if (img.complete && img.naturalWidth) { const k = 1.75, sx = 2930 + clamp(camX / 3400, 0, 1) * (770 - W / k); ctx.drawImage(img, sx, 613 - HZ / k, W / k, HZ / k, 0, 0, W, HZ); }
  const g = ctx.createLinearGradient(0, HZ, 0, H); g.addColorStop(0, '#e9bd7c'); g.addColorStop(0.45, '#dba55f'); g.addColorStop(1, '#bd8341');
  ctx.fillStyle = g; ctx.fillRect(0, HZ, W, H - HZ);
  // low dunes along the edge of the yard, so the painting doesn't end in a straight cut
  const dune = x => HZ - 24 - Math.sin(x * 0.011) * 7 - Math.sin(x * 0.027 + 2) * 4;
  ctx.beginPath(); ctx.moveTo(-10, HZ + 2); for (let x = -10; x <= W + 10; x += 15) ctx.lineTo(x, dune(x + camX)); ctx.lineTo(W + 10, HZ + 2); ctx.closePath(); ctx.fillStyle = '#e9bd7c'; ctx.fill();
  ctx.beginPath(); for (let x = -10; x <= W + 10; x += 15) ctx.lineTo(x, dune(x + camX)); ctx.strokeStyle = 'rgba(120,70,30,0.55)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(90,50,15,0.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 60; i++) { const wx = i * 71 % 4200 - 300, sx = wx - camX, yy = 500 + (i * 53) % 205; if (sx < -60 || sx > W + 60) continue; ctx.beginPath(); ctx.moveTo(sx, yy); ctx.quadraticCurveTo(sx + 18, yy - 5, sx + 38, yy + 1); ctx.stroke(); }
  // back fence, with a few gaps nobody got around to
  for (let i = -3; i < 40; i++) { const sx = i * 92 - camX; if (sx < -100 || sx > W + 20) continue; if (PROPS_IMG.naturalWidth) { if ((i + 40) % 7 !== 3) prop('fence', sx + 6, 506, { w: 121, h: 78, ax: 0.133, ay: 1 }); continue; } fxBoard(sx, 440, 12, 62, i + 6); if ((i + 40) % 7 !== 3) { fxBoard(sx + 6, 452, 92, 9, 1); fxBoard(sx + 6, 476, 92, 9, 2); } }
}

// ---------- the start screen (it says there's one job) ----------
function FixerMenu() {
  let t = 0;
  const bPlay = { x: W / 2 + 40, y: 500, w: 380, h: 110 }, bBack = { x: 24, y: 610, w: 260, h: 84 };
  return {
    update(dt) { t += dt; },
    draw() {
      fxYard(0, t); fxHouse(290, 610, t, 1.25); drawMustache(560, 640, 0.8, { t, fuzz: true });
      bigText('CARLSBAD', W / 2 + 230, 110, 84, '#ffe14a');
      FIX_LINES.menu.forEach((l, i) => bigText(l, W / 2 + 230, 215 + i * 52 * Math.min(UI, 1.2), 34, '#fff3d0'));
      const m = medalOf('fixer');
      if (m) { for (let k = 1; k <= 3; k++) drawMedal(W / 2 + 160 + (k - 1) * 70, 420, 24, m >= k ? k : 0, t + k); bigText(bestText('fixer') + '  ·  ' + nextGoal('fixer'), W / 2 + 230, 468, 22, '#fff3d0'); }
      button(bPlay, 'Get to work', FIX_LINES.menuSub);
      button(bBack, 'Back to town');
    },
    tap(x, y) {
      if (inside(bBack, x, y)) { sfx('swish'); go(Menu()); return; }
      if (inside(bPlay, x, y)) { sfx('coin'); go(FixerUpper()); }
    },
  };
}

// ---------- the game ----------
function FixerUpper(startStep = 0) {
  let t = 0, si = -1, step = null, phase = 'walk', phT = 0, late = 0, camX = 0, done = 0, shake = 0, wob = 0, taught = {}, goofs = 0;
  const pct = { fort: 0, stove: 0, pile: 0, stove2: 0 }, pipes = { stove: [], stove2: [] };
  const me = { x: 420, y: FX.ground, vy: 0, flip: false, walking: false, squash: 0, swing: 0, stun: 0 };
  let ring = 0, nail = null, slideT = 0, drop = null, rung = 0, holds = null, swapT = 0, card = null, medal = 0;
  let junk = [], junkAt = 0, tempt = null, tempted = {};
  const pops = [], bits = [], puffs = [];
  const bQuit = { x: W - 150, y: 16, w: 134, h: 56 };
  const pop = (x, y, txt, col = '#ffe14a') => pops.push({ x, y, txt, col, t: 1.1 });    // x, y in the yard
  const chips = (x, y, n = 8, col = '#d9a35f') => { for (let i = 0; i < n; i++) bits.push({ x, y, vx: rand(-260, 260), vy: rand(-420, -120), r: rand(3, 8), t: 0.8, col }); };
  const age = () => (step ? step.age : 18) + Math.floor(late);
  const kind = () => FX_KIND[step.p];
  const speed = () => 1 + si * 0.05;
  const standX = () => step.p === 'pile' ? FX.x.pile : FX.x[step.p] - (kind() === 'pipe' ? 190 : 215);

  function newNail() { // somewhere different on the fort each time
    const spots = [[-118, -110], [118, -150], [-90, -262], [0, -196], [60, -290], [-20, -230], [98, -250], [124, -280]];
    nail = { x: FX.x.fort + spots[(done + (si > 0 ? 5 : 0)) % 8][0], y: FX.ground + spots[(done + (si > 0 ? 5 : 0)) % 8][1] }; ring = 0;
  }
  function newHolds() { holds = { good: Math.random() < 0.5 ? -1 : 1, a: pick(FX_JUNK.slice(0, 4)), b: pick(FX_JUNK.slice(0, 4)) }; swapT = 0; }
  function startStep_() {
    si++; step = FX_STEPS[si]; phase = 'walk'; phT = 0; done = 0; card = null; drop = null; nail = null; holds = null;
    me.y = FX.ground;
  }
  function beginWork() {
    phase = 'work'; phT = 0; me.walking = false; me.flip = false;
    if (kind() === 'nail') newNail();
    if (kind() === 'pipe') slideT = 0;
    if (kind() === 'climb') { rung = step.quick ? 5 : 0; newHolds(); }
  }
  function goof(x, y, words) { late += FX.mistake; goofs++; shake = 0.3; sfx('hit'); pop(x, y, pick(words), '#ff7a4d'); }
  function good() {
    done++; const from = step.from;
    pct[step.p] = Math.round(from + (step.to - from) * done / step.n);
    taught[kind()] = true;
    if (done >= step.n) { phase = 'almost'; phT = 0; }
    else if (kind() === 'nail') newNail(); else if (kind() === 'climb') newHolds();
  }
  function act(x) {
    if (me.stun > 0) return;
    const k = kind();
    if (k === 'nail') {
      const off = Math.abs(ringR() - 30); me.swing = 0.22;
      if (off < 17) { sfx('punch'); chips(nail.x, nail.y); wob = 1; me.squash = 0.5; pop(nail.x, nail.y - 50, off < 6 ? 'BULLSEYE!' : pick(FIX_LINES.good)); good(); }
      else { goof(nail.x, nail.y - 50, FIX_LINES.nailMiss); me.stun = 0.5; ring = 0; }
    } else if (k === 'pipe' && !drop) {
      drop = { x: pipeX(), y: FX.ground - FX_STOVE_TOP - 312, vy: 0 };
      sfx('swish');
    } else if (k === 'climb') {
      const side = x + camX < FX.x.pile ? -1 : 1;
      if (side === holds.good) { rung++; sfx('hop'); me.squash = -0.6; chips(FX.x.pile + side * 60, climbY(), 4); good(); }
      else { goof(FX.x.pile, climbY() - 170, FIX_LINES.slide); rung = Math.max(0, rung - 1); me.stun = 0.45; chips(FX.x.pile + side * 90, climbY(), 12, '#8a929a'); newHolds(); }
    }
  }
  const ringR = () => 120 - (ring % 1) * 115;
  const pipeX = () => Math.sin(slideT * 2.1 * speed()) * 175;
  const climbY = () => FX.ground - 8 - rung * 37;

  function updateWork(dt) {
    const k = kind();
    if (k === 'nail') ring += dt / (1.35 / speed());
    if (k === 'pipe') {
      const pp = pipes[step.p], topY = FX.ground - FX_STOVE_TOP - pp.length * FX_PIPE_H;
      if (!drop) slideT += dt;
      else {
        drop.vy += 2600 * dt; drop.y += drop.vy * dt;
        const under = pp.length ? pp[pp.length - 1] : 0, X = FX.x[step.p];
        if (!drop.miss && drop.y >= topY) {
          if (Math.abs(drop.x - under) < 42) { pp.push(drop.x); drop = null; sfx('block'); chips(X + pp[pp.length - 1], topY, 6, '#c9d0d6'); pop(X + 90, topY - 20, Math.abs(pp[pp.length - 1] - under) < 9 ? 'PERFECT!' : pick(FIX_LINES.good)); good(); }
          else { drop.miss = true; }
        }
        if (drop && drop.y > FX.ground) { goof(X + drop.x, FX.ground - 60, FIX_LINES.pipeMiss); chips(X + drop.x, FX.ground, 10, '#c9d0d6'); drop = null; }
      }
    }
    if (k === 'climb') { swapT += dt; if (swapT > 2.4 / speed()) { holds.good *= -1; swapT = 0; sfx('swish'); } }
  }
  function startExit() {
    phase = 'exit'; phT = 0; step = null; me.x = FX.x.house + 60; me.y = FX.ground; me.vy = 0; junk = []; junkAt = me.x + 620; tempt = null;
  }
  function updateExit(dt) {
    if (me.stun <= 0) me.x += 285 * dt;
    me.walking = me.y >= FX.ground; me.vy += 2300 * dt; me.y = Math.min(FX.ground, me.y + me.vy * dt); if (me.y >= FX.ground) me.vy = 0;
    if (me.x + 750 > junkAt && junkAt < FX.x.gate - 150) { junk.push({ x: me.x + 1000, k: pick(['wheel', 'barrel', 'wheel', 'bucket']), rot: 0, hit: false }); junkAt = me.x + 750 + rand(480, 640); }
    for (const j of junk) {
      j.x -= 130 * dt; j.rot -= 130 * dt / 34;
      if (!j.hit && Math.abs(j.x - me.x) < 48 && me.y > FX.ground - 52) { j.hit = true; me.stun = 0.5; goof(me.x, me.y - 190, FIX_LINES.trip); }
    }
    junk = junk.filter(j => j.x > camX - 200);
    if (tempt) { tempt.t += dt; if (me.x > FX.x[tempt.p] + 170) { tempt = null; pop(me.x + 60, 330, pick(FIX_LINES.resisted), '#b8f07a'); } }
    else for (const p of ['fort', 'stove', 'pile', 'stove2']) if (!tempted[p] && me.x > FX.x[p] - 260 && me.x < FX.x[p]) { tempted[p] = true; tempt = { p, t: 0 }; sfx('coin'); }
    if (me.x >= FX.x.gate + 60) { phase = 'end'; phT = 0; me.walking = false; medal = fixerResult(late); sfx('win'); }
  }
  const temptBox = () => ({ x: W / 2 - 190 + Math.sin(tempt.t * 2.2) * 150, y: 190 + Math.sin(tempt.t * 3.1) * 25, w: 470, h: 116 });

  startStep_(); step.from = 0;
  if (startStep) { // test shortcut: skip ahead
    for (let i = 0; i < Math.min(startStep, FX_STEPS.length); i++) { const s = FX_STEPS[i]; pct[s.p] = s.to; if (pipes[s.p]) for (let q = 0; q < s.n; q++) pipes[s.p].push(rand(-12, 12)); }
    if (startStep >= FX_STEPS.length) { si = FX_STEPS.length; startExit(); } else { si = startStep - 1; startStep_(); step.from = pct[step.p]; }
  }

  return {
    update(dt) {
      t += dt; phT += dt; introTrackReady(); townMusicStart();
      shake = Math.max(0, shake - dt); wob *= Math.pow(0.12, dt); me.squash *= Math.pow(0.005, dt); me.swing = Math.max(0, me.swing - dt); me.stun = Math.max(0, me.stun - dt);
      for (const p of pops) { p.t -= dt; p.y -= 45 * dt; } for (let i = pops.length - 1; i >= 0; i--) if (pops[i].t <= 0) pops.splice(i, 1);
      for (const b of bits) { b.t -= dt; b.vy += 1100 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } for (let i = bits.length - 1; i >= 0; i--) if (bits[i].t <= 0) bits.splice(i, 1);
      // smoke out of any stove that has a pipe
      for (const k of ['stove', 'stove2']) if (pipes[k].length && Math.random() < dt * 4) { const pp = pipes[k]; puffs.push({ x: FX.x[k] + pp[pp.length - 1], y: FX.ground - FX_STOVE_TOP - pp.length * FX_PIPE_H, t: 0 }); }
      for (const p of puffs) { p.t += dt; p.y -= 55 * dt; p.x += 22 * dt; } while (puffs.length && puffs[0].t > 2) puffs.shift();
      if (phase === 'walk') {
        const to = standX(), d = to - me.x; me.walking = true; me.flip = d < 0;
        me.x += clamp(d, -1, 1) * Math.min(Math.abs(d), (step.quick ? 1500 : 620) * dt);
        if (Math.abs(to - me.x) < 2) beginWork();
      } else if (phase === 'work') updateWork(dt);
      else if (phase === 'almost') { if (phT > (step.quick ? 0.45 : 0.9)) { phase = 'switch'; phT = 0; card = FIX_LINES.steps[si]; sfx('bang'); } }
      else if (phase === 'switch') {
        if (phT > (si + 1 >= FX_STEPS.length ? 2.8 : step.quick ? 1.7 : 1e9)) this.nextStep();
      } else if (phase === 'exit') updateExit(dt);
      if (phase === 'work' && kind() === 'climb') { me.x = FX.x.pile + (rung % 2 ? 26 : -26) * (rung ? 1 : 0); me.y += (climbY() - me.y) * Math.min(1, dt * 14); }
      const focus = phase === 'exit' ? me.x - 330 : phase === 'end' ? me.x - 640 : FX.x[step.p] - W / 2 - (step.p === 'pile' ? 0 : 60);
      camX += (clamp(focus, 0, 2900) - camX) * Math.min(1, dt * (phase === 'exit' ? 6 : 5));
    },
    nextStep() {
      if (si + 1 >= FX_STEPS.length) { si++; startExit(); return; }
      startStep_(); step.from = pct[step.p];
    },
    draw() {
      ctx.save(); if (shake > 0) ctx.translate(rand(-8, 8) * shake * 3, rand(-8, 8) * shake * 3);
      fxYard(camX, t);
      ctx.save(); ctx.translate(-camX, 0);
      const G = FX.ground, cur = step && step.p;
      fxHouse(FX.x.house, G - 10, t, 1.1);
      if (pct.fort || cur === 'fort') fxFort(FX.x.fort, G, pct.fort, Math.sin(t * 9) * wob + Math.sin(t * 1.3) * 0.25 * (pct.fort / 100));
      for (const k of ['stove', 'stove2']) if (pct[k] || cur === k) fxStove(FX.x[k], G, pct[k], pipes[k], t, k === 'stove2');
      if (pct.pile || cur === 'pile') fxPile(FX.x.pile, G, Math.max(0.35, step && step.p === 'pile' && si < 3 ? 0.75 + pct.pile / 400 : 1));
      if (!step) fxGate(FX.x.gate, G, t);
      for (const p of puffs) { ctx.fillStyle = `rgba(235,228,218,${0.55 * (1 - p.t / 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, 12 + p.t * 16, 0, 7); ctx.fill(); }
      // the job at hand
      if (phase === 'work') {
        const k = kind();
        if (k === 'nail') {
          ctx.fillStyle = '#c9d0d6'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(nail.x, nail.y, 9, 0, 7); ctx.fill(); ctx.stroke();
          ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(26,15,8,0.75)'; ctx.beginPath(); ctx.arc(nail.x, nail.y, 30, 0, 7); ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#b8f07a'; ctx.stroke();
          const r = ringR(), hot = Math.abs(r - 30) < 17; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(26,15,8,0.7)'; ctx.beginPath(); ctx.arc(nail.x, nail.y, Math.max(3, r), 0, 7); ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = hot ? '#ffe14a' : '#fff'; ctx.stroke();
        } else if (k === 'pipe') {
          const X = FX.x[step.p], y0 = G - FX_STOVE_TOP - 312 + FX_PIPE_H;
          if (!drop) { ctx.setLineDash([6, 9]); ctx.strokeStyle = 'rgba(26,15,8,0.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X + pipeX(), y0); ctx.lineTo(X + pipeX(), G - FX_STOVE_TOP - pipes[step.p].length * FX_PIPE_H); ctx.stroke(); ctx.setLineDash([]); fxPipe(X + pipeX(), y0); }
          else fxPipe(X + drop.x, drop.y);
        } else {
          for (const s of [-1, 1]) {
            const ok = holds.good === s, hx = FX.x.pile + s * 150 + (ok ? 0 : Math.sin(t * 38) * 6), hy = climbY() - 105;
            ctx.save(); ctx.shadowColor = ok ? '#b8f07a' : 'rgba(0,0,0,0)'; ctx.shadowBlur = ok ? 32 : 0;
            ctx.fillStyle = ok ? 'rgba(184,240,122,0.85)' : 'rgba(255,122,77,0.55)'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hx, hy, 60, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
            fxJunk(s < 0 ? holds.a : holds.b, hx, hy, 0.95, ok ? 0 : Math.sin(t * 30) * 0.18);
          }
        }
      }
      // the Mustache grows up as the years go by
      const yrs = clamp(((step ? step.age : 18) - 8) / 10, 0, 1), ms = 0.72 + yrs * 0.33;
      if (phase === 'exit' || phase === 'end') fxSuitcase(me.x + 70, me.y - 34, 0.8, me.walking ? Math.sin(t * 12) * 0.15 : 0);
      ctx.fillStyle = 'rgba(40,20,5,0.28)'; if (!(phase === 'work' && kind() === 'climb')) { ctx.beginPath(); ctx.ellipse(me.x, G + 4, 60 * ms, 10, 0, 0, 7); ctx.fill(); }
      drawMustache(me.x, me.y, ms, { t, walking: me.walking && me.stun <= 0, air: phase === 'exit' && me.y < FX.ground, vy: me.vy, flip: me.flip, squash: me.squash + (me.stun > 0 ? 0.6 : 0), fuzz: yrs < 0.35 });
      if (phase === 'work' && kind() === 'nail') fxHammer(me.x + 78 * ms, me.y - 100 * ms, me.swing > 0 ? 1.1 : -0.35 + Math.sin(t * 4) * 0.08, 0.9);
      for (const j of junk) fxJunk(j.k, j.x, G - 36, 0.95, j.rot);
      for (const b of bits) { ctx.fillStyle = b.col; ctx.fillRect(b.x, b.y, b.r, b.r); }
      for (const p of pops) { ctx.globalAlpha = Math.min(1, p.t * 2.5); bigText(p.txt, clamp(p.x, camX + 170, camX + W - 170), Math.max(170, p.y), 38, p.col); ctx.globalAlpha = 1; }
      ctx.restore(); ctx.restore();

      // top of the screen: age, the job, and how close it is to done
      if (phase !== 'end') {
        plankSign(18, 16, 170 * Math.min(UI, 1.2), 56); inText('Age ' + age(), 18 + 85 * Math.min(UI, 1.2), 46, 32, '#ffe7a8', IN_RYE, 6);
        plankSign(bQuit.x, bQuit.y, bQuit.w, bQuit.h); inText('Quit', bQuit.x + 67, bQuit.y + 30, 28, '#ffe7a8', IN_RYE, 6);
        if (step) {
          const bw = 560, bx = W / 2 - bw / 2 + 20, v = pct[step.p]; inText(FIX_LINES.names[step.p], W / 2 + 20, 34, 32, '#ffe14a', IN_RYE, 7);
          ctx.fillStyle = INK; rrect(bx - 5, 57, bw + 10, 42, 12); ctx.fill(); ctx.fillStyle = '#5a3a1e'; rrect(bx, 62, bw, 32, 8); ctx.fill();
          if (v > 0) { ctx.fillStyle = v >= 90 ? (Math.sin(t * 14) > 0 ? '#b8f07a' : '#7fc94a') : '#f0a030'; rrect(bx, 62, Math.max(18, bw * v / 100), 32, 8); ctx.fill(); }
          bigText(v + '% done', W / 2 + 20, 79, 24, '#fff');
        } else inText(FIX_LINES.leave, W / 2, 46, 36, '#ffe14a', IN_RYE, 7);
      }
      if (phase === 'work' && (!taught[kind()] || (done === 1 && si < 3))) bigText(FIX_LINES.how[kind()], W / 2, H - 38, 32);
      if (phase === 'exit' && me.x < 1200) bigText(FIX_LINES.how.exit, W / 2, H - 38, 32);
      if (phase === 'exit' && tempt) { const b = temptBox(), g = 1 + Math.sin(t * 8) * 0.03; ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h / 2); ctx.scale(g, g); ctx.shadowColor = '#ffe14a'; ctx.shadowBlur = 30; button({ x: -b.w / 2, y: -b.h / 2, w: b.w, h: b.h }, FIX_LINES.tempt[tempt.p], pct[tempt.p] + '% done!'); ctx.restore(); }
      if (phase === 'almost') bigText('SO CLOSE!', W / 2, 200, 70 + Math.sin(phT * 20) * 4, '#b8f07a');
      if (phase === 'switch' && card) {
        const k = Math.min(1, phT / 0.18), q = step.quick;
        ctx.fillStyle = `rgba(26,15,8,${q ? 0.35 : 0.6})`; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.translate(W / 2, 330); ctx.scale(2 - k, 2 - k); ctx.globalAlpha = k; ctx.rotate(-0.02);
        const cw = 980, ch = q ? 190 : 330; ctx.fillStyle = '#f4e4bc'; ctx.strokeStyle = INK; ctx.lineWidth = 7; rrect(-cw / 2, -ch / 2, cw, ch, 18); ctx.fill(); ctx.stroke();
        const fs = Math.round(38 * Math.min(UI, 1.2)); ctx.font = `bold ${fs}px Georgia, serif`; const ls = wrap(card[0], cw - 90);
        ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const top = q ? -((ls.length - 1) * (fs + 8)) / 2 : -70 - (ls.length - 1) * (fs + 8) / 2; ls.forEach((l, i) => ctx.fillText(l, 0, top + i * (fs + 8)));
        if (!q && card[1]) inText(card[1], 0, 82, 50, '#ffe14a', IN_RYE, 10);
        ctx.restore();
        if (!q && phT > 0.7) bigText('tap to go', W / 2, 560, 32, '#fff');
      }
      if (phase === 'end' && phT > 0.8) {
        ctx.fillStyle = 'rgba(26,15,8,0.72)'; ctx.fillRect(0, 0, W, H);
        bigText(FIX_LINES.win, W / 2, 130, 76, '#ffe14a'); bigText('Age ' + (18 + Math.floor(late)), W / 2, 220, 46);
        drawMedal(W / 2, 345, 54, medal, phT);
        bigText(FIX_LINES.score[0], W / 2, 450, 38, '#fff3d0'); bigText(FIX_LINES.score[1], W / 2, 505, 38, '#fff3d0');
        if (phT > 1.8) bigText('Tap to continue', W / 2, 620, 36);
      }
    },
    down(x, y) {
      if (phase !== 'end' && inside(bQuit, x, y)) return;
      if (phase === 'work') act(x);
      else if (phase === 'switch' && !step.quick && phT > 0.5) { sfx('swish'); this.nextStep(); }
      else if (phase === 'exit') {
        if (tempt && inside(temptBox(), x, y)) { late += FX.tempted; goofs++; sfx('bang'); pop(me.x + 200, 380, FIX_LINES.gaveIn, '#ff7a4d'); me.x = Math.max(FX.x.house, FX.x[tempt.p] - 480); me.stun = 0.9; tempt = null; junk = []; junkAt = me.x + 1000; }
        else if (me.y >= FX.ground - 2 && me.stun <= 0) { me.vy = -860; sfx('hop'); }
      }
    },
    tap(x, y) {
      if (phase === 'end') { if (phT > 1.8) go(FixerLater()); return; }
      if (inside(bQuit, x, y)) { sfx('swish'); go(FixerMenu()); }
    },
    // test hooks
    debug: () => ({ si, phase, phT, done, pct: { ...pct }, late, goofs, age: age(), kind: step && kind(), ring: ringR(), nailOk: Math.abs(ringR() - 30) < 8, pipeOff: step && kind() === 'pipe' && !drop ? pipeX() - (pipes[step.p].slice(-1)[0] || 0) : null, good: holds && holds.good, meX: me.x, meY: me.y, tempt: tempt && temptBox(), junk: junk.map(j => j.x - me.x), pileX: FX.x.pile - camX }),
  };
}
function plankSign(x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9a6434'); g.addColorStop(1, '#6b3f1c');
  ctx.fillStyle = g; ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(x, y, w, h, 9); ctx.fill(); ctx.stroke();
}
// ---------- years later ----------
function FixerLater() {
  return Talk(FIX_LINES.later, t => { fxYard(1500, t); fxHouse(W / 2 - 40, 520, t, 1.15); drawMustache(W / 2 + 270, 530, 1.05, { t }); fxHammer(W / 2 + 350, 415, -0.35 + Math.abs(Math.sin(t * 5)) * 1.2, 0.9); }, () => go(Menu()));
}
