// =====================================================================
//  THE SAVAGE BASTARD  -  HAPPY BIRDS (Germán's game)
//  Germán slings his painted clay birds at the Hog Gang's wobbly forts.
//  Physics by matter.js (lib/matter.min.js).
// =====================================================================

// (The Hog Gang and Germán lines are in lines.js)
// ---------- the clay birds ----------
// r = size, density = how heavy, power = how hard it hits
const HB_BIRDS = {
  sparrow:    { name: 'Orange Clay Bird', r: 22, density: 0.004, power: 1.0 },
  yellow:     { name: 'Yellow Clay Bird', r: 22, density: 0.004, power: 1.0 },
  roadrunner: { name: 'Blue Clay Bird',   r: 21, density: 0.004, power: 1.0, tip: 'The blue one is fast! Tap while it flies to make it ZOOM!' },
  turkey:     { name: 'Big Red Clay Bird', r: 31, density: 0.011, power: 3.2, tip: 'The big red one is heavy! It smashes right through.' },
};

// ---------- the levels ----------
// Each level = which birds Germán gets (in order) + what the Hog Gang built.
// Pieces: crates(x, howMany), shack(x), tower(x), barrels(x, howMany), stoneHut(x), stilts(x), fort(x)
const HB_LEVELS = [
  { name: 'Fence Line',      birds: ['sparrow', 'yellow', 'sparrow'],                         build: B => { B.crates(880, 1); B.shack(1090); } },
  { name: 'Two-Story Hog',   birds: ['sparrow', 'roadrunner', 'yellow'],                      build: B => { B.tower(930); B.barrels(1150, 2); } },
  { name: 'Rock & Wood',     birds: ['sparrow', 'roadrunner', 'turkey', 'yellow'],            build: B => { B.crates(780, 2); B.stoneHut(980); B.tower(1170, true); } },
  { name: 'High on Stilts',  birds: ['roadrunner', 'turkey', 'sparrow', 'roadrunner'],         build: B => { B.barrels(760, 1); B.stilts(910); B.stoneHut(1130, false, true); } },
  { name: "The Boss's Fort", birds: ['turkey', 'roadrunner', 'sparrow', 'turkey', 'roadrunner'], build: B => { B.crates(760, 2); B.fort(990); B.barrels(1200, 3); } },
];

if (typeof TOWN_VOICES !== 'undefined') {
  TOWN_VOICES.hog = { snd: 'aah', pitch: 0.8, speed: 7, wobble: 0.3, gruff: 1 };
  TOWN_VOICES.hogboss = { snd: 'aah', pitch: 0.6, speed: 6, wobble: 0.3, gruff: 1 };
}

// ---------- art (stand-ins until Max's art arrives) ----------
const HB_GERMAN = ['german_greet', 16, 0.499, 0.953];   // his sheet from the intro: holding a clay bird, then waving it (menu)
// Max's slingshot sheet: 30 frames, 400 x 444 each, boots centred at (170, 436)
const HB_SLING = { img: new Image(), n: 30, cw: 400, ch: 444, fx: 170, fy: 436, h: 340 / 414 };
HB_SLING.img.src = 'birds/german_sling.webp?v=2';
// what he does, as [frames, frames per second, loop?]
const HB_ANIM = {
  load:    [[1, 2, 3, 4, 5], 7, false],                  // pulls a clay bird from his poncho and loads it
  aim:     [[5], 1, true],                             // ready; the draw deepens as you pull (HB_POSE)
  release: [[14, 15, 16, 17], 9, false],
  watch:   [[18], 1, true],                            // hand over his eyes, watching the bird fly
  miss:    [[25, 26, 27, 28, 27, 28], 5, false],       // ¿Qué?
  idle:    [[19, 20, 21, 24, 29, 24], 1.5, true],
  win:     [[26, 27], 3, true],
};
// Germán's second sheet: the draw at three more aim heights (Max's sheets), cells 400x504, boots at 170,496
const HB_AIMIMG = { img: new Image(), cw: 400, ch: 504, fx: 170, fy: 496, h: 340 / 414 };
HB_AIMIMG.img.src = 'birds/german_aim.webp?v=3';
// one set per aim height (degrees above level). pull = drawings from loose to full draw,
// pose = [fork x, fork y, bird x, bird y] in cell pixels for each, rel = his own release drawings
const HB_AIMSETS = [
  { deg: 11, S: HB_SLING, pull: [5, 6, 7, 8, 9, 10, 11, 12],
    pose: [[259, 98, 209, 140], [261, 110, 198, 145], [280, 85, 189, 119], [282, 80, 182, 108], [283, 79, 190, 103], [282, 79, 191, 102], [280, 78, 192, 101], [281, 78, 193, 101]] },
  { deg: 19, S: HB_AIMIMG, pull: [0, 1, 2, 3, 4, 5], rel: [6, 7],
    pose: [[263, 176, 188, 225], [268, 165, 195, 210], [318, 107, 180, 195], [318, 107, 165, 180], [315, 97, 155, 170], [318, 97, 155, 165]] },
  { deg: 27, S: HB_AIMIMG, pull: [8, 9, 10, 11, 12], rel: [13, 14],
    pose: [[280, 136, 165, 200], [295, 90, 170, 185], [291, 87, 165, 185], [293, 87, 155, 175], [293, 87, 155, 170]] },
  { deg: 38, S: HB_AIMIMG, pull: [15, 16, 17, 18, 19, 20], rel: [22, 22],
    pose: [[260, 77, 180, 190], [260, 77, 170, 190], [265, 77, 155, 180], [267, 67, 145, 155], [271, 72, 140, 155], [272, 68, 140, 155]] },
];
function hbCell(S, f, x, feetY, lean = 0) {
  if (!S.img.complete || !S.img.naturalWidth) return;
  const k = S.h;
  ctx.save(); ctx.translate(x, feetY); ctx.rotate(lean);
  ctx.drawImage(S.img, f * S.cw, 0, S.cw, S.ch, -S.fx * k, -S.fy * k, S.cw * k, S.ch * k);
  ctx.restore();
}
function hbGerman(anim, at, x, feetY) {
  const [fr, fps, loop] = HB_ANIM[anim]; let i = Math.floor(at * fps); i = loop ? i % fr.length : Math.min(fr.length - 1, i);
  hbCell(HB_SLING, fr[i], x, feetY);
}

function HappyBirdsSave() {
  if (!save.birds) save.birds = { stars: [0, 0, 0, 0, 0], best: [0, 0, 0, 0, 0] };
  return save.birds;
}

// ---------- drawing helpers ----------
// Germán's real glazed birds, cut out of a studio photo (all face right). r = physics size.
const HB_BIRD_ART = {};
for (const [kind, colour] of [['sparrow', 'orange'], ['yellow', 'yellow'], ['roadrunner', 'blue'], ['turkey', 'red']]) {
  HB_BIRD_ART[kind] = new Image(); HB_BIRD_ART[kind].src = 'birds/clay_' + colour + '.webp?v=1';
}
const HB_PERCH = -0.5;   // tilt of a bird that is sitting: head up, tail down
function hbBird(kind, x, y, r, rot = 0, o = {}) {
  const img = HB_BIRD_ART[kind];
  if (!img || !img.complete || !img.naturalWidth) return;
  const w = r * 3.3, h = w * img.naturalHeight / img.naturalWidth;
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1); ctx.rotate(rot);
  ctx.drawImage(img, -w * 0.54, -h * 0.5, w, h);
  ctx.restore();
}

