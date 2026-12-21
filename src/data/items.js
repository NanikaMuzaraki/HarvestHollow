// kind: tool | seed | crop | place | food | stuff. sell 0 means it cannot be shipped. A "place" item puts down the object with the same id.
const ITEMS = {
  hoe:  { name: 'Hoe', kind: 'tool', sell: 0, energy: 2, desc: 'Turns grass into soil you can plant in.' },
  can:  { name: 'Watering Can', kind: 'tool', sell: 0, energy: 2, desc: 'Waters soil. Fill it at the pond or the stream.' },
  axe:  { name: 'Axe', kind: 'tool', sell: 0, energy: 5, desc: 'Fells trees and splits branches. Also picks up things you have placed.' },
  pickaxe: { name: 'Pickaxe', kind: 'tool', sell: 0, energy: 4, desc: 'Breaks rocks and turns empty soil back into grass. Also picks up things you have placed.' },
  wood:  { name: 'Wood', kind: 'stuff', sell: 2, desc: 'From trees and fallen branches.' },
  stone: { name: 'Stone', kind: 'stuff', sell: 2, desc: 'From rocks.' },
  hay:   { name: 'Hay', kind: 'stuff', sell: 3, desc: 'Hens eat one bundle a day. Pulling weeds sometimes gives some.' },
  egg:   { name: 'Egg', kind: 'food', sell: 45, eat: 12, desc: 'Still warm. Happy hens lay better ones.' },
  sprinkler: { name: 'Basic Sprinkler', kind: 'place', sell: 60, desc: 'Every morning it waters the four tiles touching it.' },
  chest: { name: 'Storage Chest', kind: 'place', sell: 0, desc: 'Holds 24 stacks. Machines next to it take from it and fill it.' },
  jar:   { name: 'Preserves Jar', kind: 'place', sell: 0, desc: 'Turns any crop into preserves worth more than twice as much.' }
};
for (const [id, c] of Object.entries(CROPS)) {
  ITEMS[id] = { name: c.name, kind: 'crop', sell: c.sell, eat: c.energy, crop: id, desc: `Grown in ${SEASONS[c.season].toLowerCase()}.` };
  ITEMS[id + '_seed'] = { name: c.name + ' Seeds', kind: 'seed', sell: Math.floor(c.seed / 4), crop: id, desc: `${SEASONS[c.season]}. Ripe after ${c.days} watered days${c.again ? `, then again every ${c.again}` : ''}.` };
  ITEMS[id + '_jar'] = { name: c.jar, kind: 'food', sell: Math.round(c.sell * 2.1 + 20), eat: Math.round(c.energy * 1.6), crop: id, desc: 'Made in a preserves jar.' };
}
const itemPrice = s => Math.floor(ITEMS[s.id].sell * QUALITY[s.q || 0].mult);
const itemName = s => (s.q ? QUALITY[s.q].name + ' ' : '') + ITEMS[s.id].name;
