// Phase 8 rules: how close you can get to somebody, scenes, dating, weddings, and what a husband or wife does on the farm. Data in src/data/folk.js.
// Hazel is a secret: she can only be courted once a farmer has seen her third scene (src/data/arrivals.js). Several at once only with the secret word: openHearth below.
// On a farmer: f.dating { villager: 1 }, f.promise { id, day } (engaged, and when the wedding is), f.spouse, f.wed (the day), f.open (more than one is allowed), f.more [{ id, day }] (everybody after the first). On f.friends[id]: seen, the scenes watched.
const SECRET_LOVE = 'hazel', SECRET_AT = 3;
const isDateable = (id, f = P) => DATEABLE.includes(id) && (id !== SECRET_LOVE || !!(f && f.friends && f.friends[id] && f.friends[id].seen >= SECRET_AT));
const scenesOf = (id, f = P) => isDateable(id, f) ? SCENES[id] : SCENES[id].filter(s => !s.secret);      // the ones a farmer may know about
const seeing = (id, f = P) => !!(f.dating && f.dating[id]);
const engagedTo = (id, f = P) => !!(f.promise && f.promise.id === id);
const partnersOf = (f = P) => [f.spouse, ...(f.more || []).map(q => q.id)].filter(Boolean);
const marriedTo = (id, f = P) => partnersOf(f).includes(id);
// Which farmer a villager is married to, if any. The same for every player, so everyone sees them walk home to the farm
const spouseOf = id => S && S.farmers ? Object.values(S.farmers).find(f => marriedTo(id, f)) || null : null;
const promisedTo = id => Object.values(S.farmers).find(f => f.promise && f.promise.id === id) || null;
// The most hearts there can be: five with a friend, eight with somebody you could court, ten once you are together
const heartCap = (id, f = P) => !isDateable(id, f) ? HEARTS : seeing(id, f) || engagedTo(id, f) || marriedTo(id, f) ? DATE_HEARTS : BOUQUET_AT;
const heartRow = (id, f = P) => isDateable(id, f) ? DATE_HEARTS : HEARTS;

// ---- scenes: one at a time, in order, each once for every farmer ----
function nextScene(id, f = P) { const l = SCENES[id] || [], seen = friendOf(id, f).seen || 0, s = l[seen]; return s && hearts(id, f) >= s.at && (!s.takes || secretReady(s, f)) ? { ...s, n: seen } : null; }
// The one scene with conditions: the lantern burns, Bram has told his two stories, it is evening, and the farmer has what it takes
const secretReady = (s, f = P) => (S.story || 0) >= 15 && S.min >= s.after && (friendOf('bram', f).seen || 0) >= 2 && f.inv.some(q => q && q.id === s.takes);
function watchScene(id, n, a) {
  const s = nextScene(id); if (!s || s.n !== n || !s.ask[a] || !nearVillager(id)) return false;
  if (s.takes) takeFrom(P.inv, s.takes, 1); friendOf(id).seen = n + 1; S.stats.scenes = (S.stats.scenes || 0) + 1; addFriend(id, s.ask[a][1]); return true;
}

