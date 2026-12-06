import type { Riddle, RiddleCategory, Tier } from './types';

/**
 * Puzzles #002 to #031: thirty hand-scheduled days.
 *
 * Each list below holds one tier. Day N takes item N-2 from every list, so a
 * day always runs tier 1 (opener) to tier 6 (closer). Inside every riddle the
 * five clues go from cryptic to clear.
 */

type Def = {
  id: string;
  category: RiddleCategory;
  answer: string;
  clues: [string, string, string, string, string];
  accept?: string[];
  reject?: string[];
};

// ───────────────────────── Tier 1 · openers ─────────────────────────
const T1: Def[] = [
  {
    id: 'key', category: 'everyday', answer: 'Key',
    clues: [
      "I have teeth, but I only ever bite into one thing.",
      "Pianos have dozens of me, and none of us open anything.",
      "Lose me and a perfectly good house becomes a wall.",
      "I live on a ring in your pocket and jingle when you walk.",
      "I'm the small metal thing that unlocks a door.",
    ],
    accept: ['keys', 'house key', 'door key'],
  },
  {
    id: 'shadow', category: 'nature', answer: 'Shadow',
    clues: [
      "I'm longest at the start and end of the day and almost gone at noon.",
      "Detectives do me to suspects; boxers do me to an empty room.",
      "I copy every move you make, but never your colours.",
      "Stand between a lamp and a wall and I appear.",
      "I'm the dark shape you cast when you block the light.",
    ],
    accept: ['shadows'],
  },
  {
    id: 'towel', category: 'everyday', answer: 'Towel',
    clues: [
      "I'm there at the end of every swim, but I never go in the water.",
      "Boxing coaches throw me in to admit defeat.",
      "I start the day folded and end it hanging up, exhausted.",
      "Hotels hope you won't pack me in your suitcase.",
      "You dry yourself with me after a shower.",
    ],
    accept: ['towels', 'bath towel', 'beach towel'],
  },
  {
    id: 'zipper', category: 'everyday', answer: 'Zipper',
    clues: [
      "I bring two sides together, one tooth at a time.",
      "My teeth interlock all day, and I've never chewed anything.",
      "A tiny pull tab is the only handle I have.",
      "If I'm down on your jeans, a good friend will tell you quietly.",
      "I'm the sliding fastener on jackets, jeans and bags.",
    ],
    accept: ['zip', 'zippers', 'zips', 'zip fastener', 'fly'],
  },
  {
    id: 'ladder', category: 'everyday', answer: 'Ladder',
    clues: [
      "I help you rise one step at a time, and I never go anywhere myself.",
      "Ambitious people climb a corporate version of me.",
      "Walking underneath me is supposed to be bad luck.",
      "Firefighters, window cleaners and painters all carry me.",
      "I have rungs, and you climb me to reach high places.",
    ],
    accept: ['ladders', 'stepladder', 'step ladder'],
  },
  {
    id: 'pillow', category: 'everyday', answer: 'Pillow',
    clues: [
      "Every night I carry the weight of someone's thoughts.",
      "I get punched by the restless and fluffed by the tidy.",
      "Lost teeth are left under me for a fairy to collect.",
      "Sleepover fights are fought with me.",
      "I'm the soft cushion you rest your head on in bed.",
    ],
    accept: ['pillows'],
  },
  {
    id: 'kettle', category: 'everyday', answer: 'Kettle',
    clues: [
      "I scream when I'm finished, not when I'm hurt.",
      "A pot once called me black.",
      "Hard water leaves chalky scale inside me.",
      "In Britain I'm switched on the moment anything goes wrong.",
      "I boil water for tea.",
    ],
    accept: ['kettles', 'tea kettle', 'teakettle', 'electric kettle'],
  },
  {
    id: 'toothbrush', category: 'everyday', answer: 'Toothbrush',
    clues: [
      "I spend four minutes a day in your mouth and never get a word in.",
      "I'm one of the few things you should never share, even with family.",
      "My bristles splay out when I'm worn out.",
      "Dentists say to swap me for a new one every three months.",
      "I'm what you use with toothpaste to clean your teeth.",
    ],
    accept: ['tooth brush', 'toothbrushes', 'electric toothbrush'],
  },
  {
    id: 'balloon', category: 'everyday', answer: 'Balloon',
    clues: [
      "Grown-ups fill me with their own breath, then hand me to a child.",
      "Prices and egos can do what I do when they get too big.",
      "I hold my breath until something sharp comes along.",
      "Let go of my string at a party and I'm gone for good.",
      "I'm the rubber bag you blow up for birthday parties.",
    ],
    accept: ['balloons', 'party balloon', 'helium balloon'],
  },
  {
    id: 'map', category: 'everyday', answer: 'Map',
    clues: [
      "I can fit a whole country into your pocket.",
      "Places that get put on me suddenly become famous.",
      "I always show north at the top, even when you're facing south.",
      "Pirates mark the treasure on me with an X.",
      "I'm a drawing that shows you where places are.",
    ],
    accept: ['maps', 'atlas', 'road map', 'street map'],
  },
  {
    id: 'scissors', category: 'everyday', answer: 'Scissors',
    clues: [
      "I'm a single tool, yet you always talk about me as a pair.",
      "Running with me is one of the first things you're told not to do.",
      "I'm famously awkward for left-handed people.",
      "In a famous hand game, I beat paper and lose to rock.",
      "I cut paper with two crossing blades.",
    ],
    accept: ['scissor', 'pair of scissors', 'shears'],
  },
  {
    id: 'lighthouse', category: 'everyday', answer: 'Lighthouse',
    clues: [
      "I spend my whole life telling visitors to stay away.",
      "I'm a tall tower with one very bright idea.",
      "My keepers once lived beside me for weeks at a time.",
      "Ships at night watch for my sweeping beam.",
      "I'm the tower on the coast with a light that warns ships.",
    ],
    accept: ['lighthouses', 'light house', 'beacon'],
  },
  {
    id: 'doorbell', category: 'everyday', answer: 'Doorbell',
    clues: [
      "One press from a stranger and I make the whole house jump.",
      "I'm the only thing at your front door everyone is allowed to push.",
      "These days I often come with a camera and film whoever touches me.",
      "Delivery drivers ring me, then leave before you get there.",
      "I chime when someone presses the button outside your front door.",
    ],
    accept: ['door bell', 'doorbells', 'bell', 'buzzer'],
  },
  {
    id: 'thermometer', category: 'everyday', answer: 'Thermometer',
    clues: [
      "I can't feel anything, but I'm the first to know you have a fever.",
      "I'll tell you exactly how hot you are, and it's never a compliment.",
      "Old versions of me held a silvery liquid metal.",
      "Parents slip me under a sick child's tongue.",
      "I measure temperature.",
    ],
    accept: ['thermometers'],
  },
  {
    id: 'calendar', category: 'everyday', answer: 'Calendar',
    clues: [
      "I know every day of your year, but I can't tell you the time.",
      "My dates never go out to dinner.",
      "Every New Year I'm replaced by a younger version of myself.",
      "Advent versions of me hide chocolates behind little doors.",
      "I show the days, weeks and months of the year.",
    ],
    accept: ['calendars', 'calender', 'diary', 'planner'],
  },
  {
    id: 'bubble', category: 'nature', answer: 'Bubble',
    clues: [
      "I'm all skin and nothing inside, and I only last a few seconds.",
      "Housing markets have me before they burst, and so do people in their own little world.",
      "My surface swirls with rainbow colours.",
      "Children blow me through a little plastic wand.",
      "I'm a floating ball of soapy film filled with air.",
    ],
    accept: ['bubbles', 'soap bubble'],
  },
  {
    id: 'eraser', category: 'everyday', answer: 'Eraser',
    clues: [
      "Every mistake I fix makes me a little smaller.",
      "I can wipe out history, as long as it was written in graphite.",
      "I leave crumbs on the page after I've done my job.",
      "I'm usually the pink tip on the end of a pencil.",
      "I rub out pencil marks.",
    ],
    accept: ['rubber', 'erasers', 'pencil eraser'],
  },
  {
    id: 'glove', category: 'everyday', answer: 'Glove',
    clues: [
      "I have five fingers and no bones, and I'm empty most of the year.",
      "Throwing me down was once a challenge to a duel.",
      "My partner and I get separated forever on buses and pavements.",
      "Boxers, goalkeepers and surgeons all wear me.",
      "You wear me on your hand to keep it warm.",
    ],
    accept: ['gloves', 'mitten', 'mittens', 'mitt'],
  },
  {
    id: 'remote-control', category: 'technology', answer: 'Remote Control',
    clues: [
      "Whoever holds me holds the power in the living room.",
      "I work from a distance, like a lot of people since 2020.",
      "I'm covered in buttons that nobody has ever pressed.",
      "When I go missing, check between the sofa cushions.",
      "I change the TV channel from across the room.",
    ],
    accept: ['remote', 'tv remote', 'clicker', 'controller', 'zapper', 'remotes'],
  },
  {
    id: 'fridge', category: 'everyday', answer: 'Fridge',
    clues: [
      "I'm cold-hearted, yet my door is covered in children's art.",
      "Nobody has ever proved my light really goes off when I'm shut.",
      "I hum quietly all night while the house sleeps.",
      "People open me, stare inside, close me, then come back five minutes later.",
      "I keep your food cold in the kitchen.",
    ],
    accept: ['refrigerator', 'fridges', 'fridge freezer', 'freezer', 'icebox'],
  },
  {
    id: 'sock', category: 'everyday', answer: 'Sock',
    clues: [
      "I'm worn in pairs, yet I'm famous for running away alone.",
      "Puppeteers on a budget turn me into a friend.",
      "The washing machine is suspected of eating me.",
      "At Christmas, a big one of me hangs by the fireplace.",
      "I'm worn on your foot inside a shoe.",
    ],
    accept: ['socks', 'stocking', 'stockings'],
  },
  {
    id: 'lock', category: 'everyday', answer: 'Lock',
    clues: [
      "I stay closed-minded until the right one comes along.",
      "Hair can have one of me, and so can a canal.",
      "Couples hang me on bridges and throw away my partner.",
      "Combination versions of me need three or four numbers.",
      "A key opens me.",
    ],
    accept: ['locks', 'padlock', 'combination lock'],
  },
  {
    id: 'bed', category: 'everyday', answer: 'Bed',
    clues: [
      "I have a head and a foot, and I only get a body at night.",
      "Rivers and flowers have one of me too.",
      "Monsters are said to live underneath me.",
      "You're supposed to make me every morning.",
      "I'm the furniture you sleep in.",
    ],
    accept: ['beds', 'mattress'],
  },
  {
    id: 'coin', category: 'everyday', answer: 'Coin',
    clues: [
      "I have two faces, and I'm often asked to settle an argument.",
      "I get thrown into fountains along with a wish.",
      "Fewer of me jingle in pockets every year as people tap cards instead.",
      "Before a football match, the referee flips me.",
      "I'm a small, round piece of metal money.",
    ],
    accept: ['coins', 'penny', 'cent', 'quarter'],
  },
  {
    id: 'elevator', category: 'everyday', answer: 'Elevator',
    clues: [
      "I go up and down all day and never leave the building.",
      "Entrepreneurs are told to pitch their idea in the time it takes to ride me.",
      "Strangers inside me suddenly find the floor numbers fascinating.",
      "In a fire, signs tell you to take the stairs instead of me.",
      "I carry people between the floors of a building.",
    ],
    accept: ['lift', 'lifts', 'elevators'],
  },
  {
    id: 'window', category: 'everyday', answer: 'Window',
    clues: [
      "You can see right through me, and I'm not offended.",
      "Your computer screen is full of me, and so is your house.",
      "Birds sometimes don't realise I'm there.",
      "Shoppers do me without buying anything.",
      "I'm the glass pane that lets light into a room.",
    ],
    accept: ['windows', 'window pane', 'windowpane'],
  },
  {
    id: 'paper-clip', category: 'everyday', answer: 'Paper Clip',
    clues: [
      "I'm a single bent wire, and I hold everything together.",
      "Straighten me out and I'll reset a router or open a SIM tray.",
      "A cartoon version of me once offered unwanted help in a word processor.",
      "Someone famously traded one red one of me, swap by swap, up to a house.",
      "I'm the small bent wire that holds sheets of paper together.",
    ],
    accept: ['paperclip', 'paperclips', 'paper clips', 'clip'],
  },
  {
    id: 'toaster', category: 'everyday', answer: 'Toaster',
    clues: [
      "I give bread a tan.",
      "I'm the only kitchen appliance that jumps when it's done.",
      "Crumbs collect inside me until someone turns me upside down.",
      "Put two slices of bread in my slots and push my lever down.",
      "I turn bread into toast.",
    ],
    accept: ['toasters', 'toaster oven'],
  },
  {
    id: 'sandcastle', category: 'everyday', answer: 'Sandcastle',
    clues: [
      "My kingdom lasts exactly until high tide.",
      "My moat fills itself every time a wave comes in.",
      "Little brothers knock me down on purpose.",
      "My towers are shaped with a bucket and my walls with a spade.",
      "I'm the castle children build on the beach.",
    ],
    accept: ['sand castle', 'sandcastles'],
  },
  {
    id: 'charger', category: 'technology', answer: 'Charger',
    clues: [
      "I'm what you hunt for in a panic at 1%.",
      "Knights once rode my namesake into battle; your phone needs me every night.",
      "My cable is always a little too short to reach the bed.",
      "Everyone at a party asks to borrow me.",
      "I plug into the wall and fill your phone's battery.",
    ],
    accept: ['chargers', 'phone charger', 'charging cable', 'cable'],
  },
];

