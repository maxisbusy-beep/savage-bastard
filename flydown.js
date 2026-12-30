// ============================================================
// THE FLY-DOWN: the cinematic opening before the first-person walk.
// High over Allen Gulch, miles to the horizon, the camera slowly drops through the clouds,
// over the rooftops, down to the street behind the Savage Bastard, pushes in on his hat,
// and the brim lifts away into his own view (the walk in intro.js). No words on screen.
// Art: intro/fly/ (sky, bird, roof = the three aerial paintings; country cut-outs).
// ============================================================

// On. ?fly=0 skips it (straight to the walk), for testing
const FLY_ON = !/[?&]fly=0/.test(location.search);
// His movement after we land (Max's 96 frames, two sheets of 8 x 6): calm, a gust, the chickens pop up startled,
// he settles, grabs one, squeezes it (a puff from the beak and a squeak), lets go, the left one flops back.
// Times per frame in ms; the settle (frames 40-47) runs at double speed to keep it moving.
const FLY_MOVE = { cols: 8, rows: 6, per: 48, cell: [388, 610], cx: 0.4214, top: 0.0074, boots: 0.9971,
  ms: [167,167,167,167,167,167,167,167,167,83,83,42,42,42,42,42,42,42,42,42,42,42,42,42,42,83,83,83,83,83,83,83,83,83,83,83,83,83,83,167,167,208,208,167,125,167,167,83,42,42,42,42,42,42,42,42,42,42,42,42,42,83,83,83,83,83,83,83,83,125,125,167,167,167,125,83,83,83,83,83,125,125,42,42,42,42,42,42,125,125,125,125,167,125,83,125] };
FLY_MOVE.ms = FLY_MOVE.ms.map((v, i) => i >= 40 && i < 48 ? v / 2 : v);
FLY_MOVE.at = []; { let c = 0; for (const v of FLY_MOVE.ms) { FLY_MOVE.at.push(c / 1000); c += v; } FLY_MOVE.len = c / 1000; }
const FLY_MOVE_T0 = 11.3;                                   // he starts moving as the dust clears
const FLY_GUST = FLY_MOVE_T0 + FLY_MOVE.at[9], FLY_PUFF = FLY_MOVE_T0 + FLY_MOVE.at[65];
const FLY_PUSH = FLY_MOVE_T0 + FLY_MOVE.len + 0.3;          // push in over his shoulder until the hat fills the screen
const FLY_END = FLY_PUSH + 1.6;                            // seconds; then the brim lifts into the walk
const FLY_IMG = {};
for (const n of ['sky', 'bird', 'roof', 'casino', 'train', 'riders', 'cattle', 'cowboy', 'eagle', 'bastard', 'bastard_close', 'brim']) {
  const im = new Image(); im.src = 'intro/fly/' + n + '.webp?v=' + (n === 'riders' || n === 'roof' ? 3 : 2); FLY_IMG[n] = im;
}
const flyLoaded = () => Object.values(FLY_IMG).every(im => im.complete && im.naturalWidth > 0) && FP_IMG.street.complete && FP_IMG.street.naturalWidth > 0;
const FLY_TRACK = { raw: null, buf: null, failed: false, decoding: false };
fetch('intro/fly.mp3?v=2').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { FLY_TRACK.raw = b; }).catch(() => { FLY_TRACK.failed = true; });
function flyTrackReady() {
  if (FLY_TRACK.buf || FLY_TRACK.failed) return true;
  if (ac && FLY_TRACK.raw && !FLY_TRACK.decoding) {
    FLY_TRACK.decoding = true;
    try { ac.decodeAudioData(FLY_TRACK.raw.slice(0), b => { FLY_TRACK.buf = b; }, () => { FLY_TRACK.failed = true; }); } catch (e) { FLY_TRACK.failed = true; }
  }
  return false;
}

