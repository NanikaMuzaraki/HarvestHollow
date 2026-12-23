// Phase 8 rules: how close you can get to somebody, scenes, dating, weddings, and what a husband or wife does on the farm. Data in src/data/folk.js.
// On a farmer: f.dating { villager: 1 }, f.promise { id, day } (engaged, and when the wedding is), f.spouse, f.wed (the day). On f.friends[id]: seen, the scenes watched.
const isDateable = id => DATEABLE.includes(id);
const seeing = (id, f = P) => !!(f.dating && f.dating[id]);
const engagedTo = (id, f = P) => !!(f.promise && f.promise.id === id);
const marriedTo = (id, f = P) => f.spouse === id;
// Which farmer a villager is married to, if any. The same for every player, so everyone sees them walk home to the farm
const spouseOf = id => S && S.farmers ? Object.values(S.farmers).find(f => f.spouse === id) || null : null;
const promisedTo = id => Object.values(S.farmers).find(f => f.promise && f.promise.id === id) || null;
// The most hearts there can be: five with a friend, eight with somebody you could court, ten once you are together
const heartCap = (id, f = P) => !isDateable(id) ? HEARTS : seeing(id, f) || engagedTo(id, f) || marriedTo(id, f) ? DATE_HEARTS : BOUQUET_AT;
const heartRow = id => isDateable(id) ? DATE_HEARTS : HEARTS;

// ---- scenes: one at a time, in order, each once for every farmer ----
function nextScene(id, f = P) { const l = SCENES[id] || [], seen = friendOf(id, f).seen || 0, s = l[seen]; return s && hearts(id, f) >= s.at ? { ...s, n: seen } : null; }
function watchScene(id, n, a) {
  const s = nextScene(id); if (!s || s.n !== n || !s.ask[a] || !nearVillager(id)) return false;
  friendOf(id).seen = n + 1; S.stats.scenes = (S.stats.scenes || 0) + 1; addFriend(id, s.ask[a][1]); return true;
}

// ---- dating and marriage ----
function giveBouquet(id) {
  const v = VILLAGERS[id]; if (!isDateable(id) || !nearVillager(id) || !countOf('bouquet') || seeing(id) || marriedTo(id)) return false;
  if (P.spouse || P.promise) { Hook.toast('You have already found your person'); return false; }
  if (spouseOf(id) || promisedTo(id)) { Hook.toast(`${v.name} is spoken for`); return false; }
  if (hearts(id) < BOUQUET_AT) { Hook.toast(`${v.name} is not ready for that. At ${BOUQUET_AT} hearts, perhaps`); return false; }
  takeFrom(P.inv, 'bouquet', 1); P.dating = P.dating || {}; P.dating[id] = 1; S.stats.dates = (S.stats.dates || 0) + 1;
  addFriend(id, 50); friendOf(id).said = 'bouquet'; friendOf(id).gift = S.day; Hook.sfx('goal'); Hook.toast(`You and ${v.name} are together now`, 'good'); return true;
}
// The first morning from two days on that is not a festival
function weddingDay() { let d = S.day + 2; while (festivalToday(d)) d++; return d; }
function propose(id) {
  const v = VILLAGERS[id]; if (!seeing(id) || !nearVillager(id) || !countOf('pendant') || P.spouse || P.promise) return false;
  if (spouseOf(id) || promisedTo(id)) { Hook.toast(`${v.name} is spoken for`); return false; }
  if (hearts(id) < DATE_HEARTS) { Hook.toast(`Not yet. At ${DATE_HEARTS} hearts, ${v.name} would say yes`); return false; }
  if ((S.house || 0) < 2) { Hook.toast('The farmhouse is too small for two. Finn can build a bigger bedroom'); return false; }
  takeFrom(P.inv, 'pendant', 1); P.promise = { id, day: weddingDay() }; friendOf(id).said = 'yes'; friendOf(id).gift = S.day;
  Hook.sfx('goal'); Hook.toast(`${v.name} said yes! The wedding is on ${SEASONS[seasonOf(P.promise.day)].toLowerCase()} ${dayOfSeason(P.promise.day)}`, 'good'); return true;
}
// Going separate ways. Marriage and engagement end with Hazel, being together ends face to face. Two hearts stay
const PART_COST = 3000;
function partWays(id) {
  const wed = marriedTo(id), was = wed || engagedTo(id); if (!was && !seeing(id)) return false;
  if (!nearVillager(was ? 'hazel' : id)) return false; if (wed && S.coins < PART_COST) { Hook.toast('Not enough coins'); return false; }
  if (wed) { S.coins -= PART_COST; P.spouse = ''; P.wed = 0; } if (engagedTo(id)) P.promise = null; if (P.dating) delete P.dating[id];
  const r = friendOf(id); r.p = Math.min(r.p, 2 * HEART); r.said = ''; Hook.sfx('night'); Hook.toast(`You and ${VILLAGERS[id].name} go separate ways`); return true;
}
// In the night, once the new day has begun: weddings due today, then what each husband or wife did before you woke. Returns lines for the morning report
function homeNight(r = Math.random) {
  const out = { weddings: [], chores: [] };
  for (const [pid, f] of Object.entries(S.farmers)) {
    if (f.promise && f.promise.day <= S.day) {
      const id = f.promise.id; f.promise = null; if (spouseOf(id)) continue;
      f.spouse = id; f.wed = S.day; f.dating = { [id]: 1 }; S.stats.weddings = (S.stats.weddings || 0) + 1; out.weddings.push({ pid, name: f.name, id }); continue;
    }
    if (!f.spouse) continue; const dry = Object.values(S.soil).filter(q => q.crop && !q.crop.dead && !q.wet), jobs = [];
    if (dry.length) jobs.push('water', 'water'); if (hayRoom()) jobs.push('feed'); if (S.coop.hens.length + S.barn.cows.length) jobs.push('pet'); jobs.push('gift', 'wood');
    let job = jobs[Math.floor(r() * jobs.length)], n = 0;
    if (job === 'water') for (const q of dry.slice(0, 20)) { q.wet = 1; n++; }
    if (job === 'feed') for (const b of ['coop', 'barn']) if (S[b].built) S[b].hay = Math.max(S[b].hay, Math.min(TROUGH, S[b].hay + 4));
    if (job === 'pet') for (const a of [...S.coop.hens, ...S.barn.cows]) if (!a.petted) { a.petted = 1; a.love = clamp(a.love + 8, 0, 100); }
    if (job === 'wood') addTo(f.inv, 'wood', 10); if (job === 'gift') addTo(f.inv, 'honey_bun', 1);
    out.chores.push({ pid, id: f.spouse, job, n });
  }
  return out;
}
const hayRoom = () => (S.coop.built && S.coop.hens.length && S.coop.hay < TROUGH) || (S.barn.built && S.barn.cows.length && S.barn.hay < TROUGH);
// Where a married villager stands in the morning, one place for each farmer's other half, and the way from there to the village street
const FARM_SPOTS = [[27, 9, 'down'], [28, 14, 'down'], [31, 14, 'down'], [34, 14, 'down']];
function homeSpot(id) { const l = Object.keys(VILLAGERS).filter(q => spouseOf(q)), s = FARM_SPOTS[Math.max(0, l.indexOf(id)) % 4]; return [s[0], s[1], s[2], [23, s[1]], [23, 19]]; }
const FARM_DOOR = [23, 9, 'down', [23, 19]];
