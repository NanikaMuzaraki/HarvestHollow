// A container is an array of slots; a slot is null or { id, n, q }.
const maxStack = id => ITEMS[id].kind === 'tool' || ITEMS[id].kind === 'weapon' ? 1 : 99;
// Adds as many as fit and returns how many were left over
function addTo(box, id, n = 1, q = 0) {
  for (const s of box) if (n && s && s.id === id && (s.q || 0) === q && s.n < maxStack(id)) { const k = Math.min(n, maxStack(id) - s.n); s.n += k; n -= k; }
  for (let i = 0; i < box.length && n; i++) if (!box[i]) { const k = Math.min(n, maxStack(id)); box[i] = { id, n: k, q }; n -= k; }
  return n;
}
function roomFor(box, id, q = 0) { return box.reduce((a, s) => a + (!s ? maxStack(id) : s.id === id && (s.q || 0) === q ? maxStack(id) - s.n : 0), 0); }
const countOf = (id, box = P.inv) => box.reduce((a, s) => a + (s && s.id === id ? s.n : 0), 0);
function takeFrom(box, id, n) { for (let i = 0; i < box.length && n; i++) { const s = box[i]; if (s && s.id === id) { const k = Math.min(n, s.n); s.n -= k; n -= k; if (!s.n) box[i] = null; } } return n; }
function takeSlot(box, i, n = 1) { const s = box[i]; s.n -= n; if (s.n <= 0) box[i] = null; }
// Everything the player picks up goes through here. False means the bag is full and nothing changed.
function give(id, n = 1, q = 0) {
  if (roomFor(P.inv, id, q) < n) { Hook.toast('Your bag is full'); return false; }
  addTo(P.inv, id, n, q); Hook.gain({ id, n, q }); return true;
}
function moveStack(from, i, to, n) {
  const s = from[i]; if (!s) return false;
  const want = Math.min(n || s.n, s.n), left = addTo(to, s.id, want, s.q || 0);
  if (left === want) return false;
  takeSlot(from, i, want - left); return true;
}
const canPay = cost => Object.entries(cost).every(([k, n]) => (k === 'coins' ? S.coins : countOf(k)) >= n);
function pay(cost) { if (!canPay(cost)) return false; for (const [k, n] of Object.entries(cost)) if (k === 'coins') S.coins -= n; else takeFrom(P.inv, k, n); return true; }
const recipeOpen = r => (!r.needEarned || S.earned >= r.needEarned) && (!r.needEng || engLevel() >= r.needEng);
function craft(r) {
  if (!recipeOpen(r) || !canPay(r.cost)) return false;
  if (roomFor(P.inv, r.id) < (r.n || 1)) { Hook.toast('Your bag is full'); return false; }
  pay(r.cost); give(r.id, r.n || 1); addEng(r.id === 'chest' || r.id === 'belt' ? 1 : 3); Hook.sfx('craft'); return true;
}
function buy(id, price, n = 1) {
  if (S.coins < price * n) { Hook.toast('Not enough coins'); return false; }
  if (!give(id, n)) return false;
  S.coins -= price * n; Hook.sfx('coin'); return true;
}
// Copper, then steel. Paid from the farm's coins and your own bag
function upgradeTool(id) {
  const l = toolLevel(id), next = TOOL_LEVELS[l + 1]; if (!next || !pay(next.cost)) return false;
  P.tools[id] = l + 1; if (id === 'can') P.water = canSize(); Hook.sfx('build'); Hook.toast(`${next.name} ${ITEMS[id].name.toLowerCase()}. ${TOOL_GAIN[id][l + 1]}`, 'good'); checkGoals(); return true;
}
// Puts something on, and pays for it the first time
function dress(part, id) {
  const it = wearItem(part, id); if (!it) return false;
  if (!ownsWear(P, part, id) && it.prize) { Hook.toast(`From the ${FESTIVALS.find(f => f.id === it.prize).name}`); return false; }
  if (!ownsWear(P, part, id)) { if (S.coins < it.price) { Hook.toast('Not enough coins'); return false; } S.coins -= it.price; P.owned.push(part + '.' + id); Hook.sfx('coin'); }
  P.wear[part] = id; P.dressed = 1; return true;
}
function eat(i, any) {                                       // any: also when not hungry (it heals you in the mine)
  const s = P.inv[i], e = s && ITEMS[s.id].eat; if (!e) return false;
  if (P.energy >= MAX_ENERGY && !any) { Hook.toast('You are not hungry'); return false; }
  P.energy = Math.min(MAX_ENERGY, P.energy + Math.round(e * (1 + (s.q || 0) * .25))); takeSlot(P.inv, i); Hook.sfx('eat'); return true;
}
