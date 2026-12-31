// =====================================================================
//  THE SAVAGE BASTARD  -  DUSTY'S BIRTHDAY RACE
//  The party > Wes's present > the race (seen from behind the car) >
//  the ranger > the big jump > the finish, where it all falls apart.
//  Try it with ?scene=race. The words are RACE_LINES in lines.js.
//  Uses the drawing and sound helpers in stroll.js.
// =====================================================================
const RL = RACE_LINES;

// ---------- settings (easy to tweak). Distances are in meters, speeds in meters a second ----------
const RC = {
  cruise: 31, steam: 50, steamTime: 2.4, rough: 17, road: 9.5, edge: 12,   // road = from the middle to the edge, edge = as far out as you can steer
  town: 110, prairie: 560, meet: 1450, desert: 2850, jump: 4200, end: 4800, ranger: 2400,    // where the town ends, the ranch land ends (at the train bridge), the Savages wait (the race starts here), the desert ends, the jump, the finish, the ranger
  riders: [27.6, 28.2, 28.7, 29.2, 29.6, 30],                      // how fast each of the Savages rides
  gold: 35,                                                        // presents for the gold medal
};
Object.assign(TOWN_VOICES, { ranger: { snd: 'aah', pitch: 0.62, speed: 6, wobble: 0.03, gruff: 1 }, sav0: { snd: 'aah', pitch: 0.8, speed: 7, wobble: 0.1 }, sav1: { snd: 'aah', pitch: 1.6, speed: 8, wobble: 0.12 }, sav2: { snd: 'aah', pitch: 0.6, speed: 6, wobble: 0.06 },
  sav3: { snd: 'ooh', pitch: 1.5, speed: 9, wobble: 0.1 }, sav4: { snd: 'aah', pitch: 0.95, speed: 9, wobble: 0.16 }, sav5: { snd: 'aah', pitch: 0.72, speed: 7, wobble: 0.08 } });

// ---------- pictures and sounds (loaded when the game is opened) ----------
// the pictures along the road are kept unpacked, so the race never stutters the first time one comes into view
const RC_WARM = /^(things|cars|roadside|ranch|marks|trestle|mesas|far-|sky-|gal-)/, RC_BMP = {}, rcImg = n => RC_BMP[n] || RC_IMG[n];
const RC_IMG = {}; let rcLoading = false;
const RC_PICS = ['cars', 'parts', 'things', 'ranger', 'party', 'roadside', 'savages', 'desert', 'gap', 'road', 'saloon', 'ranch', 'marks', 'trestle', 'meet', 'far', 'bigdusty', 'mesas', 'far-prairie', 'far-desert', 'far-canyon', 'sky-prairie', 'sky-desert', 'sky-canyon', 'gal-sav0', 'gal-sav1', 'gal-sav2', 'gal-sav3', 'gal-sav4', 'gal-sav5', 'gal-rback', 'gal-cow1', 'gal-cow2'];
const RC_FX = ['metal', 'chuff', 'hoof', 'siren', 'steam', 'crunch', 'moo', 'boing', 'collapse', 'cheer', 'beep', 'go', 'grab'];
function rcLoad() {
  voiceLoad(); if (rcLoading) return; rcLoading = true;
  for (const n of RC_PICS) { const im = new Image(); im.src = 'race/' + n + '.webp?v=9'; RC_IMG[n] = im; if (RC_WARM.test(n) && window.createImageBitmap) im.onload = () => createImageBitmap(im).then(b => { RC_BMP[n] = b; }).catch(() => {}); }
  for (const n of RC_FX.map(f => 'fx_' + f).concat('funk')) fetch('race/' + n + '.mp3?v=1').then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) SW_RAW[n === 'funk' ? n : 'fx_rc_' + n.slice(3)] = b; }).catch(() => {});
  for (const n of ['casino', 'eagle']) { const im = new Image(); im.src = 'intro/fly/' + n + '.webp'; INTRO_IMG['rc_' + n] = im; }
  rcSong.load();
}
const rcHas = n => RC_IMG[n] && RC_IMG[n].complete && RC_IMG[n].naturalWidth > 0;
const rcReady = () => RC_PICS.every(rcHas) && (!window.createImageBitmap || rcTry++ > 600 || RC_PICS.every(n => !RC_WARM.test(n) || RC_BMP[n])); let rcTry = 0;
const rcFx = (n, vol, rate, delay) => swFx('rc_' + n, vol, rate, delay);
// draw one painted piece with its bottom middle at (x, y)
function rcPic(n, x, y, h, o = {}) {
  const m = RC_ART[n]; if (!m || !rcHas(m[0])) return; const w = h * m[3] / m[4];
  ctx.save(); ctx.translate(x, y); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha; if (o.rot) ctx.rotate(o.rot); ctx.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1);
  ctx.drawImage(rcImg(m[0]), m[1], m[2], m[3], m[4], -w / 2, -h * (o.ay === undefined ? 1 : o.ay), w, h); ctx.restore();
}
// one moment of a gallop (or a cow's trot). p counts strides, h = how tall the figure is standing still, (x, y) = the ground under it
function rcGal(n, x, y, h, p, alpha = 1, flip = false) {
  const g = RC_GAL[n], im = rcImg('gal-' + n); if (!g || !rcHas('gal-' + n)) return false; const [N, cols, w, hh, ax, ay, H0] = g, k = h / H0, i = Math.floor((((p % 1) + 1) % 1) * N);
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); if (flip) ctx.scale(-1, 1); ctx.drawImage(im, (i % cols) * (w + 2), Math.floor(i / cols) * (hh + 2), w, hh, -ax * k, -ay * k, w * k, hh * k); ctx.restore(); return true;
}
// a sound that runs on and on (engine, hooves, siren)
function rcLoop(name) {
  let a = null; return {
    set(vol, rate = 1) {
      const b = SW_BUF['fx_rc_' + name]; if (!ac || ac.state !== 'running' || !b) return;
      if (!a) { if (vol <= 0) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(bus('sfx')); s.start(); a = { s, g }; }
      a.g.gain.setTargetAtTime(vol, ac.currentTime, 0.08); a.s.playbackRate.setTargetAtTime(rate, ac.currentTime, 0.08);
    },
    stop() { if (!a) return; try { a.g.gain.setTargetAtTime(0, ac.currentTime, 0.08); a.s.stop(ac.currentTime + 0.5); } catch (e) {} a = null; },
  };
}
// ---------- the music: our own birthday tune, or a song file from this tablet (it never leaves the tablet) ----------
const rcSong = {
  el: null, name: '', node: null, g: null,
  db(cb) { try { const r = indexedDB.open('savage-race', 1); r.onupgradeneeded = () => r.result.createObjectStore('song'); r.onsuccess = () => cb(r.result); } catch (e) {} },
  use(f) { this.clear(); this.name = f.name || 'My song'; this.url = URL.createObjectURL(f); this.el = new Audio(this.url); this.el.loop = true; },
  clear() { if (this.el) { this.el.pause(); URL.revokeObjectURL(this.url); } this.el = this.node = this.g = null; this.name = ''; },
  load() { this.db(d => { const q = d.transaction('song').objectStore('song').get('file'); q.onsuccess = () => { if (q.result && !this.el) this.use(q.result); }; }); },
  pick() {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'audio/*';
    i.onchange = () => { const f = i.files[0]; if (!f) return; rcMusicStop(); this.use(f); this.db(d => d.transaction('song', 'readwrite').objectStore('song').put(f, 'file')); }; i.click();
  },
  forget() { rcMusicStop(); this.clear(); this.db(d => d.transaction('song', 'readwrite').objectStore('song').delete('file')); },
};
let rcMusOn = false;
function rcMusic(vol = 0.5) {
  townMusicStop(); if (!ac || ac.state !== 'running') return; const s = rcSong;
  if (!s.el) { swMusic('funk', { vol, fade: 0.5 }); return; }
  if (!s.node) { try { s.node = ac.createMediaElementSource(s.el); s.g = ac.createGain(); s.node.connect(s.g); s.g.connect(bus('music')); } catch (e) { s.clear(); return; } }
  s.g.gain.setTargetAtTime(vol * 1.3, ac.currentTime, 0.2); if (!rcMusOn) { rcMusOn = true; swMusicStop(0.2); s.el.play().catch(() => { s.clear(); rcMusOn = false; }); }
}
function rcMusicStop() { swMusicStop(0.3); if (rcSong.el) rcSong.el.pause(); rcMusOn = false; }
document.addEventListener('visibilitychange', () => { if (document.hidden && rcSong.el) { rcSong.el.pause(); rcMusOn = false; } });
function rcDuck(k) { swDuck(k); if (rcSong.g) rcSong.g.gain.setTargetAtTime(0.6 * k, ac.currentTime, 0.1); }

// ---------- the start ----------
function RaceMenu() {
  rcLoad(); let t = 0; const a = { x: 400, y: 412, w: 480, h: 96 }, b = { x: 400, y: 522, w: 480, h: 76 }, c = { x: 400, y: 612, w: 480, h: 76 }, back = { x: 24, y: 634, w: 220, h: 62 };
  return {
    update(dt) { t += dt; swDecode(); rcMusic(0.45); },
    draw() {
      rcScene('desert'); rcPic('bluff', 1120, 530, 330, { flip: true }); rcPic('cactus1', 90, 560, 250); ctx.fillStyle = 'rgba(40,20,10,0.15)'; ctx.fillRect(0, 0, W, H);
      rcPic('front', 640, 408 + Math.sin(t * 22) * 1.2, 250); inText(RL.title, W / 2, 70, 74, '#ffe27a', IN_RYE, 12); inText(RL.sub, W / 2, 134, 32, '#fff', IN_RYE, 7);
      button(a, 'Start the party'); button(b, 'Straight to the race'); button(c, rcSong.el ? 'Playing your song' : 'Play my own song', rcSong.el ? 'Tap to go back to our tune' : 'Pick a song file on this tablet'); button(back, 'Back to town');
    },
    tap(x, y) {
      if (inside(a, x, y)) { sfx('swish'); go(RaceParty()); } else if (inside(b, x, y)) { sfx('swish'); go(RaceRun(rcStartRace(rcNewRun()))); } else if (inside(c, x, y)) { if (rcSong.el) rcSong.forget(); else rcSong.pick(); } else if (inside(back, x, y)) { rcMusicStop(); go(Menu()); }
    },
  };
}

