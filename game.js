// =====================================================================
//  THE SAVAGE BASTARD  -  part 1: Lake Day tutorial + Jerry Mark's Closet (soap toss)
// =====================================================================

// ---------- LINES: edit these freely, keep the quotes and commas ----------
const LINES = {
  jerryTaunts: [
    "You think you're the golden boy?!",
    "You're a Bastard!",
    "I been practicin' in here!",
    "That all you got, Peach Fuzz?",
    "Sooner born, Sooner bred!",
    "I'm just warmin' up!",
  ],
  jerryHurt: ["Lucky shot!", "Ow! ...I meant to do that.", "That one tickled."],
};

const VERSION = 'v8 opening';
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
for (const n of ['jerry', 'mustache', 'youngjimmy']) { IMG[n] = new Image(); IMG[n].src = n + '.webp'; }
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
let save = { wax: 0, lakeDone: false, closetDone: false, bestDraw: null };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY)) || {}); } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

// ---------- sound (tiny synth, no files) ----------
let ac = null;
function sfx(kind) {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.connect(g); g.connect(ac.destination);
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
function button(b, label, sub, enabled = true) {
  ctx.fillStyle = enabled ? '#f5d27a' : '#8a7a5a'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  rrect(b.x, b.y, b.w, b.h, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px Georgia, serif'; ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 - (sub ? 14 : 0));
  if (sub) { ctx.font = `italic ${Math.round(22 * UI)}px Georgia, serif`; ctx.fillText(sub, b.x + b.w / 2, b.y + b.h / 2 + 22); }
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
  if (!ready('mustache')) return drawMustacheVec(x, y, s, o);
  const t = o.t || 0, sq = o.squash || 0, h = 165 * s * (o.fuzz ? 0.9 : 1);
  let rot = 0, by = 0;
  if (o.walking) { rot = Math.sin(t * 14) * 0.07; by = -Math.abs(Math.sin(t * 14)) * 7 * s; }
  else rot = Math.sin(t * 2.5) * 0.025;
  if (o.punch) rot = 0.12;
  const shake = o.bristle ? Math.sin(t * 80) * 4 : 0;
  if (o.bristle) { // bristle spikes burst
    ctx.save(); ctx.strokeStyle = '#3b1f0e'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    const cy = y - h * 0.48;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * h * 0.42, cy + Math.sin(a) * h * 0.32); ctx.lineTo(x + Math.cos(a) * h * 0.62, cy + Math.sin(a) * h * 0.48); ctx.stroke(); }
    ctx.restore();
  }
  sprite(IMG.mustache, x + shake, y + by, h, {
    rot, flip: o.flip, sx: (1 + sq * 0.25) * (o.bristle ? 1.12 : 1) * (o.punch ? 1.1 : 1), sy: (1 - sq * 0.25) * (o.bristle ? 1.12 : 1) * (o.punch ? 1.1 : 1),
    filter: o.fuzz ? 'sepia(0.4) brightness(1.55) saturate(0.6)' : undefined, alpha: o.fuzz ? 0.92 : undefined,
  });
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
    },
    tap() {
      try { if (!document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (e) {}
      go(Intro(() => go(Menu())));
    },
  };
}

