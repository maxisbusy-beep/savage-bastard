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
  // ----- Jerry's moods (the soap game). He says these on his own as you play. -----
  jerryLaugh: ["HA! Missed me!", "Ha ha! Where ya aimin', the moon?", "Hoo-wee! Not even close!", "My grandma throws better than that!", "HA HA HA! Do it again!"],
  jerryNearMiss: ["Whoa! ...missed me anyway!", "Close don't count, loser!", "That one whistled by my ear!"],
  jerryComplain: ["Ow! Hey!", "That's not fair!", "Blech! Tastes like a tire!", "I'm tellin'!", "Quit it!"],
  jerryMad: ["Okay. Now I'm mad.", "Do that ONE more time...", "Grrrr!"],
  jerryMadder: ["THAT'S IT!", "You're gonna get it!", "I'm turnin' RED over here!"],
  jerryFurious: ["AAARGH! I'M GONNA... MMPH!", "I'M SO MAD I COULD SPIT!", "STEAM! I GOT STEAM COMIN' OUT!"],
  jerryCheat: ["CHEATER! Nobody's that good!", "You're usin' a magnet!", "Ref! REF! He's cheatin'!", "That soap's got a motor in it!"],
  jerryGloat: ["Heh. Said it.", "Too slow, golden boy!", "Couldn't stop that one!"],
  jerryDodge: ["Nope!", "Ha! Saw that comin'!", "Not this time!"],
  jerryImpatient: ["You gonna throw that or what?", "Any day now, loser!", "Zzzz... oh, you still here?", "I'm gettin' old over here!"],
  jerryFlinch: ["Don't you dare!", "You wouldn't!", "Put it down! PUT IT DOWN!", "Whoa whoa whoa!"],
  jerryLetYouWin: ["See? Every other time, I LET you win.", "Ha! And I was even goin' easy on ya!", "I only lose when I feel sorry for ya. Not today."],
  jerryWinBrag: ["I'm still bigger than you.", "There'll never be a day when you're bigger than me."],   // he says these two, in order, when you win
  jerryStealBeard: ["Mine now. Looks better on me anyway."],
  jerryDistracted: ["I wasn't ready! There was a... a bird!", "Hold on, somebody was callin' my name!", "I had sun in my eyes! The SUN!", "I was distracted by how dumb you look."],
};

// ---------- Opening name cards: [name on the sign, joke underneath, small word above (or '')] ----------
const INTRO_CARDS = {
  jimmy:  ['Marshal Jimmy', 'Somehow seemingly normal.', ''],
  nancy:  ['Nancy', 'The original girl next door.', ''],
  angel:  ['Angel', 'Chose to be an Allen.', ''],
  jerry:  ['Jerry Mark', 'The full baby of the family.', ''],
  janet:  ['Miss Janet', 'Way too nice.', ''],
  wes:    ['The Drifter Wes', "Couldn't wait to leave.", ''],
  german: ['& Germán', 'From a good home.', ''],
  dusty:  ['Colonel Dusty', 'Not just a piece of meat.', ''],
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
  angel:  ["Pharmacy's on the left, saloon's on the right. Don't mix 'em up.", "I patch 'em up, then I throw 'em out.", "No credit. No mustache, no credit."],
  jerry:  ["Hey loser!", "You think you're the golden boy?!", "Come on! I'll wash YOUR mouth out!"],
  janet:  ["Roast beef's not ready. Neither are you.", "Sit up straight! ...Oh, you're not a student.", "The hat is NOT a hat. It's architecture."],
  wes:    ["Forge is hot. Come back when it ain't.", "I drifted in. Then I stopped drifting.", "Shoein' horses. Mind the sparks."],
  german: ["...", "(points at the map)", "(nods wisely)"],
  dusty:  ["This is not a disguise. Move along.", "Stable's off limits. Cavalry business.", "I am just a regular horse fella."],
  stache: ["Pick a building, partner.", "I'm growin' on ya.", "Peach Fuzz today. Silver Stache someday."],
  house:  ["Needs a little work."],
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
  house:  "Almost done!",
  savage: "Hasn't been seen in years...",
};

