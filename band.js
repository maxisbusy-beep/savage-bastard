// =====================================================================
//  THE SAVAGE BASTARD  -  WES'S GAME, THE BAND VERSION
//  The shop from the inside and the anvil > twister > TV show > the walk to
//  band practice > the comic book > the run (PosseChase in posse.js, made
//  easy) > the Beretta > Florida > back home.
//  Try it with ?scene=band. The words are BAND_LINES in lines.js.
//  Uses the drawing and sound helpers in stroll.js.
// =====================================================================

const WL = BAND_LINES;
const WB = { on: false, got: new Set(), notes: 0, healed: 0, score: 0 };

// ---------- settings (easy to tweak) ----------
const WB_SPEED = 400;          // how fast John Wesley walks to practice
// the run. need = how many to turn back before the road opens; most = how many come at once; pace = how fast they are
const WB_RUN = {
  speed: 350, touches: 3, hold: 2, toolEvery: 3, gold: 1, patience: 32,   // patience = the road opens by itself after this many seconds
  blocks: [
    { len: 2100, need: 2, most: 3, pace: 0.62, who: ['john', 'candle', 'duck', 'g3', 'g4', 'g7'] },
    { len: 2100, need: 3, most: 4, pace: 0.7, who: ['blo', 'book', 'baker', 'a4', 'a5', 'a3'] },
    { len: 2100, need: 3, most: 5, pace: 0.78, who: ['a6', 'smith', 'proctor', 'scot', 'g1', 'a1', 'a2'] },
  ],
  pace: { a4: 120, a5: 128, a6: 66, a3: 58, duck: 84, candle: 88, john: 110, book: 82, baker: 80, a1: 98 },
};
Object.assign(SW_TALL, { bru: 236, blo: 240 });
Object.assign(TOWN_VOICES, { bru: { snd: 'aah', pitch: 1.35, speed: 8, wobble: 0.12 }, blo: { snd: 'aah', pitch: 1.5, speed: 9, wobble: 0.22 } });

let wbLoading = false;
function wbLoad() {
  swLoad(); if (wbLoading) return; wbLoading = true;
  for (const n of ['shop', 'lookup', 'duo', 'face_john', 'face_john_t', 'face_jw', 'face_bru', 'face_blo', 'face_blo_t']) { const im = new Image(); im.src = 'stroll/' + n + '.webp?v=1'; SW_IMG[n] = im; }
  const L = ['fx_clap']; for (let i = 0; i < 10; i++) L.push('band_' + i); for (let i = 0; i < 6; i++) L.push('fx_note' + i);
  for (const n of L) fetch('stroll/' + n + '.mp3?v=1').then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) SW_RAW[n] = b; }).catch(() => {});
}
// ---------- the band: ten recordings that run together. Each instrument is turned up when it's handed over ----------
const WB_MIX = { src: null, g: [], out: null };
const WB_VOL = [0.5, 0.6, 0.3, 0.42, 0.34, 0.4, 0.55, 0.7, 0.5, 0.26];
function wbBandStart(on) {
  if (WB_MIX.src || !ac || ac.state !== 'running') return; for (let i = 0; i < 10; i++) if (!SW_BUF['band_' + i]) return;
  swMusicStop(0.3); const t0 = ac.currentTime + 0.06; WB_MIX.src = []; WB_MIX.g = []; WB_MIX.out = ac.createGain(); WB_MIX.out.gain.value = 0.85; WB_MIX.out.connect(bus('music'));
  for (let i = 0; i < 10; i++) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = SW_BUF['band_' + i]; s.loop = true; s.loopEnd = Math.min(s.buffer.duration, 17.143); g.gain.value = on.has(i) ? WB_VOL[i] : 0; s.connect(g); g.connect(WB_MIX.out); s.start(t0); WB_MIX.src.push(s); WB_MIX.g.push(g); }
}
const wbBandOn = i => { if (WB_MIX.src) WB_MIX.g[i].gain.setTargetAtTime(WB_VOL[i], ac.currentTime, 0.05); };
function wbBandStop(fade = 0.2) { if (!WB_MIX.src) return; try { WB_MIX.out.gain.setTargetAtTime(0, ac.currentTime, fade / 3); for (const s of WB_MIX.src) s.stop(ac.currentTime + fade * 2); } catch (e) {} WB_MIX.src = null; }

