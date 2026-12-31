// Fills the "extra lines" of the voice recorder (voicemod/index.html) from the game's own words in lines.js.
// Run after lines.js changes:  node voicemod/build-lines.js
// A line's id is made from its words, so adding or moving lines never mixes up recordings already made.
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '../lines.js'), 'utf8');
const G = vm.runInNewContext(src + ';({LINES,STORY,HB_LINES,MEDAL_LINES,PET_BARKS,CAT_MEOWS,TOWN_LINES,TOWN_CATCH,LUNCH_LINES,RX_LINES,FIX_LINES,STROLL_LINES,BAND_LINES,RACE_LINES,FP_CARDS,INTRO_CARDS})');
const { LINES, STORY, HB_LINES, MEDAL_LINES, PET_BARKS, CAT_MEOWS, TOWN_LINES, TOWN_CATCH, LUNCH_LINES: LU, RX_LINES: RX, FIX_LINES: FX, STROLL_LINES: SL, BAND_LINES: BL, RACE_LINES: RC } = G;
const meet = w => RC.meet.filter(m => m[0] === w).map(m => m[1]);
const medal = w => MEDAL_LINES.filter(m => m[2] === w).map(m => m[3]);
const story = w => Object.values(STORY).flat().concat(FX.later).filter(s => s.who === w).map(s => s.text);
const walk = w => BL.walk.filter(m => m[1] === w).map(m => m[2]);
const flo = w => SL.florida.filter(m => m[0] === w).map(m => m[1]);
const sick = w => [RX.patients[w].sick, RX.patients[w].cured];
const angelSays = Object.values(RX.patients).map(p => p.angel);
const wake = w => SL.wake.family.filter(m => m[0] === w).map(m => m[1]);
const RACE = "Dusty's race", HB = 'Happy Birds', LR = 'Lunch Rush', PP = 'Pick Your Poison', ST = 'A Stroll in the Park', AFTER = 'Main Street, after a medal', CB = 'Carlsbad';
const customer = (k, n, v) => [k, n, v, [[LR + ': ordering', LU.order[k].concat(k === 'farmer' ? [LU.tutOrder] : [])], [PP + ': as a patient', sick(k)]]];
const family = (k, fam, v, more = []) => [k, SL[fam][0], v, [[ST + ': handing over the ' + BL[fam][0], [BL[fam][1]]], ...more]];

