// The mine's rules, run by the leader like every other rule. A floor's layout comes from the farm's seed, the day and the floor number alone,
// so every player builds the same floor without sending it. Rocks broken today are shared (S.dug); monsters live on each player's own screen.
const MINE_W = 30, MINE_H = 22;
const mineCache = new Map();
function mineFloor(floor) {
  const key = S.seed + ':' + S.day + ':' + floor; if (mineCache.has(key)) return mineCache.get(key); if (mineCache.size > 16) mineCache.clear();
  const r = mulberry((S.seed ^ Math.imul(S.day, 7919) ^ Math.imul(floor, 104729)) >>> 0), W = MINE_W, H = MINE_H, open = new Uint8Array(W * H);
  const rest = floor % 10 === 0, tier = mineTier(floor), T = MINE_TIERS[tier], goal = W * H * (rest ? .3 : .44); let n = 0;
  const dig = (x, y) => { if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return; const k = y * W + x; if (!open[k]) { open[k] = 1; n++; } };
  for (let w = 0; w < 6 && n < goal; w++) {                  // a few wanderers dig out the cave from the middle, so it is all one piece
    let x = W >> 1, y = H >> 1;
    for (let i = 0; i < 3000 && n < goal; i++) { dig(x, y); dig(x + 1, y); dig(x, y + 1); const d = Math.floor(r() * 4); x = clamp(x + [1, -1, 0, 0][d], 2, W - 3); y = clamp(y + [0, 0, 1, -1][d], 2, H - 3); }
  }
  const cells = []; for (let k = 0; k < W * H; k++) if (open[k] && open[k + W]) cells.push(k);
  const start = cells[Math.floor(r() * cells.length)], sx = start % W, sy = Math.floor(start / W), far = (k, d) => Math.abs(k % W - sx) > d || Math.abs(Math.floor(k / W) - sy) > d;
  const rocks = new Map(), free = [];
  for (let k = 0; k < W * H; k++) {
    if (!open[k] || k === start || k === start + W || !far(k, 1)) continue;
    if (!rest && r() < .32) { const q = r(); rocks.set(k, q < .025 ? 'gem' : q < .16 ? T.ore : T.also && q < .22 ? T.also : 'stone'); } else free.push(k);
  }
  const pickFree = d => { const c = free.filter(k => far(k, d) && open[k + W]); return c.length ? c[Math.floor(r() * c.length)] : free[Math.floor(r() * free.length)]; };
  const ladders = new Set(); let ladder = -1, chest = -1;
  if (rest) { chest = pickFree(4); free.splice(free.indexOf(chest), 1); }
  if (floor < MINE_BOTTOM) {
    const list = [...rocks.keys()].filter(k => far(k, 4));
    if (list.length >= 6) while (ladders.size < 2) ladders.add(list[Math.floor(r() * list.length)]); else { ladder = pickFree(5); free.splice(free.indexOf(ladder), 1); }
  }
  const mons = [];
  if (!rest) {
    const kinds = Object.keys(MONSTERS).filter(m => floor >= MONSTERS[m].from), count = Math.min(10, 3 + Math.floor(floor / 5)), spots = free.filter(k => far(k, 5));
    for (let i = 0; i < count && spots.length; i++) { const k = spots.splice(Math.floor(r() * spots.length), 1)[0]; mons.push({ kind: kinds[Math.floor(r() * kinds.length)], x: k % W, y: Math.floor(k / W) }); }
  }
  const f = { floor, tier, rest, W, H, open, rocks, ladders, ladder, chest, start, mons };
  mineCache.set(key, f); return f;
}
const dugOn = floor => (S.dug && S.dug[floor]) || [];
const rockLeft = (f, k) => f.rocks.has(k) && !dugOn(f.floor).includes(k);
const ladderOpen = f => f.ladder >= 0 ? f.ladder : [...f.ladders].find(k => dugOn(f.floor).includes(k)) ?? -1;
const mineLevel = (f = P) => Math.min(10, Math.floor(Math.sqrt((f.mined || 0) / 10)));
const monHp = (kind, floor) => Math.round(MONSTERS[kind].hp * (1 + floor / 20));
const monDmg = (kind, floor) => Math.round(MONSTERS[kind].dmg * (1 + floor / 30));

