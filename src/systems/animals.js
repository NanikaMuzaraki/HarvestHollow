// Hens live in the coop, cows in the barn. Both buildings have a hay trough, and can be fitted with an auto feeder and an auto collector (UPGRADES)
const HEN_NAMES = ['Clementine', 'Dot', 'Marigold', 'Biscuit', 'Pepper', 'Juniper', 'Waffle', 'Mabel'];
const HOUSES = {
  coop: { name: 'Coop', animal: 'hen', many: 'hens', list: s => s.coop.hens, max: MAX_HENS, cost: COOP_COST, gate: PLACE.gate },
  barn: { name: 'Barn', animal: 'cow', many: 'animals', list: s => s.barn.cows, max: MAX_COWS, cost: BARN_COST, gate: PLACE.fieldGate }
};
function rebuild(b) { const h = S[b]; if (h.built || !pay(HOUSES[b].cost)) return false; h.built = true; h.hay = 5; Hook.sfx('build'); checkGoals(); return true; }
const buildCoop = () => rebuild('coop');
function buyAnimal(b, kind = 'cow') {
  if (!Object.hasOwn(BARN_KINDS, kind)) return false; const K = BARN_KINDS[kind], H = HOUSES[b], list = H.list(S), price = b === 'coop' ? HEN_COST : K.price, names = b === 'coop' ? HEN_NAMES : K.names;
  if (!S[b].built || list.length >= H.max) return false;
  if (S.coins < price) { Hook.toast('Not enough coins'); return false; }
  S.coins -= price;
  const used = list.map(a => a.name), name = pick(names.filter(n => !used.includes(n)));
  list.push(b === 'coop' ? { name, v: list.length % 3, love: 30, petted: 0 } : { name, v: list.length % 3, love: 30, petted: 0, milk: 0, kind });
  Hook.sfx(b === 'coop' ? 'cluck' : animalSound(kind)); Hook.toast(`${name} is waiting by the ${b}`, 'good'); return true;
}
const buyHen = () => buyAnimal('coop');
function fillTrough(b = 'coop') {
  const n = Math.min(countOf('hay'), TROUGH - S[b].hay); if (n <= 0) return 0;
  takeFrom(P.inv, 'hay', n); S[b].hay += n; Hook.sfx('plop'); return n;
}
function petAnimal(a, b = 'coop') { if (a.petted) return false; a.petted = 1; a.love = Math.min(100, a.love + 8); Hook.sfx(b === 'coop' ? 'cluck' : animalSound(a.kind)); return true; }
const animalSound = kind => kind === 'goat' || kind === 'sheep' ? 'baa' : 'moo';
const petHen = h => petAnimal(h, 'coop');
// Milk or wool is ready in the morning after an animal has eaten. milk: 0 none, otherwise quality + 1
function milkCow(c, x, y) {
  const id = barnKind(c).item; if (!c.milk) return false; if (!give(id, 1, c.milk - 1)) return false;
  c.milk = 0; if (id !== 'wool') S.stats.milk++; Hook.sfx(id === 'wool' ? 'rustle' : 'milk'); if (x != null) Hook.fx('pop', x, y, { id }); checkGoals(); return true;
}
function buyUpgrade(b, what) {
  const h = S[b], u = UPGRADES[what]; if (!h || !HOUSES[b] || !u || !h.built || h[what] || !pay(u.cost)) return false;
  h[what] = 1; Hook.sfx('build'); Hook.toast(`${u.name} fitted in the ${b}`, 'good'); checkGoals(); return true;
}
// Storage chests standing outside a building's gate: on the tile in front of it or any tile touching that one
function gateChests(b) {
  const g = HOUSES[b].gate, out = [];
  for (let dy = 0; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) { const o = inMap(g.x + dx, g.y + dy) && objAt(g.x + dx, g.y + dy); if (o && o.t === 'chest') out.push(o); }
  return out;
}
function autoFeed(b) {
  const h = S[b]; if (!h.feeder) return;
  for (const c of gateChests(b)) { const want = TROUGH - h.hay; if (want <= 0) break; h.hay += want - takeFrom(c.items, 'hay', want); }
}
// Puts a product into a chest outside the gate, if the building has a collector and there is room. True if it went in
function collect(b, id, q) { if (!S[b].collector) return false; for (const c of gateChests(b)) if (!addTo(c.items, id, 1, q)) return true; return false; }
const quality = (love, k) => k < love * .25 ? 2 : k < love * .7 ? 1 : 0;