// A hog of the Hog Gang: orange face, swirly yellow hair, long red tie (no hat).
// Max's painted hogs: 8 cells of 230 x 300, head centred at (115, 125), 83 px round.
// 0 smug, 1 shouting, 2 hurt, 3 knocked silly; 4 to 7 = the same for the boss
const HB_HOGS = new Image(); HB_HOGS.src = 'birds/hogs.webp?v=1';
function hbHog(x, y, r, rot = 0, o = {}) {
  if (HB_HOGS.complete && HB_HOGS.naturalWidth) {
    const f = (o.dizzy ? 3 : o.talk ? 1 : o.hurt ? 2 : 0) + (o.boss ? 4 : 0), k = r / (o.boss ? 87 : 83), chin = o.boss ? 212 : 208;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k * (o.sx || 1), k * (o.sy || 1));
    ctx.save(); ctx.translate(0, chin - 127); ctx.rotate(o.swing || 0);                       // the tie swings on its own (and is a little shorter than painted)
    ctx.drawImage(HB_HOGS, f * 230 + 65, chin - 4, 100, 300 - chin + 4, -50, -2, 100, (300 - chin + 4) * 0.72); ctx.restore();
    ctx.drawImage(HB_HOGS, f * 230, 0, 230, chin, -115, -125, 230, chin);
    ctx.restore(); return;
  }
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const s = r / 26; ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  // tie
  ctx.fillStyle = '#c8202a'; ctx.beginPath(); ctx.moveTo(-4, 16); ctx.lineTo(4, 16); ctx.lineTo(6, 32); ctx.lineTo(0, 38); ctx.lineTo(-6, 32); ctx.closePath(); ctx.fill(); ctx.stroke();
  // ears
  ctx.fillStyle = '#f28a2a';
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 14, -18); ctx.lineTo(sx * 28, -28); ctx.lineTo(sx * 25, -10); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // head
  const g = ctx.createRadialGradient(-6, -6, 4, 0, 0, 30); g.addColorStop(0, '#ffb45a'); g.addColorStop(1, '#ee7a18');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 26, 24, 0, 0, 7); ctx.fill(); ctx.stroke();
  // pale goggle-tan around the eyes
  ctx.fillStyle = '#ffe6b8'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 9, -5, 7.5, 5.5, 0, 0, 7); ctx.fill(); }
  // eyes (dizzy = spirals)
  if (o.dizzy) {
    ctx.lineWidth = 2;
    for (const sx of [-1, 1]) { ctx.beginPath(); for (let a = 0; a < 12; a += 0.4) ctx.lineTo(sx * 9 + Math.cos(a + (o.t || 0) * 8) * a * 0.45, -5 + Math.sin(a + (o.t || 0) * 8) * a * 0.45); ctx.stroke(); }
  } else {
    ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 9, -4, 2.6, 1.6, 0, 0, 7); ctx.fill(); }
    // squinty scowl brows
    ctx.lineWidth = 3; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 15, -12); ctx.lineTo(sx * 4, -9); ctx.stroke(); }
  }
  // snout
  ctx.fillStyle = '#ffa04a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 7, 10, 7, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 3.5, 7, 1.8, 2.8, 0, 0, 7); ctx.fill(); }
  // little pursed mouth
  ctx.fillStyle = '#7a2a1a'; ctx.beginPath(); ctx.ellipse(0, 18, o.talk ? 4 : 3, o.talk ? 4 : 2.2, 0, 0, 7); ctx.fill();
  // the famous swirly yellow hair: side tufts, a big swoop over the forehead and a curl at the front
  ctx.fillStyle = '#ffd62e'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 22, -20); ctx.quadraticCurveTo(sx * 34, -14, sx * 28, -2); ctx.quadraticCurveTo(sx * 26, -10, sx * 20, -10); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-26, -20); ctx.bezierCurveTo(-14, -36, 18, -34, 30, -20);
  ctx.bezierCurveTo(36, -12, 30, -2, 22, -6); ctx.bezierCurveTo(26, -12, 20, -16, 12, -14);
  ctx.bezierCurveTo(0, -12, -14, -12, -26, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#d99a10'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-18, -20); ctx.bezierCurveTo(-6, -28, 14, -28, 24, -18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, -16); ctx.bezierCurveTo(0, -22, 12, -22, 20, -14); ctx.stroke();
  // the curl
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath();
  for (let a = 0; a < 9; a += 0.3) ctx.lineTo(26 + Math.cos(a) * (6 - a * 0.6), -12 + Math.sin(a) * (6 - a * 0.6));
  ctx.stroke(); ctx.strokeStyle = INK;
  if (o.boss) { ctx.fillStyle = '#f5c542'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 3 : 7; ctx.lineTo(Math.cos(a) * rr, 27 + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // hurt: a bandage
  if (o.hurt) { ctx.fillStyle = '#f4ead2'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.save(); ctx.translate(14, 6); ctx.rotate(0.6); ctx.fillRect(-8, -3, 16, 6); ctx.strokeRect(-8, -3, 16, 6); ctx.restore(); }
  ctx.restore();
}

function hbBlock(b) {
  const d = b.hb, w = d.w, h = d.h, cracked = d.hp < d.max * 0.5;
  ctx.save(); ctx.translate(b.position.x, b.position.y); ctx.rotate(b.angle);
  ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  if (PROPS_IMG.naturalWidth) {   // painted; the cracked picture once half its strength is gone
    const n = { wood: 'beam', crate: 'crate', barrel: 'barrel', stone: 'slab' }[d.kind] + (cracked ? 'X' : ''), up = h > w && (d.kind === 'wood' || d.kind === 'stone');
    prop(n, 0, 0, up ? { w: h + 2, h: w + 2, rot: -Math.PI / 2 } : { w: w + 2, h: h + 2 });
    ctx.restore(); return;
  }
  if (d.kind === 'wood') {
    ctx.fillStyle = '#b07a42'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = 'rgba(70,40,15,0.45)'; ctx.lineWidth = 1.5;
    const long = w > h;
    for (let i = 1; i < 3; i++) { ctx.beginPath(); if (long) { ctx.moveTo(-w / 2 + 6, -h / 2 + i * h / 3); ctx.lineTo(w / 2 - 6, -h / 2 + i * h / 3 + 1); } else { ctx.moveTo(-w / 2 + i * w / 3, -h / 2 + 6); ctx.lineTo(-w / 2 + i * w / 3 + 1, h / 2 - 6); } ctx.stroke(); }
    ctx.fillStyle = '#c9c2b0'; for (const [nx, ny] of long ? [[-w / 2 + 7, 0], [w / 2 - 7, 0]] : [[0, -h / 2 + 7], [0, h / 2 - 7]]) { ctx.beginPath(); ctx.arc(nx, ny, 2.5, 0, 7); ctx.fill(); }
  } else if (d.kind === 'crate') {
    ctx.fillStyle = '#c8924f'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#7a4f22'; ctx.lineWidth = 5; ctx.strokeRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
    ctx.beginPath(); ctx.moveTo(-w / 2 + 7, -h / 2 + 7); ctx.lineTo(w / 2 - 7, h / 2 - 7); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-w / 2, -h / 2, w, h);
  } else if (d.kind === 'barrel') {
    ctx.fillStyle = '#9a5f2e'; rrect(-w / 2, -h / 2, w, h, w * 0.3); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#3d3d3d'; ctx.lineWidth = 4; for (const yy of [-h * 0.3, h * 0.3]) { ctx.beginPath(); ctx.moveTo(-w / 2 + 2, yy); ctx.lineTo(w / 2 - 2, yy); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(60,30,10,0.5)'; ctx.lineWidth = 1.5; for (const xx of [-w * 0.2, w * 0.2]) { ctx.beginPath(); ctx.moveTo(xx, -h / 2 + 4); ctx.lineTo(xx, h / 2 - 4); ctx.stroke(); }
  } else { // stone
    ctx.fillStyle = '#9b958a'; rrect(-w / 2, -h / 2, w, h, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-w / 2 + 4, -h / 2 + 4, w - 8, 5);
  }
  if (cracked) { ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-w * 0.2, -h / 2); ctx.lineTo(0, -h * 0.1); ctx.lineTo(-w * 0.1, h * 0.15); ctx.lineTo(w * 0.15, h / 2); ctx.stroke(); }
  ctx.restore();
}

