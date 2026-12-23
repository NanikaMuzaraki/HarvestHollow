// Hollow Village: where everybody is, friendship, shops, the request board and fishing. Data in src/data/village.js.
// Where a villager is follows from the clock alone, so every player in a co-op game sees them in the same place without sending anything.
const V_SPEED = 26, HUB = 73 * TILE;                          // pixels a game minute; the column where the streets meet
const spotXY = s => ({ x: s[0] * TILE + 8, y: s[1] * TILE + 12, dir: s[2] || 'down', via: s.slice(3).map(q => ({ x: q[0] * TILE + 8, y: q[1] * TILE + 12 })) });
// home: their own door. fhome, farm: the door of the house they share with a farmer and a spot beside it, for whoever has married a farmer (src/systems/romance.js)
// room: where they are once through the door. Some work indoors always, the others only when it is wet
const deskOf = v => v.desk || (HOUSE_OWNER[OWNER_HOUSE[v.id]] === v.id && ROOMS[OWNER_HOUSE[v.id]].work ? [OWNER_HOUSE[v.id], ROOMS[OWNER_HOUSE[v.id]].work] : null);
function vSpot(v, name) {
  const s = spotXY(name === 'home' ? v.home : name === 'fhome' ? homeStep(v.id) : name === 'farm' ? homeSpot(v.id) : v.spots[name]), h = OWNER_HOUSE[v.id];
  const desk = name === v.work && (INDOOR_WORK.includes(v.id) || S.weather !== 'sun') && deskOf(v); if (desk && v.desk) return { ...spotXY([...PLACE[desk[0]].door, 'down']), room: desk };
  if (name === 'home') s.room = [h, v.nook || ROOMS[h].home]; else if (name === 'fhome') s.room = [HOMES[homeWith(v.id)], SPOUSE_SPOT[Math.max(0, spousesHome(homeWith(v.id)).indexOf(v.id)) % 4]];
  else if (desk) s.room = desk;
  return s;
}
const inRoom = (s, m, spot) => ({ ...roomXY(...s.room), room: s.room[0], inside: true, asleep: (spot === 'home' || spot === 'fhome') && (m >= 1320 || m < 360), spot });
// From one spot to another along the streets: out to its street, to the crossing column, along it, and in again
function vPath(a, b) {
  const A = a.via.at(-1) || a, B = b.via.at(-1) || b; if (a.via.length && b.via.length && A.x === B.x && A.y === B.y) return [a, ...b.via.slice(0, -1), b];   // both on the farm
  const p = [a, ...a.via]; if (A.y !== B.y) p.push({ x: HUB, y: A.y }, { x: HUB, y: B.y }); p.push(...b.via.slice().reverse(), b); return p;
}
const pathLen = p => p.reduce((a, q, i) => i ? a + Math.hypot(q.x - p[i - 1].x, q.y - p[i - 1].y) : 0, 0);
// What a villager's day looks like today: rain sends them home instead of to the square
// On a festival everybody spends it in the square, rain or not. Before an evening festival they keep their usual day
// Every third evening some sit outside the inn. Whoever is married starts and ends the day on the farm, and leaves an hour early for work
const vDay = (v, wet = S.weather !== 'sun') => {
  const wed = !!spouseOf(v.id), home = wed ? 'fhome' : 'home', f = festivalToday(); let day = v.day.map(([m, s, out]) => [m, out && wet || s === 'home' ? home : s === 'square' && v.spots.inn && S.day % 3 === 0 ? 'inn' : s]);
  if (wed) { const go = Math.max(390, day[0][0] - 60); day = [[360, 'fhome'], ...(go > 430 ? [[400, 'farm']] : []), ...day.map(([m, s], i) => [i ? m : go, s])]; }
  return f ? [...day.filter(([m]) => m < f.from - 60), [f.from - 60, 'fest'], [f.to, home]] : day;
};
// Some people only come once the story is that far (from, in src/data/arrivals.js)
const arrived = (id, n = (S && S.story) || 0) => n >= (VILLAGERS[id].from || 0);
const folkHere = () => Object.keys(VILLAGERS).filter(id => arrived(id));
// { x, y, dir, walk, inside } at minute m
function villagerAt(id, m = S.min + minuteCarry) {
  const v = VILLAGERS[id], day = vDay(v); let i = -1; while (i + 1 < day.length && day[i + 1][0] <= m) i++;
  const base = spouseOf(id) ? 'fhome' : 'home', spot = i < 0 ? base : day[i][1]; if (i < 0) return inRoom(vSpot(v, base), m, spot);
  const from = vSpot(v, i ? day[i - 1][1] : base), to = vSpot(v, day[i][1]), path = vPath(from, to);
  let d = (m - day[i][0]) * V_SPEED;
  if (d >= pathLen(path) && to.room) return inRoom(to, m, spot);
  if (d >= pathLen(path)) return { x: to.x, y: to.y, dir: to.dir, spot };
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1], b = path[j], l = Math.hypot(b.x - a.x, b.y - a.y); if (d > l) { d -= l; continue; }
    const t = l ? d / l : 0, dx = b.x - a.x, dy = b.y - a.y;
    return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), walk: true, spot, dir: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up' };
  }
  return { x: to.x, y: to.y, dir: to.dir, spot };
}
const villagerOut = id => !villagerAt(id).inside;
// A shop is open while its keeper stands at the spot they work at
function shopKeeper(shop) { return Object.keys(VILLAGERS).find(id => VILLAGERS[id].shop === shop); }
function atWork(id) { const v = VILLAGERS[id], p = villagerAt(id); return !p.walk && p.spot === v.work; }
const workHours = id => { const d = VILLAGERS[id].day, i = d.findIndex(([, s]) => s === VILLAGERS[id].work); return [d[i][0], d[i + 1][0]]; };

