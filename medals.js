// =====================================================================
//  THE SAVAGE BASTARD  -  medals, best scores, and how Allen Gulch changes
//  Bronze / silver / gold for every game. Earning medals changes Main Street.
// =====================================================================

// ---------- MEDAL RULES: what each game asks for (edit the words freely) ----------
const MEDAL_NAMES = ['', 'Bronze', 'Silver', 'Gold'];
const MEDAL_GAMES = [
  { key: 'lake', who: 'jimmy', title: 'Lake Day',
    goals: ['Make it down the dock', 'Grab 8 wax tins', 'Grab all 11 tins without getting hit'] },
  { key: 'jerry', who: 'jerry', title: 'Hey, Loser!',
    goals: ['Wash his mouth out', 'Win before he gets 2 lines out', "Win before he finishes a single line"] },
  { key: 'birds', who: 'german', title: 'Happy Birds',
    goals: ['Beat all 5 levels', 'Earn 10 stars', 'Earn all 15 stars'] },
  { key: 'lunch', who: 'janet', title: 'Lunch Rush',
    goals: ['Feed the whole town', 'Feed the town with the Ruckus under half', 'Feed the town without anyone getting hangry'] },
  { key: 'remedy', who: 'angel', title: 'Pick Your Poison',
    goals: ['Cure all 10 patients', 'Earn 20 stars', 'Earn all 30 stars'] },
  { key: 'fixer', who: 'house', title: 'Carlsbad',
    goals: ['Move out of the house', 'Move out by age 20', 'Move out at 18'] },
  { key: 'stroll', who: 'wes', title: 'A Stroll in the Park',
    goals: ['Make it to Florida', 'Turn back all 22 neighbors', 'All 22, with one hand laid on him at most'] },
  ...(RC_LIVE ? [{ key: 'race', who: 'dusty', title: 'The Colonel Sanders',
    goals: ['Finish the race', 'Finish in 1st place', 'Finish 1st with 35 presents'] }] : []),
];
const LAKE_TINS = 11;

// (What people say after medals, MEDAL_LINES, is in lines.js)
// ---------- the numbers ----------
function medalOf(key) {
  if (key === 'birds') {
    const sv = save.birds; if (!sv || !save.birdsDone) return 0;
    const st = sv.stars.reduce((a, b) => a + (b || 0), 0);
    return st >= 15 ? 3 : st >= 10 ? 2 : 1;
  }
  // games finished before medals existed count as bronze
  const done = key === 'lake' ? save.lakeDone : key === 'jerry' ? save.jerryDone : key === 'lunch' ? save.lunchDone : key === 'fixer' ? save.fixerDone : key === 'remedy' ? save.remedyDone : key === 'stroll' ? save.strollDone : key === 'race' ? save.raceDone : false;
  return Math.max((save.medals && save.medals[key]) || 0, done ? 1 : 0);
}
function medalTotal() { return MEDAL_GAMES.reduce((a, g) => a + medalOf(g.key), 0); }
function bestText(key) {
  if (key === 'lake') { const b = save.lakeBest; return b ? `Best: ${b.tins} of ${LAKE_TINS} tins, hit ${b.hits} time${b.hits === 1 ? '' : 's'}` : save.lakeDone ? 'Play again to record a best score' : 'Not played yet'; }
  if (key === 'jerry') { const b = save.jerryBest; return b ? `Best: washed in ${b.throws} throws, ${b.lines} line${b.lines === 1 ? '' : 's'} out` : save.jerryDone ? 'Play again to record a best score' : 'Not played yet'; }
  if (key === 'lunch') { const b = save.lunch; return b && b.best ? `Best: ${b.best.toLocaleString()} points` : 'Not played yet'; }
  if (key === 'remedy') { const n = save.remedy ? rxStarsTotal() : 0; return n ? `Best: ${n} of 30 stars` : 'Not played yet'; }
  if (key === 'fixer') { const b = save.fixer; return b && b.best ? `Best: moved out at age ${b.best}` : 'Not played yet'; }
  if (key === 'stroll') { const b = save.stroll; return b ? `Best: ${b.healed} of 22 turned back, hands laid on: ${b.touched}` : 'Not played yet'; }
  if (key === 'race') { const b = save.race; return b ? `Best: ${RC_TH[b.place]} place, ${b.gifts} presents` : 'Not played yet'; }
  const sv = save.birds; if (!sv) return 'Not played yet';
  const st = sv.stars.reduce((a, b) => a + (b || 0), 0), sc = sv.best.reduce((a, b) => a + (b || 0), 0);
  return `Best: ${st} of 15 stars, ${sc.toLocaleString()} points`;
}
function nextGoal(key) {
  const g = MEDAL_GAMES.find(m => m.key === key), m = medalOf(key);
  return m >= 3 ? 'All medals won!' : (m ? 'Next: ' : '') + g.goals[m];
}
// called by the games when you win
function medalAward(key, medal) {
  if (!save.medals) save.medals = {};
  save.medals[key] = Math.max(save.medals[key] || 0, medal); persist();
}
function lakeResult(tins, hits) {
  const b = save.lakeBest;
  if (!b || tins > b.tins || (tins === b.tins && hits < b.hits)) save.lakeBest = { tins, hits };
  medalAward('lake', tins >= LAKE_TINS && hits === 0 ? 3 : tins >= 8 ? 2 : 1);
}
function jerryResult(throws, lines) {
  const b = save.jerryBest;
  if (!b || lines < b.lines || (lines === b.lines && throws < b.throws)) save.jerryBest = { throws, lines };
  medalAward('jerry', lines === 0 ? 3 : lines <= 1 ? 2 : 1);
}

