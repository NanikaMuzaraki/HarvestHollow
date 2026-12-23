// Every change to the farm is a command. Alone, or as the leader of a co-op game, it runs here at once. A friend's browser sends it to the leader instead,
// who runs it for that friend and sends back what changed. So: never change S from the UI, always add a command.
const DIRS = ['up', 'down', 'left', 'right'];
const int = (v, max) => Number.isInteger(v) && v >= 0 && v < max;
const tileOK = (x, y) => int(x, MW) && int(y, OUT_H);
const COMMANDS = {
  swing: (id, x, y, dir) => tileOK(x, y) && ITEMS[id] && ITEMS[id].kind === 'tool' && P.energy > 0 && countOf(id) > 0 && swing(id, x, y, DIRS.includes(dir) ? dir : P.dir),
  plant: (i, x, y) => tileOK(x, y) && int(i, INV_SLOTS) && P.inv[i] && ITEMS[P.inv[i].id].kind === 'seed' && plant(i, x, y),
  place: (i, x, y, dir) => { if (!tileOK(x, y) || !int(i, INV_SLOTS) || !P.inv[i] || ITEMS[P.inv[i].id].kind !== 'place' || (MACHINES[P.inv[i].id].solid && someoneOn(x, y))) return; if (placeObj(P.inv[i].id, x, y, DIRS.includes(dir) ? dir : P.dir)) takeSlot(P.inv, i); },
  touch: (x, y, sel) => { if (!tileOK(x, y) || !int(sel, HOTBAR)) return; P.sel = sel; const a = interactAt(x, y); if (a && typeof a.act === 'function') a.act(); },
  swap: (i, j) => {
    if (!int(i, INV_SLOTS) || !int(j, INV_SLOTS) || i === j) return; const a = P.inv[i], b = P.inv[j]; if (!a) return;
    if (b && a.id === b.id && a.q === b.q && maxStack(a.id) > 1) { const k = Math.min(a.n, maxStack(a.id) - b.n); b.n += k; a.n -= k; if (!a.n) P.inv[i] = null; } else { P.inv[i] = b; P.inv[j] = a; }
  },
  store: (k, i, n) => { const c = S.objs[k]; if (c && c.items && (c.t === 'chest' || c.t === 'planter' && P.inv[i] && ITEMS[P.inv[i].id].kind === 'seed') && int(i, INV_SLOTS) && P.inv[i] && ITEMS[P.inv[i].id].kind !== 'tool') if (!moveStack(P.inv, i, c.items, n)) Hook.toast('It is full'); },
  fetch: (k, i, n) => { const c = S.objs[k]; if (c && c.items && int(i, c.items.length) && c.items[i] && !moveStack(c.items, i, P.inv, n)) Hook.toast('Your bag is full'); },
  ship: (i, n) => { if (!int(i, INV_SLOTS) || !P.inv[i]) return; if (!ITEMS[P.inv[i].id].sell) return Hook.toast('Nobody would buy that'); if (!moveStack(P.inv, i, S.bin, n)) Hook.toast('The bin is full'); },
  unship: (i, n) => { if (int(i, S.bin.length) && S.bin[i] && !moveStack(S.bin, i, P.inv, n)) Hook.toast('Your bag is full'); },
  craft: i => RECIPES[i] && craft(RECIPES[i]),
  buy: (id, n) => {
    if (!shopOpen()) return Hook.toast('Elara has gone home'); if (!int(n, 100) || !n) return;
    const sup = SHOP_SUPPLIES.find(s => s.id === id), crop = Object.keys(CROPS).find(c => c + '_seed' === id && CROPS[c].season === seasonOf());
    if (sup) buy(id, sup.price, n); else if (crop) buy(id, CROPS[crop].seed, n);
  },
  hen: () => shopOpen() && buyAnimal('coop'), buycow: (kind = 'cow') => shopOpen() && buyAnimal('barn', kind),
  coop: () => rebuild('coop'), barn: () => rebuild('barn'), bridge: () => fixBridge(),
  trough: (b = 'coop') => { if (!HOUSES[b] || !S[b].built) return; const n = fillTrough(b); Hook.toast(n ? `${n} hay in the trough` : S[b].hay >= TROUGH ? 'The trough is full' : 'You have no hay. Elara sells it'); },
  pet: (i, b = 'coop') => { const a = HOUSES[b] && HOUSES[b].list(S)[i]; if (a) Hook.toast(petAnimal(a, b) ? `${a.name} likes that` : `${a.name} has been petted today`, 'good'); },
  milk: i => { const c = S.barn.cows[i]; if (c && !milkCow(c)) Hook.toast(c.milk ? 'Your bag is full' : `${c.name} has nothing to give yet. ${barnKind(c).gives}, after a night with hay`); },
  tend: i => { const c = S.barn.cows[i]; if (!c || !cowsOut()) return; const p = cowPos(i); if (Math.hypot(p.x - P.x, p.y - P.y) > 40) return; if (c.milk) milkCow(c, Math.floor(p.x / TILE), Math.floor(p.y / TILE) - 1); else COMMANDS.pet(i, 'barn'); },
  upgrade: (b, what) => HOUSES[b] && Object.hasOwn(UPGRADES, what) && buyUpgrade(b, what),
  tool: id => { if (!TOOLS.includes(id)) return; if (!atWork('rowan') || !nearVillager('rowan')) return Hook.toast('Rowan upgrades tools at the forge, 8 AM to 6 PM'); upgradeTool(id); },
  talk: id => Object.hasOwn(VILLAGERS, id) && talkTo(id),
  gift: (id, i) => Object.hasOwn(VILLAGERS, id) && int(i, INV_SLOTS) && giveGift(id, i),
  vbuy: (shop, id, n) => Object.hasOwn(VSHOPS, shop) && int(n, 100) && n > 0 && shopBuy(shop, id, n),
  deliver: i => int(i, 3) && finishRequest(i),
  // friendship and more. n: which scene, a: which answer
  scene: (id, n, a) => Object.hasOwn(SCENES, id) && int(n, 9) && int(a, 3) && watchScene(id, n, a),
  tale: (n, a) => int(n, STORY.length) && int(a, 3) && tellStory(n, a),
  bouquet: id => Object.hasOwn(VILLAGERS, id) && giveBouquet(id),
  hearth: w => typeof w === 'string' && w.length <= 40 && openHearth(w),
  part: id => Object.hasOwn(VILLAGERS, id) && partWays(id),
  propose: id => Object.hasOwn(VILLAGERS, id) && propose(id),
  fish: (x, y, id, q) => tileOK(x, y) && (id === '' || Object.hasOwn(FISH, id)) && landFish(x, y, id, q),
  // the mine. floor: 1 to MINE_BOTTOM; k: a tile of that floor
  mine: floor => enterMine(floor),
  mhit: (floor, k, broke) => int(floor, MINE_BOTTOM + 1) && floor > 0 && int(k, MINE_W * MINE_H) && mineHit(floor, k, !!broke),
  mloot: (kind, floor) => Object.hasOwn(MONSTERS, kind) && monsterLoot(kind, floor),
  mchest: floor => Number.isInteger(floor) && Object.hasOwn(MINE_CHESTS, floor) && openMineChest(floor),
  faint: () => faint(),
  // cooking, the farmhouse, festivals
  cook: id => Object.hasOwn(DISHES, id) && cook(id),
  house: () => buildHouse(),
  fenter: i => int(i, INV_SLOTS) && enterFestival(i),
  festhat: () => buyFestHat(),
  wear: (part, id) => dress(part, id),
  eat: (i, any) => int(i, INV_SLOTS) && eat(i, !!any),
  machine: (k, what, v) => { const m = S.objs[k]; if (!m || !MACHINES[m.t]) return; if (MACHINES[m.t].minutes && (what === 'on' || what === 'auto')) m[what] = m[what] ? 0 : 1; if (m.t === 'planter' && what === 'seed' && (v === '' || (ITEMS[v] && ITEMS[v].kind === 'seed'))) m.seed = v; },
  improve: k => improveMachine(k),
  take: k => { const m = S.objs[k]; if (m && m.out) emptyMachine(+k); },
  bed: on => { if (on) S.beds[pidOf(P)] = S.min; else delete S.beds[pidOf(P)]; }
};
const pidOf = f => Object.keys(S.farmers).find(id => S.farmers[id] === f);
const someoneOn = (x, y) => Co.present().some(id => { const f = S.farmers[id]; return f && f.x > x * TILE - 5 && f.x < (x + 1) * TILE + 5 && f.y > y * TILE - 1 && f.y < (y + 1) * TILE + 6; });

// The one way in for the UI and the player
function run(name, ...args) {
  if (Co.guest()) return Co.ask(name, args);
  COMMANDS[name](...args); afterCommand();
}
function runFor(pid, name, args) {                          // the leader, for a friend
  if (!S.farmers[pid] || !Object.hasOwn(COMMANDS, name) || !Array.isArray(args)) return;
  const me = P; P = S.farmers[pid];
  try { COMMANDS[name](...args); } catch (e) { console.warn('Command failed', name, e); } finally { P = me; }
  afterCommand();
}
function afterCommand() {
  checkGoals(); Co.dirty = true; UI.dirty = true;
  const here = Co.present(); if (here.length && here.every(id => id in S.beds)) finishDay();
}
function finishDay() {
  Snd.hush = true; const rep = endDay(Co.present()); Snd.hush = false;
  Co.dirty = true; Co.flush(); Co.tell('day', rep); Game.morning(rep);
}
