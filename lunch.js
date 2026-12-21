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
  hogs: true,               // Hog Gang customers from Happy Birds
};
const LR_FOODS = [
  { id: 'rb',    name: 'Roast Beef' },
  { id: 'bc',    name: 'Beef & Cheddar' },
  { id: 'fries', name: 'Curly Fries' },
  { id: 'shake', name: 'Shake' },
];
const LR_FAMILY = ['jimmy', 'nancy', 'angel', 'jerry', 'wes', 'german', 'dusty', 'stache'];
const LR_NAMES = { jimmy: 'Marshal Jimmy', nancy: 'Nancy', angel: 'Angel', jerry: 'Jerry Mark', wes: 'Wes', german: 'Germán', dusty: 'Colonel Dusty', stache: 'The Mustache' };
const LR_COWPOKES = [
  { skin: '#e8b48a', hat: '#6b4220', shirt: '#3f6f9a', scarf: '#c0392b', stache: '#5a3a1a' },
  { skin: '#c98c5e', hat: '#2a1a10', shirt: '#7a3a2a', scarf: '#f5d27a', stache: '#2a1a10' },
  { skin: '#f0c8a0', hat: '#c9a06a', shirt: '#4f7a3a', scarf: '#3f8fc0', stache: '#b07a3a', beard: true },
  { skin: '#dba27a', hat: '#8a2a1a', shirt: '#c08a3a', scarf: '#2a4a6a', stache: null },
];
if (typeof TOWN_VOICES !== 'undefined') {
  TOWN_VOICES.cowpoke = { snd: 'aah', pitch: 0.85, speed: 7, wobble: 0.15 };
  if (!TOWN_VOICES.hog) TOWN_VOICES.hog = { snd: 'aah', pitch: 0.8, speed: 7, wobble: 0.3, gruff: 1 };
}
function lrSay(who, text) { try { townBabble(who === 'vegan' || who === 'fussy' ? 'cowpoke' : who, text); } catch (e) {} }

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

