// =====================================================================
//  PAUSE AND NOTES, in every game.
//  It freezes the picture and the sound, and Max can write down what he thinks.
//  Every note remembers which scene it was, how far in, and what it looked like.
//  Notes stay on this tablet (localStorage) until he copies them out.
// =====================================================================
const NOTES_KEY = 'savageBastardNotes';
// scene function -> what it's called in the notes. Only these scenes get the button.
const NOTE_PLACES = {
  Title: 'Title screen', FlyDown: 'Opening: fly-down', Intro: 'Opening', Town: 'Main Street',
  Lake: 'Lake Day', LakeRun: 'Lake Day', Talk: 'Story scene',
  JerryOpening: 'Jerry Mark: opening', Weapons: 'Jerry Mark: choose your weapon', WeaponTry: 'Jerry Mark: trying a weapon', OutOfWeapons: 'Jerry Mark: out of weapons', SoapToss: 'Jerry Mark: soap toss',
  HappyBirdsMenu: 'Happy Birds: menu', HappyBirds: 'Happy Birds', LunchMenu: 'Lunch Rush: menu', LunchRush: 'Lunch Rush', RemedyMenu: 'Pick Your Poison: menu', RemedyShop: 'Pick Your Poison', FixerMenu: 'Carlsbad: menu', FixerUpper: 'Carlsbad', FixerLater: 'Carlsbad: last screen',
  BandMenu: "Wes's game: menu", BandMesa: "Wes's game: the mesa and the Starbucks", StrollTwister: "Wes's game: twister", StrollTV: "Wes's game: TV show", BandTitle: "Wes's game: marching band title", BandWalk: "Wes's game: walk to marching band", BandComic: "Wes's game: comic book", PosseChase: "Wes's game: the run",
  RaceMenu: "Dusty's race: menu", RaceParty: "Dusty's race: the party", RaceComic: "Dusty's race: the comic page", RaceMeet: "Dusty's race: meeting the Savages", RaceRun: "Dusty's race: driving", RaceStop: "Dusty's race: the ranger", RaceJump: "Dusty's race: the jump", RaceEnd: "Dusty's race: the finish",
  BandDrive: "Wes's game: car to Florida", BandDoor: "Wes's game: front door in Florida", BandPhoto: "Wes's game: group picture", StrollWake: "Wes's game: waking up", BandEnd: "Wes's game: last screen",
  StrollMenu: "Wes's old version: menu", StrollForge: "Wes's old version: the shop", StrollWalk: "Wes's old version: the stroll", PosseTitle: "Wes's old version: run title", PosseHow: "Wes's old version: how to play", StrollFlorida: "Wes's old version: Florida", StrollEnd: "Wes's old version: last screen",
};
// Notes that are done (or called off): they leave Max's list by themselves the next time the game opens.
// When a note is fixed, add it here just as the copied text shows it between the [ ]: version > scene > seconds.
const NOTES_FIXED = {
  v86: {
    'Opening': [5], 'Main Street': [8, 23, 26, 33, 44, 45, 51, 58, 72, 76, 85, 96], "Wes's game: the shop and the anvil": [3], "Wes's game: twister": [3, 6, 9], "Wes's game: TV show": [5, 10, 16, 28],
    "Wes's game: band practice title": [13], "Wes's game: walk to band practice": [36, 64], "Wes's game: car to Florida": [3], "Wes's game: waking up": [16, 19, 35, 40], 'Happy Birds': [13, 14],
  },
  v94: { "Wes's game: marching band title": [51], 'Opening: fly-down': [12], 'Opening': [3], 'Main Street': [28, 74] },
  v107: { 'Happy Birds': [65] },
  v116: { "Dusty's race: the party": [5, 12, 36], "Dusty's race: driving": [9] },
  v138: { 'Opening: fly-down': [1], 'Opening': [4, 29], 'Jerry Mark: opening': [8], 'Jerry Mark: choose your weapon': [2], 'Jerry Mark: soap toss': [4, 53, 63] },
};
const noteFixed = n => !!n && ((NOTES_FIXED[n.v] || {})[n.place] || []).includes(n.secs);
// where the button goes: [its right edge, its top] in game coordinates, wherever that screen has room. Everything else: left of "Skip"
const NOTE_SPOTS = {
  Title: [1264, 16], Intro: [1090, 16], FlyDown: [1090, 16], Town: [330, 16], Lake: [1264, 16], LakeRun: [1030, 16], Talk: [1264, 16], JerryOpening: [1075, 16], Weapons: [1264, 16], WeaponTry: [1264, 16], OutOfWeapons: [1264, 16], SoapToss: [845, 16],
  HappyBirdsMenu: [1264, 630], HappyBirds: [1096, 16], LunchMenu: [1264, 16], LunchRush: [1114, 10], RemedyMenu: [1264, 16], RemedyShop: [1118, 12], FixerMenu: [1264, 16], FixerUpper: [1112, 16], FixerLater: [1264, 16],
  RaceMenu: [1264, 16], RaceRun: [1264, 16], RaceEnd: [1118, 16],
  BandMenu: [1264, 16], BandEnd: [1264, 16], StrollMenu: [1264, 16], StrollEnd: [1264, 16],
};
// called by game.js once every scene function exists: from then on each scene knows its own name
function noteScenes() {
  for (const n of Object.keys(NOTE_PLACES)) {
    const f = window[n]; if (typeof f !== 'function') continue;
    const w = function (...a) { const s = f.apply(this, a); if (s) s.noteName = n; return s; };
    Object.assign(w, f);   // keep what a scene keeps on itself (like HappyBirds.tipped), or the game crashes
    window[n] = w;
  }
}