// ---------- Happy Birds: the Hog Gang and Germán ----------
const HB_LINES = {
  hogStart: ["Nobody builds forts better than me.", "This fort is tremendous. Everybody says so.", "Fake birds!",
             "We're gonna build a wall. A wooden one.", "I have the best mud. The best.", "Nobody's ever seen a fort like this."],
  hogHit:   ["Sad!", "Wrong!", "Unfair!", "Rigged!", "Huge mistake!", "Not nice!"],
  // the real Trump clips Max picked (voice/trump/t01.mp3 ... t16.mp3), in order: the words shown in the bubble while each one plays
  hogTrump: ["Bing bing bong, bing bing!", "I'm gonna come!", "Obamna!", "This is a country where we speak English!", "The wall just got ten feet taller!",
             "Quiet!", "Don't be rude!", "You are fake news!", "Mommy!", "He died like a dog!", "Bye bye!", "Bing bing bong bong, bing bing bing!",
             "They indicted me!", "I love cows!", "I love Tesla!", "I'm gonna come!", "Who's number one with Hispanics?"],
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
  ['jerry', 2, 'janet', "Jerry Mark ordered his roast beef with a side of soap."],
  ['jerry', 3, 'jerry', "Mmmph. ...I still say you cheated."],
  ['jerry', 3, 'jimmy', "You were holdin' the soap, Jerry Mark."],
  ['birds', 1, 'german', "(proudly points at the birds on the roof)"],
  ['birds', 2, 'wes', "Germán's birds are nestin' on my roof now. Sure. Fine."],
  ['birds', 3, 'jimmy', "There's a hog in the hayloft. Not my jurisdiction."],
  ['birds', 3, 'dusty', "That hog in the hayloft is NOT one of my informants."],
  ['remedy', 1, 'angel', "Cured the whole town. Billed 'em, too."],
  ['remedy', 1, 'jerry', "I burped a bubble. An actual BUBBLE."],
  ['remedy', 2, 'dusty', "Finest medical care in the territory. I may need another checkup."],
  ['remedy', 3, 'angel', "Not a drop spilled. You're hired."],
  ['fixer', 1, 'nancy', "Somebody left a stove on the lawn over at the homestead."],
  ['fixer', 2, 'wes', "That fort's one board short. It's always one board short."],
  ['fixer', 3, 'jimmy', "Moved out at eighteen, right on time. Took one suitcase and no tools."],
];

// ---------- Pets: what each dog says when you tap it ----------
const PET_BARKS = {
  poodle: ['Yip!', 'Yip yip!', 'Arf!'],
  bigdog: ['WOOF!', 'Woof.', 'BORF!'],
  janetdog: ['Arf!', 'Ruff ruff!', 'Yap!', 'Arf arf!'],
};

// What Wes and Germán's cats say: W = little white one, M = Maine Coon, G = lazy gray one, O = outside cat
const CAT_MEOWS = {
  W: ['Mew!', 'Mip!', 'Mrrp?'],
  M: ['MROWR.', 'Hmph.', 'Meow, peasant.'],
  G: ['...meh.', 'mrrf.', '*yawn*'],
  O: ['HSSS!', 'Mrow.', 'Hsss... meow?'],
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
    { who: 'Jerry Mark', text: 'And I\'m keepin\' the beard.' },
    { who: '', text: 'Jerry Mark joins the posse. Minty fresh. Well... Lava fresh.' },
  ],
};

