// =====================================================================
//  THE SAVAGE BASTARD  -  the family pets
//  Each pet hangs around its owner on Main Street and shows up in the opening.
//  Max's sprite sheets, cut into strips in intro/pets/ (frames in one row).
// =====================================================================

// ---------- PETS: add more here as Max sends them ----------
// sheet = file prefix in intro/pets/; owner = who it belongs to; home = where it hangs out in the Main Street painting;
// roam = how far it wanders; size = scale of the art; bark = what it says when you tap it.
const PETS = [
  { key: 'poodle', sheet: 'poodle', owner: 'angel', name: "Angel's poodle", home: 990, roam: 110, size: 1.25, walk: 110, run: 300, bark: PET_BARKS.poodle, pitch: 1.6 },
  { key: 'bigdog', sheet: 'big', owner: 'dusty', name: "Dusty's big dog", home: 2830, roam: 120, size: 1.25, walk: 80, run: 240, bark: PET_BARKS.bigdog, pitch: 0.7 },
  { key: 'janetdog', sheet: 'janetdog', owner: 'janet', name: "Janet's dog", home: 1610, roam: 90, size: 0.9, walk: 95, run: 280, bark: PET_BARKS.janetdog, pitch: 1.3, frames: { idle: 10, walk: 10, run: 10, bark: 10 } },
];
// frames in each strip (a pet can have its own counts in pet.frames)
const PET_FRAMES = { idle: 8, walk: 12, run: 12, bark: 8 };
function petN(pet, anim) { return (pet.frames || PET_FRAMES)[anim]; }

const PET_IMG = {};
for (const p of PETS) for (const a in PET_FRAMES) { const im = new Image(); im.src = `intro/pets/${p.sheet}_${a}.webp?v=1`; PET_IMG[p.sheet + '_' + a] = im; }

// Draw one frame. k = scale from the art's pixels to the screen; feet land on (x, feetY). flip = face left.
function petFrame(pet, anim, f, x, feetY, k, flip, o = {}) {
  const img = PET_IMG[pet.sheet + '_' + anim]; if (!img || !img.complete || !img.naturalWidth) return;
  const n = petN(pet, anim), i = ((Math.floor(f) % n) + n) % n, cw = img.naturalWidth / n, ch = img.naturalHeight;
  ctx.save(); ctx.translate(x, feetY + 4 * k); if (flip) ctx.scale(-1, 1); if (o.sy) ctx.scale(1, o.sy);
  ctx.drawImage(img, i * cw, 0, cw, ch, -cw * k / 2, -ch * k, cw * k, ch * k);
  ctx.restore();
}
function petShadow(x, y, w) { ctx.fillStyle = 'rgba(40,20,5,0.28)'; ctx.beginPath(); ctx.ellipse(x, y + 2, w, w * 0.12, 0, 0, 7); ctx.fill(); }

// a quick cartoon bark
function petBark(pet, word) {   // Max's own recording if there is one
  try {
    if (!ac || ac.state !== 'running' || voicePet(pet.key, word, 0.8)) return;
    const t0 = ac.currentTime, n = pet.pitch > 1 ? 2 : 1;
    for (let j = 0; j < n; j++) {
      const t = t0 + j * 0.14, o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
      o.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 900 * pet.pitch; f.Q.value = 1.2;
      o.frequency.setValueAtTime(320 * pet.pitch, t); o.frequency.exponentialRampToValueAtTime(140 * pet.pitch, t + 0.13);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.35, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(f); f.connect(g); g.connect(bus('sfx')); o.start(t); o.stop(t + 0.18);
    }
  } catch (e) {}
}

