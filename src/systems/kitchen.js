// Phase 7 rules: cooking at home, Finn's work on the farmhouse, and the festivals. Data in src/data/kitchen.js.

// ---- cooking: at the farmhouse door, once it has a kitchen ----
const isKind = (k, id) => k === 'fish' ? Object.hasOwn(FISH, id) : k === 'forage' ? FORAGE.flat().includes(id) : k === id;
const haveFor = (k, f = P) => f.inv.reduce((a, s) => a + (s && isKind(k, s.id) ? s.n : 0), 0);
const dishKnown = (id, f = P) => { const d = DISHES[id]; return !d.from || hearts(d.from[0], f) >= d.from[1]; };
const canCook = (id, f = P) => { const d = DISHES[id]; return stoveLv(f) >= d.lvl && dishKnown(id, f) && Object.entries(d.needs).every(([k, n]) => haveFor(k, f) >= n); };
const nearHome = (f = P) => HOMES.includes(roomHere(f));
const stoveLv = (f = P) => nearHome(f) ? homeLv(HOMES.indexOf(roomHere(f))) : myLv(f);      // the kitchen you stand in, or your own
function takeKind(k, n) { for (let i = 0; i < P.inv.length && n > 0; i++) { const s = P.inv[i]; if (s && isKind(k, s.id)) { const m = Math.min(n, s.n); s.n -= m; n -= m; if (!s.n) P.inv[i] = null; } } }
function cook(id) {
  const d = DISHES[id]; if (!d || !nearHome()) return false;
  if (stoveLv() < d.lvl) { Hook.toast(d.lvl === 1 ? 'This house has no kitchen yet. Finn can build one' : 'That needs an oven. Finn can build one'); return false; }
  if (!dishKnown(id)) { Hook.toast(`${VILLAGERS[d.from[0]].name} knows how to make that`); return false; }
  if (!canCook(id)) { Hook.toast('You do not have everything for that'); return false; }
  if (!roomFor(P.inv, id)) { Hook.toast('Your bag is full'); return false; }
  for (const [k, n] of Object.entries(d.needs)) takeKind(k, n);
  give(id, 1); S.stats.cooked = (S.stats.cooked || 0) + 1; Hook.sfx('pop'); Hook.toast(`You cooked ${d.name.toLowerCase()}`, 'good'); checkGoals(); return true;
}

// ---- the farmhouse: Finn builds the next level at his workshop, at once ----
function buildHouse() {
  const i = homeOf(P), lv = homeLv(i), next = HOUSE_LEVELS[lv + 1]; if (!next) return false;
  if (!atWork('finn') || !nearVillager('finn')) { const [a, b] = workHours('finn'); Hook.toast(`Finn builds from his workshop, ${clockText(a)} to ${clockText(b)}`); return false; }
  if (!canPay(next.cost)) { Hook.toast('Not enough'); return false; }
  pay(next.cost); if (i) S.cabins[i - 1] = lv + 1; else S.house = lv + 1; Hook.sfx('build'); Hook.toast(`Finn and his crew get to work. When you get home, ${i ? 'your house' : 'the farmhouse'} has ${next.name.toLowerCase()}`, 'good'); checkGoals(); return true;
}

// ---- festivals ----
const festivalToday = (day = S.day) => FESTIVALS.find(f => f.season === seasonOf(day) && f.day === dayOfSeason(day)) || null;
const festivalNow = (m = S.min) => { const f = festivalToday(); return f && m >= f.from && m < f.to ? f : null; };
const festKind = (f, id) => f.show === 'forage' ? FORAGE.flat().includes(id) : f.show === 'dish' ? !!(ITEMS[id] && ITEMS[id].dish) : !!ITEMS[id] && ITEMS[id].kind === f.show;
const entered = (f, who = P) => !!who.fest && who.fest[f.id] === yearOf();
const ribbonFor = (f, s) => { const v = itemPrice(s); return v >= f.marks[0] ? 0 : v >= f.marks[1] ? 1 : 2; };
// Show one thing to the judges. You keep it. Once a festival a year, for each farmer
function enterFestival(i) {
  const f = festivalNow(), s = P.inv[i]; if (!f || !s || !nearVillager('hazel')) return false;
  if (!festKind(f, s.id)) { Hook.toast(`This show is for ${f.what}`); return false; }
  if (entered(f)) { Hook.toast('You already showed something this year'); return false; }
  const r = ribbonFor(f, s), hat = WEAR.hat.items[f.hat], won = r === 0 && !ownsWear(P, 'hat', f.hat);
  P.fest = P.fest || {}; P.fest[f.id] = yearOf(); S.coins += RIBBONS[r].coins; S.stats.ribbons = (S.stats.ribbons || 0) + 1; if (won) P.owned.push('hat.' + f.hat);
  Hook.sfx('coin'); Hook.toast(`${RIBBONS[r].name} ribbon for your ${itemName(s).toLowerCase()}! +${RIBBONS[r].coins} coins${won ? `, and the ${hat.name.toLowerCase()}` : ''}`, 'good'); checkGoals(); return true;
}
function buyFestHat() {
  const f = festivalNow(); if (!f || !nearVillager('hazel')) return false; const it = WEAR.hat.items[f.hat];
  if (ownsWear(P, 'hat', f.hat)) { Hook.toast('You already have one'); return false; }
  if (S.coins < it.price) { Hook.toast('Not enough coins'); return false; }
  S.coins -= it.price; P.owned.push('hat.' + f.hat); Hook.sfx('coin'); return true;
}
