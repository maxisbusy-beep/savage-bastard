// =====================================================================
//  THE SAVAGE BASTARD  -  ALL THE LINES (the dialogue file)
//  Everything the characters say lives here, so you can add or change lines
//  without touching the game code. Rules: keep the quotes and the commas.
//  If a line has an apostrophe in it, use double quotes around it: "Can't be shot."
// =====================================================================

// ---------- Jerry Mark trash talk (soap game) ----------
const LINES = {
  jerryTaunts: [
    "You think you're the golden boy?!",
    "You're a Bastard!",
    "I been practicin' in here!",
    "That all you got, Peach Fuzz?",
    "Sooner born, Sooner bred!",
    "I'm just warmin' up!",
  ],
  jerryHurt: ["Lucky shot!", "Ow! ...I meant to do that.", "That one tickled."],
};

// ---------- Opening name cards: [name on the sign, joke underneath, small word above (or '')] ----------
const INTRO_CARDS = {
  tagline: 'Out where the mustaches grow wild...',
  jimmy:  ['Marshal Jimmy', "Can't be shot. Just disappointed in you.", 'Starring'],
  nancy:  ['Nancy', 'Runs the ranch. Runs the Marshal.', ''],
  angel:  ['Angel', 'Patches you up, then throws you out.', ''],
  jerry:  ['Jerry Mark', 'Measures once. Cuts twice.', ''],
  janet:  ['Miss Janet', 'Schoolmarm by day. Roast beef by night.', ''],
  wes:    ['The Drifter Wes', 'Settled down. His mustache never did.', ''],
  german: ['& Germán', 'Says nothing. Always right.', ''],
  dusty:  ['Colonel Dusty', 'Has never taken off the sunglasses.', ''],
  savage: ['The Savage Bastard', "Hasn't been seen in years.", 'Special guest star'],
  stache: ['The Mustache', 'as Himself', 'and'],
  title: 'THE SAVAGE BASTARD',
  credit: 'An Allen Family Production',
};

// ---------- Opening name card for Stef's shop ----------
const FP_CARDS = {
  stef: ["Stef's", 'Lederhosen & Dirndls. Back soon.', ''],
};

// ---------- Main Street: what each person says when you tap them (a random one each time) ----------
const TOWN_LINES = {
  jimmy:  ["Back in my day this mustache was just peach fuzz. Pull up a chair.", "Can't be shot. Can be bothered.", "Lake Day? Best summer of my life."],
  nancy:  ["Wipe your boots before you come in my store.", "The Marshal's on the porch. Again.", "Store's closed. Come back when I say so."],
  angel:  ["Saloon's closed till somebody gets hurt.", "I patch 'em up, then I throw 'em out.", "No credit. No mustache, no credit."],
  jerry:  ["Hey loser!", "You think you're the golden boy?!", "Come on! I'll wash YOUR mouth out!"],
  janet:  ["Roast beef's not ready. Neither are you.", "Sit up straight! ...Oh, you're not a student.", "The hat is NOT a hat. It's architecture."],
  wes:    ["Forge is hot. Come back when it ain't.", "I drifted in. Then I stopped drifting.", "Shoein' horses. Mind the sparks."],
  german: ["...", "(points at the map)", "(nods wisely)"],
  dusty:  ["This is not a disguise. Move along.", "Stable's off limits. Cavalry business.", "I am just a regular horse fella."],
  stache: ["Pick a building, partner.", "I'm growin' on ya.", "Peach Fuzz today. Silver Stache someday."],
  savage: ["Nobody's seen him in years...", "Reward: ? ? ?", "BANG! ...a shot from nowhere."],
  lot:    ["This lot's reserved for family. Max is workin' on it.", "Lot for sale. Ask Max."],
};

// ---------- Main Street: each person's catchphrase (said on the first tap, then now and then) ----------
const TOWN_CATCH = {
  jimmy:  "Not on my watch, partner.",
  nancy:  "Because I said so, that's why!",
  angel:  "Walk it off, cowboy.",
  jerry:  "Hey loser!",
  janet:  "Eat your roast beef!",
  wes:    "Just driftin' through... permanently.",
  german: "¿Qué?",
  dusty:  "Nothin' to see here, citizen.",
  stache: "Bristle up, buttercup!",
  savage: "Hasn't been seen in years...",
};

