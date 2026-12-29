// =====================================================================
//  THE SAVAGE BASTARD  -  LUNCH RUSH at Miss Janet's RB (Janet's game)
//  Customers line up at the counter. Tap food onto the tray, tap the
//  customer to serve. Feed the whole town before the Ruckus wrecks the place.
//  Motherly Intervention calms everybody at once. Now and then everything
//  stops so Janet can help an injured tumbleweed.
//  (All the words are in lines.js: LUNCH_NAME, LUNCH_LINES)
// =====================================================================

// ---------- settings (easy to tweak) ----------
const LR = {
  goal: 20,                 // customers to feed = "the whole town"
  slots: [400, 620, 840, 1060],
  counterY: 430,
  feetY: 720, h: 540,       // customers' size (their legs hide behind the counter)
  janetX: 150,
  heartNeed: 4,             // happy customers needed to fill Motherly Intervention
  tumbleAt: [5, 13],        // the tumbleweed limps in after this many are fed
};
// the menu. img = picture in lunch/ (from Max's menu photo); at = how many folks must be fed before it's on the menu
const LR_FOODS = [
  { id: 'rb',      name: 'Roast Beef',        img: 'rb',      at: 0 },
  { id: 'bc',      name: "Beef 'n Cheddar",   img: 'bc',      at: 0 },
  { id: 'fries',   name: 'Curly Fries',       img: 'curly',   at: 0 },
  { id: 'shake',   name: 'Vanilla Shake',     img: 'shake',   at: 0 },
  { id: 'brisket', name: 'Brisket',           img: 'brisket', at: 6 },
  { id: 'mozz',    name: 'Mozzarella Sticks', img: 'mozz',    at: 6 },
  { id: 'chicken', name: 'Crispy Chicken',    img: 'chicken', at: 12 },
  { id: 'cookie',  name: 'Cookie',            img: 'cookie',  at: 12 },
];
const LR_IMG = {};
for (const f of LR_FOODS) { const im = new Image(); im.src = 'lunch/' + f.img + '.webp?v=1'; LR_IMG[f.id] = im; }
// the customers: townsfolk from the opening (Max's sprite sheets in intro/crowd/). ax = where the person is across their frame
const LR_TOWNSFOLK = {
  paperboy:   { name: 'the paperboy',   ax: 0.45 },
  tonic:      { name: 'the tonic man',  ax: 0.45 },
  undertaker: { name: 'the undertaker', ax: 0.47 },
  lady:       { name: 'the lady',       ax: 0.5 },
  farmer:     { name: 'the farmer',     ax: 0.27 },
  prospector: { name: 'the prospector', ax: 0.84 },
};
if (typeof TOWN_VOICES !== 'undefined') Object.assign(TOWN_VOICES, {
  paperboy: { snd: 'aah', pitch: 1.6, speed: 11, wobble: 0.25 }, tonic: { snd: 'aah', pitch: 0.95, speed: 10, wobble: 0.3 },
  undertaker: { snd: 'ooh', pitch: 0.5, speed: 4, wobble: 0.03, gruff: 1 }, lady: { snd: 'ooh', pitch: 1.4, speed: 8, wobble: 0.15 },
  farmer: { snd: 'aah', pitch: 0.7, speed: 6, wobble: 0.1, gruff: 1 }, donald: { snd: 'aah', pitch: 0.58, speed: 6, wobble: 0.06, gruff: 1 }, prospector: { snd: 'aah', pitch: 0.8, speed: 7, wobble: 0.3, gruff: 1 },
});
function lrSay(who, text) { try { townBabble(who, text); } catch (e) {} }
// one townsperson, feet at (x, feet), h tall; their art faces right, so flip = facing left
function lrPerson(key, f, x, feet, h, flip) {
  const img = CROWD_IMG[key], a = CROWD_ART[key], P = LR_TOWNSFOLK[key]; if (!img || !img.complete || !img.naturalWidth) return;
  const cw = img.naturalWidth / a.n, ch = img.naturalHeight, k = h / ch, i = ((Math.floor(f) % a.n) + a.n) % a.n;
  ctx.save(); ctx.translate(x, feet); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, i * cw, 0, cw, ch, -cw * k * P.ax, -h, cw * k, h); ctx.restore();
}

function LunchSave() { if (!save.lunch) save.lunch = { best: 0, plays: 0 }; return save.lunch; }
function lunchResult(score, maxRuckus, angry) {
  const sv = LunchSave(); sv.plays++;
  const newBest = score > (sv.best || 0);
  if (newBest) { sv.best = score; sv.bestAngry = angry; }
  save.lunchDone = true;
  const m = angry === 0 ? 3 : maxRuckus < 50 ? 2 : 1;
  medalAward('lunch', m);
  return { m, newBest };
}

