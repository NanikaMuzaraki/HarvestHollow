// Hollow Village: its people, their days, what they like, what they sell. And the fish in the water.
// Spots are tiles on a street (doorsteps lie on one). Between two spots a villager walks the streets (src/systems/village.js).
// day: [minute, spot] in order. Before the first, and after walking home, they are inside. In rain the "out" spots become home.
const GIFT_LOVE = 80, GIFT_LIKE = 45, GIFT_MEH = 20, GIFT_HATE = -30, TALK_PTS = 15, HEART = 100, HEARTS = 5;
const VILLAGERS = {
  hazel: {
    name: 'Hazel', role: 'Village elder', bday: [0, 14],
    wear: { hat: 'none', extra: 'glasses', style: 'short', hair: 'grey', skin: 'fair', shirt: 'purple', pants: 'plum', tint: 'purple' },
    work: 'board', home: [61, 12], spots: { board: [78, 12, 'down'], square: [75, 18, 'right'] }, day: [[510, 'board'], [1020, 'square', 1], [1170, 'home']],
    loves: ['cauliflower', 'cheese', 'pumpkin_jar', 'starstone'], likes: ['egg', 'milk', 'turnip_jar', 'potato_jar', 'cranberry_jar', 'perch', 'jade', 'hazelnut', 'snowdrop'], hates: ['hay', 'stone', 'minnow'],
    lines: [
      ['The board by the fountain is where people ask for help. Have a look now and then.', 'This village was busier once. A farm that works again might change that.', 'Do not let me keep you. Crops do not wait.'],
      ['Your grandmother grew cauliflower the size of a lamb. I still remember the smell of that field.', 'Rowan grumbles, but he has repaired every gate in this village for free.', 'When the bridge to the south fell, half the village stopped walking that way. Funny how small things close a place.'],
      ['I am glad you came. I had stopped expecting anybody to.', 'Sit with me in the square some evening. The fountain sounds different at night.', 'You have made this old village feel younger.']
    ],
    rain: 'Rain on the board makes the paper curl. I pin the notes twice.', love: 'Oh! You remembered. Thank you, truly.', like: 'How thoughtful. Thank you.', meh: 'Thank you, dear.', hate: 'Ah. Well. It is the thought.',
    present: { at: 4, id: 'chest', n: 2, text: 'Take these chests. They belonged to your grandmother, and they belong on a farm.' }
  },
  rowan: {
    name: 'Rowan', role: 'Blacksmith', bday: [2, 9], shop: 'forge',
    wear: { hat: 'none', extra: 'beard', style: 'short', hair: 'black', skin: 'deep', shirt: 'orange', pants: 'black', tint: 'orange' },
    work: 'forge', home: [61, 26], spots: { forge: [61, 26, 'down'] }, day: [[480, 'forge'], [1080, 'home']],
    loves: ['corn', 'cheese', 'eel', 'gold_bar', 'ruby'], likes: ['potato', 'egg', 'milk', 'trout', 'pike', 'stone', 'copper_bar', 'iron_bar', 'quartz'], hates: ['turnip', 'cranberry', 'hay', 'slime'],
    lines: [
      ['Tools. Bring me bars from the furnace and coins, and I make them better. That is all.', 'The forge is hot. Stand back.', 'Hm.'],
      ['A good hoe lasts a lifetime. A bad one lasts until Tuesday.', 'Copper first. Steel when you have earned it. The mine will give us better, one day.', 'You keep coming back. Most people do not.'],
      ['I made the gate at your farm, years ago. Glad somebody uses it again.', 'Sit. The fire is warm. You do not have to talk.', 'You are all right, farmer.']
    ],
    rain: 'Rain. Good for the fire, bad for my knees.', love: 'This. Yes. Thank you.', like: 'Good. Thanks.', meh: 'Thanks.', hate: 'I do not eat that.',
    present: { at: 4, id: 'stone', n: 60, text: 'Leftovers from the forge yard. Better on your farm than in my way.' }
  },
  mira: {
    name: 'Mira', role: 'Florist', bday: [0, 23], shop: 'flowers',
    wear: { hat: 'flowers', extra: 'freckles', style: 'long', hair: 'pink', skin: 'peach', shirt: 'green', pants: 'rose', tint: 'blossom' },
    work: 'shop', home: [88, 12], spots: { shop: [88, 12, 'down'], square: [80, 18, 'left'] }, day: [[540, 'shop'], [1020, 'square', 1], [1200, 'home']],
    loves: ['tomato', 'cranberry', 'cranberry_jar', 'sunfish', 'primrose', 'holly'], likes: ['turnip', 'potato', 'cauliflower', 'egg', 'corn', 'pumpkin', 'chamomile', 'snowdrop', 'raspberry'], hates: ['stone', 'catfish', 'eel', 'slime'],
    lines: [
      ['Hello! I sell seeds for the season that comes next, so you can be ready on the first day.', 'Every flower in my window was a seed somebody believed in.', 'You smell like soil. That is a compliment here!'],
      ['I am trying to grow a blue rose. Do not tell Hazel, she says it is impossible.', 'If you ever have spare tomatoes, I will trade you a smile for each.', 'The square looks so much nicer with people in it.'],
      ['You are my favourite customer. Do not tell the others!', 'I planted something for you behind the shop. It is a secret until it blooms.', 'Sometimes I think the whole village is a garden, and we are all just growing.']
    ],
    rain: 'Rain! My flowers are having the best day.', love: 'For me? I love it! I love it!', like: 'Aww, thank you!', meh: 'That is kind of you.', hate: 'Oh... um. Thank you?',
    present: { at: 4, id: 'cauliflower_seed', n: 10, text: 'Cauliflower seeds from my own garden. Grow me something huge!' }
  },
  theo: {
    name: 'Theo', role: 'Fisherman', bday: [1, 5], shop: 'tackle',
    wear: { hat: 'beanie', extra: 'beard', style: 'curly', hair: 'auburn', skin: 'warm', shirt: 'teal', pants: 'denim', tint: 'teal' },
    work: 'porch', home: [88, 26], spots: { dock: [89, 33, 'down', [89, 26]], porch: [88, 26, 'down'] }, day: [[420, 'dock', 1], [960, 'porch'], [1260, 'home']],
    loves: ['bass', 'goldfish', 'pumpkin'], likes: ['milk', 'corn', 'trout', 'carp', 'perch', 'egg', 'morel', 'crabapple'], hates: ['cranberry', 'cauliflower_jar'],
    lines: [
      ['Fish are like people. Some bite, some think about it for a long time.', 'Want to fish? I sell rods at my porch in the afternoon.', 'Face the water, cast, wait. When it bites, stop the line in the bright part.'],
      ['Catfish only come out in the rain. Eels only at night. Fish keep their own hours.', 'The river is kinder than the pond. More fish, fewer mosquitoes.', 'My dad said there is a golden carp in your farm pond. I never saw it.'],
      ['You fish like you mean it now.', 'Sit on the dock with me sometime. We will not catch anything and that is fine.', 'The water remembers you, I think.']
    ],
    rain: 'Rain means catfish. Best day of the week.', love: 'Whoa. This is great. Thanks, friend.', like: 'Nice, thanks.', meh: 'Oh, cool.', hate: 'Uh. I will give it to the gulls.',
    present: { at: 4, id: 'catfish', n: 3, text: 'Three catfish from the rain last week. You earned them.' }
  },
  finn: {
    name: 'Finn', role: 'Carpenter', bday: [1, 18], shop: 'lumber',
    wear: { hat: 'none', extra: 'freckles', style: 'short', hair: 'blond', skin: 'fair', shirt: 'red', pants: 'denim', tint: 'straw' },
    work: 'yard', home: [94, 12], spots: { yard: [94, 12, 'down'], square: [81, 19, 'left'] }, day: [[450, 'yard'], [1050, 'square', 1], [1170, 'home']],
    loves: ['potato_jar', 'pumpkin', 'cheese'], likes: ['egg', 'milk', 'corn', 'tomato', 'wood', 'bass', 'hazelnut', 'fern', 'pinecone'], hates: ['hay', 'minnow', 'turnip'],
    lines: [
      ['Need wood or stone? I sell both. Saves you chopping, gives me lunch money.', 'I am going to rebuild the bridge to the mountains one day. One day!', 'Hey hey! Farmer! Good to see you!'],
      ['Did you know a chest is just a box that believes in itself?', 'I built half the fences in this valley. The crooked ones are Rowan\'s.', 'Conveyor belts! Gears! The future is wood and gears.'],
      ['You are the best thing to happen to this place since sliced planks.', 'When I build my workshop bigger, you get the first tour.', 'Race you to the fountain! ... Okay, I will walk.']
    ],
    rain: 'Rain day means indoor projects. I am building a chair. Or a very small table.', love: 'No way! This is amazing!', like: 'Hey, thanks!', meh: 'Ha, thanks!', hate: 'Uh... I will find a use for it. Somewhere.',
    present: { at: 4, id: 'wood', n: 80, text: 'Offcuts from the workshop. Build something good with them!' }
  },
  clara: {
    name: 'Clara', role: 'Doctor', bday: [3, 10], shop: 'clinic',
    wear: { hat: 'none', extra: 'glasses', style: 'curly', hair: 'brown', skin: 'dark', shirt: 'white', pants: 'denim', tint: 'teal' },
    work: 'clinic', home: [67, 12], spots: { clinic: [67, 12, 'down'], square: [76, 13, 'down'] }, day: [[540, 'clinic'], [1080, 'square', 1], [1200, 'home']],
    loves: ['winterroot', 'milk', 'trout', 'chamomile'], likes: ['turnip', 'potato', 'cauliflower', 'egg', 'tomato', 'carp', 'leek', 'morel', 'fern'], hates: ['hay', 'wood', 'pike', 'wing'],
    lines: [
      ['Farm work is hard on a back. My tonic gives you a second wind, when you need it.', 'Eat properly, sleep before two, and you will be fine.', 'Welcome to the village. I am Clara. I fix people.'],
      ['Most of my patients are Finn. He falls off things.', 'An egg a day is a good habit. Two is a better one.', 'Your hands look like a farmer\'s now. Calluses are just stories, healed.'],
      ['You look tired. Sit for a minute. Doctor\'s orders.', 'I am glad you are here. The village is healthier for it.', 'I keep a tonic aside for you. Just in case.']
    ],
    rain: 'Rain brings colds. Keep dry, please.', love: 'Oh, this is lovely. Thank you.', like: 'That is very kind.', meh: 'Thank you.', hate: 'Hmm. Not good for anybody, that.',
    present: { at: 4, id: 'tonic', n: 3, text: 'Three tonics, on the house. Do not tell anyone I gave them away.' }
  }
};
// The buildings, and who lives or works in each
const HOUSE_NAMES = { hazel: 'Hazel\'s house', clinic: 'The clinic', flowers: 'The flower shop', lumber: 'Finn\'s workshop', forge: 'The forge', tackle: 'Theo\'s tackle hut' };
const HOUSE_OWNER = { hazel: 'hazel', clinic: 'clara', flowers: 'mira', lumber: 'finn', forge: 'rowan', tackle: 'theo' };
// What each shop sells. price: coins. "next season" lists seeds of the coming season at a little more than Elara asks
const VSHOPS = {
  forge: { name: 'Forge', tools: true, items: [{ id: 'sword', price: 250, one: true }, { id: 'iron_sword', cost: { coins: 1200, iron_bar: 5 }, one: true }, { id: 'hammer', cost: { coins: 4000, gold_bar: 5 }, one: true }] },
  flowers: { name: 'Flower shop', next: true },
  tackle: { name: 'Tackle', items: [{ id: 'rod', price: 400, one: true }] },
  lumber: { name: 'Lumber yard', items: [{ id: 'wood', price: 10 }, { id: 'stone', price: 15 }] },
  clinic: { name: 'Clinic', items: [{ id: 'tonic', price: 120 }] }
};
// where: pond (on the farm) or river. seasons: list. when: 'day' 6 AM to 7 PM, 'night' 8 PM on. rain: only in rain.
// zone: width of the bright part of the line (out of 100); speed: how fast the marker moves. w: how often it bites, among the fish that can.
const FISH = {
  minnow: { name: 'Minnow', sell: 18, where: ['pond', 'river'], seasons: [0, 1, 2, 3], zone: 34, speed: 70, w: 30, xp: 2 },
  carp: { name: 'Carp', sell: 34, where: ['pond'], seasons: [0, 1, 2], zone: 28, speed: 80, w: 22, xp: 3 },
  perch: { name: 'Perch', sell: 46, where: ['pond', 'river'], seasons: [0, 2, 3], zone: 26, speed: 90, w: 16, xp: 4 },
  sunfish: { name: 'Sunfish', sell: 55, where: ['pond'], seasons: [1], when: 'day', zone: 24, speed: 95, w: 16, xp: 4 },
  trout: { name: 'River Trout', sell: 64, where: ['river'], seasons: [0, 1], zone: 22, speed: 105, w: 14, xp: 5 },
  bass: { name: 'Bass', sell: 78, where: ['river'], seasons: [1, 2], zone: 20, speed: 115, w: 12, xp: 6 },
  catfish: { name: 'Catfish', sell: 125, where: ['river', 'pond'], seasons: [0, 1, 2], rain: true, zone: 17, speed: 130, w: 10, xp: 9 },
  pike: { name: 'Pike', sell: 112, where: ['river'], seasons: [2, 3], zone: 17, speed: 135, w: 8, xp: 9 },
  eel: { name: 'Eel', sell: 140, where: ['river'], seasons: [0, 1, 2], when: 'night', zone: 16, speed: 140, w: 9, xp: 10 },
  icefish: { name: 'Icefish', sell: 88, where: ['pond', 'river'], seasons: [3], zone: 20, speed: 110, w: 14, xp: 6 },
  goldfish: { name: 'Golden Carp', sell: 420, where: ['pond'], seasons: [0, 1, 2, 3], zone: 12, speed: 160, w: .7, xp: 25 }
};
const fishLevel = (f = P) => Math.min(10, Math.floor(Math.sqrt((f.fish || 0) / 8)));
