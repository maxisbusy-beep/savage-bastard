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
  house: { name: 'Carlsbad', medal: 'fixer', start: () => go(FixerMenu()), done: () => save.fixerDone },
};

// ---------- layout (spots in the Main Street painting, 4032 x 1022) ----------
// x = where the person stands; in = how tall they are in real life (inches, hat not counted); b = their building [left, right]
// Max (2026-12-22): Jimmy and Dusty are 6'4", Wes is 5'10". Everyone should fit under the porches.
const TOWN_ZOOM = 1.3;                 // how close the camera is to the buildings (1 = whole painting fits top to bottom)
const TOWN_INCH = 288 / 76;            // painting pixels per inch: a 6'4" man reaches just under the porch roofs
const TOWN_PEOPLE = [
  { key: 'jimmy',  name: 'Marshal Jimmy',  x: 290,  in: 76, b: [80, 460] },
  { key: 'nancy',  name: 'Nancy',          x: 770,  in: 66, b: [470, 940] },
  { key: 'angel',  name: 'Angel',          x: 1110, in: 67, b: [945, 1330] },
  { key: 'jerry',  name: 'Jerry Mark',     x: 1395, in: 70, b: [1330, 1460] },
  { key: 'janet',  name: 'Miss Janet',     x: 1720, in: 65, b: [1460, 1940] },
  { key: 'wes',    name: 'Wes',            x: 2085, in: 70, b: [1950, 2190], plateX: 1992 },
  { key: 'german', name: 'Germán',         x: 2265, in: 68, b: [2190, 2400], plateX: 2300 },
  { key: 'dusty',  name: 'Colonel Dusty',  x: 2640, in: 76, b: [2400, 2900] },
  { key: 'house',  name: 'The Homestead',  x: 3035, in: 82, b: [2900, 3170], plateX: 3000 },
  { key: 'savage', name: 'The Savage Bastard', x: 3300, in: 0, b: [3170, 3660], plateX: 3345 },
  { key: 'stache', name: 'The Mustache',   x: 3780, in: 60, b: [3660, 4032] },
];
for (const p of TOWN_PEOPLE) p.h = p.in * TOWN_INCH;
const TOWN_PET_SCALE = 0.6;            // pets shrank with the people
const TOWN_FEET = 910;                 // where everyone's boots touch the street, in the painting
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
  const z = H / IN_TH * TOWN_ZOOM, halfW = W / 2 / z, camY = IN_TH - H / 2 / z;   // street kept at the bottom of the screen
  const minX = halfW, maxX = IN_TW - halfW;
  const clampX = x => Math.max(minX, Math.min(maxX, x));
  let camX = TOWN.camX === null ? minX : clampX(TOWN.camX);
  let vel = 0, drag = null, t = 0, fadeIn = 1, leaving = null, hintA = TOWN.camX === null ? 1 : 0, dragged = false;
  let fx = null, tumble = null, nextTumble = 4;
  const parts = [];
  const st = {};                        // per person: { gag: seconds since a gag started, say: text, sayT, next: next idle gag }
  for (const n in INTRO_IMG) if (/_move$/.test(n)) INTRO_IMG[n].decode().catch(() => {});   // unpack the big sheets ahead of time, so nothing stutters
  for (const p of TOWN_PEOPLE) st[p.key] = { gag: -1, say: null, sayT: 0, next: rand(3, 12), shake: 0 };
  const bOpening = { x: W - 380, y: 18, w: 200, h: 58 }, bTitle = { x: W - 168, y: 18, w: 150, h: 58 }, bMedals = { x: 18, y: 18, w: 190, h: 58 }, bSettings = { x: W - 590, y: 18, w: 196, h: 58 };
  // new changes in town since last visit: glide there and make them sparkle
  const pets = TownPets(), cats = TownCats();
  const fresh = townChangesNew(); let freshT = fresh.length ? 6 : 0, freshI = 0;
  if (fresh.length) { camX = clampX(fresh[0].x); townChangesSeen(fresh); }

  const w2s = (x, y) => ({ x: (x - camX) * z + W / 2, y: (y - camY) * z + H / 2 });
  const s2w = sx => (sx - W / 2) / z + camX;

  function gagFrame(p, s) {
    const a = INTRO_ANIM[p.key]; if (!a) return 0;
    if (s.gag < 0) return 0;
    if (a.seq) return inSeq(a, s.gag);
    return s.gag > 0.3 && s.gag < 2.2 ? 1 + (Math.floor(s.gag * 8) % 2) : 0;   // Janet rings her bell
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
    if (p.key === 'savage' && !lineKey) { sfx('bang'); s.holed = true; } else sfx('swish');
    if (p.key === 'wes') for (let i = 0; i < 20; i++) parts.push({ wx: 2268, wy: 735, vx: rand(-300, 300), vy: -rand(150, 500), g: 900, life: 0, max: rand(0.4, 0.9), r: rand(2, 5), kind: 'spark' });
  }
  function enter(p) {
    if (leaving) return;
    sfx('coin'); const s = st[p.key]; s.gag = 0; s.shake = 0.5;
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
        if (leaving.k >= 1) { TOWN.camX = camX; TOWN_GAMES[leaving.p.key].start(); }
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
        if (!drag) camX = inLerp(camX, clampX(fresh[freshI].x), Math.min(1, dt * 3));
      }
      for (const p of TOWN_PEOPLE) {
        const s = st[p.key];
        if (s.gag >= 0) { s.gag += dt; if (s.gag > ((INTRO_ANIM[p.key] || {}).end || 3.4)) { s.gag = -1; s.next = rand(5, 14); } }
        else if ((s.next -= dt) <= 0) s.gag = 0;          // now and then, people do their thing on their own
        s.sayT = Math.max(0, s.sayT - dt); s.shake = Math.max(0, s.shake - dt);
      }
      pets.update(dt); cats.update(dt);
      // tumbleweed
      nextTumble -= dt;
      if (!tumble && nextTumble <= 0) tumble = { x: -120, y: H - 140, rot: 0, vx: rand(260, 360), hop: 0 };
      if (tumble) { tumble.x += tumble.vx * dt; tumble.rot += tumble.vx * dt / 60; tumble.hop += dt * 5; if (tumble.x > W + 150) { tumble = null; nextTumble = rand(9, 16); } }
      // drifting dust
      if (Math.random() < dt * 3) parts.push({ wx: s2w(rand(0, W)), wy: rand(860, 1010), vx: rand(20, 60), vy: -rand(5, 20), g: 0, life: 0, max: rand(2, 3.5), r: rand(30, 70), kind: 'dust' });
      for (const q of parts) { q.life += dt; q.wx += q.vx * dt; q.wy += q.vy * dt; q.vy += q.g * dt; }
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life > parts[i].max) parts.splice(i, 1);
    },
    draw() {
      ctx.fillStyle = '#e8c48a'; ctx.fillRect(0, 0, W, H);
      inTown({ x: camX, y: camY, z }, 0);
      drawTownChanges(w2s, z, t, freshT > 0 ? fresh : null);
      const hits = [];
      // people (left to right), with shadows
      for (const p of TOWN_PEOPLE) {
        const s = st[p.key], f = w2s(p.x, TOWN_FEET), hS = p.h * z;
        if (f.x < -300 || f.x > W + 300) continue;
        if (p.key === 'savage') {
          const sway = Math.sin(t * 1.7) * 0.03 + (s.gag >= 0 ? Math.sin(s.gag * 14) * 0.15 * Math.exp(-s.gag * 3) : 0);
          ctx.save(); ctx.translate(f.x, f.y - 360); ctx.scale(0.62, 0.62);
          inWanted(0, 0, sway, s.holed, s.gag >= 0 && s.gag < 1 ? 1 : 0); ctx.restore();
          hits.push({ p, box: { x: f.x - 100, y: f.y - 370, w: 200, h: 340 } });
          continue;
        }
        if (p.key === 'house') { fxHouse(f.x, f.y - 45 * z, t, 0.85 * z); hits.push({ p, box: { x: f.x - 130 * z, y: f.y - 320 * z, w: 260 * z, h: 290 * z } }); continue; }   // the homestead on the first lot (Carlsbad)
        const a = INTRO_ANIM[p.key], spec = a && (a.gag);
        const bob = Math.sin(t * 2.4 + p.x) * 0.008, sq = s.shake > 0.3 ? 1 - Math.sin((0.5 - s.shake) / 0.2 * Math.PI) * 0.04 : 1;
        ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(f.x, f.y + 4, hS * 0.22, 11, 0, 0, 7); ctx.fill();
        if (spec && INTRO_IMG[spec[0]].naturalWidth) inFrame(spec, gagFrame(p, s), f.x, f.y, hS, { sy: (1 + bob) * sq });
        else if (a && a.walk && INTRO_IMG[a.walk[0]].naturalWidth) inFrame(a.walk, 0, f.x, f.y, hS, { sy: (1 + bob) * sq });   // big move sheet still loading
        hits.push({ p, box: { x: f.x - hS * 0.25, y: f.y - hS, w: hS * 0.5, h: hS } });
        // a few comic touches while they do their thing
        if (p.key === 'wes') for (const hit of [2.62, 4.54]) if (s.gag > hit && s.gag < hit + 0.8) inBurst(f.x - hS * 0.55, f.y - hS * 0.78, 'CLANG!', (s.gag - hit) / 0.8);
        if (p.key === 'janet' && s.gag >= 0) inBurst(f.x - 90, f.y - hS - 10, 'DING!', (s.gag - 0.3) / 1.0, '#ffe680');
        if (p.key === 'jimmy' && s.gag >= 0) inBurst(f.x + 120, f.y - hS - 10, 'PING!', (s.gag - 1.75) / 0.9);
        if (p.key === 'stache' && s.gag > 1.95 && s.gag < 2.6) {
          ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
          for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2, r1 = 120 + (s.gag - 1.95) * 90, cy = f.y - hS * 0.55; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(an) * r1, cy + Math.sin(an) * r1 * 0.8); ctx.lineTo(f.x + Math.cos(an) * (r1 + 30), cy + Math.sin(an) * (r1 + 30) * 0.8); ctx.stroke(); }
        }
      }
      pets.draw(w2s, z * TOWN_PET_SCALE); cats.draw(w2s, z * TOWN_PET_SCALE);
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
      if (!fx) inText('Loading Main Street...', W / 2, H / 2, 40);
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
      if (inside(bTitle, x, y)) { townMusicStop(); sfx('swish'); go(Title()); return; }
      if (inside(bSettings, x, y)) { townMusicStop(); sfx('swish'); go(SettingsScene(() => go(Menu()))); return; }
      if (inside(bMedals, x, y)) { townMusicStop(); sfx('swish'); go(MedalBoard(() => go(Menu()))); return; }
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
