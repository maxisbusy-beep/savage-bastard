// =====================================================================
//  THE SAVAGE BASTARD  -  A STROLL IN THE PARK (Wes's game), part 2
//  The Prayer Posse: dodge the neighbors, turn them back with the healing
//  tools, get to Florida, and wake up at home.
//  (Part 1 is stroll.js. All the words are in lines.js, STROLL_LINES)
// =====================================================================

// ---------- settings (easy to tweak) ----------
const PP = {
  speed: 335,             // how fast John Wesley runs
  touches: 3,             // laid hands before he's SAVED
  hold: 2,                // healing tools he can carry
  toolEvery: 6.5,         // seconds between tools turning up
  gold: 1,                // hands laid on him allowed for gold (silver = all 22 neighbors turned back)
  // three stretches of road. need = how many to turn back before the road opens; most = how many come at once
  blocks: [
    { len: 2700, need: 6, most: 6, pace: 1.05, who: ['candle', 'g1', 'g2', 'g3', 'duck', 'g4', 'g5', 'g6', 'g7', 'g8'] },
    { len: 2700, need: 6, most: 8, pace: 1.25, who: ['book', 'a2', 'a4', 'baker', 'a5', 'a1', 'a6', 'a3'] },
    { len: 2700, need: 4, most: 10, pace: 1.4, who: ['proctor', 'smith', 'scot', 'john'] },
  ],
  // walking speed of each neighbor (the rest use 104)
  pace: { a4: 132, a5: 146, a6: 66, a3: 58, duck: 84, candle: 88, john: 118, book: 82, baker: 80, a1: 98 },
};
const PP_ALL = PP.blocks.reduce((a, b) => a + b.who.length, 0);   // 22 neighbors, John included
const PP_TOOLS = ['album', 'sousa', 'tomato', 'car'];

function strollResult(healed, touched) {
  const b = save.stroll; if (!b || healed > b.healed || (healed === b.healed && touched < b.touched)) save.stroll = { healed, touched };
  save.strollDone = true; const m = healed < PP_ALL ? 1 : touched > PP.gold ? 2 : 3; medalAward('stroll', m); return m;
}

// ---------- "A Stroll in the Park" falls apart ----------
function PosseTitle() {
  swLoad(); let t = 0, crack = false; const L = [...SL.title].map((c, i) => ({ c, vx: rand(-120, 120), vy: rand(-260, -60), r: rand(-3, 3), at: 1.5 + i * 0.03 }));
  const fl = [...Array(30)].map(() => ({ x: rand(0, W), y: rand(560, 700), c: Math.floor(rand(0, 5)), r: rand(10, 17), a: rand(1.6, 2.6) }));
  return {
    update(dt) { t += dt; swDecode(); if (t > 1.4 && !crack) { crack = true; swFx('sting'); buzz([60, 40, 200]); } if (t > 7) go(PosseHow()); },
    draw() {
      const k = swEase((t - 1.4) / 0.8), g = ctx.createLinearGradient(0, 0, 0, H); const mix = (a, b) => `rgb(${a.map((v, i) => Math.round(swMix(v, b[i], k))).join(',')})`;
      g.addColorStop(0, mix([190, 232, 226], [26, 8, 44])); g.addColorStop(1, mix([255, 226, 232], [96, 18, 52])); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (k > 0) { ctx.save(); ctx.globalAlpha = k * 0.5; ctx.translate(W / 2, 330); for (let i = 0; i < 18; i++) { ctx.rotate(Math.PI / 9); ctx.fillStyle = ['#ffd23f', '#d8412f', '#4f86d8', '#7ec850', '#b45ad0'][i % 5]; ctx.globalAlpha = k * (0.1 + 0.05 * Math.sin(t * 2 + i)); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -900); ctx.lineTo(90, -900); ctx.fill(); } ctx.restore(); }
      for (const f of fl) { const q = clamp((t - f.a) / 0.9, 0, 1); ctx.save(); ctx.filter = 'none'; swFlower(f.x, f.y + q * 10, f.r * (1 - q * 0.35), q > 0.5 ? 4 : f.c, true, q * 1.9 * (f.x > W / 2 ? 1 : -1)); ctx.restore(); }
      ctx.font = `104px ${SW_FONT}`; let x = W / 2 - ctx.measureText(SL.title).width / 2; for (const l of L) { const w = ctx.measureText(l.c).width, q = Math.max(0, t - l.at); if (q < 2.4) { ctx.save(); ctx.translate(x + w / 2 + l.vx * q, 230 + l.vy * q + 900 * q * q); ctx.rotate(l.r * q); swScript(l.c, 0, 0, 104, '#fff', '#d8618c', 0.15); ctx.restore(); ctx.font = `104px ${SW_FONT}`; } x += w; }
      if (t > 2.1) { SL.church.title.forEach((w, i) => { const q = t - 2.1 - i * 0.45; if (q < 0) return; const s = Math.max(1, 3.4 - q * 12), sh = q < 0.3 ? rand(-6, 6) : 0; ctx.save(); ctx.translate(W / 2 + sh, 230 + i * 170); ctx.scale(s, s); inText(w, 0, 0, 180, '#ffe27a', IN_RYE, 26); ctx.restore(); });
        const F = ['g3_t', 'a6_t', 'proctor_t', 'john_t', 'book_t', 'smith_t', 'duck_t', 'baker_t', 'g1_t']; F.forEach((n, i) => { const q = swEase((t - 3 - Math.abs(i - 4) * 0.12) / 0.9), xx = 70 + i * 143, f = xx > W / 2; swChar(n, xx, H + 250 - q * 190 + Math.sin(t * 3 + i) * 7, swTall(n) * 1.5, { flip: f, lean: Math.sin(t * 2 + i * 2) * 0.05 }); }); }
      if (t > 4) { ctx.globalAlpha = 0.6 + Math.sin(t * 5) * 0.4; bigText('Tap to go on', W / 2, 40, 28, '#fff'); ctx.globalAlpha = 1; }
    },
    tap() { if (t > 3.2) go(PosseHow()); },
  };
}

// ---------- how to play ----------
function PosseHow() {
  swLoad(); let t = 0; const b = { x: W / 2 - 210, y: 590, w: 420, h: 96 };
  return {
    update(dt) { t += dt; swDecode(); swMusic('chase', { vol: 0.35, fade: 0.8 }); },
    draw() {
      if (swReady('street1', 'street2')) swStreet({ x: 500 + t * 20, y: 60, z: 0.84 }); ctx.fillStyle = 'rgba(38,14,70,0.72)'; ctx.fillRect(0, 0, W, H);
      inText(SL.how.title, W / 2, 66, 50, '#ffe27a', IN_RYE, 10);
      const cw = 372, y = 125, h = 440; [0, 1, 2].forEach(i => {
        const x = 40 + i * 414; ctx.fillStyle = '#f4e4bc'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rrect(x, y, cw, h, 24); ctx.fill(); ctx.stroke(); ctx.save(); rrect(x + 14, y + 14, cw - 28, 280, 16); ctx.clip(); ctx.fillStyle = ['#8f86a8', '#a98fb8', '#86a8a0'][i]; ctx.fillRect(x, y, cw, 300);
        if (i === 0) { const q = (Math.sin(t * 1.4) + 1) / 2, hx = x + 90 + q * 190, hy = y + 240, jx = x + 90 + ((Math.sin(t * 1.4 - 0.5) + 1) / 2) * 190, fl = Math.cos(t * 1.4 - 0.5) < 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(hx, hy, 30, 11, 0, 0, 7); ctx.stroke(); swChar('jw', jx, y + 262, 200, { walk: t * 9, flip: fl }); ctx.fillStyle = '#f0c3a0'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hx + 6, hy + 26, 17, 0, 7); ctx.fill(); ctx.stroke(); }
        if (i === 1) { PP_TOOLS.forEach((n, j) => ppTool(n, x + 105 + (j % 2) * 165, y + 90 + Math.floor(j / 2) * 128 + Math.sin(t * 3 + j) * 5, 100)); }
        if (i === 2) { const q = (t * 0.6) % 2, a = q < 1; const s = q > 0.85 && q < 1.15 ? 0.2 : 1; swChar(a ? 'baker_t' : 'baker', x + cw / 2, y + 275 - (a ? 0 : Math.abs(Math.sin(t * 8)) * 16), 215, { sx: s, lean: a ? Math.sin(t * 3) * 0.05 : Math.sin(t * 8) * 0.07, ax: a ? 0.33 : 0.5 }); if (a) swHalo(x + cw / 2 - 5, y + 40, 1, t); else for (let j = 0; j < 4; j++) swHeart(x + 70 + j * 78, y + 70 + Math.sin(t * 5 + j) * 14, 14); }
        ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(x + 14, y + 14, cw - 28, 280, 16); ctx.stroke(); const fs = Math.round(26 * Math.min(UI, 1.12)); ctx.font = `bold ${fs}px Georgia, serif`; const ls = wrap(SL.how.rows[i], cw - 44); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ls.forEach((l, k) => ctx.fillText(l, x + cw / 2, y + 366 + (k - (ls.length - 1) / 2) * (fs + 7)));
      });
      button(b, SL.how.go);
    },
    tap(x, y) { if (t > 0.4 && inside(b, x, y)) { swFx('horn', 0.8); go(PosseChase()); } },
  };
}
function ppTool(n, x, y, s) {   // one of the healing tools, middle at (x, y)
  const m = SW_ART[n]; if (!m || !swHas(m.s)) return; const k = s / Math.max(m.w, m.h) * (n === 'car' || n === 'album' ? 1.25 : 1); ctx.drawImage(SW_IMG[m.s], m.body[0], m.body[1], m.w, m.h, x - m.w * k / 2, y - m.h * k / 2, m.w * k, m.h * k);
}
let ppGlowCv = null;   // soft light, drawn once and reused
function ppGlow(x, y, r, col, a = 1) {
  if (!ppGlowCv) { ppGlowCv = {}; } if (!ppGlowCv[col]) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); ppGlowCv[col] = c; }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(ppGlowCv[col], x - r, y - r * 0.5, r * 2, r); ctx.restore();
}

