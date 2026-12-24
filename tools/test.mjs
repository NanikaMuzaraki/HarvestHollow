// Plays the first-version loop in the real game, with real keys and clicks: node tools/test.mjs [folder for screenshots]
// Shortcuts: the farmer is put next to things instead of walking there, coins and wood are topped up, and the clock is pushed forward.
import { launch, sleep } from './shot.mjs'; import { pathToFileURL, fileURLToPath } from 'node:url'; import { mkdirSync } from 'node:fs'; import { join } from 'node:path';
const url = pathToFileURL(fileURLToPath(new URL('../index.html', import.meta.url))).href, shots = process.argv[2]; if (shots) mkdirSync(shots, { recursive: true });
let bad = 0; const check = (name, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || more === '' ? '' : '  -> ' + JSON.stringify(more)}`); };
const b = await launch();
try {
  const p = await b.page(url), ev = p.eval, shot = async n => { if (shots) await p.shot(join(shots, n + '.png')); };
  const tap = async (sel, button) => {
    const r = await ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y); return { x, y, off: e.disabled, hit: !!top && (e === top || e.contains(top)) }; })()`);
    if (!r || r.off || !r.hit) throw new Error(`Cannot click ${sel}: ${JSON.stringify(r)}`); await p.click(r.x, r.y, button); await sleep(120);
  };
  const stand = async (x, y, dir = 'down') => { await ev(`P.x = ${x} * TILE + 8; P.y = ${y} * TILE + 12; P.dir = '${dir}'; View.camera(P.x, P.y, 0)`); await sleep(60); };
  // On a busy computer the browser can stall, so actions are waited for instead of timed
  const until = async (x, ms = 4000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await ev(x)) return true; await sleep(40); } return false; };
  const settle = async () => { await sleep(60); await until('!Me.swing && Me.hit && !Me.wait'); await sleep(60); };
  const hold = async (code, x, ms = 4000) => { const end = Date.now() + ms; do await p.key(code, 150); while (Date.now() < end && !await ev(x)); };   // real presses until it gets there
  const clickTile = async (x, y, button) => { const [a, c] = await ev(`View.screen(${x} * TILE + 8, ${y} * TILE + 8)`); await p.click(a, c, button); await settle(); };
  const choose = async id => { const i = await ev(`P.inv.findIndex(s => s && s.id === '${id}')`); if (i < 0 || i > 9) throw new Error(`${id} is not in the hotbar (${i})`); await p.key('Digit' + (i + 1) % 10); };
  const panel = () => ev('UI.panel'), have = id => ev(`countOf('${id}')`), slotOf = (box, id) => ev(`${box}.findIndex(s => s && s.id === '${id}')`);
  const night = async () => { await stand(await ev(`S.house > 1 ? 3 : 2`), 79, 'left'); await p.key('KeyE'); if (await panel() !== 'bed') throw new Error('No bed panel, but ' + await panel()); await tap('[data-do=sleep]'); if (await panel() !== 'morning') throw new Error('No morning report'); await sleep(800); };
  const wake = async () => { await tap('#panel [data-do=close]'); await sleep(100); };
  const hours = h => ev(`for (let i = 0; i < ${h} * 6; i++) { runClock(7); } checkGoals(); UI.dirty = true`);

  // ---- title, new farm, walking ----
  await shot('01-title'); check('title shows', await ev(`!Game.on && !!document.querySelector('[data-do=new]')`));
  await tap('#menu [data-do=new]'); await sleep(200); check('a new farm begins with making your farmer', await panel() === 'maker' && !await ev('Game.on')); await shot('01-maker');
  check('every part can be chosen, and only free things are offered', await ev(`MAKER_ROWS.length === Object.keys(WEAR).length && [...document.querySelectorAll('[data-do=make]')].every(b => !WEAR[b.dataset.part].items[b.dataset.id].price)`));
  await tap('[data-do=make][data-part=style][data-id=ponytail]'); await tap('[data-do=make][data-part=eyes][data-id=violet]'); await tap('[data-do=make][data-part=hair][data-id=mint]'); await tap('[data-do=make][data-part=hair][data-id=pink]'); await tap('[data-do=makeUndo]');
  check('choices show at once, and one can be taken back', await ev(`Maker.wear.style === 'ponytail' && Maker.wear.eyes === 'violet' && Maker.wear.hair === 'mint' && document.querySelector('.maker .glass img').src === wearURL(Maker.wear, TURNS[Maker.turn]) && !document.querySelector('.maker .frame')`));
  const made = await ev('JSON.stringify(Maker.wear)'); await tap('[data-do=makeDice]'); check('the dice only pick what is there', await ev(`JSON.stringify(cleanWear(Maker.wear, 0, [])) === JSON.stringify(cleanWear(Maker.wear))`)); await tap('[data-do=makeUndo]'); check('and the dice can be taken back', await ev('JSON.stringify(Maker.wear)') === made);
  await ev(`(() => { const f = $('#makername'); f.focus(); f.value = 'Tansy'; f.dispatchEvent(new Event('input', { bubbles: true })); })()`); check('the name shows on the picture', await ev(`document.querySelector('.maker .stand .tag').textContent === 'Tansy'`)); await p.key('Enter'); check('Enter goes to the button', await ev(`document.activeElement.dataset.do === 'begin'`)); await p.key('Enter'); await sleep(200);
  check('you set off as you chose', await ev(`Game.on && Cut.on && P.name === 'Tansy' && P.wear.style === 'ponytail' && P.wear.eyes === 'violet' && P.wear.hair === 'mint'`)); await ev(`Cut.stop(); setFarmerName('Farmer'); P.wear = { ...FIRST_WEAR[0] }; P.owned = []; P.dressed = 0; localStorage.removeItem(WEAR_KEY)`); check('new farm starts', await ev('Game.on && S.day === 1 && S.coins === 300'));
  await ev(`for (let y = 9; y < 17; y++) for (let x = 15; x < 23; x++) delete S.objs[at(x, y)]`);
  let y0 = await ev('P.y'); await hold('KeyS', `P.y > ${y0} + 25`); let y1 = await ev('P.y'); check('walks down', y1 > y0 + 25, [y0, y1]);
  await stand(24, 10, 'up'); await p.key('KeyW', 900); check('the house stops you', await ev('P.y >= 9 * TILE && P.y < 10 * TILE'), await ev('P.y'));
  let x0 = await ev('P.x'); await stand(20, 13); x0 = await ev('P.x'); await hold('KeyA', `P.x < ${x0} - 12`); check('walks left', await ev('P.x') < x0 - 12 && await ev(`P.dir === 'left'`));

  // ---- till, plant, water ----
  await choose('hoe'); for (let x = 17; x < 22; x++) { await stand(x, 13, 'up'); await clickTile(x, 12); }
  check('tilled five', await ev('S.stats.tilled') === 5, await ev('S.stats.tilled')); check('tilling costs 2 energy each', await ev('P.energy') === 90, await ev('P.energy'));
  await choose('turnip_seed'); for (let x = 17; x < 22; x++) { await stand(x, 13, 'up'); await clickTile(x, 12); }
  check('planted five', await ev('S.stats.planted') === 5 && await have('turnip_seed') === 5, [await ev('S.stats.planted'), await have('turnip_seed')]);
  await choose('can'); for (let x = 17; x < 22; x++) { await stand(x, 13, 'up'); await p.key('Space'); await settle(); }
  check('watered five with the space bar', await ev('S.stats.watered') === 5 && await ev('P.water') === 15, [await ev('S.stats.watered'), await ev('P.water')]);
  await stand(9, 17, 'down'); const wet = await ev('isWater(9, 18) ? 18 : isWater(9, 19) ? 19 : 20'); await stand(9, wet - 1, 'down'); await p.key('Space'); await settle(); check('the pond fills the can', await ev('P.water') === 20, await ev('P.water'));
  await stand(19, 13, 'up'); await sleep(200); await shot('02-field');

  // ---- nights until harvest ----
  await night(); await shot('03-morning'); check('a new day', await ev('S.day') === 2 && await ev('P.energy') === 100); await wake();
  check('crops grew one day', await ev('soilAt(17, 12).crop.age') === 1);
  for (let d = 2; d < 5; d++) { await choose('can'); for (let x = 17; x < 22; x++) if (await ev(`!soilAt(${x}, 12).wet`)) { await stand(x, 13, 'up'); await clickTile(x, 12); } if (d === 3) { check('it rains on day 3 and waters the beds', await ev(`S.weather === 'rain'`)); await shot('04-rain'); } await night(); await wake(); }
  check('turnips are ripe on day 5', await ev('S.day === 5 && [17, 18, 19, 20, 21].every(x => ripe(soilAt(x, 12).crop))'), await ev('[S.day, soilAt(17, 12)]'));
  await stand(17, 13, 'up'); await p.key('KeyE'); await sleep(100); await choose('hoe'); for (let x = 18; x < 22; x++) { await stand(x, 13, 'up'); await clickTile(x, 12, x === 18 ? 'right' : 'left'); }
  check('harvested five, by E and by both mouse buttons', await have('turnip') === 5 && await ev('S.stats.harvested') === 5, [await have('turnip'), await ev('S.stats.harvested')]);

  // ---- selling ----
  await stand(28, 9, 'up'); await p.key('KeyE'); check('the bin opens', await panel() === 'bin', await panel());
  while (await have('turnip')) { const n = await have('turnip'); await tap(`[data-box=bag][data-i="${await slotOf('P.inv', 'turnip')}"]`); if (await have('turnip') === n) break; }
  check('turnips are in the bin', await have('turnip') === 0 && await ev(`countOf('turnip', S.bin)`) === 5); await shot('05-bin');
  await tap(`[data-box=bin][data-i="0"]`, 'right'); check('right-click takes one back', await have('turnip') === 1); await tap(`[data-box=bag][data-i="${await slotOf('P.inv', 'turnip')}"]`);
  await p.key('KeyE'); check('E closes the bin', !await panel());
  let coins = await ev('S.coins'); await night(); await shot('06-sold'); check('sold overnight', await ev('S.coins') >= coins + 190, [coins, await ev('S.coins')]); await wake();

  // ---- stall, sprinkler ----
  await ev(`S.coins = 9000; S.weather = 'sun'; UI.dirty = true`); await stand(46, 18, 'up'); await p.key('KeyE'); check('the stall is closed at 6 AM', !await panel());
  await hours(3); await p.key('KeyE'); check('the stall opens', await panel() === 'shop', await panel()); await shot('07-stall');
  coins = await ev('S.coins'); await tap('[data-id=sprinkler][data-n="1"]'); check('bought a sprinkler', await have('sprinkler') === 1 && await ev('S.coins') === coins - 220);
  await tap('[data-id=potato_seed][data-n="5"]'); await tap('[data-id=hay][data-n="5"]'); check('bought seeds and hay', await have('potato_seed') === 5 && await have('hay') >= 5); check('no hen without a coop', await ev(`document.querySelector('[data-do=hen]').disabled`)); await p.key('Escape'); check('Escape closes the stall', !await panel());
  await choose('sprinkler'); await ev(`delete S.objs[at(19, 14)]; delete S.soil[at(19, 14)]`); /* something wild may have grown there */ await stand(19, 15, 'up'); const spot = await ev(`JSON.stringify([objAt(19, 14), soilAt(19, 14), TERRAIN[at(19, 14)], canPlace(19, 14, 'sprinkler')])`); await shot('08-sprinkler-reach'); await clickTile(19, 14); check('sprinkler placed', await ev(`objAt(19, 14)?.t`) === 'sprinkler', spot);
  await choose('hoe'); await stand(18, 15, 'up'); await clickTile(18, 14); await stand(20, 15, 'up'); await clickTile(20, 14);
  await choose('potato_seed'); await stand(18, 15, 'up'); await clickTile(18, 14); await stand(20, 15, 'up'); await clickTile(20, 14);

  // ---- coop, hen, egg ----
  await ev(`addTo(P.inv, 'wood', 99); addTo(P.inv, 'wood', 99); addTo(P.inv, 'stone', 50); UI.dirty = true`);
  await stand(38, 8, 'up'); await p.key('KeyE'); check('the ruin explains itself', await panel() === 'coop'); await shot('09-coop'); await tap('[data-do=coop]'); check('coop built, and you look inside', await ev('S.coop.built') && await panel() === 'coop', await panel());
  await tap('[data-do=trough]'); check('trough filled', await ev('S.coop.hay') > 5 && await have('hay') === 0, [await ev('S.coop.hay'), await have('hay')]); await shot('09b-inside-coop'); await p.key('KeyE'); check('E closes the coop', !await panel());
  await stand(46, 18, 'up'); await p.key('KeyE'); await tap('[data-do=hen]'); await tap('[data-do=hen]'); check('two hens', await ev('S.coop.hens.length') === 2); await p.key('Escape');
  await ev(`S.weather = 'sun'`); const pet = await ev(`(() => { const h = henPos(0); P.x = h.x; P.y = h.y + 6; View.camera(P.x, P.y, 0); return hensOut(); })()`); await sleep(60); await shot('10-hens'); await p.key('KeyE'); check('petted a hen', pet && await ev('S.coop.hens.some(h => h.petted)'));
  await ev(`S.next = 'sun'`); await night(); await wake();
  check('the sprinkler watered its beds', await ev('soilAt(18, 14).wet && soilAt(20, 14).wet && soilAt(18, 14).crop.age === 0'), await ev('[soilAt(18, 14), soilAt(20, 14)]'));
  const egg = await ev(`Object.keys(S.objs).filter(k => S.objs[k].t === 'egg').map(k => [k % MW, Math.floor(k / MW)])`); check('two eggs in the yard', egg.length === 2, egg);
  for (const [x, y] of egg) { await stand(x, y); await p.key('KeyE'); await sleep(80); } check('picked up the eggs', await have('egg') === 2, await have('egg'));

  // ---- crafting, jar, chest ----
  await ev(`S.earned = 0`); await p.key('KeyC'); check('jar is locked at first', await ev(`document.querySelector('[data-do=craft][data-i="1"]').disabled`)); await shot('11-crafting');
  await ev(`S.earned = 1000; UI.dirty = true`); await sleep(100); await tap('[data-do=craft][data-i="0"]'); await tap('[data-do=craft][data-i="1"]'); check('built a chest and a jar', await have('chest') === 1 && await have('jar') === 1);
  await p.key('KeyI'); await shot('12-bag'); for (const [id, to] of [['chest', 8], ['jar', 9]]) { const i = await slotOf('P.inv', id); if (i !== to) { await tap(`[data-box=bag][data-i="${i}"]`); await tap(`[data-box=bag][data-i="${to}"]`); } } check('moved them in the bag', await slotOf('P.inv', 'chest') === 8 && await slotOf('P.inv', 'jar') === 9); await p.key('Escape');
  await choose('chest'); await stand(16, 11, 'up'); await clickTile(16, 10); await choose('jar'); await stand(17, 11, 'up'); await clickTile(17, 10); check('placed side by side', await ev(`objAt(16, 10)?.t === 'chest' && objAt(17, 10)?.t === 'jar'`), await ev(`[objAt(16, 10), objAt(17, 10), soilAt(16, 10), soilAt(17, 10), countOf('chest'), countOf('jar'), P.sel, UI.panel]`));
  await ev(`addTo(P.inv, 'turnip', 3); UI.dirty = true`); await stand(16, 11, 'up'); await p.key('KeyE'); check('the chest opens', await panel() === 'chest'); await tap(`[data-box=bag][data-i="${await slotOf('P.inv', 'turnip')}"]`); check('crops are in the chest', await ev(`countOf('turnip', objAt(16, 10).items)`) === 3); await shot('13-chest'); await p.key('KeyE');
  await hours(1); check('the jar took one by itself', await ev(`!!objAt(17, 10).in && countOf('turnip', objAt(16, 10).items) === 2`)); await stand(17, 11, 'up'); await sleep(100); await shot('14-jar');
  await p.key('KeyE'); check('looking at the jar', await panel() === 'machine'); await shot('15-machine'); await tap('[data-what=on]'); check('switched off', await ev('objAt(17, 10).on') === 0); await tap('[data-what=on]'); await p.key('KeyE');
  await hours(7); check('preserves are back in the chest', await ev(`countOf('turnip_jar', objAt(16, 10).items)`) >= 1 && await ev('S.stats.autoMade') >= 1); await p.key('KeyM'); await shot('16-machines'); await p.key('KeyJ'); await shot('17-journal'); await p.key('Escape'); await p.key('Escape'); check('Escape opens settings', await panel() === 'book' && await ev('UI.tab') === 'settings'); await shot('18-settings'); await p.key('Escape');

  // ---- wardrobe ----
  await p.key('KeyO'); check('O opens the wardrobe', await panel() === 'book' && await ev('UI.tab') === 'wear'); check('everyone starts in a straw hat', await ev(`P.wear.hat === 'straw' && P.owned.length === 0`));
  await tap('[data-part=hair][data-id=pink]'); await tap('[data-part=style][data-id=tails]'); await tap('[data-part=extra][data-id=freckles]'); check('free things go on at once', await ev(`P.wear.hair === 'pink' && P.wear.style === 'tails' && P.wear.extra === 'freckles' && P.dressed === 1`));
  coins = await ev('S.coins'); await tap('[data-part=hat][data-id=frog]'); check('trying on costs nothing', await ev(`P.wear.hat === 'straw' && UI.trying.id === 'frog'`) && await ev('S.coins') === coins); await shot('17b-wardrobe-try');
  await tap('[data-do=buyWear]'); check('buying puts it on and costs its price', await ev(`P.wear.hat === 'frog' && P.owned.includes('hat.frog')`) && await ev('S.coins') === coins - 500);
  await tap('[data-part=hat][data-id=none]'); await tap('[data-part=hat][data-id=frog]'); check('it is yours after that', await ev(`P.wear.hat === 'frog'`) && await ev('S.coins') === coins - 500);
  await ev('S.coins = 50; UI.dirty = true'); await sleep(100); await tap('[data-part=hat][data-id=crown]'); check('no crown without the coins', await ev(`document.querySelector('[data-do=buyWear]').disabled`)); await tap('[data-do=untry]'); await ev(`S.coins = ${coins - 500}; UI.dirty = true`);
  await tap('[data-do=turn]'); await tap('[data-part=extra][data-id=pack]'); await ev(`S.coins += 300`); await tap('[data-do=buyWear]'); await shot('17c-wardrobe'); await p.key('Escape');
  check('a rule-breaking save is cleaned', await ev(`(() => { const t = JSON.parse(JSON.stringify(S)); t.farmers[myPid].wear = { hat: 'crown', shirt: 'gold', skin: 5 }; t.farmers[myPid].owned = ['hat.frog', 'hat.straw', 'x.y', 'hat.crown.1']; const f = readSave(JSON.stringify(t)).farmers[myPid]; return f.wear.hat === 'straw' && f.wear.shirt === 'red' && f.wear.skin === 'peach' && f.owned.join() === 'hat.frog'; })()`));
  await stand(19, 15); await sleep(200); await shot('17d-dressed');

  // ---- axe, pickaxe, food ----
  await ev(`P.energy = 100; S.objs[at(20, 10)] = { t: 'tree', hp: 3, v: 0, age: 9 }; S.objs[at(21, 10)] = { t: 'rock', hp: 2, v: 0 }`); let w = await have('wood'), st = await have('stone');
  await choose('axe'); await stand(20, 11, 'up'); for (let i = 0; i < 3; i++) await clickTile(20, 10); await choose('pickaxe'); await stand(21, 11, 'up'); for (let i = 0; i < 2; i++) await clickTile(21, 10);
  check('felled a tree and broke a rock', await have('wood') === w + 8 && await have('stone') === st + 3 && await ev('P.energy') === 77, [await have('wood') - w, await have('stone') - st, await ev('P.energy')]);
  await ev(`(() => { const i = P.inv.findIndex(s => s && s.id === 'egg'); if (i > 9) run('swap', i, 7); })()`); await choose('egg'); await p.key('KeyF'); check('ate an egg', await ev('P.energy') > 77 && await have('egg') === 1, [await ev('P.energy'), await have('egg')]);

  // ---- bridge ----
  await stand(26, 30); y0 = await ev('P.y'); await p.key('KeyS', 500); check('the broken bridge stops you', await ev('P.y') < 31 * 16 + 1, await ev('P.y'));
  await stand(25, 29, 'down'); await p.key('KeyE'); check('bridge panel', await panel() === 'bridge', await panel()); await tap('[data-do=bridge]'); check('bridge repaired', await ev('S.bridge')); await stand(26, 30); await hold('KeyS', 'P.y > 34 * 16', 8000); check('walked across', await ev('P.y') > 34 * 16, await ev('P.y')); await shot('19-bridge');

  // ---- barn, cows, milk, equipment ----
  await ev(`S.min = 600; S.weather = 'sun'; S.coins = 9000; S.barn.hay = 0; addTo(P.inv, 'stone', 99); addTo(P.inv, 'wood', 99); UI.dirty = true`);
  await stand(10, 8, 'up'); await p.key('KeyE'); check('the old barn explains itself', await panel() === 'barn', await panel()); await shot('19b-barn-ruin');
  await tap('[data-do=barn]'); check('barn rebuilt', await ev('S.barn.built') && await panel() === 'barn'); await p.key('Escape');
  await stand(46, 18, 'up'); await p.key('KeyE'); await tap('[data-do=buycow]'); check('bought a cow', await ev('S.barn.cows.length') === 1 && await ev('S.coins') === 9000 - 1500 - 800, await ev('S.coins')); await p.key('Escape');
  await ev(`addTo(P.inv, 'hay', 10); UI.dirty = true`); await stand(10, 8, 'up'); await p.key('KeyE'); await tap('[data-do=trough]'); check('barn trough filled', await ev('S.barn.hay') >= 10 && await have('hay') === 0, [await ev('S.barn.hay'), await have('hay')]); const hay = await ev('S.barn.hay'); await p.key('KeyE');
  await stand(11, 12, 'up'); await hold('KeyW', 'P.y < 11 * TILE', 3000); check('the pasture gate lets you in', await ev('P.y < 11 * TILE'), await ev('P.y'));
  await ev(`delete S.objs[at(14, 12)]; delete S.soil[at(14, 12)]`); await stand(14, 12, 'up'); await p.key('KeyW', 700);   // regrowth may have put a rock there check('the pasture fence stops you', await ev('P.y >= 11 * TILE + 8'), await ev('P.y'));
  const near = async () => { const ok = await ev(`(() => { if (!cowsOut()) return false; const c = cowPos(0); P.x = c.x + 14; P.y = c.y + 4; P.dir = 'left'; View.camera(P.x, P.y, 0); return true; })()`); await sleep(80); return ok; };
  check('the cow is out in the pasture', await near()); await shot('19c-pasture'); await p.key('KeyE'); check('petted the cow', await ev('S.barn.cows[0].petted') === 1);
  await ev(`S.next = 'sun'`); await night(); await wake(); await ev(`S.min = 600; UI.dirty = true`); check('milk is ready after a fed night', await ev('S.barn.cows[0].milk') > 0 && await ev('S.barn.hay') === hay - 1);
  await near(); await shot('19d-milk-ready'); await p.key('KeyE'); check('milked the cow', await have('milk') === 1 && await ev('S.barn.cows[0].milk') === 0 && await ev('S.goals.milk') === 1);
  await ev(`for (const [x, y] of [[10, 12], [11, 12], [12, 12], [11, 13]]) { delete S.objs[at(x, y)]; delete S.soil[at(x, y)]; } S.objs[at(11, 13)] = newObj('chest'); addTo(S.objs[at(11, 13)].items, 'hay', 30); S.barn.hay = 0; UI.dirty = true`);
  await stand(10, 8, 'up'); await p.key('KeyE'); check('the barn sees the chest by its gate', await ev(`gateChests('barn').length`) === 1 && await ev(`!!document.querySelector('[data-what=feeder]')`));
  await tap('[data-b=barn][data-what=feeder]'); await tap('[data-b=barn][data-what=collector]'); check('fitted a feeder and a collector', await ev('S.barn.feeder && S.barn.collector') && await ev('S.goals.auto') === 1); await shot('19e-barn-equipment'); await p.key('Escape');
  await night(); await wake(); check('fed from the chest, milk went into it', await ev('S.barn.hay') === 19 && await ev(`countOf('hay', objAt(11, 13).items)`) === 10 && await ev(`countOf('milk', objAt(11, 13).items)`) === 1 && await ev('S.barn.cows[0].milk') === 0, await ev(`[S.barn.hay, objAt(11, 13).items.filter(Boolean)]`));
  await ev(`S.objs[at(30, 24)] = newObj('press'); loadMachine(at(30, 24), P.inv.findIndex(s => s && s.id === 'milk'))`); await hours(5); check('the cheese press makes cheese', await ev(`objAt(30, 24).out && objAt(30, 24).out.id`) === 'cheese', await ev('objAt(30, 24)'));
  check('a farm from before the barn is cleared where the pasture is', await ev(`(() => { const t = JSON.parse(JSON.stringify(S)); t.barn = undefined; t.soil[at(10, 10)] = { wet: 0, crop: null }; t.objs[at(9, 9)] = { t: 'rock', hp: 2, v: 0 }; t.objs[at(13, 9)] = { t: 'jar', in: null, left: 0, out: { id: 'turnip_jar', n: 1, q: 0 }, on: 1, auto: 1 }; const c = readSave(JSON.stringify(t)), moved = Object.keys(c.objs).filter(k => c.objs[k].t === 'jar' && c.objs[k].out); return !c.barn.built && !c.soil[at(10, 10)] && !c.objs[at(9, 9)] && !c.objs[at(13, 9)] && moved.length === Object.keys(S.objs).filter(k => S.objs[k].t === 'jar' && S.objs[k].out).length + 1 && moved.every(k => !inField(k % MW, Math.floor(k / MW))); })()`));

  // ---- tool upgrades ----
  await ev(`S.min = 700; S.weather = 'sun'; addTo(P.inv, 'copper_bar', 5)`); await stand(61, 27, 'up'); await p.key('KeyE'); check('Rowan upgrades tools at the forge', await panel() === 'villager' && await ev(`!!document.querySelector('[data-do=tool][data-id=hoe]')`)); await shot('19f-tools');
  await tap('[data-do=tool][data-id=hoe]'); check('a copper hoe', await ev('P.tools.hoe') === 1 && await ev('S.goals.tool') === 1 && await ev(`itemName(P.inv[0])`) === 'Copper Hoe', await ev(`itemName(P.inv[0])`)); await p.key('Escape');
  await ev(`for (let y = 22; y < 28; y++) { delete S.objs[at(31, y)]; delete S.soil[at(31, y)]; } P.energy = 100`); let tilled = await ev('S.stats.tilled');
  await choose('hoe'); await stand(31, 22, 'down'); await p.key('Space'); await settle(); check('the copper hoe tills three in a row', await ev('S.stats.tilled') === tilled + 3 && await ev('!!soilAt(31, 25) && !soilAt(31, 26)'), await ev('S.stats.tilled') - tilled);
  await ev(`P.tools.can = 2; P.water = canSize()`); await choose('can'); await stand(31, 22, 'down'); await p.key('Space'); await settle(); check('the steel can waters them all', await ev('[23, 24, 25].every(y => soilAt(31, y).wet) && P.water === 67'), await ev('P.water')); await shot('19g-wide-tools');

  // ---- phase 5: engineering, belts, connected storage, power, harvester, planter, tower ----
  await ev(`for (let y = 21; y < 31; y++) for (let x = 17; x < 48; x++) if (x < 26 || x > 33) { delete S.objs[at(x, y)]; delete S.soil[at(x, y)]; } S.coins = 20000; addTo(P.inv, 'wood', 99); addTo(P.inv, 'stone', 99); S.eng = 0; UI.dirty = true`);
  await ev(`UI.close(); UI.book('craft')`); await sleep(150); check('belts wait for engineering', await ev(`document.querySelector('[data-do=craft][data-i="4"]').disabled && document.querySelector('[data-do=craft][data-i="4"]').parentNode.textContent.includes('engineering level 1')`));
  await ev(`S.eng = 490; UI.dirty = true`); await sleep(100); check('engineering level 7', await ev('engLevel()') === 7); await tap('[data-do=craft][data-i="4"]'); check('built five belts', await have('belt') === 5); await p.key('Escape');
  await ev(`(() => { const i = P.inv.findIndex(s => s && s.id === 'belt'); if (i !== 9) run('swap', i, 9); })()`);
  await choose('belt'); await stand(41, 25, 'right'); await p.key('Space'); await settle(); check('a belt points the way you face', await ev(`objAt(42, 25)?.t === 'belt' && objAt(42, 25).d === 1`), await ev('objAt(42, 25)'));
  await p.key('KeyE'); check('E turns a belt', await ev('objAt(42, 25).d') === 2); await ev('objAt(42, 25).d = 1');
  await ev(`S.objs[at(41, 25)] = newObj('chest'); addTo(objAt(41, 25).items, 'turnip', 2); S.objs[at(43, 25)] = newObj('jar'); S.objs[at(44, 25)] = newObj('belt', 'right'); S.objs[at(45, 25)] = newObj('chest'); P.y += 32`);
  await hours(1); await sleep(300); await shot('26-belt-line'); await hours(7); check('chest, belt, jar, belt, chest', await ev(`countOf('turnip_jar', objAt(45, 25).items)`) >= 1 && await ev('S.stats.belted') >= 2 && await ev('S.goals.belt') === 1, await ev(`[objAt(45, 25).items.filter(Boolean), S.stats.belted]`));
  await ev(`S.objs[at(18, 22)] = newObj('chest'); S.objs[at(19, 22)] = newObj('chest'); addTo(objAt(19, 22).items, 'potato', 1); S.objs[at(18, 23)] = newObj('jar')`); await hours(1);
  check('touching chests are one store', await ev(`objAt(18, 23).in?.id === 'potato' && !countOf('potato', objAt(19, 22).items)`));
  await ev(`for (let y = 26; y < 31; y++) for (let x = 40; x < 45; x++) S.soil[at(x, y)] = { wet: 1, crop: { id: 'turnip', age: 9 } }; delete S.soil[at(42, 28)]; S.objs[at(42, 28)] = newObj('harvester')`);
  await stand(41, 28, 'right'); await p.key('KeyE'); check('a harvester without power says so', await panel() === 'machine' && await ev(`document.querySelector('.st').textContent`) === 'No power'); await p.key('Escape');
  await ev(`S.objs[at(46, 28)] = newObj('windmill')`); await hours(1); await stand(43, 31, 'up'); await sleep(200); await shot('27-harvester');
  check('a windmill powers it and it picks', await ev('S.stats.robotPicked') >= 5 && await ev(`countOf('turnip', objAt(42, 28).items)`) >= 5 && await ev('S.goals.robot') === 1, await ev('S.stats.robotPicked'));
  await ev(`S.objs[at(37, 28)] = newObj('planter'); S.objs[at(37, 24)] = newObj('windmill'); addTo(P.inv, 'turnip_seed', 5); UI.dirty = true`);
  await stand(37, 29, 'up'); await p.key('KeyE'); check('the planter page', await panel() === 'machine');
  await tap(`[data-box=bag][data-i="${await slotOf('P.inv', 'turnip_seed')}"]`); check('seeds go into the planter', await ev(`countOf('turnip_seed', objAt(37, 28).items)`) >= 5);
  await tap('[data-do=seed][data-v=turnip_seed]'); await tap('[data-do=improve]'); check('chose turnips and upgraded it', await ev(`objAt(37, 28).seed === 'turnip_seed' && objAt(37, 28).lv === 1`)); await shot('28-planter'); await p.key('Escape');
  await hours(1); check('the planter tills and sows', await ev('S.stats.robotSown') >= 5 && await ev('S.goals.sow') === 1, await ev('S.stats.robotSown')); await stand(37, 31, 'up'); await sleep(200); await shot('29-sown');
  check('a waterwheel only stands by water', await ev(`[...Array(30)].some((_, i) => canPlace(18 + i, 30, 'waterwheel') || canPlace(18 + i, 31, 'waterwheel')) && !canPlace(40, 27, 'waterwheel')`));
  check('an irrigation tower needs power at dawn', await ev(`(() => { S.objs[at(20, 26)] = newObj('tower'); S.soil[at(23, 29)] = { wet: 0, crop: null }; runSprinklers(); const dry = !soilAt(23, 29).wet; S.objs[at(20, 23)] = newObj('windmill'); runSprinklers(); return dry && soilAt(23, 29).wet === 1; })()`));
  check('an old farm gets engineering for its machines', await ev(`(() => { const t = JSON.parse(JSON.stringify(S)); delete t.eng; return readSave(JSON.stringify(t)).eng > 0; })()`));

  // ---- Hollow Village ----
  await ev(`S.min = 600; S.weather = 'sun'; S.coins += 2000; UI.close()`); await stand(60, 19, 'right'); await sleep(300); await shot('30-village-road');
  check('villagers keep their hours', await ev(`!villagerAt('hazel').asleep && villagerAt('theo', 300).asleep && Object.keys(VILLAGERS).every(id => villagerAt(id, 1400).asleep)`));
  check('they walk the streets', await ev(`[...Array(200)].map((_, i) => villagerAt('theo', 960 + i / 4)).every(p => { return !isWater(Math.floor(p.x / TILE), Math.floor((p.y - 4) / TILE)) && !BLOCKED[at(Math.floor(p.x / TILE), Math.floor((p.y - 4) / TILE))]; })`));
  await stand(77, 12, 'right'); await p.key('KeyE'); check('E talks to Hazel', await panel() === 'villager' && await ev(`S.met.hazel === 1 && P.friends.hazel.p === ${15} && S.goals.village === 1`), await ev('P.friends.hazel'));
  await p.key('Escape'); await p.key('KeyE'); check('talking twice a day counts once', await ev('P.friends.hazel.p') === 15);
  await ev(`addTo(P.inv, 'cauliflower', 1); run('swap', P.inv.findIndex(s => s && s.id === 'cauliflower'), 9); P.sel = 9; UI.dirty = true`); await sleep(150); await shot('31-hazel');
  await tap('[data-do=gift]'); check('she loves cauliflower', await ev(`P.friends.hazel.p === 95 && P.friends.hazel.said === 'love' && !countOf('cauliflower')`), await ev('P.friends.hazel'));
  check('one gift a day', await ev(`document.querySelector('[data-do=gift]').disabled`)); await p.key('Escape');
  await stand(94, 13, 'up'); await p.key('KeyE'); let c0 = await ev('S.coins'), w0 = await have('wood'); await tap('[data-do=vbuy][data-id=wood][data-n="10"]'); check('Finn sells wood', await have('wood') === w0 + 10 && await ev('S.coins') === c0 - 100); await p.key('Escape');
  await ev(`S.min = 990`); await stand(88, 27, 'up'); await p.key('KeyE'); await tap('[data-do=vbuy][data-id=rod]'); check('Theo sells a rod, only one', await have('rod') === 1 && await ev(`document.querySelector('[data-do=vbuy][data-id=rod]').disabled`)); await p.key('Escape');
  await ev(`run('swap', P.inv.findIndex(s => s && s.id === 'rod'), 8); P.sel = 8`); await stand(89, 33, 'down'); await p.key('Space'); check('casting from the dock', await ev('Fish.on && Fish.phase') === 'cast');
  await ev('Fish.t = 1'); await sleep(100); await ev('Fish.wait = 0'); await sleep(150); check('a bite', await ev('Fish.phase') === 'bite'); await p.key('Space'); await sleep(50); await shot('32-reeling');
  await ev(`(() => { const tick = () => { if (Fish.phase !== 'reel') return; const [a, b] = Fish.zone; if (Fish.pos > a + 1 && Fish.pos < b - 1) Fish.press(); requestAnimationFrame(tick); }; tick(); })()`);
  for (let i = 0; i < 100 && await ev('Fish.phase') === 'reel'; i++) await sleep(100);
  check('a fish is caught', await ev(`S.stats.fish === 1 && P.fish > 0 && Object.keys(FISH).some(id => countOf(id)) && S.goals.fish === 1 && P.energy < 100`), await ev('[S.stats.fish, Fish.flash]')); await sleep(500);
  check('nothing bites out of season', await ev(`!fishCanBite('pike', 89, 34) && !fishCanBite('eel', 89, 34, 600) && fishCanBite('eel', 89, 34, 1260) && !fishCanBite('catfish', 89, 34, 600, 'sun') && !fishCanBite('trout', 9, 21)`));
  await ev(`S.min = 700; S.requests = [{ v: 'finn', id: 'wood', n: 5, pay: 120, until: S.day + 2 }]`); await stand(79, 12, 'up'); await p.key('KeyE'); check('the request board', await panel() === 'board'); await shot('33-board');
  c0 = await ev('S.coins'); await tap('[data-do=deliver][data-i="0"]'); check('a request is finished', await ev(`S.coins === ${c0} + 120 + 150 && !S.requests.length && S.goals.request === 1 && P.friends.finn.p === 75`)); await p.key('Escape');
  await ev(`S.day++; P.friends.hazel.p = 390; addTo(P.inv, 'cheese', 1); run('swap', P.inv.findIndex(s => s && s.id === 'cheese'), 9); P.sel = 9; S.min = 600`); let ch = await have('chest');
  await stand(77, 12, 'right'); await p.key('KeyE'); await tap('[data-do=gift]'); check('at four hearts Hazel gives a present', await ev('hearts("hazel")') === 4 && await have('chest') === ch + 2 && await ev('S.goals.friend') === 1); await shot('34-present'); await p.key('Escape');
  await ev(`for (let i = 0; i < 30; i++) newRequests(mulberry(i)); S.requests.forEach(q => { if (!ITEMS[q.id]) throw 1; })`); check('new requests come and go', await ev('S.requests.length') > 0 && await ev('S.requests.length') <= 3);
  await ev(`UI.book('journal')`); await sleep(100); check('the journal lists the villagers', await ev(`document.querySelector('.folk').textContent.includes('Hazel') && document.querySelector('.folk').textContent.includes('Birthday')`)); await p.key('Escape');
  check('a farm from before the station keeps everything where it stood', await ev(`(() => { const t = JSON.parse(farmJSON()), was = Object.keys(t.objs).length, beds = Object.keys(t.soil).length, back = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [Math.floor(k / MW) * 104 + k % MW, v])); t.v = 2; t.objs = back(t.objs); t.soil = back(t.soil); const a = readSave(farmJSON()), c = readSave(JSON.stringify(t)); return was > 20 && c.v === 3 && JSON.stringify(c.objs) === JSON.stringify(a.objs) && JSON.stringify(c.soil) === JSON.stringify(a.soil) && Object.keys(c.objs).length === was && Object.keys(c.soil).length === beds; })()`));
  check('an old farm moves onto the wider map', await ev(`(() => { const t = JSON.parse(JSON.stringify(S)); t.v = 1; t.objs = { [10 * OLD_MW[1] + 20]: { t: 'chest', items: [] } }; t.soil = { [12 * OLD_MW[1] + 30]: { wet: 1, crop: null } }; const c = readSave(JSON.stringify(t)); return c.v === SAVE_V && c.objs[at(20, 10)].t === 'chest' && !!c.soil[at(30, 12)]; })()`));
  await ev(`S.min = 1140; S.weather = 'sun'`); await stand(76, 20, 'up'); await sleep(400); await shot('35-evening-square');

  // ---- the forest and the mine ----
  await ev(`S.min = 600; S.weather = 'sun'; UI.close(); for (let i = 10; i < INV_SLOTS; i++) P.inv[i] = null`); await stand(28, 45, 'up');   // room in the bag for what the mine gives await p.key('KeyE'); check('the forest sign', await panel() === 'forestsign'); await p.key('Escape');
  check('wild things grow in the forest', await ev(`(() => { spawnForage(mulberry(3)); const f = Object.values(S.objs).filter(o => o.t === 'forage'); return f.length >= 10 && f.every(o => FORAGE[seasonOf()].includes(o.id)) && Object.keys(S.objs).filter(k => S.objs[k].t === 'forage').every(k => k >= FARM_H * MW); })()`));
  const fk = await ev(`(() => { const k = FOREST_OPEN.find(k => TERRAIN[k + MW] !== WOODS && !BLOCKED[k + MW] && !S.objs[k + MW] && TERRAIN[k + MW] !== WATER); S.objs[k] = { t: 'forage', id: 'morel' }; return k; })()`);
  const mw = await ev('MW'); await stand(fk % mw, Math.floor(fk / mw) + 1, 'up'); await sleep(100); await shot('36-forest'); await p.key('KeyE'); check('picking a morel', await have('morel') === 1 && await ev(`!S.objs[${fk}] && S.goals.forage === 1`));
  check('the forest cannot be farmed', await ev(`!openGround(30, 50) && !toolWorks('hoe', 30, 50)`));
  await stand(45, 67, 'up'); await p.key('KeyE'); check('the mine entrance', await panel() === 'cave' && await ev(`document.querySelectorAll('[data-do=mine]').length`) === 1);
  await tap('[data-do=mine][data-floor="1"]'); check('down to floor 1, with a sword from Rowan', await ev(`Mine.floor === 1 && S.deep === 1 && countOf('sword') === 1 && S.goals.mine === 1 && P.armed === 1`)); await sleep(300); await shot('37-mine');
  const rk = await ev(`[...Mine.map.rocks.keys()].find(k => !Mine.solid(k % MINE_W, Math.floor(k / MINE_W) + 1) && !Mine.map.ladders.has(k))`), rt = await ev(`Mine.map.rocks.get(${rk})`), drop = rt === 'gem' ? 'quartz' : rt === 'stone' ? 'stone' : rt + '_ore', d0 = await have(drop), e0 = await ev('P.energy');
  await stand(rk % 30, Math.floor(rk / 30) + 1, 'up'); await choose('pickaxe'); for (let i = 0; i < 8 && await ev(`Mine.rockShown(${rk})`); i++) { await p.key('Space'); await settle(); }
  check('breaking a mine rock', await ev(`S.dug[1].includes(${rk}) && P.mined === 1`) && await have(drop) > d0 && await ev('P.energy') < e0, [rt, await have(drop), d0]);
  await ev(`run('swap', P.inv.findIndex(s => s && s.id === 'sword'), 8)`); await choose('sword'); await ev(`(m => { m.x = P.x + 14; m.y = P.y; m.awake = true; m.hurt = 0; P.dir = 'right'; })(Mine.mons[0])`);
  for (let i = 0; i < 8 && !await ev('Mine.mons[0].dead'); i++) { await ev(`(m => { m.x = P.x + 14; m.y = P.y; m.hurt = 0; Mine.inv = 1; })(Mine.mons[0])`); await p.key('Space'); await settle(); await sleep(120); }
  check('the sword beats a monster', await ev(`Mine.mons[0].dead && S.stats.slain === 1 && P.slain === 1`), await ev('Mine.mons[0]'));
  await ev(`Mine.inv = 0; (m => { m.x = P.x + 3; m.y = P.y; m.awake = true; m.hurt = 0; })(Mine.mons[1])`); check('a monster hurts', await until('Mine.hp < MAX_HP')); await ev(`Mine.mons[1].dead = 1`);
  await ev(`addTo(P.inv, 'egg', 1); run('swap', P.inv.findIndex(s => s && s.id === 'egg'), 9); P.sel = 9; Mine.inv = 5`); const hp0 = await ev('Mine.hp'), eggs = await have('egg'); await p.key('KeyF'); check('eating heals', await ev('Mine.hp') > hp0 && await have('egg') === eggs - 1, [hp0, await ev('[Mine.hp, countOf("egg"), P.sel, P.inv[P.sel], P.energy, UI.panel, Mine.floor]')]);
  await ev(`(f => { S.dug[1] = [...S.dug[1], ...f.ladders]; })(Mine.map)`); const lk = await ev(`[...Mine.map.ladders][0]`);
  await ev(`(k => { const x = k % MINE_W, y = Math.floor(k / MINE_W); for (const [dx, dy, d] of [[0, 1, 'up'], [0, -1, 'down'], [1, 0, 'left'], [-1, 0, 'right']]) if (!Mine.solid(x + dx, y + dy)) { P.x = (x + dx) * TILE + 8; P.y = (y + dy) * TILE + 12; P.dir = d; return; } })(${lk})`);
  check('a way down under a rock', await ev(`Mine.target(false) && Mine.target(false).text`) === 'Climb down to floor 2'); await p.key('KeyE'); check('floor 2', await ev('Mine.floor === 2 && S.deep === 2'));
  const en = await ev('P.energy'); await ev(`Mine.inv = 0; Mine.hp = 3; Mine.hurt(10, P.x + 4, P.y)`); check('knocked out: back by the entrance, tired', await ev(`!Mine.floor && Mine.hp === MAX_HP / 2 && Math.floor(P.x / TILE) === PLACE.cave.door[0]`) && await ev('P.energy') === Math.floor(en / 2));
  await ev(`for (let f = 3; f <= 12; f++) run('mine', f)`); await p.key('KeyE'); check('the lift stops at every fifth floor reached', await ev(`[...document.querySelectorAll('[data-do=mine]')].map(b => b.dataset.floor).join()`) === '1,5,10');
  await tap('[data-do=mine][data-floor="10"]'); const ck = await ev('Mine.map.chest'); check('floor 10 is quiet', await ev('Mine.map.rest && !Mine.mons.length && Mine.map.chest >= 0'));
  await ev(`(k => { P.x = k % MINE_W * TILE + 8; P.y = (Math.floor(k / MINE_W) + 1) * TILE + 12; P.dir = 'up'; })(${ck})`); await p.key('KeyE'); check('the chest on floor 10 holds an iron sword', await have('iron_sword') === 1 && await ev('S.chests[10] === 1'));
  await p.key('KeyE'); check('and only once', await have('iron_sword') === 1);
  await ev(`for (let f = 13; f <= 31; f++) run('mine', f); Mine.enter(16)`); await sleep(300); await shot('38-frost-caves'); check('frost caves from floor 15', await ev(`Mine.map.tier === 1 && [...Mine.map.rocks.values()].includes('iron')`));
  await ev(`Mine.enter(31)`); await sleep(300); await shot('39-ember-caves'); check('ember caves from floor 30, with gold', await ev(`Mine.map.tier === 2 && [...Mine.map.rocks.values()].includes('gold') && Mine.mons.every(m => MONSTERS[m.kind].from <= 31)`));
  check('a floor is the same for everyone today', await ev(`(() => { const a = Mine.map; mineCache.clear(); const b = mineFloor(31); return a.start === b.start && [...a.rocks].join() === [...b.rocks].join() && a.mons.length === b.mons.length; })()`));
  check('a rock cannot be taken twice', await ev(`(() => { const k = [...Mine.map.rocks.keys()][3], n = P.mined; run('mhit', 31, k, 1); run('mhit', 31, k, 1); return P.mined === n + 1; })()`));
  check('no skipping floors', await ev(`(() => { const d = S.deep; run('mine', d + 5); return S.deep === d && !Mine.canGo(d + 2); })()`));
  await ev(`Mine.leave()`);
  // smelting, and Rowan's gold tools and hammer
  await ev(`addTo(P.inv, 'copper_ore', 12); addTo(P.inv, 'stone', 30); UI.book('craft')`); await sleep(150); await tap('[data-do=craft][data-i="3"]'); check('crafting a furnace', await have('furnace') === 1); await p.key('Escape');
  await ev(`run('swap', P.inv.findIndex(s => s && s.id === 'furnace'), 9); P.sel = 9`); const [fx, fy] = await ev(`(() => { for (let y = 16; y < 30; y++) for (let x = 30; x < 50; x++) { let ok = !solidAt(x, y - 1) && !soilAt(x, y - 1); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!openGround(x + dx, y + dy) || objAt(x + dx, y + dy) || soilAt(x + dx, y + dy)) ok = false; if (ok) return [x, y]; } })()`);   // a spot with nothing beside it
  await stand(fx, fy - 1, 'down'); await p.key('Space'); check('a furnace on the farm', await ev(`objAt(${fx}, ${fy}) && objAt(${fx}, ${fy}).t`) === 'furnace');
  await ev(`run('swap', P.inv.findIndex(s => s && s.id === 'copper_ore'), 9); P.sel = 9`); await p.key('KeyE'); check('ore goes in', await ev(`objAt(${fx}, ${fy}).in && objAt(${fx}, ${fy}).in.id`) === 'copper_ore'); await shot('40-furnace');
  const stepped = await ev(`(() => { try { for (let i = 0; i < 10; i++) stepMachines(); return 'ok'; } catch (e) { return String(e.stack); } })()`); if (stepped !== 'ok') console.log(stepped); await p.key('KeyE'); check('a copper bar comes out', await have('copper_bar') === 1 && await ev('S.goals.bar === 1 && S.stats.bars === 1'), await ev('[countOf("copper_bar"), JSON.stringify(objAt(' + fx + ', ' + fy + ')), S.stats.bars, S.goals.bar, P.dir, Me.target(false)]'));
  check('the planter and the jar do not take ore', await ev(`!MACHINES.jar.make('copper_ore') && MACHINES.furnace.make('turnip') === null`));
  await ev(`S.min = 700; P.tools.pickaxe = 2; addTo(P.inv, 'gold_bar', 10); S.coins += 20000; UI.dirty = true`); await stand(61, 27, 'up'); await p.key('KeyE');
  await tap('[data-do=tool][data-id=pickaxe]'); check('a gold pickaxe', await ev(`P.tools.pickaxe === 3 && itemName(P.inv[P.inv.findIndex(s => s && s.id === 'pickaxe')]) === 'Gold Pickaxe' && toolEnergy('pickaxe') === 2`));
  await tap('[data-do=vbuy][data-id=hammer]'); check('Rowan forges a hammer from gold bars', await have('hammer') === 1 && await have('gold_bar') === 0); await shot('41-forge'); await p.key('Escape');
  check('the gold hoe works three by five', await ev(`(() => { P.tools.hoe = 3; const n = toolArea('hoe', 30, 20, 'down').length; P.tools.hoe = 1; return n; })()`) === 15);
  await ev(`for (let i = 0; i < 9; i++) run('mloot', 'slime', 1); for (let f = 32; f <= 40; f++) run('mine', f)`); check('to the bottom', await ev(`S.deep === 40 && S.goals.deep === 1 && S.goals.bottom === 1 && S.goals.slay === 1`));
  check('an old farm without the mine still loads', await ev(`(() => { const t = JSON.parse(JSON.stringify(S)); delete t.dug; delete t.deep; delete t.chests; for (const f of Object.values(t.farmers)) { delete f.mined; delete f.slain; delete f.armed; } const c = readSave(JSON.stringify(t)); return c.deep === 0 && JSON.stringify(c.dug) === '{}' && c.farmers[myPid].mined === 0; })()`));
  check('nonsense in the mine save is cleaned', await ev(`(() => { const t = JSON.parse(JSON.stringify(S)); t.deep = 999; t.dug = { 3: [5, 'x', -1, 99999], 77: [1] }; t.chests = { 10: 1, 11: 1 }; const c = readSave(JSON.stringify(t)); return c.deep === 40 && JSON.stringify(c.dug) === '{"3":[5]}' && JSON.stringify(c.chests) === '{"10":1}'; })()`));

  // ---- phase 7: new crops, the farmhouse, cooking, festivals, menus with the keyboard alone ----
  await ev(`UI.close(); S.weather = 'sun'; for (let i = 10; i < INV_SLOTS; i++) P.inv[i] = null`);
  check('sixteen crops, three or more a season, all drawn', await ev(`Object.keys(CROPS).length === 16 && [0, 1, 2, 3].every(s => Object.values(CROPS).filter(c => c.season === s).length >= 3) && Object.keys(CROPS).every(c => Art.crop[c].length === 6 && Art.icon[c] && Art.icon[c + '_seed'] && Art.icon[c + '_jar'] && ITEMS[c + '_seed'])`), await ev(`[Object.keys(CROPS).length, Object.keys(CROPS).filter(c => !(Art.crop[c] && Art.crop[c].length === 6 && Art.icon[c] && Art.icon[c + '_seed'] && Art.icon[c + '_jar']))]`));
  check('every dish is drawn and needs things that exist', await ev(`Object.entries(DISHES).every(([id, d]) => Art.icon[id] && ITEMS[id].dish && Object.keys(d.needs).every(k => k === 'fish' || k === 'forage' || ITEMS[k]) && (!d.from || VILLAGERS[d.from[0]]))`));
  check('a radish grows in spring', await ev(`(() => { const k = at(30, 30); S.soil[k] = { wet: 1, crop: null }; addTo(P.inv, 'radish_seed', 1); const i = P.inv.findIndex(s => s && s.id === 'radish_seed'); P.x = 30 * TILE + 8; P.y = 29 * TILE + 12; const ok = plant(i, 30, 30) && S.soil[k].crop.id === 'radish'; delete S.soil[k]; return ok; })()`));
  const day0 = await ev('S.day'); if (await ev('!!festivalToday()')) await ev('S.day++');
  await ev(`S.min = 700; S.coins += 40000; addTo(P.inv, 'wood', 200)`); await stand(94, 13, 'up'); await p.key('KeyE');
  check('Finn offers to build a kitchen', await panel() === 'villager' && await ev(`!!document.querySelector('[data-do=house]:not(:disabled)')`)); await tap('[data-do=house]');
  check('the farmhouse gets a kitchen', await ev('S.house === 1 && S.goals.house === 1') && await have('wood') === 0); await p.key('Escape');
  await ev(`addTo(P.inv, 'egg', 2)`); const fe = await have('fried_egg');
  await stand(await ev(`S.house > 1 ? 3 : 2`), 79, 'left'); await p.key('KeyE'); check('the bed offers to cook', await panel() === 'bed' && await ev(`!!document.querySelector('[data-do=kitchen]')`));
  await p.key('ArrowRight'); await p.key('Enter'); check('the arrow keys and Enter open the kitchen', await panel() === 'kitchen' && await ev(`document.body.classList.contains('keys')`));
  await p.key('ArrowDown'); check('the highlight goes to the first Cook button', await ev(`document.activeElement.dataset.do === 'cook' && document.activeElement.dataset.id === 'fried_egg'`)); await shot('42-kitchen');
  await p.key('Enter'); check('cooking a fried egg with the keyboard alone', await have('fried_egg') === fe + 1 && await have('egg') === 1 && await ev('S.goals.cook === 1'));
  check('no oven yet, no bread', await ev(`(() => { addTo(P.inv, 'wheat', 3); return !canCook('bread') && !cook('bread'); })()`));
  check('the pie waits for Hazel', await ev(`(() => { const h = friendOf('hazel').p; friendOf('hazel').p = 0; S.house = 2; addTo(P.inv, 'pumpkin', 1); addTo(P.inv, 'egg', 1); addTo(P.inv, 'wheat', 2); const ok = !canCook('pumpkin_pie'); friendOf('hazel').p = 300; const ok2 = canCook('pumpkin_pie'); friendOf('hazel').p = h; S.house = 1; return ok && ok2; })()`));
  check('fish stew takes any fish', await ev(`(() => { friendOf('theo').p = 200; for (const id in FISH) takeFrom(P.inv, id, countOf(id)); addTo(P.inv, 'perch', 1); addTo(P.inv, 'tomato', 1); const ok = cook('fish_stew') && countOf('perch') === 0 && countOf('fish_stew') === 1; return ok; })()`), await ev(`[S.house, nearHome(), countOf('fish_stew'), countOf('perch'), countOf('tomato')]`));
  await p.key('Escape');
  await ev(`S.min = 700; addTo(P.inv, 'wood', 300); addTo(P.inv, 'stone', 200)`); await stand(94, 13, 'up'); await p.key('KeyE'); await tap('[data-do=house]'); check('then an oven', await ev('S.house === 2'));
  await p.key('Escape'); await stand(5, 82, 'up'); check('bread from the oven', await ev(`cook('bread') && countOf('bread') === 1`));
  await ev('UI.close()'); check('a cooked dish heals in the mine', await ev(`ITEMS.bread.eat === 50 && ITEMS.fried_egg.kind === 'food'`));
  // a festival
  await ev(`S.day = 12; S.min = 600; addTo(P.inv, 'morel', 1)`); check('the Blossom Fair is on spring 12', await ev(`festivalNow() && festivalNow().id === 'blossom'`));
  check('everyone is in the square and the shops are shut', await ev(`Object.keys(FEST_SPOTS).every(id => { const v = villagerAt(id, 700); return Math.floor(v.x / TILE) === FEST_SPOTS[id][0] && Math.floor(v.y / TILE) === FEST_SPOTS[id][1]; }) && !atWork('rowan', 700)`));
  await ev('S.min = 700'); await stand(78, 19, 'up'); await sleep(100); await shot('43-festival'); await p.key('KeyE'); check('Hazel hosts the show', await panel() === 'villager' && await ev(`!!document.querySelector('[data-do=festival]')`));
  await tap('[data-do=festival]'); check('the show and the stall', await panel() === 'festival' && await ev(`document.querySelectorAll('[data-do=fenter]').length`) === 1);
  const c7 = await ev('S.coins'), m7 = await have('morel'); await tap('[data-do=fenter]'); check('a gold ribbon for a morel, and the blossom wreath', await ev('S.coins') === c7 + 1500 + 300 && await ev(`P.owned.includes('hat.petals') && S.goals.ribbon === 1 && P.fest.blossom === yearOf()`) && await have('morel') === m7, [c7, await ev(`[S.coins, P.owned, S.goals.ribbon, P.fest, yearOf()]`), await have('morel')]);
  check('once a year', await ev(`(() => { const c = S.coins; enterFestival(P.inv.findIndex(s => s && s.id === 'morel')); return S.coins === c; })()`)); await p.key('Escape');
  check('a festival hat cannot be bought in the wardrobe', await ev(`(() => { const c = S.coins; return dress('hat', 'leaves') === false && S.coins === c && !ownsWear(P, 'hat', 'leaves'); })()`));
  check('but the won one can be worn', await ev(`(() => { const w = P.wear.hat; const ok = dress('hat', 'petals') && P.wear.hat === 'petals'; dress('hat', w); return ok; })()`));
  check('a stick of wheat is not a dish', await ev(`!festKind(FESTIVALS[3], 'wheat') && festKind(FESTIVALS[3], 'bread') && festKind(FESTIVALS[1], 'perch') && festKind(FESTIVALS[2], 'yam')`));
  await ev(`S.day = ${day0}; S.min = 700`);
  check('an old farm without phase 7 still loads', await ev(`(() => { const t = JSON.parse(JSON.stringify(S)); delete t.house; for (const f of Object.values(t.farmers)) delete f.fest; const c = readSave(JSON.stringify(t)); return c.house === 0 && JSON.stringify(c.farmers[myPid].fest) === '{}'; })()`));
  check('nonsense in the farmhouse and festivals is cleaned', await ev(`(() => { const t = JSON.parse(JSON.stringify(S)); t.house = 99; t.farmers[myPid].fest = { blossom: 1, nope: 3, harvest: 'x' }; const c = readSave(JSON.stringify(t)); return c.house === 2 && JSON.stringify(c.farmers[myPid].fest) === '{"blossom":1}'; })()`));

  // ---- saving ----
  await p.key('Escape'); await tap('[data-do=save]'); const same = `JSON.stringify([S.day, S.min, S.coins, S.soil, S.objs, S.coop, S.barn, S.bridge, S.goals, S.stats, S.eng, S.met, S.requests, P.friends, P.fish, S.deep, S.dug, S.chests, P.mined, P.slain, P.armed, S.house, P.fest, P.inv, P.energy, P.wear, P.owned, P.tools])`;
  const before = await ev(same); check('a farm file reads back the same', await ev(`(() => { const a = JSON.parse(JSON.stringify(S)), c = readSave(JSON.stringify(S)); a.beds = {}; return Object.keys(a).filter(k => JSON.stringify(a[k]) !== JSON.stringify(c[k])); })()`).then(d => (d.length && console.log('     differs:', d), !d.length)));
  check('rubbish is not loaded', await ev(`['', '{}', '[1]', '{"v":1}', 'x'].every(t => readSave(t) === null)`));
  await ev('location.reload()'); await sleep(1500); await shot('20-title-again'); await tap('#menu [data-do=continue]'); const after = await ev(same); check('the farm is the same after a reload', after === before, [before.slice(0, 200), after.slice(0, 200)]);

  // ---- late nights, seasons ----
  await stand(19, 15); await ev('S.min = 1270; UI.dirty = true'); await sleep(200); await shot('21-night'); coins = await ev('S.coins'); await ev('S.min = 1550; minuteCarry = 9.9'); await sleep(600); check('2 AM ends the day', await panel() === 'morning'); await shot('22-collapsed'); check('it costs coins and energy', await ev('P.energy') === 50 && await ev('S.coins') === coins - 300, [await ev('P.energy'), coins, await ev('S.coins')]); await wake();
  await ev(`S.soil[at(19, 12)] = { wet: 1, crop: { id: 'turnip', age: 2 } }; S.day = 28; UI.dirty = true`); await night(); await shot('23-summer'); check('summer starts and spring crops wither', await ev('seasonOf() === 1 && soilAt(19, 12).crop.dead === 1')); await wake(); await stand(19, 13, 'up'); await p.key('KeyE'); check('cleared a withered crop', await ev('!soilAt(19, 12).crop'));
  await ev(`S.soil[at(19, 12)] = { wet: 0, crop: { id: 'tomato', age: 8 } }`); await p.key('KeyE'); check('tomatoes keep giving', await have('tomato') === 1 && await ev('soilAt(19, 12).crop.age') === 4);
  for (const [d, n] of [[57, 'autumn'], [85, 'winter']]) { await ev(`S.day = ${d}; S.min = 600; UI.dirty = true`); await sleep(500); await shot('24-' + n); }
  // ---- a game controller (a pretend one: the test browser has none) ----
  await ev(`window.fake = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', connected: true, buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0] }; navigator.getGamepads = () => [window.fake]; UI.close()`);
  const padPress = async i => { await ev(`fake.buttons[${i}].pressed = true`); await sleep(120); await ev(`fake.buttons[${i}].pressed = false`); await sleep(120); };
  await stand(19, 15, 'down'); await padPress(5); check('a controller switches the screen to controller buttons', await ev(`document.body.classList.contains('pad') && !!document.querySelector('#clock .pb')`));
  let px = await ev('P.x'); await ev('fake.axes[0] = 1'); await sleep(400); await ev('fake.axes[0] = 0'); check('the stick walks', await ev('P.x') > px + 10, [px, await ev('[P.x, P.energy, Me.swing, UI.panel, Mine.floor, Pad.active, [...In.keys]]')]);
  await padPress(9); check('Start opens the menu', await panel() === 'book' && await ev('UI.tab') === 'settings' && await ev(`!!document.querySelector('.padhint')`)); await shot('36-controller-menu');
  await padPress(4); check('LB turns the page', await ev('UI.tab') === 'friends'); await padPress(13); check('the highlight moves', await ev(`document.body.classList.contains('pad') && document.querySelector('#panel').contains(document.activeElement)`));
  await padPress(1); check('B closes', !await panel()); await p.key('KeyW'); check('a key switches back', await ev(`!document.body.classList.contains('pad')`)); await ev(`fake.connected = false`);
  await p.key('Escape'); await tap('[data-do=quit]'); check('back to the title', await ev('!Game.on') && !await panel());
  await tap('#menu [data-do=new]'); check('asks before replacing a farm', await panel() === 'confirmNew'); await shot('25-confirm');
  const goals = await ev('Object.keys(Game.stored.goals).length'); check('all goals were reached, but for the three in village-test.mjs', goals === 32, goals);
  await tap('[data-do=reallyNew]'); check('a new farm keeps your clothes', await ev(`P.wear.hat === 'frog' && P.wear.hair === 'pink' && P.owned.includes('hat.frog')`));
  check('no errors in the console', !p.errors.length, p.errors);
} catch (e) { bad++; console.log('STOPPED ' + e.stack); } finally { b.close(); }
console.log(bad ? `${bad} problem(s)` : 'All good'); process.exit(bad ? 1 : 0);
