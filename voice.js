// Max's own recordings of the characters. A line listed here plays his voice; every other line keeps the cartoon babble.
// who -> { the exact words in lines.js: file in voice/lines }. (Happy Birds has its own list, HB_CLIPS in birds.js.)
const VOICE_CLIPS = (() => {
  const R = RACE_LINES, D = R.party.dusty, F = who => SL.florida.find(l => l[0] === who)[1], m = (who, i) => R.meet.filter(l => l[0] === who)[i][1];
  return {
    narrator: { [R.jump[0]]: 'race_jump_1', [R.jump[1]]: 'race_jump_2' },
    dusty: {
      [R.party.where]: 'dusty_where', [D[0]]: 'dusty_bernie', [D[1]]: 'dusty_love_bernie', [D[2]]: 'dusty_horn',
      [R.savagesSeen]: 'dusty_savages', [m('dusty', 0)]: 'dusty_its_a_car', [m('dusty', 1)]: 'dusty_lets_race',
      [R.drive[0]]: 'dusty_open_desert', [R.drive[1]]: 'dusty_cows', [R.drive[2]]: 'dusty_hold_on',
      [R.dusty[0]]: 'dusty_yeehaw', [R.dusty[1]]: 'dusty_giddyup', [R.dusty[2]]: 'dusty_best_birthday',
      [R.hit[0]]: 'dusty_sorry_maam', [R.hit[2]]: 'dusty_buff_out',
      [R.stop.dusty[0]]: 'dusty_my_birthday', [R.stop.dusty[1]]: 'dusty_lemonade', [R.end.dusty[1]]: 'dusty_love_it',
    },
    ranger: { [R.ranger[0]]: 'ranger_pull_over', [R.ranger[1]]: 'ranger_step_out', [R.ranger[2]]: 'ranger_walk_line', [R.ranger[3]]: 'ranger_jar', [R.ranger[4]]: 'ranger_arrow', [R.ranger[5]]: 'ranger_dancin' },
    sav1: { [m('sav1', 0)]: 'sav1_outrun'}, sav2: { [m('sav2', 0)]: 'sav2_smell', [R.savages[2]]: 'sav2_birthday' },
    sav3: { [m('sav3', 0)]: 'sav3_oven', [R.savages[3]]: 'sav3_embarrassed' }, sav5: { [m('sav5', 0)]: 'sav5_grandmother' },
    sav0: { [m('sav0', 1)]: 'sav0_loser', [R.savages[0]]: 'sav0_wagon' },
    wes: { [RX_LINES.patients.wes.sick]: 'wes_anvil' },
    // Wes's dream: Florida
    tough: { [F('tough')]: 'fl_tough' }, python: { [F('python')]: 'fl_python' }, drifter: { [F('drifter')]: 'fl_drifter' }, grandma: { [F('grandma')]: 'fl_grandma' }, retiree: { [F('retiree')]: 'fl_retiree' },
    // dogs and cats (the cats are catW and catM)
    poodle: { 'Yip!': 'poodle_yip', 'Yip yip!': 'poodle_yipyip', 'Arf!': 'poodle_arf' }, bigdog: { 'WOOF!': 'bigdog_woof', 'Woof.': 'bigdog_woof2', 'BORF!': 'bigdog_borf' },
    janetdog: { 'Arf!': 'janetdog_arf', 'Ruff ruff!': 'janetdog_ruff', 'Yap!': 'janetdog_yap', 'Arf arf!': 'janetdog_arfarf' },
    catW: { 'Mew!': 'catw_mew', 'Mip!': 'catw_mip', 'Mrrp?': 'catw_mrrp' }, catM: { 'MROWR.': 'catm_mrowr', 'Meow, peasant.': 'catm_peasant' },
  };
})();
const VOICE_RAW = {}, VOICE_BUF = {}, VOICE_ON = {}, VOICE_ASKED = {}, VOICE_PETS = ['poodle', 'bigdog', 'janetdog', 'catW', 'catM'];
function voiceLoad(list = Object.keys(VOICE_CLIPS)) {   // fetch these characters' recordings (all of them when a game opens, only the pets on Main Street)
  voiceDecode();
  for (const who of list) if (!VOICE_ASKED[who]) { VOICE_ASKED[who] = true; for (const f of Object.values(VOICE_CLIPS[who])) fetch('voice/lines/' + f + '.mp3?v=1').then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) { VOICE_RAW[f] = b; voiceDecode(); } }).catch(() => {}); }
}
function voiceDecode() {   // sounds can only be unpacked once the player has tapped
  if (!ac) return;
  for (const f in VOICE_RAW) { const raw = VOICE_RAW[f]; delete VOICE_RAW[f]; try { ac.decodeAudioData(raw, b => { VOICE_BUF[f] = b; }, () => {}); } catch (e) {} }
}
function voiceBuf(who, text) { const f = VOICE_CLIPS[who] && VOICE_CLIPS[who][text]; if (f) voiceDecode(); return f && VOICE_BUF[f]; }
const voiceLen = (who, text) => { const b = voiceBuf(who, text); return b ? b.duration : 0; };   // seconds, 0 without a recording
function voiceDuck(k) { if (SW_MUS.src) try { SW_MUS.g.gain.setTargetAtTime(SW_MUS.vol * k, ac.currentTime, 0.12); } catch (e) {} }   // music steps back while he talks
function voiceSay(who, text, vol = 1) {   // true if a recording is playing
  const b = voiceBuf(who, text); if (!b || !ac || ac.state !== 'running') return false;
  const old = VOICE_ON[who]; if (old) try { old.stop(); } catch (e) {}
  const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = vol; s.buffer = b; s.connect(g); g.connect(bus('voice')); s.onended = () => { if (VOICE_ON[who] === s) delete VOICE_ON[who]; }; s.start(); VOICE_ON[who] = s;
  if (!VOICE_PETS.includes(who)) { const back = SW_MUS.duck === undefined ? 1 : SW_MUS.duck; voiceDuck(Math.min(back, 0.45)); setTimeout(() => { if (!Object.keys(VOICE_ON).length) voiceDuck(SW_MUS.duck === undefined ? 1 : SW_MUS.duck); }, b.duration * 1000 + 120); }
  return true;
}
// a dog or cat: the word it says, or any of its recorded ones when there is no word
function voicePet(who, word, vol) {
  if (!VOICE_CLIPS[who]) return false;
  voiceLoad([who]); return voiceSay(who, word || pick(Object.keys(VOICE_CLIPS[who])), vol);
}