// ---------- the painted land far away. slide = how far the road has turned, desert and canyon 0 to 1, time moves the clouds ----------
const RC_HOR = 300, RC_FAR = [['prairie', 0.66], ['desert', 0.8], ['canyon', 0.86]];
function rcBack(slide, desert, canyon, time = 0) {
  // every picture meets its own mirror image, so it goes round for ever and never shows an edge
  const row = (n, x, y, w, h) => { for (let q = (((x % w) + w) % w) - w; q < W + 14; q += w) if (q + w > -14) ctx.drawImage(rcImg(n), q, y, w + 0.5, h); };
  const sky = [1, desert, canyon]; RC_FAR.forEach(([n], i) => { if (sky[i] <= 0 || (sky[i + 1] || 0) >= 1 || !rcHas('sky-' + n)) return; ctx.globalAlpha = sky[i]; row('sky-' + n, -slide * 0.45 - time * 5 - 200, -14, 2400, 330); }); ctx.globalAlpha = 1;
  // one range sinks behind the horizon before the next one comes up, so two never show through each other
  const down = k => swEase(k * 2), upp = k => swEase(k * 2 - 1), seen = [1 - down(desert), upp(desert) * (1 - down(canyon)), upp(canyon)];
  RC_FAR.forEach(([n, k], i) => { const im = RC_IMG['far-' + n]; if (seen[i] <= 0.01 || !im || !im.naturalWidth) return; const w = im.naturalWidth * k, h = im.naturalHeight * k; row('far-' + n, -slide - 330, RC_HOR + 5 - h * seen[i], w, h); });
}
// the same land, big enough to stand still in front of
function rcScene(n) { if (rcHas(n)) ctx.drawImage(RC_IMG[n], -260, -40, 1800, 772); }
// ---------- the family, standing around ----------
const RC_TALL = { jimmy: 76, dusty: 76, wes: 71, german: 68, nancy: 66, angel: 67, janet: 65, jerry: 70, stache: 44 };
const rcAnim = who => TOWN_MOVES[who] || INTRO_ANIM[who];
function rcMan(who, x, y, k, o = {}) {   // k = pixels per inch, play = seconds into their own painted move (they stand still before and after)
  const h = RC_TALL[who] * k; ctx.fillStyle = 'rgba(40,20,5,0.25)'; ctx.beginPath(); ctx.ellipse(x, y, h * 0.2, h * 0.03, 0, 0, 7); ctx.fill();
  const a = o.play !== undefined && rcAnim(who), sp = a ? a.gag : INTRO_ANIM[who].walk;
  inFrame(sp, a ? inSeq(a, clamp(o.play, 0, (a.end || 3.3) - 0.02)) : o.f || 0, x, y - (o.up || 0), h, { sx: (o.flip ? -1 : 1) * (o.sx || 1), sy: o.sy || 1, rot: o.rot || 0 });
}

// the birthday words, painted on the banner of the gate (same x, y and height as the gate)
function rcSign(x, y, h) { ctx.save(); ctx.font = `${Math.round(h * 0.078)}px ${IN_RYE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(RL.banner).width, k = Math.min(1, h * 0.76 / w); ctx.translate(x, y - h * SIGN_Y); ctx.scale(k, k); ctx.fillStyle = '#8a2a18'; ctx.fillText(RL.banner, 0, 0); ctx.restore(); }
const SIGN_Y = 0.79;

// ---------- 1. the party ----------
function RaceParty() {
  rcLoad(); let t = 0, F = 0, F_ = 0, bub = null, shake = 0, honked = -1, wait = false, drive = -1; const bits = SwBits(), P = RL.party;
  // the shots: [starts at, name]. The first ones are inside the saloon, IN is when we step outside
  const IN = 12.4, o = t0 => t0 - 6.4 + IN;
  const CUT = [[0, 'in'], [3.8, 'inwes'], [6.6, 'industy'], [9, 'inwes'], [11.6, 'sheet'], [o(6.4), 'pull'], [o(9.4), 'roof'], [o(14.2), 'wide2'], [o(17.4), 'wes2'], [o(25), 'jimmy'], [o(28), 'dusty'], [o(30.8), 'brothers'], [o(36.6), 'horn'], [o(43.4), 'after'], [o(48.6), 'off']], at = n => CUT.find(c => c[1] === n)[0], HONK = o(36.8);
  const say = (who, text, len) => { bub = { who, text, t: Math.max(len || 1.4 + text.length * 0.05, voiceLen(who, text) + 0.15) }; swSay(who, text); };
  const cue = [[0.9, () => { bub = { who: 'all', text: P.all, t: 2.5 }; rcFx('cheer', 0.7); for (const w of ['jimmy', 'nancy', 'janet']) swSay(w, P.all); bits.burst(640, 160, 60, SW_CONF, 420, 300); }], [4, () => say('wes', P.wes[0], 2.2)], [6.8, () => say('dusty', P.where, 1.9)], [9.2, () => say('wes', P.door, 2.2)],
    ...[[6.9, () => { rcFx('steam', 0.8); rcFx('cheer', 0.6, 1, 0.4); bits.burst(700, 430, 40, SW_CONF, 420, 300); }], [9.8, () => say('dusty', P.dusty[0])], [12, () => say('dusty', P.dusty[1], 2)], [14.5, () => say('wes', P.wes[1])], [17.6, () => say('wes', P.wes[2], 4)], [22, () => say('wes', P.wes[3], 2.6)],
    [25.2, () => say('jimmy', P.jimmy)], [28.2, () => say('dusty', P.dusty[2])], [30.8, () => { bub = null; rcDuck(0.12); }], [34.6, () => { bub = { who: 'three', text: P.tryIt, t: 1.8 }; for (const w of ['jimmy', 'wes', 'jerry']) swSay(w, P.tryIt); }], [36.8, () => { wait = true; }],
    [44.2, () => say('nancy', P.nancy, 2.2)], [46.4, () => say('wes', P.wes[4], 2.4)], [49, () => { drive = 0; rcFx('steam', 1); rcDuck(1); }]].map(([a, f]) => [o(a), f])]; let ci = 0;
  const honk = () => { if (honked >= 0) return; honked = 0; wait = false; rcMusicStop(); rcFx('metal', 1); buzz([300, 40, 300, 40, 300, 40, 300]); };
  const leave = () => { rcMusicStop(); go(RaceRun()); };
  const CREW = [['nancy', 96, 640], ['jimmy', 196, 650], ['angel', 300, 640], ['janet', 1180, 632], ['german', 1090, 650], ['jerry', 1000, 664]];
  const cam = (z, cx, cy) => { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-clamp(cx, W / 2 / z, W - W / 2 / z), -clamp(cy, H / 2 / z, H - H / 2 / z)); };
  // inside the saloon: [who, x, feet, when their move starts]
  const ROOM = [['nancy', 385, 612, 1.2], ['angel', 505, 606, 1.6], ['janet', 1010, 612, 0.7], ['german', 1120, 640], ['jimmy', 250, 650, 1], ['jerry', 955, 668], ['dusty', 560, 690, 1.6], ['wes', 815, 690]];
  function room(z, cx, cy) {
    ctx.save(); cam(z, cx, cy); ctx.drawImage(RC_IMG.saloon, 0, 0, W, H); rcPic('gifts', 1175, 690, 135); rcPic('table', 125, 660, 150);
    ROOM.forEach(([w, x, y, t0]) => { if (w === 'dusty') rcPic('cake', 690, 660, 190); rcMan(w, x, y, 4.5, t0 === undefined ? {} : { play: F - t0 }); }); rcMan('stache', 60, 706, 3.6, { play: F - 1 }); petFrame(PETS.find(p => p.key === 'bigdog'), 'idle', t * 8, 330, 708, 0.7, false, {}); bits.draw(); ctx.restore();
  }
  function street(z, cx, cy) {
    const F = Math.max(0, F_ - IN + 6.4);
    ctx.save(); cam(z, cx, cy);
    const bg = FP_IMG['saloon-stable']; if (bg && bg.complete && bg.naturalWidth) ctx.drawImage(bg, 0, 0, W, H);
    const blast = honked >= 0 && honked < 4 ? Math.min(1, honked * 6) * Math.min(1, (4 - honked) * 2) : 0, buzzed = i => blast ? Math.sin(t * 70 + i) * 3 : 0;
    rcPic('gate', 640, 566, 330); rcSign(640, 566, 330); rcPic('balloons', 392, 480, 230, { rot: Math.sin(t) * 0.05 + blast * 0.5 }); rcPic('balloons', 906, 470, 200, { flip: true, rot: Math.sin(t * 1.1) * 0.05 + blast * 0.6 }); rcPic('table', 250, 600, 120); rcPic('gifts', 1210, 590, 110); rcPic('cake', 455, 622, 150, { rot: blast * Math.sin(t * 50) * 0.02 });
    CREW.forEach(([w, x, y], i) => rcMan(w, x + buzzed(i), y, 3.1, { play: w === 'jerry' || w === 'german' ? undefined : w === 'jimmy' ? F - 25.2 : w === 'angel' ? F - 7 : w === 'janet' ? F - 6.8 : F - 44 }));
    const pet = PETS.find(p => p.key === 'bigdog'); petFrame(pet, blast ? 'bark' : 'idle', t * 8, 330, 704, 0.62, false, {});
    const pull = swEase((F - 6.6) / 1), dr = drive < 0 ? 0 : drive * drive * 260, sh = blast ? Math.sin(t * 90) * 5 : 0;
    ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(690 - dr, 690, 190, 18, 0, 0, 7); ctx.fill();
    if (F > 6.6) rcPic('front', 690 - dr + sh, 700 + (F > 14 ? Math.sin(t * 24) * 1 : 0), 300, { sy: 1 + blast * Math.sin(t * 70) * 0.03 });
    if (pull < 1) rcPic('sheet', 690 + pull * 260, 706 - pull * 760, 330, { rot: pull * 0.9, sx: 1 - pull * 0.35 });
    const gone = swEase((F - 47.6) / 1); if (gone < 1) rcMan('dusty', swMix(520, 640, gone) + buzzed(3), 694 - gone * 60, 3.3, gone > 0 ? { f: Math.floor(t * 8) } : { play: F - 44.6 });
    rcMan('wes', 905 + buzzed(5), 700, 3.3); rcMan('stache', 62, 706, 3, { play: (F - 16) });
    if (F > 44 && F < 48) { const q = (F - 44) / 4; rcPic('weed', q * 1500 - 100, 712 - Math.abs(Math.sin(q * 14)) * 30, 70, { rot: q * 14, ay: 0.5 }); }
    bits.draw(); ctx.restore();
  }
  const ROOMSPOT = { all: [640, 330], wes: [815, 352], dusty: [560, 332] };
  const SPOT = { all: [640, 330], wes: [905, 440], dusty: [520, 420], jimmy: [196, 400], nancy: [96, 420] };
  return {
    update(dt) {
      if (!rcReady() && t < 12) { t += dt; swDecode(); return; }
      t += dt; swDecode(); if (honked < 0 && !wait) rcMusic(0.45); if (honked >= 0) { honked += dt; if (honked < 3.6) shake = 0.7; if (honked > 7) rcMusic(0.4); } shake = Math.max(0, shake - dt * 3); bits.update(dt); if (bub && (bub.t -= dt) <= 0) bub = null; if (drive >= 0) drive += dt;
      if (wait) { F = HONK; this.w = (this.w || 0) + dt; if (this.w > 9) honk(); return; }
      F += dt; while (ci < cue.length && F >= cue[ci][0]) cue[ci++][1](); if (F > o(51.4)) leave();
    },
    draw() {
      F_ = F; ctx.fillStyle = '#1a0f08'; ctx.fillRect(0, 0, W, H); if (!rcReady()) { bigText('Lighting the candles...', W / 2, H / 2, 40); swSkip(); return; }
      let shot = 'wide'; for (const c of CUT) if (F >= c[0]) shot = c[1]; const k = F - at(shot); const inside_ = /^in/.test(shot); let b = bub && (inside_ ? ROOMSPOT : SPOT)[bub.who], z = 1, cx = 640, cy = 360;
      const aim = () => { if (b) { const X = clamp(cx, W / 2 / z, W - W / 2 / z), Y = clamp(cy, H / 2 / z, H - H / 2 / z); b = [W / 2 + (b[0] - X) * z, Math.max(150, H / 2 + (b[1] - Y) * z)]; } };   // where the bubble goes once the camera has moved in
      ctx.save(); if (shake > 0) ctx.translate(rand(-14, 14) * shake, rand(-14, 14) * shake);
      if (shot === 'roof') {   // up close on the roof
        ctx.fillStyle = '#c4522a'; ctx.fillRect(0, 0, W, H); rcPic('roof', W / 2, 800 + k * 6, 860 + k * 14); if (bub) b = [300, 250];
      } else if (inside_) {
        const Q = { in: [1 + k * 0.012, 640, 380], inwes: [2, 850, 500], industy: [2.1, 590, 500] }[shot]; z = Q[0]; cx = Q[1]; cy = Q[2]; room(z, cx, cy); aim();
      } else if (shot === 'brothers') {   // one brother, then the next, then all three at once. Nobody moves but their faces
        const bg = FP_IMG['saloon-stable'], one = k < 2.4 ? Math.floor(k / 0.8) : 3;
        [['jimmy', k < 3.8 ? 12 : 13, 0.5], ['wes', 0, 0.5], ['jerry', k < 2.9 ? 30 : k < 3.7 ? 33 : 38, 0.5]].forEach(([w, f], i) => {
          if (one < 3 && one !== i) return; const x0 = one < 3 ? 0 : i * W / 3, pw = one < 3 ? W : W / 3, cx = x0 + pw / 2, big = one < 3 ? 17 : 13; ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, pw, H); ctx.clip();
          if (bg && bg.naturalWidth) ctx.drawImage(bg, 1010 + i * 60, 520, 300 * pw / W, 169, x0, 0, pw, H); ctx.fillStyle = 'rgba(60,24,8,0.35)'; ctx.fillRect(x0, 0, pw, H);
          inFrame(w === 'wes' ? INTRO_ANIM.wes.walk : INTRO_ANIM[w].gag, f, cx, 175 + RC_TALL[w] * big, RC_TALL[w] * big); ctx.restore(); if (one === 3 && i) { ctx.fillStyle = '#1a0f08'; ctx.fillRect(x0 - 5, 0, 10, H); }
        }); wbBars(1);
      } else {
        const Q = { wes: [1.9, 800, 480], wes2: [2.3, 860, 520], jimmy: [2.2, 230, 510], dusty: [2.0, 590, 510], horn: [1.25, 650, 480], pull: [1.15, 680, 470], after: [1, 640, 360], sheet: [1.02, 660, 400] }[shot]; if (Q) { z = Q[0] + (shot === 'after' ? 0 : k * 0.02); cx = Q[1]; cy = Q[2]; } street(z, cx, cy);
        aim();
      }
      ctx.restore(); if (honked >= 0 && honked < 3.8) { ctx.globalAlpha = 0.16 + 0.14 * Math.sin(honked * 48); ctx.fillStyle = '#d8140a'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
      if (bub) { if (bub.who === 'three') [213, 640, 1067].forEach(x => bubble(bub.text, x, 168, 260)); else bubble(bub.text, b[0], b[1], 430); }
      if (wait) { const r = 74 + Math.sin(t * 6) * 6; rcRound(W / 2, 590, r, 'boiler', ''); bigText(RL.honk, W / 2, 694, 32, '#fff'); }
      wbFade('#1a0f08', 1 - t * 1.6); wbFade('#1a0f08', 1 - Math.abs(F - 11.6) * 3); wbFade('#1a0f08', (F - o(50.8)) * 2); swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y)) { leave(); return; } if (wait) honk(); }, debug: () => ({ F, honked, wait }), seek(s) { F = s; while (ci < cue.length && cue[ci][0] < s) ci++; },
  };
}
// a round brass button with a picture in it
function rcRound(x, y, r, pic, label, on = 1) {
  ctx.save(); ctx.globalAlpha = on ? 1 : 0.5; const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#fff0b8'); g.addColorStop(0.55, '#d9a441'); g.addColorStop(1, '#7a4a14'); ctx.fillStyle = g; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
  rcPic(pic, x, y + (label ? -r * 0.08 : 0), r * 1.05, { ay: 0.5 }); if (label) { ctx.font = `bold ${Math.round(r * 0.36)}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText(label, x, y + r * 0.62); ctx.fillStyle = '#fff'; ctx.fillText(label, x, y + r * 0.62); } ctx.restore();
}

