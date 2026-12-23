// Two players on one farm, over the real connection (needs the internet): node tools/coop-test.mjs [folder for screenshots]
import { launch, sleep } from './shot.mjs'; import { pathToFileURL, fileURLToPath } from 'node:url'; import { mkdirSync } from 'node:fs'; import { join } from 'node:path';
const url = pathToFileURL(fileURLToPath(new URL('../index.html', import.meta.url))).href, shots = process.argv[2]; if (shots) mkdirSync(shots, { recursive: true });
let bad = 0; const check = (name, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || more === '' ? '' : '  -> ' + JSON.stringify(more)}`); };
const b = await launch();
const until = async (p, x, ms = 5000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await p.eval(x)) return true; await sleep(80); } return false; };
const tap = async (p, sel) => { const r = await p.eval(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (!r) throw new Error('Cannot click ' + sel); await p.click(...r); await sleep(120); };
const stand = async (p, x, y, dir) => { await p.eval(`P.x = ${x} * TILE + 8; P.y = ${y} * TILE + 12; P.dir = '${dir}'; View.camera(P.x, P.y, 0)`); await sleep(250); };   // long enough for the leader to hear where they are
// Everything both should agree on. Clock and position are left out: they move all the time
const farm = `JSON.stringify([S.id, S.day, S.coins, S.weather, S.next, S.coop, S.barn, S.bridge, S.goals, S.stats, S.bin, Object.entries(S.soil).sort(), Object.entries(S.objs).sort(), Object.entries(S.farmers).sort().map(([k, f]) => [k, f.name, f.look, f.inv, f.energy, f.water, f.tools])].map(v => v), (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v)`;
const agree = async (p, q) => { for (let i = 0; i < 40; i++) { const [x, y] = await Promise.all([p.eval(farm), q.eval(farm)]); if (x === y) return true; await sleep(100); } return false; };
const join2 = async (p, code) => { await tap(p, '#menu [data-do=friends]'); await p.eval(`document.querySelector('#code').value = '${code}'`); await tap(p, '[data-do=join]'); return until(p, 'Game.on', 45000); };
const bed = async p => { const [x, y] = await p.eval(`(m => [Math.floor(m.x / TILE), Math.floor((m.y - 3) / TILE)])(morningSpot(P))`); await stand(p, x, y, 'left'); await p.key('KeyE'); await sleep(80); await tap(p, '[data-do=sleep]'); };
try {
  const h = await b.page(url, 1100, 620, true), g = await b.page(url, 1100, 620, true);
  check('two different players', await h.eval('homePid') !== await g.eval('homePid'));
  await h.eval(`setFarmerName('Ash')`); await g.eval(`setFarmerName('Birch')`); await g.eval(`keep(WEAR_KEY, JSON.stringify({ wear: { hat: 'cat', hair: 'mint', style: 'long', shirt: 'white', extra: 'glasses' }, owned: ['hat.cat', 'extra.glasses'] }))`); await tap(h, '#menu [data-do=new]'); await tap(h, '[data-do=begin]'); await h.eval('Cut.stop()'); await h.eval(`for (let y = 9; y < 17; y++) for (let x = 15; x < 23; x++) delete S.objs[at(x, y)]`);
  await h.key('Escape'); await sleep(350); await tap(h, '[data-tab=friends]'); await until(h, `!!document.querySelector('[data-do=host]')`); await sleep(250); await tap(h, '[data-do=host]'); if (!await until(h, `Net.status === 'in' && Net.isHost`, 30000)) throw new Error('The farm did not open: ' + await h.eval('Net.note'));
  const code = await h.eval('Net.code'); check('the farm has a code', /^[A-Z0-9]{5}$/.test(code)); await h.key('Escape');
  let t = Date.now(); if (!await join2(g, code)) throw new Error('Birch could not join: ' + await g.eval('Net.note')); console.log(`     joined after ${((Date.now() - t) / 1000).toFixed(1)} s`);
  check('the visitor is not the leader', await g.eval('Co.guest()') && await h.eval('Net.isHost')); check('both have the same farm', await agree(h, g)); check('the visitor arrives in their own clothes', await h.eval(`(f => f.wear.hat === 'cat' && f.wear.hair === 'mint' && f.wear.extra === 'glasses' && f.owned.includes('hat.cat'))(S.farmers[[...Co.mates.values()][0].pid])`) && await g.eval(`P.wear.hat === 'cat'`));
  await g.key('KeyO'); await tap(g, '[data-part=hat][data-id=bow]'); await g.eval(`S.coins = 300; UI.dirty = true`); await sleep(150); await tap(g, '[data-do=buyWear]'); check('a visitor buys with the shared coins, and the leader sees it', await until(h, `S.coins === 150 && Object.values(S.farmers).some(f => f.wear.hat === 'bow')`), await h.eval('S.coins')); await g.key('Escape'); await h.eval(`S.coins = 300; Co.dirty = true`); await until(g, 'S.coins === 300');
  check('the visitor has a house of their own, and starts at its door', await g.eval(`P.home === 1 && homeStands(1) && !homeStands(2)`) && await h.eval(`P.home === 0 && homeStands(1) && homeWall(46, 10) && Object.values(S.farmers)[1].home === 1`)); if (shots) await g.shot(join(shots, 'coop-house.png'));
  check('two farmers with different looks', await h.eval(`(f => f.length === 2 && f[0].look !== f[1].look)(Object.values(S.farmers))`));

  // ---- both work ----
  await stand(h, 17, 13, 'up'); await stand(g, 20, 13, 'up'); check('they see each other', await until(h, `[...Co.mates.values()].some(m => m.seen && Math.abs(m.x - 20 * 16 - 8) < 2)`) && await until(g, `[...Co.mates.values()].some(m => m.seen && Math.abs(m.x - 17 * 16 - 8) < 2)`));
  for (const p of [h, g]) { await p.key('Digit1'); await p.key('Space'); } check('both till', await until(h, `soilAt(17, 12) && soilAt(20, 12)`) && await until(g, `soilAt(17, 12) && soilAt(20, 12)`)); await sleep(400);
  for (const p of [h, g]) { await p.key('Digit5'); await p.key('Space'); await sleep(300); await p.key('Digit2'); await p.key('Space'); } check('both plant and water', await until(g, `[17, 20].every(x => soilAt(x, 12).crop && soilAt(x, 12).wet)`)); await sleep(400);
  check('each has their own bag and energy', await h.eval(`countOf('turnip_seed') === 9 && P.energy === 96`) && await g.eval(`countOf('turnip_seed') === 4 && P.energy === 96`), [await h.eval('P.energy'), await g.eval('P.energy')]);
  check('the farms still match', await agree(h, g)); if (shots) { await h.shot(join(shots, 'coop-ash.png')); await g.shot(join(shots, 'coop-birch.png')); }
  await h.eval(`S.coins = 2000; S.min = 600; S.weather = 'sun'; Co.dirty = true`); await until(g, 'S.coins === 2000'); await stand(g, 46, 18, 'up'); await g.key('KeyE'); check('the visitor can shop', await g.eval('UI.panel') === 'shop'); await tap(g, '[data-id=sprinkler][data-n="1"]');
  check('coins are shared, the sprinkler is not', await until(h, 'S.coins === 1780') && await until(g, `S.coins === 1780 && countOf('sprinkler') === 1`) && await h.eval(`countOf('sprinkler')`) === 0); await g.key('Escape');
  const same = await Promise.all([h, g].map(p => p.eval('S.min * 1 + minuteCarry'))); check('the clocks agree', Math.abs(same[0] - same[1]) < 2, same);

  // ---- tools, cows ----
  const birch = await g.eval('myPid'); await h.eval(`addTo(S.farmers['${birch}'].inv, 'stone', 30); addTo(S.farmers['${birch}'].inv, 'copper_bar', 5); for (let x = 15; x < 19; x++) { delete S.objs[at(x, 15)]; delete S.soil[at(x, 15)]; } Co.dirty = true`); await until(g, `countOf('stone') >= 30 && countOf('copper_bar') === 5`);
  await h.eval(`S.min = 700; S.weather = 'sun'; Co.dirty = true`); await until(g, 'S.min >= 700'); await stand(g, 61, 27, 'up'); await g.key('KeyE'); await tap(g, '[data-do=tool][data-id=hoe]'); check('a visitor upgrades their own hoe only', await until(h, `S.farmers['${birch}'].tools.hoe === 1`) && await h.eval('P.tools.hoe') === 0 && await until(g, 'P.tools.hoe === 1')); await g.key('Escape');
  await stand(g, 19, 15, 'left'); await g.key('Digit1'); await g.key('Space'); check('the wide hoe works the way the visitor faces', await until(h, '[18, 17, 16].every(x => soilAt(x, 15)) && !soilAt(15, 15)'), await h.eval('[15, 16, 17, 18].map(x => !!soilAt(x, 15))'));
  await h.eval(`S.barn.built = true; S.barn.cows = [{ name: 'Daisy', v: 1, love: 50, petted: 0, milk: 2, kind: 'cow' }]; S.min = 600; S.weather = 'sun'; Co.dirty = true`); await until(g, 'S.barn.cows.length === 1');
  await g.eval(`(() => { const c = cowPos(0); P.x = c.x + 14; P.y = c.y + 4; P.dir = 'left'; View.camera(P.x, P.y, 0); })()`); await sleep(300); await g.key('KeyE');
  check('a visitor milks a cow into their own bag', await until(h, `countOf('milk', S.farmers['${birch}'].inv) === 1 && S.barn.cows[0].milk === 0 && countOf('milk') === 0`) && await until(g, `countOf('milk') === 1`)); if (shots) await g.shot(join(shots, 'coop-milk.png'));
  check('the farms match after that', await agree(h, g));

  // ---- the village ----
  await h.eval(`S.min = 600; Co.dirty = true; addTo(S.farmers['${birch}'].inv, 'egg', 1)`); await until(g, `countOf('egg') === 1 && S.min < 700`);
  if (await g.eval(`P.inv.findIndex(s => s && s.id === 'egg')`) > 9) { await g.eval(`run('swap', P.inv.findIndex(s => s && s.id === 'egg'), 9)`); await until(g, `P.inv[9]?.id === 'egg'`); }
  const egg = await g.eval(`P.inv.findIndex(s => s && s.id === 'egg')`); await g.key('Digit' + (egg + 1) % 10); await sleep(200);
  await stand(g, 77, 12, 'right'); await g.key('KeyE'); await sleep(300); await tap(g, '[data-do=gift]');
  check('a visitor befriends Hazel for themself', await until(h, `S.farmers['${birch}'].friends.hazel?.p === 60 && !P.friends.hazel && S.met.hazel === 1`), await h.eval(`S.farmers['${birch}'].friends`)); if (shots) await g.shot(join(shots, 'coop-hazel.png')); await g.key('Escape');
  check('both see Hazel in the same place', Math.abs(await h.eval(`villagerAt('hazel', 1000).x`) - await g.eval(`villagerAt('hazel', 1000).x`)) < 1);

  // ---- the mine ----
  await h.eval(`S.bridge = true; Co.dirty = true`); await until(g, 'S.bridge');
  await stand(g, 45, 67, 'up'); await g.key('KeyE'); await sleep(200); await tap(g, '[data-do=mine][data-floor="1"]');
  check('a visitor goes down the mine', await until(h, `S.deep === 1 && S.farmers['${birch}'].armed === 1 && countOf('sword', S.farmers['${birch}'].inv) === 1`) && await g.eval('Mine.floor') === 1);
  check('the leader sees them leave the farm', await until(h, `[...Co.mates.values()].some(m => m.z === 1)`) && await h.eval(`(() => { const f = S.farmers['${birch}']; return Math.floor(f.x / TILE) === 45; })()`));
  check('both build the same floor', await h.eval(`(f => [f.start, f.rocks.size, f.mons.length].join())(mineFloor(1))`) === await g.eval(`(f => [f.start, f.rocks.size, f.mons.length].join())(Mine.map)`));
  const rk = await g.eval(`[...Mine.map.rocks.keys()].find(k => !Mine.solid(k % MINE_W, Math.floor(k / MINE_W) + 1))`), rt = await g.eval(`Mine.map.rocks.get(${rk})`);
  await g.eval(`(k => { P.x = k % MINE_W * TILE + 8; P.y = (Math.floor(k / MINE_W) + 1) * TILE + 12; P.dir = 'up'; P.sel = P.inv.findIndex(s => s && s.id === 'pickaxe'); })(${rk})`); await sleep(150);
  for (let i = 0; i < 10 && await g.eval(`Mine.rockShown(${rk})`); i++) { await g.key('Space'); await sleep(450); }
  check('a rock the visitor breaks is gone for everyone', await until(h, `(S.dug[1] || []).includes(${rk}) && S.farmers['${birch}'].mined === 1`) && await until(g, `(S.dug[1] || []).includes(${rk})`), rt);
  if (shots) await g.shot(join(shots, 'coop-mine.png'));
  await g.eval('Mine.leave()'); check('and back up', await until(h, `[...Co.mates.values()].every(m => !m.z)`));

  // ---- stories, courting and a wedding ----
  await h.eval(`S.min = 720; S.weather = 'sun'; S.cabins[0] = 2; (f => { f.friends.luna = { p: 1000, talk: 0, gift: 0, wk: 0, gifts: 0, got: 1, said: '', seen: 0 }; f.dating = { luna: 1 }; addTo(f.inv, 'pendant', 1); })(S.farmers['${birch}']); Co.dirty = true`); await until(g, `countOf('pendant') === 1`);
  await stand(g, ...await g.eval(`(() => { const r = roomPlan('library'); return [r.ox + r.work[0], r.fy + r.work[1] + 2]; })()`), 'up'); await g.key('KeyE'); await sleep(300); await tap(g, '[data-do=scene]'); await tap(g, '[data-do=more]'); await tap(g, '[data-do=more]'); await tap(g, '[data-do=answer]');
  check('a visitor hears a story of their own', await until(h, `S.farmers['${birch}'].friends.luna.seen === 1 && !P.friends.luna`)); await g.key('Escape'); await g.key('KeyE'); await sleep(300); await tap(g, '[data-do=propose]');
  check('a visitor gets engaged, and only they do', await until(h, `S.farmers['${birch}'].promise?.id === 'luna' && !P.promise`) && await until(g, `P.promise?.id === 'luna'`)); await g.key('Escape');
  await h.eval(`(f => { f.promise = null; f.spouse = 'luna'; })(S.farmers['${birch}']); Co.dirty = true`); await until(g, `P.spouse === 'luna'`);
  check('both see her at the visitor\'s house in the morning', await h.eval(`villagerAt('luna', 480).spot === 'farm' && villagerAt('luna', 480).x`) === await g.eval(`villagerAt('luna', 480).x`)); check('the leader cannot court her now', await h.eval(`promisedTo('luna') || spouseOf('luna') ? 1 : 0`) === 1);
  await h.eval(`S.coins += 4000; Co.dirty = true`); await sleep(400); const purse = await h.eval('S.coins'); await g.eval(`(() => { const v = villagerAt('hazel'); P.x = v.x; P.y = v.y + 12; View.camera(P.x, P.y, 0); })()`); await until(h, `nearVillager('hazel', S.farmers['${birch}'])`); await g.eval(`run('part', 'luna')`);
  check('a visitor separates, and the farm pays Hazel', await until(h, `S.farmers['${birch}'].spouse === '' && S.coins === ${purse} - PART_COST`) && await until(g, `P.spouse === ''`));
  const herd = await h.eval('S.barn.cows.length'); await g.eval(`run('buycow', 'sheep')`); check('a visitor buys a sheep for the farm', await until(h, `S.barn.cows.length === ${herd} + 1 && S.barn.cows[${herd}].kind === 'sheep'`) && await until(g, `S.barn.cows[${herd}]?.kind === 'sheep'`));

  // ---- the kitchen and a festival ----
  await h.eval(`S.cabins[0] = 1; S.min = 700; addTo(S.farmers['${birch}'].inv, 'egg', 1); Co.dirty = true`); await until(g, `S.cabins[0] === 1 && countOf('egg') >= 1`);
  await g.eval(`Object.assign(P, bedSide(1)); View.camera(P.x, P.y, 0)`); await sleep(250); await until(h, `roomHere(S.farmers['${birch}']) === 'house1'`);
  await g.eval(`run('cook', 'fried_egg')`); check('a visitor cooks in their own kitchen', await until(h, `countOf('fried_egg', S.farmers['${birch}'].inv) === 1 && S.stats.cooked === 1`) && await until(g, `countOf('fried_egg') === 1`));
  const d0 = await h.eval('S.day'); await h.eval(`S.day = 12; S.min = 700; addTo(S.farmers['${birch}'].inv, 'morel', 1); Co.dirty = true`); await until(g, `S.day === 12 && countOf('morel') >= 1`);
  check('both see the festival crowd in the same place', await g.eval(`!!festivalNow() && Math.floor(villagerAt('hazel').x / TILE) === 78`) && await h.eval(`Math.floor(villagerAt('hazel').x / TILE) === 78`));
  await stand(g, 78, 19, 'up'); await until(h, `Math.abs(S.farmers['${birch}'].x - (78 * TILE + 8)) < 4`);
  await g.eval(`run('fenter', P.inv.findIndex(s => s && s.id === 'morel'))`);
  check('a visitor wins a ribbon and the hat for themself', await until(h, `S.farmers['${birch}'].fest.blossom === 1 && S.farmers['${birch}'].owned.includes('hat.petals') && !(P.fest && P.fest.blossom)`) && await until(g, `P.owned.includes('hat.petals')`));
  if (shots) await g.shot(join(shots, 'coop-festival.png'));
  await h.eval(`S.day = ${d0}; Co.dirty = true`); await until(g, `S.day === ${d0}`);

  // ---- belts and an auto planter ----
  await h.eval(`for (let y = 16; y < 19; y++) for (let x = 14; x < 21; x++) { delete S.objs[at(x, y)]; delete S.soil[at(x, y)]; } const f = S.farmers['${birch}']; addTo(f.inv, 'belt', 2); addTo(f.inv, 'turnip_seed', 3); S.objs[at(15, 17)] = newObj('chest'); addTo(objAt(15, 17).items, 'turnip', 1); S.objs[at(17, 17)] = newObj('chest'); S.objs[at(19, 18)] = newObj('planter'); S.objs[at(18, 16)] = newObj('windmill'); S.soil[at(20, 17)] = { wet: 0, crop: null }; Co.dirty = true`);
  await until(g, `countOf('belt') === 2 && objAt(19, 18)?.t === 'planter'`); await g.eval(`run('place', P.inv.findIndex(s => s && s.id === 'belt'), 16, 17, 'right')`);
  check('a visitor lays a belt the way they face', await until(h, `objAt(16, 17)?.t === 'belt' && objAt(16, 17).d === 1 && countOf('belt', S.farmers['${birch}'].inv) === 1`));
  await h.eval(`for (let i = 0; i < 3; i++) stepMachines(); Co.dirty = true`); check('the belt moves a turnip from chest to chest for both', await until(g, `countOf('turnip', objAt(17, 17).items) === 1 && !countOf('turnip', objAt(15, 17).items)`));
  await g.eval(`UI.open('machine', at(19, 18))`); await sleep(200); await tap(g, `[data-box=bag][data-i="${await g.eval(`P.inv.findIndex(s => s && s.id === 'turnip_seed')`)}"]`);
  check('a visitor fills the planter from their bag', await until(h, `countOf('turnip_seed', objAt(19, 18).items) >= 3 && !countOf('turnip_seed', S.farmers['${birch}'].inv)`)); if (shots) await g.shot(join(shots, 'coop-planter.png')); await g.key('Escape');
  await h.eval(`stepMachines(); Co.dirty = true`); check('it sows for both', await until(g, `S.stats.robotSown === 1 && soilAt(20, 17).crop?.id === 'turnip'`)); check('the farms match after the machines', await agree(h, g));

  // ---- nights ----
  await bed(h); await sleep(500); check('one in bed does not end the day', await h.eval('S.day') === 1 && await h.eval('Me.inBed()') && await g.eval(`Object.keys(S.beds).length`) === 1); if (shots) await h.shot(join(shots, 'coop-bed.png'));
  await bed(g); check('the night starts when both are in bed', await until(h, `S.day === 2 && UI.panel === 'morning'`) && await until(g, `S.day === 2 && UI.panel === 'morning'`)); await sleep(500);
  check('each wakes up in their own house', await h.eval(`roomHere() === 'house'`) && await g.eval(`roomHere() === 'house1'`)); for (const p of [h, g]) await tap(p, '#panel [data-do=close]'); check('the crops grew for both', await g.eval('soilAt(20, 12).crop.age') === 1 && await agree(h, g));

  // ---- a reload and coming back ----
  const seeds = await g.eval(`countOf('turnip_seed')`); await g.eval('location.reload()'); check('the leader notices someone leaving', await until(h, 'Net.people.size === 0', 20000)); await sleep(1500);
  check('a visitor can come back', await join2(g, code), await g.eval('Net.note').catch(String)); check('to the same bag, not a new one', await g.eval(`countOf('turnip_seed')`) === seeds && await h.eval('Object.keys(S.farmers).length') === 2); check('and the same farm', await agree(h, g));

  // ---- the leader leaves while the other one is in bed ----
  await bed(g); await sleep(400); const mark = await h.eval('S.coins'); await h.key('Escape'); await tap(h, '[data-tab=settings]'); await tap(h, '[data-do=quit]'); check('the leader is back at the title', await h.eval('!Game.on'));
  check('the other one leads now', await until(g, 'Net.isHost', 15000)); check('and their night starts', await until(g, `S.day === 3 && UI.panel === 'morning'`, 4000), await g.eval('[S.day, UI.panel]')); if (await g.eval('UI.panel')) await tap(g, '#panel [data-do=close]');
  check('with the whole farm', await g.eval('S.coins') === mark && await g.eval('!!soilAt(17, 12).crop')); await sleep(300); check('kept as a copy, not over an own farm', await g.eval(`!!storedSave('friend') && !storedSave('farm')`));
  check('the first leader still has the farm', await h.eval(`storedSave('farm').coins`) === mark);
  check('the first leader can visit', await join2(h, code)); check('the farms match again', await agree(h, g) && await h.eval('S.day') === 3 && await h.eval('Co.guest()'));
  check('the old farm of the first leader is untouched', await h.eval(`storedSave('farm').day`) === 2);

  // ---- started from a Game Holder room, the visitor first ----
  const room = 'T' + Date.now().toString(36).toUpperCase() + '-1', from = (name, host) => b.page(`${url}?room=${room}&name=${name}&host=${host}&players=2`, 1100, 620, true);
  const v = await from('Dale', 0), o = await from('Cedar', 1); check('a room opens the farm of its host', await until(o, `Game.on && Net.isHost && Net.code === '${room}'`, 30000), await o.eval('Net.note'));
  check('and the others walk in by themselves', await until(v, 'Game.on && Co.guest()', 45000), await v.eval('Net.note')); check('on the same farm, with their room names', await agree(o, v) && await v.eval(`Object.values(S.farmers).map(f => f.name).sort().join()`) === 'Cedar,Dale');
  const id = await o.eval('S.id'); await o.eval('location.reload()'); await sleep(1500); check('a host who restarts is back on the same farm', await until(o, `Game.on && Net.people.size === 1 && !!Net.lead.host`, 45000) && await agree(o, v) && await v.eval('S.id') === id && await o.eval('Net.isHost') !== await v.eval('Net.isHost'));
  // ---- the story together ----
  const boss = await o.eval('Net.isHost') ? o : v, mate = boss === o ? v : o; await boss.eval(`S.story = 0; S.min = 720; S.weather = 'sun'; Co.dirty = true; Hook.toast('')`); await until(mate, 'S.min >= 720 && S.min < 760');
  await mate.eval(`(() => { const q = villagerAt('hazel'); P.x = q.x; P.y = q.y + 12; })()`); await sleep(500); await mate.eval(`run('tale', 0, 0)`); check('a visitor moves the story on for both', await until(boss, 'S.story === 1') && await until(mate, 'S.story === 1'));
  await boss.eval(`Hook.cut('finale')`); check('both see the last lantern', await until(boss, 'Cut.on') && await until(mate, 'Cut.on')); for (const p of [boss, mate]) await p.eval('Cut.stop()');
  const plain = await b.page(`${url}?room=${room}`, 1100, 620, true); check('a plain invite link still waits for Join', await plain.eval(`Net.status === 'off' && UI.panel === 'friends' && document.querySelector('#code').value === '${room}'`));
  check('no errors in the console', [h, g, v, o, plain].every(p => !p.errors.length), [h, g, v, o, plain].map(p => p.errors));
} catch (e) { bad++; console.log('STOPPED ' + e.stack); } finally { b.close(); }
console.log(bad ? `${bad} problem(s)` : 'All good'); process.exit(bad ? 1 : 0);