// a made-up townsperson (stand-in), drawn from the waist up behind the counter
function lrCowpoke(c, x, top) {
  const v = LR_COWPOKES[(c.look || 0) % LR_COWPOKES.length];
  ctx.save(); ctx.translate(x, top); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  // body
  ctx.fillStyle = v.shirt; ctx.beginPath(); ctx.moveTo(-70, 290); ctx.lineTo(-58, 140); ctx.quadraticCurveTo(0, 118, 58, 140); ctx.lineTo(70, 290); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = v.scarf; ctx.beginPath(); ctx.moveTo(-34, 128); ctx.lineTo(34, 128); ctx.lineTo(0, 175); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (c.kind === 'hog') {
    ctx.fillStyle = '#c8202a'; ctx.beginPath(); ctx.moveTo(-8, 130); ctx.lineTo(8, 130); ctx.lineTo(12, 230); ctx.lineTo(0, 245); ctx.lineTo(-12, 230); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore(); if (typeof hbHog === 'function') hbHog(x, top + 75, 62, Math.sin(c.bob) * 0.05, { dizzy: false }); return;
  }
  // head
  ctx.fillStyle = v.skin; ctx.beginPath(); ctx.ellipse(0, 72, 50, 58, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-4, 88, 13, 11, 0, 0, 7); ctx.fill(); ctx.stroke();   // big nose
  ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 18, 60, 5, 0, 7); ctx.fill(); }
  if (v.beard) { ctx.fillStyle = v.stache; ctx.beginPath(); ctx.moveTo(-46, 82); ctx.quadraticCurveTo(0, 170, 46, 82); ctx.quadraticCurveTo(0, 120, -46, 82); ctx.fill(); ctx.stroke(); }
  if (v.stache) { ctx.fillStyle = v.stache; ctx.beginPath(); ctx.moveTo(0, 100); ctx.quadraticCurveTo(-30, 92, -40, 110); ctx.quadraticCurveTo(-20, 104, 0, 108); ctx.quadraticCurveTo(20, 104, 40, 110); ctx.quadraticCurveTo(30, 92, 0, 100); ctx.fill(); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0, 104, 10, 0.2, Math.PI - 0.2); ctx.stroke(); }
  // hat
  ctx.fillStyle = v.hat; ctx.beginPath(); ctx.ellipse(0, 28, 80, 15, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, 28); ctx.lineTo(-34, -22); ctx.quadraticCurveTo(0, -8, 34, -22); ctx.lineTo(40, 28); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (c.kind === 'vegan') { ctx.fillStyle = '#5cb848'; ctx.beginPath(); ctx.moveTo(20, 10); ctx.quadraticCurveTo(40, -22, 56, -6); ctx.quadraticCurveTo(38, 10, 20, 10); ctx.fill(); ctx.stroke(); }
  ctx.restore();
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
  const mx = 780, my = 64, mw = 400, mh = 250, tilt = ruck > 0.55 ? (ruck - 0.55) * 0.25 : 0;
  ctx.save(); ctx.translate(mx + mw / 2, my); ctx.rotate(tilt);
  ctx.fillStyle = '#2a2a24'; ctx.strokeStyle = '#6b4220'; ctx.lineWidth = 12; rrect(-mw / 2, 0, mw, mh, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f5eccf'; ctx.font = '30px ' + IN_RYE; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MENU', 0, 30);
  LR_FOODS.forEach((f, i) => { const cx = -mw / 2 + 60 + (i % 2) * 200, cy = 90 + Math.floor(i / 2) * 85; lrFood(f.id, cx, cy, 0.62); ctx.fillStyle = '#f5eccf'; ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'left'; ctx.fillText(f.name, cx + 32, cy, 140); });
  ctx.restore();
  // cracks as the Ruckus grows
  if (ruck > 0.3) { ctx.strokeStyle = 'rgba(30,15,5,0.8)'; ctx.lineWidth = 3; const cr = [[90, 60], [1230, 120], [740, 340], [180, 330]];
    cr.slice(0, Math.ceil((ruck - 0.3) / 0.7 * 4)).forEach(([cx, cy], k) => { ctx.beginPath(); ctx.moveTo(cx, cy); for (let j = 1; j < 6; j++) ctx.lineTo(cx + j * 14 * (k % 2 ? -1 : 1), cy + j * 12 + (j % 2) * 10); ctx.stroke(); }); }
  ctx.restore();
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
  // the town: the family plus made-up townsfolk (and a couple of hogs), with the two gag customers in the middle
  const list = LR_FAMILY.map(k => ({ kind: 'fam', who: k }));
  let look = 0;
  while (list.length < LR.goal - 2) list.push(LR.hogs && list.length % 5 === 2 ? { kind: 'hog', who: 'hog' } : { kind: 'cow', who: 'cowpoke', look: look++ });
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  list.splice(7, 0, { kind: 'fussy', who: 'fussy', look: 2 });
  list.splice(12, 0, { kind: 'vegan', who: 'vegan', look: 0 });
  return list;
}