// ---------- 2. the drive out of town, and the race ----------
// where the middle of the road is, z meters down the trail (it's straight at the start, at the jump and at the finish)
const rcEnv = z => (1 - swEase((z - RC.meet + 420) / 220) * swEase((RC.meet + 330 - z) / 220)) * swEase((z - 60) / 260) * swEase((RC.jump - 80 - z) / 260) + swEase((z - RC.jump - 60) / 150) * swEase((RC.end - 60 - z) / 150);
const rcMid = z => rcEnv(z) * (56 * Math.sin(z / 112) + 18 * Math.sin(z / 61 + 1));
const WALL = ['bluff', 'mesa3', 'bluff', 'mesa1', 'mesa4'];
// the big things you can see from far off, so they grow slowly and never pop up
const RC_BIG = { bluff: 1, pueblo: 1, mesa1: 1, mesa2: 1, mesa3: 1, mesa4: 1, trestle: 1, arch: 1, spire: 1 };
function rcTrack() {   // everything along the trail, the same every time
  const L = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, put = (n, z, x, h, o) => L.push(Object.assign({ n, z, x, h }, o));
  // the last houses of town, then open ranch land
  put('house1', 10, -19, 9); put('house2', 14, 19.5, 9, { flip: true }); put('house3', 34, -19.5, 9); put('house1', 44, 20, 9, { flip: true }); put('church', 78, -21, 15); put('fence', 82, 16, 2.4); put('tree', 100, 21, 9); put('corral', 118, -18, 3.4);
  const P0 = 135, P1 = RC.prairie - 60, FARM = [['barn', 11, 25], ['mill', 13, 22], ['tree', 9, 18], ['corral', 3.4, 16.5], ['wagon', 4.4, 16], ['fence', 2.4, 15], ['tree', 11, 28], ['cow1', 2.3, 16], ['fence', 2.4, 16]];
  for (let z = P0, i = 0; z < P1; z += 13 + r() * 9, i++) { const [n, h, x] = FARM[(i * 4 + Math.floor(i / 9)) % 9], d = i % 2 ? 1 : -1; put(n, z, d * (x + r() * 7), h * (0.9 + r() * 0.25), { flip: r() < 0.5 }); if (r() < 0.45) put('tree', z + 6, -d * (30 + r() * 26), 8 + r() * 4, { flip: r() < 0.5 }); }
  for (let z = P0; z < P1 + 440; z += 46) if (Math.abs(z - RC.prairie) > 24) put('pole', z, 13.6, 7.5);
  // the train bridge runs from one mountain to the other. The mountains stand in front of its ends, so the train comes out from behind the rock
  put('trestle', RC.prairie, 0, 26); for (const d of [-1, 1]) { put('bluff', RC.prairie - 9, d * 62, 41, { flip: d > 0 }); put('mesa3', RC.prairie - 70, d * 128, 24, { flip: d > 0 }); put('mesa1', RC.prairie + 70, d * 96, 30, { flip: d < 0 }); put('mesa4', RC.prairie + 130, d * 62, 17, { flip: d > 0 }); }
  // the desert, with a landmark every few seconds
  const MARKS = [['saguaro', 7, -15], ['stage', 4, 16], ['casino', 15, -25], ['dino', 5, 18], ['vulture', 11, -20], ['geyser', 9, 22], ['pueblo', 19, -40], ['saguaro', 8, 16], ['wagon', 4.4, -16], ['vulture', 13, 23], ['dino', 6, -19], ['geyser', 10, -23], ['stage', 4, 16.5], ['pueblo', 21, 43]];
  MARKS.forEach(([n, h, x], i) => put(n, RC.meet + 80 + i * 94, x, h, { flip: x > 0 && n !== 'casino' }));
  [['vulture', 11, -19], ['pueblo', 19, 41], ['saguaro', 8, -16], ['dino', 5, 17], ['stage', 4, -16], ['geyser', 9, 24], ['vulture', 12, 21]].forEach(([n, h, x], i) => put(n, RC.prairie + 95 + i * 104, x, h, { flip: x > 0 }));
  for (let z = RC.prairie + 45; z < RC.desert; z += 12) { const d = r() < 0.5 ? -1 : 1, k = r(); put(k < 0.35 ? 'cactus1' : k < 0.6 ? 'cactus2' : k < 0.8 ? 'rock' : k < 0.88 ? 'skull' : k < 0.94 ? 'saguaro' : 'spire', z, d * (13 + r() * 24), k < 0.35 ? 3.4 + r() * 2 : k < 0.6 ? 2.3 : k < 0.8 ? 1.6 + r() * 2 : k < 0.88 ? 1.3 : k < 0.94 ? 6 : 16, k >= 0.94 ? { x: d * 42 } : {}); }
  // lone mountains out in the desert
  for (let z = RC.prairie + 260, i = 0; z < RC.desert - 160; z += 118, i++) put(['mesa2', 'mesa1', 'mesa4', 'mesa3'][i % 4], z, (i % 2 ? 1 : -1) * (82 + r() * 50), 22 + r() * 14, { flip: r() < 0.5 });
  // two stone arches to drive through
  for (const z of [2130, RC.desert + 560]) { put('arch', z, 0, 52); }
  [['pueblo', 180, -42, 21], ['vulture', 330, 18, 11], ['stage', 420, -15.5, 4], ['pueblo', 760, 42, 21], ['dino', 860, -17, 5], ['vulture', 1000, -18, 12]].forEach(([n, z, x, h]) => put(n, RC.desert + z, x, h, { flip: x > 0 }));
  // the canyon: whole mountains shoulder to shoulder, low at first, then higher
  for (let z = RC.desert - 130, i = 0; z < RC.end + 330; z += 27, i++) for (const d of [-1, 1]) { const g = clamp((z - RC.desert + 200) / 260, 0.45, 1), n = WALL[(i * 2 + (d > 0 ? 1 : 0)) % WALL.length], h = (21 + r() * 9) * g; if (![180, 760].some(q => Math.abs(z - RC.desert - q) < 20 && d === (q === 180 ? -1 : 1))) put(n, z + r() * 9, d * (14 + h * 1.25 + r() * 5), h, { flip: r() < 0.5 }); if (i % 3 === 0) put(['mesa2', 'mesa1', 'spire'][i / 3 % 3], z + 12, d * (74 + r() * 26), 40 * g, { flip: d > 0 }); if (r() < 0.5) put(r() < 0.5 ? 'rock' : 'cactus2', z + 12, d * (12.6 + r() * 4), 2); }
  // in the way. Never two in the same place, and always room to get by
  for (let z = RC.meet + 170; z < RC.end - 90; z += 31 - Math.min(7, (z - RC.meet) / 420)) { if ([2130, RC.desert + 560].some(q => Math.abs(z - q) < 14)) continue; if (Math.abs(z - RC.jump) < 110 || Math.abs(z - RC.ranger) < 60) continue; const k = r(), x = (r() * 2 - 1) * 7.6;
    put(k < 0.28 ? 'cow1' : k < 0.5 ? 'cow2' : k < 0.68 ? 'cactus1' : k < 0.86 ? 'rock' : 'weed', z, x, k < 0.5 ? 2.3 : k < 0.68 ? 3 : 1.7, { hit: k < 0.28 ? 1.5 : 0.95 });
    if (r() < 0.62) { const gx = x > 0 ? x - 4.6 - r() * 4 : x + 4.6 + r() * 4; put(r() < 0.72 ? 'gift' : 'coal', z + 3, clamp(gx, -8, 8), 1.35, { grab: true }); } }
  // the drive out of town, before the race: a few barrels, coal for the steam, then cows right across the road for the horn
  for (const [z, x] of [[215, 4], [290, -4.4], [365, 1.5]]) put('barrel', z, x, 1.6, { hit: 0.8 }); for (const [z, x] of [[250, 4], [430, -4], [610, 0], [760, 5], [800, -5]]) put('coal', z, x, 1.35, { grab: true }); for (const [z, x] of [[720, -5], [850, 5]]) put('weed', z, x, 1.7, { hit: 0.95 });
  for (const [n, x, k] of [['cow1', -7.6, 1.5], ['cow2', -4, 1], ['cow1', -0.3, 1.5], ['cow2', 3.6, 1], ['cow1', 7.2, 1.5]]) put(n, 1120, x, 2.3, { hit: k });
  put('gate', RC.end, 0, 16); return L.sort((a, b) => a.z - b.z);
}
const rcNewRun = () => ({ z: 0, x: 0, v: 0, t: 0, gifts: 0, coal: 3, track: rcTrack(), step: 0, raced: false, crashes: 0, stopped: false, jumped: false, riders: RC.riders.map((v, i) => ({ i, v, z: [13, 26, 44, 66, 92, 122][i], x: [-5.4, 5.2, -2, 6.4, -7, 1.4][i], to: null, wait: 2 + i, slow: 0, said: false, ph: i })) });
// the race starts where the Savages are waiting. Everything before that is just Dusty trying out his car
const rcStartRace = S => { Object.assign(S, { z: RC.meet, x: 0, v: 0, t: 0, gifts: 0, coal: 1, crashes: 0, raced: true, go: 0 }); S.riders.forEach((r, i) => { r.z = RC.meet + [13, 26, 44, 66, 92, 122][i]; }); return S; };
const rcPlace = S => 1 + S.riders.filter(r => r.z > S.z).length, RC_TH = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th'];

