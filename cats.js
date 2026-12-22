// =====================================================================
//  THE SAVAGE BASTARD  -  Wes and Germán's four cats
//  On Main Street, on the shop porch in the opening, and in Happy Birds:
//  now and then one rubs Germán's leg, and when a hog is knocked out a cat runs in and steals it.
//  Max's sheets, cut into intro/cats/<letter><number>.webp: 6 frames across, 4 rows, all facing right.
//  number: 1 = leg rub, 2 = hog stealing, 3 = porch in the opening, 4 = Main Street
// =====================================================================

// home, feet = spot in the Main Street painting; size = scale there; meow = voice pitch; run = speed in Happy Birds.
// big = how many times the other cats' size in Happy Birds (the Maine Coon is twice as big; the hogs in its sheet are drawn smaller to match).
// play = how the cat plays with the hog: [frame, seconds] (frames 6 to 17 of sheet 2).
const CATS = [
  { key: 'W', name: 'the little white cat', home: 2175, feet: 905, roam: 55, size: 0.82, walk: 85, meow: 2.5, run: 620, hogDx: 93,
    play: [[6, .12], [7, .22], [8, .2], [9, .18], [10, .18], [11, .3], [12, .15], [13, .15], [14, .13], [15, .13], [12, .15], [13, .15], [14, .13], [15, .13], [12, .15], [13, .15], [16, .15], [17, .2]] },
  { key: 'M', name: 'the Maine Coon', home: 1975, feet: 945, roam: 70, size: 1.75, big: 2, walk: 60, meow: 1.25, run: 560, hogDx: 82,
    play: [[6, .2], [7, .35], [8, .25], [9, .25], [10, .3], [11, .4], [12, .3], [13, .3], [12, .25], [14, .3], [15, .3], [16, .7], [15, .2], [17, .35]] },
  { key: 'G', name: 'the lazy gray cat', home: 2385, feet: 912, roam: 45, size: 0.92, walk: 40, meow: 1.8, run: 400, hogDx: 92,
    play: [[6, .2], [7, .3], [8, .25], [9, .3], [10, .25], [12, .22], [13, .22], [12, .22], [13, .22], [14, .6], [15, .7], [16, .45], [17, .3]] },
  { key: 'O', name: 'the outside cat', home: 2490, feet: 902, roam: 70, size: 0.9, walk: 95, meow: 2.0, run: 700, hogDx: 95,
    play: [[6, .2], [7, .35], [6, .1], [8, .1], [6, .1], [8, .2], [9, .13], [10, .16], [11, .25], [12, .15], [13, .2], [14, .16], [15, .16], [16, .14], [17, .25]] },
];
const CAT_CELL = { w: 324, h: 252, feet: 234 };
const CAT_IMG = {};
function catSheet(id) { let im = CAT_IMG[id]; if (!im) { im = CAT_IMG[id] = new Image(); im.src = `intro/cats/${id}.webp?v=2`; } return im; }
function catReady(id) { const im = catSheet(id); return im.complete && im.naturalWidth > 0; }
for (const c of CATS) catSheet(c.key + '4');                      // Main Street comes up first; the rest load when needed
for (const id of ['W3', 'G3', 'O3']) catSheet(id);
function catsPreloadGame() { for (const c of CATS) { catSheet(c.key + '1'); catSheet(c.key + '2'); } }

// Draw one frame (0 to 23), paws on (x, feetY). k = scale of the art; flip = face left.
function catFrame(id, f, x, feetY, k, flip) {
  if (!catReady(id)) return;
  const C = CAT_CELL; f = clamp(Math.floor(f), 0, 23);
  ctx.save(); ctx.translate(x, feetY); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(CAT_IMG[id], f % 6 * C.w, Math.floor(f / 6) * C.h, C.w, C.h, -C.w * k / 2, -C.feet * k, C.w * k, C.h * k);
  ctx.restore();
}
function catShadow(x, y, k) { ctx.fillStyle = 'rgba(40,20,5,0.26)'; ctx.beginPath(); ctx.ellipse(x, y, 85 * k, 9 * k, 0, 0, 7); ctx.fill(); }

// A meow: the real sung "aah" sample, bent up and back down.
function catMeow(cat, vol = 0.5) {
  try {
    if (!ac || ac.state !== 'running') return;
    townVoxReady(); const buf = TOWN_VOX.buf.aah; if (!buf) return;
    const t = ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), p = cat.meow * rand(0.95, 1.06), len = 0.55;
    s.buffer = buf; s.playbackRate.setValueAtTime(p * 0.85, t); s.playbackRate.linearRampToValueAtTime(p * 1.15, t + 0.16); s.playbackRate.linearRampToValueAtTime(p * 0.75, t + len);
    f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(2100, t + 0.2); f.frequency.linearRampToValueAtTime(800, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * 1.6, t + 0.07); g.gain.setValueAtTime(vol * 1.6, t + 0.28); g.gain.linearRampToValueAtTime(0, t + len);
    s.connect(f); f.connect(g); g.connect(bus('voice')); s.start(t); s.stop(t + len + 0.05);
  } catch (e) {}
}