// ---------- drawing the food ----------
function lrFood(id, x, y, s = 1, o = {}) {
  const im = LR_IMG[id];
  if (im && im.complete && im.naturalWidth) {
    const w = 96 * s, h = w * im.naturalHeight / im.naturalWidth, hh = Math.min(h, 100 * s), ww = hh * im.naturalWidth / im.naturalHeight;
    ctx.drawImage(im, x - ww / 2, y - hh / 2, ww, hh);
    if (o.vegan) { ctx.save(); ctx.translate(x, y - hh / 2); ctx.scale(s, s); ctx.fillStyle = '#5cb848'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 4); ctx.quadraticCurveTo(22, -22, 34, -6); ctx.quadraticCurveTo(18, 10, 0, 4); ctx.fill(); ctx.stroke(); ctx.restore(); }
    return;
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  if (id === 'rb' || id === 'bc') {
    // bottom bun
    ctx.fillStyle = '#d9913a'; rrect(-34, 10, 68, 16, 7); ctx.fill(); ctx.stroke();
    // roast beef, piled high
    ctx.fillStyle = '#c45a5a';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 4 - i * 6, 38 - i * 2, 7, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    if (id === 'bc') {   // cheddar sauce dripping
      ctx.fillStyle = '#f2a81d'; ctx.beginPath(); ctx.moveTo(-36, -12);
      for (let k = 0; k <= 8; k++) ctx.lineTo(-36 + k * 9, -12 + (k % 2 ? 12 : 3)); ctx.lineTo(36, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // top bun with seeds
    ctx.fillStyle = '#e8a64a'; ctx.beginPath(); ctx.moveTo(-36, -14); ctx.bezierCurveTo(-34, -44, 34, -44, 36, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3d0'; for (const [sx, sy] of [[-14, -28], [4, -33], [18, -24], [-2, -22]]) { ctx.beginPath(); ctx.ellipse(sx, sy, 3, 1.6, 0.4, 0, 7); ctx.fill(); }
    if (o.vegan) {   // a little leaf on top
      ctx.fillStyle = '#5cb848'; ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(22, -62, 34, -46); ctx.quadraticCurveTo(18, -30, 0, -36); ctx.fill(); ctx.stroke();
    }
  } else if (id === 'fries') {
    ctx.strokeStyle = '#e0a020'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); for (let a = 0; a < 9; a += 0.3) ctx.lineTo(i * 10 + Math.sin(a * 2.2) * 6, -8 - a * 4); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineCap = 'butt';
    ctx.fillStyle = '#c8202a'; ctx.beginPath(); ctx.moveTo(-28, -14); ctx.lineTo(28, -14); ctx.lineTo(20, 28); ctx.lineTo(-20, 28); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3d0'; ctx.font = 'bold 14px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('RB', 0, 7);
  } else if (id === 'shake') {
    ctx.strokeStyle = '#c8202a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(6, -30); ctx.lineTo(16, -52); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.fillStyle = '#fff3e0'; ctx.beginPath(); ctx.arc(-8, -30, 12, 0, 7); ctx.arc(8, -30, 12, 0, 7); ctx.arc(0, -40, 12, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.moveTo(-22, -24); ctx.lineTo(22, -24); ctx.lineTo(15, 28); ctx.lineTo(-15, 28); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c8202a'; ctx.beginPath(); ctx.arc(0, -52, 6, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3d0'; ctx.fillRect(-18, -4, 36, 9);
  }
  ctx.restore();
}

// a tumbleweed with a face. hurt = thorns still in (0..3); band = bandaged
// Max's tumbleweed art: 3 cells (0 crying with 3 thorns, 1 wincing with 1 thorn, 2 bandaged and happy); ball centre at 57% down.
const LR_ROOM = new Image(); LR_ROOM.src = 'lunch/room.webp?v=1';   // Max's painted dining room (drawn below the top bar)
const LR_TUMBLE = new Image(); LR_TUMBLE.src = 'lunch/tumbleweed.webp?v=1';
function lrTumbleweed(x, y, r, rot, hurt, band, t) {
  if (LR_TUMBLE.complete && LR_TUMBLE.naturalWidth) {
    const cw = LR_TUMBLE.naturalWidth / 3, ch = LR_TUMBLE.naturalHeight, h = r * 2.4, w = h * cw / ch, f = band ? 2 : hurt >= 3 ? 0 : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(LR_TUMBLE, f * cw, 0, cw, ch, -w / 2, -h * 0.57, w, h); ctx.restore();
    return;
  }
  ctx.save(); ctx.translate(x, y);
  ctx.save(); ctx.rotate(rot);
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) { const a = i * 2.4; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.25, Math.sin(a) * r * 0.25, r * (0.55 + (i % 4) * 0.12), a, a + 2.2); ctx.stroke(); }
  ctx.strokeStyle = '#b89058'; ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) { const a = i * 1.7 + 1; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.2, r * (0.4 + (i % 3) * 0.15), a, a + 1.8); ctx.stroke(); }
  ctx.restore();
  // thorns (big cactus spines stuck in it)
  const TH = [[-0.85, -0.45], [0.8, -0.3], [0.2, 0.9]];
  for (let i = 0; i < hurt; i++) {
    const [tx, ty] = TH[i]; ctx.save(); ctx.translate(tx * r, ty * r); ctx.rotate(Math.atan2(ty, tx));
    ctx.fillStyle = '#f2e6b0'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-6, -5); ctx.lineTo(34, 0); ctx.lineTo(-6, 5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  if (band) {
    ctx.save(); ctx.rotate(-0.5); ctx.fillStyle = '#f5d8b0'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rrect(-r * 0.75, -r * 0.62, r * 0.9, r * 0.28, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d9b088'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(-r * 0.4 + k * 9, -r * 0.48, 2, 0, 7); ctx.fill(); } ctx.restore();
  }
  // face
  ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * r * 0.22, -r * 0.08, r * 0.16, r * 0.2, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * r * 0.2, -r * 0.02, r * 0.08, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#fff'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * r * 0.17, -r * 0.06, r * 0.03, 0, 7); ctx.fill(); }
  ctx.lineWidth = 3.5; ctx.beginPath();
  if (hurt) { ctx.arc(0, r * 0.32, r * 0.14, Math.PI * 1.15, Math.PI * 1.85); }   // wobbly frown
  else ctx.arc(0, r * 0.14, r * 0.16, 0.2, Math.PI - 0.2);
  ctx.stroke();
  if (hurt) {   // a tear
    ctx.fillStyle = '#7ac0f0'; const ty = (t * 40) % 40; ctx.beginPath(); ctx.ellipse(r * 0.3, r * 0.1 + ty, 5, 8, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function lrHeart(x, y, s, fill = '#e8436a') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = fill; ctx.strokeStyle = INK; ctx.lineWidth = 3 / s;
  ctx.beginPath(); ctx.moveTo(0, 14); ctx.bezierCurveTo(-26, -4, -14, -26, 0, -12); ctx.bezierCurveTo(14, -26, 26, -4, 0, 14); ctx.fill(); ctx.stroke(); ctx.restore();
}

// ---------- the restaurant ----------
function lrRoom(t, ruck, shake) {
  ctx.save(); if (shake) ctx.translate(rand(-shake, shake), rand(-shake, shake));
  // back wall: planks
  for (let i = 0; i < 18; i++) { ctx.fillStyle = i % 2 ? '#9a6434' : '#8a5a2b'; ctx.fillRect(i * 74 - 20, 0, 74, LR.counterY + 10); }
  ctx.strokeStyle = 'rgba(40,20,5,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.moveTo(i * 74 - 20, 0); ctx.lineTo(i * 74 - 20, LR.counterY); ctx.stroke(); }
  // window onto Main Street
  const wx = 300, wy = 70, ww = 420, wh = 230;
  ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  ctx.translate(wx, wy); ctx.scale(ww / W * 1.6, wh / H * 1.6); ctx.translate(-W * 0.25, -H * 0.3); townBackground(1500, 0); ctx.restore();
  ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 12; ctx.strokeRect(wx, wy, ww, wh);
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
  // menu board
  const mx = 760, my = 64, mw = 340, mh = 250, tilt = ruck > 0.55 ? (ruck - 0.55) * 0.25 : 0;
  ctx.save(); ctx.translate(mx + mw / 2, my); ctx.rotate(tilt);
  ctx.fillStyle = '#2a2a24'; ctx.strokeStyle = '#6b4220'; ctx.lineWidth = 12; rrect(-mw / 2, 0, mw, mh, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f5eccf'; ctx.font = '30px ' + IN_RYE; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MENU', 0, 28);
  LR_FOODS.forEach((f, i) => { const cx = -mw / 2 + 36 + (i % 2) * 168, cy = 76 + Math.floor(i / 2) * 47, on = (lrRoom.fed || 0) >= f.at;
    ctx.globalAlpha = on ? 1 : 0.3; lrFood(f.id, cx, cy, 0.42); ctx.fillStyle = '#f5eccf'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'left'; ctx.fillText(f.name, cx + 26, cy, 128); ctx.globalAlpha = 1; });
  ctx.restore();
  // cracks as the Ruckus grows
  if (ruck > 0.3) { ctx.strokeStyle = 'rgba(30,15,5,0.8)'; ctx.lineWidth = 3; const cr = [[90, 60], [1230, 120], [740, 340], [180, 330]];
    cr.slice(0, Math.ceil((ruck - 0.3) / 0.7 * 4)).forEach(([cx, cy], k) => { ctx.beginPath(); ctx.moveTo(cx, cy); for (let j = 1; j < 6; j++) ctx.lineTo(cx + j * 14 * (k % 2 ? -1 : 1), cy + j * 12 + (j % 2) * 10); ctx.stroke(); }); }
  ctx.restore();
}
// swinging saloon doors at the back right, where customers come and go. swing = how far they're pushed open (0..1)
const LR_DOOR = { x: 1195, top: 150, w: 150, h: 230 };
function lrDoor(swing, t) {
  const d = LR_DOOR;
  ctx.fillStyle = '#3a2410'; ctx.fillRect(d.x - d.w / 2, d.top, d.w, d.h + 60);
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(d.x - d.w / 2, d.top, d.w, d.h + 60);
  const wob = Math.sin(t * 14) * swing * 0.25;
  for (const sd of [-1, 1]) {
    const k = 1 - swing * 0.85 + Math.abs(wob) * 0.1, w = d.w / 2 * k;
    const x0 = sd < 0 ? d.x - d.w / 2 : d.x + d.w / 2;
    ctx.fillStyle = '#b07a3e'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x0, d.top + 70); ctx.lineTo(x0 - sd * w, d.top + 80); ctx.lineTo(x0 - sd * w, d.top + 190); ctx.lineTo(x0, d.top + 200); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(40,20,5,0.5)'; ctx.lineWidth = 2; for (let q = 1; q < 4; q++) { const xx = x0 - sd * w * q / 4; ctx.beginPath(); ctx.moveTo(xx, d.top + 78); ctx.lineTo(xx, d.top + 192); ctx.stroke(); }
  }
}
function lrSign(x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#c8202a'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(-140, -24, 280, 48, 12); ctx.fill(); ctx.stroke();
  ctx.font = '26px ' + IN_RYE; const sw = Math.min(1, 250 / ctx.measureText(LUNCH_NAME).width); ctx.scale(sw, 1);
  inText(LUNCH_NAME, 0, 2, 26, '#fff3d0', IN_RYE, 6);
  ctx.restore();
}
function lrCounter(shake) {
  ctx.save(); if (shake) ctx.translate(rand(-shake, shake) * 0.5, 0);
  const y = LR.counterY;
  ctx.fillStyle = '#b07a3e'; ctx.fillRect(-20, y, W + 40, 34); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-20, y, W + 40, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(0, y + 4, W, 6);
  ctx.fillStyle = '#5a3a1a'; ctx.fillRect(0, y + 34, W, H - y - 34);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 10; i++) ctx.fillRect(i * 140, y + 34, 4, H);
  ctx.restore();
}

// ---------- the game ----------
function lrCustomers() {
  // the town: everybody comes in a few times, with the two gag customers in the middle
  const keys = Object.keys(LR_TOWNSFOLK), list = [];
  while (list.length < LR.goal - 2) list.push({ kind: 'town', who: keys[list.length % keys.length] });
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  list.splice(7, 0, { kind: 'fussy', who: 'undertaker' });
  list.splice(12, 0, { kind: 'vegan', who: 'lady' });
  return list;
}

// ---------- the dining room (Diner-style): tables, a waiting line, Donald's kitchen window ----------
const LD = {
  tables: [[470, 462], [800, 462], [470, 640], [800, 640]],
  line: [[105, 380], [105, 470], [105, 560], [105, 650]],
  win: { x: 470, y: 100, w: 420, h: 116 },      // the kitchen window
  pass: [530, 610, 750, 830],                    // spots on the pass shelf for finished plates
  passY: 224, janetH: 200, sitH: 158, lineH: 150,
};
function ldTableSpot(i) { const [x, y] = LD.tables[i]; return { x: x + 125, y: y + 45 }; }
// Seated townsfolk from Max's art: lunch/seat-<who>.webp, 3 cells (0 menu/waiting, 1 eating, 2 angry), waist at the bottom.
const LD_SEAT = {};
const LD_SEAT_SIZE = { undertaker: 1.15, prospector: 1.2 };   // tall hat; the prospector shares his picture with his donkey
for (const who of ['paperboy', 'tonic', 'undertaker', 'lady', 'farmer', 'prospector']) { const im = new Image(); im.src = 'lunch/seat-' + who + '.webp?v=1'; LD_SEAT[who] = im; }
// Real frames from videos, lined up with the pictures above: lunch/eat-<who>.webp and lunch/mad-<who>.webp, [frames, columns, seconds a round].
// Each cell is the old cell plus 12% room left, right and above.
const LD_MOVE = {
  1: { farmer: [24, 6, 3], lady: [24, 6, 3], paperboy: [24, 6, 3], tonic: [24, 6, 3.08], undertaker: [24, 6, 2.75], prospector: [24, 6, 2.75] },
  2: { farmer: [24, 6, 1.92], lady: [24, 6, 1.83], paperboy: [24, 6, 1.83], tonic: [24, 6, 1.92], undertaker: [24, 6, 1.25], prospector: [24, 6, 1.17] },
};
const LD_MOVE_IMG = {};
for (const [f, name] of [[1, 'eat'], [2, 'mad']]) for (const who in LD_MOVE[f]) { const im = new Image(); im.src = `lunch/${name}-${who}.webp?v=1`; LD_MOVE_IMG[f + who] = im; }
const ldMoves = (who, f) => { const im = LD_MOVE_IMG[f + who]; return !!(im && im.complete && im.naturalWidth); };
// t = seconds since it started
function seatFrame(im, [n, cols, secs], t, x, waistY, w, h) {
  const i = Math.floor(t / secs * n) % n, cw = im.naturalWidth / cols, ch = im.naturalHeight / Math.ceil(n / cols), dw = w * 1.24, dh = h * 1.12;
  const e = 2 * dh / ch;   // skip the cell's top 2 pixels, or the waistline of the row above shows as a thin line
  ctx.drawImage(im, i % cols * cw, Math.floor(i / cols) * ch + 2, cw, ch - 2, x - dw / 2, waistY - dh + e, dw, dh - e);
}
function ldSeated(who, f, x, waistY, h, t = 0) {
  const im = LD_SEAT[who]; if (!im || !im.complete || !im.naturalWidth) return false;
  h *= LD_SEAT_SIZE[who] || 1;
  const cw = im.naturalWidth / 3, ch = im.naturalHeight, w = h * cw / ch;
  if (ldMoves(who, f)) seatFrame(LD_MOVE_IMG[f + who], LD_MOVE[f][who], t, x, waistY, w, h);
  else ctx.drawImage(im, f * cw, 0, cw, ch, x - w / 2, waistY - h, w, h);
  return true;
}
// Janet walking with a plate: one step that repeats, 24 frames from a video that starts on Max's art (faces right)
const LD_JPLATE = ['janet_plate', 24, 0.482, 0.981, 8];
INTRO_IMG.janet_plate = new Image(); INTRO_IMG.janet_plate.src = 'intro/janet_plate.webp?v=1';
// Janet ringing the bell, 31 frames at 24 a second. She blinks in frames 13 to 22, so two rounds out of three skip those.
const LD_JRING = ['janet_ring', 31, 0.592, 0.990, 8];
INTRO_IMG.janet_ring = new Image(); INTRO_IMG.janet_ring.src = 'intro/janet_ring.webp?v=1';
function ldRing(secs, x, feetY, h) {
  if (!INTRO_IMG.janet_ring.naturalWidth) return false;
  let i = Math.floor(secs * 24) % 73;
  if (i < 42) { i %= 21; if (i > 12) i += 10; } else i -= 42;
  inFrame(LD_JRING, i, x, feetY, h); return true;
}
// Janet's 6 poses from Max's art (cells 318x478, feet at the bottom middle):
// 0 smiling, 1 notepad, 2 ringing the bell, 3 "Git!" pointing, 4 arms wide (motherly), 5 kneeling with a bandage.
const LD_JPOSE = { img: new Image(), cw: 318, ch: 478 };
LD_JPOSE.img.src = 'lunch/janet-poses.webp?v=1';
// Janet walking with empty hands: one step that repeats, 24 frames from a video (the 4-frame janet_walk stays as a fallback)
const LD_JSTROLL = ['janet_stroll', 24, 0.493, 0.977, 8];
INTRO_IMG.janet_stroll = new Image(); INTRO_IMG.janet_stroll.src = 'intro/janet_stroll.webp?v=1';
function ldJanetPose(f, x, feetY, flip) {
  const P = LD_JPOSE, h = LD.janetH * 1.1, w = h * P.cw / P.ch;
  ctx.save(); ctx.translate(x, feetY); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(P.img, f * P.cw, 0, P.cw, P.ch, -w / 2, -h, w, h); ctx.restore();
}
// Donald's 4 poses from Max's art: 0 flipping a patty, 1 "Order up!", 2 wiping his brow, 3 thumbs up.
// Cells are 360x600; HX = his head's centre in each cell, cap top is at about y 51.
const LD_DON = { img: new Image(), cw: 360, ch: 600, hx: [114, 164, 180, 193] };
LD_DON.img.src = 'lunch/donald.webp?v=1';
// Real frames for three of them (flipping, sweating, thumbs up), 24 each, from a video: [first row, seconds a round]. Cells are the old
// ones plus 22 on the right and 54.5 above, at half size. "Order up!" stays the drawing: he only shouts it for a moment.
const LD_DONM = { img: new Image(), cw: 191, ch: 327, 0: [0, 0.96], 2: [2, 1.46], 3: [4, 1.46] };
LD_DONM.img.src = 'lunch/donald-moves.webp?v=1';
function ldDonald(x, y, t, cooking, shout, busy) {
  const D = LD_DON;
  if (D.img.complete && D.img.naturalWidth) {
    const f = shout ? 1 : cooking ? (busy ? 2 : 0) : 3;
    const M = LD_DONM, m = M[f];
    if (m && M.img.complete && M.img.naturalWidth) {
      const s = 0.34, i = Math.floor(t / m[1] * 24) % 24;
      ctx.drawImage(M.img, i % 12 * M.cw, (m[0] + Math.floor(i / 12)) * M.ch, M.cw, M.ch, x - D.hx[f] * s, y - 115 - 54.5 * s, M.cw * 2 * s, M.ch * 2 * s);
      return;
    }
    const s = 0.34, bob = cooking ? Math.abs(Math.sin(t * 8)) * -4 : Math.sin(t * 2) * 1.5;
    ctx.drawImage(D.img, f * D.cw, 0, D.cw, D.ch, x - D.hx[f] * s, y - 115 + bob, D.cw * s, D.ch * s);
    return;
  }
  // Donald, Janet's husband, the cook. All in black. (drawn stand-in while the picture loads)
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  const bob = cooking ? Math.sin(t * 10) * 3 : Math.sin(t * 2) * 1.5;
  ctx.translate(0, bob);
  ctx.fillStyle = '#1e1e22'; ctx.beginPath(); ctx.moveTo(-62, 120); ctx.lineTo(-54, 10); ctx.quadraticCurveTo(0, -12, 54, 10); ctx.lineTo(62, 120); ctx.closePath(); ctx.fill(); ctx.stroke();   // black shirt
  ctx.fillStyle = '#2c2c32'; ctx.fillRect(-34, 30, 68, 90); ctx.strokeRect(-34, 30, 68, 90);   // black apron
  ctx.strokeStyle = '#55555f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-34, 30); ctx.lineTo(-20, 6); ctx.moveTo(34, 30); ctx.lineTo(20, 6); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.fillStyle = '#e8b48a'; ctx.beginPath(); ctx.ellipse(0, -36, 36, 42, 0, 0, 7); ctx.fill(); ctx.stroke();   // head
  ctx.beginPath(); ctx.ellipse(-2, -26, 9, 8, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-13, -44, 4, 0, 7); ctx.arc(13, -44, 4, 0, 7); ctx.fill();
  ctx.beginPath(); if (shout) ctx.ellipse(0, -10, 9, 7, 0, 0, 7); else ctx.arc(0, -16, 9, 0.2, Math.PI - 0.2); shout ? ctx.fill() : ctx.stroke();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(0, -72, 34, 12, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-34, -74, 68, 8);   // black cap
  ctx.beginPath(); ctx.ellipse(18, -68, 30, 6, 0, 0, 7); ctx.fill();
  // spatula arm
  const a = cooking ? -0.6 + Math.sin(t * 10) * 0.5 : -0.2;
  ctx.save(); ctx.translate(48, 30); ctx.rotate(a); ctx.fillStyle = '#1e1e22'; ctx.fillRect(0, -9, 56, 18); ctx.strokeRect(0, -9, 56, 18);
  ctx.fillStyle = '#e8b48a'; ctx.beginPath(); ctx.arc(60, 0, 11, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9aa3ad'; ctx.fillRect(66, -3, 34, 6); ctx.fillRect(96, -14, 22, 28); ctx.strokeRect(96, -14, 22, 28); ctx.restore();
  ctx.restore();
}
function lrDiner(t, ruck, shake, cookK, donaldShout, donaldBusy) {
  ctx.save(); if (shake) ctx.translate(rand(-shake, shake), rand(-shake, shake));
  const room = LR_ROOM.complete && LR_ROOM.naturalWidth;
  if (room) ctx.drawImage(LR_ROOM, 0, 72, W, H - 72);   // Max's painted dining room
  else {
  // floor
  for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#b8854a' : '#a9773f'; ctx.fillRect(0, 230 + i * 42, W, 42); }
  ctx.strokeStyle = 'rgba(60,30,10,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) for (let k = 0; k < 6; k++) { const x = ((k * 260 + i * 130) % 1400) - 60; ctx.beginPath(); ctx.moveTo(x, 230 + i * 42); ctx.lineTo(x, 272 + i * 42); ctx.stroke(); }
  // back wall
  for (let i = 0; i < 18; i++) { ctx.fillStyle = i % 2 ? '#9a6434' : '#8a5a2b'; ctx.fillRect(i * 74 - 20, 70, 74, 160); }
  ctx.fillStyle = '#5a3a1a'; ctx.fillRect(0, 224, W, 10);
  }
  // kitchen through the window
  const w = LD.win;
  if (!room) {
  ctx.fillStyle = '#3a3a3e'; ctx.fillRect(w.x, w.y, w.w, w.h);
  ctx.fillStyle = '#55555c'; ctx.fillRect(w.x, w.y + 60, w.w, 40);   // stove
  for (const sx of [w.x + 60, w.x + 150]) { ctx.fillStyle = '#222'; ctx.beginPath(); ctx.ellipse(sx, w.y + 66, 34, 9, 0, 0, 7); ctx.fill(); }
  }
  if (cookK > 0) for (let i = 0; i < 4; i++) { const ph = (t * 0.8 + i / 4) % 1; ctx.fillStyle = `rgba(255,255,255,${0.45 * (1 - ph)})`; ctx.beginPath(); ctx.arc(w.x + 60 + Math.sin(t * 3 + i) * 10, w.y + 55 - ph * 60, 10 + ph * 14, 0, 7); ctx.fill(); }
  ctx.save(); ctx.beginPath(); if (room) ctx.rect(482, 110, 393, 104); else ctx.rect(w.x, w.y, w.w, w.h); ctx.clip(); ldDonald(w.x + w.w / 2 + 90, w.y + 98, t, cookK > 0, donaldShout, donaldBusy); ctx.restore();
  if (!room) {
  ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 12; ctx.strokeRect(w.x, w.y, w.w, w.h);
  // the pass shelf
  ctx.fillStyle = '#c9c0b0'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(w.x - 30, w.y + w.h, w.w + 60, 22); ctx.strokeRect(w.x - 30, w.y + w.h, w.w + 60, 22);
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  // order bell on the shelf
  ctx.fillStyle = '#e8c040'; ctx.beginPath(); ctx.arc(w.x + w.w / 2, w.y + w.h, 14, Math.PI, 0); ctx.fill(); ctx.stroke();
  // menu board on the right
  const mx = 930, my = 86, mw = 320, mh = 140;
  ctx.fillStyle = '#2a2a24'; ctx.strokeStyle = '#6b4220'; ctx.lineWidth = 9; rrect(mx, my, mw, mh, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f5eccf'; ctx.font = '20px ' + IN_RYE; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MENU', mx + mw / 2, my + 16);
  LR_FOODS.forEach((f, i) => { const cx = mx + 26 + (i % 2) * 155, cy = my + 40 + Math.floor(i / 2) * 27, on = (lrDiner.fed || 0) >= f.at;
    ctx.globalAlpha = on ? 1 : 0.3; lrFood(f.id, cx, cy, 0.24); ctx.fillStyle = '#f5eccf'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'left'; ctx.fillText(f.name, cx + 18, cy, 124); ctx.globalAlpha = 1; });
  if (!room) {
  // the door on the left
  ctx.fillStyle = '#3a2410'; ctx.fillRect(30, 86, 150, 144); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(30, 86, 150, 144);
  ctx.fillStyle = '#b07a3e'; for (const [x0, x1] of [[34, 104], [106, 176]]) { ctx.fillRect(x0, 130, x1 - x0, 80); ctx.strokeRect(x0, 130, x1 - x0, 80); }
  }
  lrSign(680, 90);
  // cracks as the Ruckus grows
  if (ruck > 0.3) { ctx.strokeStyle = 'rgba(30,15,5,0.8)'; ctx.lineWidth = 3; const cr = [[250, 90], [1210, 240], [700, 300], [300, 200]];
    cr.slice(0, Math.ceil((ruck - 0.3) / 0.7 * 4)).forEach(([cx, cy], k) => { ctx.beginPath(); ctx.moveTo(cx, cy); for (let j = 1; j < 6; j++) ctx.lineTo(cx + j * 14 * (k % 2 ? -1 : 1), cy + j * 12 + (j % 2) * 10); ctx.stroke(); }); }
  ctx.restore();
}
// Painted table (cloth, then the foot) and chair in one picture; the drawn ones stand in while it loads
const LD_FURN = new Image(); LD_FURN.src = 'lunch/furniture.webp?v=1';
function ldTable(x, y, dirty) {
  ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 66, 90, 18, 0, 0, 7); ctx.fill();
  if (LD_FURN.naturalWidth) { ctx.drawImage(LD_FURN, 0, 225, 400, 115, x - 100, y + 20, 200, 58); ctx.drawImage(LD_FURN, 0, 0, 400, 146, x - 100, y - 38, 200, 90); return; }
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillStyle = '#6b4220';
  ctx.fillRect(x - 8, y + 10, 16, 52); ctx.strokeRect(x - 8, y + 10, 16, 52);
  ctx.fillStyle = '#c8202a'; ctx.beginPath(); ctx.ellipse(x, y, 92, 40, 0, 0, 7); ctx.fill(); ctx.stroke();   // red-and-white cloth
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, 92, 40, 0, 0, 7); ctx.clip(); ctx.fillStyle = '#f5eccf';
  for (let i = -6; i <= 6; i++) for (let k = -3; k <= 3; k++) if ((i + k) % 2 === 0) ctx.fillRect(x + i * 16, y + k * 14, 16, 14);
  ctx.restore(); ctx.beginPath(); ctx.ellipse(x, y, 92, 40, 0, 0, 7); ctx.stroke();
}
function ldChair(x, y) {
  if (LD_FURN.naturalWidth) { ctx.drawImage(LD_FURN, 408, 0, 210, 422, x - 49, y - 128, 98, 197); return; }
  ctx.fillStyle = '#7a4a22'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(x - 40, y - 120, 80, 100, 10); ctx.fill(); ctx.stroke(); }
function ldPatience(x, y, p) {   // five little hearts over a customer's head
  for (let i = 0; i < 5; i++) { const f = clamp(p * 5 - i, 0, 1); lrHeart(x - 48 + i * 24, y, 0.5, 'rgba(255,255,255,0.35)'); if (f > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x - 60 + i * 24, y - 14, 24 * f, 30); ctx.clip(); lrHeart(x - 48 + i * 24, y, 0.5, p < 0.3 ? '#ff4d2e' : '#e8436a'); ctx.restore(); } }
}
function ldTicket(x, y, n, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.08);
  ctx.fillStyle = '#fffbe8'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-16, -20, 32, 40); ctx.strokeRect(-16, -20, 32, 40);
  ctx.fillStyle = INK; ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), 0, 2);
  ctx.restore();
}