let rcGround = null;   // the road picture made endless: [ranch road, grass, desert road, sand, canyon road, red sand]
function rcMakeGround() {
  if (rcGround || !rcHas('road')) return rcGround; const im = RC_IMG.road, n = 1024, out = [];
  for (const tint of ['#e6e4ae', null, '#e8a080']) for (const sand of [0, 1]) {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = n; c.height = n * 2; const N = im.naturalWidth;
    for (const half of [0, 1]) { g.save(); if (half) { g.translate(0, n * 2); g.scale(1, -1); } if (!sand) g.drawImage(im, 0, 0, n, n); else for (let i = 0; i < 4; i++) { g.save(); g.translate(i * n / 4, 0); if (i % 2) { g.translate(n / 4, 0); g.scale(-1, 1); } g.drawImage(im, 0, 0, N * 0.3, N, 0, 0, n / 4 + 1, n); g.restore(); } g.restore(); }
    if (tint) { g.globalCompositeOperation = 'multiply'; g.fillStyle = sand || tint !== '#e6e4ae' ? (tint === '#e6e4ae' ? '#cfdc8c' : tint) : tint; g.fillRect(0, 0, n, n * 2); g.globalCompositeOperation = 'source-over'; } out.push(c);
  }
  return rcGround = out;
}
function RaceRun(S, o = {}) {
  rcLoad(); S = S || rcNewRun(); const free = !S.raced; let t = 0, wig = 0, count = o.resume || free ? 0 : 3.6, lastC = 9, tx = S.x, drag = null, lean = 0, steam = 0, horn = 0, shake = 0, crash = 0, bub = null, hud = null, siren = 0, rg = null, over = -1, bump = 0; const eng = rcLoop('chuff'), hoof = rcLoop('hoof'), sir = rcLoop('siren'), dust = [], bits = SwBits();
  const F = 620, CH = 4, D = 7, bB = { x: 1172, y: 604, r: 82 }, bH = { x: 108, y: 604, r: 82 }, quiet = () => { eng.stop(); hoof.stop(); sir.stop(); };
  const proj = (z, x) => { const d = z - S.z + D, s = F / d; return [W / 2 + (x - S.x * 0.86 + rcMid(z) - rcMid(S.z) - (rcMid(S.z + 1) - rcMid(S.z)) * (z - S.z)) * s, RC_HOR + CH * s, s]; };
  const say = (who, text, r) => { bub = { who, text, r, t: Math.max(1.3 + text.length * 0.045, voiceLen(who, text) + 0.15) }; swSay(who, text); }, dusty = text => { hud = { text, t: Math.max(1.4 + text.length * 0.04, voiceLen('dusty', text) + 0.15) }; swSay('dusty', text); };
  const puff = (x, y, r, col, vx = 0, vy = -30, max = 0.7) => { if (dust.length < 70) dust.push({ x, y, r, col, vx, vy, t: 0, max }); };
  const doSteam = () => { if (count > 0 || steam > 0 || S.coal < 1 || crash > 0) return; S.coal--; if (free) { S.coal = Math.max(1, S.coal); S.step = Math.max(S.step, S.z > 600 ? 2 : 0); } steam = RC.steamTime; rcFx('steam', 1); buzz(60); if (Math.random() < 0.6) dusty(pick(RL.dusty)); };
  const doHorn = () => {
    if (count > 0 || horn > 0) return; horn = free ? 5 : 9; if (free && S.z > 900) S.step = 3; const m = rcFx('metal', 0.8); if (m) m.g.gain.setTargetAtTime(0, ac.currentTime + 1.7, 0.25); rcDuck(0.15); setTimeout(() => rcDuck(1), 2100); shake = 0.5; buzz([120, 30, 120, 30, 120]);
    for (const q of S.track) if (/cow/.test(q.n) && q.z > S.z && q.z < S.z + 140) { q.run = q.x < S.x ? -1 : 1; } rcFx('moo', 0.7, 1.2, 0.3); for (const r of S.riders) if (!free && Math.abs(r.z - S.z) < 45) { r.slow = 1.6; r.to = Math.sign(r.x - S.x || 1) * 7.6; }
  };
  const evs = {
    down(x, y) { if (Math.hypot(x - bB.x, y - bB.y) < bB.r + 14) { doSteam(); return; } if (Math.hypot(x - bH.x, y - bH.y) < bH.r + 14) { doHorn(); return; } drag = { x, at: tx }; },
    move(x) { if (drag) tx = clamp(drag.at + (x - drag.x) / 50, -RC.edge, RC.edge); }, up() { drag = null; },
  };
  const key = e => { if (scene !== me) { window.removeEventListener('keydown', key); return; } if (e.key === 'ArrowLeft') tx = clamp(tx - 1.7, -RC.edge, RC.edge); if (e.key === 'ArrowRight') tx = clamp(tx + 1.7, -RC.edge, RC.edge); if (e.key === 'ArrowUp') doSteam(); if (e.key === ' ') doHorn(); }; window.addEventListener('keydown', key);
  function rcEagle() { const im = INTRO_IMG.rc_eagle; if (!im || !im.complete || !im.naturalWidth) return; const w = im.naturalWidth / 8, h = im.naturalHeight, p = (t * 0.035 + 0.2) % 1, k = 84 / w; ctx.drawImage(im, Math.floor(t * 7) % 8 * w, 0, w, h, -120 + p * (W + 240), 104 + Math.sin(t * 0.7) * 26, w * k, h * k); }
  // the train on the bridge rolls along as you get near, and never past the ends of the bridge
  function rcTrain(x, y, h, dx, a) { const B = RC_ART.trestle, T = RC_ART.train, k = h / B[4], bw = B[3] * k; ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.rect(x - bw / 2, y - h * 1.2, bw, h * 1.2); ctx.clip(); ctx.drawImage(rcImg('trestle'), T[1], T[2], T[3], T[4], x - T[3] * k / 2 + dx, y - h, T[3] * k, T[4] * k); ctx.restore(); }
  const me = Object.assign(evs, {
    update(dt) {
      if (!rcReady() && t < 12) { t += dt; swDecode(); return; } t += dt; swDecode(); if (horn < 7 || !SW_MUS.src) rcMusic(0.5);
      if (count > 0) { const c = Math.ceil(count); if (c < lastC && c <= 3) { lastC = c; rcFx('beep', 0.7); } count -= dt; if (count <= 0) { rcFx('go', 0.9); rcFx('steam', 0.8); bits.burst(W / 2, 200, 30, SW_CONF, 400, 400); } }
      const run = count <= 0; if (run) S.t += dt; crash = Math.max(0, crash - dt); steam = Math.max(0, steam - dt); horn = Math.max(0, horn - dt); shake = Math.max(0, shake - dt * 1.6); bump = Math.max(0, bump - dt); if (bub && (bub.t -= dt) <= 0) bub = null; if (hud && (hud.t -= dt) <= 0) hud = null;
      const rough = Math.abs(S.x) > RC.road, want = !run ? 0 : over >= 0 ? 12 : siren > 5 ? 8 : steam > 0 ? RC.steam : rough ? RC.rough : RC.cruise; S.v += clamp(want - S.v, -34 * dt, (steam > 0 ? 40 : 13) * dt);
      const ox = S.x; S.x += clamp((tx - S.x) * 7, -17, 17) * dt * (run ? 1 : 0.3); lean = swMix(lean, clamp((S.x - ox) / dt / 17, -1, 1), Math.min(1, dt * 10)); const z0 = S.z; S.z += S.v * dt;
      eng.set(0.1 + S.v * 0.006, 0.55 + S.v / 32); let near = 99;
      // the Savages
      for (const r of S.riders) {
        if (!run || free) continue; const d = r.z - S.z; near = Math.min(near, Math.abs(d)); r.slow = Math.max(0, r.slow - dt); r.wait -= dt; r.ph += dt * 9; if (d < -14 && S.z < RC.end - 650) r.push = true; if (d > 14 + r.i * 3 || S.z > RC.end - 450) r.push = false; if (r.wait <= 0) { r.wait = rand(1.8, 4); r.to = rand(-7.4, 7.4); }
        const v = siren > 0 ? Math.min(S.v, 26) : r.slow > 0 ? 15 : d > 165 ? 25 : r.push ? (r.i > 2 ? 37.5 : 35) : r.v; r.z += v * dt; if (r.to !== null) r.x += clamp(r.to - r.x, -3 * dt, 3 * dt);
        if (d > -1 && d < 2.6 && Math.abs(r.x - S.x) < 1.9 && bump <= 0) { bump = 0.8; S.v = Math.min(S.v, 19); r.to = clamp(r.x + Math.sign(r.x - S.x || 1) * 3.4, -8, 8); r.slow = 0; r.z += 2; shake = 0.3; rcFx('crunch', 0.35, 1.4); }
        if (!r.said && d > 2 && d < 15 && !bub) { r.said = true; say('sav' + r.i, RL.savages[r.i % RL.savages.length], r); }
      }
      hoof.set(near < 40 && run ? 0.5 * (1 - near / 40) : 0, 1.1);
      // things in the way, and things to grab
      for (const q of S.track) {
        if (q.z < z0 - 2) continue; if (q.z > S.z + 160) break; if (q.run) { q.x += q.run * 9 * dt; q.ph = (q.ph || 0) + dt * 2.6; } else if (q.hit && /cow/.test(q.n) && q.z < S.z + 90) { if (!q.dir) q.dir = Math.floor(q.z + q.x * 3) % 2 ? 1 : -1; q.ph = (q.ph === undefined ? Math.abs(q.z * 0.37) % 1 : q.ph) + dt * 0.62; if (q.n === 'cow1') q.x += q.dir * 0.75 * dt; else q.z -= 0.6 * dt; } if (q.n === 'weed' && q.hit) q.x += 1.5 * dt; const dx = Math.abs(q.x - S.x);
        if (q.gone || q.z > S.z + 1.2 || q.z < z0 - 0.6) continue;
        if (q.grab && dx < 1.9) { q.gone = true; rcFx('grab', 0.8, rand(0.96, 1.06)); buzz(15); if (q.n === 'gift') S.gifts++; else S.coal = Math.min(3, S.coal + 1); bits.burst(W / 2 + (q.x - S.x) * 60, 560, 10, q.n === 'gift' ? SW_CONF : ['#444', '#ffb03a'], 220, 300); }
        if (q.hit && dx < q.hit + 1.1 && crash <= 0) {
          q.gone = q.n === 'weed' || q.n === 'barrel'; q.fly = q.gone ? 0 : null; if (q.n === 'weed') { rcFx('boing', 0.4, 1.4); S.v *= 0.85; continue; }
          crash = 1.3; S.crashes++; S.v = 7; steam = 0; shake = 1; buzz([90, 40, 90]); rcFx('crunch', 1); if (/cow/.test(q.n)) { rcFx('moo', 0.9); q.run = q.x < S.x ? -1 : 1; } for (let i = 0; i < 8; i++) puff(W / 2 + rand(-120, 120), 620 + rand(-40, 20), rand(30, 70), '216,170,110', rand(-90, 90), -60, 0.9); if (Math.random() < 0.7) dusty(pick(RL.hit));
        }
      }
      if (!S.go && run) { S.go = 1; dusty(free ? RL.dusty[0] : RL.go); }
      if (free) {   // trying everything out: steering first, then steam in the desert, then the horn
        wig += Math.abs(S.x - ox); if (S.step === 0 && ((wig > 5 && t > 4) || S.z > 460)) S.step = 1; const st = S.z > 1118 ? 3 : S.z > 960 ? 2 : S.step; S.step = Math.max(S.step, st);
        for (const [z, i] of [[600, 0], [975, 1], [RC.meet - 175, 2]]) if (z0 < z && S.z >= z) dusty(RL.drive[i]); if (S.z > RC.meet - 100) { quiet(); go(RaceComic(S)); return; }
      }
      if (S.v > 9 && Math.random() < dt * 22) { const side = Math.random() < 0.5 ? -1 : 1; puff(W / 2 + side * 88, 650, rand(16, 32), '216,176,120', side * rand(30, 90), -26); } if (Math.random() < dt * (steam > 0 ? 30 : 7)) puff(W / 2 + 27 - lean * 16, 380, rand(12, steam > 0 ? 34 : 20), steam > 0 ? '250,250,250' : '90,80,76', rand(-20, 20) - lean * 60, -90, 0.9);
      for (const p of dust) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += 34 * dt; } for (let i = dust.length - 1; i >= 0; i--) if (dust[i].t > dust[i].max) dust.splice(i, 1); bits.update(dt);
      // the ranger comes up from behind
      if (!S.stopped && S.z > RC.ranger) { if (!siren) say('ranger', RL.ranger[0]); siren += dt; rg = { d: swMix(-4.5, 9, swEase((siren - 0.8) / 3)), x: S.x > 0 ? -4.6 : 4.6, keep: rg ? rg.keep : undefined }; if (rg.keep === undefined) rg.keep = rg.x; rg.x = rg.keep; if (siren > 4.4) tx = clamp(tx, -2.5, 2.5); if (siren > 6.6) { S.stopped = true; quiet(); rcDuck(0.4); go(RaceStop(S)); return; } }
      sir.set(siren > 0 ? 0.32 : 0);
      if (!S.jumped && S.z > RC.jump) { S.jumped = true; quiet(); go(RaceJump(S)); return; }
      if (S.z >= RC.end && over < 0) { over = 0; S.place = rcPlace(S); rcFx('cheer', 1); bits.burst(W / 2, 240, 80, SW_CONF, 520, 300); } if (over >= 0 && (over += dt) > 2.2) { quiet(); go(RaceEnd(S)); }
    },
    draw() {
      if (!rcReady()) { ctx.fillStyle = '#1a0f08'; ctx.fillRect(0, 0, W, H); bigText('Shoveling coal...', W / 2, H / 2, 40); return; }
      const G = rcMakeGround(), can = swEase((S.z - RC.desert + 220) / 260), des = swEase((S.z - RC.prairie + 90) / 170), turn = rcMid(S.z + 1) - rcMid(S.z); ctx.save(); if (shake > 0) ctx.translate(rand(-12, 12) * shake, rand(-9, 9) * shake); rcBack(turn * 230, des, can, t); rcEagle();
      // the ground, one thin strip at a time, from the horizon down to us
      const T = 1024 / 50, RW = 66, mz = rcMid(S.z);   // RW = how wide the picture of the road is, in meters
      for (let y = RC_HOR + 4; y < H + 12; y += 2) {
        const s = (y - RC_HOR) / CH, d = F / s, z = S.z + d - D, d2 = F / (s + 2 / CH), sh = clamp((d - d2) * T, 1, 60), red = clamp((z - RC.desert + 60) / 90, 0, 1), gr = clamp((RC.prairie + 40 - z) / 90, 0, 1), v = ((-z * T) % 2048 + 2048) % 2048, X = W / 2 + (-S.x * 0.86 + rcMid(z) - mz - turn * (z - S.z)) * s, w = RW * s, w1 = 42 * s, sy = Math.min(v, 2047 - sh);
        for (const p of [2, 0, 4]) {
          const al = p === 4 ? red : p === 0 ? gr : red < 1 && gr < 1 ? 1 : 0; if (al <= 0) continue; ctx.globalAlpha = al;
          if (s < 9) ctx.drawImage(G[1 + p], 0, sy, 1024, sh, -14, y, W + 28, 2.6);
          for (const [side, k] of [[1 + p, -1], [1 + p, 1], [1 + p, -2], [1 + p, 2], [p, 0]]) { const ww = k ? w1 : w, x0 = k > 0 ? X + w / 2 + (k - 1) * w1 : k < 0 ? X - w / 2 + k * w1 : X - w / 2; if (x0 < W + 14 && x0 + ww > -14) ctx.drawImage(G[side], 0, sy, 1024, sh, x0, y, ww + 1, 2.6); }
        }
        ctx.globalAlpha = 1;
      }
      const hz = ctx.createLinearGradient(0, RC_HOR, 0, RC_HOR + 74), hc = `${Math.round(swMix(swMix(226, 236, des), 214, can))},${Math.round(swMix(swMix(208, 196, des), 134, can))},${Math.round(swMix(swMix(140, 128, des), 96, can))}`; hz.addColorStop(0, `rgba(${hc},1)`); hz.addColorStop(1, `rgba(${hc},0)`); ctx.fillStyle = hz; ctx.fillRect(-14, RC_HOR, W + 28, 74); const hu = ctx.createLinearGradient(0, RC_HOR - 40, 0, RC_HOR + 1); hu.addColorStop(0, `rgba(${hc},0)`); hu.addColorStop(1, `rgba(${hc},0.95)`); ctx.fillStyle = hu; ctx.fillRect(-14, RC_HOR - 40, W + 28, 41);   // haze, so the land melts into the mountains
      // everything standing on it, far to near
      const L = []; for (const q of S.track) { const d = q.z - S.z + D; if (d > 420) break; if (d > 185 && !RC_BIG[q.n]) continue; if (d > 1.6 && !(q.gone && q.fly === undefined)) L.push([d, q]); } if (free) { const d = RC.meet - S.z + D; if (d < 215) L.push([d, null, 4]); } else for (const r of S.riders) { const d = r.z - S.z + D; if (d > 1.8 && d < 185) L.push([d, r, 1]); } if (rg) { const d = rg.d + D; if (d > 1.6) L.push([d, rg, 2]); } L.push([D, null, 3]); L.sort((a, b) => b[0] - a[0]);
      for (const [d, q, kind] of L) {
        if (kind === 3) { car(); continue; }
        if (kind === 4) { const a = clamp((215 - d) / 25, 0, 1); [4, 1, 2, 0, 5, 3].forEach((w, i) => { const [x, y, s] = proj(RC.meet, (i - 2.5) * 2.3); rcPic('fsav' + w, x, y, 5.4 * RC_SAVF[w] * s, { alpha: a }); }); continue; } const [x, y, s] = proj(d - D + S.z, q.x); const big = !kind && RC_BIG[q.n], a = clamp(big ? (420 - d) / 150 : (185 - d) / 30, 0, 1) * (kind ? 1 : clamp((d - 1.6) / 1.4, 0, 1));
        if (kind) { const n = kind === 2 ? 'rback' : 'sav' + q.i, ph = kind === 2 ? t * 9 : q.ph, h = (kind === 2 ? 4.3 : 4.9 * (RC_ART[n] ? RC_SAV[q.i] : 1)) * s, str = kind === 2 ? t * 1.7 : ph / Math.PI * 0.55 + q.i * 0.17; swShadow(x, y, s * 0.9, 0.3 * a);
          if (!rcGal(n, x, y, h, str, a)) rcPic(RC_ART[n] ? n : 'rback', x, y - Math.abs(Math.sin(ph)) * 0.24 * s, h, { alpha: a, rot: Math.sin(ph * 2) * 0.03, sy: 1 + Math.sin(ph * 2) * 0.025 });
          q.sx = x; q.sy = y - h; if (S.v > 5 && Math.random() < 0.05 && d < 30) puff(x, y, s * 0.35, '216,176,120', 0, -20, 0.5); continue; }
        { const m = RC_ART[q.n], hw = m ? q.h * s * m[3] / m[4] / 2 + 20 : 600; if (x + hw < 0 || x - hw > W) continue; } if (q.hit || q.grab) swShadow(x, y, q.h * s * 0.42, 0.25 * a); if (q.fly !== undefined && q.fly !== null) { q.fly += 1 / 60; if (q.fly < 1.2) rcPic(q.n, x + q.fly * 500 * (q.x < S.x ? -1 : 1), y - q.fly * 700 + q.fly * q.fly * 500, q.h * s, { rot: q.fly * 9, ay: 0.5 }); continue; }
        if (q.n === 'trestle') { rcPic('trestle', x, y, q.h * s, { alpha: a }); rcTrain(x, y, q.h * s, (d - 95) * 0.3 * s, a); continue; }
        if (q.n === 'arch') { rcPic('arch', x + 0.025 * q.h * s * RC_ART.arch[3] / RC_ART.arch[4], y, q.h * s, { alpha: a }); continue; }
        if (q.n === 'casino') { const im = INTRO_IMG.rc_casino; if (im && im.complete && im.naturalWidth) { ctx.globalAlpha = a; const h = q.h * s, w = h * im.naturalWidth / im.naturalHeight; ctx.drawImage(im, x - w / 2, y - h, w, h); ctx.globalAlpha = 1; } continue; }
        if (q.n === 'geyser') { rcPic('geyser', x, y, q.h * s, { alpha: a, sy: 1 + Math.sin(t * 5 + q.z) * 0.05 }); continue; }
        if (q.hit && /cow/.test(q.n) && rcGal(q.n, x, y + s * 0.05, q.h * s, q.ph === undefined ? Math.abs(q.z * 0.37) % 1 : q.ph, a, q.n === 'cow1' && (q.run || q.dir || (Math.floor(q.z + q.x * 3) % 2 ? 1 : -1)) < 0)) continue;
        rcPic(q.n, x, y + (q.n === 'gate' ? 0 : s * 0.05) - (q.grab ? (0.35 + Math.sin(t * 5 + q.z) * 0.15) * s : q.run ? Math.abs(Math.sin(t * 14)) * 0.3 * s : 0), q.h * s, { alpha: a, flip: q.flip || q.run > 0, rot: q.n === 'weed' ? t * 5 : 0, ay: q.n === 'weed' ? 0.9 : 1 }); if (q.n === 'gate') rcSign(x, y, q.h * s);
      }
      for (const p of dust) { ctx.globalAlpha = 0.5 * (1 - p.t / p.max); const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, `rgba(${p.col},1)`); g.addColorStop(1, `rgba(${p.col},0)`); ctx.fillStyle = g; ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); } ctx.globalAlpha = 1; bits.draw();
      if (steam > 0) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 16; i++) { const a = i * 0.39 + Math.floor(t * 20) * 0.7, r0 = 420 + (i * 97 % 160), r1 = r0 + 170; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r0, 380 + Math.sin(a) * r0 * 0.7); ctx.lineTo(W / 2 + Math.cos(a) * r1, 380 + Math.sin(a) * r1 * 0.7); ctx.stroke(); } }
      ctx.restore();
      if (siren > 0) { const f = Math.floor(t * 5) % 2; for (const [x, c] of [[0, f ? '255,30,30' : '40,90,255'], [W, f ? '40,90,255' : '255,30,30']]) { const g = ctx.createRadialGradient(x, H * 0.6, 0, x, H * 0.6, 520); g.addColorStop(0, `rgba(${c},0.55)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(x ? W - 520 : 0, 0, 520, H); } }
      if (bub) { const p = bub.r && bub.r.sx && bub.r.z > S.z - 3 ? [clamp(bub.r.sx, 200, W - 200), Math.max(200, bub.r.sy)] : bub.who === 'ranger' ? [rg && rg.sx ? clamp(rg.sx, 220, W - 220) : W / 2, rg && rg.sy ? Math.max(210, rg.sy) : 260] : null; if (p) bubble(bub.text, p[0], p[1], 340); }
      ui();
    },
  });
  function car() {
    const y = RC_HOR + CH * F / D, bob = S.v > 1 ? Math.sin(t * 38) * 1.6 + Math.sin(t * 13) * 2 * (Math.abs(S.x) > RC.road ? 3 : 1) : Math.sin(t * 40), x = W / 2 + S.x * 0.14 * F / D; swShadow(x, y - 2, 122, 0.4);
    rcPic('back', x, y + 6 + bob, 276, { rot: lean * 0.075 + (crash > 0 ? Math.sin(t * 40) * 0.07 * crash : 0), sy: 1 + Math.sin(t * 38) * 0.006 });
    if (steam > 0) for (const q of [-1, 1]) { const g = ctx.createRadialGradient(x + q * 50, y - 50, 2, x + q * 50, y - 40, 44 + Math.random() * 16); g.addColorStop(0, 'rgba(255,250,200,0.95)'); g.addColorStop(0.4, 'rgba(255,150,40,0.7)'); g.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = g; ctx.fillRect(x + q * 50 - 60, y - 100, 120, 120); }
  }
  function ui() {
    const p = S.place || rcPlace(S); if (!free) { inText(RC_TH[p], 96, 60, 66, p === 1 ? '#ffe27a' : '#fff', IN_RYE, 11); bigText(`of ${S.riders.length + 1}`, 96, 112, 24, '#fff'); rcPic('gift', 222, 84, 58); bigText(String(S.gifts), 284, 58, 40, '#fff');
    const bx = 420, bw = 440, along = z => bx + bw * clamp((z - RC.meet) / (RC.end - RC.meet), 0, 1); ctx.fillStyle = 'rgba(26,15,8,0.6)'; rrect(bx - 8, 30, bw + 16, 18, 9); ctx.fill(); for (const r of S.riders) { ctx.fillStyle = '#e8763a'; ctx.beginPath(); ctx.arc(along(r.z), 39, 6, 0, 7); ctx.fill(); } rcPic('side', along(S.z), 54, 34); rcPic('gate', bx + bw + 14, 56, 40); }
    rcRound(bB.x, bB.y, bB.r * (steam > 0 ? 1.08 : 1), 'stack', 'STEAM', S.coal > 0 || steam > 0); for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < S.coal ? 1 : 0.25; rcPic('coal', bB.x - 52 + i * 52, bB.y - bB.r - 8, 36); } ctx.globalAlpha = 1; rcRound(bH.x, bH.y, bH.r * (horn > 7 ? 1.1 : 1), 'boiler', 'HORN', horn <= 0); if (horn > 0) { ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(bH.x, bH.y, bH.r, -1.57, -1.57 + 6.283 * (1 - horn / 9)); ctx.stroke(); }
    if (hud) { ctx.save(); ctx.beginPath(); ctx.arc(270, 604, 50, 0, 7); ctx.fillStyle = '#e8c890'; ctx.fill(); ctx.clip(); inFrame(INTRO_ANIM.dusty.walk, 0, 270, 604 + 560, 620); ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(270, 604, 50, 0, 7); ctx.stroke(); bubble(hud.text, 290, 548, 300); }
    if (free) lesson();
    if (count > 0) { ctx.fillStyle = 'rgba(26,15,8,0.35)'; ctx.fillRect(0, 150, W, 190); inText(String(Math.min(3, Math.ceil(count))), W / 2, 235, 130 + (count % 1) * 60, '#ffe27a', IN_RYE, 16); tx = 0; }
    if (over >= 0) inText(RC_TH[p] + ' place!', W / 2, 220, 100, '#ffe27a', IN_RYE, 14);
  }
  // what to try next, with a finger or a glowing ring to show where
  function lesson() {
    const n = S.step === 0 && t > 0.5 ? 0 : S.step === 1 && S.z > 610 ? 1 : S.step === 2 && S.z > 960 ? 2 : -1; if (n < 0) return; ctx.save(); ctx.fillStyle = 'rgba(26,15,8,0.6)'; rrect(W / 2 - 350, 92, 700, 66, 18); ctx.fill(); fitFont('bold', 34, RL.how[n], 660); ctx.fillStyle = '#ffe27a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(RL.how[n], W / 2, 125);
    if (n === 0) { const q = Math.sin(t * 2.4); ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(W / 2 + q * 170, 690, 20, 0, 7); ctx.fill(); ctx.stroke(); }
    else { const b = n === 1 ? bB : bH, k = (t * 1.3) % 1; for (const q of [k, (k + 0.5) % 1]) { ctx.globalAlpha = 1 - q; ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 6 + q * 60, 0, 7); ctx.stroke(); } }
    ctx.restore();
  }
  me.debug = () => ({ z: S.z, v: S.v, x: S.x, place: rcPlace(S), gifts: S.gifts, coal: S.coal, crashes: S.crashes, siren }); me.S = S; me.steer = x => { tx = x; }; me.steam = doSteam; me.horn = doHorn; return me;
}
const RC_SAV = [1.02, 0.8, 1.14, 1.1, 0.84, 1], RC_SAVF = [1, 0.8, 1.14, 1.05, 0.8, 0.97];   // how tall each Savage is next to the others, from behind and from the front

// ---------- 3. the comic page: Dusty has seen somebody ----------
function RaceComic(S) {
  rcLoad(); let t = 0, said = false; const wind = rcLoop('hoof'), leave = () => { wind.stop(); go(RaceMeet(S)); }, P = [[0, [[24, 24], [800, 24], [640, 696], [24, 696]]], [1.7, [[826, 24], [1256, 24], [1256, 696], [666, 696]]]], END = 6.2;
  return {
    update(dt) { if (!rcReady()) { swDecode(); return; } const a = t; t += dt; swDecode(); if (a === 0) { rcMusicStop(); sfx('swish'); } if (t > 1.7 && !said) { said = true; sfx('swish'); swSay('dusty', RL.savagesSeen); } if (t > END) leave(); },
    draw() {
      ctx.fillStyle = '#f6efdc'; ctx.fillRect(0, 0, W, H); if (!rcReady()) return;
      P.forEach(([at, c], i) => {
        const k = t - at; if (k < 0) return; const s = swPop(Math.min(1, k * 3.4)), cx = (c[0][0] + c[1][0] + c[2][0] + c[3][0]) / 4, path = () => { ctx.beginPath(); c.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
        ctx.save(); ctx.translate(cx, H / 2); ctx.scale(s, s); ctx.translate(-cx, -H / 2); path(); ctx.save(); ctx.clip();
        if (i === 0) { const z = 1.3 + k * 0.06, w = 1280 * z, h = 720 * z; ctx.drawImage(RC_IMG.far, 385 - w * 0.478, 330 - h * 0.5, w, h); }   // the group, far off on the ridge
        else { ctx.fillStyle = '#ffb02a'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#f08a24'; ctx.save(); ctx.translate(985, 400); for (let q = 0; q < 22; q++) { ctx.rotate(Math.PI / 11); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -1500); ctx.lineTo(90, -1500); ctx.fill(); } ctx.restore(); ctx.fillStyle = wbHalf('rgba(150,40,10,0.22)'); ctx.fillRect(0, 0, W, H); rcPic('bigdusty', 968 - k * 2, 890 + k * 3, 720 + k * 6); }
        ctx.restore(); path(); ctx.lineJoin = 'round'; ctx.strokeStyle = '#120a14'; ctx.lineWidth = 9; ctx.stroke(); ctx.restore();
      });
      if (t > 2) { const s = swPop(Math.min(1, (t - 2) * 3)); ctx.save(); ctx.translate(960, 180); ctx.scale(1.25 * s, 1.25 * s); bubbleAt(RL.savagesSeen); ctx.restore(); } wbFade('#fff', 1 - t * 4); wbFade('#fff', (t - END + 0.3) * 4); swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y) || t > 2.6) leave(); }, debug: () => ({ t }),
  };
  function bubbleAt(text) { ctx.font = 'bold 34px Georgia, serif'; const w = ctx.measureText(text).width + 44; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#120a14'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -44, w / 2 + 6, 38, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(-4, 22); ctx.lineTo(12, -13); ctx.fill(); ctx.beginPath(); ctx.moveTo(-14, -9); ctx.lineTo(-4, 22); ctx.lineTo(12, -9); ctx.stroke(); ctx.fillStyle = '#120a14'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -43); }
}

// ---------- 4. they know each other! ----------
function RaceMeet(S) {
  rcLoad(); let t = 0, n = -1, k = 0; const eng = rcLoop('chuff'), bits = SwBits(), M = RL.meet, IN = 1.9, GY = 676, SPOT = [[4, 560], [1, 690], [2, 812], [0, 940], [5, 1075], [3, 1195]], at = w => SPOT.find(s => s[0] === w)[1], tall = w => 365 * RC_SAVF[w], DX = 372, DK = 4.1;
  const len = i => M[i][0] === 'yell' ? 2.4 : M[i][0] === 'all' ? 1.9 : Math.max(1.3 + M[i][1].length * 0.045, voiceLen(...M[i]) + 0.35), leave = () => { eng.stop(); rcDuck(1); go(RaceRun(rcStartRace(S))); };
  const next = () => { n++; k = 0; if (n >= M.length) { leave(); return; } const [who, text] = M[n]; if (who === 'yell') { swSay('dusty', text); rcFx('cheer', 0.7, 1, 0.2); buzz(80); } else if (who === 'all') { ['sav0', 'sav3', 'sav2'].forEach(w => swSay(w, text)); bits.burst(880, 260, 50, SW_CONF, 460, 300); } else swSay(who, text); };
  return {
    update(dt) { if (!rcReady()) { swDecode(); return; } const a = t; t += dt; swDecode(); bits.update(dt); if (n >= 0) rcMusic(0.35); eng.set(t < IN ? 0.35 * (1 - t / IN) + 0.08 : 0.08, 0.7); if (a < 1.1 && t >= 1.1) rcFx('steam', 0.6); if (n < 0) { if (t > IN) next(); return; } k += dt; if (k > len(n)) next(); },
    draw() {
      ctx.fillStyle = '#1a0f08'; ctx.fillRect(0, 0, W, H); if (!rcReady()) return; const L = n >= 0 && n < M.length ? M[n] : null, who = L && L[0], w = who && who[0] === 's' ? +who[3] : -1, near = who === 'dusty' || who === 'yell';
      // the camera cuts to whoever is talking and holds still
      let z = 1, cx = 640, cy = 360; if (near) { z = who === 'yell' ? 2.3 : 1.75; cx = who === 'yell' ? DX : 420; cy = who === 'yell' ? 455 : 480; } else if (w >= 0) { z = 1.9; cx = at(w); cy = Math.min(410, GY - tall(w) + 72); } cx = clamp(cx, W / 2 / z, W - W / 2 / z); cy = clamp(cy, H / 2 / z, H - H / 2 / z); const X = x => W / 2 + (x - cx) * z, Y = y => H / 2 + (y - cy) * z;
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); rcScene('desert'); rcPic('spire', 60, 470, 200); rcPic('cactus1', 480, 520, 150); rcPic('cactus2', 1262, 560, 90);
      SPOT.forEach(([q, x]) => { swShadow(x, GY - 6, 60, 0.35); rcPic('fsav' + q, x, GY, tall(q)); });
      const e = 1 - swEase(t / IN), px = 172 - e * 560; swShadow(px, 690, 190, 0.35); rcPic('side', px, 696 + (t < IN ? Math.sin(t * 50) * 1.5 : 0), 250);
      if (t > IN - 0.3) { const f = who === 'yell' && k < 2.2 ? 30 : near ? Math.min(35, 32 + Math.floor(k * 4)) : 0; dusty(f); } bits.draw(); ctx.restore();
      if (who === 'yell') shout(L[1], k); else if (who === 'all') bubble(L[1], 880, 270, 460); else if (L) { if (near) bubble(L[1], X(DX), Y(GY + 14 - RC_TALL.dusty * DK) - 6, 460); else bubble(L[1], X(at(w)), Math.max(150, Y(GY - tall(w)) - 6), w === 1 ? 300 : 460); }
      wbFade('#fff', 1 - t * 4); wbFade('#1a0f08', n === M.length - 1 ? (k - len(n) + 0.35) * 3 : 0); swSkip();
    },
    tap(x, y) { if (swSkipHit(x, y)) { leave(); return; } if (n >= 0 && k > 0.5) next(); }, debug: () => ({ t, n, k }), seek(i) { t = IN; while (n < i) { n++; } k = 0.6; },
  };
  function dusty(f) { swShadow(DX, GY + 12, 50, 0.35); inFrame(FP_ANIM.dusty.work, f, DX, GY + 14, RC_TALL.dusty * DK); }
  function shout(s, q) { const p = swPop(Math.min(1, q * 4)); ctx.save(); ctx.translate(W / 2 - 50, 104); ctx.rotate(-0.05); ctx.scale(p, p); ctx.font = '900 italic 118px "Arial Black", Impact, sans-serif'; const k = Math.min(1, 860 / ctx.measureText(s).width); ctx.scale(k, k); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.fillStyle = ctx.strokeStyle = '#120a14'; ctx.lineWidth = 30; ctx.strokeText(s, 7, 9); ctx.strokeStyle = '#fff'; ctx.lineWidth = 17; ctx.strokeText(s, 0, 0); ctx.fillStyle = '#ffd23f'; ctx.fillText(s, 0, 0); ctx.restore(); }
}

// ---------- 5. the ranger ----------
function RaceStop(S) {
  rcLoad(); let t = 0, bub = null, x = 0, v = 0, to = null, sum = 0, n = 0; const say = (who, text, len) => { bub = { who, text, t: Math.max(len || 1.4 + text.length * 0.05, voiceLen(who, text) + 0.15) }; swSay(who, text); }, R = RL.ranger, D = RL.stop.dusty, W0 = 7.2, W1 = 15.4; let out = 8.6;   // out: when the scene ends, later if his recording is longer
  const cue = [[0.4, () => say('ranger', R[1])], [3, () => say('dusty', D[0])], [5.2, () => say('ranger', R[2], 2)], [W1 + 0.4, () => say('ranger', R[3])], [W1 + 3.3, () => say('dusty', D[1], 1.6)], [W1 + 4.8, () => { const ok = sum / Math.max(1, n) < 55, L = ok ? R[4] : R[5]; say('ranger', L, 3.4); out = Math.max(8.6, 4.9 + voiceLen('ranger', L) + 0.6); if (ok) rcFx('grab', 0.8); }]]; let ci = 0;
  const leave = () => { rcDuck(1); go(RaceRun(S, { resume: true })); }, sir = rcLoop('siren'); let off = false;
  return {
    update(dt) {
      t += dt; swDecode(); rcMusic(0.2); if (t < 1) sir.set(0.15 * (1 - t)); else if (!off) { off = true; sir.stop(); } if (bub && (bub.t -= dt) <= 0) bub = null; while (ci < cue.length && t >= cue[ci][0]) cue[ci++][1]();
      if (t > W0 && t < W1) { v += (Math.sin(t * 1.7) * 190 + Math.sin(t * 3.1 + 1) * 130) * dt; v *= 1 - 1.1 * dt; x += v * dt; if (to !== null) { x += clamp(to - x, -330 * dt, 330 * dt); v *= 1 - 3 * dt; } x = clamp(x, -230, 230); sum += Math.abs(x); n++; } if (t > W1 + out) leave();
    },
    draw() {
      if (!rcReady()) return; rcScene('desert'); const f = Math.floor(t * 4) % 2, k = swEase((t - W0) / (W1 - W0)), y = swMix(500, 700, k), h = swMix(1.7, 3.6, k); rcPic('cactus1', 90, 470, 260); rcPic('front', 330, 500, 210); const near = t < 2.7; if (near) rcPic('rfront', 960, 706, 480);
      for (const [q, c, on] of [[near ? 975 : 1180, '255,40,30', f], [near ? 1040 : 1270, '50,110,255', !f]]) if (on) { const g = ctx.createRadialGradient(q, near ? 270 : 210, 0, q, near ? 270 : 210, 240); g.addColorStop(0, `rgba(${c},0.6)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(q - 240, 0, 480, 460); }
      ctx.fillStyle = 'rgba(255,248,230,0.85)'; ctx.beginPath(); ctx.moveTo(634, 480); ctx.lineTo(646, 480); ctx.lineTo(664, H); ctx.lineTo(616, H); ctx.fill();
      const lean = t > W0 && t < W1 ? clamp(v / 500, -0.35, 0.35) : 0; rcMan('dusty', 640 + x * (0.4 + 0.6 * k), y, h, { f: t > W0 && t < W1 ? Math.floor(t * 6) : 0, rot: lean + (t > W0 && t < W1 ? Math.sin(t * 6) * 0.04 : 0) }); if (!near) rcPic('rfoot', 930, 690, 400 * swPop((t - 2.7) / 0.3), { sy: 1 + Math.sin(t * 3) * 0.004 });
      if (bub) bubble(bub.text, bub.who === 'ranger' ? 930 : 640 + x, bub.who === 'ranger' ? (near ? 236 : 290) : y - 82 * h, 360); if (t > W0 - 1.6 && t < W1) bigText(RL.stop.how, W / 2, 118, 34, '#fff'); wbFade('#1a0f08', 1 - t * 2); wbFade('#1a0f08', (t - W1 - out + 0.5) * 2); swSkip();
    },
    down(px) { to = px - 640; }, move(px) { if (to !== null) to = px - 640; }, up() { to = null; }, tap(px, py) { if (swSkipHit(px, py)) { sir.stop(); leave(); } }, debug: () => ({ t, x }),
  };
}