// ---------- Jerry Mark's medal: a big fat beard (bronze, silver or gold) ----------
// (x, y) = middle of the beard, r = half its width. The mustache part sits at y - r * 0.55.
const BEARD_IMG = new Image(); BEARD_IMG.src = 'beards.webp?v=1';   // Gemini's beards: bronze, silver, gold (art/beard/)
const BEARD_CELL = [398, 401], BEARD_MOUTH = [0.497, 0.374];        // where the mouth hole is in each cell
function drawBeardMedal(x, y, r, m, t = 0) {
  if (BEARD_IMG.naturalWidth) {   // the mouth hole lands at (x, y - r * 0.3)
    const w = r * 2.2, h = w * BEARD_CELL[1] / BEARD_CELL[0], c = Math.max(1, m) - 1;
    ctx.save(); if (!m) { ctx.globalAlpha = 0.28; ctx.filter = 'grayscale(1) brightness(0.5)'; }
    ctx.drawImage(BEARD_IMG, c * BEARD_CELL[0], 0, BEARD_CELL[0], BEARD_CELL[1], x - w * BEARD_MOUTH[0], y - r * 0.3 - h * BEARD_MOUTH[1], w, h);
    ctx.restore();
    if (m && (t * 0.6) % 3 < 1) {   // a glint
      const k = (t * 0.6) % 3; ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI) * 0.8; ctx.fillStyle = '#fff';
      const gx = x - r * 0.6 + k * r * 1.2, gy = y + r * 0.2; ctx.translate(gx, gy); ctx.rotate(0.7);
      ctx.fillRect(-r * 0.03, -r * 0.18, r * 0.06, r * 0.36); ctx.rotate(-1.4); ctx.fillRect(-r * 0.03, -r * 0.12, r * 0.06, r * 0.24); ctx.restore();
    }
    return;
  }
  const col = [['rgba(60,40,20,0.3)', 'rgba(60,40,20,0.3)'], ['#e0a46a', '#8a4f22'], ['#f2f2f2', '#8c959f'], ['#ffe27a', '#c08a10']][m];
  ctx.save(); ctx.translate(x, y);
  const lumps = [];
  for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; lumps.push([Math.cos(a) * r * 0.78, -r * 0.2 + Math.sin(a) * r * 0.95, r * (0.3 + (i % 2) * 0.05)]); }
  lumps.push([0, r * 0.15, r * 0.7], [-r * 0.55, -r * 0.35, r * 0.32], [r * 0.55, -r * 0.35, r * 0.32]);
  // outline first (fat), then the fill on top, so only the outside edge shows
  ctx.fillStyle = INK; for (const [lx, ly, lr] of lumps) { ctx.beginPath(); ctx.arc(lx, ly, lr + Math.max(2, r * 0.07), 0, 7); ctx.fill(); }
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, r * 0.1, r * 1.2); g.addColorStop(0, m ? '#fff' : col[0]); g.addColorStop(0.35, col[0]); g.addColorStop(1, col[1]);
  ctx.fillStyle = g; for (const [lx, ly, lr] of lumps) { ctx.beginPath(); ctx.arc(lx, ly, lr, 0, 7); ctx.fill(); }
  if (m) {
    // curls, then a handlebar mustache across the top
    ctx.strokeStyle = col[1]; ctx.lineWidth = Math.max(1.5, r * 0.06); ctx.lineCap = 'round';
    for (const [cx, cy] of [[-0.4, 0.15], [0.35, 0.2], [0, 0.45], [-0.25, 0.6], [0.3, 0.55], [0, 0.05]]) { ctx.beginPath(); ctx.arc(cx * r, cy * r, r * 0.13, 0.3, 3.6); ctx.stroke(); }
    ctx.fillStyle = col[1]; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, r * 0.05);
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -r * 0.5); ctx.bezierCurveTo(sd * r * 0.35, -r * 0.78, sd * r * 0.85, -r * 0.6, sd * r * 1.0, -r * 0.85); ctx.bezierCurveTo(sd * r * 0.95, -r * 0.4, sd * r * 0.4, -r * 0.25, 0, -r * 0.42); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    const sh = (t * 0.6) % 3;   // shine
    if (sh < 1) { ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-r * 0.9 + sh * r * 1.8, r * 0.1, r * 0.12, r * 0.8, 0.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  }
  ctx.restore();
}

