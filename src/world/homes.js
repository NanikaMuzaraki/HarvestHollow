// A house for every farmer on a shared farm, up to four. f.home on a farmer says which one is theirs: 0 is the old farmhouse, the others stand in the
// corners of the farm and are only there once somebody lives in them. What Finn has built on each: S.house for the farmhouse, S.cabins for the other three.
const HOMES = ['house', 'house1', 'house2', 'house3'];
// x, y, w, h like PLACE. via: the way from the door to the road, for whoever lives there and works in the village. spots: where they stand in the morning. tint: roof, bed and rugs
const HOME_AT = [
  { ...PLACE.house, tint: 'red', via: [[23, 19]], spots: [[27, 9], [28, 14], [31, 14], [34, 14]] },
  { x: 45, y: 9, w: 6, h: 4, tint: 'steel', via: [[49, 13], [49, 19]], spots: [[48, 13], [50, 13], [46, 13], [51, 13]] },
  { x: 44, y: 23, w: 6, h: 4, tint: 'green', via: [[50, 27], [50, 19]], spots: [[47, 27], [49, 27], [45, 27], [44, 27]] },
  { x: 5, y: 13, w: 6, h: 4, tint: 'purple', via: [[16, 17], [16, 19]], spots: [[8, 17], [10, 17], [6, 17], [5, 17]] }
];
const homeFront = i => [HOME_AT[i].x + 2, HOME_AT[i].y + HOME_AT[i].h];                 // the tile in front of the door
const homeOf = f => (f && f.home) || 0, homeName = f => HOMES[homeOf(f)];
const atHome = (i, s = S) => s && s.farmers ? Object.values(s.farmers).filter(f => homeOf(f) === i) : [];      // who lives there
const homeStands = i => !i || atHome(i).length > 0;
const homeLv = i => clamp((i ? S.cabins && S.cabins[i - 1] : S.house) || 0, 0, 2);
const myLv = (f = P) => homeLv(homeOf(f));
const homeTitle = i => { const l = atHome(i); return i ? l.length ? l.map(f => f.name + '\'s').join(' and ') + ' house' : 'An empty house' : l.length && atHome(0).length < Object.keys(S.farmers).length ? l.map(f => f.name + '\'s').join(' and ') + ' farmhouse' : 'The farmhouse'; };
const onPlot = (i, x, y) => { const h = HOME_AT[i], [a, b] = homeFront(i); return inRect(h, x, y) || (x === a && y === b); };      // the house and the step in front of it
const homeWall = (x, y) => { for (let i = 1; i < 4; i++) if (inRect(HOME_AT[i], x, y) && homeStands(i)) return true; return false; };
const homeLand = (x, y) => { for (let i = 1; i < 4; i++) if (onPlot(i, x, y) && homeStands(i)) return true; return false; };
const homeDoor = (x, y) => HOME_AT.findIndex((h, i) => x === h.x + 2 && y === h.y + h.h - 1 && homeStands(i));
// Makes room for a house: weeds, rocks and trees go, machines and planted beds move to the nearest free tile with everything in them
function clearPlot(s, i) {
  if (!i) return; const h = HOME_AT[i], plot = (x, y) => [1, 2, 3].some(j => onPlot(j, x, y));
  const free = (x, y) => openGround(x, y) && !plot(x, y) && !s.objs[at(x, y)] && !s.soil[at(x, y)];
  for (let y = h.y; y <= h.y + h.h; y++) for (let x = h.x - 1; x <= h.x + h.w; x++) {
    const k = at(x, y), o = s.objs[k], soil = s.soil[k], on = onPlot(i, x, y); if (o && !MACHINES[o.t]) delete s.objs[k]; if (!on) continue;
    const thing = o && MACHINES[o.t] ? o : null, bed = soil && soil.crop ? soil : null; delete s.objs[k]; delete s.soil[k]; if (!thing && !bed) continue;
    search: for (let r = 1; r < 40; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && free(x + dx, y + dy)) { const q = at(x + dx, y + dy); if (thing) s.objs[q] = thing; else s.soil[q] = bed; break search; }
  }
}
// Gives a new farmer a house: a free one if there is one. After that they move in with somebody who is not playing now. Returns which
function settle(f, s = S, here = []) {
  const count = i => Object.values(s.farmers).filter(q => q !== f && homeOf(q) === i).length, busy = i => Object.entries(s.farmers).some(([id, q]) => q !== f && homeOf(q) === i && here.includes(id));
  let i = [1, 2, 3].find(j => !count(j)); const fresh = !!i; if (!i) i = [1, 2, 3].filter(j => !busy(j)).sort((a, b) => count(a) - count(b))[0] || 1;
  f.home = i; if (fresh) { s.cabins[i - 1] = 0; clearPlot(s, i); } const [x, y] = homeFront(i); Object.assign(f, { x: x * TILE + 8, y: y * TILE + 10, dir: 'down' }); return i;
}
// Whoever stood where a house has just gone up is put in front of its door
function outOfWalls() { if (roomHere() || Mine.floor) return; const x = Math.floor(P.x / TILE), y = Math.floor((P.y - 3) / TILE); for (let i = 1; i < 4; i++) if (inRect(HOME_AT[i], x, y) && homeStands(i)) { const [a, b] = homeFront(i); Object.assign(P, { x: a * TILE + 8, y: b * TILE + 10, dir: 'down' }); } }
