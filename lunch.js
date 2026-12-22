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
  farmer: { snd: 'aah', pitch: 0.7, speed: 6, wobble: 0.1, gruff: 1 }, prospector: { snd: 'aah', pitch: 0.8, speed: 7, wobble: 0.3, gruff: 1 },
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
function lrTumbleweed(x, y, r, rot, hurt, band, t) {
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

function LunchRush() {
  let t = 0, state = 'intro', endT = 0, introT = 0;
  const sv = LunchSave(), teach = !sv.tut;           // the guided first customer, the first time you play
  const queue = lrCustomers();
  if (teach) queue.unshift({ kind: 'town', who: 'farmer', tut: true });
  const slots = LR.slots.map(() => null);
  let fed = 0, score = 0, ruck = 0, maxRuck = 0, angryCount = 0, heart = 0, spawnT = 0.4, shake = 0, doorT = 0;
  let janetSay = null, janetT = 0, janetGag = -1, tumble = null, result = null;
  let sel = null, drag = null, dropped = false, newest = null;
  let tut = teach ? 0 : -1, tutT = 0, heartHint = teach ? 0 : -1;   // tut: 0 = drag the beef, 1 = well done, -1 = off
  const pops = [], floats = [], later = [];
  const bRetry = { x: W - 168, y: 8, w: 70, h: 56 }, bMenu = { x: W - 88, y: 8, w: 70, h: 56 };
  const FOODB = LR_FOODS.map((f, i) => ({ f, b: { x: 290 + (i % 4) * 178, y: 546 + Math.floor(i / 4) * 78, w: 168, h: 72 } }));
  const bHeart = { x: 1012, y: 548, w: 250, h: 150 };
  let endButtons = [];

  const progress = () => fed / LR.goal;
  function janet(text, gag = false) { janetSay = text; janetT = 2.8; if (gag) janetGag = 0; lrSay('janet', text); }
  function pop(x, y, txt, s = 34, col) { pops.push({ x, y, txt, s, t: 1.2, col }); }
  function setLater(s, fn) { later.push({ s, fn }); }
  function makeOrder(c) {
    if (c.tut || c.kind === 'vegan' || c.kind === 'fussy') return ['rb'];
    const p = progress(), n = p < 0.2 ? 1 : p < 0.55 ? 1 + (Math.random() < 0.6 ? 1 : 0) : 1 + Math.floor(Math.random() * 3);
    const menu = LR_FOODS.filter(f => fed >= f.at), o = [];
    for (let i = 0; i < n; i++) o.push(i === 0 && newest && Math.random() < 0.5 ? newest : pick(menu).id); return o.sort();
  }
  function spawn() {
    const free = slots.map((s, i) => s ? -1 : i).filter(i => i >= 0); if (!free.length || !queue.length) return;
    const here = slots.filter(Boolean).map(c => c.who), qi = Math.max(0, queue.findIndex(c => !here.includes(c.who)));   // no twins at the counter
    const c = queue.splice(qi, 1)[0], i = c.tut ? 1 : pick(free);
    const p = progress(), order = makeOrder(c);
    Object.assign(c, { slot: i, k: 0, state: 'in', order, got: [], patMax: c.tut ? 999 : 20 - p * 7 + order.length * 4, angry: false, angryT: 0, say: null, sayT: 0, bob: Math.random() * 6, leaveT: 0, eatT: 0 });
    c.pat = c.patMax; slots[i] = c; doorT = 1;
  }
  // where a customer stands: k = 0 at the doors, 1 at the counter
  function place(c) {
    const e = inEaseIO(c.k), sx = LR.slots[c.slot];
    return { x: inLerp(LR_DOOR.x, sx, e), feet: inLerp(LR_DOOR.top + LR_DOOR.h + 150, LR.feetY - 70, e), s: inLerp(0.55, 1, e) };
  }
  function say(c, text) { c.say = text; c.sayT = 2.4; lrSay(c.who, text); }
  function orderLine(c) { if (c.tut) return LUNCH_LINES.tutOrder; const L = c.kind === 'fussy' || c.kind === 'vegan' ? LUNCH_LINES.order[c.kind] : LUNCH_LINES.order[c.who] || LUNCH_LINES.happy; return c.returning ? pick(LUNCH_LINES.back) : pick(L); }
  function custAt(x, y) { for (const c of slots) if (c && c.state === 'wait' && Math.abs(x - LR.slots[c.slot]) < 110 && y > 60 && y < LR.counterY + 60) return c; return null; }
  // hand one item to a customer
  function give(c, id) {
    if (!c || c.state !== 'wait' || state !== 'play') return;
    const idx = c.order.findIndex((o, i) => o === id && !c.got.includes(i));
    const x = LR.slots[c.slot];
    if (idx < 0) { c.pat -= c.patMax * 0.2; say(c, pick(LUNCH_LINES.wrong)); sfx('block'); shake = 4; return; }
    c.got.push(idx); sfx('coin'); pop(x, 300, '✓', 44, '#8be06a');
    if (c.got.length < c.order.length) return;
    // order complete!
    const pts = 100 * c.order.length + (c.angry ? 0 : Math.round(c.pat / c.patMax * 100));
    score += pts; fed++; pop(x, 250, '+' + pts); janetGag = 0;
    for (let k = 0; k < 4; k++) floats.push({ x: x + rand(-40, 40), y: 280, vy: -rand(60, 120), t: 0, max: 1.2, heart: true });
    c.state = 'eat'; c.leaveT = 2.2; c.eatT = 0; c.wasAngry = c.angry; c.angry = false;
    if (c.kind === 'fussy') { say(c, LUNCH_LINES.fussyServed); setLater(1.1, () => janet(LUNCH_LINES.fussyJanet)); c.leaveT = 3; }
    else if (c.kind === 'vegan') { say(c, LUNCH_LINES.veganServed); setLater(1.1, () => janet(LUNCH_LINES.veganJanet)); c.leaveT = 3; }
    else say(c, pick(LUNCH_LINES.happy));
    if (!c.wasAngry) heart = Math.min(LR.heartNeed, heart + 1);
    if (c.tut) { tut = 1; tutT = 0; sv.tut = true; persist(); }
    else if (c.kind !== 'fussy' && c.kind !== 'vegan' && Math.random() < 0.22) setLater(0.6, () => { janet(pick(LUNCH_LINES.janetExtra)); score += 50; pop(x, 200, '+50 extra sandwich', 26, '#fff3d0'); floats.push({ x: LR.janetX + 60, y: 380, tx: x, ty: 330, t: 0, max: 0.7, food: 'rb' }); });
    const fresh = LR_FOODS.filter(f => f.at && f.at === fed);
    if (fresh.length) { newest = fresh[0].id; setLater(0.9, () => { janet(LUNCH_LINES.newFood.replace('{food}', fresh.map(f => f.name).join(' and '))); for (const f of fresh) pop(W / 2, 470, 'NEW: ' + f.name, 34); sfx('win'); }); }
    if (LR.tumbleAt.includes(fed)) setLater(1.4, startTumble);
    if (fed >= LR.goal + (teach ? 1 : 0)) setLater(1.6, win);
  }
  function motherly() {
    if (heart < LR.heartNeed || state !== 'play') return;
    heart = 0; heartHint = -1; janet(LUNCH_LINES.motherly, true); sfx('win');
    for (const c of slots) if (c && c.state === 'wait') { c.pat = c.patMax; c.angry = false; c.angryT = 0; for (let k = 0; k < 3; k++) floats.push({ x: LR.slots[c.slot] + rand(-50, 50), y: 260, vy: -rand(50, 110), t: 0, max: 1.4, heart: true }); }
    ruck = Math.max(0, ruck - 20);
  }
  function startTumble() {
    if (state !== 'play') return;
    state = 'tumble'; drag = null; tumble = { x: -120, y: 330, tx: 640, rot: 0, hurt: 3, band: false, doneT: 0, wobble: 0 };
    janet(LUNCH_LINES.tumbleIn);
  }
  function win() {
    if (state === 'over') return;
    const bonus = Math.round(500 * (1 - ruck / 100)); score += bonus;
    state = 'over'; endT = 0; drag = null; result = lunchResult(score, maxRuck, angryCount); result.won = true; janet(LUNCH_LINES.win, true); sfx('win');
  }
  function lose() {
    if (state === 'over') return;
    state = 'over'; endT = 0; drag = null; result = { won: false }; janet(LUNCH_LINES.lose); sfx('bang'); shake = 14;
  }
  function hand(x, y, press) {   // a pointing cartoon glove
    ctx.save(); ctx.translate(x, y); ctx.scale(press ? 0.9 : 1, press ? 0.9 : 1); ctx.rotate(-0.4);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    rrect(-8, -6, 18, 46, 9); ctx.fill(); ctx.stroke();
    rrect(-26, 26, 56, 50, 18); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function banner(text, y = 520) {
    ctx.font = `bold ${Math.round(30 * Math.min(UI, 1.3))}px Georgia`; const w = Math.min(W - 40, ctx.measureText(text).width + 60);
    ctx.fillStyle = 'rgba(255,248,230,0.96)'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(W / 2 - w / 2, y - 34, w, 68, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, W / 2, y + 2, w - 30);
  }

  return {
    update(dt) {
      t += dt; endT += dt; shake = Math.max(0, shake - dt * 20); doorT = Math.max(0, doorT - dt * 1.2);
      janetT = Math.max(0, janetT - dt); if (janetGag >= 0) { janetGag += dt; if (janetGag > 1.2) janetGag = -1; }
      for (const p of pops) p.t -= dt; for (let i = pops.length - 1; i >= 0; i--) if (pops[i].t <= 0) pops.splice(i, 1);
      for (const f of floats) { f.t += dt; if (f.vy) f.y += f.vy * dt; } for (let i = floats.length - 1; i >= 0; i--) if (floats[i].t > floats[i].max) floats.splice(i, 1);
      for (const c of slots) if (c) { c.bob += dt * 3; c.sayT = Math.max(0, c.sayT - dt); }
      if (state === 'intro') { introT += dt; if (introT > 0.2 && !janetSay) janet(pick(LUNCH_LINES.janetStart)); if (introT > 2.2) state = 'play'; return; }
      if (state === 'over') return;
      for (let i = later.length - 1; i >= 0; i--) { later[i].s -= dt; if (later[i].s <= 0) { const fn = later[i].fn; later.splice(i, 1); fn(); } }
      if (state === 'tumble') {
        const k = tumble;
        if (k.doneT > 0) { k.doneT += dt; if (k.doneT > 1.4) { k.x -= 520 * dt; k.rot -= dt * 8; if (k.x < -160) { tumble = null; state = 'play'; heart = Math.min(LR.heartNeed, heart + 2); } } }
        else { k.x += (k.tx - k.x) * Math.min(1, dt * 2.2); k.rot += (k.tx - k.x) * dt * 0.01; k.wobble += dt; }
        return;   // everything else stops
      }
      if (tut === 1) { tutT += dt; if (tutT > 3.2) tut = -1; }
      if (heartHint >= 0 && heart >= LR.heartNeed) heartHint += dt;
      // customers come in (only the guided one while you learn)
      spawnT -= dt;
      if (tut !== 0 && spawnT <= 0 && queue.length) { spawn(); spawnT = 3.6 - progress() * 1.9; }
      else if (tut === 0 && !slots.some(Boolean) && spawnT <= 0) spawn();
      let angryNow = 0;
      for (let i = 0; i < slots.length; i++) {
        const c = slots[i]; if (!c) continue;
        if (c.state === 'in') { c.k = Math.min(1, c.k + dt / 1.5); if (c.k >= 1) { c.state = 'wait'; say(c, orderLine(c)); } continue; }
        if (c.state === 'eat') { c.eatT += dt; c.leaveT -= dt; if (c.leaveT <= 0) { c.state = 'out'; doorT = 1; } continue; }
        if (c.state === 'out') { c.k -= dt / 1.2; if (c.k <= 0) slots[i] = null; continue; }
        c.pat -= dt;
        if (!c.angry && c.pat <= 0) { c.angry = true; c.angryT = 0; angryCount++; say(c, pick(LUNCH_LINES.angry)); sfx('bang'); shake = 6; }
        if (c.angry) {
          angryNow++; c.angryT += dt;
          if (Math.random() < dt * 1.2) { shake = Math.max(shake, 4); sfx('punch'); }
          if (c.angryT > 8) {
            ruck += 8; say(c, pick(LUNCH_LINES.storm)); setLater(0.6, () => janet(pick(LUNCH_LINES.janetGit)));
            c.state = 'out'; doorT = 1; queue.push({ kind: c.kind, who: c.who, look: c.look, returning: true });
          }
        }
      }
      ruck = Math.min(100, ruck + angryNow * 5 * dt); maxRuck = Math.max(maxRuck, ruck);
      if (ruck >= 100) lose();
    },
    draw() {
      const rk = ruck / 100;
      lrRoom.fed = fed; lrRoom(t, rk, shake);
      lrDoor(doorT, t);
      lrSign(150, 112);
      // customers, farthest first
      const hover = drag ? custAt(drag.x, drag.y) : null;
      const order = slots.filter(Boolean).sort((a, b) => a.k - b.k);
      for (const c of order) {
        const p = place(c), fade = c.state === 'out' ? Math.min(1, c.k * 3) : Math.min(1, c.k * 4 + 0.2);
        let x = p.x, feet = p.feet, sx = 1, sy = 1;
        const walking = c.state === 'in' || c.state === 'out';
        if (c.angry) { feet -= Math.abs(Math.sin(t * 9)) * 14; x += Math.sin(t * 40) * 4; }                       // stomping mad
        else if (c.state === 'eat') { sy = 1 + Math.sin(c.eatT * 16) * 0.025; sx = 1 - Math.sin(c.eatT * 16) * 0.015; feet -= Math.abs(Math.sin(c.eatT * 5)) * 10; }   // happy chewing bounce
        else if (walking) feet -= Math.abs(Math.sin(t * 9)) * 8;
        else sy = 1 + Math.sin(c.bob) * 0.008;
        if (c === hover) { feet -= 10; }
        ctx.save(); ctx.globalAlpha = fade;
        ctx.translate(x, feet); ctx.scale(sx, sy); ctx.translate(-x, -feet);
        lrPerson(c.who, walking ? t * (CROWD_ART[c.who].fps || 8) : 0, x, feet, 500 * p.s, c.state !== 'out');
        ctx.restore();
        if (c.state === 'eat' && c.eatT < 1.8) lrFood(c.order[0], x - 75 * p.s, feet - 280 * p.s, 0.7, { vegan: c.kind === 'vegan' });
        if (c.angry) {
          for (let k = 0; k < 3; k++) { const ph = (t * 1.5 + k / 3) % 1; ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - ph)})`; ctx.beginPath(); ctx.arc(x + (k - 1) * 40, 190 - ph * 80, 14 + ph * 16, 0, 7); ctx.fill(); }
          bigText('!!', x + 70, 220, 44, '#ff4d2e');
        }
        if (c === hover) { ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); rrect(LR.slots[c.slot] - 105, 180, 210, LR.counterY - 170, 20); ctx.stroke(); ctx.setLineDash([]); }
      }
      lrCounter(shake);
      // order bubbles: what each customer still wants
      for (const c of slots) {
        if (!c || c.state !== 'wait') continue;
        const cx = LR.slots[c.slot], n = c.order.length, bw = 30 + n * 62, bx = cx - bw / 2, by = 72;
        ctx.fillStyle = c.angry ? '#ffd0c0' : '#fff8e6'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(bx, by, bw, 96, 16); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - 10, by + 94); ctx.lineTo(cx, by + 116); ctx.lineTo(cx + 10, by + 94); ctx.fill(); ctx.stroke();
        c.order.forEach((id, k) => {
          const ix = bx + 46 + k * 62, done = c.got.includes(k);
          ctx.save(); if (done) ctx.globalAlpha = 0.35; lrFood(id, ix, by + 46, 0.72, { vegan: c.kind === 'vegan' }); ctx.restore();
          if (done) { ctx.strokeStyle = '#2e8a2a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ix - 14, by + 46); ctx.lineTo(ix - 3, by + 58); ctx.lineTo(ix + 18, by + 30); ctx.stroke(); ctx.lineCap = 'butt'; }
        });
        const pk = clamp(c.pat / c.patMax, 0, 1);
        ctx.fillStyle = 'rgba(60,40,20,0.3)'; rrect(bx + 12, by + 78, bw - 24, 10, 5); ctx.fill();
        ctx.fillStyle = pk > 0.5 ? '#4f9a3a' : pk > 0.25 ? '#e8a13a' : '#c0392b'; if (pk > 0) { rrect(bx + 12, by + 78, (bw - 24) * pk, 10, 5); ctx.fill(); }
      }
      for (const c of slots) if (c && c.sayT > 0 && c.say && c.k > 0.9) { ctx.save(); ctx.globalAlpha = Math.min(1, c.sayT * 3); bubble(c.say, LR.slots[c.slot], 300, 250, false); ctx.restore(); }
      // Janet on our side of the counter: rings her bell when an order goes out
      const ja = INTRO_ANIM.janet;
      if (ja) {
        if (janetGag >= 0 && INTRO_IMG[ja.gag[0]].complete) inFrame(ja.gag, Math.min(2, Math.floor(janetGag * 5) % 3), LR.janetX, H + 10, 440);
        else if (INTRO_IMG[ja.walk[0]].complete) inFrame(ja.walk, 0, LR.janetX, H + 10 - Math.abs(Math.sin(t * 2.2)) * 3, 430, { sy: 1 + Math.sin(t * 2.2) * 0.01 });
        if (janetGag >= 0 && janetGag < 0.6) inBurst(LR.janetX + 70, 330, 'DING!', janetGag / 0.6, '#ffe680');
      }
      // the food you drag up to customers
      for (const { f, b } of FOODB) {
        const on = drag && drag.id === f.id, open = fed >= f.at, isNew = f.id === newest && open;
        ctx.globalAlpha = open ? 1 : 0.45;
        ctx.fillStyle = on ? '#ffe9a8' : isNew ? '#fff0c0' : '#e8c896'; ctx.strokeStyle = on ? '#c0392b' : INK; ctx.lineWidth = on ? 7 : 4; rrect(b.x, b.y, b.w, b.h, 14); ctx.fill(); ctx.stroke();
        lrFood(f.id, b.x + 42, b.y + 36, 0.68);
        ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.font = `bold ${Math.round(16 * Math.min(UI, 1.25))}px Georgia`;
        const words = f.name.split(' '), two = words.length > 1 && ctx.measureText(f.name).width > b.w - 92;
        if (!open) { ctx.fillText('After ' + f.at, b.x + 86, b.y + 26, b.w - 92); ctx.fillText('are fed', b.x + 86, b.y + 48, b.w - 92); }
        else if (two) { ctx.fillText(words.slice(0, -1).join(' '), b.x + 86, b.y + 26, b.w - 92); ctx.fillText(words[words.length - 1], b.x + 86, b.y + 48, b.w - 92); }
        else ctx.fillText(f.name, b.x + 86, b.y + 37, b.w - 92);
        ctx.globalAlpha = 1;
        if (isNew) bigText('NEW', b.x + b.w - 22, b.y + 6, 18, '#ffe14a');
      }
      const full = heart >= LR.heartNeed, hp = full ? 1 + Math.sin(t * 6) * 0.07 : 1;
      ctx.fillStyle = full ? '#ffe0ea' : '#e8c896'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(bHeart.x, bHeart.y, bHeart.w, bHeart.h, 16); ctx.fill(); ctx.stroke();
      const hx = bHeart.x + 62, hy = bHeart.y + 72;
      ctx.save(); ctx.beginPath(); ctx.rect(bHeart.x, hy - 34 + 68 * (1 - heart / LR.heartNeed), 130, 90); ctx.clip(); lrHeart(hx, hy, 2.4 * hp); ctx.restore();
      lrHeart(hx, hy, 2.4 * hp, 'rgba(0,0,0,0)');
      ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `bold ${Math.round(19 * Math.min(UI, 1.15))}px Georgia`;
      ctx.fillText(full ? 'TAP ME!' : 'Motherly', bHeart.x + 118, bHeart.y + 50, 126); ctx.fillText(full ? 'Calm everyone' : 'Intervention', bHeart.x + 118, bHeart.y + 78, 126);
      ctx.font = `italic ${Math.round(15 * Math.min(UI, 1.15))}px Georgia`; ctx.fillText(full ? '' : `${heart} of ${LR.heartNeed} happy`, bHeart.x + 118, bHeart.y + 108, 126);
      if (janetT > 0 && janetSay) { ctx.save(); ctx.globalAlpha = Math.min(1, janetT * 3); bubble(janetSay, LR.janetX + 40, 300, 330); ctx.restore(); }
      for (const f of floats) {
        const k = f.t / f.max;
        if (f.heart) { ctx.save(); ctx.globalAlpha = 1 - k; lrHeart(f.x, f.y, 0.8); ctx.restore(); }
        else if (f.food) lrFood(f.food, inLerp(f.x, f.tx, k), inLerp(f.y, f.ty, k) - Math.sin(k * Math.PI) * 120, 0.8);
      }
      for (const p of pops) { ctx.save(); ctx.globalAlpha = Math.min(1, p.t * 3); bigText(p.txt, p.x, p.y - (1.2 - p.t) * 40, p.s, p.col || '#ffe14a'); ctx.restore(); }
      if (drag && drag.moved) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 16; lrFood(drag.id, drag.x, drag.y - 30, 1.3); ctx.restore(); }
      // top bar
      ctx.fillStyle = 'rgba(26,15,8,0.55)'; ctx.fillRect(0, 0, W, 70);
      lrFood('rb', 40, 40, 0.6);
      bigText(`Fed ${fed} / ${LR.goal + (teach ? 1 : 0)}`, 160, 36, 30);
      bigText('Score ' + score, 400, 36, 28);
      bigText('Ruckus', 660, 36, 26, '#fff3d0');
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(740, 20, 300, 32, 12); ctx.fill(); ctx.stroke();
      if (ruck > 0) { ctx.fillStyle = rk > 0.7 ? '#ff3b20' : rk > 0.4 ? '#f08a20' : '#f5c542'; rrect(742, 22, 296 * rk, 28, 11); ctx.fill(); }
      button(bRetry, '↺'); button(bMenu, '☰');
      // lessons
      if (state === 'play' && tut === 0) {
        const c = slots.find(c => c && c.tut);
        if (c && c.state === 'wait') {
          const b = FOODB[0].b, k = (t * 1.6) % 1;
          ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 8; ctx.globalAlpha = 0.5 + Math.sin(t * 8) * 0.4; rrect(b.x - 8, b.y - 8, b.w + 16, b.h + 16, 22); ctx.stroke(); ctx.globalAlpha = 1;
          hand(b.x + 60, b.y + 30 - (k < 0.5 ? k * 30 : (1 - k) * 30), k > 0.85);
          banner('Tap the Roast Beef to serve the farmer', 500);
        }
      }
      if (state === 'play' && tut === 1) banner('Yee-haw! Give everybody what is in their bubble before the green bar runs out.', 500);
      if (state === 'play' && heartHint > 0 && heartHint < 7) { banner('The heart is full! Tap it to calm everybody down.', 500); hand(bHeart.x + 62, bHeart.y + 40 + Math.sin(t * 8) * 8, false); }
      // the tumbleweed break
      if (tumble) {
        ctx.fillStyle = 'rgba(26,15,8,0.45)'; ctx.fillRect(0, 70, W, H - 70);
        const k = tumble, hop = k.doneT ? Math.abs(Math.sin(t * 9)) * 30 : Math.abs(Math.sin(k.wobble * 5)) * 12;
        lrTumbleweed(k.x, k.y - hop, 110, k.rot, k.hurt, k.band, t);
        if (!k.doneT && Math.abs(k.x - k.tx) < 30 && k.hurt) { banner('Tap the tumbleweed to pull its thorns out!', 540); hand(k.x + 60, k.y + 20 + Math.sin(t * 8) * 8, false); }
        if (k.doneT) for (let i = 0; i < 3; i++) lrHeart(k.x + (i - 1) * 60, k.y - 150 - Math.sin(t * 4 + i) * 10, 1);
        bigText('STOP EVERYTHING!', W / 2, 120, 50, '#ffe14a');
        if (janetT > 0 && janetSay) bubble(janetSay, LR.janetX + 40, 300, 330);
      }
      if (state === 'intro') { ctx.save(); ctx.globalAlpha = Math.min(1, (2.2 - introT) * 2); bigText('LUNCH RUSH!', W / 2, 240, 90, '#ffe14a'); bigText(`Feed the whole town before the Ruckus meter fills!`, W / 2, 330, 36, '#fff3d0'); ctx.restore(); }
      // the end
      endButtons = [];
      if (state === 'over' && endT > 0.8) {
        ctx.fillStyle = 'rgba(26,15,8,0.7)'; ctx.fillRect(0, 0, W, H);
        if (result.won) {
          bigText('The whole town is fed!', W / 2, 120, 64, '#ffe14a');
          drawMedal(W / 2, 270, 62, result.m, t);
          bigText(MEDAL_NAMES[result.m] + ' medal', W / 2, 370, 40, '#fff3d0');
          bigText('Score ' + score + (result.newBest ? '   NEW BEST!' : ''), W / 2, 430, 36);
          bigText(angryCount ? `${angryCount} got hangry · Ruckus peaked at ${Math.round(maxRuck)}%` : 'Nobody got angry. Janet is so proud.', W / 2, 482, 26, '#fff3d0');
        } else {
          const k = Math.min(1, endT - 0.8);
          ctx.save(); ctx.translate(W / 2 + k * 160, -120 + k * 330); ctx.rotate(k * 2.5);
          ctx.fillStyle = '#c8202a'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 40, 150, 30, 0, 0, 7); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-80, 40); ctx.lineTo(-64, -60); ctx.quadraticCurveTo(0, -30, 64, -60); ctx.lineTo(80, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
          inText('RB', 0, 0, 54, '#fff3d0'); ctx.restore();
          bigText('The lunch rush wrecked the RB!', W / 2, 420, 56, '#ffe14a');
          bigText(`You fed ${fed}. Tap the full heart when folks get hangry!`, W / 2, 480, 28, '#fff3d0');
        }
        endButtons = [
          { b: { x: W / 2 - 390, y: 560, w: 240, h: 90 }, label: result.won ? 'Play again' : 'Try again', act: () => go(LunchRush()) },
          { b: { x: W / 2 - 120, y: 560, w: 240, h: 90 }, label: 'Medals', act: () => go(MedalBoard(() => go(LunchMenu()))) },
          { b: { x: W / 2 + 150, y: 560, w: 240, h: 90 }, label: 'Back to town', act: () => go(Menu()) },
        ];
        for (const e of endButtons) button(e.b, e.label);
      }
    },
    down(x, y) {
      dropped = false;
      if (state !== 'play') return;
      for (const { f, b } of FOODB) if (inside(b, x, y)) { if (fed < f.at) { pop(b.x + b.w / 2, b.y - 16, 'Not on the menu yet!', 24, '#fff3d0'); sfx('block'); dropped = true; return; } drag = { id: f.id, x, y, sx: x, sy: y, moved: false }; return; }
    },
    move(x, y) { if (!drag) return; drag.x = x; drag.y = y; if (Math.hypot(x - drag.sx, y - drag.sy) > 20) drag.moved = true; },
    up(x, y) {
      if (!drag) return;
      const d = drag; drag = null;
      if (!d.moved) {   // a tap hands it to whoever ordered it (the most impatient first)
        dropped = true;
        const want = slots.filter(c => c && c.state === 'wait' && c.order.some((o, i) => o === d.id && !c.got.includes(i))).sort((a, b) => a.pat / a.patMax - b.pat / b.patMax)[0];
        if (want) { floats.push({ x: x, y: y - 40, tx: LR.slots[want.slot], ty: 300, t: 0, max: 0.35, food: d.id }); setLater(0.3, () => give(want, d.id)); }
        else { sfx('block'); pop(x, y - 80, 'Nobody ordered that!', 28, '#fff3d0'); }
        return;
      }
      dropped = true; sel = null;
      const c = custAt(x, y); if (c) give(c, d.id); else sfx('swish');
    },
    tap(x, y) {
      if (dropped) { dropped = false; return; }
      if (state === 'over') { if (endT > 1.1) for (const e of endButtons) if (inside(e.b, x, y)) { sfx('swish'); e.act(); return; } return; }
      if (inside(bRetry, x, y)) { go(LunchRush()); return; }
      if (inside(bMenu, x, y)) { go(LunchMenu()); return; }
      if (state === 'tumble') {
        const k = tumble;
        if (k.doneT || Math.abs(k.x - k.tx) > 60) return;
        if (Math.hypot(x - k.x, y - k.y) < 190) {
          k.hurt--; sfx('hop'); pop(k.x + rand(-60, 60), k.y - 130, pick(['Ow!', 'Eep!', 'Ouchie!']), 32);
          if (k.hurt <= 0) { k.band = true; k.doneT = 0.001; sfx('win'); janet(pick(LUNCH_LINES.tumbleDone)); pop(k.x, k.y - 200, 'Motherly +2', 30, '#ffb0c8'); }
        }
        return;
      }
      if (state !== 'play') return;
      if (inside(bHeart, x, y)) { if (heart >= LR.heartNeed) motherly(); else { sfx('block'); pop(bHeart.x + 120, bHeart.y - 20, 'Feed more happy folks first', 24, '#fff3d0'); } return; }
      const c = custAt(x, y);
      if (c) pop(LR.slots[c.slot], 330, 'Tap the food I want!', 26, '#fff3d0');
    },
    // test hooks
    debug: () => ({ state, tut, fed, score, ruck, heart, sel, slots: slots.map(c => c && { who: c.who, state: c.state, order: c.order, got: c.got, angry: c.angry, k: c.k }), queue: queue.length, angryCount }),
    autoServe() { const c = slots.find(c => c && c.state === 'wait'); if (!c || state !== 'play') return false; for (const id of c.order.slice()) give(c, id); return true; },
  };
}

// ---------- the start screen ----------
function LunchMenu() {
  let t = 0;
  const bPlay = { x: W / 2 + 60, y: 520, w: 320, h: 100 }, bBack = { x: 24, y: 610, w: 260, h: 84 };
  return {
    update(dt) { t += dt; },
    draw() {
      lrRoom.fed = 99; lrRoom(t, 0, 0); lrCounter(0);
      ctx.fillStyle = 'rgba(26,15,8,0.78)'; ctx.fillRect(0, 0, W, H);
      const ja = INTRO_ANIM.janet;
      if (ja && INTRO_IMG[ja.gag[0]].complete) inFrame(ja.gag, Math.floor(t * 1.2) % 3, 230, H - 20, 520);
      bigText('LUNCH RUSH', W / 2 + 120, 80, 92, '#ffe14a');
      bigText('at ' + LUNCH_NAME, W / 2 + 120, 150, 36, '#fff3d0');
      const tips = [['rb', 'Tap the food in a bubble and it goes to that customer.'], ['heart', 'Hangry folks raise the Ruckus. Full heart? Tap it to calm everyone!'], ['tumble', `Feed all ${LR.goal} before the Ruckus wrecks the place.`]];
      tips.forEach(([ic, txt], i) => {
        const y = 240 + i * 80;
        if (ic === 'heart') lrHeart(470, y, 1.3); else if (ic === 'tumble') lrTumbleweed(470, y, 32, t, 0, true, t); else lrFood(ic, 470, y, 0.75);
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
