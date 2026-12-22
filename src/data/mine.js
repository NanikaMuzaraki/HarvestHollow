// The forest south of the farm, and the mine under it: ore, gems, monsters and weapons. Rules in src/systems/mine.js, the player's side in src/mine.js.
const MINE_BOTTOM = 40, MAX_HP = 100;
// Three depths, each with its own rock colour and ore
const MINE_TIERS = [
  { name: 'Earth caves', from: 1, ore: 'copper', gem: 'quartz', also: null },
  { name: 'Frost caves', from: 15, ore: 'iron', gem: 'jade', also: 'copper' },
  { name: 'Ember caves', from: 30, ore: 'gold', gem: 'ruby', also: 'iron' }
];
const mineTier = floor => floor >= 30 ? 2 : floor >= 15 ? 1 : 0;
// hp: hits from a plain pickaxe (every pickaxe level hits one harder)
const MINE_ROCKS = {
  stone: { hp: 2, drop: 'stone' },
  copper: { hp: 3, drop: 'copper_ore' },
  iron: { hp: 5, drop: 'iron_ore' },
  gold: { hp: 7, drop: 'gold_ore' },
  gem: { hp: 4 }
};
// hp, dmg (to you, on touch), speed (pixels a second), from: the first floor it lives on. fly: crosses rocks. hide: looks like a rock until you come close
const MONSTERS = {
  slime: { name: 'Slime', hp: 10, dmg: 8, speed: 24, from: 1, drop: 'slime', chance: .6 },
  bat: { name: 'Cave bat', hp: 7, dmg: 10, speed: 46, from: 6, fly: 1, drop: 'wing', chance: .45 },
  crab: { name: 'Rock crab', hp: 26, dmg: 14, speed: 17, from: 16, hide: 1, drop: 'iron_ore', chance: .7 },
  wisp: { name: 'Ember wisp', hp: 22, dmg: 16, speed: 30, from: 30, fly: 1, drop: 'gold_ore', chance: .5 }
};
// Each tenth floor is quiet and holds a chest. Whoever opens it first on the farm gets this
const MINE_CHESTS = {
  10: { items: { iron_sword: 1, quartz: 2 } },
  20: { items: { gold_ore: 10, jade: 2 }, coins: 1500 },
  30: { items: { hammer: 1, ruby: 2 } },
  40: { items: { starstone: 1 }, coins: 3000 }
};
const WEAPONS = { sword: { dmg: 4, reach: 20, speed: 1 }, iron_sword: { dmg: 9, reach: 22, speed: 1 }, hammer: { dmg: 15, reach: 26, speed: .75 } };
// What grows wild in the forest, by season
const FORAGE = [['leek', 'primrose', 'morel'], ['raspberry', 'fern', 'chamomile'], ['hazelnut', 'chanterelle', 'crabapple'], ['pinecone', 'holly', 'snowdrop']];
Object.assign(ITEMS, {
  copper_ore: { name: 'Copper Ore', kind: 'stuff', sell: 5, desc: 'From the earth caves, floors 1 to 14. A furnace makes it into a bar.' },
  iron_ore: { name: 'Iron Ore', kind: 'stuff', sell: 10, desc: 'From the frost caves, from floor 15. A furnace makes it into a bar.' },
  gold_ore: { name: 'Gold Ore', kind: 'stuff', sell: 25, desc: 'From the ember caves, from floor 30. A furnace makes it into a bar.' },
  copper_bar: { name: 'Copper Bar', kind: 'stuff', sell: 60, desc: 'Rowan uses these for copper tools.' },
  iron_bar: { name: 'Iron Bar', kind: 'stuff', sell: 120, desc: 'Rowan uses these for steel tools and the iron sword.' },
  gold_bar: { name: 'Gold Bar', kind: 'stuff', sell: 250, desc: 'Rowan uses these for gold tools and the hammer.' },
  quartz: { name: 'Quartz', kind: 'stuff', sell: 50, desc: 'A clear crystal from the earth caves.' },
  jade: { name: 'Jade', kind: 'stuff', sell: 140, desc: 'A green stone from the frost caves.' },
  ruby: { name: 'Ruby', kind: 'stuff', sell: 260, desc: 'A red gem from the ember caves.' },
  starstone: { name: 'Starstone', kind: 'stuff', sell: 1500, desc: 'It glows faintly, even in daylight. Found at the very bottom of the mine.' },
  slime: { name: 'Slime', kind: 'stuff', sell: 5, desc: 'Sticky. Left behind by slimes.' },
  wing: { name: 'Bat Wing', kind: 'stuff', sell: 15, desc: 'Thin as paper.' },
  sword: { name: 'Wooden Sword', kind: 'weapon', sell: 0, desc: 'Hits monsters in front of you. Not much, but better than a hoe.' },
  iron_sword: { name: 'Iron Sword', kind: 'weapon', sell: 0, desc: 'Hits more than twice as hard as the wooden one.' },
  hammer: { name: 'Hammer', kind: 'weapon', sell: 0, desc: 'Slow, wide and very heavy.' },
  furnace: { name: 'Furnace', kind: 'place', sell: 0, desc: 'Melts one ore into a bar in an hour and a half.' },
  leek: { name: 'Wild Leek', kind: 'food', sell: 30, eat: 12, desc: 'Grows in the forest in spring.' },
  primrose: { name: 'Primrose', kind: 'stuff', sell: 25, desc: 'A pale yellow spring flower from the forest.' },
  morel: { name: 'Morel', kind: 'food', sell: 60, eat: 18, desc: 'A spring mushroom from the forest.' },
  raspberry: { name: 'Raspberry', kind: 'food', sell: 20, eat: 10, desc: 'Sweet. Grows in the forest in summer.' },
  fern: { name: 'Fiddlehead', kind: 'food', sell: 35, eat: 14, desc: 'A curled young fern from the summer forest.' },
  chamomile: { name: 'Chamomile', kind: 'stuff', sell: 35, desc: 'A small white summer flower. Smells of apples.' },
  hazelnut: { name: 'Hazelnut', kind: 'food', sell: 40, eat: 12, desc: 'Falls in the forest in autumn.' },
  chanterelle: { name: 'Chanterelle', kind: 'food', sell: 60, eat: 20, desc: 'A golden autumn mushroom from the forest.' },
  crabapple: { name: 'Crab Apple', kind: 'food', sell: 30, eat: 10, desc: 'Small and sour. From the autumn forest.' },
  pinecone: { name: 'Pinecone', kind: 'stuff', sell: 15, desc: 'Lies about the forest in winter.' },
  holly: { name: 'Holly', kind: 'stuff', sell: 40, desc: 'Bright berries in the winter forest.' },
  snowdrop: { name: 'Snowdrop', kind: 'stuff', sell: 45, desc: 'The first flower, in late winter, in the forest.' }
});
MACHINES.furnace = { name: 'Furnace', solid: true, minutes: 90, takes: 'ore', make: id => ({ copper_ore: 'copper_bar', iron_ore: 'iron_bar', gold_ore: 'gold_bar' })[id] || null, lv: { cost: { coins: 1200, stone: 30 }, text: 'Works 40% faster.' } };
RECIPES.splice(3, 0, { id: 'furnace', cost: { stone: 25, copper_ore: 10 } });
