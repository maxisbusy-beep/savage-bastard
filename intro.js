// =====================================================================
//  THE SAVAGE BASTARD  -  TV-style opening: a walk down Main Street
//  (plays after the title screen; "Skip" in the corner jumps past it)
// =====================================================================

// ---------- NAME CARDS: edit names and jokes freely, keep the quotes and commas ----------
// [name on the sign, joke underneath, small word above the sign (or '')]
const INTRO_CARDS = {
  tagline: 'Out where the mustaches grow wild...',
  jimmy:  ['Marshal Jimmy', "Can't be shot. Just disappointed in you.", 'Starring'],
  nancy:  ['Nancy', 'Runs the ranch. Runs the Marshal.', ''],
  angel:  ['Angel', 'Patches you up, then throws you out.', ''],
  jerry:  ['Jerry Mark', 'Hiding from the soap.', ''],
  janet:  ['Miss Janet', 'Schoolmarm by day. Roast beef by night.', ''],
  wes:    ['The Drifter Wes', 'Settled down. His mustache never did.', ''],
  german: ['& Germán', 'Says nothing. Always right.', ''],
  dusty:  ['Colonel Dusty', 'Has never taken off the sunglasses.', ''],
  savage: ['The Savage Bastard', "Hasn't been seen in years.", 'Special guest star'],
  stache: ['The Mustache', 'as Himself', 'and'],
  title: 'THE SAVAGE BASTARD',
  credit: 'An Allen Family Production',
};

// ---------- art ----------
const INTRO_IMG = {};
for (const n of ['town', 'jimmy', 'nancy', 'angel', 'jerrymark', 'janet', 'wesgerman', 'dusty', 'stache']) {
  const im = new Image(); im.src = 'intro/' + n + '.webp?v=1'; INTRO_IMG[n] = im;
}
const introLoaded = () => Object.values(INTRO_IMG).filter(im => im.complete && im.naturalWidth > 0).length;
try { if (document.fonts) document.fonts.load('48px Rye'); } catch (e) {}

