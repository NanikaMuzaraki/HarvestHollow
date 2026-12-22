// The farm, east of it along the road Hollow Village, and south of it the forest with the mine entrance: a fixed, hand-placed layout.
// Things that change (trees, rocks, soil, machines, forage) live in the save instead. Only the farm (x < FARM_W, y < FARM_H) can be worked.
// Before saves had the village, the map was OLD_MW wide (see readSave). The forest only added rows at the bottom, so tile keys stayed the same.
const MW = 104, MH = 74, FARM_W = 53, FARM_H = 41, OLD_MW = 56;
const GRASS = 0, ROAD = 1, WATER = 2, WOODS = 3, PAVE = 4;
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
  lamps: [{ x: 71, y: 16 }, { x: 84, y: 16 }, { x: 71, y: 23 }, { x: 84, y: 22 }],
  // The forest. cave: the mine entrance, entered from the tile in front (door)
  forestSign: { x: 28, y: 44 }, cave: { x: 43, y: 64, w: 5, h: 3, door: [45, 67] }, forestPond: { x: 11, y: 59, rx: 4.3, ry: 3 }
};
const VILLAGE_HOUSES = ['hazel', 'clinic', 'flowers', 'lumber', 'forge', 'tackle'];
const inRect = (r, x, y) => x >= r.x && y >= r.y && x < r.x + (r.w || 1) && y < r.y + (r.h || 1);