// The three paintings are 1672 x 941. The jail + general store pair lines them up:
// where it sits in each picture, and how much bigger it gets from one picture to the next.
const FLY_IW = 1672, FLY_IH = 941;
const FLY_VIEWS = {
  sky: { anchor: [862, 420], scale: 1 },
  bird: { anchor: [843, 330], scale: 1.96 },
  roof: { anchor: [840, 432], scale: 1.96 * 1.46 },
};
// sky-view spots (in sky picture pixels)
const FLY_SPOT = { ranch: [330, 372], casino: [1520, 548] };
// The railroad as painted in each picture: the middle of the track at these heights [y, x].
// gauge = how wide the track is (picture pixels) per pixel below y0; the train is measured in track widths
// and shrinks with the painted rails. depot = the height where the engine passes the depot;
// far = how many track widths of line it takes, from there, to shrink to half size.
const FLY_RAILS = {
  sky: { mid: [[262, 959], [300, 1012.5], [340, 1063], [400, 1137], [460, 1211.5], [500, 1263], [540, 1317.5], [600, 1394], [660, 1470]], gauge: 0.1, y0: 240, depot: 425, far: 18.2 },
  bird: { mid: [[160, 1138], [200, 1190], [250, 1262], [300, 1331], [350, 1399], [400, 1469], [450, 1538], [500, 1603], [550, 1668]], gauge: 0.13, y0: 105, depot: 345, far: 14.1 },
};
// the camera: which picture, from/to centre and zoom (1 = whole picture), and how it speeds up
const FLY_SHOTS = [
  { view: 'sky', t0: 0, t1: 5.0, c0: [836, 470], c1: [858, 491], z0: 1, z1: 1.96, pow: 1.5 },
  { view: 'bird', t0: 5.0, t1: 7.8, c0: [836, 470], c1: [840, 356], z0: 1, z1: 1.46, pow: 1 },
  { view: 'roof', t0: 7.8, t1: 11.6, c0: [836, 470], c1: [812, 760], z0: 1, z1: 2.7, pow: 1.35 },
];
const FLY_CLOUDS = [];                  // (no cloud cuts any more: Max v138 wants one smooth move from the sky to the end)
// ONE continuous camera, worked out in sky-picture pixels: zoom (1 = whole sky picture) and centre, keyed by zoom.
// The pictures take over from each other with slow dissolves where they line up (FLY_VIEWS), and the last
// dissolve grows the street picture out of the rooftops around the Savage Bastard.
const FLY_ZEND = 8;                     // zoom (sky picture) when we reach him
const FLY_CAM = [[1, 836, 470], [2.25, 850, 470], [3.4, 858, 455], [FLY_ZEND, 876, 502.5]];   // [zoom, centre x, centre y]
const FLY_MIX = { bird: [1.96, 2.75], roof: [2.86, 3.9] };   // zooms where each picture dissolves in
const FLY_HIM = [876, 541.7, 9];        // where he stands in the sky picture (feet) and how tall he is there
const FLY_WALK = { from: [866, 668], t0: 0.6, t1: 7.6 };   // he starts out a bit outside town (sky picture) and walks in up the road (Max v140)
// How the paintings line up past the plain match in FLY_VIEWS: for each picture, a 17 x 10 grid over it
// of [dx, dy] (its own pixels) to the same spot as painted in the picture before it (made with optical flow, art/fly/tools/flow.py)
const FLY_WARP = {
  bird: [
    [-68.7, 3.6, -39.5, -1.1, -51.6, 11.5, -73.5, 11.6, -42.5, 30.6, 13.9, 44.4, 15.8, 46.3, 14.6, 48.5, 3.3, 42.4, -3.9, 20.1, -39.8, 38.8, -38.6, 15.0, -0.9, 17.1, -6.7, 25.0, 38.4, 43.9, 44.7, 54.4, 64.7, 56.8],
    [-31.5, -14.8, -40.8, -11.4, -53.3, 2.1, -43.7, 12.0, -19.5, 25.8, 19.5, 42.0, -1.7, 46.3, 3.7, 12.5, 12.3, 5.0, 11.6, 8.9, -2.7, 13.8, -43.0, 7.9, -1.5, 1.6, 16.9, 16.7, 17.4, 29.7, 23.3, 32.8, 16.5, 36.9],
    [-29.5, 3.1, -24.3, 12.9, -29.4, -0.1, -39.6, 7.1, -13.7, 11.0, 18.5, 21.3, 10.5, 28.1, -1.1, 3.6, 7.5, -7.2, -4.1, 0.5, -1.5, 5.0, 0.6, -11.2, 48.4, -23.1, 64.1, -12.9, 50.9, -6.3, 24.5, -2.7, 6.9, 20.0],
    [-18.5, 47.5, -16.6, 25.0, -20.5, 1.2, -15.9, 5.8, 25.0, 5.8, 31.3, 2.5, 16.6, 4.3, -5.0, 4.4, -3.1, 4.7, 0.6, 2.2, 3.0, 1.3, 13.5, -1.6, 16.2, -4.6, 57.2, 3.8, 57.5, 18.8, 57.4, 11.2, 61.2, -2.5],
    [17.0, 56.0, 13.6, 50.2, 21.6, 1.5, 57.3, -11.5, 50.5, -8.6, 41.9, -8.2, 19.3, -3.5, -4.2, -0.5, -5.4, -2.9, 1.0, -1.4, -1.7, -4.9, -2.8, -5.4, 1.6, -6.7, -6.9, -4.8, 43.9, 8.1, 54.6, 8.0, 46.6, -4.8],
    [9.9, -15.1, 57.4, -19.2, 69.4, -22.0, 70.8, -25.2, 64.0, -23.0, 47.9, -21.5, 18.1, -17.4, -2.4, -13.1, -3.6, -9.1, -1.3, -10.2, -4.3, -13.2, -15.7, -14.5, -13.8, -7.6, -20.7, -13.1, -27.0, -11.4, -10.5, -12.9, 14.0, -19.8],
    [64.2, -26.8, 79.2, -36.1, 84.2, -35.6, 81.2, -38.1, 62.0, -34.7, 43.8, -33.7, 22.7, -34.8, 1.2, -29.3, -1.7, -22.5, -4.2, -23.7, -6.7, -28.3, -19.5, -32.2, -24.9, -19.2, -33.6, -23.1, -41.7, -28.4, -39.7, -25.5, -36.6, -33.1],
    [56.4, -8.6, 79.7, -22.3, 95.2, -46.4, 86.5, -52.4, 68.7, -45.2, 42.6, -46.0, 21.0, -47.9, 2.5, -45.1, -0.9, -43.6, -8.6, -40.1, -9.5, -48.6, -17.7, -46.8, -29.1, -41.3, -15.4, -35.7, -32.9, -35.8, -37.7, -41.3, -39.5, -44.4],
    [-0.4, 5.3, 12.7, 5.4, 14.3, 5.0, 30.0, 4.4, 51.0, -3.2, 29.2, -2.2, 4.4, -11.9, 18.6, -28.6, -3.6, -61.1, -17.2, -66.0, 11.0, -52.7, 12.1, -43.0, -14.9, -51.7, -5.8, -48.7, -14.1, -57.7, -36.0, -60.0, -44.0, -58.3],
    [12.7, -3.5, 0.9, -0.4, -5.9, 5.9, 27.9, 11.6, 58.4, 8.1, 58.7, 13.2, 27.1, 4.0, 21.7, -17.3, -2.9, -63.3, -22.9, -71.6, -2.8, -78.1, 30.5, -53.0, -9.2, -59.8, -8.6, -67.4, -17.4, -67.7, -52.1, -69.6, -55.3, -69.7],
  ],
  roof: [
    [-68.6, -33.2, -33.9, -35.2, 26.6, -32.8, 17.8, -32.1, 76.2, -51.7, 86.1, -45.4, 152.5, -29.9, 94.4, -27.8, 49.3, -24.8, 47.0, -22.4, 55.3, -16.3, 119.1, -20.0, 108.3, -33.0, 239.1, -60.3, 251.9, -90.3, 227.0, -145.1, 223.6, -150.2],
    [-68.6, -31.2, -85.8, -27.3, -32.0, -27.9, 27.7, -28.1, -15.7, -66.5, -55.5, -71.1, 11.5, -67.5, 21.3, -60.8, 40.0, -53.3, 38.5, -54.4, 89.6, -58.7, 124.8, -57.5, 148.6, -66.0, 201.4, -82.9, 230.6, -102.3, 224.0, -148.9, 211.9, -151.9],
    [19.4, -47.7, 53.5, -24.5, 19.3, -56.1, -0.6, -57.3, -96.9, -65.3, -91.2, -67.6, -69.6, -67.8, -45.7, -65.2, -12.2, -63.2, 24.1, -60.3, 55.3, -62.2, 96.6, -56.0, 163.8, -58.8, 210.2, -67.2, 221.6, -85.5, 202.4, -124.2, 194.1, -136.0],
    [62.5, 0.8, 54.0, -4.1, 55.9, 10.5, 19.9, -23.5, 26.2, -68.9, 11.1, -54.9, -19.1, -41.4, -4.1, -3.5, -1.2, 7.7, 0.4, 11.1, 6.8, 7.5, -52.7, 57.9, 18.2, 19.7, 155.9, -49.2, 162.2, -48.5, 149.1, -58.0, 162.1, -66.0],
    [63.4, -4.4, 71.0, -7.7, 57.6, -0.3, 46.8, -12.0, 51.6, -35.8, 24.9, -39.2, 21.3, -24.3, 10.1, -5.5, 1.7, -2.0, -4.4, 1.8, -28.8, 26.7, -69.3, 84.1, -98.0, 120.9, -69.7, 53.9, -80.3, 31.5, -72.4, 25.1, -36.9, 17.7],
    [59.9, -62.8, 54.8, -57.9, 75.3, 2.2, 70.2, -1.6, 73.0, 5.1, 31.0, -3.1, 30.8, -4.0, 39.2, 6.1, 19.6, -0.4, -20.0, 1.2, -43.8, 38.4, -61.5, 78.5, -97.6, 109.6, -105.5, 90.1, -111.7, 91.0, -135.2, 102.2, -147.6, 109.2],
    [42.1, -83.1, 29.6, -77.4, 60.8, -31.3, 70.9, -18.2, 78.5, -8.8, 62.5, 29.8, 55.8, 48.6, 45.5, 55.4, 36.7, 37.9, -8.3, 43.3, -35.5, 50.1, -75.5, 76.6, -68.8, 76.7, -104.9, 87.9, -147.3, 110.5, -131.0, 119.2, -129.4, 126.1],
    [41.3, -77.2, 30.4, -80.2, 37.0, -72.3, 60.6, -21.0, 56.6, -12.7, 58.5, -1.0, 81.2, 51.7, 47.0, 77.5, 35.0, 73.9, 5.3, 79.1, -53.1, 71.0, -84.0, 66.5, -77.3, 76.1, -90.2, 73.6, -124.1, 92.9, -124.1, 108.0, -106.3, 96.3],
    [59.2, -71.4, 39.7, -76.9, 27.2, -95.1, 46.5, -76.1, 43.4, -70.3, 48.7, -39.4, 92.1, 14.2, 46.1, 69.3, 31.6, 95.3, 10.4, 97.9, -47.6, 91.3, -76.0, 74.6, -90.5, 99.7, -102.4, 103.9, -99.3, 97.0, -129.0, 114.2, -148.6, 117.9],
    [33.4, -85.4, 16.3, -79.4, -8.8, -88.4, 36.0, -74.5, 12.0, -84.8, 52.6, -54.4, 95.5, 0.1, 82.8, 44.2, 36.5, 92.3, 12.0, 93.7, -26.6, 93.3, -80.0, 72.3, -98.8, 102.0, -127.9, 115.2, -89.9, 124.9, -92.7, 124.1, -147.9, 126.2],
  ],
};
const FLY_GROW = 1.4;                   // seconds the street grows in around him, ending at FLY_LAND
const FLY_LAND = 11.0;                 // dust swirls and we drop to the street