const IN_TW = 4032, IN_TH = 1022;          // size of the Main Street painting
const IN_RYE = '"Rye", Georgia, serif';
const inEaseIO = x => (x = Math.max(0, Math.min(1, x)), x * x * x * (x * (x * 6 - 15) + 10));
const inEaseOut = x => (x = Math.max(0, Math.min(1, x)), 1 - Math.pow(1 - x, 3));
const inEaseIn = x => (x = Math.max(0, Math.min(1, x)), x * x * x);
const inBack = x => { x = Math.max(0, Math.min(1, x)); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const inLerp = (a, b, k) => a + (b - a) * k;

// ---------- the shot list ----------
// t = when the camera arrives at that spot (seconds); bx = the building's spot in the painting;
// side = where the character stands on screen (L or R). The name card goes on the other side.
const IN_STOPS = [
  { t: 8,  key: 'jimmy',  img: 'jimmy',     bx: 272,  side: 'R', h: 690, cut: true },
  { t: 12, key: 'nancy',  img: 'nancy',     bx: 706,  side: 'L', h: 600 },
  { t: 16, key: 'angel',  img: 'angel',     bx: 1182, side: 'R', h: 660, cut: true },
  { t: 20, key: 'jerry',  img: 'jerrymark', bx: 1330, side: 'L', h: 600, z: 0.95 },
  { t: 24, key: 'janet',  img: 'janet',     bx: 1688, side: 'R', h: 610 },
  { t: 28, key: 'wes',    img: 'wesgerman', bx: 2200, side: 'L', h: 610 },
  { t: 32, key: 'dusty',  img: 'dusty',     bx: 2664, side: 'R', h: 650 },
  { t: 36, key: 'savage', img: null,        bx: 3049, side: 'R' },
  { t: 40, key: 'stache', img: 'stache',    bx: 3830, side: 'L', h: 430 },
];
const IN_FINALE = 44, IN_END = 68;

function inCamClamp(x, z) { const hw = W / 2 / z; return { x: Math.max(hw, Math.min(IN_TW - hw, x)), y: IN_TH - H / 2 / z, z }; }
let IN_KEYS = null;
function introKeys() {
  const k = [{ t: 0, x: 99999, z: H / IN_TH }, { t: 5.4, x: 0, z: H / IN_TH }, { t: 8, x: 0, z: 0.76 }];
  for (const s of IN_STOPS) {
    const z = s.z || 0.85, off = 0.14 * W / z;
    const c = inCamClamp(s.side === 'R' ? s.bx + off : s.bx - off, z);
    s.cam = c; s.sx = s.side === 'R' ? 0.73 * W : 0.27 * W;
    k.push({ t: s.t + 0.85, x: c.x, z }, { t: s.t + 4, x: c.x + (s.side === 'R' ? 14 : -14), z: z * 1.025 });
  }
  return k;
}
function inCamAt(t) {
  const k = IN_KEYS || (IN_KEYS = introKeys()); let i = 0;
  while (i < k.length - 2 && t > k[i + 1].t) i++;
  const a = k[i], b = k[i + 1], e = inEaseIO((t - a.t) / (b.t - a.t));
  const z = inLerp(a.z, b.z, e);
  const ca = inCamClamp(a.x, z), cb = inCamClamp(b.x, z);
  return inCamClamp(inLerp(ca.x, cb.x, e), z);
}

// =====================================================================
//  MUSIC: an original galloping western theme, played by a tiny synth
// =====================================================================
const IN_NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const inHz = n => { const m = /^([A-G]#?)(\d)$/.exec(n); return 440 * Math.pow(2, (IN_NOTE[m[1]] + 12 * (+m[2] + 1) - 69) / 12); };
const IN_CHORDS = {
  Am: ['A2', ['A3', 'C4', 'E4', 'A4']], C: ['C3', ['G3', 'C4', 'E4', 'G4']], G: ['G2', ['G3', 'B3', 'D4', 'G4']],
  F: ['F2', ['F3', 'A3', 'C4', 'F4']], E: ['E2', ['E3', 'G#3', 'B3', 'E4']], Dm: ['D3', ['A3', 'D4', 'F4', 'A4']],
  Em: ['E2', ['E3', 'G3', 'B3', 'E4']],
};
const IN_A = [['Am', 'E4 . A4 . B4 C5 B4 A4'], ['Am', 'E5 . . . . . _ _'], ['C', 'G4 . C5 . D5 E5 D5 C5'], ['G', 'D5 . . . B4 . _ _'],
  ['F', 'A4 . C5 . F5 . E5 D5'], ['C', 'E5 . . C5 G4 . _ _'], ['E', 'G#4 . B4 . E5 . D5 B4'], ['Am', 'A4 . . . . . _ _']];
const IN_B = [['F', 'C5 . . A4 C5 . F5 .'], ['G', 'D5 . . B4 D5 . G5 .'], ['Em', 'E5 . D5 . B4 . G4 .'], ['Am', 'A4 . . . E5 . . .'],
  ['F', 'F5 . E5 . D5 . C5 .'], ['G', 'D5 . C5 . B4 . G4 .'], ['E', 'B4 . . . G#4 . B4 .'], ['E', 'E5 . . . . . _ _']];
// each bar: [chord, melody, voice] ; voice: w = whistle, t = trumpet, wt = both, '' = none
const IN_SONG = [
  ['Am', '', ''], ['Am', '', ''], ['Dm', '', ''], ['E', '', ''],
  ...IN_A.map(b => [b[0], b[1], 'w']),
  ...IN_B.map(b => [b[0], b[1], 't']),
  ['Am', 'A4 . C5 . E5 . A5 .', 't'], ['E', 'G#5 . . . B5 . . .', 't'],
  ...IN_A.map((b, i) => [b[0], i === 7 ? 'A4 . . . . . . .' : b[1], 'wt']),
];

function IntroAudio() {
  if (!ac) return null;
  const master = ac.createGain(), comp = ac.createDynamicsCompressor(); master.gain.value = 0.85;
  comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
  master.connect(comp); comp.connect(ac.destination);
  const noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const env = (g, when, peak, att, dur) => { g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(peak, when + att); g.gain.exponentialRampToValueAtTime(0.0001, when + dur); };
  function osc(type, f, when, dur, peak, att = 0.005, dest = master) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, when);
    o.connect(g); g.connect(dest); env(g, when, peak, att, dur); o.start(when); o.stop(when + dur + 0.05); return o;
  }
  function nz(when, dur, peak, type, f, q = 1, f2) {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, when); fl.Q.value = q;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, when + dur);
    s.connect(fl); fl.connect(g); g.connect(master); env(g, when, peak, Math.min(0.01, dur / 4), dur); s.start(when); s.stop(when + dur + 0.05);
  }
  const V = {
    whistle(f, when, dur) {
      const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f * 0.96, when); o.frequency.exponentialRampToValueAtTime(f, when + 0.05);
      l.frequency.value = 5.5; lg.gain.value = f * 0.012; l.connect(lg); lg.connect(o.frequency);
      o.connect(g); g.connect(master);
      g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(0.13, when + 0.04);
      g.gain.setValueAtTime(0.12, when + Math.max(0.05, dur - 0.06)); g.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.04);
      o.start(when); l.start(when); o.stop(when + dur + 0.1); l.stop(when + dur + 0.1);
    },
    trumpet(f, when, dur, vol = 0.075) {
      const fl = ac.createBiquadFilter(), g = ac.createGain(); fl.type = 'lowpass'; fl.Q.value = 2;
      fl.frequency.setValueAtTime(700, when); fl.frequency.linearRampToValueAtTime(2800, when + 0.05); fl.frequency.linearRampToValueAtTime(1800, when + 0.2);
      fl.connect(g); g.connect(master);
      g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + 0.035);
      g.gain.setValueAtTime(vol * 0.85, when + Math.max(0.05, dur - 0.05)); g.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.05);
      for (const d of [1, 1.005]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * d; o.connect(fl); o.start(when); o.stop(when + dur + 0.1); }
    },
    bass(f, when, vol = 0.3) { osc('triangle', f, when, 0.42, vol); osc('sine', f / 2, when, 0.3, vol * 0.5); },
    strum(notes, when, vol = 0.045, ring = 0.25) {
      notes.forEach((n, i) => {
        const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 1900; fl.connect(master);
        osc('sawtooth', inHz(n), when + i * 0.014, ring, vol, 0.003, fl);
      });
    },
    clop(when, hi) {
      const o = osc('sine', hi ? 950 : 640, when, 0.07, 0.13); o.frequency.exponentialRampToValueAtTime(hi ? 560 : 380, when + 0.05);
      nz(when, 0.025, 0.04, 'bandpass', 2500, 2);
    },
    timp(when, vol = 0.5) { const o = osc('sine', 100, when, 1.1, vol); o.frequency.exponentialRampToValueAtTime(70, when + 0.5); nz(when, 0.12, vol * 0.4, 'lowpass', 400); },
    snare(when, vol) { nz(when, 0.07, vol, 'highpass', 1800); },
    whip(when) { nz(when - 0.14, 0.13, 0.05, 'bandpass', 700, 2, 4000); nz(when, 0.05, 0.45, 'highpass', 3000); },
    ping(when) { const o = osc('sine', 2500, when, 0.45, 0.12); o.frequency.exponentialRampToValueAtTime(3300, when + 0.04); osc('sine', 3900, when, 0.25, 0.04); nz(when, 0.03, 0.15, 'highpass', 4000); },
    ding(when) { osc('sine', 1320, when, 1.3, 0.16); osc('sine', 2652, when, 0.8, 0.06); osc('sine', 3920, when, 0.4, 0.03); },
    clang(when) { for (const [f, v] of [[430, 0.12], [1137, 0.08], [1771, 0.06], [2519, 0.04]]) osc('triangle', f, when, 0.9, v); nz(when, 0.04, 0.2, 'highpass', 2000); },
    bugle(when) { [['G4', 0, 0.14], ['C5', 0.16, 0.14], ['E5', 0.32, 0.14], ['G5', 0.48, 0.26], ['E5', 0.78, 0.12], ['G5', 0.93, 0.5]].forEach(([n, d, l]) => V.trumpet(inHz(n), when + d, l, 0.1)); },
    fall(when) { const o = osc('sine', 2200, when, 0.62, 0.09, 0.02); o.frequency.exponentialRampToValueAtTime(380, when + 0.6); },
    thump(when, vol = 0.55) { const o = osc('sine', 150, when, 0.35, vol); o.frequency.exponentialRampToValueAtTime(42, when + 0.25); nz(when, 0.15, vol * 0.4, 'lowpass', 500); },
    bonk(when) { const o = osc('square', 620, when, 0.14, 0.07); o.frequency.exponentialRampToValueAtTime(260, when + 0.12); V.clop(when, false); },
    pop(when) { const o = osc('sine', 260, when, 0.16, 0.15); o.frequency.exponentialRampToValueAtTime(900, when + 0.12); },
    bang(when) { nz(when, 0.55, 0.6, 'lowpass', 1500); const o = osc('sine', 110, when, 0.4, 0.5); o.frequency.exponentialRampToValueAtTime(40, when + 0.3); },
    wind(when, dur) { nz(when, dur, 0.06, 'bandpass', 420, 1.2, 900); },
    sparkle(when, vol = 0.05) { ['C7', 'E7', 'G7', 'C8'].forEach((n, i) => osc('sine', inHz(n), when + i * 0.05, 0.35, vol)); },
    bristle(when) { const o = osc('sawtooth', 900, when, 0.25, 0.06); o.frequency.exponentialRampToValueAtTime(200, when + 0.2); },
  };
  return { V, master };
}

