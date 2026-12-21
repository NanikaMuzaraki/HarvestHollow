// Machines run on game time in steps of ten minutes, never per frame.
const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function newObj(t) { return MACHINES[t].slots ? { t, items: new Array(MACHINES[t].slots).fill(null) } : MACHINES[t].minutes ? { t, in: null, left: 0, out: null, on: 1, auto: 1 } : { t }; }
function chestsBeside(k) { const x = k % MW, y = Math.floor(k / MW); return SIDES.map(([dx, dy]) => inMap(x + dx, y + dy) && objAt(x + dx, y + dy)).filter(o => o && o.t === 'chest'); }
const accepts = (m, id) => MACHINES[m.t].make(id);
function startMachine(m, id) { m.in = { id }; m.left = MACHINES[m.t].minutes; }

function stepMachine(k) {
  const m = S.objs[k], def = MACHINES[m.t]; if (!def || !def.minutes) return;
  if (m.in) { m.left -= 10; if (m.left <= 0) { m.out = { id: def.make(m.in.id), n: 1, q: 0 }; m.in = null; m.left = 0; S.stats.made++; if (m.linked) S.stats.autoMade++; m.linked = 0; Hook.sfx('ding'); } }
  if (!m.auto) return;
  const chests = chestsBeside(k);
  if (m.out) for (const c of chests) if (!addTo(c.items, m.out.id, m.out.n, m.out.q)) { m.out = null; break; }
  if (m.on && !m.in && !m.out) {
    let best = null;                                            // the plainest crop goes first, so good ones are kept as long as possible
    for (const c of chests) c.items.forEach((s, i) => { if (s && accepts(m, s.id) && (!best || (s.q || 0) < (best.s.q || 0))) best = { c, s, i }; });
    if (best) { startMachine(m, best.s.id); m.linked = 1; takeSlot(best.c.items, best.i); }
  }
}
function stepMachines() { for (const k in S.objs) stepMachine(+k); }
function machineState(k) {
  const m = S.objs[k];
  if (m.in) return 'working';
  if (m.out) return m.auto && chestsBeside(k).length ? 'blocked' : 'ready';
  return m.on ? 'waiting' : 'off';
}
const STATE_TEXT = { working: 'Working', ready: 'Ready to collect', blocked: 'Chest is full', waiting: 'Needs crops', off: 'Switched off' };
function loadMachine(k, i) {
  const m = S.objs[k], s = P.inv[i]; if (!s || m.in || m.out || !accepts(m, s.id)) return false;
  startMachine(m, s.id); m.linked = 0; takeSlot(P.inv, i); Hook.sfx('plop'); return true;
}
function emptyMachine(k) { const m = S.objs[k]; if (m.out && give(m.out.id, m.out.n, m.out.q)) { m.out = null; Hook.sfx('harvest'); return true; } return false; }

function canPlace(x, y) {
  if (!openGround(x, y) || objAt(x, y)) return false;
  const s = soilAt(x, y); return !(s && s.crop);
}
function placeObj(id, x, y) {
  if (!canPlace(x, y)) return false;
  delete S.soil[at(x, y)]; S.objs[at(x, y)] = newObj(id);
  if (id === 'sprinkler') S.stats.sprinklers++;
  Hook.sfx('place'); return true;
}
function pickUpObj(x, y) {
  const o = objAt(x, y); if (!o || !MACHINES[o.t]) return false;
  if (o.items && o.items.some(Boolean)) { Hook.toast('Empty the chest first'); return false; }
  const back = [{ id: o.t, n: 1, q: 0 }]; if (o.out) back.push(o.out); if (o.in) back.push({ id: o.in.id, n: 1, q: 0 });
  if (P.inv.filter(s => !s).length < back.length) { Hook.toast('Your bag is full'); return false; }
  delete S.objs[at(x, y)]; back.forEach(b => give(b.id, b.n, b.q)); Hook.sfx('place'); return true;
}