function LunchRush() {
  let t = 0, state = 'intro', endT = 0, introT = 0;
  const queue = lrCustomers();
  const slots = LR.slots.map(() => null);
  let tray = [], fed = 0, score = 0, ruck = 0, maxRuck = 0, angryCount = 0, heart = 0, spawnT = 0.6, shake = 0;
  let janetSay = null, janetT = 0, janetGag = -1, tumble = null, tumbleDone = 0, result = null;
  const pops = [], floats = [];
  const bRetry = { x: W - 168, y: 8, w: 70, h: 56 }, bMenu = { x: W - 88, y: 8, w: 70, h: 56 };
  const FOODB = LR_FOODS.map((f, i) => ({ f, b: { x: 290 + i * 160, y: 545, w: 145, h: 150 } }));
  const bTray = { x: 935, y: 545, w: 215, h: 150 }, bHeart = { x: 1162, y: 545, w: 108, h: 150 };
  let endButtons = [];

  const progress = () => fed / LR.goal;
  function janet(text, gag = false) { janetSay = text; janetT = 2.6; if (gag) janetGag = 0; lrSay('janet', text); }
  function pop(x, y, txt, s = 34, col) { pops.push({ x, y, txt, s, t: 1.2, col }); }
  function makeOrder(c) {
    if (c.kind === 'vegan' || c.kind === 'fussy') return ['rb'];
    const p = progress(), n = p < 0.2 ? 1 : p < 0.55 ? 1 + (Math.random() < 0.6 ? 1 : 0) : 1 + Math.floor(Math.random() * 3);
    const o = []; for (let i = 0; i < n; i++) o.push(pick(LR_FOODS).id); return o.sort();
  }
  function spawn() {
    const free = slots.map((s, i) => s ? -1 : i).filter(i => i >= 0); if (!free.length || !queue.length) return;
    const i = pick(free), c = queue.shift();
    const p = progress(), order = makeOrder(c);
    Object.assign(c, { slot: i, x: W + 160, tx: LR.slots[i], state: 'in', order, patMax: 20 - p * 7 + order.length * 4, angry: false, angryT: 0, say: null, sayT: 0, bob: Math.random() * 6, leaveT: 0 });
    c.pat = c.patMax;
    slots[i] = c;
  }
  function say(c, text) { c.say = text; c.sayT = 2.2; lrSay(c.who, text); }
  function orderLine(c) { const L = LUNCH_LINES.order[c.who] || LUNCH_LINES.order.cowpoke; return c.returning ? pick(LUNCH_LINES.back) : pick(L); }
  function leave(c) { c.state = 'out'; }
  function serve(c) {
    if (!c || c.state !== 'wait') return;
    if (!tray.length) { pop(c.x, 330, 'Tray is empty!', 28, '#fff3d0'); sfx('block'); return; }
    const a = tray.slice().sort().join(','), b = c.order.join(',');
    if (a !== b) { c.pat -= c.patMax * 0.25; say(c, pick(LUNCH_LINES.wrong)); sfx('block'); shake = 4; return; }
    // fed!
    const pts = 100 * c.order.length + (c.angry ? 0 : Math.round(c.pat / c.patMax * 100));
    score += pts; fed++; tray = []; sfx('coin');
    pop(c.x, 300, '+' + pts);
    for (let k = 0; k < 4; k++) floats.push({ x: c.x + rand(-40, 40), y: 280, vy: -rand(60, 120), t: 0, max: 1.2, heart: true });
    c.state = 'eat'; c.leaveT = 1.6;
    if (c.kind === 'fussy') { say(c, LUNCH_LINES.fussyServed); setLater(1.1, () => janet(LUNCH_LINES.fussyJanet)); c.leaveT = 2.6; }
    else if (c.kind === 'vegan') { say(c, LUNCH_LINES.veganServed); setLater(1.1, () => janet(LUNCH_LINES.veganJanet)); c.leaveT = 2.6; }
    else if (c.who === 'german') say(c, '(thumbs up)');
    else say(c, pick(LUNCH_LINES.happy));
    if (!c.angry) heart = Math.min(LR.heartNeed, heart + 1);
    c.angry = false;
    // now and then Janet throws in an extra sandwich
    if (c.kind !== 'fussy' && c.kind !== 'vegan' && Math.random() < 0.22) { setLater(0.5, () => { janet(pick(LUNCH_LINES.janetExtra)); score += 50; pop(c.x, 250, '+50 extra sandwich', 26, '#fff3d0'); floats.push({ x: LR.janetX + 60, y: 380, tx: c.x, ty: 300, t: 0, max: 0.7, food: 'rb' }); }); }
    if (LR.tumbleAt.includes(fed)) setLater(1.2, startTumble);
    if (fed >= LR.goal) setLater(1.4, win);
  }
  const later = [];
  function setLater(s, fn) { later.push({ s, fn }); }
  function motherly() {
    if (heart < LR.heartNeed || state !== 'play') return;
    heart = 0; janet(LUNCH_LINES.motherly, true); sfx('win');
    for (const c of slots) if (c && c.state === 'wait') { c.pat = c.patMax; c.angry = false; c.angryT = 0; for (let k = 0; k < 3; k++) floats.push({ x: c.x + rand(-50, 50), y: 260, vy: -rand(50, 110), t: 0, max: 1.4, heart: true }); }
    ruck = Math.max(0, ruck - 20);
  }
  function startTumble() {
    if (state !== 'play') return;
    state = 'tumble'; tumble = { x: -120, y: 330, tx: 640, rot: 0, hurt: 3, band: false, doneT: 0, wobble: 0 };
    janet(LUNCH_LINES.tumbleIn);
  }
  function win() {
    if (state === 'over') return;
    state = 'over'; endT = 0; result = lunchResult(score + Math.round(500 * (1 - ruck / 100)), maxRuck, angryCount);
    score += Math.round(500 * (1 - ruck / 100)); result.won = true; janet(LUNCH_LINES.win, true); sfx('win');
  }
  function lose() {
    if (state === 'over') return;
    state = 'over'; endT = 0; result = { won: false }; janet(LUNCH_LINES.lose); sfx('bang'); shake = 14;
  }

  return {
    update(dt) {
      t += dt; endT += dt; shake = Math.max(0, shake - dt * 20);
      janetT = Math.max(0, janetT - dt); if (janetGag >= 0) { janetGag += dt; if (janetGag > 1.6) janetGag = -1; }
      for (const p of pops) p.t -= dt; for (let i = pops.length - 1; i >= 0; i--) if (pops[i].t <= 0) pops.splice(i, 1);
      for (const f of floats) { f.t += dt; if (f.vy) f.y += f.vy * dt; } for (let i = floats.length - 1; i >= 0; i--) if (floats[i].t > floats[i].max) floats.splice(i, 1);
      if (state === 'intro') { introT += dt; if (introT > 0.2 && !janetSay) janet(pick(LUNCH_LINES.janetStart)); if (introT > 2.2) state = 'play'; return; }
      if (state === 'over') { for (const c of slots) if (c) { c.bob += dt * 3; } return; }
      for (let i = later.length - 1; i >= 0; i--) { later[i].s -= dt; if (later[i].s <= 0) { const fn = later[i].fn; later.splice(i, 1); fn(); } }
      if (state === 'tumble') {
        const k = tumble;
        if (k.doneT > 0) { k.doneT += dt; if (k.doneT > 1.4) { k.x -= 520 * dt; k.rot -= dt * 8; if (k.x < -160) { tumble = null; state = 'play'; tumbleDone++; heart = Math.min(LR.heartNeed, heart + 2); } } }
        else { k.x += (k.tx - k.x) * Math.min(1, dt * 2.2); k.rot += (k.tx - k.x) * dt * 0.01; k.wobble += dt; }
        return;   // everything else stops
      }
      // customers arrive
      spawnT -= dt;
      if (spawnT <= 0 && queue.length) { spawn(); spawnT = 3.6 - progress() * 1.9; }
      let angryNow = 0;
      for (let i = 0; i < slots.length; i++) {
        const c = slots[i]; if (!c) continue;
        c.bob += dt * 3; c.sayT = Math.max(0, c.sayT - dt);
        if (c.state === 'in') { c.x += (c.tx - c.x) * Math.min(1, dt * 4); if (Math.abs(c.x - c.tx) < 4) { c.x = c.tx; c.state = 'wait'; say(c, orderLine(c)); } continue; }
        if (c.state === 'eat') { c.leaveT -= dt; if (c.leaveT <= 0) leave(c); continue; }
        if (c.state === 'out') { c.x += 700 * dt; if (c.x > W + 200) slots[i] = null; continue; }
        // waiting
        c.pat -= dt;
        if (!c.angry && c.pat <= 0) { c.angry = true; c.angryT = 0; angryCount++; say(c, pick(LUNCH_LINES.angry)); sfx('bang'); shake = 6; }
        if (c.angry) {
          angryNow++; c.angryT += dt;
          if (Math.random() < dt * 1.2) { shake = Math.max(shake, 4); sfx('punch'); }   // bangs on the counter
          if (c.angryT > 8) {   // storms out, comes back later
            ruck += 8; say(c, pick(LUNCH_LINES.storm)); setLater(0.6, () => janet(pick(LUNCH_LINES.janetGit)));
            c.state = 'out'; queue.push({ kind: c.kind, who: c.who, look: c.look, returning: true });
          }
        }
      }
      ruck = Math.min(100, ruck + angryNow * 5 * dt); maxRuck = Math.max(maxRuck, ruck);
      if (ruck >= 100) lose();
    },
    draw() {
      const rk = ruck / 100;
      lrRoom(t, rk, shake);
      lrSign(150, 112);
      // customers
      const hits = [];
      for (const c of slots) {
        if (!c) continue;
        const x = c.x + (c.angry ? Math.sin(t * 40) * 4 : 0), moving = c.state === 'in' || c.state === 'out';
        if (c.kind === 'fam') {
          const a = INTRO_ANIM[c.who], h = c.who === 'stache' ? 380 : LR.h;
          if (a && INTRO_IMG[a.walk[0]].complete) inFrame(a.walk, moving ? Math.floor(t * 8) % 4 : 0, x, LR.feetY, h, { sy: 1 + Math.sin(c.bob) * 0.008 });
        } else lrCowpoke(c, x, 190 + Math.sin(c.bob) * 2);
        if (c.angry) {   // steam and an angry mark
          for (let k = 0; k < 3; k++) { const ph = (t * 1.5 + k / 3) % 1; ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - ph)})`; ctx.beginPath(); ctx.arc(x + (k - 1) * 40, 190 - ph * 80, 14 + ph * 16, 0, 7); ctx.fill(); }
          bigText('!!', x + 70, 220, 44, '#ff4d2e');
        }
        if (c.state === 'wait') hits.push({ c, box: { x: c.x - 105, y: 60, w: 210, h: LR.counterY - 40 } });
      }
      lrCounter(shake);
      // order bubbles
      for (const c of slots) {
        if (!c || c.state !== 'wait') continue;
        const n = c.order.length, bw = 30 + n * 62, bx = c.x - bw / 2, by = 72;
        ctx.fillStyle = c.angry ? '#ffd0c0' : '#fff8e6'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(bx, by, bw, 96, 16); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(c.x - 10, by + 94); ctx.lineTo(c.x, by + 116); ctx.lineTo(c.x + 10, by + 94); ctx.fill(); ctx.stroke();
        c.order.forEach((id, k) => lrFood(id, bx + 46 + k * 62, by + 46, 0.72, { vegan: c.kind === 'vegan' }));
        const pk = clamp(c.pat / c.patMax, 0, 1);
        ctx.fillStyle = 'rgba(60,40,20,0.3)'; rrect(bx + 12, by + 78, bw - 24, 10, 5); ctx.fill();
        ctx.fillStyle = pk > 0.5 ? '#4f9a3a' : pk > 0.25 ? '#e8a13a' : '#c0392b'; if (pk > 0) { rrect(bx + 12, by + 78, (bw - 24) * pk, 10, 5); ctx.fill(); }
      }
      // what customers say
      for (const c of slots) if (c && c.sayT > 0 && c.say) { ctx.save(); ctx.globalAlpha = Math.min(1, c.sayT * 3); bubble(c.say, c.x, 300, 250, false); ctx.restore(); }
      // Janet, on our side of the counter
      const ja = INTRO_ANIM.janet;
      if (ja) {
        if (janetGag >= 0 && INTRO_IMG[ja.gag[0]].complete) inFrame(ja.gag, Math.min(2, Math.floor(janetGag * 4) % 3), LR.janetX, H + 10, 430);
        else if (INTRO_IMG[ja.walk[0]].complete) inFrame(ja.walk, 0, LR.janetX, H + 10, 430, { sy: 1 + Math.sin(t * 2) * 0.006 });
      }
      // food buttons, tray, heart
      for (const { f, b } of FOODB) {
        ctx.fillStyle = '#e8c896'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(b.x, b.y, b.w, b.h, 16); ctx.fill(); ctx.stroke();
        lrFood(f.id, b.x + b.w / 2, b.y + 64, 1.05);
        ctx.fillStyle = INK; ctx.font = `bold ${Math.round(17 * Math.min(UI, 1.2))}px Georgia`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(f.name, b.x + b.w / 2, b.y + 128, b.w - 10);
      }
      ctx.fillStyle = '#c9c0b0'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(bTray.x, bTray.y, bTray.w, bTray.h, 20); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b0a898'; rrect(bTray.x + 12, bTray.y + 12, bTray.w - 24, bTray.h - 24, 14); ctx.fill();
      tray.forEach((id, k) => lrFood(id, bTray.x + 44 + k * 64, bTray.y + 68, 0.78));
      ctx.fillStyle = INK; ctx.font = `italic ${Math.round(16 * Math.min(UI, 1.2))}px Georgia`; ctx.textAlign = 'center';
      ctx.fillText(tray.length ? 'tap tray to empty it' : 'TRAY: tap food', bTray.x + bTray.w / 2, bTray.y + 132);
      const full = heart >= LR.heartNeed;
      ctx.fillStyle = full ? '#ffe0ea' : '#e8c896'; ctx.strokeStyle = INK; rrect(bHeart.x, bHeart.y, bHeart.w, bHeart.h, 16); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.rect(bHeart.x, bHeart.y + 75 - 34 + 68 * (1 - heart / LR.heartNeed), bHeart.w, 80); ctx.clip(); lrHeart(bHeart.x + bHeart.w / 2, bHeart.y + 70, 2.3 * (full ? 1 + Math.sin(t * 6) * 0.06 : 1)); ctx.restore();
      lrHeart(bHeart.x + bHeart.w / 2, bHeart.y + 70, 2.3 * (full ? 1 + Math.sin(t * 6) * 0.06 : 1), 'rgba(0,0,0,0)');
      ctx.fillStyle = INK; ctx.font = `bold ${Math.round(14 * Math.min(UI, 1.2))}px Georgia`; ctx.fillText(full ? 'TAP! Mom mode' : 'Motherly', bHeart.x + bHeart.w / 2, bHeart.y + 128, bHeart.w - 8);
      // Janet's words
      if (janetT > 0 && janetSay) { ctx.save(); ctx.globalAlpha = Math.min(1, janetT * 3); bubble(janetSay, LR.janetX + 40, 300, 330); ctx.restore(); }
      // flying stuff
      for (const f of floats) {
        const k = f.t / f.max;
        if (f.heart) { ctx.save(); ctx.globalAlpha = 1 - k; lrHeart(f.x, f.y, 0.8); ctx.restore(); }
        else if (f.food) lrFood(f.food, inLerp(f.x, f.tx, k), inLerp(f.y, f.ty, k) - Math.sin(k * Math.PI) * 120, 0.8);
      }
      for (const p of pops) { ctx.save(); ctx.globalAlpha = Math.min(1, p.t * 3); bigText(p.txt, p.x, p.y - (1.2 - p.t) * 40, p.s, p.col || '#ffe14a'); ctx.restore(); }
      // top bar
      ctx.fillStyle = 'rgba(26,15,8,0.55)'; ctx.fillRect(0, 0, W, 70);
      lrFood('rb', 40, 40, 0.6);
      bigText(`Fed ${fed} / ${LR.goal}`, 160, 36, 30);
      bigText('Score ' + score, 400, 36, 28);
      bigText('Ruckus', 660, 36, 26, '#fff3d0');
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(740, 20, 300, 32, 12); ctx.fill(); ctx.stroke();
      if (ruck > 0) { ctx.fillStyle = rk > 0.7 ? '#ff3b20' : rk > 0.4 ? '#f08a20' : '#f5c542'; rrect(742, 22, 296 * rk, 28, 11); ctx.fill(); }
      button(bRetry, '↺'); button(bMenu, '☰');
      // the tumbleweed break
      if (tumble) {
        ctx.fillStyle = 'rgba(26,15,8,0.45)'; ctx.fillRect(0, 70, W, H - 70);
        const k = tumble, hop = k.doneT ? Math.abs(Math.sin(t * 9)) * 30 : Math.abs(Math.sin(k.wobble * 5)) * 12;
        lrTumbleweed(k.x, k.y - hop, 110, k.rot, k.hurt, k.band, t);
        if (!k.doneT && Math.abs(k.x - k.tx) < 30) {
          bigText(k.hurt ? 'Tap to pull the thorns out!' : '', W / 2, 520, 40, '#fff3d0');
        }
        if (k.doneT) for (let i = 0; i < 3; i++) lrHeart(k.x + (i - 1) * 60, k.y - 150 - Math.sin(t * 4 + i) * 10, 1);
        bigText('STOP EVERYTHING!', W / 2, 120, 50, '#ffe14a');
        if (janetT > 0 && janetSay) { bubble(janetSay, LR.janetX + 40, 300, 330); }
      }
      // intro card
      if (state === 'intro') { ctx.save(); ctx.globalAlpha = Math.min(1, (2.2 - introT) * 2); bigText('LUNCH RUSH!', W / 2, 240, 90, '#ffe14a'); bigText(`Feed all ${LR.goal} hungry folks!`, W / 2, 330, 40, '#fff3d0'); ctx.restore(); }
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
          // the giant RB hat tumbles down past the window
          const k = Math.min(1, endT - 0.8);
          ctx.save(); ctx.translate(W / 2 + k * 160, -120 + k * 330); ctx.rotate(k * 2.5);
          ctx.fillStyle = '#c8202a'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 40, 150, 30, 0, 0, 7); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-80, 40); ctx.lineTo(-64, -60); ctx.quadraticCurveTo(0, -30, 64, -60); ctx.lineTo(80, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
          inText('RB', 0, 0, 54, '#fff3d0'); ctx.restore();
          bigText('The lunch rush wrecked the RB!', W / 2, 420, 56, '#ffe14a');
          bigText(`You fed ${fed} of ${LR.goal}. Use the heart when folks get hangry!`, W / 2, 480, 28, '#fff3d0');
        }
        endButtons = [
          { b: { x: W / 2 - 390, y: 560, w: 240, h: 90 }, label: result.won ? 'Play again' : 'Try again', act: () => go(LunchRush()) },
          { b: { x: W / 2 - 120, y: 560, w: 240, h: 90 }, label: 'Medals', act: () => go(MedalBoard(() => go(LunchMenu()))) },
          { b: { x: W / 2 + 150, y: 560, w: 240, h: 90 }, label: 'Back to town', act: () => go(Menu()) },
        ];
        for (const e of endButtons) button(e.b, e.label);
      }
      this.hits = hits;
    },
    tap(x, y) {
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
      for (const { f, b } of FOODB) if (inside(b, x, y)) { if (tray.length < 3) { tray.push(f.id); sfx('swish'); } else { sfx('block'); pop(bTray.x + bTray.w / 2, bTray.y - 20, 'Tray is full!', 26, '#fff3d0'); } return; }
      if (inside(bTray, x, y)) { if (tray.length) { tray = []; sfx('block'); } return; }
      if (inside(bHeart, x, y)) { if (heart >= LR.heartNeed) motherly(); else { sfx('block'); pop(bHeart.x + 40, bHeart.y - 20, 'Feed more folks first', 24, '#fff3d0'); } return; }
      for (const h of (this.hits || [])) if (inside(h.box, x, y)) { serve(h.c); return; }
    },
    // test hooks
    debug: () => ({ state, fed, score, ruck, heart, tray: tray.slice(), slots: slots.map(c => c && { who: c.who, state: c.state, order: c.order, angry: c.angry }), queue: queue.length, angryCount }),
    autoServe() { const c = slots.find(c => c && c.state === 'wait'); if (!c || state !== 'play') return false; tray = c.order.slice(); serve(c); return true; },
  };
}

// ---------- the start screen ----------
function LunchMenu() {
  let t = 0;
  const bPlay = { x: W / 2 + 60, y: 520, w: 320, h: 100 }, bBack = { x: 24, y: 610, w: 260, h: 84 };
  return {
    update(dt) { t += dt; },
    draw() {
      lrRoom(t, 0, 0); lrCounter(0);
      ctx.fillStyle = 'rgba(26,15,8,0.78)'; ctx.fillRect(0, 0, W, H);
      const ja = INTRO_ANIM.janet;
      if (ja && INTRO_IMG[ja.gag[0]].complete) inFrame(ja.gag, Math.floor(t * 1.2) % 3, 230, H - 20, 520);
      bigText('LUNCH RUSH', W / 2 + 120, 80, 92, '#ffe14a');
      bigText('at ' + LUNCH_NAME, W / 2 + 120, 150, 36, '#fff3d0');
      const tips = [['rb', 'Tap the food each customer wants, then tap them to serve.'], ['heart', 'Hangry folks raise the Ruckus. Full heart? Tap it: Motherly Intervention!'], ['tumble', `Feed all ${LR.goal} before the Ruckus wrecks the place.`]];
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