// soft cloud puffs, drawn once
let FLY_PUFFS = null;
function flyPuffs() {
  if (FLY_PUFFS) return FLY_PUFFS;
  FLY_PUFFS = [];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 4; k++) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 300; const g = c.getContext('2d');
    for (let i = 0; i < 26; i++) {
      const x = 90 + rnd() * 332, y = 120 + rnd() * 90 - (Math.abs(x - 256) < 120 ? rnd() * 50 : 0), r = 40 + rnd() * 60;
      const gr = g.createRadialGradient(x, y - r * 0.2, 0, x, y, r);
      gr.addColorStop(0, 'rgba(255,248,236,0.95)'); gr.addColorStop(0.55, 'rgba(250,236,214,0.7)'); gr.addColorStop(1, 'rgba(240,215,185,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    // a warm shadow along the underside
    g.globalCompositeOperation = 'source-atop';
    const sh = g.createLinearGradient(0, 120, 0, 290); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(150,100,70,0.35)');
    g.fillStyle = sh; g.fillRect(0, 0, 512, 300);
    FLY_PUFFS.push(c);
  }
  return FLY_PUFFS;
}

function FlyDown(next, skip) {
  // the two movement sheets are big (about 90 MB once decoded), so they load for this opening only
  const move = [1, 2].map(k => { const im = new Image(); im.src = 'intro/fly/move' + k + '.webp?v=1'; return im; });
  const moveReady = () => move.every(im => im.complete && im.naturalWidth > 0);
  let t = 0, started = false, t0 = 0, done = false, wait = 0, track = null, trackGain = null;
  const skipB = { x: W - 196, y: 20, w: 176, h: 58 };
  const ease = x => x * x * (3 - 2 * x);
  const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  function stopTrack() {
    if (trackGain) { try { trackGain.gain.setTargetAtTime(0, ac.currentTime, 0.15); setTimeout(() => { try { track.stop(); trackGain.disconnect(); } catch (e) {} }, 900); } catch (e) {} }
  }
  function finish(skipped) {
    if (done) return; done = true;
    for (const im of move) im.src = '';
    if (skipped) { stopTrack(); skip(); } else { setTimeout(stopTrack, 1500); next(); }   // the swell rings on into the theme
  }

  // ----- the camera -----
  // the sky-picture camera at a moment: zoom grows smoothly all the way down
  function skyCam(tt) {
    const zs = Math.exp(Math.log(FLY_ZEND) * Math.pow(clamp(tt / FLY_LAND, 0, 1), 1.9));
    const L = Math.log(zs), K = FLY_CAM.map(k => [Math.log(k[0]), k[1], k[2]]);
    let i = 0; while (i < K.length - 2 && L > K[i + 1][0]) i++;
    const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)];
    const u = clamp((L - b[0]) / (c[0] - b[0]), 0, 1), cr = (p0, p1, p2, p3) => 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u);
    return { zs, cx: cr(a[1], b[1], c[1], d[1]), cy: cr(a[2], b[2], c[2], d[2]) };
  }
  // the same camera seen in one of the pictures
  function shotAt(tt, view) {
    const S = skyCam(tt), V = FLY_VIEWS[view], A = FLY_VIEWS.sky.anchor;
    const z = S.zs / V.scale, cx = V.anchor[0] + (S.cx - A[0]) * V.scale, cy = V.anchor[1] + (S.cy - A[1]) * V.scale;
    const s = W / FLY_IW * z;
    return { view, z, s, cx, cy, zs: S.zs, toScr: (x, y) => [(x - cx) * s + W / 2, (y - cy) * s + H / 2] };
  }
  // how much of each picture shows at this zoom (later pictures dissolve in over the earlier ones)
  function viewMix(zs) {
    const w = v => clamp((zs - FLY_MIX[v][0]) / (FLY_MIX[v][1] - FLY_MIX[v][0]), 0, 1);
    const b = ease(w('bird')), r = ease(w('roof'));
    return [['sky', 1 - b], ['bird', b * (1 - r)], ['roof', r]].filter(v => v[1] > 0.001);
  }
  // ----- the paintings bend into each other while they dissolve, so the town seems to move, not swap -----
  const PREV = { bird: 'sky', roof: 'bird' };
  function warpAt(view, x, y) {   // FLY_WARP at a spot of the picture (its pixels), bilinear
    const G = FLY_WARP[view]; if (!G) return [0, 0];
    const gx = clamp(x / FLY_IW * 16, 0, 16), gy = clamp(y / FLY_IH * 9, 0, 9), i = Math.min(15, Math.floor(gx)), j = Math.min(8, Math.floor(gy)), u = gx - i, v = gy - j;
    const at = (ii, jj, c) => G[jj][ii * 2 + c];
    const f = c => (at(i, j, c) * (1 - u) + at(i + 1, j, c) * u) * (1 - v) + (at(i, j + 1, c) * (1 - u) + at(i + 1, j + 1, c) * u) * v;
    return [f(0), f(1)];
  }
  const simTo = (from, to, x, y) => { const a = FLY_VIEWS[from], b = FLY_VIEWS[to], k = b.scale / a.scale; return [b.anchor[0] + (x - a.anchor[0]) * k, b.anchor[1] + (y - a.anchor[1]) * k]; };
  // a spot of the picture before -> the same painted spot in this picture, and back
  function backTo(view, x, y) { const d = warpAt(view, x, y); return simTo(view, PREV[view], x + d[0], y + d[1]); }
  function fwdTo(view, x, y) {
    const [sx, sy] = simTo(PREV[view], view, x, y); let px = sx, py = sy;
    for (let k = 0; k < 6; k++) { const d = warpAt(view, px, py); px = sx - d[0]; py = sy - d[1]; }
    return [px, py];
  }
  // him walking in from outside town: the path is in the sky picture, ending where the rooftop picture has him
  const himEndSky = (() => { const r = fromSky('roof', FLY_HIM[0], FLY_HIM[1]); return backTo('bird', ...backTo('roof', r[0], r[1])); })();
  function himIn(view) {
    const w = ease(clamp((t - FLY_WALK.t0) / (FLY_WALK.t1 - FLY_WALK.t0), 0, 1)), A = FLY_WALK.from;
    let p = [A[0] + (himEndSky[0] - A[0]) * w, A[1] + (himEndSky[1] - A[1]) * w];
    if (view !== 'sky') p = fwdTo('bird', p[0], p[1]);
    if (view === 'roof') p = fwdTo('roof', p[0], p[1]);
    return [p[0], p[1], FLY_VIEWS[view].scale * (1 + 0.12 * (1 - w)), w];
  }
  // him on the street, seen from up high (feet on screen, height on screen)
  function himAt(cam) {
    const [vx, vy, k, w] = himIn(cam.view); const [sx, sy] = cam.toScr(vx, vy);
    return [sx, sy, FLY_HIM[2] * k * cam.s, w];
  }
  function drawHimSmall(cam) {
    const img = FLY_IMG.bastard; let [x, y, h, w0] = himAt(cam); h = Math.max(h, 24);   // never smaller than you can make out
    if (w0 > 0 && w0 < 1) y -= Math.abs(Math.sin(t * 5.2)) * h * 0.05;   // a little bob while he walks
    const w = h * img.naturalWidth / img.naturalHeight, a = clamp(1 - (t - (FLY_LAND - FLY_GROW)) / 0.25, 0, 1);   // the growing street takes him over
    if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = 'rgba(40,20,5,0.35)'; ctx.beginPath(); ctx.ellipse(x + w * 0.25, y, w * 0.55, h * 0.06 + 1, 0, 0, 7); ctx.fill();
    ctx.drawImage(img, x - w / 2, y - h, w, h); ctx.restore();
  }
  const flyBuf = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; return c; });
  function grab(i) { const c = flyBuf[i]; if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.drawImage(cv, 0, 0); return c; }
  // one picture with everything that lives in it
  // bend = { into, u }: this picture is part way (u) into its dissolve with the picture `into` (the one after it),
  // or with the one before it when `into` is its own name. Everything in it is placed through the bend too.
  function drawAerial(view, bend) {
    let cam = shotAt(t, view); const img = FLY_IMG[view];
    ctx.fillStyle = '#e8c48a'; ctx.fillRect(0, 0, W, H);
    { const sw = W / cam.s, sh = H / cam.s; ctx.drawImage(img, cam.cx - sw / 2, cam.cy - sh / 2, sw, sh, 0, 0, W, H); }   // (under the bent grid too, for its edges)
    if (bend) {
      const B = bend.into, u = bend.u, camB = shotAt(t, B), late = view === B;
      // where a spot of this picture is right now, in the later picture's pixels
      const place = late ? (x, y) => { const d = warpAt(B, x, y); return [x + d[0] * (1 - u), y + d[1] * (1 - u)]; }
                         : (x, y) => { const [sx, sy] = simTo(view, B, x, y), d = warpAt(B, sx, sy); return [sx - d[0] * u, sy - d[1] * u]; };
      cam = { ...cam, toScr: (x, y) => { const q = place(x, y); return camB.toScr(q[0], q[1]); } };
      // the picture as a bent grid of triangles (only the ones on screen)
      const NX = 16, NY = 9, P = [], S = [];
      for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
        const bx = i / NX * FLY_IW, by = j / NY * FLY_IH, d = warpAt(B, bx, by);
        S.push(late ? [bx, by] : simTo(B, view, bx + d[0], by + d[1]));
        P.push(camB.toScr(bx + d[0] * (1 - u), by + d[1] * (1 - u)));
      }
      const tri = (a, b, c) => {
        const [x0, y0] = P[a], [x1, y1] = P[b], [x2, y2] = P[c];
        if (Math.max(x0, x1, x2) < 0 || Math.min(x0, x1, x2) > W || Math.max(y0, y1, y2) < 0 || Math.min(y0, y1, y2) > H) return;
        const [u0, v0] = S[a], [u1, v1] = S[b], [u2, v2] = S[c];
        const den = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0); if (Math.abs(den) < 1e-6) return;
        const ma = ((x1 - x0) * (v2 - v0) - (x2 - x0) * (v1 - v0)) / den, mb = ((y1 - y0) * (v2 - v0) - (y2 - y0) * (v1 - v0)) / den;
        const mc = ((x2 - x0) * (u1 - u0) - (x1 - x0) * (u2 - u0)) / den, md = ((y2 - y0) * (u1 - u0) - (y1 - y0) * (u2 - u0)) / den;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, grow = q => [q[0] + Math.sign(q[0] - cx) * 0.8, q[1] + Math.sign(q[1] - cy) * 0.8];   // a hair bigger: no seams
        ctx.save(); ctx.beginPath(); const g0 = grow(P[a]), g1 = grow(P[b]), g2 = grow(P[c]);
        ctx.moveTo(g0[0], g0[1]); ctx.lineTo(g1[0], g1[1]); ctx.lineTo(g2[0], g2[1]); ctx.closePath(); ctx.clip();
        ctx.transform(ma, mb, mc, md, x0 - ma * u0 - mc * v0, y0 - mb * u0 - md * v0);
        ctx.drawImage(img, 0, 0); ctx.restore();
      };
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const k = j * (NX + 1) + i; tri(k, k + 1, k + NX + 1); tri(k + 1, k + NX + 2, k + NX + 1);
      }
    }
    cloudShadows(cam);
    drawCountry(cam);
    chimney(cam);
    drawHimSmall(cam);
  }
  // a point (and size) given in sky-picture pixels, moved into another picture
  function fromSky(view, x, y) {
    const a = FLY_VIEWS.sky.anchor, b = FLY_VIEWS[view].anchor, k = FLY_VIEWS[view].scale;
    return [b[0] + (x - a[0]) * k, b[1] + (y - a[1]) * k, k];
  }
  function sheet(img, cols, rows, f, row, x, y, h, flip) {   // a frame, standing with its feet at x, y
    const cw = img.naturalWidth / cols, ch = img.naturalHeight / rows, w = h * cw / ch;
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, (f % cols) * cw, row * ch, cw, ch, -w / 2, -h, w, h); ctx.restore();
  }

  // ----- what lives in the country (all worked out from the clock, so any moment can be drawn) -----
  // how far the engine still is from the depot, in track widths: rolls in, slows and stops at the platform
  const trainDist = tt => -3 + 41 * Math.pow(1 - clamp(tt / 8, 0, 1), 1.6);
  // a spot by the railroad -> the screen: d = along the line from the depot (away from us), a = sideways, h = up (all in track widths)
  function onRails(cam, d, a, h) {
    const R = FLY_RAILS[cam.view], y = R.y0 + (R.depot - R.y0) / Math.max(0.2, 1 + d / R.far), g = R.gauge * (y - R.y0);
    const m = R.mid; let i = 0; while (i < m.length - 2 && y > m[i + 1][0]) i++;
    const x = m[i][1] + (m[i + 1][1] - m[i][1]) * (y - m[i][0]) / (m[i + 1][0] - m[i][0]);
    const [sx, sy] = cam.toScr(x + a * g, y - h * g);
    return [sx, sy, g * cam.s];
  }
  // The steam train, built car by car along the painted rails so it always points down the line.
  // The fronts of the engine and cars are Max's train picture; the roofs and sides are painted to match.
  function drawTrain(cam) {
    if (!FLY_RAILS[cam.view]) return;
    const front = trainDist(t), img = FLY_IMG.train, iw = img.naturalWidth, ih = img.naturalHeight, ink = '#1d1512';
    const P = (d, a, h) => onRails(cam, d, a, h);
    const quad = (pts, fill, lw) => {
      ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (lw) { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke(); }
    };
    // a piece of the train picture (shares of the picture), standing across the track
    const face = (d, w, h0, h1, [fx, fy, fw, fh]) => {
      const [x0, y0] = P(d, -w, h0), [x1, y1] = P(d, w, h1);
      ctx.drawImage(img, fx * iw, fy * ih, fw * iw, fh * ih, x0, y1, x1 - x0, y0 - y1);
    };
    const pen = d => Math.max(0.7, P(d, 0, 0)[2] * 0.055);
    // a box car: d0 = its front end, d1 = its back end
    const box = (d0, d1, w, h0, h1, side, roof, art) => {
      const lw = pen(d0);
      quad([P(d0, -w, h0), P(d1, -w, h0), P(d1, -w, h1), P(d0, -w, h1)], side, lw);
      quad([P(d0, -w, h1), P(d0, w, h1), P(d1, w, h1), P(d1, -w, h1)], roof, lw);
      quad([P(d0, -w, h0), P(d0, w, h0), P(d0, w, h1), P(d0, -w, h1)], side, 0);
      if (art) face(d0, w, h0, h1, art);
      quad([P(d0, -w, h0), P(d0, w, h0), P(d0, w, h1), P(d0, -w, h1)], null, lw);
    };
    const wheels = (d0, d1, n, w, r) => {
      for (let i = 0; i < n; i++) {
        const d = d1 + (d0 - d1) * (i + 0.5) / n, [x, y, g] = P(d, -w, r);
        ctx.fillStyle = '#2a2524'; ctx.beginPath(); ctx.ellipse(x, y, r * g * 0.8, r * g, 0, 0, 7); ctx.fill();
      }
    };
    const coach = (d0, len, body, dark, roof, art, caboose) => {
      const d1 = d0 + len, w = 0.72, lw = pen(d0);
      wheels(d0 + 0.3, d1 - 0.3, 4, w, 0.32);
      box(d0, d1, w, 0.4, 1.95, dark, roof, art);
      const n = caboose ? 2 : 5;                                   // windows down the side
      for (let i = 0; i < n; i++) {
        const a = d0 + len * (i + 0.28) / n, b = d0 + len * (i + 0.72) / n;
        quad([P(a, -w, 1.15), P(b, -w, 1.15), P(b, -w, 1.65), P(a, -w, 1.65)], '#f0dc9a', lw * 0.6);
      }
      // the raised middle of the roof (a lookout box on the caboose)
      if (caboose) box(d0 + 1.1, d0 + 2.3, 0.5, 1.95, 2.6, body, '#8d8880');
      else box(d0 + 0.35, d1 - 0.35, 0.34, 1.95, 2.2, roof, '#b5a593');
    };
    // shadow on the ground, falling toward us
    const back = front + 27.4;
    quad([P(front, -0.9, 0), P(front - 0.4, 0.9, 0), P(back, 0.8, 0), P(back, -1.5, 0), P(front + 0.6, -1.7, 0)], 'rgba(70,40,10,0.3)');
    // farthest car first
    coach(front + 23.6, 3.8, '#b8473f', '#8f352f', '#8d8880', [0.324, 0.065, 0.352, 0.046], true);
    coach(front + 18.0, 5.2, '#d9b050', '#ab8433', '#a39787', [0.274, 0.197, 0.452, 0.052]);
    coach(front + 12.4, 5.2, '#b8473f', '#8f352f', '#9a7f70', [0.199, 0.370, 0.6, 0.066]);
    coach(front + 6.8, 5.2, '#d9b050', '#ab8433', '#a39787', [0.274, 0.197, 0.452, 0.052]);
    {   // the coal tender
      const d0 = front + 4.6, d1 = d0 + 1.8;
      wheels(d0 + 0.2, d1 - 0.2, 2, 0.7, 0.32);
      box(d0, d1, 0.7, 0.4, 1.6, '#3b383c', '#2a2729');
      for (let i = 0; i < 9; i++) { const [x, y, g] = P(d0 + 0.3 + (i % 3) * 0.6, -0.4 + Math.floor(i / 3) * 0.4, 1.68); ctx.fillStyle = i % 2 ? '#1f1c1d' : '#4b4648'; ctx.beginPath(); ctx.arc(x, y, g * 0.24, 0, 7); ctx.fill(); }
    }
    {   // the engine: cab, boiler, dome, stack, then its face with the red cowcatcher
      const d0 = front, lw = pen(d0);
      wheels(d0 + 0.6, d0 + 3.2, 3, 0.68, 0.46);
      box(d0 + 3.1, d0 + 4.4, 0.78, 0.5, 2.55, '#403d42', '#55525a');
      quad([P(d0 + 3.4, -0.78, 1.6), P(d0 + 4.1, -0.78, 1.6), P(d0 + 4.1, -0.78, 2.2), P(d0 + 3.4, -0.78, 2.2)], '#f0dc9a', lw * 0.6);
      for (const a of [-0.5, 0.5]) { const [x, y, g] = P(d0 + 3.1, a, 2.05); ctx.fillStyle = '#d8b35a'; ctx.fillRect(x - g * 0.14, y - g * 0.2, g * 0.28, g * 0.4); }
      box(d0 + 0.3, d0 + 3.1, 0.72, 0.62, 0.78, '#5a4a42', '#6a5a50');                    // running board
      for (let i = 14; i >= 0; i--) {                                                      // the round boiler, back to front
        const [x, y, g] = P(d0 + 0.25 + i * 0.2, 0, 1.45), band = i % 5 === 2;
        ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(x, y, g * 0.5 + lw * 0.5, 0, 7); ctx.fill();
        const gr = ctx.createLinearGradient(x - g * 0.5, y - g * 0.5, x + g * 0.5, y + g * 0.3);
        gr.addColorStop(0, band ? '#b98d35' : '#3a373c'); gr.addColorStop(0.45, band ? '#f0cf74' : '#77737c'); gr.addColorStop(1, band ? '#9a7228' : '#2c292d');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, g * 0.5, 0, 7); ctx.fill();
      }
      const post = (d, w0, w1, h0, h1, fill) => { quad([P(d, -w0, h0), P(d, w0, h0), P(d, w1, h1), P(d, -w1, h1)], fill, lw); };
      post(d0 + 2.0, 0.24, 0.2, 1.85, 2.4, '#d3a340'); { const [x, y, g] = P(d0 + 2.0, 0, 2.4); ctx.fillStyle = '#e9c25e'; ctx.beginPath(); ctx.arc(x, y, g * 0.2, 0, 7); ctx.fill(); }
      post(d0 + 0.75, 0.16, 0.16, 1.85, 2.5, '#3b383c'); post(d0 + 0.75, 0.18, 0.36, 2.45, 2.85, '#4a474d');
      { const [x, y, g] = P(d0 + 0.75, 0, 2.85); ctx.fillStyle = '#171314'; ctx.beginPath(); ctx.ellipse(x, y, g * 0.36, g * 0.12, 0, 0, 7); ctx.fill(); }
      face(d0, 0.9, -0.12, 2.0, [0, 0.738, 1, 0.262]);
      { const [x, y, g] = P(d0, 0, 2.12); ctx.fillStyle = '#c89b3c'; ctx.beginPath(); ctx.arc(x, y, g * 0.24, 0, 7); ctx.fill(); ctx.fillStyle = '#fff6cf'; ctx.beginPath(); ctx.arc(x, y, g * 0.17, 0, 7); ctx.fill(); }
    }
    // smoke: a puff every 0.11 s from the stack, hanging back up the line, rising and spreading
    for (let i = Math.floor((t - 2.6) / 0.11); i <= Math.floor(t / 0.11); i++) {
      const age = t - i * 0.11; if (age < 0) continue;
      const [x, y, g] = P(trainDist(i * 0.11) + 0.75 + age * 0.7, hash(i) * 0.5 - 0.25 + age * 0.35, 3.0 + age * 1.5);
      ctx.fillStyle = `rgba(238,231,219,${0.62 * Math.pow(1 - age / 2.75, 1.2)})`; ctx.beginPath(); ctx.arc(x, y, g * (0.3 + age * 0.55), 0, 7); ctx.fill();
    }
  }
  function drawCountry(cam) {
    const v = cam.view, P = (x, y) => { const [vx, vy, k] = fromSky(v, x, y); const [sx, sy] = cam.toScr(vx, vy); return [sx, sy, k * cam.s]; };
    // cattle grazing on the ranch, with the cowboy circling them
    if (v !== 'roof') {
      const [rx, ry] = FLY_SPOT.ranch;
      for (let i = 0; i < 14; i++) {
        const ox = (hash(i) - 0.5) * 130, oy = (hash(i + 40) - 0.5) * 46, ph = hash(i + 80) * 6;
        const wob = Math.sin(t * 0.35 + ph) * 7, dir = Math.cos(t * 0.35 + ph) >= 0;
        const [x, y, k] = P(rx + ox + wob, ry + oy);
        if (x < -40 || x > W + 40 || y < -20 || y > H + 20) continue;
        ctx.fillStyle = 'rgba(70,40,10,0.25)'; ctx.beginPath(); ctx.ellipse(x, y, 5 * k, 1.5 * k, 0, 0, 7); ctx.fill();
        sheet(FLY_IMG.cattle, 8, 2, Math.floor(t * 5 + i * 3), i % 2, x, y, 9 * k, !dir);
      }
      const a = t * 0.55, [x, y, k] = P(rx + Math.cos(a) * 82, ry + Math.sin(a) * 30 + 4);
      if (x > -60 && x < W + 60) {
        ctx.fillStyle = 'rgba(70,40,10,0.25)'; ctx.beginPath(); ctx.ellipse(x, y, 6 * k, 1.8 * k, 0, 0, 7); ctx.fill();
        sheet(FLY_IMG.cowboy, 8, 1, Math.floor(t * 9), 0, x, y, 17 * k, Math.sin(a) > 0);
      }
    }
    // the giant teepee casino, its neon sign buzzing
    {
      const [x, y, k] = P(FLY_SPOT.casino[0], FLY_SPOT.casino[1]);
      const img = FLY_IMG.casino, h = 66 * k, w = h * img.naturalWidth / img.naturalHeight;
      if (x > -w && x < W + w) {
        ctx.fillStyle = 'rgba(70,40,10,0.3)'; ctx.beginPath(); ctx.ellipse(x + w * 0.15, y, w * 0.55, h * 0.07, 0, 0, 7); ctx.fill();
        ctx.drawImage(img, x - w / 2, y - h, w, h);
        const fl = Math.sin(t * 31) + Math.sin(t * 17.3) + Math.sin(t * 7.1);
        const on = fl > -1.6 ? 1 : 0.15, buzz = 0.75 + 0.25 * Math.sin(t * 60);
        const sx = x - w / 2 + w * 0.14, sy = y - h + h * 0.255, sw = w * 0.56, shh = h * 0.09;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * on * buzz;
        ctx.drawImage(img, img.naturalWidth * 0.14, img.naturalHeight * 0.255, img.naturalWidth * 0.56, img.naturalHeight * 0.09, sx, sy, sw, shh);
        const g = ctx.createRadialGradient(sx + sw / 2, sy + shh / 2, 0, sx + sw / 2, sy + shh / 2, sw * 0.9);
        g.addColorStop(0, 'rgba(255,90,140,0.5)'); g.addColorStop(1, 'rgba(255,90,140,0)');
        ctx.fillStyle = g; ctx.fillRect(sx - sw, sy - sw, sw * 3, sw * 2 + shh); ctx.restore();
      }
    }
    drawTrain(cam);   // the steam train coming down the line toward the depot
  }
  // smoke from the blacksmith's chimney (spots in the bird's-eye and rooftop pictures)
  function chimney(cam) {
    const spot = { bird: [1154, 470], roof: [1484, 500] }[cam.view]; if (!spot) return;
    for (let i = Math.floor((t - 3) / 0.2); i <= Math.floor(t / 0.2); i++) {
      const age = t - i * 0.2; if (age < 0) continue;
      const [x, y] = cam.toScr(spot[0] + age * 10 + Math.sin(i * 1.7) * 3, spot[1] - age * 22);
      ctx.fillStyle = `rgba(90,80,75,${0.32 * (1 - age / 3)})`; ctx.beginPath(); ctx.arc(x, y, (5 + age * 9) * cam.z * 0.8, 0, 7); ctx.fill();
    }
  }
  // big cloud shadows sliding over the land
  function cloudShadows(cam) {
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 3; i++) {
      const [x, y] = cam.toScr(((300 + i * 620 + t * 14) % 1900) - 120, 380 + i * 170);
      const r = 260 * cam.s * (1 + i * 0.2);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(170,140,120,0.45)'); g.addColorStop(1, 'rgba(170,140,120,0)');
      ctx.fillStyle = g; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.45); ctx.translate(-x, -y);
      ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
    }
    ctx.restore();
  }
  // a few clouds drifting between us and the ground
  function driftClouds() {
    const P = flyPuffs();
    for (let i = 0; i < 5; i++) {
      const life = 3.6, ph = (t + i * 1.3) / life, n = Math.floor(ph), u = ph - n, id = n * 5 + i;
      if (t > FLY_LAND - 0.5 || n < 0) continue;
      const side = hash(id) > 0.5 ? 1 : -1, sc = 0.6 + u * 2.4;
      const x = W / 2 + side * (180 + hash(id + 9) * 300 + u * 700), y = H * (0.2 + hash(id + 3) * 0.5) + u * 220;
      ctx.globalAlpha = 0.5 * Math.sin(u * Math.PI);
      const img = P[id % 4]; ctx.drawImage(img, x - 256 * sc, y - 150 * sc, 512 * sc, 300 * sc);
    }
    ctx.globalAlpha = 1;
  }
  // flying through a cloud: puffs rush past from the middle, the screen goes milky white, the picture changes
  function cloudWipe(tc) {
    const d = 0.9; if (Math.abs(t - tc) > d) return;
    const P = flyPuffs(), u = (t - (tc - d)) / (2 * d);
    for (let i = 0; i < 16; i++) {
      const a = hash(i + tc) * 6.283, start = hash(i + 50 + tc) * 0.5, q = clamp((u - start) / 0.55, 0, 1);
      if (q <= 0 || q >= 1) continue;
      const zz = 2.6 * (1 - q) + 0.12, sc = 1.1 / zz, r = 260 / zz;
      const x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r * 0.6;
      ctx.globalAlpha = Math.min(1, q * 4) * Math.min(1, (1 - q) * 3);
      ctx.drawImage(P[i % 4], x - 256 * sc, y - 150 * sc, 512 * sc, 300 * sc);
    }
    const k = 1 - clamp(Math.abs(t - tc) / 0.42, 0, 1);
    ctx.globalAlpha = ease(k); ctx.fillStyle = '#fbefe0'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  // the golden eagle that crosses close in front of us
  function eagle(tA, tB, y0, h0, flip) {
    if (t < tA || t > tB) return;
    const u = (t - tA) / (tB - tA), img = FLY_IMG.eagle;
    const x = flip ? W + 260 - u * (W + 520) : -260 + u * (W + 520), y = y0 + u * 120 + Math.sin(u * 5) * 18;
    const cyc = (t - tA) % 1.6, f = cyc < 0.75 ? Math.floor(cyc / 0.125) % 6 : 6 + (cyc > 1.2 ? 1 : 0);
    sheet(img, 8, 1, f, 0, x, y, h0 * (0.85 + u * 0.4), flip);
  }
  // the Navajo riders on the mesa rim, close below us at the start, slipping away as we fly out
  function riders() {
    if (t > 4.2) return;
    const img = FLY_IMG.riders, u = ease(clamp(t / 4.2, 0, 1));
    const w = W * (0.8 + u * 0.45), h = w * img.naturalHeight / img.naturalWidth;
    const bottom = H + 110 + u * (h + 40);
    ctx.drawImage(img, W / 2 - w / 2 + u * 40, bottom - h, w, h);
  }

  // ----- on the street: behind the Savage Bastard -----
  function streetCam() {
    // we land: the street starts tipped up (still looking down a bit), then levels out
    const k = ease(clamp((t - FLY_LAND) / 1.6, 0, 1));
    return { z: 1.35 - 0.35 * k, oy: -(1 - k) * 140, roll: (1 - k) * 0.03 };
  }
  function drawStreet(z, oy, roll) {
    const img = FP_IMG.street, iw = img.naturalWidth, ih = img.naturalHeight;
    const sw = iw / z, sh = ih / z, sx = FP_VP[0] * iw * (1 - 1 / z), sy = clamp(FP_VP[1] * ih * (1 - 1 / z), 0, ih - sh);
    const cover = 1.03 + Math.abs(oy) * 2 / H + Math.abs(roll) * 1.4;   // big enough that no edge shows while we tip and drop (Max v94: a yellow strip showed at the bottom)
    ctx.save(); ctx.translate(W / 2, H / 2 + oy); ctx.rotate(roll); ctx.scale(cover, cover);
    ctx.drawImage(img, sx, sy, sw, sh, -W / 2, -H / 2, W, H); ctx.restore();
  }
  // Max's painting of him from behind (intro/fly/bastard.webp); his movement sheets come later
  function drawBastard(alpha) {
    const img = FLY_IMG.bastard, h = 560, w = h * img.naturalWidth / img.naturalHeight;
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(W / 2, 703, w * 0.42, 14, 0, 0, 7); ctx.fill();
    // which frame of his movement (the painting itself before and after it)
    const lt = t - FLY_MOVE_T0, M = FLY_MOVE;
    let still = 1;
    if (moveReady() && lt >= 0) {
      let f = 0; while (f < M.ms.length - 1 && lt >= M.at[f + 1]) f++;
      still = clamp((lt - M.len) / 0.3, 0, 1);           // the last frame melts into the painting before the push-in
      if (still < 1) {
        const im = move[f < M.per ? 0 : 1], k = f % M.per, cw = M.cell[0], ch = M.cell[1];
        const fh = h / (M.boots - M.top), fw = fh * cw / ch;   // same height as the painting, boots on the same spot
        ctx.drawImage(im, (k % M.cols) * cw, Math.floor(k / M.cols) * ch, cw, ch, W / 2 - M.cx * fw, 705 - M.boots * fh, fw, fh);
      }
    }
    if (still > 0) { ctx.globalAlpha *= still; ctx.drawImage(img, W / 2 - w / 2, 705 - h, w, h); }
    ctx.restore();
  }
  // where his hat brim is on the full-body painting and on the close-up (fractions of each picture)
  const STILL_BRIM = [0.4676, 0.0705, 0.4393], CLOSE_BRIM = [0.4958, 0.3088, 0.7804];
  function drawLanding() {
    const c = streetCam();
    const push = clamp((t - FLY_PUSH) / (FLY_END - FLY_PUSH), 0, 1), hp = Math.pow(push, 2.0);
    const still = FLY_IMG.bastard, sh0 = 560, sw0 = sh0 * still.naturalWidth / still.naturalHeight;
    // his brim on screen before the push: we zoom toward it while it drifts down toward the middle
    const bx0 = W / 2 - sw0 / 2 + STILL_BRIM[0] * sw0, by0 = 705 - sh0 + STILL_BRIM[1] * sh0;
    const zb = Math.exp(hp * Math.log(16)), zs = 1 + hp * 0.8, e = ease(clamp(push * 1.4, 0, 1));
    const px = bx0 + (W / 2 - bx0) * e, py = by0 + (H * 0.42 - by0) * e;
    ctx.save(); ctx.translate(px, py); ctx.scale(zs, zs); ctx.translate(-bx0, -by0);
    drawStreet(c.z, c.oy, c.roll);
    ctx.restore();
    // wind-blown dust along the street, a stronger gust halfway through
    const gust = t > FLY_GUST - 0.2 && t < FLY_GUST + 1.2 ? Math.sin((t - FLY_GUST + 0.2) / 1.4 * Math.PI) : 0;
    for (let i = 0; i < 40; i++) {
      const sp = 260 + hash(i) * 260, ph = (t * sp / W + hash(i + 7)) % 1.2;
      const x = -60 + ph * W, y = H * (0.62 + hash(i + 3) * 0.36) - Math.sin(ph * 5 + i) * 10;
      ctx.fillStyle = `rgba(230,195,140,${0.18 + gust * 0.25})`; ctx.beginPath(); ctx.arc(x, y, 2 + hash(i + 5) * 4 + gust * 3, 0, 7); ctx.fill();
    }
    // the Savage Bastard, his back to us, looking up Main Street; he's there as the dust clears
    const inK = ease(clamp((t - (FLY_LAND - FLY_GROW)) / 0.3, 0, 1));   // he is there from the first moment the street grows in
    const cross = clamp((zb - 4.8) / 1.0, 0, 1);       // the full body melts into the close-up of his hat and shoulders
    if (cross < 1) {
      ctx.save(); ctx.translate(px, py); ctx.scale(zb, zb); ctx.translate(-bx0, -by0);
      drawBastard(inK); ctx.restore();
    }
    if (cross > 0) {
      const img = FLY_IMG.bastard_close, cw = sw0 * STILL_BRIM[2] * zb / CLOSE_BRIM[2], ch = cw * img.naturalHeight / img.naturalWidth;
      ctx.save(); ctx.globalAlpha = ease(cross);
      ctx.drawImage(img, px - CLOSE_BRIM[0] * cw, py - CLOSE_BRIM[1] * ch, cw, ch); ctx.restore();
    }
    // the last moment: nothing but hat felt
    if (zb > 9) { ctx.fillStyle = `rgba(53,44,36,${ease(clamp((zb - 9) / 6.5, 0, 1))})`; ctx.fillRect(0, 0, W, H); }
  }

  return {
    enter() {},
    update(dt) {
      if (done) return;
      if (!flyLoaded()) return;
      if (typeof introTrackReady === 'function') introTrackReady();   // get the theme ready to follow straight on
      if (!started && ac && !flyTrackReady() && (wait += dt) < 2.5) return;
      if (!started) { started = true; if (ac) t0 = ac.currentTime - t + 0.05; }
      if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (e) {} }
      if (ac && ac.state === 'running') t = ac.currentTime - t0; else { t += dt; if (ac) t0 = ac.currentTime - t; }
      flyTrackReady();
      if (ac && ac.state === 'running' && FLY_TRACK.buf && !track && t < FLY_END - 1) {
        try {
          track = ac.createBufferSource(); trackGain = ac.createGain(); track.buffer = FLY_TRACK.buf; trackGain.gain.value = 0.9;
          track.connect(trackGain); trackGain.connect(bus('music'));
          const now = ac.currentTime + 0.02; track.start(now, Math.max(0, now - t0));
        } catch (e) { track = null; }
      }
      if (t >= FLY_END) finish(false);
    },
    draw() {
      ctx.fillStyle = '#120a04'; ctx.fillRect(0, 0, W, H);
      if (!flyLoaded() || !started) {
        // just the dark and a faint wind until everything is ready (no words: it's a mystery)
        return;
      }
      const g0 = FLY_LAND - FLY_GROW, grow = clamp((t - g0) / FLY_GROW, 0, 1);
      let street = null;
      if (t >= g0) {   // the street, drawn first so it can be grown in over the rooftops
        ctx.fillStyle = '#120a04'; ctx.fillRect(0, 0, W, H); drawLanding();
        if (grow < 1) street = grab(1);
      }
      if (t < FLY_LAND) {
        // the pictures, each dissolving into the next where they line up
        const mix = viewMix(skyCam(t).zs);
        if (mix.length === 1) drawAerial(mix[0][0]);
        else { const B = mix[1][0], u = mix[1][1] / (mix[0][1] + mix[1][1]); drawAerial(mix[0][0], { into: B, u }); const prev = grab(0); drawAerial(B, { into: B, u }); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = mix[0][1] / (mix[0][1] + mix[1][1]); ctx.drawImage(prev, 0, 0); ctx.restore(); }
        driftClouds();
        eagle(1.4, 5.6, 150, 200, false);
        eagle(5.4, 8.6, 260, 120, true);
        riders();
        if (street) {
          // the street grows out of the rooftops around him: his small figure becomes the big one
          const cam = shotAt(t, mix[mix.length - 1][0]), [hx, hy, hh] = himAt(cam), e = ease(grow);
          const gs = Math.exp(Math.log(Math.max(hh, 24) / 560) * (1 - e));
          const fx = hx + (640 - hx) * e, fy = hy + (705 - hy) * e, ox = fx - 640 * gs, oy = fy - 705 * gs;   // his feet: from the small figure to where he stands on the street
          const m = flyBuf[0], mg = m.getContext('2d'), sc = cv.width / W;
          mg.setTransform(1, 0, 0, 1, 0, 0); mg.globalCompositeOperation = 'source-over'; mg.clearRect(0, 0, m.width, m.height); mg.drawImage(street, 0, 0);
          const r1 = W * sc * (0.06 + 0.9 * Math.pow(e, 2.2)), gr = mg.createRadialGradient(640 * sc, 450 * sc, r1, 640 * sc, 450 * sc, r1 + W * sc * (0.15 + 0.25 * e));
          gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
          mg.globalCompositeOperation = 'destination-in'; mg.fillStyle = gr; mg.fillRect(0, 0, m.width, m.height);
          const lg = mg.createLinearGradient(0, 560 * sc, 0, 720 * sc); lg.addColorStop(0, 'rgba(0,0,0,1)'); lg.addColorStop(1, `rgba(0,0,0,${e})`);   // soft bottom edge too
          mg.fillStyle = lg; mg.fillRect(0, 0, m.width, m.height);
          for (const [x0, y0, x1, y1] of [[0, 0, 0, 260], [0, 0, 300, 0], [W, 0, W - 300, 0]]) {   // and soft top and side edges, until it fills the screen
            const eg = mg.createLinearGradient(x0 * sc, y0 * sc, x1 * sc, y1 * sc); eg.addColorStop(0, `rgba(0,0,0,${e * e})`); eg.addColorStop(1, 'rgba(0,0,0,1)');
            mg.fillStyle = eg; mg.fillRect(0, 0, m.width, m.height);
          }
          mg.globalCompositeOperation = 'source-over';
          ctx.save(); ctx.globalAlpha = clamp(grow * 3, 0, 1); ctx.translate(ox, oy); ctx.scale(gs, gs); ctx.drawImage(m, 0, 0, W, H); ctx.restore();
        }
      }
      // warm afternoon glow and a soft vignette
      const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H / 2, W * 0.75);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,18,0,0.38)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // fade up from black
      if (t < 1.6) { ctx.fillStyle = `rgba(18,10,4,${1 - ease(t / 1.6)})`; ctx.fillRect(0, 0, W, H); }
      // skip button
      if (t < FLY_PUSH) {
        ctx.globalAlpha = 0.6; ctx.fillStyle = 'rgba(26,15,8,0.7)'; rrect(skipB.x, skipB.y, skipB.w, skipB.h, 14); ctx.fill();
        ctx.strokeStyle = '#f5d27a'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#f5d27a'; ctx.font = 'bold 28px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Skip ▶▶', skipB.x + skipB.w / 2, skipB.y + skipB.h / 2 + 1);
        ctx.globalAlpha = 1;
      }
    },
    tap(x, y) {
      if (inside({ x: skipB.x - 20, y: 0, w: skipB.w + 40, h: skipB.h + 40 }, x, y)) finish(true);
    },
    seek(tt) { t = tt; started = true; },    // test hooks
    moveReady,
  };
}

// The hat brim lifting off your eyes at the start of the walk (drawn by intro.js; t = seconds into the walk):
// the underside of his brim fills the screen, lifts to where you'd see it under your own hat, then tips up and away
function flyBrim(t) {
  const img = FLY_IMG.brim; if (t > 1.5 || !img.naturalWidth) return;
  const e = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const S = 3.4 - 2.4 * e(t / 0.6), up = e((t - 0.85) / 0.6) * H * 0.75;
  const w = W * S, h = H * S;
  ctx.drawImage(img, W / 2 - w / 2, -up, w, h);
}