const TERRAIN = new Uint8Array(MW * MH);     // what the ground is
const BLOCKED = new Uint8Array(MW * MH);     // buildings, fences, signs
const SCENERY = [];                          // trees at the edge of the map, never felled
const FENCES = [];
const FOREST_OPEN = [];                      // forest tiles where wild things can grow: grass you can walk to
(function buildMap() {
  const set = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) TERRAIN[at(x, y)] = t; };
  set(0, 0, MW - 1, 3, WOODS); set(0, MH - 3, MW - 1, MH - 1, WOODS); set(0, 0, 2, MH - 1, WOODS); set(MW - 3, 0, MW - 1, MH - 1, WOODS);
  set(FARM_W, 0, FARM_W + 2, MH - 1, WOODS); set(3, 4, 5, 9, WOODS); set(48, 4, 52, 8, WOODS); set(3, 38, 6, 40, WOODS); set(46, 37, 52, 40, WOODS);
  set(23, 9, 24, 20, ROAD); set(23, 19, 99, 20, ROAD); set(57, 12, 99, 13, ROAD); set(72, 12, 83, 21, PAVE); set(72, 21, 73, 27, ROAD); set(57, 26, 96, 27, ROAD); set(26, 20, 27, 30, ROAD); set(25, 14, 38, 14, ROAD); set(44, 18, 48, 18, ROAD); set(26, 34, 27, 35, ROAD); set(25, 9, 29, 9, ROAD);
  // ---- the forest: below the farm, through a gap in the trees ----
  set(0, FARM_H, MW - 1, FARM_H + 2, WOODS); set(FARM_W, FARM_H, MW - 1, MH - 1, WOODS);
  const fp = PLACE.forestPond, cv = PLACE.cave, near = (x, y, r) => [[26.5, 46, 4], [33, 50.5, 2], [39.5, 59, 2], [43, 67.5, 3], [45, 65, 5], [fp.x, fp.y, 7]].some(([a, b, q]) => Math.abs(x - a) <= q + r && Math.abs(y - b) <= (a === 33 || a === 43 ? 1 : q) + r);
  for (let y = FARM_H + 3; y < MH - 3; y++) for (let x = 3; x < FARM_W - 1; x++) if (noise2(x * .21, y * .21, 77) > .58 && !near(x, y, 1)) TERRAIN[at(x, y)] = WOODS;
  set(26, FARM_H, 27, 51, ROAD); set(26, 50, 40, 51, ROAD); set(39, 50, 40, 68, ROAD); set(39, 67, 47, 68, ROAD);
  for (let y = FARM_H + 3; y < MH - 3; y++) for (let x = 3; x < FARM_W; x++) { const u = (x - fp.x) / fp.rx, v = (y - fp.y) / fp.ry; if (u * u + v * v < 1) TERRAIN[at(x, y)] = WATER; }
  for (let y = 17; y <= 27; y++) for (let x = 5; x <= 14; x++) { const u = (x - 9.3) / 4.1, v = (y - 21.8) / 3.4; if (u * u + v * v < 1) TERRAIN[at(x, y)] = WATER; }
  for (let x = 0; x < MW; x++) { const near = x >= 24 && x <= 29, b = near ? 0 : Math.round(Math.sin(x * .28) * .8 + (x > 38 ? 1 : 0)); for (let y = 31 + b; y <= 33 + b; y++) TERRAIN[at(x, y)] = WATER; }
  const block = r => { for (let y = r.y; y < r.y + (r.h || 1); y++) for (let x = r.x; x < r.x + (r.w || 1); x++) BLOCKED[at(x, y)] = 1; };
  [PLACE.house, PLACE.bin, PLACE.coop, PLACE.barn, PLACE.stall, PLACE.bridgeSign, PLACE.roadSign, PLACE.board, PLACE.fountain, PLACE.villageSign, ...PLACE.lamps, ...VILLAGE_HOUSES.map(h => PLACE[h]), PLACE.forestSign, PLACE.cave].forEach(block);
  // Forest grass that cannot be reached from the path becomes woods, so nothing grows where nobody can get
  const seen = new Uint8Array(MW * MH), todo = [[26, FARM_H + 3]];
  while (todo.length) {
    const [x, y] = todo.pop(); if (x < 0 || y < FARM_H || x >= MW || y >= MH) continue; const k = at(x, y);
    if (seen[k] || BLOCKED[k] || TERRAIN[k] === WOODS || TERRAIN[k] === WATER) continue; seen[k] = 1; todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  for (let y = FARM_H; y < MH; y++) for (let x = 0; x < MW; x++) { const k = at(x, y); if (TERRAIN[k] === GRASS && !BLOCKED[k]) { if (!seen[k]) TERRAIN[k] = WOODS; else if (!near(x, y, 0) || hash2(x, y, 3) < .5) FOREST_OPEN.push(k); } }
  for (const [yd, gate] of [[PLACE.yard, PLACE.gate], [PLACE.field, PLACE.fieldGate]]) for (let y = yd.y; y < yd.y + yd.h; y++) for (let x = yd.x; x < yd.x + yd.w; x++) {
    if ((x === yd.x || x === yd.x + yd.w - 1 || y === yd.y || y === yd.y + yd.h - 1) && !(x === gate.x && y === gate.y)) { BLOCKED[at(x, y)] = 1; FENCES.push({ x, y }); }
  }
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (TERRAIN[at(x, y)] === WOODS) {
    BLOCKED[at(x, y)] = 1;
    if ((x + y * 2) % 3 === 0 || hash2(x, y, 5) < .12) SCENERY.push({ x, y, ox: Math.round(hash2(x, y, 6) * 6 - 3), oy: Math.round(hash2(x, y, 7) * 6 - 3), kind: hash2(x, y, 8) < .62 ? 'pine' : 'tree', v: Math.floor(hash2(x, y, 9) * 3) });
  }
})();
const inYard = (x, y) => inRect(PLACE.yard, x, y);
const inField = (x, y) => inRect(PLACE.field, x, y);              // the cows' pasture, fenced like the hens' yard
const onBridge = (x, y) => inRect(PLACE.bridge, x, y);
const isWater = (x, y) => inMap(x, y) && TERRAIN[at(x, y)] === WATER && !(S.bridge && onBridge(x, y)) && !inRect(PLACE.dock, x, y);
const inPond = (x, y) => x < 17 && ((y > 15 && y < 29) || y > FARM_H);  // the farm pond and the forest pond; all other water is the river
const inForest = (x, y) => y >= FARM_H;
// Can this tile hold soil or a placed object?
const openGround = (x, y) => inMap(x, y) && x < FARM_W && y < FARM_H && TERRAIN[at(x, y)] === GRASS && !BLOCKED[at(x, y)] && !inYard(x, y) && !inField(x, y);
const objAt = (x, y) => S.objs[at(x, y)];
const soilAt = (x, y) => S.soil[at(x, y)];
function solidAt(x, y) {
  if (!inMap(x, y) || BLOCKED[at(x, y)] || isWater(x, y)) return true;
  const o = objAt(x, y); if (!o) return false;
  return o.t === 'tree' || o.t === 'rock' || !!(MACHINES[o.t] && MACHINES[o.t].solid);
}
