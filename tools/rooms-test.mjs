// Tests the insides of the buildings: every room, the doors, sleeping, cooking, who is inside and when. Usage: node tools/rooms-test.mjs [folder for pictures]
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './shot.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), shots = process.argv[2]; let bad = 0;
const check = (what, ok, got) => { console.log((ok ? 'ok    ' : 'FAIL  ') + what + (ok || got === undefined ? '' : '  got ' + JSON.stringify(got))); if (!ok) bad++; };
const b = await launch(); try {
  const p = await b.page('file://' + join(root, 'index.html'), 1200, 700), ev = p.eval, shot = async n => { if (shots) await p.shot(join(shots, n + '.png')); };
  const stand = async (x, y, dir) => { await ev(`P.x = ${x} * TILE + 8; P.y = ${y} * TILE + 12; P.dir = '${dir}'; View.camera(P.x, P.y, 0)`); await sleep(60); };
  await ev(`Game.fresh(); S.story = STORY.length; S.weather = 'sun'; S.next = 'sun'; S.day = 4; S.min = 720`); await sleep(100);
  // ---- every room ----
  const plan = await ev(`(() => { const out = [];
    const rooms = [...ROOM_NAMES.map(n => [n, 0, []]), ['house', 1, []], ['house', 2, []], ...DATEABLE.map(id => ['house', 2, [id]]), ['house', 2, DATEABLE.slice(0, 4)], ['house', 2, DATEABLE.slice(2)], ['house', 0, DATEABLE.slice(0, 4)], ['house', 1, DATEABLE.slice(0, 4)], ...[1, 2, 3].flatMap(i => [[HOMES[i], 1, []], [HOMES[i], 2, DATEABLE.slice(0, 4)]])], keep = S.farmers;
    for (const [n, lv, wed] of rooms) { const hi = HOMES.indexOf(n); S.house = lv; S.cabins = [lv, lv, lv]; P.home = Math.max(0, hi); S.farmers = { [myPid]: P }; P.spouse = wed[0] || ''; wed.slice(1).forEach((id, i) => { S.farmers['t' + i] = { ...P, spouse: id }; });
      const r = roomPlan(n), tag = n + lv + wed, seen = new Set(), q = [[r.dx, r.h - 1]], used = {}; if (r.w > 15 || r.h > 10) out.push(tag + ' too big');
      while (q.length) { const [x, y] = q.pop(), k = x + ',' + y; if (seen.has(k) || roomSolid(r.ox + x, r.fy + y)) continue; seen.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
      for (const it of r.items) { const f = FURN[it[0]]; if (!furnArt(it[0], it[3])) out.push(tag + ' no picture ' + it); if (f.flat && (it[1] < 0 || it[1] + f.w > r.w || it[2] + f.h > r.h)) out.push(tag + ' rug sticks out ' + it); if (it[2] < 0 || f.flat) continue; let ok = false;
        for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const X = it[1] + x, Y = it[2] + y, k = X + ',' + Y; if (X >= r.w || Y >= r.h) out.push(tag + ' sticks out ' + it); if (used[k]) out.push(tag + ' overlap ' + it + ' and ' + used[k]); used[k] = it[0]; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => seen.has(X + a + ',' + (Y + c)))) ok = true; }
        if (!ok) out.push(tag + ' out of reach ' + it); }
      for (const s of hi >= 0 ? wed.map((_, i) => SPOUSE_SPOT[i]) : [r.home, r.work]) if (s && !seen.has(s[0] + ',' + s[1]) && s !== r.work) out.push(tag + ' cannot stand at ' + s); else if (s && r.taken.has(s[0] + ',' + s[1])) out.push(tag + ' in the furniture ' + s);
      if (hi >= 0) for (let i = 0; i < 4; i++) { const m = bedSide(hi, i); if (!seen.has((Math.floor(m.x / 16) - r.ox) + ',' + (Math.floor((m.y - 3) / 16) - r.fy))) out.push(tag + ' wakes up in the furniture ' + i); }
    } S.farmers = keep; P.spouse = ''; P.home = 0; S.house = 0; S.cabins = [0, 0, 0]; return out; })()`);
  check('nothing overlaps, sticks out or is out of reach in any room', !plan.length, plan);
  // ---- doors ----
  await ev(`(() => { for (const i of [1, 2, 3]) { const f = S.farmers['n' + i] = newFarmer(['', 'Birch', 'Cedar', 'Dill'][i], i, 0); f.home = 0; if (settle(f) !== i) throw new Error('Wrong house'); } })()`);
  for (const n of await ev('ROOM_NAMES')) {
    const [x, y] = await ev(`doorOf('${n}')`); await stand(x, y, 'up'); await p.key('KeyE'); await sleep(60); const a = await ev('roomHere()'); await ev(`P.dir = 'down'`); await p.key('KeyE'); await sleep(60);
    const c = await ev('[Math.floor(P.x / TILE), Math.floor((P.y - 3) / TILE), roomHere()]'); check(`in and out of ${n}`, a === n && c[0] === x && c[1] === y && c[2] === '', [a, c, x, y]);
  }
  await ev(`Object.assign(P, insideSpot('inn'))`); await ev(`P.y += TILE`); await sleep(120); check('walking onto the mat leaves', await ev(`!roomHere() && P.dir === 'down'`));
  // ---- a house for every farmer ----
  check('every house can be reached on foot, and so can the way out', await ev(`(() => { const seen = new Set(), q = [[23, 10]]; while (q.length) { const [x, y] = q.pop(), k = at(x, y), o = objAt(x, y); if (seen.has(k) || solidAt(x, y) && !(o && !MACHINES[o.t])) continue; seen.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } return HOMES.every((n, i) => seen.has(at(...homeFront(i)))); })()`));
  check('nothing can be tilled or built where a house stands', await ev(`[1, 2, 3].every(i => !openGround(...homeFront(i)) && !openGround(HOME_AT[i].x, HOME_AT[i].y) && solidAt(HOME_AT[i].x, HOME_AT[i].y))`));
  check('married people live with their own farmer, and walk over open ground', await ev(`(() => { const bad = [], ids = ['luna', 'theo', 'mira']; S.weather = 'sun'; ids.forEach((id, j) => { const f = S.farmers['n' + (j + 1)]; f.spouse = id; S.cabins[j] = 2; }); ids.forEach((id, j) => { const i = j + 1; if (villagerAt(id, 1500).room !== HOMES[i] || villagerAt(id, 410).room) bad.push(id); for (let m = 360; m < 1560; m++) { const v = villagerAt(id, m); if (v.inside) continue; const x = Math.floor(v.x / 16), y = Math.floor((v.y - 3) / 16); if (BLOCKED[at(x, y)] || isWater(x, y) || homeWall(x, y)) { bad.push([id, m, x, y]); break; } } }); for (let i = 1; i < 4; i++) S.farmers['n' + i].spouse = ''; S.cabins = [0, 0, 0]; return bad.length ? JSON.stringify(bad) : 'ok'; })()`) === 'ok');
  check('Finn builds on your own house only', await ev(`(() => { const me = P, spot = villagerAt('finn', 700); S.min = 700; S.coins = 1e5; P = S.farmers.n2; addTo(P.inv, 'wood', 900); Object.assign(P, { x: spot.x, y: spot.y + 12 }); const ok = buildHouse(); P = me; return ok && S.house === 0 && S.cabins.join() === '0,1,0'; })()`));
  check('everybody wakes up in their own house', await ev(`Object.values(S.farmers).every((f, i) => roomHere(morningSpot(f)) === HOMES[i])`));
  check('the houses are saved', await ev(`(() => { const c = readSave(farmJSON()); return c.cabins.join() === '0,1,0' && Object.values(c.farmers).map(f => f.home).join() === '0,1,2,3'; })()`));
  check('nonsense in the houses is cleaned', await ev(`(() => { const t = JSON.parse(farmJSON()); t.cabins = [9, 'x']; t.farmers.n1.home = 77; const c = readSave(JSON.stringify(t)); return c.cabins.join() === '2,0,0' && c.farmers.n1.home === 3; })()`));
  check('a shared farm from before gets houses, and loses nothing', await ev(`(() => { const t = JSON.parse(farmJSON()), a = at(47, 10), c0 = at(46, 24); delete t.cabins; t.house = 2; for (const f of Object.values(t.farmers)) delete f.home; t.objs = { [a]: { t: 'chest', items: [{ id: 'wood', n: 7, q: 0 }] }, [at(45, 9)]: { t: 'tree', v: 0, hp: 5 } }; t.soil = { [c0]: { wet: 1, crop: { id: 'turnip', age: 2 } } }; const c = readSave(JSON.stringify(t)), o = Object.values(c.objs), s = Object.values(c.soil); return Object.values(c.farmers).map(f => f.home).join() === '0,1,2,3' && c.cabins.join() === '2,2,2' && o.length === 1 && o[0].items[0].n === 7 && !c.objs[a] && s.length === 1 && s[0].crop.age === 2 && !c.soil[c0]; })()`));
  check('a farm with one farmer has one house', await ev(`(() => { const t = JSON.parse(farmJSON()); for (const i of [1, 2, 3]) delete t.farmers['n' + i]; const keep = S; S = readSave(JSON.stringify(t)); const n = HOMES.filter((h, i) => homeStands(i)).length; S = keep; return n === 1; })()`));
  check('a fifth farmer moves in with somebody who is away', await ev(`(() => { const f = S.farmers.n5 = newFarmer('Elm', 0, 0), i = settle(f, S, ['n1', 'n3']); const ok = i === 2 && S.cabins[1] === 1 && morningSpot(f).x !== morningSpot(S.farmers.n2).x; delete S.farmers.n5; return ok; })()`));
  await stand(46, 13, 'down'); await ev(`Object.assign(P, { x: 47 * 16 + 8, y: 11 * 16 + 12 })`); await sleep(120); check('nobody is stuck inside a new house', await ev(`Math.floor((P.y - 3) / 16) === 13 && !Me.blocked(P.x, P.y)`));
  for (const i of [1, 2, 3]) { await ev(`S.min = 700; (([x, y]) => { P.x = x * 16 + 8; P.y = y * 16 + 26; View.camera(P.x, P.y, 0); })(homeFront(${i}))`); await sleep(200); await shot('r-home' + i); }
  { const [x, y] = await ev('homeFront(1)'); await stand(x, y, 'up'); await sleep(120); check('the door says whose house it is', await ev(`document.querySelector('#prompt').textContent.includes("Birch's house")`), await ev(`document.querySelector('#prompt').textContent`)); await p.key('KeyE'); await sleep(80); await ev(`Object.assign(P, bedSide(1)); P.dir = 'left'; View.camera(P.x, P.y, 0)`); await sleep(80); await p.key('KeyE'); await sleep(80); check('only your own bed is for you', await ev(`!UI.panel && roomHere() === 'house1'`)); await shot('r-home-in'); }
  // ---- husband and wife share the bed ----
  await ev(`S.farmers.n1.spouse = 'luna'; S.farmers.n1.wed = 1; S.cabins[0] = 2; S.min = 1400; S.beds.n1 = 1400; Object.assign(P, roomXY('house1', [4, 4, 'left'])); View.camera(P.x, P.y, 0)`); await sleep(150);
  check('a farmer and their wife sleep in the same bed, side by side', await ev(`JSON.stringify(sleepersIn(1).map(q => [q[2], q[3]]))`) === '[[0,0],[0,1]]'); await shot('r-bed');
  await ev(`S.min = 1000`); check('she is not in bed in the afternoon', await ev('sleepersIn(1).length') === 1);
  await ev(`S.farmers.n1.open = 1; S.farmers.n1.more = [{ id: 'theo', day: 1 }, { id: 'nia', day: 1 }, { id: 'mira', day: 1 }]; S.min = 1400`); await sleep(150);
  check('with more at home, the others have beds of their own', await ev(`JSON.stringify(sleepersIn(1).map(q => [q[2], q[3]]))`) === '[[0,0],[0,1],[1,0],[2,0],[3,0]]' && await ev(`roomPlan('house1').items.filter(q => /^bed/.test(q[0])).length`) === 4); await shot('r-bed4');
  await ev(`P.spouse = 'finn'; P.wed = 1; S.house = 2; S.day = 9; Object.assign(P, bedSide(0)); UI.open('morning', { sold: [], total: 0, down: [], collapsed: [] })`); await sleep(150); check('the morning page shows the two of you', await ev(`!!document.querySelector('#panel img[alt="You and Finn, asleep"]')`)); await shot('r-morning'); await ev(`UI.close(); P.spouse = ''; P.wed = 0; S.beds = {}; S.day = 4; S.min = 700`);
  await ev(`for (const i of [1, 2, 3]) delete S.farmers['n' + i]; S.cabins = [0, 0, 0]; S.house = 0; Me.go = 0`);
  await ev('S.min = 1330'); { const [x, y] = await ev(`doorOf('inn')`); await stand(x, y, 'up'); await p.key('KeyE'); await sleep(60); } check('doors are locked at night', await ev(`!roomHere() && lockedUp('inn') && !lockedUp('house')`));
  // ---- who is where ----
  const who = await ev(`(() => { const out = []; S.weather = 'sun'; for (const id in VILLAGERS) { const v = VILLAGERS[id], d = deskOf(v), h = d && d[0]; if (!d) continue; for (const w of ['sun', 'rain']) { S.weather = w; for (let m = 360; m < 1300; m += 10) { S.min = m; const p = villagerAt(id); if (p.spot !== v.work || p.walk) continue; const want = w === 'rain' || INDOOR_WORK.includes(id); if (!!p.inside !== want || (want && p.room !== h)) out.push([id, w, m]); if (!atWork(id)) out.push([id, 'not at work', m]); } } } S.weather = 'sun'; S.min = 720; return out; })()`);
  check('some work indoors, the rest come in when it rains', !who.length, who.slice(0, 5));
  await ev(`(() => { const r = roomPlan('bakery'); Object.assign(P, roomXY('bakery', [5, 4, 'up'])); View.camera(P.x, P.y, 0); })()`); await p.key('KeyE'); await sleep(100); check('Agnes serves over the counter', await ev(`UI.panel === 'villager' && UI.arg !== null && !!document.querySelector('[data-do=vbuy]')`)); await shot('r-counter'); await p.key('Escape');
  // ---- home ----
  await ev(`S.house = 1; S.min = 720`); const at = async (x, y, dir) => { await ev(`Object.assign(P, roomXY('house', [${x}, ${y}, '${dir}'])); View.camera(P.x, P.y, 0)`); await sleep(60); };
  await at(10, 1, 'up'); await p.key('KeyE'); await sleep(80); check('the stove cooks', await ev(`UI.panel`) === 'kitchen', await ev('UI.panel')); await p.key('Escape');
  await at(1, 1, 'up'); await p.key('KeyE'); await sleep(80); check('the mirror opens the wardrobe', !!await ev(`UI.panel`), await ev('UI.panel')); await p.key('Escape');
  await at(4, 1, 'up'); await p.key('KeyE'); await sleep(80); check('a bookcase has something to read', await ev(`UI.panel`) === 'look'); await p.key('Escape');
  const day = await ev('S.day'); await at(1, 1, 'left'); await p.key('KeyE'); await sleep(80); check('the bed asks first', await ev(`UI.panel`) === 'bed'); await ev(`UI.panel === 'bed' && document.querySelector('[data-do=sleep]').click()`); await sleep(400);
  check('you wake up indoors, beside the bed', await ev(`S.day === ${day + 1} && roomHere() === 'house' && !Me.blocked(P.x, P.y)`));
  check('indoors is saved', await ev(`(() => { const c = readSave(farmJSON()); return roomHere(c.farmers[myPid]) === 'house'; })()`));
  check('nothing can be tilled or planted in here', await ev(`(() => { const n = Object.keys(S.soil).length; Me.use(false, true); return Object.keys(S.soil).length === n; })()`));
  check('no errors in the console', !p.errors.length, p.errors.slice(0, 5));
} catch (e) { bad++; console.log('FAIL stopped: ' + e.message); } finally { b.close(); }
console.log(bad ? `${bad} problem(s)` : 'All good'); process.exitCode = bad ? 1 : 0;
