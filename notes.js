// =====================================================================
//  PAUSE AND NOTES (for Wes's game). The pause button sits left of "Skip".
//  It freezes the picture and the sound, and Max can write down what he thinks.
//  Every note remembers which scene it was, how far in, and what it looked like.
//  Notes stay on this tablet (localStorage) until he copies them out.
// =====================================================================
const NOTES_KEY = 'savageBastardNotes';
// scene function -> what it's called in the notes. Only these scenes get the button.
const NOTE_PLACES = {
  BandMenu: 'Menu', BandForge: 'In the shop, the anvil', StrollTwister: 'Twister', StrollTV: 'TV show', BandTitle: 'Band practice title', BandWalk: 'Walk to band practice', BandComic: 'Comic book', PosseChase: 'The run',
  BandDrive: 'Car to Florida', BandDoor: 'Front door in Florida', BandPhoto: 'Group picture', StrollWake: 'Waking up', BandEnd: 'Last screen',
  StrollMenu: 'Old version: menu', StrollForge: 'Old version: the shop', StrollWalk: 'Old version: the stroll', PosseTitle: 'Old version: run title', PosseHow: 'Old version: how to play', StrollFlorida: 'Old version: Florida', StrollEnd: 'Old version: last screen',
};
for (const n of Object.keys(NOTE_PLACES)) { const f = window[n]; if (typeof f === 'function') window[n] = function (...a) { const s = f.apply(this, a); s.noteName = n; return s; }; }

const Notes = (() => {
  let paused = false, cur = null, secs = 0, place = '', shot = '', list = [];
  try { list = JSON.parse(localStorage.getItem(NOTES_KEY)) || []; } catch (e) {}
  const store = () => { try { localStorage.setItem(NOTES_KEY, JSON.stringify(list)); return true; } catch (e) { return false; } };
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
  const asText = () => "Notes on Wes's game:\n" + list.map((n, i) => `${i + 1}. [${n.place}, ${n.secs} s, ${n.v}] ${n.text}`).join('\n');
  function show() {
    const L = el('div'); L.id = 'nList'; if (!list.length) L.append(el('span', '', 'No notes yet.'));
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
    tick(dt) {   // every frame: count the seconds in this scene and keep the button beside "Skip"
      if (scene !== cur) { cur = scene; secs = 0; } secs += dt;
      const on = !!(scene && scene.noteName); if (!on) { if (btn.style.display !== 'none') btn.style.display = 'none'; return; }
      const r = cv.getBoundingClientRect(), s = Math.max(44, 54 * scale); btn.style.display = 'block'; btn.style.width = btn.style.height = s + 'px'; btn.style.left = r.left + (/Menu|End$/.test(scene.noteName) ? 1264 : 1118) * scale - s + 'px'; btn.style.top = r.top + 16 * scale + 'px';
    },
  };
})();