// ───────────────────────── Tier 2 ─────────────────────────
const T2: Def[] = [
  {
    id: 'emoji', category: 'technology', answer: 'Emoji',
    clues: [
      "I'm a whole sentence squeezed into a single character.",
      "I was born in Japan, and now the whole world speaks me.",
      "Older relatives use me in ways nobody under thirty understands.",
      "I'm often the little yellow face at the end of a text.",
      "I'm a small picture used in text messages.",
    ],
    accept: ['emojis', 'emoticon', 'emoticons', 'smiley'],
  },
  {
    id: 'hashtag', category: 'technology', answer: 'Hashtag',
    clues: [
      "Americans called me the pound sign before I became famous.",
      "I can turn a single word into a crowd.",
      "On a phone keypad, I sit next to the star.",
      "Put me in front of a word on social media and it becomes searchable.",
      "I'm the # symbol used to tag posts.",
    ],
    accept: ['hash tag', 'hashtags', 'hash', 'pound sign', 'number sign'],
  },
  {
    id: 'selfie', category: 'technology', answer: 'Selfie',
    clues: [
      "I'm a portrait where the artist and the subject are the same person.",
      "My best angle is usually from slightly above.",
      "Sticks were sold just to make me longer.",
      "Your phone's front camera exists mostly for me.",
      "I'm a photo you take of yourself.",
    ],
    accept: ['selfies', 'self portrait'],
  },
  {
    id: 'podcast', category: 'technology', answer: 'Podcast',
    clues: [
      "I'm a radio show that waits for you.",
      "I'm often recorded in a cupboard lined with foam.",
      "It feels like everyone you meet is starting one of me.",
      "People listen to my episodes on their commute.",
      "I'm an audio show you download or stream.",
    ],
    accept: ['podcasts', 'pod cast'],
  },
  {
    id: 'barcode', category: 'technology', answer: 'Barcode',
    clues: [
      "I'm a row of stripes that tells a machine your price.",
      "Zebras wear a version of me that no machine can scan.",
      "A thin red line of light reads me from side to side.",
      "Every product at the supermarket checkout carries one of me.",
      "I'm the black and white lines a scanner reads at the till.",
    ],
    accept: ['bar code', 'barcodes', 'upc'],
  },
  {
    id: 'group-chat', category: 'technology', answer: 'Group Chat',
    clues: [
      "I'm a room with no walls where twenty people can ignore each other at once.",
      "My notifications are the first thing people mute.",
      "Someone in me always replies to a message from three hours ago.",
      "Families and friends name me with emojis and inside jokes.",
      "I'm a messaging conversation with several people at once.",
    ],
    accept: ['groupchat', 'group chats', 'group text', 'group message', 'gc'],
  },
  {
    id: 'voicemail', category: 'technology', answer: 'Voicemail',
    clues: [
      "I'm a conversation where only one person shows up.",
      "My inbox fills up without a single email in it.",
      "Younger people treat me like a letter they'll never open.",
      "Please leave your message after the beep.",
      "I'm the recorded message left when nobody answers your call.",
    ],
    accept: ['voice mail', 'voicemails', 'voice message', 'answering machine', 'answerphone'],
  },
  {
    id: 'playlist', category: 'technology', answer: 'Playlist',
    clues: [
      "I'm a story told entirely through other people's songs.",
      "Making one of me for someone used to be a love letter on tape.",
      "Shuffle me and I forget my own order.",
      "Gym, road-trip and heartbreak versions of me sound nothing alike.",
      "I'm a list of songs put together to play in order.",
    ],
    accept: ['playlists', 'play list', 'mixtape', 'mix tape'],
  },
  {
    id: 'spoiler', category: 'everyday', answer: 'Spoiler',
    clues: [
      "I can ruin a whole story in one sentence.",
      "Racing cars wear me on the back; fans dread me on the internet.",
      "People put warnings on me, then scream when they see me anyway.",
      "Telling someone the ending of a film they haven't seen is me.",
      "I'm information that gives away a plot twist too early.",
    ],
    accept: ['spoilers', 'spoiler alert'],
  },
  {
    id: 'meme', category: 'technology', answer: 'Meme',
    clues: [
      "I'm an inside joke shared by millions of strangers.",
      "A scientist coined my name in 1976 for ideas that spread like genes.",
      "I'm usually the same picture with new words on top.",
      "A cat, a frog or a confused man in a car can all become me.",
      "I'm a funny image or video that spreads online.",
    ],
    accept: ['memes'],
  },
  {
    id: 'notification', category: 'technology', answer: 'Notification',
    clues: [
      "I interrupt you hundreds of times a day, and you asked me to.",
      "Turning me off is everyone's favourite productivity tip.",
      "When I pile up, an app grows a little red number.",
      "I slide down from the top of your screen with a ding.",
      "I'm an alert from an app telling you something new happened.",
    ],
    accept: ['notifications', 'alert', 'alerts', 'push notification', 'notif'],
  },
  {
    id: 'snooze', category: 'technology', answer: 'Snooze',
    clues: [
      "I give you nine more minutes and take away your whole morning.",
      "Hit me hard enough and I'll let you dream a little longer.",
      "Whoever designed me decided nine minutes was the right amount of mercy.",
      "I sit on the alarm clock right next to 'stop'.",
      "Press me to delay your alarm and sleep a bit longer.",
    ],
    accept: ['snooze button', 'snoozing', 'snooze alarm'],
  },
  {
    id: 'subtitles', category: 'technology', answer: 'Subtitles',
    clues: [
      "I let you hear with your eyes.",
      "An Oscar-winning director called me a one-inch-tall barrier worth getting over.",
      "Half the world now leaves me on even when they understand every word.",
      "Turn me on to watch a film in a language you don't speak.",
      "I'm the words at the bottom of the screen showing what's being said.",
    ],
    accept: ['subtitle', 'captions', 'caption', 'closed captions', 'subs', 'cc'],
  },
  {
    id: 'buffering', category: 'technology', answer: 'Buffering',
    clues: [
      "I go round and round in circles without getting anywhere.",
      "I always seem to arrive at the best part.",
      "Weak wifi makes me show up more often.",
      "A spinning wheel in the middle of your video means I'm happening.",
      "I'm when a video pauses to load more data.",
    ],
    accept: ['buffer', 'loading', 'spinning wheel', 'buffering wheel'],
  },
  {
    id: 'gps', category: 'technology', answer: 'GPS',
    clues: [
      "I know exactly where you are because a few satellites told me.",
      "Drivers have followed me straight into lakes.",
      "I've made printed road atlases almost extinct.",
      "'Recalculating' is what I say when you ignore me.",
      "I'm the satellite system your phone uses to find your location.",
    ],
    accept: ['sat nav', 'satnav', 'satellite navigation', 'global positioning system', 'navigation'],
  },
  {
    id: 'bluetooth', category: 'technology', answer: 'Bluetooth',
    clues: [
      "I connect things that never touch.",
      "I'm named after a Viking-age king with a memorable tooth.",
      "My logo is two old runes joined together.",
      "Wireless headphones and car speakers pair with your phone using me.",
      "I'm the short-range wireless link between devices.",
    ],
    accept: ['blue tooth'],
  },
  {
    id: 'headphones', category: 'technology', answer: 'Headphones',
    clues: [
      "I let you be alone in a crowded room.",
      "Wearing me says 'please don't talk to me' without a word.",
      "My wires tie themselves in knots inside your pocket.",
      "Noise-cancelling versions of me are perfect for flights.",
      "You wear me over or in your ears to listen to music.",
    ],
    accept: ['headphone', 'earphones', 'earbuds', 'headset', 'airpods', 'earpods'],
  },
  {
    id: 'vending-machine', category: 'everyday', answer: 'Vending Machine',
    clues: [
      "I'm a shop with no staff that never closes.",
      "Japan has more of me per person than anywhere else.",
      "Snacks get stuck inside me just before they fall.",
      "Put in coins, press a number and wait for the crisps to drop.",
      "I'm the machine that sells snacks and drinks.",
    ],
    accept: ['vending machines', 'vending', 'snack machine'],
  },
  {
    id: 'traffic-light', category: 'everyday', answer: 'Traffic Light',
    clues: [
      "I have three eyes, but I only ever open one at a time.",
      "I tell strangers when to stop and go, and nobody argues with me.",
      "My amber moment makes some drivers speed up.",
      "Red means stop, green means go.",
      "I control cars at a junction with coloured lights.",
    ],
    accept: ['traffic lights', 'stoplight', 'stop light', 'traffic signal'],
  },
  {
    id: 'escalator', category: 'everyday', answer: 'Escalator',
    clues: [
      "My steps keep disappearing into the floor.",
      "My handrail never seems to move at quite the same speed as my steps.",
      "In London, you stand on my right and walk on my left.",
      "You ride me between the floors of a shopping centre.",
      "I'm a moving staircase.",
    ],
    accept: ['escalators', 'moving staircase', 'moving stairs'],
  },
  {
    id: 'treadmill', category: 'everyday', answer: 'Treadmill',
    clues: [
      "I let you go for a run and end up exactly where you started.",
      "A dull job that goes nowhere gets named after me.",
      "Hamsters have a round version of me.",
      "You run on my moving belt at the gym.",
      "I'm the gym machine with a moving belt you walk or run on.",
    ],
    accept: ['treadmills', 'tread mill', 'running machine'],
  },
  {
    id: 'microwave', category: 'everyday', answer: 'Microwave',
    clues: [
      "I spin your dinner in circles and hum while it happens.",
      "I'm a kind of radiation, but I'm mostly famous for leftovers.",
      "Put metal inside me and sparks fly.",
      "Office kitchens queue for me at lunchtime.",
      "I heat food in minutes on a spinning plate.",
    ],
    accept: ['microwaves', 'microwave oven'],
  },
  {
    id: 'airplane-mode', category: 'technology', answer: 'Airplane Mode',
    clues: [
      "I let you leave the world without leaving the ground.",
      "Switch me on and your phone stops listening to everyone.",
      "People use me on land to save battery or get some peace.",
      "Cabin crew ask you to turn me on before take-off.",
      "I'm the phone setting that switches off calls, data and signals.",
    ],
    accept: ['aeroplane mode', 'flight mode', 'plane mode', 'airplane'],
  },
  {
    id: 'ringtone', category: 'technology', answer: 'Ringtone',
    clues: [
      "I'm a song you mostly hear while rushing to make it stop.",
      "When mine is the default, everyone in the café checks their pocket.",
      "People once paid to have a crazy cartoon frog as me.",
      "Most people keep me on silent these days.",
      "I'm the sound your phone plays when someone calls.",
    ],
    accept: ['ringtones', 'ring tone', 'ringer'],
  },
  {
    id: 'tattoo', category: 'everyday', answer: 'Tattoo',
    clues: [
      "I'm a decision you carry for the rest of your life.",
      "In Edinburgh, I'm a military show with marching bands.",
      "Sailors made me popular with anchors and swallows.",
      "Getting an ex's name as me is famously a bad idea.",
      "I'm a design inked permanently into your skin.",
    ],
    accept: ['tattoos', 'tat'],
  },
  {
    id: 'jigsaw', category: 'everyday', answer: 'Jigsaw Puzzle',
    clues: [
      "I'm a picture that comes apart on purpose.",
      "The charity-shop version of me is always missing one piece.",
      "Edges and corners first, everyone says.",
      "I come in a box with a picture of how I'll look when I'm finished.",
      "I'm a puzzle made of interlocking cardboard pieces.",
    ],
    accept: ['jigsaw', 'jigsaws', 'jigsaw puzzles', 'puzzle'],
  },
  {
    id: 'boomerang', category: 'everyday', answer: 'Boomerang',
    clues: [
      "Throw me away and I come straight back.",
      "A looping video that plays forwards and backwards forever is named after me.",
      "My curved wings were first used for hunting in Australia.",
      "If you don't catch me on the way back, I might catch you.",
      "I'm the curved throwing stick that returns to you.",
    ],
    accept: ['boomerangs'],
  },
  {
    id: 'sunscreen', category: 'everyday', answer: 'Sunscreen',
    clues: [
      "I'm the only thing standing between you and becoming a lobster.",
      "My factor number matters more than my smell.",
      "Everyone misses the same spot in the middle of their back with me.",
      "You should reapply me every two hours at the beach.",
      "I'm the lotion that protects you from sunburn.",
    ],
    accept: ['sun screen', 'suncream', 'sun cream', 'sunblock', 'sun block', 'spf'],
  },
  {
    id: 'wishbone', category: 'nature', answer: 'Wishbone',
    clues: [
      "I break in two, and only one half gets lucky.",
      "Technically, I'm a bird's collarbone.",
      "I'm saved and dried after a roast chicken dinner.",
      "Two people tug on me, and whoever keeps the bigger piece makes a wish.",
      "I'm the forked bone from a chicken you pull to make a wish.",
    ],
    accept: ['wish bone', 'wishbones', 'furcula'],
  },
  {
    id: 'price-tag', category: 'everyday', answer: 'Price Tag',
    clues: [
      "I'm a tiny label that decides whether you fall in love.",
      "People snip me off presents and forget the one on the bottom.",
      "A 2011 pop hit insisted it wasn't about me.",
      "I hang from clothes in a shop with a number on me.",
      "I'm the label that shows how much something costs.",
    ],
    accept: ['price tags', 'tag', 'price label', 'price sticker'],
  },
];

