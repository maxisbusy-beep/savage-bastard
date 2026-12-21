// =====================================================================
//  THE SAVAGE BASTARD  -  the Main Street crowd
//  Passers-by, a mail rider, hens, a vulture, tumbleweeds and dust devils
//  that make Allen Gulch feel busy. Max's sprite sheets, cut into strips
//  in intro/crowd/ (frames in one row, all facing right; flipped to go left).
//  What they say when tapped is in lines.js (CROWD_LINES).
// =====================================================================

// n = frames in the strip; h = how tall it stands in the Main Street painting (main cast is about 480);
// speed = painting pixels per second; fps = animation speed.
const CROWD_ART = {
  paperboy:   { n: 24, h: 290, speed: 120, fps: 9 },
  tonic:      { n: 24, h: 361, speed: 100, fps: 8 },
  undertaker: { n: 24, h: 378, speed: 85,  fps: 7 },
  lady:       { n: 24, h: 352, speed: 80,  fps: 7 },
  farmer:     { n: 24, h: 334, speed: 80,  fps: 8 },
  prospector: { n: 24, h: 352, speed: 75,  fps: 7 },
  rider:      { n: 24, h: 387, speed: 720, fps: 16 },
  vulture:    { n: 12, h: 110, speed: 70,  fps: 6 },
  devil:      { n: 24, h: 360, speed: 130, fps: 14 },
  tumble:     { n: 24, h: 140, speed: 320, fps: 14 },
  hen_stand:  { n: 6,  h: 105, fps: 4 },
  hen_peck:   { n: 6,  h: 95,  fps: 9 },
  hen_walk:   { n: 6,  h: 105, speed: 55, fps: 9 },
  hen_flap:   { n: 6,  h: 110, speed: 230, fps: 14 },
};
const CROWD_WALKERS = ['paperboy', 'tonic', 'undertaker', 'lady', 'farmer', 'prospector'];
const CROWD_MAX = 4;                       // passers-by on screen at once
const CROWD_HENS = [ { home: 600 }, { home: 690 }, { home: 2860 } ];   // by the general store and the stable
// babble voices for the passers-by (see TOWN_VOICES in town.js)
Object.assign(TOWN_VOICES, {
  paperboy:   { snd: 'aah', pitch: 1.7,  speed: 11, wobble: 0.2 },
  tonic:      { snd: 'aah', pitch: 1.0,  speed: 10, wobble: 0.25 },
  undertaker: { snd: 'ooh', pitch: 0.45, speed: 3.5, wobble: 0.03, gruff: 1 },
  lady:       { snd: 'ooh', pitch: 1.45, speed: 8,  wobble: 0.15 },
  farmer:     { snd: 'aah', pitch: 0.8,  speed: 6,  wobble: 0.1 },
  prospector: { snd: 'aah', pitch: 0.9,  speed: 9,  wobble: 0.3, gruff: 1 },
  rider:      { snd: 'aah', pitch: 1.2,  speed: 12, wobble: 0.1 },
  hen:        { snd: 'aah', pitch: 2.4,  speed: 14, wobble: 0.45 },
});

const CROWD_IMG = {};
for (const k in CROWD_ART) { const im = new Image(); im.src = `intro/crowd/${k}.webp?v=1`; CROWD_IMG[k] = im; }