// ---------- the chase ----------
function PosseChase(startBlock = 0, o = {}) {   // o = the band version (see band.js): easier, and it ends in the Beretta
  swLoad(); swDecode();
  const P = o.pp || PP, ALL = P.blocks.reduce((a, b) => a + b.who.length, 0);
  const Z = 0.82, camY = 1008 - H / Z, VW = W / Z, TOP = 716, BOT = SW_ROAD.bot, starts = [0]; P.blocks.forEach((b, i) => starts.push(starts[i] + b.len)); const END = starts[3] + 900;
  let t = 0, bi = clamp(startBlock, 0, 2), camX = starts[bi] - 200, shake = 0, slow = 0, phase = 'run', phT = 0, touched = 0, touchedAll = 0, healed = new Set(), healedAtStart = new Set(), fails = 0, shotUsed = false, shotT = 0, bub = [], pops = [], toast = null, dusk = 1, playT = 0;
  const me = { x: starts[bi] + 160, y: 830, ph: 0, flip: false, moving: false, face: 1, inv: 1.5, stun: 0, slip: 0, slipV: 0, slowT: 0, noRun: 0, hidden: false, dance: 0 };
  let blockT = 0, leave = null; const green = o.pp ? wbGreen() : null;
  let posse = [], queue = [], spawnT = 1.2, tools = [], toolT = 1.5, bag = [], held = [], pud = [], shots = [], fx = null, happy = [], gate = 0, gateT = 0, talkT = 2, johnBack = 0;
  const bits = SwBits(), touches = new Map(); let steer = null, keys = {}; const flips = [];
  const block = () => P.blocks[Math.min(bi, 2)], inBlock = () => block().who.filter(n => healed.has(n)).length, need = () => o.pp && blockT > P.patience ? 0 : Math.max(0, block().need - inBlock()), CAR = starts[3] + 420;
  const say = (who, text, at) => { bub = bub.filter(b => b.at !== at); bub.push({ who, text, at, t: 1.1 + text.length * 0.045 }); if (bub.length > 3) bub.shift(); swSay(who, text); };
  const pop = (x, y, txt, col = '#ffe27a', size = 40) => pops.push({ x, y, txt, col, size, t: 1.2 });
  const slotBox = i => ({ x: W - 156 - i * 150, y: H - 156, w: 138, h: 138 });
  function startBlock_(i, fresh) {
    bi = i; blockT = 0; gate = 0; gateT = 0; queue = block().who.filter(n => !healed.has(n)); spawnT = fresh ? 1.4 : 0.6; tools = []; toolT = 0.6; pud = []; shots = [];
  }
  function spawn(n, x, y) { posse.push({ n, x, y, vx: 0, vy: 0, ph: rand(0, 6), flip: false, sp: (P.pace[n] || 104) * block().pace * (1 - Math.min(0.3, fails * 0.1)) * rand(0.94, 1.06), cd: rand(2.5, 5), dash: 0, warn: 0, push: 0, px: 0, py: 0, turn: 0 }); }
  function heal(p, why) {
    if (p.gone) return; p.gone = true; healed.add(p.n); const n = p.n; happy.push({ n, x: p.x, y: p.y, t: 0, hx: p.x + rand(-60, 60), hy: rand(652, 672), ph: rand(0, 6) }); swFx('heal', 0.7, rand(0.92, 1.12)); buzz(20); bits.burst(p.x, p.y - 120, 18, SW_CONF, 340); bits.burst(p.x, p.y - 150, 4, ['#ff5a8a'], 160, -60, 'heart');
    combo.n++; combo.t = 0.7; if (Math.random() < 0.5 || n === 'john') say(n, n === 'john' ? SL.johnBack[0] : pick(SL.healed), happy[happy.length - 1]);
    if (n === 'baker' && touched) { touched--; pop(p.x, p.y - 260, 'PIE! -1 hand', '#b8f07a'); } if (n === 'scot') { swFx('bagpipe', 0.8); scotT = 2.2; } if (n === 'john') johnBack = 0.01;
    if (n === 'proctor') me.noRun = 0;
  }
  const combo = { n: 0, t: 0 }; let scotT = 0;
  function useTool(i) {
    if (fx || phase !== 'run' || !held[i] || me.stun > 0) return; const n = held.splice(i, 1)[0]; fx = { n, t: 0, done: new Set(), left: 7, next: 0 }; toast = { t: 1.4, text: SL.tools[n] + '! ' + SL.toolHow[n] }; buzz(40); me.inv = Math.max(me.inv, 0.6);
    if (n === 'album') { swFx('faith', 1); fx.len = 3.4; } if (n === 'sousa') { swFx('sousa', 1); shake = 0.5; fx.len = 1.1; fx.dir = me.face; } if (n === 'tomato') { fx.len = 2.2; } if (n === 'car') { swFx('engine', 1); swFx('horn', 0.8, 1, 0.25); fx.len = 3.2; fx.x = Math.min(camX - 350, me.x - 700); fx.y = me.y; fx.dir = me.x > starts[bi + 1] - 900 && !gate ? -1 : 1; if (fx.dir < 0) fx.x = Math.max(camX + VW + 350, me.x + 700); fx.ride = false; }
  }
  function updateFx(dt) {
    fx.t += dt; const near = (p, r) => Math.hypot(p.x - me.x, (p.y - me.y) * 1.8) < r;
    if (fx.n === 'album') { me.dance = 0.2; const r = Math.min(380, fx.t * 420); for (const p of posse) if (near(p, r)) heal(p); if (Math.random() < dt * 9) bits.add({ x: me.x + rand(-260, 260), y: me.y - rand(40, 250), vy: -90, max: 1, r: rand(7, 12), kind: 'note', col: pick(SW_CONF) }); }
    if (fx.n === 'sousa') { const r = fx.t * 1000; for (const p of posse) { const dx = (p.x - me.x) * fx.dir; if (dx > -50 && dx < Math.min(760, r) && Math.abs(p.y - me.y) < 70 + dx * 0.42) heal(p); } }
    if (fx.n === 'tomato') { fx.next -= dt; if (fx.left > 0 && fx.next <= 0) { const c = posse.filter(p => !p.gone && !p.aim).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0]; fx.next = 0.2; fx.left--; if (c && Math.abs(c.x - me.x) < 1000) { c.aim = true; shots.push({ kind: 'tom', x: me.x, y: me.y - 150, sx: me.x, sy: me.y - 150, p: c, t: 0, len: 0.42 }); swFx('pop', 0.6, 0.7); } } }
    if (fx.n === 'car') {
      fx.x += fx.dir * 1050 * dt; if (!fx.ride && (fx.x - me.x) * fx.dir > -30) { fx.ride = true; me.hidden = true; } if (fx.ride && me.hidden) { me.x = clamp(fx.x, starts[bi] + 60, gate ? END : starts[bi + 1] - 140); me.inv = 1; if (Math.abs(fx.x - me.x) > 20 || fx.t > 2.1) { me.hidden = false; me.y = clamp(fx.y, TOP, BOT); } }
      for (const p of posse) if (Math.abs(p.x - fx.x) < 190 && Math.abs(p.y - fx.y) < 120) { heal(p); } if (Math.random() < 0.6) bits.add({ x: fx.x - fx.dir * 170, y: fx.y - 12, vx: -fx.dir * 80, vy: -30, max: 0.6, r: rand(8, 16), kind: 'dot', col: 'rgba(230,225,240,0.6)' });
    }
    if (fx.t > fx.len && !shots.some(s => s.kind === 'tom')) { me.hidden = false; for (const p of posse) p.aim = false; fx = null; }
  }
  function touchedBy(p) {
    if (me.inv > 0 || me.hidden || phase !== 'run' || (fx && (fx.n === 'album' || fx.n === 'car'))) return; me.inv = 2.3; me.stun = 0.45; shake = 0.5; buzz([60, 30, 60]);
    for (const q of posse) { const dx = q.x - me.x, dy = q.y - me.y, d = Math.hypot(dx, dy) || 1; if (d < 330) { q.push = 0.45; q.px = dx / d * 560; q.py = dy / d * 200; } }
    if (o.pp && touched + 1 >= P.touches) { touched = 0; me.inv = 3; pop(me.x, me.y - 300, 'They let go!', '#b8f07a'); return; }   // the easy version never ends early
    if (touched + 1 >= P.touches && !shotUsed) { shotUsed = true; shotT = 2.2; sfx('bang'); for (const q of posse) { q.push = 0.7; q.px *= 1.5; } touched = 1; pop(me.x, me.y - 300, 'They let go!', '#b8f07a'); return; }   // somebody out there is looking out for him
    touched++; touchedAll++; swFx('touch', 0.9); pop(me.x, me.y - 290, 'HANDS LAID!', '#ffb0c8', 46); if (touched < P.touches) say('jw', pick(SL.touched), me);
    if (touched >= P.touches) { phase = 'caught'; phT = 0; swMusicStop(0.3); swFx('amen', 1, 1, 0.3); me.inv = 99; }
  }
  function special(p, dt) {   // every family has its own way of being helpful
    const d = Math.hypot(p.x - me.x, p.y - me.y); p.cd -= dt; if (p.warn > 0) { p.warn -= dt; if (p.warn <= 0) { if (p.n === 'duck') { p.dash = 0.75; swFx('quack', 0.8); } if (p.n === 'smith') { shake = 0.4; swFx('clang', 0.8, 0.6); fx2.push({ x: p.x, y: p.y, t: 0 }); } } return; }
    if (p.cd > 0 || d > 900 || p.push > 0) return;
    if (p.n === 'candle') { p.cd = 2.4; pud.push({ k: 'wax', x: p.x, y: p.y + 4, t: 8 }); }
    else if (p.n === 'duck') { p.cd = 4.2; p.warn = 0.55; }
    else if (p.n === 'book') { p.cd = 3.4; shots.push({ kind: 'page', sx: p.x, sy: p.y - 110, x: p.x, y: p.y, tx: me.x + (me.moving ? me.face * 90 : 0), ty: me.y, t: 0, len: 0.95 }); if (Math.random() < 0.5) say('book', SL.special.book, p); }
    else if (p.n === 'baker') { p.cd = 3.6; pud.push({ k: 'pie', x: p.x + (me.x > p.x ? 70 : -70), y: clamp(p.y + rand(-20, 30), TOP, BOT), t: 9 }); }
    else if (p.n === 'smith') { p.cd = 4.6; p.warn = 0.6; }
    else if (p.n === 'proctor') { p.cd = 6.5; me.noRun = 1.6; swFx('pwhistle', 0.8); say('proctor', SL.special.proctor, p); }
    else p.cd = 9;
  }
  const fx2 = [];   // hammer rings
  function drive() { phase = 'leave'; phT = 0; me.hidden = true; swMusicStop(1.6); swFx('engine', 1); swFx('horn', 0.9, 1, 0.5); buzz(60); leave = { x: CAR, v: 0 }; say('boomer', WL.go, leave); }
  function win() { phase = 'florida'; phT = 0; swMusicStop(1.4); }
  function retry() {
    healed = new Set(healedAtStart); happy = happy.filter(h => healed.has(h.n)); fails++; touched = 0; posse = []; held = ['album']; fx = null; bub = []; pops = []; fx2.length = 0; phase = 'run'; phT = 0; Object.assign(me, { x: starts[bi] + 160, y: 830, inv: 2, stun: 0, slip: 0, slowT: 0, noRun: 0, hidden: false }); steer = null; johnBack = 0; camX = me.x - 300;
    const left = leftovers(); left.forEach((n, i) => spawn(n, me.x - 700 - i * 90, rand(TOP, BOT))); startBlock_(bi, true);
  }
  const leftovers = () => P.blocks.slice(0, bi).flatMap(b => b.who).filter(n => !healed.has(n));
  if (bi) { for (const b of P.blocks.slice(0, bi)) for (const n of b.who) healed.add(n); healedAtStart = new Set(healed); }
  startBlock_(bi, true);

  // Two fingers at once (one steers, one taps a tool), so this scene listens for itself.
  let self; const loc = e => toGame(e);
  const onDown = e => { if (scene !== self) { off(); return; } const p = loc(e); if (phase === 'run') { for (let i = 0; i < held.length; i++) { const b = slotBox(i); if (inside({ x: b.x - 8, y: b.y - 8, w: b.w + 16, h: b.h + 16 }, p.x, p.y)) { useTool(i); return; } } touches.set(e.pointerId, p); steer = e.pointerId; } };
  const onMove = e => { if (scene !== self) { off(); return; } if (touches.has(e.pointerId)) touches.set(e.pointerId, loc(e)); };
  const onUp = e => { touches.delete(e.pointerId); if (steer === e.pointerId) steer = touches.size ? [...touches.keys()].pop() : null; };
  const onKey = e => { if (scene !== self) { off(); return; } const dn = e.type === 'keydown'; keys[e.key] = dn; if (dn && (e.key === ' ' || e.key === '1')) useTool(0); if (dn && e.key === '2') useTool(1); };
  const evs = [['pointerdown', onDown], ['pointermove', onMove], ['pointerup', onUp], ['pointercancel', onUp]];
  function off() { for (const [n, f] of evs) window.removeEventListener(n, f); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); }
  const bRetry = { x: W / 2 - 220, y: 560, w: 440, h: 96 }, bQuit = { x: 18, y: 88, w: 110, h: 46 };

  self = {
    enter() { for (const [n, f] of evs) window.addEventListener(n, f); window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey); },
    update(real) {
      swDecode(); townMusicStop(); if (phase === 'run') swMusic('chase', { vol: 0.62, fade: 0.3 }); slow = Math.max(0, slow - real); const dt = shotT > 1.2 ? real * 0.15 : slow > 0 ? real * 0.35 : real;
      t += dt; phT += real; shotT = Math.max(0, shotT - real); shake = Math.max(0, shake - real); bits.update(dt); if (toast && (toast.t -= real) <= 0) toast = null; for (const b of bub) b.t -= dt; bub = bub.filter(b => b.t > 0 && !(b.at && b.at.gone && !b.at.hx)); for (const p of pops) { p.t -= real; p.y -= 45 * real; } pops = pops.filter(p => p.t > 0);
      if (combo.t > 0 && (combo.t -= dt) <= 0) { if (combo.n >= 3) { pop(me.x, me.y - 330, combo.n >= 6 ? 'HALLELUJAH! x' + combo.n : combo.n >= 4 ? 'AMEN! x' + combo.n : 'x' + combo.n + '!', '#ffe27a', 62); if (combo.n >= 5) swFx('amen', 0.7, 1.25); } combo.n = 0; }
      for (const h of happy) { h.t += dt; if (h.t > 0.6) { h.x += (h.hx - h.x) * Math.min(1, dt * 2.2); h.y += (h.hy - h.y) * Math.min(1, dt * 2.2); } }
      if (phase === 'caught') { if (phT > 0.6 && phT - real <= 0.6) buzz(120); return; }
      if (phase === 'leave') { leave.v += (phT > 1 ? 900 : 0) * real; leave.x += leave.v * real; if (leave.v > 50 && Math.random() < 0.7) bits.add({ x: leave.x - 170, y: me.y - 10, vx: -80, vy: -30, max: 0.7, r: rand(8, 18), kind: 'dot', col: 'rgba(230,225,240,0.6)' }); for (const p of posse) { p.ph += dt * 4; p.x += (leave.x > p.x ? 1 : -1) * 60 * dt; p.flip = leave.x < p.x; } if (green) green.update(dt, camX, VW); if (phT > 3.6) { off(); WB.healed = healed.size; go(BandDrive()); } return; }
      if (phase === 'florida') { me.x += 300 * dt; me.ph += 300 * dt / 32; me.moving = true; me.flip = false; camX += (me.x - 500 - camX) * Math.min(1, dt * 2); if (phT > 2.2) { off(); go(StrollFlorida(healed.size, touchedAll)); } return; }
      playT += dt; blockT += dt; if (green) green.update(dt, camX, VW); me.inv = Math.max(0, me.inv - dt); me.stun = Math.max(0, me.stun - dt); me.slip = Math.max(0, me.slip - dt); me.slowT = Math.max(0, me.slowT - dt); me.noRun = Math.max(0, me.noRun - dt); me.dance = Math.max(0, me.dance - dt);
      // John Wesley follows the finger (or the arrow keys)
      let dx = 0, dy = 0, v = 0; const f = steer !== null && touches.get(steer);
      if (f) { dx = camX + f.x / Z - me.x; dy = clamp(camY + f.y / Z, TOP, BOT) - me.y; const d = Math.hypot(dx, dy); if (d > 12) { v = Math.min(P.speed, d * 7); dx /= d; dy /= d; } }
      const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), ky = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0); if (kx || ky) { const d = Math.hypot(kx, ky); dx = kx / d; dy = ky / d; v = P.speed; }
      if (me.slowT > 0) v *= 0.42; if (me.noRun > 0) v *= 0.5; if (me.stun > 0 || me.hidden) v = 0; if (me.slip > 0) { dx = me.slipV; dy = 0; v = 420; }
      me.moving = v > 20; if (v) { me.x += dx * v * dt; me.y += dy * v * 0.85 * dt; me.ph += v * dt / 34; if (Math.abs(dx) > 0.15) { me.flip = dx < 0; me.face = dx < 0 ? -1 : 1; } }
      me.y = clamp(me.y, TOP, BOT); me.x = clamp(me.x, starts[bi] + 50 - (gate ? 0 : 0), gate || bi > 2 ? END + 400 : starts[bi + 1] - 120);
      const cx = clamp(me.x + me.face * 90 - VW / 2, starts[bi] - 160, gate ? END : starts[bi + 1] + 130 - VW); camX += (cx - camX) * Math.min(1, dt * 3.4);
      if (fx) updateFx(dt);
      // the neighbors
      spawnT -= dt; if (queue.length && spawnT <= 0 && posse.length < block().most) { const n = queue.shift(), L = me.x - starts[bi] > 1100 && Math.random() < 0.4; let x = L ? camX - 130 : Math.max(camX + VW + 120, me.x + 760); if (x > starts[bi + 1] - 80 && !gate) x = camX - 130; spawn(n, x, rand(TOP, BOT)); spawnT = n[0] === 'g' ? 0.9 : 1.7; }
      for (const p of posse) {
        const wob = Math.sin(t * 0.9 + p.ph) * 0.35, ddx = me.x - p.x, ddy = (me.y - p.y) * 1.25, d = Math.hypot(ddx, ddy) || 1; let ax = ddx / d, ay = ddy / d; [ax, ay] = [ax * Math.cos(wob) - ay * Math.sin(wob), ax * Math.sin(wob) + ay * Math.cos(wob)];
        for (const q of posse) if (q !== p) { const sx = p.x - q.x, sy = (p.y - q.y) * 1.8, s = Math.hypot(sx, sy) || 1; if (s < 100) { ax += sx / s * (1 - s / 100) * 1.5; ay += sy / s * (1 - s / 100) * 1.5; } }
        let sp = p.sp * (p.dash > 0 ? 4.4 : p.warn > 0 ? 0.1 : 1) * (me.stun > 0 || shotT > 0 ? 0.3 : 1); p.dash = Math.max(0, p.dash - dt); if (fx && fx.n === 'album' && d < 520) sp *= 0.8;
        const turn = Math.min(1, dt * (p.dash > 0 ? 0.6 : 2.3)); p.vx += (ax * sp - p.vx) * turn; p.vy += (ay * sp * 0.8 - p.vy) * turn; if (p.push > 0) { p.push -= dt; p.x += p.px * dt; p.y += p.py * dt; } else { p.x += p.vx * dt; p.y += p.vy * dt; }
        p.y = clamp(p.y, TOP - 20, BOT); if (!gate) p.x = Math.min(p.x, starts[bi + 1] - 60 + (p.push > 0 ? 200 : 900)); p.ph += Math.hypot(p.vx, p.vy) * dt / 20; if (Math.abs(p.vx) > 12) p.flip = p.vx < 0;
        if (p.x < camX - 330) p.x = camX - 210; if (p.x > camX + VW + 330) p.x = camX + VW + 210;   // nobody gets left behind
        if (!p.gone && !me.hidden) { const ex = p.x + (p.flip ? -34 : 34) * (p.n === 'a6' ? 1.6 : 1); if (Math.abs(ex - me.x) < 58 && Math.abs(p.y - me.y) < 34) touchedBy(p); }
        if (!p.gone) special(p, dt); if (phase !== 'run') return;
      }
      posse = posse.filter(p => !p.gone); talkT -= dt; if (talkT <= 0 && posse.length) { talkT = rand(2.4, 4.4); const p = pick(posse.filter(p => p.x > camX && p.x < camX + VW)); if (p && !bub.some(b => b.at === p)) say(p.n, pick(SL.posse), p); }
      if (scotT > 0) { scotT -= dt; if (scotT <= 0) { const h = happy.find(h => h.n === 'scot'), q = posse.filter(p => p.n !== 'john').sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; if (q) heal(q); } }
      // wax, pies, pages, hammer rings
      for (const q of pud) { q.t -= dt; if (!me.hidden && Math.hypot(q.x - me.x, (q.y - me.y) * 2) < 52 && me.slip <= 0) { if (q.k === 'wax') me.slowT = 0.25; else if (me.moving && !q.hit) { q.hit = true; q.t = 0.3; me.slip = 0.75; me.slipV = me.face; swFx('splat', 0.9); pop(me.x, me.y - 270, 'WHOOPS!', '#ffcf8a'); buzz(50); } } } pud = pud.filter(q => q.t > 0);
      for (const s of shots) { s.t += dt; const k = Math.min(1, s.t / s.len); if (s.kind === 'tom') { s.x = swMix(s.sx, s.p.x, k); s.y = swMix(s.sy, s.p.y - 130, k) - Math.sin(k * Math.PI) * 130; if (k >= 1) { s.dead = true; swFx('splat', 0.8, rand(0.9, 1.2)); bits.burst(s.p.x, s.p.y - 130, 12, ['#d8281e', '#ff5a3a', '#7ac04a'], 300, 700, 'dot'); heal(s.p); } } else { s.x = swMix(s.sx, s.tx, k); s.y = swMix(s.sy, s.ty, k) - Math.sin(k * Math.PI) * 190; if (k >= 1) { s.dead = true; if (!me.hidden && Math.hypot(s.tx - me.x, (s.ty - me.y) * 1.8) < 64 && me.inv <= 0) { me.slowT = 1.3; pop(me.x, me.y - 270, 'A pamphlet!', '#fff'); swFx('pop', 0.8, 0.5); } } } } shots = shots.filter(s => !s.dead);
      for (const r of fx2) { r.t += dt; const R = r.t * 520; if (!r.hit && R < 330 && !me.hidden && me.inv <= 0 && Math.abs(Math.hypot(r.x - me.x, (r.y - me.y) * 2) - R) < 26) { r.hit = true; me.stun = 0.55; shake = 0.3; pop(me.x, me.y - 270, 'WOBBLE!', '#ffcf8a'); } } while (fx2.length && fx2[0].t > 0.65) fx2.shift();
      // healing tools turn up somewhere away from him
      if (tools.length < 2 && held.length + tools.length < 3) { toolT -= dt; if (toolT <= 0 && (posse.length || queue.length)) { toolT = P.toolEvery; if (!bag.length) bag = PP_TOOLS.slice().sort(() => Math.random() - 0.5); let x = 0, y = 0; for (let i = 0; i < 20; i++) { x = clamp(me.x + rand(-700, 900), starts[bi] + 160, (gate ? END - 700 : starts[bi + 1]) - 200); y = rand(TOP + 20, BOT - 10); if (Math.abs(x - me.x) > 330) break; } tools.push({ n: bag.pop(), x, y, t: 0 }); } }
      for (const q of tools) { q.t += dt; if (held.length < P.hold && !me.hidden && Math.hypot(q.x - me.x, (q.y - me.y) * 1.5) < 72) { q.got = true; held.push(q.n); swFx('pop', 1, 1.3); swFx('heal', 0.35, 1.5); buzz(25); toast = { t: 1.8, text: SL.tools[q.n] + '! Tap its button to use it' }; } } tools = tools.filter(q => !q.got);
      // the road opens
      if (!gate && need() === 0 && bi <= 2) { gate = 0.01; bub = []; swFx('heal', 1, 0.8); swFx('horn', 0.6); shake = 0.4; pop(me.x, me.y - 380, SL.open, '#b8f07a', 54); bits.burst(starts[bi + 1], 820, 50, SW_CONF.concat(['#c89456', '#fff']), 640, 900); }
      if (gate) { gateT += dt; if (bi < 2 && me.x > starts[bi + 1] + 60) { for (const n of queue) spawn(n, camX - 150 - rand(0, 300), rand(TOP, BOT)); healedAtStart = new Set(healed); startBlock_(bi + 1); touched = Math.max(0, touched - 1); } if (bi === 2 && !o.pp && me.x > END - 60) win(); if (bi === 2 && o.pp && me.x > CAR - 60) { drive(); return; } }
      if (johnBack > 0) { const a = johnBack; johnBack += dt; const jh = happy.find(h => h.n === 'john'); if (a < 2.6 && johnBack >= 2.6) say('jw', SL.johnBack[1], me); if (a < 4.4 && johnBack >= 4.4 && jh) say('john', SL.johnBack[2], jh); }
    },
    draw() {
      if (!swReady('street1', 'street2', 'pals', 'folks', 'posse', 'florida')) { ctx.fillStyle = '#2a1044'; ctx.fillRect(0, 0, W, H); swScript('Here they come...', W / 2, H / 2, 60, '#ffe27a', null); return; }
      const sun = clamp((camX + VW * 0.5 - starts[3]) / 900, 0, 1); ctx.save(); if (shake > 0) ctx.translate(rand(-16, 16) * shake, rand(-16, 16) * shake);
      swStreet({ x: camX, y: camY, z: Z }, -1536); const warm = healed.size / ALL * 0.2; ctx.fillStyle = `rgba(40,14,84,${(0.56 - warm) * (1 - sun)})`; ctx.fillRect(0, 0, W, H);
      if (sun > 0) { const g = ctx.createLinearGradient(W, 0, 0, 0); g.addColorStop(0, `rgba(255,170,120,${0.7 * sun})`); g.addColorStop(1, 'rgba(255,190,150,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      ctx.save(); ctx.scale(Z, Z); ctx.translate(-camX, -camY); const vis = (x, m = 320) => x > camX - m && x < camX + VW + m;
      for (const h of happy) if (vis(h.x)) ppGlow(h.x, h.y, 210, 'rgba(255,214,120,0.75)', 0.7); for (const q of tools) ppGlow(q.x, q.y, 130 + Math.sin(t * 5) * 14, 'rgba(255,240,150,1)', 0.9); ppGlow(me.x, me.y, 240, 'rgba(255,220,200,0.6)', 0.55);
      for (const q of pud) { const a = Math.min(1, q.t); ctx.globalAlpha = a; if (q.k === 'wax') { ctx.fillStyle = '#f3e6c4'; ctx.strokeStyle = '#b59b62'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(q.x, q.y, 50, 17, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.ellipse(q.x - 14, q.y - 4, 16, 4, 0, 0, 7); ctx.fill(); } else { ctx.save(); ctx.translate(q.x, q.y - 8); swPie(1.15, t); ctx.restore(); } ctx.globalAlpha = 1; }
      for (const r of fx2) { ctx.strokeStyle = `rgba(255,220,150,${1 - r.t / 0.65})`; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.t * 520, r.t * 260, 0, 0, 7); ctx.stroke(); }
      if (fx && fx.n === 'album') { const r = Math.min(380, fx.t * 420), a = Math.min(1, (fx.len - fx.t) * 2); ctx.save(); ctx.globalAlpha = a * 0.62; for (let i = 0; i < 16; i++) { ctx.fillStyle = SW_CONF[(i + Math.floor(fx.t * 6)) % 6]; ctx.beginPath(); ctx.moveTo(me.x, me.y); ctx.ellipse(me.x, me.y, r, r * 0.42, 0, i * Math.PI / 8, (i + 1) * Math.PI / 8); ctx.fill(); } ctx.globalAlpha = a; ctx.restore(); }
      const list = [];
      // the potluck across the road
      P.blocks.forEach((b, i) => { const x = starts[i + 1]; if (!vis(x, 500) || (i < bi) || (i === bi && gate && gateT > 1.4)) return; const f = i === bi && gate ? gateT : 0; for (let q = 0; q < 4; q++) list.push([706 + q * 82, () => ppTable(x + (q % 2) * 26, 706 + q * 82, q, f, t)]); list.push([970, () => { if (!f) ppGateSign(x - 26, 700, t); }]); });
      if (green && vis(green.x)) list.push([green.y, () => green.draw(t)]);
      if (o.pp && vis(CAR, 500)) { const cx = leave ? leave.x : CAR; list.push([870, () => { swShadow(cx, 868, 175, 0.35); ppTool('car', cx, 812 + (leave ? Math.sin(t * 40) * 2 : 0), 300); if (!leave && gate) { const b = Math.sin(t * 6) * 10; ctx.fillStyle = '#b8f07a'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, 700 + b); ctx.lineTo(cx - 34, 655 + b); ctx.lineTo(cx + 34, 655 + b); ctx.closePath(); ctx.fill(); ctx.stroke(); } }]); if (!leave) ['boomer', 'tammy', 'bru', 'chip'].forEach((n, i) => { const fx_ = CAR + [-215, 200, 270, 335][i], fy = 800 + (i % 2) * 60; list.push([fy, () => { swShadow(fx_, fy, 50); swChar(n, fx_, fy, swTall(n) * swDepth(fy), { flip: true, lean: Math.sin(t * 7 + i) * 0.06 }); }]); }); }
      if (!o.pp && vis(END, 700)) list.push([690, () => ppFloridaSign(END - 40, 700, t)]);
      for (const h of happy) if (vis(h.x)) list.push([h.y, () => { const k = swDepth(h.y), q = clamp(h.t / 0.5, 0, 1), b = Math.abs(Math.sin(t * 7.2 + h.ph)); swShadow(h.x, h.y, 50 * k); swChar(q < 0.5 ? h.n + '_t' : h.n, h.x, h.y - (q < 1 ? Math.sin(q * 3.14) * 90 : b * 20), swTall(h.n) * k, { sx: Math.max(0.1, Math.abs(1 - 2 * q)), lean: Math.sin(t * 7.2 + h.ph) * 0.09, sq: q >= 1 ? (0.5 - b) * 0.16 : 0, flip: q >= 1 && Math.floor(t * 1.15 + h.ph) % 2 === 0 }); }]);
      for (const p of posse) if (vis(p.x)) list.push([p.y, () => { const k = swDepth(p.y), h = swTall(p.n) * k; swShadow(p.x, p.y, 54 * k, 0.4); swChar(p.n + '_t', p.x + (p.warn > 0 ? Math.sin(t * 60) * 4 : 0), p.y, h, { walk: p.n === 'a1' ? null : p.ph, flip: p.flip, stride: 0.3, sway: 0.05, lean: Math.sin(t * 2.2 + p.ph * 0.2) * 0.04 + (p.dash > 0 ? (p.flip ? -0.22 : 0.22) : 0), ax: p.n === 'a1' ? 0.4 : 0.5, sq: p.warn > 0 ? 0.35 : 0 }); swHalo(p.x, p.y - h - 22, k, t + p.x * 0.01); if (p.warn > 0) bigText('!', p.x, p.y - h - 66, 60, '#ff5a3a'); }]);
      for (const q of tools) if (vis(q.x)) list.push([q.y, () => { swShadow(q.x, q.y, 40); ppTool(q.n, q.x, q.y - 62 + Math.sin(t * 4 + q.x) * 8, 112 * swPop(q.t * 2.5)); if (Math.sin(t * 5 + q.x) > 0.3) inSparkle(q.x + 48, q.y - 104, 9); }]);
      if (!me.hidden) list.push([me.y + 1, () => { const k = swDepth(me.y), h = swTall('jw') * k; if (me.inv > 0 && me.stun <= 0 && phase === 'run' && Math.sin(t * 30) > 0.4 && !fx) ctx.globalAlpha = 0.45; swShadow(me.x, me.y, 56 * k, 0.4); const dn = me.dance > 0, lean = me.slip > 0 ? me.slipV * -0.5 + Math.sin(t * 20) * 0.1 : me.stun > 0 ? Math.sin(t * 40) * 0.09 : dn ? Math.sin(t * 9) * 0.13 : 0; swChar('jw', me.x, me.y - (dn ? Math.abs(Math.sin(t * 9)) * 26 : 0), h, { walk: me.moving || dn ? (dn ? t * 11 : me.ph) : null, flip: dn ? Math.floor(t * 2.2) % 2 === 0 : me.flip, stride: 0.34, lean }); ctx.globalAlpha = 1;
        if (me.noRun > 0) { ctx.save(); ctx.translate(me.x, me.y - h - 40); ctx.fillStyle = '#d8281e'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; rrect(-86, -22, 172, 42, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = 'bold 24px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NO RUNNING', 0, 0); ctx.restore(); }
        if (fx && fx.n === 'sousa') { ctx.save(); ctx.translate(me.x + fx.dir * 20, me.y - 170 * k); ctx.scale(fx.dir, 1); const s = 1 + Math.sin(fx.t * 40) * 0.05; ctx.scale(s, s); ppTool('sousa', 0, 0, 210); ctx.restore(); }
        if (fx && fx.n === 'tomato') ppTool('tomato', me.x + me.face * 40, me.y - 170 * k, 110); if (fx && fx.n === 'album') { ctx.save(); ctx.translate(me.x, me.y - h - 90 + Math.sin(t * 6) * 8); ctx.rotate(Math.sin(t * 5) * 0.16); ppTool('album', 0, 0, 150); ctx.restore(); } }]);
      if (fx && fx.n === 'car' && vis(fx.x, 500)) list.push([fx.y + 2, () => { swShadow(fx.x, fx.y + 4, 230, 0.4); ctx.save(); ctx.translate(fx.x, fx.y - 74 + Math.sin(t * 40) * 2); ctx.scale(fx.dir, 1); const m = SW_ART.car, k = 470 / m.w; ctx.save(); ctx.beginPath(); ctx.rect(-60, -260, 150, 235); ctx.clip(); swChar('boomer', 48, 150, 300, {}); if (fx.ride) swChar('jw', -22, 150, 290, {}); ctx.restore(); ctx.drawImage(SW_IMG.florida, m.body[0], m.body[1], m.w, m.h, -235, 78 - m.h * k, m.w * k, m.h * k); ctx.restore(); }]);
      list.sort((a, b) => a[0] - b[0]); for (const l of list) l[1]();
      if (fx && fx.n === 'sousa') for (let i = 0; i < 5; i++) { const r = fx.t * 1000 - i * 110; if (r < 40 || r > 760) continue; ctx.strokeStyle = `rgba(255,226,122,${1 - r / 780})`; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(me.x, me.y - 90, r, r * 0.5, 0, fx.dir > 0 ? -0.62 : Math.PI - 0.62, fx.dir > 0 ? 0.62 : Math.PI + 0.62); ctx.stroke(); }
      for (const s of shots) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.t * 9); ctx.strokeStyle = INK; ctx.lineWidth = 3; if (s.kind === 'tom') { ctx.fillStyle = '#e03a24'; ctx.beginPath(); ctx.arc(0, 0, 19, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5a9a3a'; for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(i * 1.256); ctx.beginPath(); ctx.ellipse(0, -12, 3, 9, 0, 0, 7); ctx.fill(); ctx.restore(); } } else { ctx.fillStyle = '#fbf3da'; ctx.fillRect(-22, -15, 44, 30); ctx.strokeRect(-22, -15, 44, 30); ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, 15); ctx.moveTo(-16, -6); ctx.lineTo(-5, -6); ctx.moveTo(-16, 2); ctx.lineTo(-5, 2); ctx.moveTo(5, -6); ctx.lineTo(16, -6); ctx.stroke(); } ctx.restore(); if (s.kind === 'page') { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(s.tx, s.ty, 40 * (1.4 - s.t / s.len * 0.5), 14, 0, 0, 7); ctx.stroke(); } }
      bits.draw(); const f = steer !== null && touches.get(steer); if (f && phase === 'run') { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(camX + f.x / Z, clamp(camY + f.y / Z, TOP, BOT), 30 + Math.sin(t * 9) * 4, 11, 0, 0, 7); ctx.stroke(); }
      ctx.restore();
      if (sun < 1) { const g = ctx.createRadialGradient(W / 2, H * 0.62, 330, W / 2, H * 0.62, 820); g.addColorStop(0, 'rgba(20,0,46,0)'); g.addColorStop(1, `rgba(20,0,46,${0.66 * (1 - sun)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      const said = []; for (const b of bub.slice().sort((p, q) => (q.at === me) - (p.at === me))) { if (!b.at) continue; const o = b.at, nm = o.n || 'jw', h = swTall(nm) * swDepth(o.y || 700), x = (o.x - camX) * Z, y = ((o.y || 700) - h - 30 - camY) * Z; if (x < -40 || x > W + 40 || said.some((p) => Math.abs(p[0] - x) < 330 && Math.abs(p[1] - y) < 130)) continue; said.push([x, y]); bubble(b.text, clamp(x, 120, W - 120), clamp(y, 160, 560), 300); }
      for (const p of pops) { ctx.globalAlpha = Math.min(1, p.t * 2.5); bigText(p.txt, clamp((p.x - camX) * Z, 220, W - 220), clamp((p.y - camY) * Z, 130, 600), p.size, p.col); ctx.globalAlpha = 1; }
      ctx.restore(); this.hud(sun);
      if (shotT > 0) savageFlash(shotT * 0.8);
      if (phase === 'caught') ppCaught(phT, bRetry);
      if (phase === 'florida') { ctx.fillStyle = `rgba(255,214,178,${swEase((phT - 0.8) / 1.3)})`; ctx.fillRect(0, 0, W, H); }
      if (phase === 'leave' && phT > 2.7) { ctx.fillStyle = `rgba(255,214,178,${swEase((phT - 2.7) / 0.9)})`; ctx.fillRect(0, 0, W, H); } if (o.pp && phase === 'run') swSkip();
      if (t < 0.5) { ctx.fillStyle = `rgba(30,8,50,${1 - t * 2})`; ctx.fillRect(0, 0, W, H); }
    },
    hud(sun) {
      if (phase !== 'run') return; const u = Math.min(UI, 1.2);
      // laid-on hands: three of these and he's saved
      ctx.fillStyle = 'rgba(30,10,50,0.62)'; rrect(18, 16, 216, 62, 31); ctx.fill(); for (let i = 0; i < P.touches; i++) ppHand(58 + i * 66, 47, 22, i < touched, t);
      const w = 420 * u, x = W / 2 - w / 2; ctx.fillStyle = 'rgba(30,10,50,0.62)'; rrect(x, 16, w, 62, 31); ctx.fill(); swHeart(x + 36, 47, 16); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `bold ${Math.round(30 * u)}px Georgia, serif`; ctx.fillText(healed.size + ' of ' + ALL, x + 64, 48);
      const bw = w - 64 - 175 * u, bx = x + 60 + 150 * u; ctx.fillStyle = 'rgba(255,255,255,0.25)'; rrect(bx, 38, bw, 18, 9); ctx.fill(); ctx.fillStyle = '#ff5a8a'; if (healed.size) { rrect(bx, 38, Math.max(18, bw * healed.size / ALL), 18, 9); ctx.fill(); }
      const msg = toast ? toast.text : gate ? SL.open + '  ▶' : SL.need(need()); swScript(msg, W / 2, 110, 32 * u, toast ? '#ffe27a' : gate ? '#b8f07a' : '#fff', '#2a0e44', 0.24);
      if (gate) { ctx.save(); ctx.translate(W - 70 + Math.sin(t * 7) * 12, 330); ctx.fillStyle = '#b8f07a'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-34, -18); ctx.lineTo(4, -18); ctx.lineTo(4, -42); ctx.lineTo(48, 0); ctx.lineTo(4, 42); ctx.lineTo(4, 18); ctx.lineTo(-34, 18); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
      for (let i = 0; i < P.hold; i++) { const b = slotBox(i), n = held[i], p = n ? 1 + Math.sin(t * 6 + i) * 0.03 : 1; ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h / 2); ctx.scale(p, p); ctx.fillStyle = n ? '#ffe27a' : 'rgba(30,10,50,0.45)'; ctx.strokeStyle = n ? INK : 'rgba(255,255,255,0.4)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 66, 0, 7); ctx.fill(); ctx.stroke(); if (n) { ppTool(n, 0, -6, 88); ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.strokeText('USE', 0, 48); ctx.fillStyle = '#b0206a'; ctx.fillText('USE', 0, 48); } ctx.restore(); }
      for (const q of tools) { const x = (q.x - camX) * Z; if (x > 40 && x < W - 40) continue; const L = x <= 40; ctx.save(); ctx.translate(L ? 52 : W - 52, clamp((q.y - 60 - camY) * Z, 160, 540)); ctx.fillStyle = '#ffe27a'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(L ? -48 : 48, 0); ctx.lineTo(L ? -34 : 34, -11); ctx.lineTo(L ? -34 : 34, 11); ctx.closePath(); ctx.fillStyle = '#ffe27a'; ctx.fill(); ctx.stroke(); ppTool(q.n, 0, 0, 46); ctx.restore(); }
      if (playT < 7 && bi === 0) { ctx.globalAlpha = Math.min(1, 7 - playT); bigText('Hold your finger where he should run', W / 2, 660, 34, '#fff'); ctx.globalAlpha = 1; }
      ctx.fillStyle = 'rgba(30,10,50,0.5)'; rrect(bQuit.x, bQuit.y, bQuit.w, bQuit.h, 23); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = 'bold 22px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Quit', bQuit.x + bQuit.w / 2, bQuit.y + bQuit.h / 2);
    },
    tap(x, y) { if (o.pp && phase === 'run' && swSkipHit(x, y)) { off(); WB.healed = healed.size; go(BandDrive()); return; } if (o.pp && phase === 'run' && inside(bQuit, x, y)) { off(); swMusicStop(); go(BandMenu()); return; } if (phase === 'caught' && phT > 1.6 && inside(bRetry, x, y)) { swFx('pop'); retry(); } else if (phase === 'run' && inside(bQuit, x, y)) { off(); swMusicStop(); go(StrollMenu()); } },
    move() {},   // steering is handled above; this tells the game not to treat drags as swipes
    debug: () => ({ x: me.x, y: me.y, bi, phase, touched, healed: healed.size, posse: posse.map(p => ({ n: p.n, x: p.x, y: p.y, dash: p.dash })), tools: tools.map(q => ({ ...q })), held: held.slice(), gate, fx: fx && fx.n, fails, playT, me, camX, need: need(), end: END, pud }),
    steerTo(wx, wy) { touches.set('bot', { x: (wx - camX) * Z, y: (wy - camY) * Z }); steer = 'bot'; }, use: i => useTool(i), give: n => held.push(n), cheat: n => { for (const p of posse.slice()) heal(p); },
  };
  return self;
}
function ppHand(x, y, r, on, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(r / 22, r / 22); ctx.fillStyle = on ? '#ffd9a8' : 'rgba(255,255,255,0.16)'; ctx.strokeStyle = on ? INK : 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; if (on) ctx.rotate(Math.sin(t * 5) * 0.12);
  ctx.beginPath(); ctx.moveTo(-11, 20); ctx.lineTo(-12, 3); ctx.lineTo(-22, -6); ctx.quadraticCurveTo(-22, -13, -15, -9); ctx.lineTo(-9, -4); ctx.lineTo(-10, -17); ctx.quadraticCurveTo(-7, -23, -4, -17); ctx.lineTo(-3, -6); ctx.lineTo(-2, -20); ctx.quadraticCurveTo(1, -26, 4, -20); ctx.lineTo(4, -6); ctx.lineTo(7, -17); ctx.quadraticCurveTo(11, -22, 13, -15); ctx.lineTo(11, -3); ctx.lineTo(15, -10); ctx.quadraticCurveTo(20, -13, 20, -7); ctx.lineTo(13, 8); ctx.lineTo(11, 20); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
function ppTable(x, y, q, f, t) {   // a folding table with a casserole on it. f = seconds since the road opened
  if (f) { const s = q % 2 ? 1 : -1; x += f * 260 * s; y += -f * 720 + 900 * f * f; }
  ctx.save(); ctx.translate(x, y); ctx.rotate(f * 4 * (q % 2 ? 1 : -1)); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillStyle = '#8b8f98'; for (const k of [-58, 50]) { ctx.fillRect(k, -56, 8, 58); ctx.strokeRect(k, -56, 8, 58); }
  ctx.fillStyle = q % 2 ? '#e8e2d2' : '#e5c7cf'; rrect(-76, -72, 152, 20, 5); ctx.fill(); ctx.stroke(); ctx.fillStyle = q % 2 ? '#d96a5a' : '#6aa0b8'; for (let i = 0; i < 6; i++) ctx.fillRect(-72 + i * 25, -52, 13, 14);
  if (q % 3 === 0) { ctx.save(); ctx.translate(-18, -86); swPie(0.9, t); ctx.restore(); } else { ctx.fillStyle = '#4f7fa8'; rrect(-44, -96, 74, 24, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8b063'; ctx.beginPath(); ctx.ellipse(-7, -96, 33, 9, 0, Math.PI, 0); ctx.fill(); ctx.stroke(); } ctx.restore();
}
function ppGateSign(x, y, t) { ctx.save(); ctx.translate(x, y - 60); ctx.rotate(Math.sin(t * 1.6) * 0.02); ctx.fillStyle = '#7a5230'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(-7, -60, 14, 130); ctx.strokeRect(-7, -60, 14, 130); ctx.fillStyle = '#fff3d0'; rrect(-128, -170, 256, 116, 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c0212e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 30px Georgia'; ctx.fillText(SL.gate[0], 0, -138); ctx.fillStyle = '#4a2a6a'; ctx.font = `44px ${SW_FONT}`; ctx.fillText(SL.gate[1], 0, -90); ctx.restore(); }
function ppFloridaSign(x, y, t) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillStyle = '#e9e4d6'; for (const k of [-190, 176]) { ctx.fillRect(k, -170, 16, 172); ctx.strokeRect(k, -170, 16, 172); } const g = ctx.createLinearGradient(0, -400, 0, -150); g.addColorStop(0, '#4fc3c8'); g.addColorStop(0.55, '#ffb07a'); g.addColorStop(1, '#ff7a9a'); ctx.fillStyle = g; rrect(-250, -400, 500, 250, 26); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(0, -270, 74, 0, 7); ctx.fill(); ctx.stroke(); ctx.save(); for (let i = 0; i < 12; i++) { ctx.save(); ctx.translate(0, -270); ctx.rotate(i * Math.PI / 6 + t * 0.4); ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.moveTo(-9, -84); ctx.lineTo(9, -84); ctx.lineTo(0, -108); ctx.fill(); ctx.restore(); } ctx.restore(); swScript(SL.sign[0], 0, -330, 44, '#fff', '#2a4a7a', 0.2); swScript(SL.sign[1], 0, -236, 104, '#fff', '#d8418a', 0.18); ctx.restore();
}
function ppCaught(k, b) {
  ctx.fillStyle = `rgba(24,6,44,${Math.min(0.84, k)})`; ctx.fillRect(0, 0, W, H); if (k < 0.5) return; const q = k - 0.5; ctx.save(); ctx.translate(W / 2, 300); for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); ctx.fillStyle = ['rgba(255,226,122,0.12)', 'rgba(216,97,140,0.12)'][i % 2]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -900); ctx.lineTo(70, -900); ctx.fill(); } ctx.restore();
  // stuck in a pew between John and Mrs. Green
  const y = 545; ctx.save(); swChar('john_t', 390, y + 70, 380, {}); swChar('g1_t', 900, y + 70, 340, { flip: true }); swChar('jw', W / 2, y + 90, 380, { lean: Math.sin(k * 1.4) * 0.02 }); swHalo(W / 2, y - 320, 1.2, k); ctx.fillStyle = '#7a4a26'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rrect(130, y - 110, W - 260, 300, 16); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#935c33'; rrect(110, y - 134, W - 220, 42, 14); ctx.fill(); ctx.stroke(); ctx.restore();
  const s = swPop(q * 2.4); ctx.save(); ctx.translate(W / 2, 92); ctx.scale(s, s); inText(SL.caught[0], 0, 0, 74, '#ffe27a', IN_RYE, 12); ctx.restore(); if (q > 0.7) bigText(SL.caught[1], W / 2, 168, 38, '#fff'); if (q > 1.5) bigText(SL.caught[2], W / 2, 494, 32, '#ffb0c8'); if (k > 1.6) button(b, SL.again);
}

// ---------- Florida ----------
const SW_CREW = { gator: [150, 640, 215], tough: [372, 690, 222], python: [1130, 640, 190], mouse: [530, 610, 236], drifter: [905, 600, 250], grandma: [1010, 700, 244], retiree: [752, 706, 236] };
function StrollFlorida(healed = PP_ALL, touched = 0) {
  swLoad(); swDecode(); let t = 0, i = -1, lineT = 1.6, home = -1, chant = 0, medal = 0; const seen = {}, chants = []; const bits = SwBits(), L = SL.florida, me = { x: -80, y: 672 };
  medal = strollResult(healed, touched);
  const next = () => { i++; if (i < L.length) { const [who, text] = L[i]; seen[who] = t; lineT = 1.5 + text.length * 0.045; swSay(who, text); swFx('pop', 0.5, 0.9 + i * 0.06); } else if (i === L.length) { lineT = 2.6; swSay('jw', SL.where); } else { home = 0; lineT = 99; } };
  const wake = () => { swMusicStop(1.2); go(StrollWake(healed, touched)); };
  return {
    update(dt) {
      t += dt; swDecode(); townMusicStop(); bits.update(dt); swMusic(home > 9 ? 'florida' : 'florida', { vol: 0.62, fade: 1 }); me.x += (640 - me.x) * Math.min(1, dt * 1.6);
      if (home < 0) { if ((lineT -= dt) <= 0) next(); }
      else {
        const was = home; home += dt; const beat = [0.3, 2.3, 3.8, 5.0, 6.0, 6.9, 7.7, 8.4, 9.1, 9.8, 10.5, 11.3, 12.2];
        beat.forEach((b, k) => { if (was < b && home >= b) { const who = k < 7 ? L[k][0] : pick(L)[0], c = SW_CREW[who]; if (k === 0) for (const [w] of L) swSay(w, SL.home); else swSay(who, SL.home); const q = k < 7 ? [c[0], c[1] - c[2] - 6] : [[330, 210], [930, 290], [400, 420], [900, 520], [640, 330], [640, 330]][k - 7]; chants.push({ who, x: q[0], y: q[1], t: 0, s: k < 7 ? 1 : k > 10 ? 1.7 : 1.25 }); if (k < 8) bits.burst(c[0], c[1] - c[2] * 0.7, 5, ['#ff5a8a'], 150, -80, 'heart'); } });
        for (const c of chants) c.t += dt; if (was < 7 && home >= 7) swDuck(0.35, 1.6); if (home > 14.6) wake();
      }
    },
    draw() {
      const old = home > 0 ? swEase((home - 5.5) / 6) : 0;   // back to the old west, a little at a time
      const wob = old * (1 - old) * 4; ctx.fillStyle = '#ffd9b8'; ctx.fillRect(0, 0, W, H); if (swReady('beach')) ctx.drawImage(SW_IMG.beach, 0, 0, W, H);
      if (old > 0) { const tw = INTRO_IMG.town, z = 0.98 + t * 0.002; if (tw.complete && tw.naturalWidth) for (let s = 0; s < 30; s++) { const y = s * 24, o = Math.sin(t * 2.4 + s * 0.4) * 26 * wob; ctx.globalAlpha = clamp(old * 1.5 - 0.25 + Math.sin(s * 0.5 + t) * 0.1, 0, 1); ctx.drawImage(tw, 1650, 215 + y * 0.98, 1254, 24, -14 + o, y, W + 28, 24.6); } ctx.globalAlpha = 1; }
      const cast = Object.entries(SW_CREW).map(([n, [x, y, h]]) => [y, () => { const s = home >= 0 ? t : seen[n] === undefined ? -1 : t - seen[n], up = seen[n] === undefined ? 0 : Math.min(1, (t - seen[n]) * 3), talk = home < 0 && i < L.length && i >= 0 && L[i][0] === n, m = SW_ART[n]; ctx.globalAlpha = 1 - old; swShadow(x, y, h * 0.34, 0.2); swChar(n, x + (n === 'python' ? Math.sin(t * 1.4) * 4 : 0), y - (talk ? Math.abs(Math.sin(t * 9)) * 9 : 0), h, { lean: Math.sin(t * 1.7 + x) * (n === 'gator' || n === 'tough' ? 0.008 : 0.022), sq: Math.sin(t * 2.2 + x) * 0.03 + (up < 1 ? Math.sin(up * 3.1) * -0.4 : 0) }); ctx.globalAlpha = 1; }]);
      cast.push([me.y, () => { swShadow(me.x, me.y, 62); if (old < 1) swChar('jw', me.x, me.y, 262, { walk: me.x < 620 ? t * 9 : null, alpha: 1 - old, lean: Math.sin(t * 2) * 0.012 }); const im = INTRO_IMG.wes_walk; if (old > 0 && im.complete && im.naturalWidth) { const fw = im.naturalWidth / 4, h = 266, w = h * fw / im.naturalHeight; ctx.globalAlpha = old; ctx.drawImage(im, 0, 0, fw, im.naturalHeight, me.x - w / 2, me.y - h, w, h); ctx.globalAlpha = 1; } }]);
      cast.sort((a, b) => a[0] - b[0]); for (const c of cast) c[1](); bits.draw();
      if (old > 0) { ctx.fillStyle = `rgba(120,72,24,${old * 0.28})`; ctx.fillRect(0, 0, W, H); }
      if (home < 0 && i >= 0 && i < L.length) { const c = SW_CREW[L[i][0]]; bubble(L[i][1], clamp(c[0], 200, W - 200), Math.max(170, c[1] - c[2] - 4), 380); } if (home < 0 && i === L.length) bubble(SL.where, me.x, me.y - 268, 340);
      for (const c of chants) { const a = Math.min(1, c.t * 4) * clamp(((c.s > 1.5 ? 3 : 2.6) - c.t) * 1.2, 0, 1); if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; ctx.translate(clamp(c.x, 215, W - 215), Math.max(70, c.y - c.t * 13)); const s = c.s * swPop(c.t * 3); ctx.scale(s, s); swScript(SL.home, 0, 0, 46, old > 0.5 ? '#ffe7a8' : '#fff', old > 0.5 ? '#4a2410' : '#d8418a', 0.2); ctx.restore(); }
      if (home > 12.4) { ctx.fillStyle = `rgba(8,4,4,${swEase((home - 12.4) / 1.9)})`; ctx.fillRect(0, 0, W, H); } if (t < 0.9) { ctx.fillStyle = `rgba(255,214,178,${1 - t / 0.9})`; ctx.fillRect(0, 0, W, H); } swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y)) { wake(); return; } if (home < 0 && t > 1.4 && lineT > 0.2) lineT = 0.05; },
    debug: () => ({ i, home, medal }),
  };
}

// ---------- waking up ----------
// who leans in, from where: [who, seconds, x, y, height, tilt, mirrored]
const SW_FAMILY = [['jerry', 12.6, 372, 800, 500, 0.07, false], ['janet', 14.8, 905, 815, 490, -0.06, true], ['jimmy', 9.2, 232, 760, 590, 0.07, false], ['nancy', 10.7, 1062, 770, 540, -0.06, true], ['angel', 16.4, 66, 800, 560, 0.08, false], ['dusty', 16.9, 1222, 770, 620, -0.07, true]];
function StrollWake(healed = 0, touched = 0) {
  swLoad(); swDecode(); let t = 0, k = 0, bub = null, shake = 0, pan = -1, taps = 0, click = []; const W_ = SL.wake;
  const say = (who, text, x, y, len) => { bub = { text, x, y, t: len || 1.4 + text.length * 0.05 }; swSay(who, text); }; const MX = 600, MY = 165;
  const S = [
    [2.2, () => say('german', W_.german, 860, 210, 2.2)], [4.9, () => { whisper = [W_.wes[0], 2.4]; swSay('wes', W_.wes[0]); }], [7.0, () => { whisper = [W_.wes[1], 2.2]; swSay('wes', W_.wes[1]); }],
    [9.6, () => say('jimmy', W_.family[0][1], ...ppHead('jimmy'))], [11.1, () => say('nancy', W_.family[1][1], ...ppHead('nancy'))], [13.4, () => say('jerry', W_.family[2][1], ...ppHead('jerry'))], [15.4, () => say('janet', W_.family[3][1], ...ppHead('janet'))],
    [17.6, () => { whisper = [W_.dream[0], 2.4]; swSay('wes', W_.dream[0]); }], [20.2, () => { whisper = [W_.dream[1], 2.6]; swSay('wes', W_.dream[1]); }], [23, () => { whisper = [W_.dream[2], 2.2]; swSay('wes', W_.dream[2]); }], [25.4, () => say('angel', W_.angel, ...ppHead('angel'))],
    [27.6, () => pat()], [28.05, () => pat()], [28.8, () => say('german', W_.back[0], 860, 210, 1.7)], [30.7, () => say('german', W_.back[1], 860, 210, 2.6)], [33.4, () => { pan = 0; bub = null; }],
  ]; let whisper = null; const pat = () => { taps++; shake = 0.22; swFx('pat', 1); buzz(45); };
  const end = () => { go(WB.on ? BandEnd() : StrollEnd(healed, touched)); };
  // how far open his eyes are
  const lids = () => { const f = [[0, 0], [1.4, 0], [1.9, 0.34], [2.3, 0.1], [2.9, 0.42], [4.2, 0.38], [4.45, 0], [4.7, 0.5], [6.6, 0.55], [6.8, 0.06], [7.1, 0.75], [8.4, 0.8], [8.55, 0], [8.8, 1.1], [16, 1.1], [16.1, 0], [16.3, 1.1], [99, 1.1]]; for (let i = 1; i < f.length; i++) if (t < f[i][0]) return swMix(f[i - 1][1], f[i][1], swEase((t - f[i - 1][0]) / (f[i][0] - f[i - 1][0]))); return 1.1; };
  return {
    update(dt) {
      t += dt; swDecode(); townMusicStop(); swMusic('home', { loop: false, vol: 0.62, fade: 0.8 }); if (t > 25 && SW_MUS.name === null) { /* the tune has ended; let it be quiet */ }
      shake = Math.max(0, shake - dt); if (bub && (bub.t -= dt) <= 0) bub = null; if (whisper && (whisper[1] -= dt) <= 0) whisper = null; while (k < S.length && t >= S[k][0]) S[k++][1]();
      if (pan >= 0) { const was = pan; pan += dt; for (const c of [4.3, 4.85, 5.4]) if (was < c && pan >= c) { click.push(pan); swFx('heels', 1); buzz(15); } if (pan > 11.5) end(); }
    },
    draw() {
      ctx.fillStyle = '#080404'; ctx.fillRect(0, 0, W, H);
      if (pan < 0) {
        if (!swReady('wake')) return; const sway = Math.sin(t * 0.8) * 0.008, blur = clamp(1 - t / 9, 0, 1), im = SW_IMG.wake;
        ctx.save(); ctx.translate(W / 2 + (shake ? rand(-10, 10) * shake * 4 : 0), H / 2 + (shake ? shake * 90 : 0)); ctx.rotate(sway); const z = 1.05 + Math.sin(t * 0.5) * 0.01; ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); ctx.drawImage(im, 0, 0, W, H);
        if (blur > 0) { ctx.globalAlpha = 0.45 * blur; const o = 16 * blur; ctx.drawImage(im, -o + Math.sin(t) * 6, -5, W, H); ctx.globalAlpha = 0.3 * blur; ctx.drawImage(im, o, 6, W, H); ctx.globalAlpha = 1; }
        for (const [n, at, x, y, h, r, f] of SW_FAMILY.slice().reverse()) { const q = swPop((t - at) * 1.5); if (t < at) continue; ppRelative(n, x, y + (1 - q) * 420 + Math.sin(t * 1.6 + x) * 4, h, r, f); }
        const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 800); g.addColorStop(0, 'rgba(20,8,0,0)'); g.addColorStop(1, 'rgba(20,8,0,0.6)'); ctx.fillStyle = g; ctx.fillRect(-50, -50, W + 100, H + 100); ctx.restore();
        if (bub) bubble(bub.text, bub.x, bub.y, 360);
        const o = lids() * H * 0.62; ctx.fillStyle = '#080404'; for (const s of [-1, 1]) { const y = H / 2 + s * o; ctx.beginPath(); ctx.moveTo(-10, s < 0 ? -10 : H + 10); ctx.lineTo(-10, H / 2 + s * Math.max(0, o - 170)); ctx.quadraticCurveTo(W / 2, y + s * Math.min(170, o), W + 10, H / 2 + s * Math.max(0, o - 170)); ctx.lineTo(W + 10, s < 0 ? -10 : H + 10); ctx.closePath(); ctx.fill(); }
        if (whisper) { ctx.globalAlpha = Math.min(1, whisper[1] * 2); ctx.font = `italic ${Math.round(44 * Math.min(UI, 1.15))}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(10,4,0,0.85)'; ctx.strokeText(whisper[0], W / 2, H - 70); ctx.fillStyle = '#ffe7a8'; ctx.fillText(whisper[0], W / 2, H - 70); ctx.globalAlpha = 1; }
      } else if (swReady('bed')) {   // and then the camera pulls back
        const e = swEase((pan - 0.7) / 3.2), z = swMix(2.7, 1, e), fx = swMix(560, W / 2, e), fy = swMix(300, H / 2, e); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-fx, -fy); ctx.drawImage(SW_IMG.bed, 0, 0, W, H);
        const c = click.length ? pan - click[click.length - 1] : 9; if (c < 0.22) { const q = Math.sin(c / 0.22 * Math.PI); for (const [sx, d] of [[855, 7], [912, -7]]) { ctx.save(); ctx.beginPath(); ctx.ellipse(sx, 412, 34, 62, 0.25, 0, 7); ctx.clip(); ctx.translate(sx + d * q, 440); ctx.rotate(d * 0.008 * q); ctx.translate(-sx, -440); ctx.drawImage(SW_IMG.bed, 0, 0, W, H); ctx.restore(); } }
        if (pan > 2.4) for (let i = 0; i < 7; i++) { const a = Math.sin(pan * 3.1 + i * 2.4); if (a > 0) inSparkle(842 + (i * 37) % 92, 372 + (i * 53) % 78, a * (c < 0.5 ? 13 : 8)); } ctx.restore();
        if (pan > 6.6) { const q = swEase((pan - 6.6) / 2.2), r = swMix(1100, 92, q); ctx.fillStyle = '#080404'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(swMix(W / 2, 885, q), swMix(H / 2, 408, q), r, 0, 7, true); ctx.fill('evenodd'); if (pan > 8.6) { ctx.globalAlpha = clamp((pan - 8.6) * 1.5, 0, 1); inText(W_.end, 440, 380, 110, '#ffe7a8', IN_RYE, 12); ctx.globalAlpha = 1; } }
        if (pan < 0.6) { ctx.fillStyle = `rgba(8,4,4,${1 - pan / 0.6})`; ctx.fillRect(0, 0, W, H); }
      }
      swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y)) { if (pan < 0) { pan = 0; bub = null; whisper = null; k = S.length; } else end(); } else if (pan > 9.4) end(); },
    debug: () => ({ t, pan }), at(s) { t = s; while (k < S.length && S[k][0] < s) k++; }, panAt(s) { pan = s; },
  };
}
function ppHead(n) { const [, , x, y, h, r] = SW_FAMILY.find((f) => f[0] === n); return [x + Math.sin(r) * h * 1.3, y + h * 0.4 - h * 1.35 * Math.cos(r) + 6]; }
function ppRelative(n, x, y, h, r, f) {   // one of the family, leaning in to look at him
  const a = INTRO_ANIM[n]; if (!a) return; const im = INTRO_IMG[a.walk[0]], N = a.walk[1]; if (!im || !im.complete || !im.naturalWidth) return; const fw = im.naturalWidth / N, w = h * 1.35 * fw / im.naturalHeight; ctx.save(); ctx.translate(x, y + h * 0.4); ctx.rotate(r); if (f) ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, fw, im.naturalHeight, -w / 2, -h * 1.35, w, h * 1.35); ctx.restore();
}