function LunchRush() {
  let t = 0, state = 'intro', endT = 0, introT = 0;
  const sv = LunchSave(), teach = !sv.tut2;
  const queue = lrCustomers();
  if (teach) queue.unshift({ kind: 'town', who: 'farmer', tut: true });
  const goal = LR.goal + (teach ? 1 : 0);
  const line = [], tables = LD.tables.map(() => null), pass = LD.pass.map(() => null);
  // Janet's dog tags along behind her (art and barks in pets.js)
  const dogPet = typeof PETS !== 'undefined' && PETS.find(p => p.key === 'janetdog');
  const dog = { x: 600, y: 340, anim: 'idle', f: 0, face: 1, next: rand(6, 12) };
  const janet = { x: 680, y: 330, tx: 680, ty: 330, acts: [], busy: 0, tickets: [], carry: [], face: 1, gag: -1, pose: 0, poseT: 0 };
  const donald = { queue: [], cur: null, k: 0, shout: 0 };
  let fed = 0, score = 0, ruck = 0, maxRuck = 0, angryCount = 0, heart = 0, spawnT = 0.5, shake = 0, newest = null;
  let janetSay = null, janetT = 0, donaldSay = null, donaldT = 0, tumble = null, result = null, picked = null, drag = null, dropped = false;
  let tutDone = 0, heartHint = teach ? 0 : -1;
  const pops = [], floats = [], later = [];
  const bRetry = { x: W - 168, y: 8, w: 70, h: 56 }, bMenu = { x: W - 88, y: 8, w: 70, h: 56 };
  const bHeart = { x: 1040, y: 600, w: 228, h: 110 };
  let endButtons = [];
  const progress = () => fed / LR.goal;
  function janetLine(text, gag) { janetSay = text; janetT = 2.8; if (gag) janet.gag = 0; lrSay('janet', text); }
  function janetPose(f, secs) { janet.pose = f; janet.poseT = secs; }
  function donaldLine(text) { donaldSay = text; donaldT = 2; lrSay('donald', text); }
  function pop(x, y, txt, s = 32, col) { pops.push({ x, y, txt, s, t: 1.2, col }); }
  function setLater(s, fn) { later.push({ s, fn }); }
  function bump(c, k) { c.p = Math.min(1, c.p + k); if (c.p >= 0.3) c.hangry = false; }
  function makeOrder(c) {
    if (c.tut || c.kind === 'vegan' || c.kind === 'fussy') return ['rb'];
    const p = progress(), n = p < 0.3 ? 1 : 1 + (Math.random() < 0.5 ? 1 : 0), menu = LR_FOODS.filter(f => fed >= f.at), o = [];
    for (let i = 0; i < n; i++) o.push(i === 0 && newest && Math.random() < 0.5 ? newest : pick(menu).id); return o;
  }
  function spawn() {
    if (line.length >= LD.line.length || !queue.length) return;
    const here = line.concat(tables.filter(Boolean)).map(c => c.who), qi = Math.max(0, queue.findIndex(c => !here.includes(c.who)));
    const c = queue.splice(qi, 1)[0];
    Object.assign(c, { state: 'line', p: 1, x: 105, y: 240, order: makeOrder(c), say: null, sayT: 0, hangry: false, bob: Math.random() * 6, t: 0 });
    line.push(c); say(c, orderLine(c));
  }
  function say(c, text) { c.say = text; c.sayT = 2.4; lrSay(c.who, text); }
  function orderLine(c) { if (c.tut) return LUNCH_LINES.tutOrder; const L = c.kind === 'fussy' || c.kind === 'vegan' ? LUNCH_LINES.order[c.kind] : LUNCH_LINES.order[c.who] || LUNCH_LINES.happy; return c.returning ? pick(LUNCH_LINES.back) : pick(L); }
  // seat a customer from the line at a free table (no walk for Janet)
  function seat(c, ti) {
    if (!c || tables[ti] || state !== 'play') return false;
    const i = line.indexOf(c); if (i < 0) return false;
    line.splice(i, 1); tables[ti] = c; c.table = ti; c.state = 'walk'; c.t = 0; c.fx = c.x; c.fy = c.y; bump(c, 0.15); score += 10; sfx('swish');
    return true;
  }
  function act(kind, ref) {
    if (janet.acts.length >= 6) { pop(janet.x, janet.y - 230, 'Hold your horses!', 24, '#fff3d0'); return; }
    janet.acts.push({ kind, ref }); sfx('swish');
  }
  function spotFor(a) {
    if (a.kind === 'kitchen') return { x: 680, y: 325 };
    if (a.kind === 'pickup') return { x: LD.pass[a.ref], y: 325 };
    return ldTableSpot(a.ref);
  }
  function perform(a) {
    const c = a.kind === 'kitchen' || a.kind === 'pickup' ? null : tables[a.ref];
    if (a.kind === 'order') {
      if (!c || c.state !== 'order') return;
      c.state = 'waitfood'; janetPose(1, 0.7); janet.busy = 0.5; bump(c, 0.2); score += 20; janet.tickets.push({ table: a.ref, order: c.order.slice(), c }); pop(LD.tables[a.ref][0], LD.tables[a.ref][1] - 170, 'Order taken!', 26, '#fff3d0'); sfx('coin');
    } else if (a.kind === 'kitchen') {
      if (!janet.tickets.length) return;
      for (const k of janet.tickets) { donald.queue.push(k); if (k.c) bump(k.c, 0.1); score += 10; }
      janet.tickets = []; janetPose(2, 0.7); janet.busy = 0.5; sfx('coin'); if (Math.random() < 0.4) donaldLine(pick(LUNCH_LINES.donaldGot));
    } else if (a.kind === 'pickup') {
      const pl = pass[a.ref]; if (!pl) return;
      if (janet.carry.length >= 2) { pop(janet.x, janet.y - 230, 'Hands full!', 26, '#fff3d0'); return; }
      pass[a.ref] = null; janet.carry.push(pl); sfx('swish');
      janet.acts.unshift({ kind: 'serve', ref: pl.table });   // carry it straight to the table
    } else if (a.kind === 'serve') {
      const pi = janet.carry.findIndex(p => p.table === a.ref); if (pi < 0) return;
      const pl = janet.carry.splice(pi, 1)[0];
      if (!c || c.state !== 'waitfood' || c !== pl.c) { pop(janet.x, janet.y - 230, 'They left! Into the bin.', 24, '#fff3d0'); return; }
      c.state = 'eat'; c.t = 0; c.eatFor = 3 + c.order.length * 1.2; bump(c, 0.35); score += 30 * c.order.length; janet.gag = 0; sfx('coin');
      for (let k = 0; k < 3; k++) floats.push({ x: LD.tables[a.ref][0] + rand(-40, 40), y: LD.tables[a.ref][1] - 120, vy: -rand(60, 110), t: 0, max: 1.1, heart: true });
      if (c.kind === 'fussy') { say(c, LUNCH_LINES.fussyServed); setLater(1.1, () => janetLine(LUNCH_LINES.fussyJanet)); }
      else if (c.kind === 'vegan') { say(c, LUNCH_LINES.veganServed); setLater(1.1, () => janetLine(LUNCH_LINES.veganJanet)); }
      else { say(c, pick(LUNCH_LINES.happy)); if (!c.tut && Math.random() < 0.25) setLater(0.6, () => { janetLine(pick(LUNCH_LINES.janetExtra)); score += 50; pop(LD.tables[a.ref][0], LD.tables[a.ref][1] - 200, '+50 extra sandwich', 24, '#fff3d0'); }); }
    } else if (a.kind === 'collect') {
      if (!c || c.state !== 'pay') return;
      const tip = Math.round(50 + c.p * 100) * c.order.length; score += tip; fed++; sfx('coin');
      pop(LD.tables[a.ref][0], LD.tables[a.ref][1] - 170, '+' + tip + ' tip', 32);
      if (!c.hangry) heart = Math.min(LR.heartNeed, heart + 1);
      c.state = 'leave'; c.t = 0; tables[a.ref] = null; c.lx = LD.tables[a.ref][0];
      leaving.push(c);
      if (c.tut) { tutDone = 1; sv.tut2 = true; sv.tut = true; persist(); setLater(3.2, () => { tutDone = 2; }); }
      const fresh = LR_FOODS.filter(f => f.at && f.at === fed);
      if (fresh.length) { newest = fresh[0].id; setLater(0.9, () => { janetLine(LUNCH_LINES.newFood.replace('{food}', fresh.map(f => f.name).join(' and '))); pop(W / 2, 470, 'NEW: ' + fresh.map(f => f.name).join(' & '), 32); sfx('win'); }); }
      if (LR.tumbleAt.includes(fed)) setLater(1.2, startTumble);
      if (fed >= goal) setLater(1.4, win);
    }
  }
  const leaving = [];
  function stormOut(c) {
    ruck += 10; say(c, pick(LUNCH_LINES.storm)); setLater(0.6, () => { janetLine(pick(LUNCH_LINES.janetGit)); janetPose(3, 1.4); });
    const li = line.indexOf(c); if (li >= 0) line.splice(li, 1);
    if (c.table !== undefined && tables[c.table] === c) { tables[c.table] = null; c.lx = LD.tables[c.table][0]; } else c.lx = c.x;
    c.state = 'leave'; c.t = 0; c.angryLeave = true; leaving.push(c);
    janet.tickets = janet.tickets.filter(k => k.c !== c); donald.queue = donald.queue.filter(k => k.c !== c);
    queue.push({ kind: c.kind, who: c.who, returning: true });
  }
  function motherly() {
    if (heart < LR.heartNeed || state !== 'play') return;
    heart = 0; heartHint = -1; janetLine(LUNCH_LINES.motherly); janetPose(4, 1.8); sfx('win');
    for (const c of line.concat(tables.filter(Boolean))) { c.p = 1; c.hangry = false; floats.push({ x: (c.table !== undefined && tables[c.table] === c) ? LD.tables[c.table][0] : c.x, y: 260, vy: -80, t: 0, max: 1.3, heart: true }); }
    ruck = Math.max(0, ruck - 20);
  }
  function startTumble() { if (state !== 'play') return; state = 'tumble'; tumble = { x: -120, y: 470, tx: 640, rot: 0, hurt: 3, band: false, doneT: 0, wobble: 0 }; janetLine(LUNCH_LINES.tumbleIn); }
  function win() {
    if (state === 'over') return;
    score += Math.round(500 * (1 - ruck / 100)); state = 'over'; endT = 0;
    result = lunchResult(score, maxRuck, angryCount); result.won = true; janetLine(LUNCH_LINES.win, true); sfx('win');
  }
  function lose() { if (state === 'over') return; state = 'over'; endT = 0; result = { won: false }; janetLine(LUNCH_LINES.lose); sfx('bang'); shake = 14; }
  function hand(x, y, press) {
    ctx.save(); ctx.translate(x, y); ctx.scale(press ? 0.9 : 1, press ? 0.9 : 1); ctx.rotate(-0.4);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    rrect(-8, -6, 18, 46, 9); ctx.fill(); ctx.stroke(); rrect(-26, 26, 56, 50, 18); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function banner(text, y = 690) {
    ctx.font = `bold ${Math.round(26 * Math.min(UI, 1.3))}px Georgia`; const w = Math.min(W - 280, ctx.measureText(text).width + 60);
    ctx.fillStyle = 'rgba(255,248,230,0.96)'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(W / 2 - 120 - w / 2, y - 30, w, 60, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, W / 2 - 120, y + 2, w - 30);
  }
  // what's under a finger
  function hitLine(x, y) { for (let i = 0; i < line.length; i++) { const [lx, ly] = LD.line[i]; if (Math.abs(x - lx) < 70 && y > ly - LD.lineH - 10 && y < ly + 15) return line[i]; } return null; }
  function hitTable(x, y) { for (let i = 0; i < LD.tables.length; i++) { const [tx, ty] = LD.tables[i]; if (Math.abs(x - tx) < 120 && y > ty - 190 && y < ty + 70) return i; } return -1; }
  function hitPass(x, y) { for (let i = 0; i < LD.pass.length; i++) if (pass[i] && Math.abs(x - LD.pass[i]) < 42 && y > LD.passY - 50 && y < LD.passY + 40) return i; return -1; }
  const hitWindow = (x, y) => x > LD.win.x - 30 && x < LD.win.x + LD.win.w + 30 && y > LD.win.y - 10 && y < LD.win.y + LD.win.h + 30;
  function tutStep() {
    if (!teach || tutDone >= 2) return null;
    if (tutDone === 1) return { text: "That's the job! Now feed the whole town." };
    const c = line.find(c => c.tut) || tables.find(c => c && c.tut); if (!c) return null;
    if (c.state === 'line') { const [lx, ly] = LD.line[line.indexOf(c)], [tx, ty] = LD.tables[0], k = (t * 0.6) % 1, e = inEaseIO(Math.min(1, k / 0.8)); return { text: 'Drag the farmer to a table', hand: [inLerp(lx, tx, e), inLerp(ly - 80, ty - 40, e)] }; }
    if (c.state === 'walk' || c.state === 'menu') return { text: "He's reading the menu..." };
    if (c.state === 'order') return { text: "He's ready! Tap his table to take the order", hand: [LD.tables[c.table][0] + 30, LD.tables[c.table][1] - 30] };
    if (c.state === 'waitfood' && janet.tickets.length) return { text: "Tap Donald's window to hand him the order", hand: [680, 170] };
    if (c.state === 'waitfood' && pass.some(Boolean)) { const pi = pass.findIndex(Boolean); return { text: 'Order up! Tap the plate to serve it', hand: [LD.pass[pi] + 10, LD.passY + 10] }; }
    if (c.state === 'waitfood') return { text: 'Donald is cooking...' };
    if (c.state === 'eat') return { text: 'Yum! Let him eat...' };
    if (c.state === 'pay') return { text: 'Tap his table to collect the money', hand: [LD.tables[c.table][0] + 30, LD.tables[c.table][1] - 30] };
    return null;
  }

  return {
    update(dt) {
      t += dt; endT += dt; shake = Math.max(0, shake - dt * 20);
      janetT = Math.max(0, janetT - dt); donaldT = Math.max(0, donaldT - dt); donald.shout = Math.max(0, donald.shout - dt);
      if (janet.gag >= 0) { janet.gag += dt; if (janet.gag > 1) janet.gag = -1; }
      if (janet.poseT > 0) janet.poseT -= dt;
      for (const p of pops) p.t -= dt; for (let i = pops.length - 1; i >= 0; i--) if (pops[i].t <= 0) pops.splice(i, 1);
      for (const f of floats) { f.t += dt; if (f.vy) f.y += f.vy * dt; } for (let i = floats.length - 1; i >= 0; i--) if (floats[i].t > floats[i].max) floats.splice(i, 1);
      for (const c of line.concat(tables.filter(Boolean), leaving)) { c.bob += dt * 3; c.sayT = Math.max(0, c.sayT - dt); }
      for (let i = leaving.length - 1; i >= 0; i--) { const c = leaving[i]; c.t += dt; if (c.t > 2.2) leaving.splice(i, 1); }
      if (state === 'intro') { introT += dt; if (introT > 0.2 && !janetSay) janetLine(pick(LUNCH_LINES.janetStart)); if (introT > 2.2) state = 'play'; return; }
      if (state === 'over') return;
      for (let i = later.length - 1; i >= 0; i--) { later[i].s -= dt; if (later[i].s <= 0) { const fn = later[i].fn; later.splice(i, 1); fn(); } }
      if (state === 'tumble') {
        const k = tumble;
        if (k.doneT > 0) { k.doneT += dt; if (k.doneT > 1.4) { k.x -= 520 * dt; k.rot -= dt * 8; if (k.x < -160) { tumble = null; state = 'play'; heart = Math.min(LR.heartNeed, heart + 2); } } }
        else { k.x += (k.tx - k.x) * Math.min(1, dt * 2.2); k.rot += (k.tx - k.x) * dt * 0.01; k.wobble += dt; }
        return;
      }
      if (heartHint >= 0 && heart >= LR.heartNeed) heartHint += dt;
      // customers arrive
      spawnT -= dt;
      const learning = teach && tutDone < 2;
      if (spawnT <= 0 && (!learning || (!line.length && !tables.some(Boolean) && fed === 0))) { spawn(); spawnT = Math.max(2.6, 6 - progress() * 3.4); }
      // Janet walks her list of jobs
      if (janet.busy > 0) janet.busy -= dt;
      else if (janet.acts.length) {
        const a = janet.acts[0], s = spotFor(a), dx = s.x - janet.x, dy = s.y - janet.y, d = Math.hypot(dx, dy), sp = 520 * dt;
        if (Math.abs(dx) > 2) janet.face = Math.sign(dx);
        if (d <= sp) { janet.x = s.x; janet.y = s.y; janet.acts.shift(); perform(a); janet.busy = 0.3; }
        else { janet.x += dx / d * sp; janet.y += dy / d * sp; }
      }
      // the dog trots after Janet and sits when she stops; now and then she yaps
      if (dogPet) {
        const tx = janet.x - (janet.face || 1) * 75, ty = janet.y + 14, dx = tx - dog.x, dy = ty - dog.y, d = Math.hypot(dx, dy);
        if (dog.anim === 'bark') { dog.f += dt * 12; if (dog.f >= 10) { dog.anim = 'idle'; dog.f = 0; } }
        else if (d > 24) { const run = d > 160, sp = (run ? 600 : 300) * dt; dog.anim = run ? 'run' : 'walk'; dog.f += dt * (run ? 18 : 12); if (Math.abs(dx) > 3) dog.face = Math.sign(dx); if (d <= sp) { dog.x = tx; dog.y = ty; } else { dog.x += dx / d * sp; dog.y += dy / d * sp; } }
        else { if (dog.anim !== 'idle') { dog.anim = 'idle'; dog.f = 0; dog.face = janet.x >= dog.x ? 1 : -1; } dog.f += dt * 7; if ((dog.next -= dt) <= 0) { dog.anim = 'bark'; dog.f = 0; dog.next = rand(8, 16); petBark(dogPet); } }
      }
      // Donald cooks one ticket at a time
      if (!donald.cur && donald.queue.length) { donald.cur = donald.queue.shift(); donald.k = 0; }
      if (donald.cur) {
        donald.k += dt / (2 + donald.cur.order.length * 0.9);
        if (donald.k >= 1) {
          const slot = pass.findIndex(p => !p);
          if (slot >= 0) { pass[slot] = { table: donald.cur.table, order: donald.cur.order, c: donald.cur.c }; donald.cur = null; donald.k = 0; donald.shout = 0.8; donaldLine(pick(LUNCH_LINES.donaldUp)); sfx('block'); }
          else donald.k = 1;
        }
      }
      // customers
      let hangryNow = 0;
      const rate = 1 + progress() * 0.6;
      for (const c of line) { c.p -= 0.03 * rate * dt; }
      line.forEach((c, i) => { const [lx, ly] = LD.line[i]; c.x += (lx - c.x) * Math.min(1, dt * 5); c.y += (ly - c.y) * Math.min(1, dt * 4); });
      for (const c of tables) {
        if (!c) continue;
        c.t += dt;
        if (c.state === 'walk' && c.t > 0.7) { c.state = 'menu'; c.t = 0; }
        else if (c.state === 'menu' && c.t > 2.2) { c.state = 'order'; c.t = 0; sfx('hop'); }
        else if (c.state === 'order') c.p -= 0.045 * rate * dt;
        else if (c.state === 'waitfood') c.p -= 0.03 * rate * dt;
        else if (c.state === 'eat' && c.t > c.eatFor) { c.state = 'pay'; c.t = 0; sfx('hop'); }
        else if (c.state === 'pay') c.p -= 0.05 * rate * dt;
      }
      for (const c of line.concat(tables.filter(Boolean))) {
        if (c.tut) { c.p = Math.max(c.p, 0.6); continue; }
        if (c.p < 0.3) { if (!c.hangry) { c.hangry = true; angryCount++; say(c, pick(LUNCH_LINES.angry)); sfx('bang'); shake = 5; } hangryNow++; }
        if (c.p <= 0) stormOut(c);
      }
      ruck = Math.min(100, ruck + hangryNow * 2.5 * dt); maxRuck = Math.max(maxRuck, ruck);
      if (ruck >= 100) lose();
    },
    draw() {
      lrDiner.fed = fed;
      lrDiner(t, ruck / 100, shake, donald.cur ? donald.k : 0, donald.shout > 0, donald.queue.length >= 2);
      // plates waiting on the pass
      pass.forEach((pl, i) => { if (!pl) return; const x = LD.pass[i], y = LD.passY;
        ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 4, 38, 11, 0, 0, 7); ctx.fill(); ctx.stroke();
        pl.order.forEach((id, k) => lrFood(id, x - (pl.order.length - 1) * 14 + k * 28, y - 12, 0.42));
        ldTicket(x + 34, y - 26, pl.table + 1, 0.7);
        if (Math.sin(t * 6) > 0) { ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y - 6, 48, 34, 0, 0, 7); ctx.stroke(); } });
      // Donald's progress
      if (donald.cur) { const x = 560, y = LD.win.y + 14; ctx.fillStyle = 'rgba(0,0,0,0.5)'; rrect(x - 50, y - 8, 100, 16, 8); ctx.fill(); ctx.fillStyle = '#f5c542'; rrect(x - 48, y - 6, 96 * donald.k, 12, 6); ctx.fill(); ldTicket(x - 66, y + 6, donald.cur.table + 1, 0.55); }
      if (donald.queue.length) { ctx.fillStyle = '#fff3d0'; ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'left'; ctx.fillText('+' + donald.queue.length + ' waiting', LD.win.x + 8, LD.win.y + 40); }
      // waiting line
      line.forEach((c, i) => {
        const x = c.x, y = c.y, sel = picked === c, flip = false;
        ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 3, 40, 9, 0, 0, 7); ctx.fill();
        if (sel || (drag && drag.c === c)) { ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 5; ctx.setLineDash([10, 8]); rrect(x - 62, y - LD.lineH - 12, 124, LD.lineH + 26, 16); ctx.stroke(); ctx.setLineDash([]); }
        if (!(drag && drag.c === c && drag.moved)) lrPerson(c.who, c.hangry ? t * 14 : 0, x + (c.hangry ? Math.sin(t * 40) * 3 : 0), y - (c.hangry ? Math.abs(Math.sin(t * 9)) * 8 : 0), LD.lineH, flip);
        ldPatience(x, y - LD.lineH - 22, c.p);
      });
      // tables, back row first; customers sit behind their table
      const order = LD.tables.map((p, i) => i).sort((a, b) => LD.tables[a][1] - LD.tables[b][1]);
      for (const i of order) {
        const [tx, ty] = LD.tables[i], c = tables[i];
        ldChair(tx, ty);
        if (c) {
          const k = c.state === 'walk' ? inEaseIO(Math.min(1, c.t / 0.7)) : 1;
          const x = inLerp(c.fx, tx, k), feet = inLerp(c.fy, ty + 30, k), h = inLerp(LD.lineH, LD.sitH, k);
          let sy = 0, dx = 0; const f = c.hangry ? 2 : c.state === 'eat' ? 1 : 0, moves = ldMoves(c.who, f);   // the old bounce only where there are no real frames yet
          if (moves) ; else if (c.state === 'eat') sy = Math.abs(Math.sin(c.t * 6)) * 6; if (c.hangry && !moves) { sy = Math.abs(Math.sin(t * 9)) * 8; dx = Math.sin(t * 40) * 3; }
          if (c.state === 'walk' || !ldSeated(c.who, f, x + dx, ty + 8 - sy, LD.sitH, c.state === 'eat' ? c.t : t + i * 0.7)) lrPerson(c.who, c.state === 'walk' ? t * 9 : 0, x + dx, feet - sy, h, false);
        }
        ldTable(tx, ty);
        ldTicket(tx - 70, ty - 4, i + 1, 0.6);
        if (c && c.state !== 'walk') {
          const bx = tx + 70, by = ty - 120;
          if (c.state === 'menu' && !(LD_SEAT[c.who] && LD_SEAT[c.who].naturalWidth)) { ctx.fillStyle = '#f5eccf'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.save(); ctx.translate(tx - 20, ty - 70); ctx.rotate(Math.sin(t * 2) * 0.05); ctx.fillRect(-26, -34, 52, 60); ctx.strokeRect(-26, -34, 52, 60); ctx.fillStyle = INK; ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center'; ctx.fillText('MENU', 0, -20); ctx.restore(); }
          const bubbleAt = (draw) => { ctx.fillStyle = c.hangry ? '#ffd0c0' : '#fff8e6'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(bx - 34, by - 34, 68 + (draw.w || 0), 64, 14); ctx.fill(); ctx.stroke(); draw(); };
          if (c.state === 'order') { const s = 1 + Math.sin(t * 8) * 0.08; bubbleAt(() => bigText('!', bx, by, 46 * s, '#c0392b')); }
          if (c.state === 'waitfood') { const w = (c.order.length - 1) * 50; const f = () => c.order.forEach((id, k) => lrFood(id, bx + k * 50, by, 0.48, { vegan: c.kind === 'vegan' })); f.w = w; bubbleAt(f); }
          if (c.state === 'pay') { const s = 1 + Math.sin(t * 8) * 0.08; bubbleAt(() => bigText('$', bx, by, 44 * s, '#2e8a2a')); }
          if (c.state === 'eat') { c.order.forEach((id, k) => lrFood(id, tx - 10 + k * 40, ty - 8, 0.45)); }
          ldPatience(tx, ty - LD.sitH - 22, c.p);
        }
      }
      // people walking out
      for (const c of leaving) {
        const k = Math.min(1, c.t / 2), x = inLerp(c.lx, 105, k), y = inLerp(LD.tables[c.table] ? LD.tables[c.table][1] + 30 : c.y, 232, k);
        ctx.save(); ctx.globalAlpha = 1 - Math.max(0, (k - 0.75) * 4); lrPerson(c.who, t * 9, x, y, LD.lineH * (1 - k * 0.25), true); ctx.restore();
        if (c.angryLeave && k < 0.5) bigText('!!', x + 40, y - 150, 36, '#ff4d2e');
      }
      // Janet
      if (dogPet && !(tumble && Math.abs(tumble.x - tumble.tx) < 60)) { petShadow(dog.x, dog.y, 26); petFrame(dogPet, dog.anim, dog.f, dog.x, dog.y, 0.5, dog.face < 0); }
      const ja = INTRO_ANIM.janet, moving = janet.acts.length && janet.busy <= 0;
      ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(janet.x, janet.y + 4, 44, 10, 0, 0, 7); ctx.fill();
      const carrying = janet.carry.length && INTRO_IMG.janet_plate.naturalWidth;
      if (moving && Math.abs(janet.x - (janet.lastX ?? janet.x)) > 0.3) janet.face = janet.x < janet.lastX ? -1 : 1;
      janet.lastX = janet.x;
      if (carrying) {
        // walking with a plate of sandwiches (flipped when she walks left)
        const h = LD.janetH, dir = janet.face || 1;
        inFrame(LD_JPLATE, moving ? Math.floor(t * 36) : 8, janet.x, janet.y, h, { sx: dir });
        janet.carry.forEach((pl, k) => ldTicket(janet.x + dir * h * 0.17 + k * 16, janet.y - h * 0.92, pl.table + 1, 0.55));
      } else if (LD_JPOSE.img.complete && LD_JPOSE.img.naturalWidth && !moving && !(tumble && Math.abs(tumble.x - tumble.tx) < 60)) {
        // standing still: her pose for what she's doing, or a smile
        if (!(janet.poseT > 0 && janet.pose === 2 && ldRing(0.7 - janet.poseT, janet.x, janet.y, LD.janetH))) ldJanetPose(janet.poseT > 0 ? janet.pose : 0, janet.x, janet.y + 4, janet.poseT > 0 && janet.pose === 3);
      } else if (tumble && Math.abs(tumble.x - tumble.tx) < 60) {
        // she's off helping the tumbleweed
      } else if (ja) {
        if (janet.gag >= 0 && !moving) ldRing(janet.gag, janet.x, janet.y, LD.janetH);
        else if (INTRO_IMG.janet_stroll.naturalWidth) inFrame(LD_JSTROLL, moving ? Math.floor(t * 36) : 6, janet.x, janet.y, LD.janetH);
        else if (INTRO_IMG[ja.walk[0]].complete) inFrame(ja.walk, moving ? Math.floor(t * 9) % 4 : 0, janet.x, janet.y - (moving ? Math.abs(Math.sin(t * 9)) * 5 : 0), LD.janetH);
      }
      if (!carrying) janet.carry.forEach((pl, k) => { const px = janet.x + (k ? -46 : 46), py = janet.y - LD.janetH * 0.55; ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(px, py + 6, 30, 9, 0, 0, 7); ctx.fill(); ctx.stroke(); lrFood(pl.order[0], px, py - 6, 0.38); ldTicket(px + 22, py - 18, pl.table + 1, 0.5); });
      janet.tickets.forEach((k, i) => ldTicket(janet.x - 30 + i * 14, janet.y - LD.janetH - 12, k.table + 1, 0.6));
      // where she's headed next
      janet.acts.forEach((a, i) => { const s = spotFor(a); ctx.fillStyle = 'rgba(255,225,74,0.85)'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s.x, s.y + 10, 14, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), s.x, s.y + 11); });
      // speech
      for (const c of line) if (c.sayT > 0 && c.say) { ctx.save(); ctx.globalAlpha = Math.min(1, c.sayT * 3); bubble(c.say, c.x + 50, c.y - LD.lineH - 30, 260); ctx.restore(); }
      for (const c of tables) if (c && c.sayT > 0 && c.say) { ctx.save(); ctx.globalAlpha = Math.min(1, c.sayT * 3); bubble(c.say, LD.tables[c.table][0], LD.tables[c.table][1] - LD.sitH - 44, 260); ctx.restore(); }
      for (const c of leaving) if (c.sayT > 0 && c.say) { ctx.save(); ctx.globalAlpha = Math.min(1, c.sayT * 3); bubble(c.say, 260, 300, 260); ctx.restore(); }
      if (donaldT > 0 && donaldSay) { ctx.save(); ctx.globalAlpha = Math.min(1, donaldT * 3); bubble(donaldSay, LD.win.x + LD.win.w / 2 + 160, LD.win.y + 20, 220); ctx.restore(); }
      if (janetT > 0 && janetSay) { ctx.save(); ctx.globalAlpha = Math.min(1, janetT * 3); bubble(janetSay, clamp(janet.x, 200, W - 200), janet.y - LD.janetH - 20, 330); ctx.restore(); }
      // heart
      const full = heart >= LR.heartNeed, hp = full ? 1 + Math.sin(t * 6) * 0.07 : 1;
      ctx.fillStyle = full ? '#ffe0ea' : '#e8c896'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(bHeart.x, bHeart.y, bHeart.w, bHeart.h, 16); ctx.fill(); ctx.stroke();
      const hx = bHeart.x + 52, hy = bHeart.y + 55;
      ctx.save(); ctx.beginPath(); ctx.rect(bHeart.x, hy - 30 + 60 * (1 - heart / LR.heartNeed), 110, 80); ctx.clip(); lrHeart(hx, hy, 2 * hp); ctx.restore(); lrHeart(hx, hy, 2 * hp, 'rgba(0,0,0,0)');
      ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `bold ${Math.round(17 * Math.min(UI, 1.15))}px Georgia`;
      ctx.fillText(full ? 'TAP ME!' : 'Motherly', bHeart.x + 100, bHeart.y + 36, 120); ctx.fillText(full ? 'Calm everyone' : 'Intervention', bHeart.x + 100, bHeart.y + 62, 120);
      ctx.font = `italic ${Math.round(14 * Math.min(UI, 1.15))}px Georgia`; if (!full) ctx.fillText(`${heart} of ${LR.heartNeed} happy`, bHeart.x + 100, bHeart.y + 88, 120);
      for (const f of floats) { const k = f.t / f.max; if (f.heart) { ctx.save(); ctx.globalAlpha = 1 - k; lrHeart(f.x, f.y, 0.8); ctx.restore(); } }
      for (const p of pops) { ctx.save(); ctx.globalAlpha = Math.min(1, p.t * 3); bigText(p.txt, p.x, p.y - (1.2 - p.t) * 40, p.s, p.col || '#ffe14a'); ctx.restore(); }
      if (drag && drag.moved) { ctx.save(); ctx.globalAlpha = 0.85; lrPerson(drag.c.who, t * 9, drag.x, drag.y + 60, LD.lineH, false); ctx.restore(); const ti = hitTable(drag.x, drag.y); if (ti >= 0 && !tables[ti]) { ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(LD.tables[ti][0], LD.tables[ti][1], 110, 52, 0, 0, 7); ctx.stroke(); } }
      // top bar
      ctx.fillStyle = 'rgba(26,15,8,0.6)'; ctx.fillRect(0, 0, W, 70);
      lrFood('rb', 40, 36, 0.55);
      bigText(`Fed ${fed} / ${goal}`, 160, 36, 30); bigText('Score ' + score, 400, 36, 28); bigText('Ruckus', 660, 36, 26, '#fff3d0');
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(740, 20, 300, 32, 12); ctx.fill(); ctx.stroke();
      const rk = ruck / 100; if (ruck > 0) { ctx.fillStyle = rk > 0.7 ? '#ff3b20' : rk > 0.4 ? '#f08a20' : '#f5c542'; rrect(742, 22, 296 * rk, 28, 11); ctx.fill(); }
      button(bRetry, '↺'); button(bMenu, '☰');
      // lessons
      if (state === 'play') {
        const s = tutStep();
        if (s) { banner(s.text); if (s.hand) hand(s.hand[0], s.hand[1], Math.sin(t * 8) > 0.6); }
        else if (heartHint > 0 && heartHint < 7) { banner('The heart is full! Tap it to calm everybody down.'); hand(bHeart.x + 52, bHeart.y + 30 + Math.sin(t * 8) * 8, false); }
      }
      if (tumble) {
        ctx.fillStyle = 'rgba(26,15,8,0.45)'; ctx.fillRect(0, 70, W, H - 70);
        const k = tumble, hop = k.doneT ? Math.abs(Math.sin(t * 9)) * 30 : Math.abs(Math.sin(k.wobble * 5)) * 12;
        if (Math.abs(k.x - k.tx) < 60 && !(k.doneT > 1.4) && LD_JPOSE.img.complete) ldJanetPose(5, k.x + 150, k.y + 80, false);   // Janet kneels to help
        lrTumbleweed(k.x, k.y - hop, 110, k.doneT ? k.rot : k.rot * Math.min(1, Math.abs(k.x - k.tx) / 200), k.hurt, k.band, t);
        if (!k.doneT && Math.abs(k.x - k.tx) < 30 && k.hurt) { banner('Tap the tumbleweed to pull its thorns out!'); hand(k.x + 60, k.y + 20 + Math.sin(t * 8) * 8, false); }
        if (k.doneT) for (let i = 0; i < 3; i++) lrHeart(k.x + (i - 1) * 60, k.y - 150 - Math.sin(t * 4 + i) * 10, 1);
        bigText('STOP EVERYTHING!', W / 2, 130, 50, '#ffe14a');
        if (janetT > 0 && janetSay) bubble(janetSay, clamp(janet.x, 200, W - 200), janet.y - LD.janetH - 20, 330);
      }
      if (state === 'intro') { ctx.save(); ctx.globalAlpha = Math.min(1, (2.2 - introT) * 2); bigText('LUNCH RUSH!', W / 2, 260, 90, '#ffe14a'); bigText('Seat them, take orders, serve, collect. Feed the whole town!', W / 2, 350, 32, '#fff3d0'); ctx.restore(); }
      endButtons = [];
      if (state === 'over' && endT > 0.8) {
        ctx.fillStyle = 'rgba(26,15,8,0.7)'; ctx.fillRect(0, 0, W, H);
        if (result.won) {
          bigText('The whole town is fed!', W / 2, 120, 64, '#ffe14a'); drawMedal(W / 2, 270, 62, result.m, t);
          bigText(MEDAL_NAMES[result.m] + ' medal', W / 2, 370, 40, '#fff3d0'); bigText('Score ' + score + (result.newBest ? '   NEW BEST!' : ''), W / 2, 430, 36);
          bigText(angryCount ? `${angryCount} got hangry · Ruckus peaked at ${Math.round(maxRuck)}%` : 'Nobody got angry. Janet is so proud.', W / 2, 482, 26, '#fff3d0');
        } else {
          const k = Math.min(1, endT - 0.8);
          ctx.save(); ctx.translate(W / 2 + k * 160, -120 + k * 330); ctx.rotate(k * 2.5);
          ctx.fillStyle = '#c8202a'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 40, 150, 30, 0, 0, 7); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-80, 40); ctx.lineTo(-64, -60); ctx.quadraticCurveTo(0, -30, 64, -60); ctx.lineTo(80, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
          inText('RB', 0, 0, 54, '#fff3d0'); ctx.restore();
          bigText('The lunch rush wrecked the RB!', W / 2, 420, 56, '#ffe14a'); bigText(`You fed ${fed}. Tap the full heart when folks get hangry!`, W / 2, 480, 28, '#fff3d0');
        }
        endButtons = [
          { b: { x: W / 2 - 390, y: 560, w: 240, h: 90 }, label: result.won ? 'Play again' : 'Try again', act: () => go(LunchRush()) },
          { b: { x: W / 2 - 120, y: 560, w: 240, h: 90 }, label: 'Medals', act: () => go(MedalBoard(() => go(LunchMenu()))) },
          { b: { x: W / 2 + 150, y: 560, w: 240, h: 90 }, label: 'Back to town', act: () => go(Menu()) },
        ];
        for (const e of endButtons) button(e.b, e.label);
      }
    },
    down(x, y) { dropped = false; if (state !== 'play') return; const c = hitLine(x, y); if (c) drag = { c, x, y, sx: x, sy: y, moved: false }; },
    move(x, y) { if (!drag) return; drag.x = x; drag.y = y; if (Math.hypot(x - drag.sx, y - drag.sy) > 20) drag.moved = true; },
    up(x, y) {
      if (!drag) return; const d = drag; drag = null;
      if (!d.moved) return;   // a plain tap is handled in tap()
      dropped = true; const ti = hitTable(x, y);
      if (ti >= 0 && !tables[ti]) { seat(d.c, ti); picked = null; } else sfx('swish');
    },
    tap(x, y) {
      if (dropped) { dropped = false; return; }
      if (state === 'over') { if (endT > 1.1) for (const e of endButtons) if (inside(e.b, x, y)) { sfx('swish'); e.act(); return; } return; }
      if (inside(bRetry, x, y)) { go(LunchRush()); return; }
      if (inside(bMenu, x, y)) { go(LunchMenu()); return; }
      if (state === 'tumble') {
        const k = tumble; if (k.doneT || Math.abs(k.x - k.tx) > 60) return;
        if (Math.hypot(x - k.x, y - k.y) < 190) { k.hurt--; sfx('hop'); pop(k.x + rand(-60, 60), k.y - 130, pick(['Ow!', 'Eep!', 'Ouchie!']), 32);
          if (k.hurt <= 0) { k.band = true; k.doneT = 0.001; sfx('win'); janetLine(pick(LUNCH_LINES.tumbleDone)); pop(k.x, k.y - 200, 'Motherly +2', 30, '#ffb0c8'); } }
        return;
      }
      if (state !== 'play') return;
      if (inside(bHeart, x, y)) { if (heart >= LR.heartNeed) motherly(); else { sfx('block'); pop(bHeart.x + 110, bHeart.y - 20, 'Make more folks happy first', 24, '#fff3d0'); } return; }
      const c = hitLine(x, y); if (c) { picked = picked === c ? null : c; sfx('swish'); return; }
      const pi = hitPass(x, y); if (pi >= 0) { act('pickup', pi); return; }
      const ti = hitTable(x, y);
      if (ti >= 0) {
        const tc = tables[ti];
        if (!tc) { if (picked && seat(picked, ti)) picked = null; else if (line.length) pop(LD.tables[ti][0], LD.tables[ti][1] - 80, 'Drag a customer here', 24, '#fff3d0'); return; }
        if (tc.state === 'order') act('order', ti);
        else if (tc.state === 'pay') act('collect', ti);
        else if (janet.carry.some(p => p.table === ti)) act('serve', ti);
        else pop(LD.tables[ti][0], LD.tables[ti][1] - 80, tc.state === 'waitfood' ? 'Waiting on Donald' : tc.state === 'eat' ? 'Still eating' : 'Reading the menu', 24, '#fff3d0');
        return;
      }
      if (hitWindow(x, y)) { if (janet.tickets.length || janet.acts.some(a => a.kind === 'order')) act('kitchen'); else pop(680, 260, 'No orders to hand in', 24, '#fff3d0'); return; }
    },
    debug: () => ({ state, fed, score, ruck, heart, line: line.map(c => c.who + ':' + Math.round(c.p * 100)), tables: tables.map(c => c && { who: c.who, state: c.state, p: Math.round(c.p * 100) }), pass: pass.map(p => p && p.table), janet: { acts: janet.acts.length, tickets: janet.tickets.length, carry: janet.carry.length }, donald: donald.queue.length + (donald.cur ? 1 : 0), angryCount, tut: tutDone }),
    // test helper: does the next useful thing, like a perfect player would
    autoPlay() {
      if (state !== 'play' || janet.acts.length) return;
      if (janet.carry.length) { act('serve', janet.carry[0].table); return; }
      const pay = tables.findIndex(c => c && c.state === 'pay'); if (pay >= 0) { act('collect', pay); return; }
      const pi = pass.findIndex(Boolean); if (pi >= 0) { act('pickup', pi); return; }
      if (janet.tickets.length) { act('kitchen'); return; }
      const oi = tables.findIndex(c => c && c.state === 'order'); if (oi >= 0) { act('order', oi); return; }
      const free = tables.findIndex(c => !c); if (free >= 0 && line.length) seat(line[0], free);
    },
  };
}

