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
  out.stats = { ...base.stats, ...d.stats }; out.coop = { ...base.coop, ...d.coop }; out.beds = {};
  out.coop.hens = out.coop.hens.slice(0, MAX_HENS).map(h => ({ name: cleanText(h.name, 14) || 'Hen', v: h.v % 3 || 0, love: clamp(+h.love || 0, 0, 100), petted: h.petted ? 1 : 0 }));
  const slot = s => s && Object.hasOwn(ITEMS, s.id) && s.n > 0 ? { id: s.id, n: Math.floor(+s.n), q: QUALITY[s.q] ? +s.q : 0 } : null;
  const clean = (box, size) => Array.from({ length: size }, (_, i) => slot(box && box[i]));
  out.bin = clean(out.bin, 30); out.farmers = {};
  for (const [id, f] of Object.entries(d.farmers)) {
    const g = newFarmer(cleanText(f.name, 14) || 'Farmer', f.look & 3, 0); g.inv = clean(f.inv, INV_SLOTS);
    g.owned = cleanOwned(f.owned); g.wear = cleanWear(f.wear, g.look, g.owned); g.dressed = f.dressed ? 1 : 0;
    for (const k of ['x', 'y', 'energy', 'water']) if (Number.isFinite(f[k])) g[k] = f[k];
    if (['up', 'down', 'left', 'right'].includes(f.dir)) g.dir = f.dir;
    g.sel = clamp(f.sel | 0, 0, HOTBAR - 1); out.farmers[id] = g;
  }
  for (const k in out.objs) {
    const o = out.objs[k], m = Object.hasOwn(MACHINES, o.t) && MACHINES[o.t];
    if (!m && !['tree', 'rock', 'twig', 'weed', 'egg'].includes(o.t)) delete out.objs[k];
    else if (m && m.slots) o.items = clean(o.items, m.slots);
    else if (m && m.minutes) { if (o.in && !Object.hasOwn(CROPS, o.in.id)) o.in = null; o.out = slot(o.out); }
  }
  for (const k in out.soil) { const c = out.soil[k].crop; if (c && !Object.hasOwn(CROPS, c.id)) out.soil[k].crop = null; }
  return out;
}
function storedSave(slot = 'farm') { try { const t = localStorage.getItem(SAVE_KEY[slot]); return t ? readSave(t) : null; } catch (e) { return null; } }