// ---------- Main Street ----------
function TownPets() {
  const st = PETS.map(p => ({ p, x: p.home, dir: p.key === 'bigdog' ? -1 : 1, anim: 'idle', f: Math.random() * 8, next: rand(3, 9), to: null, say: null, sayT: 0 }));
  const FEET = 930;
  return {
    update(dt) {
      for (const s of st) {
        s.sayT = Math.max(0, s.sayT - dt);
        if (s.anim === 'bark') { s.f += dt * 11; if (s.f >= petN(s.p, 'bark')) { s.anim = 'idle'; s.f = 0; } continue; }
        if (s.to !== null) {
          const sp = s.anim === 'run' ? s.p.run : s.p.walk, d = s.to - s.x;
          s.dir = d < 0 ? -1 : 1; s.x += Math.sign(d) * Math.min(Math.abs(d), sp * dt);
          s.f += dt * (s.anim === 'run' ? 16 : 11);
          if (Math.abs(s.to - s.x) < 1) { s.to = null; s.anim = 'idle'; s.f = 0; s.next = rand(5, 13); }
          continue;
        }
        s.f += dt * 6;
        if ((s.next -= dt) <= 0) {   // wander off a little, now and then at a run
          s.to = s.p.home + rand(-s.p.roam, s.p.roam); s.anim = Math.random() < 0.25 ? 'run' : 'walk'; s.f = 0;
          if (s.anim === 'run') s.to = s.p.home + (s.x > s.p.home ? -1 : 1) * s.p.roam;
        }
      }
    },
    draw(w2s, z) {
      this.hits = [];
      for (const s of st) {
        const f = w2s(s.x, FEET); if (f.x < -200 || f.x > W + 200) continue;
        const k = s.p.size * z, img = PET_IMG[s.p.sheet + '_idle'];
        const hgt = img && img.naturalHeight ? img.naturalHeight * k : 100, wid = img && img.naturalWidth ? img.naturalWidth / petN(s.p, 'idle') * k : 100;
        petShadow(f.x, f.y, wid * 0.38);
        petFrame(s.p, s.anim, s.f, f.x, f.y, k, s.dir < 0);
        // (no bark words on Main Street: Max, v86 notes; the bark sound still plays)
        this.hits.push({ s, box: { x: f.x - wid / 2, y: f.y - hgt, w: wid, h: hgt + 10 } });
      }
    },
    tap(x, y) {
      for (const h of (this.hits || [])) if (inside(h.box, x, y)) {
        const s = h.s; s.anim = 'bark'; s.f = 0; s.to = null; s.next = rand(4, 10);
        s.say = pick(s.p.bark); s.sayT = 1.4; petBark(s.p, s.say);
        return true;
      }
      return false;
    },
  };
}

// ---------- the opening's flex-off (saloon + stable shot) ----------
// x, y = spot in the shop picture (fractions), size = height as a share of the screen.
const FP_PETS = [   // shop = which shop picture; k = extra size
  { key: 'janetdog', shop: 'janet', x: 0.585, y: 0.815, flip: true, bark: [1.3, 2.3], k: 1.15 },   // sits by Janet and yaps when she spots you
  { key: 'poodle', shop: 'saloon-stable', x: 0.525, y: 0.925, flip: true, bark: [4.4, 5.6] },   // on the ground at Angel's feet (Max v138: it looked like it floated on the trough); yips when Angel flexes
  { key: 'bigdog', shop: 'saloon-stable', x: 0.845, y: 0.765, flip: true, bark: [2.2, 3.1] },    // woofs when Dusty flexes
];
const FP_PET_K = 0.18 / 178;   // big dog stands about 1/6 of the screen tall
function fpPets(lt, ox, oy, sc, shop = 'saloon-stable') {
  for (const q of FP_PETS) {
    if (q.shop !== shop) continue;
    const pet = PETS.find(p => p.key === q.key); if (!pet) continue;
    const x = ox + q.x * W * sc, feet = oy + q.y * H * sc, k = FP_PET_K * H * sc * (q.k || 1);
    const barking = lt > q.bark[0] && lt < q.bark[1];
    petShadow(x, feet, 70 * k * (pet.key === 'bigdog' ? 1.3 : 0.8));
    if (barking) petFrame(pet, 'bark', (lt - q.bark[0]) * 8, x, feet, k, q.flip);
    else petFrame(pet, 'idle', lt * 6 + q.x * 10, x, feet, k, q.flip);
    if (barking && !q.played) { q.played = true; petBark(pet); }
    if (!barking && lt < q.bark[0]) q.played = false;
  }
}