// A puffy cloud, flat at the bottom, warm underneath like the painting
const HB_PUFFS = [
  [[-62, -12, 20], [-34, -26, 27], [2, -36, 36], [40, -24, 27], [66, -11, 17]],
  [[-58, -10, 17], [-28, -30, 32], [12, -24, 27], [46, -14, 20]],
  [[-50, -11, 18], [-16, -20, 24], [20, -31, 31], [54, -12, 18]],
];
function hbCloud(x, y, s, kind) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const shape = grow => { ctx.beginPath(); for (const [px, py, r] of HB_PUFFS[kind]) { ctx.moveTo(px + r + grow, py); ctx.arc(px, py, r + grow, 0, 7); } ctx.rect(-52, -14, 100, 14); };
  ctx.beginPath(); ctx.rect(-120, -100, 240, 100); ctx.clip();
  ctx.fillStyle = 'rgba(120,130,140,0.55)'; shape(1.5); ctx.fill();
  const g = ctx.createLinearGradient(0, -70, 0, 0); g.addColorStop(0, '#fffdf4'); g.addColorStop(0.55, '#fbf1dc'); g.addColorStop(1, '#e3d3c0');
  ctx.fillStyle = g; shape(-0.5); ctx.fill();
  ctx.restore();
}
// The desert is Max's painting; the clouds and the sign are drawn over it
const HB_DESERT = new Image(); HB_DESERT.src = 'birds/desert.webp?v=1';
function hbBackdrop(t) {
  if (HB_DESERT.naturalWidth) ctx.drawImage(HB_DESERT, 0, 0, W, H);
  else { // still loading: plain sky and ground
    const sky = ctx.createLinearGradient(0, 0, 0, 650); sky.addColorStop(0, '#6fb2d8'); sky.addColorStop(0.65, '#f3d9a4'); sky.addColorStop(1, '#f8e3b0');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 650); ctx.fillStyle = '#dcae6c'; ctx.fillRect(0, 650, W, H - 650);
  }
  // drifting clouds
  for (let i = 0; i < 3; i++) hbCloud(((t * 12 + i * 480) % (W + 300)) - 150, 100 + i * 45, 1.05 - i * 0.18, i);
  // the back porch of From the Dirt
  ctx.save(); ctx.translate(30, 440); ctx.rotate(-Math.PI / 2); ctx.font = '18px ' + (typeof IN_RYE !== 'undefined' ? IN_RYE : 'Georgia'); ctx.fillStyle = '#ffe7a8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('FROM THE DIRT', -40, 0); ctx.restore();
}

function hbSlingBack(x, y) {
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath(); ctx.moveTo(x - 9, 650); ctx.lineTo(x + 9, 650); ctx.lineTo(x + 7, y + 60); ctx.lineTo(x + 30, y + 4); ctx.lineTo(x + 18, y); ctx.lineTo(x + 2, y + 42); ctx.lineTo(x - 2, y + 42); ctx.lineTo(x - 18, y); ctx.lineTo(x - 30, y + 4); ctx.lineTo(x - 7, y + 60); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4a2c12'; ctx.fillRect(x - 8, y + 90, 16, 18);
}

