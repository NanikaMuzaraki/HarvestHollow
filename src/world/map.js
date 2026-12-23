// The farm, east of it along the road Hollow Village, behind the village the bus station, and south of the farm the forest with the mine entrance: a fixed, hand-placed layout.
// Things that change (trees, rocks, soil, machines, forage) live in the save instead. Only the farm (x < FARM_W, y < FARM_H) can be worked.
// VW: where the village ends and the woods before the station begin. Older saves have narrower maps, 56 and then 104 tiles (see readSave). The forest and the rooms (rows from OUT_H on, src/world/rooms.js) only added rows at the bottom, so tile keys stayed the same.
const MW = 144, VW = 104, OUT_H = 74, MH = OUT_H + 44, FARM_W = 53, FARM_H = 41, OLD_MW = { 1: 56, 2: 104 };
const GRASS = 0, ROAD = 1, WATER = 2, WOODS = 3, PAVE = 4, TARMAC = 5;
const at = (x, y) => y * MW + x;
const inMap = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH;
const PLACE = {
  house: { x: 21, y: 5, w: 6, h: 4 }, door: { x: 23, y: 8 },
  bin: { x: 28, y: 8, w: 2, h: 1 },
  coop: { x: 36, y: 5, w: 4, h: 3 }, coopDoor: { x: 38, y: 7 },
  yard: { x: 33, y: 4, w: 11, h: 10 }, gate: { x: 38, y: 13 },
  barn: { x: 8, y: 5, w: 5, h: 3 }, field: { x: 6, y: 4, w: 10, h: 8 }, fieldGate: { x: 11, y: 11 },
  stall: { x: 45, y: 17, w: 3, h: 1 },
  bridge: { x: 26, y: 31, w: 2, h: 3 }, bridgeSign: { x: 25, y: 30 },
  roadSign: { x: 51, y: 18 }, start: { x: 23, y: 10 },
  // Hollow Village. door: the tile in front of the building
  hazel: { x: 59, y: 8, w: 5, h: 4, door: [61, 12] }, clinic: { x: 65, y: 8, w: 5, h: 4, door: [67, 12] }, flowers: { x: 86, y: 8, w: 5, h: 4, door: [88, 12] },
  lumber: { x: 92, y: 7, w: 5, h: 5, door: [94, 12] }, forge: { x: 59, y: 22, w: 5, h: 4, door: [61, 26] }, tackle: { x: 86, y: 22, w: 5, h: 4, door: [88, 26] },
  board: { x: 79, y: 11, w: 2, h: 1 }, fountain: { x: 77, y: 15, w: 2, h: 2 }, dock: { x: 89, y: 32, w: 2, h: 2 }, villageSign: { x: 57, y: 18 },
  lamps: [{ x: 71, y: 16 }, { x: 84, y: 16 }, { x: 71, y: 23 }, { x: 84, y: 22 }, { x: 71, y: 37 }, { x: 59, y: 43 }, { x: 84, y: 43 }, { x: 92, y: 43 }, { x: 71, y: 44 }, { x: 74, y: 49 }, { x: 57, y: 21 }, { x: 89, y: 21 }, { x: 64, y: 28 }, { x: 81, y: 28 }],
  // South of the river: the inn, the library, the bakery, Silas's cottage, and the park with the lake
  inn: { x: 61, y: 36, w: 7, h: 5, door: [64, 41] }, library: { x: 78, y: 37, w: 5, h: 4, door: [80, 41] }, bakery: { x: 86, y: 37, w: 5, h: 4, door: [88, 41] }, cottage: { x: 93, y: 37, w: 5, h: 4, door: [95, 41] },
  vbridge: { x: 72, y: 32, w: 2, h: 5 }, southSign: { x: 74, y: 37 }, lake: { x: 85, y: 51.5, rx: 6.5, ry: 2.8 }, cat: { x: 90, y: 43 },
  // The hall in the middle of it all (hall0: boarded up), and the lodge
  hall: { x: 71, y: 7, w: 7, h: 5, door: [74, 12] }, hall0: { x: 71, y: 7, w: 7, h: 5 }, school: { x: 92, y: 22, w: 5, h: 4, door: [94, 26] }, lodge: { x: 77, y: 22, w: 5, h: 4, door: [79, 26] },
  // The bus station: the building, the turning circle at the end of the road over the pass, and the sign on the way there
  station: { x: 118, y: 7, w: 7, h: 5, door: [121, 12] }, circle: { x: 109.5, y: 16, rx: 5.2, ry: 3.9 }, stationSign: { x: 101, y: 18 }, grid: { x: 139, y: 14, w: 1, h: 4 },
  stationLamps: [{ x: 116, y: 13 }, { x: 127, y: 13 }, { x: 135, y: 13 }, { x: 112, y: 21 }, { x: 118, y: 21 }, { x: 135, y: 21 }, { x: 106, y: 21 }, { x: 118, y: 27 }],
  // The forest. cave: the mine entrance, entered from the tile in front (door)
  forestSign: { x: 28, y: 44 }, cave: { x: 43, y: 64, w: 5, h: 3, door: [45, 67] }, forestPond: { x: 11, y: 59, rx: 4.3, ry: 3 }
};
const VILLAGE_HOUSES = ['hazel', 'clinic', 'flowers', 'lumber', 'forge', 'tackle', 'inn', 'library', 'bakery', 'cottage', 'lodge', 'hall', 'school', 'station'];
// Things that stand about in the village. w and h in tiles; all of them block the way. How they look is in src/art/southbank.js
const PROPS = [
  { t: 'bench', x: 75, y: 14, w: 2 }, { t: 'bench', x: 80, y: 16, w: 2 }, { t: 'cart', x: 82, y: 14, w: 2 }, { t: 'bed', x: 74, y: 21, w: 2 }, { t: 'bed', x: 82, y: 21, w: 2 }, { t: 'bench', x: 59, y: 18, w: 2 }, { t: 'tripod', x: 68, y: 21 }, { t: 'teacart', x: 82, y: 17, w: 2 }, { t: 'hives', x: 82, y: 45, w: 2 },
  { t: 'wash', x: 65, y: 15, w: 3 }, { t: 'bed', x: 59, y: 14, w: 2 }, { t: 'bed', x: 62, y: 14, w: 2 }, { t: 'patch', x: 66, y: 22, w: 3, h: 2 }, { t: 'well', x: 68, y: 16, w: 2 },
  { t: 'bed', x: 86, y: 14, w: 2 }, { t: 'bed', x: 89, y: 14, w: 2 }, { t: 'logs', x: 93, y: 14, w: 2 }, { t: 'logs', x: 96, y: 15, w: 2 }, { t: 'barrel', x: 64, y: 25 }, { t: 'crates', x: 57, y: 24, w: 2 },
  { t: 'boat', x: 94, y: 29, w: 3 }, { t: 'barrel', x: 91, y: 25 },
  { t: 'table', x: 61, y: 43, w: 2 }, { t: 'table', x: 65, y: 43, w: 2 }, { t: 'barrel', x: 60, y: 40 }, { t: 'barrel', x: 68, y: 40 }, { t: 'bed', x: 76, y: 40, w: 2 }, { t: 'crates', x: 84, y: 40, w: 2 },
  { t: 'pavilion', x: 62, y: 47, w: 5, h: 2 }, { t: 'bench', x: 78, y: 45, w: 2 }, { t: 'bench', x: 87, y: 45, w: 2 }, { t: 'bed', x: 69, y: 45, w: 2 }, { t: 'bed', x: 75, y: 45, w: 2 }, { t: 'bed', x: 69, y: 50, w: 2 }, { t: 'table', x: 75, y: 51, w: 2 }, { t: 'boat', x: 94, y: 52, w: 3 },
  // hedges, garden fences, market stands and the arch on the way to the bridge
  { t: 'hedge', x: 62, y: 18, w: 3 }, { t: 'hedge', x: 66, y: 18, w: 3 }, { t: 'hedge', x: 87, y: 18, w: 3 }, { t: 'hedge', x: 91, y: 18, w: 3 }, { t: 'hedge', x: 95, y: 18, w: 3 },
  { t: 'picket', x: 65, y: 21, w: 3 }, { t: 'picket', x: 65, y: 24, w: 3 }, { t: 'picket', x: 79, y: 43, w: 3 }, { t: 'picket', x: 85, y: 43, w: 3 }, { t: 'picket', x: 94, y: 43, w: 3 },
  { t: 'stand1', x: 86, y: 17, w: 2 }, { t: 'stand2', x: 90, y: 17, w: 2 }, { t: 'stand3', x: 94, y: 17, w: 2 }, { t: 'arch', x: 71, y: 29 }, { t: 'archfoot', x: 74, y: 29 },
  { t: 'bush', x: 64, y: 11 }, { t: 'bush', x: 70, y: 11 }, { t: 'bush', x: 91, y: 11 }, { t: 'bush', x: 85, y: 25 }, { t: 'bush', x: 83, y: 25 }, { t: 'bush', x: 91, y: 40 }, { t: 'bush', x: 98, y: 40 }, { t: 'bush', x: 60, y: 47 }, { t: 'bush', x: 68, y: 49 },
  // the bus station. How these look is in src/art/station.js, what they say in src/world/station.js
  { t: 'shelter', x: 113, y: 21, w: 4 }, { t: 'shelter', x: 130, y: 21, w: 4 }, { t: 'timetable', x: 119, y: 21, w: 2 }, { t: 'postclock', x: 122, y: 21 }, { t: 'bay', x: 131, y: 18 }, { t: 'bay2', x: 117, y: 18 }, { t: 'litter', x: 128, y: 21 },
  { t: 'postbox', x: 116, y: 11 }, { t: 'bikes', x: 112, y: 11, w: 3 }, { t: 'luggage', x: 126, y: 11, w: 2 }, { t: 'kiosk', x: 129, y: 11, w: 3 }, { t: 'phone', x: 133, y: 11 }, { t: 'flag', x: 110, y: 11 },
  { t: 'hedge', x: 112, y: 23, w: 3 }, { t: 'hedge', x: 115, y: 23, w: 3 }, { t: 'hedge', x: 118, y: 23, w: 3 }, { t: 'hedge', x: 126, y: 23, w: 3 }, { t: 'hedge', x: 129, y: 23, w: 3 }, { t: 'hedge', x: 132, y: 23, w: 3 },
  { t: 'bed', x: 121, y: 23, w: 2 }, { t: 'bed', x: 124, y: 23, w: 2 }, { t: 'table', x: 120, y: 26, w: 2 }, { t: 'table', x: 127, y: 26, w: 2 }, { t: 'bench', x: 114, y: 26, w: 2 }, { t: 'bush', x: 117, y: 25 }, { t: 'bush', x: 131, y: 27 }
];
const inRect = (r, x, y) => x >= r.x && y >= r.y && x < r.x + (r.w || 1) && y < r.y + (r.h || 1);