// every sound in the opening, with its time in seconds: f(V, when)
function introEvents() {
  const ev = [];
  const at = (t, f) => ev.push({ t, f });
  IN_SONG.forEach(([ch, mel, voice], b) => {
    const t0 = b * 2, [root, notes] = IN_CHORDS[ch], fifth = inHz(root) * 1.5;
    const finale = b >= 22, last = b === IN_SONG.length - 1;
    // bass: boom on beats 1 and 3
    at(t0, (V, w) => V.bass(inHz(root), w, finale ? 0.36 : 0.3));
    if (!last) at(t0 + 1, (V, w) => V.bass(fifth, w));
    // guitar: chick on beats 2 and 4 (every beat in the finale)
    if (b >= 2 && !last) for (const k of finale ? [0, 1, 2, 3] : [1, 3]) at(t0 + k * 0.5, (V, w) => V.strum(notes, w, k % 2 ? 0.045 : 0.035));
    if (last) at(t0, (V, w) => { V.strum(notes, w, 0.07, 2.6); V.strum(notes.map(n => n.replace(/\d/, d => +d + 1)), w + 0.03, 0.04, 2.6); V.timp(w, 0.7); V.whip(w); });
    // hooves: clip-clop-clop on every beat
    if (!last) for (let k = 0; k < 4; k++) {
      at(t0 + k * 0.5, (V, w) => V.clop(w, true)); at(t0 + k * 0.5 + 0.25, (V, w) => V.clop(w, false)); at(t0 + k * 0.5 + 0.375, (V, w) => V.clop(w, true));
    }
    if (finale && !last) at(t0, (V, w) => V.timp(w, 0.45));
    if (b === 20 || b === 21) for (let k = 0; k < 16; k++) at(t0 + k * 0.125, (V, w) => V.snare(w, 0.03 + (b - 20 + k / 16) * 0.06));
    // melody
    if (mel) {
      const s = mel.split(' ');
      s.forEach((n, i) => {
        if (n === '.' || n === '_') return;
        let len = 1; while (s[i + len] === '.') len++;
        const dur = last ? 2.2 : len * 0.25 - 0.02, f = inHz(n);
        if (voice.includes('w')) at(t0 + i * 0.25, (V, w) => V.whistle(voice === 'wt' ? f * 2 : f, w, dur));
        if (voice.includes('t')) at(t0 + i * 0.25, (V, w) => V.trumpet(f, w, dur));
      });
    }
  });
  // sound effects that go with the pictures
  at(0.1, (V, w) => V.wind(w, 5)); at(6, (V, w) => { V.whip(w); V.timp(w, 0.5); });
  at(9.6, (V, w) => V.ping(w));
  at(13.4, (V, w) => V.sparkle(w));
  at(17.2, (V, w) => V.sparkle(w, 0.035)); at(17.9, (V, w) => V.sparkle(w, 0.03));
  at(20.5, (V, w) => V.pop(w)); at(22.3, (V, w) => V.wind(w, 0.3)); at(22.6, (V, w) => V.bonk(w)); at(23.15, (V, w) => V.pop(w));
  at(25.2, (V, w) => V.ding(w)); at(25.55, (V, w) => V.ding(w)); at(26.3, (V, w) => V.sparkle(w, 0.03));
  at(29.1, (V, w) => V.clang(w)); at(29.9, (V, w) => V.clang(w)); at(30.7, (V, w) => V.clang(w));
  at(32.9, (V, w) => V.bugle(w)); at(34.2, (V, w) => V.sparkle(w));
  at(36.1, (V, w) => V.wind(w, 2.4)); at(38.4, (V, w) => V.bang(w));
  at(40.4, (V, w) => V.fall(w)); at(41.0, (V, w) => V.thump(w)); at(42.0, (V, w) => V.bristle(w));
  at(52, (V, w) => { V.whip(w); V.timp(w, 0.7); });
  ev.sort((a, b) => a.t - b.t);
  return ev;
}

