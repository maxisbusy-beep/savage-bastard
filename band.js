// =====================================================================
//  THE SAVAGE BASTARD  -  WES'S GAME, THE BAND VERSION
//  The mesa and the closed Starbucks > twister > TV show > the walk to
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
  for (const n of ['mesa_hike', 'mesa_shop', 'mesa_hit', 'sbux_sign', 'tumble', 'bikelady', 'girls', 'march_bg', 'march_a', 'march_b', 'bud', 'inst', 'welcome', 'friends', 'friends_old', 'road_sky', 'road_sea', 'road_sand', 'road_road', 'road_grass', 'fl_palm1', 'fl_palm2', 'fl_sign', 'fl_door', 'fl_frame', 'duo', 'face_john', 'face_john_t', 'face_jw', 'face_bru', 'face_blo', 'face_blo_t']) { const im = new Image(); im.src = 'stroll/' + n + '.webp?v=' + (['friends', 'friends_old', 'face_jw'].includes(n) ? 2 : 1); SW_IMG[n] = im; }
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
const WB_SHEET = ['triangle', 'drums', 'clarinet', 'flute', 'cymbals', 'cello', 'sousaphone', 'trumpet', 'bagpipes'], WB_BIG = { triangle: 0.9, cello: 1.2, sousaphone: 1.3, bagpipes: 1.15 };   // the order in inst.webp, and how big each one is next to the others
function wbInst(n, x, y, s = 1, rot = 0) {   // about 100 across at s = 1
  if (!swReady('inst')) return; const w = 114 * s * (WB_BIG[n] || 1); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(SW_IMG.inst, WB_SHEET.indexOf(n) * 240, 0, 240, 240, -w / 2, -w / 2, w, w); ctx.restore();
}
function wbBudMan(n, x, y, h, o = {}) {   // Mr. Green and his Budweiser: 0 standing, 1 drinking, 2 strolling, 3 looking back
  if (!swReady('bud')) return; const im = SW_IMG.bud, w = h * 230 / 430, sq = o.sq || 0; ctx.save(); ctx.translate(x, y); ctx.rotate(o.lean || 0); ctx.scale((o.flip ? -1 : 1) * (1 + sq * 0.4), 1 - sq); ctx.drawImage(im, n * 230, 0, 230, 430, -w / 2, -h, w, h); ctx.restore();
}
function wbGreen() {   // Mr. Green is not worried about any of this
  wbLoad(); const g = { x: null, y: 712, t: 0, walk: false, tx: 0, wait: 2, sip: 0, look: 0, bub: null, ph: 0, flip: false };
  g.update = (dt, camX, vw) => { g.t += dt; if (g.x === null) { g.x = camX + vw * 0.72; g.tx = g.x; } if (g.x < camX - 160) g.x = camX + vw + 120; if (g.bub && (g.bub.t -= dt) <= 0) g.bub = null; g.sip = Math.max(0, g.sip - dt); g.look = Math.max(0, g.look - dt);
    if (Math.abs(g.tx - g.x) > 6 && g.sip <= 0) { const d = Math.sign(g.tx - g.x); g.x += d * 46 * dt; g.flip = d < 0; g.ph += dt * 4; g.walk = true; } else { g.walk = false; if ((g.wait -= dt) <= 0) { g.wait = rand(1.6, 3); if (Math.random() < 0.6) { g.sip = 1.8; if (Math.random() < 0.6) g.bub = { text: pick(WL.green), t: 2.4, at: 1 }; } else if (Math.random() < 0.4) g.look = 1.5; else g.tx = clamp(camX + rand(vw * 0.25, vw * 0.9), camX, camX + vw); } } };
  g.draw = t => { const h = swTall('g2') * 1.08; swShadow(g.x, g.y, 48); wbBudMan(g.sip > 0 ? 1 : g.walk ? 2 : g.look > 0 ? 3 : 0, g.x, g.y - (g.walk ? Math.abs(Math.sin(g.ph)) * 5 : 0), h, { flip: g.flip, lean: g.walk ? Math.sin(g.ph) * 0.03 : 0, sq: Math.sin(g.t * 2) * 0.008 }); if (g.bub) { ctx.font = 'italic bold 30px Georgia, serif'; ctx.textAlign = 'center'; ctx.lineWidth = 7; ctx.strokeStyle = '#2a1044'; ctx.strokeText(g.bub.text, g.x, g.y - h - 22); ctx.fillStyle = '#c8f09a'; ctx.fillText(g.bub.text, g.x, g.y - h - 22); } };
  return g;
}
const wbBars = k => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 74 * k); ctx.fillRect(0, H - 74 * k, W, 74 * k); };   // wide-screen, like a movie
const wbFade = (col, a) => { if (a > 0) { ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } };

// ---------- the start, with every part one tap away (for trying things out) ----------
function BandMenu() {
  wbLoad(); WB.on = true; wbBandStop(); let t = 0; const P = [['From the start', () => BandMesa()], ['TV show', () => StrollTV()], ['Marching band', () => BandTitle()], ['Comic book', () => BandComic()], ['The run', () => PosseChase(0, { pp: WB_RUN })], ['Florida', () => BandDrive()], ['Waking up', () => StrollWake()]];
  const b = P.map((p, i) => i ? { x: 100 + ((i - 1) % 3) * 370, y: 452 + Math.floor((i - 1) / 3) * 96, w: 340, h: 80 } : { x: W / 2 - 240, y: 318, w: 480, h: 104 }), back = { x: 24, y: 646, w: 190, h: 60 };
  return {
    update(dt) { t += dt; swDecode(); townMusicStop(); swMusic('stroll', { vol: 0.45, fade: 0.8 }); },
    draw() { if (swReady('street1', 'street2')) swStreet({ x: 380 + t * 14, y: 40, z: 0.78 }); else { ctx.fillStyle = '#bfe6e0'; ctx.fillRect(0, 0, W, H); } ctx.fillStyle = 'rgba(255,240,245,0.35)'; ctx.fillRect(0, 0, W, H); swScript(SL.title, W / 2, 130, 100, '#fff', '#d8618c', 0.15); swScript('Test version. Tap any part to see it.', W / 2, 240, 34, '#6a3a5a', '#fff8ee', 0.22); P.forEach((p, i) => button(b[i], p[0])); button(back, 'Town'); },
    tap(x, y) { if (inside(back, x, y)) { WB.on = false; swMusicStop(); go(Menu()); return; } P.forEach((p, i) => { if (inside(b[i], x, y)) { swFx('pop'); swMusicStop(0.5); go(p[1]()); } }); },
  };
}

