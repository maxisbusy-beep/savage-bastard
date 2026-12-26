// =====================================================================
//  THE SAVAGE BASTARD  -  TV-style opening: a walk down Main Street
//  (plays after the title screen; "Skip" in the corner jumps past it)
// =====================================================================

// (The name cards and jokes are in lines.js)
// ---------- art ----------
// Animated characters: frame strips cut from Max's pose sheets. [file, frames, centre x, body height share]
// Longer moves cut from a video: a grid instead of a strip ([..., columns]), end = how long the move lasts,
// inTimes = when each frame starts (made by art/upgrade/tools/video-move.py)
const inTimes = (...ts) => ts.map((v, i) => [v, i]);
const INTRO_ANIM = {
  janet: { walk: ['janet_walk', 4, 0.496, 0.992], gag: ['janet_bell', 3, 0.499, 0.998] },
  // pose sheets with no walk yet: seq = [seconds after arriving, frame] pairs
  jimmy:  { walk: ['jimmy_walk', 4, 0.51, 0.999], gag: ['jimmy_show', 16, 0.5, 0.917],
            // breath, hat up from behind his shoulders, a slow tip, hat back, thumbs up (Max's 16 frames)
            seq: [[0, 0], [0.1, 1], [0.5, 2], [0.62, 3], [0.74, 4], [0.9, 5], [1.02, 6], [1.15, 7], [1.42, 8], [1.6, 9], [2.0, 10], [2.2, 11], [2.35, 12], [2.48, 13], [2.6, 14], [3.25, 15]] },
  nancy:  { walk: ['nancy_walk', 4, 0.503, 0.994], gag: ['nancy_show', 16, 0.5, 0.951],
            // hands on hips, a look, a wagging finger, a laugh, then thumbs up and a wink (Max's 16 frames)
            seq: [[0, 0], [0.1, 1], [0.4, 2], [0.75, 3], [0.85, 4], [0.97, 5], [1.2, 6], [1.35, 7], [1.5, 8], [1.7, 9], [1.85, 10], [2.2, 11], [2.35, 12], [2.47, 13], [3.05, 14], [3.25, 15]] },
  angel:  { walk: ['angel_walk', 4, 0.497, 0.999], gag: ['angel_thumb_move', 48, 0.441, 0.992, 8], end: 6.81,   // a stern look, a thumb over her shoulder, then a laugh and a wink (48 frames from a video; no finger wagging: Max, 2026-12-25)
            seq: inTimes(0, 0.08, 0.17, 0.25, 0.33, 0.54, 0.71, 0.88, 1.04, 1.17, 1.29, 1.46, 1.58, 1.71, 1.88, 2, 2.12, 2.21, 2.38, 2.54, 2.75, 2.96, 3.08, 3.21, 3.33, 3.46, 3.58, 3.75, 3.88, 4.04, 4.21, 4.38, 4.54, 4.71, 4.88, 5, 5.12, 5.21, 5.38, 5.5, 5.67, 5.79, 6, 6.21, 6.33, 6.46, 6.58, 6.71) },
  jerry:  { walk: ['jerry_walk', 4, 0.5, 0.991], gag: ['jerry_dukes_move', 48, 0.463, 0.987, 8], end: 7.31,   // dukes up, bobs, flinches from nothing, brushes off his shirt (48 frames from a video, his own face)
            seq: inTimes(0, 0.17, 0.33, 0.46, 0.67, 0.83, 1, 1.17, 1.29, 1.42, 1.54, 1.71, 1.83, 1.96, 2.12, 2.25, 2.38, 2.58, 2.79, 2.92, 3.04, 3.17, 3.25, 3.46, 3.62, 3.83, 3.96, 4.08, 4.25, 4.38, 4.5, 4.58, 4.71, 4.88, 5.04, 5.17, 5.29, 5.46, 5.62, 5.79, 5.92, 6.04, 6.25, 6.42, 6.58, 6.79, 7, 7.21) },
  wes:    { walk: ['wes_walk', 4, 0.499, 0.995], gag: ['wes_move', 48, 0.633, 0.848, 8], end: 8.22,   // two heavy hammer blows, back on the shoulder, hand in the pocket (48 frames from a video)
            seq: inTimes(0, 0.25, 0.5, 0.75, 0.92, 1.08, 1.29, 1.5, 1.67, 1.83, 2, 2.17, 2.29, 2.42, 2.5, 2.62, 2.79, 2.96, 3.08, 3.17, 3.29, 3.42, 3.58, 3.67, 3.79, 3.88, 4.04, 4.21, 4.38, 4.54, 4.67, 4.79, 4.92, 5.08, 5.25, 5.42, 5.62, 5.88, 6.08, 6.29, 6.5, 6.75, 6.96, 7.17, 7.42, 7.67, 7.92, 8.12) },
  german: { walk: ['german_walk', 4, 0.503, 0.995], gag: ['german_gag', 3, 0.416, 0.993], seq: [[0, 0], [1.5, 1], [2.5, 2]] },
  dusty:  { walk: ['dusty_walk', 4, 0.5, 0.999], gag: ['dusty_move', 48, 0.506, 0.981, 8], end: 7.35,   // salute, fists on his hips, chin up, back to attention (48 frames from a video)
            seq: inTimes(0, 0.17, 0.33, 0.46, 0.62, 0.79, 0.96, 1.17, 1.33, 1.54, 1.79, 1.96, 2.17, 2.42, 2.54, 2.67, 2.79, 2.96, 3.12, 3.33, 3.46, 3.54, 3.62, 3.71, 3.83, 3.96, 4.08, 4.21, 4.38, 4.54, 4.71, 4.92, 5.12, 5.33, 5.54, 5.71, 5.88, 6.04, 6.21, 6.38, 6.5, 6.62, 6.75, 6.83, 6.92, 7, 7.12, 7.25) },
  stache: { walk: ['stache_walk', 4, 0.53, 0.98], gag: ['stache_gag', 3, 0.506, 0.999], seq: [[0, 0], [1.0, 1], [1.55, 0], [1.95, 2], [2.9, 0]] },
};
// Main Street moves of people whose short `gag` sheet is still used in other games (48 frames each, from videos)
const TOWN_MOVES = {
  janet: { walk: ['janet_walk', 4, 0.496, 0.992], gag: ['janet_move', 48, 0.483, 0.990, 8], end: 7.60,   // smooths her apron, pushes up her glasses, waves you in, laughs, hands on hips (no bell)
    seq: inTimes(0, 0.21, 0.33, 0.5, 0.67, 0.83, 0.96, 1.12, 1.29, 1.42, 1.58, 1.83, 2.08, 2.33, 2.46, 2.62, 2.75, 2.92, 3.04, 3.21, 3.42, 3.62, 3.83, 3.96, 4.08, 4.25, 4.38, 4.58, 4.71, 4.88, 5, 5.12, 5.25, 5.38, 5.54, 5.67, 5.79, 5.88, 6, 6.12, 6.25, 6.42, 6.67, 6.92, 7.08, 7.21, 7.33, 7.5) },
  german: { walk: ['german_walk', 4, 0.503, 0.995], gag: ['german_move', 48, 0.481, 0.991, 8], end: 8.93,   // reads the map upside down, points one way, then the other, shrugs
    seq: inTimes(0, 0.21, 0.42, 0.71, 0.96, 1.21, 1.5, 1.75, 1.92, 2.04, 2.17, 2.33, 2.54, 2.79, 3.08, 3.33, 3.5, 3.71, 3.92, 4.17, 4.29, 4.46, 4.62, 4.75, 4.88, 5.08, 5.33, 5.62, 5.79, 5.92, 6.04, 6.17, 6.38, 6.62, 6.79, 6.96, 7.12, 7.25, 7.38, 7.46, 7.67, 7.88, 8.04, 8.12, 8.25, 8.42, 8.62, 8.83) },
  stache: { walk: ['stache_walk', 4, 0.53, 0.98], gag: ['stache_move', 48, 0.507, 0.771, 8], end: 9.77,   // glares left and right, hops out of his hat, bristles (Max's drawing), twirls his tips, taps a boot
    seq: inTimes(0, 0.25, 0.54, 0.92, 1.17, 1.5, 1.83, 2.21, 2.38, 2.5, 2.62, 2.79, 3, 3.08, 3.12, 3.21, 3.33, 3.46, 3.67, 3.75, 3.83, 3.92, 4, 4.08, 4.21, 4.33, 4.5, 4.83, 5.12, 5.29, 5.5, 5.71, 5.92, 6.17, 6.33, 6.67, 7, 7.17, 7.42, 7.75, 8.08, 8.25, 8.54, 8.79, 9.08, 9.25, 9.42, 9.67) },
};
// The last shot of the opening, everyone walking toward you: one step that repeats, 24 frames from a video, legs left out
// because they're below the screen. loop = seconds per step, up = how far above the feet the picture ends (share of the height).
// The 4-frame walks are only used if one of these can't load.
const INTRO_STRIDES = {
  jerry:  { sheet: ['jerry_stride', 24, 0.548, 1.317, 6], loop: 1.33, up: 0.261 },
  wes:    { sheet: ['wes_stride', 24, 0.542, 1.335, 6], loop: 1.42, up: 0.261 },
  german: { sheet: ['german_stride', 24, 0.506, 1.346, 6], loop: 1.17, up: 0.261 },
  janet:  { sheet: ['janet_stride', 24, 0.493, 1.342, 6], loop: 1.25, up: 0.261 },
  dusty:  { sheet: ['dusty_stride', 24, 0.489, 1.341, 6], loop: 1.36, up: 0.260 },
  jimmy:  { sheet: ['jimmy_stride', 24, 0.506, 1.341, 6], loop: 1.42, up: 0.260 },
  angel:  { sheet: ['angel_stride', 24, 0.491, 1.339, 6], loop: 1.30, up: 0.260 },
  nancy:  { sheet: ['nancy_stride', 24, 0.509, 1.330, 6], loop: 1.22, up: 0.260 },
  stache: { sheet: ['stache_stride', 24, 0.52, 0.924, 6], loop: 1.08, up: 0 },   // whole body, it walks in front
};
const inSeq = (a, lt) => { let f = a.seq[0][1]; for (const [tt, ff] of a.seq) if (lt >= tt) f = ff; return f; };
const INTRO_IMG = {};
for (const n of ['town', 'jimmy', 'nancy', 'angel', 'jerrymark', 'janet', 'wesgerman', 'dusty', 'stache',
  ...[...Object.values(INTRO_ANIM), ...Object.values(TOWN_MOVES)].flatMap(a => [a.walk, a.gag].filter(Boolean).map(v => v[0])), ...Object.values(INTRO_STRIDES).map(a => a.sheet[0])]) {
  if (INTRO_IMG[n]) continue;
  const im = new Image(); if (/_move$/.test(n) && n !== 'jerry_dukes_move') im.fetchPriority = 'low'; im.src = 'intro/' + n + '.webp?v=' + (n === 'town' ? 9 : 8); INTRO_IMG[n] = im;
}
const introNeeds = () => Object.keys(INTRO_IMG).filter(n => !/_move$/.test(n) || n === 'jerry_dukes_move');   // the big Main Street moves can finish loading during the opening (Jerry's is used in it)
const introLoaded = () => introNeeds().map(n => INTRO_IMG[n]).filter(im => im.complete && im.naturalWidth > 0).length;
try { if (document.fonts) document.fonts.load('48px Rye'); } catch (e) {}