// =====================================================================
//  DRAWING HELPERS
// =====================================================================
let IN_FX = null;   // pre-drawn bits: vignette, film grain, tumbleweed, sunset town
function introPrep() {
  if (IN_FX) return IN_FX;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const [vig, v] = mk(W, H);
  const g = v.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.68);
  g.addColorStop(0, 'rgba(40,20,5,0)'); g.addColorStop(1, 'rgba(40,20,5,0.55)'); v.fillStyle = g; v.fillRect(0, 0, W, H);
  const [grain, gr] = mk(160, 160); const id = gr.createImageData(160, 160);
  for (let i = 0; i < id.data.length; i += 4) { const n = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = n; id.data[i + 3] = 255; }
  gr.putImageData(id, 0, 0);
  const [tw, tc] = mk(220, 220); tc.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    tc.strokeStyle = i % 3 ? '#9a6a35' : '#5e3a1a'; tc.lineWidth = 3 + (i % 3);
    const r = 30 + Math.random() * 70, a = Math.random() * 7;
    tc.beginPath(); tc.arc(110 + Math.cos(a) * (95 - r) * 0.5, 110 + Math.sin(a) * (95 - r) * 0.5, r, a, a + 1.2 + Math.random() * 2); tc.stroke();
  }
  // Main Street at sunset, softly blurred, for the final shot
  const [sun, sc] = mk(IN_TW / 2, IN_TH / 2);
  try { sc.filter = 'blur(2px)'; } catch (e) {}
  sc.drawImage(INTRO_IMG.town, 0, 0, IN_TW / 2, IN_TH / 2); sc.filter = 'none';
  sc.globalCompositeOperation = 'multiply';
  const sg = sc.createLinearGradient(0, 0, 0, IN_TH / 2); sg.addColorStop(0, '#ff9a5a'); sg.addColorStop(0.6, '#e07a4a'); sg.addColorStop(1, '#8a4a5a');
  sc.fillStyle = sg; sc.fillRect(0, 0, IN_TW / 2, IN_TH / 2);
  sc.globalCompositeOperation = 'source-over';
  IN_FX = { vig, grainPat: ctx.createPattern(grain, 'repeat'), tumble: tw, sunset: sun };
  return IN_FX;
}

function inTown(cam, blur) {
  const img = INTRO_IMG.town, vw = W / cam.z, vh = H / cam.z, sx = cam.x - vw / 2, sy = cam.y - vh / 2;
  ctx.drawImage(img, sx, sy, vw, vh, 0, 0, W, H);
  if (blur > 0.5) { // whip-pan smear
    ctx.globalAlpha = 0.35;
    for (const k of [-1, 1]) ctx.drawImage(img, sx + k * blur / cam.z, sy, vw, vh, 0, 0, W, H);
    ctx.globalAlpha = 1;
  }
}
const inW2S = (cam, x, y) => ({ x: (x - cam.x) * cam.z + W / 2, y: (y - cam.y) * cam.z + H / 2 });

function inStar(x, y, r, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.fillStyle = '#fffbe0'; ctx.strokeStyle = 'rgba(255,200,80,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.22 : r, an = i * Math.PI / 4; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
  ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
}
// comic "PING!" burst
function inBurst(x, y, text, k, color = '#ffd23a') {
  if (k <= 0 || k >= 1) return;
  const s = k < 0.2 ? inBack(k / 0.2) : 1, a = k > 0.75 ? (1 - k) / 0.25 : 1;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.12);
  ctx.fillStyle = color; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath();
  for (let i = 0; i < 18; i++) { const r = i % 2 ? 58 : 92, an = i * Math.PI / 9; ctx.lineTo(Math.cos(an) * r * 1.3, Math.sin(an) * r * 0.8); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.font = '40px ' + IN_RYE; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 2); ctx.fillStyle = '#fff'; ctx.fillText(text, 0, 2);
  ctx.restore();
}
function inText(text, x, y, size, fill = '#ffe7a8', font = IN_RYE, stroke = 8) {
  ctx.font = `${size}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = stroke; ctx.strokeStyle = INK; ctx.strokeText(text, x, y); ctx.fillStyle = fill; ctx.fillText(text, x, y);
}

// a wooden name sign with the joke on a paper strip underneath
function inCard(cx, cy, card, a) {
  if (a <= 0) return;
  const [title, sub, billing] = card;
  ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.5);
  ctx.font = '50px ' + IN_RYE; const tw = ctx.measureText(title).width;
  const sf = Math.round(25 * UI); ctx.font = `italic bold ${sf}px Georgia, serif`; const sw = ctx.measureText(sub).width;
  const pw = Math.min(W * 0.62, Math.max(tw + 90, 300)), ph = 84, x = cx - pw / 2;
  ctx.translate(0, (1 - inBack(a)) * 260);
  // plank
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rrect(x + 8, cy + 10, pw, ph, 10); ctx.fill();
  const pg = ctx.createLinearGradient(0, cy, 0, cy + ph); pg.addColorStop(0, '#9a6434'); pg.addColorStop(1, '#6b3f1c');
  ctx.fillStyle = pg; rrect(x, cy, pw, ph, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,5,0.35)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 14, cy + i * ph / 4 + Math.sin(i * 3) * 3); ctx.bezierCurveTo(x + pw * 0.3, cy + i * ph / 4 - 4, x + pw * 0.7, cy + i * ph / 4 + 5, x + pw - 14, cy + i * ph / 4); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(x, cy, pw, ph, 10); ctx.stroke();
  ctx.fillStyle = '#c9c2b0'; for (const nx of [x + 16, x + pw - 16]) { ctx.beginPath(); ctx.arc(nx, cy + 16, 5, 0, 7); ctx.fill(); ctx.stroke(); }
  inText(title, cx, cy + ph / 2 + 3, 50, '#ffe7a8', IN_RYE, 8);
  if (billing) inText(billing, cx, cy - 22, 26, '#fff3d0', IN_RYE, 6);
  if (sub) {
    const rw = sw + 50, ry = cy + ph + 6, rh = sf + 22;
    ctx.fillStyle = '#f4e4bc'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - rw / 2 - 16, ry); ctx.lineTo(cx + rw / 2 + 16, ry); ctx.lineTo(cx + rw / 2, ry + rh / 2); ctx.lineTo(cx + rw / 2 + 16, ry + rh);
    ctx.lineTo(cx - rw / 2 - 16, ry + rh); ctx.lineTo(cx - rw / 2, ry + rh / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a2210'; ctx.font = `italic bold ${sf}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(sub, cx, ry + rh / 2 + 1);
  }
  ctx.restore();
}