// ───────────────────────── Tier 3 ─────────────────────────
const T3: Def[] = [
  {
    id: 'pun', category: 'wordplay', answer: 'Pun',
    clues: [
      "I make people groan, and I consider that a success.",
      "My favourite trick is making one word do two jobs.",
      "Dad jokes are mostly made of me.",
      "'I used to be a banker, but I lost interest' is an example of me.",
      "I'm a joke that plays on a word with two meanings.",
    ],
    accept: ['puns', 'wordplay', 'play on words', 'dad joke'],
  },
  {
    id: 'typo', category: 'wordplay', answer: 'Typo',
    clues: [
      "I'm a mistake made by fingers, not by brains.",
      "Proofreaders hunt me, and I hide in plain sight.",
      "Your brain often reads right past me and fixes me without telling you.",
      "Hitting 'teh' instead of 'the' creates me.",
      "I'm a spelling mistake made while typing.",
    ],
    accept: ['typos', 'misprint', 'typing error', 'spelling mistake', 'spelling error', 'typographical error'],
  },
  {
    id: 'nickname', category: 'everyday', answer: 'Nickname',
    clues: [
      "Friends give me to you, and you can't give me back.",
      "I'm how a William becomes a Bill.",
      "I'm the reason the tallest person on the team is called 'Tiny'.",
      "Family and teammates call you by me instead of your real name.",
      "I'm the informal name people call you.",
    ],
    accept: ['nicknames', 'nick name', 'pet name', 'alias', 'moniker'],
  },
  {
    id: 'handshake', category: 'everyday', answer: 'Handshake',
    clues: [
      "I seal a deal without a single signature.",
      "Computers do me too, before they agree to talk.",
      "Too firm or too limp, and I say more about you than your words.",
      "You offer your right hand when you meet someone new.",
      "I'm when two people grip hands and move them up and down.",
    ],
    accept: ['handshakes', 'hand shake', 'shaking hands', 'shake hands'],
  },
  {
    id: 'applause', category: 'everyday', answer: 'Applause',
    clues: [
      "I'm the sound of a crowd agreeing all at once.",
      "My slow version can be sarcastic or the start of something huge.",
      "Signs light up to tell studio audiences when to give me.",
      "You give me at the end of a show.",
      "I'm the noise of an audience clapping.",
    ],
    accept: ['clapping', 'clap', 'claps', 'ovation', 'standing ovation', 'round of applause'],
  },
  {
    id: 'goosebumps', category: 'nature', answer: 'Goosebumps',
    clues: [
      "The cold gives me to you, and so does a great song.",
      "I'm what's left of the fur your ancestors used to fluff up.",
      "A famous series of spooky children's books took my name.",
      "The hair on your arm stands up when I appear.",
      "I'm the little bumps on your skin when you're cold or scared.",
    ],
    accept: ['goosebump', 'goose bumps', 'goose pimples', 'goosepimples', 'gooseflesh', 'chills'],
  },
  {
    id: 'sneeze', category: 'nature', answer: 'Sneeze',
    clues: [
      "I escape your body before you can stop me.",
      "Some people do me just by looking at the sun.",
      "Your eyes always close when I happen.",
      "Afterwards, people say 'bless you'.",
      "I'm the sudden 'achoo' through your nose.",
    ],
    accept: ['sneezes', 'sneezing', 'achoo', 'atishoo'],
  },
  {
    id: 'blush', category: 'nature', answer: 'Blush',
    clues: [
      "I give your secret away without saying a word.",
      "Make-up comes in a powder named after me.",
      "Compliments set me off just as often as embarrassment.",
      "Your cheeks turn red when I happen.",
      "I'm when your face goes pink because you're embarrassed.",
    ],
    accept: ['blushing', 'blushes', 'blusher', 'flush'],
  },
  {
    id: 'wrinkle', category: 'nature', answer: 'Wrinkle',
    clues: [
      "Time writes on you using me.",
      "A new twist in an old plan is called me too.",
      "A long bath gives your fingertips a few of me.",
      "Irons exist to defeat me in shirts.",
      "I'm a small crease in skin or fabric.",
    ],
    accept: ['wrinkles', 'crease', 'creases'],
  },
  {
    id: 'fingerprint', category: 'technology', answer: 'Fingerprint',
    clues: [
      "You leave me on everything you touch, and nobody else has one like it.",
      "Your phone recognises you by me.",
      "Even identical twins don't share me.",
      "Detectives dust for me at crime scenes.",
      "I'm the unique pattern of lines on your fingertip.",
    ],
    accept: ['fingerprints', 'finger print', 'thumbprint', 'thumb print', 'prints'],
  },
  {
    id: 'heartbeat', category: 'nature', answer: 'Heartbeat',
    clues: [
      "I keep time for your whole life and never take a break.",
      "When I skip, it's either love or a trip to the doctor.",
      "I speed up when you're scared, in love or running for a bus.",
      "Doctors listen to me through a stethoscope.",
      "I'm the steady thump in your chest.",
    ],
    accept: ['heartbeats', 'heart beat', 'pulse', 'heart rate'],
  },
  {
    id: 'tears', category: 'nature', answer: 'Tears',
    clues: [
      "I fall from you when you're happiest and when you're saddest.",
      "Spelled the same but said differently, I can rip a page.",
      "Chopping onions brings me out without hurting your feelings.",
      "I roll down your cheeks when you cry.",
      "I'm the salty drops that come from your eyes.",
    ],
    accept: ['tear', 'teardrop', 'teardrops', 'crying'],
  },
  {
    id: 'whisper', category: 'everyday', answer: 'Whisper',
    clues: [
      "I'm speech with most of the voice taken out.",
      "Passed around a circle, I come out completely different.",
      "Secrets like to travel by me.",
      "You use me in a library.",
      "I'm when you speak very quietly, under your breath.",
    ],
    accept: ['whispers', 'whispering', 'murmur'],
  },
  {
    id: 'signature', category: 'everyday', answer: 'Signature',
    clues: [
      "I'm your name, and yet nobody can read me.",
      "A chef's best-known dish is named after me.",
      "Celebrities give me away to fans for free.",
      "You write me at the bottom of a contract.",
      "I'm your handwritten name, used to sign something.",
    ],
    accept: ['signatures', 'autograph'],
  },
  {
    id: 'scar', category: 'nature', answer: 'Scar',
    clues: [
      "I'm a story your skin tells long after it's over.",
      "A famous cartoon lion villain shares my name.",
      "I'm a little paler and shinier than the skin around me.",
      "A deep cut often leaves me behind when it heals.",
      "I'm the mark left on your skin after a wound heals.",
    ],
    accept: ['scars', 'scar tissue'],
  },
  {
    id: 'jet-lag', category: 'everyday', answer: 'Jet Lag',
    clues: [
      "I make you hungry at 3am in a city you've never seen.",
      "I arrive a day after you do.",
      "Flying east makes me worse than flying west.",
      "After a long flight, I scramble your sleep for days.",
      "I'm the tiredness you feel after flying across time zones.",
    ],
    accept: ['jetlag', 'jet lagged'],
  },
  {
    id: 'crossword', category: 'wordplay', answer: 'Crossword',
    clues: [
      "I'm a grid that only accepts answers, never questions.",
      "Across and down are the only directions I know.",
      "My cryptic version is famously British and maddening.",
      "Newspapers print me for you to fill in with a pen.",
      "I'm the word puzzle where answers fill a grid of squares.",
    ],
    accept: ['crosswords', 'cross word', 'crossword puzzle'],
  },
  {
    id: 'checkmate', category: 'logic', answer: 'Checkmate',
    clues: [
      "I end a war, and the king is never actually captured.",
      "My name comes from Persian words meaning the king is helpless.",
      "A fool's version of me can happen in just two moves.",
      "In chess, I'm when the king is attacked and can't escape.",
      "I'm the winning move in a game of chess.",
    ],
    accept: ['check mate', 'mate', 'checkmated'],
  },
  {
    id: 'dice', category: 'everyday', answer: 'Dice',
    clues: [
      "I always land face up, and I never know what I'm going to say.",
      "Chefs do me to onions.",
      "My opposite sides always add up to seven.",
      "Board games ask you to roll me.",
      "I'm the cube with dots from one to six.",
    ],
    accept: ['die', 'a die'],
  },
  {
    id: 'coffee', category: 'everyday', answer: 'Coffee',
    clues: [
      "I'm a bean that some people turn into a personality.",
      "Legend says goats discovered me by dancing after eating my berries.",
      "For many people, the morning doesn't officially start until I do.",
      "Baristas draw hearts in my foam.",
      "I'm the hot drink made from roasted beans.",
    ],
    accept: ['coffees', 'espresso', 'latte', 'cappuccino', 'americano', 'cup of coffee'],
  },
  {
    id: 'weekend', category: 'everyday', answer: 'Weekend',
    clues: [
      "I'm two days long and somehow feel like two hours.",
      "Sunday evening is the saddest part of me.",
      "Fridays are spent waiting for me.",
      "I'm Saturday and Sunday together.",
      "I'm the days off at the end of the working week.",
    ],
    accept: ['weekends', 'week end', 'saturday and sunday'],
  },
  {
    id: 'birthday', category: 'everyday', answer: 'Birthday',
    clues: [
      "I come once a year, and every time I make you a little older.",
      "Put 23 people in a room and there's a coin-flip chance two of them share me.",
      "Candles on a cake count how many of me you've had.",
      "People sing to you on me.",
      "I'm the anniversary of the day you were born.",
    ],
    accept: ['birthdays', 'bday', 'birth day', 'birthday party'],
  },
  {
    id: 'monday', category: 'everyday', answer: 'Monday',
    clues: [
      "I'm the most hated day, and I've done nothing wrong.",
      "A lasagne-loving cartoon cat hated me.",
      "My 'blue' version in January is said to be the gloomiest day of the year.",
      "I come straight after Sunday.",
      "I'm the first day of the working week.",
    ],
    accept: ['mondays'],
  },
  {
    id: 'midnight', category: 'everyday', answer: 'Midnight',
    clues: [
      "I'm the moment yesterday turns into today.",
      "Cinderella's magic ran out at me.",
      "Fireworks greet me every New Year's Eve.",
      "Both clock hands point straight up at me, in the dark.",
      "I'm twelve o'clock at night.",
    ],
    accept: ['12am', '12 am', 'twelve oclock', 'midnite'],
  },
  {
    id: 'sunset', category: 'nature', answer: 'Sunset',
    clues: [
      "I'm the end of the day that people pull over to watch.",
      "Laws can have a clause named after me that makes them expire.",
      "Cowboys ride off into me at the end of westerns.",
      "The sky turns orange and pink as I happen.",
      "I'm when the sun goes down in the evening.",
    ],
    accept: ['sunsets', 'sun set', 'sundown', 'dusk'],
  },
  {
    id: 'puddle', category: 'nature', answer: 'Puddle',
    clues: [
      "I'm a mirror that only appears after it rains.",
      "Children see me as an invitation; adults see me as an obstacle.",
      "I'm always deeper than I look, at the worst possible moment.",
      "Wellington boots were made for jumping in me.",
      "I'm a small pool of rainwater on the ground.",
    ],
    accept: ['puddles'],
  },
  {
    id: 'fog', category: 'nature', answer: 'Fog',
    clues: [
      "I'm a cloud that got lost and came down to visit.",
      "Your brain can get me when you're very tired.",
      "San Francisco gave its own version of me a name: Karl.",
      "Lighthouses sound their horns because of me.",
      "I'm the thick cloud near the ground that's hard to see through.",
    ],
    accept: ['mist', 'haze', 'fogs', 'fog bank'],
  },
  {
    id: 'thunder', category: 'nature', answer: 'Thunder',
    clues: [
      "I'm the sky clearing its throat.",
      "Dogs hide under the bed when I arrive.",
      "Count the seconds until I arrive to tell how far away the storm is.",
      "I always come after lightning.",
      "I'm the loud rumble you hear in a storm.",
    ],
    accept: ['thunderclap', 'thunder clap', 'thunderstorm'],
  },
  {
    id: 'snowflake', category: 'nature', answer: 'Snowflake',
    clues: [
      "I fall slowly, melt quickly, and I'm one of a kind.",
      "People who are easily offended get called by my name.",
      "I always grow six arms.",
      "Children try to catch me on their tongues.",
      "I'm a single ice crystal falling from the sky.",
    ],
    accept: ['snowflakes', 'snow flake', 'snow', 'flake'],
  },
  {
    id: 'pocket', category: 'everyday', answer: 'Pocket',
    clues: [
      "I'm a bag that goes everywhere you go, and you never have to carry me.",
      "A snooker table has six of me.",
      "Women's clothing is famous for fake versions of me.",
      "Keys, coins and fluff all end up inside me.",
      "I'm the little pouch sewn into trousers or a coat.",
    ],
    accept: ['pockets'],
  },
];