// ---------- the instruments ----------
const WB_INST = ['', 'drums', 'triangle', 'clarinet', 'flute', 'cymbals', 'cello', 'sousaphone', 'trumpet', 'bagpipes'];   // same order as the recordings
function wbInst(n, x, y, s = 1, rot = 0) {   // about 100 across at s = 1
  if (n === 'sousaphone') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ppTool('sousa', 0, 0, 118 * s); ctx.restore(); return; }
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = ctx.lineCap = 'round';
  const brass = () => { const g = ctx.createLinearGradient(0, -30, 0, 30); g.addColorStop(0, '#ffe9a0'); g.addColorStop(0.5, '#e5a92c'); g.addColorStop(1, '#a86a14'); return g; };
  if (n === 'drums') { ctx.fillStyle = '#c2333a'; ctx.beginPath(); ctx.moveTo(-44, -14); ctx.lineTo(-44, 26); ctx.ellipse(0, 26, 44, 14, 0, Math.PI, 0, true); ctx.lineTo(44, -14); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ffe7a8'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 5; i++) { ctx.moveTo(-40 + i * 18, -4); ctx.lineTo(-31 + i * 18, 32); ctx.lineTo(-22 + i * 18, -4); } ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillStyle = '#fff6e2'; ctx.beginPath(); ctx.ellipse(0, -14, 44, 14, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-34, -46); ctx.lineTo(10, -16); ctx.moveTo(38, -50); ctx.lineTo(-4, -14); ctx.stroke(); ctx.strokeStyle = '#d9a566'; ctx.lineWidth = 4.5; ctx.stroke(); }
  if (n === 'triangle') { for (const [c, w] of [[INK, 14], ['#d8dfe8', 7]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(14, 32); ctx.lineTo(-38, 32); ctx.lineTo(0, -34); ctx.lineTo(38, 32); ctx.stroke(); ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(48, -20); ctx.stroke(); } }
  if (n === 'clarinet' || n === 'flute') { const f = n === 'flute'; ctx.rotate(f ? -0.35 : -0.9); ctx.fillStyle = f ? '#dfe6ee' : '#33303a'; if (!f) { ctx.beginPath(); ctx.moveTo(-60, -7); ctx.lineTo(-44, -7); ctx.lineTo(38, -8); ctx.quadraticCurveTo(52, -10, 60, -20); ctx.lineTo(60, 20); ctx.quadraticCurveTo(52, 10, 38, 8); ctx.lineTo(-44, 7); ctx.closePath(); ctx.fill(); ctx.stroke(); } else { rrect(-62, -7, 124, 14, 7); ctx.fill(); ctx.stroke(); } ctx.fillStyle = f ? '#8f9aa8' : '#e8e2d0'; ctx.lineWidth = 2.5; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-26 + i * 13, -2, 5, 0, 7); ctx.fill(); ctx.stroke(); } }
  if (n === 'cymbals') for (const q of [-1, 1]) { ctx.save(); ctx.translate(q * 22, 0); ctx.rotate(q * 0.3); ctx.fillStyle = brass(); ctx.beginPath(); ctx.ellipse(0, 0, 14, 46, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 8, 28, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 4; ctx.fillStyle = '#7a3a24'; ctx.beginPath(); ctx.arc(q * 11, 0, 9, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  if (n === 'cello') { ctx.fillStyle = '#3a2418'; ctx.fillRect(-4, -64, 8, 60); ctx.strokeRect(-4, -64, 8, 60); ctx.fillStyle = '#a4522a'; ctx.beginPath(); ctx.moveTo(0, -30); ctx.bezierCurveTo(34, -34, 28, -6, 18, 2); ctx.bezierCurveTo(44, 12, 40, 54, 0, 54); ctx.bezierCurveTo(-40, 54, -44, 12, -18, 2); ctx.bezierCurveTo(-28, -6, -34, -34, 0, -30); ctx.fill(); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff0d0'; for (const q of [-3, 0, 3]) { ctx.beginPath(); ctx.moveTo(q, -58); ctx.lineTo(q, 40); ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = 3; for (const q of [-15, 15]) { ctx.beginPath(); ctx.moveTo(q, 8); ctx.quadraticCurveTo(q + 5, 17, q - 2, 27); ctx.stroke(); } }
  if (n === 'trumpet') { ctx.fillStyle = brass(); ctx.beginPath(); ctx.moveTo(-58, -6); ctx.lineTo(20, -7); ctx.quadraticCurveTo(44, -9, 58, -28); ctx.lineTo(58, 28); ctx.quadraticCurveTo(44, 7, 20, 5); ctx.lineTo(-58, 4); ctx.closePath(); ctx.fill(); ctx.stroke(); for (const [c, w] of [[INK, 13], ['#e5a92c', 6]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-28, 4); ctx.bezierCurveTo(-46, 30, 34, 30, 16, 4); ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillStyle = '#f3f0e6'; for (const q of [-16, -4, 8]) { ctx.fillRect(q, -25, 7, 20); ctx.strokeRect(q, -25, 7, 20); } }
  if (n === 'bagpipes') { ctx.lineWidth = 11; for (const [a, b, c, d] of [[-14, -4, -34, -60], [2, -8, 0, -68], [16, -4, 32, -58], [20, 16, 50, 44]]) { ctx.strokeStyle = INK; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); ctx.strokeStyle = '#4a3024'; ctx.lineWidth = 7; ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillStyle = '#b8323a'; ctx.beginPath(); ctx.ellipse(0, 12, 42, 26, -0.15, 0, 7); ctx.fill(); ctx.stroke(); ctx.save(); ctx.clip(); ctx.strokeStyle = '#2f6a4a'; ctx.lineWidth = 6; for (let i = -3; i < 4; i++) { ctx.beginPath(); ctx.moveTo(i * 15, -30); ctx.lineTo(i * 15 + 6, 50); ctx.moveTo(-60, 12 + i * 15); ctx.lineTo(60, 8 + i * 15); ctx.stroke(); } ctx.restore(); }
  ctx.restore();
}
function wbBud(x, y, s = 1, rot = 0) {   // Mr. Green's can
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.fillStyle = '#c3cad2'; rrect(-11, -21, 22, 42, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c8202c'; ctx.fillRect(-10, -15, 20, 30); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, 9.5, 8, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#c8202c'; ctx.font = `6.4px ${SW_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Budweiser', 0, 0, 18); ctx.fillStyle = '#23408a'; ctx.fillRect(-10, 11, 20, 4); ctx.restore();
}
function wbGreen() {   // Mr. Green is not worried about any of this
  const g = { x: null, y: 712, t: 0, walk: false, tx: 0, wait: 2, sip: 0, bub: null, ph: 0, flip: false };
  g.update = (dt, camX, vw) => { g.t += dt; if (g.x === null) { g.x = camX + vw * 0.72; g.tx = g.x; } if (g.x < camX - 160) g.x = camX + vw + 120; if (g.bub && (g.bub.t -= dt) <= 0) g.bub = null; g.sip = Math.max(0, g.sip - dt);
    if (Math.abs(g.tx - g.x) > 6 && g.sip <= 0) { const d = Math.sign(g.tx - g.x); g.x += d * 46 * dt; g.flip = d < 0; g.ph += dt * 4; g.walk = true; } else { g.walk = false; if ((g.wait -= dt) <= 0) { g.wait = rand(1.6, 3); if (Math.random() < 0.6) { g.sip = 1.3; if (Math.random() < 0.6) g.bub = { text: pick(WL.green), t: 2.4, at: 1 }; } else g.tx = clamp(camX + rand(vw * 0.25, vw * 0.9), camX, camX + vw); } } };
  g.draw = t => { const h = swTall('g2') * 1.08, sip = g.sip > 0 ? Math.sin(clamp(g.sip / 1.3, 0, 1) * Math.PI) : 0, s = g.flip ? -1 : 1; swShadow(g.x, g.y, 48); swChar('g2', g.x, g.y - (g.walk ? Math.abs(Math.sin(g.ph)) * 5 : 0), h, { flip: g.flip, lean: -s * sip * 0.09 + (g.walk ? Math.sin(g.ph) * 0.03 : Math.sin(g.t) * 0.01) }); wbBud(g.x + s * swMix(h * 0.215, h * 0.06, sip), g.y - swMix(h * 0.63, h * 0.79, sip), 1.05, -s * sip * 1.5); if (g.bub) { ctx.font = 'italic bold 30px Georgia, serif'; ctx.textAlign = 'center'; ctx.lineWidth = 7; ctx.strokeStyle = '#2a1044'; ctx.strokeText(g.bub.text, g.x, g.y - h - 22); ctx.fillStyle = '#c8f09a'; ctx.fillText(g.bub.text, g.x, g.y - h - 22); } };
  return g;
}
const wbBars = k => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 74 * k); ctx.fillRect(0, H - 74 * k, W, 74 * k); };   // wide-screen, like a movie
const wbFade = (col, a) => { if (a > 0) { ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } };

// ---------- the start, with every part one tap away (for trying things out) ----------
function BandMenu() {
  wbLoad(); WB.on = true; wbBandStop(); let t = 0; const P = [['From the start', () => BandForge()], ['TV show', () => StrollTV()], ['Band practice', () => BandTitle()], ['Comic book', () => BandComic()], ['The run', () => PosseChase(0, { pp: WB_RUN })], ['Florida', () => BandDrive()], ['Waking up', () => StrollWake()]];
  const b = P.map((p, i) => i ? { x: 100 + ((i - 1) % 3) * 370, y: 452 + Math.floor((i - 1) / 3) * 96, w: 340, h: 80 } : { x: W / 2 - 240, y: 318, w: 480, h: 104 }), back = { x: 24, y: 646, w: 190, h: 60 };
  return {
    update(dt) { t += dt; swDecode(); townMusicStop(); swMusic('stroll', { vol: 0.45, fade: 0.8 }); },
    draw() { if (swReady('street1', 'street2')) swStreet({ x: 380 + t * 14, y: 40, z: 0.78 }); else { ctx.fillStyle = '#bfe6e0'; ctx.fillRect(0, 0, W, H); } ctx.fillStyle = 'rgba(255,240,245,0.35)'; ctx.fillRect(0, 0, W, H); swScript(SL.title, W / 2, 130, 100, '#fff', '#d8618c', 0.15); swScript('Test version. Tap any part to see it.', W / 2, 240, 34, '#6a3a5a', '#fff8ee', 0.22); P.forEach((p, i) => button(b[i], p[0])); button(back, 'Town'); },
    tap(x, y) { if (inside(back, x, y)) { WB.on = false; swMusicStop(); go(Menu()); return; } P.forEach((p, i) => { if (inside(b[i], x, y)) { swFx('pop'); swMusicStop(0.5); go(p[1]()); } }); },
  };
}

// ---------- 1. inside the shop. The anvil hangs from the big beam, on a rope ----------
function BandForge() {
  wbLoad(); let t = 0, hits = 0, swing = 9, F = -1, bub = null, shake = 0, q0 = -1, wind = null; const bits = SwBits(), NEED = 5, WX = 640, WY = 680, AY = 250, dust = [];
  for (let i = 0; i < 40; i++) dust.push({ x: rand(0, W), y: rand(0, H), s: rand(6, 20), p: rand(0, 6) });
  // the shots of the fall: [starts at, name]
  const CUT = [[0, 'rope'], [1.7, 'german'], [2.8, 'wes'], [4.1, 'fall'], [6.1, 'hit'], [9.6, 'end']], at = n => CUT.find(c => c[1] === n)[0], IMPACT = 6.1;
  const say = (who, text, len) => { bub = { who, text, t: len || 1.3 + text.length * 0.045 }; swSay(who, text); };
  const sheet = (n, cols, f, x, y, h, axr, sq = 0) => { const im = INTRO_IMG[n]; if (!im || !im.complete || !im.naturalWidth) return; const fw = im.naturalWidth / cols, k = h / im.naturalHeight; ctx.save(); ctx.translate(x, y); ctx.scale(1 + sq * 0.5, 1 - sq); ctx.drawImage(im, f * fw, 0, fw, im.naturalHeight, -fw * k * axr, -h, fw * k, h); ctx.restore(); };
  const anvil = (x, y, w, r = 0) => { const im = INTRO_IMG.anvil; if (!im || !im.complete || !im.naturalWidth) return; const h = w * im.naturalHeight / im.naturalWidth; ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); };
  const rope = (x0, y0, x1, y1, w, fray) => {   // twisted rope, coming apart in the middle
    const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); ctx.lineCap = 'round'; const n = Math.ceil(L / (w * 0.62));
    for (let i = 0; i < n; i++) { const x = i * w * 0.62, k = Math.max(0, 1 - Math.abs(x / L - 0.5) * 9), ww = w * (1 - k * fray * 0.86); ctx.strokeStyle = INK; ctx.lineWidth = w * 0.62; ctx.beginPath(); ctx.moveTo(x, -ww * 0.42); ctx.lineTo(x + w * 0.5, ww * 0.42); ctx.stroke(); ctx.strokeStyle = i % 2 ? '#c79a5e' : '#b38549'; ctx.lineWidth = w * 0.42; ctx.stroke(); }
    if (fray > 0) for (let i = 0; i < 9 * fray; i++) { const s = i % 2 ? 1 : -1, x = L / 2 + (i - 4) * w * 0.3; ctx.strokeStyle = '#d9b27a'; ctx.lineWidth = Math.max(1.5, w * 0.06); ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + s * w * 0.4, -s * w * 0.7, x + s * w * (0.9 + (i % 3) * 0.3), -s * w * (0.7 + (i % 4) * 0.2) + Math.sin(t * 9 + i) * 2); ctx.stroke(); } ctx.restore(); };
  function room(z, cx, cy, o = {}) {   // the whole shop, seen by a camera at (cx, cy)
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy);
    if (swReady('shop')) ctx.drawImage(SW_IMG.shop, 0, 0, W, H); else { ctx.fillStyle = '#4a2f1c'; ctx.fillRect(0, 0, W, H); }
    ppGlow(1180, 330, 420 + Math.sin(t * 9) * 16 + Math.sin(t * 23) * 8, 'rgba(255,140,40,0.8)', 0.7);
    if (!o.empty) { const sw = Math.sin(t * 1.3) * 0.02 * (1 + hits * 0.4); if (!o.gone) { ctx.save(); ctx.translate(WX + 6, 66); ctx.rotate(sw); rope(0, 0, 0, AY - 100, 13, hits / NEED * 0.9); anvil(0, AY - 66, 150, -sw); ctx.restore(); }
      ctx.fillStyle = `rgba(0,0,0,${o.shadow || 0.28})`; ctx.beginPath(); ctx.ellipse(WX, WY - 2, (o.shW || 120), (o.shW || 120) * 0.17, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(330, 666, 74, 13, 0, 0, 7); ctx.fill();
      sheet('german_gag', 3, bub && bub.who === 'german' ? 1 : 0, 330, 668, 330, 0.44);
      const f = swing < 0.1 ? 0 : swing < 0.2 ? 1 : swing < 0.42 ? 2 : swing < 0.6 ? 3 : 0, H_ = q0 >= 0 ? q0 : -1; ctx.save(); if (H_ >= 0) { const l = swEase((H_ - 1.5) / 0.7) * 1.45 + Math.sin(H_ * 6) * 0.05; ctx.translate(WX + 70, WY); ctx.rotate(l); ctx.translate(-WX - 70, -WY); } sheet('wes_work', 4, H_ >= 0 ? 3 : f, WX, WY, 372, 0.5, H_ >= 0 ? Math.max(0, 0.42 - H_ * 1.1) : 0); ctx.restore();
      if (o.after) o.after(); }
    bits.draw(); ctx.restore();
    const g = ctx.createRadialGradient(W * 0.62, H * 0.5, 220, W / 2, H / 2, 780); g.addColorStop(0, 'rgba(10,4,0,0)'); g.addColorStop(1, 'rgba(10,4,0,0.72)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,214,140,0.5)'; for (const d of dust) { const x = (d.x + t * d.s) % W, y = (d.y + Math.sin(t * 0.5 + d.p) * 30 + H) % H; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); } }
  const land = () => { hits++; swFx('clang', 0.7, rand(0.95, 1.06)); buzz(25); shake = 0.18; bits.burst(WX - 4, WY - 78, 16, ['#ffd23f', '#ff9d3a', '#fff3c0'], 330, 900, 'dot'); bits.burst(WX, 170, 5, ['#c79a5e', '#d9b27a'], 60, 300, 'conf');
    if (hits === 2) say('german', WL.forge.rope); if (hits === 3) say('wes', WL.forge.wes); if (hits >= NEED) { F = 0; bub = null; townMusicStop(); } };
  const tick = (n, dt) => F - dt < n && F >= n;
  const lines = (a, col = 'rgba(255,240,200,') => { for (let i = 0; i < 40; i++) { const an = i * 0.157 + Math.sin(i * 7.3 + Math.floor(t * 14)) * 0.05, r = 330 + (i * 53) % 150; ctx.strokeStyle = col + a * (0.3 + (i % 4) * 0.15) + ')'; ctx.lineWidth = 3 + (i % 5) * 2; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(an) * r, H / 2 + Math.sin(an) * r); ctx.lineTo(W / 2 + Math.cos(an) * 1000, H / 2 + Math.sin(an) * 1000); ctx.stroke(); } };
  return {
    update(dt) {
      t += dt; swDecode(); introTrackReady(); if (F < 0) townMusicStart(); shake = Math.max(0, shake - dt); bits.update(dt); const was = swing; swing += dt; if (was < 0.2 && swing >= 0.2) land(); if (bub && (bub.t -= dt) <= 0) bub = null;
      if (F >= 0) {
        F += dt; for (const s of [0.45, 0.8, 1.05, 1.25]) if (tick(s, dt)) { swFx('pop', 0.8, 0.5 + s * 0.3); shake = 0.12; buzz(15); } if (tick(1.5, dt)) { swFx('horn', 0.01); swFx('bonk', 0.4, 2); buzz(60); shake = 0.4; } if (tick(1.75, dt)) say('german', WL.forge.yell, 1); if (tick(3.2, dt)) say('wes', WL.forge.last, 0.8); if (tick(4.1, dt)) { bub = null; wind = swFx('wind', 1, 1.5); }
        if (tick(IMPACT, dt)) { q0 = 0; if (wind) try { wind.g.gain.setTargetAtTime(0, ac.currentTime, 0.03); } catch (e) {} swFx('bonk'); swFx('clang', 1, 0.5); buzz([100, 40, 220]); shake = 1; bits.burst(WX, 300, 34, ['#fff6c0', '#ffd23f', '#fff'], 560, 500, 'star'); }
        if (q0 >= 0) { q0 += dt; if (q0 - dt < 1.15 && q0 >= 1.15) { swFx('clang', 0.9, 0.7); shake = 0.5; } if (q0 - dt < 2.1 && q0 >= 2.1) { swFx('pat', 1, 0.7); shake = 0.3; } } if (F > 9.9) go(StrollTwister());
      }
    },
    draw() {
      ctx.fillStyle = '#080402'; ctx.fillRect(0, 0, W, H); ctx.save(); if (shake > 0) ctx.translate(rand(-16, 16) * shake, rand(-16, 16) * shake); let shot = 'work'; if (F >= 0) for (const c of CUT) if (F >= c[0]) shot = c[1]; const k = F - (F >= 0 && shot !== 'work' ? at(shot) : 0);
      if (shot === 'work') { const z = 1 + swEase(t / 2) * 0.06 + hits * 0.045, cy = swMix(H / 2, 320, hits / NEED); room(z, swMix(W / 2, 640, hits / NEED), cy); }
      else if (shot === 'rope') {   // close on the rope: it goes one strand at a time
        ctx.save(); ctx.translate(W / 2, H / 2); const z = 1 + k * 0.08; ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); ctx.filter = 'none'; room(3.4, 646, 150, { empty: true }); wbFade('#0a0502', 0.45); const n = k < 0.45 ? 0.55 : k < 0.8 ? 0.7 : k < 1.05 ? 0.82 : k < 1.25 ? 0.92 : 1, tw = Math.sin(t * 60) * 3;
        if (k < 1.5) rope(W / 2 + tw, -60, W / 2 - tw, 560, 86, n); else { const s = (k - 1.5) * 1500; rope(W / 2, -60, W / 2 + Math.sin(t * 40) * 26, 230 - s * 0.2, 86, 0.3); rope(W / 2, 330 + s, W / 2, 620 + s, 86, 0.3); } anvil(W / 2, 640 + (k > 1.5 ? (k - 1.5) * 1700 : 0), 560); ctx.restore(); ppGlow(W, 300, 700, 'rgba(255,140,40,0.8)', 0.5); }
      else if (shot === 'german') { room(2.5 + k * 0.25, 345, 420, { gone: true }); }
      else if (shot === 'wes') { room(2.3 + k * 0.2, 640, 440, { gone: true, shadow: 0.6 }); wbFade('#0a0402', swEase(k / 1.2) * 0.45); }
      else if (shot === 'fall') {   // from up in the beams, in slow motion: he looks up, the anvil drops away from us toward him
        const q = k / 2, z = 1.02 + swEase(q) * 0.5 + Math.pow(q, 8) * 1.6, fx = 622, fy = 262; ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(Math.sin(k * 1.4) * 0.03); ctx.scale(z, z); ctx.translate(-swMix(W / 2, fx, swEase(q)), -swMix(H / 2, fy + 40, swEase(q)));
        if (swReady('lookup')) ctx.drawImage(SW_IMG.lookup, 0, 0, W, H); ctx.fillStyle = `rgba(0,0,0,${0.1 + q * 0.4})`; ctx.beginPath(); ctx.ellipse(660, 560, 90 + q * 130, 50 + q * 70, 0, 0, 7); ctx.fill(); ctx.restore(); wbFade('#120802', q * 0.2); lines(clamp(k - 0.3, 0, 1) * 0.8);
        const e = Math.pow(q, 1.6); anvil(swMix(1120, W / 2, e), swMix(-330, H / 2 - 150, e), swMix(1000, 230, e), -0.5 + k * 0.5); }
      else { const pan = swEase((q0 - 1.6) / 1.2); room(1.5 - swEase(q0 / 1.4) * 0.35 + pan * 0.05, 640 + pan * 60, 400 + pan * 50, { gone: true, after: () => {
          const b = q0 < 0.75 ? 0 : q0 - 0.75, x = WX + 6 + b * 300 * (b < 0.55 ? 1 : 0.55 / b), y = b < 0.55 ? 302 + Math.max(0, 0.3 - q0) * -40 - b * 260 + b * b * 1690 : 654; anvil(x, y, 160, b < 0.55 ? b * 5 : Math.PI * 2 * 0);
          const lay = swEase((q0 - 1.5) / 0.7); for (let i = 0; i < 6; i++) { const a = q0 * 4 + i * 1.05; inSparkle(WX + lay * 330 + Math.cos(a) * 110, swMix(300, 560, lay) + Math.sin(a) * 28, 13); } } });
        if (q0 < 0.85) { const s = swPop(q0 * 6) * (1 + q0 * 0.1); ctx.save(); ctx.translate(W / 2 + 250, 190); ctx.rotate(-0.12); ctx.scale(s, s); ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); for (let i = 0; i < 24; i++) { const r = i % 2 ? 118 : 200 + (i % 3) * 16; ctx.lineTo(Math.cos(i * 0.262) * r * 1.25, Math.sin(i * 0.262) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke(); inText('BONK!', 0, 0, 100, '#e0342a', IN_RYE, 14); ctx.restore(); } }
      ctx.restore(); if (F >= 0) wbBars(swEase(F * 4));
      if (bub) { if (shot === 'work') bubble(bub.text, bub.who === 'german' ? 340 : 690, bub.who === 'german' ? 310 : 250, 340); else bubble(bub.text, shot === 'german' ? 960 : 960, 250, 420); }
      if (shot === 'work' && t > 0.6) { const p = 1 + Math.sin(t * 6) * 0.05; ctx.save(); ctx.translate(W / 2 - 60, 60); ctx.scale(p, p); bigText(WL.forge.hint, 0, 0, 48); ctx.restore(); }
      if (F > IMPACT) { wbFade('#fff', 1 - q0 * 4); wbFade('#080402', (q0 - 2.7) / 0.9); } wbFade('#080402', 1 - t * 1.6); swSkip();
    },
    down(x, y) { if (!swSkipHit(x, y) && F < 0 && t > 0.5 && swing > 0.24) swing = 0; }, move() {}, tap(x, y) { if (swSkipHit(x, y)) { townMusicStop(); go(StrollTwister()); } },
    debug: () => ({ hits, F, q0 }), at(s) { hits = NEED; F = s; if (s > IMPACT) q0 = s - IMPACT; },
  };
}

// ---------- 2. after the TV show: now it's a band game ----------
function BandTitle() {
  wbLoad(); WB.on = true; WB.got = new Set(); WB.notes = 0; WB.score = 0; WB.healed = 0; let t = 0; const b = { x: W / 2 - 250, y: 596, w: 500, h: 100 }, on = new Set([0, 1, 8]);
  return {
    update(dt) { t += dt; swDecode(); townMusicStop(); if (!WB_MIX.src) wbBandStart(on); },
    draw() {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#241050'); g.addColorStop(0.6, '#a02a78'); g.addColorStop(1, '#ff8a4a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); const beat = Math.pow(1 - ((t * 112 / 60) % 1), 2);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = 120 + i * 208, a = Math.sin(t * 1.1 + i * 1.3) * 0.5; ctx.save(); ctx.translate(x, -20); ctx.rotate(a); const c = ctx.createLinearGradient(0, 0, 0, 760); c.addColorStop(0, ['rgba(255,90,150,0.5)', 'rgba(80,200,210,0.45)', 'rgba(255,210,70,0.4)'][i % 3]); c.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-120, 760); ctx.lineTo(120, 760); ctx.lineTo(8, 0); ctx.fill(); ctx.restore(); } ctx.restore();
      ctx.fillStyle = 'rgba(20,6,40,0.55)'; ctx.fillRect(0, 548, W, 172); const s = swPop(t * 1.8) * (1 + beat * 0.03); ctx.save(); ctx.translate(W / 2, 128); ctx.rotate(-0.04); ctx.scale(s, s); swScript(WL.title[0], -250, -74, 54, '#ffe9a8', '#2a0e44', 0.2); swScript(WL.title[1], 10, 32, 128, '#4fc3c8', null); swScript(WL.title[1], 0, 24, 128, '#ff5a9a', '#fff', 0.12); swScript(WL.title[1], 0, 24, 128, '#ff5a9a', null); ctx.restore();
      ['john', 'chip', 'bru', 'jw', 'blo', 'tammy', 'boomer'].forEach((n, i) => { const x = 160 + i * 160, y = 580 - Math.abs(Math.sin(t * 112 / 60 * Math.PI + i * 0.3)) * 14; swShadow(x, 582, 56); swChar(n, x, y, swTall(n) * 1.06 + (n === 'jw' ? 20 : 0), { lean: Math.sin(t * 5.86 + i) * 0.04 }); });
      const fs = Math.round(24 * Math.min(UI, 1.25)); ctx.font = `bold ${fs}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 7; ctx.strokeStyle = '#2a0e44'; ctx.fillStyle = '#fff'; WL.how.forEach((l, i) => { ctx.strokeText(l, W / 2, 238 + i * (fs + 8)); ctx.fillText(l, W / 2, 238 + i * (fs + 8)); }); button(b, WL.start); wbFade('#fff', 1 - t * 3);
    },
    tap(x, y) { if (t > 0.4 && inside(b, x, y)) { swFx('pop'); wbBandStop(0.3); go(BandWalk()); } },
  };
}

// how each family stands together: [who, sideways, forward, size, mirrored]. The first one listed does the talking
const WB_FAMILY = {
  prickets: [['candle', 0, 8, 1], ['candle', 84, 0, 0.92, 1], ['candle', -76, 14, 0.66], ['candle', 46, 22, 0.5, 1]],
  greens: [['g1', -34, 22, 1], ['g2', 40, 24, 1], ['g3', -170, 0, 1], ['g4', -108, -6, 1], ['g5', -46, -10, 1], ['g6', 22, -10, 1], ['g8', 92, -6, 1], ['g7', 150, 14, 1], ['gdog', -120, 34, 1]],
  drakes: [['duck', 0, 6, 1], ['duck', 100, 0, 0.93, 1], ['duck', -72, 18, 0.56], ['duck', -118, 24, 0.46], ['duck', 48, 26, 0.4]],
  pages: [['book', 0, 6, 1], ['book', 130, 0, 1.06, 1], ['book', -96, 18, 0.6], ['book', 66, 26, 0.46, 1]],
  bakers: [['baker', 0, 6, 1], ['baker', 112, 0, 0.95, 1], ['baker', -88, 18, 0.66], ['baker', 58, 26, 0.5]],
  adams: [['a1', -30, -2, 1.04], ['a2', 48, 0, 1.04], ['a6', -112, -14, 1.06], ['a3', 124, 8, 1.02], ['a4', -78, 26, 0.98], ['a5', 6, 30, 1]],
  smiths: [['smith', 0, 6, 1], ['smith', 104, 0, 1.06, 1], ['smith', -86, 18, 0.68], ['smith', 50, 26, 0.52, 1]],
  proctors: [['proctor', 0, 6, 1], ['proctor', 82, 0, 0.94, 1], ['proctor', -72, 18, 0.7], ['proctor', 42, 26, 0.55, 1]],
  mckinneys: [['scot', 0, 6, 1], ['scot', 116, 0, 1.05, 1], ['scot', -96, 18, 0.68], ['scot', 60, 26, 0.5, 1]],
};
// ---------- 3. to band practice. Shake every hand, pick up every instrument ----------
function BandWalk(startX = 160) {
  wbLoad(); swDecode(); WB.got = new Set(); WB.notes = 0; WB.score = 0; let t = 0, camX = Math.max(0, startX - 400), hold = null, bub = [], shakeH = null, pops = [], combo = 0, end = 0, zoom = 0, keys = {}; const said = new Set(), bits = SwBits(), Z0 = 0.84, END = 9000;
  const me = { x: startX, y: 820, ph: 0, flip: false, moving: false }, pals = ['tammy', 'bru', 'blo', 'chip', 'boomer', 'john'].map((n, i) => ({ n, x: startX - 90 - i * 62, y: 780 + (i % 3) * 60, ph: i, moving: false, flip: false }));
  const homes = SW_HOMES.map(h => ({ key: h.key, x: h.x, inst: WL[h.key][0], met: 0, ppl: WB_FAMILY[h.key].map(([n, dx, dy, s, f]) => ({ n, x: h.x + dx, y: 658 + dy, s, f, p: rand(0, 6) })) }));
  const notes = []; for (let x = 420, i = 0; x < END - 350; x += 92, i++) { const near = homes.some(h => Math.abs(h.x - x) < 210); if (i % 9 > 6 && !near) continue; notes.push({ x, y: near ? 752 : 850 + Math.sin(x / 260) * 86, i }); }
  const say = (who, text, at) => { bub = bub.filter(b => b.who !== who); bub.push({ who, text, at, t: 1.6 + text.length * 0.05 }); if (bub.length > 2) bub.shift(); swSay(who, text); };
  const cam = () => { const z = swMix(Z0, 1.12, swEase(zoom)); return { z, x: camX + (W / Z0 - W / z) * (shakeH ? clamp(((shakeH.h.x + me.x) / 2 - camX) / (W / Z0), 0.2, 0.8) : 0.5), y: swMix(1008 - H / Z0, 330, swEase(zoom)) }; }, s2w = (x, y) => { const c = cam(); return { x: c.x + x / c.z, y: c.y + y / c.z }; };
  const follow = (p, gx, gy, v, dt) => { const dx = gx - p.x, dy = gy - p.y, d = Math.hypot(dx, dy); p.moving = d > 14; if (p.moving) { const s = Math.min(v, d * 3.4); p.x += dx / d * s * dt; p.y += dy / d * s * dt; p.ph += Math.max(s, 40) * dt / 32; if (Math.abs(dx) > 25) p.flip = dx < 0; } else p.flip = false; };
  const leave = () => { off(); wbBandStop(0.1); go(BandComic()); };
  const key = e => { if (scene !== self) { off(); return; } keys[e.key] = e.type === 'keydown'; }, off = () => { window.removeEventListener('keydown', key); window.removeEventListener('keyup', key); };
  const holders = () => { const L = [...WB.got], who = {}; if (L.includes('sousaphone')) who.jw = ['sousaphone']; L.filter(n => n !== 'sousaphone').forEach((n, i) => { const p = pals[i % pals.length].n; (who[p] = who[p] || []).push(n); }); return who; };
  const self = {
    enter() { window.addEventListener('keydown', key); window.addEventListener('keyup', key); },
    update(dt) {
      t += dt; swDecode(); townMusicStop(); if (!WB_MIX.src && !end) wbBandStart(new Set([0, ...[...WB.got].map(n => WB_INST.indexOf(n))])); bits.update(dt); for (const b of bub) b.t -= dt; bub = bub.filter(b => b.t > 0); for (const p of pops) p.t -= dt; pops = pops.filter(p => p.t > 0); for (const h of homes) if (h.met) h.met += dt;
      zoom = clamp(zoom + (shakeH ? 1 : -1) * dt * 2.6, 0, 1);
      if (shakeH) { const s = shakeH, was = s.t; s.t += dt; me.moving = false; me.flip = s.h.x < me.x; if (was < 0.35 && s.t >= 0.35) { swFx('clap', 0.35, 1.2); swFx('pat', 0.8, 1.3); buzz([20, 40, 20]); say(s.h.ppl[0].n, WL[s.h.key][1], { x: s.h.x, y: 655 - swTall(s.h.ppl[0].n) }); } if (was < 1.1 && s.t >= 1.1) { WB.got.add(s.h.inst); wbBandOn(WB_INST.indexOf(s.h.inst)); swFx('heal', 0.7); WB.score += 100; pops.push({ x: s.h.x + 260, y: 540, s: '+100', t: 1.2 }); bits.burst(s.h.x, 520, 30, SW_CONF, 420); if (s.h.key === 'drakes') swFx('quack', 0.7); if (WB.got.size === 9) pops.push({ x: s.h.x + 260, y: 640, s: WL.all, t: 2 }); } if (s.t > 2.5) shakeH = null; pals.forEach(p => { p.moving = false; }); return; }
      if (end) { end += dt; me.moving = false; follow(me, END + 40, 830, 260, dt); pals.forEach((p, i) => follow(p, END + 40 + [-420, -290, 170, 300, -160, 430][i], 800 + (i % 2) * 50, 420, dt)); camX += (END + 40 - W / Z0 / 2 - camX) * Math.min(1, dt * 3); if (end > 1.2 && Math.random() < dt * 14) bits.add({ x: END + rand(-480, 520), y: rand(560, 640), vy: -120, vx: rand(-30, 30), max: 1.3, r: rand(9, 14), kind: 'note', col: pick(SW_CONF) }); if (end > 6.6) leave(); return; }
      let dx = 0, dy = 0, v = 0; const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), ky = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
      if (kx || ky) { const d = Math.hypot(kx, ky); dx = kx / d; dy = ky / d; v = WB_SPEED; } else if (hold) { const w = s2w(hold.x, hold.y); dx = w.x - me.x; dy = clamp(w.y, 706, SW_ROAD.bot) - me.y; const d = Math.hypot(dx, dy); if (d > 14) { v = Math.min(WB_SPEED, d * 6); dx /= d; dy /= d; } }
      me.moving = v > 12; if (me.moving) { me.x = clamp(me.x + dx * v * dt, 60, END + 60); me.y = clamp(me.y + dy * v * dt, 706, SW_ROAD.bot); me.ph += v * dt / 34; if (Math.abs(dx) > 0.2) me.flip = dx < 0; }
      pals.forEach((p, i) => { const s = me.flip ? 1 : -1; follow(p, me.x + s * (95 + i * 66), clamp(me.y + [-46, 40, -10, 62, -58, 20][i], 712, SW_ROAD.bot), 460, dt); });
      camX += (clamp(me.x + 130 - W / Z0 / 2, 0, END + 700 - W / Z0) - camX) * Math.min(1, dt * 3.4);
      for (const n of notes) { if (n.got || n.miss) continue; if (Math.hypot(n.x - me.x, (n.y - me.y) * 1.2) < 66) { n.got = true; combo++; WB.notes++; const p = Math.min(5, 1 + Math.floor(combo / 8)); WB.score += 5 * p; swFx('note' + [0, 1, 2, 3, 4, 5, 4, 3][combo % 8], 0.5); bits.burst(n.x, n.y - 40, 6, SW_CONF, 180, 300); if (combo % 10 === 0) pops.push({ x: me.x, y: me.y - 300, s: combo + ' in a row!', t: 1.1 }); } else if (n.x < me.x - 170) { n.miss = true; combo = 0; } }
      for (const h of homes) if (!h.met && Math.abs(h.x - me.x) < 135 && me.y < 800) { h.met = 0.01; shakeH = { h, t: 0 }; hold = null; bub = []; break; }
      WL.walk.forEach((l, i) => { if (!said.has(i) && me.x > l[0]) { said.add(i); say(l[1], l[2]); } }); if (me.x >= END - 30) { end = 0.01; hold = null; bub = []; swFx('clap', 0.8); }
    },
    draw() {
      if (!swReady('street1', 'street2', 'pals', 'folks', 'duo', 'florida')) { ctx.fillStyle = '#ffeaf0'; ctx.fillRect(0, 0, W, H); swScript('Tuning up...', W / 2, H / 2, 60, '#d8618c', '#fff'); return; }
      const c = cam(), Z = c.z, vis = (x, m = 260) => x > c.x - m && x < c.x + W / Z + m; swStreet(c); ctx.save(); ctx.scale(Z, Z); ctx.translate(-c.x, -c.y); const list = [], beat = Math.abs(Math.sin(t * 112 / 60 * Math.PI)), H_ = holders();
      for (const h of homes) if (vis(h.x, 460)) { const wave = Math.abs(h.x - me.x) < 700; for (const p of h.ppl) list.push([p.y, () => { const hh = swTall(p.n) * 0.9 * p.s; swShadow(p.x, p.y, 44 * p.s); swChar(p.n, p.x, p.y - (h.met ? beat * 14 : 0), hh, { flip: !!p.f, lean: Math.sin(t * (wave ? 7 : 2) + p.p) * (wave ? 0.05 : 0.015), sq: Math.sin(t * 2.4 + p.p) * 0.025 }); if (p.n === 'g2') wbBud(p.x + hh * 0.215, p.y - hh * 0.63 - (h.met ? beat * 14 : 0), 1, 0); }]);
        if (!h.met) list.push([700, () => { const y = 372 + Math.sin(t * 4 + h.x) * 9; ppGlow(h.x, y, 110, 'rgba(255,240,150,1)', 0.8); ctx.fillStyle = 'rgba(255,248,235,0.94)'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(h.x, y, 50, 0, 7); ctx.fill(); ctx.stroke(); wbInst(h.inst, h.x, y, 0.68, Math.sin(t * 3) * 0.1); }]); }
      for (const n of notes) if (!n.got && vis(n.x)) list.push([n.y - 30, () => { const y = n.y - 46 + Math.sin(t * 4 + n.x) * 6; ctx.globalAlpha = n.miss ? 0.3 : 1; ctx.font = 'bold 62px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = INK; const g = n.i % 3 ? '♪' : '♫'; ctx.strokeText(g, n.x, y); ctx.fillStyle = SW_CONF[n.i % 6]; ctx.fillText(g, n.x, y); ctx.globalAlpha = 1; }]);
      const person = (p, n) => list.push([p.y, () => { const k = swDepth(p.y), hh = swTall(n) * k, s = p.flip ? -1 : 1, hop = end > 1 || WB.got.size > 5 ? beat * (end > 1 ? 16 : 5) : 0; swShadow(p.x, p.y, 54 * k); swChar(n, p.x, p.y - hop, hh, { walk: p.moving ? p.ph : null, flip: p.flip, lean: p.moving ? 0 : Math.sin(t * 5.86 + p.x) * (end ? 0.05 : 0.012) }); (H_[n] || []).forEach((q, i) => wbInst(q, p.x + s * (q === 'sousaphone' ? -4 : i ? -40 : 34) * k, p.y - hop - hh * (q === 'sousaphone' ? 0.74 : 0.5), (q === 'sousaphone' ? 1.25 : 0.62) * k, (q === 'sousaphone' ? 0 : s * -0.2) + Math.sin(t * 5.86 + i) * 0.06)); }]);
      pals.forEach(p => person(p, p.n)); person(me, 'jw'); list.sort((a, b) => a[0] - b[0]); for (const l of list) l[1]();
      if (shakeH) { const s = shakeH, x = (me.x + s.h.x) / 2, y = 560; if (s.t < 1.1) { const u = Math.sin(clamp((s.t - 0.3) * 18, 0, 14)) * 16, k = swPop(s.t * 4); ctx.save(); ctx.translate(x, y + u); ctx.scale(k * 1.5, k * 1.5); wbShake(); ctx.restore(); } else { const q = clamp((s.t - 1.1) / 0.5, 0, 1), k = swPop(q); ppGlow(x, y + 20, 200, 'rgba(255,240,150,1)', 0.9); wbInst(s.h.inst, x, y + 20, 1.45 * k, Math.sin(t * 6) * 0.1); } }
      if (hold && !shakeH) { const w = s2w(hold.x, hold.y); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(w.x, clamp(w.y, 706, SW_ROAD.bot), 32 + Math.sin(t * 9) * 4, 12, 0, 0, 7); ctx.stroke(); } bits.draw(); ctx.restore();
      for (const b of bub) { const p = b.at || (b.who === 'jw' ? me : pals.find(q => q.n === b.who)); if (!p) continue; const y = b.at ? p.y : p.y - swTall(b.who) * swDepth(p.y); bubble(b.text, clamp((p.x - c.x) * Z, 150, W - 150), clamp((y - c.y) * Z, 210, 560), 380); }
      for (const p of pops) { ctx.globalAlpha = Math.min(1, p.t * 2.5); bigText(p.s, clamp((p.x - c.x) * Z, 240, W - 240), clamp((p.y - c.y) * Z - (1 - p.t) * 40, 170, 600), 48, '#ffe27a'); ctx.globalAlpha = 1; }
      // the band so far
      ctx.fillStyle = 'rgba(58,18,72,0.72)'; rrect(16, 12, 770, 78, 39); ctx.fill(); homes.forEach((h, i) => { const x = 60 + i * 84, on = WB.got.has(h.inst); ctx.fillStyle = on ? '#ffe27a' : 'rgba(255,255,255,0.14)'; ctx.strokeStyle = on ? INK : 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, 51 - (on ? beat * 4 : 0), 33, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = on ? 1 : 0.35; wbInst(h.inst, x, 51 - (on ? beat * 4 : 0), 0.45); ctx.globalAlpha = 1; });
      ctx.fillStyle = 'rgba(58,18,72,0.72)'; rrect(802, 20, 190, 62, 31); ctx.fill(); ctx.fillStyle = '#ffe27a'; ctx.font = 'bold 36px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(WB.score, 897, 53);
      if (t < 6 && !shakeH && !end) { ctx.globalAlpha = Math.min(1, (6 - t) * 2, t * 2); bigText('Hold your finger where he should walk', W / 2, 660, 38, '#fff'); ctx.globalAlpha = 1; } if (end > 0.6) { const s = swPop((end - 0.6) * 2); ctx.save(); ctx.translate(W / 2, 190); ctx.scale(s, s); swScript(WB.got.size === 9 ? WL.all : WL.missed(WB.got.size), 0, 0, 92, '#fff', '#d8418a', 0.17); ctx.restore(); }
      swSkip(); wbFade('#fff', 1 - t * 2);
    },
    down(x, y) { if (!swSkipHit(x, y) && !shakeH && !end) hold = { x, y }; }, move(x, y) { if (hold) { hold.x = x; hold.y = y; } }, up() { hold = null; },
    tap(x, y) { if (swSkipHit(x, y)) { if (end) leave(); else { homes.forEach(h => WB.got.add(h.inst)); for (let i = 1; i < 10; i++) wbBandOn(i); shakeH = null; me.x = END - 20; me.y = 830; pals.forEach((p, i) => { p.x = me.x - 200 + i * 40; }); camX = END - 700; } } },
    debug: () => ({ x: me.x, y: me.y, got: WB.got.size, notes: WB.notes, score: WB.score, end, shaking: !!shakeH, camX }), hold(x, y) { hold = x === undefined ? null : { x, y }; },
  };
  return self;
}
function wbShake() {   // two hands, one shake
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round'; for (const [s, sl, sk] of [[-1, '#2d2a30', '#f2c6a2'], [1, '#e9dcc0', '#dca982']]) { ctx.save(); ctx.scale(s, 1); ctx.fillStyle = sl; rrect(32, -17, 46, 34, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = sk; rrect(-14, -14, 52, 29, 13); ctx.fill(); ctx.stroke(); ctx.restore(); } ctx.fillStyle = '#f2c6a2'; for (let i = 0; i < 4; i++) { rrect(-10 + i * 1.5, -13 + i * 6.6, 22, 7.5, 3.5); ctx.fill(); ctx.lineWidth = 2.6; ctx.stroke(); } ctx.fillStyle = '#dca982'; ctx.save(); ctx.rotate(-0.5); rrect(-6, -22, 24, 11, 5); ctx.fill(); ctx.stroke(); ctx.restore();
}

// ---------- 4. the comic book ----------
let wbDots = null;
function wbHalf(col) { if (!wbDots) wbDots = {}; if (!wbDots[col]) { const c = document.createElement('canvas'); c.width = c.height = 18; const g = c.getContext('2d'); g.fillStyle = col; for (const [x, y] of [[4.5, 4.5], [13.5, 13.5]]) { g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); } wbDots[col] = ctx.createPattern(c, 'repeat'); } return wbDots[col]; }
function BandComic() {
  wbLoad(); let T = 0, n = 0, shake = 0; const C = WL.comic, bits = SwBits();
  // [when, page, corners of the panel, what's in it, a sound]
  const S = [
    [0, 0, [[24, 24], [800, 24], [700, 344], [24, 344]], 'walk', () => { swFx('bell', 0.8); }],
    [2.2, 0, [[824, 24], [1256, 24], [1256, 696], [612, 696]], 'john1', () => swSay('john', C.john[0])],
    [7, 0, [[24, 368], [692, 368], [588, 696], [24, 696]], 'john2', () => swSay('john', C.john[1])],
    [9.6, 1, [[24, 24], [1256, 24], [1256, 696], [24, 696]], 'touch', () => { swFx('touch', 1); swFx('sting', 0.7); buzz([80, 40, 200]); shake = 0.6; }],
    [11.4, 2, [[24, 24], [1256, 24], [1256, 696], [24, 696]], 'turned', () => { swFx('amen', 0.8); }],
    [14.4, 3, [[24, 24], [700, 24], [590, 696], [24, 696]], 'bru', () => swSay('bru', C.bru)],
    [16.8, 3, [[724, 24], [1256, 24], [1256, 696], [614, 696]], 'blo', () => swSay('blo', C.blo)],
    [19.4, 4, [[24, 24], [1256, 24], [1256, 696], [24, 696]], 'blot', () => { swFx('touch', 1); swFx('scratch', 0.8); buzz([80, 40, 200]); shake = 0.6; }],
    [22, 5, [[24, 24], [1256, 24], [1256, 696], [24, 696]], 'run', () => { swFx('horn', 0.8); swSay('jw', C.jw); shake = 0.5; buzz(120); }],
  ], END = 24.6;
  const face = (f, x, y, w, o = {}) => { const im = SW_IMG[f]; if (!swReady(f)) return; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.flip ? -1 : 1, 1); const h = w * im.naturalHeight / im.naturalWidth; ctx.drawImage(im, -w / 2, -h * 0.3, w, h); ctx.restore(); };   // (x, y) is about where the nose is
  const rays = (x, y, a, b, sp = 0) => { ctx.fillStyle = a; ctx.fillRect(0, 0, W, H); ctx.fillStyle = b; ctx.save(); ctx.translate(x, y); ctx.rotate(T * sp); for (let i = 0; i < 22; i++) { ctx.rotate(Math.PI / 11); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -1500); ctx.lineTo(90, -1500); ctx.fill(); } ctx.restore(); };
  const dots = col => { ctx.fillStyle = wbHalf(col); ctx.fillRect(0, 0, W, H); };
  const word = (s, x, y, size, rot, fill, k) => { const p = swPop(k * 4); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(p, p); ctx.font = `900 italic ${size}px "Arial Black", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.fillStyle = '#120a14'; ctx.strokeStyle = '#120a14'; ctx.lineWidth = size * 0.26; ctx.strokeText(s, size * 0.06, size * 0.08); ctx.strokeStyle = '#fff'; ctx.lineWidth = size * 0.14; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore(); };
  const card = (L, x, y, k, bad) => { const p = swEase(k * 4), w = 400; ctx.save(); ctx.translate(x - (1 - p) * 700, y); ctx.fillStyle = '#120a14'; ctx.fillRect(0, 0, w, 156); ctx.fillStyle = '#ffd23f'; ctx.fillRect(0, 0, 12, 156); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.font = '900 38px "Arial Black", Impact, sans-serif'; ctx.fillText(L[0], 32, 34); ctx.font = 'bold 25px Georgia, serif'; ctx.fillText(L[1], 32, 78); ctx.fillStyle = bad ? '#ffe27a' : '#8fe08a'; ctx.font = 'bold 29px Georgia, serif'; ctx.fillText(bad ? L[3] : L[2], 32, 122); ctx.restore(); };
  const hands = (x, y, s, rot, sl = '#f4f0e6', sk = '#e2b08a') => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.fillStyle = sl; rrect(60, -44, 700, 88, 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = sk; rrect(-50, -46, 130, 90, 34); ctx.fill(); ctx.stroke(); for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(-40, -32 + i * 22); ctx.rotate((i - 1.5) * -0.12); rrect(-78, -11, 96, 22, 11); ctx.fill(); ctx.stroke(); ctx.restore(); } ctx.save(); ctx.translate(20, 40); ctx.rotate(-0.7); rrect(-70, -13, 84, 26, 13); ctx.fill(); ctx.stroke(); ctx.restore(); ctx.fillStyle = sk; ctx.fillRect(-44, -36, 60, 70); ctx.restore(); };
  function panel(kind, k) {
    if (kind === 'walk') { swStreet({ x: 6300 + k * 30, y: 380, z: 1.05 }); wbFade('#4a1a6a', 0.4); dots('rgba(20,0,60,0.16)'); ['g3_t', 'proctor_t', 'baker_t', 'a6_t', 'book_t', 'scot_t'].forEach((m, i) => { const x = 660 - i * 104 - k * 14, y = 336 + (i % 2) * 22; swChar(m, x, y, swTall(m) * 0.98, { flip: false, walk: T * 4 + i, sway: 0.05 }); swHalo(x, y - swTall(m) * 0.98 - 14, 0.9, T + i); }); }
    if (kind === 'john1') { rays(960, 420, '#ffcf4a', '#ffb02a'); dots('rgba(200,60,20,0.2)'); face('face_john', 960, 500, 640 + k * 14); }
    if (kind === 'john2') { rays(330, 560, '#4fc3c8', '#39a9b4'); dots('rgba(0,40,90,0.2)'); face('face_john', 250, 560, 700 + k * 24, { rot: -0.05 }); }
    if (kind === 'touch') { rays(640, 330, '#fff', '#ff4d6a', 0.5); dots('rgba(255,210,63,0.5)'); const p = swEase(k * 7); face('face_john', 560 + (k > 0.14 ? rand(-5, 5) : 0), 330, 720, { rot: k > 0.14 ? -0.08 : 0 }); hands(swMix(1500, 760, p), swMix(300, 470, p), 1.3, -0.12); if (k > 0.14) word('TOUCH!', 930, 170, 150, -0.12, '#ffe23f', k - 0.14); card(WL.card, 40, 520, k, false); }
    if (kind === 'turned') { const f = k < 0.5 && Math.floor(k * 12) % 2; rays(640, 360, '#3a1a6a', '#54268a', 0.2); dots('rgba(255,226,122,0.18)'); face(f ? 'face_john' : 'face_john_t', 720, 400, 760 + k * 16); swHalo(700, 104 + Math.sin(T * 3) * 4, 3.4, T); if (k > 0.5) word('DING!', 260, 170, 120, -0.14, '#ffe23f', k - 0.5); card(WL.card, 40, 520, 9, true); }
    if (kind === 'bru') { rays(300, 400, '#8fd0ff', '#74bdf2'); dots('rgba(20,60,160,0.18)'); face('face_bru', 330, 430, 640 + k * 14, { rot: 0.04 }); for (let i = 0; i < 3; i++) word('?', 90 + i * 240, i === 1 ? 70 : 100, 74, (i - 1) * 0.2, '#fff', k - 0.4 - i * 0.12); }
    if (kind === 'blo') { rays(980, 400, '#ff9ac0', '#ff82b0'); dots('rgba(150,0,80,0.16)'); face('face_blo', 960, 440, 660 + k * 12, { rot: -0.04 }); if (k > 1.9) hands(swMix(1500, 1180, swEase((k - 1.9) * 2)), 560, 0.9, 0.1, '#7a3a24', '#e2b08a'); }
    if (kind === 'blot') { const f = k < 0.5 && Math.floor(k * 12) % 2; rays(640, 360, '#ffd23f', '#ff9d3c', -0.3); dots('rgba(200,30,80,0.25)'); face(f ? 'face_blo' : 'face_blo_t', 690, 390, 720 + k * 16); swHalo(630, 96 + Math.sin(T * 3) * 4, 3.4, T); word('TOUCH!', 290, 190, 120, -0.14, '#ff4d6a', k); card(WL.cardBlo, 40, 520, k - 0.3, true); }
    if (kind === 'run') { rays(640, 420, '#ff4d6a', '#e0304e', 1); dots('rgba(255,220,60,0.3)'); face('face_bru', 210, 430, 420, { rot: -0.1 }); swChar('chip', 1090, 1130, 900, { flip: true }); face('face_jw', 650, 400, 600 + k * 30); word(C.jw, 640, 590, 190, -0.06, '#ffe23f', k); }
  }
  const leave = () => go(PosseChase(0, { pp: WB_RUN }));
  return {
    update(dt) { T += dt; swDecode(); townMusicStop(); if (n > 0) swMusic('chase', { vol: 0.3, fade: 1 }); shake = Math.max(0, shake - dt); while (n < S.length && T >= S[n][0]) S[n++][4](); if (T > END) leave(); },
    draw() {
      if (!swReady('street1', 'street2', 'posse', 'pals', 'duo')) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); return; } ctx.fillStyle = '#fffdf4'; ctx.fillRect(0, 0, W, H); let cur = 0; S.forEach((s, i) => { if (T >= s[0]) cur = i; }); const page = S[cur][1];
      ctx.save(); if (shake > 0) ctx.translate(rand(-20, 20) * shake, rand(-20, 20) * shake);
      S.forEach((s) => { if (s[1] !== page || T < s[0]) return; const k = T - s[0], e = 1 - Math.pow(1 - clamp(k * 5, 0, 1), 3), cx = s[2].reduce((a, p) => a + p[0], 0) / 4, cy = s[2].reduce((a, p) => a + p[1], 0) / 4; ctx.save(); ctx.translate(cx, cy); ctx.scale(swMix(1.5, 1, e), swMix(1.5, 1, e)); ctx.rotate((1 - e) * 0.1); ctx.translate(-cx, -cy); ctx.beginPath(); s[2].forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.save(); ctx.clip(); panel(s[3], k); ctx.restore(); ctx.strokeStyle = '#120a14'; ctx.lineWidth = 11; ctx.lineJoin = 'miter'; ctx.beginPath(); s[2].forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.stroke(); ctx.restore(); });
      ctx.restore(); const on = kind => { const s = S.find(q => q[3] === kind); return s[1] === page && T > s[0] + 0.35; };
      if (on('john1')) bubble(C.john[0], 900, 250, 370); if (on('john2')) bubble(C.john[1], 520, 470, 200); if (on('bru')) bubble(C.bru, 340, 225, 420); if (on('blo')) bubble(C.blo, 930, 210, 400);
      const k0 = T - S[cur][0]; if (S[cur][2][1][0] === 1256 && page) wbFade('#fff', 1 - k0 * 6); swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y)) { leave(); return; } if (T < 0.5) return; const nx = S.find(s => s[0] > T); if (nx) T = nx[0]; else if (T > S[S.length - 1][0] + 0.8) leave(); },
    debug: () => ({ T, n }), at(s) { T = s; while (n < S.length && S[n][0] < s) n++; },
  };
}

// ---------- 6. the Beretta, all the way to Florida ----------
function BandDrive() {
  wbLoad(); let t = 0, honk = 0; const LEN = 12, bits = SwBits();
  const palm = (x, y, s, sw) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -130, 40 + sw, -260); ctx.stroke(); ctx.strokeStyle = '#a5754a'; ctx.lineWidth = 21; ctx.stroke(); ctx.lineWidth = 5; for (let i = 0; i < 8; i++) { const a = -Math.PI * (i / 7) , ex = Math.cos(a) * 150, ey = Math.sin(a) * 74 + 40; ctx.fillStyle = i % 2 ? '#3f9a6a' : '#58b87a'; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(40 + sw, -260); ctx.quadraticCurveTo(40 + sw + ex * 0.6, -300 + ey * 0.4 - 40, 40 + sw + ex, -260 + ey); ctx.quadraticCurveTo(40 + sw + ex * 0.5, -262 + ey * 0.4, 40 + sw, -260); ctx.fill(); ctx.stroke(); } ctx.restore(); };
  return {
    update(dt) { t += dt; honk = Math.max(0, honk - dt); swDecode(); townMusicStop(); swMusic('tv', { vol: 0.5, fade: 0.8 }); bits.update(dt); if (t < 9.6 && Math.random() < 0.5) bits.add({ x: 430, y: 610, vx: -260, vy: rand(-50, -10), max: 0.7, r: rand(6, 14), kind: 'dot', col: 'rgba(240,235,245,0.55)' }); if (t > LEN) { swMusicStop(0.8); go(BandDoor()); } },
    draw() {
      const k = swEase((t - 1.6) / 3.4), v = swEase((LEN - 1.4 - t) / 2.2), d = t < LEN - 3.6 ? t * 900 : (LEN - 3.6) * 900 + (1 - Math.pow(1 - clamp((t - LEN + 3.6) / 2.6, 0, 1), 2)) * 1170;
      const g = ctx.createLinearGradient(0, 0, 0, 470); g.addColorStop(0, `rgb(${swMix(60, 120, k)},${swMix(30, 200, k)},${swMix(90, 225, k)})`); g.addColorStop(1, `rgb(${swMix(150, 255, k)},${swMix(70, 206, k)},${swMix(110, 170, k)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.arc(980, swMix(560, 230, k), 92, 0, 7); ctx.fill(); ppGlow(980, swMix(560, 230, k), 420, 'rgba(255,220,130,1)', 0.6);
      ctx.fillStyle = '#4fc3c8'; ctx.globalAlpha = k; ctx.fillRect(0, 400, W, 100); ctx.fillStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 14; i++) ctx.fillRect((i * 130 - d * 0.1 % 130 + 1400) % 1400 - 60, 414 + (i % 4) * 20, 70, 4); ctx.globalAlpha = 1;
      if (k < 1 && swReady('street1', 'street2')) { ctx.save(); ctx.globalAlpha = 1 - k; swStreet({ x: 6000 + d, y: 190, z: 1 }); ctx.fillStyle = 'rgba(60,20,100,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      if (k > 0) { ctx.globalAlpha = k; ctx.fillStyle = '#f2dca8'; ctx.fillRect(0, 480, W, 80); ctx.fillStyle = '#6a6478'; ctx.fillRect(0, 548, W, 172); ctx.fillStyle = '#ffd84a'; for (let i = 0; i < 9; i++) ctx.fillRect(((i * 200 - d) % 1800 + 1800) % 1800 - 200, 640, 110, 11); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 548); ctx.lineTo(W, 548); ctx.stroke(); for (let i = 0; i < 5; i++) palm(((i * 420 - d * 0.9) % 2100 + 2100) % 2100 - 300, 552, 0.9 + (i % 2) * 0.25, Math.sin(t * 2 + i) * 6); ctx.globalAlpha = 1; }
      const sx = 1230 + ((LEN - 3.6) * 900 + 1170 - d); if (sx < 1700) ppFloridaSign(sx - 230, 560, t);
      bits.draw(); const y = 604 + (v > 0.02 ? Math.sin(t * 34) * 2 : 0); swShadow(620, 692, 260, 0.35); ppTool('car', 620, y, 430); if (honk > 0) { ctx.save(); ctx.translate(900, 500); ctx.rotate(-0.1); swScript('HONK!', 0, 0, 60, '#ffe27a', '#d8418a', 0.2); ctx.restore(); }
      if (t < 5) { ctx.globalAlpha = Math.min(1, 5 - t); bigText(WL.honk, W / 2, 60, 32, '#fff'); ctx.globalAlpha = 1; } wbFade('#ffd6b2', 1 - t * 1.5); wbFade('#fff', (t - LEN + 0.6) / 0.6); swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y)) { swMusicStop(0.5); go(BandDoor()); return; } honk = 0.5; swFx('horn', 0.8); }, debug: () => ({ t }),
  };
}
// ---------- 7. what he sees when he opens the door: his new home ----------
function wbCrew(t, o = {}) { const L = Object.entries(SW_CREW).map(([n, [x, y, h]], i) => [y, () => { swShadow(x, y, h * 0.34, 0.2); const q = o.wave ? 1 : 0; swChar(n, x + (n === 'python' ? Math.sin(t * 1.4) * 4 : 0), y - q * Math.abs(Math.sin(t * 5 + i * 0.9)) * (n === 'gator' || n === 'tough' ? 4 : 13), h, { lean: Math.sin(t * (q ? 5 : 1.7) + x) * (n === 'gator' || n === 'tough' ? 0.012 : 0.045) }); }]); return L; }
function BandDoor() {
  wbLoad(); let t = 0; const LEN = 8.4, bits = SwBits();
  return {
    update(dt) { t += dt; swDecode(); townMusicStop(); swMusic('florida', { vol: 0.6, fade: 1 }); bits.update(dt); if (t - dt < 1 && t >= 1) swFx('birds', 0.7); if (t > 2.2 && Math.random() < dt * 5) bits.add({ x: rand(160, 1120), y: rand(380, 560), vy: -80, max: 1.5, r: rand(9, 17), kind: 'heart' }); if (t > LEN) go(BandPhoto()); },
    draw() {
      const op = swEase((t - 0.9) / 1.5), z = swMix(1.03, 1.1, swEase((t - 1.4) / 5)); ctx.fillStyle = '#1c120e'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); if (swReady('beach')) ctx.drawImage(SW_IMG.beach, 0, 0, W, H); const L = wbCrew(t, { wave: t > 2.2 }); L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1](); bits.draw(); ctx.restore();
      const e = swEase((t - 2.2) / 4), m = swMix(250, -60, e), top = swMix(70, -70, e); ctx.fillStyle = '#1c120e'; ctx.fillRect(0, 0, Math.max(0, m), H); ctx.fillRect(W - Math.max(0, m), 0, Math.max(0, m), H); ctx.fillRect(0, 0, W, Math.max(0, top)); ctx.strokeStyle = '#e9e0cc'; ctx.lineWidth = 26; ctx.strokeRect(m, top, W - m * 2, H + 200);
      if (op < 1) { const w = (W - m * 2) * (1 - op); ctx.fillStyle = '#e27a5a'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(m, top); ctx.lineTo(m + w, top - op * 60); ctx.lineTo(m + w, H + op * 80); ctx.lineTo(m, H); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c85f42'; for (const y of [130, 420]) { ctx.fillRect(m + w * 0.14, y, w * 0.3, 220); ctx.fillRect(m + w * 0.56, y, w * 0.3, 220); } ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.ellipse(m + w * 0.93, 390, Math.max(1, 18 * (1 - op)), 18, 0, 0, 7); ctx.fill(); ctx.stroke(); wbFade('#fff', Math.sin(op * Math.PI) * 0.35); }
      wbFade('#fff', 1 - t * 1.6); wbFade('#fff', (t - LEN + 0.25) * 4); swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y) || t > 3) go(BandPhoto()); }, debug: () => ({ t }),
  };
}
// ---------- 8. the picture with his new friends, flashing back to the old west ----------
function BandPhoto() {
  wbLoad(); let t = 0, k = 0, flash = 1, old = 0; const ch = [], bits = SwBits();
  // [when, 1 = old west, 0 = the 80s]. Each one goes off like a camera
  const F = [[4.2, 1], [4.55, 0], [6, 1], [6.6, 0], [7.8, 1], [8.8, 0], [9.6, 1]], SPOT = [[330, 210], [930, 190], [240, 420], [1040, 410], [640, 130], [420, 300], [880, 300]], who = Object.keys(SW_CREW); let fi = 0;
  const wake = () => { swMusicStop(1); go(StrollWake()); };
  return {
    update(dt) {
      t += dt; swDecode(); townMusicStop(); swMusic('florida', { vol: 0.6, fade: 0.5 }); bits.update(dt); flash = Math.max(0, flash - dt * 2.4); if (k < 11 && t > 1 + k * 0.95) { const w = who[k % 7], s = SPOT[k % 7]; swSay(w, WL.home); ch.push({ x: s[0], y: s[1], t: 0, s: 0.95 + (k > 6 ? 0.35 : 0) }); k++; } for (const c of ch) c.t += dt;
      while (fi < F.length && t >= F[fi][0]) { old = F[fi][1]; flash = 0.7; swFx('pop', 0.6, 0.6); fi++; } if (t > 9 && t - dt <= 9) swDuck(0.3, 1.2); if (t > 12.6) wake();
    },
    draw() {
      ctx.fillStyle = '#ffd9b8'; ctx.fillRect(0, 0, W, H); const z = 1 + t * 0.012; ctx.save(); ctx.translate(W / 2, H / 2 + 60); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2 - 60);
      const tw = INTRO_IMG.town; if (old && tw.complete && tw.naturalWidth) ctx.drawImage(tw, 1650, 215, 1254, 705, 0, 0, W, H); else if (swReady('beach')) ctx.drawImage(SW_IMG.beach, 0, 0, W, H);
      const P = { tough: [235, 612, 262], gator: [430, 560, 250], mouse: [500, 640, 268], drifter: [800, 625, 284], grandma: [748, 690, 262], retiree: [540, 706, 252], python: [1010, 640, 240] }, L = Object.entries(P).map(([n, [x, y, h]], i) => [y, () => { swShadow(x, y, h * 0.32, 0.22); swChar(n, x, y - Math.abs(Math.sin(t * 5 + i)) * (n === 'gator' || n === 'tough' ? 3 : 9), h, { lean: Math.sin(t * 4 + i) * 0.03 }); }]);
      L.push([700, () => { swShadow(642, 700, 62); const im = INTRO_IMG.wes_walk; if (old && im.complete && im.naturalWidth) { const fw = im.naturalWidth / 4, h = 296, w = h * fw / im.naturalHeight; ctx.drawImage(im, 0, 0, fw, im.naturalHeight, 642 - w / 2, 700 - h, w, h); } else swChar('jw', 642, 700, 292, { lean: Math.sin(t * 2) * 0.012 }); }]); L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1]();
      if (old) { ctx.fillStyle = 'rgba(120,72,24,0.3)'; ctx.fillRect(-50, -50, W + 100, H + 100); } bits.draw(); ctx.restore();
      for (const c of ch) { const a = Math.min(1, c.t * 4) * clamp((2.6 - c.t) * 1.2, 0, 1); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; ctx.translate(clamp(c.x, 215, W - 215), c.y - c.t * 13); const s = c.s * swPop(c.t * 3); ctx.scale(s, s); swScript(WL.home, 0, 0, 46, old ? '#ffe7a8' : '#fff', old ? '#4a2410' : '#d8418a', 0.2); ctx.restore(); }
      if (t < 4) { const e = 1 - swEase((t - 3) / 0.9); ctx.strokeStyle = `rgba(255,255,255,${e})`; ctx.lineWidth = 60; ctx.strokeRect(0, 0, W, H + 40); } wbFade('#fff', flash); wbFade('#080404', (t - 10.8) / 1.6); swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y)) wake(); }, debug: () => ({ t, old }),
  };
}
function BandEnd() {
  let t = 0; const a = { x: 330, y: 560, w: 300, h: 96 }, b = { x: 660, y: 560, w: 300, h: 96 };
  return {
    update(dt) { t += dt; swDecode(); introTrackReady(); if (!SW_MUS.src || t > 3) { swMusicStop(1); townMusicStart(); } },
    draw() { townBackground(1900, 5); ctx.fillStyle = 'rgba(26,15,8,0.62)'; ctx.fillRect(0, 0, W, H); swScript(SL.title, W / 2, 130, 90, '#fff', '#d8618c', 0.15); [`Instruments: ${WB.got.size} of 9`, `Notes: ${WB.notes}`, `Neighbors turned back: ${WB.healed}`].forEach((l, i) => bigText(l, W / 2, 280 + i * 70, 46, i === 1 ? '#fff' : '#ffe7a8')); button(a, 'All the parts'); button(b, 'Back to town'); },
    tap(x, y) { if (t < 0.6) return; if (inside(a, x, y)) { townMusicStop(); go(BandMenu()); } else if (inside(b, x, y)) { WB.on = false; go(Menu()); } },
  };
}