// ---------- music: an original cumbia loop (accordion, guacharaca, hand drums) ----------
// Max's own recorded lines (made on the voicemod Lines page). Text must match the line exactly.
const HB_CLIPS = {
  hog:    { 'Quiet, piggy!': 'hog_06', 'Fake news!': 'hog_11', 'I know birds. I have the best birds.': 'hog_15' },
  german: { '¿Qué?': 'german_01' },
};
const HB_CLIPBUF = {};
// the real Trump clips: voice/trump/t01..t16.mp3, words in HB_LINES.hogTrump (lines.js)
const HB_TRUMP = { buf: [], loading: false };
function hbTrumpLoad() {
  if (HB_TRUMP.loading || !ac || !HB_LINES.hogTrump) return; HB_TRUMP.loading = true;
  HB_LINES.hogTrump.forEach((_, i) => fetch('voice/trump/t' + String(i + 1).padStart(2, '0') + '.mp3?v=1').then(r => r.arrayBuffer())
    .then(a => new Promise((ok, no) => ac.decodeAudioData(a, ok, no))).then(b => { HB_TRUMP.buf[i] = b; }).catch(() => {}));
}
let hbTrumpLast = -1, hbTrumpSrc = null;
function hbTrumpSay() {   // plays one clip (never the same one twice in a row) and returns its words, or null if none is ready
  if (!ac || ac.state !== 'running') return null;
  const ready = HB_TRUMP.buf.map((b, i) => b ? i : -1).filter(i => i >= 0 && i !== hbTrumpLast); if (!ready.length) return null;
  const i = pick(ready); hbTrumpLast = i;
  if (hbTrumpSrc) try { hbTrumpSrc.stop(); } catch (e) {}
  const s = ac.createBufferSource(); s.buffer = HB_TRUMP.buf[i]; s.connect(bus('voice')); s.start(); hbTrumpSrc = s;
  return { txt: HB_LINES.hogTrump[i], secs: HB_TRUMP.buf[i].duration };
}
function hbClipsLoad() {
  if (!ac) return;
  for (const who in HB_CLIPS) for (const t in HB_CLIPS[who]) {
    const f = HB_CLIPS[who][t]; if (HB_CLIPBUF[f] !== undefined) continue; HB_CLIPBUF[f] = null;
    fetch('voice/lines/' + f + '.mp3?v=1').then(r => r.arrayBuffer()).then(a => ac.decodeAudioData(a)).then(b => { HB_CLIPBUF[f] = b; }).catch(() => {});
  }
}
// say a line: Max's recording if there is one, otherwise the cartoon babble
function hbSpeak(who, txt) {
  const src = who === 'hogboss' ? 'hog' : who, f = HB_CLIPS[src] && HB_CLIPS[src][txt], b = f && HB_CLIPBUF[f];
  if (b && ac && ac.state === 'running') {
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = who === 'hogboss' ? 0.85 : 1;
    g.gain.value = 1; s.connect(g); g.connect(bus('voice')); s.start(); return;
  }
  if (typeof townBabble === 'function') townBabble(who, txt);
}
function hbPickLine(who, list) {   // recorded lines come up more often, so you hear them
  const rec = list.filter(t => HB_CLIPS[who] && HB_CLIPS[who][t] && HB_CLIPBUF[HB_CLIPS[who][t]]);
  return rec.length && Math.random() < 0.6 ? pick(rec) : pick(list);
}
const HB_MUSIC = { file: 'music/cumbia.mp3?v=5', volume: 0.3, buf: null, loading: false, src: null, gain: null };
function hbMusicStart() {
  hbClipsLoad(); hbTrumpLoad();
  if (HB_MUSIC.src || !ac || ac.state !== 'running') { if (!HB_MUSIC.buf && !HB_MUSIC.loading && ac) hbMusicLoad(); return; }
  if (!HB_MUSIC.buf) { hbMusicLoad(); return; }
  try {
    const src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = HB_MUSIC.buf; src.loop = true;
    g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(HB_MUSIC.volume, ac.currentTime + 1.5);
    src.connect(g); g.connect(bus('music')); src.start();
    HB_MUSIC.src = src; HB_MUSIC.gain = g;
  } catch (e) {}
}
function hbMusicLoad() {
  HB_MUSIC.loading = true;
  fetch(HB_MUSIC.file).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(buf => { HB_MUSIC.buf = buf; }).catch(() => {});
}
function hbMusicStop() {
  const { src, gain } = HB_MUSIC; if (!src) return; HB_MUSIC.src = null;
  try { gain.gain.cancelScheduledValues(ac.currentTime); gain.gain.setValueAtTime(gain.gain.value, ac.currentTime); gain.gain.linearRampToValueAtTime(0, ac.currentTime + 0.8); src.stop(ac.currentTime + 0.9); } catch (e) {}
}
function hbToTown() { hbMusicStop(); go(Menu()); }