// ---------- drawing a medal ----------
function drawMedal(x, y, r, m, t = 0) {
  const col = [null, ['#e0a46a', '#a0612e'], ['#f2f2f2', '#9aa3ad'], ['#ffe27a', '#d19a1c']][m];
  ctx.save(); ctx.translate(x, y);
  // ribbon
  ctx.fillStyle = m ? '#b8322a' : 'rgba(60,40,20,0.3)'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.08);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * r * 0.15, -r * 0.6); ctx.lineTo(s * r * 0.65, -r * 1.55); ctx.lineTo(s * r * 0.2, -r * 1.55); ctx.lineTo(-s * r * 0.2, -r * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  if (!m) { ctx.fillStyle = 'rgba(60,40,20,0.3)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.setLineDash([r * 0.2, r * 0.15]); ctx.stroke(); ctx.restore(); return; }
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); g.addColorStop(0, '#fff'); g.addColorStop(0.35, col[0]); g.addColorStop(1, col[1]);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  // a little mustache stamped on it
  ctx.fillStyle = col[1]; ctx.beginPath();
  ctx.moveTo(0, -r * 0.05); ctx.bezierCurveTo(r * 0.25, -r * 0.35, r * 0.6, -r * 0.2, r * 0.62, r * 0.12); ctx.bezierCurveTo(r * 0.45, -r * 0.05, r * 0.25, r * 0.2, 0, r * 0.12);
  ctx.bezierCurveTo(-r * 0.25, r * 0.2, -r * 0.45, -r * 0.05, -r * 0.62, r * 0.12); ctx.bezierCurveTo(-r * 0.6, -r * 0.2, -r * 0.25, -r * 0.35, 0, -r * 0.05); ctx.fill();
  // shine
  const sh = (t * 0.6) % 3;
  if (sh < 1) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.rotate(0.6); ctx.fillRect(-r * 1.5 + sh * r * 3, -r * 1.5, r * 0.25, r * 3); ctx.restore(); }
  ctx.restore();
}

