// =====================================================================
//  THE SAVAGE BASTARD  -  Main Street of Allen Gulch (the map screen)
//  Swipe to stroll down the street, tap a person to hear them out,
//  tap a glowing sign to play their game.
// =====================================================================

// (What people say when you tap them, and their catchphrases, is in lines.js)
// Cartoon babble voices. snd: 'aah' or 'ooh' (real sung voice samples), pitch: 1 = normal, lower = deeper,
// speed: syllables per second, wobble: how much the pitch jumps around, gruff: muffled/gravelly.
const TOWN_VOICES = {
  jimmy:  { snd: 'aah', pitch: 0.62, speed: 6.5, wobble: 0.10, gruff: 1 },
  nancy:  { snd: 'aah', pitch: 1.05, speed: 8.5, wobble: 0.08 },
  angel:  { snd: 'ooh', pitch: 1.15, speed: 7.5, wobble: 0.14 },
  jerry:  { snd: 'aah', pitch: 1.55, speed: 12,  wobble: 0.28 },
  janet:  { snd: 'ooh', pitch: 1.35, speed: 9,   wobble: 0.22 },
  wes:    { snd: 'aah', pitch: 0.55, speed: 5,   wobble: 0.06, gruff: 1 },
  german: { snd: 'ooh', pitch: 0.7,  speed: 3,   wobble: 0.05, max: 1 },
  dusty:  { snd: 'aah', pitch: 0.75, speed: 7,   wobble: 0.02 },
  stache: { snd: 'aah', pitch: 0.42, speed: 10,  wobble: 0.18, gruff: 1 },
};

// Which games are open, and who opens them. The rest say "coming soon".
const TOWN_GAMES = {
  jimmy: { name: 'Lake Day', medal: 'lake', start: () => go(Lake()), done: () => save.lakeDone },
  jerry: { name: 'Hey, Loser!', medal: 'jerry', start: () => { Weapons.used = null; go(JerryOpening()); }, done: () => save.jerryDone },
  german: { name: 'Happy Birds', medal: 'birds', start: () => go(HappyBirdsMenu()), done: () => save.birdsDone },
  janet: { name: 'Lunch Rush', medal: 'lunch', start: () => go(LunchMenu()), done: () => save.lunchDone },
  wes: { name: 'A Stroll in the Park', medal: 'stroll', start: () => go(BandMenu()), done: () => save.strollDone },
  ...(RC_LIVE ? { dusty: { name: 'The Colonel Sanders', medal: 'race', start: () => go(RaceMenu()), done: () => save.raceDone } } : {}),
  angel: { name: 'Pick Your Poison', medal: 'remedy', start: () => go(RemedyMenu()), done: () => save.remedyDone },
  house: { name: 'Carlsbad', medal: 'fixer', start: () => go(FixerMenu()), done: () => save.fixerDone },
};