// ---------- Main Street ----------
// Sheet 4 rows: 0 = resting loop, 1 = a little act, 2 = walk loop, 3 = reaction to a tap
function TownCats() {
  const st = CATS.map((c, i) => ({ c, x: c.home, dir: i % 2 ? -1 : 1, anim: 'idle', q: Math.random() * 6, next: rand(2, 8), to: null, say: null, sayT: 0 }));
  const lazy = s => s.c.key === 'G';
  const rest = s => { s.anim = 'idle'; s.q = 0; s.to = null; s.next = rand(4, 11); };
  function frame(s) {
    if (s.anim === 'idle') return Math.floor(s.q * (lazy(s) ? 2.5 : 4)) % 6;
    if (s.anim === 'walk') return 12 + Math.floor(s.q * (lazy(s) ? 6 : 9)) % 6;
    if (s.anim === 'tap') return 18 + Math.min(5, Math.floor(s.q * 6));
    if (lazy(s) && s.q > 4) return 6 + Math.max(0, 5 - Math.floor((s.q - 4) * 5));   // the lazy one sinks back to sleep
    return 6 + Math.min(5, Math.floor(s.q * 5));
  }
  return {
    st,
    update(dt) {
      for (const s of st) {
        s.q += dt; s.sayT = Math.max(0, s.sayT - dt);
        if (s.anim === 'tap') { if (s.q > (lazy(s) ? 3 : 1.7)) rest(s); }
        else if (s.anim === 'act') { if (s.q > (lazy(s) ? 5.2 : 1.6)) rest(s); }
        else if (s.anim === 'walk') {
          const d = s.to - s.x; s.dir = d < 0 ? -1 : 1; s.x += Math.sign(d) * Math.min(Math.abs(d), s.c.walk * dt);
          if (Math.abs(s.to - s.x) < 1) rest(s);
        } else if ((s.next -= dt) <= 0) {
          s.q = 0;
          if (Math.random() < 0.55) s.anim = 'act';
          else { s.anim = 'walk'; s.to = s.c.home + (s.x > s.c.home ? -1 : 1) * rand(0.4, 1) * s.c.roam; }
        }
      }
    },
    draw(w2s, z) {
      this.hits = [];
      for (const s of st) {
        const f = w2s(s.x, s.c.feet); if (f.x < -200 || f.x > W + 200) continue;
        const k = s.c.size * z;
        catShadow(f.x, f.y, k); catFrame(s.c.key + '4', frame(s), f.x, f.y, k, s.dir < 0);
        this.hits.push({ s, box: { x: f.x - 75 * k, y: f.y - 150 * k, w: 150 * k, h: 160 * k } });
      }
      for (const { s, box } of this.hits) if (s.sayT > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, s.sayT * 3); inBurst(box.x + box.w / 2, box.y - 25, s.say, Math.min(1, (1.4 - s.sayT) / 0.6), '#fff3d0'); ctx.restore(); }
    },
    tap(x, y) {
      for (const h of (this.hits || []).slice().reverse()) if (inside(h.box, x, y)) {
        const s = h.s; s.anim = 'tap'; s.q = 0; s.to = null; s.say = pick(CAT_MEOWS[s.c.key]); s.sayT = 1.4; catMeow(s.c); return true;
      }
      return false;
    },
  };
}

// ---------- the opening: the porch of From the Dirt Blacksmith ----------
// x, y = spot in the shop picture (fractions); size = scale of the art; seq = frames to play (default: the whole sheet)
const CAT_PORCH = [
  { sheet: 'W3', x: 0.405, y: 0.835, size: 0.62 },
  // Until the Maine Coon's own porch sheet (M3) arrives, it uses its Main Street poses here.
  { sheet: 'M4', x: 0.745, y: 0.865, size: 1.36, flip: true, seq: [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 8, 9, 10, 11, 18, 19, 20, 21, 22, 23, 23, 23, 23, 23] },
  { sheet: 'G3', x: 0.20, y: 0.855, size: 0.68 },
  { sheet: 'O3', x: 0.93, y: 0.90, size: 0.74, flip: true },
];
function fpCats(lt, ox, oy, sc) {
  // the first row loops while the name cards are up, then each cat does its thing
  for (const c of CAT_PORCH) {
    const x = ox + c.x * W * sc, feet = oy + c.y * H * sc, k = c.size * sc * H / 720, i = lt < 2.4 ? Math.floor(Math.max(0, lt) * 4) % 6 : Math.min(23, 6 + Math.floor((lt - 2.4) * 6.5));
    catShadow(x, feet, k); catFrame(c.sheet, c.seq ? c.seq[i] : i, x, feet, k, c.flip);
  }
}