function inBarrelBack(x, rimY) {
  ctx.fillStyle = '#2a170a'; ctx.beginPath(); ctx.ellipse(x, rimY, 150, 34, 0, 0, 7); ctx.fill();
}
function inBarrelFront(x, rimY) {
  ctx.save();
  const g = ctx.createLinearGradient(x - 170, 0, x + 170, 0); g.addColorStop(0, '#5a3416'); g.addColorStop(0.45, '#a8703a'); g.addColorStop(1, '#4d2c12');
  ctx.fillStyle = g; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - 150, rimY); ctx.ellipse(x, rimY, 150, 34, 0, Math.PI, 0, true);
  ctx.bezierCurveTo(x + 190, rimY + 120, x + 190, rimY + 220, x + 160, H + 40); ctx.lineTo(x - 160, H + 40);
  ctx.bezierCurveTo(x - 190, rimY + 220, x - 190, rimY + 120, x - 150, rimY); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(30,15,5,0.5)'; ctx.lineWidth = 3;
  for (const k of [-0.6, -0.2, 0.2, 0.6]) { ctx.beginPath(); ctx.moveTo(x + k * 150, rimY + 32 * Math.sqrt(1 - k * k)); ctx.quadraticCurveTo(x + k * 200, rimY + 160, x + k * 165, H + 40); ctx.stroke(); }
  ctx.strokeStyle = '#3b3b40'; ctx.lineWidth = 14;
  for (const dy of [40, 200]) { ctx.beginPath(); ctx.ellipse(x, rimY + dy, 158 + dy * 0.12, 36, 0, 0.05, Math.PI - 0.05); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, rimY, 150, 34, 0, 0, 7); ctx.stroke();
  ctx.restore();
}
function inWanted(x, y, sway, holed, flash) {
  ctx.save();
  ctx.fillStyle = '#6b4220'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillRect(x - 18, y - 40, 36, H); ctx.strokeRect(x - 18, y - 40, 36, H);
  ctx.translate(x, y); ctx.rotate(sway);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-140, 16, 290, 380);
  ctx.fillStyle = '#efd9a6'; ctx.fillRect(-150, 6, 290, 380); ctx.strokeRect(-150, 6, 290, 380);
  ctx.fillStyle = '#3a2210'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '52px ' + IN_RYE; ctx.fillText('WANTED', -5, 58);
  ctx.font = '190px ' + IN_RYE; ctx.fillStyle = flash > 0 ? '#ffcf3a' : '#8a2a12'; ctx.fillText('?', -5, 196);
  ctx.fillStyle = '#3a2210'; ctx.font = '25px ' + IN_RYE; ctx.fillText('THE SAVAGE BASTARD', -5, 306);
  ctx.font = 'bold 24px Georgia, serif'; ctx.fillText('REWARD  $ ? ? ?', -5, 350);
  ctx.fillStyle = '#c9c2b0'; ctx.beginPath(); ctx.arc(-5, 20, 7, 0, 7); ctx.fill(); ctx.stroke();
  if (holed) {
    ctx.fillStyle = '#1a0f08'; ctx.beginPath(); ctx.arc(40, 150, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) { const a = i * 0.9; ctx.beginPath(); ctx.moveTo(40 + Math.cos(a) * 12, 150 + Math.sin(a) * 12); ctx.lineTo(40 + Math.cos(a) * 28, 150 + Math.sin(a) * 26); ctx.stroke(); }
  }
  ctx.restore();
}
function inTumble(fx, x, y, rot, size) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(fx.tumble, -size / 2, -size / 2, size, size); ctx.restore();
}

