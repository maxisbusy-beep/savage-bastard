// =====================================================================
//  THE SAVAGE BASTARD  -  part 1: Lake Day tutorial + Jerry Mark (choose your weapon, Lava soap)
// =====================================================================

// (Everything the characters say is in lines.js)
const VERSION = 'v139 Jerry steals the beard';
// ---------- setup ----------
const W = 1280, H = 720;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
let scale = 1, UI = 1; // UI > 1 = bigger text on small screens (phones)
function resize() {
  const dpr = window.devicePixelRatio || 1;
  scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  UI = scale < 0.75 ? 1.35 : 1;
  cv.style.width = (W * scale) + 'px';
  cv.style.height = (H * scale) + 'px';
  cv.width = Math.round(W * scale * dpr);
  cv.height = Math.round(H * scale * dpr);
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

const poster = new Image();
poster.src = 'poster.jpg';
// Character cut-outs from Max's art
const IMG = {};
for (const n of ['youngjimmy']) { IMG[n] = new Image(); IMG[n].src = n + '.webp'; }
// The Mustache's drawn poses, side by side (500 x 580 each): 0-3 walking, 4 standing, 5 crouched, 6 bristling
// Real frames from videos: his walk (24, a loop) and his hop (36: 0-27 in the air, 28-35 landing). Jerry Mark's walk (24, a loop).
IMG.stacheStride = new Image(); IMG.stacheStride.src = 'stache-stride.webp?v=1';
IMG.stacheJump = new Image(); IMG.stacheJump.src = 'stache-jump.webp?v=1';
IMG.kidStride = new Image(); IMG.kidStride.src = 'jerry-kid-stride.webp?v=1';
// [picture, frames, columns, middle of him (share of a frame), his boots (share), his height (share)]
const STACHE_STRIDE = ['stacheStride', 24, 6, 0.51, 0.949, 0.949], STACHE_JUMP = ['stacheJump', 36, 9, 0.5, 318 / 330, 290 / 330], KID_STRIDE = ['kidStride', 24, 6, 0.551, 0.957, 0.957];
// Draw frame i of a sheet with the boots at (0, 0) and the figure h tall
function moveFrame([name, n, cols, ax, ay, share], i, h) {
  const im = IMG[name], cw = im.naturalWidth / cols, ch = im.naturalHeight / Math.ceil(n / cols), dh = h / share, dw = dh * cw / ch;
  i = ((Math.floor(i) % n) + n) % n;
  ctx.drawImage(im, i % cols * cw, Math.floor(i / cols) * ch, cw, ch, -dw * ax, -dh * ay, dw, dh);
}
IMG.moves = new Image(); IMG.moves.src = 'mustache-moves.webp?v=1';
// Jerry Mark's drawn poses (720 x 1112 each): 0 fists up, 1 shouting, 2 laughing, 3 furious, 4 mouth full of soap, 5 flinching, 6 shouting red-faced
IMG.jposes = new Image(); IMG.jposes.src = 'jerry-poses.webp?v=1';
IMG.jmoves = new Image(); IMG.jmoves.src = 'jerry-kid-moves.webp?v=1';   // his fists and his laugh for real, see jerryCell
const ready = n => IMG[n].complete && IMG[n].naturalWidth > 0;
// Draw a cut-out so that its anchor point (ax, ay as fractions of the image) lands on (x, y).
function sprite(img, x, y, h, o = {}) {
  const w = h * img.naturalWidth / img.naturalHeight, ax = o.ax ?? 0.5, ay = o.ay ?? 1;
  ctx.save(); ctx.translate(x, y);
  if (o.rot) ctx.rotate(o.rot);
  ctx.scale((o.sx || 1) * (o.flip ? -1 : 1), o.sy || 1);
  if (o.filter) ctx.filter = o.filter;
  if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
  ctx.drawImage(img, -w * ax, -h * ay, w, h);
  ctx.restore();
}
function fist(x, y, r) {
  ctx.save(); ctx.fillStyle = '#f0c3a0'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 4;
  for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x + k * r * 0.35, y - r * 0.7); ctx.lineTo(x + k * r * 0.35, y - r * 0.2); ctx.stroke(); }
  ctx.restore();
}

// ---------- save ----------
const SAVE_KEY = 'savageBastardSave';
// Saves carry a version number. When the save layout changes, bump SAVE_VERSION and add a step to saveMigrate,
// so older saves (and backup files) still load.
const SAVE_VERSION = 2;
function saveMigrate(s) {
  s = Object.assign({ wax: 0, lakeDone: false, jerryDone: false }, s || {});
  if (!s.v || s.v < 2) { s.v = 2; }   // v1 -> v2: medals, best scores and town changes (nothing to convert)
  return s;
}
let save = { wax: 0, lakeDone: false, jerryDone: false };
try { Object.assign(save, saveMigrate(JSON.parse(localStorage.getItem(SAVE_KEY)))); } catch (e) { Object.assign(save, saveMigrate(null)); }
function persist() { save.v = SAVE_VERSION; try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

// ---------- sound (tiny synth, no files) ----------
let ac = null;
function sfx(kind) {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.connect(g); g.connect(bus('sfx'));
    const hz = { hit: 60, bang: 120, win: [40, 60, 40], block: 35, coin: 12, punch: 40 }[kind]; if (hz) buzz(hz);   // vibration
    const set = (type, f1, f2, dur, vol) => {
      o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.start(t); o.stop(t + dur);
    };
    if (kind === 'hop') set('square', 300, 600, 0.15, 0.08);
    else if (kind === 'bristle') set('sawtooth', 900, 200, 0.2, 0.06);
    else if (kind === 'coin') set('triangle', 900, 1400, 0.15, 0.1);
    else if (kind === 'hit') set('square', 200, 60, 0.25, 0.12);
    else if (kind === 'punch') set('triangle', 160, 50, 0.12, 0.25);
    else if (kind === 'block') set('square', 1200, 900, 0.08, 0.06);
    else if (kind === 'bang') set('sawtooth', 120, 30, 0.45, 0.3);
    else if (kind === 'swish') set('sine', 500, 150, 0.15, 0.08);
    else if (kind === 'win') set('triangle', 500, 1000, 0.5, 0.12);
  } catch (e) {}
}

// ---------- helpers ----------
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const INK = '#1a0f08';