// draw one frame with its feet on (x, feetY); hS = height on screen
function crowdFrame(key, f, x, feetY, hS, flip, alpha) {
  const img = CROWD_IMG[key], a = CROWD_ART[key]; if (!img || !img.complete || !img.naturalWidth) return null;
  const i = ((Math.floor(f) % a.n) + a.n) % a.n, cw = img.naturalWidth / a.n, ch = img.naturalHeight, k = hS / ch;
  ctx.save(); if (alpha !== undefined) ctx.globalAlpha = alpha;
  ctx.translate(x, feetY); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, i * cw, 0, cw, ch, -cw * k / 2, -ch * k, cw * k, ch * k);
  ctx.restore();
  return { x: x - cw * k / 2, y: feetY - ch * k, w: cw * k, h: ch * k };
}
function crowdShadow(x, y, w) { ctx.fillStyle = 'rgba(40,20,5,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + 3, w, w * 0.13, 0, 0, 7); ctx.fill(); }

function TownCrowd() {
  const walkers = [], parts = [];
  const hens = CROWD_HENS.map(h => ({ home: h.home, x: h.home + rand(-40, 40), dir: Math.random() < 0.5 ? -1 : 1, anim: 'hen_stand', f: Math.random() * 6, t: rand(1, 4), to: null }));
  const vulture = { x: rand(400, 3600), dir: 1, f: 0, ph: 0 };
  let rider = null, nextRider = rand(10, 20), devil = null, nextDevil = rand(25, 45), tumble = null, nextTumble = rand(3, 7);
  let started = false, bub = null, hits = [];
  if (/crowdtest/.test(location.search)) { nextRider = 1.5; nextDevil = 0.5; nextTumble = 0.2; }   // testing shortcut
  const BACK = 880, FRONT = 945;     // where feet touch the street: passers-by walk behind the townsfolk

  function spawnWalker(camX, halfW, anywhere) {
    const busy = walkers.map(w => w.key), free = CROWD_WALKERS.filter(k => !busy.includes(k));
    if (!free.length) return;
    const key = pick(free), dir = Math.random() < 0.5 ? -1 : 1;
    const x = anywhere ? camX + rand(-halfW, halfW) : camX - dir * (halfW + rand(150, 500));
    walkers.push({ key, dir, x, f: Math.random() * 24, lane: Math.random() < 0.5 ? 0 : 1, sp: rand(0.85, 1.15) });
  }
  function scare(x, r) {   // hens near a rider or a dust devil panic and flap away
    for (const h of hens) if (Math.abs(h.x - x) < r && h.anim !== 'hen_flap') henFlap(h, h.x < x ? -1 : 1);
  }
  function henFlap(h, dir) { h.anim = 'hen_flap'; h.f = 0; h.dir = dir; h.t = rand(0.9, 1.4); h.to = null; }

  return {
    update(dt, camX, halfW) {
      if (!started) { started = true; for (let i = 0; i < 3; i++) spawnWalker(camX, halfW, true); }
      const far = halfW + 700;
      // passers-by
      for (const w of walkers) { const a = CROWD_ART[w.key]; w.x += w.dir * a.speed * w.sp * dt; w.f += a.fps * w.sp * dt; }
      for (let i = walkers.length - 1; i >= 0; i--) if (Math.abs(walkers[i].x - camX) > far) walkers.splice(i, 1);
      if (walkers.length < CROWD_MAX && Math.random() < dt * 0.35) spawnWalker(camX, halfW, false);
      // the mail rider gallops through now and then, kicking up dust
      if (!rider && (nextRider -= dt) <= 0) { const dir = Math.random() < 0.5 ? -1 : 1; rider = { key: 'rider', lane: -1, dir, x: camX - dir * (halfW + 400), f: 0 }; }
      if (rider) {
        rider.x += rider.dir * CROWD_ART.rider.speed * dt; rider.f += CROWD_ART.rider.fps * dt;
        if (Math.random() < dt * 14) parts.push({ x: rider.x - rider.dir * 120, y: BACK - 10, vx: -rider.dir * rand(20, 80), vy: -rand(10, 40), r: rand(25, 50), life: 0, max: rand(0.8, 1.4) });
        scare(rider.x, 220);
        if (Math.abs(rider.x - camX) > halfW + 600 && Math.sign(rider.x - camX) === rider.dir) { rider = null; nextRider = rand(25, 45); }
      }
      // dust devil
      if (!devil && (nextDevil -= dt) <= 0) { const dir = Math.random() < 0.5 ? -1 : 1; devil = { dir, x: camX - dir * (halfW + 300), f: 0, t: 0 }; }
      if (devil) {
        devil.t += dt; devil.x += devil.dir * CROWD_ART.devil.speed * dt; devil.f += CROWD_ART.devil.fps * dt;
        scare(devil.x, 160);
        if (Math.abs(devil.x - camX) > halfW + 500 && Math.sign(devil.x - camX) === devil.dir) { devil = null; nextDevil = rand(40, 70); }
      }
      // tumbleweed
      if (!tumble && (nextTumble -= dt) <= 0) { const dir = Math.random() < 0.7 ? 1 : -1; tumble = { dir, x: camX - dir * (halfW + 150), f: 0, hop: 0, sp: rand(0.8, 1.2) }; }
      if (tumble) {
        tumble.x += tumble.dir * CROWD_ART.tumble.speed * tumble.sp * dt; tumble.f += CROWD_ART.tumble.fps * tumble.sp * dt; tumble.hop += dt * 4.5;
        if (Math.abs(tumble.x - camX) > halfW + 300 && Math.sign(tumble.x - camX) === tumble.dir) { tumble = null; nextTumble = rand(8, 15); }
      }
      // the vulture circles over town, drifting back and forth
      vulture.ph += dt; vulture.f += CROWD_ART.vulture.fps * dt; vulture.x += vulture.dir * CROWD_ART.vulture.speed * dt;
      if (vulture.x > 3900) vulture.dir = -1; if (vulture.x < 150) vulture.dir = 1;
      // hens
      for (const h of hens) {
        const a = CROWD_ART[h.anim]; h.f += a.fps * dt;
        if (h.anim === 'hen_flap') { h.x += h.dir * a.speed * dt; if ((h.t -= dt) <= 0) { h.anim = 'hen_stand'; h.f = 0; h.t = rand(1, 3); } continue; }
        if (h.anim === 'hen_walk') {
          const d = h.to - h.x; h.dir = d < 0 ? -1 : 1; h.x += Math.sign(d) * Math.min(Math.abs(d), a.speed * dt);
          if (Math.abs(h.to - h.x) < 1) { h.anim = 'hen_peck'; h.f = 0; h.t = rand(1.2, 3); }
          continue;
        }
        if ((h.t -= dt) <= 0) {
          if (h.anim === 'hen_peck' || Math.random() < 0.5) { h.anim = 'hen_walk'; h.to = h.home + rand(-130, 130); }
          else { h.anim = 'hen_peck'; h.t = rand(1.2, 3); }
          h.f = 0;
        }
      }
      for (const q of parts) { q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt; }
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life > parts[i].max) parts.splice(i, 1);
      if (bub) { bub.t -= dt; if (bub.t <= 0) bub = null; }
    },
    // behind the townsfolk: the sky and the far side of the street
    drawBack(w2s, z) {
      hits = [];
      const v = w2s(vulture.x, 290 + Math.sin(vulture.ph * 0.7) * 45);
      if (v.x > -200 && v.x < W + 200) crowdFrame('vulture', vulture.f, v.x, v.y, CROWD_ART.vulture.h * z, vulture.dir < 0);
      const list = walkers.slice(); if (rider) list.push(rider);
      list.sort((a, b) => a.lane - b.lane);
      for (const w of list) {
        const feet = BACK + w.lane * 14, d = 0.92 + w.lane * 0.05, p = w2s(w.x, feet), hS = CROWD_ART[w.key].h * z * d;
        if (p.x < -400 || p.x > W + 400) continue;
        crowdShadow(p.x, p.y, hS * (w.key === 'rider' || w.key === 'prospector' || w.key === 'farmer' ? 0.42 : 0.2));
        const box = crowdFrame(w.key, w.f, p.x, p.y, hS, w.dir < 0);
        if (box) hits.push({ w, box, key: w.key });
      }
      for (const q of parts) {
        const sp = w2s(q.x, q.y), k = q.life / q.max;
        ctx.fillStyle = `rgba(225,185,130,${0.35 * Math.sin(k * Math.PI)})`; ctx.beginPath(); ctx.arc(sp.x, sp.y, q.r * z * (1 + k), 0, 7); ctx.fill();
      }
    },
    // in front of the townsfolk: hens, the dust devil, the tumbleweed, and speech bubbles
    drawFront(w2s, z) {
      for (const h of hens) {
        const p = w2s(h.x, FRONT - 15); if (p.x < -150 || p.x > W + 150) continue;
        const hS = CROWD_ART[h.anim].h * z; crowdShadow(p.x, p.y, hS * 0.35);
        const box = crowdFrame(h.anim, h.f, p.x, p.y + (h.anim === 'hen_flap' ? -Math.abs(Math.sin(h.f * 0.9)) * 25 * z : 0), hS, h.dir < 0);
        if (box) hits.push({ w: h, box, key: 'hen', hen: 1 });
      }
      if (devil) {
        const p = w2s(devil.x + Math.sin(devil.t * 3) * 40, FRONT);
        if (p.x > -300 && p.x < W + 300) crowdFrame('devil', devil.f, p.x, p.y, CROWD_ART.devil.h * z, devil.dir < 0, 0.88);
      }
      if (tumble) {
        const hop = Math.abs(Math.sin(tumble.hop)) * 45, p = w2s(tumble.x, FRONT + 10);
        if (p.x > -200 && p.x < W + 200) { crowdShadow(p.x, p.y, (60 - hop * 0.4) * z); crowdFrame('tumble', tumble.f, p.x, p.y - hop * z, CROWD_ART.tumble.h * z, tumble.dir < 0); }
      }
      if (bub) {
        const o = bub.o, x = o.x, feet = bub.hen ? FRONT - 15 : BACK, p = w2s(x, feet), top = p.y - bub.h * z - 10;
        if (p.x > 0 && p.x < W) { ctx.save(); ctx.globalAlpha = Math.min(1, bub.t * 3); bubble(bub.text, clamp(p.x, 60, W - 60), Math.max(150, top), 320); ctx.restore(); }
      }
    },
    tap(x, y) {
      for (const h of hits.slice().reverse()) {
        const b = h.box, pad = 10; if (!inside({ x: b.x + b.w * 0.15 - pad, y: b.y - pad, w: b.w * 0.7 + pad * 2, h: b.h + pad * 2 }, x, y)) continue;
        const text = pick(CROWD_LINES[h.key] || ['Howdy!']);
        bub = { o: h.w, text, t: 3, h: h.hen ? 110 : CROWD_ART[h.key].h, hen: h.hen };
        townBabble(h.key, text);
        if (h.hen) henFlap(h.w, Math.random() < 0.5 ? -1 : 1); else sfx('swish');
        return true;
      }
      return false;
    },
  };
}