const hensOut = () => S.coop.built && S.min >= 390 && S.min < 1140 && S.weather === 'sun';
const cowsOut = () => S.barn.built && S.min >= 390 && S.min < 1140 && S.weather === 'sun' && seasonOf() !== 3;
// Overnight every hen that eats lays an egg somewhere in the yard. Returns how many went hungry.
function henNight(r = Math.random) {
  let hungry = 0; autoFeed('coop');
  for (const h of S.coop.hens) {
    h.petted = 0;
    if (S.coop.hay <= 0) { hungry++; h.love = Math.max(0, h.love - 15); continue; }
    S.coop.hay--; h.love = Math.min(100, h.love + 2);
    const q = quality(h.love, r() * 100);
    if (collect('coop', 'egg', q)) { S.stats.eggs++; continue; }
    for (let i = 0; i < 40; i++) {
      const x = PLACE.yard.x + 1 + Math.floor(r() * (PLACE.yard.w - 2)), y = 8 + Math.floor(r() * 5);
      if (BLOCKED[at(x, y)] || objAt(x, y)) continue;
      S.objs[at(x, y)] = { t: 'egg', q }; break;
    }
  }
  return hungry;
}
// Overnight every animal in the barn that eats has milk (a sheep: wool, every second day) ready in the morning. Returns how many went hungry.
function cowNight(r = Math.random) {
  let hungry = 0; autoFeed('barn');
  for (const c of S.barn.cows) {
    c.petted = 0;
    if (S.barn.hay <= 0) { hungry++; c.love = Math.max(0, c.love - 15); continue; }
    S.barn.hay--; c.love = Math.min(100, c.love + 2);
    const q = quality(c.love, r() * 100), K = barnKind(c), one = K.item === 'wool' ? 0 : 1;
    if (c.milk && collect('barn', K.item, c.milk - 1)) { S.stats.milk += one; c.milk = 0; }   // yesterday's, if nobody came for it
    if (!c.milk && S.day % K.every === 0) { if (collect('barn', K.item, q)) S.stats.milk += one; else c.milk = q + 1; }
  }
  return hungry;
}
// Where an animal is right now. Worked out from the clock alone, so every player sees the same animals without sending anything.
// Hens trot to a new spot every ten minutes; cows amble every half hour and spend the rest grazing
function wander(i, area, salt, every, pace) {
  const spot = n => ({ x: (area.x + hash2(i, n, salt) * area.w) * TILE, y: (area.y + hash2(i, n, salt + 1) * area.h) * TILE });
  const n = S.day * 200 + Math.floor(S.min / every), into = (S.min % every + minuteCarry) / every, a = spot(n - 1), b = spot(n), t = clamp(into * pace - hash2(i, n, salt + 2) * .7, 0, 1);
  return { x: lerp(a.x, b.x, ease(t) * .4 + t * .6), y: lerp(a.y, b.y, ease(t) * .4 + t * .6), left: b.x < a.x, walk: t > 0 && t < 1 };
}
const henPos = i => wander(i, { x: PLACE.yard.x + 1.6, y: PLACE.yard.y + 4.6, w: PLACE.yard.w - 3.2, h: PLACE.yard.h - 6 }, 31, 10, 1.8);
const cowPos = i => wander(i, { x: PLACE.field.x + 2.2, y: PLACE.barn.y + PLACE.barn.h + 1.1, w: PLACE.field.w - 4.6, h: PLACE.field.y + PLACE.field.h - PLACE.barn.y - PLACE.barn.h - 2.6 }, 51, 30, 2.6);