// ---------- Lunch Rush at Miss Janet's RB ----------
const LUNCH_NAME = "Miss Janet's RB";     // the sign over the counter (Max can rename the restaurant here)
const LUNCH_LINES = {
  // what each customer says when they walk up and order
  order: {
    paperboy:   ["Extra! Extra! I'm starvin'!", "Read all about it: boy wants lunch!", "Quick, ma'am, I got papers to sell!"],
    tonic:      ["Lunch, madam! Then a tonic for dessert.", "My tonic cures hunger. ...It doesn't. Feed me.", "Your finest, fair lady!"],
    undertaker: ["I'll take lunch... while I still can.", "A quiet meal, please.", "I measured the line. It's too long."],
    lady:       ["A dainty lunch, if you please.", "Something for a lady, dear.", "Do mind my parasol."],
    farmer:     ["Brought pumpkins. Takin' sandwiches.", "Hungry as a hog, ma'am.", "Mind if I leave my wheelbarrow here?"],
    prospector: ["Struck gold! ...Well, struck hungry.", "My mule's hungry too. Don't tell him.", "Yee-haw! Grub!"],
    vegan:      ["One VEGAN roast beef, please."],
    fussy:      ["Roast beef. Light on the beef, ma'am."],
  },
  tutOrder: "Howdy, Miss Janet! One roast beef, please.",
  // Donald, Janet's husband, the cook (all in black)
  donaldUp:  ["Order up!", "Order up!", "Hot plate!", "Come and get it!", "Too much beef? No such thing."],
  donaldGot: ["Got it, hon.", "On it.", "Beef's on!"],
  newFood:  "New on the menu: {food}!",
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

// ---------- Pick Your Poison: Angel's pharmacy & saloon ----------
const RX_LINES = {
  title: 'Pick Your Poison',
  menu: 'Sort the bottles. Mix the cure. Hope for the best.',
  extra: 'Walk-ins', extraSub: 'new patients, forever', extraLocked: 'cure the Colonel first',
  how: ['Tap a bottle to pick it up.', 'Now tap a bottle to pour into.', 'Same color on same color. One color per bottle!'],
  hidden: 'Somebody painted over these. Pour to see what is underneath.',
  stuck: ["You're stuck, hon. Undo, or grab the spare bottle.", "You're stuck, hon. Undo, or start over."],
  spare: ["It's clean. Mostly.", "That's my good whiskey glass.", 'Last one. Make it count.'],
  bill: ["Here's your bill.", "That'll be two dollars.", 'Next!'],
  cured: 'CURED!',
  three: 'Not a drop wasted.', noSpare: 'Do it without the spare bottle for more stars.', fewer: '{n} pours or less gets the third star.',
  // each patient: what's wrong, what Angel says about it, and what they say after the medicine
  patients: {
    farmer:     { name: 'Farmer',     sick: 'A hog sat on me.',                        angel: 'How big a hog?',                      cured: 'I feel lighter already!' },
    paperboy:   { name: 'Paperboy',   sick: "I god a code id by dose. ACHOO!",               angel: "This'll put hair on your chest.",     cured: 'Much obliged, little lady.' },
    lady:       { name: 'The Lady',   sick: 'I have come down with the vapors.',       angel: 'Better out than in, ma\'am.',         cured: 'BUUURRRP! ...Pardon me.' },
    undertaker: { name: 'Undertaker', sick: "I'm feeling a little stiff.",             angel: "You'd know.",                         cured: 'I feel alive! Terrible for business.' },
    tonic:      { name: 'Tonic Man',  sick: 'I drank my own tonic.',                   angel: "Well, there's your problem.",         cured: "So THAT'S what medicine does!" },
    german:     { name: 'Germán',     sick: '¿Qué?',                                   angel: 'Say no more.',                        cured: '¡Qué bien!' },
    prospector: { name: 'The Donkey', sick: "It's not me, ma'am. It's the donkey.",    angel: "He's the polite one.",                cured: 'Hee-haw! ...He says thank you.' },
    wes:        { name: 'Wes',        sick: 'Dropped the anvil. Foot broke the fall.', angel: 'Walk it off, cowboy.',                cured: "Can't feel my foot. Or the other one." },
    jerry:      { name: 'Jerry Mark', sick: 'Everything tastes like SOAP!',            angel: 'Wonder how that happened.',           cured: 'Now it tastes like soap and CHERRIES!' },
    dusty:      { name: 'Colonel Dusty', sick: "My heart's poundin'. Started when I walked in.", angel: "That ain't medical, Colonel.", cured: "Still poundin'." },
  },
};

// ---------- Carlsbad (the old homestead). Nothing here ever gets finished. ----------
const FIX_LINES = {
  menu: ['There is one job to do.', 'Build the fort.', 'Finish it, and you are done.'],
  menuSub: 'how hard can it be?',
  names: { fort: 'The Fort', stove: 'The Franklin Stove', pile: 'The Pile', stove2: 'The Other Franklin Stove' },
  // how to play each job (shown at the bottom of the screen)
  how: {
    nail: 'Tap when the ring lands on the green circle!',
    pipe: 'Tap to drop the pipe on the stove!',
    climb: 'Climb! Tap the side that glows green.',
    exit: "Tap to hop. Don't touch the projects!",
  },
  // what comes up right before each job is finished: [what happens, the next job]
  steps: [
    ['The fort needs one more board. But first... this place could really use a Franklin stove.', 'NEW PROJECT!'],
    ['The stove needs one more pipe. But first... a whole wagonload of perfectly good stuff came home from work.', 'NEW PROJECT!'],
    ["You reached the top! And look, a board. That's the last board the fort needs!", 'BACK TO THE FORT!'],
    ['One nail to go. But first... what if there were TWO Franklin stoves?', 'NEW PROJECT!'],
    ['This stove needs a part. The part is in the pile. Somewhere.', 'BACK TO THE PILE!'],
    ['Wait, that part fits the FIRST stove!', ''],
    ['Hold on. Was that the fort creaking?', ''],
    ['Forget the fort! The other stove is smoking!', ''],
    ["You're 18 now. There's a suitcase by the door.", ''],
  ],
  good: ['WHACK!', 'Nice!', 'Solid!', "That'll hold!"],
  nailMiss: ['THUMB!', 'OW!', 'Bent it!'],
  pipeMiss: ['CLANG!', 'CLATTER!'],
  slide: ['Whoa!', 'Landslide!', 'That one was loose!'],
  trip: ['Oof!', 'Who left that there?'],
  leave: 'Move out!',
  gate: 'WAY OUT',
  tempt: { fort: 'Just one more nail...', stove: 'Just one more pipe...', pile: "Ooh, what's that?", stove2: "It's almost lit..." },
  gaveIn: 'There goes another year!',
  resisted: ['Keep walking!', "Don't look back!", 'Stay strong!'],
  win: 'You moved out!',
  score: ['Projects started: 4', 'Projects finished: 0'],
  later: [
    { who: '', text: 'Years later, you got a house of your own.' },
    { who: 'The Mustache', text: 'It just needs a little work.' },
  ],
};

// ---------- A Stroll in the Park (Wes's game) ----------
const STROLL_LINES = {
  title: 'A Stroll in the Park',
  menu: ['Pick some flowers. Wave at the neighbors.', 'What a lovely day.'],
  // the blacksmith shop, before the anvil
  forge: {
    hint: 'Tap to hammer!',
    say: ['Nothin\' like honest work.', 'Shoulders down. Swing.', 'This horseshoe is art.', 'Did you hear a creak?'],
    german: ['Querido... the anvil on the roof?', '¡Querido!'],
    wes: 'It\'s fine up there. It\'s storage.',
    last: 'Huh.',
  },
  twister: { jerry: 'Grab my hand, Wes!', wes: ['Germán?', "I don't think we're on the mesa anymore."] },
  // the TV show: [name, joke underneath]
  tv: {
    jw: ['John Wesley', 'as Himself'],
    trio: ['Teri', 'Susan', 'Chip'],   // one after the other, on the same screen
    jw2: ['John Wesley', 'as Himself, again'],
    girls: ['Which girl will finally', "own Wes's heart?"],
    john: ['John', 'Straight from OU'],
    title: ['John Wesley:', "Ladies' Man"],
    live: 'Filmed in front of a live neighborhood',
  },
  // walking with the friends from the University of Oklahoma: [how far down the street, who, line]
  walk: [
    [140, 'tammy', "Isn't it just the prettiest day?"],
    [330, 'jw', 'Not one thing could ruin it.'],
    [1000, 'boomer', 'BOOMER!'],
    [1060, 'chip', 'SOONER!'],
    [2050, 'chip', "My sweater's getting warm. Around my neck."],
    [2960, 'tammy', "Everybody's so friendly here, John Wesley!"],
    [3260, 'john', 'I like it here. I might stay.'],
    [4250, 'boomer', 'Flip the tape! ...It\'s the same tape.'],
    [5180, 'tammy', 'What happens on Sunday?'],
    [7180, 'chip', 'Why does everyone keep saying Sunday?'],
    [8120, 'jw', "They're just being neighborly."],
    [9000, 'john', 'Hey, is that a church?'],
  ],
  // each family: the sign in the yard, what they say as you pass, what they say when you tap them
  prickets: ['The Prickets', "Mornin'! You light up the street!", ["I'm on a low flame today.", 'Wax on, John Wesley!']],
  greens:   ['The Greens', "We're ALL home! Say hi, everybody!", ['HI, JOHN WESLEY!', 'Eat your vegetables!', "It's easy, bein' us."]],
  drakes:   ['The Drakes', 'Lovely weather. For us.', ['Quack. I mean, howdy.', "Don't let it roll off your back!"]],
  pages:    ['The Pages', "I can read you like a book, hon!", ['Overdue for a visit!', "Don't skip to the end!"]],
  bakers:   ['The Bakers', 'Take a pie! Take two!', ["It's from scratch!", 'Mind the crust!']],
  adams:    ['The Adams', 'Do stay for dinner. We insist.', ['What a dreadfully sunny day.', 'The spider likes you.']],
  smiths:   ['The Smiths', 'Smith. Two doors down from Smith.', ['Good grip, son!', "Need anything hammered?"]],
  proctors: ['The Proctors', "Walk, don't run. Eyes forward.", ["You're two minutes early. Good.", 'Pencils down!']],
  mckinneys: ['The McKinneys', 'Och! A tune for the lad!', ['Mind the pipes!', "It's a kilt, aye."]],
  sunday: 'See you Sunday!',
  church: {
    john: ['Is it... Sunday?', 'Have you heard the good news?'],
    proctor: "You're right on time.",
    friends: [['boomer', "I'll get the Beretta!"], ['tammy', 'Meet us in Florida!'], ['chip', 'My sweater!']],
    jw: 'John?!',
    title: ['Prayer', 'Posse'],
  },
  how: {
    title: "Don't let them lay hands on you!",
    rows: ['Drag your finger. John Wesley follows it.', 'Grab a healing tool, then tap its button.', 'Turn the neighbors back to open the road.'],
    go: 'Run to Florida!',
  },
  tools: { album: 'Faith', sousa: 'Sousaphone', car: 'The Beretta', tomato: 'Tomato plant' },
  toolHow: { album: 'Everybody dance!', sousa: 'Aim it and blow!', car: 'Boomer drives!', tomato: 'Catch!' },
  posse: ['Bless your heart!', "We're prayin' for you!", 'There\'s a potluck!', 'We saved you a seat!', "Just a quick word!", 'Have a pamphlet!', 'Come as you are! Mostly!', 'Hold still, hon!', 'Let us lay hands on ya!'],
  touched: ['Hands off the leather!', 'Not the hair!', 'Personal space!'],
  healed: ['What a day!', 'I love this song!', 'Who wants to dance?', 'Was I at church?', 'I feel FABULOUS!', "Go on, git to Florida!", 'Nice jacket!'],
  special: { proctor: 'NO RUNNING!', duck: 'QUACK!', baker: 'Pie social!', book: 'Read this!', smith: 'Hammer time... of prayer!', candle: '' },
  gate: ['ROAD CLOSED', 'POTLUCK'],
  need: (n) => n === 1 ? 'Turn back 1 more neighbor' : 'Turn back ' + n + ' more neighbors',
  open: 'The road is open!',
  johnBack: ['John Wesley? Why am I wearing this hat?', 'Church, John.', 'Oh no. Did I sing?'],
  caught: ["You've been SAVED.", "Sit down. It's a four-hour sermon.", 'There will be a quiz.'],
  again: 'Sneak out the back',
  shot: 'A shot from nowhere...',
  sign: ['WELCOME TO', 'FLORIDA'],
  // Florida: who, line
  florida: [
    ['gator', "Pull up a chair, hon. You look like you ran."],
    ['tough', "Relax. Nobody's gonna bother you here. I made a call."],
    ['python', 'Do you like hugsss?'],
    ['mouse', "I'm on break. ...Welcome."],
    ['drifter', 'Caught you somethin\'! Nope. Boot.'],
    ['grandma', "Honey, that hair was always gonna go. Look at those cheekbones!"],
    ['retiree', "You're late! Dinner was 4:30. Here, take a coupon."],
  ],
  where: 'Where... am I?',
  home: "You're home now.",
  // waking up
  wake: {
    german: 'Querido?',
    wes: ["You're home now...", "you're home now..."],
    family: [['jimmy', "He's alive."], ['nancy', 'Told you. Hardest head in the family.'], ['jerry', 'Hey! You drooled.'], ['janet', 'Does he want roast beef?']],
    dream: ['I had the strangest dream.', 'There was a duck. In a polo shirt.', 'And I had HAIR.'],
    angel: 'Yep. Concussion.',
    back: ['Back to work.', 'We have a show this weekend.'],
    end: 'The End',
  },
  next: ["Next week on John Wesley: Ladies' Man... the hair has its own episode.", "Next week on John Wesley: Ladies' Man... Boomer finds a second tape.", "Next week on John Wesley: Ladies' Man... Chip puts the sweater ON."],
};
MEDAL_LINES.push(
  ['stroll', 1, 'german', '(quietly brings coffee from home)'],
  ['stroll', 2, 'jerry', 'You put a sousaphone on your own neighbors?!'],
  ['stroll', 2, 'janet', 'Those are nice tomatoes, Wes. Dream tomatoes.'],
  ['stroll', 3, 'jimmy', "There's a horseless carriage behind the shop. I'm not askin'."],
);

// Wes's game, the band version (band.js). John Wesley and his friends are on their way to marching band practice.
const BAND_LINES = {
  title: ['John Wesley', 'Marching Band'],
  mesa: { wes: ['You said it was just up the hill.', 'Closed? At this hour?', 'One... venti...'], german: ['The best coffee is always at the top, querido.', 'Not closed. CLOSED closed.', 'At least they left the sign!'], yell: '¡DIOS MÍO!' },
  how: ['Drag your finger. John Wesley follows it.', 'Walk up to every family. They have your instruments.'],
  start: 'Off to marching band practice!',
  // what each family hands over: [instrument, what they say]
  prickets: ['triangle', 'It has a nice little ring to it!'], greens: ['drums', 'We ALL play the drums!'], drakes: ['clarinet', "I've been told I sound like one."],
  pages: ['flute', 'Bring it back. It is due Tuesday.'], bakers: ['cymbals', 'Careful, they were pie pans!'], adams: ['cello', 'We only play it at midnight.'],
  smiths: ['sousaphone', 'Made it myself. Out of a tub.'], proctors: ['trumpet', 'You may begin... now.'], mckinneys: ['bagpipes', 'Every band needs the pipes, lad!'],
  walk: [[200, 'blo', "We can't march with no instruments, John Wesley!"], [1950, 'boomer', 'BOOMER!'], [2040, 'chip', 'SOONER!'], [4150, 'bru', "Y'all, we sound good!"], [6300, 'blo', 'John Wesley, march by me!'], [8200, 'john', 'I like this neighborhood.']],
  missed: (n) => n + ' of 9. Close enough!',
  all: 'The whole marching band!',
  band: 'Practice makes perfect!',
  // the comic book scene. The first four lines are Max's words
  comic: { john: ['The people coming from that church want to put their hands on us.', 'What could go wrong?'], bru: 'What happened to John?', blo: 'Like, I think, like he was...', jw: 'RUN!' },
  card: ['JOHN', 'Best friend. Trumpet.', 'Status: FINE', 'Status: SAVED'], cardBlo: ['STATUS', 'Mid-sentence.', 'Status: FINE', 'Status: SAVED'],
  green: ['Ahh.', 'Nice evening.', 'Huh.', 'Mornin\'.'],
  car: 'Get to the Beretta!', go: 'Go, John Wesley! Go!',
  honk: 'Tap to honk',
  home: "You're home now",
};

// ---------- Dusty's birthday race (race.js) ----------
const RC_LIVE = true;   // Dusty's race opens from Main Street and shows on the medal board (false = test link only)
const RACE_LINES = {
  title: 'The Colonel Sanders', sub: "Dusty's birthday race",
  banner: 'Happy Birthday Dusty',
  party: {
    all: 'Happy birthday, Dusty!', wes: ["Got you a little somethin'.", 'We call her the Colonel Sanders.', "Stef's family in Germany sent an internal combustion engine.", 'I put it in a carriage.', 'Well, go on. Test her out!'],
    dusty: ['Is that... Bernie?', 'I LOVE Bernie.', 'Does it have a horn?'], jimmy: 'All the brothers built it together.', where: 'Where is it?', door: "It wouldn't fit through the door.", tryIt: 'Try it.', nancy: '...Happy birthday, sweetheart.',
  },
  honk: 'Tap to try the horn', how: ['Slide your finger to steer', 'Tap STEAM to go faster. It burns coal', 'Cows! Tap HORN to scare them off'],
  drive: ["Open desert. Let's see what she can do!", 'Cows! Where was that horn?', "Hold on. Who's that?"], go: 'Eat my steam!',
  savagesSeen: 'Savages...',
  // meeting the Savages: who talks (yell = Dusty yelling, all = all of them, sav0 red shirt, sav1 purple (the kid), sav2 blue, sav3 orange, sav4 yellow, sav5 white beard)
  meet: [['yell', 'SAVAGES!'], ['all', 'DUSTY!'], ['sav0', 'What happened to your horse?'], ['dusty', "It's a car. My brothers built it!"], ['sav2', 'That explains the smell.'], ['sav3', 'Who puts wheels on an oven?'], ['sav4', 'Did Wes read the instructions, or just guess?'], ['sav1', "I could outrun that. And I'm eleven."],
    ['sav5', "My grandmother's faster. In her rocking chair."], ['dusty', "Alright. Let's race and see who's faster!"], ['sav0', 'Loser washes the horses.']],
  dusty: ['Yee-haw!', "She's got some giddy-up!", 'Best birthday ever!'], hit: ['Sorry, ma\'am!', 'Wes is gonna kill me.', "That'll buff out."],
  savages: ['Nice wagon, cousin!', "What's that thing eat?", 'Happy birthday!', 'My horse is embarrassed.', 'You call that a horse?', 'Is that Bernie Sanders?!', 'Save us some cake!'],
  ranger: ['Pull that contraption over!', 'Step out of the carriage, Colonel.', 'Walk the line for me.', "What's in the jar?", 'Straight as an arrow. Happy birthday, sir.', "Hmm. I'm writin' that down as dancin'. Happy birthday."],
  stop: { how: 'Slide to keep Dusty on the line', dusty: ['But it\'s my birthday.', 'Lemonade.'] },
  jump: ["Now, nobody told Dusty the bridge was out.", "And nobody told the bridge about Dusty."], bridge: "We'll take the long way.",
  end: { wes: 'So? How do you like her?', dusty: ["Wes, she's the best thing I ever...", '...I love it.'], jerry: 'I SAID use more than one screw!', jimmy: 'It was a group effort.' },
};
MEDAL_LINES.push(
  ['race', 1, 'wes', "She only had to run once. That's all I promised."],
  ['race', 2, 'angel', 'First place. He slept in the driving goggles.'],
  ['race', 3, 'dusty', 'Bernie would be proud.'],
);
