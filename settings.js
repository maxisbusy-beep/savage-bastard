// =====================================================================
//  THE SAVAGE BASTARD  -  Settings: volume, vibration, save backup
//  Music, sound effects and voices each have their own volume.
//  Saves can be backed up to a file and restored from one.
// =====================================================================

const SETTINGS_KEY = 'savageBastardSettings';
const SETTINGS = { music: 0.8, sfx: 1, voice: 1, haptics: true };
try { Object.assign(SETTINGS, JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}); } catch (e) {}
function settingsSave() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(SETTINGS)); } catch (e) {} }

// ---------- three volume knobs: every sound in the game goes through one of them ----------
const BUS = { ctx: null, music: null, sfx: null, voice: null };
function bus(kind) {   // kind: 'music', 'sfx' or 'voice'
  if (BUS.ctx !== ac) { BUS.ctx = ac; BUS.music = BUS.sfx = BUS.voice = null; }
  if (!BUS[kind]) { const g = ac.createGain(); g.gain.value = SETTINGS[kind]; g.connect(ac.destination); BUS[kind] = g; }
  return BUS[kind];
}
function busSet(kind, v) {
  SETTINGS[kind] = Math.round(clamp(v, 0, 1) * 20) / 20;
  if (ac && BUS.ctx === ac && BUS[kind]) try { BUS[kind].gain.setTargetAtTime(SETTINGS[kind], ac.currentTime, 0.03); } catch (e) {}
}

// ---------- iPhone and iPad sound ----------
// Apple devices silence web games while the ring/silent switch is on silent, unless the page says it is a media player.
// iOS 17+ has a setting for that. Older ones need a silent <audio> clip playing alongside the game.
const APPLE_TOUCH = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const APPLE_SOUND = { session: false, clip: null, checking: false };
try { if (APPLE_TOUCH && navigator.audioSession) { navigator.audioSession.type = 'playback'; APPLE_SOUND.session = navigator.audioSession.type === 'playback'; } } catch (e) {}
function silentClip() {   // half a second of silence as a WAV file
  const n = 4000, b = new Uint8Array(44 + n).fill(128), d = new DataView(b.buffer), str = (at, s) => { for (let i = 0; i < s.length; i++) b[at + i] = s.charCodeAt(i); };
  str(0, 'RIFF'); d.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
  d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); str(36, 'data'); d.setUint32(40, n, true);
  const a = document.createElement('audio'); a.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); a.loop = true; a.setAttribute('playsinline', ''); return a;
}
function appleUnlock() {   // called on every finished tap
  if (!APPLE_TOUCH) return;
  if (!APPLE_SOUND.session) {
    if (!APPLE_SOUND.clip) APPLE_SOUND.clip = silentClip();
    if (APPLE_SOUND.clip.paused) { const p = APPLE_SOUND.clip.play(); if (p) p.catch(() => {}); }
  }
  // after a call or switching apps, sound can claim to be running while its clock is stuck: restart it
  if (APPLE_SOUND.checking || !ac || ac.state !== 'running') return;
  const was = ac.currentTime; APPLE_SOUND.checking = true;
  setTimeout(() => {
    APPLE_SOUND.checking = false;
    if (ac.state === 'running' && ac.currentTime === was && !document.hidden) ac.suspend().then(() => { if (!Notes.paused) return ac.resume(); }).catch(() => {});
  }, 400);
}
if (APPLE_TOUCH) document.addEventListener('visibilitychange', () => {   // a media player would keep playing after you leave the game
  if (document.hidden) { if (APPLE_SOUND.clip) APPLE_SOUND.clip.pause(); if (ac) ac.suspend().catch(() => {}); }
  else if (ac && !Notes.paused) { if (APPLE_SOUND.clip) APPLE_SOUND.clip.play().catch(() => {}); ac.resume().catch(() => {}); }   // if the phone refuses, the next tap brings it back
});

// ---------- vibration (Android phones and tablets; iPhones ignore it) ----------
function buzz(pattern) {
  if (!SETTINGS.haptics) return;
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {}
}

// ---------- save backup ----------
function saveExport() {
  const data = { game: 'the-savage-bastard', version: SAVE_VERSION, exported: new Date().toISOString(), save };
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = 'savage-bastard-save-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}
// done(ok, message) is called when it's finished
function saveImportText(text, done) {
  let d; try { d = JSON.parse(text); } catch (e) { done(false, "That file isn't a save."); return; }
  if (!d || d.game !== 'the-savage-bastard' || typeof d.save !== 'object') { done(false, "That file isn't a Savage Bastard save."); return; }
  if ((d.version || 1) > SAVE_VERSION) { done(false, 'That save is from a newer version. Update the game first.'); return; }
  try { localStorage.setItem(SAVE_KEY + '.beforeRestore', JSON.stringify(save)); } catch (e) {}
  for (const k of Object.keys(save)) delete save[k];
  Object.assign(save, saveMigrate(d.save)); persist();
  done(true, 'Save restored from ' + (d.exported ? d.exported.slice(0, 10) : 'file') + '.');
}
function saveImport(done) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.style.display = 'none'; document.body.appendChild(inp);
  inp.addEventListener('change', () => {
    const f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
    const r = new FileReader(); r.onload = () => saveImportText(String(r.result), done); r.onerror = () => done(false, "Couldn't read that file."); r.readAsText(f);
  });
  inp.click();
}
function saveUndoRestore() {
  try { const prev = JSON.parse(localStorage.getItem(SAVE_KEY + '.beforeRestore')); if (!prev) return false;
    for (const k of Object.keys(save)) delete save[k]; Object.assign(save, prev); persist(); localStorage.removeItem(SAVE_KEY + '.beforeRestore'); return true; } catch (e) { return false; }
}