// ---------- Happy Birds: the Hog Gang and Germán ----------
const HB_LINES = {
  hogStart: ["Nobody builds forts better than me.", "This fort is tremendous. Everybody says so.", "Fake birds!",
             "We're gonna build a wall. A wooden one.", "I have the best mud. The best.", "Nobody's ever seen a fort like this."],
  hogHit:   ["Sad!", "Wrong!", "Unfair!", "Rigged!", "Huge mistake!", "Not nice!"],
  hogTap:   ["Quiet, piggy!", "Quiet, piggy!", "Tremendous!", "Believe me.", "Nobody knows forts like me. Nobody.", "This is the best fort. Many people are saying it.",
             "Fake news!", "Very unfair!", "We're gonna win so much!", "Huge!", "I know birds. I have the best birds.",
             "Total disaster!", "Sad!", "You're fired!", "Wrong!", "Make Allen Gulch great again!"],
  germanMiss: ["¿Qué?", "¿Qué?", "Hmm."],
  germanWin:  ["¡Eso!", "¡Qué bien!", "¡Vamos!"],
};

// ---------- After medals: [game, medal needed (1 bronze, 2 silver, 3 gold), person, line] ----------
const MEDAL_LINES = [
  ['lake', 1, 'jimmy', "Peach Fuzz made it down the dock. I'm proud. Mostly."],
  ['lake', 3, 'jimmy', "Every tin. Not a scratch. That's MY mustache, folks."],
  ['lake', 3, 'nancy', "The Marshal won't stop talkin' about Lake Day. Make him stop."],
  ['jerry', 1, 'jerry', "I LET you do that. Everybody saw."],
  ['jerry', 1, 'angel', "Jerry Mark's been blowin' bubbles all week."],
  ['jerry', 2, 'jerry', "Who keeps puttin' up that poster?!"],
  ['jerry', 2, 'janet', "Jerry Mark ordered his roast beef with a side of soap."],
  ['jerry', 3, 'jerry', "Mmmph. ...I still say you cheated."],
  ['jerry', 3, 'jimmy', "You were holdin' the soap, Jerry Mark."],
  ['birds', 1, 'german', "(proudly points at the birds on the roof)"],
  ['birds', 2, 'wes', "Germán's birds are nestin' on my roof now. Sure. Fine."],
  ['birds', 3, 'jimmy', "There's a hog in the hayloft. Not my jurisdiction."],
  ['birds', 3, 'dusty', "That hog in the hayloft is NOT one of my informants."],
];

// ---------- Pets: what each dog says when you tap it ----------
const PET_BARKS = {
  poodle: ['Yip!', 'Yip yip!', 'Arf!'],
  bigdog: ['WOOF!', 'Woof.', 'BORF!'],
};

// ---------- Main Street crowd: what the passers-by say when you tap them ----------
const CROWD_LINES = {
  paperboy: ['Extra! Extra! Barber shaves whole town!', 'Read all about it! Mustache seen growing!', 'Paper, mister? Only a penny!'],
  tonic: ["Dr. Bristle's Tonic! Grows a mustache overnight!", 'Cures baldness, bunions AND bad manners!', 'Step right up! Satisfaction probably guaranteed!'],
  undertaker: ['Hmm. About six feet even.', "Lovely weather. For now.", 'Take care, friend. Or don\'t. I\'m open either way.'],
  lady: ['Well, I never!', 'Mind the dust on my parasol, cowboy.', 'Hmph. Ruffians, the lot of you.'],
  farmer: ['Biggest pumpkins this side of the Pecos!', 'Mornin\'! Need a pumpkin?', 'Wheel squeaks. Pumpkins don\'t complain.'],
  prospector: ["There's gold in them hills! I just know it!", 'Me and Daisy here are gonna be rich!', 'Whatcha lookin\' at? It\'s a mule.'],
  rider: ['MAIL! Outta the way!', 'Can\'t stop! Letters for Allen Gulch!'],
  hen: ['BAWK!', 'Bawk bawk!', 'BUH-GAWK!'],
};