// ---------- menu (stand-in for Nancy's ranch hub) ----------
function Menu() {
  let t = 0;
  const bLake = { x: 140, y: 250, w: 460, h: 150 }, bCloset = { x: 680, y: 250, w: 460, h: 150 };
  const bTitle = { x: 30, y: 30, w: 150, h: 60 }, bIntro = { x: 200, y: 30, w: 250, h: 60 };
  return {
    update(dt) { t += dt; },
    draw() {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f2b066'); g.addColorStop(1, '#c46b2e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#9c4a22'; ctx.beginPath(); ctx.moveTo(0, 560); for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 520 - Math.abs(Math.sin(x * 0.01)) * 70); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
      ctx.fillStyle = '#d99a5a'; ctx.fillRect(0, 620, W, 100);
      bigText('Allen Gulch', W / 2, 120, 72);
      button(bLake, 'Lake Day', save.lakeDone ? '✔ done · the tutorial' : 'the tutorial');
      button(bCloset, "Jerry Mark's Closet", save.closetDone ? '✔ mouth washed' : 'soap his mouth');
      button(bTitle, 'Title');
      button(bIntro, 'Opening ▶');
      drawMustache(W / 2, 650, 1.5, { t, fuzz: !save.lakeDone });
      waxBadge(W - 200, 60); bigText('× ' + save.wax, W - 120, 62, 40);
    },
    tap(x, y) {
      if (inside(bLake, x, y)) go(Lake());
      else if (inside(bCloset, x, y)) go(ClosetIntro());
      else if (inside(bTitle, x, y)) go(Title());
      else if (inside(bIntro, x, y)) go(Intro(() => go(Menu())));
    },
  };
}

// =====================================================================
//  LAKE DAY (tutorial)
// =====================================================================
function lakeBackground(t, scroll = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6d58e'); g.addColorStop(0.55, '#f0a860'); g.addColorStop(0.56, '#4f8a96'); g.addColorStop(1, '#2d5d6a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sun
  ctx.fillStyle = '#fff1c2'; ctx.beginPath(); ctx.arc(1000, 150, 70, 0, 7); ctx.fill();
  // far hills
  ctx.fillStyle = '#6f8a52'; ctx.beginPath(); ctx.moveTo(0, 400);
  for (let x = 0; x <= W + 40; x += 40) ctx.lineTo(x, 360 + Math.sin((x + scroll * 0.2) * 0.008) * 30); ctx.lineTo(W, 400); ctx.fill();
  // ripples
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) { const rx = ((i * 157 - scroll * 0.5) % (W + 200) + W + 200) % (W + 200) - 100; const ry = 430 + (i % 4) * 30; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 50, ry); ctx.stroke(); }
  // dock
  ctx.fillStyle = '#8b5a2b'; ctx.fillRect(0, 560, W, 30); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-5, 560, W + 10, 30);
  for (let i = 0; i < 20; i++) { const px = ((i * 90 - scroll) % 1800 + 1800) % 1800 - 60; ctx.fillStyle = '#6b4220'; ctx.fillRect(px, 590, 22, 130); ctx.strokeRect(px, 590, 22, 130); ctx.beginPath(); ctx.moveTo(px + 70, 560); ctx.lineTo(px + 70, 590); ctx.stroke(); }
  // 70s photo vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 800); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(70,35,10,0.45)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

function Lake() {
  const intro = [
    { who: '', text: 'Long before the Barber... a summer day at the lake. The 1970s.' },
    { who: '', text: "Young Jimmy's mustache was just a whisper of a thing. Peach Fuzz." },
    { who: 'Somebody on the dock', text: 'Jimmy, you got a little dirt on your lip.' },
    { who: 'The Mustache', text: "...That's ME." },
  ];
  return Talk(intro, t => { lakeBackground(t); if (ready('youngjimmy')) sprite(IMG.youngjimmy, 330, 640, 677, { rot: Math.sin(t * 1.5) * 0.015 }); drawMustache(800, 560, 1.4, { t, fuzz: true }); }, () => go(LakeRun()));
}