// ---------- 1. up the tallest mesa for a coffee. The Starbucks is shut, and its sign hangs by two ropes ----------
function BandMesa() {
  wbLoad(); let t = 0, F = 0, bub = null, shake = 0, wind = null, stop = false; const bits = SwBits();
  // the shots: [starts at, name]
  const CUT = [[0, 'hike'], [7.4, 'backs'], [10.4, 'door'], [13.6, 'wide'], [17, 'rope'], [18.8, 'fall'], [19.9, 'face'], [25.8, 'end']], at = n => CUT.find(c => c[1] === n)[0], HIT = at('fall') + 0.62;
  const say = (who, text, len) => { bub = { who, text, t: len || 1.3 + text.length * 0.045 }; swSay(who, text); }, M = WL.mesa;
  const cue = [[1, () => say('wes', M.wes[0])], [3.4, () => say('german', M.german[0])], [8, () => say('wes', M.wes[1])], [11, () => say('german', M.german[1])], [14.1, () => say('german', M.german[2])],
    [17, () => { bub = null; }], [17.5, () => { swFx('pop', 0.8, 0.6); shake = 0.12; buzz(15); }], [18, () => { swFx('pop', 0.8, 0.8); shake = 0.14; buzz(15); }], [18.8, () => { stop = true; townMusicStop(); swFx('bonk', 0.4, 2); buzz(50); shake = 0.3; }],
    [HIT, () => { swFx('bonk'); swFx('clang', 0.7, 0.6); buzz([100, 40, 220]); shake = 1; bits.burst(272, 322, 26, ['#fff6c0', '#ffd23f', '#fff'], 300, 300, 'star'); }], [20.5, () => say('german', M.yell, 1.9)], [22.7, () => say('wes', M.wes[2], 2)]]; let ci = 0;
  const rope = (c, a, b, y, k) => { if (swReady('rope')) ctx.drawImage(SW_IMG.rope, c * 230, a, 230, b - a, -115 * k, y, 230 * k, (b - a) * k); };
  // the front of the shop, seen by a camera at (cx, cy). ang = how far the loose end of the sign has dropped, fray = 0 whole, 1 fraying, 2 gone
  const LX = 150, RX = 342, TOP = 150, LEN = 32;
  function front(z, cx, cy, ang = 0, fray = 0) {
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-clamp(cx, W / 2 / z, W - W / 2 / z), -clamp(cy, H / 2 / z, H - H / 2 / z)); if (swReady('mesa_shop')) ctx.drawImage(SW_IMG.mesa_shop, 0, 0, W, H);
    const sway = Math.sin(t * 1.7) * 0.09 * (ang ? 0.3 : 1), dx = Math.sin(-sway) * LEN, K = 0.085;
    for (const [x, r] of [[LX, 0], [RX, fray]]) { ctx.save(); ctx.translate(x, TOP); ctx.rotate(x === LX && ang ? ang * 0.6 : sway); if (r < 2) rope(r, r ? 90 : 60, (r ? 90 : 60) + LEN / K + 60, -4, K); else rope(2, 330, 540, -4, K); ctx.restore(); }
    if (swReady('sbux_sign')) { const w = (RX - LX) / 0.834, h = w * 371 / 900; ctx.save(); ctx.translate(LX + dx + (ang ? -Math.sin(ang * 0.6) * LEN : 0), TOP + LEN); ctx.rotate(ang); ctx.fillStyle = 'rgba(30,14,6,0.3)'; if (!ang) ctx.fillRect(-w * 0.083 + 9, h * 0.17 + 9, w, h * 0.83); ctx.drawImage(SW_IMG.sbux_sign, -w * 0.083, -h * 0.05, w, h); ctx.restore(); }
    bits.draw(); ctx.restore();
  }
  const leave = () => { townMusicStop(); if (wind) try { wind.g.gain.setTargetAtTime(0, ac.currentTime, 0.1); } catch (e) {} go(StrollTwister()); };
  return {
    update(dt) {
      if (!swReady('mesa_hike', 'mesa_shop', 'mesa_hit', 'sbux_sign', 'rope') && t < 12) { t += dt; swDecode(); return; }
      t += dt; F += dt; swDecode(); introTrackReady(); if (!stop) townMusicStart(); if (!wind) wind = swFx('wind', 0.25); shake = Math.max(0, shake - dt); bits.update(dt); if (bub && (bub.t -= dt) <= 0) bub = null;
      while (ci < cue.length && F >= cue[ci][0]) cue[ci++][1](); if (F > at('end') + 0.9) leave();
    },
    draw() {
      ctx.fillStyle = '#080402'; ctx.fillRect(0, 0, W, H); let shot = 'hike'; for (const c of CUT) if (F >= c[0]) shot = c[1]; const k = F - at(shot); let b = null;
      ctx.save(); if (shake > 0) ctx.translate(rand(-16, 16) * shake, rand(-16, 16) * shake);
      if (shot === 'hike') {   // close on the two of them, then up, up, up to the little shop on the very top
        const q = swEase((k - 5) / 1.9), z = swMix(2.2, 3.1, q) - Math.sin(q * Math.PI) * 1.2, x = swMix(480 + k * 7, 795, q), y = swMix(500, 130, q), step = Math.abs(Math.sin(k * 4.2)) * 5 * (1 - q), cx = clamp(x, W / 2 / z, W - W / 2 / z), cy = clamp(y, H / 2 / z, H - H / 2 / z);
        ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); if (swReady('mesa_hike')) ctx.drawImage(SW_IMG.mesa_hike, 0, 0, W, H); ctx.restore();
        if (bub) b = bub.who === 'wes' ? [W / 2 + (428 - cx) * z, H / 2 + (388 - cy) * z] : [W / 2 + (560 - cx) * z, H / 2 + (381 - cy) * z];
      } else if (shot === 'backs') { front(2.1 + k * 0.04, 380, 400); b = [470, 235]; }
      else if (shot === 'door') { const q = swEase(k / 1.2); front(2.18 + k * 0.05, swMix(395, 700, q), 400); b = [250, 300]; }
      else if (shot === 'wide') { const q = swEase(k / 1.4); front(swMix(2.3, 1.02, q), swMix(700, 640, q), swMix(400, 360, q)); b = [505, 325]; if (k < 1) b = null; }
      else if (shot === 'rope') { front(4.6 + k * 0.3, RX - 20, 172, 0, k < 0.5 ? 0 : 1); wbFade('#1a0a02', 0.14); }
      else if (shot === 'fall') { const HK = 0.62, A = 0.38, a = k < HK ? A * Math.pow(k / HK, 2.2) : A - Math.sin(Math.min(1, (k - HK) / 0.3) * Math.PI) * 0.2; front(2.3, 280, 250, Math.max(0.001, a), 2); }
      else {   // his face. That one landed
        const z = 1.02 + swEase(k / 4) * 0.16, w = Math.sin(k * 2.6) * 0.035 * Math.max(0.25, 1 - k * 0.2); ctx.save(); ctx.translate(W / 2, H * 0.8); ctx.rotate(w); ctx.scale(z * 1.05, z * 1.05); ctx.translate(-W / 2, -H * 0.8); if (swReady('mesa_hit')) ctx.drawImage(SW_IMG.mesa_hit, 0, 0, W, H); ctx.restore();
        for (let i = 0; i < 7; i++) { const a = k * 3.4 + i * 0.9; swSpark(632 + Math.cos(a) * 300, 120 + Math.sin(a) * 56, 17 + Math.sin(a) * 6); }
        if (bub) b = bub.who === 'german' ? [1236, 360] : [760, 470];
      }
      ctx.restore(); wbBars(swEase(F * 2) * 0.62);
      if (bub && b) { if (bub.text === M.yell) { ctx.save(); const s = swPop((1.9 - bub.t) * 4); ctx.translate(1090, 250); ctx.scale(s, s); ctx.rotate(-0.05); ctx.translate(-1090, -250); bubble(bub.text, 1200, 250, 420); ctx.restore(); } else bubble(bub.text, clamp(b[0], 200, W - 200), Math.max(b[1], 165), 400, !(shot === 'face')); }
      if (shot === 'face') wbFade('#fff', 1 - k * 4); if (F > 24.7) wbFade('#080402', (F - 24.7) / 1.2); if (shot === 'backs') wbFade('#080402', 1 - k * 3); if (shot === 'hike') { wbFade('#080402', 1 - k * 1.6); wbFade('#080402', (k - 7.1) / 0.3); } swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y)) { leave(); return; } if (F < at('rope')) { F = CUT.find(c => c[0] > F)[0]; bub = null; while (ci < cue.length && cue[ci][0] < F) ci++; } },   // a tap moves on to the next shot
    debug: () => ({ F, shot: CUT.filter(c => F >= c[0]).pop()[1] }), at(s) { F = s; while (ci < cue.length && cue[ci][0] < F) ci++; },
  };
}