// ───────────────────────── Tier 4 ─────────────────────────
const T4: Def[] = [
  {
    id: 'rumour', category: 'abstract', answer: 'Rumour',
    clues: [
      "I get bigger every time I'm passed on, and nobody admits to starting me.",
      "Celebrities often refuse to confirm or deny me.",
      "Fleetwood Mac named a famous album after lots of me.",
      "Schools and offices run on me when nobody knows the facts.",
      "I'm a story that spreads from person to person and may not be true.",
    ],
    accept: ['rumor', 'rumours', 'rumors', 'gossip', 'hearsay'],
  },
  {
    id: 'habit', category: 'abstract', answer: 'Habit',
    clues: [
      "I'm what you do without deciding to.",
      "Nuns wear me.",
      "I take weeks to build and seconds to fall back into.",
      "Biting your nails can be a bad one of me.",
      "I'm something you do so often it becomes automatic.",
    ],
    accept: ['habits', 'routine'],
  },
  {
    id: 'patience', category: 'abstract', answer: 'Patience',
    clues: [
      "I'm what you lose in traffic and need most in a queue.",
      "In Britain, I'm also a card game you play on your own.",
      "I'm a virtue, people say, usually while making you wait.",
      "Waiting calmly without complaining takes a lot of me.",
      "I'm the ability to wait without getting annoyed.",
    ],
    accept: ['being patient', 'solitaire', 'tolerance'],
  },
  {
    id: 'advice', category: 'abstract', answer: 'Advice',
    clues: [
      "Everyone gives me away for free, and hardly anyone takes me.",
      "People often ask for me after they've already made up their minds.",
      "Agony aunts answer letters with me.",
      "A wise friend gives me when you're stuck.",
      "I'm a suggestion about what you should do.",
    ],
    accept: ['tip', 'tips', 'guidance', 'counsel', 'suggestion', 'advise'],
  },
  {
    id: 'curiosity', category: 'abstract', answer: 'Curiosity',
    clues: [
      "I'm the itch you get when a door is left slightly open.",
      "A NASA rover exploring Mars is named after me.",
      "Toddlers are made almost entirely of me, one 'why?' at a time.",
      "According to the proverb, I killed the cat.",
      "I'm the strong urge to know or learn something.",
    ],
    accept: ['curious', 'inquisitiveness', 'nosiness', 'wonder'],
  },
  {
    id: 'luck', category: 'abstract', answer: 'Luck',
    clues: [
      "I get blamed when things go wrong and rarely thanked when they go right.",
      "Beginners are said to have plenty of me.",
      "Four-leaf clovers and horseshoes are supposed to bring me.",
      "Actors say 'break a leg' instead of wishing me.",
      "I'm chance that makes good or bad things happen to you.",
    ],
    accept: ['fortune', 'good luck', 'chance', 'lucky', 'fate'],
  },
  {
    id: 'debt', category: 'abstract', answer: 'Debt',
    clues: [
      "The longer you ignore me, the bigger I get.",
      "You can be in me up to your eyeballs.",
      "My silent B is easy to miss, and so am I, until a letter arrives.",
      "Credit cards and student loans build me up.",
      "I'm money you owe to someone.",
    ],
    accept: ['debts', 'dept', 'loan', 'owing'],
  },
  {
    id: 'trust', category: 'abstract', answer: 'Trust',
    clues: [
      "I take years to build, seconds to break and forever to repair.",
      "Rich families keep money in a fund named after me.",
      "Falling backwards into a colleague's arms is a strange way to test me.",
      "When you rely on someone completely, you put me in them.",
      "I'm the belief that someone is honest and reliable.",
    ],
    accept: ['faith', 'trusting', 'belief'],
  },
  {
    id: 'excuse', category: 'abstract', answer: 'Excuse',
    clues: [
      "I'm always ready when the homework isn't.",
      "Add 'me' and I'll get you politely past people in a crowd.",
      "The dog eating it is my most famous version.",
      "People who turn up late usually arrive with me.",
      "I'm a reason you give to avoid getting the blame.",
    ],
    accept: ['excuses', 'alibi', 'pretext'],
  },
  {
    id: 'hindsight', category: 'abstract', answer: 'Hindsight',
    clues: [
      "I only show up after the decision has been made.",
      "My vision is perfect, but only when looking backwards.",
      "My eyesight is said to be twenty-twenty.",
      "'I should have seen that coming' is me talking.",
      "I'm understanding a situation only after it has happened.",
    ],
    accept: ['hind sight', 'retrospect', 'looking back'],
  },
  {
    id: 'procrastination', category: 'abstract', answer: 'Procrastination',
    clues: [
      "I'm the art of doing everything except the thing.",
      "I make your kitchen spotless the night before a deadline.",
      "I'm tomorrow's problem, today.",
      "Leaving your homework until the last minute is me.",
      "I'm putting off something you should be doing.",
    ],
    accept: ['procrastinating', 'procrastinate', 'putting off', 'stalling', 'delay'],
  },
  {
    id: 'nostalgia', category: 'abstract', answer: 'Nostalgia',
    clues: [
      "I'm homesickness for a time, not a place.",
      "I make old songs sound better than they ever were.",
      "Advertisers sell you your own childhood using me.",
      "Looking through old photos brings me on.",
      "I'm a fond, wistful longing for the past.",
    ],
    accept: ['nostalgic', 'reminiscence', 'sentimentality'],
  },
  {
    id: 'boredom', category: 'abstract', answer: 'Boredom',
    clues: [
      "I make a minute feel like an hour, and I'm worst when nothing is wrong.",
      "Scientists say I can actually make you more creative.",
      "Children announce me to their parents as if it's their job to fix it.",
      "Waiting rooms and long car journeys are full of me.",
      "I'm the feeling of having nothing interesting to do.",
    ],
    accept: ['bored', 'boring', 'tedium', 'ennui', 'monotony'],
  },
  {
    id: 'small-talk', category: 'everyday', answer: 'Small Talk',
    clues: [
      "I'm a conversation designed to say nothing at all.",
      "The weather is my favourite subject.",
      "Hairdressers and taxi drivers are experts in me.",
      "I fill the silence at parties with people you've just met.",
      "I'm light, polite chat about unimportant things.",
    ],
    accept: ['smalltalk', 'chit chat', 'chitchat', 'idle chat', 'chat'],
  },
  {
    id: 'inside-joke', category: 'everyday', answer: 'Inside Joke',
    clues: [
      "I'm hilarious to three people and nobody else.",
      "Explaining me to an outsider kills me instantly.",
      "One word can set me off for years among old friends.",
      "'You had to be there' is how I'm usually explained.",
      "I'm a joke only a small group understands.",
    ],
    accept: ['in joke', 'injoke', 'inside jokes', 'private joke'],
  },
  {
    id: 'cliffhanger', category: 'abstract', answer: 'Cliffhanger',
    clues: [
      "I end the story while you're still hanging on.",
      "TV writers use me to make sure you come back next week.",
      "Old film serials left their heroes literally dangling over edges with me.",
      "A season finale often ends on me.",
      "I'm a dramatic ending that leaves you in suspense.",
    ],
    accept: ['cliff hanger', 'cliffhangers'],
  },
  {
    id: 'sarcasm', category: 'abstract', answer: 'Sarcasm',
    clues: [
      "I say the opposite of what I mean and expect you to know.",
      "Text messages are terrible at carrying me.",
      "Oscar Wilde supposedly called me the lowest form of wit.",
      "'Oh, great' when something goes wrong is pure me.",
      "I'm saying something you don't mean, to mock or be funny.",
    ],
    accept: ['sarcastic'],
  },
  {
    id: 'compliment', category: 'abstract', answer: 'Compliment',
    clues: [
      "I cost nothing to give and can make someone's whole day.",
      "Swap one of my letters for an E and I become something that goes well alongside.",
      "Lots of people deflect me instead of just saying thank you.",
      "'I love your shoes' is one of me.",
      "I'm something nice you say about someone.",
    ],
    accept: ['compliments', 'complement', 'praise', 'flattery'],
  },
  {
    id: 'apology', category: 'abstract', answer: 'Apology',
    clues: [
      "I can fix things that glue can't.",
      "Elton John said my key word seems to be the hardest one.",
      "A fake version of me begins 'I'm sorry if you were offended'.",
      "You owe someone me after you've wronged them.",
      "I'm when you tell someone you're sorry.",
    ],
    accept: ['apologies', 'sorry', 'apologise', 'apologize'],
  },
  {
    id: 'first-impression', category: 'abstract', answer: 'First Impression',
    clues: [
      "I'm made in seconds and can take years to undo.",
      "A firm handshake and clean shoes are said to help me.",
      "Job interviews and first dates are all about me.",
      "You never get a second chance to make me.",
      "I'm the opinion someone forms the first time they meet you.",
    ],
    accept: ['first impressions', 'impression'],
  },
  {
    id: 'fame', category: 'abstract', answer: 'Fame',
    clues: [
      "I make strangers think they know you.",
      "An artist promised everyone fifteen minutes of me.",
      "My walk in Hollywood is paved with stars.",
      "Celebrities have me, and photographers chase it.",
      "I'm being known by lots of people.",
    ],
    accept: ['famous', 'celebrity', 'stardom', 'renown'],
  },
  {
    id: 'peer-pressure', category: 'abstract', answer: 'Peer Pressure',
    clues: [
      "I'm a push that comes from people your own age.",
      "'Everyone else is doing it' is my favourite argument.",
      "School assemblies teach teenagers to resist me.",
      "Friends daring you to do something you don't want to do is me.",
      "I'm the influence friends have to make you go along with them.",
    ],
    accept: ['peer pressures', 'social pressure'],
  },
  {
    id: 'shortcut', category: 'everyday', answer: 'Shortcut',
    clues: [
      "I promise to save you time and occasionally cost you an hour.",
      "Ctrl+C is one of me.",
      "Worn paths across the grass show where people took me.",
      "I'm the quicker route instead of the usual one.",
      "I'm a faster way to get somewhere or get something done.",
    ],
    accept: ['short cut', 'shortcuts'],
  },
  {
    id: 'comfort-zone', category: 'abstract', answer: 'Comfort Zone',
    clues: [
      "I'm a place you can't find on any map, and coaches want you to leave.",
      "Growth supposedly happens just outside me.",
      "It's cosy, familiar and a little bit boring inside me.",
      "Trying something scary means stepping out of me.",
      "I'm the familiar situation where you feel safe and relaxed.",
    ],
    accept: ['comfort zones', 'comfort'],
  },
  {
    id: 'bucket-list', category: 'abstract', answer: 'Bucket List',
    clues: [
      "I'm a to-do list with a deadline nobody wants to reach.",
      "Skydiving and seeing the Northern Lights are often written on me.",
      "A 2007 film had two old men racing to tick me off.",
      "My name comes from the phrase 'kick the bucket'.",
      "I'm a list of things you want to do before you die.",
    ],
    accept: ['bucket lists', 'bucketlist'],
  },
  {
    id: 'plot-twist', category: 'abstract', answer: 'Plot Twist',
    clues: [
      "I make you rewatch the whole film in your head.",
      "I'm the moment the butler did it after all.",
      "The best of me are hidden in plain sight from the start.",
      "'He was dead the whole time' is a famous one of me.",
      "I'm a surprise change in the direction of a story.",
    ],
    accept: ['plot twists', 'twist', 'twist ending'],
  },
  {
    id: 'elephant-in-the-room', category: 'abstract', answer: 'Elephant in the Room',
    clues: [
      "I'm enormous, everyone can see me, and nobody mentions me.",
      "I'm a grey giant who only exists in conversations.",
      "Families tiptoe around me at dinner.",
      "Someone eventually has to 'address' me.",
      "I'm the obvious problem nobody wants to talk about.",
    ],
    accept: ['elephant', 'elephant in room', 'the elephant'],
  },
  {
    id: 'muscle-memory', category: 'abstract', answer: 'Muscle Memory',
    clues: [
      "I'm how your fingers remember a PIN your brain forgot.",
      "I'm why you never forget how to ride a bike.",
      "Pianists and touch typists rely on me.",
      "Repeating a movement until it's automatic builds me.",
      "I'm when your body remembers how to do something without thinking.",
    ],
    accept: ['motor memory', 'procedural memory'],
  },
  {
    id: 'gut-feeling', category: 'abstract', answer: 'Gut Feeling',
    clues: [
      "I'm a decision your stomach makes before your brain does.",
      "I can't explain myself, but I'm often right.",
      "Detectives and poker players trust me.",
      "'Something doesn't feel right' is me talking.",
      "I'm an instinctive sense that something is true.",
    ],
    accept: ['gut feelings', 'intuition', 'instinct', 'hunch', 'gut instinct', 'sixth sense', 'gut'],
  },
  {
    id: 'cold-feet', category: 'abstract', answer: 'Cold Feet',
    clues: [
      "I'm a chill that has nothing to do with the weather.",
      "Brides and grooms are said to get me just before the big day.",
      "I make you back out of things you already agreed to.",
      "Nervous people 'get' me before a big commitment.",
      "I'm the sudden nerves that make you want to back out.",
    ],
    accept: ['cold foot', 'nerves', 'second thoughts', 'jitters'],
  },
];