// Going down. Floor 1, any fifth floor already reached, or one below the deepest
function enterMine(floor) {
  if (!Number.isInteger(floor) || floor < 1 || floor > MINE_BOTTOM || floor > (S.deep || 0) + 1) return false;
  if (floor > (S.deep || 0)) S.deep = floor;
  if (!P.armed) { P.armed = 1; if (!WEAPON_IDS.some(w => countOf(w)) && give('sword')) Hook.toast('A wooden sword leans by the entrance, with a note: "Take it. You will need it. Rowan"', 'good'); }
  checkGoals(); return true;
}
const WEAPON_IDS = Object.keys(WEAPONS);
// A pickaxe swing at a mine rock. Every swing tires you; the last one breaks it
function mineHit(floor, k, broke) {
  if (!countOf('pickaxe') || P.energy <= 0) return false; spend('pickaxe');
  if (!broke) return true;
  const f = mineFloor(floor); if (!rockLeft(f, k)) return false;
  const type = f.rocks.get(k), d = MINE_ROCKS[type], id = type === 'gem' ? MINE_TIERS[f.tier].gem : d.drop, extra = id !== 'stone' && type !== 'gem' && Math.random() < .35 + mineLevel() * .04;
  if (!give(id, 1 + (extra ? 1 : 0))) return false;
  (S.dug[floor] = S.dug[floor] || []).push(k); P.mined = (P.mined || 0) + 1; S.stats.rocks = (S.stats.rocks || 0) + 1;
  if (type !== 'stone' && type !== 'gem') S.stats.ore = (S.stats.ore || 0) + 1 + (extra ? 1 : 0);
  checkGoals(); return true;
}
// A monster is beaten on someone's screen. What it leaves is decided here
function monsterLoot(kind, floor) {
  const m = MONSTERS[kind]; if (!m || !Number.isInteger(floor) || floor < m.from || floor > MINE_BOTTOM) return false;
  P.slain = (P.slain || 0) + 1; S.stats.slain = (S.stats.slain || 0) + 1;
  if (Math.random() < m.chance) give(m.drop, 1);
  checkGoals(); return true;
}
function openMineChest(floor) {
  const c = MINE_CHESTS[floor]; if (!c || S.chests[floor] || floor > (S.deep || 0)) return false;
  const all = Object.entries(c.items); if (!all.every(([id, n]) => roomFor(P.inv, id) >= n) || P.inv.filter(s => !s).length < all.length) { Hook.toast('Make room in your bag first'); return false; }
  for (const [id, n] of all) give(id, n); if (c.coins) S.coins += c.coins; S.chests[floor] = 1;
  Hook.toast(`In the chest: ${all.map(([id, n]) => `${n > 1 ? n + ' ' : ''}${ITEMS[id].name.toLowerCase()}`).join(', ')}${c.coins ? `, and ${fmt(c.coins)} coins` : ''}`, 'good'); checkGoals(); return true;
}
// Knocked out: you come to by the entrance, aching
function faint() { P.energy = Math.floor(P.energy / 2); Hook.toast('You were knocked out. You come to by the mine entrance, aching.', 'bad'); return true; }

// ---- the forest: wild things grow overnight on the open forest grass ----
function spawnForage(r = Math.random) {
  for (const k in S.objs) if (S.objs[k].t === 'forage') delete S.objs[k];
  const kinds = FORAGE[seasonOf()], n = 10 + Math.floor(r() * 6);
  for (let i = 0, tries = 0; i < n && tries < 200; tries++) { const k = FOREST_OPEN[Math.floor(r() * FOREST_OPEN.length)]; if (S.objs[k]) continue; S.objs[k] = { t: 'forage', id: kinds[Math.floor(r() * kinds.length)] }; i++; }
}
function pickForage(x, y) {
  const k = at(x, y), o = S.objs[k]; if (!o || o.t !== 'forage') return false;
  if (!give(o.id)) return false; delete S.objs[k]; S.stats.forage = (S.stats.forage || 0) + 1; Hook.sfx('harvest'); Hook.fx('pop', x, y, { id: o.id }); checkGoals(); return true;
}
