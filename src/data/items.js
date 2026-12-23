// kind: tool | seed | crop | place | food | stuff. sell 0 means it cannot be shipped. A "place" item puts down the object with the same id.
const ITEMS = {
  hoe:  { name: 'Hoe', kind: 'tool', sell: 0, energy: 2, desc: 'Turns grass into soil you can plant in.' },
  can:  { name: 'Watering Can', kind: 'tool', sell: 0, energy: 2, desc: 'Waters soil. Fill it at the pond or the stream.' },
  axe:  { name: 'Axe', kind: 'tool', sell: 0, energy: 5, desc: 'Fells trees and splits branches. Also picks up things you have placed.' },
  pickaxe: { name: 'Pickaxe', kind: 'tool', sell: 0, energy: 4, desc: 'Breaks rocks and turns empty soil back into grass. Also picks up things you have placed.' },
  wood:  { name: 'Wood', kind: 'stuff', sell: 2, desc: 'From trees and fallen branches.' },
  stone: { name: 'Stone', kind: 'stuff', sell: 2, desc: 'From rocks.' },
  hay:   { name: 'Hay', kind: 'stuff', sell: 3, desc: 'Hens and barn animals eat one bundle a day. Pulling weeds sometimes gives some.' },
  egg:   { name: 'Egg', kind: 'food', sell: 45, eat: 12, desc: 'Still warm. Happy hens lay better ones.' },
  milk:  { name: 'Milk', kind: 'food', sell: 80, eat: 20, desc: 'Fresh from the barn. Happy cows give better milk.' },
  goat_milk: { name: 'Goat Milk', kind: 'food', sell: 70, eat: 22, desc: 'A little sharp. Makes a cheese people walk a long way for.' },
  wool: { name: 'Wool', kind: 'stuff', sell: 190, desc: 'Thick and warm. A sheep has some to spare every second day.' },
  goat_cheese: { name: 'Goat Cheese', kind: 'food', sell: 185, eat: 42, desc: 'Made in a cheese press from goat milk.' },
  rod: { name: 'Fishing Rod', kind: 'rod', sell: 0, energy: 3, desc: 'Face water and use it to cast. When a fish bites, stop the moving marker in the bright part of the line, three times.' },
  tonic: { name: 'Clara\'s Tonic', kind: 'food', sell: 30, eat: 60, desc: 'A bitter drink that gives you a second wind.' },
  cheese: { name: 'Cheese', kind: 'food', sell: 200, eat: 40, desc: 'Made in a cheese press.' },
  sprinkler: { name: 'Basic Sprinkler', kind: 'place', sell: 60, desc: 'Every morning it waters the four tiles touching it.' },
  chest: { name: 'Storage Chest', kind: 'place', sell: 0, desc: 'Holds 24 stacks. Machines next to it take from it and fill it.' },
  jar:   { name: 'Preserves Jar', kind: 'place', sell: 0, desc: 'Turns any crop into preserves worth more than twice as much.' },
  press: { name: 'Cheese Press', kind: 'place', sell: 0, desc: 'Turns milk or goat milk into cheese, worth two and a half times as much.' },
  sprinkler2: { name: 'Quality Sprinkler', kind: 'place', sell: 150, desc: 'Every morning it waters the eight tiles around it.' },
  sprinkler3: { name: 'Advanced Sprinkler', kind: 'place', sell: 300, desc: 'Every morning it waters five by five tiles around it.' },
  tower: { name: 'Irrigation Tower', kind: 'place', sell: 0, desc: 'Waters seven by seven tiles every morning, if it has power at dawn.' },
  belt: { name: 'Conveyor Belt', kind: 'place', sell: 0, desc: 'Moves one thing a tile every ten minutes, the way you face when you put it down. Takes from what is behind it and gives to what is in front. E turns it.' },
  harvester: { name: 'Auto Harvester', kind: 'place', sell: 0, desc: 'Needs power. Picks ripe crops five by five around it, into chests beside it or its own store.' },
  planter: { name: 'Auto Planter', kind: 'place', sell: 0, desc: 'Needs power. Sows seeds from chests beside it, or from a belt, into empty soil five by five around it.' },
  windmill: { name: 'Windmill', kind: 'place', sell: 0, desc: 'Powers three machines within four tiles, day and night.' },
  waterwheel: { name: 'Waterwheel', kind: 'place', sell: 0, desc: 'Must touch water. Powers six machines within four tiles.' },
  solar: { name: 'Solar Panel', kind: 'place', sell: 0, desc: 'Powers two machines within three tiles, but only on clear days, 6 AM to 6 PM.' }
};
for (const [id, c] of Object.entries(CROPS)) {
  ITEMS[id] = { name: c.name, kind: 'crop', sell: c.sell, eat: c.energy, crop: id, desc: `Grown in ${SEASONS[c.season].toLowerCase()}.` };
  ITEMS[id + '_seed'] = { name: c.name + ' Seeds', kind: 'seed', sell: Math.floor(c.seed / 4), crop: id, desc: `${SEASONS[c.season]}. Ripe after ${c.days} watered days${c.again ? `, then again every ${c.again}` : ''}.` };
  ITEMS[id + '_jar'] = { name: c.jar, kind: 'food', sell: Math.round(c.sell * 2.1 + 20), eat: Math.round(c.energy * 1.6), crop: id, desc: 'Made in a preserves jar.' };
}
for (const [id, f] of Object.entries(FISH)) ITEMS[id] = { name: f.name, kind: 'fish', sell: f.sell, eat: Math.round(f.sell / 8) + 4, desc: `Caught in the ${f.where.join(' or ')}${f.rain ? ', in the rain' : ''}${f.when === 'night' ? ', at night' : ''}. ${f.seasons.length === 4 ? 'All year.' : f.seasons.map(q => SEASONS[q]).join(', ') + '.'}` };
const itemPrice = s => Math.floor(ITEMS[s.id].sell * QUALITY[s.q || 0].mult);
const itemName = s => (s.q ? QUALITY[s.q].name + ' ' : '') + (TOOLS.includes(s.id) && P && toolLevel(s.id) ? TOOL_LEVELS[toolLevel(s.id)].name + ' ' : '') + ITEMS[s.id].name;