// ---------- 2. after the TV show: now it's a band game ----------
function BandTitle() {
  wbLoad(); WB.on = true; WB.got = new Set(); WB.notes = 0; WB.score = 0; WB.healed = 0; let t = 0; const b = { x: W / 2 - 320, y: 622, w: 640, h: 82 }, on = new Set([0, 1, 8]), SHOW = 3.6;
  return {
    update(dt) { t += dt; swDecode(); townMusicStop(); if (!WB_MIX.src) wbBandStart(on); },
    draw() {
      const bt = t * 112 / 60, beat = Math.pow(1 - (bt % 1), 2), z = 1 + (1 - Math.cos(t * 0.25)) * 0.02; ctx.fillStyle = '#a9d6d0'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(W / 2, 400); ctx.scale(z, z); ctx.translate(-W / 2, -400); if (swReady('march_bg')) ctx.drawImage(SW_IMG.march_bg, 0, 0, W, H); ctx.restore();
      if (swReady('march_a', 'march_b')) ctx.drawImage(Math.floor(bt) % 2 ? SW_IMG.march_b : SW_IMG.march_a, 0, 4 - Math.sin((bt % 1) * Math.PI) * 11, W, H);   // everybody in step: left, right, left, right
      const g = ctx.createLinearGradient(0, 0, 0, 230); g.addColorStop(0, 'rgba(58,18,72,0.7)'); g.addColorStop(1, 'rgba(58,18,72,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 230);
      const s = swPop(t * 1.8) * (1 + beat * 0.03); ctx.save(); ctx.translate(W / 2 + 24, 96); ctx.rotate(-0.03); ctx.scale(s, s); swScript(WL.title[0], -270, -62, 44, '#ffe9a8', '#2a0e44', 0.2); swScript(WL.title[1], 9, 22, 98, '#4fc3c8', null); swScript(WL.title[1], 0, 15, 98, '#ff5a9a', '#fff', 0.12); swScript(WL.title[1], 0, 15, 98, '#ff5a9a', null); ctx.restore();
      const a = swEase((t - SHOW) / 0.5); if (a > 0) { ctx.save(); ctx.translate(0, (1 - a) * 220); const fs = Math.round(25 * Math.min(UI, 1.2)); ctx.fillStyle = 'rgba(42,14,68,0.72)'; ctx.fillRect(0, 530, W, 200); ctx.font = `bold ${fs}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; WL.how.forEach((l, i) => { fitFont('bold', fs, l, W - 80); ctx.fillText(l, W / 2, 556 + i * (fs + 9)); }); button(b, WL.start); ctx.restore(); } wbFade('#fff', 1 - t * 3);
    },
    tap(x, y) { if (t < 0.4) return; if (t < SHOW) { t = SHOW; return; } if (inside(b, x, y)) { swFx('pop'); wbBandStop(0.3); go(BandWalk()); } },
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
// ---------- 3. to marching band practice. Every family hands over an instrument ----------
function BandWalk(startX = 160) {
  wbLoad(); swDecode(); WB.got = new Set(); WB.notes = 0; WB.score = 0; let t = 0, camX = Math.max(0, startX - 400), hold = null, bub = [], gift = [], pops = [], combo = 0, end = 0, keys = {}; const said = new Set(), bits = SwBits(), Z0 = 0.84, END = 9000;
  const me = { x: startX, y: 820, ph: 0, flip: false, moving: false }, pals = ['tammy', 'bru', 'blo', 'chip', 'boomer', 'john'].map((n, i) => ({ n, x: startX - 90 - i * 62, y: 780 + (i % 3) * 60, ph: i, moving: false, flip: false }));
  const homes = SW_HOMES.map(h => ({ key: h.key, x: h.x, inst: WL[h.key][0], met: 0, ppl: WB_FAMILY[h.key].map(([n, dx, dy, s, f]) => ({ n, x: h.x + dx, y: 658 + dy, s, f, p: rand(0, 6) })) }));
  const notes = []; for (let x = 420, i = 0; x < END - 350; x += 92, i++) { const near = homes.some(h => Math.abs(h.x - x) < 210); if (i % 9 > 6 && !near) continue; notes.push({ x, y: near ? 752 : 850 + Math.sin(x / 260) * 86, i }); }
  const say = (who, text, at) => { bub = bub.filter(b => b.who !== who); bub.push({ who, text, at, t: 1.6 + text.length * 0.05 }); if (bub.length > 2) bub.shift(); swSay(who, text); };
  const cam = () => ({ z: Z0, x: camX, y: 1008 - H / Z0 }), s2w = (x, y) => { const c = cam(); return { x: c.x + x / c.z, y: c.y + y / c.z }; };
  const follow = (p, gx, gy, v, dt) => { const dx = gx - p.x, dy = gy - p.y, d = Math.hypot(dx, dy); p.moving = d > 14; if (p.moving) { const s = Math.min(v, d * 3.4); p.x += dx / d * s * dt; p.y += dy / d * s * dt; p.ph += Math.max(s, 40) * dt / 32; if (Math.abs(dx) > 25) p.flip = dx < 0; } else p.flip = false; };
  const leave = () => { off(); wbBandStop(0.1); go(BandComic()); };
  const key = e => { if (scene !== self) { off(); return; } keys[e.key] = e.type === 'keydown'; }, off = () => { window.removeEventListener('keydown', key); window.removeEventListener('keyup', key); };
  const holders = () => { const L = [...WB.got], who = {}; if (L.includes('sousaphone')) who.jw = ['sousaphone']; L.filter(n => n !== 'sousaphone').forEach((n, i) => { const p = pals[i % pals.length].n; (who[p] = who[p] || []).push(n); }); return who; };
  const self = {
    enter() { window.addEventListener('keydown', key); window.addEventListener('keyup', key); },
    update(dt) {
      t += dt; swDecode(); townMusicStop(); if (!WB_MIX.src && !end) wbBandStart(new Set([0, ...[...WB.got].map(n => WB_INST.indexOf(n))])); bits.update(dt); for (const b of bub) b.t -= dt; bub = bub.filter(b => b.t > 0); for (const p of pops) p.t -= dt; pops = pops.filter(p => p.t > 0); for (const h of homes) if (h.met) h.met += dt;
      for (const g of gift) { g.t += dt; if (g.t >= 0.75) { WB.got.add(g.h.inst); wbBandOn(WB_INST.indexOf(g.h.inst)); swFx('heal', 0.7); buzz(30); WB.score += 100; pops.push({ x: me.x, y: me.y + 60, s: WB.got.size === 9 ? WL.all : '+100', t: 1.4 }); bits.burst(me.x, me.y - 170, 24, SW_CONF, 380); } } gift = gift.filter(g => g.t < 0.75);
      if (end) { end += dt; me.moving = false; follow(me, END + 40, 830, 260, dt); pals.forEach((p, i) => follow(p, END + 40 + [-420, -290, 170, 300, -160, 430][i], 800 + (i % 2) * 50, 420, dt)); camX += (END + 40 - W / Z0 / 2 - camX) * Math.min(1, dt * 3); if (end > 1.2 && Math.random() < dt * 14) bits.add({ x: END + rand(-480, 520), y: rand(560, 640), vy: -120, vx: rand(-30, 30), max: 1.3, r: rand(9, 14), kind: 'note', col: pick(SW_CONF) }); if (end > 6.6) leave(); return; }
      let dx = 0, dy = 0, v = 0; const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), ky = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
      if (kx || ky) { const d = Math.hypot(kx, ky); dx = kx / d; dy = ky / d; v = WB_SPEED; } else if (hold) { const w = s2w(hold.x, hold.y); dx = w.x - me.x; dy = clamp(w.y, 706, SW_ROAD.bot) - me.y; const d = Math.hypot(dx, dy); if (d > 14) { v = Math.min(WB_SPEED, d * 6); dx /= d; dy /= d; } }
      me.moving = v > 12; if (me.moving) { me.x = clamp(me.x + dx * v * dt, 60, END + 60); me.y = clamp(me.y + dy * v * dt, 706, SW_ROAD.bot); me.ph += v * dt / 34; if (Math.abs(dx) > 0.2) me.flip = dx < 0; }
      pals.forEach((p, i) => { const s = me.flip ? 1 : -1; follow(p, me.x + s * (95 + i * 66), clamp(me.y + [-46, 40, -10, 62, -58, 20][i], 712, SW_ROAD.bot), 460, dt); });
      camX += (clamp(me.x + 130 - W / Z0 / 2, 0, END + 700 - W / Z0) - camX) * Math.min(1, dt * 3.4);
      for (const n of notes) { if (n.got || n.miss) continue; if (Math.hypot(n.x - me.x, (n.y - me.y) * 1.2) < 66) { n.got = true; combo++; WB.notes++; const p = Math.min(5, 1 + Math.floor(combo / 8)); WB.score += 5 * p; swFx('note' + [0, 1, 2, 3, 4, 5, 4, 3][combo % 8], 0.5); bits.burst(n.x, n.y - 40, 6, SW_CONF, 180, 300); if (combo % 10 === 0) pops.push({ x: me.x, y: me.y - 300, s: combo + ' in a row!', t: 1.1 }); } else if (n.x < me.x - 170) { n.miss = true; combo = 0; } }
      for (const h of homes) if (!h.met && Math.abs(h.x - me.x) < 135 && me.y < 800) { h.met = 0.01; gift.push({ h, t: 0 }); if (h.key === 'drakes') swFx('quack', 0.7); say(h.ppl[0].n, WL[h.key][1], { x: h.x, y: 655 - swTall(h.ppl[0].n) }); break; }
      WL.walk.forEach((l, i) => { if (!said.has(i) && me.x > l[0]) { said.add(i); say(l[1], l[2]); } }); if (me.x >= END - 30) { end = 0.01; hold = null; bub = []; swFx('clap', 0.8); }
    },
    draw() {
      if (!swReady('street1', 'street2', 'pals', 'folks', 'duo', 'florida')) { ctx.fillStyle = '#ffeaf0'; ctx.fillRect(0, 0, W, H); swScript('Tuning up...', W / 2, H / 2, 60, '#d8618c', '#fff'); return; }
      const c = cam(), Z = c.z, vis = (x, m = 260) => x > c.x - m && x < c.x + W / Z + m; swStreet(c); ctx.save(); ctx.scale(Z, Z); ctx.translate(-c.x, -c.y); const list = [], beat = Math.abs(Math.sin(t * 112 / 60 * Math.PI)), H_ = holders();
      for (const h of homes) if (vis(h.x, 460)) { const wave = Math.abs(h.x - me.x) < 700; for (const p of h.ppl) list.push([p.y, () => { const hh = swTall(p.n) * 0.9 * p.s; swShadow(p.x, p.y, 44 * p.s); if (p.n === 'g2' && swReady('bud')) wbBudMan(Math.sin(t * 0.8) > 0.5 ? 1 : 0, p.x, p.y, hh, { sq: Math.sin(t * 2) * 0.008 }); else swChar(p.n, p.x, p.y - (h.met ? beat * 14 : 0), hh, { flip: !!p.f, lean: Math.sin(t * (wave ? 7 : 2) + p.p) * (wave ? 0.05 : 0.015), sq: Math.sin(t * 2.4 + p.p) * 0.025 }); }]);
        if (!h.met) list.push([700, () => { const y = 372 + Math.sin(t * 4 + h.x) * 9; ppGlow(h.x, y, 110, 'rgba(255,240,150,1)', 0.8); ctx.fillStyle = 'rgba(255,248,235,0.94)'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(h.x, y, 50, 0, 7); ctx.fill(); ctx.stroke(); wbInst(h.inst, h.x, y, 0.68, Math.sin(t * 3) * 0.1); }]); }
      for (const n of notes) if (!n.got && vis(n.x)) list.push([n.y - 30, () => { const y = n.y - 46 + Math.sin(t * 4 + n.x) * 6; ctx.globalAlpha = n.miss ? 0.3 : 1; swSmall(n.i % 3 ? 'note' : 'notes', n.x, y, 78, Math.sin(t * 3 + n.x) * 0.1, SW_CONF[n.i % 6]); ctx.globalAlpha = 1; }]);
      const person = (p, n) => list.push([p.y, () => { const k = swDepth(p.y), hh = swTall(n) * k, s = p.flip ? -1 : 1, hop = end > 1 || WB.got.size > 5 ? beat * (end > 1 ? 16 : 5) : 0; swShadow(p.x, p.y, 54 * k); const q9 = H_[n] || []; if (q9.includes('sousaphone')) wbInst('sousaphone', p.x - s * 6 * k, p.y - hop - hh * 0.86, 1.45 * k, s * -0.06);   // the big horn sits behind his shoulders
        swChar(n, p.x, p.y - hop, hh, { walk: p.moving ? p.ph : null, flip: p.flip, lean: p.moving ? 0 : Math.sin(t * 5.86 + p.x) * (end ? 0.05 : 0.012) }); q9.forEach((q, i) => { if (q !== 'sousaphone') wbInst(q, p.x + s * (i ? -40 : 34) * k, p.y - hop - hh * 0.5, 0.66 * k, s * -0.2 + Math.sin(t * 5.86 + i) * 0.06); }); }]);
      pals.forEach(p => person(p, p.n)); person(me, 'jw'); list.sort((a, b) => a[0] - b[0]); for (const l of list) l[1]();
      for (const g of gift) { const q = swEase(g.t / 0.75), x = swMix(g.h.x, me.x, q), y = swMix(372, me.y - 150, q) - Math.sin(q * Math.PI) * 90; ppGlow(x, y, 130, 'rgba(255,240,150,1)', 0.8); wbInst(g.h.inst, x, y, swMix(1.3, 0.8, q), q * 6.28); }   // it flies over to him
      if (hold) { const w = s2w(hold.x, hold.y); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(w.x, clamp(w.y, 706, SW_ROAD.bot), 32 + Math.sin(t * 9) * 4, 12, 0, 0, 7); ctx.stroke(); } bits.draw(); ctx.restore();
      for (const b of bub) { const p = b.at || (b.who === 'jw' ? me : pals.find(q => q.n === b.who)); if (!p) continue; const y = b.at ? p.y : p.y - swTall(b.who) * swDepth(p.y); bubble(b.text, clamp((p.x - c.x) * Z, 150, W - 150), clamp((y - c.y) * Z, 210, 560), 380); }
      for (const p of pops) { ctx.globalAlpha = Math.min(1, p.t * 2.5); bigText(p.s, clamp((p.x - c.x) * Z, 240, W - 240), clamp((p.y - c.y) * Z - (1 - p.t) * 40, 170, 600), 48, '#ffe27a'); ctx.globalAlpha = 1; }
      // the band so far
      ctx.fillStyle = 'rgba(58,18,72,0.72)'; rrect(16, 12, 770, 78, 39); ctx.fill(); homes.forEach((h, i) => { const x = 60 + i * 84, on = WB.got.has(h.inst); ctx.fillStyle = on ? '#ffe27a' : 'rgba(255,255,255,0.14)'; ctx.strokeStyle = on ? INK : 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, 51 - (on ? beat * 4 : 0), 33, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = on ? 1 : 0.35; wbInst(h.inst, x, 51 - (on ? beat * 4 : 0), 0.5); ctx.globalAlpha = 1; });
      ctx.fillStyle = 'rgba(58,18,72,0.72)'; rrect(802, 20, 190, 62, 31); ctx.fill(); ctx.fillStyle = '#ffe27a'; ctx.font = 'bold 36px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(WB.score, 897, 53);
      if (t < 6 && !end) { ctx.globalAlpha = Math.min(1, (6 - t) * 2, t * 2); bigText('Hold your finger where he should walk', W / 2, 660, 38, '#fff'); ctx.globalAlpha = 1; } if (end > 0.6) { const s = swPop((end - 0.6) * 2); ctx.save(); ctx.translate(W / 2, 190); ctx.scale(s, s); swScript(WB.got.size === 9 ? WL.all : WL.missed(WB.got.size), 0, 0, 92, '#fff', '#d8418a', 0.17); ctx.restore(); }
      swSkip(); wbFade('#fff', 1 - t * 2);
    },
    down(x, y) { if (!swSkipHit(x, y) && !end) hold = { x, y }; }, move(x, y) { if (hold) { hold.x = x; hold.y = y; } }, up() { hold = null; },
    tap(x, y) { if (swSkipHit(x, y)) { if (end) leave(); else { homes.forEach(h => WB.got.add(h.inst)); for (let i = 1; i < 10; i++) wbBandOn(i); gift = []; me.x = END - 20; me.y = 830; pals.forEach((p, i) => { p.x = me.x - 200 + i * 40; }); camX = END - 700; } } },
    debug: () => ({ x: me.x, y: me.y, got: WB.got.size, notes: WB.notes, score: WB.score, end, camX }), hold(x, y) { hold = x === undefined ? null : { x, y }; },
  };
  return self;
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
  const hands = (x, y, s, rot, n = 'grab') => { if (!swReady(n)) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.drawImage(SW_IMG[n], -60, -110); ctx.restore(); };   // (x, y) is about where the fingers are
  function panel(kind, k) {
    if (kind === 'walk') { swStreet({ x: 6300 + k * 30, y: 380, z: 1.05 }); wbFade('#4a1a6a', 0.4); dots('rgba(20,0,60,0.16)'); ['g3_t', 'proctor_t', 'baker_t', 'a6_t', 'book_t', 'scot_t'].forEach((m, i) => { const x = 660 - i * 104 - k * 14, y = 336 + (i % 2) * 22; swChar(m, x, y, swTall(m) * 0.98, { flip: false, walk: T * 4 + i, sway: 0.05, paper: true }); swHalo(x, y - swTall(m) * 0.98 - 14, 0.9, T + i); }); }
    if (kind === 'john1') { rays(960, 420, '#ffcf4a', '#ffb02a'); dots('rgba(200,60,20,0.2)'); face('face_john', 870, 480, 600 + k * 12); }
    if (kind === 'john2') { rays(330, 560, '#4fc3c8', '#39a9b4'); dots('rgba(0,40,90,0.2)'); face('face_john', 215, 545, 600 + k * 20, { rot: -0.05 }); }
    if (kind === 'touch') { rays(640, 330, '#fff', '#ff4d6a', 0.5); dots('rgba(255,210,63,0.5)'); const p = swEase(k * 7); face('face_john', 500 + (k > 0.14 ? rand(-5, 5) : 0), 330, 680, { rot: k > 0.14 ? -0.08 : 0 }); hands(swMix(1500, 860, p), swMix(300, 590, p), 1.15, -0.12); if (k > 0.14) word('TOUCH!', 960, 190, 125, -0.12, '#ffe23f', k - 0.14); card(WL.card, 40, 520, k, false); }
    if (kind === 'turned') { const f = k < 0.5 && Math.floor(k * 12) % 2; rays(640, 360, '#3a1a6a', '#54268a', 0.2); dots('rgba(255,226,122,0.18)'); face(f ? 'face_john' : 'face_john_t', 720, 400, 760 + k * 16); swHalo(700, 104 + Math.sin(T * 3) * 4, 3.4, T); if (k > 0.5) word('DING!', 260, 170, 120, -0.14, '#ffe23f', k - 0.5); card(WL.card, 40, 520, 9, true); }
    if (kind === 'bru') { rays(300, 400, '#8fd0ff', '#74bdf2'); dots('rgba(20,60,160,0.18)'); face('face_bru', 330, 450, 540 + k * 12, { rot: 0.04 }); for (let i = 0; i < 3; i++) word('?', 90 + i * 240, i === 1 ? 70 : 100, 74, (i - 1) * 0.2, '#fff', k - 0.4 - i * 0.12); }
    if (kind === 'blo') { rays(980, 400, '#ff9ac0', '#ff82b0'); dots('rgba(150,0,80,0.16)'); face('face_blo', 945, 450, 540 + k * 8, { rot: -0.02 }); if (k > 1.9) hands(swMix(1500, 1180, swEase((k - 1.9) * 2)), 560, 0.9, 0.1, 'grab2'); }
    if (kind === 'blot') { const f = k < 0.5 && Math.floor(k * 12) % 2; rays(640, 360, '#ffd23f', '#ff9d3c', -0.3); dots('rgba(200,30,80,0.25)'); face(f ? 'face_blo' : 'face_blo_t', 690, 390, 720 + k * 16); swHalo(630, 96 + Math.sin(T * 3) * 4, 3.4, T); word('TOUCH!', 290, 190, 120, -0.14, '#ff4d6a', k); card(WL.cardBlo, 40, 520, k - 0.3, true); }
    if (kind === 'run') { rays(640, 420, '#ff4d6a', '#e0304e', 1); dots('rgba(255,220,60,0.3)'); face('face_bru', 210, 440, 400, { rot: -0.1 }); swChar('chip', 1090, 1130, 900, { flip: true }); face('face_jw', 640, 300, 620 + k * 20); word(C.jw, 660, 620, 150, -0.06, '#ffe23f', k); }
  }
  const leave = () => go(PosseChase(0, { pp: WB_RUN }));
  return {
    update(dt) { T += dt; swDecode(); townMusicStop(); if (n > 0) swMusic('chase', { vol: 0.3, fade: 1 }); shake = Math.max(0, shake - dt); while (n < S.length && T >= S[n][0]) S[n++][4](); if (T > END) leave(); },
    draw() {
      if (!swReady('street1', 'street2', 'posse', 'pals', 'duo')) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); return; } ctx.fillStyle = '#fffdf4'; ctx.fillRect(0, 0, W, H); let cur = 0; S.forEach((s, i) => { if (T >= s[0]) cur = i; }); const page = S[cur][1];
      ctx.save(); if (shake > 0) ctx.translate(rand(-20, 20) * shake, rand(-20, 20) * shake);
      S.forEach((s) => { if (s[1] !== page || T < s[0]) return; const k = T - s[0], e = 1 - Math.pow(1 - clamp(k * 5, 0, 1), 3), cx = s[2].reduce((a, p) => a + p[0], 0) / 4, cy = s[2].reduce((a, p) => a + p[1], 0) / 4; ctx.save(); ctx.translate(cx, cy); ctx.scale(swMix(1.5, 1, e), swMix(1.5, 1, e)); ctx.rotate((1 - e) * 0.1); ctx.translate(-cx, -cy); ctx.beginPath(); s[2].forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.save(); ctx.clip(); panel(s[3], k); ctx.restore(); ctx.strokeStyle = '#120a14'; ctx.lineWidth = 11; ctx.lineJoin = 'miter'; ctx.beginPath(); s[2].forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.stroke(); ctx.restore(); });
      ctx.restore(); const on = kind => { const s = S.find(q => q[3] === kind); return s[1] === page && T > s[0] + 0.35; };
      if (on('john1')) bubble(C.john[0], 900, 250, 370); if (on('john2')) bubble(C.john[1], 555, 470, 200); if (on('bru')) bubble(C.bru, 340, 225, 420); if (on('blo')) bubble(C.blo, 930, 210, 400);
      const k0 = T - S[cur][0]; if (S[cur][2][1][0] === 1256 && page) wbFade('#fff', 1 - k0 * 6); swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y)) { leave(); return; } if (T < 0.5) return; const nx = S.find(s => s[0] > T); if (nx) T = nx[0]; else if (T > S[S.length - 1][0] + 0.8) leave(); },
    debug: () => ({ T, n }), at(s) { T = s; while (n < S.length && S[n][0] < s) n++; },
  };
}

// ---------- 6. the Beretta, all the way to Florida ----------
function wbCar(x, y, s) {   // John Wesley at the wheel, all by himself
  ppTool('car', x, y, s); const k = s / 743 * 1.25; ctx.save(); ctx.translate(x - 371.5 * k, y - 115 * k); ctx.scale(k, k);
  ctx.beginPath(); [[287, 16], [360, 16], [386, 21], [438, 60], [430, 63], [426, 74], [286, 74]].forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.clip(); swChar('jw', 336, 282, 262); ctx.restore();
}
function BandDrive() {
  wbLoad(); let t = 0, honk = 0; const LEN = 12, bits = SwBits();
  const palm = (i, x, y, s, sw) => { const n = i % 2 ? 'fl_palm2' : 'fl_palm1', im = SW_IMG[n]; if (!swReady(n)) return; ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, sw, 1, 0, 0); ctx.scale(s, s); ctx.drawImage(im, -im.naturalWidth / 2, -im.naturalHeight); ctx.restore(); };
  return {
    update(dt) { t += dt; honk = Math.max(0, honk - dt); swDecode(); townMusicStop(); swMusic('tv', { vol: 0.5, fade: 0.8 }); bits.update(dt); if (t < 9.6 && Math.random() < 0.5) bits.add({ x: 430, y: 620, vx: -260, vy: rand(-50, -10), max: 0.7, r: rand(6, 14), kind: 'puff', rot: rand(0, 6) }); if (t > LEN) { swMusicStop(0.8); go(BandDoor()); } },
    draw() {
      const k = swEase((t - 1.6) / 3.4), v = swEase((LEN - 1.4 - t) / 2.2), d = t < LEN - 3.6 ? t * 900 : (LEN - 3.6) * 900 + (1 - Math.pow(1 - clamp((t - LEN + 3.6) / 2.6, 0, 1), 2)) * 1170;
      // the painted coast, in strips that move at their own speed. Every second tile is mirrored, so the edges always meet
      const strip = (n, y, h, sp) => { const im = SW_IMG[n]; if (!swReady(n)) return; const w = im.naturalWidth * h / im.naturalHeight, o = (d * sp) % (w * 2); for (let i = 0; i * w - o < W; i++) { if ((i + 1) * w - o < 0) continue; ctx.save(); ctx.translate(i * w - o, y); if (i % 2) { ctx.translate(w, 0); ctx.scale(-1, 1); } ctx.drawImage(im, 0, 0, w + 1, h); ctx.restore(); } };
      if (swReady('road_sky')) ctx.drawImage(SW_IMG.road_sky, 0, 0, W, 332); strip('road_sea', 330, 120, 0.05); strip('road_sand', 343, 147, 0.4);
      for (let i = 0; i < 6; i++) palm(i, ((i * 350 + (i % 3) * 60 - d * 0.8) % 2100 + 2100) % 2100 - 300, 512, [0.8, 0.95, 0.9, 0.8, 0.74, 1.05][i], Math.sin(t * 2 + i) * 0.02);
      const sx = 930 + ((LEN - 3.6) * 900 + 1170 - d); if (sx < 1700 && swReady('fl_sign')) ctx.drawImage(SW_IMG.fl_sign, sx - 180, 24, 360, 570);
      strip('road_road', 482, 238, 1);
      if (k < 1 && swReady('street1', 'street2')) { ctx.save(); ctx.globalAlpha = 1 - k; swStreet({ x: 6000 + d, y: 246, z: 1 }); ctx.fillStyle = 'rgba(60,20,100,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      bits.draw(); const y = 566 + (v > 0.02 ? Math.sin(t * 34) * 2 : 0); swShadow(620, 640, 225, 0.35); wbCar(620, y, 430); if (k >= 1) strip('road_grass', 579, 117, 1);
      if (t < 5) { ctx.globalAlpha = Math.min(1, 5 - t); bigText(WL.honk, W / 2, 60, 32, '#fff'); ctx.globalAlpha = 1; } wbFade('#ffd6b2', 1 - t * 1.5); wbFade('#fff', (t - LEN + 0.6) / 0.6); swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y)) { swMusicStop(0.5); go(BandDoor()); return; } honk = 0.5; swFx('horn', 0.8); }, debug: () => ({ t }),
  };
}
// ---------- 7. what he sees when he opens the door: his new home ----------
function BandDoor() {
  wbLoad(); let t = 0; const LEN = 8.4, bits = SwBits();
  return {
    update(dt) { t += dt; swDecode(); townMusicStop(); swMusic('florida', { vol: 0.6, fade: 1 }); bits.update(dt); if (t - dt < 1 && t >= 1) swFx('birds', 0.7); if (t > 2.2 && Math.random() < dt * 5) bits.add({ x: rand(160, 1120), y: rand(250, 320), vy: -80, max: 1.5, r: rand(9, 17), kind: 'heart' }); if (t > LEN) go(BandPhoto()); },
    draw() {
      const op = swEase((t - 0.9) / 1.6), z = swMix(1.0, 1.16, swEase((t - 1.6) / 6.5)); ctx.fillStyle = '#1c120e'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(W / 2, H / 2 + (z - 1) * -260); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); if (swReady('welcome')) ctx.drawImage(SW_IMG.welcome, 0, 0, W, H); bits.draw(); ctx.restore();
      const s = 1.09 * Math.pow(6, swEase((t - 2) / 3.6)); if (s < 6.4 && swReady('fl_door', 'fl_frame')) {   // he walks up to the door, it swings open, and he steps through
        const X = x => W / 2 + (x - 207) * s, Y = y => 412 + (y - 400) * s, L = X(53), R = X(362), T = Y(58), F = SW_IMG.fl_frame, D = SW_IMG.fl_door, g = ctx.createRadialGradient(W / 2, 380, 120, W / 2, 380, 800); g.addColorStop(0, '#5a3c2c'); g.addColorStop(1, '#170d0a'); ctx.fillStyle = g; ctx.fillRect(0, 0, L, H); ctx.fillRect(R, 0, W - R, H); ctx.fillRect(L - 1, 0, R - L + 2, T);
        if (op < 1) { const a = op * 1.5, N = 48, w = R - L, h = Y(700) - T; for (let i = 0; i < N; i++) { const p0 = i / N, p1 = (i + 1) / N, f = p => 1 / (1 + p * Math.sin(a) * 0.3), x0 = L + p0 * w * Math.cos(a) * f(p0), x1 = L + p1 * w * Math.cos(a) * f(p1), k = f((p0 + p1) / 2); ctx.drawImage(D, 9 + p0 * 322, 12, 322 / N, 638, x0, T + h / 2 - h * k / 2, x1 - x0 + 1, h * k); } }
        ctx.drawImage(F, X(0), Y(0), F.naturalWidth * s, F.naturalHeight * s); }
      wbFade('#fff', 1 - t * 1.6); wbFade('#fff', (t - LEN + 0.25) * 4); swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y) || t > 3) go(BandPhoto()); }, debug: () => ({ t }),
  };
}
// ---------- 8. the picture with his new friends, flashing back to the old west ----------
function BandPhoto() {
  wbLoad(); let t = 0, n = -1, next = 1, u = 0, k = 0, flash = 1, old = 0; const ch = [], bits = SwBits();
  // [when, 1 = old west, 0 = the 80s]. Each one goes off like a camera
  const F = [[4.2, 1], [4.55, 0], [6, 1], [6.6, 0], [7.8, 1], [8.8, 0], [9.6, 1]], SPOT = [[330, 90], [960, 120], [230, 200], [1050, 215], [640, 60], [420, 160], [870, 60]], who = Object.keys(SW_CREW); let fi = 0;
  // first each of the seven says their own line (n = who is talking), then u starts: the clock of "You're home now", the flashes and the wake-up
  const L = SL.florida, HEAD = { gator: [386, 388], tough: [521, 240], python: [467, 490], mouse: [576, 440], drifter: [954, 236], grandma: [732, 246], retiree: [832, 276] };
  const wake = () => { swMusicStop(1); go(StrollWake()); };
  return {
    update(dt) {
      t += dt; swDecode(); townMusicStop(); swMusic('florida', { vol: 0.6, fade: 0.5 }); bits.update(dt); flash = Math.max(0, flash - dt * 2.4);
      if (n < L.length) { if (t < next) return; if (++n < L.length) { const [w, text] = L[n]; next = t + Math.max(1.5 + text.length * 0.045, voiceLen(w, text) + 0.4); swSay(w, text); return; } u = 1; }
      const was = u; u += dt; if (k < 11 && u > 1 + k * 0.95) { const w = who[k % 7], s = SPOT[k % 7]; swSay(w, WL.home); ch.push({ x: s[0], y: s[1], t: 0, s: 0.95 + (k > 6 ? 0.35 : 0) }); k++; } for (const c of ch) c.t += dt;
      while (fi < F.length && u >= F[fi][0]) { old = F[fi][1]; flash = 0.7; swFx('pop', 0.6, 0.6); fi++; } if (u > 9 && was <= 9) swDuck(0.3, 1.2); if (u > 13.7) wake();
    },
    draw() {
      ctx.fillStyle = '#ffd9b8'; ctx.fillRect(0, 0, W, H); const z = 1 + Math.min(t, 40) * 0.004; ctx.save(); ctx.translate(W / 2, H / 2 + 40); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2 - 40);
      const im = old ? 'friends_old' : 'friends'; if (swReady(im)) ctx.drawImage(SW_IMG[im], 0, 0, W, H); bits.draw(); ctx.restore();
      if (n >= 0 && n < L.length) { const [x, y] = HEAD[L[n][0]]; bubble(L[n][1], W / 2 + (x - W / 2) * z, H / 2 + 40 + (y - H / 2 - 40) * z, 400); }
      for (const c of ch) { const a = Math.min(1, c.t * 4) * clamp((2.6 - c.t) * 1.2, 0, 1); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; ctx.translate(clamp(c.x, 215, W - 215), c.y - c.t * 13); const s = c.s * swPop(c.t * 3); ctx.scale(s, s); swScript(WL.home, 0, 0, 46, old ? '#ffe7a8' : '#fff', old ? '#4a2410' : '#d8418a', 0.2); ctx.restore(); }
      if (t < 4) { const e = 1 - swEase((t - 3) / 0.9); ctx.strokeStyle = `rgba(255,255,255,${e})`; ctx.lineWidth = 60; ctx.strokeRect(0, 0, W, H + 40); } wbFade('#fff', flash); wbFade('#080404', (u - 12) / 1.5); swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y)) wake(); }, debug: () => ({ t, u, n, old }),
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