function LakeRun() {
  const GROUND = 560, PX = 280, SPEED = 300, LENGTH = 9500;
  const m = { y: GROUND, vy: 0, bristle: 0, squash: 0, inv: 0 };
  let dist = 0, t = 0, hearts = 3, wax = 0, things = [], teach = 0, frozen = false, flash = 0, popups = [], done = false;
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
      if (!frozen && teach && !things.some(th => th.tag && !th.passed && !th.dead)) teach = 0;
      const sp = frozen ? 0 : SPEED;
      dist += sp * dt;
      m.vy += 2600 * dt; m.y += m.vy * dt;
      if (m.y >= GROUND) { if (m.vy > 300) m.squash = 1; m.y = GROUND; m.vy = 0; }
      m.squash = Math.max(0, m.squash - dt * 5); m.bristle -= dt; m.inv -= dt;
      for (const th of things) {
        th.t += dt; th.x -= sp * dt;
        if (th.kind === 'frog') th.y = GROUND - Math.abs(Math.sin(th.t * 3)) * 110;
        if (th.kind === 'fly') th.y += Math.sin(th.t * 6) * 1.2;
        if (th.dead) continue;
        const dx = th.x - PX, dy = th.y - (m.y - 60);
        if (th.kind === 'fly' && m.bristle > 0 && Math.abs(dx) < 150 && Math.abs(dy) < 120) { th.dead = true; popups.push({ x: th.x, y: th.y, txt: 'SHOO!', t: 0.8 }); continue; }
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
        save.wax += wax + bonus; save.lakeDone = true; persist(); sfx('win');
        go(Talk([
          { who: '', text: `You made it down the dock! ${wax} wax tins collected, +${bonus} bonus.` },
          { who: '', text: "Nobody took that Peach Fuzz seriously. Not yet." },
          { who: 'The Mustache', text: 'Someday this lip is gonna be LEGENDARY.' },
        ], tt => { lakeBackground(tt, dist); if (ready('youngjimmy')) sprite(IMG.youngjimmy, 330, 640, 677); drawMustache(800, GROUND, 1.4, { t: tt, fuzz: true }); }, () => go(Menu())));
      }
    },
    draw() {
      lakeBackground(t, dist);
      // end flag: beach towel
      const ex = LENGTH - dist + PX + 120;
      if (ex < W + 100) { ctx.fillStyle = '#e8b33a'; ctx.fillRect(ex, GROUND - 140, 8, 140); ctx.fillStyle = '#d9542b'; ctx.fillRect(ex + 8, GROUND - 140, 80, 50); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(ex + 8, GROUND - 140, 80, 50); }
      for (const th of things) {
        if (th.dead) continue;
        ctx.save(); ctx.translate(th.x, th.y); ctx.strokeStyle = INK; ctx.lineWidth = 4;
        if (th.kind === 'box') { ctx.fillStyle = '#3f7a4a'; rrect(-40, -55, 80, 55, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ccc'; ctx.fillRect(-10, -48, 20, 10); }
        else if (th.kind === 'bucket') { ctx.fillStyle = '#a7a7a7'; ctx.beginPath(); ctx.moveTo(-32, -60); ctx.lineTo(32, -60); ctx.lineTo(24, 0); ctx.lineTo(-24, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); bigText('BAIT', 0, -30, 18, '#fff'); }
        else if (th.kind === 'frog') { ctx.fillStyle = '#5ca33d'; ctx.beginPath(); ctx.ellipse(0, -25, 38, 25, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 15, -50, 10, 0, 7); ctx.fill(); ctx.stroke(); } ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-17, -50, 4, 0, 7); ctx.arc(13, -50, 4, 0, 7); ctx.fill(); }
        else if (th.kind === 'fly') { ctx.fillStyle = 'rgba(220,240,255,0.8)'; ctx.beginPath(); ctx.ellipse(-8, -18 + Math.sin(t * 60) * 4, 20, 10, -0.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 16, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(-20, -4, 8, 0, 7); ctx.fill(); }
        else { waxBadge(0, 0); }
        ctx.restore();
      }
      if (!(m.inv > 0 && Math.floor(t * 12) % 2)) drawMustache(PX, m.y, 1, { t, fuzz: true, walking: m.y >= GROUND - 1 && !frozen, squash: m.squash, bristle: m.bristle > 0 });
      popups.forEach(p => bigText(p.txt, p.x, p.y, 30));
      // HUD
      for (let i = 0; i < 3; i++) bigText('♥', 50 + i * 50, 50, 44, i < hearts ? '#e0413a' : '#6b4a3a');
      waxBadge(W - 170, 50); bigText('× ' + wax, W - 100, 52, 36);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(400, 36, 480, 14); ctx.fillStyle = '#f5d27a'; ctx.fillRect(400, 36, 480 * Math.min(1, dist / LENGTH), 14);
      if (teach) {
        ctx.fillStyle = 'rgba(26,15,8,0.45)'; ctx.fillRect(teach === 1 ? 0 : W / 2, 0, W / 2, H);
        bigText(hint(), W / 2, 200, 48);
        bigText(teach === 1 ? '👈' : '👉', teach === 1 ? W / 4 : W * 0.75, 330, 90);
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
//  JERRY MARK'S CLOSET
// =====================================================================
function saloonBackground() {
  ctx.fillStyle = '#5a3418'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#3e2412'; ctx.lineWidth = 4;
  for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  ctx.fillStyle = '#3e2412'; ctx.fillRect(0, 560, W, 160);
}
function wardrobe(open, t) {
  ctx.save(); ctx.translate(W / 2, 0); ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.fillStyle = '#2a170a'; ctx.fillRect(-260, 80, 520, 500); ctx.strokeRect(-260, 80, 520, 500);
  ctx.fillStyle = '#7a4a22'; ctx.beginPath(); ctx.moveTo(-290, 80); ctx.lineTo(0, 30); ctx.lineTo(290, 80); ctx.closePath(); ctx.fill(); ctx.stroke();
  const o = open * 230;
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(-260 - o * 0.5, 80, 260 - o * 0.6, 500); ctx.strokeRect(-260 - o * 0.5, 80, 260 - o * 0.6, 500);
  ctx.fillRect(o * 0.6, 80, 260 - o * 0.6 + o * 0.5, 500); ctx.strokeRect(o * 0.6, 80, 260 - o * 0.6 + o * 0.5, 500);
  ctx.restore();
}

// Jerry Mark with his mouth at (mx, my). Image anchor = his mouth.
const JERRY_MOUTH = { ax: 0.633, ay: 0.202 };
function drawJerryAt(mx, my, h, o = {}) {
  if (!ready('jerry')) return drawJerryVec(mx, my + 300, h / 1100, o);
  const t = o.t || 0;
  let rot = Math.sin(t * 2) * 0.03, filter;
  if (o.hit) { rot = Math.sin(t * 40) * 0.05; filter = 'brightness(1.4) hue-rotate(60deg)'; }
  if (o.lean) rot += o.lean;
  sprite(IMG.jerry, mx, my, h, { ...JERRY_MOUTH, rot, filter });
}

// Green bar of soap at (x, y)
function soapBar(x, y, rot = 0, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = '#3fae4f'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(-42, -24, 84, 48, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; rrect(-32, -18, 40, 10, 5); ctx.fill();
  ctx.fillStyle = '#eaffea'; ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SOAP', 0, 4);
  ctx.restore();
}
function suds(x, y, t, n = 10) {
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.strokeStyle = '#9fc6d9'; ctx.lineWidth = 3;
  for (let i = 0; i < n; i++) {
    const a = i * 0.7 + t * 2, r = 30 + (i % 3) * 24, yy = y - t * 40 * (1 + i % 3);
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, yy + Math.sin(a) * 18, 8 + (i % 4) * 5, 0, 7); ctx.fill(); ctx.stroke();
  }
}

function ClosetIntro() {
  const lines = [
    { who: '', text: 'At the back of the saloon stands an old wardrobe. Something inside is... polishing?' },
    { who: 'Jerry Mark', text: "Took y'all ten years." },
    { who: 'Jerry Mark', text: "And I got a few things to say about that. You're a B—" },
    { who: '', text: "Uh oh. Get the green soap! Flick it into his mouth before he finishes a sentence." },
  ];
  let openT = 0;
  return Talk(lines, t => {
    saloonBackground(); openT = Math.min(1, openT + 0.02);
    wardrobe(openT, t);
    ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 260, 80, 520, 500); ctx.clip();
    drawJerryAt(W / 2, 290, 950, { t }); ctx.restore();
    soapBar(W / 2, 650);
  }, () => go(SoapToss()));
}

function SoapToss() {
  const GOAL = 5, MAXSAID = 3, HOME = { x: W / 2, y: 640 };
  let t = 0, round = 0, soaped = 0, said = 0;
  let line = '', typed = 0, phase = 'wait', phaseT = 0.8, jt = 0, jx = W / 2, jy = 290;
  let soap = { x: HOME.x, y: HOME.y, vx: 0, vy: 0, state: 'home', rot: 0 }, drag = null, hitT = 0, sudsT = -1, popups = [], over = false, overT = 0;
  const pool = () => LINES.jerryTaunts.concat(LINES.jerryHurt);
  function newLine() { line = round === 0 ? "You're a Bastard!" : pick(pool()); typed = 0; phase = 'talk'; }
  function resetSoap() { soap = { x: HOME.x, y: HOME.y, vx: 0, vy: 0, state: 'home', rot: 0 }; }
  const talkRate = () => 7 + round * 1.6;          // letters per second
  const moveAmp = () => Math.min(170, 40 + round * 30);
  const moveSpd = () => 1.2 + round * 0.35;
  return {
    update(dt) {
      t += dt; jt += dt; popups.forEach(p => { p.t -= dt; p.y -= 50 * dt; }); popups = popups.filter(p => p.t > 0);
      if (sudsT >= 0) sudsT += dt;
      if (over) { overT += dt; return; }
      // Jerry ducks and weaves inside the wardrobe
      if (phase !== 'soaped') { jx = W / 2 + Math.sin(jt * moveSpd()) * moveAmp(); jy = 290 + Math.sin(jt * moveSpd() * 1.7) * Math.min(50, round * 12); }
      phaseT -= dt;
      if (phase === 'wait' && phaseT <= 0) newLine();
      if (phase === 'talk') {
        typed += talkRate() * dt;
        if (typed >= line.length) { // he got it out
          said++; phase = 'said'; phaseT = 1.6; sfx('hit');
          popups.push({ x: W / 2, y: 140, txt: 'Too slow!', t: 1.2 });
          if (said >= MAXSAID) { over = true; }
        }
      }
      if ((phase === 'said' || phase === 'soaped') && phaseT <= 0) { round++; phase = 'wait'; phaseT = 0.9; sudsT = -1; if (soap.state !== 'flying') resetSoap(); }
      // soap flight
      if (soap.state === 'flying') {
        soap.vy += 1100 * dt; soap.x += soap.vx * dt; soap.y += soap.vy * dt; soap.rot += dt * 8;
        if (phase === 'talk' && Math.hypot(soap.x - jx, soap.y - jy) < 60) {
          soaped++; phase = 'soaped'; phaseT = 1.8; sudsT = 0; soap.state = 'stuck'; sfx('block');
          popups.push({ x: jx, y: jy - 140, txt: pick(['MMMPH!', 'GLUG!', 'BLECH!', 'Language!']), t: 1.3 });
          if (soaped >= GOAL) { over = true; sfx('win'); }
        } else if (soap.y > H + 80 || soap.x < -80 || soap.x > W + 80 || soap.y < -200) { resetSoap(); }
      }
      if (soap.state === 'stuck') { soap.x = jx; soap.y = jy; }
    },
    draw() {
      saloonBackground(); wardrobe(1, t);
      ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 260, 80, 520, 500); ctx.clip();
      drawJerryAt(jx, jy, 950, { t, hit: phase === 'soaped' });
      ctx.restore();
      if (soap.state === 'stuck') soapBar(soap.x, soap.y, 0.2, 0.8); 
      if (sudsT >= 0) suds(jx, jy, sudsT);
      // speech bubble
      if (phase === 'talk' || phase === 'said') bubble(line.slice(0, Math.ceil(typed)) + (phase === 'talk' ? '…' : ''), Math.min(W - 230, jx + 220), jy - 40, 420, true);
      if (phase === 'soaped') bubble(line.slice(0, Math.max(1, Math.floor(typed))) + '—MMMPH!', Math.min(W - 230, jx + 220), jy - 40, 420, true);
      if (soap.state !== 'stuck') soapBar(soap.x, soap.y, soap.rot, drag ? 1.15 : 1);
      if (soap.state === 'home' && !drag && soaped === 0 && said === 0) bigText('Drag the soap and flick it at his mouth!', W / 2, 585, 34);
      // score
      for (let i = 0; i < GOAL; i++) soapBar(60 + i * 70, 50, 0, 0.6 * (i < soaped ? 1 : 0.7));
      ctx.save(); ctx.globalAlpha = 0.5; for (let i = soaped; i < GOAL; i++) { ctx.fillStyle = '#000'; rrect(60 + i * 70 - 26, 36, 52, 29, 8); ctx.fill(); } ctx.restore();
      bigText('Lines he got out: ' + said + ' / ' + MAXSAID, W - 230, 50, 30);
      popups.forEach(p => bigText(p.txt, p.x, p.y, 48));
      if (over && overT > 1) {
        ctx.fillStyle = 'rgba(26,15,8,0.6)'; ctx.fillRect(0, 0, W, H);
        const won = soaped >= GOAL;
        bigText(won ? 'Mouth: washed.' : 'He got his say!', W / 2, 300, 70);
        bigText(won ? 'Tap to continue' : 'Tap to try again', W / 2, 420, 40);
      }
    },
    down(x, y) {
      if (over) return;
      if (soap.state === 'home' && Math.hypot(x - soap.x, y - soap.y) < 110) drag = { pts: [{ x, y, t: performance.now() / 1000 }] };
    },
    move(x, y) {
      if (!drag) return;
      soap.x = x; soap.y = y; drag.pts.push({ x, y, t: performance.now() / 1000 }); if (drag.pts.length > 6) drag.pts.shift();
    },
    up() {
      if (!drag) return;
      const pts = drag.pts, a = pts[0], b = pts[pts.length - 1]; drag = null;
      const dt = Math.max(0.016, (b.t || 0) - (a.t || 0));
      let vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt;
      const sp = Math.hypot(vx, vy);
      if (pts.length < 2 || sp < 300 || vy > -100) { resetSoap(); return; }
      const k = Math.min(1, 2300 / sp); vx *= k; vy *= k;
      soap.vx = vx; soap.vy = vy; soap.state = 'flying'; sfx('swish');
    },
    debug: () => ({ jx, jy, phase, soaped, said }),
    tap() {
      if (!over || overT <= 1) return;
      if (soaped < GOAL) { go(SoapToss()); return; }
      const first = !save.closetDone;
      save.wax += 25; save.closetDone = true; persist();
      go(Talk([
        { who: 'Jerry Mark', text: 'Pfft! Blech! Not the green soap AGAIN!' },
        { who: 'Jerry Mark', text: "Alright, alright, I'm comin' out. But I LET you do that. Everybody saw it." },
        { who: '', text: first ? 'Jerry Mark joins the posse, minty fresh! +25 wax.' : 'Jerry Mark still insists he let you. +25 wax.' },
      ], tt => { saloonBackground(); wardrobe(1, tt); drawJerryAt(W / 2, 290, 950, { t: tt }); suds(W / 2, 290, (tt % 2)); }, () => go(Menu())));
    },
  };
}

// ---------- main loop ----------
const qs = new URLSearchParams(location.search);
const jump = { intro: () => Intro(() => go(Menu()), +(qs.get('at') || 0)), menu: Menu, lakeintro: Lake, lake: LakeRun, closet: ClosetIntro, soap: SoapToss }[qs.get('scene')];
go(jump ? jump() : Title());
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  scene.update(dt); scene.draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
