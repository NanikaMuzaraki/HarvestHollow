// What a click (swing, plant, place) and E (interact) do on a tile. Player movement and timing live in src/player.js.
function spend(id) { P.energy = Math.max(0, P.energy - ITEMS[id].energy); if (P.energy === 0) Hook.toast('You are worn out. Eat something or go to bed', 'bad'); }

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
function swing(id, x, y) {
  if (!toolWorks(id, x, y)) return false;
  const o = objAt(x, y), k = at(x, y);
  if (o && o.t === 'weed') { pullWeed(x, y); return true; }
  if (id === 'can' && isWater(x, y)) { P.water = CAN_SIZE; Hook.sfx('fill'); Hook.fx('drop', x, y); return true; }
  if (id === 'can' && !P.water) { Hook.toast('The can is empty. Fill it at the pond or the stream'); return false; }
  if (o && MACHINES[o.t]) return pickUpObj(x, y);
  if (id === 'hoe') {
    if (soilAt(x, y)) soilAt(x, y).crop = null; else { S.soil[k] = { wet: S.weather === 'rain' ? 1 : 0, crop: null }; S.stats.tilled++; }
    Hook.sfx('hoe'); Hook.fx('dirt', x, y);
  } else if (id === 'can') { P.water--; waterTile(x, y); S.stats.watered++; Hook.sfx('water'); Hook.fx('drop', x, y); }
  else if (id === 'pickaxe' && !o) { delete S.soil[k]; Hook.sfx('hoe'); Hook.fx('dirt', x, y); }
  else if (o.t === 'twig') { if (!give('wood', 2)) return false; delete S.objs[k]; Hook.sfx('chop'); Hook.fx('wood', x, y); }
  else if (o.t === 'tree') {
    if (o.age < 9) { delete S.objs[k]; Hook.sfx('chop'); Hook.fx('leaf', x, y); }
    else if (o.hp > 1) { o.hp--; Hook.sfx('chop'); Hook.fx('chop', x, y); }
    else { if (!give('wood', 8)) return false; delete S.objs[k]; Hook.sfx('fell'); Hook.fx('fell', x, y, o); }
  } else if (o.t === 'rock') {
    if (o.hp > 1) { o.hp--; Hook.sfx('pick'); Hook.fx('stone', x, y); }
    else { if (!give('stone', 3)) return false; delete S.objs[k]; Hook.sfx('crack'); Hook.fx('stone', x, y); }
  }
  spend(id); return true;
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
  const o = objAt(x, y), s = soilAt(x, y);
  if (s && ripe(s.crop)) return { text: `Harvest ${CROPS[s.crop.id].name.toLowerCase()}`, act: () => harvest(x, y) };
  if (s && s.crop && s.crop.dead) return { text: 'Clear withered crop', act: () => { s.crop = null; Hook.fx('leaf', x, y); Hook.sfx('rustle'); } };
  if (o) {
    if (o.t === 'egg') return { text: 'Pick up egg', act: () => { if (give('egg', 1, o.q)) { delete S.objs[at(x, y)]; S.stats.eggs++; Hook.sfx('harvest'); } } };
    if (o.t === 'weed') return { text: 'Pull weeds', low: 1, act: () => pullWeed(x, y) };
    if (o.t === 'chest') return { text: 'Open chest', act: 'chest', k: at(x, y) };
    if (MACHINES[o.t] && MACHINES[o.t].minutes) {
      const k = at(x, y), h = held();
      if (o.out) return { text: `Take ${ITEMS[o.out.id].name}`, act: () => emptyMachine(k) };
      if (!o.in && h && accepts(o, h.id)) return { text: `Put in ${ITEMS[h.id].name.toLowerCase()}`, act: () => loadMachine(k, P.sel) };
      return { text: `Look at ${MACHINES[o.t].name.toLowerCase()}`, act: 'machine', k };
    }
  }
  if (x === PLACE.door.x && y === PLACE.door.y) return { text: 'Go to bed', act: 'bed' };
  if (inRect(PLACE.bin, x, y)) return { text: 'Open shipping bin', act: 'bin' };
  if (inRect(PLACE.stall, x, y)) return shopOpen() ? { text: 'Talk to Elara', act: 'shop' } : { text: 'Closed. Elara is here from 8 AM to 6 PM' };
  if (inRect(PLACE.coop, x, y)) return S.coop.built ? { text: `Fill trough (${S.coop.hay} of ${TROUGH} hay)`, act: 'trough' } : { text: 'Look at the ruined coop', act: 'coop' };
  if (inRect(PLACE.bridgeSign, x, y) || (!S.bridge && onBridge(x, y))) return S.bridge ? { text: 'Read sign', act: 'southsign' } : { text: 'Look at the broken bridge', act: 'bridge' };
  if (inRect(PLACE.roadSign, x, y)) return { text: 'Read sign', act: 'roadsign' };
  return null;
}
function fixBridge() { if (S.bridge || !pay(BRIDGE_COST)) return false; S.bridge = true; Hook.sfx('build'); checkGoals(); return true; }
