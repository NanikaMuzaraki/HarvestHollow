// Phase 7: cooking, the farmhouse and the festivals. Rules in src/systems/kitchen.js, art in src/art/kitchen.js.

// ---- the farmhouse. Finn builds each level at his workshop. S.house: 0 as you found it, 1 with a kitchen, 2 with an oven and a bigger bedroom ----
const HOUSE_LEVELS = [
  null,
  { name: 'A kitchen', cost: { coins: 5000, wood: 200 }, text: 'A stove and a table in the farmhouse. Cook at home: go to the door and choose Cook.' },
  { name: 'An oven and a bigger bedroom', cost: { coins: 15000, wood: 300, stone: 200 }, text: 'Bake bread, cakes and pies. And a bed so good that a late night no longer leaves you tired.' }
];

// ---- dishes. needs: item ids, or 'fish' (any fish) and 'forage' (anything wild). lvl: the farmhouse level it needs.
// from: [villager, hearts]: they teach it when you are that good friends. look: how the icon is drawn
const DISHES = {
  fried_egg:     { name: 'Fried Egg', needs: { egg: 1 }, eat: 40, sell: 70, lvl: 1, look: ['plate', 'white', 'straw'] },
  omelette:      { name: 'Omelette', needs: { egg: 1, milk: 1 }, eat: 65, sell: 150, lvl: 1, look: ['plate', 'straw', 'green'] },
  garden_soup:   { name: 'Garden Soup', needs: { turnip: 1, potato: 1 }, eat: 60, sell: 180, lvl: 1, look: ['bowl', 'orange', 'green'] },
  radish_salad:  { name: 'Radish Salad', needs: { radish: 1, leek: 1 }, eat: 50, sell: 190, lvl: 1, look: ['bowl', 'green', 'red'] },
  forest_salad:  { name: 'Forest Salad', needs: { forage: 2 }, eat: 55, sell: 160, lvl: 1, from: ['mira', 2], look: ['bowl', 'leaf', 'blossom'] },
  fish_stew:     { name: 'Fish Stew', needs: { fish: 1, tomato: 1 }, eat: 80, sell: 260, lvl: 1, from: ['theo', 2], look: ['bowl', 'red', 'white'] },
  roast_yam:     { name: 'Roast Yam', needs: { yam: 1 }, eat: 50, sell: 230, lvl: 1, look: ['plate', 'orange', 'wood'] },
  melon_sorbet:  { name: 'Melon Sorbet', needs: { melon: 1, milk: 1 }, eat: 70, sell: 420, lvl: 1, look: ['bowl', 'green', 'white'] },
  cabbage_rolls: { name: 'Cabbage Rolls', needs: { cabbage: 1, wheat: 1 }, eat: 85, sell: 320, lvl: 1, from: ['clara', 2], look: ['plate', 'green', 'teal'] },
  bread:         { name: 'Country Bread', needs: { wheat: 3 }, eat: 50, sell: 120, lvl: 2, look: ['loaf', 'wood', 'straw'] },
  cheese_toast:  { name: 'Cheese Toast', needs: { wheat: 1, cheese: 1 }, eat: 60, sell: 250, lvl: 2, look: ['loaf', 'straw', 'straw'] },
  eggplant_bake: { name: 'Eggplant Bake', needs: { eggplant: 2, cheese: 1 }, eat: 90, sell: 340, lvl: 2, from: ['rowan', 2], look: ['pie', 'purple', 'straw'] },
  pumpkin_pie:   { name: 'Pumpkin Pie', needs: { pumpkin: 1, wheat: 2, egg: 1 }, eat: 100, sell: 600, lvl: 2, from: ['hazel', 3], look: ['pie', 'orange', 'wood'] },
  berry_tart:    { name: 'Frostberry Tart', needs: { frostberry: 3, wheat: 2 }, eat: 80, sell: 310, lvl: 2, look: ['pie', 'glass', 'wood'] },
  strawberry_cake: { name: 'Strawberry Cake', needs: { strawberry: 2, wheat: 2, egg: 1, milk: 1 }, eat: 110, sell: 520, lvl: 2, from: ['finn', 2], look: ['cake', 'blossom', 'red'] }
};
for (const [id, d] of Object.entries(DISHES)) ITEMS[id] = { name: d.name, kind: 'food', dish: 1, sell: d.sell, eat: d.eat, desc: `Cooked at home. ${Object.entries(d.needs).map(([k, n]) => `${n} ${needName(k)}`).join(', ')}.` };
function needName(k) { return k === 'fish' ? 'fish' : k === 'forage' ? 'wild things' : ITEMS[k].name.toLowerCase(); }

// ---- festivals: one a season, on one day. Show the judges your best thing of a kind: the better it sells for, the better the ribbon.
// marks: [gold, silver] in coins of what it sells for. Below silver it is bronze. The gold ribbon wins the festival hat (WEAR.hat)
const FESTIVALS = [
  { id: 'blossom', name: 'Blossom Fair', season: 0, day: 12, from: 540, to: 900, show: 'forage', what: 'something wild from the forest', marks: [55, 35], hat: 'petals', host: 'Under the blossom, the village shows what the forest gave it.' },
  { id: 'fishfry', name: 'River Fish Fry', season: 1, day: 20, from: 540, to: 900, show: 'fish', what: 'your best fish', marks: [110, 60], hat: 'sailor', host: 'Bring a fish. The biggest catch of the summer wins, and the rest go in the pan.' },
  { id: 'harvest', name: 'Harvest Show', season: 2, day: 16, from: 540, to: 900, show: 'crop', what: 'your best crop', marks: [280, 120], hat: 'leaves', host: 'The oldest festival in Hollow Village. Every farm shows its best.' },
  { id: 'lantern', name: 'Lantern Night', season: 3, day: 24, from: 1080, to: 1320, show: 'dish', what: 'a dish you cooked', marks: [400, 200], hat: 'snowcap', host: 'On the longest night we light lanterns and share food. Bring something warm.' }
];
const RIBBONS = [{ name: 'Gold', coins: 1500 }, { name: 'Silver', coins: 600 }, { name: 'Bronze', coins: 200 }];
// Where everybody stands in the square on a festival
const FEST_SPOTS = { hazel: [78, 18, 'up'], rowan: [74, 18, 'right'], mira: [80, 18, 'left'], theo: [76, 19, 'up'], finn: [81, 19, 'left'], clara: [76, 13, 'down'] };
for (const id in FEST_SPOTS) VILLAGERS[id].spots.fest = FEST_SPOTS[id];
