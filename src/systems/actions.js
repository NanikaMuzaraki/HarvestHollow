// What a click (swing, plant, place) and E (interact) do on a tile. Player movement and timing live in src/player.js.
function spend(id) { P.energy = Math.max(0, P.energy - toolEnergy(id)); if (P.energy === 0) Hook.toast('You are worn out. Eat something or go to bed', 'bad'); }

// True if swinging this tool here would do something. Decides whether a click costs energy.
function toolWorks(id, x, y) {
  const o = objAt(x, y), s = soilAt(x, y);
  if (o && o.t === 'weed') return true;
  if (id === 'hoe') return s ? !!(s.crop && s.crop.dead) : !o && openGround(x, y);
  if (id === 'can') return isWater(x, y) || !!(s && !s.wet);
  if (id === 'axe') return !!o && (o.t === 'tree' || o.t === 'twig' || !!MACHINES[o.t]);
  if (id === 'pickaxe') return o ? o.t === 'rock' || !!MACHINES[o.t] : !!s && (!s.crop || !!s.crop.dead);
  return false;
}
function pullWeed(x, y) {
  delete S.objs[at(x, y)]; Hook.fx('leaf', x, y); Hook.sfx('rustle');
  if (hash2(x, y, S.day) < .3 && roomFor(P.inv, 'hay')) give('hay');
}
// One swing. Better tools hit harder, and the hoe, the can and the steel pickaxe work on more tiles at once (toolArea in src/data/items.js)
function swing(id, x, y, dir = P.dir) {
  if (!toolWorks(id, x, y)) return false;
  const o = objAt(x, y), k = at(x, y), hit = 1 + toolLevel(id), more = toolArea(id, x, y, dir).slice(1);
  if (o && o.t === 'weed') { pullWeed(x, y); if (id === 'hoe') for (const t of more) tillMore(t.x, t.y); return true; }
  if (id === 'can' && isWater(x, y)) { P.water = canSize(); Hook.sfx('fill'); Hook.fx('drop', x, y); return true; }
  if (id === 'can' && !P.water) { Hook.toast('The can is empty. Fill it at the pond or the stream'); return false; }
  if (o && MACHINES[o.t]) return pickUpObj(x, y);
  if (id === 'hoe') {
    if (soilAt(x, y)) soilAt(x, y).crop = null; else { S.soil[k] = { wet: S.weather === 'rain' ? 1 : 0, crop: null }; S.stats.tilled++; }
    Hook.sfx('hoe'); Hook.fx('dirt', x, y); for (const t of more) tillMore(t.x, t.y);
  } else if (id === 'can') {
    P.water--; waterTile(x, y); S.stats.watered++; Hook.sfx('water'); Hook.fx('drop', x, y);
    for (const t of more) { const q = soilAt(t.x, t.y); if (!P.water) break; if (q && !q.wet) { P.water--; waterTile(t.x, t.y); S.stats.watered++; Hook.fx('drop', t.x, t.y); } }
  }
  else if (id === 'pickaxe' && !o) { delete S.soil[k]; Hook.sfx('hoe'); Hook.fx('dirt', x, y); for (const t of more) { const q = soilAt(t.x, t.y); if (q && !objAt(t.x, t.y) && (!q.crop || q.crop.dead)) { delete S.soil[at(t.x, t.y)]; Hook.fx('dirt', t.x, t.y); } } }
  else if (o.t === 'twig') { if (!give('wood', 2)) return false; delete S.objs[k]; Hook.sfx('chop'); Hook.fx('wood', x, y); Hook.fx('pop', x, y, { id: 'wood' }); }
  else if (o.t === 'tree') {
    if (o.age < 9) { delete S.objs[k]; Hook.sfx('chop'); Hook.fx('leaf', x, y); }
    else if (o.hp > hit) { o.hp -= hit; Hook.sfx('chop'); Hook.fx('chop', x, y); }
    else { if (!give('wood', 8)) return false; delete S.objs[k]; Hook.sfx('fell'); Hook.fx('fell', x, y, o); Hook.fx('pop', x, y, { id: 'wood' }); }
  } else if (o.t === 'rock') {
    if (o.hp > hit) { o.hp -= hit; Hook.sfx('pick'); Hook.fx('stone', x, y); }
    else { if (!give('stone', 3)) return false; delete S.objs[k]; Hook.sfx('crack'); Hook.fx('stone', x, y, { big: 1 }); Hook.fx('pop', x, y, { id: 'stone' }); }
  }
  spend(id); return true;
}
// The extra tiles of a wide hoe: grass becomes soil, weeds are pulled, a withered crop is cleared. Nothing else is touched
function tillMore(x, y) {
  const o = objAt(x, y), s = soilAt(x, y);
  if (o && o.t === 'weed') return pullWeed(x, y);
  if (o) return; if (s) { if (s.crop && s.crop.dead) s.crop = null; return; }
  if (!openGround(x, y)) return; S.soil[at(x, y)] = { wet: S.weather === 'rain' ? 1 : 0, crop: null }; S.stats.tilled++; Hook.fx('dirt', x, y);
}
function plant(slot, x, y) {
  const s = soilAt(x, y), st = P.inv[slot]; if (!s || s.crop || !st) return false;
  const id = ITEMS[st.id].crop;
  if (CROPS[id].season !== seasonOf()) { Hook.toast(`${CROPS[id].name} only grows in ${SEASONS[CROPS[id].season].toLowerCase()}`); return false; }
  s.crop = { id, age: 0 }; takeSlot(P.inv, slot); S.stats.planted++; Hook.sfx('plant'); return true;
}
// What E would do on this tile: { text, act } or null. act is a function, or the name of a panel in src/ui/menus.js.
function interactAt(x, y) {
  if (!inMap(x, y)) return null;
  if (y >= OUT_H) return roomTarget(x, y);
  const o = objAt(x, y), s = soilAt(x, y);
  if (s && ripe(s.crop)) return { text: `Harvest ${CROPS[s.crop.id].name.toLowerCase()}`, act: () => harvest(x, y) };
  if (s && s.crop && s.crop.dead) return { text: 'Clear withered crop', act: () => { s.crop = null; Hook.fx('leaf', x, y); Hook.sfx('rustle'); } };
  if (o) {
    if (o.t === 'forage') return { text: `Pick ${ITEMS[o.id].name.toLowerCase()}`, low: 1, act: () => pickForage(x, y) };
    if (o.t === 'egg') return { text: 'Pick up egg', act: () => { if (give('egg', 1, o.q)) { delete S.objs[at(x, y)]; S.stats.eggs++; Hook.sfx('harvest'); Hook.fx('pop', x, y, { id: 'egg' }); } } };
    if (o.t === 'weed') return { text: 'Pull weeds', low: 1, act: () => pullWeed(x, y) };
    if (o.t === 'chest') return { text: 'Open chest', act: 'chest', k: at(x, y) };
    if (o.t === 'belt') return { text: 'Turn belt', act: () => { o.d = (o.d + 1) % 4; Hook.sfx('click'); } };
    if (MACHINES[o.t] && !MACHINES[o.t].minutes && !/^sprinkler/.test(o.t)) return { text: `Look at ${MACHINES[o.t].name.toLowerCase()}`, act: 'machine', k: at(x, y) };
    if (MACHINES[o.t] && MACHINES[o.t].minutes) {
      const k = at(x, y), h = held();
      if (o.out) return { text: `Take ${ITEMS[o.out.id].name}`, act: () => emptyMachine(k) };
      if (!o.in && h && accepts(o, h.id)) return { text: `Put in ${ITEMS[h.id].name.toLowerCase()}`, act: () => loadMachine(k, P.sel) };
      return { text: `Look at ${MACHINES[o.t].name.toLowerCase()}`, act: 'machine', k };
    }
  }
  const hd = homeDoor(x, y); if (hd >= 0) return { text: hd === homeOf(P) ? 'Go inside' : `Visit ${homeTitle(hd).replace(/^The/, 'the')}`, act: 'door', go: () => Door.enter(HOMES[hd]) };
  for (let i = 1; i < 4; i++) if (inRect(HOME_AT[i], x, y) && homeStands(i)) return { text: homeTitle(i) };
  if (inRect(PLACE.bin, x, y)) return { text: 'Open shipping bin', act: 'bin' };
  if (inRect(PLACE.stall, x, y)) return shopOpen() ? { text: 'Talk to Elara', act: 'shop' } : { text: 'Closed. Elara is here from 8 AM to 6 PM' };
  if (inRect(PLACE.coop, x, y)) return { text: S.coop.built ? 'Look in the coop' : 'Look at the ruined coop', act: 'coop' };
  if (inRect(PLACE.barn, x, y)) return { text: S.barn.built ? 'Look in the barn' : 'Look at the old barn', act: 'barn' };
  if (inRect(PLACE.bridgeSign, x, y) || (!S.bridge && onBridge(x, y))) return S.bridge ? { text: 'Read sign', act: 'southsign' } : { text: 'Look at the broken bridge', act: 'bridge' };
  if (inRect(PLACE.roadSign, x, y) || inRect(PLACE.villageSign, x, y)) return { text: 'Read sign', act: 'roadsign' };
  if (inRect(PLACE.southSign, x, y)) return { text: 'Read sign', act: 'banksign' };
  if (inRect(PLACE.cat, x, y)) return { text: 'Pet the cat', act: () => { Hook.sfx('purr'); Hook.toast('The cat allows it', 'good'); } };
  if (inRect(PLACE.board, x, y)) return { text: 'Read the request board', act: 'board' };
  if (inRect(PLACE.cave, x, y)) return { text: 'Go into the mine', act: 'cave' };
  if (inRect(PLACE.forestSign, x, y)) return { text: 'Read sign', act: 'forestsign' };
  const st = stationTarget(x, y); if (st) return st;
  for (const h of VILLAGE_HOUSES) if (x === PLACE[h].door[0] && y === PLACE[h].door[1] - 1) return { text: lockedUp(h) ? h === 'hall' ? 'Look at the boarded hall' : 'Locked for the night' : `Go into ${HOUSE_NAMES[h].replace(/^The /, 'the ')}`, act: 'door', go: () => Door.enter(h) };
  for (const h of VILLAGE_HOUSES) if (inRect(PLACE[h], x, y)) return { text: `Look at ${HOUSE_NAMES[h].toLowerCase()}`, act: 'vhouse', k: h };
  return null;
}
function fixBridge() { if (S.bridge || !pay(BRIDGE_COST)) return false; S.bridge = true; Hook.sfx('build'); checkGoals(); return true; }