// ---------- Happy Birds ----------
// G = ground height, gx = where Germán stands
const CAT_GAME_K = 0.72;
const CAT_TURNS = CATS.slice();   // whose turn it is; carries over from level to level
for (let i = CAT_TURNS.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [CAT_TURNS[i], CAT_TURNS[j]] = [CAT_TURNS[j], CAT_TURNS[i]]; }
function GameCats(G, gx) {
  catsPreloadGame();
  const kOf = c => CAT_GAME_K * (c.big || 1), FEET = G + 10, thieves = [], hearts = [];
  let rub = null, nextRub = rand(5, 10), order = CAT_TURNS;
  const inUse = c => (rub && rub.c === c) || thieves.some(q => q.c === c);
  // take turns, so you get to see all four
  function nextCat(sheet) { const c = order.find(c => !inUse(c) && catReady(c.key + sheet)); if (c) { order.splice(order.indexOf(c), 1); order.push(c); } return c; }
  return {
    // a hog was knocked out: send a cat for it (d = the dizzy hog; it waits for the cat)
    steal(d) {
      if (d.x < 60 || d.x > W - 30) return;
      const c = nextCat('2'); if (!c) return;
      const dir = d.x > W - 190 * (c.big || 1) || Math.random() < 0.7 ? 1 : -1;   // usually from the left; never squeezed off the right edge
      d.cat = true; thieves.push({ c, d, dir, x: dir > 0 ? -150 * (c.big || 1) : W + 150 * (c.big || 1), st: 'run', q: 0, i: 0 });
    },
    busy: () => thieves.some(q => q.st !== 'exit'),
    update(dt) {
      for (const q of thieves) {
        q.q += dt;
        if (q.st === 'run') {
          const to = q.d.x - q.dir * q.c.hogDx * kOf(q.c), gap = (to - q.x) * q.dir;
          q.x += q.dir * Math.min(Math.max(gap, 0), q.c.run * dt);
          if (gap < 2 && q.d.landed) { q.x = to; q.st = 'play'; q.q = 0; q.i = 0; q.d.taken = true; catMeow(q.c, 0.3); }
        } else if (q.st === 'play') {
          if (q.q > q.c.play[q.i][1]) {
            q.q = 0; q.i++;
            if (q.i >= q.c.play.length) { q.st = 'exit'; sfx('swish'); }
            else if (q.c.key === 'W' && (q.c.play[q.i][0] === 12 || q.c.play[q.i][0] === 13)) sfx('hit');
          }
        } else q.x += q.dir * q.c.run * 0.8 * dt;
      }
      for (let i = thieves.length - 1; i >= 0; i--) if (thieves[i].st === 'exit' && (thieves[i].x < -170 * (thieves[i].c.big || 1) || thieves[i].x > W + 170 * (thieves[i].c.big || 1))) thieves.splice(i, 1);
      // now and then, one strolls in and rubs Germán's leg
      if (!rub && (nextRub -= dt) <= 0) { const c = nextCat('1'); if (c) rub = { c, x: -130 * (c.big || 1), st: 'in', q: 0 }; else nextRub = 2; }
      if (rub) {
        rub.q += dt; const sp = rub.c.walk * 1.5 + 20;
        if (rub.st === 'in') { rub.x += sp * dt; if (rub.x > gx - 45 * (rub.c.big || 1)) { rub.st = 'rub'; rub.q = 0; } }
        else if (rub.st === 'rub') {
          if (rub.q < 2.4) rub.x += 30 * dt;
          if (Math.random() < dt * 1.6 && rub.q < 3) hearts.push({ x: rub.x + 45 * (rub.c.big || 1), y: FEET - 105 * (rub.c.big || 1), t: 0 });
          if (rub.q > 4.2) { rub.st = 'out'; rub.q = 0; }
        } else { rub.x -= sp * dt; if (rub.x < -140 * (rub.c.big || 1)) { rub = null; nextRub = rand(16, 30); } }
      }
      for (const h of hearts) { h.t += dt; h.y -= 35 * dt; }
      while (hearts.length && hearts[0].t > 1.3) hearts.shift();
    },
    draw() {
      if (rub) {
        const K = kOf(rub.c), f = rub.st === 'rub' ? 6 + Math.min(17, Math.floor(rub.q * 5)) : Math.floor(rub.q * 9) % 6;
        catShadow(rub.x, FEET, K); catFrame(rub.c.key + '1', f, rub.x, FEET, K, rub.st === 'out');
      }
      for (const q of thieves) {
        const K = kOf(q.c), f = q.st === 'run' ? Math.floor(q.q * 13) % 6 : q.st === 'play' ? q.c.play[q.i][0] : 18 + Math.floor(q.q * (q.c.key === 'G' ? 9 : 12)) % 6;
        catShadow(q.x, FEET, K); catFrame(q.c.key + '2', f, q.x, FEET, K, q.dir < 0);
      }
      for (const h of hearts) { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - h.t / 1.3); inText('♥', h.x + Math.sin(h.t * 6) * 8, h.y, 26, '#ff4d6d', 'Georgia, serif', 4); ctx.restore(); }
    },
    debug: () => ({ thieves: thieves.map(q => [q.c.key, q.st, Math.round(q.x), q.i]), rub: rub && [rub.c.key, rub.st, Math.round(rub.x)] }),
    rubNow(key) { const c = CATS.find(c => c.key === key); rub = { c, x: -130 * (c.big || 1), st: 'in', q: 0 }; },   // for testing
    order(keys) { order = keys.split('').map(k => CATS.find(c => c.key === k)); },                      // for testing
  };
}
