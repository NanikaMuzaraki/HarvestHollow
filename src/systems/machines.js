// Machines run on game time in steps of ten minutes, never per frame.
const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];             // also the four belt directions: 0 up, 1 right, 2 down, 3 left
const DIR_OF = { up: 0, right: 1, down: 2, left: 3 };
function newObj(t, dir = 'down') {
  const d = MACHINES[t];
  if (t === 'belt') return { t, d: DIR_OF[dir] ?? 2, item: null };
  if (d.minutes) return { t, in: null, left: 0, out: null, on: 1, auto: 1 };
  const o = { t }; if (d.slots) o.items = new Array(d.slots).fill(null); if (t === 'planter') o.seed = ''; return o;
}
const keyXY = k => [k % MW, Math.floor(k / MW)];
// Connected storage: the chests touching this tile, and every chest touching those, as one store
function chestsBeside(k) {
  const [x, y] = keyXY(k), seen = new Set(), out = [], todo = SIDES.map(([dx, dy]) => [x + dx, y + dy]);
  while (todo.length) {
    const [a, b] = todo.pop(); if (!inMap(a, b)) continue; const q = at(a, b), o = S.objs[q];
    if (seen.has(q) || !o || o.t !== 'chest') continue; seen.add(q); out.push(o); for (const [dx, dy] of SIDES) todo.push([a + dx, b + dy]);
  }
  return out;
}
const accepts = (m, id) => MACHINES[m.t].make(id);
// Engineering experience. Levels open new recipes and make machines a little faster
function addEng(n) {
  const before = engLevel(); S.eng = (S.eng || 0) + n; const l = engLevel();
  if (l > before) Hook.toast(`Engineering level ${l}${ENG_PERKS[l] ? `: ${ENG_PERKS[l].toLowerCase()}` : ''}`, 'good');
}
const machineMinutes = m => Math.max(10, Math.round(MACHINES[m.t].minutes * (m.lv ? .6 : 1) * (1 - engLevel() * .03) / 10) * 10);
function startMachine(m, id) { m.in = { id }; m.left = m.total = machineMinutes(m); }

// ---- power ----
const within = (a, b, reach) => { const [ax, ay] = keyXY(+a), [bx, by] = keyXY(+b); return reach.some(([dx, dy]) => ax + dx === bx && ay + dy === by); };
function sourceOn(k) {
  const d = MACHINES[S.objs[k].t], [x, y] = keyXY(+k);
  if (d.wet) return ring(1).some(([dx, dy]) => isWater(x + dx, y + dy));
  if (d.sunny) return S.weather === 'sun' && S.min >= 360 && S.min < 1080;
  return true;
}
// Which machines that need power have it. Each source runs a few machines in its reach, nearest key first
function powerMap() {
  const src = [], use = [], extra = engLevel() >= 8 ? 1 : 0;
  for (const k in S.objs) { const d = MACHINES[S.objs[k].t]; if (!d) continue; if (d.power && sourceOn(k)) src.push({ k, left: d.power + extra, reach: d.reach() }); if (d.needs === 'power') use.push(k); }
  const on = new Set();
  for (const k of use) for (const s of src) if (s.left > 0 && within(s.k, k, s.reach)) { s.left--; on.add(+k); break; }
  return on;
}
const powerUse = k => { const d = MACHINES[S.objs[k].t], on = powerMap(); return Object.keys(S.objs).filter(q => MACHINES[S.objs[q].t].needs === 'power' && on.has(+q) && within(k, q, d.reach())).length; };

