// The insides of the buildings. Every room lies on the same map, on rows below the forest where nobody can walk to, so walking, talking, saving and
// co-op work indoors like everywhere else. Going through a door only moves the farmer. Furniture is drawn in src/art/rooms.js.
const ROOM_Y = OUT_H + 2, ROOM_NAMES = ['house', ...VILLAGE_HOUSES, ...HOMES.slice(1)];
const roomSlot = i => ({ ox: i % 6 * 17 + 1, oy: ROOM_Y + Math.floor(i / 6) * 14 });    // two rows of wall, the floor, one row for the way out
const indoors = (x, y) => y >= OUT_H;
// w, h: the floor in tiles. items: [what, x, y, colour or kind]; on the wall when y is -1. work: behind the counter. home: where the owner is off work
const ROOMS = {
  hazel: { w: 10, h: 6, floor: 'wood', wall: 'purple', home: [5, 2, 'down'], items: [['window', 2, -1], ['window', 8, -1], ['bed1', 0, 0, 'purple'], ['dresser', 1, 0], ['bookcase', 4, 0], ['fireplace', 6, 0], ['clock', 8, 0], ['plant', 9, 0], ['rug', 3, 2, 'purple'], ['desk', 0, 3, 'book'], ['chair', 2, 3], ['armchair', 7, 2, 'purple'], ['round', 8, 2, 'tea'], ['plant', 0, 5], ['lamp', 9, 5]] },
  clinic: { w: 11, h: 6, floor: 'tile', wall: 'teal', work: [4, 2, 'down'], home: [2, 2, 'down'], items: [['window', 5, -1], ['window', 9, -1], ['chart', 2, -1], ['medcab', 0, 0], ['medcab', 1, 0], ['bookcase', 3, 0], ['cot', 6, 0, 'white'], ['round', 7, 0, 'jug'], ['cot', 8, 0, 'teal'], ['tallplant', 10, 0], ['counter3', 3, 3, 'white'], ['rugs', 7, 3, 'teal'], ['chair', 0, 4], ['chair', 1, 4], ['plant', 0, 5], ['lamp', 10, 5]] },
  flowers: { w: 10, h: 6, floor: 'wood', wall: 'blossom', work: [4, 2, 'down'], home: [6, 2, 'down'], items: [['window', 1, -1], ['window', 5, -1], ['flowerstand', 0, 0, 'blossom'], ['flowerstand', 2, 0, 'straw'], ['tallplant', 4, 0], ['dresser', 5, 0], ['bed1', 7, 0, 'blossom'], ['tallplant', 9, 0], ['counter3', 3, 3, 'blossom'], ['rugs', 7, 3, 'green'], ['flowerstand', 0, 4, 'purple'], ['plant', 2, 5], ['round', 9, 3, 'vase'], ['plant', 9, 5]] },
  lumber: { w: 10, h: 6, floor: 'wood', wall: 'straw', work: [3, 2, 'down'], home: [7, 2, 'down'], items: [['plans', 1, -1], ['window', 5, -1], ['plans', 8, -1], ['workbench', 0, 0], ['workbench', 2, 0], ['logs', 4, 0], ['stove', 7, 0], ['barrel', 8, 0], ['bed1', 9, 0, 'red'], ['counter3', 2, 3, 'wood'], ['rug', 5, 2, 'orange'], ['round', 8, 3, 'tea'], ['chair', 7, 3], ['crates', 0, 5], ['chair', 9, 4], ['lamp', 9, 5]] },
  forge: { w: 11, h: 6, floor: 'stone', wall: 'rock', work: [6, 2, 'down'], home: [9, 2, 'down'], items: [['toolrack', 4, -1], ['window', 8, -1], ['furnace', 1, 0], ['barrel', 0, 0], ['barrel', 3, 0], ['anvil', 2, 2], ['crates', 5, 0], ['bookcase', 7, 0], ['bed1', 10, 0, 'orange'], ['counter3', 5, 3, 'iron'], ['rugs', 8, 2, 'red'], ['bell', 0, 4], ['crates', 1, 5], ['round', 10, 3, 'tea'], ['lamp', 10, 5]] },
  tackle: { w: 9, h: 6, floor: 'wood', wall: 'teal', work: [3, 2, 'down'], home: [6, 2, 'down'], items: [['net', 1, -1], ['window', 5, -1], ['oars', 7, -1], ['tank', 0, 0], ['tank', 2, 0], ['rods', 4, 0], ['stove', 5, 0], ['round', 6, 0, 'tea'], ['bed1', 8, 0, 'teal'], ['counter3', 2, 3, 'wood'], ['rugs', 6, 2, 'steel'], ['armchair', 8, 3, 'teal'], ['barrel', 0, 5], ['plant', 1, 5], ['lamp', 8, 5]] },
  inn: { w: 15, h: 8, floor: 'wood', wall: 'red', work: [3, 1, 'down'], home: [9, 1, 'down'], items: [['window', 5, -1], ['painting', 9, -1, 'hill'], ['window', 13, -1], ['kegs', 1, 0], ['kegs', 3, 0], ['counter4', 1, 2, 'red'], ['stool', 1, 3], ['stool', 3, 3], ['fireplace', 7, 0], ['piano', 11, 0], ['tallplant', 14, 0], ['tallplant', 0, 0], ['rug', 6, 2, 'red'], ['table', 6, 3, 'stew'], ['chair', 5, 3], ['chair', 8, 3], ['table', 2, 5, 'tea'], ['chair', 1, 5], ['chair', 4, 5], ['table', 11, 4, 'stew'], ['chair', 10, 4], ['chair', 13, 4], ['table', 11, 6, 'tea'], ['chair', 10, 6], ['chair', 13, 6], ['lamp', 14, 7], ['plant', 0, 7]] },
  library: { w: 13, h: 8, floor: 'wood', wall: 'iron', work: [6, 2, 'down'], home: [8, 2, 'down'], items: [['window', 6, -1], ['bookcase', 0, 0], ['bookcase', 2, 0], ['bookcase', 4, 0], ['fireplace', 6, 0], ['bookcase', 8, 0], ['bookcase', 10, 0], ['telescope', 12, 0], ['bookcase', 0, 3], ['bookcase', 11, 3], ['counter3', 5, 3, 'purple'], ['rug', 5, 4, 'purple'], ['bookcase', 0, 6], ['bookcase', 11, 6], ['armchair', 3, 5, 'purple'], ['round', 4, 5, 'book'], ['armchair', 9, 5, 'steel'], ['globe', 8, 5], ['lamp', 3, 7], ['plant', 9, 7]] },
  bakery: { w: 11, h: 6, floor: 'tile', wall: 'orange', work: [5, 2, 'down'], home: [8, 2, 'down'], items: [['window', 5, -1], ['painting', 7, -1, 'sea'], ['oven', 0, 0], ['oven', 2, 0], ['kitchen', 4, 0], ['stove', 6, 0], ['clock', 7, 0], ['dresser', 8, 0], ['bed1', 10, 0, 'straw'], ['display', 3, 3], ['display', 5, 3], ['rugs', 7, 3, 'straw'], ['crates', 0, 3], ['barrel', 0, 5], ['round', 9, 4, 'tea'], ['chair', 8, 4], ['plant', 10, 5]] },
  cottage: { w: 9, h: 6, floor: 'wood', wall: 'steel', work: [4, 2, 'down'], home: [7, 2, 'down'], items: [['wheel', 2, -1], ['window', 4, -1], ['painting', 7, -1, 'sea'], ['bed1', 0, 0, 'steel'], ['seachest', 1, 0], ['shipshelf', 2, 0], ['globe', 4, 0], ['fireplace', 5, 0], ['telescope', 8, 0], ['counter3', 3, 3, 'steel'], ['rugs', 6, 2, 'steel'], ['armchair', 8, 3, 'red'], ['barrel', 0, 3], ['seachest', 0, 5], ['lamp', 8, 5]] },
  // Five beds side by side: the people of src/data/newcomers.js
  lodge: { w: 15, h: 8, floor: 'wood', wall: 'green', home: [13, 2, 'down'], items: [['window', 1, -1], ['painting', 7, -1, 'hill'], ['window', 10, -1], ['painting', 13, -1, 'sea'], ['bed1', 0, 0, 'straw'], ['flowerstand', 1, 0, 'straw'], ['bed1', 3, 0, 'green'], ['fireplace', 4, 0], ['bed1', 6, 0, 'steel'], ['lamp', 7, 0], ['bookcase', 8, 0], ['bed1', 10, 0, 'teal'], ['tallplant', 11, 0], ['bed1', 12, 0, 'red'], ['dresser', 13, 0], ['desk', 0, 4, 'book'], ['rug', 5, 3, 'green'], ['table', 5, 5, 'stew'], ['chair', 4, 5], ['chair', 7, 5], ['sofa', 10, 4, 'red'], ['round', 12, 4, 'tea'], ['plant', 0, 7], ['crates', 13, 7], ['stove', 14, 3]] },
  // The old school: a clock workshop, a classroom, and four beds along the back wall for the people of src/data/arrivals.js
  school: { w: 15, h: 8, floor: 'wood', wall: 'orange', home: [1, 2, 'down'], items: [['window', 2, -1], ['plans', 5, -1], ['window', 8, -1], ['painting', 12, -1, 'sea'], ['bed1', 0, 0, 'straw'], ['clock', 1, 0], ['clock', 2, 0], ['bed1', 3, 0, 'red'], ['bookcase', 4, 0], ['bed1', 6, 0, 'orange'], ['dresser', 7, 0], ['bed1', 9, 0, 'teal'], ['tallplant', 10, 0], ['kitchen', 11, 0], ['stove', 13, 0], ['plant', 14, 0], ['workbench', 0, 4], ['clock', 0, 6], ['desk', 8, 3, 'book'], ['globe', 10, 3], ['rugs', 3, 5, 'orange'], ['longtable', 8, 5], ['stool', 8, 6], ['stool', 9, 6], ['stool', 10, 6], ['stool', 11, 6], ['table', 12, 3, 'stew'], ['chair', 14, 3], ['plant', 0, 7], ['lamp', 14, 7]] },
  hall: { w: 15, h: 8, floor: 'wood', wall: 'teal', items: [] }
};
const HOOKS = c => [1, 4, 10, 13].map(x => ['hooks', x, -1, c]);
const HALL_ITEMS = [
  [...HOOKS('bare'), ['greatlantern', 7, 1, 'broken'], ['crates', 0, 0], ['barrel', 3, 0], ['logs', 12, 0], ['crates', 11, 3], ['barrel', 2, 4], ['chair', 5, 6], ['barrel', 14, 7]],
  [...HOOKS('off'), ['greatlantern', 7, 1, 'off'], ['bookcase', 0, 0], ['bookcase', 13, 0], ['bell', 4, 0], ['longtable', 1, 4], ['longtable', 10, 4], ['rug', 5, 4, 'red'], ['tallplant', 0, 7], ['tallplant', 14, 7]],
  [...HOOKS('on'), ['greatlantern', 7, 1, 'on'], ['bookcase', 0, 0], ['bookcase', 13, 0], ['bell', 4, 0], ['piano', 10, 0], ['longtable', 1, 4], ['longtable', 10, 4], ['stool', 1, 5], ['stool', 3, 5], ['stool', 11, 5], ['stool', 13, 5], ['rug', 5, 4, 'red'], ['flowerstand', 0, 7, 'blossom'], ['flowerstand', 13, 7, 'purple']]
];
// The farmhouse grows with what Finn builds: one small room, then a kitchen, then an oven, a double bed and space for two
const HOUSE_ROOMS = [
  { w: 9, h: 5, items: [['window', 2, -1], ['window', 7, -1], ['bed1', 0, 0, 'red'], ['dresser', 1, 0], ['fireplace', 4, 0], ['bookcase', 6, 0], ['plant', 8, 0], ['rug', 2, 2, 'red'], ['round', 7, 2, 'tea'], ['chair', 6, 2], ['barrel', 0, 4], ['lamp', 8, 4]] },
  { w: 12, h: 6, items: [['window', 2, -1], ['painting', 4, -1, 'hill'], ['window', 9, -1], ['bed1', 0, 0, 'red'], ['dresser', 1, 0], ['clock', 3, 0], ['bookcase', 4, 0], ['fireplace', 6, 0], ['kitchen', 8, 0], ['stove', 10, 0], ['plant', 11, 0], ['rug', 3, 2, 'red'], ['armchair', 1, 3, 'green'], ['round', 0, 3, 'book'], ['table', 8, 3, 'stew'], ['chair', 7, 3], ['chair', 10, 3], ['plant', 0, 5], ['lamp', 11, 5]] },
  { w: 15, h: 8, items: [['window', 1, -1], ['painting', 6, -1, 'hill'], ['window', 11, -1], ['bed', 0, 0, 'red'], ['lamp', 2, 0], ['dresser', 3, 0], ['bookcase', 5, 0], ['fireplace', 7, 0], ['clock', 9, 0], ['kitchen', 10, 0], ['stove', 12, 0], ['oven', 13, 0], ['rug', 5, 2, 'red'], ['sofa', 3, 3, 'teal'], ['armchair', 9, 3, 'teal'], ['table', 11, 3, 'stew'], ['chair', 10, 3], ['chair', 13, 3], ['plant', 0, 7], ['tallplant', 14, 7]] }
];
// What a husband or wife brings along, and where it goes: a corner for each farmer's other half
const SPOUSE_THINGS = { mira: ['flowerstand', 'blossom'], theo: ['tank'], finn: ['workbench'], clara: ['desk', 'book'], luna: ['bookcase'], jasper: ['piano'], cassian: ['desk', 'book'], vesper: ['piano'], kai: ['crates'], poppy: ['flowerstand', 'straw'], noor: ['flowerstand', 'purple'], ash: ['telescope'], nia: ['crates'], imani: ['globe'], idris: ['barrel'], tobin: ['flowerstand', 'straw'], hazel: ['desk', 'book'] }, SPOUSE_CORNER = [[0, 4], [3, 6], [10, 6], [12, 6]], SPOUSE_SPOT = [[5, 1, 'down'], [3, 1, 'down'], [6, 1, 'down'], [4, 1, 'down']];
// The farmer and their husband or wife share the double bed. Anybody else who lives here has a bed of their own
const MORE_BEDS = [[14, 2], [0, 2], [14, 4]], ownBeds = i => Math.max(0, spousesHome(i).length - (atHome(i).length < 2 ? 1 : 0));
const spousesHome = (i = 0) => S && S.farmers ? Object.keys(VILLAGERS).filter(id => { const f = spouseOf(id); return f && homeOf(f) === i; }) : [];
const ROOM_CACHE = new Map();
// The room as it is now: where it lies, its furniture, and which tiles are taken
function roomPlan(name) {
  const hi = HOMES.indexOf(name), mine = hi >= 0, lv = mine && S ? homeLv(hi) : 0, pairs = mine ? spousesHome(hi) : [], beds = lv === 2 && S ? Math.min(MORE_BEDS.length, ownBeds(hi)) : 0, st = name === 'hall' ? Math.max(1, hallStage() - (Cut.dim ? 1 : 0)) : 0, key = name + ':' + (mine ? lv + pairs.join() + beds : st || ''); let r = ROOM_CACHE.get(key); if (r) return r;
  const d = mine ? { floor: 'wood', wall: 'cream', ...HOUSE_ROOMS[lv] } : st ? { ...ROOMS.hall, wall: st > 1 ? 'teal' : 'iron', items: HALL_ITEMS[st - 1] } : ROOMS[name], { ox, oy } = roomSlot(ROOM_NAMES.indexOf(name)), items = hi > 0 ? d.items.map(it => it[3] === 'red' ? [...it.slice(0, 3), HOME_AT[hi].tint] : it) : d.items.slice();
  if (mine && lv === 2) pairs.slice(0, 4).forEach((id, i) => { const [t, c] = SPOUSE_THINGS[id]; items.push([t, ...SPOUSE_CORNER[i], c]); });
  MORE_BEDS.slice(0, beds).forEach(q => items.push(['bed1', ...q, HOME_AT[hi].tint]));
  r = { ...d, name, key, ox, oy, fy: oy + 2, dx: d.w >> 1, items, taken: new Map() };
  for (const it of items) { const f = FURN[it[0]]; if (it[2] < 0 || f.flat) continue; for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) r.taken.set(it[1] + x + ',' + (it[2] + y), it); }
  if (ROOM_CACHE.size > 60) ROOM_CACHE.clear(); ROOM_CACHE.set(key, r); return r;
}
function roomName(x, y) { if (y < ROOM_Y) return ''; const i = Math.floor((y - ROOM_Y) / 14) * 6 + Math.floor((x - 1) / 17); return x < 1 ? '' : ROOM_NAMES[i] || ''; }
const roomHere = (f = P) => f ? roomName(Math.floor(f.x / TILE), Math.floor((f.y - 3) / TILE)) : '';
const roomXY = (name, [x, y, dir]) => { const r = roomPlan(name); return { x: (r.ox + x) * TILE + 8, y: (r.fy + y) * TILE + 12, dir: dir || 'down' }; };
function roomSolid(x, y) {
  const n = roomName(x, y); if (!n) return true; const r = roomPlan(n), a = x - r.ox, b = y - r.fy;
  if (a === r.dx && b === r.h) return false; return a < 0 || b < 0 || a >= r.w || b >= r.h || r.taken.has(a + ',' + b);
}
// ---- doors ----
const doorOf = name => HOMES.includes(name) ? homeFront(HOMES.indexOf(name)) : PLACE[name].door;      // the tile in front
const lockedUp = name => name === 'hall' ? hallStage() < 1 : name === 'school' && !arrived('bram') || !HOMES.includes(name) && (S.min >= 1320 || S.min < 360);
const insideSpot = name => { const r = roomPlan(name); return roomXY(name, [r.dx, r.h - 1, 'up']); };
const Door = {
  fade: 0,
  through(to) { Object.assign(P, to); this.fade = 1; Me.go = 0; FX.list = []; Snd.play('door'); View.camera(P.x, P.y, 0); UI.dirty = true; },
  enter(name) { if (lockedUp(name)) { UI.toast(name === 'hall' ? 'Boarded up, and locked. Hazel has the key' : name === 'school' && !arrived('bram') ? 'Locked. Nobody has taught here for years' : 'The door is locked. Everybody is asleep'); return Snd.play('no'); } this.through(insideSpot(name)); },
  leave() { const n = roomHere(); if (!n) return; const [x, y] = doorOf(n); this.through({ x: x * TILE + 8, y: y * TILE + 10, dir: 'down' }); },
  update(dt) { this.fade = Math.max(0, this.fade - dt * 3.5); outOfWalls(); const n = roomHere(); if (n && Math.floor((P.y - 3) / TILE) - roomPlan(n).fy >= roomPlan(n).h) this.leave(); }
};
// ---- what E does with the furniture ----
const BOOKS = ['"Soils of the Valley". Chapter nine is entirely about gravel.', '"One Hundred Soups". Somebody has crossed out number forty and written "never again".', '"The Heron and Other Neighbours", with pencil notes in the margins.', '"A Short History of Hollow Village". It is quite long.', '"Knots, for Beginners". Two of the pages are tied together.', '"Stars You Can See From Here". One page has a new star drawn in.'];
const LOOKS_AT = {
  fireplace: ['Warm your hands', ['The fire crackles. Your boots begin to steam a little.']], tank: ['Look at the fish', ['A small perch looks back at you. It blinks first. Fish cannot blink. You must have.']], globe: ['Spin the globe', ['It stops at a small island with a pencil cross on it.']],
  telescope: ['Look through the telescope', ['By day: a very close look at a tree. By night it must be something.']], desk: ['Look at the desk', ['Papers in neat piles, and a cup of tea that somebody forgot.']], workbench: ['Look at the workbench', ['Half a chair. Or a whole very small table.']],
  furnace: ['Look at the furnace', ['Too hot to stand near for long. Rowan does not seem to notice.']], anvil: ['Look at the anvil', ['Worn smooth in the middle. You can see your face in it.']], bell: ['Look at the bell', ['Rowan is still working on this one. It hums a little when you come close.']], kegs: ['Look at the kegs', ['Cider, cider, and one that only says "Silas, no".']],
  seachest: ['Look at the sea chest', ['Rope, a brass compass, and eleven letters tied with a ribbon.']], shipshelf: ['Look at the model ships', ['Twelve little ships. The last one has no name on its plate.']], flowerstand: ['Smell the flowers', ['It smells like the first warm day of the year.']], medcab: ['Look at the medicine', ['Every bottle has a label, in very tidy writing.']], oven: ['Look at the oven', ['Something in there is turning golden.']], kitchen: ['Look at the kitchen', ['Clean plates, and one pan that will never be clean.']], stove: ['Look at the stove', ['A kettle, just off the boil.']]
};
const look = (title, text) => () => UI.open('look', [title, text]);
function roomTarget(x, y) {
  const n = roomName(x, y); if (!n) return null; const r = roomPlan(n), a = x - r.ox, b = y - r.fy, hi = HOMES.indexOf(n), mine = hi >= 0; if (a === r.dx && b === r.h) return { text: 'Go outside', act: 'door', go: () => Door.leave() };
  const it = r.taken.get(a + ',' + b); if (!it) return null; const t = it[0], who = mine ? '' : HOUSE_OWNER[n];
  if (/^counter|^display/.test(t)) return who && atWork(who) && villagerAt(who).inside ? { text: `Talk to ${VILLAGERS[who].name}`, act: 'villager', k: who } : { text: 'Nobody is at the counter' };
  if (mine) { if (/^bed/.test(t)) return hi === homeOf(P) ? { text: 'Go to bed', act: 'bed' } : { text: 'This is not your bed. Yours is in your own house' }; if (['stove', 'kitchen', 'oven'].includes(t)) return { text: 'Cook something', act: 'kitchen' }; if (t === 'dresser') return { text: 'Change clothes', act: 'door', go: () => UI.book('wear') }; }
  if (t === 'bookcase') return { text: 'Read a book', act: 'door', go: look('A book from the shelf', BOOKS[Math.floor(hash2(x, y, S.day) * BOOKS.length)]) };
  if (t === 'piano') return { text: 'Play the piano', act: 'door', go: () => Snd.play('piano') }; if (t === 'clock') return { text: 'Look at the clock', act: 'door', go: () => UI.toast(`It is ${clockText(S.min)}`) };
  if (t === 'greatlantern') return { text: 'Look at the great lantern', act: 'door', go: look('The great lantern', ['The frame is bent and the glass is gone. Somebody took it apart, and could not put it back.', 'Mended, and ready. It only needs a flame, and somebody to light it for.', 'It burns steadily. There is a lantern on every hook now, and one of the hooks has your name under it.'][hallStage() - 1] || '') };
  const l = LOOKS_AT[t]; return l ? { text: l[0], act: 'door', go: look(l[0].replace(/^(Look at|Look through|Smell|Spin) the (.)/, (m, v, c) => 'The ' + c), l[1][0]) } : null;
}