// ---------- layout (spots in the Main Street painting, 4032 x 1022) ----------
// x = where the person stands; in = how tall they are in real life (inches, hat not counted); b = their building [left, right]
// Max (2026-12-22): Jimmy and Dusty are 6'4", Wes is 5'10". Everyone should fit under the porches.
// WHICH STREET (Max, v86 notes): 'shops' = the opening's shop pictures in Max's order
// (Mark, Wes and Germán, Janet, Angel and Dusty, Nancy, Jimmy, then Stef's shop at the end; Carlsbad's lot first, the Mustache by Jimmy),
// built by art/street2/build.py into intro/street2.webp. 'painting' = the old Main Street painting. To switch back, put 'painting'.
const TOWN_STREET = 'shops';
const TOWN_SHOPS = TOWN_STREET === 'shops';
const TOWN_IMG = TOWN_SHOPS ? (() => { const im = new Image(); im.src = 'intro/street2.webp?v=3'; return im; })() : null;
const TOWN_TW = TOWN_SHOPS ? 9110 : 4032, TOWN_TH = TOWN_SHOPS ? 940 : 1022;
// The street picture is wider than many tablets' graphics chips can hold in one piece, so it's drawn from upright strips.
const TOWN_STRIP = 1500;
let townStrips = null;
function townStreetDraw(sx, sy, sw, sh) {
  if (!townStrips) {
    townStrips = [];
    for (let x = 0; x < TOWN_IMG.naturalWidth; x += TOWN_STRIP) {
      const c = document.createElement('canvas'), w = Math.min(TOWN_STRIP + 2, TOWN_IMG.naturalWidth - x); c.width = w; c.height = TOWN_IMG.naturalHeight;   // 2 px overlap hides the seams
      c.getContext('2d').drawImage(TOWN_IMG, x, 0, w, c.height, 0, 0, w, c.height); townStrips.push({ x, w, c });
    }
  }
  const k = W / sw;
  for (const q of townStrips) {
    const a = Math.max(sx, q.x), b = Math.min(sx + sw, q.x + q.w); if (b <= a) continue;
    ctx.drawImage(q.c, a - q.x, sy, b - a, sh, (a - sx) * k, 0, (b - a) * k, H);
  }
}
// The big move sheets: only the people near the screen keep theirs unpacked, and each person's current picture
// is copied to a small canvas, so a big sheet is touched only when the picture changes.
const townCells = {};
function townCellNear(name, near) {
  const c = townCells[name] || (townCells[name] = { i: -1, cv: null, bmp: null, busy: false, near: false });
  c.near = near;
  if (near && !c.bmp && !c.busy && window.createImageBitmap) {
    c.busy = true;
    fetch(INTRO_IMG[name].src).then(r => r.blob()).then(b => createImageBitmap(b)).then(b => { if (c.near) c.bmp = b; else b.close(); c.busy = false; }, () => { c.busy = 'failed'; });   // failed = draw from the plain picture
  } else if (!near && c.bmp) { c.bmp.close(); c.bmp = null; }
}
function townCellDraw(spec, i, x, feetY, h, sy) {
  const [name, n, ax, pf, cols] = spec, img = INTRO_IMG[name], c = townCells[name], cw = img.naturalWidth / cols, ch = img.naturalHeight / Math.ceil(n / cols);
  if (!c.cv) { c.cv = document.createElement('canvas'); c.cv.width = cw; c.cv.height = ch; }
  if (c.i !== i) { const g = c.cv.getContext('2d'); g.clearRect(0, 0, cw, ch); g.drawImage(c.bmp || img, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch, 0, 0, cw, ch); c.i = i; }
  const dh = h / pf, dw = dh * cw / ch;
  ctx.save(); ctx.translate(x, feetY); ctx.scale(1, sy); ctx.drawImage(c.cv, -dw * ax, -dh, dw, dh); ctx.restore();
}
const TOWN_ZOOM = TOWN_SHOPS ? 1.0 : 1.3;   // how close the camera is to the buildings (1 = whole picture fits top to bottom)
const TOWN_INCH = (TOWN_SHOPS ? 360 : 288) / 76;   // picture pixels per inch: a 6'4" man reaches just under the porch roofs
const TOWN_PEOPLE_PAINTING = [
  { key: 'jimmy',  name: 'Marshal Jimmy',  x: 290,  in: 76, b: [80, 460] },
  { key: 'nancy',  name: 'Nancy',          x: 770,  in: 66, b: [470, 940] },
  { key: 'angel',  name: 'Angel',          x: 1110, in: 67, b: [945, 1330] },
  { key: 'jerry',  name: 'Jerry Mark',     x: 1395, in: 70, b: [1330, 1460] },
  { key: 'janet',  name: 'Miss Janet',     x: 1720, in: 65, b: [1460, 1940] },
  { key: 'wes',    name: 'Wes',            x: 2085, in: 70, b: [1950, 2190], plateX: 1992 },
  { key: 'german', name: 'Germán',         x: 2265, in: 68, b: [2190, 2400], plateX: 2300 },
  { key: 'dusty',  name: 'Colonel Dusty',  x: 2640, in: 76, b: [2400, 2900] },
  { key: 'house',  name: 'The Homestead',  x: 3035, in: 82, b: [2900, 3170], plateX: 3000 },
  { key: 'savage', name: 'The Savage Bastard', x: 3300, in: 0, b: [3170, 3660], plateX: 3345, noPlate: true },
  { key: 'stache', name: 'The Mustache',   x: 3780, in: 60, b: [3660, 4032] },
];
const TOWN_PEOPLE_SHOPS = [
  { key: 'house',  name: 'The Homestead',  x: 190,  in: 82, b: [0, 600], plateX: 230 },
  { key: 'savage', name: 'The Savage Bastard', x: 1000, in: 0, b: [600, 1360], noPlate: true },
  { key: 'jerry',  name: 'Jerry Mark',     x: 2080, in: 70, b: [1360, 2800] },
  { key: 'wes',    name: 'Wes',            x: 3150, in: 70, b: [2800, 3360] },
  { key: 'german', name: 'Germán',         x: 3560, in: 68, b: [3360, 3890] },
  { key: 'janet',  name: 'Miss Janet',     x: 4390, in: 65, b: [3890, 4880] },
  { key: 'angel',  name: 'Angel',          x: 5420, in: 67, b: [4880, 5620] },
  { key: 'dusty',  name: 'Colonel Dusty',  x: 5800, in: 76, b: [5620, 6330] },
  { key: 'nancy',  name: 'Nancy',          x: 6649, in: 66, b: [6330, 6985] },
  { key: 'jimmy',  name: 'Marshal Jimmy',  x: 7305, in: 76, b: [6985, 7480] },
  { key: 'stache', name: 'The Mustache',   x: 7620, in: 60, b: [7480, 7730] },   // next to Jimmy: he's Jimmy's mustache
];
const TOWN_PEOPLE = TOWN_SHOPS ? TOWN_PEOPLE_SHOPS : TOWN_PEOPLE_PAINTING;
// Things placed in old-painting spots (medal prizes, Wes's sparks) move to the same building on the new street.
// [old painting left, right] -> [new street left, right]; y: the porches are 1.25x bigger and the street sits 40 lower.
const TOWN_OLDK = TOWN_SHOPS ? 1.25 : 1;
const TOWN_REMAP = [
  [0, 470, 7090, 7718, 0], [470, 945, 6330, 6991, 0], [945, 1330, 4898, 5595, 0], [1330, 1460, 1407, 2809, 0],
  [1460, 1945, 3895, 4885, 0], [1945, 2400, 2853, 3841, 0], [2400, 2900, 5669, 6313, 0], [2900, 4032, 0, 1415, 1],
];
function townOld(x, y) {
  if (!TOWN_SHOPS) return { x, y };
  const r = TOWN_REMAP.find(r => x < r[1]) || TOWN_REMAP[TOWN_REMAP.length - 1];
  return { x: r[2] + (x - r[0]) / (r[1] - r[0]) * (r[3] - r[2]), y: y * 1.25 - (r[4] ? 217.5 : 267.5) };
}
// medal prizes that sit up on a roof or sign get their own spot on the new street: old 'x,y' -> new [x, y]
const TOWN_SPOTS = {
  '165,362': [7585, 560],    // trophy fish: on the jail wall, right of the door
  '330,300': [7130, 250],     // gold star: left end of the JAIL sign
  '2660,372': [5991, 186],   // hog in the stable hayloft
  '2100,352': [3015, 382],   // clay sparrow on the blacksmith porch roof
  '2180,352': [3160, 380],   // roadrunner
  '2300,262': [3450, 190],   // turkey up on the false front
  '1880,455': [4575, 310],   // Best in the West ribbon on the JANET'S sign
  '1555,862': [2450, 866],   // Lava soap crate by the hardware store
  '2440,858': [3780, 866],   // horseless carriage by the blacksmith
};
for (const p of TOWN_PEOPLE) p.h = p.in * TOWN_INCH;
const townAnim = k => TOWN_MOVES[k] || INTRO_ANIM[k];   // Main Street's own long moves (intro.js) go before the short ones
const TOWN_PET_SCALE = 0.6;            // pets shrank with the people
const TOWN_FEET = TOWN_SHOPS ? 870 : 910;   // where everyone's boots touch the street, in the picture
const TOWN = { camX: null, music: null };   // remembers where you were on the street

