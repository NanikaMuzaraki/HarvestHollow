// 0 just planted, 1 to 3 growing, 4 ripe
const cropStage = c => { const d = CROPS[c.id]; return c.age >= d.days ? 4 : c.age === 0 ? 0 : 1 + Math.min(2, Math.floor((c.age - 1) / Math.max(1, d.days - 1) * 3)); };
const ripe = c => !!c && !c.dead && c.age >= CROPS[c.id].days;

function rollQuality(r = Math.random) {
  const l = farmLevel(), k = r();
  if (l >= 8 && k < .04) return 3;
  if (k < .04 + l * .02) return 2;
  return k < .16 + l * .05 ? 1 : 0;
}
// Picks a ripe crop. put(id, n, q) stores it and says whether it fitted. Returns how many were picked
function harvestInto(x, y, put) {
  const soil = soilAt(x, y), c = soil && soil.crop; if (!ripe(c)) return 0;
  const d = CROPS[c.id], q = rollQuality(), n = d.yield || 1;
  if (!put(c.id, n, q)) return 0;
  if (d.again) c.age = d.days - d.again; else soil.crop = null;
  const before = farmLevel(); S.xp += d.days; S.stats.harvested += n;
  if (farmLevel() > before) Hook.toast(`Farming level ${farmLevel()}: good crops come up more often`, 'good');
  return n;
}
function harvest(x, y) {
  const id = soilAt(x, y) && soilAt(x, y).crop && soilAt(x, y).crop.id;
  if (!harvestInto(x, y, (i, n, q) => give(i, n, q))) return false;
  Hook.sfx('harvest'); Hook.fx('leaf', x, y); Hook.fx('pop', x, y, { id }); return true;
}
function waterTile(x, y) { const s = soilAt(x, y); if (!s || s.wet) return false; s.wet = 1; return true; }
function runSprinklers() {
  const on = powerMap();
  for (const k in S.objs) { const m = MACHINES[S.objs[k].t]; if (m && m.water && (m.needs !== 'power' || on.has(+k))) for (const [dx, dy] of m.water) waterTile(k % MW + dx, Math.floor(k / MW) + dy); }
}
// One night passes for every bed of soil. S.day has already moved on. Returns how many crops the new season killed.
function growCrops(r = Math.random) {
  let withered = 0; const season = seasonOf();
  for (const k in S.soil) {
    const s = S.soil[k], c = s.crop;
    if (c && !c.dead) { if (s.wet) c.age = Math.min(CROPS[c.id].days, c.age + 1); if (CROPS[c.id].season !== season) { c.dead = 1; withered++; } }
    if (!c && !s.wet && r() < .15) { delete S.soil[k]; continue; }
    s.wet = S.weather === 'rain' ? 1 : 0;
  }
  runSprinklers(); return withered;
}
// A little of the wild comes back every night, so wood and stone never run out
function regrow(r = Math.random) {
  for (const k in S.objs) { const o = S.objs[k]; if (o.t === 'tree' && o.age < 9) o.age++; }
  if (Object.values(S.objs).filter(o => !MACHINES[o.t]).length > 420) return;
  for (let i = 0; i < 7; i++) {
    const x = 3 + Math.floor(r() * (MW - 6)), y = 4 + Math.floor(r() * (OUT_H - 7)), k = r();
    if (!openGround(x, y) || objAt(x, y) || soilAt(x, y) || (Math.abs(x - 24) < 6 && y < 14)) continue;
    S.objs[at(x, y)] = k < .2 ? { t: 'tree', hp: 3, v: Math.floor(r() * 3), age: 0 } : k < .4 ? { t: 'rock', hp: 2, v: Math.floor(r() * 2) } : k < .7 ? { t: 'twig', v: Math.floor(r() * 2) } : { t: 'weed', v: Math.floor(r() * 3) };
  }
}
