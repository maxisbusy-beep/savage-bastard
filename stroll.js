// =====================================================================
//  THE SAVAGE BASTARD  -  A STROLL IN THE PARK (Wes's game), part 1
//  An anvil lands on Wes and he dreams he is John Wesley in the 1980s:
//  the shop, the twister, the TV show, and a lovely walk down the street.
//  Part 2 (the Prayer Posse, Florida and waking up) is in posse.js.
//  (All the words are in lines.js, STROLL_LINES)
// =====================================================================

const SL = STROLL_LINES;
const SW_FONT = '"Pacifico", "Brush Script MT", cursive';

// ---------- pictures and sounds (loaded when the game is opened, not before) ----------
const SW_IMG = {}, SW_RAW = {}, SW_BUF = {};
const SW_FX = ['clang', 'bonk', 'bell', 'thunder', 'sousa', 'faith', 'horn', 'engine', 'splat', 'heal', 'touch', 'amen', 'scratch', 'static', 'pat', 'heels', 'pwhistle', 'quack', 'wind', 'pop', 'sting', 'birds', 'bagpipe'];
const SW_TRACKS = ['tv', 'stroll', 'chase', 'florida', 'home'];
let swLoading = false;
function swLoad() {
  voiceLoad();
  if (swLoading) return; swLoading = true;
  for (const n of ['pals', 'folks', 'posse', 'florida', 'street1', 'street2', 'church', 'beach', 'wake_room', 'wake_german', 'bed', 'slippers', 'jw', 'jw_hair', 'small', 'grab', 'grab2', 'burst', 'rope', 'things', 'funnel', 'potluck', 'pie']) { const im = new Image(); im.src = 'stroll/' + n + '.webp?v=' + ({ jw: 2, pals: 2, jw_hair: 3, folks: 2, posse: 2, bed: 2 }[n] || 1); SW_IMG[n] = im; }
  const tw = new Image(); tw.src = 'intro/crowd/devil.webp?v=1'; SW_IMG.devil = tw;
  for (const n of SW_TRACKS.concat(SW_FX.map(f => 'fx_' + f))) fetch('stroll/' + n + '.mp3?v=1').then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) SW_RAW[n] = b; }).catch(() => {});
  try { if (document.fonts) document.fonts.load('48px Pacifico'); } catch (e) {}
}
function swNeed(n) { if (!SW_IMG[n]) { const im = new Image(); im.src = 'stroll/' + n + '.webp?v=1'; SW_IMG[n] = im; } }   // just one picture, for Main Street
const swHas = n => SW_IMG[n] && SW_IMG[n].complete && SW_IMG[n].naturalWidth > 0;
const swReady = (...n) => n.every(swHas);
function swDecode() {   // sounds can only be unpacked once the player has tapped
  voiceDecode();
  if (!ac) return;
  for (const n in SW_RAW) { const raw = SW_RAW[n]; delete SW_RAW[n]; try { ac.decodeAudioData(raw, b => { SW_BUF[n] = b; }, () => {}); } catch (e) {} }
}
function swFx(name, vol = 1, rate = 1, delay = 0) {
  const b = SW_BUF['fx_' + name]; if (!b || !ac || ac.state !== 'running') return null;
  try { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(bus('sfx')); s.start(ac.currentTime + delay); return { s, g }; } catch (e) { return null; }
}
// one piece of music at a time. Asking again for the one that's playing does nothing, so it's safe to call every frame.
const SW_MUS = { name: null, src: null, g: null, vol: 0 };
function swMusic(name, o = {}) {
  if (SW_MUS.name === name || !ac || ac.state !== 'running' || !SW_BUF[name]) return;
  swMusicStop(o.fade || 0.3);
  try {
    const s = ac.createBufferSource(), g = ac.createGain(), v = o.vol || 0.55; s.buffer = SW_BUF[name]; s.loop = o.loop !== false;
    g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.linearRampToValueAtTime(v, ac.currentTime + (o.fade || 0.05));
    s.connect(g); g.connect(bus('music')); s.start(0, Math.max(0, o.at || 0)); Object.assign(SW_MUS, { name, src: s, g, vol: v, duck: 1 });
  } catch (e) {}
}
function swMusicStop(fade = 0.4) {
  const m = { ...SW_MUS }; SW_MUS.name = null; SW_MUS.src = null; if (!m.src) return;
  try { m.g.gain.cancelScheduledValues(ac.currentTime); m.g.gain.setTargetAtTime(0, ac.currentTime, fade / 3); m.src.stop(ac.currentTime + fade * 1.6 + 0.05); } catch (e) {}
}
function swDuck(k, sec = 0.2) { SW_MUS.duck = k; if (SW_MUS.src) try { SW_MUS.g.gain.setTargetAtTime(SW_MUS.vol * k, ac.currentTime, sec); } catch (e) {} }

// voices: same cartoon babble as the town
Object.assign(TOWN_VOICES, {
  jw: { snd: 'aah', pitch: 0.82, speed: 7, wobble: 0.1 }, tammy: { snd: 'aah', pitch: 1.6, speed: 10, wobble: 0.2 }, chip: { snd: 'ooh', pitch: 0.95, speed: 8, wobble: 0.06 },
  boomer: { snd: 'aah', pitch: 0.75, speed: 7, wobble: 0.16 }, john: { snd: 'aah', pitch: 0.7, speed: 7, wobble: 0.07 },
  candle: { snd: 'ooh', pitch: 1.4, speed: 9, wobble: 0.1 }, duck: { snd: 'aah', pitch: 1.35, speed: 11, wobble: 0.35, gruff: 1 }, book: { snd: 'ooh', pitch: 1.2, speed: 8, wobble: 0.1 },
  baker: { snd: 'aah', pitch: 0.68, speed: 8, wobble: 0.15 }, smith: { snd: 'aah', pitch: 0.95, speed: 6, wobble: 0.08, gruff: 1 }, proctor: { snd: 'ooh', pitch: 0.85, speed: 6, wobble: 0.02 }, scot: { snd: 'aah', pitch: 0.55, speed: 9, wobble: 0.25, gruff: 1 },
  g1: { snd: 'aah', pitch: 1.2, speed: 8, wobble: 0.1 }, g2: { snd: 'aah', pitch: 0.6, speed: 7, wobble: 0.08 }, a1: { snd: 'ooh', pitch: 1.0, speed: 5, wobble: 0.05 }, a5: { snd: 'aah', pitch: 1.9, speed: 9, wobble: 0.1 },
  gator: { snd: 'aah', pitch: 0.5, speed: 5, wobble: 0.08, gruff: 1 }, tough: { snd: 'aah', pitch: 0.58, speed: 8, wobble: 0.12, gruff: 1 }, python: { snd: 'ooh', pitch: 1.5, speed: 5, wobble: 0.05 }, mouse: { snd: 'aah', pitch: 1.1, speed: 7, wobble: 0.04, gruff: 1 },
  drifter: { snd: 'aah', pitch: 0.85, speed: 6, wobble: 0.15 }, grandma: { snd: 'aah', pitch: 1.25, speed: 8, wobble: 0.2 }, retiree: { snd: 'aah', pitch: 0.8, speed: 9, wobble: 0.28 },
});
const swSay = (who, text) => voiceSay(who, text) || townBabble(TOWN_VOICES[who] ? who : who[0] === 'g' ? 'g2' : who[0] === 'a' ? 'a1' : 'jw', text);

// ---------- drawing people ----------
// Everyone's height on the street. (Wes is 5'10"; his friends are about the same.)
const SW_TALL = { jw: 246, tammy: 232, chip: 252, boomer: 250, john: 246, candle: 212, duck: 196, book: 204, baker: 240, goth: 240, smith: 236, proctor: 252, scot: 246,
  g1: 208, g2: 220, g3: 262, g4: 264, g5: 262, g6: 262, g7: 206, g8: 262, gdog: 92, a1: 246, a2: 224, a3: 204, a4: 184, a5: 158, a6: 292 };
const swTall = n => SW_TALL[n.replace('_t', '')] || 240;
// Real walks from videos, 24 frames for two steps: stroll/walk-<who>.webp, 8 columns. Cells = the puppet's box plus 30% of its width on both
// sides and 4% of its height above and below. Loaded when someone first walks, the paper legs stand in until then.
const SW_WALKS = new Set(['jw', 'john', 'bru', 'blo', 'tammy', 'chip', 'boomer', 'john_t', 'g1_t', 'g2_t', 'g3_t', 'g4_t', 'g5_t', 'g6_t', 'g7_t', 'g8_t', 'a2_t', 'a3_t',
  'a4_t', 'a5_t', 'a6_t', 'smith_t', 'proctor_t', 'blo_t', 'candle_t', 'duck_t', 'book_t', 'baker_t', 'scot_t']), SW_WALK_IMG = {};