// Quiet background music: the middle of the theme song (from 8s to 40s), looped.
const TOWN_MUSIC = { from: 8, to: 40, volume: 0.32 };
function townMusicStart() {
  if (TOWN.music || !ac || ac.state !== 'running' || !IN_TRACK.buf) return;
  try {
    const src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = IN_TRACK.buf; src.loop = true; src.loopStart = TOWN_MUSIC.from; src.loopEnd = TOWN_MUSIC.to;
    g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(TOWN_MUSIC.volume, ac.currentTime + 2.5);
    src.connect(g); g.connect(bus('music')); src.start(0, TOWN_MUSIC.from);
    TOWN.music = { src, g };
  } catch (e) {}
}
const TOWN_VOX = { raw: {}, buf: {} };
for (const n of ['aah', 'ooh']) fetch('voice/' + n + '.mp3?v=1').then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) TOWN_VOX.raw[n] = b; }).catch(() => {});
function townVoxReady() {
  if (!ac) return;
  for (const n in TOWN_VOX.raw) if (!TOWN_VOX.buf[n] && !TOWN_VOX.raw[n].busy) {
    TOWN_VOX.raw[n].busy = true;
    try { ac.decodeAudioData(TOWN_VOX.raw[n].slice(0), b => { TOWN_VOX.buf[n] = b; }, () => {}); } catch (e) {}
  }
}
// babble a line: one sung syllable per word chunk, in that person's voice
function townBabble(key, text) {
  if (voiceSay(key, text)) return;   // Max's own recording, if there is one (voice.js)
  const v = TOWN_VOICES[key]; if (!v || !ac || ac.state !== 'running') return;
  const other = v.snd === 'aah' ? 'ooh' : 'aah', main = TOWN_VOX.buf[v.snd]; if (!main) return;
  const words = text.replace(/[^A-Za-z' ]/g, ' ').split(/\s+/).filter(Boolean);
  let n = Math.max(1, Math.min(16, Math.round(words.reduce((a, w) => a + Math.max(1, w.length / 3.2), 0))));
  if (v.max) n = Math.min(n, v.max);
  const ask = /\?\s*$/.test(text), shout = /!\s*$/.test(text);
  const out = ac.createGain(); out.gain.value = v.gruff ? 5 : 3.2;
  let dest = out;
  if (v.gruff) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; out.connect(f); f.connect(bus('voice')); }
  else out.connect(bus('voice'));
  let t = ac.currentTime + 0.03;
  for (let i = 0; i < n; i++) {
    const len = (0.75 + Math.random() * 0.5) / v.speed, last = i === n - 1;
    const src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = (Math.random() < 0.3 && TOWN_VOX.buf[other]) || main;
    let rate = v.pitch * (1 + (Math.random() * 2 - 1) * v.wobble) * (1 - i / n * 0.08);
    if (last && ask) rate *= 1.25; if (last && shout) rate *= 1.12;
    src.playbackRate.setValueAtTime(rate, t);
    if (v.gruff) src.detune.setValueAtTime(-40, t);
    const dur = last ? len * 1.6 : len * 0.85;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(shout ? 1 : 0.8, t + 0.015); g.gain.setValueAtTime(shout ? 1 : 0.8, t + dur * 0.6); g.gain.linearRampToValueAtTime(0, t + dur);
    src.connect(g); g.connect(dest); src.start(t, 0.06, dur + 0.05);
    t += len + (words.length > 3 && i % 3 === 2 ? 0.05 : 0);
  }
  setTimeout(() => { try { out.disconnect(); } catch (e) {} }, (t - ac.currentTime + 1) * 1000);
  const m = TOWN.music;   // turn the music down while someone talks
  if (m) { try { m.g.gain.cancelScheduledValues(ac.currentTime); m.g.gain.setTargetAtTime(TOWN_MUSIC.volume * 0.4, ac.currentTime, 0.05); m.g.gain.setTargetAtTime(TOWN_MUSIC.volume, t + 0.2, 0.4); } catch (e) {} }
}
function townMusicStop() {
  const m = TOWN.music; if (!m) return; TOWN.music = null;
  try { m.g.gain.cancelScheduledValues(ac.currentTime); m.g.gain.setTargetAtTime(0, ac.currentTime, 0.15); setTimeout(() => { try { m.src.stop(); m.g.disconnect(); } catch (e) {} }, 1200); } catch (e) {}
}

function Town() {
  voiceLoad(VOICE_PETS);
  const z = H / TOWN_TH * TOWN_ZOOM, halfW = W / 2 / z, camY = TOWN_TH - H / 2 / z;   // street kept at the bottom of the screen
  const minX = halfW, maxX = TOWN_TW - halfW;
  const clampX = x => Math.max(minX, Math.min(maxX, x));
  let camX = TOWN.camX === null ? minX : clampX(TOWN.camX);
  let vel = 0, drag = null, t = 0, fadeIn = 1, leaving = null, hintA = TOWN.camX === null ? 1 : 0, dragged = false;
  let fx = null, tumble = null, nextTumble = 4;
  const parts = [];
  const st = {};                        // per person: { gag: seconds since a gag started, say: text, sayT, next: next idle gag }
  let lastMove = performance.now();     // moves run on the real clock, so a slow device skips pictures instead of playing in slow motion
  for (const p of TOWN_PEOPLE) st[p.key] = { gag: -1, say: null, sayT: 0, next: rand(0.4, 1.5), shake: 0 };
  const bOpening = { x: W - 380, y: 18, w: 200, h: 58 }, bTitle = { x: W - 168, y: 18, w: 150, h: 58 }, bMedals = { x: 18, y: 18, w: 190, h: 58 }, bSettings = { x: W - 590, y: 18, w: 196, h: 58 };
  // new changes in town since last visit: glide there and make them sparkle
  if (TOWN_SHOPS && !TOWN.moved) {   // pets and cats move to their owners' shops on the new street
    TOWN.moved = true;
    const home = { poodle: [5300, 110], bigdog: [6060, 120], janetdog: [4230, 90], W: [2990, 25], M: [3380, 30], G: [3700, 15], O: [3260, 30] };
    for (const p of PETS.concat(CATS)) { const h = home[p.key]; if (h) { p.home = h[0]; p.roam = h[1]; } }
  }
  const pets = TownPets(), cats = TownCats();
  const fresh = townChangesNew(); let freshT = fresh.length ? 6 : 0, freshI = 0;
  const freshX = c => townOld(c.x, 0).x;
  if (fresh.length) { camX = clampX(freshX(fresh[0])); townChangesSeen(fresh); }

  const w2s = (x, y) => ({ x: (x - camX) * z + W / 2, y: (y - camY) * z + H / 2 });
  const s2w = sx => (sx - W / 2) / z + camX;
  const wOld = (x, y) => { const q = townOld(x, y); return w2s(q.x, q.y); };   // old-painting spot -> screen
  const wPet = (x, y) => w2s(x, TOWN_SHOPS ? y * 1.25 - 267.5 : y);          // pets keep old heights, new x
  const spot = (x, y) => { const q = TOWN_SHOPS && TOWN_SPOTS[x + ',' + y]; return q ? w2s(q[0], q[1]) : null; };

  function gagFrame(p, s) {
    const a = townAnim(p.key); if (!a) return 0;
    if (s.gag < 0) return 0;
    if (a.seq) return inSeq(a, s.gag);
    return 0;
  }
  function plank(x, y, w, h, glow) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rrect(x + 6, y + 7, w, h, 9); ctx.fill();
    const pg = ctx.createLinearGradient(0, y, 0, y + h);
    if (glow) { pg.addColorStop(0, '#ffe08a'); pg.addColorStop(1, '#d99a2b'); } else { pg.addColorStop(0, '#9a6434'); pg.addColorStop(1, '#6b3f1c'); }
    ctx.fillStyle = pg; rrect(x, y, w, h, 9); ctx.fill();
    ctx.strokeStyle = glow ? 'rgba(120,60,0,0.25)' : 'rgba(40,20,5,0.35)'; ctx.lineWidth = 2;
    for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + 12, y + i * h / 3); ctx.bezierCurveTo(x + w * 0.3, y + i * h / 3 - 3, x + w * 0.7, y + i * h / 3 + 4, x + w - 12, y + i * h / 3); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(x, y, w, h, 9); ctx.stroke();
    ctx.fillStyle = '#c9c2b0'; ctx.lineWidth = 2;
    for (const nx of [x + 11, x + w - 11]) { ctx.beginPath(); ctx.arc(nx, y + h / 2, 4, 0, 7); ctx.fill(); ctx.stroke(); }
  }
  function woodButton(b, label) {
    plank(b.x, b.y, b.w, b.h, false);
    inText(label, b.x + b.w / 2, b.y + b.h / 2 + 2, 28, '#ffe7a8', IN_RYE, 6);
  }
  // the name plate at someone's feet; returns its box (screen) for tapping
  function namePlate(p, sx) {
    const game = TOWN_GAMES[p.key], s = st[p.key];
    const ny = H - 92 + Math.sin(s.shake * 40) * s.shake * 6;
    ctx.font = '27px ' + IN_RYE; const nw = Math.max(150, ctx.measureText(p.name).width + 46);
    plank(sx - nw / 2, ny, nw, 44, false);
    inText(p.name, sx, ny + 24, 27, '#ffe7a8', IN_RYE, 6);
    const md = game && game.medal ? medalOf(game.medal) : 0;
    const ry = ny + 46, label = game ? (md ? '      ' : game.done() ? '✔ ' : '▶ ') + game.name : 'coming soon';
    if (game) {
      const pulse = 1 + Math.sin(t * 4 + p.x) * 0.045;
      ctx.save(); ctx.translate(sx, ry + 20); ctx.scale(pulse, pulse);
      const fs = game.name.length > 14 ? 19 : 26;   // long names get smaller letters, so the signs don't bump
      ctx.font = fs + 'px ' + IN_RYE; const gw = ctx.measureText(label).width + (fs < 26 ? 36 : 50);
      ctx.shadowColor = 'rgba(255,210,80,0.9)'; ctx.shadowBlur = 18 + Math.sin(t * 4) * 8;
      plank(-gw / 2, -21, gw, 42, true); ctx.shadowBlur = 0;
      inText(label, 0, 2, fs, '#fff', IN_RYE, 6);
      if (md) drawMedal(-gw / 2 + (fs < 26 ? 26 : 34), 4, 15, md, t + p.x);
      ctx.restore();
      return { x: sx - nw / 2 - 20, y: ny - 10, w: nw + 40, h: 110 };
    }
    ctx.font = `italic bold ${Math.round(19 * UI)}px Georgia, serif`; const cw = ctx.measureText(label).width + 30;
    ctx.fillStyle = '#f4e4bc'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx - cw / 2 - 12, ry); ctx.lineTo(sx + cw / 2 + 12, ry); ctx.lineTo(sx + cw / 2, ry + 15); ctx.lineTo(sx + cw / 2 + 12, ry + 30);
    ctx.lineTo(sx - cw / 2 - 12, ry + 30); ctx.lineTo(sx - cw / 2, ry + 15); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a3a1a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, sx, ry + 16);
    return { x: sx - nw / 2 - 20, y: ny - 10, w: nw + 40, h: 90 };
  }
  function say(p, lineKey) {
    const s = st[p.key], lines = TOWN_LINES[lineKey || p.key];
    let line = pick(lines); if (lines.length > 1) while (line === s.say) line = pick(lines);
    if (!lineKey && TOWN_CATCH[p.key] && (!s.taps || Math.random() < 0.34)) line = TOWN_CATCH[p.key];
    else if (!lineKey && s.taps) {   // after medals, people talk about them now and then
      const ml = MEDAL_LINES.filter(l => l[2] === p.key && medalOf(l[0]) >= l[1]).map(l => l[3]);
      if (ml.length && Math.random() < 0.5) line = pick(ml);
    }
    s.taps = (s.taps || 0) + 1;
    if (!lineKey) townBabble(p.key, line);
    s.say = line; s.sayT = 3.2; s.gag = 0; s.shake = 0.5;
    if (p.key === 'wes') for (let i = 0; i < 20; i++) parts.push({ ...(q => ({ wx: q.x, wy: q.y }))(townOld(2268, 735)), vx: rand(-300, 300), vy: -rand(150, 500), g: 900, life: 0, max: rand(0.4, 0.9), r: rand(2, 5), kind: 'spark' });
  }
  function enter(p) {
    if (leaving) return;
    const s = st[p.key]; s.gag = 0; s.shake = 0.5;
    s.say = TOWN_CATCH[p.key]; s.sayT = 1.2; townBabble(p.key, s.say);
    townMusicStop();
    leaving = { p, k: 0, from: camX, to: clampX(p.x) };
  }

  return {
    update(dt) {
      t += dt; fadeIn = Math.max(0, fadeIn - dt * 1.4);
      if (!leaving) { introTrackReady(); townMusicStart(); townVoxReady(); }
      if (!fx && INTRO_IMG.town.complete && INTRO_IMG.town.naturalWidth) fx = introPrep();
      if (leaving) {
        leaving.k += dt / 0.9; camX = inLerp(leaving.from, leaving.to, inEaseIO(Math.min(1, leaving.k * 1.4)));
        if (leaving.k >= 1) { for (const n in townCells) townCellNear(n, false); TOWN.camX = camX; TOWN_GAMES[leaving.p.key].start(); }
        return;
      }
      if (!drag) { camX += vel * dt; vel *= Math.pow(0.04, dt); if (Math.abs(vel) < 5) vel = 0; }
      const c = clampX(camX); if (c !== camX) { camX = c; vel = 0; }
      TOWN.camX = camX;
      if (dragged) hintA = Math.max(0, hintA - dt * 1.5);
      if (freshT > 0) {
        freshT -= dt; if (dragged) freshT = Math.min(freshT, 0.6);
        const per = 6 / fresh.length, i = clamp(Math.floor((6 - freshT) / per), 0, fresh.length - 1);
        if (i !== freshI) { freshI = i; vel = 0; }
        if (!drag) camX = inLerp(camX, clampX(freshX(fresh[freshI])), Math.min(1, dt * 3));
      }
      const now = performance.now(), mdt = clamp((now - lastMove) / 1000, 0, 0.25); lastMove = now;
      for (const p of TOWN_PEOPLE) {
        const s = st[p.key], off = Math.abs(w2s(p.x, 0).x - W / 2), mv = (townAnim(p.key) || {}).gag;
        if (mv && /_move$/.test(mv[0])) townCellNear(mv[0], off < W * 1.1);
        if (off > W / 2 + 150) { s.gag = -1; s.next = rand(0.4, 1.5); }      // off the screen: ready to start soon after you walk up
        else if (s.gag >= 0) { s.gag += mdt; if (s.gag > ((townAnim(p.key) || {}).end || 3.4)) { s.gag = -1; s.next = rand(2, 5); } }
        else if ((s.next -= mdt) <= 0) s.gag = 0;          // now and then, people do their thing on their own
        s.sayT = Math.max(0, s.sayT - dt); s.shake = Math.max(0, s.shake - dt);
      }
      pets.update(dt); cats.update(dt);
      // tumbleweed
      nextTumble -= dt;
      if (!tumble && nextTumble <= 0) tumble = { x: -120, y: H - 140, rot: 0, vx: rand(260, 360), hop: 0 };
      if (tumble) { tumble.x += tumble.vx * dt; tumble.rot += tumble.vx * dt / 60; tumble.hop += dt * 5; if (tumble.x > W + 150) { tumble = null; nextTumble = rand(9, 16); } }
      // drifting dust
      if (Math.random() < dt * 3) parts.push({ wx: s2w(rand(0, W)), wy: TOWN_FEET + rand(-50, 100), vx: rand(20, 60), vy: -rand(5, 20), g: 0, life: 0, max: rand(2, 3.5), r: rand(30, 70), kind: 'dust' });
      for (const q of parts) { q.life += dt; q.wx += q.vx * dt; q.wy += q.vy * dt; q.vy += q.g * dt; }
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life > parts[i].max) parts.splice(i, 1);
    },
    draw() {
      ctx.fillStyle = '#e8c48a'; ctx.fillRect(0, 0, W, H);
      if (TOWN_SHOPS) { if (TOWN_IMG.complete && TOWN_IMG.naturalWidth) { const vw = W / z, vh = H / z; townStreetDraw(camX - vw / 2, camY - vh / 2, vw, vh); } }
      else inTown({ x: camX, y: camY, z }, 0);
      drawTownChanges(wOld, z * TOWN_OLDK, t, freshT > 0 ? fresh : null, spot);
      const hits = [];
      // people (left to right), with shadows
      for (const p of TOWN_PEOPLE) {
        const s = st[p.key], f = w2s(p.x, TOWN_FEET), hS = p.h * z;
        if (f.x < -300 || f.x > W + 300) continue;
        if (p.key === 'savage') continue;   // no wanted poster on the empty lot (Max, v86 notes); tapping the lot still gets a line
        if (p.key === 'house') { fxHouse(f.x, f.y - 45 * z * TOWN_OLDK, t, 0.85 * z * TOWN_OLDK); { const k = z * TOWN_OLDK; hits.push({ p, box: { x: f.x - 130 * k, y: f.y - 320 * k, w: 260 * k, h: 290 * k } }); } continue; }   // the homestead on the first lot (Carlsbad)
        const a = townAnim(p.key), spec = a && (a.gag);
        const bob = Math.sin(t * 2.4 + p.x) * 0.008, sq = s.shake > 0.3 ? 1 - Math.sin((0.5 - s.shake) / 0.2 * Math.PI) * 0.04 : 1;
        ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(f.x, f.y + 4, hS * 0.22, 11, 0, 0, 7); ctx.fill();
        if (spec && /_move$/.test(spec[0]) && INTRO_IMG[spec[0]].naturalWidth && townCells[spec[0]]) townCellDraw(spec, gagFrame(p, s), f.x, f.y, hS, (1 + bob) * sq);
        else if (spec && INTRO_IMG[spec[0]].naturalWidth) inFrame(spec, gagFrame(p, s), f.x, f.y, hS, { sy: (1 + bob) * sq });
        else if (a && a.walk && INTRO_IMG[a.walk[0]].naturalWidth) inFrame(a.walk, 0, f.x, f.y, hS, { sy: (1 + bob) * sq });   // big move sheet still loading
        hits.push({ p, box: { x: f.x - hS * 0.25, y: f.y - hS, w: hS * 0.5, h: hS } });
        // a few comic touches while they do their thing
        // (no cartoon words or bursts on Main Street: Max, v86 notes)
      }
      pets.draw(wPet, z * TOWN_PET_SCALE * TOWN_OLDK); cats.draw(wPet, z * TOWN_PET_SCALE * TOWN_OLDK);
      // sparks and dust
      for (const q of parts) {
        const sp = w2s(q.wx, q.wy), k = q.life / q.max;
        if (q.kind === 'spark') { ctx.fillStyle = `rgba(255,${180 + Math.random() * 60 | 0},60,${1 - k})`; ctx.beginPath(); ctx.arc(sp.x, sp.y, q.r, 0, 7); ctx.fill(); }
        else { ctx.fillStyle = `rgba(235,195,140,${0.16 * Math.sin(k * Math.PI)})`; ctx.beginPath(); ctx.arc(sp.x, sp.y, q.r * z, 0, 7); ctx.fill(); }
      }
      if (tumble && fx) inTumble(fx, tumble.x, tumble.y - Math.abs(Math.sin(tumble.hop)) * 40, tumble.rot, 110);
      // name plates on top of everything on the street
      const plates = [];
      for (const p of TOWN_PEOPLE) {
        if (p.noPlate) continue;
        const f = w2s(p.plateX || p.x, TOWN_FEET); if (f.x < -200 || f.x > W + 200) continue;
        plates.push({ p, box: namePlate(p, f.x) });
      }
      // speech bubbles
      for (const p of TOWN_PEOPLE) {
        const s = st[p.key]; if (!s.sayT || !s.say) continue;
        const f = w2s(p.x, TOWN_FEET); if (f.x < 0 || f.x > W) continue;
        const top = p.key === 'savage' ? f.y - 380 : f.y - p.h * z - 10;
        ctx.save(); ctx.globalAlpha = Math.min(1, s.sayT * 3); bubble(s.say, clamp(f.x, 60, W - 60), Math.max(150, top), 340); ctx.restore();
      }
      if (fx) {
        ctx.drawImage(fx.vig, 0, 0);
        ctx.save(); ctx.globalAlpha = 0.05; ctx.translate(Math.random() * 160, Math.random() * 160); ctx.fillStyle = fx.grainPat; ctx.fillRect(-160, -160, W + 160, H + 160); ctx.restore();
      }
      // edge arrows: there's more street this way
      for (const dir of [-1, 1]) {
        const more = dir < 0 ? camX > minX + 5 : camX < maxX - 5; if (!more || leaving) continue;
        const ax = dir < 0 ? 38 : W - 38, ay = H / 2 - 40, n = Math.sin(t * 4) * 6 * dir;
        ctx.save(); ctx.translate(ax + n, ay); ctx.scale(dir, 1);
        ctx.fillStyle = 'rgba(255,231,168,0.92)'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(-16, -30); ctx.lineTo(18, 0); ctx.lineTo(-16, 30); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      if (hintA > 0 && !(freshT > 0)) { ctx.save(); ctx.globalAlpha = hintA * (0.75 + Math.sin(t * 3) * 0.25); inText('←  swipe to stroll  →', W / 2 + 40, 175, 34, '#fff3d0', IN_RYE, 7); ctx.restore(); }
      woodButton(bOpening, 'Opening ▶'); woodButton(bTitle, 'Title'); woodButton(bMedals, 'Medals'); woodButton(bSettings, 'Settings');
      const tot = medalTotal(); if (tot) drawMedal(bMedals.x + bMedals.w + 26, bMedals.y + 38, 20, Math.min(3, Math.max(...MEDAL_GAMES.map(g => medalOf(g.key)))), t);
      if (freshT > 0) {
        ctx.save(); ctx.globalAlpha = Math.min(1, freshT * 2, (6 - freshT) * 3);
        const c = fresh[freshI]; inText('Allen Gulch changed!', W / 2, 120, 46, '#ffe14a'); inText(c.note, W / 2, 172, 32, '#fff3d0');
        ctx.restore();
      }
      ctx.font = '14px Georgia'; ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillText(VERSION, W - 10, H - 8);
      this.hits = hits; this.plates = plates;
      // fades
      let black = fadeIn;
      if (leaving) { black = Math.max(0, (leaving.k - 0.45) / 0.55); }
      if (black > 0) { ctx.fillStyle = `rgba(26,15,8,${Math.min(1, black)})`; ctx.fillRect(0, 0, W, H); }
      if (!fx || (TOWN_SHOPS && !(TOWN_IMG.complete && TOWN_IMG.naturalWidth))) inText('Loading Main Street...', W / 2, H / 2, 40);
    },
    down(x, y) { if (leaving) return; drag = { x, last: x, lt: performance.now(), moved: 0 }; vel = 0; },
    move(x) {
      if (!drag) return;
      const dx = x - drag.last, now = performance.now();
      drag.moved += Math.abs(dx); camX = clampX(camX - dx / z);
      const dtm = Math.max(1, now - drag.lt); vel = inLerp(vel, -dx / z / (dtm / 1000), 0.5);
      drag.last = x; drag.lt = now;
      if (drag.moved > 25) dragged = true;
    },
    up() { if (drag && performance.now() - drag.lt > 90) vel = 0; const was = drag; drag = null; this.wasDrag = was && was.moved > 25; },
    tap(x, y) {
      if (leaving || this.wasDrag) return;
      if (inside(bTitle, x, y)) { townMusicStop(); go(Title()); return; }
      if (inside(bSettings, x, y)) { townMusicStop(); go(SettingsScene(() => go(Menu()))); return; }
      if (inside(bMedals, x, y)) { townMusicStop(); go(MedalBoard(() => go(Menu()))); return; }
      if (inside(bOpening, x, y)) { townMusicStop(); go(openingScene()); return; }
      if (pets.tap(x, y) || cats.tap(x, y)) return;
      // name plates first, then people, then their buildings
      for (const h of (this.plates || [])) if (inside(h.box, x, y)) { TOWN_GAMES[h.p.key] ? enter(h.p) : say(h.p); return; }
      for (const h of (this.hits || []).slice().reverse()) if (inside(h.box, x, y)) { TOWN_GAMES[h.p.key] ? enter(h.p) : say(h.p); return; }
      const wx = s2w(x);
      for (const p of TOWN_PEOPLE) if (wx >= p.b[0] && wx < p.b[1] && y > 60) {
        if (TOWN_GAMES[p.key]) enter(p);
        else say(p, p.key === 'savage' ? 'lot' : null);
        return;
      }
    },
  };
}