// ---- processing machines ----
function stepMachine(k, on) {
  const m = S.objs[k], def = MACHINES[m.t]; if (!def) return;
  if (m.t === 'harvester') return on.has(k) && stepHarvester(k, m);
  if (m.t === 'planter') return on.has(k) && stepPlanter(k, m);
  if (!def.minutes) return;
  if (m.in) { m.left -= 10; if (m.left <= 0) { m.out = { id: def.make(m.in.id), n: 1, q: 0 }; if (/_bar$/.test(m.out.id)) S.stats.bars = (S.stats.bars || 0) + 1; m.in = null; m.left = 0; S.stats.made++; if (m.linked) S.stats.autoMade++; m.linked = 0; addEng(2); Hook.sfx('ding'); } }
  if (!m.auto) return;
  const chests = chestsBeside(k);
  if (m.out) for (const c of chests) if (!addTo(c.items, m.out.id, m.out.n, m.out.q)) { m.out = null; break; }
  if (m.on && !m.in && !m.out) {
    let best = null;                                            // the plainest crop goes first, so good ones are kept as long as possible
    for (const c of chests) c.items.forEach((s, i) => { if (s && accepts(m, s.id) && (!best || (s.q || 0) < (best.s.q || 0))) best = { c, s, i }; });
    if (best) { startMachine(m, best.s.id); m.linked = 1; takeSlot(best.c.items, best.i); }
  }
}
// Into the first of these boxes with room for all of it
function putIn(boxes, id, n, q) { for (const b of boxes) if (roomFor(b, id, q) >= n) { addTo(b, id, n, q); return true; } return false; }
function reachOf(k, m) { const [x, y] = keyXY(k); return MACHINES[m.t].reach(m.lv || 0).map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => inMap(a, b)); }
function stepHarvester(k, m) {
  for (const [x, y] of reachOf(k, m)) {
    const s = soilAt(x, y); if (!s || !ripe(s.crop)) continue;
    const id = s.crop.id, boxes = [...chestsBeside(k).map(c => c.items), m.items], n = harvestInto(x, y, (i, n, q) => putIn(boxes, i, n, q));
    if (n) { S.stats.robotPicked += n; addEng(1); Hook.fx('pop', x, y, { id }); }
    m.full = n ? 0 : 1; return;
  }
  m.full = 0;
}
const seedOK = (m, id) => ITEMS[id] && ITEMS[id].kind === 'seed' && CROPS[ITEMS[id].crop].season === seasonOf() && (!m.seed || m.seed === id);
function stepPlanter(k, m) {
  const boxes = [m.items, ...chestsBeside(k).map(c => c.items)];
  const from = boxes.find(b => b.some(s => s && seedOK(m, s.id))); m.empty = from ? 0 : 1; if (!from) return;
  for (const [x, y] of reachOf(k, m)) {
    let s = soilAt(x, y);
    if (!s && m.lv && openGround(x, y) && !objAt(x, y)) { s = S.soil[at(x, y)] = { wet: S.weather === 'rain' ? 1 : 0, crop: null }; S.stats.tilled++; }
    if (!s || s.crop || objAt(x, y)) continue;
    const i = from.findIndex(q => q && seedOK(m, q.id)); s.crop = { id: ITEMS[from[i].id].crop, age: 0 }; takeSlot(from, i);
    S.stats.planted++; S.stats.robotSown++; addEng(1); return;
  }
}

// ---- conveyor belts ----
const frontOf = (k, o) => { const [x, y] = keyXY(k), [dx, dy] = SIDES[o.d]; return [x + dx, y + dy]; };
// Gives one thing to what stands on this tile. True if it was taken
function deliver(it, x, y) {
  if (!inMap(x, y)) return false;
  if (inRect(PLACE.bin, x, y)) return !!ITEMS[it.id].sell && !addTo(S.bin, it.id, 1, it.q);
  const o = objAt(x, y), d = o && MACHINES[o.t]; if (!d) return false;
  if (o.t === 'chest') return !addTo(o.items, it.id, 1, it.q);
  if (o.t === 'planter') return ITEMS[it.id].kind === 'seed' && !addTo(o.items, it.id, 1, it.q);
  if (d.minutes && o.on && !o.in && !o.out && accepts(o, it.id)) { startMachine(o, it.id); o.linked = 1; return true; }
  return false;
}
// Takes one thing from what stands behind a belt: a chest, a finished machine, or a harvester's store
function pull(x, y) {
  const o = inMap(x, y) && objAt(x, y); if (!o) return null;
  const box = o.t === 'chest' || o.t === 'harvester' ? o.items : null;
  if (box) { const i = box.findIndex(Boolean); if (i < 0) return null; const s = box[i], it = { id: s.id, q: s.q || 0 }; takeSlot(box, i); return it; }
  if (MACHINES[o.t] && MACHINES[o.t].minutes && o.out) { const it = { id: o.out.id, q: o.out.q || 0 }; if (--o.out.n <= 0) o.out = null; return it; }
  return null;
}
function stepBelts() {
  const belts = Object.keys(S.objs).filter(k => S.objs[k].t === 'belt').map(Number), moved = new Set();
  for (const k of belts) if (S.objs[k].item) S.objs[k].item.from = null;
  for (let pass = 0, change = true; change && pass <= belts.length; pass++) {
    change = false;
    for (const k of belts) {
      const o = S.objs[k]; if (!o.item || moved.has(k)) continue;
      const [x, y] = frontOf(k, o), n = inMap(x, y) && objAt(x, y), [ox, oy] = keyXY(k);
      if (n && n.t === 'belt') { if (!n.item) { n.item = { id: o.item.id, q: o.item.q, from: [ox - x, oy - y] }; o.item = null; moved.add(at(x, y)); change = true; } }
      else if (deliver(o.item, x, y)) { o.item = null; S.stats.belted++; change = true; }
    }
  }
  for (const k of belts) {
    const o = S.objs[k]; if (o.item) continue; const [x, y] = keyXY(k), [dx, dy] = SIDES[o.d], it = pull(x - dx, y - dy);
    if (it) o.item = { ...it, from: [-dx, -dy] };
  }
}
function stepMachines() { const on = powerMap(); stepBelts(); for (const k in S.objs) stepMachine(+k, on); }

