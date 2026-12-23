// "farm" is your own farm. "friend" is a copy of the last farm you visited, so a shared farm survives even if its owner is gone.
const SAVE_KEY = { farm: 'harvest-hollow-farm', friend: 'harvest-hollow-friend' };
let saveSlot = 'farm';
// The farm as text. Saved underground, you are put back where you went into the mine
function farmJSON() { const here = { x: P.x, y: P.y, dir: P.dir }; if (Mine.floor && Mine.back) Object.assign(P, Mine.back); try { return JSON.stringify(S); } finally { Object.assign(P, here); } }
function saveGame() {
  keepOutfit(); try { localStorage.setItem(SAVE_KEY[saveSlot], farmJSON()); return true; } catch (e) { Hook.toast('Saving failed: the browser would not store it', 'bad'); return false; }
}
const cleanText = (s, n) => String(s || '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, n);
// Accepts only something that really is one of our farms, and fills in anything a newer version has added. Also used on farms sent by a friend.
function readSave(text) {
  let d; try { d = JSON.parse(text); } catch (e) { return null; }
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  if (!isObj(d) || !(d.v >= 1 && d.v <= SAVE_V) || ![d.farmers, d.soil, d.objs, d.coop].every(isObj) || !Array.isArray(d.bin) || !Array.isArray(d.coop.hens) || !(d.day >= 1)) return null;
  if (![d.coins, d.min, d.day].every(Number.isFinite) || !Object.keys(d.farmers).length) return null;
  // Before the village and before the station, the map was narrower: tile keys counted OLD_MW tiles to a row
  if (d.v < SAVE_V) { const o = OLD_MW[Math.floor(d.v)], wide = q => Object.fromEntries(Object.entries(q).map(([k, v]) => [Math.floor(k / o) * MW + k % o, v])); d.soil = wide(d.soil); d.objs = wide(d.objs); }
  const oldS = S, oldP = P, oldId = myPid; const base = newGame(1); S = oldS; P = oldP; myPid = oldId;
  const out = {}; for (const k in base) out[k] = k in d ? d[k] : base[k];
  out.stats = { ...base.stats, ...d.stats }; out.beds = {}; out.v = SAVE_V;
  out.met = Object.fromEntries(Object.keys(isObj(d.met) ? d.met : {}).filter(id => Object.hasOwn(VILLAGERS, id) && d.met[id]).map(id => [id, 1]));
  out.requests = (Array.isArray(d.requests) ? d.requests : []).filter(q => isObj(q) && VILLAGERS[q.v] && Object.hasOwn(ITEMS, q.id) && q.n > 0 && q.n < 100 && q.pay > 0).slice(0, 3)
    .map(q => ({ v: q.v, id: q.id, n: Math.floor(q.n), pay: Math.floor(Math.min(q.pay, 1e5)), until: Math.floor(+q.until) || 0 }));
  const flag = v => v ? 1 : 0, love = v => clamp(+v || 0, 0, 100);
  out.house = clamp(Math.floor(+d.house) || 0, 0, HOUSE_LEVELS.length - 1);
  const lvl = v => clamp(Math.floor(+v) || 0, 0, HOUSE_LEVELS.length - 1), old = !Array.isArray(d.cabins); out.cabins = [0, 1, 2].map(i => old ? 0 : lvl(d.cabins[i]));
  out.story = clamp(Math.floor(+d.story) || 0, 0, STORY.length);
  out.deep = clamp(Math.floor(+d.deep) || 0, 0, MINE_BOTTOM); out.chests = Object.fromEntries(Object.keys(MINE_CHESTS).filter(f => isObj(d.chests) && d.chests[f]).map(f => [f, 1]));
  out.dug = {}; if (isObj(d.dug)) for (const f in d.dug) { const n = +f; if (Number.isInteger(n) && n >= 1 && n <= MINE_BOTTOM && Array.isArray(d.dug[f])) out.dug[n] = d.dug[f].filter(k => Number.isInteger(k) && k >= 0 && k < MINE_W * MINE_H).slice(0, MINE_W * MINE_H); }
  for (const b of ['coop', 'barn']) {                            // same keys in the same order as a new farm
    const h = isObj(d[b]) ? d[b] : {}, o = out[b] = { ...base[b] }; o.built = !!h.built; o.hay = clamp(Math.floor(+h.hay) || 0, 0, TROUGH); o.feeder = flag(h.feeder); o.collector = flag(h.collector);
    const list = b === 'coop' ? 'hens' : 'cows'; o[list] = Array.isArray(h[list]) ? h[list] : [];
  }
  out.coop.hens = out.coop.hens.slice(0, MAX_HENS).map(h => ({ name: cleanText(h.name, 14) || 'Hen', v: h.v % 3 || 0, love: love(h.love), petted: flag(h.petted) }));
  out.barn.cows = out.barn.cows.slice(0, MAX_COWS).map(c => ({ name: cleanText(c && c.name, 14) || 'Cow', v: (c && c.v) % 3 || 0, love: love(c && c.love), petted: flag(c && c.petted), milk: clamp((c && c.milk) | 0, 0, 3), kind: c && Object.hasOwn(BARN_KINDS, c.kind) ? c.kind : 'cow' }));
  const slot = s => s && Object.hasOwn(ITEMS, s.id) && s.n > 0 ? { id: s.id, n: Math.floor(+s.n), q: QUALITY[s.q] ? +s.q : 0 } : null;
  const clean = (box, size) => Array.from({ length: size }, (_, i) => slot(box && box[i]));
  out.bin = clean(out.bin, 30); out.farmers = {};
  for (const [id, f] of Object.entries(d.farmers)) {
    const g = newFarmer(cleanText(f.name, 14) || 'Farmer', f.look & 3, 0); g.home = clamp(Math.floor(+f.home) || 0, 0, 3); g.inv = clean(f.inv, INV_SLOTS);
    g.owned = cleanOwned(f.owned); g.wear = cleanWear(f.wear, g.look, g.owned); g.dressed = f.dressed ? 1 : 0;
    for (const k of ['x', 'y', 'energy', 'water']) if (Number.isFinite(f[k])) g[k] = f[k];
    for (const t of TOOLS) g.tools[t] = clamp((f.tools && f.tools[t]) | 0, 0, TOOL_LEVELS.length - 1); g.water = clamp(Math.floor(g.water), 0, canSize(g));
    if (['up', 'down', 'left', 'right'].includes(f.dir)) g.dir = f.dir;
    for (const k of ['fish', 'mined', 'slain']) g[k] = Math.max(0, Math.floor(+f[k]) || 0); g.armed = flag(f.armed);
    g.fest = {}; if (isObj(f.fest)) for (const q of FESTIVALS) if (Number.isInteger(f.fest[q.id]) && f.fest[q.id] > 0) g.fest[q.id] = f.fest[q.id];
    for (const v of Object.keys(isObj(f.friends) ? f.friends : {})) { const r = f.friends[v]; if (!Object.hasOwn(VILLAGERS, v) || !isObj(r)) continue; const n = k => Math.max(0, Math.floor(+r[k]) || 0); g.friends[v] = { p: clamp(n('p'), 0, HEART * heartRow(v, { friends: { [v]: { seen: n('seen') } } })), talk: n('talk'), gift: n('gift'), wk: n('wk'), gifts: clamp(n('gifts'), 0, 2), got: r.got ? 1 : 0, said: ['love', 'like', 'meh', 'hate', 'present', 'bouquet', 'yes'].includes(r.said) ? r.said : '', seen: clamp(n('seen'), 0, SCENES[v].length) }; }
    const free = id => isDateable(id, g) && ![g, ...Object.values(out.farmers)].some(q => marriedTo(id, q) || (q.promise && q.promise.id === id));
    if (isObj(f.dating)) for (const id of DATEABLE) if (f.dating[id] && isDateable(id, g)) g.dating[id] = 1;
    if (free(f.spouse)) { g.spouse = f.spouse; g.wed = Math.max(0, Math.floor(+f.wed) || 0); }
    g.open = flag(f.open); if (g.open && g.spouse && Array.isArray(f.more)) for (const q of f.more.slice(0, HOME_ROOM - 1)) if (isObj(q) && free(q.id) && Object.values(out.farmers).reduce((n, o) => n + (homeOf(o) === homeOf(g) ? partnersOf(o).length : 0), partnersOf(g).length) < HOME_ROOM) g.more.push({ id: q.id, day: Math.max(0, Math.floor(+q.day) || 0) });
    if (!g.spouse || g.open) if (isObj(f.promise) && free(f.promise.id) && Number.isInteger(f.promise.day)) g.promise = { id: f.promise.id, day: f.promise.day };
    g.sel = clamp(f.sel | 0, 0, HOTBAR - 1); out.farmers[id] = g;
  }
  for (const k in out.objs) {
    const o = out.objs[k], m = Object.hasOwn(MACHINES, o.t) && MACHINES[o.t];
    if (!m && !['tree', 'rock', 'twig', 'weed', 'egg', 'forage'].includes(o.t) || (o.t === 'forage' && !(Object.hasOwn(ITEMS, o.id) && FORAGE.flat().includes(o.id)))) delete out.objs[k];
    else if (o.t === 'belt') { o.d = clamp(o.d | 0, 0, 3); const it = o.item && slot({ ...o.item, n: 1 }); const f = o.item && o.item.from; o.item = it ? { id: it.id, q: it.q, from: Array.isArray(f) && f.length === 2 && f.every(v => [-1, 0, 1].includes(v)) ? [f[0], f[1]] : null } : null; }
    else if (m && m.slots) { o.items = clean(o.items, m.slots); if (o.t === 'planter') o.seed = ITEMS[o.seed] && ITEMS[o.seed].kind === 'seed' ? o.seed : ''; }
    else if (m && m.minutes) { if (o.in && !(Object.hasOwn(ITEMS, o.in.id) && m.make(o.in.id))) o.in = null; o.out = slot(o.out); }
  }
  for (const k in out.soil) { const c = out.soil[k].crop; if (c && !Object.hasOwn(CROPS, c.id)) out.soil[k].crop = null; }
  clearField(out);
  // On a shared farm from before everybody had a house, each visitor gets one as big as the farmhouse they shared
  if (old) { const own = out.farmers[d.owner] ? d.owner : Object.keys(out.farmers)[0]; for (const id in out.farmers) if (id !== own) { const f = out.farmers[id], i = settle(f, out); out.cabins[i - 1] = out.house; } }
  for (const k in out.objs) { const o = out.objs[k]; if (o.lv) o.lv = MACHINES[o.t] && MACHINES[o.t].lv ? 1 : undefined; if (o.lv === undefined) delete o.lv; }
  // A farm from before engineering gets the experience its machines would have earned
  out.eng = Number.isFinite(d.eng) ? Math.max(0, d.eng) : (out.stats.made || 0) * 2 + Object.values(out.objs).filter(o => MACHINES[o.t] && o.t !== 'chest').length * 3;
  return out;
}
// The pasture was open land before the barn came. On a farm from then, anything standing there is cleared, and anything built there is moved
// to the nearest free tile, with what is inside it
function clearField(s) {
  const free = (x, y) => openGround(x, y) && !s.objs[at(x, y)] && !(s.soil[at(x, y)] && s.soil[at(x, y)].crop);
  for (const k of Object.keys(s.soil)) if (inField(k % MW, Math.floor(k / MW))) delete s.soil[k];
  for (const k of Object.keys(s.objs)) {
    const x = k % MW, y = Math.floor(k / MW), o = s.objs[k]; if (!inField(x, y)) continue; delete s.objs[k];
    if (!MACHINES[o.t]) continue;
    search: for (let r = 1; r < 30; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && free(x + dx, y + dy)) { delete s.soil[at(x + dx, y + dy)]; s.objs[at(x + dx, y + dy)] = o; break search; }
  }
}
function storedSave(slot = 'farm') { try { const t = localStorage.getItem(SAVE_KEY[slot]); return t ? readSave(t) : null; } catch (e) { return null; } }
