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
    const rooms = [...ROOM_NAMES.map(n => [n, 0, []]), ['house', 1, []], ['house', 2, []], ...DATEABLE.map(id => ['house', 2, [id]]), ['house', 2, DATEABLE.slice(0, 4)], ['house', 2, DATEABLE.slice(2)], ['house', 0, DATEABLE.slice(0, 4)], ['house', 1, DATEABLE.slice(0, 4)]], keep = S.farmers;
    for (const [n, lv, wed] of rooms) { S.house = lv; S.farmers = { [myPid]: P }; P.spouse = wed[0] || ''; wed.slice(1).forEach((id, i) => { S.farmers['t' + i] = { ...P, spouse: id }; });
      const r = roomPlan(n), tag = n + lv + wed, seen = new Set(), q = [[r.dx, r.h - 1]], used = {}; if (r.w > 15 || r.h > 10) out.push(tag + ' too big');
      while (q.length) { const [x, y] = q.pop(), k = x + ',' + y; if (seen.has(k) || roomSolid(r.ox + x, r.fy + y)) continue; seen.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
      for (const it of r.items) { const f = FURN[it[0]]; if (!furnArt(it[0], it[3])) out.push(tag + ' no picture ' + it); if (f.flat && (it[1] < 0 || it[1] + f.w > r.w || it[2] + f.h > r.h)) out.push(tag + ' rug sticks out ' + it); if (it[2] < 0 || f.flat) continue; let ok = false;
        for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const X = it[1] + x, Y = it[2] + y, k = X + ',' + Y; if (X >= r.w || Y >= r.h) out.push(tag + ' sticks out ' + it); if (used[k]) out.push(tag + ' overlap ' + it + ' and ' + used[k]); used[k] = it[0]; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => seen.has(X + a + ',' + (Y + c)))) ok = true; }
        if (!ok) out.push(tag + ' out of reach ' + it); }
      for (const s of n === 'house' ? wed.map((_, i) => SPOUSE_SPOT[i]) : [r.home, r.work]) if (s && !seen.has(s[0] + ',' + s[1]) && s !== r.work) out.push(tag + ' cannot stand at ' + s); else if (s && r.taken.has(s[0] + ',' + s[1])) out.push(tag + ' in the furniture ' + s);
      if (n === 'house') for (let i = 0; i < 4; i++) { const m = morningSpot(i); if (!seen.has((Math.floor(m.x / 16) - r.ox) + ',' + (Math.floor((m.y - 3) / 16) - r.fy))) out.push(tag + ' wakes up in the furniture ' + i); }
    } S.farmers = keep; P.spouse = ''; S.house = 0; return out; })()`);
  check('nothing overlaps, sticks out or is out of reach in any room', !plan.length, plan);
  // ---- doors ----
  for (const n of await ev('ROOM_NAMES')) {
    const [x, y] = await ev(`doorOf('${n}')`); await stand(x, y, 'up'); await p.key('KeyE'); await sleep(60); const a = await ev('roomHere()'); await ev(`P.dir = 'down'`); await p.key('KeyE'); await sleep(60);
    const c = await ev('[Math.floor(P.x / TILE), Math.floor((P.y - 3) / TILE), roomHere()]'); check(`in and out of ${n}`, a === n && c[0] === x && c[1] === y && c[2] === '', [a, c, x, y]);
  }
  await ev(`Object.assign(P, insideSpot('inn'))`); await ev(`P.y += TILE`); await sleep(120); check('walking onto the mat leaves', await ev(`!roomHere() && P.dir === 'down'`));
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