// ---- friendship: everyone has their own ----
function friendOf(id, f = P) { f.friends = f.friends || {}; return f.friends[id] = f.friends[id] || { p: 0, talk: 0, gift: 0, wk: 0, gifts: 0, got: 0, said: '', seen: 0 }; }
const hearts = (id, f = P) => Math.floor(((f.friends && f.friends[id] && f.friends[id].p) || 0) / HEART);
const weekOf = (day = S.day) => Math.floor((day - 1) / 7);
const isBirthday = id => { const b = VILLAGERS[id].bday; return seasonOf() === b[0] && dayOfSeason() === b[1]; };
const nearVillager = (id, f = P) => { if (!arrived(id)) return false; const p = villagerAt(id); return !p.asleep && Math.hypot(p.x - f.x, p.y - f.y) < 40; };
function addFriend(id, n) {
  const r = friendOf(id), before = hearts(id); r.p = clamp(r.p + n, 0, HEART * heartCap(id)); const h = hearts(id);
  if (h > before) Hook.toast(`${VILLAGERS[id].name}: ${h} ${h === 1 ? 'heart' : 'hearts'}`, 'good');
  const v = VILLAGERS[id]; if (v.present && !r.got && h >= v.present.at && roomFor(P.inv, v.present.id) >= v.present.n) { r.got = 1; give(v.present.id, v.present.n); r.said = 'present'; }
}
function talkTo(id) {
  if (!nearVillager(id)) return false; const r = friendOf(id); S.met[id] = 1;
  if (r.talk !== S.day) { r.talk = S.day; addFriend(id, TALK_PTS); } return true;
}
// What the gift is worth to them: love, like, meh or hate
function taste(id, item) { const v = VILLAGERS[id]; return v.loves.includes(item) ? 'love' : v.likes.includes(item) ? 'like' : v.hates.includes(item) ? 'hate' : 'meh'; }
const giftable = id => !!ITEMS[id] && !['tool', 'place', 'rod', 'love'].includes(ITEMS[id].kind);
function giveGift(id, i) {
  const s = P.inv[i], r = friendOf(id); if (!s || !giftable(s.id) || !nearVillager(id)) return false;
  if (r.gift === S.day) { Hook.toast(`You already gave ${VILLAGERS[id].name} something today`); return false; }
  if (r.wk === weekOf() && r.gifts >= 2) { Hook.toast(`Two gifts a week is plenty for ${VILLAGERS[id].name}`); return false; }
  const t = taste(id, s.id), bday = isBirthday(id), pts = { love: GIFT_LOVE, like: GIFT_LIKE, meh: GIFT_MEH, hate: GIFT_HATE }[t] * (bday && t !== 'hate' ? 3 : 1) + (s.q || 0) * 5;
  takeSlot(P.inv, i); if (r.wk !== weekOf()) { r.wk = weekOf(); r.gifts = 0; } r.gifts++; r.gift = S.day; r.said = t; S.met[id] = 1;
  addFriend(id, pts); if (r.said === 'present') r.said = t; Hook.sfx(t === 'hate' ? 'no' : 'coin'); S.stats.gifts++; return true;
}