const GROUPS = [
  ['Start here: the freeze-frame', [
    ['narrator', 'The Storyteller', { pitch: -2, formant: -1, tempo: 92, low: 2, mid: 2, midF: 1500, comp: 40 }, [
      [RACE + ': the car freezes in mid-air (slow and dry, like an old TV storyteller)', RC.jump],
      ['Lake Day and Jerry Mark: telling the story', story('')],
      [CB + ': telling the story', FX.steps.map(s => s[0]).concat(FX.gaveIn, FX.win)],
      [ST + ': the TV show announcer', [SL.tv.girls.join(' '), SL.tv.john.join('. ') + '.', SL.tv.title.join(' '), SL.tv.live + '.']],
      [ST + ': when the neighbors catch you', SL.caught],
      ['The poster on Main Street', TOWN_LINES.savage.slice(0, 1).concat(TOWN_CATCH.savage)]]]]],
  ['The family', [
    ['dusty', 0, 0, [[RACE + ': the party', [RC.party.where, ...RC.party.dusty]], [RACE + ': spotting and meeting the Savages', [RC.savagesSeen, ...meet('yell'), ...meet('dusty')]],
      [RACE + ': driving', [RC.go, ...RC.drive, ...RC.dusty]], [RACE + ': when he hits something', RC.hit], [RACE + ': stopped by the ranger', RC.stop.dusty], [RACE + ': the finish', RC.end.dusty], [PP + ': as a patient', sick('dusty')], [AFTER, medal('dusty')]]],
    ['wes', 0, 0, [[RACE + ': the party', [RC.party.wes[0], RC.party.door, ...RC.party.wes.slice(1)]], [RACE + ': the finish', [RC.end.wes]], [ST + ': the hill and the twister', [...BL.mesa.wes, ...SL.twister.wes]], [ST + ': waking up', [...SL.wake.wes, ...SL.wake.dream]], [PP + ': as a patient', sick('wes')], [AFTER, medal('wes')]]],
    ['jimmy', 0, 0, [[RACE + ': the party and the finish', [RC.party.jimmy, RC.end.jimmy]], [ST + ': waking up', wake('jimmy')], [AFTER, medal('jimmy')]]],
    ['jerry', 0, 0, [['His soap game: trash talk', [...LINES.jerryTaunts, ...LINES.jerryGloat, ...LINES.jerryImpatient]], ['His soap game: you missed', [...LINES.jerryLaugh, ...LINES.jerryNearMiss, ...LINES.jerryDodge, ...LINES.jerryFlinch]],
      ['His soap game: you hit him', [...LINES.jerryHurt, ...LINES.jerryComplain, ...LINES.jerryMad, ...LINES.jerryMadder, ...LINES.jerryFurious, ...LINES.jerryCheat]],
      ['His soap game: the end', [...LINES.jerryLetYouWin, ...LINES.jerryWinBrag, ...LINES.jerryStealBeard, ...LINES.jerryDistracted, ...story('Jerry Mark')]],
      [RACE + ': the finish', [RC.end.jerry]], [ST + ': the twister and waking up', [SL.twister.jerry, ...wake('jerry')]], [PP + ': as a patient', sick('jerry')], [AFTER, medal('jerry')]]],
    ['nancy', 0, 0, [[RACE + ': the party', [RC.party.nancy]], [ST + ': waking up', wake('nancy')], [AFTER, medal('nancy')]]],
    ['angel', 0, 0, [['Main Street', TOWN_LINES.angel], [PP + ': talking to patients', angelSays], [PP + ': stuck, spare bottle, the bill', [...RX.stuck, ...RX.spare, ...RX.bill, RX.three]], [ST + ': waking up', [SL.wake.angel]], [AFTER, medal('angel')]]],
    ['janet', 0, 0, [[LR + ': start and finish', [...LU.janetStart, LU.win, LU.lose]], [LR + ': during lunch', [...LU.janetExtra, ...LU.janetGit, LU.motherly, LU.fussyJanet, LU.veganJanet, LU.tumbleIn, ...LU.tumbleDone]], [ST + ': waking up', wake('janet')], [AFTER, medal('janet')]]],
    ['donald', 'Donald', { pitch: -3, formant: -2, low: 2 }, [[LR + ': in the kitchen', [...LU.donaldUp, ...LU.donaldGot]]]],
    ['german', 0, 0, [[ST + ': the hill', [...BL.mesa.german, BL.mesa.yell]], [ST + ': waking up', [SL.wake.german, ...SL.wake.back]], [HB, [...HB_LINES.germanMiss, ...HB_LINES.germanWin]]]],
    ['stache', 0, 0, [['Lake Day', story('The Mustache')]]],
    ['dock', 'Somebody on the dock', { pitch: 1 }, [['Lake Day', story('Somebody on the dock')]]]]],
  ["More of Dusty's race", [
    ['ranger', 'The Ranger', { pitch: -4, formant: -2, tempo: 92, comp: 40 }, [[RACE + ': pulling Dusty over', RC.ranger]]],
    ...[['sav0', 'Savage in the red shirt', { pitch: -2 }], ['sav1', 'Savage kid, eleven years old', { pitch: 5, formant: 4 }], ['sav2', 'Skinny Savage in blue', { pitch: 1 }], ['sav3', 'Savage in orange', { pitch: -1, formant: -2 }], ['sav4', 'Savage in yellow', { pitch: 2, formant: 1 }], ['sav5', 'Old Savage with the white beard', { pitch: -1, tempo: 88, trRate: 6, trDepth: 15 }]]
      .map(([k, n, v], i) => [k, n, v, [[RACE + ': teasing Dusty', meet(k)], [RACE + ': riding past', [RC.savages[i]]], ...(i ? [] : [[RACE + ': after the jump', [RC.bridge]]])]]),
    ['crowd', 'Everybody together', { chMix: 30, chDepth: 60 }, [[RACE + ': yell it like a whole crowd', [RC.party.all, ...meet('all')]]]]]],
  [HB, [
    ['hog', 0, 0, [[HB + ': building the fort', HB_LINES.hogStart], [HB + ': getting hit', HB_LINES.hogHit]]],
    ['boss', 0, 0, []]]],
  ['Townsfolk', [
    customer('farmer', 'The Farmer', { pitch: -2, tempo: 95 }), customer('paperboy', 'The Paperboy', { pitch: 5, formant: 4, tempo: 108 }), customer('lady', 'The Lady with the parasol', { pitch: 5, formant: 3 }),
    customer('undertaker', 'The Undertaker', { pitch: -5, formant: -2, tempo: 85 }), customer('tonic', 'The Tonic Man', { pitch: 1, tempo: 110 }), customer('prospector', 'The Prospector and his donkey', { pitch: 3, formant: 2, tempo: 95, mid: 3, midF: 1500 }),
    ['vegan', 'The vegan customer', { pitch: 4, formant: 2 }, [[LR, [...LU.order.vegan, LU.veganServed]]]], ['fussy', 'The fussy customer', { pitch: -4 }, [[LR, [...LU.order.fussy, LU.fussyServed]]]],
    ['anyone', 'Any customer', {}, [[LR + ': happy', LU.happy], [LR + ': wrong order', LU.wrong], [LR + ': angry', LU.angry], [LR + ': storming out and coming back', [...LU.storm, ...LU.back]]]],
    ['trip', 'You, working on the house', {}, [[CB, [...FX.good, ...FX.nailMiss, ...FX.slide, ...FX.trip, ...Object.values(FX.tempt), ...FX.resisted, ...TOWN_LINES.house, TOWN_CATCH.house]]]]]],
  ["Wes's dream: John Wesley and friends", [
    ['jw', 'John Wesley (young Wes)', { pitch: 1, formant: 1 }, [[ST + ': the comic', [BL.comic.jw]], [ST + ': the chase', [...SL.touched, SL.johnBack[1]]], [ST + ': Florida', [SL.where]]]],
    ['john', 'John', { pitch: -1 }, [[ST + ': the walk', walk('john')], [ST + ': the comic', BL.comic.john], [ST + ': back to normal', [SL.johnBack[0], SL.johnBack[2]]]]],
    ['bru', 'The brunette friend', { pitch: 4, formant: 3 }, [[ST, [...walk('bru'), BL.comic.bru]]]],
    ['blo', 'The blonde friend', { pitch: 5, formant: 3, tempo: 104 }, [[ST, [...walk('blo'), BL.comic.blo, BL.go]]]],
    ['boomer', 'Boomer', { pitch: -1, tempo: 104 }, [[ST, walk('boomer')]]], ['chip', 'Chip', { pitch: 1 }, [[ST, walk('chip')]]]]],
  ["Wes's dream: the neighbors", [
    family('candle', 'prickets', { pitch: 4, formant: 2 }), family('g2', 'greens', { pitch: -3 }, [[ST + ': not worried about a thing', BL.green]]),
    family('duck', 'drakes', { pitch: 3, formant: 5, drive: 15 }, [[ST + ': the chase', [SL.special.duck]]]), family('book', 'pages', { pitch: 4, formant: 2 }, [[ST + ': the chase', [SL.special.book]]]),
    family('baker', 'bakers', { pitch: -2 }, [[ST + ': the chase', [SL.special.baker]]]), family('a1', 'adams', { pitch: -3, tempo: 92, revMix: 15 }),
    family('smith', 'smiths', { pitch: -3, formant: -1 }, [[ST + ': the chase', [SL.special.smith]]]), family('proctor', 'proctors', { pitch: 2 }, [[ST + ': the chase', [SL.special.proctor]]]),
    family('scot', 'mckinneys', { pitch: -4, formant: -2 }),
    ['posse', 'Any neighbor in the chase', {}, [[ST + ': chasing you', SL.posse], [ST + ': after you turn them back', SL.healed]]]]],
  ["Wes's dream: Florida", [
    ['gator', 'The Gator', { pitch: -6, formant: -4, tempo: 90 }, [[ST, flo('gator')]]], ['tough', 'The Tough Guy', { pitch: -4, drive: 10 }, [[ST, flo('tough')]]], ['python', 'The Python', { pitch: 3, tempo: 90 }, [[ST, flo('python')]]],
    ['mouse', 'The Mouse on break', { pitch: 4, formant: 3 }, [[ST, flo('mouse')]]], ['drifter', 'The Fisherman', { pitch: -1 }, [[ST, flo('drifter')]]], ['grandma', 'Grandma', { pitch: 5, formant: 2, trRate: 6, trDepth: 15 }, [[ST, flo('grandma')]]], ['retiree', 'The Retiree', { pitch: 1, tempo: 105 }, [[ST, flo('retiree')]]]]],
  ['Dogs and cats', [
    ['poodle', "Angel's poodle", { pitch: 7, formant: 5 }, [['Main Street', PET_BARKS.poodle]]], ['bigdog', "Dusty's big dog", { pitch: -6, formant: -4 }, [['Main Street', PET_BARKS.bigdog]]], ['janetdog', "Janet's dog", { pitch: 4, formant: 3 }, [['Main Street', PET_BARKS.janetdog]]],
    ['catw', 'The little white cat', { pitch: 7, formant: 6 }, [['Main Street and ' + HB, CAT_MEOWS.W]]], ['catm', 'The Maine Coon', { pitch: -3, formant: -2 }, [['Main Street and ' + HB, CAT_MEOWS.M]]],
    ['catg', 'The lazy gray cat', { tempo: 85 }, [['Main Street and ' + HB, CAT_MEOWS.G.filter(m => m[0] !== '*').concat('(a big yawn)')]]], ['cato', 'The outside cat', { pitch: 2, drive: 10 }, [['Main Street and ' + HB, CAT_MEOWS.O]]]]],
];
const file = path.join(__dirname, 'index.html'), html = fs.readFileSync(file, 'utf8');
const base = vm.runInNewContext(html.slice(html.indexOf('const CHARS=['), html.indexOf('];\n', html.indexOf('const CHARS=[')) + 2) + 'CHARS');
const inGame = new Set(); (function eat(x) { if (typeof x === 'string') inGame.add(x); else if (x && typeof x === 'object') Object.values(x).forEach(eat); })([TOWN_LINES, TOWN_CATCH, HB_LINES, LINES]);
// lines on the first list that the game no longer says: hidden unless a take is saved
const OLD = base.flatMap(c => c.L.map((l, i) => inGame.has(l) ? 0 : c.k + '_' + String(i + 1).padStart(2, '0'))).filter(Boolean);
let n = 0; const out = GROUPS.map(([g, list]) => [g, list.map(([k, name, v, S]) => {
  const b = base.find(c => c.k === k), seen = new Set(b ? b.L : []);
  if (!b && !name) throw new Error('no name for ' + k);
  S = S.map(([t, L]) => [t, L.map(l => { if (typeof l !== 'string') throw new Error(k + ': not a line in ' + t); return l; }).filter(l => l && !seen.has(l) && seen.add(l))]).filter(s => s[1].length);
  S.forEach(s => { n += s[1].length; }); return { k, ...(b ? {} : { n: name, v }), S };
})]);
for (const c of base) if (!out.some(g => g[1].some(x => x.k === c.k))) throw new Error('left out: ' + c.k);
const data = `const MORE=[\n${out.map(([g, l]) => ` [${JSON.stringify(g)},[\n${l.map(c => '  ' + JSON.stringify(c).replace(/</g, '\\u003c')).join(',\n')}]]`).join(',\n')}];\nconst OLD=new Set(${JSON.stringify(OLD)});\n`;
const A = '/* ==== made by build-lines.js, do not edit by hand ==== */\n', Z = '/* ==== end of build-lines.js ==== */\n', i = html.indexOf(A), j = html.indexOf(Z);
if (i < 0 || j < 0) throw new Error('markers not found');
fs.writeFileSync(file, html.slice(0, i) + A + data + html.slice(j));
console.log(out.reduce((a, g) => a + g[1].length, 0), 'characters,', n, 'new lines, old:', OLD.join(' '));