// ───────────────────────── Tier 5 ─────────────────────────
const T5: Def[] = [
  {
    id: 'deja-vu', category: 'abstract', answer: 'Déjà Vu',
    clues: [
      "I make the present feel like a rerun.",
      "My name is French for 'already seen'.",
      "In The Matrix, a black cat walking past twice was me.",
      "'Haven't I been here before?' is the feeling I give you.",
      "I'm the strange feeling you've already lived this exact moment.",
    ],
    accept: ['deja vu', 'dejavu'],
  },
  {
    id: 'irony', category: 'abstract', answer: 'Irony',
    clues: [
      "I'm a fire station burning down.",
      "A 90s pop song was named after me and famously got most of its examples wrong.",
      "My dramatic version lets the audience know what the characters don't.",
      "When the result is the opposite of what you'd expect, people call it me.",
      "I'm when what happens is the opposite of what was intended or expected.",
    ],
    accept: ['ironic', 'ironies'],
  },
  {
    id: 'placebo', category: 'abstract', answer: 'Placebo',
    clues: [
      "I'm a lie that can genuinely make you feel better.",
      "I can work even when patients are told I'm fake.",
      "I'm a sugar pill pretending to be medicine.",
      "Drug trials give me to the control group.",
      "I'm a fake treatment that works because you believe in it.",
    ],
    accept: ['placebos', 'placebo effect', 'sugar pill'],
  },
  {
    id: 'paradox', category: 'logic', answer: 'Paradox',
    clues: [
      "I'm two truths that refuse to get along.",
      "A time traveller stopping his own grandfather from meeting his grandmother is me.",
      "'Less is more' is a small, everyday version of me.",
      "'This statement is false' is a famous example of me.",
      "I'm a statement that contradicts itself but might still be true.",
    ],
    accept: ['paradoxes', 'contradiction', 'paradoxical'],
  },
  {
    id: 'butterfly-effect', category: 'logic', answer: 'Butterfly Effect',
    clues: [
      "I'm how the smallest flutter can rewrite a whole sky.",
      "Chaos theory is famous for me.",
      "Time-travel stories warn you about me every time someone steps on something.",
      "I say a tiny change at the start can cause huge consequences later.",
      "I'm named after an insect whose wings could supposedly start a tornado.",
    ],
    accept: ['butterfly effects', 'chaos theory', 'butterfly'],
  },
  {
    id: 'coincidence', category: 'abstract', answer: 'Coincidence',
    clues: [
      "I'm two things happening together for no reason, and people refuse to believe it.",
      "Conspiracy theorists insist I don't exist.",
      "Bumping into your neighbour on holiday abroad is me.",
      "'What are the odds?' is what people say when I happen.",
      "I'm when two things happen at the same time purely by chance.",
    ],
    accept: ['coincidences', 'fluke', 'chance', 'serendipity'],
  },
  {
    id: 'doppelganger', category: 'abstract', answer: 'Doppelgänger',
    clues: [
      "I'm a stranger wearing your face.",
      "German folklore said meeting me was a very bad omen.",
      "Some say there are seven of me walking around the world.",
      "'I saw someone who looked exactly like you' means they met me.",
      "I'm a person who looks just like you but isn't related to you.",
    ],
    accept: ['doppelganger', 'doppleganger', 'doppelgangers', 'lookalike', 'look alike', 'double', 'twin'],
  },
  {
    id: 'mirage', category: 'nature', answer: 'Mirage',
    clues: [
      "I'm a lake that dries up the closer you get.",
      "A promise that turns out to be nothing is called me.",
      "Hot roads make me shimmer on summer days.",
      "Thirsty desert travellers see water that isn't there because of me.",
      "I'm an optical illusion caused by heat that often looks like water.",
    ],
    accept: ['mirages', 'illusion', 'optical illusion'],
  },
  {
    id: 'jinx', category: 'wordplay', answer: 'Jinx',
    clues: [
      "I'm bad luck you can bring on just by talking.",
      "Saying 'this will definitely go well' is the surest way to cause me.",
      "Two people who say the same word at once shout my name.",
      "Knocking on wood is supposed to stop me.",
      "I'm a curse or run of bad luck.",
    ],
    accept: ['jinxed', 'jinxes', 'curse', 'hex'],
  },
  {
    id: 'loophole', category: 'abstract', answer: 'Loophole',
    clues: [
      "I'm a hole you can step through without breaking anything.",
      "I started life as a narrow slit in a castle wall for archers.",
      "Tax experts are paid well to find me.",
      "Technically allowed, but clearly not what was meant: that's me.",
      "I'm a gap in the rules that lets people get around them.",
    ],
    accept: ['loopholes', 'loop hole', 'technicality'],
  },
  {
    id: 'blind-spot', category: 'abstract', answer: 'Blind Spot',
    clues: [
      "I'm the part of the world your eye hides and your brain quietly paints over.",
      "We notice this in other people's thinking long before we notice it in our own.",
      "Each of your eyes has one of me where the optic nerve attaches.",
      "Drivers glance over their shoulder for me before changing lanes.",
      "I'm the area you can't see, especially in a car's mirrors.",
    ],
    accept: ['blindspot', 'blind spots', 'blind side', 'blindside'],
  },
  {
    id: 'rabbit-hole', category: 'abstract', answer: 'Rabbit Hole',
    clues: [
      "I start with one search and end three hours later with medieval spoons.",
      "Alice fell down me into Wonderland.",
      "Wikipedia is famous for pulling people down me.",
      "Going down me means getting lost in a topic for hours.",
      "I'm a burrow, and also a long, distracting deep dive.",
    ],
    accept: ['rabbit holes', 'rabbithole', 'down the rabbit hole', 'burrow'],
  },
  {
    id: 'algorithm', category: 'technology', answer: 'Algorithm',
    clues: [
      "I decide what you see next, and I never explain myself.",
      "I'm really just a recipe, written for a computer.",
      "Creators complain about me and try to 'beat' me.",
      "TikTok, YouTube and Netflix use me to recommend things.",
      "I'm a set of step-by-step rules a computer follows.",
    ],
    accept: ['algorithms', 'algo', 'algorythm'],
  },
  {
    id: 'cloud', category: 'technology', answer: 'Cloud',
    clues: [
      "I keep your photos safe, and I'm made of other people's computers.",
      "In the sky I'm made of water; online I'm made of servers.",
      "Every one of me is said to have a silver lining.",
      "Backing up your phone sends your files to me.",
      "I'm online storage you can reach from anywhere, named after something in the sky.",
    ],
    accept: ['clouds', 'cloud storage', 'icloud', 'cloud computing'],
  },
  {
    id: 'encryption', category: 'technology', answer: 'Encryption',
    clues: [
      "I turn your secret into nonsense, and only the right key turns it back.",
      "Julius Caesar used a simple version of me by shifting letters.",
      "A padlock icon in your browser means I'm on duty.",
      "Messaging apps boast that I protect your chats end to end.",
      "I'm the scrambling of data so only the right people can read it.",
    ],
    accept: ['encrypted', 'encrypt', 'cipher', 'cryptography', 'end to end encryption'],
  },
  {
    id: 'static', category: 'nature', answer: 'Static',
    clues: [
      "I'm the sound of a radio with nothing to say.",
      "My name means standing still, yet I can give you a jolt.",
      "Old TVs showed me as black-and-white snow.",
      "Touching a door handle after shuffling across carpet gives you a shock of me.",
      "I'm built-up electric charge, or the crackle between radio stations.",
    ],
    accept: ['static electricity', 'white noise', 'interference'],
  },
  {
    id: 'ghosting', category: 'technology', answer: 'Ghosting',
    clues: [
      "I end a relationship without saying a single word.",
      "I'm named after something that vanishes through walls.",
      "Being left on 'read' forever is my calling card.",
      "Dating apps made me a very common way to break up.",
      "I'm suddenly cutting off all contact with someone without explanation.",
    ],
    accept: ['ghosted', 'ghost'],
  },
  {
    id: 'clickbait', category: 'technology', answer: 'Clickbait',
    clues: [
      "I promise you won't believe what happens next, and you usually do.",
      "My headlines start with a number and end with a mystery.",
      "Shocked faces and red arrows on thumbnails are my lure.",
      "I'm a misleading headline written to get your click.",
      "I'm online content with a sensational headline designed to grab clicks.",
    ],
    accept: ['click bait', 'clickbaits'],
  },
  {
    id: 'infinity', category: 'logic', answer: 'Infinity',
    clues: [
      "I'm a number you can never reach, though you can always add to me.",
      "I look like an eight that fell asleep.",
      "Mathematicians say some versions of me are bigger than others.",
      "A space toy wanted to go to me and beyond.",
      "I'm endlessness, something with no limit at all.",
    ],
    accept: ['infinite', 'forever', 'endless', 'eternity'],
  },
  {
    id: 'time-zone', category: 'everyday', answer: 'Time Zone',
    clues: [
      "I'm why it's already tomorrow somewhere.",
      "Railways invented me so timetables would finally make sense.",
      "China is huge, yet it only uses one of me.",
      "Booking a call with someone abroad means checking me.",
      "I'm a region of the world that shares the same clock time.",
    ],
    accept: ['timezone', 'time zones', 'timezones'],
  },
  {
    id: 'vacuum', category: 'nature', answer: 'Vacuum',
    clues: [
      "I'm full of nothing, and I'm surprisingly hard to make.",
      "In space I'm everywhere; at home I clean the carpet.",
      "Sound can't cross me.",
      "Nature abhors me, according to Aristotle.",
      "I'm space with absolutely no air in it.",
    ],
    accept: ['vacuums', 'vaccum', 'vacum', 'vacuum cleaner', 'hoover', 'void'],
  },
  {
    id: 'pi', category: 'logic', answer: 'Pi',
    clues: [
      "I go on forever, and I never repeat myself.",
      "I sound delicious, but you can't eat me.",
      "People celebrate me every year on March 14th.",
      "Divide any circle's circumference by its diameter and you get me.",
      "I'm the number 3.14159 and so on.",
    ],
    accept: ['pie', '3.14', '3.14159'],
  },
  {
    id: 'rhyme', category: 'wordplay', answer: 'Rhyme',
    clues: [
      "I make 'June' and 'moon' fall in love.",
      "When something makes no sense, there's neither me nor reason to it.",
      "'Orange' famously has no perfect partner in me.",
      "Nursery songs would fall apart without me.",
      "I'm when two words end with the same sound.",
    ],
    accept: ['rhymes', 'rhyming', 'rime'],
  },
  {
    id: 'anagram', category: 'wordplay', answer: 'Anagram',
    clues: [
      "I'm every letter you started with, just in a different mood.",
      "I'm the same letters with a completely new meaning.",
      "'Dormitory' becomes 'dirty room' through me.",
      "'Listen' turns into 'silent' with me.",
      "I'm a word made by rearranging the letters of another word.",
    ],
    accept: ['anagrams'],
  },
  {
    id: 'acronym', category: 'wordplay', answer: 'Acronym',
    clues: [
      "I'm an abbreviation that grew up and became a word.",
      "Text-speak is crammed full of me.",
      "Some of me were secretly made up after the word already existed.",
      "NASA, SCUBA and LASER are all me.",
      "I'm a word formed from the first letters of other words.",
    ],
    accept: ['acronyms', 'initialism', 'abbreviation', 'initials'],
  },
  {
    id: 'silhouette', category: 'abstract', answer: 'Silhouette',
    clues: [
      "I'm all outline and no detail.",
      "Cheap portraits used to be snipped from black paper in my shape.",
      "Fashion designers talk about an outfit's overall shape as me.",
      "A person standing in front of a bright sunset becomes me.",
      "I'm a dark shape seen against a lighter background.",
    ],
    accept: ['silhouettes', 'silouette', 'outline'],
  },
  {
    id: 'friction', category: 'nature', answer: 'Friction',
    clues: [
      "I'm the reason nothing slides forever.",
      "Two people who always clash are said to have me between them.",
      "Rub your hands together and I make them warm.",
      "Brakes work because of me.",
      "I'm the force that resists things rubbing or sliding together.",
    ],
    accept: ['grip', 'traction', 'drag', 'resistance'],
  },
  {
    id: 'inertia', category: 'nature', answer: 'Inertia',
    clues: [
      "I'm why things keep doing whatever they were already doing.",
      "Staying on the sofa because you're already on the sofa is my human version.",
      "Newton's first law is really all about me.",
      "When a bus brakes suddenly, I throw you forward.",
      "I'm an object's tendency to resist any change in its motion.",
    ],
    accept: ['inertias'],
  },
  {
    id: 'eclipse', category: 'nature', answer: 'Eclipse',
    clues: [
      "I'm the day the Sun gets upstaged.",
      "To completely outshine someone is to do me to them.",
      "Ancient people banged drums to scare off whatever was eating the sky during me.",
      "You need special glasses to watch me safely.",
      "I'm when the Moon blocks the Sun, or the Earth blocks the Moon.",
    ],
    accept: ['eclipses', 'solar eclipse', 'lunar eclipse', 'total eclipse'],
  },
  {
    id: 'amnesia', category: 'abstract', answer: 'Amnesia',
    clues: [
      "I'm a blank where yesterday used to be.",
      "Soap operas reach for me whenever a plot needs a reset.",
      "Film heroes wake up with me after a bump on the head.",
      "People with me can't remember who they are.",
      "I'm memory loss.",
    ],
    accept: ['memory loss', 'forgetfulness', 'amnesiac'],
  },
];