// ---------- Story scenes (tap-to-continue talk boxes). who = name shown ('' = narrator) ----------
const STORY = {
  lakeIntro: [
    { who: '', text: 'Long before the Barber... a summer day at the lake. The 1970s.' },
    { who: '', text: "Young Jimmy's mustache was just a whisper of a thing. Peach Fuzz." },
    { who: 'Somebody on the dock', text: 'Jimmy, you got a little dirt on your lip.' },
    { who: 'The Mustache', text: "...That's ME." },
  ],
  lakeEnd: [
    { who: '', text: "Nobody took that Peach Fuzz seriously. Not yet." },
    { who: 'The Mustache', text: 'Someday this lip is gonna be LEGENDARY.' },
  ],
  jerryWin: [
    { who: 'Jerry Mark', text: 'Pfft! Blech! Not the LAVA soap AGAIN!' },
    { who: 'Jerry Mark', text: "Alright, alright. But I LET you do that. Everybody saw it." },
    { who: '', text: 'Jerry Mark joins the posse. Minty fresh. Well... Lava fresh.' },
  ],
};

// ---------- Lunch Rush at Miss Janet's RB ----------
const LUNCH_NAME = "Miss Janet's RB";     // the sign over the counter (Max can rename the restaurant here)
const LUNCH_LINES = {
  // what each customer says when they walk up and order
  order: {
    jimmy:  ["The usual, Janet. And don't tell Nancy.", "Feed the Marshal, sis.", "I'll have what I always have."],
    nancy:  ["Something light. ...Fine, the big one.", "Jimmy's not allowed fries. These are for ME."],
    angel:  ["Make it quick, I got a saloon to run.", "One for me and one for the Colonel."],
    jerry:  ["Hurry up, sis! I'm STARVIN'!", "Gimme the beef! All of it!"],
    wes:    ["Is the roast beef... artisanal?", "Plate it nicely, please."],
    german: ["(points at the menu)", "(points at the menu again)"],
    dusty:  ["Just a regular horse fella's lunch.", "Lunch. For a cowboy. Which I am."],
    stache: ["Extra sauce. For the bristles.", "Feed me, I'm growin'!"],
    cowpoke:["Howdy, ma'am! I'm hungry as a bear.", "Rode three days for this.", "Whatcha got, ma'am?"],
    hog:    ["Gimme the biggest one. Tremendous sandwich.", "I'll have the best one. Everybody says so.", "Make my lunch great again."],
    vegan:  ["One VEGAN roast beef, please."],
    fussy:  ["Roast beef. Light on the beef, ma'am."],
  },
  happy:   ["Thank ya kindly!", "Mmm-MM!", "Best in the West!", "Now THAT'S a sandwich!", "Much obliged, ma'am!"],
  wrong:   ["That ain't what I ordered!", "Ma'am, that's not mine.", "Huh? I didn't order that!"],
  angry:   ["WHERE'S MY LUNCH?!", "I've been waitin' FOREVER!", "This is a RUCKUS!", "HANGRY!"],
  storm:   ["I'm leavin'! ...I'll be back.", "Forget it! I'm goin' to the saloon!"],
  back:    ["I'm back. Still hungry.", "Okay, I'm sorry. Feed me?"],
  // special customers (said after they're served)
  fussyServed: "This sandwich has too much BEEF!",
  fussyJanet:  "Sugar, it's a ROAST BEEF restaurant.",
  veganServed: "Mmm! Best vegan roast beef I ever had!",
  veganJanet:  "Bless your heart.",
  // Miss Janet
  janetStart: ["Lunch rush! Let's feed this whole town!", "Wash your hands, here they come!"],
  janetExtra: ["Honey, you look hungry. Have another sandwich.", "Honey, you look hungry. Have another sandwich.", "You're skin and bones! Take another one."],
  janetGit:   ["Git!", "Git! And don't come back till you're nice!", "GIT!"],
  motherly:   "Everybody HUSH! Honey, you look hungry. Have another sandwich.",
  tumbleIn:   "Stop everything! A tumbleweed is hurt!",
  tumbleDone: ["There you go, sweetie. Roll safe!", "All better. Now git!"],
  win:        "The whole town is fed! Now git, all of ya!",
  lose:       "My restaurant! ...Everybody GIT!",
};