function swWalkIm(n) {
  if (!SW_WALKS.has(n)) return null; let e = SW_WALK_IMG[n];
  if (!e) { e = SW_WALK_IMG[n] = { img: new Image(), ok: false }; e.img.src = 'stroll/walk-' + n + '.webp?v=1'; e.img.decode().then(() => { e.ok = true; }, () => {}); }
  return e.ok ? e.img : null;
}
// o: walk = where in the step (radians), or null to stand; front = walking toward us; stride, flip, lean, sq (squash), alpha, sx
function swChar(n, x, y, h, o = {}) {
  const m = SW_ART[n]; if (!m || !swHas(m.s)) return; const img = SW_IMG[m.s], k = h / m.h, sq = o.sq || 0;
  const mid = m.hip ? (m.hip.A[0] + m.hip.B[0]) / 2 * m.w : m.w * (o.ax === undefined ? 0.5 : o.ax);
  ctx.save(); ctx.translate(x, y); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  if (o.lean) ctx.rotate(o.lean);
  ctx.scale(k * (o.flip ? -1 : 1) * (o.sx === undefined ? 1 : o.sx) * (1 + sq * 0.22), k * (1 - sq * 0.22));
  const part = p => ctx.drawImage(img, p[0], p[1], p[2], p[3], p[4], p[5], p[2], p[3]);
  if (!m.hip) { ctx.translate(-mid, -m.h); part(m.body); ctx.restore(); return; }
  const walking = o.walk !== undefined && o.walk !== null, amp = o.stride || 0.27, c = walking ? Math.cos(o.walk) : 0, s = walking ? Math.sin(o.walk) : 0;
  const real = walking && !o.front && !o.paper && swWalkIm(n);   // paper: the comic keeps its puppets
  if (real) {
    const i = ((Math.floor(o.walk / (Math.PI * 2) * 24) % 24) + 24) % 24, cw = real.naturalWidth / 8, ch = real.naturalHeight / 3;
    ctx.drawImage(real, i % 8 * cw, Math.floor(i / 8) * ch + 1, cw, ch - 1, -mid - m.w * 0.3, -m.h * 1.04 + 1, m.w * 1.6, m.h * 1.08 - 1); ctx.restore(); return;
  }
  const leg = L => {
    const [hx, hy, ang] = m.hip[L], sg = L === 'A' ? -1 : 1;
    ctx.save(); ctx.translate(hx * m.w, hy * m.h);
    if (walking && o.front) ctx.scale(1, 1 - 0.13 * Math.max(0, -sg * s));   // coming toward us: the painted legs, picked up one at a time
    else if (walking) { ctx.rotate(ang - sg * amp * c); ctx.scale(1, 1 - 0.1 * Math.max(0, -sg * s)); }
    ctx.translate(-hx * m.w, -hy * m.h); part(m[L]); ctx.restore();
  };
  ctx.translate(-mid, -m.h + (walking ? Math.abs(s) * m.h * -0.012 + (o.front ? 0 : (1 - Math.cos(amp * c)) * m.h * 0.4) : 0));
  const back = m.front === 'A' ? 'B' : 'A'; leg(back); leg(m.front);
  if (walking) { ctx.translate(mid, m.h * 0.55); ctx.rotate((o.sway === undefined ? 0.018 : o.sway) * c); ctx.translate(-mid, -m.h * 0.55); }
  part(m.body); ctx.restore();
}
function swShadow(x, y, w, a = 0.24) { ctx.fillStyle = `rgba(40,20,50,${a})`; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.2, 0, 0, 7); ctx.fill(); }