// ---------- the Settings screen (wooden "Settings" button on Main Street) ----------
function SettingsScene(back) {
  let t = 0, drag = null, msg = null, msgT = 0, undo = false, lastPing = 0;
  const rows = [{ key: 'music', label: 'Music' }, { key: 'sfx', label: 'Sound effects' }, { key: 'voice', label: 'Voices' }];
  const SX = 470, SW = 560, rowY = i => 165 + i * 92;
  const bHapt = { x: SX, y: 418, w: 200, h: 64 };
  const bExport = { x: 150, y: 500, w: 470, h: 78 }, bImport = { x: 660, y: 500, w: 470, h: 78 };
  const bBack = { x: W / 2 - 150, y: H - 92, w: 300, h: 74 }, bUndo = { x: W - 260, y: H - 92, w: 230, h: 74 };
  const say = (ok, m) => { msg = m; msgT = 5; undo = ok; if (ok) { sfx('win'); buzz([30, 50, 30]); } else sfx('hit'); };
  function ping(key) {   // let you hear the new level
    const now = performance.now(); if (now - lastPing < 260) return; lastPing = now;
    if (key === 'sfx') sfx('coin');
    else if (key === 'voice' && typeof townBabble === 'function') { if (typeof townVoxReady === 'function') townVoxReady(); townBabble('jimmy', 'Testing, testing.'); }
    else if (key === 'music' && typeof townMusicStart === 'function') { introTrackReady(); townMusicStart(); }
  }
  function setFrom(x) { const r = rows[drag]; busSet(r.key, (x - SX) / SW); ping(r.key); }
  return {
    update(dt) { t += dt; msgT = Math.max(0, msgT - dt); if (typeof townVoxReady === 'function') townVoxReady(); },
    draw() {
      townBackground(1500, 6);
      ctx.fillStyle = 'rgba(26,15,8,0.6)'; ctx.fillRect(0, 0, W, H);
      inText('Settings', W / 2, 62, 58, '#ffe7a8');
      rows.forEach((r, i) => {
        const y = rowY(i), v = SETTINGS[r.key];
        ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffe7a8'; ctx.font = `${Math.round(34 * Math.min(UI, 1.1))}px ${IN_RYE}`;
        ctx.fillText(r.label, SX - 40, y);
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; rrect(SX, y - 12, SW, 24, 12); ctx.fill();
        ctx.fillStyle = '#f5d27a'; rrect(SX, y - 12, Math.max(24, SW * v), 24, 12); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 4; rrect(SX, y - 12, SW, 24, 12); ctx.stroke();
        const kx = SX + SW * v; ctx.fillStyle = drag === i ? '#fff3d0' : '#d99a2b'; ctx.beginPath(); ctx.arc(kx, y, 26, 0, 7); ctx.fill(); ctx.stroke();
        ctx.textAlign = 'left'; ctx.fillStyle = '#fff3d0'; ctx.font = `bold ${Math.round(26 * UI)}px Georgia, serif`; ctx.fillText(v === 0 ? 'Off' : Math.round(v * 100) + '%', SX + SW + 40, y);
      });
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffe7a8'; ctx.font = `${Math.round(34 * Math.min(UI, 1.1))}px ${IN_RYE}`;
      ctx.fillText('Vibration', SX - 40, bHapt.y + bHapt.h / 2);
      button(bHapt, SETTINGS.haptics ? 'On' : 'Off', null, SETTINGS.haptics);
      button(bExport, 'Back up my save'); button(bImport, 'Restore a save');
      ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,243,208,0.85)'; ctx.font = `italic ${Math.round(19 * UI)}px Georgia, serif`;
      ctx.fillText('Medals, scores and progress, to a file', bExport.x + bExport.w / 2, bExport.y + bExport.h + 20);
      ctx.fillText('Pick a backup file to load it', bImport.x + bImport.w / 2, bImport.y + bImport.h + 20);
      button(bBack, 'Back to town');
      if (undo && msgT > 0) button(bUndo, 'Undo');
      if (msg && msgT > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, msgT * 2); inText(msg, W / 2, 118, 30, '#fff3d0'); ctx.restore(); }
      ctx.font = '14px Georgia'; ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillText(VERSION + ' · save v' + SAVE_VERSION, W - 10, H - 8);
    },
    down(x, y) { rows.forEach((r, i) => { const ry = rowY(i); if (y > ry - 40 && y < ry + 40 && x > SX - 40 && x < SX + SW + 40) { drag = i; setFrom(x); } }); },
    move(x) { if (drag !== null) setFrom(x); },
    up() { if (drag !== null) { drag = null; settingsSave(); } },
    tap(x, y) {
      if (inside(bHapt, x, y)) { SETTINGS.haptics = !SETTINGS.haptics; settingsSave(); sfx('swish'); buzz(60); return; }
      if (inside(bExport, x, y)) { saveExport(); say(false, 'Backup file saved to your Downloads.'); undo = false; sfx('coin'); return; }
      if (inside(bImport, x, y)) { saveImport(say); return; }
      if (undo && msgT > 0 && inside(bUndo, x, y)) { if (saveUndoRestore()) { msg = 'Back to the save you had before.'; msgT = 4; undo = false; sfx('swish'); } return; }
      if (inside(bBack, x, y)) { settingsSave(); if (typeof townMusicStop === 'function') townMusicStop(); sfx('swish'); back(); }
    },
  };
}