// ---------- the end: medal and what's on next week ----------
function StrollEnd(healed, touched) {
  let t = 0; const m = healed < PP_ALL ? 1 : touched > PP.gold ? 2 : 3, nx = pick(SL.next), bAgain = { x: 330, y: 590, w: 300, h: 92 }, bTown = { x: 660, y: 590, w: 300, h: 92 };
  return {
    update(dt) { const w = t; t += dt; swDecode(); introTrackReady(); if (!SW_MUS.src || t > 3) { swMusicStop(1); townMusicStart(); } if (w < 0.6 && t >= 0.6) { swFx('heal'); sfx('win'); } },
    draw() {
      townBackground(1900, 5); ctx.fillStyle = 'rgba(26,15,8,0.62)'; ctx.fillRect(0, 0, W, H); swScript(SL.title, W / 2, 90, 80, '#fff', '#d8618c', 0.15);
      if (t > 0.6) { const s = swPop((t - 0.6) * 2); ctx.save(); ctx.translate(W / 2, 255); ctx.scale(s, s); drawMedal(0, 0, 66, m, t); ctx.restore(); }
      bigText(MEDAL_NAMES[m] + ' medal', W / 2, 372, 46, '#ffe7a8'); bigText(`${healed} of ${PP_ALL} neighbors turned back  ·  hands laid on: ${touched}`, W / 2, 428, 30, '#fff'); bigText(nextGoal('stroll'), W / 2, 474, 26, '#f5d27a');
      ctx.font = `italic ${Math.round(24 * UI)}px Georgia, serif`; ctx.fillStyle = '#ffd0e0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; wrap(nx, W - 200).forEach((l, i) => ctx.fillText(l, W / 2, 526 + i * 32)); button(bAgain, 'Run again'); button(bTown, 'Back to town');
    },
    tap(x, y) { if (t < 0.8) return; if (inside(bAgain, x, y)) { swFx('pop'); townMusicStop(); go(PosseHow()); } else if (inside(bTown, x, y)) { sfx('swish'); go(Menu()); } },
  };
}