// ---------- the medal board (wooden button on Main Street) ----------
function MedalBoard(back) {
  let t = 0; const bBack = { x: W / 2 - 150, y: H - 100, w: 300, h: 78 };
  return {
    update(dt) { t += dt; },
    draw() {
      townBackground(1500, 6);
      ctx.fillStyle = 'rgba(26,15,8,0.55)'; ctx.fillRect(0, 0, W, H);
      inText('Allen Gulch Medals', W / 2, 62, 56, '#ffe7a8');
      const two = MEDAL_GAMES.length > 5, rows = two ? Math.ceil(MEDAL_GAMES.length / 2) : MEDAL_GAMES.length;   // two columns once there are more than five games
      const step = Math.min(158, 498 / rows), rh = step - 10, k = rh / 140, fk = Math.min(1, k + 0.08), bw = two ? 600 : W - 180;
      MEDAL_GAMES.forEach((g, i) => {
        const x = two ? 30 + (i % 2) * 620 : 90, y = 108 + (two ? Math.floor(i / 2) : i) * step, m = medalOf(g.key), tx = x + (two ? 196 : 310), tw = bw - (two ? 210 : 340), mk = two ? 0.74 : 1;
        ctx.fillStyle = 'rgba(244,228,188,0.95)'; ctx.strokeStyle = INK; ctx.lineWidth = 5; rrect(x, y, bw, rh, 16); ctx.fill(); ctx.stroke();
        for (let q = 1; q <= 3; q++) (g.key === 'jerry' ? drawBeardMedal : drawMedal)(x + 60 * mk + (q - 1) * 78 * mk, y + 88 * k, 28 * k * mk, m >= q ? q : 0, t + q);
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK;
        ctx.font = `${Math.round((two ? 29 : 36) * fk * Math.min(UI, 1.15))}px ${IN_RYE}`; ctx.fillText(g.title + (m && !two ? '  ·  ' + MEDAL_NAMES[m] : ''), tx, y + 34 * k, tw);
        ctx.font = `bold ${Math.round((two ? 20 : 24) * fk * UI)}px Georgia, serif`; ctx.fillStyle = m >= 3 ? '#8a6a00' : '#6b2a10'; ctx.fillText(nextGoal(g.key), tx, y + 76 * k, tw);
        ctx.font = `italic ${Math.round((two ? 18 : 21) * fk * UI)}px Georgia, serif`; ctx.fillStyle = '#5a3a1a'; ctx.fillText(bestText(g.key), tx, y + 112 * k, tw);
      });
      button(bBack, 'Back to town');
    },
    tap(x, y) { if (inside(bBack, x, y) || t > 0.4 && y > H - 110) { sfx('swish'); back(); } },
  };
}

// ---------- Main Street changes ----------
// Each change: which game, which medal, where it is in the painting (x for the camera), and how to draw it (world coords).
const TOWN_CHANGES = [
  { id: 'lake1', game: 'lake', m: 1, x: 300, note: 'A fishing pole by the jail' },
  { id: 'lake2', game: 'lake', m: 2, x: 270, note: "Jimmy's trophy fish on the jail roof" },
  { id: 'lake3', game: 'lake', m: 3, x: 270, note: 'A gold star on the jail roof' },
  { id: 'jerry1', game: 'jerry', m: 1, x: 1400, note: 'A crate of Lava soap' },
  { id: 'birds1', game: 'birds', m: 1, x: 2200, note: 'A clay bird on the blacksmith roof' },
  { id: 'birds2', game: 'birds', m: 2, x: 2200, note: "Germán's birds move in" },
  { id: 'birds3', game: 'birds', m: 3, x: 2640, note: 'A hog is hiding in the hayloft' },
  { id: 'lunch1', game: 'lunch', m: 1, x: 1650, note: "A sandwich board at Janet's" },
  { id: 'lunch2', game: 'lunch', m: 2, x: 1720, note: "Janet's wins Best in the West" },
  { id: 'lunch3', game: 'lunch', m: 3, x: 1800, note: 'The tumbleweed moved in' },
  { id: 'fixer1', game: 'fixer', m: 1, x: 3140, note: 'A Franklin stove on the lawn' },
  { id: 'fixer2', game: 'fixer', m: 2, x: 3480, note: 'A fort, almost finished' },
  { id: 'fixer3', game: 'fixer', m: 3, x: 3600, note: 'A pile of perfectly good stuff' },
  { id: 'stroll1', game: 'stroll', m: 1, x: 2130, note: "Tomatoes at the blacksmith's" },
  { id: 'stroll3', game: 'stroll', m: 3, x: 2380, note: 'A horseless carriage behind the shop' },
];
function townChangesOn() { return TOWN_CHANGES.filter(c => medalOf(c.game) >= c.m); }
function townChangesNew() { const seen = save.townSeen || []; return townChangesOn().filter(c => !seen.includes(c.id)); }
function townChangesSeen(list) { save.townSeen = Array.from(new Set((save.townSeen || []).concat(list.map(c => c.id)))); persist(); }