// ───────────────────────── Tier 6 · closers ─────────────────────────
const T6: Def[] = [
  {
    id: 'hope', category: 'abstract', answer: 'Hope',
    clues: [
      "I'm what you hold on to when there's nothing else to hold.",
      "I was the last thing left in Pandora's box.",
      "A poet called me 'the thing with feathers'.",
      "I spring eternal, they say.",
      "I'm the feeling that something good might happen.",
    ],
    accept: ['hoping', 'hopes', 'optimism'],
  },
  {
    id: 'regret', category: 'abstract', answer: 'Regret',
    clues: [
      "I'm a guest who arrives after the party and never leaves.",
      "Rejection letters arrive 'with deep' me.",
      "Edith Piaf sang that she had none of me.",
      "Wishing you hadn't done something is me.",
      "I'm the sad feeling of wishing you'd done something differently.",
    ],
    accept: ['regrets', 'remorse'],
  },
  {
    id: 'time', category: 'abstract', answer: 'Time',
    clues: [
      "Everyone gets exactly the same amount of me each day, and nobody has enough.",
      "I fly when you're having fun and crawl when you're waiting.",
      "I heal all wounds, supposedly.",
      "Watches and clocks measure me.",
      "I'm the seconds, minutes and hours that keep passing.",
    ],
    accept: ['times'],
  },
  {
    id: 'truth', category: 'abstract', answer: 'Truth',
    clues: [
      "I'm the only thing you never need a good memory for.",
      "A famous TV show about aliens insisted I was 'out there'.",
      "Courts make you swear to tell me, the whole of me and nothing but me.",
      "I'm the opposite of a lie.",
      "I'm what's actually real and factual.",
    ],
    accept: ['the truth', 'honesty', 'fact', 'facts', 'reality'],
  },
  {
    id: 'darkness', category: 'nature', answer: 'Darkness',
    clues: [
      "I'm never something on my own, only what's left when something leaves.",
      "A famous song greets me as an old friend.",
      "Children fear me, and stars need me.",
      "I fall every evening after the sun goes down.",
      "I'm the absence of light.",
    ],
    accept: ['dark', 'the dark', 'blackness', 'night'],
  },
  {
    id: 'breath', category: 'nature', answer: 'Breath',
    clues: [
      "I'm invisible in summer and a little cloud in winter.",
      "Something beautiful takes me away; an argument wastes me.",
      "Holding me can win you a contest underwater.",
      "Yoga teachers keep telling you to focus on me.",
      "I'm the air you take in and let out of your lungs.",
    ],
    accept: ['breaths', 'breathing', 'breathe', 'air'],
  },
  {
    id: 'age', category: 'abstract', answer: 'Age',
    clues: [
      "I'm just a number, people say, usually when mine is high.",
      "Past a certain point, it's rude to ask about mine.",
      "Wine and cheese are said to improve with me.",
      "Every birthday adds one to me.",
      "I'm how old you are.",
    ],
    accept: ['ages', 'years', 'old age', 'aging', 'ageing'],
  },
  {
    id: 'the-past', category: 'abstract', answer: 'The Past',
    clues: [
      "I can't be changed, only remembered differently.",
      "A novelist called me a foreign country where they do things differently.",
      "In grammar, I'm the tense that often ends in '-ed'.",
      "Yesterday belongs to me.",
      "I'm everything that has already happened.",
    ],
    accept: ['past', 'history', 'yesterday'],
  },
  {
    id: 'lie', category: 'abstract', answer: 'A Lie',
    clues: [
      "I can travel halfway around the world before the truth gets its shoes on.",
      "I'm also what you do in bed.",
      "A detector of me measures sweat and heart rate.",
      "Pinocchio's nose grew every time he told me.",
      "I'm something said that isn't true.",
    ],
    accept: ['lies', 'lying', 'fib', 'falsehood', 'untruth'],
  },
  {
    id: 'fear', category: 'abstract', answer: 'Fear',
    clues: [
      "I make your heart race while your legs refuse to move.",
      "A US president said I was the only thing to be afraid of.",
      "Horror films sell me by the ticket.",
      "Spiders, heights and the dark bring me out in many people.",
      "I'm the feeling of being scared.",
    ],
    accept: ['fright', 'terror', 'scared', 'afraid', 'dread', 'phobia'],
  },
  {
    id: 'attention', category: 'abstract', answer: 'Attention',
    clues: [
      "You pay me, but I'm not money.",
      "Phones and apps fight all day to steal me.",
      "Goldfish are unfairly said to have a tiny span of me.",
      "Teachers clap and raise their hands to get me back.",
      "I'm the focus you give something when you listen carefully.",
    ],
    accept: ['focus', 'concentration', 'attention span'],
  },
  {
    id: 'doubt', category: 'abstract', answer: 'Doubt',
    clues: [
      "I'm the small voice that whispers 'are you sure?'",
      "To convict someone, a jury must be sure beyond the reasonable kind of me.",
      "The apostle Thomas is remembered for me.",
      "When you're not certain, you have me.",
      "I'm a feeling of uncertainty or not quite believing.",
    ],
    accept: ['doubts', 'uncertainty', 'scepticism', 'skepticism', 'unsure'],
  },
  {
    id: 'reputation', category: 'abstract', answer: 'Reputation',
    clues: [
      "I arrive before you do, and I stay after you leave.",
      "Taylor Swift named an album after me.",
      "A famous investor said I take twenty years to build and five minutes to ruin.",
      "Reviews and word of mouth build me up.",
      "I'm what people generally think of you.",
    ],
    accept: ['reputations', 'rep', 'image', 'name'],
  },
  {
    id: 'opinion', category: 'abstract', answer: 'Opinion',
    clues: [
      "Everyone has one of me, and few people ask for yours.",
      "Newspapers keep a whole page for me, separate from the news.",
      "Polls collect me by the thousand.",
      "'I think' usually comes right before me.",
      "I'm what you personally believe or think about something.",
    ],
    accept: ['opinions', 'view', 'views', 'point of view', 'viewpoint', 'perspective', 'belief'],
  },
  {
    id: 'imagination', category: 'abstract', answer: 'Imagination',
    clues: [
      "I can build a castle in seconds without a single brick.",
      "Einstein said I was more important than knowledge.",
      "Children's invisible friends live inside me.",
      "Daydreams are made by me.",
      "I'm the ability to picture things that aren't real.",
    ],
    accept: ['creativity', 'fantasy', 'imagine'],
  },
  {
    id: 'language', category: 'abstract', answer: 'Language',
    clues: [
      "I'm a code everyone around you cracked before they could read.",
      "Shout my name at someone who swears and they'll know exactly what you mean.",
      "Thousands of me are spoken on Earth, and some disappear every year.",
      "English, Spanish and Mandarin are each one of me.",
      "I'm the system of words people use to communicate.",
    ],
    accept: ['languages', 'tongue', 'speech'],
  },
  {
    id: 'idea', category: 'abstract', answer: 'An Idea',
    clues: [
      "I'm born in a second, and once I exist I can't be un-thought.",
      "Cartoons draw me as a light bulb over someone's head.",
      "Showers are famous for giving me to people.",
      "Brainstorms produce lots of me.",
      "I'm a thought or plan that pops into your mind.",
    ],
    accept: ['ideas', 'thought', 'notion'],
  },
  {
    id: 'kindness', category: 'abstract', answer: 'Kindness',
    clues: [
      "I cost nothing to give, and I'm never wasted.",
      "Random acts of me are encouraged.",
      "I'm a language the deaf can hear and the blind can see, a famous writer supposedly said.",
      "Helping a stranger carry their shopping is me.",
      "I'm being friendly, generous and caring to others.",
    ],
    accept: ['kind', 'compassion', 'generosity', 'being kind', 'niceness'],
  },
  {
    id: 'confidence', category: 'abstract', answer: 'Confidence',
    clues: [
      "Fake me for long enough and I become real.",
      "Con artists are named after a trick that exploits me.",
      "I show up in your posture before I reach your voice.",
      "Standing tall and speaking clearly shows me.",
      "I'm the feeling of believing in yourself.",
    ],
    accept: ['self confidence', 'self esteem', 'assurance'],
  },
  {
    id: 'change', category: 'abstract', answer: 'Change',
    clues: [
      "A Greek philosopher said I'm the only thing that stays constant.",
      "The cashier hands me back after you pay.",
      "People fear me, yet nobody grows without me.",
      "Caterpillars become butterflies through me.",
      "I'm when something becomes different.",
    ],
    accept: ['changes', 'transformation', 'loose change'],
  },
  {
    id: 'distance', category: 'abstract', answer: 'Distance',
    clues: [
      "I'm what lies between you and everywhere you want to be.",
      "During a pandemic, I was measured in metres between strangers.",
      "Long versions of me test relationships.",
      "Miles and kilometres measure me, and so does this game.",
      "I'm how far apart two things are.",
    ],
    accept: ['distances', 'gap', 'length'],
  },
  {
    id: 'anticipation', category: 'abstract', answer: 'Anticipation',
    clues: [
      "I'm often the best part of a holiday, and I happen before you leave.",
      "Advent calendars turn me into a daily chocolate.",
      "Christmas Eve is my busiest night for children.",
      "Waiting excitedly for something to happen is me.",
      "I'm the excited feeling of looking forward to something.",
    ],
    accept: ['excitement', 'expectation', 'suspense', 'eagerness', 'looking forward'],
  },
  {
    id: 'loneliness', category: 'abstract', answer: 'Loneliness',
    clues: [
      "I can find you in a crowd of thousands.",
      "Some countries have appointed a government minister just for me.",
      "Some studies say I'm as bad for your health as smoking.",
      "Being alone doesn't always cause me, and company doesn't always cure me.",
      "I'm the sad feeling of being alone.",
    ],
    accept: ['lonely', 'isolation', 'solitude'],
  },
  {
    id: 'legacy', category: 'abstract', answer: 'Legacy',
    clues: [
      "I'm what's left of you after you've gone.",
      "Programmers groan about old, outdated code named after me.",
      "Some universities favour applicants because of me.",
      "A will passes me down to the next generation.",
      "I'm what someone is remembered for, or leaves behind.",
    ],
    accept: ['legacies', 'inheritance', 'heritage'],
  },
  {
    id: 'noise', category: 'abstract', answer: 'Noise',
    clues: [
      "I'm sound that nobody asked for.",
      "Data scientists try to separate the signal from me.",
      "White, pink and brown versions of me help people fall asleep.",
      "Neighbours complain about me through the walls.",
      "I'm loud, unwanted sound.",
    ],
    accept: ['noises', 'racket', 'din'],
  },
  {
    id: 'choice', category: 'abstract', answer: 'Choice',
    clues: [
      "Too much of me can leave you unable to pick anything at all.",
      "Hobson's version of me isn't really one at all.",
      "A restaurant with a huge menu overwhelms you with me.",
      "Multiple-___ exams give you four options.",
      "I'm the act of picking between options.",
    ],
    accept: ['choices', 'decision', 'option', 'options', 'choose'],
  },
  {
    id: 'balance', category: 'abstract', answer: 'Balance',
    clues: [
      "I'm what you lose on ice and look for in your diet.",
      "Your bank account shows me.",
      "Tightrope walkers live and die by me.",
      "Everyone says they want the work-life kind of me.",
      "I'm staying steady without falling, or an even mix of things.",
    ],
    accept: ['equilibrium', 'stability', 'balancing'],
  },
  {
    id: 'home', category: 'abstract', answer: 'Home',
    clues: [
      "I'm the place where, when you have to go there, they have to take you in.",
      "It's where the heart is, they say.",
      "In baseball, you run all the way round to get back to me.",
      "There's no place like me, said Dorothy.",
      "I'm the place where you live.",
    ],
    accept: ['house', 'homes'],
  },
  {
    id: 'love', category: 'abstract', answer: 'Love',
    clues: [
      "In tennis I mean nothing, and everywhere else I mean everything.",
      "The Beatles said I'm all you need.",
      "I'm blind, the saying goes.",
      "Cupid's arrows cause me.",
      "I'm the deep feeling of caring for someone.",
    ],
    accept: ['loving', 'romance', 'affection', 'in love'],
  },
  {
    id: 'goodbye', category: 'abstract', answer: 'Goodbye',
    clues: [
      "Every hello eventually ends with me.",
      "My longest version happens at the front door, an hour after 'we'd better get going'.",
      "A wave of the hand says me without a word.",
      "Ciao, adiós and au revoir all mean me.",
      "I'm what you say when someone leaves.",
    ],
    accept: ['bye', 'goodbyes', 'good bye', 'bye bye', 'farewell', 'see you', 'see ya', 'cya'],
  },
];

const TIERS: Def[][] = [T1, T2, T3, T4, T5, T6];

/** First puzzle number served by this set. */
export const MONTH_ONE_START = 2;
export const MONTH_ONE_DAYS = T1.length;

export const MONTH_ONE: Riddle[] = TIERS.flatMap((list, i) =>
  list.map((d) => ({ ...d, tier: (i + 1) as Tier })),
);

/** Puzzle number → six riddle ids in play order. */
export const MONTH_ONE_SCHEDULE: Record<number, string[]> = Object.fromEntries(
  Array.from({ length: MONTH_ONE_DAYS }, (_, day) => [MONTH_ONE_START + day, TIERS.map((list) => list[day].id)]),
);