const IN_TW = 4032, IN_TH = 1022;          // size of the Main Street painting
const IN_RYE = '"Rye", Georgia, serif';
const inEaseIO = x => (x = Math.max(0, Math.min(1, x)), x * x * x * (x * (x * 6 - 15) + 10));
const inEaseOut = x => (x = Math.max(0, Math.min(1, x)), 1 - Math.pow(1 - x, 3));
const inEaseIn = x => (x = Math.max(0, Math.min(1, x)), x * x * x);
const inBack = x => { x = Math.max(0, Math.min(1, x)); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const inLerp = (a, b, k) => a + (b - a) * k;
// draw frame i of an animation strip with its feet at (x, feetY); h = body height on screen
function inFrame(spec, i, x, feetY, h, o = {}) {
  const [name, n, ax, pf, cols = n] = spec, img = INTRO_IMG[name]; i = ((i % n) + n) % n;
  const cw = img.naturalWidth / cols, ch = img.naturalHeight / Math.ceil(n / cols), dh = h / pf, dw = dh * cw / ch;
  ctx.save(); ctx.translate(x, feetY); if (o.rot) ctx.rotate(o.rot); ctx.scale(o.sx || 1, o.sy || 1);
  const c0 = o.from || 0, x0 = o.fromX || 0;   // o.from / o.fromX = only draw the cell from this share of its height down / width across
  ctx.drawImage(img, (i % cols) * cw + x0 * cw, (Math.floor(i / cols) + c0) * ch, cw * (1 - x0), ch * (1 - c0), -dw * ax + x0 * dw, -dh * (1 - c0), dw * (1 - x0), dh * (1 - c0)); ctx.restore();
}

// ---------- the shot list ----------
// t = when the camera arrives at that spot (seconds); bx = the building's spot in the painting;
// dx = how far the person stands from the middle of their building (screen pixels).
const IN_STOPS = [
  { t: 8,  key: 'jimmy',  img: 'jimmy',     bx: 272,  h: 450, cut: true },
  { t: 12, key: 'nancy',  img: 'nancy',     bx: 706,  h: 430 },
  { t: 16, key: 'angel',  img: 'angel',     bx: 1182, h: 450, cut: true },
  { t: 20, key: 'jerry',  img: 'jerrymark', bx: 1300, h: 440, z: 0.95, dx: 110 },
  { t: 24, key: 'janet',  img: 'janet',     bx: 1688, h: 430 },
  { t: 28, key: 'wes',    img: 'wesgerman', bx: 2172, h: 430, dx: -60 },
  { t: 32, key: 'dusty',  img: 'dusty',     bx: 2664, h: 450 },
  { t: 36, key: 'savage', img: null,        bx: 3049, dx: 190 },
  { t: 40, key: 'stache', img: 'stache',    bx: 3830, h: 330, dx: -110 },
];
const IN_FINALE = 48, IN_END = 72;   // the finale lands on a downbeat of the theme: if this moves, intro/theme.mp3 has to change too
// =====================================================================
//  FIRST-PERSON WALK (v15): you walk down Main Street and look left and
//  right at each shop. Owner positions are fractions of the shop picture.
// =====================================================================
const FP_IMG = {};
for (const n of ['street', 'hardware', 'blacksmith', 'janet', 'saloon-stable', 'stef', 'jail-store']) {
  const im = new Image(); im.src = 'intro/fp/' + n + '.webp?v=3'; FP_IMG[n] = im; INTRO_IMG['fp_' + n] = im;
}
// new owner sheets go here as they arrive: work = work loop, greet = look up / raise / wave L / wave R
const FP_ANIM = {
  // Jerry saws, is surprised to see you, puts up his dukes and flinches from nothing (the 48-frame Main Street move, middle of the bobbing left out). Max's original 4-frame sheets: keep this face (Max, 2026-12-23: don't change faces with upgrades)
  jerry: { work: ['jerry_work', 4, 0.536, 0.990], greet: ['jerry_greet', 4, 0.562, 0.991], rate: 2.5, look: 1.2, cover: [0, 0.56, 0.6],
           move: INTRO_ANIM.jerry, moveCut: [1, 2.58] },   // moveCut = seconds of the move that are skipped
  // Wes hammers a glowing iron (one blow every 1.33 s, 32 frames that loop), then looks up with a small smile and waves (40 frames).
  // wes_work = his older drawings, still used in A Stroll in the Park
  wes:   { work: ['wes_forge', 32, 0.524, 0.910, 8], greet: ['wes_hello', 40, 0.454, 0.980, 8], rate: 24, snap: true, look: 1.33, prop: ['anvil', 0.27], older: ['wes_work', 4, 0.447, 0.896],
           move: { gag: ['wes_hello', 40, 0.454, 0.980, 8], seq: inTimes(0, 0.17, 0.29, 0.42, 0.54, 0.62, 0.75, 0.92, 1.12, 1.33, 1.46, 1.58, 1.75, 1.88, 2, 2.12, 2.25, 2.38, 2.5, 2.67, 2.79, 2.92, 3.04, 3.21, 3.38, 3.5, 3.67, 3.79, 3.96, 4.12, 4.25, 4.42, 4.62, 4.79, 4.92, 5.04, 5.21, 5.33, 5.46, 5.62) }, moveWait: 0 },
  // Germán sculpts a clay bird and paints it (16 frames, once through), then shows it off and waves it at you, a beat after Wes
  german: { work: ['german_work', 16, 0.495, 0.965], greet: ['german_greet', 16, 0.499, 0.953], rate: 7.5, once: true, look: 2.0, cover: [15, 0.53],
            gseq: [[0, 0], [0.25, 4], [0.5, 5], [0.7, 6], [0.9, 7], [1.15, 8], [1.4, 9], [1.65, 10], [1.9, 11], [2.15, 10], [2.4, 9], [2.65, 7], [2.9, 5], [3.1, 0]] },
  // Janet chops roast beef with a cleaver (16 frames, once through), then waves the cleaver at you; her table stays in front
  janet: { work: ['janet_work', 16, 0.521, 0.812], greet: ['janet_cleaver', 40, 0.586, 0.988, 8], rate: 7.5, once: true, snap: true, look: 2.1, cover: [14, 0.48],
           move: { gag: ['janet_cleaver', 40, 0.586, 0.988, 8], seq: inTimes(0, 0.12, 0.21, 0.29, 0.42, 0.5, 0.58, 0.71, 0.83, 0.92, 1, 1.08, 1.17, 1.25, 1.33, 1.42, 1.5, 1.58, 1.67, 1.75, 1.83, 1.92, 1.96, 2.04, 2.08, 2.21, 2.29, 2.38, 2.46, 2.54, 2.58, 2.67, 2.75, 2.88, 2.96, 3.04, 3.12, 3.21, 3.29, 3.33) },
           moveWait: 0, moveCut: [0.62, 1.2] },   // Max's drawings (janet_greet) as the start of a video; the still part before the wave is skipped
  // the flex-off: one 40-frame sheet each, played side by side (Dusty tips his hat and flexes, Angel waves,
  // Dusty looks over, Angel out-flexes him, Dusty swoons).
  dusty: { work: ['dusty_show', 40, 0.495, 0.993], rate: 6.5, once: true, look: 99 },
  angel: { work: ['angel_show', 40, 0.505, 0.998], rate: 6.5, once: true, look: 99 },
};
for (const a of Object.values(FP_ANIM)) for (const v of Object.values(a)) {
  if (typeof v[1] !== 'number' || v.length < 4) { if (v[0] === 'anvil') { const im = new Image(); im.src = 'intro/fp/anvil.webp?v=1'; INTRO_IMG.anvil = im; } continue; }
  const im = new Image(); im.src = 'intro/fp/' + v[0] + '.webp?v=10'; INTRO_IMG[v[0]] = im;
}
const FP_LOOKS = [
  { img: 'hardware', side: -1, hold: 5.0, cards: ['jerry'], people: [{ key: 'jerry', x: 0.48, y: 0.80, h: 0.49 }] },
  { img: 'blacksmith', side: 1, hold: 5.0, cardsOut: 2.6, cards: ['wes', 'german'], people: [{ key: 'german', x: 0.30, y: 0.80, h: 0.45 }, { key: 'wes', x: 0.53, y: 0.81, h: 0.48 }] },
  { img: 'janet', side: -1, cards: ['janet'], people: [{ key: 'janet', x: 0.48, y: 0.81, h: 0.48 }] },
  { img: 'saloon-stable', side: 1, hold: 6.6, flex: true, cards: ['angel', 'dusty'], people: [{ key: 'angel', x: 0.462, y: 0.905, h: 0.53 }, { key: 'dusty', x: 0.70, y: 0.81, h: 0.50 }] },
  { img: 'stef', side: 1, hold: 3.0, mirror: true, cards: ['stef'], people: [] },
];
const FP_END = { img: 'jail-store', cards: ['jimmy', 'nancy'], people: [{ key: 'jimmy', x: 0.26, y: 0.80, h: 0.46 }, { key: 'nancy', x: 0.72, y: 0.80, h: 0.45 }] };
const FP_SIZE = 0.68;   // how big the shop owners are next to their shops (1 = original size)
const FP_WALK = 1.0, FP_TURN = 0.8, FP_HOLD = 4.0, FP_START = 3.0, FP_VP = [0.484, 0.53];
// lay the walk out on the clock
(function () {
  let tt = FP_START;
  for (const L of FP_LOOKS) { L.tw = tt; L.tOut = tt + FP_WALK; L.tHold = L.tOut + FP_TURN; L.tBack = L.tHold + (L.hold || FP_HOLD); tt = L.tBack + FP_TURN; }
  FP_END.tw = tt; FP_END.tZoom = tt + 1.5; FP_END.tHold = FP_END.tZoom + 0.9;
})();
// seconds spent walking up to time t (the street zooms in as you walk)
function fpWalked(t) {
  let w = Math.min(t, FP_START) * 0.4;
  for (const L of FP_LOOKS) w += clamp(t - L.tw, 0, FP_WALK);
  w += clamp(t - FP_END.tw, 0, 1.5);
  return w;
}
const fpEase = x => (x = clamp(x, 0, 1), x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
// draw a frame strip at a fractional frame: the next frame fades in on top, so poses melt into each other
function inFrameBlend(spec, f, x, feetY, h, o = {}) {
  const n = spec[1], i = Math.floor(f), a = f - i;
  inFrame(spec, ((i % n) + n) % n, x, feetY, h, o);
  if (a > 0.02) { ctx.save(); ctx.globalAlpha *= a * a * (3 - 2 * a); inFrame(spec, (((i + 1) % n) + n) % n, x, feetY, h, o); ctx.restore(); }
}


function inCamClamp(x, z) { const hw = W / 2 / z; return { x: Math.max(hw, Math.min(IN_TW - hw, x)), y: IN_TH - H / 2 / z, z }; }
let IN_KEYS = null;

// The theme song is a recording (intro/theme.mp3) played by real sampled instruments.
// If it can't load, the old built-in synth plays the same tune instead.
const IN_TRACK = { raw: null, buf: null, failed: false, decoding: false };
fetch('intro/theme.mp3?v=7').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { IN_TRACK.raw = b; }).catch(() => { IN_TRACK.failed = true; });
function introTrackReady() {
  if (IN_TRACK.buf || IN_TRACK.failed) return true;
  if (ac && IN_TRACK.raw && !IN_TRACK.decoding) {
    IN_TRACK.decoding = true;
    try { ac.decodeAudioData(IN_TRACK.raw.slice(0), b => { IN_TRACK.buf = b; }, () => { IN_TRACK.failed = true; }); } catch (e) { IN_TRACK.failed = true; }
  }
  return false;
}
function introKeys() {
  const k = [{ t: 0, x: 99999, z: H / IN_TH }, { t: 5.4, x: 0, z: H / IN_TH }, { t: 8, x: 0, z: 0.76 }];
  for (const s of IN_STOPS) {
    const z = s.z || 0.85;
    const c = inCamClamp(s.bx - (0.6 * W - W / 2) / z, z);       // the shop sits a bit right of centre
    s.cam = c; s.sx = (s.bx - c.x) * z + W / 2 + (s.dx || 0);   // the person stands in front of it
    s.side = s.sx > W / 2 ? 'R' : 'L';                          // name card goes on the other side
    k.push({ t: s.t + 0.85, x: c.x, z }, { t: s.t + 4, x: c.x + 12, z: z * 1.02 });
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
// An original theme in the spirit of a spaghetti western (wailing voice, twangy guitar, whip)
// crossed with a revenge-movie surf-rock beat (driving drums, horn stabs, a siren swell).
// Each bar: [chord, guitar line, wailing voice line, section]. Notes are 8 per bar: '.' holds, '_' rests.
const IN_GTR_A = ['A3 . . E3 A3 B3 C4 .', 'D4 . C4 B3 G3 . . .', 'A3 . . F3 A3 C4 F4 .', 'E4 . . . G#3 . B3 .',
  'A3 . . E3 A3 B3 C4 E4', 'D4 . . B3 G3 . D4 .', 'C4 . A3 . F3 . A3 .', 'E3 . . . . . _ _'];
const IN_AND = ['Am', 'G', 'F', 'E', 'Am', 'G', 'F', 'E'];
const IN_SONG = [
  ['Am', '', '_ _ _ _ E5 . B5 .', 'intro'], ['Am', '', 'A5 . . . . . _ _', 'intro'],
  ['F', '', '_ _ _ _ E5 . C6 .', 'intro'], ['E', '', 'B5 . . . . . _ _', 'intro'],
  ...IN_AND.map((c, i) => [c, IN_GTR_A[i], i === 7 ? '_ _ _ _ E5 . B5 .' : '', 'A']),
  ['Am', '', 'E5 . . . B5 . . .', 'B'], ['Am', '', 'A5 . . . . . _ _', 'B'], ['F', '', 'C6 . . . A5 . . .', 'B'], ['F', '', 'F5 . . . . . _ _', 'B'],
  ['G', '', 'D6 . . . B5 . . .', 'B'], ['G', '', 'G5 . . . . . _ _', 'B'], ['E', '', 'G#5 . . . B5 . . .', 'B'], ['E', '', 'E5 . . . . . _ _', 'B'],
  ['Am', '', '', 'build'], ['E', '', '_ _ _ _ E5 . B5 .', 'build'],
  ...IN_AND.map((c, i) => [i === 7 ? 'Am' : c, i === 7 ? 'A3 . . . . . . .' : IN_GTR_A[i], '', 'fin']),
];
const IN_CHORDS = {
  Am: ['A2', ['A3', 'C4', 'E4']], G: ['G2', ['G3', 'B3', 'D4']], F: ['F2', ['F3', 'A3', 'C4']], E: ['E2', ['E3', 'G#3', 'B3']],
};
const inUp = (n, k) => n.replace(/\d/, d => +d + k);

function IntroAudio() {
  if (!ac) return null;
  const master = ac.createGain(), comp = ac.createDynamicsCompressor(); master.gain.value = 0.85;
  comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
  master.connect(comp); comp.connect(bus('music'));
  // a springy echo for the guitar and the voice
  const echo = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain(), tone = ac.createBiquadFilter();
  echo.delayTime.value = 0.21; fb.gain.value = 0.33; wet.gain.value = 0.32; tone.type = 'lowpass'; tone.frequency.value = 2400;
  echo.connect(tone); tone.connect(fb); fb.connect(echo); tone.connect(wet); wet.connect(master);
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
    twang(f, when, dur, vol = 0.1) {
      const fl = ac.createBiquadFilter(), g = ac.createGain(); fl.type = 'lowpass'; fl.Q.value = 5;
      fl.frequency.setValueAtTime(4200, when); fl.frequency.exponentialRampToValueAtTime(1300, when + 0.35);
      fl.connect(g); g.connect(master); g.connect(echo);
      g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + 0.004); g.gain.exponentialRampToValueAtTime(vol * 0.35, when + 0.28);
      g.gain.setValueAtTime(vol * 0.35, when + Math.max(0.29, dur - 0.04)); g.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.08);
      for (const [type, d] of [['sawtooth', 1], ['square', 1.003]]) {
        const o = ac.createOscillator(); o.type = type; o.frequency.value = f * d; o.connect(fl);
        if (dur > 0.6) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5; lg.gain.setValueAtTime(0, when); lg.gain.linearRampToValueAtTime(f * 0.012, when + 0.5); l.connect(lg); lg.connect(o.frequency); l.start(when); l.stop(when + dur + 0.1); }
        o.start(when); o.stop(when + dur + 0.1);
      }
    },
    wail(f, when, dur, vol = 0.075) {
      const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.92, when); o.frequency.exponentialRampToValueAtTime(f, when + 0.09);
      if (dur > 0.7) { o.frequency.setValueAtTime(f, when + dur - 0.16); o.frequency.exponentialRampToValueAtTime(f * 0.78, when + dur); }
      l.frequency.value = 6; lg.gain.setValueAtTime(0, when); lg.gain.linearRampToValueAtTime(f * 0.02, when + 0.35); l.connect(lg); lg.connect(o.frequency);
      for (const [ff, q] of [[850, 5], [1350, 7], [2700, 9]]) { const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = q; o.connect(bp); bp.connect(g); }
      g.connect(master); g.connect(echo);
      g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol * 4, when + 0.07);
      g.gain.setValueAtTime(vol * 4, when + Math.max(0.08, dur - 0.08)); g.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.06);
      o.start(when); l.start(when); o.stop(when + dur + 0.1); l.stop(when + dur + 0.1);
    },
    choir(notes, when, dur, vol = 0.022) {
      const fl = ac.createBiquadFilter(), g = ac.createGain(); fl.type = 'lowpass'; fl.frequency.value = 1700; fl.connect(g); g.connect(master);
      g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + 0.4); g.gain.setValueAtTime(vol, when + dur - 0.3); g.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.4);
      for (const n of notes) for (const d of [0.996, 1, 1.004]) { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = inHz(n) * d; o.connect(fl); o.start(when); o.stop(when + dur + 0.5); }
    },
    stab(notes, when, vol = 0.045) {
      const fl = ac.createBiquadFilter(), g = ac.createGain(); fl.type = 'lowpass'; fl.Q.value = 2;
      fl.frequency.setValueAtTime(3200, when); fl.frequency.exponentialRampToValueAtTime(500, when + 0.22); fl.connect(g); g.connect(master);
      env(g, when, vol, 0.01, 0.26);
      for (const n of notes) for (const d of [1, 1.006]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = inHz(n) * d; o.connect(fl); o.start(when); o.stop(when + 0.3); }
    },
    kick(when, vol = 0.6) { const o = osc('sine', 140, when, 0.32, vol); o.frequency.exponentialRampToValueAtTime(42, when + 0.2); },
    snr(when, vol = 0.22) { nz(when, 0.16, vol, 'bandpass', 1900, 0.7); const o = osc('triangle', 200, when, 0.1, vol * 0.6); o.frequency.exponentialRampToValueAtTime(150, when + 0.08); },
    hat(when, vol = 0.03) { nz(when, 0.035, vol, 'highpass', 7000); },
    pbass(f, when, vol = 0.17) {
      const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 650; fl.connect(master);
      osc('square', f, when, 0.2, vol * 0.5, 0.003, fl); osc('triangle', f, when, 0.22, vol, 0.003, fl);
    },
    siren(when, dur) {
      const fl = ac.createBiquadFilter(), g = ac.createGain(); fl.type = 'lowpass'; fl.frequency.value = 1600; fl.connect(g); g.connect(master); g.connect(echo);
      g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(0.05, when + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      for (const d of [1, 1.5]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(110 * d, when); o.frequency.exponentialRampToValueAtTime(660 * d, when + dur); o.connect(fl); o.start(when); o.stop(when + dur + 0.05); }
    },
    gong(when) { for (const [f, v, d] of [[98, 0.2, 3.5], [147, 0.1, 3], [233, 0.07, 2.5], [349, 0.05, 2], [523, 0.03, 1.5]]) osc('sine', f, when, d, v, 0.01); nz(when, 0.3, 0.12, 'lowpass', 900); },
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
  const line = (mel, t0, fn) => {
    const sp = mel.split(' ');
    sp.forEach((n, i) => {
      if (n === '.' || n === '_') return;
      let len = 1; while (sp[i + len] === '.') len++;
      fn(n, t0 + i * 0.25, len * 0.25 - 0.02);
    });
  };
  IN_SONG.forEach(([ch, gtr, wail, sec], b) => {
    const t0 = b * 2, [root, notes] = IN_CHORDS[ch], last = b === IN_SONG.length - 1;
    const rock = sec === 'A' || sec === 'B' || sec === 'fin' || sec === 'build';
    if (last) {   // the big finish
      at(t0, (V, w) => { V.gong(w); V.whip(w); V.kick(w, 0.7); V.stab(notes.map(n => inUp(n, 1)), w, 0.07); V.choir([...notes, inUp(notes[0], 1)], w, 3, 0.03); V.twang(inHz('A2'), w, 2.6, 0.12); V.wail(inHz('A5'), w + 0.1, 2.3); });
      return;
    }
    // drums: heartbeat in the intro, a driving beat after
    if (sec === 'intro') { if (b >= 2) at(t0, (V, w) => V.kick(w, 0.45)); for (let k = 0; k < 4; k++) { at(t0 + k * 0.5, (V, w) => V.clop(w, true)); at(t0 + k * 0.5 + 0.25, (V, w) => V.clop(w, false)); } }
    if (rock) {
      for (let k = 0; k < 8; k++) at(t0 + k * 0.25, (V, w) => V.hat(w, k % 2 ? 0.02 : 0.035));
      at(t0, (V, w) => V.kick(w)); at(t0 + 1, (V, w) => V.kick(w));
      if (sec === 'fin') at(t0 + 1.25, (V, w) => V.kick(w, 0.45));
      if (sec !== 'build') { at(t0 + 0.5, (V, w) => V.snr(w)); at(t0 + 1.5, (V, w) => V.snr(w)); }
      // picked bass: root, root, octave...
      const r = inHz(root); [1, 1, 2, 1, 1, 1, 2, 1.5].forEach((m, k) => at(t0 + k * 0.25, (V, w) => V.pbass(r * m, w)));
    }
    if (sec === 'B' || sec === 'fin') { at(t0 + 0.75, (V, w) => V.stab(notes, w)); at(t0 + 1.25, (V, w) => V.stab(notes, w, 0.035)); }
    if (sec === 'B' && b % 2 === 0) at(t0, (V, w) => V.choir(notes.map(n => inUp(n, 1)), w, 3.8));
    if (sec === 'fin') at(t0, (V, w) => V.choir(notes.map(n => inUp(n, 1)), w, 1.9, 0.018));
    if (sec === 'fin' && b === 22) at(t0, (V, w) => { V.whip(w); V.gong(w); });
    if (sec === 'intro' && b === 0) at(t0, (V, w) => V.twang(inHz('A2'), w, 3.8, 0.09));
    if (sec === 'intro' && b === 2) at(t0, (V, w) => V.twang(inHz('E2'), w, 3.8, 0.09));
    if (sec === 'build') {
      for (let k = 0; k < 16; k++) at(t0 + k * 0.125, (V, w) => { V.snare(w, 0.03 + (b - 20 + k / 16) * 0.07); V.twang(inHz(b === 20 ? 'A3' : 'E3'), w, 0.11, 0.05); });
      if (b === 20) at(t0, (V, w) => V.siren(w, 4));
    }
    if (gtr) line(gtr, t0, (n, tt, d) => at(tt, (V, w) => { V.twang(inHz(n), w, d); if (sec === 'fin') V.twang(inHz(inUp(n, 1)), w, d, 0.05); }));
    if (sec === 'fin' && gtr) line(gtr, t0, (n, tt, d) => at(tt, (V, w) => V.wail(inHz(inUp(n, 2)), w, d, 0.045)));
    if (wail) line(wail, t0, (n, tt, d) => at(tt, (V, w) => V.wail(inHz(n), w, d)));
  });
  // sound effects that go with the pictures
  at(0.1, (V, w) => V.wind(w, 3));
  at(52, (V, w) => { V.whip(w); V.timp(w, 0.7); });
  // Jimmy and Nancy stay up longer: bars 36-40 s play twice, and everything after moves 4 s later (same as in the recording)
  for (const e of [...ev]) { if (e.t >= 36 && e.t < 40) ev.push({ t: e.t + 4, f: e.f }); else if (e.t >= 40) e.t += 4; }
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

const IN_BRX = 115, IN_BRY = 26;   // barrel opening size
function inBarrelBack(x, rimY) {
  ctx.fillStyle = '#2a170a'; ctx.beginPath(); ctx.ellipse(x, rimY, IN_BRX, IN_BRY, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, rimY, IN_BRX, IN_BRY, 0, Math.PI, 0); ctx.stroke(); // back edge
}
function inBarrelFront(x, rimY) {
  const rx = IN_BRX, ry = IN_BRY, bot = H + 40, mid = (bot - rimY);
  ctx.save();
  const g = ctx.createLinearGradient(x - rx * 1.2, 0, x + rx * 1.2, 0); g.addColorStop(0, '#5a3416'); g.addColorStop(0.45, '#a8703a'); g.addColorStop(1, '#4d2c12');
  ctx.fillStyle = g; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - rx, rimY); ctx.ellipse(x, rimY, rx, ry, 0, Math.PI, 0, true);   // front edge of the opening
  ctx.bezierCurveTo(x + rx * 1.27, rimY + mid * 0.35, x + rx * 1.27, rimY + mid * 0.7, x + rx * 1.07, bot); ctx.lineTo(x - rx * 1.07, bot);
  ctx.bezierCurveTo(x - rx * 1.27, rimY + mid * 0.7, x - rx * 1.27, rimY + mid * 0.35, x - rx, rimY); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(30,15,5,0.5)'; ctx.lineWidth = 3;
  for (const k of [-0.6, -0.2, 0.2, 0.6]) { ctx.beginPath(); ctx.moveTo(x + k * rx, rimY + ry * Math.sqrt(1 - k * k)); ctx.quadraticCurveTo(x + k * rx * 1.33, rimY + mid * 0.5, x + k * rx * 1.1, bot); ctx.stroke(); }
  ctx.strokeStyle = '#3b3b40'; ctx.lineWidth = 11;
  for (const f of [0.18, 0.75]) { const dy = mid * f; ctx.beginPath(); ctx.ellipse(x, rimY + dy, rx * (1.05 + 0.2 * Math.sin(f * Math.PI)), ry * 1.05, 0, 0.05, Math.PI - 0.05); ctx.stroke(); }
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
function Intro(next, seek = 0, opts = {}) {
  if (!IN_KEYS) IN_KEYS = introKeys();
  let t = seek, started = false, t0 = 0, audio = null, evI = 0, done = false, fade = 0, prevT = seek;
  let track = null, trackGain = null, waitTrack = 0;
  const events = introEvents();
  const parts = [];       // dust, sparks, drops, crosses
  const skipB = { x: W - 196, y: 20, w: 176, h: 58 };
  let prevCamX = null, shake = 0;

  function finish() {
    if (done) return; done = true;
    IN_TRACK.playing = false;
    if (trackGain) { try { trackGain.gain.setTargetAtTime(0, ac.currentTime, 0.12); setTimeout(() => { try { track.stop(); trackGain.disconnect(); } catch (e) {} }, 900); } catch (e) {} }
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
      const rimY = 548;
      let off = 340;
      if (lt > 0.45) off = 340 * (1 - inBack((lt - 0.45) / 0.35));
      if (lt > 2.45) off = 340 * inEaseIn((lt - 2.45) / 0.15);
      if (lt > 3.1) off = inLerp(340, 205, inBack((lt - 3.1) / 0.35));
      if (cross(20.5)) drops(x, rimY, 18);
      inBarrelBack(x, rimY);
      ctx.save(); ctx.beginPath(); ctx.rect(0, -50, W, rimY + 50); ctx.ellipse(x, rimY, IN_BRX, IN_BRY, 0, 0, 7); ctx.clip();
      if (INTRO_ANIM.jerry) inFrame(INTRO_ANIM.jerry.gag, inSeq(INTRO_ANIM.jerry, lt), x, feetY + off, h, { sy, rot: Math.sin(t * 3) * 0.015 });
      else sprite(img, x, feetY + off, h, { sy, rot: Math.sin(t * 3) * 0.015 });
      ctx.restore();
      inBarrelFront(x, rimY);
      // the soap flies in, he ducks, it bonks the barrel
      const k1 = (lt - 2.25) / 0.35;
      if (k1 > 0 && k1 < 1) soapBar(inLerp(W + 80, x + 70, k1), inLerp(260, rimY - 30, k1) - Math.sin(k1 * Math.PI) * 140, k1 * 9, 1.3);
      const k2 = (lt - 2.6) / 0.7;
      if (k2 > 0 && k2 < 1) soapBar(inLerp(x + 70, x - 520, k2), rimY - 30 - Math.sin(k2 * Math.PI) * 260 + k2 * 300, 9 + k2 * 12, 1.3);
      inBurst(x + 110, rimY - 110, 'BONK!', (lt - 2.6) / 0.8);
      return;
    }
    if (s.key === 'savage') {
      const sway = Math.sin(t * 1.7) * 0.03 + (lt > 2.4 ? Math.sin((lt - 2.4) * 14) * 0.15 * Math.exp(-(lt - 2.4) * 3) : 0);
      inWanted(x - 10, 180, sway, lt > 2.4, lt > 2.4 && lt < 3.4 ? 1 : 0);
      return;
    }
    const anim = INTRO_ANIM[s.key];
    let yOff = 0, sx = 1, sy2 = sy;
    if (s.key === 'stache') {
      if (lt < 1.0) yOff = -900 * (1 - inEaseIn((lt - 0.4) / 0.6));
      if (lt >= 1.0 && lt < 1.5) { const k = (lt - 1.0) / 0.5; sy2 = 1 - 0.28 * Math.sin(k * Math.PI) * (1 - k); sx = 1 + 0.2 * Math.sin(k * Math.PI) * (1 - k); }
      if (lt > 2.0 && lt < 2.45) { const k = Math.sin((lt - 2.0) / 0.45 * Math.PI); sx = 1 + k * 0.12; sy2 = 1 + k * 0.08; }
      if (cross(41.0)) puff(x, 712, 22);
    }
    // a little shadow on the ground
    if (!s.cut) { ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(x, 714, w * 0.42 * (yOff < -50 ? 0.5 : 1), 16, 0, 0, 7); ctx.fill(); }
    if (s.key === 'wes' && INTRO_ANIM.german) {   // Germán stands beside Wes with his map
      const g = INTRO_ANIM.german;
      ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(x + 150, 714, 90, 14, 0, 0, 7); ctx.fill();
      const gw = g.walk && (lt < 0.85 || lt > 3.85);
      inFrame(gw ? g.walk : g.gag, gw ? Math.floor(t * 6 + 2) : inSeq(g, lt), x + 150, feetY, h * 0.95, { sy });
    }
    const walking = lt > 3.85 || (lt < 0.85 && s.key !== 'stache');
    if (anim && anim.seq) inFrame(anim.walk && walking ? anim.walk : anim.gag, anim.walk && walking ? Math.floor(t * 6) : inSeq(anim, lt), s.key === 'wes' ? x - 90 : x, feetY + yOff, h, { sy: sy2, sx });
    else if (anim) {   // real cartoon frames: walk in and out, then the gag
      if (lt < 0.85 || lt > 3.85) inFrame(anim.walk, Math.floor(t * 6), x, feetY + yOff, h, { sy: sy2, sx });
      else inFrame(anim.gag, lt > 1.1 && lt < 2.25 ? 1 + (Math.floor(lt * 8) % 2) : 0, x, feetY + yOff, h, { sy: sy2, sx });
    } else sprite(img, x, feetY + yOff, h, { sy: sy2, sx, rot });

    // character gags
    if (s.key === 'jimmy') {
      const c = at(0.42, 0.42);
      const k = (lt - 1.45) / 0.15;
      if (k > 0 && k < 1) { ctx.strokeStyle = 'rgba(255,250,220,0.95)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(inLerp(-40, c.x, k) - 120, c.y - 40 * (1 - k)); ctx.lineTo(inLerp(-40, c.x, k), c.y); ctx.stroke(); }
      if (cross(9.6)) sparks(c.x, c.y, 26);
      inBurst(c.x + 190, c.y - 170, 'PING!', (lt - 1.6) / 0.9);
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
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r1 = 180 + (lt - 2) * 120, cy = feetY - h * 0.55; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.8); ctx.lineTo(x + Math.cos(a) * (r1 + 40), cy + Math.sin(a) * (r1 + 40) * 0.8); ctx.stroke(); }
    }
  }
  function drawStopCards(s) {
    const lt = t - s.t; if (lt < 0.6 || lt > 4.1) return;
    const cx = s.side === 'R' ? 0.25 * W : 0.75 * W;
    let a = clamp((lt - 0.75) / 0.45, 0, 1); if (lt > 3.7) a = Math.min(a, 1 - (lt - 3.7) / 0.35);
    if (s.key === 'wes') {
      let a2 = clamp((lt - 1.5) / 0.45, 0, 1); if (lt > 3.7) a2 = Math.min(a2, 1 - (lt - 3.7) / 0.35);
      inCard(cx, 400, INTRO_CARDS.wes, a); inCard(cx, 582, INTRO_CARDS.german, a2);
      return;
    }
    inCard(cx, 560, INTRO_CARDS[s.key], a);
  }

  // ---------- the final shot: everyone walking together ----------
  const LINEUP = [ // drawn in this order (later ones stand in front)
    { img: 'wesgerman', key: 'wes', x: 105, rel: 0.98, ph: 0.8 },
    { img: 'wesgerman', key: 'german', x: 262, rel: 0.95, ph: 0.2 },
    { img: 'jimmy', key: 'jimmy', x: 585, rel: 1.0, ph: 0.0, full: 0.66 },
    { img: 'dusty', key: 'dusty', x: 918, rel: 1.07, ph: 0.45 },
    { img: 'jerrymark', key: 'jerry', x: 1165, rel: 0.96, ph: 0.7 },
    { img: 'janet', key: 'janet', x: 390, rel: 0.9, ph: 0.1, d: 8 },
    { img: 'nancy', key: 'nancy', x: 758, rel: 0.9, ph: 0.55, d: 8 },
    { img: 'angel', key: 'angel', x: 1060, rel: 0.9, ph: 0.3, full: 0.9, d: 8 },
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
      const an = INTRO_ANIM[c.key];
      const go = INTRO_STRIDES[c.key], im = go && INTRO_IMG[go.sheet[0]];
      if (im && im.naturalWidth) inFrame(go.sheet, Math.floor((wt / go.loop + c.ph) * go.sheet[1]), c.x, feet - figH * go.up, figH);
      else if (an && an.walk) inFrame(an.walk, Math.floor(ph * 4), c.x, feet + bob * 0.4, figH, { rot: rot * 0.3 });
      else sprite(img, c.x, feet - figH + bob, h, { ay: 0, rot });
    }
    ctx.restore();
    // the Mustache leads the way
    const mph = wt * 2 + 0.25, img = INTRO_IMG.stache;
    ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(672, 722, 130, 14, 0, 0, 7); ctx.fill();
    const mgo = INTRO_STRIDES.stache, mim = mgo && INTRO_IMG[mgo.sheet[0]];
    if (mim && mim.naturalWidth) inFrame(mgo.sheet, Math.floor(wt / mgo.loop * mgo.sheet[1]), 672, 740, 240 * grow);
    else if (INTRO_ANIM.stache && INTRO_ANIM.stache.walk) inFrame(INTRO_ANIM.stache.walk, Math.floor(wt * 6), 672, 740, 240 * grow, { rot: Math.sin(Math.PI * mph) * 0.03 });
    else sprite(img, 672, 740 - Math.abs(Math.sin(Math.PI * mph)) * 10, 240 * grow, { rot: Math.sin(Math.PI * mph) * 0.05 });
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

  // ---------- first-person walk ----------
  function fpStreet(dx, zExtra = 1, alpha = 1) {
    const img = FP_IMG.street, iw = img.naturalWidth, ih = img.naturalHeight;
    const walking = FP_LOOKS.some(L => t > L.tw && t < L.tOut) || (t > FP_END.tw && t < FP_END.tZoom) || t < FP_START;
    const z = (1 + fpWalked(t) * 0.075) * zExtra;
    const bob = walking ? Math.sin(t * Math.PI * 3.4) * 7 : 0, roll = walking ? Math.sin(t * Math.PI * 1.7) * 0.006 : 0;
    const sw = iw / z, sh = ih / z, sy = FP_VP[1] * ih * (1 - 1 / z);
    // dx pans the view (it slides the crop across the painting, so the picture never runs out at the edges)
    const sx = clamp(FP_VP[0] * iw * (1 - 1 / z) - dx * sw / W, 0, iw - sw);
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(W / 2, H / 2 + bob); ctx.rotate(roll); ctx.scale(1.03, 1.03);
    ctx.drawImage(img, sx, sy, sw, sh, -W / 2, -H / 2, W, H);
    // townsfolk, a rider, a tumbleweed and a vulture on the street (crowd.js)
    if (alpha === 1 && typeof fpStreetCrowd === 'function') fpStreetCrowd(t, (fx, fy) => ({ x: -W / 2 + (fx * iw - sx) * W / sw, y: -H / 2 + (fy * ih - sy) * H / sh }), ih * H / sh);
    ctx.restore();
  }
  function fpOwner(p, lt, ox, oy, sc, flex) {
    const x = ox + p.x * W * sc, feet = oy + p.y * H * sc, h = p.h * H * sc * FP_SIZE;
    const breathe = 1 + Math.sin(t * 2.3 + p.x * 9) * 0.008;
    const A = FP_ANIM[p.key], an = INTRO_ANIM[p.key];
    // shadow
    ctx.fillStyle = 'rgba(40,20,5,0.28)'; ctx.beginPath(); ctx.ellipse(x, feet + 2, h * 0.2, h * 0.025, 0, 0, 7); ctx.fill();
    if (A) {
      const look = A.look || 1.0, waveEnd = A.waveEnd || 3.2, g0 = A.g0 || 0, o = { sy: breathe };
      const wf = lt * (A.rate || 5), work = A.once ? clamp(wf, 0, A.work[1] - 1) : wf;
      const gEnd = A.gseq ? look + A.gseq[A.gseq.length - 1][0] : waveEnd + 0.35;
      const greeting = !(flex && A.flex && lt > flex[0] && lt < flex[1]) && lt >= look && (A.move || lt <= gEnd);
      if (greeting && A.move) {   // a surprised look, then one of the long moves, which ends holding its last picture
        const q = lt - look - (A.moveWait ?? 0.4), cut = A.moveCut, m = cut && q >= cut[0] ? q + cut[1] - cut[0] : q;
        if (q < 0) inFrame(A.greet, 0, x, feet, h, o); else inFrame(A.move.gag, inSeq(A.move, m), x, feet, h, o);
      }
      else if (greeting && A.gseq) {   // a hand-timed greeting: [seconds after noticing, frame], each pose melting into the next
        const q = lt - look, G = A.gseq; let k = 0; while (k < G.length - 2 && q >= G[k + 1][0]) k++;
        const a = clamp((q - G[k][0]) / (G[k + 1][0] - G[k][0]), 0, 1);
        inFrame(A.greet, G[k][1], x, feet, h, o);
        if (a > 0.02) { ctx.save(); ctx.globalAlpha *= a * a * (3 - 2 * a); inFrame(A.greet, G[k + 1][1], x, feet, h, o); ctx.restore(); }
      }
      else if (flex && A.flex && lt > flex[0] && lt < flex[1]) inFrameBlend(A.flex, Math.min(A.flex[1] - 1, (lt - flex[0]) * 4), x, feet, h, o);
      else if (!greeting) { if (A.snap) inFrame(A.work, Math.floor(work), x, feet, h, o); else inFrameBlend(A.work, work, x, feet, h, o); }
      else if (lt < look + 0.35) inFrameBlend(A.greet, g0 + (1 - g0) * (lt - look) / 0.35, x, feet, h, o);
      else if (lt < waveEnd) inFrameBlend(A.greet, 2 + (0.5 - 0.5 * Math.cos((lt - look - 0.35) * Math.PI * 3)), x, feet, h, o);
      else inFrameBlend(A.greet, 1 - (1 - g0) * (lt - waveEnd) / 0.35, x, feet, h, o);
      // the work table stays in front of them while they wave
      if (greeting && A.cover) inFrame(A.work, A.cover[0], x, feet, h, { sy: breathe, from: A.cover[1], fromX: A.cover[2] || 0 });
    } else if (an && an.seq && p.key !== 'jerry') {
      inFrame(an.gag, inSeq(an, lt), x, feet, h, { sy: breathe });
    } else if (an && an.walk) {
      inFrame(an.walk, 0, x, feet, h, { sy: breathe, rot: Math.sin(t * 1.6) * 0.01 });
    }
    if (A && A.prop) {   // the anvil stays put while he stops to wave
      const look = A.look || 1.0, back = A.move ? 1e9 : (A.waveEnd || 3.2) + 0.35;
      if (lt >= look && lt <= back) { const im = INTRO_IMG[A.prop[0]]; const pw = h * A.prop[1]; ctx.drawImage(im, x - pw / 2, feet - pw * im.naturalHeight / im.naturalWidth, pw, pw * im.naturalHeight / im.naturalWidth); }
    }
    return { x, top: feet - h, h };
  }
  function fpShop(L, ox, lt) {
    const img = FP_IMG[L.img], drift = lt > 0 ? Math.min(lt, 8) * 0.006 : 0, sc = 1.02 + drift;
    const oy = -(sc - 1) * H * 0.6, ox2 = ox - (sc - 1) * W * 0.5 + Math.sin(t * 0.7) * 4;
    ctx.drawImage(img, ox2, oy + Math.sin(t * 0.9) * 3, W * sc, H * sc);
    if (L.mirror) fpMirror(ox2, oy, sc, lt);
    const flex = L.flex ? [3.0, 5.6] : null, pos = {};
    for (const p of L.people) pos[p.key] = fpOwner(p, lt, ox2, oy, sc, flex);
    if (L.fore) {   // a piece of the picture (the trough) drawn again in front of the people
      const [fx, fy, fw, fh] = L.fore, iw = img.naturalWidth, ih = img.naturalHeight;
      ctx.drawImage(img, fx * iw, fy * ih, fw * iw, fh * ih, ox2 + fx * W * sc, oy + Math.sin(t * 0.9) * 3 + fy * H * sc, fw * W * sc, fh * H * sc);
    }
    if (typeof fpPets === 'function') fpPets(lt, ox2, oy, sc, L.img);   // the dogs by their owners' shops (pets.js)
    if (L.img === 'blacksmith' && typeof fpCats === 'function') fpCats(lt, ox2, oy + Math.sin(t * 0.9) * 3, sc);   // the four cats on the porch (cats.js)
    if (typeof fpShopCrowd === 'function') fpShopCrowd(L.img, lt, ox2, oy + Math.sin(t * 0.9) * 3, sc);   // hens and tumbleweeds (crowd.js)
    return pos;
  }
  function fpMirror(ox, oy, sc, lt) {
    // glass of the standing mirror on Stef's porch: a blurry, wobbly reflection of you
    const gx = ox + 0.376 * W * sc, gy = oy + 0.515 * H * sc, gw = 0.036 * W * sc, gh = 0.185 * H * sc;
    ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
    ctx.fillStyle = 'rgba(200,225,235,0.55)'; ctx.fillRect(gx, gy, gw, gh);
    const me = INTRO_IMG.fp_me;
    const wob = Math.sin(t * 5) * 1.5, cx = gx + gw / 2 + wob;
    ctx.filter = 'blur(2px)';
    if (me && me.naturalWidth) sprite(me, cx, gy + gh * 1.02, gh * 0.95, {});
    else {   // until your picture arrives: a cowboy silhouette with a big hat
      ctx.fillStyle = 'rgba(40,25,15,0.85)';
      ctx.beginPath(); ctx.ellipse(cx, gy + gh * 0.24, gw * 0.42, gh * 0.03, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx, gy + gh * 0.19, gw * 0.2, gh * 0.06, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, gy + gh * 0.31, gw * 0.15, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - gw * 0.34, gy + gh); ctx.lineTo(cx - gw * 0.3, gy + gh * 0.45); ctx.quadraticCurveTo(cx, gy + gh * 0.38, cx + gw * 0.3, gy + gh * 0.45); ctx.lineTo(cx + gw * 0.34, gy + gh); ctx.fill();
    }
    ctx.filter = 'none';
    // a glint
    const gk = ((lt - 1.2) % 2.4) / 0.6; if (lt > 1.2 && gk < 1) { ctx.fillStyle = `rgba(255,255,255,${0.7 * Math.sin(gk * Math.PI)})`; ctx.beginPath(); ctx.moveTo(gx - 10 + gk * (gw + 30), gy); ctx.lineTo(gx + 10 + gk * (gw + 30), gy); ctx.lineTo(gx - 20 + gk * (gw + 30), gy + gh); ctx.lineTo(gx - 40 + gk * (gw + 30), gy + gh); ctx.fill(); }
    ctx.restore();
  }
  function fpCards(keys, a, pos = {}) {
    if (a <= 0) return;
    keys.forEach((k, i) => {
      const card = FP_CARDS[k] || INTRO_CARDS[k]; if (!card) return;
      let cx = keys.length === 1 ? W / 2 : (i === 0 ? W * 0.27 : W * 0.73);
      if (keys.length > 1 && pos[k]) cx = pos[k].x < W / 2 ? W * 0.27 : W * 0.73;
      inCard(cx, H - 168, card, a);
    });
  }
  function fpDraw() {
    ctx.fillStyle = '#120a04'; ctx.fillRect(0, 0, W, H);
    // which look are we in?
    const L = FP_LOOKS.find(L => t >= L.tOut && t < L.tBack + FP_TURN);
    if (L) {
      let k;
      const sine = x => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x, 0, 1));   // gentle start and stop, like turning your head
      if (t < L.tHold) k = sine((t - L.tOut) / FP_TURN);
      else if (t < L.tBack) k = 1;
      else k = 1 - sine((t - L.tBack) / FP_TURN);
      // a head turn: the street swings away and zooms toward that side while the shop swings in,
      // the two melt together in the middle under a sideways motion smear, so there's no seam
      const sd = L.side, swish = Math.sin(k * Math.PI), mix = k;
      const a = clamp((k - 0.2) / 0.6, 0, 1), fade = a * a * (3 - 2 * a);
      if (fade < 1) {
        const z = 1 + 1.0 * mix, dx = -sd * W * 0.45 * mix;
        fpStreet(dx, z);
        if (swish > 0.05) for (const g of [-2, -1, 1, 2]) fpStreet(dx + g * sd * 16 * swish, z, 0.2 * swish);
      }
      const lt = t - L.tHold, ox = sd * W * 0.15 * (1 - mix), sc = 1 + 0.3 * (1 - mix);
      ctx.save(); ctx.globalAlpha = fade;
      ctx.translate(W / 2, H / 2); ctx.scale(sc, sc); ctx.translate(-W / 2, -H / 2);
      const pos = fpShop(L, ox, lt);
      if (fade > 0 && swish > 0.05) for (const g of [-2, -1, 1, 2]) { ctx.globalAlpha = fade * 0.2 * swish; ctx.drawImage(FP_IMG[L.img], ox + g * sd * 16 * swish, 0, W, H); }
      ctx.restore();
      if (t > L.tHold && t < L.tBack) fpCards(L.cards, Math.min(clamp((lt - 0.3) / 0.5, 0, 1), clamp(((L.cardsOut ? L.tHold + L.cardsOut : L.tBack) - t) / 0.4, 0, 1)), pos);   // cardsOut: the names leave early so you can see the cats
      return;
    }
    if (t < FP_END.tZoom) { fpStreet(0); }
    else {
      // push in on the jail and the store, then cross-fade to them
      const k = fpEase((t - FP_END.tZoom) / 0.9);
      if (k < 1) fpStreet(0, 1 + k * 1.6, 1);
      ctx.save(); ctx.globalAlpha = k;
      const lt = t - FP_END.tHold;
      const pos = fpShop(FP_END, 0, Math.max(lt, -1));
      ctx.restore();
      if (t > FP_END.tHold + 0.2) fpCards(FP_END.cards, Math.min(clamp((lt - 0.4) / 0.5, 0, 1), clamp((IN_FINALE - 0.3 - t) / 0.4, 0, 1)), pos);
    }
  }
  // whooshes as you turn your head, and a few gags
  const FP_SFX = [];
  for (const L of FP_LOOKS) { FP_SFX.push([L.tOut, V => V.wind(ac.currentTime, 0.45)]); FP_SFX.push([L.tBack, V => V.wind(ac.currentTime, 0.45)]); }
  const fl = FP_LOOKS.find(L => L.flex); if (fl) { FP_SFX.push([fl.tHold + 4.3, V => V.sparkle(ac.currentTime, 0.04)]); }
  const mr = FP_LOOKS.find(L => L.mirror); if (mr) FP_SFX.push([mr.tHold + 1.2, V => V.sparkle(ac.currentTime, 0.03)]);
  FP_SFX.push([FP_END.tZoom, V => V.wind(ac.currentTime, 0.9)]);

  return {
    enter() {},
    update(dt) {
      if (done) return;
      if (introLoaded() < introNeeds().length) return;          // still loading
      introPrep();
      // give the recorded theme up to 2.5 s to get ready once sound is allowed
      if (!started && ac && !introTrackReady() && (waitTrack += dt) < 2.5) return;
      prevT = t;
      if (!started) { started = true; audio = IntroAudio(); if (audio) t0 = ac.currentTime - t + 0.05; while (evI < events.length && events[evI].t < t) evI++; }
      if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (e) {} }
      if (audio && ac.state === 'running') t = ac.currentTime - t0; else { t += dt; if (audio) t0 = ac.currentTime - t; }
      if (!audio && ac) { audio = IntroAudio(); t0 = ac.currentTime - t + 0.05; while (evI < events.length && events[evI].t < t) evI++; }
      introTrackReady();
      if (audio && ac.state === 'running' && IN_TRACK.buf && !track) {
        try {
          track = ac.createBufferSource(); trackGain = ac.createGain(); track.buffer = IN_TRACK.buf; trackGain.gain.value = 0.9;
          track.connect(trackGain); trackGain.connect(bus('music'));
          const now = ac.currentTime + 0.02; track.start(now, Math.max(0, now - t0 + 0.05)); IN_TRACK.playing = true;
        } catch (e) { track = null; }
      }
      if (track) {
        // the recording carries the music and sound effects, so the synth stays quiet
      } else if (audio && ac.state === 'running' && IN_TRACK.failed) {
        while (evI < events.length && events[evI].t < t + 0.3) {
          const e = events[evI++], when = t0 + e.t;
          if (when > ac.currentTime - 0.05) {
            try { e.f(audio.V, when); } catch (err) {}
          }
        }
      }
      if (audio && ac && ac.state === 'running') for (const [st, f] of FP_SFX) if (cross(st)) { try { f(audio.V); } catch (e) {} }
      if (t < IN_FINALE + 14) for (const p of parts) { p.life += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.kind === 'dust') p.vx *= 0.97; }
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life > parts[i].max) parts.splice(i, 1);
      if (shake > 0) shake -= dt;
      if (t > IN_END) finish();
    },
    draw() {
      ctx.fillStyle = '#120a04'; ctx.fillRect(0, 0, W, H);
      const total = introNeeds().length, got = introLoaded();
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
        fpDraw();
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
      ctx.restore();

      // savage BANG flash
      if (false) { const k = (t - 38.4) / 0.9; ctx.fillStyle = `rgba(255,250,235,${0.85 * (1 - k)})`; ctx.fillRect(0, 0, W, H); inBurst(W * 0.72, 170, 'BANG!', k, '#ff6a3a'); }
      // fade in from black at the start, white flash into the finale
      if (opts.brim) flyBrim(t);   // coming down from the fly-down: his hat brim lifts off your eyes
      else if (t < 1.2) { ctx.fillStyle = `rgba(18,10,4,${1 - t / 1.2})`; ctx.fillRect(0, 0, W, H); }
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