// ---- dating and marriage ----
function giveBouquet(id) {
  const v = VILLAGERS[id]; if (!isDateable(id) || !nearVillager(id) || !countOf('bouquet') || seeing(id) || marriedTo(id)) return false;
  if (P.promise || (P.spouse && !P.open)) { Hook.toast('You have already found your person'); return false; }
  if (spouseOf(id) || promisedTo(id)) { Hook.toast(`${v.name} is spoken for`); return false; }
  if (hearts(id) < BOUQUET_AT) { Hook.toast(`${v.name} is not ready for that. At ${BOUQUET_AT} hearts, perhaps`); return false; }
  takeFrom(P.inv, 'bouquet', 1); P.dating = P.dating || {}; P.dating[id] = 1; S.stats.dates = (S.stats.dates || 0) + 1;
  addFriend(id, 50); friendOf(id).said = 'bouquet'; friendOf(id).gift = S.day; Hook.sfx('goal'); Hook.toast(`You and ${v.name} are together now`, 'good'); return true;
}
// The first morning from two days on that is not a festival
function weddingDay() { let d = S.day + 2; while (festivalToday(d)) d++; return d; }
function propose(id) {
  const v = VILLAGERS[id]; if (!seeing(id) || !nearVillager(id) || !countOf('pendant') || P.promise || (P.spouse && !P.open)) return false;
  if (spouseOf(id) || promisedTo(id)) { Hook.toast(`${v.name} is spoken for`); return false; }
  if (hearts(id) < DATE_HEARTS) { Hook.toast(`Not yet. At ${DATE_HEARTS} hearts, ${v.name} would say yes`); return false; }
  if (myLv() < 2) { Hook.toast('Your house is too small for two. Finn can build a bigger bedroom'); return false; }
  const no = homeSays(); if (no) { Hook.toast(no); return false; }
  takeFrom(P.inv, 'pendant', 1); P.promise = { id, day: weddingDay() }; friendOf(id).said = 'yes'; friendOf(id).gift = S.day;
  Hook.sfx('goal'); Hook.toast(`${v.name} said yes! The wedding is on ${SEASONS[seasonOf(P.promise.day)].toLowerCase()} ${dayOfSeason(P.promise.day)}`, 'good'); return true;
}
// ---- more than one: only for a farmer who has said the secret word (Settings). Everybody at home has to be sure (ten hearts), and each house has room for four
const HOME_ROOM = 4;
// Why another wedding cannot be yet, or ''. If farmers share a house, a place is kept for each of them who has nobody yet
function homeSays() {
  if (!P.spouse) return ''; const unsure = partnersOf().find(id => hearts(id) < DATE_HEARTS); if (unsure) return `${VILLAGERS[unsure].name} has to be sure as well. At ${DATE_HEARTS} hearts, everybody at home says yes`;
  const all = atHome(homeOf(P)), used = all.reduce((n, f) => n + partnersOf(f).length, 0), kept = all.filter(f => f !== P && !f.spouse).length; return used + kept >= HOME_ROOM ? 'There is no room left in your house' : '';
}
// The word itself is not written here, only what it comes to. For another one: secretSum('the new word') in the browser's console, and put the number here. Case, spaces and signs do not matter
const secretSum = w => { let h = 2166136261; for (const c of String(w).toLowerCase().replace(/[^a-z0-9]/g, '')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }, SECRET_WORD = 2962011031;
function openHearth(word) {
  if (word === '') { if (partnersOf().length + (P.promise ? 1 : 0) > 1) { Hook.toast('Not while you share your life with more than one'); return false; } P.open = 0; Hook.toast('One at a time again'); return true; }
  if (secretSum(word) !== SECRET_WORD) { Hook.toast('Nothing happens'); Hook.sfx('no'); return false; }
  P.open = 1; Hook.sfx('goal'); Hook.toast('Open hearth: your home has room for more than one', 'good'); return true;
}
// Going separate ways. Marriage and engagement end with Hazel (with Luna, if it is about Hazel), being together ends face to face. Two hearts stay
const PART_COST = 3000, clerkFor = id => id === SECRET_LOVE ? 'luna' : 'hazel';
function partWays(id) {
  const wed = marriedTo(id), was = wed || engagedTo(id); if (!was && !seeing(id)) return false;
  if (!nearVillager(was ? clerkFor(id) : id)) return false; if (wed && S.coins < PART_COST) { Hook.toast('Not enough coins'); return false; }
  if (wed) { S.coins -= PART_COST; P.more = P.more || []; if (P.spouse === id) { const n = P.more.shift(); P.spouse = n ? n.id : ''; P.wed = n ? n.day : 0; } else P.more = P.more.filter(q => q.id !== id); } if (engagedTo(id)) P.promise = null; if (P.dating) delete P.dating[id];
  const r = friendOf(id); r.p = Math.min(r.p, 2 * HEART); r.said = ''; Hook.sfx('night'); Hook.toast(`You and ${VILLAGERS[id].name} go separate ways`); return true;
}
// In the night, once the new day has begun: weddings due today, then what each husband or wife did before you woke. Returns lines for the morning report
function homeNight(r = Math.random) {
  const out = { weddings: [], chores: [] };
  for (const [pid, f] of Object.entries(S.farmers)) {
    if (f.promise && f.promise.day <= S.day) {
      const id = f.promise.id; f.promise = null; if (spouseOf(id)) continue;
      if (f.spouse && f.open) { f.more = [...(f.more || []), { id, day: S.day }]; f.dating[id] = 1; } else { f.spouse = id; f.wed = S.day; f.dating = f.open ? { ...f.dating, [id]: 1 } : { [id]: 1 }; } S.stats.weddings = (S.stats.weddings || 0) + 1; out.weddings.push({ pid, name: f.name, id }); continue;
    }
    for (const helper of partnersOf(f)) {
    const dry = Object.values(S.soil).filter(q => q.crop && !q.crop.dead && !q.wet), jobs = [];
    if (dry.length) jobs.push('water', 'water'); if (hayRoom()) jobs.push('feed'); if (S.coop.hens.length + S.barn.cows.length) jobs.push('pet'); jobs.push('gift', 'wood');
    let job = jobs[Math.floor(r() * jobs.length)], n = 0;
    if (job === 'water') for (const q of dry.slice(0, 20)) { q.wet = 1; n++; }
    if (job === 'feed') for (const b of ['coop', 'barn']) if (S[b].built) S[b].hay = Math.max(S[b].hay, Math.min(TROUGH, S[b].hay + 4));
    if (job === 'pet') for (const a of [...S.coop.hens, ...S.barn.cows]) if (!a.petted) { a.petted = 1; a.love = clamp(a.love + 8, 0, 100); }
    if (job === 'wood') addTo(f.inv, 'wood', 10); if (job === 'gift') addTo(f.inv, 'honey_bun', 1);
    out.chores.push({ pid, id: helper, job, n });
    }
  }
  return out;
}
const hayRoom = () => (S.coop.built && S.coop.hens.length && S.coop.hay < TROUGH) || (S.barn.built && S.barn.cows.length && S.barn.hay < TROUGH);
// Where a married villager stands in the morning, beside the house they share, and the way from there to the village street (HOME_AT)
const homeWith = id => homeOf(spouseOf(id));
function homeSpot(id) { const i = homeWith(id), h = HOME_AT[i], s = h.spots[Math.max(0, spousesHome(i).indexOf(id)) % 4], x = h.via[0][0]; return [s[0], s[1], 'down', [x, s[1]], ...(h.via.length > 1 ? h.via.slice(1) : h.via)]; }
const homeStep = id => { const i = homeWith(id); return [...homeFront(i), 'down', ...HOME_AT[i].via]; };