// ---------- the game ----------
function HappyBirds(levelIdx) {
  const M = Matter, endless = levelIdx >= HB_LEVELS.length;
  const lvl = endless ? hbRandomLevel() : HB_LEVELS[levelIdx];
  const engine = M.Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 });
  engine.gravity.y = 1;
  const world = engine.world, G = 650, GX = 150, K_ = HB_SLING.h, ANCHOR = { x: GX + (283 - 170) * K_, y: G + 4 - (436 - 78) * K_ }, REST = { x: (205 - 283) * K_, y: (98 - 78) * K_ }, MAXPULL = 135, LAUNCH_K = 0.145, GRAV = 0.001 * (1000 / 60) * (1000 / 60);
  M.Composite.add(world, M.Bodies.rectangle(640, G + 60, 4000, 120, { isStatic: true, friction: 0.9, label: 'ground' }));
  const blocks = [], hogs = [], fx = [], pops = [], dizzy = [];
  let t = 0, acc = 0, score = 0, grace = 1.6, queue = lvl.birds.slice(), bird = null, loaded = null, pull = null;
  let state = 'play', stateT = 0, flightT = 0, still = 0, dashed = false, didDamage = false, hogSay = null, germanSay = null, endT = 0, won = false, waveT = -1, gAnim = 'load', gT = 0;
  const gSet = a => { if (gAnim !== a) { gAnim = a; gT = 0; } };
  const totalBirds = queue.length;
  const cats = GameCats(G, GX); let clearT = 0, skipCats = false;   // Germán and Wes's cats (cats.js)

  // builder for the pieces
  const B = {
    add(kind, x, y, w, h, o = {}) {
      const opts = { friction: 0.8, frictionStatic: 1.2, restitution: 0.05, density: kind === 'stone' ? 0.004 : kind === 'barrel' ? 0.0018 : 0.0015, chamfer: kind === 'barrel' ? { radius: 6 } : undefined };
      const b = M.Bodies.rectangle(x, y, w, h, opts);
      const max = { wood: 70, crate: 60, barrel: 55, stone: 200 }[kind];
      b.hb = { kind, w, h, hp: max, max }; blocks.push(b); M.Composite.add(world, b); return y - h / 2;
    },
    post(x, base, h = 100, stone) { return this.add(stone ? 'stone' : 'wood', x, base - h / 2, stone ? 28 : 20, h); },
    beam(x, base, w = 160, stone) { return this.add(stone ? 'stone' : 'wood', x, base - 10, w, 20); },
    crate(x, base, s = 58) { return this.add('crate', x, base - s / 2, s, s); },
    barrel(x, base) { return this.add('barrel', x, base - 31, 44, 62); },
    hog(x, base, boss) {
      const r = boss ? 40 : 25;
      const h = M.Bodies.circle(x, base - r, r, { friction: 0.8, frictionStatic: 1, restitution: 0.1, density: 0.002 });
      h.hb = { hog: true, hitT: 0, hbSeed: x * 0.13, r, boss: !!boss, hp: boss ? 90 : 28, max: boss ? 90 : 28 }; hogs.push(h); M.Composite.add(world, h); return base - 2 * r;
    },
    // ready-made pieces
    crates(x, n) { let y = G; for (let i = 0; i < n; i++) y = this.crate(x, y); this.hog(x, y); },
    shack(x, hogInside = false) {
      this.post(x - 62, G); this.post(x + 62, G); const top = this.beam(x, G - 100, 165);
      if (hogInside) this.hog(x, G); this.hog(x, top);
    },
    tower(x, stoneBase) {
      this.post(x - 58, G, 100, stoneBase); this.post(x + 58, G, 100, stoneBase); let top = this.beam(x, G - 100, 160);
      this.hog(x, G);
      this.post(x - 45, top, 80); this.post(x + 45, top, 80); top = this.beam(x, top - 80, 130);
      this.hog(x, top);
    },
    barrels(x, n) { let y = G; for (let i = 0; i < n; i++) y = this.barrel(x, y); this.hog(x, y); },
    stoneHut(x, boss, tall) {
      const h = tall ? 120 : 100;
      this.post(x - 70, G, h, true); this.post(x + 70, G, h, true); const top = this.beam(x, G - h, 190);
      this.hog(x, G, boss); this.crate(x - 40, top, 46); this.hog(x + 30, top);
    },
    stilts(x) {
      this.post(x - 55, G, 170); this.post(x + 55, G, 170); const top = this.beam(x, G - 170, 150);
      this.hog(x, top);
    },
    fort(x) {
      this.post(x - 95, G, 130, true); this.post(x + 95, G, 130, true);
      this.hog(x, G, true);
      let top = this.beam(x, G - 130, 225);
      this.post(x - 60, top, 80); this.post(x + 60, top, 80); this.hog(x, top); top = this.beam(x, top - 80, 150);
      this.hog(x, top);
    },
  };
  lvl.build(B);
  const startHogs = hogs.length;
  for (const b of blocks.concat(hogs)) b.hbStart = { x: b.position.x, y: b.position.y };

  function damage(b, amount, force) {
    if (!b.hb || b.hb.dead || (grace > 0 && !force)) return;
    b.hb.hp -= amount; if (amount > 8) didDamage = true; if (b.hb.hog && amount > 6) b.hb.hitT = 0.3;
    if (b.hb.hp > 0) { if (b.hb.hog && amount > 6 && Math.random() < 0.6) pops.push({ x: b.position.x, y: b.position.y - 50, txt: pick(HB_LINES.hogHit), t: 1.1, s: 30 }); return; }
    b.hb.dead = true; M.Composite.remove(world, b);
    // wake everything up, so whatever was resting on it falls
    for (const o of blocks.concat(hogs)) if (!o.hb.dead) M.Sleeping.set(o, false);
    if (b.hb.hog) {
      score += b.hb.boss ? 10000 : 5000; sfx('coin');
      dizzy.push({ x: b.position.x, y: b.position.y, vx: rand(-1.5, 1.5), vy: -7, r: b.hb.r, boss: b.hb.boss, t: 0, rot: 0 });
      cats.steal(dizzy[dizzy.length - 1]);
      pops.push({ x: b.position.x, y: b.position.y - 60, txt: b.hb.boss ? '10000' : '5000', t: 1.2, s: 40 });
      for (let i = 0; i < 14; i++) fx.push({ x: b.position.x, y: b.position.y, vx: rand(-4, 4), vy: rand(-5, 1), r: rand(8, 18), t: 0, max: rand(0.5, 0.9), kind: 'dust' });
    } else {
      score += b.hb.kind === 'stone' ? 1000 : 500; sfx('punch');
      const col = b.hb.kind === 'stone' ? '#9b958a' : b.hb.kind === 'crate' ? '#c8924f' : '#a06a36';
      for (let i = 0; i < 10; i++) fx.push({ x: b.position.x + rand(-b.hb.w / 3, b.hb.w / 3), y: b.position.y + rand(-b.hb.h / 3, b.hb.h / 3), vx: rand(-4, 4), vy: rand(-6, 0), r: rand(4, 9), t: 0, max: rand(0.6, 1.1), kind: 'chip', col, rot: rand(0, 6) });
    }
  }
  M.Events.on(engine, 'collisionStart', ev => {
    for (const pr of ev.pairs) {
      const a = pr.bodyA, b = pr.bodyB;
      const rel = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
      if (rel < 2) continue;
      const hitBy = (o) => o.isStatic ? 2.5 : o.hbBird ? HB_BIRDS[o.hbBird].power * (o === bird && dashed ? 1.4 : 1) : Math.min(3, o.mass / 6);
      const base = (rel - 2) * 10;
      if (a.hb) damage(a, base * hitBy(b));
      if (b.hb) damage(b, base * hitBy(a));
      if ((a.hbBird || b.hbBird) && rel > 4) sfx('hit');
    }
  });

  function loadNext() {
    loaded = queue.length ? queue.shift() : null; pull = null; dashed = false; didDamage = false; if (loaded) gSet('load');
    if (loaded && HB_BIRDS[loaded].tip && !HappyBirds.tipped[loaded]) { HappyBirds.tipped[loaded] = true; pops.push({ x: W / 2, y: 110, txt: HB_BIRDS[loaded].tip, t: 3.2, s: 34, fixed: true }); }
  }
  loadNext();
  hogSay = { txt: pick(HB_LINES.hogStart), t: 3.2, hog: hogs.find(h => h.hb.boss) || hogs[hogs.length - 1] };
  if (levelIdx === 0 && !endless) pops.push({ x: W / 2, y: 110, txt: 'Drag back to aim, then let go!', t: 4, s: 36, fixed: true });

  // his pose follows your aim: pull further = a deeper draw; aim higher = a drawing with his arm higher,
  // plus a small lean for anything in between (back for high, forward for low)
  let aimSet = HB_AIMSETS[0], relSet = null;
  function pose() {
    const p = pull ? Math.min(1, Math.hypot(pull.x, pull.y) / MAXPULL) : 0;
    if (pull && p > 0.08) {
      const deg = Math.atan2(pull.y, -pull.x) * 180 / Math.PI;
      const best = HB_AIMSETS.reduce((a, b) => Math.abs(b.deg - deg) < Math.abs(a.deg - deg) ? b : a);
      if (Math.abs(best.deg - deg) + 2.5 < Math.abs(aimSet.deg - deg)) aimSet = best;   // a little stickiness so it doesn't flicker
    } else if (!pull) aimSet = HB_AIMSETS[0];
    const A = aimSet, j = Math.min(A.pull.length - 1, Math.floor(p * A.pull.length)), f = A.pull[j], S = A.S;
    const deg = pull ? Math.atan2(pull.y, -pull.x) * 180 / Math.PI : A.deg;
    const lean = pull && p > 0.05 ? clamp(-(deg - A.deg) * Math.PI / 180 * 0.6, -0.14, 0.12) * Math.min(1, p * 2) : 0;
    const [fx_, fy_, bx_, by_] = A.pose[j], c = Math.cos(lean), sn = Math.sin(lean);
    const w = (cx, cy) => { const dx = (cx - S.fx) * K_, dy = (cy - S.fy) * K_; return { x: GX + dx * c - dy * sn, y: G + 4 + dx * sn + dy * c }; };
    return { S, f, lean, fork: w(fx_, fy_), bird: w(bx_, by_) };
  }
  function launch() {
    const v = { x: -pull.x * LAUNCH_K, y: -pull.y * LAUNCH_K }, d = HB_BIRDS[loaded], o = pose().fork;
    bird = M.Bodies.circle(o.x, o.y, d.r, { density: d.density, friction: 0.6, restitution: 0.35, frictionAir: 0 });
    bird.hbBird = loaded; M.Composite.add(world, bird); M.Body.setVelocity(bird, v);
    relSet = aimSet.rel ? aimSet : null;
    loaded = null; pull = null; flightT = 0; still = 0; sfx('swish'); gSet('release');
  }
  function finishBird() {
    if (!bird) return;
    for (let i = 0; i < 8; i++) fx.push({ x: bird.position.x, y: bird.position.y, vx: rand(-3, 3), vy: rand(-4, 0), r: rand(3, 7), t: 0, max: 0.8, kind: 'chip', col: '#e88b3a', rot: 0 });
    M.Composite.remove(world, bird); bird = null;
    gSet('idle');
    if (!didDamage && hogs.some(h => !h.hb.dead)) { gSet('miss'); germanSay = { txt: pick(HB_LINES.germanMiss), t: 1.6 }; hbSpeak('german', germanSay.txt); }
    stateT = 0.7; state = 'reload';
  }
  // little signs of life: breathing, a swinging tie, a squash when something hits him
  function hogLife(h) {
    const d = h.hb, sq = d.hitT > 0 ? Math.sin(d.hitT / 0.3 * Math.PI) * 0.16 : 0, br = Math.sin(t * 2.6 + d.hbSeed) * 0.015;
    return { sx: 1 + sq - br, sy: 1 - sq + br, swing: clamp(-h.angle * 0.5 - h.velocity.x * 0.12, -0.7, 0.7) + Math.sin(t * 2.2 + d.hbSeed) * 0.09 };
  }
  function hogsLeft() { return hogs.filter(h => !h.hb.dead).length; }
  function stars() { const left = queue.length + (loaded ? 1 : 0); return left >= 2 ? 3 : left === 1 ? 2 : 1; }
  // aim preview: where the bird would go
  function aimDots() {
    const v = { x: -pull.x * LAUNCH_K, y: -pull.y * LAUNCH_K }, o = pose().fork; let x = o.x, y = o.y;
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.strokeStyle = 'rgba(26,15,8,0.55)'; ctx.lineWidth = 2;
    for (let i = 1; i <= 60; i++) {
      v.y += GRAV; x += v.x; y += v.y;
      if (i % 4 === 0) { ctx.beginPath(); ctx.arc(x, y, 6 - i * 0.06, 0, 7); ctx.fill(); ctx.stroke(); }
      if (y > G) break;
    }
  }
  const bRetry = { x: W - 168, y: 14, w: 70, h: 62 }, bMenu = { x: W - 88, y: 14, w: 70, h: 62 };
  let endButtons = [];

  function end(win) {
    if (state === 'over') return;
    state = 'over'; endT = 0; won = win;
    if (win) {
      sfx('win'); const bonus = (queue.length + (loaded ? 1 : 0)) * 10000; score += bonus; waveT = 0; gSet('win');
      germanSay = { txt: pick(HB_LINES.germanWin), t: 2.5 }; hbSpeak('german', germanSay.txt);
      if (!endless) { const sv = HappyBirdsSave(); sv.stars[levelIdx] = Math.max(sv.stars[levelIdx] || 0, stars()); sv.best[levelIdx] = Math.max(sv.best[levelIdx] || 0, score); if (levelIdx === HB_LEVELS.length - 1) save.birdsDone = true; persist(); }
      else { const sv = HappyBirdsSave(); sv.endless = (sv.endless || 0) + 1; persist(); }
    } else { sfx('hit'); gSet('miss'); }
  }

  return {
    update(dt) {
      hbMusicStart();
      t += dt; grace -= dt; stateT -= dt;
      acc += Math.min(dt, 0.05); let n = 0;
      while (acc >= 1 / 60 && n < 4) { M.Engine.update(engine, 1000 / 60); acc -= 1 / 60; n++; }
      // things that fell off the world
      for (const b of blocks.concat(hogs)) if (!b.hb.dead && (b.position.y > H + 100 || b.position.x > W + 250 || b.position.x < -250)) damage(b, 9999, true);
      if (bird) {
        flightT += dt; const sp = Math.hypot(bird.velocity.x, bird.velocity.y);
        if (bird.hbBird === 'roadrunner' && !dashed) fx.push({ x: bird.position.x, y: bird.position.y, vx: 0, vy: 0, r: 4, t: 0, max: 0.25, kind: 'dust' });
        still = sp < 0.35 ? still + dt : 0;
        if (still > 0.8 || flightT > 8 || bird.position.x > W + 80 || bird.position.x < -80 || bird.position.y > H + 80) finishBird();
      }
      if (state === 'reload' && stateT <= 0) { state = 'play'; if (!loaded) loadNext(); }
      if (state !== 'over') {
        if (hogsLeft() === 0) { if (state !== 'clearing') { state = 'clearing'; stateT = 1.2; clearT = 0; } else { clearT += dt; if (stateT <= 0 && (skipCats || clearT > 9 || !cats.busy())) end(true); } }   // let the cat finish (tap to skip)
        else if (!bird && !loaded && queue.length === 0 && state === 'play') { state = 'last'; stateT = 2.5; }
        else if (state === 'last' && stateT <= 0) end(false);
      } else endT += dt;
      for (const q of fx) { q.t += dt; q.x += q.vx; q.y += q.vy; if (q.kind === 'chip') q.vy += 0.35; else { q.vx *= 0.9; q.vy *= 0.9; } }
      for (let i = fx.length - 1; i >= 0; i--) if (fx[i].t > fx[i].max) fx.splice(i, 1);
      for (const q of pops) q.t -= dt; for (let i = pops.length - 1; i >= 0; i--) if (pops[i].t <= 0) pops.splice(i, 1);
      for (const d of dizzy) { d.t += dt; if (d.y < G - d.r) { d.vy += 0.4; d.x += d.vx; d.y += d.vy; d.rot += d.vx * 0.05; if (d.y >= G - d.r) { d.y = G - d.r; d.vy = 0; d.vx = 0; } } else d.landed = true; }
      cats.update(dt);
      for (let i = dizzy.length - 1; i >= 0; i--) if (dizzy[i].taken || (dizzy[i].t > 2.6 && !dizzy[i].cat)) dizzy.splice(i, 1);
      for (const h of hogs) if (h.hb.hitT > 0) h.hb.hitT -= dt;
      if (hogSay) { hogSay.t -= dt; if (hogSay.t <= 0) hogSay = null; }
      if (germanSay) { germanSay.t -= dt; if (germanSay.t <= 0) germanSay = null; }
      if (waveT >= 0) waveT += dt;
      gT += dt;
      if (gAnim === 'load' && gT > HB_ANIM.load[0].length / HB_ANIM.load[1]) gSet('aim');
      if (gAnim === 'release' && gT > 0.5) gSet('watch');
      if (gAnim === 'miss' && gT > 1.3 && state !== 'over') gSet(loaded ? 'aim' : 'idle');
    },
    draw() {
      hbBackdrop(t);
      // Germán with his slingshot
      ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(GX, G + 2, 70, 10, 0, 0, 7); ctx.fill();
      const ready = loaded && (gAnim === 'aim' || pull);
      const ps = pose();
      if (ready) hbCell(ps.S, ps.f, GX, G + 4, ps.lean);
      else if (gAnim === 'release' && relSet) hbCell(HB_AIMIMG, relSet.rel[Math.min(1, Math.floor(gT * 5))], GX, G + 4);
      else hbGerman(gAnim, gT, GX, G + 4);
      // birds waiting their turn, lined up on the ground beside him
      queue.forEach((k, i) => hbBird(k, 300 + i * 58, G - HB_BIRDS[k].r * 0.75 + Math.abs(Math.sin(t * 3 + i)) * -4, HB_BIRDS[k].r * 0.75, HB_PERCH));
      const bx = ps.bird.x, by = ps.bird.y, pv = { x: bx - ps.fork.x, y: by - ps.fork.y };   // the bird stays in his hand
      // blocks and hogs
      for (const b of blocks) if (!b.hb.dead) hbBlock(b);
      for (const h of hogs) if (!h.hb.dead) hbHog(h.position.x, h.position.y, h.hb.r, h.angle, { boss: h.hb.boss, hurt: h.hb.hp < h.hb.max * 0.6, talk: hogSay && hogSay.hog === h && Math.sin(t * 18) > 0, ...hogLife(h) });
      for (const d of dizzy) {
        ctx.save(); ctx.globalAlpha = d.cat ? 1 : Math.min(1, (2.6 - d.t) * 2);
        hbHog(d.x, d.y, d.r, Math.sin(d.t * 6) * 0.2 + d.rot, { boss: d.boss, dizzy: true, t: d.t });
        ctx.fillStyle = '#ffe14a'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) { const a = d.t * 5 + i * 2.1; const sx = d.x + Math.cos(a) * d.r * 1.1, sy = d.y - d.r * 1.4 + Math.sin(a) * d.r * 0.3; ctx.beginPath(); for (let k = 0; k < 10; k++) { const aa = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 3 : 7; ctx.lineTo(sx + Math.cos(aa) * rr, sy + Math.sin(aa) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
        ctx.restore();
      }
      cats.draw();
      // the bird in flight
      if (bird) hbBird(bird.hbBird, bird.position.x, bird.position.y, HB_BIRDS[bird.hbBird].r, bird.angle * 0.3 + Math.atan2(bird.velocity.y, Math.max(0.5, bird.velocity.x)) * 0.6);
      // the bird on the sling + front band
      if (ready) {
        if (pull) aimDots();
        if (pull) {   // where your finger started, and how far you've pulled
          ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
          ctx.beginPath(); ctx.moveTo(pull.sx, pull.sy); ctx.lineTo(pull.sx + pull.x, pull.sy + pull.y); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(pull.sx, pull.sy, 7, 0, 7); ctx.fill(); ctx.restore();
        }
        const ang = Math.atan2(-pv.y, -pv.x), r = HB_BIRDS[loaded].r * 0.8;
        ctx.strokeStyle = '#3a2210'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ps.fork.x + 12, ps.fork.y - 4); ctx.lineTo(bx, by); ctx.stroke();
        hbBird(loaded, bx, by, r, ang * 0.8);
        ctx.beginPath(); ctx.moveTo(ps.fork.x - 12, ps.fork.y - 4); ctx.lineTo(bx - 4, by + 2); ctx.stroke();
        ctx.fillStyle = '#5a3418'; ctx.beginPath(); ctx.ellipse(bx - r * 0.5, by + 2, 6, 10, ang, 0, 7); ctx.fill();
      }
      // dust, chips
      for (const q of fx) {
        const k = q.t / q.max;
        if (q.kind === 'dust') { ctx.fillStyle = `rgba(240,215,170,${0.7 * (1 - k)})`; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (1 + k), 0, 7); ctx.fill(); }
        else { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot + q.t * 6); ctx.globalAlpha = 1 - k; ctx.fillStyle = q.col; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.fillRect(-q.r, -q.r / 2, q.r * 2, q.r); ctx.strokeRect(-q.r, -q.r / 2, q.r * 2, q.r); ctx.restore(); }
      }
      // talk
      if (hogSay && hogSay.hog && !hogSay.hog.hb.dead) bubble(hogSay.txt, hogSay.hog.position.x, hogSay.hog.position.y - hogSay.hog.hb.r - 34, 330);
      if (germanSay) bubble(germanSay.txt, GX + 10, G - 345, 260);
      for (const p of pops) { ctx.save(); ctx.globalAlpha = Math.min(1, p.t * 3); bigText(p.txt, p.fixed ? p.x : clamp(p.x, 120, W - 120), p.y - (p.fixed ? 0 : (1.2 - p.t) * 30), p.s, p.fixed ? '#fff3d0' : '#ffe14a'); ctx.restore(); }
      // top bar
      bigText((endless ? 'Keep Slinging' : 'Level ' + (levelIdx + 1) + ': ' + lvl.name), 300, 40, 30);
      bigText('Score ' + score, 760, 40, 30);
      button(bRetry, '↺'); button(bMenu, '☰');
      if (state === 'clearing' && clearT > 1.5 && cats.busy()) bigText('Tap to skip', W / 2, H - 30, 26);
      // the end
      endButtons = [];
      if (state === 'over' && endT > 0.6) {
        ctx.fillStyle = 'rgba(26,15,8,0.62)'; ctx.fillRect(0, 0, W, H);
        if (won) {
          bigText(endless ? 'Fort flattened!' : 'Level cleared!', W / 2, 170, 72);
          const st = stars();
          for (let i = 0; i < 3; i++) { const sx = W / 2 + (i - 1) * 110, sy = 280 - (i === 1 ? 18 : 0), pop = Math.min(1, Math.max(0, (endT - 0.8 - i * 0.3) * 4)); ctx.save(); ctx.translate(sx, sy); ctx.scale(pop, pop); ctx.fillStyle = i < st ? '#ffd23a' : '#5a4a32'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 22 : 48; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
          bigText('Score ' + score, W / 2, 375, 40);
          const last = !endless && levelIdx === HB_LEVELS.length - 1;
          endButtons = [
            { b: { x: W / 2 - 390, y: 450, w: 240, h: 90 }, label: 'Replay', act: () => go(HappyBirds(levelIdx)) },
            { b: { x: W / 2 - 120, y: 450, w: 240, h: 90 }, label: endless || last ? 'Keep slinging' : 'Next level', sub: endless || last ? 'a new fort' : '', act: () => go(HappyBirds(endless || last ? HB_LEVELS.length : levelIdx + 1)) },
            { b: { x: W / 2 + 150, y: 450, w: 240, h: 90 }, label: 'Back to town', act: hbToTown },
          ];
        } else {
          bigText('The Hog Gang holds the fort!', W / 2, 200, 60);
          bigText('Germán shrugs: "¿Qué?"', W / 2, 300, 40);
          endButtons = [
            { b: { x: W / 2 - 390, y: 420, w: 240, h: 90 }, label: 'Try again', act: () => go(HappyBirds(levelIdx)) },
            { b: { x: W / 2 - 120, y: 420, w: 240, h: 90 }, label: 'Levels', act: () => go(HappyBirdsMenu()) },
            { b: { x: W / 2 + 150, y: 420, w: 240, h: 90 }, label: 'Back to town', act: hbToTown },
          ];
        }
        for (const e of endButtons) button(e.b, e.label, e.sub);
      }
    },
    cats,
    debug: () => ({ state, anchor: ANCHOR, gAnim, hogs: hogsLeft(), startHogs, blocks: blocks.filter(b => !b.hb.dead).length, queue: queue.length, loaded, bird: !!bird, score, hogPos: hogs.filter(h => !h.hb.dead).map(h => [h.position.x, h.position.y]),
      moved: blocks.concat(hogs).filter(b => !b.hb.dead && b.hbStart && Math.hypot(b.position.x - b.hbStart.x, b.position.y - b.hbStart.y) > 6).length }),
    shoot(px, py) { if (!loaded || state !== 'play') return false; pull = { x: px, y: py }; launch(); return true; },   // for testing
    down(x, y) {
      if (state === 'over') return;
      if (loaded && state === 'play' && x < W * 0.55 && y > 90) { gSet('aim'); pull = { x: 0, y: 0, sx: x, sy: y }; return; }
    },
    move(x, y) {
      if (!pull) return;
      let dx = x - pull.sx, dy = y - pull.sy; const d = Math.hypot(dx, dy);
      if (d > MAXPULL) { dx *= MAXPULL / d; dy *= MAXPULL / d; }
      if (!pull.creak || Math.abs(d - pull.creak) > 40) { pull.creak = d; if (d > 30 && d < MAXPULL) sfx('block'); }
      pull.x = dx; pull.y = dy;
    },
    up() {
      if (!pull) return;
      if (Math.hypot(pull.x, pull.y) < 25) { pull = null; return; }
      launch();
    },
    tap(x, y) {
      if (state === 'over') { if (endT > 0.9) for (const e of endButtons) if (inside(e.b, x, y)) { sfx('swish'); e.act(); return; } return; }
      if (inside(bRetry, x, y)) { go(HappyBirds(levelIdx)); return; }
      if (inside(bMenu, x, y)) { go(HappyBirdsMenu()); return; }
      if (state === 'clearing') { skipCats = true; return; }
      for (const h of hogs) if (!h.hb.dead && Math.hypot(x - h.position.x, y - h.position.y) < h.hb.r + 22) {
        const tr = hbTrumpSay();   // only the real Trump clips Max picked (his own hog recordings were taken out, note 37)
        if (tr) hogSay = { txt: tr.txt, t: Math.max(1.8, tr.secs + 0.6), hog: h }; else hbTrumpLoad();
        return;
      }
      if (bird && bird.hbBird === 'roadrunner' && !dashed && flightT > 0.08) {
        dashed = true; const v = bird.velocity, sp = Math.hypot(v.x, v.y) || 1;
        M.Body.setVelocity(bird, { x: v.x / sp * 24, y: v.y / sp * 24 }); sfx('swish');
        pops.push({ x: bird.position.x, y: bird.position.y - 40, txt: 'ZOOM!', t: 0.7, s: 34 });
        for (let i = 0; i < 10; i++) fx.push({ x: bird.position.x, y: bird.position.y, vx: -v.x / sp * rand(2, 5) + rand(-1, 1), vy: -v.y / sp * rand(2, 5) + rand(-1, 1), r: rand(6, 12), t: 0, max: 0.5, kind: 'dust' });
      }
    },
  };
}
HappyBirds.tipped = {};