// ---- shops ----
function shopList(shop) {
  const d = VSHOPS[shop], own = (d.items || []).filter(it => Object.hasOwn(ITEMS, it.id));
  if (d.next) { const n = (seasonOf() + 1) % 4; return own.concat(Object.entries(CROPS).filter(([, c]) => c.season === n).map(([id, c]) => ({ id: id + '_seed', price: Math.round(c.seed * 1.25) }))); }
  return own;
}
function shopBuy(shop, id, n) {
  const k = shopKeeper(shop); if (!k || !atWork(k) || !nearVillager(k)) { Hook.toast('The shop is closed'); return false; }
  const it = shopList(shop).find(q => q.id === id); if (!it) return false;
  if (it.one && countOf(id)) { Hook.toast('You already have one'); return false; }
  if (it.cost) { if (!canPay(it.cost)) { Hook.toast('Not enough'); return false; } if (!roomFor(P.inv, id)) { Hook.toast('Your bag is full'); return false; } pay(it.cost); give(id); Hook.sfx('build'); return true; }
  return buy(id, it.price, it.one ? 1 : n);
}

// ---- the request board: up to three at a time, each for a few days ----
function requestPool() {
  const pool = Object.keys(CROPS).filter(c => CROPS[c].season === seasonOf()).map(c => [c, CROPS[c].sell > 100 ? 2 : 5]);
  pool.push(['wood', 30], ['stone', 25], ['minnow', 2]);
  if (S.coop.hens.length) pool.push(['egg', 4]); if (S.barn.cows.length) pool.push(['milk', 2]);
  if (Object.values(S.objs).some(o => o.t === 'jar')) pool.push(...Object.keys(CROPS).filter(c => CROPS[c].season === seasonOf()).map(c => [c + '_jar', 1]));
  for (const f in FISH) if (f !== 'minnow' && f !== 'goldfish' && FISH[f].seasons.includes(seasonOf())) pool.push([f, 1]);
  return pool;
}
function newRequests(r = Math.random) {
  S.requests = S.requests.filter(q => q.until >= S.day);
  if (S.requests.length >= 3 || r() < .25) return;
  const pool = requestPool().filter(([id]) => !S.requests.some(q => q.id === id)), [id, n] = pool[Math.floor(r() * pool.length)];
  const fans = folkHere().filter(v => taste(v, id) === 'love' || taste(v, id) === 'like'), who = fans.length ? fans[Math.floor(r() * fans.length)] : pick(folkHere(), r);
  S.requests.push({ v: who, id, n, pay: Math.round(itemPrice({ id, q: 0 }) * n * 1.5 + 60), until: S.day + 3 });
}
function finishRequest(i) {
  const q = S.requests[i]; if (!q) return false;
  if (countOf(q.id) < q.n) { Hook.toast(`You need ${q.n} ${ITEMS[q.id].name.toLowerCase()}`); return false; }
  takeFrom(P.inv, q.id, q.n); S.coins += q.pay; S.requests.splice(i, 1); S.stats.requests++; S.met[q.v] = 1;
  addFriend(q.v, 60); Hook.sfx('coin'); Hook.toast(`${VILLAGERS[q.v].name} thanks you. +${q.pay} coins`, 'good'); return true;
}

// ---- fishing. The bite and the reeling happen on the player's own screen (src/fishing.js); this decides what can bite, and takes the catch ----
const waterKind = (x, y) => inPond(x, y) ? 'pond' : 'river';
function fishCanBite(id, x, y, m = S.min, w = S.weather, season = seasonOf()) {
  const f = FISH[id]; if (!f || !f.where.includes(waterKind(x, y)) || !f.seasons.includes(season)) return false;
  if (f.rain && w !== 'rain') return false; if (f.when === 'day' && (m < 360 || m >= 1140)) return false; if (f.when === 'night' && m < 1200) return false;
  return true;
}
function rollFish(x, y, r = Math.random) {
  const list = Object.keys(FISH).filter(id => fishCanBite(id, x, y)), sum = list.reduce((a, id) => a + FISH[id].w, 0); let k = r() * sum;
  for (const id of list) { k -= FISH[id].w; if (k <= 0) return id; } return list[0] || 'minnow';
}
// id: what was caught, or '' if it got away. Costs energy either way
function landFish(x, y, id, q) {
  if (!isWater(x, y) || !countOf('rod') || P.energy <= 0) return false;
  if (Math.hypot(x * TILE + 8 - P.x, y * TILE + 8 - P.y) > 4 * TILE) return false;
  spend('rod'); if (!id) return true;
  if (!fishCanBite(id, x, y)) return false;
  if (!give(id, 1, clamp(q | 0, 0, 2))) return false;
  const before = fishLevel(); P.fish = (P.fish || 0) + FISH[id].xp; S.stats.fish++;
  if (fishLevel() > before) Hook.toast(`Fishing level ${fishLevel()}: the bright part of the line is wider`, 'good');
  Hook.sfx('harvest'); Hook.fx('drop', x, y); Hook.fx('pop', x, y, { id }); return true;
}