function machineState(k, on = null) {
  const m = S.objs[k], d = MACHINES[m.t];
  if (d.needs === 'power' && !(on || powerMap()).has(+k)) return 'nopower';
  if (m.t === 'harvester') return m.full ? 'blocked' : 'working';
  if (m.t === 'planter') return m.empty ? 'waiting' : 'working';
  if (d.power) return sourceOn(k) ? 'working' : 'off';
  if (!d.minutes) return 'working';
  if (m.in) return 'working';
  if (m.out) return m.auto && chestsBeside(k).length ? 'blocked' : 'ready';
  return m.on ? 'waiting' : 'off';
}
const STATE_TEXT = { working: 'Working', ready: 'Ready to collect', blocked: 'Full', waiting: 'Waiting', off: 'Off', nopower: 'No power' };
function loadMachine(k, i) {
  const m = S.objs[k], s = P.inv[i]; if (!s || m.in || m.out || !accepts(m, s.id)) return false;
  startMachine(m, s.id); m.linked = 0; takeSlot(P.inv, i); Hook.sfx('plop'); return true;
}
function emptyMachine(k) { const m = S.objs[k]; if (m.out && give(m.out.id, m.out.n, m.out.q)) { m.out = null; Hook.sfx('harvest'); return true; } return false; }
function improveMachine(k) {
  const m = S.objs[k], u = m && MACHINES[m.t] && MACHINES[m.t].lv; if (!u || m.lv || !pay(u.cost)) return false;
  m.lv = 1; addEng(4); Hook.sfx('build'); return true;
}

function canPlace(x, y, id) {
  if (!openGround(x, y) || objAt(x, y)) return false;
  if (id && MACHINES[id] && MACHINES[id].wet && !ring(1).some(([dx, dy]) => isWater(x + dx, y + dy))) return false;
  const s = soilAt(x, y); return !(s && s.crop);
}
function placeObj(id, x, y, dir) {
  if (!canPlace(x, y, id)) { if (MACHINES[id] && MACHINES[id].wet) Hook.toast('A waterwheel has to stand right beside water'); return false; }
  delete S.soil[at(x, y)]; S.objs[at(x, y)] = newObj(id, dir);
  if (/^sprinkler/.test(id) || id === 'tower') S.stats.sprinklers++;
  Hook.sfx('place'); return true;
}
function pickUpObj(x, y) {
  const o = objAt(x, y); if (!o || !MACHINES[o.t]) return false;
  if (o.items && o.items.some(Boolean)) { Hook.toast(o.t === 'chest' ? 'Empty the chest first' : `Empty the ${MACHINES[o.t].name.toLowerCase()} first`); return false; }
  const back = [{ id: o.t, n: 1, q: 0 }]; if (o.out) back.push(o.out); if (o.in) back.push({ id: o.in.id, n: 1, q: 0 }); if (o.item) back.push({ id: o.item.id, n: 1, q: o.item.q || 0 });
  if (P.inv.filter(s => !s).length < back.length) { Hook.toast('Your bag is full'); return false; }
  delete S.objs[at(x, y)]; back.forEach(b => give(b.id, b.n, b.q)); Hook.sfx('place'); return true;
}