// ---------- 6. the big jump. It stops in mid air, the way it always does ----------
function RaceJump(S) {
  rcLoad(); let t = 0, froze = false, land = false; const bits = SwBits(), A = 1, FZ = 1.75, B = 2.6, bot = [], tell = i => voiceSay('narrator', RL.jump[i]) || swSay('jimmy', RL.jump[i]); let shake = 0, L1 = 2.7, HOLD = 5.2;   // L1: the first line's time, HOLD: the whole freeze. Both stretch to fit the recordings
  const pos = q => q < A ? [swMix(-160, 470, q / A), 304 - swEase((q - A + 0.28) / 0.28) * 26, -0.2 * swEase((q - A + 0.28) / 0.28)] : q < B ? (() => { const k = (q - A) / (B - A); return [swMix(470, 905, k), 278 - Math.sin(k * Math.PI) * 112 + k * 26, -0.32 + k * 0.62]; })() : [905 + (q - B) * 560, 304 - Math.abs(Math.sin((q - B) * 11)) * 26 * Math.max(0, 1 - (q - B) * 1.4), 0.3 * Math.max(0, 1 - (q - B) * 5)];
  const clock = () => t < FZ ? t : t < FZ + HOLD ? FZ : t - HOLD, leave = () => { S.z = RC.jump + 12; S.v = 24; S.x = 0; S.riders.forEach(r => { r.z = Math.min(r.z, S.z + 70); r.z += r.z > S.z - 14 ? 6 : 0; }); go(RaceRun(S, { resume: true })); };
  return {
    update(dt) {
      const c0 = clock(); t += dt; swDecode(); if (t < 0.9) rcMusic(0.5); const c = clock(); if (c0 < A && c >= A) { rcMusicStop(); const m = rcFx('metal', 0.9); if (m) m.g.gain.setTargetAtTime(0, ac.currentTime + 0.62, 0.03); buzz(200); } if (t > FZ && !froze) { froze = true; sfx('swish'); L1 = Math.max(2.7, voiceLen('narrator', RL.jump[0]) + 0.25); HOLD = L1 + Math.max(2.5, voiceLen('narrator', RL.jump[1]) + 0.35); tell(0); } if (t > FZ + L1 && froze === true) { froze = 2; tell(1); }
      if (c >= B && !land) { land = true; shake = 1; rcFx('crunch', 1); rcFx('boing', 0.7, 0.8, 0.15); rcFx('cheer', 0.7, 1, 0.3); buzz([120, 40, 120]); for (const [n, vx] of [['lamp', 120], ['spring', -60], ['door', 40]]) bot.push({ n, x: 905, y: 270, vx, vy: rand(-420, -260), r: 0 }); } shake = Math.max(0, shake - dt * 2); if (t < FZ || t > FZ + HOLD) for (const p of bot) { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += 7 * dt; } if (c > B + 1.1) leave();
    },
    draw() {
      if (!rcReady()) return; ctx.save(); const c = clock(), [x, y, r] = pos(c), fz = t > FZ && t < FZ + HOLD, z = fz ? 1.5 : 1; if (shake) ctx.translate(rand(-14, 14) * shake, rand(-14, 14) * shake); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(fz ? -x : -W / 2, fz ? -clamp(y + 40, 240, 480) : -H / 2); ctx.drawImage(RC_IMG.gap, 0, 0, W, H);
      rcPic('rfoot', 330, 300, 78); rcPic('side', x, y + (c < A ? Math.sin(t * 60) * 2 : 0), 118, { rot: r }); for (const p of bot) rcPic(p.n, p.x, p.y, 40, { rot: p.r, ay: 0.5 }); ctx.restore();
      if (fz) { ctx.fillStyle = 'rgba(120,60,10,0.12)'; ctx.fillRect(0, 0, W, H); wbBars(1); const L = t < FZ + L1 ? RL.jump[0] : RL.jump[1]; ctx.fillStyle = '#f4e4bc'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(150, 566, 980, 92, 16); ctx.fill(); ctx.stroke(); fitFont('italic bold', Math.round(32 * UI), L, 930); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(L, W / 2, 613); }
      if (c > B + 0.2) bubble(RL.bridge, 200, 230, 300); wbFade('#1a0f08', (c - B - 0.8) * 4); swSkip();
    },
    tap(px, py) { if (swSkipHit(px, py)) { rcMusicStop(); leave(); } else if (t > FZ + 0.8 && t < FZ + HOLD) t = FZ + HOLD; }, debug: () => ({ t }),
  };
}