// little drawing helpers, all in painting coordinates (k = painting -> screen scale)
function tcLava(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = '#4f9a3a'; ctx.strokeStyle = INK; ctx.lineWidth = 3; rrect(-26, -13, 52, 26, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8f2c0'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LAVA', 0, 1);
  ctx.restore();
}
function tcFish(x, y, s, wig) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 2 + wig); ctx.scale(s, s);
  ctx.fillStyle = '#8fb3c4'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, 30, 13, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(46, -13); ctx.lineTo(46, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-17, -3, 3, 0, 7); ctx.fill();
  ctx.restore();
}
function tcStar(x, y, r, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.5) * 0.06);
  ctx.shadowColor = 'rgba(255,220,90,0.9)'; ctx.shadowBlur = 25 + Math.sin(t * 3) * 10;
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r); g.addColorStop(0, '#fff6c0'); g.addColorStop(0.5, '#ffd23a'); g.addColorStop(1, '#c48a10');
  ctx.fillStyle = g; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath();
  for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
  for (let q = 0; q < 5; q++) { const a = -Math.PI / 2 + q * Math.PI * 2 / 5; ctx.fillStyle = '#fff3c0'; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, r * 0.09, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function tcSlipper(x, y, rot) {   // one ruby slipper
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = '#c8141e'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-18, -22); ctx.quadraticCurveTo(-12, -30, -7, -20); ctx.quadraticCurveTo(2, -13, 16, -12); ctx.quadraticCurveTo(24, -9, 22, 0); ctx.lineTo(-8, 0); ctx.lineTo(-10, -5); ctx.lineTo(-12, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff6a72'; for (const [a, b] of [[-13, -16], [-6, -11], [3, -7], [11, -8], [16, -4], [-14, -8]]) { ctx.beginPath(); ctx.arc(a, b, 1.7, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ff3a48'; ctx.beginPath(); ctx.moveTo(8, -13); ctx.lineTo(2, -19); ctx.lineTo(2, -9); ctx.closePath(); ctx.moveTo(8, -13); ctx.lineTo(14, -19); ctx.lineTo(14, -9); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
function tcPoster(x, y, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.04 + Math.sin(t * 1.3) * 0.015);
  ctx.fillStyle = '#efd9a6'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(-85, -110, 170, 220); ctx.strokeRect(-85, -110, 170, 220);
  ctx.fillStyle = '#5a2a10'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '34px ' + IN_RYE; ctx.fillText('WANTED', 0, -82);
  // a little bald Jerry with a soap bar in his mouth
  ctx.fillStyle = '#f0c3a0'; ctx.beginPath(); ctx.arc(0, -22, 36, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-12, -30, 4, 0, 7); ctx.arc(12, -30, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-36, 14, 72, 12);
  tcLava(0, -6, 0.6, 0.1);
  ctx.fillStyle = '#5a2a10'; ctx.font = 'bold 17px Georgia'; ctx.fillText('JERRY MARK', 0, 44);
  ctx.font = 'italic 13px Georgia'; ctx.fillText('for LANGUAGE', 0, 64); ctx.fillText('Reward: 1 bar of soap', 0, 84);
  ctx.fillStyle = '#7a6a5a'; for (const [px, py] of [[-76, -100], [76, -100]]) { ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fill(); }
  ctx.restore();
}
function tcBubble(x, y, r) {
  ctx.fillStyle = 'rgba(220,255,210,0.25)'; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.18, 0, 7); ctx.fill();
}