// =====================================================================
//  THE OPENING SCENE
// =====================================================================
function Intro(next, seek = 0) {
  if (!IN_KEYS) IN_KEYS = introKeys();
  let t = seek, started = false, t0 = 0, audio = null, evI = 0, done = false, fade = 0, prevT = seek;
  const events = introEvents();
  const parts = [];       // dust, sparks, drops, crosses
  const skipB = { x: W - 196, y: 20, w: 176, h: 58 };
  let prevCamX = null, shake = 0;

  function finish() {
    if (done) return; done = true;
    if (audio) { try { audio.master.gain.setTargetAtTime(0, ac.currentTime, 0.08); setTimeout(() => { try { audio.master.disconnect(); } catch (e) {} }, 600); } catch (e) {} }
    next();
  }
  const cross = at => prevT < at && t >= at;
  const puff = (x, y, n, col = '220,180,120', spread = 120, up = 60) => {
    for (let i = 0; i < n; i++) parts.push({ x: x + rand(-spread, spread) * 0.4, y: y + rand(-10, 10), vx: rand(-spread, spread), vy: -rand(10, up), g: -10, life: 0, max: rand(0.7, 1.4), r: rand(18, 42), kind: 'dust', col });
  };
  const sparks = (x, y, n) => { for (let i = 0; i < n; i++) parts.push({ x, y, vx: rand(-260, 260), vy: -rand(150, 520), g: 900, life: 0, max: rand(0.4, 0.9), r: rand(2, 5), kind: 'spark' }); };
  const drops = (x, y, n) => { for (let i = 0; i < n; i++) parts.push({ x: x + rand(-120, 120), y, vx: rand(-200, 200), vy: -rand(200, 480), g: 1300, life: 0, max: 0.9, r: rand(4, 9), kind: 'drop' }); };

  function stopChar(s) {
    // where the character is on screen and how it moves in and out
    const lt = t - s.t; if (lt < -0.15 || lt > 4.6) return null;
    const dir = s.side === 'R' ? 1 : -1;
    let x = s.sx, sy = 1;
    if (lt < 0.85) x += dir * 760 * (1 - inBack((lt + 0.15) / 1.0));
    if (lt > 3.85) x += dir * 900 * inEaseIn((lt - 3.85) / 0.7);
    if (lt > 0.6 && lt < 1.1) sy = 1 - Math.sin((lt - 0.6) / 0.5 * Math.PI) * 0.035;
    sy += Math.sin(t * 2.6) * 0.006;
    return { x, lt, sy };
  }
  function drawStop(s, cam) {
    const p = stopChar(s); if (!p) return;
    const { x, lt, sy } = p; const img = s.img && INTRO_IMG[s.img];
    const feetY = s.cut ? H + 8 : 712, h = s.h;
    const w = img ? h * img.naturalWidth / img.naturalHeight : 0;
    const top = feetY - h * sy;
    const at = (fx, fy) => ({ x: x - w / 2 + fx * w, y: top + fy * h * sy });
    let rot = 0;

    if (s.key === 'jerry') {
      const rimY = 478;
      let off = 430;
      if (lt > 0.45) off = 430 * (1 - inBack((lt - 0.45) / 0.35));
      if (lt > 2.45) off = 430 * inEaseIn((lt - 2.45) / 0.15);
      if (lt > 3.1) off = inLerp(430, 250, inBack((lt - 3.1) / 0.35));
      if (cross(20.5)) drops(x, rimY, 18);
      inBarrelBack(x, rimY);
      ctx.save(); ctx.beginPath(); ctx.rect(0, -50, W, rimY + 50); ctx.ellipse(x, rimY, 150, 34, 0, 0, 7); ctx.clip();
      sprite(img, x, feetY + off, h, { sy, rot: Math.sin(t * 3) * 0.015 });
      ctx.restore();
      inBarrelFront(x, rimY);
      // the soap flies in, he ducks, it bonks the barrel
      const k1 = (lt - 2.25) / 0.35;
      if (k1 > 0 && k1 < 1) soapBar(inLerp(W + 80, x + 70, k1), inLerp(260, rimY - 30, k1) - Math.sin(k1 * Math.PI) * 140, k1 * 9, 1.3);
      const k2 = (lt - 2.6) / 0.7;
      if (k2 > 0 && k2 < 1) soapBar(inLerp(x + 70, x + 520, k2), rimY - 30 - Math.sin(k2 * Math.PI) * 260 + k2 * 300, 9 + k2 * 12, 1.3);
      inBurst(x + 120, rimY - 120, 'BONK!', (lt - 2.6) / 0.8);
      return;
    }
    if (s.key === 'savage') {
      const sway = Math.sin(t * 1.7) * 0.03 + (lt > 2.4 ? Math.sin((lt - 2.4) * 14) * 0.15 * Math.exp(-(lt - 2.4) * 3) : 0);
      inWanted(x - 10, 150, sway, lt > 2.4, lt > 2.4 && lt < 3.4 ? 1 : 0);
      return;
    }
    if (s.key === 'janet' && lt > 1.15 && lt < 2.1) rot = Math.sin((lt - 1.15) * 30) * 0.025 * (2.1 - lt);
    let yOff = 0, sx = 1, sy2 = sy;
    if (s.key === 'stache') {
      if (lt < 1.0) yOff = -900 * (1 - inEaseIn((lt - 0.4) / 0.6));
      if (lt >= 1.0 && lt < 1.5) { const k = (lt - 1.0) / 0.5; sy2 = 1 - 0.28 * Math.sin(k * Math.PI) * (1 - k); sx = 1 + 0.2 * Math.sin(k * Math.PI) * (1 - k); }
      if (lt > 2.0 && lt < 2.45) { const k = Math.sin((lt - 2.0) / 0.45 * Math.PI); sx = 1 + k * 0.12; sy2 = 1 + k * 0.08; }
      if (cross(41.0)) puff(x, 712, 22);
    }
    // a little shadow on the ground
    if (!s.cut) { ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(x, 714, w * 0.42 * (yOff < -50 ? 0.5 : 1), 16, 0, 0, 7); ctx.fill(); }
    sprite(img, x, feetY + yOff, h, { sy: sy2, sx, rot });

    // character gags
    if (s.key === 'jimmy') {
      const c = at(0.42, 0.42);
      const k = (lt - 1.45) / 0.15;
      if (k > 0 && k < 1) { ctx.strokeStyle = 'rgba(255,250,220,0.95)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(inLerp(-40, c.x, k) - 120, c.y - 40 * (1 - k)); ctx.lineTo(inLerp(-40, c.x, k), c.y); ctx.stroke(); }
      if (cross(9.6)) sparks(c.x, c.y, 26);
      inBurst(c.x - 170, c.y - 150, 'PING!', (lt - 1.6) / 0.9);
    }
    if (s.key === 'nancy') { const c = at(0.56, 0.09); inStar(c.x + 30, c.y - 4, 34 * Math.sin(clamp((lt - 1.4) / 0.6, 0, 1) * Math.PI), 1); }
    if (s.key === 'angel') {
      const c = at(0.86, 0.72);
      if (lt > 1.2 && lt < 3.4 && Math.random() < 0.12) parts.push({ x: c.x + rand(-20, 20), y: c.y, vx: rand(-15, 15), vy: -rand(60, 110), g: 0, life: 0, max: 1.6, r: rand(10, 16), kind: 'cross' });
    }
    if (s.key === 'janet') {
      const c = at(0.11, 0.27);
      inBurst(c.x + 40, c.y - 130, 'DING!', (lt - 1.2) / 1.0, '#ffe680');
      const hat = inW2S(cam, 1688, 260); inStar(hat.x, hat.y, 40 * Math.sin(clamp((lt - 2.3) / 0.7, 0, 1) * Math.PI));
    }
    if (s.key === 'wes') {
      const f = inW2S(cam, 2268, 735);
      for (const ct of [29.1, 29.9, 30.7]) if (cross(ct)) sparks(f.x, f.y, 22);
      inBurst(f.x + 60, f.y - 170, 'CLANG!', (lt - 1.1) / 0.8);
      inBurst(f.x + 90, f.y - 190, 'CLANG!', (lt - 2.7) / 0.8);
    }
    if (s.key === 'dusty') { const c = at(0.37, 0.145); inStar(c.x, c.y, 44 * Math.sin(clamp((lt - 2.2) / 0.6, 0, 1) * Math.PI)); }
    if (s.key === 'stache' && lt > 2.0 && lt < 2.6) {
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r1 = 230 + (lt - 2) * 120, cy = feetY - h * 0.55; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.8); ctx.lineTo(x + Math.cos(a) * (r1 + 40), cy + Math.sin(a) * (r1 + 40) * 0.8); ctx.stroke(); }
    }
  }
  function drawStopCards(s) {
    const lt = t - s.t; if (lt < 0.6 || lt > 4.1) return;
    const cx = s.side === 'R' ? 0.33 * W : 0.67 * W;
    let a = clamp((lt - 0.75) / 0.45, 0, 1); if (lt > 3.7) a = Math.min(a, 1 - (lt - 3.7) / 0.35);
    if (s.key === 'wes') {
      let a2 = clamp((lt - 1.5) / 0.45, 0, 1); if (lt > 3.7) a2 = Math.min(a2, 1 - (lt - 3.7) / 0.35);
      inCard(cx, 432, INTRO_CARDS.wes, a); inCard(cx, 572, INTRO_CARDS.german, a2);
      return;
    }
    inCard(cx, 560, INTRO_CARDS[s.key], a);
  }

  // ---------- the final shot: everyone walking together ----------
  const LINEUP = [ // drawn in this order (later ones stand in front)
    { img: 'wesgerman', x: 172, rel: 0.98, ph: 0.8 },
    { img: 'jimmy', x: 585, rel: 1.0, ph: 0.0, full: 0.66 },
    { img: 'dusty', x: 918, rel: 1.07, ph: 0.45 },
    { img: 'jerrymark', x: 1165, rel: 0.96, ph: 0.7 },
    { img: 'janet', x: 390, rel: 0.9, ph: 0.1, d: 8 },
    { img: 'nancy', x: 758, rel: 0.9, ph: 0.55, d: 8 },
    { img: 'angel', x: 1060, rel: 0.9, ph: 0.3, full: 0.9, d: 8 },
  ];
  function drawFinale(fx) {
    const lt = t - IN_FINALE, wt = Math.min(lt, 14);           // walking stops at the freeze frame
    const zz = inLerp(1.0, 0.8, inEaseOut(wt / 14)), vw = W / zz * 0.5, vh = H / zz * 0.5, cxw = 1500 * 0.5;
    ctx.drawImage(fx.sunset, cxw - vw / 2, IN_TH * 0.5 - vh, vw, vh, 0, 0, W, H);
    // glowing sun low in the sky
    const sg = ctx.createRadialGradient(W * 0.5, 210, 10, W * 0.5, 210, 420); sg.addColorStop(0, 'rgba(255,240,190,0.75)'); sg.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    // dust kicked up behind them
    if (lt < 14 && Math.random() < 0.5) parts.push({ x: rand(60, W - 60), y: rand(700, 740), vx: rand(-30, 30), vy: -rand(10, 40), g: -6, life: 0, max: rand(1.2, 2), r: rand(40, 80), kind: 'dust', col: '230,170,120', soft: 0.45 });
    const grow = inLerp(0.9, 1.03, inEaseOut(wt / 14)), HU = 560, FEET = 915;
    ctx.save(); ctx.translate(W / 2, FEET); ctx.scale(grow, grow); ctx.translate(-W / 2, -FEET);
    for (const c of LINEUP) {
      const img = INTRO_IMG[c.img]; const ph = wt + c.ph;
      const feet = FEET + (c.d || 0), figH = HU * c.rel, h = figH * (c.full || 1);
      const bob = -Math.abs(Math.sin(Math.PI * 2 * ph)) * 11, rot = Math.sin(Math.PI * 2 * ph * 0.5) * 0.018;
      sprite(img, c.x, feet - figH + bob, h, { ay: 0, rot });
    }
    ctx.restore();
    // the Mustache leads the way
    const mph = wt * 2 + 0.25, img = INTRO_IMG.stache;
    ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(672, 722, 130, 14, 0, 0, 7); ctx.fill();
    sprite(img, 672, 740 - Math.abs(Math.sin(Math.PI * mph)) * 10, 240 * grow, { rot: Math.sin(Math.PI * mph) * 0.05 });
    // title slams in
    if (lt > 8) {
      const k = (lt - 8) / 0.28, s = 1 + 2.2 * (1 - inEaseOut(k));
      if (cross(IN_FINALE + 8)) shake = 0.45;
      ctx.save(); ctx.translate(W / 2, 112); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 2, 0, 1);
      ctx.font = '92px ' + IN_RYE; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.fillStyle = 'rgba(30,10,0,0.55)'; ctx.fillText(INTRO_CARDS.title, 6, 10);
      ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeText(INTRO_CARDS.title, 0, 0);
      const tg = ctx.createLinearGradient(0, -46, 0, 46); tg.addColorStop(0, '#fff1b0'); tg.addColorStop(0.5, '#f5c242'); tg.addColorStop(1, '#c4741f');
      ctx.fillStyle = tg; ctx.fillText(INTRO_CARDS.title, 0, 0);
      ctx.restore();
    }
    if (lt > 10) {
      ctx.save(); ctx.globalAlpha = clamp((lt - 10) / 0.8, 0, 1); ctx.font = `italic bold ${Math.round(30 * UI)}px Georgia, serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = INK;
      ctx.strokeText(INTRO_CARDS.credit, W / 2, 196); ctx.fillStyle = '#fff3d0'; ctx.fillText(INTRO_CARDS.credit, W / 2, 196); ctx.restore();
    }
  }

  function filmLook(fx, freeze) {
    ctx.drawImage(fx.vig, 0, 0);
    ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = 'overlay';
    ctx.translate(Math.random() * 160, Math.random() * 160); ctx.fillStyle = fx.grainPat; ctx.fillRect(-160, -160, W + 160, H + 160);
    ctx.restore();
    if (Math.random() < 0.08) { ctx.strokeStyle = 'rgba(255,245,220,0.25)'; ctx.lineWidth = 1.5; const sx = rand(0, W); ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx + rand(-8, 8), H); ctx.stroke(); }
    if (!freeze) { ctx.fillStyle = `rgba(20,10,0,${rand(0, 0.04)})`; ctx.fillRect(0, 0, W, H); }
  }

  return {
    enter() {},
    update(dt) {
      if (done) return;
      if (introLoaded() < Object.keys(INTRO_IMG).length) return;          // still loading
      introPrep();
      prevT = t;
      if (!started) { started = true; audio = IntroAudio(); if (audio) t0 = ac.currentTime - t + 0.05; while (evI < events.length && events[evI].t < t) evI++; }
      if (audio && ac.state === 'running') t = ac.currentTime - t0; else { t += dt; if (audio) t0 = ac.currentTime - t; }
      if (!audio && ac) { audio = IntroAudio(); t0 = ac.currentTime - t + 0.05; while (evI < events.length && events[evI].t < t) evI++; }
      if (audio && ac.state === 'running') {
        while (evI < events.length && events[evI].t < t + 0.3) {
          const e = events[evI++], when = t0 + e.t;
          if (when > ac.currentTime - 0.05) {
            try { e.f(audio.V, when); } catch (err) {}
          }
        }
      }
      if (t < IN_FINALE + 14) for (const p of parts) { p.life += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.kind === 'dust') p.vx *= 0.97; }
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life > parts[i].max) parts.splice(i, 1);
      if (shake > 0) shake -= dt;
      if (t > IN_END) finish();
    },
    draw() {
      ctx.fillStyle = '#120a04'; ctx.fillRect(0, 0, W, H);
      const total = Object.keys(INTRO_IMG).length, got = introLoaded();
      if (got < total || !IN_FX) {
        inText('Riding into Allen Gulch...', W / 2, H / 2 - 20, 44);
        ctx.fillStyle = '#5a3416'; rrect(W / 2 - 200, H / 2 + 30, 400, 22, 11); ctx.fill();
        ctx.fillStyle = '#f5c242'; rrect(W / 2 - 200, H / 2 + 30, 400 * got / total, 22, 11); ctx.fill();
        return;
      }
      const fx = IN_FX;
      ctx.save();
      if (shake > 0) ctx.translate(rand(-12, 12) * shake * 2, rand(-12, 12) * shake * 2);
      if (t < IN_FINALE) {
        const cam = inCamAt(t);
        const v = prevCamX === null ? 0 : Math.abs(cam.x - prevCamX) * cam.z;
        prevCamX = cam.x;
        inTown(cam, v > 9 ? Math.min(40, v * 1.4) : 0);
        // opening: tumbleweed, the tagline, dust on the town sign
        if (t < 6.5) { const k = (t - 0.4) / 5.6; if (k > 0 && k < 1) inTumble(fx, inLerp(W + 150, -150, k), 650 - Math.abs(Math.sin(t * 4.5)) * 55, -t * 5, 150); }
        if (t > 1.3 && t < 6) { ctx.globalAlpha = Math.min(1, (t - 1.3) / 0.8, (6 - t) / 0.6); inText(INTRO_CARDS.tagline, W / 2, H * 0.5, 50); ctx.globalAlpha = 1; }
        if (cross(6)) { const p = inW2S(cam, 470, 130); puff(p.x, p.y + 30, 30, '240,210,160', 320, 90); }
        for (const s of IN_STOPS) drawStop(s, cam);
        // the savage stop: a tumbleweed and a shot from nowhere
        if (t > 36.4 && t < 39.6) inTumble(fx, inLerp(-150, W + 150, (t - 36.4) / 3.2), 655 - Math.abs(Math.sin(t * 4)) * 60, t * 5, 140);
      } else {
        drawFinale(fx);
      }
      // particles
      for (const p of parts) {
        const a = 1 - p.life / p.max;
        if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col},${0.35 * a * (p.soft || 1)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + p.life), 0, 7); ctx.fill(); }
        else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,${180 + Math.random() * 70 | 0},60,${a})`; ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r * 2); }
        else if (p.kind === 'drop') { ctx.fillStyle = `rgba(150,200,230,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
        else if (p.kind === 'cross') { ctx.globalAlpha = a; ctx.fillStyle = '#e8343a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; const r = p.r; ctx.beginPath(); ctx.rect(p.x - r / 3, p.y - r, r * 2 / 3, r * 2); ctx.rect(p.x - r, p.y - r / 3, r * 2, r * 2 / 3); ctx.stroke(); ctx.fill(); ctx.globalAlpha = 1; }
      }
      if (t < IN_FINALE) for (const s of IN_STOPS) drawStopCards(s);
      ctx.restore();

      // savage BANG flash
      if (t > 38.4 && t < 39.3) { const k = (t - 38.4) / 0.9; ctx.fillStyle = `rgba(255,250,235,${0.85 * (1 - k)})`; ctx.fillRect(0, 0, W, H); inBurst(W * 0.72, 170, 'BANG!', k, '#ff6a3a'); }
      // fade in from black at the start, white flash into the finale
      if (t < 1.2) { ctx.fillStyle = `rgba(18,10,4,${1 - t / 1.2})`; ctx.fillRect(0, 0, W, H); }
      if (t > IN_FINALE && t < IN_FINALE + 0.6) { ctx.fillStyle = `rgba(255,245,225,${1 - (t - IN_FINALE) / 0.6})`; ctx.fillRect(0, 0, W, H); }
      const freeze = t > IN_FINALE + 14;
      filmLook(fx, freeze);
      // freeze frame turns to an old sepia photo
      if (freeze) {
        const k = clamp((t - IN_FINALE - 14) / 0.35, 0, 1);
        ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = 0.85 * k; ctx.fillStyle = '#a8743a'; ctx.fillRect(0, 0, W, H); ctx.restore();
        if (k < 1) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - k)})`; ctx.fillRect(0, 0, W, H); }
        if (t > IN_FINALE + 16) { ctx.globalAlpha = 0.55 + Math.sin(t * 4) * 0.45; inText('Tap to ride on', W / 2, H - 40, Math.round(34 * UI)); ctx.globalAlpha = 1; }
      }
      // skip button
      if (!freeze) {
        ctx.globalAlpha = 0.75; ctx.fillStyle = 'rgba(26,15,8,0.7)'; rrect(skipB.x, skipB.y, skipB.w, skipB.h, 14); ctx.fill();
        ctx.strokeStyle = '#f5d27a'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#f5d27a'; ctx.font = 'bold 28px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Skip ▶▶', skipB.x + skipB.w / 2, skipB.y + skipB.h / 2 + 1);
        ctx.globalAlpha = 1;
      }
    },
    tap(x, y) {
      if (inside({ x: skipB.x - 20, y: 0, w: skipB.w + 40, h: skipB.h + 40 }, x, y) || t > IN_FINALE + 14.5) finish();
    },
  };
}