const TERRAIN = new Uint8Array(MW * MH);     // what the ground is
const BLOCKED = new Uint8Array(MW * MH);     // buildings, fences, signs
const SCENERY = [];                          // trees at the edge of the map, never felled
const FENCES = [];
const FOREST_OPEN = [];                      // forest tiles where wild things can grow: grass you can walk to
(function buildMap() {
  const set = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) TERRAIN[at(x, y)] = t; };
  set(0, 0, MW - 1, 3, WOODS); set(0, OUT_H - 3, MW - 1, OUT_H - 1, WOODS); set(0, 0, 2, OUT_H - 1, WOODS); set(VW - 3, 0, MW - 1, OUT_H - 1, WOODS);
  set(FARM_W, 0, FARM_W + 2, OUT_H - 1, WOODS); set(3, 4, 5, 9, WOODS); set(48, 4, 52, 8, WOODS); set(3, 38, 6, 40, WOODS); set(46, 37, 52, 40, WOODS);
  set(23, 9, 24, 20, ROAD); set(23, 19, 99, 20, ROAD); set(57, 12, 99, 13, ROAD); set(72, 12, 83, 21, PAVE); set(72, 21, 73, 27, ROAD); set(57, 26, 96, 27, ROAD); set(26, 20, 27, 30, ROAD); set(25, 14, 38, 14, ROAD); set(44, 18, 48, 18, ROAD); set(26, 34, 27, 35, ROAD); set(25, 9, 29, 9, ROAD);
  // ---- the forest: below the farm, through a gap in the trees ----
  set(0, FARM_H, MW - 1, FARM_H + 2, WOODS); set(FARM_W, FARM_H, MW - 1, OUT_H - 1, WOODS);
  const fp = PLACE.forestPond, cv = PLACE.cave, near = (x, y, r) => [[26.5, 46, 4], [33, 50.5, 2], [39.5, 59, 2], [43, 67.5, 3], [45, 65, 5], [fp.x, fp.y, 7]].some(([a, b, q]) => Math.abs(x - a) <= q + r && Math.abs(y - b) <= (a === 33 || a === 43 ? 1 : q) + r);
  for (let y = FARM_H + 3; y < OUT_H - 3; y++) for (let x = 3; x < FARM_W - 1; x++) if (noise2(x * .21, y * .21, 77) > .58 && !near(x, y, 1)) TERRAIN[at(x, y)] = WOODS;
  set(26, FARM_H, 27, 51, ROAD); set(26, 50, 40, 51, ROAD); set(39, 50, 40, 68, ROAD); set(39, 67, 47, 68, ROAD);
  for (let y = FARM_H + 3; y < OUT_H - 3; y++) for (let x = 3; x < FARM_W; x++) { const u = (x - fp.x) / fp.rx, v = (y - fp.y) / fp.ry; if (u * u + v * v < 1) TERRAIN[at(x, y)] = WATER; }
  for (let y = 17; y <= 27; y++) for (let x = 5; x <= 14; x++) { const u = (x - 9.3) / 4.1, v = (y - 21.8) / 3.4; if (u * u + v * v < 1) TERRAIN[at(x, y)] = WATER; }
  for (let x = 0; x < MW; x++) { const near = x >= 24 && x <= 29, b = near ? 0 : Math.round(Math.sin(x * .28) * .8 + (x > 38 ? 1 : 0)); for (let y = 31 + b; y <= 33 + b; y++) TERRAIN[at(x, y)] = WATER; }
  const block = r => { for (let y = r.y; y < r.y + (r.h || 1); y++) for (let x = r.x; x < r.x + (r.w || 1); x++) BLOCKED[at(x, y)] = 1; };
  [PLACE.house, PLACE.bin, PLACE.coop, PLACE.barn, PLACE.stall, PLACE.bridgeSign, PLACE.roadSign, PLACE.board, PLACE.fountain, PLACE.villageSign, ...PLACE.lamps, ...VILLAGE_HOUSES.map(h => PLACE[h]), PLACE.forestSign, PLACE.cave, PLACE.southSign, PLACE.stationSign, ...PLACE.stationLamps, ...PROPS].forEach(block);
  // Forest grass that cannot be reached from the path becomes woods, so nothing grows where nobody can get
  const seen = new Uint8Array(MW * MH), todo = [[26, FARM_H + 3]];
  while (todo.length) {
    const [x, y] = todo.pop(); if (x < 0 || y < FARM_H || x >= MW || y >= OUT_H) continue; const k = at(x, y);
    if (seen[k] || BLOCKED[k] || TERRAIN[k] === WOODS || TERRAIN[k] === WATER) continue; seen[k] = 1; todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  for (let y = FARM_H; y < OUT_H; y++) for (let x = 0; x < FARM_W + 3; x++) { const k = at(x, y); if (TERRAIN[k] === GRASS && !BLOCKED[k]) { if (!seen[k]) TERRAIN[k] = WOODS; else if (!near(x, y, 0) || hash2(x, y, 3) < .5) FOREST_OPEN.push(k); } }
  // ---- the south bank: a street, and the park below it with a wavy edge of trees ----
  set(72, 27, 73, 31, ROAD); set(72, 36, 73, 43, ROAD);
  for (let y = FARM_H; y < 58; y++) for (let x = 56; x < VW - 3; x++) if (y < 44 || y < 54.5 + noise2(x * .3, 3, 12) * 3 && x > 56 + noise2(y * .3, 9, 12) * 2 && x < 101 - noise2(y * .3, 5, 12) * 3) TERRAIN[at(x, y)] = GRASS;
  set(57, 41, 98, 42, ROAD); set(72, 43, 73, 45, ROAD); set(68, 46, 77, 48, PAVE); set(71, 44, 74, 50, PAVE); set(78, 46, 90, 47, ROAD);
  // ---- the station: a clearing with a wavy edge, the road over the pass, the turning circle, the forecourt and the platform ----
  for (let y = 4; y < 31; y++) for (let x = VW; x < MW - 4; x++) { const w = noise2(x * .3, y * .3, 14) * 2.4; if (x > 105 + w && x < 137 - w && y > 5 + w && y < 30.5 - w * .6) TERRAIN[at(x, y)] = GRASS; }
  set(99, 19, 112, 20, ROAD); set(112, 12, 134, 13, PAVE); set(112, 18, 134, 21, PAVE); set(123, 22, 123, 25, ROAD); set(116, 25, 129, 25, ROAD); set(105, 14, MW - 1, 17, TARMAC);
  const cc = PLACE.circle; for (let y = 11; y < 21; y++) for (let x = 103; x < 116; x++) { const u = (x + .5 - cc.x) / cc.rx, v = (y - cc.y + .5) / cc.ry; if (u * u + v * v < 1) TERRAIN[at(x, y)] = Math.abs(u) < .3 && Math.abs(v) < .34 ? GRASS : TARMAC; else if (x < 109 && y < 18 && TERRAIN[at(x, y)] === TARMAC) TERRAIN[at(x, y)] = GRASS; }
  for (let y = 14; y < 18; y++) for (let x = 140; x < MW; x++) BLOCKED[at(x, y)] = 1;      // the road goes on over the pass, but not on foot
  const lk = PLACE.lake; for (let y = 48; y < 56; y++) for (let x = 76; x < 94; x++) { const u = (x - lk.x) / lk.rx, v = (y - lk.y) / lk.ry; if (u * u + v * v < 1) TERRAIN[at(x, y)] = WATER; }
  for (const [x, y] of [[58, 46], [59, 51], [66, 52], [95, 45], [97, 47], [93, 49], [97, 50], [57, 38], [57, 16], [98, 16], [67, 6], [80, 7], [83, 9], [58, 29], [62, 29], [67, 29], [79, 29], [84, 29], [88, 29], [98, 28], [70, 39], [84, 37], [76, 38], [92, 36], [109, 15], [108, 8], [115, 7], [130, 8], [134, 9], [111, 26], [125, 28], [133, 25]]) { BLOCKED[at(x, y)] = 1; SCENERY.push({ x, y, ox: 0, oy: 0, kind: 'tree', v: (x + y) % 3 }); }
  for (const [yd, gate] of [[PLACE.yard, PLACE.gate], [PLACE.field, PLACE.fieldGate]]) for (let y = yd.y; y < yd.y + yd.h; y++) for (let x = yd.x; x < yd.x + yd.w; x++) {
    if ((x === yd.x || x === yd.x + yd.w - 1 || y === yd.y || y === yd.y + yd.h - 1) && !(x === gate.x && y === gate.y)) { BLOCKED[at(x, y)] = 1; FENCES.push({ x, y }); }
  }
  for (let y = 0; y < OUT_H; y++) for (let x = 0; x < MW; x++) if (TERRAIN[at(x, y)] === WOODS) {
    BLOCKED[at(x, y)] = 1;
    if ((x + y * 2) % 3 === 0 || hash2(x, y, 5) < .12) SCENERY.push({ x, y, ox: Math.round(hash2(x, y, 6) * 6 - 3), oy: Math.round(hash2(x, y, 7) * 6 - 3), kind: hash2(x, y, 8) < .62 ? 'pine' : 'tree', v: Math.floor(hash2(x, y, 9) * 3) });
  }
})();
const inYard = (x, y) => inRect(PLACE.yard, x, y);
const inField = (x, y) => inRect(PLACE.field, x, y);              // the cows' pasture, fenced like the hens' yard
const onBridge = (x, y) => inRect(PLACE.bridge, x, y);
const isWater = (x, y) => inMap(x, y) && TERRAIN[at(x, y)] === WATER && !(S.bridge && onBridge(x, y)) && !inRect(PLACE.dock, x, y) && !inRect(PLACE.vbridge, x, y);
const inPond = (x, y) => (x < 17 && y > 15 && y < 29) || y > FARM_H;  // the farm pond, the forest pond and the lake in the park; all other water is the river
const inForest = (x, y) => y >= FARM_H;
// Can this tile hold soil or a placed object?
const openGround = (x, y) => inMap(x, y) && x < FARM_W && y < FARM_H && TERRAIN[at(x, y)] === GRASS && !BLOCKED[at(x, y)] && !inYard(x, y) && !inField(x, y) && !homeLand(x, y);
const objAt = (x, y) => S.objs[at(x, y)];
const soilAt = (x, y) => S.soil[at(x, y)];
function solidAt(x, y) {
  if (inMap(x, y) && y >= OUT_H) return roomSolid(x, y);
  if (!inMap(x, y) || BLOCKED[at(x, y)] || isWater(x, y) || homeWall(x, y)) return true;
  const o = objAt(x, y); if (!o) return false;
  return o.t === 'tree' || o.t === 'rock' || !!(MACHINES[o.t] && MACHINES[o.t].solid);
}
