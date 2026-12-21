const HEN_NAMES = ['Clementine', 'Dot', 'Marigold', 'Biscuit', 'Pepper', 'Juniper', 'Waffle', 'Mabel'];
function buildCoop() { if (S.coop.built || !pay(COOP_COST)) return false; S.coop.built = true; S.coop.hay = 5; Hook.sfx('build'); checkGoals(); return true; }
function buyHen() {
  if (!S.coop.built || S.coop.hens.length >= MAX_HENS) return false;
  if (S.coins < HEN_COST) { Hook.toast('Not enough coins'); return false; }
  S.coins -= HEN_COST;
  const used = S.coop.hens.map(h => h.name), name = pick(HEN_NAMES.filter(n => !used.includes(n)));
  S.coop.hens.push({ name, v: S.coop.hens.length % 3, love: 30, petted: 0 });
  Hook.sfx('cluck'); Hook.toast(`${name} is waiting by the coop`, 'good'); return true;
}
function fillTrough() {
  const n = Math.min(countOf('hay'), TROUGH - S.coop.hay); if (n <= 0) return 0;
  takeFrom(P.inv, 'hay', n); S.coop.hay += n; Hook.sfx('plop'); return n;
}
function petHen(h) { if (h.petted) return false; h.petted = 1; h.love = Math.min(100, h.love + 8); Hook.sfx('cluck'); return true; }
const hensOut = () => S.coop.built && S.min >= 390 && S.min < 1140 && S.weather === 'sun';
// Overnight every hen that eats lays an egg somewhere in the yard. Returns how many went hungry.
function henNight(r = Math.random) {
  let hungry = 0;
  for (const h of S.coop.hens) {
    h.petted = 0;
    if (S.coop.hay <= 0) { hungry++; h.love = Math.max(0, h.love - 15); continue; }
    S.coop.hay--; h.love = Math.min(100, h.love + 2);
    for (let i = 0; i < 40; i++) {
      const x = PLACE.yard.x + 1 + Math.floor(r() * (PLACE.yard.w - 2)), y = 8 + Math.floor(r() * 5);
      if (BLOCKED[at(x, y)] || objAt(x, y)) continue;
      const k = r() * 100; S.objs[at(x, y)] = { t: 'egg', q: k < h.love * .25 ? 2 : k < h.love * .7 ? 1 : 0 }; break;
    }
  }
  return hungry;
}
// Where hen number i is right now. Worked out from the clock alone, so every player sees the same hens without sending anything.
function henPos(i) {
  const spot = n => ({ x: (PLACE.yard.x + 1.6 + hash2(i, n, 31) * (PLACE.yard.w - 3.2)) * TILE, y: (PLACE.yard.y + 4.6 + hash2(i, n, 32) * (PLACE.yard.h - 6)) * TILE });
  const n = S.day * 200 + S.min / 10, a = spot(n - 1), b = spot(n), t = clamp(minuteCarry / 10 * 1.8 - hash2(i, n, 33) * .7, 0, 1);
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), left: b.x < a.x, walk: t > 0 && t < 1 };
}
