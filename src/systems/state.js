// S is the farm and the whole save: plain JSON, nothing else needs storing. Everyone in a co-op game has a copy; only the leader changes it.
// S.farmers holds what belongs to one person (bag, energy, water in the can, clothes, where they stand).
// P is the farmer the rules are working for. That is the local player, except while the leader carries out a friend's command (src/net/commands.js).
const SAVE_V = 2, INV_SLOTS = 30, HOTBAR = 10, MAX_ENERGY = 100, CAN_SIZE = 20;
let S = null, P = null, myPid = '';
function newFarmer(name, look, seeds) {
  const f = { name, look, wear: { ...FIRST_WEAR[look & 3] }, owned: [], dressed: 0, inv: new Array(INV_SLOTS).fill(null), sel: 0, energy: MAX_ENERGY, water: CAN_SIZE, tools: { hoe: 0, can: 0, axe: 0, pickaxe: 0 }, friends: {}, fish: 0, mined: 0, slain: 0, armed: 0, fest: {}, dating: {}, promise: null, spouse: '', wed: 0, more: [], open: 0, home: 0, x: PLACE.start.x * TILE + 16, y: PLACE.start.y * TILE + 10 + look * 4, dir: 'down' };
  ['hoe', 'can', 'axe', 'pickaxe'].forEach((id, i) => { f.inv[i] = { id, n: 1, q: 0 }; });
  f.inv[4] = { id: 'turnip_seed', n: seeds, q: 0 };
  return f;
}
function newGame(seed = Math.floor(Math.random() * 1e9), pid = 'solo', name = 'Farmer') {
  S = {
    v: SAVE_V, id: seed.toString(36) + Date.now().toString(36), seed, owner: pid, day: 1, min: 360, weather: 'sun', next: 'sun', coins: 300, earned: 0, xp: 0, eng: 0,
    farmers: { [pid]: newFarmer(name, 0, 10) }, beds: {}, soil: {}, objs: {}, bin: new Array(30).fill(null),
    coop: { built: false, hay: 0, hens: [], feeder: 0, collector: 0 }, barn: { built: false, hay: 0, cows: [], feeder: 0, collector: 0 }, bridge: false, goals: {}, met: {}, requests: [], dug: {}, deep: 0, chests: {}, house: 0, cabins: [0, 0, 0], story: 0,
    stats: { tilled: 0, planted: 0, watered: 0, harvested: 0, shipped: 0, nights: 0, sprinklers: 0, eggs: 0, made: 0, autoMade: 0, milk: 0, belted: 0, robotPicked: 0, robotSown: 0, fish: 0, gifts: 0, requests: 0, forage: 0, rocks: 0, ore: 0, slain: 0, bars: 0, cooked: 0, ribbons: 0, scenes: 0, dates: 0, weddings: 0 }
  };
  be(pid);
  const r = mulberry(seed);
  for (let y = 4; y < OUT_H - 3; y++) for (let x = 3; x < MW - 3; x++) {
    if (!openGround(x, y)) continue;
    const nearHouse = Math.abs(x - 24) < 6 && y < 14, south = y > 33, wild = noise2(x * .22, y * .22, seed % 997), k = r();
    if (nearHouse) { if (k < .06) S.objs[at(x, y)] = { t: 'weed', v: Math.floor(r() * 3) }; continue; }
    const m = (south ? 1.3 : 1) * (.45 + wild);
    if (k < .035 * m) S.objs[at(x, y)] = { t: 'tree', hp: 3, v: Math.floor(r() * 3), age: 9 };
    else if (k < .085 * m) S.objs[at(x, y)] = { t: 'rock', hp: 2, v: Math.floor(r() * 2) };
    else if (k < .125 * m) S.objs[at(x, y)] = { t: 'twig', v: Math.floor(r() * 2) };
    else if (k < .3 * m) S.objs[at(x, y)] = { t: 'weed', v: Math.floor(r() * 3) };
  }
  spawnForage(r);
  return S;
}
function be(pid) { myPid = pid; P = S.farmers[pid]; }
// Which farmer of a loaded farm am I? Mine if I have one there, otherwise the owner (a farm brought over from another computer)
function takeSeat(pid) { be(S.farmers[pid] ? pid : S.farmers[S.owner] ? S.owner : Object.keys(S.farmers)[0]); }
const seasonOf = (day = S.day) => Math.floor((day - 1) / DAYS_IN_SEASON) % 4;
const dayOfSeason = (day = S.day) => (day - 1) % DAYS_IN_SEASON + 1;
const yearOf = (day = S.day) => Math.floor((day - 1) / (DAYS_IN_SEASON * 4)) + 1;
const farmLevel = () => Math.min(10, Math.floor(Math.sqrt(S.xp / 12)));
const levelXp = l => 12 * l * l;
const held = () => P.inv[P.sel];

function checkGoals() {
  for (const g of GOALS) if (!S.goals[g.id] && g.now(S) >= g.max) { S.goals[g.id] = 1; S.coins += g.reward; Hook.goal(g.id); }
}
const currentGoal = () => GOALS.find(g => !S.goals[g.id]);