// Draw all earned changes. w2s turns painting coords into screen coords; z = scale; t = time.
function drawTownChanges(w2s, z, t, glow, spot) {   // spot(x, y): a different screen spot for this prize, or null
  const on = townChangesOn(), has = id => on.some(c => c.id === id);
  const at = (x, y, fn) => { const p = (spot && spot(x, y)) || w2s(x, y); if (p.x < -400 || p.x > W + 400) return; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(z, z); fn(); ctx.restore(); };
  // (no bunting on the rooftops: Max, v86 notes)
  // Lake Day: Jimmy's jail
  if (has('lake1')) at(440, 812, () => {
    ctx.strokeStyle = '#6b4220'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(70, -300); ctx.stroke();
    ctx.strokeStyle = 'rgba(40,30,20,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(70, -300); ctx.quadraticCurveTo(95, -200, 92, -150 + Math.sin(t * 2) * 4); ctx.stroke();
    tcFish(92, -128 + Math.sin(t * 2) * 4, 0.7, Math.sin(t * 3) * 0.3);
    ctx.fillStyle = '#a7a7a7'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(14, -46); ctx.lineTo(58, -46); ctx.lineTo(52, 0); ctx.lineTo(20, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center'; ctx.fillText('BAIT', 36, -22);
  });
  if (has('lake2')) at(165, 362, () => {   // trophy fish mounted on a plaque, up on the jail roof
    ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -60, 80, 52, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6b4220'; ctx.fillRect(-6, -10, 12, 12); ctx.strokeRect(-6, -10, 12, 12);
    ctx.save(); ctx.translate(0, -62); ctx.rotate(Math.sin(t * 1.8) * 0.06); ctx.scale(-1, 1); tcFish(0, 0, 1.45, -Math.PI / 2 + 0.15); ctx.restore();
  });
  if (has('lake3')) at(330, 300, () => tcStar(0, 0, 58, t));
  if (has('birds3')) at(2660, 372, () => {   // a hog hiding in the stable hayloft
    ctx.fillStyle = '#2a1608'; ctx.fillRect(-40, -40, 80, 80);
    if (typeof hbHog === 'function') { ctx.save(); ctx.beginPath(); ctx.rect(-40, -60, 80, 100); ctx.clip(); hbHog(0, 12 - Math.abs(Math.sin(t * 0.8)) * 10, 30, Math.sin(t * 1.2) * 0.12); ctx.restore(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-40, -40, 80, 80);
  });
  // Hey, Loser!: Jerry Mark's corner by the saloon
  if (has('jerry1')) at(1555, 862, () => {
    ctx.fillStyle = '#9a6434'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(-60, -70, 120, 70); ctx.strokeRect(-60, -70, 120, 70);
    ctx.strokeStyle = 'rgba(40,20,5,0.5)'; ctx.lineWidth = 2; for (const yy of [-47, -24]) { ctx.beginPath(); ctx.moveTo(-58, yy); ctx.lineTo(58, yy); ctx.stroke(); }
    ctx.fillStyle = '#ffe7a8'; ctx.font = '20px ' + IN_RYE; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SOAP', 0, -34);
    tcLava(-28, -82, 0.8, -0.1); tcLava(26, -84, 0.8, 0.15); tcLava(0, -104, 0.8, 0.05);
  });
  // Happy Birds: Germán's clay birds on the blacksmith roof
  const birdAt = (x, y, kind, ph, flip) => at(x, y, () => { if (typeof hbBird === 'function') hbBird(kind, 0, -Math.abs(Math.sin(t * 2 + ph)) * (Math.sin(t * 0.7 + ph) > 0.85 ? 18 : 0), 26, HB_PERCH + Math.sin(t * 1.5 + ph) * 0.1, { flip }); });
  if (has('birds1')) birdAt(2100, 352, 'sparrow', 0, false);
  if (has('birds2')) { birdAt(2180, 352, 'roadrunner', 1.3, true); birdAt(2300, 262, 'turkey', 2.1, false); }
  // Lunch Rush: Janet's RB
  if (has('lunch1')) at(1535, 905, () => {   // a sandwich board on the street
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillStyle = '#7a4a22';
    ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-36, -150); ctx.lineTo(36, -150); ctx.lineTo(50, 0); ctx.lineTo(40, 0); ctx.lineTo(28, -140); ctx.lineTo(-28, -140); ctx.lineTo(-40, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a2a24'; ctx.fillRect(-30, -138, 60, 100); ctx.strokeRect(-30, -138, 60, 100);
    ctx.fillStyle = '#f5eccf'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 13px Georgia'; ctx.fillText('TODAY', 0, -122); ctx.fillText('ROAST', 0, -104); ctx.fillText('BEEF', 0, -88);
    if (typeof lrFood === 'function') lrFood('rb', 0, -60, 0.4);
  });
  if (has('lunch2')) at(1880, 455, () => {   // blue ribbon on the JANET'S sign
    ctx.rotate(Math.sin(t * 1.6) * 0.06);
    ctx.fillStyle = '#2a5aa8'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 8, 10); ctx.lineTo(sx * 26, 70); ctx.lineTo(sx * 12, 62); ctx.lineTo(0, 74); ctx.lineTo(sx * 2, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); for (let q = 0; q < 16; q++) { const a = q / 16 * Math.PI * 2, rr = q % 2 ? 30 : 38; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe7a8'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = 'bold 9px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BEST IN', 0, -6); ctx.fillText('THE WEST', 0, 6);
  });
  if (has('lunch3')) at(1605, 885, () => {   // the bandaged tumbleweed lives here now
    const hop = Math.sin(t * 0.9) > 0.8 ? Math.abs(Math.sin(t * 9)) * 16 : 0;
    if (typeof lrTumbleweed === 'function') lrTumbleweed(0, -hop, 44, Math.sin(t * 0.5) * 0.2, 0, true, t);
  });
  // Carlsbad: unfinished things in the empty lots
  if (has('fixer2')) at(3500, 850, () => { ctx.scale(0.72, 0.72); fxFort(0, 0, 98, Math.sin(t * 1.3) * 0.3); });
  if (has('fixer3')) at(3625, 880, () => { ctx.scale(0.42, 0.42); fxPile(0, 0, 1); });
  if (has('fixer1')) at(3165, 895, () => { ctx.scale(0.6, 0.6); fxStove(0, 0, 92, [0, 9, -4], t, false); });
  // A Stroll in the Park: things Wes brought back from the dream
  if (has('stroll1')) at(1985, 905, () => { swNeed('florida'); swShadow(0, 0, 40); ppTool('tomato', 0, -62, 130); });
  if (has('stroll3')) at(2440, 858, () => { swNeed('florida'); swShadow(0, 2, 130); ppTool('car', 0, -40, 232); });
  // sparkle around anything new
  if (glow && glow.length) for (const c of glow) {
    const p = w2s(c.x, 560);
    for (let i = 0; i < 6; i++) { const a = t * 2 + i * 1.05, rr = (150 + Math.sin(t * 4 + i) * 20) * z * 1.6; inSparkle(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr * 1.3, (10 + Math.sin(t * 6 + i) * 4)); }
  }
}
function inSparkle(x, y, r) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#fff6c0'; ctx.strokeStyle = 'rgba(200,140,20,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -r * 2); ctx.quadraticCurveTo(0, 0, r * 2, 0); ctx.quadraticCurveTo(0, 0, 0, r * 2); ctx.quadraticCurveTo(0, 0, -r * 2, 0); ctx.quadraticCurveTo(0, 0, 0, -r * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}
