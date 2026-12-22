// "farm" is your own farm. "friend" is a copy of the last farm you visited, so a shared farm survives even if its owner is gone.
const SAVE_KEY = { farm: 'harvest-hollow-farm', friend: 'harvest-hollow-friend' };
let saveSlot = 'farm';
function saveGame() {
  keepOutfit(); try { localStorage.setItem(SAVE_KEY[saveSlot], JSON.stringify(S)); return true; } catch (e) { Hook.toast('Saving failed: the browser would not store it', 'bad'); return false; }
}
const cleanText = (s, n) => String(s || '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, n);
// Accepts only something that really is one of our farms, and fills in anything a newer version has added. Also used on farms sent by a friend.
function readSave(text) {
  let d; try { d = JSON.parse(text); } catch (e) { return null; }
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  if (!isObj(d) || !(d.v >= 1 && d.v <= SAVE_V) || ![d.farmers, d.soil, d.objs, d.coop].every(isObj) || !Array.isArray(d.bin) || !Array.isArray(d.coop.hens) || !(d.day >= 1)) return null;
  if (![d.coins, d.min, d.day].every(Number.isFinite) || !Object.keys(d.farmers).length) return null;
  const oldS = S, oldP = P, oldId = myPid; const base = newGame(1); S = oldS; P = oldP; myPid = oldId;
  const out = {}; for (const k in base) out[k] = k in d ? d[k] : base[k];
  out.stats = { ...base.stats, ...d.stats }; out.beds = {};
  const flag = v => v ? 1 : 0, love = v => clamp(+v || 0, 0, 100);
  for (const b of ['coop', 'barn']) {                            // same keys in the same order as a new farm
    const h = isObj(d[b]) ? d[b] : {}, o = out[b] = { ...base[b] }; o.built = !!h.built; o.hay = clamp(Math.floor(+h.hay) || 0, 0, TROUGH); o.feeder = flag(h.feeder); o.collector = flag(h.collector);
    const list = b === 'coop' ? 'hens' : 'cows'; o[list] = Array.isArray(h[list]) ? h[list] : [];
  }
  out.coop.hens = out.coop.hens.slice(0, MAX_HENS).map(h => ({ name: cleanText(h.name, 14) || 'Hen', v: h.v % 3 || 0, love: love(h.love), petted: flag(h.petted) }));
  out.barn.cows = out.barn.cows.slice(0, MAX_COWS).map(c => ({ name: cleanText(c && c.name, 14) || 'Cow', v: (c && c.v) % 3 || 0, love: love(c && c.love), petted: flag(c && c.petted), milk: clamp((c && c.milk) | 0, 0, 3) }));
  const slot = s => s && Object.hasOwn(ITEMS, s.id) && s.n > 0 ? { id: s.id, n: Math.floor(+s.n), q: QUALITY[s.q] ? +s.q : 0 } : null;
  const clean = (box, size) => Array.from({ length: size }, (_, i) => slot(box && box[i]));
  out.bin = clean(out.bin, 30); out.farmers = {};
  for (const [id, f] of Object.entries(d.farmers)) {
    const g = newFarmer(cleanText(f.name, 14) || 'Farmer', f.look & 3, 0); g.inv = clean(f.inv, INV_SLOTS);
    g.owned = cleanOwned(f.owned); g.wear = cleanWear(f.wear, g.look, g.owned); g.dressed = f.dressed ? 1 : 0;
    for (const k of ['x', 'y', 'energy', 'water']) if (Number.isFinite(f[k])) g[k] = f[k];
    for (const t of TOOLS) g.tools[t] = clamp((f.tools && f.tools[t]) | 0, 0, TOOL_LEVELS.length - 1); g.water = clamp(Math.floor(g.water), 0, canSize(g));
    if (['up', 'down', 'left', 'right'].includes(f.dir)) g.dir = f.dir;
    g.sel = clamp(f.sel | 0, 0, HOTBAR - 1); out.farmers[id] = g;
  }
  for (const k in out.objs) {
    const o = out.objs[k], m = Object.hasOwn(MACHINES, o.t) && MACHINES[o.t];
    if (!m && !['tree', 'rock', 'twig', 'weed', 'egg'].includes(o.t)) delete out.objs[k];
    else if (o.t === 'belt') { o.d = clamp(o.d | 0, 0, 3); const it = o.item && slot({ ...o.item, n: 1 }); const f = o.item && o.item.from; o.item = it ? { id: it.id, q: it.q, from: Array.isArray(f) && f.length === 2 && f.every(v => [-1, 0, 1].includes(v)) ? [f[0], f[1]] : null } : null; }
    else if (m && m.slots) { o.items = clean(o.items, m.slots); if (o.t === 'planter') o.seed = ITEMS[o.seed] && ITEMS[o.seed].kind === 'seed' ? o.seed : ''; }
    else if (m && m.minutes) { if (o.in && !(Object.hasOwn(ITEMS, o.in.id) && m.make(o.in.id))) o.in = null; o.out = slot(o.out); }
  }
  for (const k in out.soil) { const c = out.soil[k].crop; if (c && !Object.hasOwn(CROPS, c.id)) out.soil[k].crop = null; }
  clearField(out);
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