// ---------- the start screen ----------
function LunchMenu() {
  let t = 0;
  const bPlay = { x: W / 2 + 60, y: 520, w: 320, h: 100 }, bBack = { x: 24, y: 610, w: 260, h: 84 };
  return {
    update(dt) { t += dt; },
    draw() {
      lrDiner.fed = 99; lrDiner(t, 0, 0, 0.5, false);
      ctx.fillStyle = 'rgba(26,15,8,0.78)'; ctx.fillRect(0, 0, W, H);
      ldRing(t, 230, H - 20, 520);
      bigText('LUNCH RUSH', W / 2 + 120, 80, 92, '#ffe14a');
      bigText('at ' + LUNCH_NAME, W / 2 + 120, 150, 36, '#fff3d0');
      const tips = [['rb', 'Drag customers to tables. Tap tables to take orders and collect.'], ['ticket', "Tap Donald's window to hand in orders, tap plates to serve."], ['heart', 'Hangry folks raise the Ruckus. Full heart? Tap it!']];
      tips.forEach(([ic, txt], i) => {
        const y = 240 + i * 80;
        if (ic === 'heart') lrHeart(470, y, 1.3); else if (ic === 'ticket') ldTicket(470, y, 1, 1.2); else if (ic === 'tumble') lrTumbleweed(470, y, 32, 0, 0, true, t); else lrFood(ic, 470, y, 0.75);
        ctx.fillStyle = '#fff3d0'; ctx.font = `bold ${Math.round(24 * Math.min(UI, 1.15))}px Georgia`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 520, y, W - 560);
      });
      const m = medalOf('lunch');
      for (let k = 1; k <= 3; k++) drawMedal(520 + (k - 1) * 70, 470, 24, m >= k ? k : 0, t + k);
      ctx.fillStyle = '#fff3d0'; ctx.font = `italic ${Math.round(20 * UI)}px Georgia`; ctx.textAlign = 'left'; ctx.fillText(nextGoal('lunch') + '   ·   ' + bestText('lunch'), 740, 470, W - 760);
      button(bPlay, 'Open up!', 'lunch is served');
      button(bBack, 'Back to town');
    },
    tap(x, y) {
      if (inside(bBack, x, y)) { sfx('swish'); go(Menu()); return; }
      if (inside(bPlay, x, y)) { sfx('coin'); go(LunchRush()); }
    },
  };
}