// a fresh random fort for "Keep slinging"
function hbRandomLevel() {
  const pieces = ['crates', 'shack', 'tower', 'barrels', 'stoneHut', 'stilts'];
  const slots = [[790], [1000], [1190]], chosen = slots.map(() => pick(pieces));
  const allBirds = ['sparrow', 'yellow', 'roadrunner', 'turkey'];
  return {
    name: 'A New Fort', birds: [pick(allBirds), pick(allBirds), pick(allBirds), pick(allBirds)],
    build: B => chosen.forEach((p, i) => {
      const x = slots[i][0];
      if (p === 'crates') B.crates(x, 1 + Math.floor(Math.random() * 2));
      else if (p === 'barrels') B.barrels(x, 1 + Math.floor(Math.random() * 2));
      else if (p === 'stoneHut') B.stoneHut(x, Math.random() < 0.3);
      else B[p](x);
    }),
  };
}

// ---------- the start screen and level picker ----------
function HappyBirdsMenu() {
  let t = 0; const sv = HappyBirdsSave(); const boxes = [];
  catsPreloadGame();
  const bBack = { x: 24, y: 610, w: 260, h: 84 };
  return {
    update(dt) { t += dt; hbMusicStart(); },
    draw() {
      hbBackdrop(t);
      ctx.fillStyle = 'rgba(26,15,8,0.25)'; ctx.fillRect(0, 0, W, H);
      if (INTRO_IMG.german_greet && INTRO_IMG.german_greet.complete && INTRO_IMG.german_greet.naturalWidth) inFrame(HB_GERMAN, 5 + Math.floor(t * 5) % 11, 150, G_MENU, 380);
      bigText('HAPPY BIRDS', W / 2 + 90, 90, 96, '#ffe14a');
      bigText("Germán's clay birds vs. the Hog Gang", W / 2 + 90, 165, 32, '#fff3d0');
      hbBird('sparrow', 1215, 95 + Math.sin(t * 3) * 8, 34, Math.sin(t * 3) * 0.2);
      hbHog(250, 120 + Math.sin(t * 2.4) * 4, 38, Math.sin(t * 1.3) * 0.1);
      boxes.length = 0;
      HB_LEVELS.forEach((L, i) => {
        const col = i % 3, row = Math.floor(i / 3), b = { x: 360 + col * 290, y: 230 + row * 175, w: 260, h: 150 };
        const open = i === 0 || (sv.stars[i - 1] || 0) > 0 || (sv.stars[i] || 0) > 0;
        ctx.fillStyle = open ? '#d9a25a' : '#6b5638'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(b.x, b.y, b.w, b.h, 14); ctx.fill(); ctx.stroke();
        bigText(String(i + 1), b.x + 40, b.y + 42, 46, open ? '#fff3d0' : '#a89878');
        ctx.font = `bold ${Math.round(24 * UI)}px Georgia, serif`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(open ? L.name : '🔒 locked', b.x + 76, b.y + 44, b.w - 86);
        for (let k = 0; k < 3; k++) { const sx = b.x + 70 + k * 60, sy = b.y + 105; ctx.fillStyle = k < (sv.stars[i] || 0) ? '#ffd23a' : 'rgba(60,40,20,0.35)'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 9 : 21; ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
        boxes.push({ b, open, i });
      });
      const eb = { x: 360 + 2 * 290, y: 230 + 175, w: 260, h: 150 }, eopen = (sv.stars[HB_LEVELS.length - 1] || 0) > 0;
      ctx.fillStyle = eopen ? '#e8c060' : '#6b5638'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(eb.x, eb.y, eb.w, eb.h, 14); ctx.fill(); ctx.stroke();
      ctx.font = `bold ${Math.round(26 * UI)}px Georgia, serif`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(eopen ? 'Keep slinging' : '🔒 Keep slinging', eb.x + eb.w / 2, eb.y + 55, eb.w - 20);
      ctx.font = `italic ${Math.round(20 * UI)}px Georgia, serif`; ctx.fillText(eopen ? 'endless new forts' + (sv.endless ? ' (' + sv.endless + ' flattened)' : '') : 'beat level 5 first', eb.x + eb.w / 2, eb.y + 100, eb.w - 20);
      boxes.push({ b: eb, open: eopen, i: HB_LEVELS.length });
      button(bBack, 'Back to town');
    },
    tap(x, y) {
      if (inside(bBack, x, y)) { sfx('swish'); hbToTown(); return; }
      for (const k of boxes) if (inside(k.b, x, y)) { if (k.open) { sfx('coin'); go(HappyBirds(k.i)); } else sfx('block'); return; }
    },
  };
}
const G_MENU = 690;