const Notes = (() => {
  let paused = false, cur = null, secs = 0, place = '', shot = '', list = [];
  try { list = JSON.parse(localStorage.getItem(NOTES_KEY)) || []; } catch (e) {}
  const store = () => { try { localStorage.setItem(NOTES_KEY, JSON.stringify(list)); return true; } catch (e) { return false; } };
  // the fixed ones go. Their words are kept aside (not shown), in case one was taken away by mistake
  let cleared = 0; const done = list.filter(noteFixed);
  if (done.length) {
    let old = []; try { old = JSON.parse(localStorage.getItem(NOTES_KEY + 'Fixed')) || []; } catch (e) {}
    try { localStorage.setItem(NOTES_KEY + 'Fixed', JSON.stringify(old.concat(done.map(n => ({ ...n, shot: '' }))))); list = list.filter(n => !noteFixed(n)); if (store()) cleared = done.length; } catch (e) {}
  }
  const el = (tag, cls, text) => { const d = document.createElement(tag); if (cls) d.className = cls; if (text) d.textContent = text; return d; };
  const css = el('style'); css.textContent = `
    #nBtn{position:fixed;display:none;box-sizing:border-box;border:2px solid rgba(255,255,255,.7);border-radius:99px;background:rgba(20,10,20,.55);padding:0;touch-action:none;z-index:5}
    #nBtn i{position:absolute;top:27%;width:10%;height:46%;background:#fff;border-radius:2px}
    #nBox{position:fixed;inset:0;display:none;background:rgba(20,10,20,.35);z-index:6;font-family:Georgia,serif;touch-action:none}
    #nCard{position:absolute;top:10px;left:50%;transform:translateX(-50%);width:min(680px,calc(100vw - 24px));max-height:calc(100vh - 20px);max-height:calc(100dvh - 20px);box-sizing:border-box;background:#fff8e8;border:4px solid #2a1508;border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:10px;color:#2a1508}
    #nCard b{font-size:19px} #nCard textarea{width:100%;box-sizing:border-box;height:76px;font:19px Georgia,serif;padding:8px;border:2px solid #a5794a;border-radius:10px;resize:none;user-select:text;-webkit-user-select:text;touch-action:auto;background:#fff}
    #nCard .row{display:flex;gap:10px;flex-wrap:wrap} #nCard button{flex:1;min-height:48px;font:bold 18px Georgia,serif;border:3px solid #2a1508;border-radius:12px;background:#f5d27a;color:#2a1508;padding:6px 10px} #nCard button.lite{background:#fff}
    #nList{overflow-y:auto;touch-action:pan-y;display:flex;flex-direction:column;gap:8px;min-height:0} #nList div.n{display:flex;gap:10px;align-items:flex-start;border-bottom:1px solid #d9c49a;padding-bottom:8px} #nList img{width:104px;border-radius:6px;flex:none} #nList .t{flex:1;font-size:17px;white-space:pre-wrap;overflow-wrap:anywhere} #nList .t small{display:block;color:#8a5a2a;font-size:14px} #nCard #nList button{flex:none;min-height:44px;min-width:44px;font-size:15px}`;
  document.head.appendChild(css);
  const btn = el('button'); btn.id = 'nBtn'; btn.setAttribute('aria-label', 'Pause and write a note'); for (const x of ['36%', '54%']) { const i = el('i'); i.style.left = x; btn.appendChild(i); }
  const box = el('div'); box.id = 'nBox'; const card = el('div'); card.id = 'nCard'; box.appendChild(card);
  document.body.append(btn, box);
  for (const d of [btn, box]) for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'keydown', 'keyup']) d.addEventListener(ev, e => e.stopPropagation());   // the game doesn't see these taps
  const mk = (label, cls, fn) => { const b = el('button', cls, label); b.addEventListener('click', fn); return b; };
  const ta = el('textarea'); ta.placeholder = 'Tap here and write what you think'; ta.maxLength = 2000;

  function keep() {   // whatever is typed becomes a note
    const text = ta.value.trim(); if (!text) return true;
    list.push({ place, secs: Math.round(secs), text, shot, v: VERSION.split(' ')[0] });
    if (!store()) { list.forEach(n => { n.shot = ''; }); if (!store()) { list.pop(); return false; } }   // tablet storage full: the pictures go first, never the words
    ta.value = ''; return true;
  }
  function write() {
    const msg = el('span'); const full = () => { msg.textContent = 'There is no room left on this tablet. Copy your notes, then delete a few.'; };
    const row = el('div', 'row'); row.append(mk('Keep playing', '', () => { if (keep()) resume(); else full(); }), mk('My notes' + (list.length ? ` (${list.length})` : ''), 'lite', () => { if (keep()) show(); else full(); }));
    card.replaceChildren(el('b', '', 'Paused: ' + place), ta, row, msg);
  }
  const asText = () => 'Game notes:\n' + list.map((n, i) => `${i + 1}. [${n.place}, ${n.secs} s, ${n.v}] ${n.text}`).join('\n');
  function show() {
    const L = el('div'); L.id = 'nList'; if (!list.length) L.append(el('span', '', 'No notes yet.'));
    if (cleared) L.append(el('span', '', cleared === 1 ? '1 note is fixed, so it is gone from this list.' : cleared + ' notes are fixed, so they are gone from this list.'));
    list.forEach(n => {
      const r = el('div', 'n'); if (n.shot) { const im = el('img'); im.src = n.shot; r.append(im); }
      const t = el('div', 't', n.text); t.prepend(el('small', '', `${n.place}, ${n.secs} seconds in`));
      const x = mk('✕', 'lite', () => { if (x.textContent === '✕') { x.textContent = 'Delete?'; return; } list = list.filter(m => m !== n); store(); show(); }); x.setAttribute('aria-label', 'Delete this note'); r.append(t, x); L.append(r);
    });
    const copy = mk('Copy all notes', '', async () => {
      let ok = false; try { await navigator.clipboard.writeText(asText()); ok = true; } catch (e) { const a = el('textarea'); a.value = asText(); card.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (_) {} a.remove(); }
      copy.textContent = ok ? 'Copied! Paste them in our chat' : 'Copying did not work';
    }); copy.disabled = !list.length;
    const row = el('div', 'row'); row.append(copy, mk('Back', 'lite', write)); card.replaceChildren(el('b', '', 'My notes'), L, row);
  }
  function pause() {
    if (paused) return; paused = true; place = NOTE_PLACES[scene.noteName] || ''; shot = '';
    try { const c = document.createElement('canvas'); c.width = 240; c.height = 135; c.getContext('2d').drawImage(cv, 0, 0, 240, 135); shot = c.toDataURL('image/jpeg', 0.6); } catch (e) {}
    if (ac) ac.suspend(); write(); box.style.display = 'block'; btn.style.display = 'none';
  }
  function resume() { ta.blur(); paused = false; box.style.display = 'none'; if (ac) ac.resume(); }
  btn.addEventListener('click', pause);
  window.addEventListener('resize', () => { if (paused) setTimeout(() => paused && scene.draw(), 0); });   // the keyboard can resize the page, which wipes the picture
  return {
    get paused() { return paused; },
    tick(dt) {   // every frame: count the seconds in this scene and keep the button in its spot
      if (scene !== cur) { cur = scene; secs = 0; } secs += dt;
      const on = !!(scene && scene.noteName); if (!on) { if (btn.style.display !== 'none') btn.style.display = 'none'; return; }
      const r = cv.getBoundingClientRect(), s = Math.max(40, 54 * scale), spot = NOTE_SPOTS[scene.noteName] || [1118, 16]; btn.style.display = 'block'; btn.style.width = btn.style.height = s + 'px'; btn.style.left = r.left + spot[0] * scale - s + 'px'; btn.style.top = r.top + spot[1] * scale + 'px';
    },
  };
})();