function wrap(text, maxW) {
  const words = text.split(' '); const lines = []; let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
function rrect(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function bigText(text, x, y, size, fill = '#f5d27a', stroke = INK) {
  if (size < 50) size = Math.min(50, size * UI);
  ctx.font = `bold ${size}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = size / 6; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(text, x, y);
  ctx.fillStyle = fill; ctx.fillText(text, x, y);
}
function bubble(text, x, y, maxW = 360, tailDown = true) {
  const fs = Math.round(26 * UI); maxW *= UI; ctx.font = `bold ${fs}px Georgia, serif`;
  const lines = wrap(text, maxW - 30); const h = lines.length * (fs + 6) + 24;
  const w = Math.min(maxW, Math.max(...lines.map(l => ctx.measureText(l).width)) + 36);
  const bx = clamp(x - w / 2, 10, W - w - 10), by = tailDown ? y - h - 20 : y + 20;
  ctx.fillStyle = '#fff8e6'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  rrect(bx, by, w, h, 16); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  if (tailDown) { ctx.moveTo(x - 12, by + h - 2); ctx.lineTo(x, y); ctx.lineTo(x + 12, by + h - 2); }
  else { ctx.moveTo(x - 12, by + 2); ctx.lineTo(x, y); ctx.lineTo(x + 12, by + 2); }
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  lines.forEach((l, i) => ctx.fillText(l, bx + w / 2, by + 12 + i * (fs + 6)));
}
// A speech bubble whose tail comes out of a mouth at (tipX, tipY). The box sits centred at boxX,
// with its bottom at boxY (box above the mouth) or its top at boxY (box below the mouth).
function mouthBubble(text, tipX, tipY, boxX, boxY, maxW = 360) {
  const fs = Math.round(26 * UI); maxW *= UI; ctx.font = `bold ${fs}px Georgia, serif`;
  const lines = wrap(text, maxW - 30); const h = lines.length * (fs + 6) + 24;
  const w = Math.min(maxW, Math.max(...lines.map(l => ctx.measureText(l).width)) + 36);
  const above = boxY <= tipY, bx = clamp(boxX - w / 2, 10, W - w - 10), by = clamp(above ? boxY - h : boxY, 6, H - h - 6);
  ctx.fillStyle = '#fff8e6'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  rrect(bx, by, w, h, 16); ctx.fill(); ctx.stroke();
  const edge = above ? by + h - 3 : by + 3, base = clamp(tipX + (boxX > tipX ? 40 : -40), bx + 26, bx + w - 26);
  ctx.beginPath(); ctx.moveTo(base - 20, edge); ctx.lineTo(tipX, tipY); ctx.lineTo(base + 20, edge); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  lines.forEach((l, i) => ctx.fillText(l, bx + w / 2, by + 12 + i * (fs + 6)));
}
// Android has no Georgia and uses a wider letter instead, so text in a box is measured and made smaller until it fits
function fitFont(style, size, text, maxW) {
  ctx.font = `${style} ${size}px Georgia, serif`; const w = ctx.measureText(text).width;
  if (w > maxW) ctx.font = `${style} ${Math.floor(size * maxW / w)}px Georgia, serif`;
}
function button(b, label, sub, enabled = true) {
  ctx.fillStyle = enabled ? '#f5d27a' : '#8a7a5a'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  rrect(b.x, b.y, b.w, b.h, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  fitFont('bold', 34, label, b.w - 36); ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 - (sub ? 14 : 0));
  if (sub) { fitFont('italic', Math.round(22 * UI), sub, b.w - 28); ctx.fillText(sub, b.x + b.w / 2, b.y + b.h / 2 + 22); }
}
const inside = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
function waxBadge(x, y) {
  ctx.fillStyle = '#c0392b'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x, y, 22, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f5d27a'; ctx.font = 'bold 14px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('WAX', x, y);
}

// ---------- characters ----------
// The Mustache. (x, y) = point between its boots.
function drawMustacheVec(x, y, s = 1, o = {}) {
  const t = o.t || 0, fuzz = o.fuzz, sq = o.squash || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + sq * 0.25), s * (1 - sq * 0.25));
  if (o.flip) ctx.scale(-1, 1);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // noodle legs + boots
  const step = o.walking ? Math.sin(t * 14) * 10 : 0;
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-12, -45); ctx.quadraticCurveTo(-16 + step, -20, -14 + step, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -45); ctx.quadraticCurveTo(16 - step, -20, 14 - step, -8); ctx.stroke();
  ctx.fillStyle = '#5a3418';
  for (const bx of [-14 + step, 14 - step]) { rrect(bx - 12, -12, 26, 12, 5); ctx.fill(); ctx.stroke(); }
  // noodle arms
  const wave = o.punch ? 0 : Math.sin(t * 6) * 6;
  ctx.beginPath(); ctx.moveTo(-40, -62); ctx.quadraticCurveTo(-62, -55 + wave, -66, -38 + wave); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40, -62);
  if (o.punch) { ctx.lineTo(95, -70); } else ctx.quadraticCurveTo(62, -55 - wave, 66, -38 - wave);
  ctx.stroke();
  ctx.fillStyle = '#e9d3b0';
  ctx.beginPath(); ctx.arc(-66, -38 + wave, 7, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(o.punch ? 98 : 66, o.punch ? -70 : -38 - wave, o.punch ? 11 : 7, 0, 7); ctx.fill(); ctx.stroke();
  // bristle spikes
  if (o.bristle) {
    ctx.strokeStyle = '#3b1f0e'; ctx.lineWidth = 4;
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI + (i / 13) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 55, -62 + Math.sin(a) * 26);
      ctx.lineTo(Math.cos(a) * 82, -62 + Math.sin(a) * 42); ctx.stroke();
    }
  }
  // the mustache body
  ctx.fillStyle = fuzz ? '#b98a5e' : '#5b3317'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.globalAlpha = fuzz ? 0.95 : 1;
  for (const sd of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(sd * 26, -60, fuzz ? 30 : 34, fuzz ? 13 : 20, sd * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(sd * 58, -74, fuzz ? 7 : 11, sd > 0 ? Math.PI * 0.5 : Math.PI * 0.5, sd > 0 ? Math.PI * 2.1 : -Math.PI * 1.1, sd < 0);
    ctx.lineWidth = fuzz ? 6 : 9; ctx.strokeStyle = fuzz ? '#b98a5e' : '#5b3317'; ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
  }
  if (fuzz) { // wispy hairs
    ctx.strokeStyle = '#7a5434'; ctx.lineWidth = 2;
    for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * 9, -56); ctx.lineTo(i * 10, -46 + Math.abs(i)); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
  // googly eyes + angry brows
  for (const sd of [-1, 1]) {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(sd * 13, -88, 12, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(sd * 13 + 4, -87, 5, 0, 7); ctx.fill();
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sd * 24, -106); ctx.lineTo(sd * 4, -99); ctx.stroke();
  }
  // little hat
  ctx.fillStyle = '#8b5a2b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, -110, 34, 8, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-20, -112); ctx.quadraticCurveTo(-20, -140, 0, -136); ctx.quadraticCurveTo(20, -140, 20, -112); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// Jerry Mark, front view, waist up. (x, y) = belt buckle.
function drawJerryVec(x, y, s = 1, o = {}) {
  const t = o.t || 0, pose = o.pose || 'idle';
  const bob = pose === 'ko' ? 0 : Math.sin(t * 5) * 6;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  if (pose === 'hit' || pose === 'dizzy') ctx.rotate(Math.sin(t * 30) * 0.04);
  if (pose === 'ko') ctx.rotate(-0.25);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  // torso: red western shirt
  ctx.fillStyle = '#b8322a';
  ctx.beginPath(); ctx.moveTo(-95, -230); ctx.quadraticCurveTo(-125, -120, -80, 0); ctx.lineTo(80, 0); ctx.quadraticCurveTo(125, -120, 95, -230); ctx.closePath(); ctx.fill(); ctx.stroke();
  // yoke + snaps
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-95, -190); ctx.lineTo(0, -160); ctx.lineTo(95, -190); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -215); ctx.lineTo(0, 0); ctx.stroke();
  ctx.fillStyle = '#f3ead6'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-10, -140 + i * 36, 5, 0, 7); ctx.fill(); ctx.stroke(); }
  // belt
  ctx.fillStyle = '#3e2412'; ctx.fillRect(-82, -18, 164, 20); ctx.strokeRect(-82, -18, 164, 20);
  ctx.fillStyle = '#d9b44a'; rrect(-18, -22, 36, 28, 6); ctx.fill(); ctx.stroke();
  // neck + head
  ctx.fillStyle = '#f0c3a0';
  ctx.fillRect(-22, -260, 44, 40); ctx.strokeRect(-22, -260, 44, 40);
  ctx.beginPath(); ctx.ellipse(0, -320, 62, 72, 0, 0, 7); ctx.fill(); ctx.stroke();
  // ears
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 62, -315, 12, 18, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  // red hair, swept
  ctx.fillStyle = '#c8551f';
  ctx.beginPath(); ctx.moveTo(-64, -330);
  ctx.quadraticCurveTo(-70, -400, -10, -402); ctx.quadraticCurveTo(50, -410, 70, -360);
  ctx.quadraticCurveTo(66, -335, 60, -330); ctx.quadraticCurveTo(40, -372, 0, -365); ctx.quadraticCurveTo(-40, -372, -64, -330);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // face
  const ko = pose === 'ko', hurt = pose === 'hit' || pose === 'dizzy';
  ctx.fillStyle = INK;
  if (ko || pose === 'dizzy') {
    ctx.lineWidth = 4;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 24 - 9, -338); ctx.lineTo(sd * 24 + 9, -322); ctx.moveTo(sd * 24 + 9, -338); ctx.lineTo(sd * 24 - 9, -322); ctx.stroke(); }
  } else {
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 24, -330, 7, hurt ? 3 : 9, 0, 0, 7); ctx.fill(); }
    ctx.lineWidth = 5; // cocky brows: one up
    ctx.beginPath(); ctx.moveTo(-38, -352); ctx.lineTo(-12, -348); ctx.moveTo(12, -350); ctx.lineTo(38, -362); ctx.stroke();
  }
  // freckles
  ctx.fillStyle = '#b5652e'; for (const [fx, fy] of [[-30, -305], [-20, -300], [22, -302], [32, -307]]) { ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, 7); ctx.fill(); }
  // nose
  ctx.fillStyle = '#e2a983'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -305, 11, 14, 0, 0, 7); ctx.fill(); ctx.stroke();
  // mouth: cocky lopsided grin
  ctx.lineWidth = 5;
  if (hurt || ko) { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, -275, 14, 10, 0, 0, 7); ctx.fill(); }
  else {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-30, -282); ctx.quadraticCurveTo(5, -258, 36, -290); ctx.quadraticCurveTo(5, -276, -30, -282); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // arms: bare-knuckle stance, forearms vertical, elbows flared
  const arm = (sd) => {
    let ex = sd * 135, ey = -120, fx = sd * 95, fy = -250, fr = 34;
    if (pose === 'guard') { fx = sd * 32; fy = -300; ex = sd * 110; }
    const wind = (pose === 'windL' && sd < 0) || (pose === 'windR' && sd > 0);
    const punch = (pose === 'punchL' && sd < 0) || (pose === 'punchR' && sd > 0);
    if (wind) { fx = sd * 170; fy = -300; ex = sd * 170; ey = -170; }
    if (punch) { fx = sd * 60; fy = -180; fr = 70; ex = sd * 120; ey = -170; }
    if (ko) { fx = sd * 150; fy = 30; ex = sd * 130; ey = -80; }
    if (pose === 'dizzy') { fx = sd * 120; fy = -120 + Math.sin(t * 8 + sd) * 20; }
    ctx.strokeStyle = INK; ctx.lineWidth = 46;
    ctx.beginPath(); ctx.moveTo(sd * 92, -215); ctx.lineTo(ex, ey); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.strokeStyle = '#b8322a'; ctx.lineWidth = 36;
    ctx.beginPath(); ctx.moveTo(sd * 92, -215); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = '#f0c3a0'; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.fillStyle = '#f0c3a0'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(fx, fy, fr, 0, 7); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 3; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(fx + k * fr * 0.35, fy - fr * 0.7); ctx.lineTo(fx + k * fr * 0.35, fy - fr * 0.2); ctx.stroke(); }
  };
  arm(-1); arm(1);
  if (pose === 'windL' || pose === 'windR') bigText('!', pose === 'windL' ? -170 : 170, -380, 80, '#ff4d2e');
  if (pose === 'dizzy') { ctx.fillStyle = '#f5d27a'; for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; bigText('*', Math.cos(a) * 70, -410 + Math.sin(a) * 18, 40); } }
  ctx.restore();
}

// ---- cut-out puppets (fall back to the drawn versions until images load) ----
function drawMustache(x, y, s = 1, o = {}) {
  if (!ready('moves')) return drawMustacheVec(x, y, s, o);
  const t = o.t || 0, sq = Math.min(1, o.squash || 0), h = 168 * s * (o.fuzz ? 0.9 : 1), w = h * 500 / 580;
  let pose = 4, rot = 0, sx = 1, sy = 1, sheet = null, fr = 0;
  if (o.bristle) { pose = 6; const k = typeof o.bristle === 'number' ? 1 - o.bristle / 0.35 : 0.5, puff = Math.min(1, k * 5); sx = 0.9 + 0.24 * puff + Math.sin(Math.min(1, k) * Math.PI * 3) * 0.04; sy = 0.96 + 0.15 * puff; }
  else if (o.air && ready('stacheJump')) { sheet = STACHE_JUMP; fr = clamp(((o.vy || 0) / 900 + 1) * 14, 0, 27); }   // boots tuck up, the hair flies up on the way down
  else if (o.land && sq > 0.05 && ready('stacheJump')) { sheet = STACHE_JUMP; fr = 28 + (1 - sq) * 7; }
  else if (o.air) { pose = 1; sx = 0.95; sy = 1.06; rot = clamp((o.vy || 0) / 900, -1, 1) * 0.12; }   // leaning back going up, forward coming down
  else if (sq > 0.2) { pose = 5; sx = 1 + sq * 0.08; sy = 1 - sq * 0.08; }
  else if (o.walking && ready('stacheStride')) { sheet = STACHE_STRIDE; fr = t * 24 * 2.3; }
  else if (o.walking) { pose = Math.floor(t * 11) % 4; rot = Math.sin(t * 11 * Math.PI / 2) * 0.03; }
  else { const br = Math.sin(t * 2.5); sy = 1 + br * 0.012; sx = 1 - br * 0.008; }   // standing: breathing
  if (o.punch) { rot = 0.12; sx *= 1.1; sy *= 1.1; }
  const shake = o.bristle ? Math.sin(t * 80) * 4 : 0;
  if (o.bristle) { // short lines bursting off the hair
    ctx.save(); ctx.strokeStyle = '#3b1f0e'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    const cy = y - h * 0.6;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * h * 0.52, cy + Math.sin(a) * h * 0.42); ctx.lineTo(x + Math.cos(a) * h * 0.64, cy + Math.sin(a) * h * 0.52); ctx.stroke(); }
    ctx.restore();
  }
  ctx.save(); ctx.translate(x + shake, y); ctx.rotate(rot); ctx.scale(sx * (o.flip ? -1 : 1), sy);
  if (o.fuzz) { ctx.filter = 'sepia(0.4) brightness(1.55) saturate(0.6)'; ctx.globalAlpha = 0.92; }
  if (sheet) moveFrame(sheet, fr, h * 0.966);
  else ctx.drawImage(IMG.moves, pose * 500, 0, 500, 580, -w / 2, -h * 576 / 580, w, h);
  ctx.restore();
  if (o.punch) fist(x + h * 0.45, y - h * 0.75, 18 * s);
}

// Mustache's "?" save gag
function savageFlash(timer) {
  if (timer <= 0) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, timer);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(0, 0, W, H);
  bigText('BANG!', W / 2, 150, 90, '#ff4d2e');
  bigText('?', W / 2, 330, 260 + (1 - Math.min(1, timer)) * 60, '#f5d27a');
  ctx.font = 'italic bold 30px Georgia'; bigText('A shot from nowhere...', W / 2, 520, 34, '#fff');
  ctx.restore();
}

// ---------- input ----------
let scene = null;
let ptr = null;
function toGame(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }; }
// Phones only allow sound after a finished tap (finger lifted), so unlock audio on those too.
function unlockAudio() { if (Notes.paused) return; try { if (!ac) sfx('none'); if (ac && ac.state !== 'running') ac.resume(); appleUnlock(); } catch (e) {} }
for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(ev, unlockAudio, true);
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); if (ac && ac.state === 'suspended') ac.resume(); else if (!ac) sfx('none');
  const p = toGame(e); ptr = { sx: p.x, sy: p.y, swiped: false, id: e.pointerId };
  scene && scene.down && scene.down(p.x, p.y);
});
cv.addEventListener('pointermove', e => {
  if (!ptr || e.pointerId !== ptr.id) return;
  const p = toGame(e), dx = p.x - ptr.sx;
  scene && scene.move && scene.move(p.x, p.y);
  if (ptr.swiped || scene.move) return;
  if (Math.abs(dx) * scale > 35) { ptr.swiped = true; scene && scene.swipe && scene.swipe(dx > 0 ? 1 : -1); }
});
cv.addEventListener('pointerup', e => {
  if (!ptr || e.pointerId !== ptr.id) return;
  const p = toGame(e);
  if (scene && scene.up) scene.up(p.x, p.y);
  if (!ptr.swiped) { const dx = p.x - ptr.sx; if (Math.abs(dx) * scale > 35) scene && scene.swipe && scene.swipe(dx > 0 ? 1 : -1); else scene && scene.tap && scene.tap(p.x, p.y); }
  ptr = null;
});
cv.addEventListener('contextmenu', e => e.preventDefault());
function go(s) { scene = s; s.enter && s.enter(); }
// the opening: the fly-down (when it's switched on) straight into the first-person walk
function openingScene() {
  if (typeof FLY_ON !== 'undefined' && FLY_ON) return FlyDown(() => go(Intro(() => go(Menu()), 0, { brim: true })), () => go(Menu()));
  return Intro(() => go(Menu()));
}

// ---------- dialogue scene ----------
// lines: [{who:'Jerry Mark', text:'...'}]; bg: function(t) draws background + characters
function Talk(lines, bg, next) {
  let i = 0, t = 0;
  return {
    update(dt) { t += dt; },
    draw() {
      bg(t);
      const l = lines[i];
      const fs = Math.round(30 * UI), bh = UI > 1 ? 250 : 170, top = H - bh - 30;
      ctx.fillStyle = 'rgba(26,15,8,0.88)'; rrect(40, top, W - 80, bh, 20); ctx.fill();
      ctx.strokeStyle = '#f5d27a'; ctx.lineWidth = 4; ctx.stroke();
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      if (l.who) { ctx.fillStyle = '#f5d27a'; ctx.font = `bold ${Math.round(28 * UI)}px Georgia`; ctx.fillText(l.who, 75, top + 14); }
      ctx.fillStyle = '#fff8e6'; ctx.font = (l.who ? '' : 'italic ') + fs + 'px Georgia';
      wrap(l.text, W - 160).forEach((ln, k) => ctx.fillText(ln, 75, top + 20 + (l.who ? fs + 10 : 0) + k * (fs + 8)));
      ctx.fillStyle = 'rgba(245,210,122,' + (0.5 + Math.sin(t * 5) * 0.5) + ')'; ctx.font = `bold ${Math.round(22 * UI)}px Georgia`; ctx.textAlign = 'right';
      ctx.fillText('tap ▶', W - 70, H - 62);
    },
    tap() { if (t < 0.25) return; i++; t = 0; if (i >= lines.length) next(); },
  };
}

// ---------- title ----------
function Title() {
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw() {
      ctx.fillStyle = '#1a0f08'; ctx.fillRect(0, 0, W, H);
      if (poster.complete && poster.naturalWidth) ctx.drawImage(poster, 0, 0, W, H);
      else { bigText('THE SAVAGE BASTARD', W / 2, H / 2 - 40, 90); drawMustache(W / 2, H - 120, 1.3, { t }); }
      ctx.globalAlpha = 0.6 + Math.sin(t * 3) * 0.4;
      bigText('Tap to ride', W / 2, 40, 40);
      ctx.globalAlpha = 1;
      ctx.font = '16px Georgia'; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.textAlign = 'right'; ctx.fillText(VERSION, W - 10, H - 10);
      if (NEEDS_ICON) { ctx.fillStyle = 'rgba(26,15,8,0.85)'; ctx.fillRect(0, H - 44, W, 44); bigText('For full screen: tap Share, then Add to Home Screen', W / 2, H - 22, 30); }
    },
    tap() {
      go(openingScene());
    },
  };
}

// ---------- menu: Main Street of Allen Gulch (see town.js) ----------
function Menu() { return Town(); }

// =====================================================================
//  LAKE DAY (tutorial)
// =====================================================================
const lakeImg = new Image(); lakeImg.src = 'lake.webp?v=1';   // Max's painted lake
const LAKE_SHINE = Array.from({ length: 26 }, (_, i) => ({ x: 0.5 + ((i * 0.618) % 1) * 0.42, y: 0.57 + ((i * 0.377) % 1) * 0.3, p: i * 1.7 }));
function lakeBackground(t, scroll = 0) {
  if (lakeImg.complete && lakeImg.naturalWidth) {
    const w = W * 1.25, h = w * 9 / 16, x0 = -Math.min(1, scroll / 9500) * (w - W), y0 = 403 - h * 0.5556;   // the far shore drifts by slowly; waterline at 403
    ctx.drawImage(lakeImg, x0, y0, w, h);
    for (const q of LAKE_SHINE) {   // sunlight twinkling on the water
      const a = Math.sin(t * 2.2 + q.p) * 0.5 + 0.5; if (a < 0.45) continue;
      const x = x0 + q.x * w, y = y0 + q.y * h, r = 3 + a * 6;
      ctx.fillStyle = `rgba(255,248,210,${((a - 0.45) * 1.5).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(x, y, r * 2, r * 0.35, 0, 0, 7); ctx.ellipse(x, y, r * 0.3, r, 0, 0, 7); ctx.fill();
    }
  } else lakeFlat(scroll);
  // ripples
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const near = i % 3, sp = 0.25 + near * 0.18, rx = ((i * 211 - scroll * sp) % (W + 200) + W + 200) % (W + 200) - 100, ry = 440 + near * 38, len = 34 + near * 18;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.quadraticCurveTo(rx + len / 2, ry - 5 + Math.sin(t * 2 + i) * 4, rx + len, ry); ctx.stroke();
  }
  lakeDock(scroll);
  const v = ctx.createRadialGradient(W / 2, H / 2, 400, W / 2, H / 2, 860); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(70,35,10,0.35)'); }
function lakeFlat(scroll) {   // plain shapes, only until the painting has loaded
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6d58e'); g.addColorStop(0.55, '#f0a860'); g.addColorStop(0.56, '#4f8a96'); g.addColorStop(1, '#2d5d6a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sun
  ctx.fillStyle = '#fff1c2'; ctx.beginPath(); ctx.arc(1000, 150, 70, 0, 7); ctx.fill();
  // far hills
  ctx.fillStyle = '#6f8a52'; ctx.beginPath(); ctx.moveTo(0, 400);
  for (let x = 0; x <= W + 40; x += 40) ctx.lineTo(x, 360 + Math.sin((x + scroll * 0.2) * 0.008) * 30); ctx.lineTo(W, 400); ctx.fill();
}
// Max's painted pieces, side by side (300 x 215 each): 0 frog sitting, 1 leaping, 2 landing, 3 tackle box, 4 fly wings up, 5 wings down, 6 bait bucket, 7 wax tin
const lakeThings = new Image(); lakeThings.src = 'lake-things.webp?v=1';
const lakeDockImg = new Image(); lakeDockImg.src = 'lake-dock.webp?v=1';   // one repeating piece of dock
const loadedImg = im => im.complete && im.naturalWidth > 0;
// draw piece i with its bottom middle at (0, 0); k = size
function lakeThing(i, k) { ctx.drawImage(lakeThings, i * 300, 0, 300, 215, -150 * k, -215 * k, 300 * k, 215 * k); }
function lakeDock(scroll) {
  if (loadedImg(lakeDockImg)) {
    const w = Math.round(lakeDockImg.naturalWidth * 0.8), h = lakeDockImg.naturalHeight * 0.8;
    for (let x = -(((scroll % w) + w) % w); x < W; x += w) ctx.drawImage(lakeDockImg, x, 528, w + 1, h);
    return;
  }
  ctx.fillStyle = '#8b5a2b'; ctx.fillRect(0, 560, W, 30); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-5, 560, W + 10, 30);
  for (let i = 0; i < 20; i++) { const px = ((i * 90 - scroll) % 1800 + 1800) % 1800 - 60; ctx.fillStyle = '#6b4220'; ctx.fillRect(px, 590, 22, 130); ctx.strokeRect(px, 590, 22, 130); ctx.beginPath(); ctx.moveTo(px + 70, 560); ctx.lineTo(px + 70, 590); ctx.stroke(); }
}

function Lake() {
  const intro = STORY.lakeIntro;
  return Talk(intro, t => { lakeBackground(t); if (ready('youngjimmy')) sprite(IMG.youngjimmy, 330, 640, 677, { rot: Math.sin(t * 1.5) * 0.015 }); drawMustache(800, 560, 1.4, { t, fuzz: true }); }, () => go(LakeRun()));
}

function LakeRun() {
  const GROUND = 560, PX = 280, SPEED = 300, LENGTH = 9500;
  const m = { y: GROUND, vy: 0, bristle: 0, squash: 0, inv: 0 };
  let dist = 0, t = 0, hearts = 3, wax = 0, hits = 0, things = [], teach = 0, frozen = false, flash = 0, popups = [], done = false, dust = [];
  // scripted course: [distance, kind, extra]
  const course = [[900, 'box', 'teachHop'], [1700, 'fly', 'teachBristle'], [2400, 'tin', 0], [2600, 'tin', 0], [2900, 'bucket'], [3300, 'tinHigh'],
    [3600, 'fly'], [4000, 'frog'], [4400, 'tin'], [4500, 'tin'], [4800, 'box'], [5100, 'fly'], [5300, 'tinHigh'], [5600, 'bucket'], [5900, 'fly'],
    [6200, 'frog'], [6500, 'tin'], [6600, 'tinHigh'], [6900, 'box'], [7150, 'fly'], [7400, 'bucket'], [7700, 'tin'], [7800, 'tin'], [8100, 'frog'], [8400, 'fly'], [8700, 'tinHigh']];
  let ci = 0;
  const hop = () => { if (m.y >= GROUND - 1) { m.vy = -900; sfx('hop'); } };
  const bristle = () => { if (m.bristle <= 0) { m.bristle = 0.35; sfx('bristle'); } };
  const hint = () => teach === 1 ? 'Tap the LEFT side to HOP' : teach === 2 ? 'Tap the RIGHT side to BRISTLE' : '';
  function hurt(th) {
    if (m.inv > 0) return;
    hits++;
    if (hearts <= 1) { flash = 1.6; sfx('bang'); th.dead = true; m.inv = 1.5; popups.push({ x: PX, y: GROUND - 220, txt: 'Saved!', t: 1.2 }); return; }
    hearts--; m.inv = 1.2; sfx('hit');
  }
  return {
    update(dt) {
      t += dt; if (flash > 0) flash -= dt;
      if (done) return;
      while (ci < course.length && course[ci][0] <= dist + W) {
        const [d, kind, tag] = course[ci++];
        const th = { x: d - dist + PX, kind, tag, y: GROUND, t: 0 };
        if (kind === 'fly') th.y = GROUND - 120;
        if (kind === 'tinHigh') th.y = GROUND - 190;
        if (kind === 'tin') th.y = GROUND - 40;
        things.push(th);
      }
      // teaching freeze
      frozen = false;
      for (const th of things) {
        if (th.tag === 'teachHop' && !th.passed && th.x - PX < 190 && th.x > PX) { frozen = m.y >= GROUND - 1; teach = 1; }
        if (th.tag === 'teachBristle' && !th.dead && th.x - PX < 150) { frozen = true; teach = 2; }
      }
      if (!frozen && teach && !things.some(th => th.tag === (teach === 1 ? 'teachHop' : 'teachBristle') && !th.passed && !th.dead)) teach = 0;
      const sp = frozen ? 0 : SPEED;
      dist += sp * dt;
      m.vy += 2600 * dt; m.y += m.vy * dt;
      if (m.y >= GROUND) { if (m.vy > 300) { m.squash = 1; for (const o of [-46, -22, 22, 46]) dust.push({ x: PX + o, vx: o * 2.5, t: 0 }); } m.y = GROUND; m.vy = 0; }
      for (const q of dust) { q.t += dt; q.x += (q.vx - sp) * dt; } dust = dust.filter(q => q.t < 0.45);
      m.squash = Math.max(0, m.squash - dt * 5); m.bristle -= dt; m.inv -= dt;
      for (const th of things) {
        th.t += dt; th.x -= sp * dt;
        if (th.kind === 'frog') th.y = GROUND - Math.abs(Math.sin(th.t * 3)) * 110;
        if (th.kind === 'fly') th.y += Math.sin(th.t * 6) * 1.2;
        if (th.dead) { if (th.gone >= 0) th.gone += dt; continue; }
        const dx = th.x - PX, dy = th.y - (m.y - 60);
        if (th.kind === 'fly' && m.bristle > 0 && Math.abs(dx) < 150 && Math.abs(dy) < 120) { th.dead = true; th.gone = 0; popups.push({ x: th.x, y: th.y, txt: 'SHOO!', t: 0.8 }); continue; }
        if (th.kind.startsWith('tin')) { if (Math.abs(dx) < 60 && Math.abs(dy) < 80) { th.dead = true; wax++; sfx('coin'); popups.push({ x: th.x, y: th.y - 30, txt: '+1 wax', t: 0.8 }); } continue; }
        const hitW = th.kind === 'frog' ? 45 : 50, hitH = th.kind === 'fly' ? 50 : 55;
        const by = th.kind === 'fly' ? th.y : th.y - 30;
        if (Math.abs(dx) < hitW && Math.abs(by - (m.y - 60)) < hitH + 30) hurt(th);
        if (dx < -60) th.passed = true;
      }
      things = things.filter(th => th.x > -100);
      popups.forEach(p => { p.t -= dt; p.y -= 40 * dt; }); popups = popups.filter(p => p.t > 0);
      if (dist >= LENGTH) {
        done = true; const bonus = 10;
        save.wax += wax + bonus; save.lakeDone = true; lakeResult(wax, hits); persist(); sfx('win');
        const med = medalOf('lake');
        go(Talk([
          { who: '', text: `You made it down the dock! ${wax} of ${LAKE_TINS} wax tins, hit ${hits} time${hits === 1 ? '' : 's'}.` },
          { who: '', text: `Your medal: ${MEDAL_NAMES[med].toUpperCase()}. ${nextGoal('lake')}.` },
          ...STORY.lakeEnd,
        ], tt => { lakeBackground(tt, dist); if (ready('youngjimmy')) sprite(IMG.youngjimmy, 330, 640, 677); drawMustache(800, GROUND, 1.4, { t: tt, fuzz: true }); }, () => go(Menu())));
      }
    },
    draw() {
      lakeBackground(t, dist);
      // end flag: beach towel
      const ex = LENGTH - dist + PX + 120;
      if (ex < W + 100 && PROPS_IMG.naturalWidth) { prop('beam', ex, GROUND - 90, { w: 186, h: 15, rot: Math.PI / 2 }); prop('towel', ex + 4, GROUND - 176, { w: 130, h: 104, ax: 0.05, ay: 0.06, rot: Math.sin(t * 2.2) * 0.03 }); }
      else if (ex < W + 100) { ctx.fillStyle = '#e8b33a'; ctx.fillRect(ex, GROUND - 140, 8, 140); ctx.fillStyle = '#d9542b'; ctx.fillRect(ex + 8, GROUND - 140, 80, 50); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(ex + 8, GROUND - 140, 80, 50); }
      const art = loadedImg(lakeThings);
      for (const th of things) {
        const shooed = th.dead && th.kind === 'fly' && th.gone >= 0;   // a bristled fly tumbles away
        if (th.dead && !shooed) continue;
        if (art) {
          const up = Math.max(0, GROUND - th.y), wide = { box: 52, bucket: 34, frog: 46, fly: 34, tin: 28, tinHigh: 24 }[th.kind] * (1 - Math.min(0.5, up / 400));
          if (!shooed) { ctx.fillStyle = 'rgba(40,20,5,0.28)'; ctx.beginPath(); ctx.ellipse(th.x, GROUND + 4, wide, 7, 0, 0, 7); ctx.fill(); }
          ctx.save(); ctx.translate(th.x, th.y);
          if (th.kind === 'box') { ctx.translate(0, 8); lakeThing(3, 0.4); }
          else if (th.kind === 'bucket') { ctx.translate(0, 6); ctx.rotate(Math.sin(th.t * 7) * 0.02); lakeThing(6, 0.42); }
          else if (th.kind === 'frog') {
            const p = (th.t * 3) % Math.PI, land = p < 0.22, air = Math.sin(p) > 0.25;
            ctx.translate(0, 8); if (!land && air) ctx.rotate(Math.cos(p) * 0.35);   // nose up on the way up, down on the way down
            lakeThing(land ? 2 : air ? 1 : 0, 0.42);
          } else if (th.kind === 'fly') {
            if (shooed) { ctx.translate(th.gone * 520, -th.gone * 420); ctx.rotate(th.gone * 9); } else ctx.rotate(Math.sin(th.t * 6) * 0.08);
            ctx.translate(0, 42); lakeThing(Math.floor(t * 24) % 2 ? 4 : 5, 0.42);
          } else { ctx.translate(0, 22 + Math.sin(th.t * 4) * 4); lakeThing(7, 0.4); }
          ctx.restore(); continue;
        }
        if (shooed) continue;
        ctx.save(); ctx.translate(th.x, th.y); ctx.strokeStyle = INK; ctx.lineWidth = 4;
        if (th.kind === 'box') { ctx.fillStyle = '#3f7a4a'; rrect(-40, -55, 80, 55, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ccc'; ctx.fillRect(-10, -48, 20, 10); }
        else if (th.kind === 'bucket') { ctx.fillStyle = '#a7a7a7'; ctx.beginPath(); ctx.moveTo(-32, -60); ctx.lineTo(32, -60); ctx.lineTo(24, 0); ctx.lineTo(-24, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); bigText('BAIT', 0, -30, 18, '#fff'); }
        else if (th.kind === 'frog') { ctx.fillStyle = '#5ca33d'; ctx.beginPath(); ctx.ellipse(0, -25, 38, 25, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 15, -50, 10, 0, 7); ctx.fill(); ctx.stroke(); } ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-17, -50, 4, 0, 7); ctx.arc(13, -50, 4, 0, 7); ctx.fill(); }
        else if (th.kind === 'fly') { ctx.fillStyle = 'rgba(220,240,255,0.8)'; ctx.beginPath(); ctx.ellipse(-8, -18 + Math.sin(t * 60) * 4, 20, 10, -0.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 16, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(-20, -4, 8, 0, 7); ctx.fill(); }
        else { waxBadge(0, 0); }
        ctx.restore();
      }
      const lift = Math.min(1, (GROUND - m.y) / 200);   // his shadow shrinks as he jumps
      ctx.fillStyle = `rgba(40,20,5,${(0.32 * (1 - lift * 0.6)).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(PX, GROUND + 5, 52 * (1 - lift * 0.45), 8 * (1 - lift * 0.45), 0, 0, 7); ctx.fill();
      for (const q of dust) { const k = q.t / 0.45; ctx.fillStyle = `rgba(245,225,190,${(0.6 * (1 - k)).toFixed(2)})`; ctx.beginPath(); ctx.arc(q.x, GROUND - 4 - k * 14, 5 + k * 12, 0, 7); ctx.fill(); }
      if (!(m.inv > 0 && Math.floor(t * 12) % 2)) drawMustache(PX, m.y, 1, { t, fuzz: true, walking: m.y >= GROUND - 1 && !frozen, air: m.y < GROUND - 1, vy: m.vy, squash: m.squash, land: true, bristle: m.bristle > 0 && m.bristle });
      popups.forEach(p => bigText(p.txt, p.x, p.y, 30));
      // HUD
      for (let i = 0; i < 3; i++) bigText('♥', 50 + i * 50, 50, 44, i < hearts ? '#e0413a' : '#6b4a3a');
      if (art) { ctx.save(); ctx.translate(W - 170, 74); lakeThing(7, 0.36); ctx.restore(); } else waxBadge(W - 170, 50); bigText('× ' + wax, W - 100, 52, 36);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(400, 36, 480, 14); ctx.fillStyle = '#f5d27a'; ctx.fillRect(400, 36, 480 * Math.min(1, dist / LENGTH), 14);
      if (teach) {
        ctx.fillStyle = 'rgba(26,15,8,0.45)'; ctx.fillRect(teach === 1 ? 0 : W / 2, 0, W / 2, H);
        bigText(hint(), W / 2, 200, 48);
        const nudge = Math.sin(performance.now() / 160) * 12;
        if (!prop('hand', (teach === 1 ? W / 4 : W * 0.75) + (teach === 1 ? nudge : -nudge), 330, { w: 170, flip: teach === 2 })) bigText(teach === 1 ? '👈' : '👉', teach === 1 ? W / 4 : W * 0.75, 330, 90);
      } else if (t < 4 && dist < 600) bigText('Left side: HOP   ·   Right side: BRISTLE', W / 2, 140, 34);
      savageFlash(flash);
    },
    down(x) {
      if (done) return;
      if (x < W / 2) { if (teach === 2) return; hop(); } else { if (teach === 1) return; bristle(); }
    },
  };
}

// =====================================================================
//  JERRY MARK
// =====================================================================
// ---------- town ----------
const townImg = new Image(); townImg.src = 'town.jpg?v=2';
// Draw Main Street. camX = how far the camera has panned (0 = jail on the left).
function townBackground(camX = 370, blur = 0) {
  ctx.save();
  if (blur) ctx.filter = `blur(${blur}px)`;
  if (townImg.complete && townImg.naturalWidth) {
    const w = townImg.naturalWidth * H / townImg.naturalHeight;
    ctx.drawImage(townImg, -clamp(camX, 0, w - W), 0, w, H);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f2c27a'); g.addColorStop(1, '#d9a35f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

// Jerry Mark. Where his mouth is in each pose (share of the cell):
const JERRY_MOUTHS = [[0.5907, 0.2015], [0.5926, 0.2115], [0.4595, 0.1690], [0.5058, 0.2177], [0.6061, 0.2102], [0.6119, 0.2027], [0.5926, 0.2115]];
function jerryCell(pose, x, y, h, ax, ay, o) {
  const w = h * 720 / 1112;
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale((o.sx || 1) * (o.flip ? -1 : 1), o.sy || 1);
  if (o.filter) ctx.filter = o.filter;
  const m = o.move >= 0 && ready('jmoves') && JERRY_MOVES[pose], x0 = -w * ax, y0 = -h * ay, k = h / 1112;
  if (m) {   // moving down to the belt (from a video, 60 of room left and right), his old legs below
    const i = m[0] + Math.floor(o.move / m[1] * 24) % 24;
    ctx.drawImage(IMG.jmoves, i % 8 * 630, Math.floor(i / 8) * 384, 630, 378, x0 - 60 * k, y0, 840 * k, 504 * k);
    ctx.drawImage(IMG.jposes, pose * 720, 496, 720, 616, x0, y0 + 496 * k, w, 616 * k);
  } else ctx.drawImage(IMG.jposes, pose * 720, 0, 720, 1112, x0, y0, w, h);
  ctx.restore();
}
// Poses with real frames in jerry-kid-moves.webp: [first frame, seconds a round], 24 frames each. The first one looks most like the still
// picture, and he starts moving once he has held the pose a moment (his lips swap pictures while he talks).
const JERRY_MOVES = { 0: [0, 1.08], 2: [24, 2.12] }, JERRY_HOLD = 0.3;
// How far his mouth moves from its usual spot in this pose
const jerryMouthOff = (pose, h) => ({ x: (JERRY_MOUTHS[pose][0] - JERRY_MOUTHS[0][0]) * h * 720 / 1112, y: (JERRY_MOUTHS[pose][1] - JERRY_MOUTHS[0][1]) * h });
// Lips moving while he talks: swaps between shouting and his resting pose
const jerryTalk = (t, rest = 0) => Math.sin(t * 19) + Math.sin(t * 11.3) * 0.6 > 0 ? (rest === 3 ? 6 : 1) : rest;
const JERRY_SWAP = { pose: 0, old: -1, at: -9, t: 0 }, jerryLips = (a, b) => (a === 1 && b === 0) || (a === 0 && b === 1) || (a === 3 && b === 6) || (a === 6 && b === 3);
// Draw him so his mouth (in the fists-up pose) is at (mx, my). The body stays put when the pose changes.
function drawJerryAt(mx, my, h, o = {}) {
  if (!ready('jposes')) return drawJerryVec(mx, my + 300, h / 1100, o);
  const t = o.t || 0;
  let rot = Math.sin(t * 2) * 0.02 + (o.lean || 0);
  if (o.hit) rot = Math.sin(t * 40) * 0.035;
  const pose = o.pose || 0, co = { rot, filter: o.filter, flip: o.flip, sx: o.sx, sy: o.sy }, S = JERRY_SWAP;
  // a new pose snaps in like a cartoon: he crouches in the old one, springs up in the new one, and his head swings over
  // from where it was (his lips keep moving at full speed)
  if (pose !== S.pose) { S.old = (jerryLips(S.pose, pose) && !(JERRY_MOVES[S.pose] && t - S.at > JERRY_HOLD)) || Math.abs(t - S.t) > 0.3 ? -1 : S.pose; S.pose = pose; S.at = t; }
  S.t = t; const q = t - S.at;
  if (S.old >= 0 && q >= 0 && q < 0.34) {
    const down = q < 0.06, sq = down ? -0.07 * q / 0.06 : -0.07 * Math.cos((q - 0.06) / 0.28 * Math.PI * 1.5) * (1 - (q - 0.06) / 0.28);
    const dx = down ? 0 : (JERRY_MOUTHS[S.old][0] - JERRY_MOUTHS[pose][0]) * h * 720 / 1112 * 0.45 * Math.max(0, 1 - (q - 0.06) / 0.12) ** 2, feet = my + h * (1 - JERRY_MOUTHS[0][1]);
    ctx.save(); ctx.translate(mx, feet); ctx.transform(1 - sq * 0.6, 0, -dx / h, 1 + sq, 0, 0); ctx.translate(-mx, -feet);
    jerryCell(down ? S.old : pose, mx, my, h, JERRY_MOUTHS[0][0], JERRY_MOUTHS[0][1], co); ctx.restore(); return;
  }
  co.move = o.hit ? -1 : q - JERRY_HOLD;
  jerryCell(pose, mx, my, h, JERRY_MOUTHS[0][0], JERRY_MOUTHS[0][1], co);
}
// Jerry by his feet (for walking around the street)
function drawJerryFeet(x, y, h, o = {}) {
  if (ready('jposes')) jerryCell(o.pose || 0, x, y, h, 0.5, 1106 / 1112, o);
}
function dukes(x, y, s, t) { // his awkward bare-knuckle fists
  fist(x - 90 * s + Math.sin(t * 9) * 12 * s, y + Math.cos(t * 7) * 10 * s, 34 * s);
  fist(x + 90 * s + Math.cos(t * 8) * 12 * s, y + Math.sin(t * 6) * 10 * s, 34 * s);
}

// Bar of Lava soap at (x, y)
function soapBar(x, y, rot = 0, s = 1) {
  if (prop('soap', x, y, { w: 98 * s, rot: rot + 0.2 })) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = '#5aa84a'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(-44, -25, 88, 50, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; rrect(-34, -19, 40, 9, 5); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LAVA', 0, 4);
  ctx.restore();
}
// Soap bubbles floating up out of his mouth at (x, y)
function bubbles(x, y, t, n = 9) {
  ctx.lineWidth = 2.5;
  for (let i = 0; i < n; i++) {
    const age = t - i * 0.12; if (age < 0) continue;
    const k = (age * 0.7) % 1, r = (6 + (i * 5) % 13) * Math.min(1, k * 5), bx = x + 25 + k * (50 + (i % 4) * 28) + Math.sin(age * 5 + i) * 8, by = y - k * (150 + (i % 3) * 60);
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.5);
    ctx.fillStyle = 'rgba(225,245,255,0.6)'; ctx.strokeStyle = '#6fa3bd'; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(bx - r * 0.35, by - r * 0.35, r * 0.25, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// Big freeze-frame card
function freezeCard(title, body, t) {
  ctx.fillStyle = 'rgba(26,15,8,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff3d6'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rrect(190, 150, W - 380, 340, 24); ctx.fill(); ctx.stroke();
  bigText(title, W / 2, 225, 72, '#ff4d2e');
  ctx.fillStyle = INK; ctx.font = `bold ${Math.round(34 * UI)}px Georgia`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  wrap(body, W - 480).forEach((l, k) => ctx.fillText(l, W / 2, 290 + k * Math.round(44 * UI)));
  ctx.globalAlpha = 0.5 + Math.sin(t * 5) * 0.5; bigText('tap', W / 2, 455, 30, '#8a5a2a'); ctx.globalAlpha = 1;
}

// =====================================================================
//  JERRY MARK  -  opening: walk-by, "Hey loser", choose your weapon
// =====================================================================
function JerryOpening() {
  let t = 0, frozen = false;
  // timeline (seconds)
  const T_STOP = 2.2, T_RUN = 3.2, T_GONE = 3.9, T_CLOSE = 4.5, T_BACK = 6.6, T_FREEZE = 7.8;
  function drawWorld(tt, blur) {
    townBackground(370 + Math.min(tt, T_GONE) * 25, blur);
    if (tt < T_GONE) { // small Jerry walking along the street
      let x;
      if (tt < T_STOP) x = -120 + tt * 330;
      else if (tt < T_RUN) x = -120 + T_STOP * 330;
      else x = -120 + T_STOP * 330 + (tt - T_RUN) * 1500;
      const walking = tt < T_STOP || tt > T_RUN;
      if (walking && ready('kidStride')) {   // struts in at 330 a second; runs off much faster
        ctx.save(); ctx.translate(x, 700); if (tt > T_RUN) ctx.rotate(0.1);
        moveFrame(KID_STRIDE, tt < T_STOP ? tt * 24 * 1.8 : (tt - T_RUN) * 24 * 3.4, 328); ctx.restore();
      } else drawJerryFeet(x, 700 + (walking ? -Math.abs(Math.sin(tt * 12)) * 8 : 0), 330, { rot: walking ? Math.sin(tt * 12) * 0.06 : 0, pose: walking ? 0 : 5 });
      if (tt > T_STOP && tt < T_RUN) bigText('!', x + 30, 330, 70, '#ff4d2e');
      drawMustache(1000, 700, 1.0, { t: tt });
    } else if (tt < T_BACK) { // close-up from the other side
      const k = clamp((tt - T_GONE) / 0.4, 0, 1);
      const mx = -300 + k * 680, cp = tt > T_CLOSE && tt < T_CLOSE + 0.9 ? jerryTalk(tt) : 0, mo = jerryMouthOff(cp, 1500);
      drawJerryAt(mx, 300, 1500, { t: tt, pose: cp });
      if (tt > T_CLOSE) mouthBubble('Hey loser.', mx + mo.x + 40, 300 + mo.y, mx + mo.x + 300, 300 + mo.y - 70, 320);
    } else { // jumps back, dukes up awkwardly
      const k = clamp((tt - T_BACK) / 0.3, 0, 1), hop = Math.sin(k * Math.PI) * 60;
      const h = 1500 - k * 650, mx = 380 + k * 260, my = 300 - hop + k * 40;
      drawJerryAt(mx, my, h, { t: tt, lean: Math.sin(tt * 6) * 0.04, pose: k < 1 ? 1 : tt > T_FREEZE - 0.5 ? 3 : 0 });

      drawMustache(1050, 710, 1.1, { t: tt });
    }
  }
  return {
    update(dt) { if (!frozen) { t += dt; if (t >= T_FREEZE) frozen = true; } else t += 0; this.ft = (this.ft || 0) + dt; },
    draw() {
      drawWorld(Math.min(t, T_FREEZE), frozen ? 5 : 0);
      if (frozen) freezeCard('Uh oh!', 'Jerry Mark is taking out his anger on you. Choose your weapon.', this.ft || 0);
      else if (t > 0.5) { ctx.globalAlpha = 0.6; bigText('tap to skip', W - 110, 40, 24); ctx.globalAlpha = 1; }
    },
    tap() { if (frozen) go(Weapons()); else { t = T_FREEZE; frozen = true; } },
  };
}

// The weapon menu. Every weapon fails until only the Lava soap is left.
const WEAPONS = [
  { id: 'bow', name: 'Bow & arrow' },
  { id: 'rock', name: 'Rock' },
  { id: 'peas', name: 'Creamed peas' },
  { id: 'vhs', name: 'Old Yeller VHS' },
];
function drawWeaponIcon(id, x, y, s = 1, t = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  if (PROPS_IMG.naturalWidth && id !== 'soap') {
    if (id === 'bow') {
      if (o.cut === undefined) { prop('bow', 0, 0, { h: 112 }); prop('arrow', 14, 0, { w: 96 }); }
      else {   // the string is cut: two loose ends curl away, the bow springs open and the arrow drops
        const k = Math.min(1, o.cut / 0.25), f = o.cut;
        prop('bow', 0, 0, { h: 112 + k * 6, part: [0.13, 0, 1, 1] });
        ctx.strokeStyle = '#c9a46a'; ctx.lineWidth = 1.6; for (const u of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-12, u * 54); ctx.quadraticCurveTo(-13 - k * 12, u * (54 - 26 * (1 - k * 0.3)), -12 - k * 16 + Math.sin(f * 9 + u) * 2, u * (4 + k * 22)); ctx.stroke(); }
        prop('arrow', 14 + f * 6, f * f * 160, { w: 96, rot: f * 0.9 });
      }
    } else prop(id, 0, 0, { w: { rock: 84, peas: 104, vhs: 116 }[id] });
    ctx.restore(); return;
  }
  if (id === 'bow') {
    ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(-10, 0, 40, -1.2, 1.2); ctx.stroke();
    ctx.strokeStyle = '#ddd'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10 + 40 * Math.cos(-1.2), 40 * Math.sin(-1.2)); ctx.lineTo(-10 + 40 * Math.cos(1.2), 40 * Math.sin(1.2)); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(50, 0); ctx.stroke();
    ctx.fillStyle = '#888'; ctx.beginPath(); ctx.moveTo(50, -6); ctx.lineTo(62, 0); ctx.lineTo(50, 6); ctx.fill();
  } else if (id === 'rock') {
    ctx.fillStyle = '#8d8a84'; ctx.beginPath(); ctx.moveTo(-34, 10); ctx.lineTo(-24, -24); ctx.lineTo(10, -32); ctx.lineTo(34, -6); ctx.lineTo(26, 26); ctx.lineTo(-14, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (id === 'peas') {
    ctx.fillStyle = '#f3ead6'; ctx.beginPath(); ctx.moveTo(-30, -20); ctx.lineTo(30, -20); ctx.lineTo(22, 30); ctx.lineTo(-22, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9cc45a'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-22 + (i % 5) * 11, -24 - Math.floor(i / 5) * 8, 6, 0, 7); ctx.fill(); ctx.stroke(); }
  } else if (id === 'vhs') {
    ctx.fillStyle = '#222'; rrect(-48, -28, 96, 56, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f3ead6'; ctx.fillRect(-38, -20, 76, 18); ctx.fillStyle = INK; ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('OLD YELLER', 0, -11);
    ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(-18, 12, 9, 0, 7); ctx.arc(18, 12, 9, 0, 7); ctx.fill();
  } else if (id === 'soap') soapBar(0, 0, 0, 1);
  ctx.restore();
}

function Weapons() {
  let t = 0;
  const used = Weapons.used || (Weapons.used = new Set());
  const boxes = WEAPONS.map((w, i) => ({ ...w, x: 70 + i * 235, y: 470, w: 215, h: 200 }));
  const soapBox = { id: 'soap', name: 'Lava soap', x: 1010, y: 470, w: 215, h: 200 };
  const allUsed = () => WEAPONS.every(w => used.has(w.id));
  return {
    update(dt) { t += dt; },
    draw() {
      townBackground(470, 5);
      drawJerryAt(640, 210, 700, { t, lean: Math.sin(t * 6) * 0.03, pose: t % 4 > 2.6 ? 2 : 0 });
      ctx.fillStyle = 'rgba(26,15,8,0.35)'; ctx.fillRect(0, 430, W, 290);
      bigText('Choose your weapon', W / 2, 60, 56);
      for (const b of boxes.concat([soapBox])) {
        const locked = b.id === 'soap' && !allUsed(), done = used.has(b.id);
        ctx.fillStyle = locked ? '#6b5a44' : '#f5d27a'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(b.x, b.y, b.w, b.h, 18); ctx.fill(); ctx.stroke();
        if (locked) { bigText('?', b.x + b.w / 2, b.y + 80, 90, '#3a2a18'); bigText('locked', b.x + b.w / 2, b.y + 160, 28, '#c9b48a'); }
        else {
          drawWeaponIcon(b.id, b.x + b.w / 2, b.y + 80, 1.3, t);
          ctx.fillStyle = INK; ctx.font = `bold ${Math.round(24 * Math.min(UI, 1.12))}px Georgia`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.name, b.x + b.w / 2, b.y + 165, b.w - 14);
        }
        if (done) { ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(b.x + 30, b.y + 30); ctx.lineTo(b.x + b.w - 30, b.y + b.h - 30); ctx.moveTo(b.x + b.w - 30, b.y + 30); ctx.lineTo(b.x + 30, b.y + b.h - 30); ctx.stroke(); }
      }
    },
    tap(x, y) {
      if (t < 0.3) return;
      const b = boxes.find(b => inside(b, x, y) && !used.has(b.id));
      if (b) { go(WeaponTry(b.id)); return; }
      if (inside(soapBox, x, y)) {
        if (allUsed()) { Weapons.used = null; go(SoapToss()); }
        else { sfx('block'); }
      }
    },
  };
}

// One failed attempt, then back to the menu (or the "out of weapons" freeze)
function WeaponTry(id) {
  let t = 0, done = false;
  const LEN = id === 'rock' ? 4.6 : 3.6;
  const say = {
    bow: [[1.2, 'Nice try.'], [2.4, '*snip*']],
    rock: [[1.3, 'Missed me!'], [1.9, 'PTOOO!']],
    peas: [[0.9, 'AAAH! Creamed peas!'], [2.4, '...still mad, though.']],
    vhs: [[0.9, 'Not... Old Yeller...'], [2.2, "WAAAH! Now I'm REALLY mad!"]],
  }[id];
  return {
    update(dt) { t += dt; if (t > LEN && !done) { done = true; Weapons.used.add(id); go(WEAPONS.every(w => Weapons.used.has(w.id)) ? OutOfWeapons() : Weapons()); } },
    draw() {
      townBackground(470);
      let mx = 640, my = 210, lean = Math.sin(t * 6) * 0.05, filter;
      if (id === 'rock' && t > 0.6 && t < 1.6) mx = 640 + Math.sin(clamp((t - 0.6) / 0.25, 0, 1) * Math.PI / 2) * 220;
      if (id === 'rock' && t >= 1.6) mx = 860 - clamp((t - 1.6) / 0.3, 0, 1) * 220;
      if (id === 'peas' && t > 0.5) { lean = -0.25 + Math.sin(t * 40) * 0.04; my = 230; }
      let pose = 0;
      if (id === 'bow') pose = t < 1.2 ? 0 : t < 1.8 ? jerryTalk(t) : t < 2.4 ? 0 : 2;
      if (id === 'rock') pose = t < 0.55 ? 0 : t < 1.3 ? 5 : t < 1.8 ? jerryTalk(t) : t < 2.3 ? 1 : 2;
      if (id === 'peas') pose = t < 0.5 ? 0 : t < 2.4 ? 5 : 3;
      if (id === 'vhs') pose = t < 0.6 ? 0 : t < 2.0 ? 5 : jerryTalk(t, 3);
      drawJerryAt(mx, my, 700, { t, lean, filter, pose });

      // weapon animations
      if (id === 'bow') {
        drawWeaponIcon('bow', 930, 560, 2.7, t, t > 2.4 ? { cut: t - 2.4 } : {});
        if (t > 1.6 && PROPS_IMG.naturalWidth) {   // he slides in the scissors, snips the air twice, then the string
          const k = clamp((t - 1.6) / 0.35, 0, 1), e = 1 - (1 - k) ** 3, open = t < 2.4 ? Math.sin((t - 1.6) * 16) > -0.2 : t > 2.65;
          prop(open ? 'cutOpen' : 'cutShut', 560 + e * 205 - Math.max(0, t - 2.8) * 300, 560, { w: 240, rot: Math.sin(t * 9) * 0.03 });
        } else if (t > 1.6) { // scissors and the cut string
          ctx.save(); ctx.translate(780, 520); ctx.rotate(-0.6); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillStyle = '#ccc';
          const open = t < 2.4 ? Math.abs(Math.sin(t * 10)) * 0.4 : 0;
          for (const s of [-1, 1]) { ctx.save(); ctx.rotate(s * open); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(90, s * 6); ctx.lineTo(0, s * 14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(-22, s * 16, 14, 0, 7); ctx.stroke(); ctx.restore(); }
          ctx.restore();
        }
        if (t > 2.4) { ctx.fillStyle = 'rgba(245,210,122,0.9)'; bigText('SNIP!', 770, 455, 60); }
      }
      if (id === 'rock') {
        if (t < 1.0) { const k = clamp(t / 0.9, 0, 1); drawWeaponIcon('rock', 640, 650 - k * 420, 1.2 - k * 0.5, t); }
        if (t > 1.9) { // spit covers the screen, then drips away
          const k = clamp((t - 1.9) / 2.5, 0, 1);
          ctx.save(); ctx.globalAlpha = 1 - k * k;
          const blobs = [[300, 200, 170], [620, 330, 230], [950, 240, 190], [480, 520, 160], [860, 560, 180], [180, 450, 120], [1120, 450, 130]];
          for (const [bx, by, r] of blobs) {
            const yy = by + k * 260;
            if (prop('spit', bx, yy - r * 0.9, { w: r * 2.3 * Math.min(1, (t - 1.9) * 9), h: r * (2.3 + k * 1.3), ay: 0.1, flip: bx % 100 > 40 })) continue;
            ctx.fillStyle = 'rgba(225,235,215,0.88)'; ctx.beginPath(); ctx.ellipse(bx, yy, r, r * 0.8, 0, 0, 7); ctx.fill();
            ctx.fillRect(bx - r * 0.15, yy, r * 0.3, 80 + k * 200);
            ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(bx - r * 0.3, yy - r * 0.3, r * 0.25, r * 0.15, -0.5, 0, 7); ctx.fill();
          }
          ctx.restore();
        }
      }
      if (id === 'peas') {
        drawWeaponIcon('peas', 640, 600, 2, t);
        if (t > 0.6) bigText('!!', 780, 120, 70, '#ff4d2e');
      }
      if (id === 'vhs') {
        drawWeaponIcon('vhs', 640, 610, 2, t);
        if (t > 0.6) { ctx.fillStyle = '#6fb7ff'; for (let i = 0; i < 6; i++) { const ty = 120 + ((t * 260 + i * 60) % 200); if (prop('tear', mx - 55 + (i % 2) * 110, ty, { h: 34 })) continue; ctx.beginPath(); ctx.ellipse(mx - 55 + (i % 2) * 110, ty, 9, 14, 0, 0, 7); ctx.fill(); } }
        if (t > 2.0) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 4; i++) { const sy = 20 - ((t * 80 + i * 30) % 90); ctx.beginPath(); ctx.arc(mx - 80 + i * 50, sy + 20, 20, 0, 7); ctx.fill(); } }
      }
      const line = say.filter(([at]) => t >= at).pop(), mo = jerryMouthOff(pose, 700);
      if (line) mouthBubble(line[1], mx + mo.x + 25, my + mo.y, mx + 330, my + mo.y - 50, 380);
      if (id === 'rock' && t > 2.0) { ctx.globalAlpha = clamp((t - 2.0) * 4, 0, 1); bigText('Jerry Mark spit in your face!', W / 2, 655, 44, '#ffffff'); ctx.globalAlpha = 1; }
    },
    tap() {},
  };
}

function OutOfWeapons() {
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw() {
      townBackground(470, 5); drawJerryAt(640, 210, 700, { t, filter: 'blur(4px)', pose: 2 });
      freezeCard('Oh no!', "You're out of weapons. The only thing you have left is a bar of Lava soap.", t);
      soapBar(W / 2, 560, Math.sin(t * 3) * 0.15, 1.6);
    },
    tap() { if (t > 0.5) { Weapons.used = null; go(SoapToss()); } },
  };
}

// =====================================================================
//  JERRY MARK  -  the Lava soap: flick it into his mouth before he finishes
// =====================================================================
function SoapToss() {
  const GOAL = 5, MAXSAID = 3, HOME = { x: W / 2, y: 640 }, HIT_R = 90;
  let t = 0, round = 0, soaped = 0, said = 0, throws = 0;
  let line = '', typed = 0, talkT = 0, phase = 'wait', phaseT = 1.2, jt = 0, jx = W / 2, jy = 290;
  let soap = { x: HOME.x, y: HOME.y, vx: 0, vy: 0, state: 'home', rot: 0 }, drag = null, sudsT = -1, popups = [], over = false, overT = 0;
  // ----- Jerry's personality engine: he reacts to everything you do -----
  // anger 0..100 (red face, steam), hitRow / missRow streaks, a quip bubble on his left side
  const mood = { anger: 0, hitRow: 0, missRow: 0 };
  let quip = null, idleT = 0, laughT = -1, flinchT = -1, dodge = null, dodgedThisRound = false, closest = 1e9, lastSaid = {}, finalLine = '', pose = 0, poseT = 1;
  const JH = 900, mouth = () => { const o = jerryMouthOff(pose, JH); return { x: jx + o.x, y: jy + o.y }; };   // where his mouth is right now
  const lips = q => q < 2 || q === 3 || q === 6;
  function pickPose() {
    const mad = mood.anger > 50;
    if (over) return soaped >= GOAL ? (overT < 1.2 ? 4 : 3) : 2;
    if (phase === 'soaped') return 4;
    if (dodge || flinchT >= 0) return 5;
    if (soap.state === 'flying' && phase === 'talk' && Math.hypot(soap.x - jx, soap.y - jy) < 240) return 5;   // here it comes!
    if (laughT >= 0) return 2;
    if (phase === 'talk') return jerryTalk(t, mad ? 3 : 0);
    if (phase === 'said') return 2;
    return mad ? 3 : 0;
  }
  function say(pool, dur = 1.8, force = false) {
    if (!force && quip && quip.t > 0.6) return;
    const list = LINES[pool] || [pool]; let txt = pick(list);
    if (list.length > 1) while (txt === lastSaid[pool]) txt = pick(list);
    lastSaid[pool] = txt; quip = { txt, t: dur };
  }
  const cocky = () => mood.missRow >= 2;           // he gets lazy when you keep missing (game eases off)
  const alert = () => mood.hitRow >= 2;            // he gets jumpy when you keep hitting
  function onMiss() {
    mood.missRow++; mood.hitRow = 0; mood.anger = Math.max(0, mood.anger - 12); laughT = 0;
    say(closest < HIT_R * 2 ? 'jerryNearMiss' : 'jerryLaugh', 1.8, true);
  }
  function onHit() {
    mood.hitRow++; mood.missRow = 0; mood.anger = Math.min(100, mood.anger + 28); laughT = -1;
    const fast = talkT < 1.2;                      // soaped him before he barely started
    if (mood.hitRow >= 3 || (fast && soaped > 1)) say('jerryCheat', 2.2, true);
    else if (mood.anger >= 85) say('jerryFurious', 2, true);
    else if (mood.anger >= 60) say('jerryMadder', 2, true);
    else if (mood.anger >= 40) say('jerryMad', 2, true);
    else say(Math.random() < 0.3 ? 'jerryHurt' : 'jerryComplain', 1.8, true);
  }
  const firstLines = ["Hey loser, you think you're the golden boy?!"];
  function newLine() { line = round === 0 ? firstLines[0] : round === GOAL - 1 ? "You're a Bastard!" : pick(LINES.jerryTaunts); typed = 0; talkT = 0; phase = 'talk'; }
  function resetSoap() { soap = { x: HOME.x, y: HOME.y, vx: 0, vy: 0, state: 'home', rot: 0 }; }
  const talkRate = () => (6 + round * 1.0) * (cocky() ? 0.8 : 1) * (1 + mood.anger / 400);   // letters per second (angry = talks faster)
  const moveAmp = () => Math.min(140, 30 + round * 22) * (cocky() ? 0.55 : 1);
  const moveSpd = () => 1.0 + round * 0.2;
  function dragVel() {
    const pts = drag.pts, a = pts[0], b = pts[pts.length - 1];
    const dt = Math.max(0.016, b.t - a.t); let vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt;
    const sp = Math.hypot(vx, vy), k = sp > 2300 ? 2300 / sp : 1; return { vx: vx * k, vy: vy * k, sp };
  }
  function launched() {
    throws++; idleT = 0; closest = 1e9;
    // a jumpy Jerry sometimes sidesteps (at most once a round, only after 2+ hits in a row)
    if (alert() && !dodgedThisRound && phase === 'talk' && Math.random() < 0.3) {
      dodgedThisRound = true; dodge = { t: 0, dir: jx > W / 2 ? -1 : 1 }; say('jerryDodge', 1.4, true);
    }
  }
  function dodgeOff() {
    if (!dodge) return 0; const d = dodge.t;
    return 180 * dodge.dir * (d < 0.15 ? d / 0.15 : Math.max(0, 1 - (d - 0.15) / 0.9));
  }
  // ----- the win: he brags, you get a big fat beard, and he steals it and puts it on -----
  const W_BRAG2 = 3.2, W_MEDAL = 5.4, W_GRAB = 7.0, W_WEAR = 7.6, W_DONE = 8.4;
  const medalNow = () => said === 0 ? 3 : said <= 1 ? 2 : 1;
  function winDraw() {
    const m = medalNow(), brag = LINES.jerryWinBrag;
    if (overT < W_MEDAL) {   // he brags, beard-less
      const bp = jerryTalk(t, 3), mo = jerryMouthOff(bp, 900);
      drawJerryAt(W / 2, 300, 900, { t, pose: bp });
      bigText('Mouth: washed.', W / 2, 600, 64);
      mouthBubble(overT < W_BRAG2 ? brag[0] : brag[1], W / 2 + mo.x + 30, 300 + mo.y, W / 2 + mo.x + 300, 300 + mo.y - 60, 420);
      return;
    }
    // the beard medal pops up in front of you
    const pop = Math.min(1, (overT - W_MEDAL) / 0.3), ease = 1 - (1 - pop) ** 3;
    const jxIn = W / 2 + 900 * (1 - clamp((overT - W_GRAB + 0.5) / 0.5, 0, 1) ** 0.6);   // Jerry sneaks back in from the right
    const grabbing = overT > W_GRAB, k = clamp((overT - W_GRAB) / (W_WEAR - W_GRAB), 0, 1);
    const jp = grabbing && k < 1 ? 5 : overT > W_DONE ? 2 : 0, mo = jerryMouthOff(jp, 900), chin = { x: jxIn + mo.x, y: 300 + mo.y + 48 };
    if (overT > W_GRAB - 0.5) drawJerryAt(jxIn, 300, 900, { t, pose: jp });
    const bx = W / 2 + (chin.x - W / 2) * k, by = 430 + (chin.y - 430) * k - Math.sin(k * Math.PI) * 120, br = 80 * ease + (78 - 80) * k;
    drawBeardMedal(bx, by, br, m, overT);
    if (!grabbing) { bigText('You won a ' + MEDAL_NAMES[m] + ' Beard!', W / 2, 270, 56); bigText(throws + ' throws', W / 2, 580, 34); }
    else if (overT > W_WEAR) {
      bigText('Jerry Mark stole your beard!', W / 2, 640, 48, '#ff4d2e');
      const tm = jerryMouthOff(overT > W_DONE ? 2 : 0, 900);
      mouthBubble(LINES.jerryStealBeard[0], jxIn + tm.x - 30, 300 + tm.y, jxIn - 380, 220, 340);
      if (overT > W_DONE) { ctx.globalAlpha = 0.6 + Math.sin(t * 5) * 0.4; bigText('Tap to continue', W / 2, 695, 30); ctx.globalAlpha = 1; }
    }
  }
  return {
    update(dt) {
      t += dt; jt += dt; popups.forEach(p => { if (p.wait > 0) { p.wait -= dt; return; } p.t -= dt; p.y -= 50 * dt; }); popups = popups.filter(p => p.t > 0);
      if (sudsT >= 0) sudsT += dt;
      if (quip) { quip.t -= dt; if (quip.t <= 0) quip = null; }
      if (laughT >= 0) { laughT += dt; if (laughT > 1.4) laughT = -1; }
      if (flinchT >= 0) { flinchT += dt; if (flinchT > 0.8) flinchT = -1; }
      if (dodge) { dodge.t += dt; if (dodge.t > 1.1) dodge = null; }
      poseT += dt; const np = pickPose(); if (np !== pose) { if (!lips(np) || !lips(pose)) poseT = 0; pose = np; }   // a little bounce when he changes pose (not for lips)
      if (over) { overT += dt; return; }
      mood.anger = Math.max(0, mood.anger - dt * 1.5);   // he cools off slowly
      if (phase !== 'soaped') {
        jx = W / 2 + Math.sin(jt * moveSpd()) * moveAmp() + dodgeOff();
        jy = 290 + Math.sin(jt * moveSpd() * 1.7) * Math.min(40, round * 10);
        if (laughT >= 0) jy += Math.abs(Math.sin(laughT * 14)) * -14;   // shaking with laughter
      }
      // waiting around with the soap in your hand makes him impatient
      if (soap.state === 'home' && !drag) { idleT += dt; if (idleT > 3.5 && (soaped + said > 0 || idleT > 5)) { idleT = 0; say('jerryImpatient', 2); } } else idleT = 0;
      phaseT -= dt;
      if (phase === 'wait' && phaseT <= 0) newLine();
      if (phase === 'talk') {
        typed += talkRate() * dt; talkT += dt;
        if (typed >= line.length) {
          said++; phase = 'said'; phaseT = 1.6; sfx('hit'); mood.hitRow = 0;
          popups.push({ x: W / 2, y: 140, txt: 'He got it out!', t: 1.2 });
          if (said >= MAXSAID) { over = true; finalLine = pick(LINES.jerryLetYouWin); quip = null; }
          else say('jerryGloat', 1.5, true);
        }
      }
      if ((phase === 'said' || phase === 'soaped') && phaseT <= 0) { round++; phase = 'wait'; phaseT = 0.9; sudsT = -1; dodgedThisRound = false; if (soap.state !== 'flying') resetSoap(); }
      if (soap.state === 'flying') {
        soap.vy += 1100 * dt; soap.x += soap.vx * dt; soap.y += soap.vy * dt; soap.rot += dt * 8;
        const mo = mouth(), dist = Math.hypot(soap.x - mo.x, soap.y - mo.y); closest = Math.min(closest, dist);
        if (phase === 'talk' && dist < HIT_R) {
          soaped++; phase = 'soaped'; phaseT = 1.8; sudsT = 0; soap.state = 'stuck'; sfx('block');
          popups.push({ x: jx, y: jy - 160, txt: pick(['MMMPH!', 'GLUG!', 'BLECH!', 'Language!']), t: 1.3 });
          if (soaped >= GOAL) { over = true; sfx('win'); finalLine = LINES.jerryWinBrag.join(' '); quip = null; }
          else onHit();
        } else if (soap.y > H + 80 || soap.x < -80 || soap.x > W + 80 || soap.y < -200) { resetSoap(); onMiss(); }
      }
      if (soap.state === 'stuck') { const mo = mouth(); soap.x = mo.x; soap.y = mo.y; }
    },
    draw() {
      townBackground(470);
      const a = mood.anger / 100 * 0.4;   // a light tint: his furious poses are already red
      const angerFilter = a > 0.05 ? `sepia(${(a * 0.7).toFixed(2)}) saturate(${(1 + a * 2.5).toFixed(2)}) hue-rotate(${(-25 * a).toFixed(0)}deg)` : undefined;
      let lean = cocky() ? -0.06 : 0;
      if (laughT >= 0) lean -= 0.08 * Math.sin(Math.min(1, laughT * 3) * Math.PI / 2);
      if (flinchT >= 0) lean += 0.1 * Math.sin(flinchT / 0.8 * Math.PI);
      if (dodge) lean += 0.12 * dodge.dir * Math.max(0, 1 - dodge.t);
      const sq = Math.sin(Math.min(1, poseT / 0.18) * Math.PI) * 0.05, mo = mouth();
      if (!(over && soaped >= GOAL && overT > 1)) drawJerryAt(jx, jy, JH, { t: t * (1 + a * 3), hit: phase === 'soaped' && !over, filter: angerFilter, lean, pose, sx: 1 + sq, sy: 1 - sq });
      if (mood.anger > 50) {   // steam out of his ears
        const sa = Math.min(1, (mood.anger / 100 - 0.5) * 2.5);
        ctx.fillStyle = `rgba(255,255,255,${(0.9 * sa).toFixed(2)})`; ctx.strokeStyle = `rgba(90,90,100,${(0.8 * sa).toFixed(2)})`; ctx.lineWidth = 3;
        for (let i = 0; i < 8; i++) {
          const k = (t * 1.4 + i / 8) % 1, side = i % 2 ? 1 : -1;
          ctx.globalAlpha = 1 - k * 0.7;
          ctx.beginPath(); ctx.arc(mo.x + side * (95 + k * 50), mo.y - 90 - k * 130, 12 + k * 20, 0, 7); ctx.fill(); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      if (laughT >= 0 && laughT < 1.2) ['HA!', 'HA!', 'HA!'].forEach((h, i) => { if (laughT > i * 0.3) bigText(h, jx + 120 + i * 40, jy - 175 - i * 28 - laughT * 15, 30, '#fff8e6'); });
      if (soap.state === 'stuck' && sudsT < 0.35) soapBar(soap.x, soap.y, 0.2, 0.8);
      if (sudsT >= 0) bubbles(mo.x, mo.y, sudsT);
      const bx = Math.min(W - 230, jx + 230);
      const lx = Math.min(W - 230, mo.x + 260), wonNow = over && soaped >= GOAL && overT > 1;
      if (!wonNow && (phase === 'talk' || phase === 'said')) mouthBubble(line.slice(0, Math.ceil(typed)) + (phase === 'talk' ? '...' : ''), mo.x + 30, mo.y, lx, mo.y - 60, 420);
      if (!wonNow && phase === 'soaped') mouthBubble(line.slice(0, Math.max(1, Math.floor(typed))) + ' - MMMPH!', mo.x + 30, mo.y, lx, mo.y - 60, 420);
      if (quip && !over) mouthBubble(quip.txt, mo.x - 30, mo.y, Math.max(170, mo.x - 260), mo.y - 110, 300);
      // aim line while dragging
      if (drag && drag.pts.length > 1) {
        const v = dragVel();
        if (v.sp > 250 && v.vy < -100) {
          ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.strokeStyle = 'rgba(26,15,8,0.6)'; ctx.lineWidth = 2;
          for (let k = 1; k <= 22; k++) { const tt = k * 0.02; const px = soap.x + v.vx * tt, py = soap.y + v.vy * tt + 550 * tt * tt; ctx.beginPath(); ctx.arc(px, py, 9 - k * 0.25, 0, 7); ctx.fill(); ctx.stroke(); }
        }
      }
      if (soap.state !== 'stuck') soapBar(soap.x, soap.y, soap.rot, drag ? 1.15 : 1);
      if (soap.state === 'home' && !drag && soaped === 0 && said === 0) bigText('Drag the soap and flick it at his mouth!', W / 2, 585, 34);
      for (let i = 0; i < GOAL; i++) { ctx.globalAlpha = i < soaped ? 1 : 0.35; soapBar(60 + i * 75, 50, 0, 0.6); }
      ctx.globalAlpha = 1;
      bigText('Lines he got out: ' + said + ' / ' + MAXSAID, W - 230, 50, 30);
      popups.forEach(p => { if (!(p.wait > 0)) bigText(p.txt, p.x, p.y, 44); });
      if (over && overT > 1) {
        ctx.fillStyle = 'rgba(26,15,8,0.6)'; ctx.fillRect(0, 0, W, H);
        const won = soaped >= GOAL;
        if (!won) {
          bubble('Jerry Mark: ' + finalLine, W / 2, 215, 560, true);
          bigText('He got his say!', W / 2, 300, 70); bigText('Tap to try again', W / 2, 420, 40);
        } else winDraw();
      }
    },
    debug: () => ({ jx, jy, pose, mouth: mouth(), phase, soaped, said, anger: mood.anger, hitRow: mood.hitRow, missRow: mood.missRow, quip: quip && quip.txt, dodge: !!dodge, finalLine }),
    testThrow(vx, vy) { if (soap.state === 'home') { soap.vx = vx; soap.vy = vy; soap.state = 'flying'; launched(); } },   // test hook
    down(x, y) {
      if (over) return;
      if (soap.state === 'home' && Math.hypot(x - soap.x, y - soap.y) < 120) {
        drag = { pts: [{ x, y, t: performance.now() / 1000 }] };
        if (Math.random() < 0.35) { flinchT = 0; say('jerryFlinch', 1.3); }   // he flinches when you pick it up
      }
    },
    move(x, y) {
      if (!drag) return;
      soap.x = x; soap.y = y; drag.pts.push({ x, y, t: performance.now() / 1000 }); if (drag.pts.length > 6) drag.pts.shift();
    },
    up() {
      if (!drag) return;
      const n = drag.pts.length, v = dragVel(); drag = null;
      if (n < 2 || v.sp < 250 || !(v.vy < -100)) { resetSoap(); return; }
      soap.vx = v.vx; soap.vy = v.vy; soap.state = 'flying'; sfx('swish'); launched();
    },
    tap() {
      if (!over || overT <= 1) return;
      if (soaped < GOAL) { go(SoapToss()); return; }
      if (overT < W_DONE) { overT = Math.max(overT, overT < W_MEDAL ? (overT < W_BRAG2 ? W_BRAG2 : W_MEDAL) : W_DONE); return; }   // a tap skips ahead
      save.jerryDone = true; jerryResult(throws, said); persist();
      go(Talk(STORY.jerryWin, tt => { townBackground(470); drawJerryAt(W / 2, 290, 900, { t: tt, pose: 4 }); const bo = jerryMouthOff(4, 900); drawBeardMedal(W / 2 + bo.x, 290 + bo.y + 48, 78, medalOf('jerry') || 1, tt); bubbles(W / 2, 290, tt + 1); }, () => go(Menu())));
    },
  };
}

// ---------- main loop ----------
noteScenes();
const qs = new URLSearchParams(location.search);
const jump = { fly: () => { const s = openingScene(); if (s.seek && qs.get('at')) s.seek(+qs.get('at')); return s; }, intro: () => Intro(() => go(Menu()), +(qs.get('at') || 0)), menu: Menu, band: () => BandMenu(), race: () => RaceMenu(), raceparty: () => { const s = RaceParty(); if (qs.get('at')) s.seek(+qs.get('at')); return s; }, racerun: () => { const s = rcNewRun(), z = +(qs.get('at') || 0); if (z) { if (z > RC.meet) rcStartRace(s); s.z = z; s.stopped = z > RC.ranger; s.jumped = z > RC.jump; if (s.raced) s.riders.forEach(r => { r.z += z - RC.meet; }); } return RaceRun(s, { resume: z > 0 }); }, racecomic: () => RaceComic(rcNewRun()), racemeet: () => { const s = RaceMeet(rcNewRun()); if (qs.get('at')) s.seek(+qs.get('at')); return s; }, racestop: () => RaceStop(rcNewRun()), racejump: () => RaceJump(rcNewRun()), raceend: () => RaceEnd(), bforge: () => { WB.on = true; return BandMesa(); }, btv: () => { WB.on = true; return StrollTV(+(qs.get('at') || 0)); }, btitle: () => BandTitle(), bwalk: () => { WB.on = true; return BandWalk(+(qs.get('at') || 160)); }, bcomic: () => { WB.on = true; return BandComic(); }, brun: () => { WB.on = true; return PosseChase(+(qs.get('block') || 0), { pp: WB_RUN }); }, bdrive: () => { WB.on = true; return BandDrive(); }, bdoor: () => { WB.on = true; return BandDoor(); }, bphoto: () => { WB.on = true; return BandPhoto(); }, lakeintro: Lake, lake: LakeRun, jerry: JerryOpening, weapons: Weapons, soap: SoapToss, medals: () => MedalBoard(() => go(Menu())), settings: () => SettingsScene(() => go(Menu())), birds: HappyBirdsMenu, birdlvl: () => HappyBirds(+(qs.get('lvl') || 0)), lunch: LunchMenu, lunchplay: LunchRush, remedy: RemedyMenu, remedyplay: () => RemedyShop(+(qs.get('lvl') || 0)), fixer: FixerMenu, fixerplay: () => FixerUpper(+(qs.get('step') || 0)), fixerlater: FixerLater,
  stroll: StrollMenu, forge: StrollForge, twister: StrollTwister, tv: () => StrollTV(+(qs.get('at') || 0)), walk: () => StrollWalk(+(qs.get('at') || 60)), possetitle: PosseTitle, possehow: PosseHow, posse: () => PosseChase(+(qs.get('block') || 0)), florida: () => StrollFlorida(), wake: () => StrollWake(), strollend: () => StrollEnd(22, 1) }[qs.get('scene')];
go(jump ? jump() : Title());
let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05); last = now;   // never negative (the first frame can start before 'last')
  if (!Notes.paused) { scene.update(dt); scene.draw(); Notes.tick(dt); Edges.tick(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