// ---------- 7. the finish. Wes asks how he likes the car ----------
function raceResult(S) {
  const m = S.place > 1 ? 1 : S.gifts >= RC.gold ? 3 : 2, b = save.race; if (!RC_LIVE) return m; if (!b || S.place < b.place || (S.place === b.place && S.gifts > b.gifts)) save.race = { place: S.place, gifts: S.gifts }; save.raceDone = true; medalAward('race', m); return m;
}
function RaceEnd(S) {
  rcLoad(); S = S || { place: 1, gifts: 9 }; const medal = raceResult(S), E = RL.end; let t = 0, bub = null, shake = 0, card = 0, down = -1; const bits = SwBits(), puffs = [], say = (who, text, len) => { bub = { who, text, t: Math.max(len || 1.4 + text.length * 0.05, voiceLen(who, text) + 0.15) }; swSay(who, text); };
  const CX = 560, G = 662, T0 = 8.2;   // the pieces: [what, height, starts at (dx, dy), lands at (x, y), turns, when]
  const P = [['door', 92, 60, -110, 760, G + 26, 1.5, -1.9], ['lamp', 70, -120, -120, 300, G + 24, -2.2, -1.1], ['stack', 120, -75, -230, 210, G - 10, -1.6, 0], ['wheel', 128, 150, -70, 905, G + 14, 7.4, 0.05], ['wheel', 128, -10, -60, 400, G + 34, -4.7, 0.1], ['spring', 90, 60, -60, 690, G + 40, 3, 0.15], ['boiler', 150, -100, -120, 330, G - 4, -0.25, 0.1], ['body', 170, 30, -90, CX + 20, G, 0.06, 0], ['roof', 190, 40, -190, CX + 40, G - 60, 6.283, 0.9]];
  const cue = [[0.6, () => { rcFx('cheer', 0.8); bits.burst(640, 200, 70, SW_CONF, 480, 300); }], [2.4, () => say('wes', E.wes)], [4.8, () => say('dusty', E.dusty[0], 2.4)], [T0 - 1.9, () => { rcFx('boing', 0.5); rcFx('crunch', 0.3, 1.5, 0.35); bub = null; rcMusicStop(); }], [T0 - 1.1, () => rcFx('crunch', 0.3, 1.8, 0.4)], [T0, () => { down = 0; shake = 1; rcFx('collapse', 1); buzz([80, 40, 80, 40, 200]); for (let i = 0; i < 26; i++) puffs.push({ x: CX + rand(-200, 200), y: G + rand(-160, 10), r: rand(40, 110), vx: rand(-90, 90), t: rand(-0.5, 0) }); }],
    [T0 + 3.6, () => say('dusty', E.dusty[1], 2.2)], [T0 + 6, () => say('jerry', E.jerry, 2.6)], [T0 + 8.8, () => say('jimmy', E.jimmy, 2.2)], [T0 + 11.2, () => { const m = rcFx('metal', 0.7); if (m) m.g.gain.setTargetAtTime(0, ac.currentTime + 1.3, 0.1); shake = 0.6; }], [T0 + 13.4, () => { card = 0.01; }]]; let ci = 0;
  const a = { x: 330, y: 560, w: 300, h: 92 }, b = { x: 660, y: 560, w: 300, h: 92 }, SP = { wes: [840, 390], dusty: [205, 370], jerry: [950, 380], jimmy: [1060, 360] };
  return {
    update(dt) {
      t += dt; swDecode(); if (t < T0 - 1.9 || t > T0 + 13) rcMusic(0.4); if (down >= 0) down += dt; shake = Math.max(0, shake - dt * 1.2); bits.update(dt); if (bub && (bub.t -= dt) <= 0) bub = null; for (const p of puffs) { p.t += dt; if (p.t > 0) { p.x += p.vx * dt; p.y -= 26 * dt; p.r += 40 * dt; } }
      while (ci < cue.length && t >= cue[ci][0]) cue[ci++][1](); if (card) card = Math.min(1, card + dt * 2);
    },
    draw() {
      if (!rcReady()) { ctx.fillStyle = '#1a0f08'; ctx.fillRect(0, 0, W, H); return; } ctx.save(); if (shake) ctx.translate(rand(-12, 12) * shake, rand(-12, 12) * shake); rcScene('canyon'); rcPic('gate', 640, 560, 420); rcSign(640, 560, 420); rcPic('cake', 90, 640, 170); rcPic('balloons', 1190, 500, 240, { flip: true, rot: Math.sin(t) * 0.05 });
      [['nancy', 1210, 640, 3], ['jimmy', 1060, 640, T0 + 8.8], ['german', 1140, 660], ['janet', 740, 590, 1], ['angel', 330, 600, T0 + 4], ['jerry', 950, 660, T0 - 2.6]].forEach(([w, x, y, t0]) => rcMan(w, x, y, 3.1, t0 === undefined ? {} : { play: t - t0 }));
      const gone = P.map(p => t - T0 - p[7]); if (down < 0) { swShadow(CX, G - 4, 210, 0.35); rcPic('front', CX, G, 330, { rot: t > T0 - 1.9 ? Math.sin(t * 34) * 0.012 : 0 }); }
      P.forEach((p, i) => { let q = gone[i]; if (q < 0) { if (down < 0) return; q = 0; } const k = clamp(q / 0.62, 0, 1), x = swMix(CX + p[2], p[4], swEase(k)), y0 = G + p[3] + p[1] / 2, up = p[0] === 'roof' ? 330 : 70; let y = swMix(y0, p[5], k * k) - Math.sin(k * Math.PI) * up; const bn = q > 0.62 ? Math.abs(Math.sin((q - 0.62) * 9)) * 24 * Math.max(0, 1 - (q - 0.62) * 1.8) : 0; const turn = p[0] === 'door' || p[0] === 'lamp' ? p[6] * swEase(k) : p[6] * k; rcPic(p[0], x, y - p[1] / 2 - bn, p[1], { rot: turn, ay: 0.5 }); });
      rcMan('dusty', 205, 690, 3.6, { play: t - 1.2 }); rcMan('wes', 840, 696, 3.6); if (t > 3) rcPic('rfoot', 60, 712, 200);
      for (const p of puffs) if (p.t > 0 && p.t < 2.6) { ctx.globalAlpha = 0.75 * (1 - p.t / 2.6); const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, 'rgba(236,214,180,1)'); g.addColorStop(1, 'rgba(236,214,180,0)'); ctx.fillStyle = g; ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); } ctx.globalAlpha = 1; bits.draw(); ctx.restore();
      if (bub) bubble(bub.text, SP[bub.who][0], SP[bub.who][1], 380);
      if (card) { ctx.globalAlpha = card; ctx.fillStyle = 'rgba(26,15,8,0.72)'; ctx.fillRect(0, 0, W, H); inText(RL.title, W / 2, 110, 72, '#ffe27a', IN_RYE, 12); bigText(`${RC_TH[S.place]} place`, W / 2, 220, 54, '#fff'); bigText(`Presents: ${S.gifts}`, W / 2, 290, 42, '#ffe7a8'); for (let q = 1; q <= 3; q++) drawMedal(W / 2 + (q - 2) * 130, 400, 48, medal >= q ? q : 0, t + q); bigText(RC_LIVE ? nextGoal('race') : ['Next: Finish in 1st place', `Next: Finish 1st with ${RC.gold} presents`, 'All medals won!'][medal - 1], W / 2, 500, 30, '#fff'); button(a, 'Race again'); button(b, 'Back to town'); ctx.globalAlpha = 1; } else swSkip(); wbFade('#1a0f08', 1 - t * 2);
    },
    tap(x, y) { if (!card) { if (swSkipHit(x, y)) { card = 0.5; ci = cue.length; bub = null; down = down < 0 ? 0 : down; t = Math.max(t, T0 + 13.5); } return; } if (inside(a, x, y)) { go(RaceRun(rcStartRace(rcNewRun()))); } else if (inside(b, x, y)) { rcMusicStop(); go(Menu()); } }, debug: () => ({ t, card }),
  };
}