// Tool upgrades, done by Rowan at the forge. Every farmer has their own tools, so the level is kept per farmer (f.tools). Level 1 is copper, 2 steel, 3 gold.
// The bars come from ore from the mine, melted in a furnace
const TOOLS = ['hoe', 'can', 'axe', 'pickaxe'];
const TOOL_LEVELS = [
  { name: '', cost: null },
  { name: 'Copper', cost: { coins: 600, copper_bar: 5 } },
  { name: 'Steel', cost: { coins: 2500, iron_bar: 5 } },
  { name: 'Gold', cost: { coins: 8000, gold_bar: 5 } }
];
const TOOL_GAIN = {
  hoe: ['Tills one tile.', 'Tills three tiles in a row.', 'Tills a block of three by three.', 'Tills three by five, and tires you half as much.'],
  can: ['Holds 20 water, waters one tile.', 'Holds 40 water, waters three tiles in a row.', 'Holds 70 water, waters three by three.', 'Holds 100 water, waters three by five, and tires you half as much.'],
  axe: ['Fells a tree in three swings.', 'Fells a tree in two swings.', 'Fells a tree in one swing.', 'Fells a tree in one swing, and tires you half as much.'],
  pickaxe: ['Breaks a rock in two swings.', 'Breaks a rock in one swing.', 'Breaks a rock in one swing and clears three tiles of soil.', 'Breaks mine rock fastest, clears three by three tiles of soil, and tires you half as much.']
};
const toolLevel = (id, f = P) => (f && f.tools && f.tools[id]) || 0;
const toolArt = (id, f) => toolLevel(id, f) ? id + toolLevel(id, f) : id;
const canSize = (f = P) => [20, 40, 70, 100][toolLevel('can', f)];
const toolEnergy = (id, f = P) => toolLevel(id, f) >= 3 ? Math.ceil(ITEMS[id].energy / 2) : ITEMS[id].energy;
// The tiles one swing works on: the aimed one, then further on in the direction the farmer faces
function toolArea(id, x, y, dir, f = P) {
  const t = toolLevel(id, f), l = id === 'hoe' || id === 'can' ? t : id === 'pickaxe' ? [0, 0, 1, 2][t] : 0, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir] || [0, 1], out = [];
  const long = [1, 3, 3, 5][l], wide = l >= 2;          // the pickaxe: steel clears three in a row, gold three by three
  for (let a = 0; a < (id === 'pickaxe' && l === 2 ? 3 : long); a++) for (let b = wide ? -1 : 0; b <= (wide ? 1 : 0); b++) out.push({ x: x + d[0] * a + d[1] * b, y: y + d[1] * a + d[0] * b });
  return out.filter(t => inMap(t.x, t.y));
}