// ---------- little drawings ----------
function swScript(text, x, y, size, fill = '#fff', stroke = '#3a1238', sw = 0.16, align = 'center') {
  ctx.font = `${size}px ${SW_FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (stroke) { ctx.lineWidth = size * sw; ctx.strokeStyle = stroke; ctx.strokeText(text, x, y); } ctx.fillStyle = fill; ctx.fillText(text, x, y);
}
// ---------- the small painted things: small.webp, two rows of five ----------
const SW_SMALL = ['grab', 'palm', 'note', 'notes', 'heart', 'star', 'halo', 'puff', 'arrow', 'burst'], SW_TINT = {};
function swSmall(n, x, y, w, rot = 0, col) {   // w = width of its square cell on the screen. col colors it in (the notes)
  if (!swHas('small')) return; const i = SW_SMALL.indexOf(n); let im = SW_IMG.small, q = 240, sx = (i % 5) * 240, sy = Math.floor(i / 5) * 240;
  if (col) { const key = n + col; if (!SW_TINT[key]) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 120; g.imageSmoothingQuality = 'high'; g.drawImage(im, sx, sy, 240, 240, 0, 0, 120, 120); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, 120, 120); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, sx, sy, 240, 240, 0, 0, 120, 120); SW_TINT[key] = c; } im = SW_TINT[key]; sx = sy = 0; q = 120; }
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.drawImage(im, sx, sy, q, q, -w / 2, -w / 2, w, w); ctx.restore();
}
const swSpark = (x, y, r) => swSmall('star', x, y, r * 4.4);
const swHeart = (x, y, r, rot = 0) => swSmall('heart', x, y, r * 2.8, rot);
const SW_FLOWERS = ['#ff8fb4', '#ffd23f', '#ffffff', '#b59bff', '#ff9d5c'];
function swFlower(x, y, r, c = 0, stem = true, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = '#3f7d35'; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round';
  if (stem) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(r * 0.3, r * 1.4, 0, r * 2.6); ctx.stroke(); ctx.fillStyle = '#4f9a3a'; ctx.beginPath(); ctx.ellipse(r * 0.6, r * 1.7, r * 0.6, r * 0.25, -0.6, 0, 7); ctx.fill(); }
  ctx.fillStyle = SW_FLOWERS[c % 5]; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, r * 0.12);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, r * 0.52, r * 0.4, a, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = c % 5 === 1 ? '#c8641e' : '#ffcf3a'; ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
}
function swButterfly(x, y, s, t, c = 0, flip) {
  const f = 0.35 + Math.abs(Math.sin(t * 9)) * 0.75; ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s); ctx.rotate(-0.3 + Math.sin(t * 2) * 0.2); ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.fillStyle = ['#ffb03a', '#7fc8ff', '#ff8fc0', '#c6a2ff'][c % 4];
  for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(q * 9 * f, -5, 9 * f, 10, q * 0.4, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(q * 7 * f, 7, 6 * f, 7, -q * 0.4, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, 2, 9, 0, 0, 7); ctx.fill(); ctx.restore();
}
// "Skip" in the corner of every little movie
const SW_SKIP = { x: 1280 - 148, y: 16, w: 130, h: 54 };
function swSkip() { ctx.save(); ctx.fillStyle = 'rgba(20,10,20,0.55)'; rrect(SW_SKIP.x, SW_SKIP.y, SW_SKIP.w, SW_SKIP.h, 27); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = 'bold 24px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Skip ▶', SW_SKIP.x + SW_SKIP.w / 2, SW_SKIP.y + 28); ctx.restore(); }
const swSkipHit = (x, y) => x > SW_SKIP.x - 15 && y < SW_SKIP.y + SW_SKIP.h + 15;
const swEase = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const swPop = k => { k = clamp(k, 0, 1); return 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); };   // lands with a little bounce
const swMix = (a, b, k) => a + (b - a) * k;
// confetti, hearts, sparks... all in one place
function SwBits() {
  const L = [];
  return {
    L, add(o) { if (L.length < 260) L.push(Object.assign({ vx: 0, vy: 0, g: 0, t: 0, max: 1, r: 6, rot: 0, vr: 0, kind: 'dot', col: '#fff' }, o)); },
    burst(x, y, n, cols, sp = 260, g = 500, kind = 'conf') { for (let i = 0; i < n; i++) { const a = rand(0, 6.28), v = rand(0.3, 1) * sp; this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.5, g, max: rand(0.6, 1.3), r: rand(4, 9), rot: rand(0, 6), vr: rand(-9, 9), kind, col: pick(cols) }); } },
    update(dt) { for (const p of L) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; } for (let i = L.length - 1; i >= 0; i--) if (L[i].t > L[i].max) L.splice(i, 1); },
    draw() { for (const p of L) { ctx.globalAlpha = Math.min(1, (p.max - p.t) * 3); if (p.kind === 'heart') swHeart(p.x, p.y, p.r, p.rot); else if (p.kind === 'star') swSpark(p.x, p.y, p.r); else if (p.kind === 'flower') swFlower(p.x, p.y, p.r, p.c || 0, false, p.rot); else if (p.kind === 'note') swSmall('note', p.x, p.y, p.r * 4, p.rot, p.col); else if (p.kind === 'puff') swSmall('puff', p.x, p.y, p.r * 2.6 * (0.7 + p.t), p.rot); else { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; if (p.kind === 'conf') ctx.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * 0.66); else { ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 7); ctx.fill(); } ctx.restore(); } } ctx.globalAlpha = 1; },
  };
}
const SW_CONF = ['#ff5a8a', '#ffd23f', '#4fc3c8', '#b59bff', '#7ed957', '#ff9d5c'];

// ---------- the dream street (one painting, mirrored and swapped so it never ends) ----------
const SW_TILE = 3072, SW_ROAD = { top: 640, bot: 968 };          // where people can walk
const swDepth = y => 0.8 + clamp((y - 620) / 350, 0, 1) * 0.3;   // closer to us = bigger
function swStreet(cam, churchAt) {   // cam: { x (left edge), y (top edge), z }
  const z = cam.z, vw = W / z; ctx.fillStyle = '#a9d6d0'; ctx.fillRect(0, 0, W, H);
  for (let i = Math.floor(cam.x / SW_TILE); i * SW_TILE < cam.x + vw; i++) {
    const odd = ((i % 2) + 2) % 2, img = SW_IMG[((Math.floor(i / 2) + i) % 2 + 2) % 2 ? 'street2' : 'street1'], x0 = i * SW_TILE;
    const a = Math.max(cam.x, x0), b = Math.min(cam.x + vw, x0 + SW_TILE); if (b - a < 0.5) continue;
    ctx.save(); ctx.beginPath(); ctx.rect((a - cam.x) * z - 0.5, 0, (b - a) * z + 1, H); ctx.clip();
    ctx.translate((x0 - cam.x) * z, -cam.y * z); ctx.scale(z, z); if (odd) { ctx.translate(SW_TILE, 0); ctx.scale(-1, 1); }
    const la = odd ? x0 + SW_TILE - b : a - x0, lw = b - a; ctx.drawImage(img, Math.max(0, la - 1), 0, Math.min(SW_TILE, lw + 2), 1008, Math.max(0, la - 1), 0, Math.min(SW_TILE, lw + 2), 1008); ctx.restore();
  }
  if (churchAt !== undefined && churchAt < cam.x + vw && churchAt + 1536 > cam.x && swHas('church')) ctx.drawImage(SW_IMG.church, (churchAt - cam.x) * z, -cam.y * z, 1536 * z, 1008 * z);
}

// ---------- the start screen: nothing to see here, just a nice walk ----------
function StrollMenu() {
  swLoad(); let t = 0;
  const done = save.strollDone, bPlay = { x: W / 2 - 210, y: 470, w: 420, h: 104 }, bChase = { x: W / 2 - 210, y: 590, w: 420, h: 84 }, bBack = { x: 24, y: 610, w: 260, h: 84 };
  const flow = [...Array(26)].map((_, i) => ({ x: i * 52 + rand(-14, 14), y: rand(668, 706), c: i, r: rand(9, 15), p: rand(0, 6) }));
  return {
    update(dt) { t += dt; swDecode(); townMusicStop(); swMusic('stroll', { vol: 0.5, fade: 0.8 }); },
    draw() {
      if (swReady('street1', 'street2')) swStreet({ x: 380 + t * 14, y: 40, z: 0.78 }); else { ctx.fillStyle = '#bfe6e0'; ctx.fillRect(0, 0, W, H); }
      ctx.fillStyle = 'rgba(255,240,245,0.28)'; ctx.fillRect(0, 0, W, H);
      const s = 1 + Math.sin(t * 1.4) * 0.01; ctx.save(); ctx.translate(W / 2, 150); ctx.scale(s, s); ctx.rotate(-0.03); swScript(SL.title, 0, 6, 104, 'rgba(90,40,80,0.35)', null); swScript(SL.title, 0, 0, 104, '#fff', '#d8618c', 0.15); ctx.restore();
      SL.menu.forEach((l, i) => swScript(l, W / 2, 262 + i * 54, 34 * Math.min(UI, 1.2), '#6a3a5a', '#fff8ee', 0.22));
      const m = medalOf('stroll'); if (m) { for (let k = 1; k <= 3; k++) drawMedal(W / 2 - 70 + (k - 1) * 70, 402, 22, m >= k ? k : 0, t + k); }
      for (const f of flow) swFlower(f.x, f.y, f.r, f.c, true, Math.sin(t * 1.5 + f.p) * 0.12);
      for (let i = 0; i < 4; i++) swButterfly(W / 2 + Math.sin(t * 0.5 + i * 1.7) * (330 + i * 60), 170 + Math.sin(t * 1.1 + i * 2) * 110, 1.5, t + i, i, Math.cos(t * 0.5 + i * 1.7) < 0);
      button(bPlay, 'Take a stroll', done ? 'from the beginning' : 'tap to begin'); if (done) button(bChase, 'Skip to the chase'); button(bBack, 'Back to town');
    },
    tap(x, y) {
      if (inside(bBack, x, y)) { sfx('swish'); swMusicStop(); go(Menu()); return; }
      if (inside(bPlay, x, y)) { swFx('pop'); swMusicStop(0.8); go(StrollForge()); }
      else if (done && inside(bChase, x, y)) { swFx('pop'); swMusicStop(0.8); go(PosseHow()); }
    },
  };
}

// ---------- 1. the old west. Wes is hammering. There's an anvil on the roof. ----------
function StrollForge() {
  swLoad(); let t = 0, hits = 0, swing = 9, creak = 0, fall = -1, bonked = -1, bub = null, shake = 0; const bits = SwBits(), NEED = 6;
  const AX = 838, AY = 292, WX = 838, WY = 700; let ax = -34, rot = 0;
  const say = (who, text, len) => { bub = { who, text, t: len || 1.4 + text.length * 0.045 }; swSay(who, text); };
  const sheet = (n, cols, f, x, y, h, axr, flip, sqz = 0, lean = 0) => { const im = INTRO_IMG[n]; if (!im || !im.complete || !im.naturalWidth) return; const fw = im.naturalWidth / cols, k = h / im.naturalHeight; ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.scale((flip ? -1 : 1) * (1 + sqz * 0.5), 1 - sqz); ctx.drawImage(im, f * fw, 0, fw, im.naturalHeight, -fw * k * axr, -h, fw * k, h); ctx.restore(); };
  const hit = () => {
    if (fall >= 0 || t < 0.5) return; swing = 0;
  };
  const land = () => {
    hits++; swFx('clang', 0.7, rand(0.95, 1.06)); buzz(25); shake = 0.16; bits.burst(WX - 4, WY - 78, 14, ['#ffd23f', '#ff9d3a', '#fff3c0'], 330, 900, 'dot');
    ax += 11; creak = 0.5;
    if (hits === 1) say('wes', SL.forge.say[0]); if (hits === 3) say('german', SL.forge.german[0]); if (hits === 4) say('wes', SL.forge.wes); if (hits === 5) say('wes', SL.forge.say[3]);
    if (hits >= NEED) { fall = 0; bub = null; say('german', SL.forge.german[1], 1.4); }
  };
  return {
    update(dt) {
      t += dt; swDecode(); introTrackReady(); if (fall < 0) townMusicStart(); shake = Math.max(0, shake - dt); creak = Math.max(0, creak - dt); bits.update(dt);
      const was = swing; swing += dt; if (was < 0.2 && swing >= 0.2) land();
      if (bub && (bub.t -= dt) <= 0) bub = null;
      if (fall >= 0) {
        fall += dt; if (fall > 0.9 && !bub && bonked < 0) say('wes', SL.forge.last, 0.8);
        if (fall > 2.05 && bonked < 0) { bonked = 0; bub = null; townMusicStop(); swFx('bonk'); buzz([80, 40, 160]); shake = 0.7; bits.burst(WX, 330, 26, ['#fff6c0', '#ffd23f', '#fff'], 520, 500, 'star'); }
      }
      if (bonked >= 0) { bonked += dt; if (bonked > 3.4) go(StrollTwister()); }
    },
    draw() {
      ctx.save(); if (shake > 0) ctx.translate(rand(-14, 14) * shake, rand(-14, 14) * shake);
      const bg = INTRO_IMG.fp_blacksmith; if (bg && bg.complete && bg.naturalWidth) ctx.drawImage(bg, 0, 0, W, H); else { ctx.fillStyle = '#e9bd7c'; ctx.fillRect(0, 0, W, H); }
      // the spare anvil, on its way to the edge
      const an = INTRO_IMG.anvil; let y = AY, x = AX + ax, r = rot + (creak > 0 ? Math.sin(t * 50) * 0.05 * creak : 0) + hits * 0.02;
      if (fall >= 0) { const k = fall < 1.2 ? Math.sin(fall * 16) * 0.06 : 0; r = 0.12 + k + clamp(fall - 1.2, 0, 1) * 0.35; const f = clamp(fall - 1.55, 0, 0.5) / 0.5; y = swMix(AY, 372, f * f); x = AX + ax + 0; }
      const down = bonked >= 0, sq = down ? Math.max(0, 0.35 - bonked * 0.9) : 0;
      sheet('german_gag', 3, bub && bub.who === 'german' ? 1 : 0, 415, 690, 330, 0.44, false);
      const f = swing < 0.1 ? 0 : swing < 0.2 ? 1 : swing < 0.42 ? 2 : swing < 0.6 ? 3 : 0;
      const lean = down ? Math.sin(bonked * 5) * 0.05 * Math.min(1, bonked) + swEase((bonked - 2.1) / 0.8) * 1.35 : 0;
      ctx.save(); if (down) { ctx.translate(WX + 60, WY); ctx.rotate(lean); ctx.translate(-WX - 60, -WY); } sheet('wes_work', 4, down ? 3 : f, WX, WY, 372, 0.5, false, sq); ctx.restore();
      if (an && an.complete && an.naturalWidth && !(down && bonked > 2.2)) { ctx.save(); if (down) { const q = Math.max(0, bonked - 0.95); x = WX + 6 + q * 250; y = 372 + sq * 330 - q * 260 + q * q * 900; r = q * 4; } ctx.translate(x, y); ctx.rotate(r); ctx.drawImage(an, -78, -107, 156, 111); ctx.restore(); }
      if (down) for (let i = 0; i < 6; i++) {   // seeing stars (and a clay bird or two)
        const a = bonked * 4 + i * 1.05, px = WX + Math.cos(a) * 110, py = 330 + Math.sin(a) * 30 + swEase((bonked - 2) / 1) * 220; if (i % 3 === 0 && typeof hbBird === 'function') hbBird(['sparrow', 'turkey'][i / 3], px, py, 20, 0, {}); else swSpark(px, py, 13);
      }
      bits.draw(); ctx.restore();
      if (bub) bubble(bub.text, bub.who === 'german' ? 430 : 860, bub.who === 'german' ? 345 : 318, 360);
      if (hits < NEED && t > 0.6) { const p = 1 + Math.sin(t * 6) * 0.05; ctx.save(); ctx.translate(W / 2 - 60, 60); ctx.scale(p, p); bigText(SL.forge.hint, 0, 0, 48); ctx.restore(); }
      if (down) { const k = swEase((bonked - 1.6) / 1.8); if (k > 0) { ctx.fillStyle = `rgba(20,10,20,${k})`; ctx.fillRect(0, 0, W, H); } if (bonked < 0.12) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); } }
      swSkip();
    },
    down(x, y) { if (!swSkipHit(x, y)) hit(); },
    move() {}, tap(x, y) { if (swSkipHit(x, y)) { townMusicStop(); go(StrollTwister()); } },
    debug: () => ({ hits, fall, bonked }),
  };
}

// ---------- 2. the twister, on the way to somewhere else ----------
function StrollTwister() {
  wbLoad(); let t = 0, said = 0, bub = null; const LEN = 9.5; let wind = null;
  const fly = [['sign', 0.4, 1], ['wheel', 1, -1], ['stache', 1.6, -1], ['chicken', 2.2, 1], ['rb', 2.8, 1], ['jerry', 3.4, -1], ['barrel', 4.4, 1], ['outhouse', 5.4, -1], ['chair', 6.3, 1]], THINGS = ['wheel', 'barrel', 'chicken', 'outhouse', 'chair'];
  const rb = typeof LR_IMG !== 'undefined' ? LR_IMG.rb : null;
  return {
    update(dt) {
      t += dt; swDecode(); townMusicStop(); if (!wind) wind = swFx('wind', 1);
      if (!said && t > 1.2) { said = 1; bub = { text: SL.twister.wes[0], t: 1.6 }; swSay('wes', bub.text); } if (said === 1 && t > 5.6) { said = 2; bub = { text: SL.twister.wes[1], t: 2.4 }; swSay('wes', bub.text); }
      if (bub && (bub.t -= dt) <= 0) bub = null;
      if (t > LEN) { this.leave(); }
    },
    leave() { if (wind) try { wind.g.gain.setTargetAtTime(0, ac.currentTime, 0.1); } catch (e) {} go(StrollTV()); },
    draw() {
      // looking down the funnel: the same painting three times, growing toward us and turning, the nearer ones faded in over the others
      const k = t / LEN, pink = swEase((k - 0.45) / 0.45); ctx.fillStyle = '#4a321e'; ctx.fillRect(0, 0, W, H);
      if (swHas('funnel')) {
        ctx.save(); ctx.translate(W / 2, H / 2 - 10); const base = 1500, turn = t * -1.1;
        ctx.save(); ctx.rotate(turn * 0.8); ctx.drawImage(SW_IMG.funnel, -base / 2, -base / 2, base, base); ctx.restore();
        for (let i = 0; i < 3; i++) { const q = (i / 3 + t * 0.3) % 1, z = base * (1 + q * 1.1); ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI) * 0.62; ctx.rotate(turn * (1 + i * 0.12) + i * 2.1); ctx.drawImage(SW_IMG.funnel, -z / 2, -z / 2, z, z); ctx.restore(); }
        ctx.restore();
      }
      if (pink > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = pink; const g = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 760); g.addColorStop(0, '#ffd23f'); g.addColorStop(0.35, '#ff4d9a'); g.addColorStop(1, '#3a1a9a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = pink * 0.62; ctx.fillRect(0, 0, W, H); ctx.restore(); }   // the 1980s are coming
      for (const [n, at, dir] of fly) {
        const q = (t - at) / 2.6; if (q < 0 || q > 1) continue; const a = q * 5.5 * dir + at, r = 80 + q * 620, x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r * 0.55, s = 0.3 + q * 1.1; let im, sx = 0, sw, sh, h = 190;
        if (THINGS.includes(n)) { if (!swHas('things')) continue; const z = n === 'outhouse' ? 330 : n === 'chicken' ? 210 : 230; ctx.save(); ctx.translate(x, y); ctx.rotate(n === 'chicken' ? Math.sin(t * 9 + at) * 0.35 : a * (n === 'wheel' ? 2.4 : 1.1)); ctx.scale(s * (n === 'chicken' && dir < 0 ? -1 : 1), s); ctx.drawImage(SW_IMG.things, THINGS.indexOf(n) * 320, 0, 320, 320, -z / 2, -z / 2, z, z); ctx.restore(); continue; }
        if (n === 'sign') { im = SW_IMG.sbux_sign; h = 150; } else if (n === 'rb') im = rb; else if (n === 'stache') { im = INTRO_IMG.stache_gag; sw = 3; h = 250; } else if (n === 'jerry') { im = INTRO_IMG.jerry_walk; sw = 4; h = 320; }
        if (!im || !im.complete || !im.naturalWidth) continue; const fw = im.naturalWidth / (sw || 1), fh = im.naturalHeight, w = h * fw / fh;
        ctx.save(); ctx.translate(x, y); ctx.rotate(n === 'jerry' ? Math.sin(t * 3) * 0.5 : a * 1.2); ctx.scale(s, s); ctx.drawImage(im, sx, 0, fw, fh, -w / 2, -h / 2, w, h); ctx.restore();
        if (n === 'jerry' && q > 0.25) bubble(SL.twister.jerry, clamp(x, 160, W - 160), clamp(y - 165 * s, 110, 560), 300);
      }
      // the lady on her bicycle, pedaling as if there were a road
      const L = (t - 4.6) / 3.9; if (L > 0 && L < 1 && swHas('bikelady')) { const x = swMix(-260, W + 260, L), y = 300 - Math.sin(L * Math.PI) * 90 + Math.sin(t * 3) * 14, s = 0.62 + Math.sin(L * Math.PI) * 0.28; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.16 + L * 0.34 + Math.sin(t * 2.3) * 0.05); ctx.scale(s, s); ctx.drawImage(SW_IMG.bikelady, (Math.floor(t * 7) % 4) * 440, 0, 440, 410, -220, -205, 440, 410); ctx.restore(); }
      // Wes, head over heels: round the funnel, near and far, and in the end down into the light
      if (swHas('tumble')) { const q = swEase((t - 7.4) / 2), a = t * 1.15 + 2.2, s = (0.78 + Math.sin(t * 1.5 - 0.6) * 0.34) * (1 - q * 0.9), r = 1 - q, x = W / 2 + Math.cos(a) * 300 * r, y = H / 2 + 40 + Math.sin(a) * 130 * r - q * 50, u = t * 4.2, f = [0, 1, 3, 2, 4, 5, 6, 7][Math.floor(u) % 8]; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.3) * 0.25 + ((u % 1) - 0.5) * 0.5 + q * 6); ctx.scale(s, s); ctx.drawImage(SW_IMG.tumble, f * 340, 0, 340, 380, -170, -190, 340, 380); ctx.restore(); }
      // his words go along the bottom
      if (bub) { ctx.globalAlpha = Math.min(1, bub.t * 3); ctx.font = `italic bold ${Math.round(44 * Math.min(UI, 1.15))}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(30,12,8,0.9)'; ctx.strokeText(bub.text, W / 2, H - 70); ctx.fillStyle = '#ffe7a8'; ctx.fillText(bub.text, W / 2, H - 70); ctx.globalAlpha = 1; }
      if (t < 0.7) { ctx.fillStyle = `rgba(20,10,20,${1 - t / 0.7})`; ctx.fillRect(0, 0, W, H); } if (k > 0.9) { ctx.fillStyle = `rgba(255,255,255,${(k - 0.9) * 10})`; ctx.fillRect(0, 0, W, H); }
      swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y)) this.leave(); },
  };
}

// ---------- 3. "John Wesley: Ladies' Man" (the 80s TV opening) ----------
let swCrtCv = null;
function swCrt(t, amt = 1) {   // old television: lines, glow in the corners
  if (!swCrtCv) {
    swCrtCv = document.createElement('canvas'); swCrtCv.width = W; swCrtCv.height = H; const c = swCrtCv.getContext('2d');
    c.fillStyle = 'rgba(10,0,30,0.16)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 2);
    const g = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,0,25,0.6)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#120a14'; c.beginPath(); c.rect(0, 0, W, H); const r = 60; c.moveTo(r, 8); c.lineTo(W - r, 8); c.quadraticCurveTo(W - 8, 8, W - 8, r); c.lineTo(W - 8, H - r); c.quadraticCurveTo(W - 8, H - 8, W - r, H - 8); c.lineTo(r, H - 8); c.quadraticCurveTo(8, H - 8, 8, H - r); c.lineTo(8, r); c.quadraticCurveTo(8, 8, r, 8); c.fill('evenodd');
  }
  ctx.globalAlpha = amt; ctx.drawImage(swCrtCv, 0, 0); ctx.globalAlpha = 1;
  const y = (t * 130) % (H + 200) - 100; ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(8, y, W - 16, 60);
}
function swPortrait(hair, z, ox, oy, rot = 0) {   // John Wesley close up. hair 0 = all of it ... 3 = the finale
  const im = SW_IMG.jw, hd = SW_IMG.jw_hair; if (!swReady('jw', 'jw_hair')) return; ctx.save(); ctx.translate(W / 2 + ox, H / 2 + oy); ctx.rotate(rot); ctx.scale(z * W / 1440, z * W / 1440); ctx.translate(-720, -405); ctx.drawImage(im, 0, 0);
  if (hair) ctx.drawImage(hd, (hair - 1) * 375, 0, 375, 428, 535, 32, 375, 428); ctx.restore();
}
function swNameCard(card, k, col) {   // stripes shoot across, then the name in big brush letters
  const a = swEase(k * 2.4), y = 560, cols = ['#ff5a8a', '#ffb03a', '#4fc3c8'];
  ctx.save(); ctx.translate(0, y); ctx.transform(1, -0.05, 0, 1, 0, 30); cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-20, -52 + i * 34, (W + 40) * clamp(a * 1.5 - i * 0.2, 0, 1), 35); });
  const s = swPop((k - 0.12) * 3.2); if (k > 0.12) { ctx.save(); ctx.translate(W / 2, -26); ctx.scale(s, s); swScript(card[0], 0, 0, 104, '#fff', '#3a1248', 0.17); ctx.restore(); }
  if (k > 0.3) { ctx.globalAlpha = clamp((k - 0.3) * 5, 0, 1); ctx.font = `italic bold ${Math.round(34 * Math.min(UI, 1.2))}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 8; ctx.strokeStyle = '#3a1248'; ctx.strokeText(card[1], W / 2, 62); ctx.fillStyle = '#ffe9a8'; ctx.fillText(card[1], W / 2, 62); } ctx.restore();
}
// [starts at, freezes at, what's on screen, name card]. The horns in the music hit on every freeze.
const SW_SHOTS = [
  [0, 99, 'street'], [3.1, 4, 'portrait0', 'jw'], [6.6, 12, 'trio'], [13.3, 14, 'portrait1', 'jw2'],
  [15.7, 18, 'girls', 'girls'], [19.8, 22, 'john', 'john'], [23.7, 26, 'finale', 'title'],
];
const SW_TRIO = [['blo', 8, ['#ff9ac0', '#7a3aa8', '#ffe08a']], ['bru', 10, ['#ffc46a', '#c0433a', '#fff0c0']], ['chip', 12, ['#8fe0d8', '#2f5fa8', '#fff0c0']]];   // [who, when the horns bring them in, colors]
function StrollTV(at = 0) {
  wbLoad(); let t = 0, T = at - 1.1, started = false, last = -1, frozen = {}; const bits = SwBits(), END = 31.5;
  const sun = (c1, c2, c3) => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.arc(W / 2, 330, 230, 0, 7); ctx.clip(); ctx.fillStyle = c3; ctx.fillRect(0, 0, W, H); ctx.fillStyle = c2; for (let i = 0; i < 7; i++) ctx.fillRect(0, 340 + i * 34, W, 6 + i * 3); ctx.restore(); };
  function shot(kind, lt, fz) {   // lt = seconds into the shot, held still after the freeze
    if (kind === 'street') { const c = 700 + lt * 130; swStreet({ x: c, y: 150, z: 0.86 }, undefined); ['john', 'blo', 'jw', 'bru', 'chip'].forEach((n, i) => { const x = 330 + i * 150, y = 640 + (i % 2) * 24; swShadow(x, y, 60); swChar(n, x, y, swTall(n) * 1.2, { walk: lt * 6 + i * 1.7, front: true }); });
      ctx.fillStyle = 'rgba(255,220,150,0.18)'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = clamp(lt * 2 - 0.6, 0, 1); swScript(SL.tv.live, W / 2, 100, 44, '#fff', '#b0457a', 0.18); ctx.globalAlpha = 1; }
    else if (kind.startsWith('portrait')) { const b = kind === 'portrait1', z = 1.17 + lt * 0.05 + (fz ? 0.05 : 0); swPortrait(0, z, b ? 60 : 0, 54, (b ? 0.05 : 0) + Math.sin(lt * 2) * 0.012);
      if (!fz) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = 60 + i * 74, x = ((lt * 1500 + i * 390) % 1900) - 300; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 180, y - 8); ctx.stroke(); } } }
    else if (kind === 'trio') {   // three pictures side by side, one more on every horn
      SW_TRIO.forEach(([n, at, c], i) => {
        const w = W / 3, a = swEase((T - at + 0.3) / 0.3), x0 = i * w, lt3 = Math.min(T, at) - at + 0.3, on = T >= at; ctx.save(); ctx.translate(0, (1 - a) * (i % 2 ? -H : H)); ctx.beginPath(); ctx.moveTo(x0 - (i ? 26 : 0), H); ctx.lineTo(x0 + (i ? 26 : 0), 0); ctx.lineTo(x0 + w + (i < 2 ? 26 : 0), 0); ctx.lineTo(x0 + w - (i < 2 ? 26 : 0), H); ctx.closePath(); ctx.clip();
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); ctx.fillStyle = g; ctx.fillRect(x0 - 30, 0, w + 60, H); ctx.fillStyle = c[2]; ctx.beginPath(); ctx.arc(x0 + w / 2, 300, 170, 0, 7); ctx.fill();
        const p = on ? 1 + 0.06 * Math.exp(-(T - at) * 8) : 1; swChar(n, x0 + w / 2, 1000 - Math.abs(Math.sin(lt3 * 6)) * 14, 880 * p); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; if (i) { ctx.beginPath(); ctx.moveTo(x0 - 26, H); ctx.lineTo(x0 + 26, 0); ctx.stroke(); }
        if (on) { const s = swPop((T - at) * 3); ctx.save(); ctx.translate(x0 + w / 2, 600); ctx.rotate(-0.05); ctx.scale(s, s); swScript(SL.tv.trio[i], 0, 0, 100, '#fff', '#3a1248', 0.17); ctx.restore(); } ctx.restore(); });
    }
    else if (kind === 'girls') {   // all of them, and every one is hoping
      const z = 1.02 + lt * 0.03 + (fz ? 0.03 : 0); ctx.save(); ctx.translate(W / 2, H); ctx.scale(z, z); ctx.translate(-W / 2, -H); if (swHas('girls')) ctx.drawImage(SW_IMG.girls, 0, 0, W, H); ctx.restore(); if (!fz && Math.random() < 0.14) bits.add({ x: rand(120, W - 120), y: rand(300, 420), vy: -110, vx: rand(-30, 30), max: 1.3, r: rand(11, 18), kind: 'heart', col: '#ff5a8a' }); }
    else if (kind === 'finale') { const k = clamp(lt / 2.3, 0, 1); if (!fz) { swPortrait(0, 1.62 - k * 0.42, 190 * (1 - swEase(k)), 60 + 80 * (1 - swEase(k)), 0.12 * (1 - swEase(k))); for (let i = 0; i < 9; i++) { const y = 40 + i * 80, x = ((lt * 1700 + i * 390) % 1900) - 300; ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 200, y - 8); ctx.stroke(); } } else swPortrait(3, 1.24, 0, 96); }
    else { sun('#ffd98a', '#c0433a', '#fff3d0');   // John walks in
      swChar('john', swMix(-200, W / 2, swEase(lt / 1.9)), 860 - (fz ? 0 : Math.abs(Math.sin(lt * 6)) * 16), 773, { walk: lt * 8, front: true, lean: Math.sin(lt * 5) * 0.03 }); }
  }
  return {
    update(dt) {
      t += dt; swDecode(); townMusicStop(); bits.update(dt);
      if (T < 0 && T + dt >= 0) { T = 0; } else T += dt;
      if (T >= 0 && !started) { started = true; swMusic('tv', { loop: false, vol: 0.8, at: T }); }   // music and picture start together
      if (t < 0.1 && !frozen.st) { frozen.st = 1; swFx('static', 0.8); }
      SW_TRIO.forEach(([, at], i) => { if (T >= at && !frozen['t' + i]) { frozen['t' + i] = 1; buzz(30); } });
      SW_SHOTS.forEach((s, i) => { if (T >= s[1] && !frozen[i]) { frozen[i] = 1; buzz(30); if (s[2] === 'finale') { bits.burst(W / 2, 260, 50, SW_CONF, 620, 500); swFx('heal', 0.6, 1.3, 0.5); } } });
      if (T > END) this.leave();
    },
    leave() { swMusicStop(0.5); go(WB.on ? BandTitle() : StrollWalk()); },
    draw() {
      ctx.fillStyle = '#120a14'; ctx.fillRect(0, 0, W, H);
      if (T < 0) {   // the set warms up
        const k = clamp(t / 1.1, 0, 1); for (let i = 0; i < 130; i++) { const g = Math.floor(rand(60, 220)); ctx.fillStyle = `rgb(${g},${g},${g + 15})`; ctx.fillRect(rand(0, W), rand(0, H), rand(30, 260), rand(2, 9)); } ctx.fillStyle = '#120a14'; const o = swEase(k * 1.6) * H / 2; ctx.fillRect(0, 0, W, H / 2 - o); ctx.fillRect(0, H / 2 + o, W, H / 2); swCrt(t); return;
      }
      let i = 0; SW_SHOTS.forEach((s, q) => { if (T >= s[0]) i = q; }); const [s0, fz, kind, card] = SW_SHOTS[i], froze = T >= fz, lt = Math.min(T, fz) - s0;
      ctx.save(); if (froze) { const p = 1 + 0.05 * Math.exp(-(T - fz) * 9); ctx.translate(W / 2, H / 2); ctx.scale(p, p); ctx.translate(-W / 2, -H / 2); } shot(kind, lt, froze); ctx.restore();
      if (kind !== 'finale') bits.draw();
      if (froze) {
        const k = T - fz;
        if (card === 'title') {
          const a = swEase(k * 1.6); const g = ctx.createLinearGradient(0, 380, 0, H); g.addColorStop(0, 'rgba(60,10,80,0)'); g.addColorStop(1, 'rgba(60,10,80,0.85)'); ctx.fillStyle = g; ctx.fillRect(0, 380, W, 340); bits.draw();
          ctx.save(); ctx.translate(W / 2, 500); ctx.rotate(-0.045); const s = swPop(k * 1.9); ctx.scale(s, s); swScript(SL.tv.title[0], -120, -8, 88, '#ffe9a8', '#3a1248', 0.18); ctx.restore();
          if (k > 0.45) { ctx.save(); ctx.translate(W / 2, 606); ctx.rotate(-0.045); const q = swPop((k - 0.45) * 2); ctx.scale(q, q); swScript(SL.tv.title[1], 8, 8, 132, '#4fc3c8', null); swScript(SL.tv.title[1], 0, 0, 132, '#ff5a9a', '#fff', 0.12); swScript(SL.tv.title[1], 0, 0, 132, '#ff5a9a', null); ctx.restore(); }
          if (k > 0.7 && k < 1.6) { const r = Math.sin((k - 0.7) / 0.9 * Math.PI) * 34; swSpark(W / 2 + 3, 353, r); }   // the tooth
          if (k > 2.2) { ctx.globalAlpha = 0.6 + Math.sin(t * 5) * 0.4; bigText(WB.on ? 'Tap to start' : 'Tap to go for a walk', W / 2, 40, 28, '#fff'); ctx.globalAlpha = 1; }
        } else if (card === 'girls') { const p = swPop(k * 2.2); ctx.save(); ctx.translate(W / 2, 132); ctx.rotate(-0.04); ctx.scale(p * 0.9, p * 0.9); swScript(SL.tv.girls[0], 0, -30, 78, '#ffe9a8', '#3a1248', 0.17); swScript(SL.tv.girls[1], 0, 72, 96, '#fff', '#d8418a', 0.17); ctx.restore(); }
        else if (card) swNameCard(SL.tv[card], k / 1.4);
        if (k < 0.16) { ctx.fillStyle = `rgba(255,255,255,${1 - k / 0.16})`; ctx.fillRect(0, 0, W, H); }
      }
      swCrt(t); swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y) || T > 28) this.leave(); },
    debug: () => ({ T }),
  };
}

// ---------- 4. the lovely walk ----------
// who stands where. x = down the street; gap = how far apart they stand
const SW_HOMES = [
  { key: 'prickets', x: 640, who: ['candle'] }, { key: 'greens', x: 1500, who: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'gdog'], gap: 88 }, { key: 'drakes', x: 2480, who: ['duck'] },
  { key: 'pages', x: 3680, who: ['book'] }, { key: 'bakers', x: 4620, who: ['baker'] }, { key: 'adams', x: 5520, who: ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'], gap: 104 },
  { key: 'smiths', x: 6860, who: ['smith'] }, { key: 'proctors', x: 7640, who: ['proctor'] }, { key: 'mckinneys', x: 8560, who: ['scot'] },
];
const SW_CHURCH = 9216 - 140;
function StrollWalk(startX = 60) {
  swLoad(); swDecode();
  let t = 0, camX = startX - 300, hold = null, stop = 0, bub = [], phase = 'walk', phT = 0, flowersGot = 0, hellos = 0, hasPie = false, tint = 0, touchT = -1; const bits = SwBits();
  const Z = 0.84, camY = 1008 - H / Z, me = { x: startX, y: 800, vx: 0, vy: 0, ph: 0, flip: false };
  const pals = [['tammy', -120, -46], ['chip', -205, 34], ['boomer', -300, -30], ['john', -395, 26]].map(([n, dx, dy], i) => ({ n, dx, dy, x: startX + dx, y: 800 + dy, ph: i * 1.6, moving: false, flip: false }));
  const said = new Set(), flowers = [], flies = [];
  for (let i = 0; i < 46; i++) { const x = 420 + i * 186; flowers.push({ x, y: 742 + Math.sin(i * 0.8) * 92 + (i % 5 === 0 ? 40 : 0), c: Math.floor(i / 5), got: false, p: rand(0, 6) }); }
  const homes = SW_HOMES.map(h => ({ ...h, met: false, metT: 0, taps: 0, ppl: h.who.map((n, i) => ({ n, x: h.x + (i - (h.who.length - 1) / 2) * (h.gap || 0) + (n === 'gdog' ? 10 : 0), y: 668 - (i % 2) * 14, p: rand(0, 6) })) }));
  const say = (who, text, o) => { bub = bub.filter(b => b.who !== who); bub.push({ who, text, t: 1.5 + text.length * 0.05, at: o }); if (bub.length > 2) bub.shift(); swSay(who, text); };
  const headOf = b => { if (b.at) return b.at; if (b.who === 'jw') return { x: me.x, y: me.y - swTall('jw') * swDepth(me.y) }; const p = pals.find(q => q.n === b.who); return p ? { x: p.x, y: p.y - swTall(p.n) * swDepth(p.y) } : { x: me.x, y: 400 }; };
  const s2w = (x, y) => ({ x: camX + x / Z, y: camY + y / Z });
  function churchStart() { phase = 'church'; phT = 0; hold = null; bub = []; }
  const done = () => { swMusicStop(0.2); go(PosseTitle()); };
  // the church scene, on a clock: [when, what]
  const beats = [
    [0.2, () => swFx('bell', 0.9)], [1.2, () => { swMusicStop(0.5); swFx('scratch', 0.6); }], [2.2, () => swFx('bell', 1, 0.94)], [2.6, () => say('john', SL.church.john[0])], [4.2, () => swFx('bell', 1, 0.89)], [4.6, () => swFx('thunder', 0.8)],
    [6.4, () => say('proctor_t', SL.church.proctor, { x: SW_CHURCH + 700, y: 470 })], [8.4, () => { touchT = 0; swFx('touch'); buzz(80); bits.burst(pals[3].x, pals[3].y - 130, 26, ['#fff6c0', '#ffe27a', '#fff'], 300, 200, 'star'); }],
    [9.5, () => say('jw', SL.church.jw)], [11, () => say('john', SL.church.john[1])], [13, () => { say('boomer', SL.church.friends[0][1]); }], [14, () => { bub.length = 0; say('tammy', SL.church.friends[1][1]); }], [15.1, () => { bub.length = 0; say('chip', SL.church.friends[2][1]); }], [16.8, () => swFx('thunder', 1)], [17.6, done],
  ]; let bi = 0;
  return {
    update(dt) {
      t += dt; phT += dt; swDecode(); townMusicStop(); if (phase !== 'church') swMusic('stroll', { vol: 0.5, fade: 0.6 }); bits.update(dt);
      for (const b of bub) b.t -= dt; bub = bub.filter(b => b.t > 0); if (touchT >= 0) touchT += dt;
      let tx, ty, sp = 0;
      if (phase === 'walk') {
        if (hold) { const w = s2w(hold.x, hold.y); tx = w.x; ty = w.y; sp = 300; } else { tx = me.x + 200; ty = me.y; sp = 135; }
        if (me.x > SW_CHURCH + 430) churchStart();
      } else if (phase === 'church') { tx = SW_CHURCH + 470; ty = 800; sp = 120; while (bi < beats.length && phT >= beats[bi][0]) { bi++; beats[bi - 1][1](); if (scene !== this) return; } tint = swEase((phT - 1) / 3.5); }
      if (sp) { let dx = tx - me.x, dy = clamp(ty, 712, SW_ROAD.bot) - me.y; const d = Math.hypot(dx, dy); if (d > 14) { const v = Math.min(sp, d * 6); me.x += dx / d * v * dt; me.y += dy / d * v * dt; me.ph += v * dt / 32; me.moving = true; if (Math.abs(dx) > 20) me.flip = dx < 0; } else me.moving = false; me.x = clamp(me.x, 40, SW_CHURCH + 480); } else me.moving = false;
      pals.forEach((p, i) => {
        let gx = me.x + p.dx * (me.flip && phase === 'walk' ? 0.6 : 1), gy = clamp(me.y + p.dy, 712, SW_ROAD.bot), v = 320; if (phase === 'church') { gx = SW_CHURCH + 470 + [-150, -250, -350, 130][i]; if (i === 3 && phT > 10) gx = SW_CHURCH + 540; if (i < 3 && phT > 13.4 + i * 0.9) { gx = SW_CHURCH + 2600; v = 520; } }
        const dx = gx - p.x, dy = gy - p.y, d = Math.hypot(dx, dy); p.moving = d > 10; if (p.moving) { const s = Math.min(v, d * 3.2); p.x += dx / d * s * dt; p.y += dy / d * s * dt; p.ph += Math.max(s, 40) * dt / 32; if (Math.abs(dx) > 25) p.flip = dx < 0; } else p.flip = phase === 'church' && i === 3 ? touchT >= 0 : false;
      });
      camX += (clamp(me.x + (phase === 'church' ? 80 : 190) - W / Z / 2, 0, SW_CHURCH + 1500 - W / Z) - camX) * Math.min(1, dt * 3);
      if (phase === 'walk') {
        for (const f of flowers) if (!f.got && Math.hypot(f.x - me.x, (f.y - me.y) * 1.6) < 62) { f.got = true; flowersGot++; swFx('pop', 0.6, 1 + (flowersGot % 5) * 0.12); bits.burst(f.x, f.y - 20, 7, [SW_FLOWERS[f.c % 5], '#fff'], 170, 300); if (flowersGot % 5 === 0 && flies.length < 7) { flies.push({ x: f.x, y: f.y - 60, c: flies.length, p: rand(0, 6) }); swFx('birds', 0.4); } }
        SL.walk.forEach((l, i) => { if (!said.has(i) && me.x > l[0]) { said.add(i); say(l[1], l[2]); } });
        for (const h of homes) if (!h.met && me.x > h.x - 210) {
          h.met = true; hellos++; h.metT = 0; const lead = h.ppl[0]; say(lead.n, SL[h.key][1], { x: h.x, y: 430 }); for (const p of h.ppl) bits.add({ x: p.x, y: p.y - swTall(p.n) * 0.85, vy: -90, max: 1.1, r: 13, kind: 'heart' });
          if (h.key === 'drakes') swFx('quack', 0.7); if (h.key === 'mckinneys') swFx('bagpipe', 0.7); if (h.key === 'bakers') { hasPie = true; swFx('heal', 0.5); } if (h.key === 'prickets') swFx('birds', 0.6);
        }
      }
      for (const h of homes) if (h.met) { const was = h.metT; h.metT += dt; if (was < 3.1 && h.metT >= 3.1 && phase === 'walk') say(h.ppl[0].n, SL.sunday, { x: h.x, y: 430 }); }
      flies.forEach((f, i) => { const gx = me.x + Math.sin(t * 1.1 + f.p) * 90 + (i - 3) * 10, gy = me.y - 270 + Math.sin(t * 1.9 + f.p * 2) * 50; f.x += (gx - f.x) * Math.min(1, dt * 1.7); f.y += (gy - f.y) * Math.min(1, dt * 1.7); });
    },
    draw() {
      if (!swReady('street1', 'street2', 'pals', 'folks', 'church', 'posse')) { ctx.fillStyle = '#ffeaf0'; ctx.fillRect(0, 0, W, H); swScript('Lacing up...', W / 2, H / 2, 60, '#d8618c', '#fff'); return; }
      swStreet({ x: camX, y: camY, z: Z }, SW_CHURCH);
      if (tint > 0) { ctx.fillStyle = `rgba(38,16,74,${tint * 0.55})`; ctx.fillRect(0, 0, W, H); if (phase === 'church' && ((phT > 4.6 && phT < 4.75) || (phT > 16.8 && phT < 16.95))) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(0, 0, W, H); } }
      ctx.save(); ctx.scale(Z, Z); ctx.translate(-camX, -camY); const vis = x => x > camX - 300 && x < camX + W / Z + 300;
      const list = [];
      for (const h of homes) if (vis(h.x) || h.ppl.some(p => vis(p.x))) {
        for (const p of h.ppl) { const near = h.met && h.metT < 5, hop = near ? Math.abs(Math.sin(t * 7 + p.p)) * 12 : 0; list.push([p.y, () => { swShadow(p.x, p.y, 48); swChar(p.n, p.x, p.y - hop, swTall(p.n) * 0.86, { lean: Math.sin(t * (near ? 6 : 1.8) + p.p) * (near ? 0.045 : 0.018), sq: Math.sin(t * 2.4 + p.p) * 0.025 }); }]); }
      }
      for (const f of flowers) if (!f.got && vis(f.x)) list.push([f.y, () => swFlower(f.x, f.y - 34 + Math.sin(t * 2 + f.p) * 2, 12, f.c, true, Math.sin(t * 1.6 + f.p) * 0.14)]);
      pals.forEach((p, i) => { const turned = i === 3 && touchT >= 0; list.push([p.y, () => { const k = swDepth(p.y); swShadow(p.x, p.y, 54 * k); if (turned) { const q = clamp(touchT / 0.5, 0, 1); swChar(q < 0.5 ? 'john' : 'john_t', p.x, p.y, swTall('john') * k, { sx: Math.max(0.1, Math.abs(1 - 2 * q)), flip: true, walk: p.moving ? p.ph : null }); swHalo(p.x, p.y - swTall('john') * k - 26, 1, t); } else swChar(p.n, p.x, p.y, swTall(p.n) * k, { walk: p.moving ? p.ph : null, flip: p.flip, lean: p.moving ? 0 : Math.sin(t * 2 + i) * 0.012 }); }]); });
      list.push([me.y, () => { const k = swDepth(me.y); swShadow(me.x, me.y, 56 * k); swChar('jw', me.x, me.y, swTall('jw') * k, { walk: me.moving ? me.ph : null, flip: me.flip, lean: me.moving ? 0 : Math.sin(t * 2) * 0.012 }); if (flowersGot) for (let i = 0; i < Math.min(7, Math.ceil(flowersGot / 5)); i++) swFlower(me.x + (me.flip ? -1 : 1) * (40 + i % 3 * 11) * k, me.y - (128 + Math.floor(i / 3) * 13 + (i % 2) * 6) * k, 9 * k, i, i < 3); if (hasPie) { ctx.save(); ctx.translate(me.x - (me.flip ? -1 : 1) * 46 * k, me.y - 112 * k); swPie(1.0 * k, t); ctx.restore(); } }]);
      if (phase === 'church' && phT > 5) { const m = [['proctor_t', SW_CHURCH + 1300, SW_CHURCH + 690, 800, 5], ['g3_t', SW_CHURCH + 1450, SW_CHURCH + 850, 730, 6], ['baker_t', SW_CHURCH + 1560, SW_CHURCH + 900, 880, 6.5], ['a6_t', SW_CHURCH + 1600, SW_CHURCH + 1010, 790, 7], ['book_t', SW_CHURCH + 1800, SW_CHURCH + 1080, 890, 7.6], ['duck_t', SW_CHURCH + 1850, SW_CHURCH + 1130, 740, 8], ['g1_t', SW_CHURCH - 900, SW_CHURCH - 60, 740, 8.4], ['scot_t', SW_CHURCH - 1100, SW_CHURCH - 130, 860, 9]];
        for (const [n, x0, x1, y, at] of m) { if (phT < at) continue; const k = swEase((phT - at) / 4.2), x = swMix(x0, x1, k), d = swDepth(y); list.push([y, () => { swShadow(x, y, 54); swChar(n, x, y, swTall(n) * d, { flip: x0 > x1, walk: k < 1 ? phT * 4 : null, sway: 0.05, lean: Math.sin(t * 2.2 + x0) * 0.03 }); swHalo(x, y - swTall(n) * d - 24, d, t + x0); }]); } }
      list.sort((a, b) => a[0] - b[0]); for (const l of list) l[1]();
      for (const f of flies) swButterfly(f.x, f.y, 1.4, t + f.p, f.c); bits.draw();
      if (hold && phase === 'walk') { const w = s2w(hold.x, hold.y); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(w.x, clamp(w.y, 712, SW_ROAD.bot), 30 + Math.sin(t * 9) * 4, 11, 0, 0, 7); ctx.stroke(); }
      ctx.restore();
      if (tint > 0.5 && phase === 'church') { const k = (tint - 0.5) * 2; const g = ctx.createRadialGradient(W / 2, H * 0.6, 260, W / 2, H * 0.6, 760); g.addColorStop(0, 'rgba(20,0,40,0)'); g.addColorStop(1, `rgba(20,0,40,${0.6 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      { const said = []; for (const b of bub.slice().reverse()) { const h = headOf(b), hx = clamp((h.x - camX) * Z, 130, W - 130), hy = clamp((h.y - camY) * Z, 136, 566); if (said.some((q) => Math.abs(q[0] - hx) < 350 && Math.abs(q[1] - hy) < 110)) continue; said.push([hx, hy]); bubble(b.text, clamp((h.x - camX) * Z, 130, W - 130), clamp((h.y - camY) * Z - 6, 130, 560), 340); } }
      if (phase === 'walk') {
        ctx.fillStyle = 'rgba(255,248,240,0.85)'; rrect(18, 16, 250, 58, 29); ctx.fill(); ctx.strokeStyle = '#d8618c'; ctx.lineWidth = 3; ctx.stroke(); swFlower(50, 44, 12, 0, false, t * 0.4); swHeart(168, 46, 13); ctx.fillStyle = '#6a3a5a'; ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(flowersGot, 74, 47); ctx.fillText(hellos + '/9', 190, 47);
        if (t < 7) { ctx.globalAlpha = Math.min(1, (7 - t) * 2, t * 2); swScript('Touch where you want John Wesley to walk', W / 2, 640, 42 * Math.min(UI, 1.15), '#fff', '#d8618c', 0.2); ctx.globalAlpha = 1; }
      }
      swSkip(); if (t < 0.6) { ctx.fillStyle = `rgba(255,255,255,${1 - t / 0.6})`; ctx.fillRect(0, 0, W, H); }
    },
    down(x, y) { if (phase === 'walk' && !swSkipHit(x, y)) hold = { x, y }; },
    move(x, y) { if (hold) { hold.x = x; hold.y = y; } },
    up() { hold = null; },
    tap(x, y) {
      if (swSkipHit(x, y)) { if (phase === 'walk') { me.x = SW_CHURCH + 380; me.y = 800; pals.forEach(p => { p.x = me.x + p.dx; p.y = 800 + p.dy; }); camX = me.x - 500; churchStart(); } else done(); return; }
      if (phase !== 'walk') return; const w = s2w(x, y);
      for (const h of homes) for (const p of h.ppl) if (Math.abs(w.x - p.x) < 55 && w.y < p.y + 10 && w.y > p.y - swTall(p.n)) { const L = SL[h.key][2]; say(p.n, L[h.taps++ % L.length], { x: p.x, y: p.y - swTall(p.n) * 0.86 }); for (let i = 0; i < 4; i++) bits.add({ x: p.x + rand(-30, 30), y: p.y - swTall(p.n) * 0.8, vy: rand(-140, -70), vx: rand(-40, 40), max: 1, r: rand(8, 14), kind: 'heart' }); if (p.n === 'scot') swFx('bagpipe', 0.7); if (p.n === 'duck') swFx('quack', 0.7); return; }
    },
    debug: () => ({ x: me.x, phase, phT, hellos, flowersGot }),
  };
}
function swPie(s, t) { if (swHas('pie')) ctx.drawImage(SW_IMG.pie, -48 * s, -26 * s, 96 * s, 51 * s); }   // hot out of the oven
function swHalo(x, y, k, t) {   // everybody the posse gets, gets one of these
  y += Math.sin(t * 3) * 3; const w = 92 * k; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.3; swSmall('halo', x, y, w * 1.12); ctx.restore(); swSmall('halo', x, y, w);
}
